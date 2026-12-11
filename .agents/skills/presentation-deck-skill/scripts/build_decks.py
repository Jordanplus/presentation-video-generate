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
    parser.add_argument("--langs", nargs="+", choices=["zh", "en"], default=["zh", "en"])
    parser.add_argument("--formats", nargs="+", choices=["html", "pdf", "pptx"], default=["html", "pdf"])
    parser.add_argument("--no-embed-assets", action="store_true", help="Reference images by path instead of embedding")
    parser.add_argument("--verify", action="store_true", help="Run verify_deck.py after building")
    parser.add_argument("--root", default=".", help="Repository root directory")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    deck_path = Path(args.deck)
    if not deck_path.is_absolute():
        deck_path = root / deck_path
    out_dir = Path(args.output_dir)
    if not out_dir.is_absolute():
        out_dir = root / out_dir

    if not deck_path.is_file():
        print(f"ERROR: Deck file not found: {deck_path}", file=sys.stderr)
        return 1

    deck = json.loads(deck_path.read_text(encoding="utf-8"))
    slug = deck.get("meta", {}).get("slug", "presentation-deck")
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
        return res.returncode

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
