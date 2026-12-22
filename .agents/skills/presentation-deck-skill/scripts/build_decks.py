#!/usr/bin/env python3
"""Orchestrate bilingual HTML5 and editable PPTX presentation deck builds."""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
# .agents/skills/presentation-deck-skill/scripts -> repository root
REPO_ROOT = HERE.parents[3]


def _is_within(path: Path, base: Path) -> bool:
    try:
        path.relative_to(base)
        return True
    except ValueError:
        return False


def resolve_project_root(root_arg: str | None, deck_arg: str) -> tuple[Path, Path]:
    """Return (project_root, deck_path).

    With --root, --deck is relative to it (unchanged behaviour). Without --root,
    --deck is relative to the cwd and the project root is inferred from the
    <project>/scripts/slides.json layout. The repository root itself is never a
    valid project root: building there scatters outputs into <repo>/output/.
    """
    if root_arg is not None:
        root = Path(root_arg).resolve()
        deck_path = Path(deck_arg)
        if not deck_path.is_absolute():
            deck_path = root / deck_path
    else:
        deck_path = Path(deck_arg).resolve()
        if deck_path.parent.name != "scripts":
            raise SystemExit(
                f"ERROR: Cannot infer the project root from --deck {deck_arg} "
                "(expected <project>/scripts/slides.json). Pass --root projects/<slug>."
            )
        root = deck_path.parent.parent
    if root == REPO_ROOT:
        raise SystemExit(
            f"ERROR: Project root resolved to the repository root ({REPO_ROOT}). "
            "Pass --root projects/<slug> so outputs land in projects/<slug>/output/slides."
        )
    return root, deck_path


def find_chromium_binary() -> str | None:
    """Locate Google Chrome / Chromium executable for headless 16:9 PDF export."""
    candidates = [
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/Applications/Chromium.app/Contents/MacOS/Chromium",
        "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    ]
    for c in candidates:
        if Path(c).is_file():
            return c
    for name in ("google-chrome", "chromium", "chromium-browser", "msedge", "chrome"):
        found = shutil.which(name)
        if found:
            return found
    return None


def main() -> int:
    parser = argparse.ArgumentParser(description="Build bilingual HTML5 and 16:9 PDF presentation decks")
    parser.add_argument("--deck", default="scripts/slides.json", help="Input slides.json path")
    parser.add_argument("--output-dir", default="output/slides", help="Output directory")
    parser.add_argument("--langs", nargs="+", choices=["zh", "en"], default=None, help="Default: the languages in qa.json, else both")
    parser.add_argument("--formats", nargs="+", choices=["html", "pdf", "pptx"], default=["html", "pdf"])
    parser.add_argument("--no-embed-assets", action="store_true", help="Reference images by path instead of embedding")
    parser.add_argument("--draft", action="store_true", help="Build into <output-dir>/draft without the quality checks (scripts/qa_gate.py)")
    parser.add_argument("--verify", action="store_true", help="Run verify_deck.py after building")
    parser.add_argument(
        "--root",
        default=None,
        help="Project root, e.g. projects/<slug> (default: inferred from --deck <project>/scripts/slides.json)",
    )
    args = parser.parse_args()

    root, deck_path = resolve_project_root(args.root, args.deck)
    out_dir = Path(args.output_dir)
    if not out_dir.is_absolute():
        out_dir = root / out_dir
    out_dir = out_dir.resolve()
    if args.draft:
        out_dir = out_dir / "draft"
    if _is_within(out_dir, REPO_ROOT) and not _is_within(out_dir, root):
        print(
            f"ERROR: --output-dir {out_dir} is inside the repository but outside the project root {root}. "
            "Use the default (<project>/output/slides) or a directory outside the repository.",
            file=sys.stderr,
        )
        return 1

    if not deck_path.is_file():
        print(f"ERROR: Deck file not found: {deck_path}", file=sys.stderr)
        return 1

    sys.path.insert(0, str(REPO_ROOT / "scripts"))
    import qa_gate

    work = qa_gate.deck_work(deck_path)
    args.langs = args.langs or (work.langs if work else ["zh", "en"])
    deck = json.loads(deck_path.read_text(encoding="utf-8"))
    slug = deck.get("meta", {}).get("slug", "presentation-deck") + ("_draft" if args.draft else "")
    checked = {lang: qa_gate.require_deck(deck_path, out_dir, lang) for lang in args.langs}  # stops when a check is missing
    made_from = {lang: work.snapshot(lang) for lang, work in checked.items() if work}
    out_dir.mkdir(parents=True, exist_ok=True)

    for lang in args.langs:
        html_out = out_dir / f"{slug}_{lang}.html"
        need_html = ("html" in args.formats) or ("pdf" in args.formats)
        if need_html:
            peer = f"{slug}_{'en' if lang == 'zh' else 'zh'}.html" if len(args.langs) > 1 else None
            cmd = [
                sys.executable,
                str(HERE / "build_web_deck.py"),
                "--deck",
                str(deck_path),
                "--lang",
                lang,
                "--output",
                str(html_out),
                "--root",
                str(root),
            ]
            if peer:
                cmd.extend(["--peer-file", peer])
            if args.no_embed_assets:
                cmd.append("--no-embed-assets")
            res = subprocess.run(cmd)
            if res.returncode != 0:
                return res.returncode

        if "pdf" in args.formats:
            browser = find_chromium_binary()
            if not browser:
                print("ERROR: Headless Chrome/Chromium required for PDF export was not found.", file=sys.stderr)
                return 1
            pdf_out = out_dir / f"{slug}_{lang}.pdf"
            res = subprocess.run(
                [
                    browser,
                    "--headless=new",
                    "--disable-gpu",
                    "--no-pdf-header-footer",
                    "--virtual-time-budget=2000",
                    f"--print-to-pdf={pdf_out}",
                    html_out.resolve().as_uri(),
                ]
            )
            if res.returncode != 0:
                return res.returncode
            print(f"Built PDF ({lang}): {pdf_out} ({pdf_out.stat().st_size / 1024:.1f} KB)")

        if "pptx" in args.formats:
            cmd = [
                sys.executable,
                str(HERE / "build_pptx_deck.py"),
                "--deck",
                str(deck_path),
                "--lang",
                lang,
                "--output",
                str(out_dir / f"{slug}_{lang}.pptx"),
                "--root",
                str(root),
            ]
            res = subprocess.run(cmd)
            if res.returncode != 0:
                return res.returncode

    if args.verify:
        v_cmd = [
            sys.executable,
            str(HERE / "verify_deck.py"),
            "--deck",
            str(deck_path),
            "--dir",
            str(out_dir),
            "--langs",
            *args.langs,
            "--formats",
            *args.formats,
            "--slug",
            slug,
            "--root",
            str(root),
        ]
        res = subprocess.run(v_cmd)
        if res.returncode != 0:
            return res.returncode

    for lang, snapshot in made_from.items():
        res = subprocess.run([sys.executable, qa_gate.__file__, "media", checked[lang].name, "--lang", lang, "--snapshot", snapshot,
                              "--files", *(f"{slug}_{lang}.{f}" for f in sorted({*args.formats} | ({"html"} if "pdf" in args.formats else set())))])
        if res.returncode != 0:
            return res.returncode
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
