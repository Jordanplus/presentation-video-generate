#!/usr/bin/env python3
"""Gate 1 for the NSYSU narrated video: validate scripts/script.json.

Checks: forbidden / confidential terms (same list as the other video projects), required fields,
unique scene ids, scene order == slides.json order, and leftover presenter markers. The ZH/EN length
ratio is reported for information only: the two editions are separate standalone videos, so they
do not need to share a timeline.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
SCRIPT_PATH = PROJECT_ROOT / "scripts" / "script.json"
SLIDES_PATH = PROJECT_ROOT / "scripts" / "slides.json"

FORBIDDEN_TERMS = [
    r"\bHLS\b", r"High-Level Synthesis", r"高層合成", r"Airoha", r"達發", r"1,700", r"6,000",
    r"1\.5[–-]2\s*億", r"530K", r"Seed Round", r"種子輪", r"募資", r"釋股", r"股權", r"估值",
    r"\bM&A\b", r"\bIPO\b", r"2027\s*Q1", r"VIA Next", r"\bCIDM\b", r"芯測",
]
LEFTOVER_MARKERS = [r"（下一步）", r"\(Next\)", r"\[\[", r"TODO"]
ZH_CHARS_PER_SEC = 4.1
EN_WORDS_PER_SEC = 2.4


def main() -> int:
    data = json.loads(SCRIPT_PATH.read_text(encoding="utf-8"))
    slides = json.loads(SLIDES_PATH.read_text(encoding="utf-8"))["slides"]
    errors: list[str] = []
    seen: set[str] = set()
    order: list[str] = []
    total_zh = total_en = 0.0
    print(f"{'scene':28s} {'ZH s':>7s} {'EN s':>7s} {'ratio':>6s}")
    for ch in data.get("chapters", []):
        for f in ("title_zh", "title_en"):
            for pat in FORBIDDEN_TERMS:
                if re.search(pat, ch.get(f, "")):
                    errors.append(f"chapter {ch['chapter_num']} {f}: forbidden term {pat}")
        for sc in ch.get("scenes", []):
            sid = sc.get("id", "?")
            order.append(sid)
            if sid in seen:
                errors.append(f"duplicate scene id {sid}")
            seen.add(sid)
            for f in ("narration_zh", "narration_en", "on_screen_title", "on_screen_title_zh", "choreo_zh", "choreo_en"):
                if not sc.get(f):
                    errors.append(f"{sid}: missing {f}")
            for f in ("narration_zh", "narration_en", "on_screen_title", "on_screen_title_zh"):
                val = sc.get(f, "")
                for pat in FORBIDDEN_TERMS:
                    if re.search(pat, val):
                        errors.append(f"{sid}.{f}: forbidden term {pat}")
                for pat in LEFTOVER_MARKERS:
                    if re.search(pat, val):
                        errors.append(f"{sid}.{f}: leftover marker {pat}")
            zh_s = len(re.sub(r"\s", "", sc.get("narration_zh", ""))) / ZH_CHARS_PER_SEC
            en_s = len(sc.get("narration_en", "").split()) / EN_WORDS_PER_SEC
            total_zh += zh_s
            total_en += en_s
            print(f"{sid:28s} {zh_s:7.1f} {en_s:7.1f} {max(zh_s, en_s) / max(0.1, min(zh_s, en_s)):6.2f}")
    if order != [s["id"] for s in slides]:
        errors.append("scene order differs from slides.json order")
    print(f"Estimated total: ZH {total_zh / 60:.1f} min, EN {total_en / 60:.1f} min (ratio is informational)")
    if errors:
        print("\n".join(f"[ERROR] {e}" for e in errors), file=sys.stderr)
        return 1
    print(f"ALL CHECKS PASSED ({len(order)} scenes, 0 forbidden terms, 0 leftover markers, order matches slides.json)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
