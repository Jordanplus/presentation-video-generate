#!/usr/bin/env python3
"""Build the video SSOT scripts/script.json from slides.json (narration) + video_cues.json (choreography).

Narration is the deck's speaker notes (notes_zh / notes_en) with presenter step markers removed,
so the narrated video always says exactly what the talk says. Fails loudly when an anchor phrase
is missing or when a slide's frags are not each revealed exactly once.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
SLIDES_PATH = PROJECT_ROOT / "scripts" / "slides.json"
CUES_PATH = PROJECT_ROOT / "scripts" / "video_cues.json"
SCRIPT_PATH = PROJECT_ROOT / "scripts" / "script.json"
DECK_DATA = PROJECT_ROOT / "video" / "src" / "data"

MARKERS = {"zh": re.compile(r"\s*（下一步）\s*"), "en": re.compile(r"\s*\(Next\)\s*")}


def clean_notes(text: str, lang: str) -> str:
    text = MARKERS[lang].sub(" " if lang == "en" else "", text)
    return re.sub(r"[ \t]{2,}", " ", text).strip()


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.parse_args()

    deck = json.loads(SLIDES_PATH.read_text(encoding="utf-8"))
    cues = json.loads(CUES_PATH.read_text(encoding="utf-8"))
    defaults = cues["defaults"]
    frag_counts: dict[str, dict[str, int]] = {}
    for lang in ("zh", "en"):
        dpath = DECK_DATA / f"deck_{lang}.json"
        if not dpath.exists():
            raise SystemExit(f"Missing {dpath}; run export_deck_for_video.py first.")
        dd = json.loads(dpath.read_text(encoding="utf-8"))
        frag_counts[lang] = {s["id"]: len(s["frags"]) for s in dd["slides"]}

    chapters_meta = {int(c["chapter_num"]): c for c in deck.get("chapters", [])}
    errors: list[str] = []
    chapters: list[dict] = []  # contiguous groups in slide order
    prev_ch = 0
    for idx, sl in enumerate(deck["slides"]):
        sid = sl["id"]
        sc_cues = cues["slides"].get(sid)
        if sc_cues is None:
            errors.append(f"{sid}: no entry in video_cues.json")
            continue
        # slides without chapter_num: before chapter 1 -> 0 (opening); later -> stay in the previous chapter
        ch_num = int(sl["chapter_num"]) if sl.get("chapter_num") is not None else prev_ch
        prev_ch = ch_num
        if not chapters or chapters[-1]["chapter_num"] != ch_num:
            cm = chapters_meta.get(ch_num, {"title_zh": "開場", "title_en": "Opening"} if ch_num == 0 else {})
            chapters.append({
                "chapter_num": ch_num,
                "title_zh": cm.get("title_zh", ""),
                "title_en": cm.get("title_en", ""),
                "scenes": [],
            })
        scene = {
            "id": sid,
            "slide_index": idx,
            "visual_type": "hybrid" if sl.get("layout") in {"hybrid", "ai_illustration"} else "diagram",
            "on_screen_title": sl.get("title_en", ""),
            "on_screen_title_zh": sl.get("title_zh", ""),
            "lead_in": sc_cues.get("lead_in", defaults["lead_in"]),
            "tail_pad": sc_cues.get("tail_pad", defaults["tail_pad"]),
        }
        for lang in ("zh", "en"):
            narr = clean_notes(sl.get(f"notes_{lang}", ""), lang)
            if not narr:
                errors.append(f"{sid}: empty notes_{lang}")
            scene[f"narration_{lang}"] = narr
            lc = sc_cues.get(lang, {})
            seen: list[int] = list(lc.get("init", []))
            for rv in lc.get("reveals", []):
                n = narr.count(rv["at"])
                if n == 0:
                    errors.append(f"{sid}.{lang}: reveal anchor not found: {rv['at']!r}")
                elif n > 1:
                    print(f"[WARN] {sid}.{lang}: anchor occurs {n}x, first one used: {rv['at']!r}")
                seen.extend(rv["f"])
            nfr = frag_counts[lang].get(sid, 0)
            if sorted(seen) != list(range(nfr)):
                errors.append(f"{sid}.{lang}: frags revealed {sorted(seen)} != 0..{nfr - 1}")
            anim = lc.get("anim")
            if anim:
                last_t = -1.0
                for at, t in anim["keys"]:
                    if at not in narr:
                        errors.append(f"{sid}.{lang}: anim anchor not found: {at!r}")
                    if t < last_t:
                        errors.append(f"{sid}.{lang}: anim keys must be non-decreasing ({at!r})")
                    last_t = t
            for ins in lc.get("insert", []):
                if ins["after"] not in narr:
                    errors.append(f"{sid}.{lang}: insert anchor not found: {ins['after']!r}")
                if not (PROJECT_ROOT / ins["audio"]).is_file():
                    errors.append(f"{sid}.{lang}: insert audio missing: {ins['audio']}")
            scene[f"choreo_{lang}"] = {
                "init": lc.get("init", []),
                "reveals": lc.get("reveals", []),
                "anim": anim,
                "insert": lc.get("insert", []),
            }
        chapters[-1]["scenes"].append(scene)

    if errors:
        print("\n".join(f"[ERROR] {e}" for e in errors), file=sys.stderr)
        return 1

    meta = deck["meta"]
    out = {
        "meta": {
            "title_zh": meta.get("title_zh"),
            "title_en": meta.get("title_en"),
            "source": "projects/nsysu-csie-ai-system-design/scripts/slides.json (notes) + video_cues.json",
            "voices": {"zh": "en-US-BrianMultilingualNeural", "en": "en-US-BrianMultilingualNeural"},
            "logo_path": meta.get("logo_path"),
            "resolution": "1920x1080",
            "fps": 30,
            "reveal_stagger": defaults["reveal_stagger"],
        },
        "chapters": chapters,
    }
    SCRIPT_PATH.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    n = sum(len(c["scenes"]) for c in out["chapters"])
    print(f"[OK] {SCRIPT_PATH.relative_to(PROJECT_ROOT)}: {len(out['chapters'])} chapters, {n} scenes")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
