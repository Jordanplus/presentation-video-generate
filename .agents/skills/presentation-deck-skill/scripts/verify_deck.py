#!/usr/bin/env python3
"""Automated QA verifier for bilingual HTML5 and OOXML PPTX presentation decks."""

from __future__ import annotations

import argparse
import importlib.util
import json
import posixpath
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

from build_decks import resolve_project_root

CJK_RE = re.compile(r"[\u4e00-\u9fff]")
EXTRA_SIMPLIFIED_CHARS = frozenset("机网与体优万价构确赶适并没")


def fallback_find_simplified(text: str) -> list[str]:
    hits: list[str] = []
    for ch in dict.fromkeys(CJK_RE.findall(text)):
        if ch in EXTRA_SIMPLIFIED_CHARS:
            hits.append(ch)
            continue
        try:
            ch.encode("cp950")
        except UnicodeEncodeError:
            try:
                ch.encode("gb2312")
                hits.append(ch)
            except UnicodeEncodeError:
                pass
    return hits

FALLBACK_FORBIDDEN = [
    r"\bHLS\b",
    r"High-Level Synthesis",
    r"高層合成",
    r"Airoha",
    r"達發",
    r"1,700",
    r"6,000",
    r"1\.5[–-]2\s*億",
    r"530K",
    r"Seed Round",
    r"種子輪",
    r"募資",
    r"釋股",
    r"股權",
    r"估值",
    r"\bM&A\b",
    r"\bIPO\b",
    r"2027\s*Q1",
    r"VIA Next",
    r"\bCIDM\b",
    r"芯測",
]


def load_forbidden_patterns(root: Path) -> list[str]:
    val_script = root / "scripts" / "validate_script.py"
    if val_script.is_file():
        spec = importlib.util.spec_from_file_location("_val_script", val_script)
        if spec and spec.loader:
            mod = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(mod)
            return list(getattr(mod, "FORBIDDEN_TERMS", FALLBACK_FORBIDDEN))
    return FALLBACK_FORBIDDEN


def load_wording_helpers(root: Path):
    candidates = [
        root / ".agents" / "skills" / "srt-wording-qa-skill" / "scripts" / "check_wording.py",
        Path(__file__).resolve().parents[2] / "srt-wording-qa-skill" / "scripts" / "check_wording.py",
    ]
    cw = next((p for p in candidates if p.is_file()), None)
    if cw is not None:
        spec = importlib.util.spec_from_file_location("_check_wording", cw)
        if spec and spec.loader:
            mod = importlib.util.module_from_spec(spec)
            sys.modules["_check_wording"] = mod
            spec.loader.exec_module(mod)
            return (
                getattr(mod, "ZH_RULES", ()),
                getattr(mod, "EN_RULES", ()),
                getattr(mod, "find_simplified_chars", fallback_find_simplified),
            )
    return (), (), fallback_find_simplified


def iter_strings(obj: object, prefix: str = "") -> list[tuple[str, str]]:
    out: list[tuple[str, str]] = []
    if isinstance(obj, str):
        out.append((prefix, obj))
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            out.extend(iter_strings(item, f"{prefix}[{i}]"))
    elif isinstance(obj, dict):
        for k, v in obj.items():
            out.extend(iter_strings(v, f"{prefix}.{k}" if prefix else k))
    return out


