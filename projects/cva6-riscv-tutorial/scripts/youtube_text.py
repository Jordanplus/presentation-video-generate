#!/usr/bin/env python3
"""Title and description of every film for YouTube: youtube_text.py -> output/youtube/<ep>_<lang>.txt (first line: the title).

The texts and, once uploaded, the video ids are in docs/youtube.json; the chapter times come from the timelines the films were made with."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
cfg = json.loads((ROOT / "docs/youtube.json").read_text(encoding="utf-8"))
out = ROOT / "output/youtube"
out.mkdir(parents=True, exist_ok=True)

SAY = {
    "zh": dict(this="（本影片為中文版，提供繁體中文字幕。）", other="English version（英文版）：", series="全系列：", chapters="章節時間軸 Chapters：", ep="第 {} 集",
               note="影片中的週期數來自 RTL 模擬，面積、時序與功耗來自 placement 之前的分析，都不是實際晶片的量測。旁白為合成語音。\nCVA6 是 Eclipse Foundation 的商標，本系列未經 Eclipse Foundation 或 OpenHW 背書。"),
    "en": dict(this="(English narration with English subtitles.)", other="Chinese version (中文版): ", series="All episodes:", chapters="Chapters:", ep="Ep. {}",
               note="Cycle counts come from RTL simulation; area, timing, and power come from pre-layout analysis. None were measured on silicon. The narration is a synthetic voice.\nCVA6 is a trademark of the Eclipse Foundation. This series is not endorsed by the Eclipse Foundation or OpenHW."),
}
link = lambda i: f"https://youtu.be/{i}"

for ep, e in cfg["episodes"].items():
    chapters = json.loads((ROOT / f"episodes/{ep}/scripts/script.json").read_text(encoding="utf-8"))["chapters"]
    for lang, other in (("zh", "en"), ("en", "zh")):
        say, tl = SAY[lang], json.loads((ROOT / f"video/src/data/timeline_{ep}_{lang}.json").read_text(encoding="utf-8"))
        start = {s["id"]: s["startFrame"] / tl["fps"] for s in tl["scenes"]}
        rows = []
        for c in chapters:
            t = int(start[c["scenes"][0]["id"]])
            rows.append(f"{t // 60:02d}:{t % 60:02d} {c['title_' + lang]}")
        assert rows[0].startswith("00:00 "), rows[0]
        parts = [e["text_" + lang] + "\n" + say["this"]]
        if cfg["ids"][ep][other]:
            parts.append(say["other"] + link(cfg["ids"][ep][other]))
        done = [(int(k[2:]), v[lang]) for k, v in cfg["ids"].items() if v[lang]]
        if done:
            parts.append("\n".join([say["series"], *(f"{say['ep'].format(n)} {link(i)}" for n, i in done)]))
        parts += ["Arvinsa Official Website: https://www.arvinsa.ai/en\nContact Info: mcgrady.chen@arvinsa.ai", say["chapters"] + "\n" + "\n".join(rows), say["note"]]
        title, text = e["title_" + lang], "\n\n".join(parts)
        # YouTube: a title of at most 100 characters, a description of at most 5000 bytes, neither with < or >
        assert len(title) <= 100 and len(text.encode()) <= 5000 and not set("<>") & set(title + text), (ep, lang, len(title), len(text.encode()))
        (out / f"{ep}_{lang}.txt").write_text(title + "\n\n" + text + "\n", encoding="utf-8")
        print(ep, lang, len(title), len(text.encode()))
