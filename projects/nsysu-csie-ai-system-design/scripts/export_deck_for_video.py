#!/usr/bin/env python3
"""Export the slides.json deck as per-slide HTML fragments + CSS for the Remotion video.

The video re-uses the exact HTML/CSS/SVG produced by presentation-deck-skill's
build_web_deck.py, so the narrated video always matches the live deck. Remotion then
drives frag reveals and CSS animations frame-by-frame (see video/src/components/SlideScene.tsx).

Outputs:
  video/src/data/deck_zh.json, deck_en.json   {css, slides:[{id, html, frags:[...]}], ...}
  video/public/<asset paths>                   copies of every referenced image / audio / intro video
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from html.parser import HTMLParser
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
REPO_ROOT = PROJECT_ROOT.parent.parent
DECK_SCRIPTS = REPO_ROOT / ".agents" / "skills" / "presentation-deck-skill" / "scripts"
sys.path.insert(0, str(DECK_SCRIPTS))

import build_web_deck as bwd  # noqa: E402

STATIC_PREFIX = "__STATIC__/"
VIDEO_DIR = PROJECT_ROOT / "video"
PUBLIC_DIR = VIDEO_DIR / "public"
DATA_DIR = VIDEO_DIR / "src" / "data"

VOID_TAGS = {"img", "br", "hr", "input", "meta", "link", "source", "area", "base", "col", "embed", "wbr"}


class FragCollector(HTMLParser):
    """Collect `.frag` elements (data-frag-order + visible text) in DOM order."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.stack: list[tuple[str, int | None]] = []  # (tag, frag_idx or None)
        self.frags: list[dict] = []
        self.open_frags: list[int] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        a = dict(attrs)
        classes = (a.get("class") or "").split()
        frag_idx = None
        if "frag" in classes:
            frag_idx = len(self.frags)
            self.frags.append(
                {
                    "dom": frag_idx,
                    "order": int(a.get("data-frag-order") or 0),
                    "cls": " ".join(c for c in classes if c != "frag"),
                    "text": "",
                }
            )
            self.open_frags.append(frag_idx)
        if tag in VOID_TAGS:
            if frag_idx is not None:
                self.open_frags.pop()
            return
        self.stack.append((tag, frag_idx))

    def handle_endtag(self, tag: str) -> None:
        while self.stack:
            t, fidx = self.stack.pop()
            if fidx is not None and self.open_frags and self.open_frags[-1] == fidx:
                self.open_frags.pop()
            if t == tag:
                break

    def handle_data(self, data: str) -> None:
        txt = re.sub(r"\s+", " ", data).strip()
        if txt and self.open_frags:
            fidx = self.open_frags[0]  # attribute text to the outermost open frag
            cur = self.frags[fidx]["text"]
            cur = f"{cur} {txt}".strip() if cur else txt
            self.frags[fidx]["text"] = cur[:160]


def ordered_frags(html: str) -> list[dict]:
    p = FragCollector()
    p.feed(html)
    # Same ordering rule as the deck JS: data-frag-order, then DOM order
    return sorted(p.frags, key=lambda f: (f["order"], f["dom"]))


class StaticMap(dict):
    """rel path -> __STATIC__/rel (Remotion swaps the prefix for staticFile())."""

    def __missing__(self, key: str) -> str:
        return STATIC_PREFIX + key


def export_lang(deck: dict, lang: str) -> dict:
    slides = deck.get("slides", [])
    total = len(slides)
    chapter_first_slide: dict[int, int] = {}
    for i, sl in enumerate(slides):
        c = sl.get("chapter_num")
        if c is not None and c not in chapter_first_slide:
            chapter_first_slide[int(c)] = i

    rel_map = StaticMap()
    audio_rel_map = StaticMap()
    out_slides = []
    for i, sl in enumerate(slides):
        # Videos are passed as empty maps: the cover <video> is replaced by a Remotion <OffthreadVideo>.
        html = bwd.render_slide_body(
            sl, i, total, deck, lang, False, rel_map, {}, {}, {}, audio_rel_map, chapter_first_slide
        )
        # Force the section visible regardless of the deck's .active toggling
        html = html.replace('class="slide ', 'class="slide active ', 1).replace(" active active", " active")
        out_slides.append(
            {
                "id": sl.get("id", f"s{i + 1}"),
                "index": i,
                "layout": sl.get("layout", "hybrid"),
                "chapterNum": sl.get("chapter_num"),
                "html": html,
                "frags": ordered_frags(html),
            }
        )
    return {
        "lang": lang,
        "staticPrefix": STATIC_PREFIX,
        "css": bwd.CSS,
        "slides": out_slides,
    }


def collect_static_refs(payloads: list[dict]) -> set[str]:
    refs: set[str] = set()
    pat = re.compile(re.escape(STATIC_PREFIX) + r"([^\"'\s)]+)")
    for p in payloads:
        for s in p["slides"]:
            refs.update(pat.findall(s["html"]))
    return refs


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--deck", default=str(PROJECT_ROOT / "scripts" / "slides.json"))
    args = ap.parse_args()

    deck = json.loads(Path(args.deck).read_text(encoding="utf-8"))
    payloads = [export_lang(deck, lang) for lang in ("zh", "en")]

    refs = collect_static_refs(payloads)
    intro_rel = None
    for sl in deck.get("slides", []):
        if sl.get("intro_video"):
            intro_rel = sl["intro_video"]
    if intro_rel:
        if (PROJECT_ROOT / intro_rel).is_file():
            refs.add(intro_rel)
        else:
            print(f"[WARN] intro_video missing, cover will use the static image: {intro_rel}")
            intro_rel = None

    # YouTube thumbnail backgrounds (FLUX.2-klein-4B, generated with ~/Gemini/Image-gen)
    for th in sorted((PROJECT_ROOT / "assets" / "thumbnails").glob("*.png")):
        refs.add(th.relative_to(PROJECT_ROOT).as_posix())

    copied = 0
    for rel in sorted(refs):
        src = PROJECT_ROOT / rel
        if not src.is_file():
            raise SystemExit(f"Referenced asset not found: {rel}")
        dst = PUBLIC_DIR / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        if not dst.exists() or dst.stat().st_size != src.stat().st_size or dst.stat().st_mtime < src.stat().st_mtime:
            shutil.copy2(src, dst)
            copied += 1

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    for p in payloads:
        p["introVideo"] = intro_rel
        p["logoFile"] = deck.get("meta", {}).get("logo_path")
        out = DATA_DIR / f"deck_{p['lang']}.json"
        out.write_text(json.dumps(p, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        nfr = [len(s["frags"]) for s in p["slides"]]
        print(f"[DECK-{p['lang'].upper()}] {out.relative_to(PROJECT_ROOT)}: {len(p['slides'])} slides, frags={nfr}")
    print(f"[ASSETS] {len(refs)} referenced, {copied} copied -> {PUBLIC_DIR.relative_to(PROJECT_ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