def check_deck_json(deck: dict, root: Path, errors: list[str], warnings: list[str]) -> None:
    slides = deck.get("slides", [])
    if not slides:
        errors.append("slides.json contains 0 slides")
        return

    seen_ids: set[str] = set()
    valid_layouts = {"cover", "agenda", "section", "hybrid", "ai_illustration", "diagram", "closing"}
    for idx, sl in enumerate(slides):
        sid = sl.get("id", "")
        if not sid:
            errors.append(f"Slide #{idx + 1} missing id")
        elif sid in seen_ids:
            errors.append(f"Duplicate slide id: {sid}")
        seen_ids.add(sid)

        layout = sl.get("layout", "")
        if layout not in valid_layouts:
            errors.append(f"Slide {sid}: invalid layout '{layout}'")
        img = sl.get("image")
        if img and not (root / img).is_file():
            errors.append(f"Slide {sid}: missing image '{img}'")
        bimg = sl.get("backdrop_image")
        if bimg and not (root / bimg).is_file():
            errors.append(f"Slide {sid}: missing backdrop_image '{bimg}'")
        ivid = sl.get("intro_video")
        if ivid and not (root / ivid).is_file():
            if img and (root / img).is_file():
                warnings.append(
                    f"Slide {sid}: optional intro_video '{ivid}' not found; falling back to cover image '{img}'"
                )
            else:
                errors.append(f"Slide {sid}: missing intro_video '{ivid}'")
        iaud = sl.get("audio")
        if iaud and not (root / iaud).is_file():
            errors.append(f"Slide {sid}: missing audio '{iaud}'")
        vis = sl.get("visual") or {}
        for lk in ("cards", "steps", "nodes"):
            for item in vis.get(lk, []) or []:
                caud = item.get("audio")
                if caud and not (root / caud).is_file():
                    errors.append(f"Slide {sid}: missing visual audio '{caud}'")
                cimg = item.get("image")
                if cimg and not (root / cimg).is_file():
                    errors.append(f"Slide {sid}: missing visual image '{cimg}'")
        for fb_key in ("fallback_image", "fallback_image_zh", "fallback_image_en"):
            fb = vis.get(fb_key)
            if fb and not (root / fb).is_file():
                errors.append(f"Slide {sid}: missing {fb_key} '{fb}'")

    logo = deck.get("meta", {}).get("logo_path")
    if logo and not (root / logo).is_file():
        errors.append(f"Missing logo asset: {logo}")

    forbidden = load_forbidden_patterns(root)
    zh_rules, en_rules, find_simp = load_wording_helpers(root)

    for loc, txt in iter_strings(deck):
        for pat in forbidden:
            if re.search(pat, txt, flags=re.IGNORECASE):
                errors.append(f"Forbidden term '{pat}' matched at {loc}")
        if loc.endswith("_zh") or "_zh[" in loc:
            simp = find_simp(txt)
            if simp:
                errors.append(f"[ZH099] {loc}: Simplified Chinese character(s) '{''.join(simp)}'")
            for rule in zh_rules:
                if rule.pattern.search(txt):
                    msg = f"[{rule.rule_id}] {loc}: '{rule.pattern.search(txt).group(0)}' -> {rule.suggestion}"
                    if rule.severity == "ERROR":
                        errors.append(msg)
                    else:
                        warnings.append(msg)
        if loc.endswith("_en") or "_en[" in loc:
            for rule in en_rules:
                if rule.pattern.search(txt):
                    msg = f"[{rule.rule_id}] {loc}: '{rule.pattern.search(txt).group(0)}' -> {rule.suggestion}"
                    if rule.severity == "ERROR":
                        errors.append(msg)
                    else:
                        warnings.append(msg)


def verify_html(html_path: Path, expected_slides: int, lang: str, root: Path, errors: list[str]) -> str:
    if not html_path.is_file() or html_path.stat().st_size == 0:
        errors.append(f"Missing or empty HTML: {html_path}")
        return "FAIL"

    content = html_path.read_text(encoding="utf-8")
    sections = re.findall(r'<section class="slide\b', content)
    if len(sections) != expected_slides:
        errors.append(f"{html_path.name}: expected {expected_slides} slides, found {len(sections)}")

    for hook in ("toggleOverview", "toggleNotes", "@media print"):
        if hook not in content:
            errors.append(f"{html_path.name}: missing required feature '{hook}'")

    # Check data-asset references exist in __ASSETS_JSON__ or relative src paths resolve
    asset_keys = set(re.findall(r'data-asset="([^"]+)"', content))
    if asset_keys:
        m = re.search(r"const ASSETS = (\{.*?\});\s*\n", content, flags=re.DOTALL)
        if not m:
            errors.append(f"{html_path.name}: missing embedded ASSETS map")
        else:
            assets_map = json.loads(m.group(1))
            for k in asset_keys:
                if k not in assets_map:
                    errors.append(f"{html_path.name}: data-asset '{k}' missing from ASSETS map")
    for src in re.findall(r'<img [^>]*src="([^"]+)"', content):
        if not src.startswith("data:") and not (html_path.parent / src).is_file() and not (root / src).is_file():
            errors.append(f"{html_path.name}: broken image src '{src}'")
    video_keys = set(re.findall(r'data-video-asset="([^"]+)"', content))
    if video_keys:
        mv = re.search(r"const VIDEOS = (\{.*?\});\s*\n", content, flags=re.DOTALL)
        if not mv:
            errors.append(f"{html_path.name}: missing embedded VIDEOS map")
        else:
            videos_map = json.loads(mv.group(1))
            for k in video_keys:
                if k not in videos_map:
                    errors.append(f"{html_path.name}: data-video-asset '{k}' missing from VIDEOS map")

    if lang == "en":
        cjk = CJK_RE.findall(content)
        if cjk:
            errors.append(f"{html_path.name}: found {len(cjk)} CJK characters in English HTML (sample: {''.join(cjk[:10])})")
    else:
        visible = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", " ", content, flags=re.DOTALL)
        simp = fallback_find_simplified(visible)
        if simp:
            errors.append(f"{html_path.name}: found Simplified Chinese character(s) '{''.join(simp)}'")

    return "PASS" if not any(html_path.name in e for e in errors) else "FAIL"


