#!/usr/bin/env python3
"""Render still frames of scenes: stills.py ep01 [--lang zh,en] [--at 0.98] [--out output/stills/ep01] <scene id> ...

--at is the point of the scene's length (0 to 1; several, comma-separated, are allowed). At 0.98 everything the narration
brings in is on screen and the closing fade has not begun. Files: <scene>_<lang>[_<at>].png.
"""
import argparse
import concurrent.futures
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser()
ap.add_argument("ep")
ap.add_argument("scenes", nargs="+")
ap.add_argument("--lang", default="zh,en")
ap.add_argument("--at", default="0.98")
ap.add_argument("--out")
a = ap.parse_args()
out = Path(a.out).resolve() if a.out else ROOT / "output" / "stills" / a.ep
out.mkdir(parents=True, exist_ok=True)
bundle = out / ".bundle"
subprocess.run(["npx", "remotion", "bundle", "src/index.ts", "--out-dir", str(bundle), "--log", "error"], cwd=ROOT / "video", check=True)
jobs = []
for lang in a.lang.split(","):
    tl = json.loads((ROOT / "video/src/data" / f"timeline_{a.ep}_{lang}.json").read_text())
    by_id = {s["id"]: s for s in tl["scenes"]}
    for sid in a.scenes:
        for p in a.at.split(","):
            s = by_id[sid]
            frame = s["startFrame"] + min(round(s["durationInFrames"] * float(p)), s["durationInFrames"] - 13)
            name = f"{sid}_{lang}" + (f"_{p}" if p != "0.98" else "") + ".png"
            jobs.append((f"{a.ep.capitalize()}{lang.capitalize()}", frame, out / name))


def render(job):
    comp, frame, path = job
    subprocess.run(["npx", "remotion", "still", str(bundle), comp, str(path), f"--frame={frame}", "--log", "error"], cwd=ROOT / "video", check=True)
    return path


with concurrent.futures.ThreadPoolExecutor(4) as pool:
    for path in pool.map(render, jobs):
        print(path)
