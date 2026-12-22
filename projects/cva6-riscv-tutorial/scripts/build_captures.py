#!/usr/bin/env python3
"""Copy the recorded sessions, demo/captures/*.json, to video/src/data/capture_*.json for the Replay component. Run it after
every new recording. The only change to the text: terminal colour codes and carriage returns are removed, and the console
events of the Linux session are joined and split into lines.

A session becomes {"seconds": [...], "lines": [...]}: seconds[i] is when lines[i] was recorded (its first character).
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NOISE = re.compile(r"\x1b\[[0-9;]*m|\r")


def session(pairs):
    return {"seconds": [t for t, _ in pairs], "lines": [NOISE.sub("", s) for _, s in pairs]}


def lines_of(events):
    out = [[events[0][0], ""]]
    for t, text in events:
        for part in re.findall(r"[^\n]*\n|[^\n]+$", text):
            if out[-1][1].endswith("\n"):
                out.append([t, ""])
            out[-1][1] += part
    return [[t, s.rstrip("\n")] for t, s in out]


for src in sorted((ROOT / "demo" / "captures").glob("*.json")):
    d = json.loads(src.read_text(encoding="utf-8"))
    if "events" in d:
        d.update(session(lines_of(d.pop("events"))))
    else:
        for boot in d["boots"]:
            boot.update(session(boot["lines"]))
    dest = ROOT / "video" / "src" / "data" / f"capture_{src.name}"
    dest.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(dest.relative_to(ROOT))