def verify_pptx(pptx_path: Path, expected_slides: int, lang: str, errors: list[str]) -> str:
    if not pptx_path.is_file() or pptx_path.stat().st_size == 0:
        errors.append(f"Missing or empty PPTX: {pptx_path}")
        return "FAIL"

    before_err = len(errors)
    try:
        with zipfile.ZipFile(pptx_path, "r") as zf:
            bad = zf.testzip()
            if bad is not None:
                errors.append(f"{pptx_path.name}: corrupt ZIP entry {bad}")
                return "FAIL"
            names = set(zf.namelist())

            # Parse every XML / rels entry
            for name in names:
                if name.endswith(".xml") or name.endswith(".rels"):
                    try:
                        ET.fromstring(zf.read(name))
                    except ET.ParseError as exc:
                        errors.append(f"{pptx_path.name}: XML parse error in {name}: {exc}")

                if name.startswith("ppt/media/"):
                    raw = zf.read(name)
                    if not (raw.startswith(b"\x89PNG\r\n\x1a\n") or raw.startswith(b"\xff\xd8")):
                        errors.append(f"{pptx_path.name}: invalid image signature in {name}")

                if name.endswith(".rels"):
                    rel_dir = posixpath.dirname(posixpath.dirname(name))
                    root_el = ET.fromstring(zf.read(name))
                    for rel in root_el:
                        target = rel.attrib.get("Target", "")
                        if not target or target.startswith(("http://", "https://")):
                            continue
                        resolved = posixpath.normpath(posixpath.join(rel_dir, target)) if rel_dir else posixpath.normpath(target)
                        if resolved not in names:
                            errors.append(f"{pptx_path.name}: {name} points to missing target '{resolved}'")

            # Check Content_Types covers all slides and notesSlides
            if "[Content_Types].xml" not in names:
                errors.append(f"{pptx_path.name}: missing [Content_Types].xml")
            else:
                ct_root = ET.fromstring(zf.read("[Content_Types].xml"))
                overrides = {el.attrib.get("PartName") for el in ct_root if el.tag.endswith("Override")}
                for i in range(1, expected_slides + 1):
                    sp = f"/ppt/slides/slide{i}.xml"
                    np = f"/ppt/notesSlides/notesSlide{i}.xml"
                    if sp not in overrides:
                        errors.append(f"{pptx_path.name}: [Content_Types].xml missing {sp}")
                    if np not in overrides:
                        errors.append(f"{pptx_path.name}: [Content_Types].xml missing {np}")

            slide_files = sorted(n for n in names if re.fullmatch(r"ppt/slides/slide\d+\.xml", n))
            if len(slide_files) != expected_slides:
                errors.append(f"{pptx_path.name}: expected {expected_slides} slides, found {len(slide_files)}")

            for i in range(1, expected_slides + 1):
                sp = f"ppt/slides/slide{i}.xml"
                np = f"ppt/notesSlides/notesSlide{i}.xml"
                if sp in names:
                    stxt = "".join(ET.fromstring(zf.read(sp)).itertext()).strip()
                    if not stxt:
                        errors.append(f"{pptx_path.name}: slide{i}.xml has no text")
                    if lang == "en":
                        cjk = CJK_RE.findall(stxt)
                        if cjk:
                            errors.append(f"{pptx_path.name}: slide{i}.xml has CJK chars: {''.join(cjk[:10])}")
                    else:
                        simp = fallback_find_simplified(stxt)
                        if simp:
                            errors.append(f"{pptx_path.name}: slide{i}.xml has Simplified chars: {''.join(simp)}")
                if np in names:
                    ntxt = "".join(ET.fromstring(zf.read(np)).itertext()).strip()
                    if not ntxt:
                        errors.append(f"{pptx_path.name}: notesSlide{i}.xml has empty speaker notes")
                    if lang == "en":
                        cjk = CJK_RE.findall(ntxt)
                        if cjk:
                            errors.append(f"{pptx_path.name}: notesSlide{i}.xml has CJK chars: {''.join(cjk[:10])}")
                    else:
                        simp = fallback_find_simplified(ntxt)
                        if simp:
                            errors.append(f"{pptx_path.name}: notesSlide{i}.xml has Simplified chars: {''.join(simp)}")
    except zipfile.BadZipFile as exc:
        errors.append(f"{pptx_path.name}: bad ZIP archive ({exc})")

    return "PASS" if len(errors) == before_err else "FAIL"


