#!/usr/bin/env python3
"""Timeline of one episode with estimated timing, for still frames before any audio exists.

usage: build_preview_timeline.py ep01
Writes video/src/data/timeline_<ep>_{zh,en}.json. The speech rates are those of validate_script.py. A cue is one sentence;
the audio step will write the same format with the real times.
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from validate_script import EN_WORDS_PER_SEC, ZH_CHARS_PER_SEC, count_en_words, count_zh_units

ROOT = Path(__file__).resolve().parent.parent
FPS, LEAD_IN, TAIL = 30, 0.6, 0.9


def main() -> None:
    ep = sys.argv[1]
    script = json.loads((ROOT / "episodes" / ep / "scripts" / "script.json").read_text(encoding="utf-8"))
    for lang in ("zh", "en"):
        zh = lang == "zh"
        scenes, frame = [], 0
        for ch in script["chapters"]:
            for sc in ch["scenes"]:
                split = r"(?<=[。？！；])" if zh else r"(?<=[.?!;])\s+"
                t, cues = LEAD_IN, []
                for text in filter(None, (s.strip() for s in re.split(split, sc[f"narration_{lang}"]))):
                    d = count_zh_units(text) / ZH_CHARS_PER_SEC if zh else count_en_words(text) / EN_WORDS_PER_SEC
                    cues.append({"start": round(t, 3), "end": round(t + d, 3), "text": text})
                    t += d
                frames = round((t + TAIL) * FPS)
                scenes.append({
                    "id": sc["id"], "chapterNum": ch["chapter_num"], "chapterTitle": ch[f"title_{lang}"],
                    "title": sc["on_screen_title_zh" if zh else "on_screen_title"],
                    "bullets": sc["on_screen_bullets_zh" if zh else "on_screen_bullets"],
                    "startFrame": frame, "durationInFrames": frames, "cues": cues})
                frame += frames
        out = ROOT / "video" / "src" / "data" / f"timeline_{ep}_{lang}.json"
        out.write_text(json.dumps({"episode": ep, "lang": lang, "estimated": True, "fps": FPS, "width": 1920, "height": 1080,
                                   "totalFrames": frame, "logoFile": script["meta"]["logo_path"], "scenes": scenes},
                                  ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(f"{out.relative_to(ROOT)}: {len(scenes)} scenes, {frame / FPS / 60:.1f} min (estimated)")


if __name__ == "__main__":
    main()