def verify_pdf(pdf_path: Path, expected_slides: int, errors: list[str]) -> str:
    before_err = len(errors)
    if not pdf_path.is_file():
        errors.append(f"Missing PDF file: {pdf_path}")
        return "FAIL"
    data = pdf_path.read_bytes()
    if not data.startswith(b"%PDF-"):
        errors.append(f"{pdf_path.name}: invalid PDF header")
        return "FAIL"
    if len(data) < 10_000:
        errors.append(f"{pdf_path.name}: PDF suspiciously small ({len(data)} bytes)")

    pages: int | None = None
    pdfinfo_bin = shutil.which("pdfinfo")
    if pdfinfo_bin:
        res = subprocess.run([pdfinfo_bin, str(pdf_path)], capture_output=True, text=True)
        if res.returncode == 0:
            m = re.search(r"^Pages:\s*(\d+)", res.stdout, flags=re.MULTILINE)
            if m:
                pages = int(m.group(1))
    if pages is None:
        raw_pages = len(re.findall(rb"/Type\s*/Page(?![sA-Za-z])", data))
        if raw_pages > 0:
            pages = raw_pages
    if pages is not None and pages != expected_slides:
        errors.append(f"{pdf_path.name}: expected {expected_slides} pages, found {pages}")

    return "PASS" if len(errors) == before_err else "FAIL"


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify generated bilingual HTML, PDF, and PPTX decks")
    parser.add_argument("--deck", default="scripts/slides.json", help="Input slides.json path")
    parser.add_argument("--dir", default="output/slides", help="Directory containing generated decks")
    parser.add_argument("--langs", nargs="+", choices=["zh", "en"], default=["zh", "en"])
    parser.add_argument("--formats", nargs="+", choices=["html", "pdf", "pptx"], default=["html", "pdf"])
    parser.add_argument("--slug", default=None, help="Override deck slug")
    parser.add_argument(
        "--root",
        default=None,
        help="Project root, e.g. projects/<slug> (default: inferred from --deck <project>/scripts/slides.json)",
    )
    args = parser.parse_args()

    root, deck_path = resolve_project_root(args.root, args.deck)
    out_dir = Path(args.dir)
    if not out_dir.is_absolute():
        out_dir = root / out_dir

    if not deck_path.is_file():
        print(f"ERROR: Deck file not found: {deck_path}", file=sys.stderr)
        return 1

    deck = json.loads(deck_path.read_text(encoding="utf-8"))
    slug = args.slug or deck.get("meta", {}).get("slug", "presentation-deck")
    expected_slides = len(deck.get("slides", []))

    errors: list[str] = []
    warnings: list[str] = []
    check_deck_json(deck, root, errors, warnings)

    results: list[tuple[str, str]] = []
    for lang in args.langs:
        if "html" in args.formats:
            p = out_dir / f"{slug}_{lang}.html"
            st = verify_html(p, expected_slides, lang, root, errors)
            results.append((p.name, st))
        if "pdf" in args.formats:
            p = out_dir / f"{slug}_{lang}.pdf"
            st = verify_pdf(p, expected_slides, errors)
            results.append((p.name, st))
        if "pptx" in args.formats:
            p = out_dir / f"{slug}_{lang}.pptx"
            st = verify_pptx(p, expected_slides, lang, errors)
            results.append((p.name, st))

    print("=== Presentation Deck QA Summary ===")
    print(f"Deck: {deck_path} ({expected_slides} slides)")
    for fname, st in results:
        print(f"  [{st}] {fname}")
    if warnings:
        print(f"Warnings ({len(warnings)}):")
        for w in warnings[:20]:
            print(f"  WARN: {w}")
    if errors:
        print(f"Errors ({len(errors)}):", file=sys.stderr)
        for e in errors:
            print(f"  ERROR: {e}", file=sys.stderr)
        return 1

    print("ALL PASS (0 errors)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
