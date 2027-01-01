#!/usr/bin/env python3
"""Render one episode in one language: scene by scene, then join, add sound and subtitles.

usage: scripts/render.py ep01 zh|en [--draft] [--concurrency 8]
Stops when a check of the episode is missing (scripts/qa_gate.py of the repository); --draft renders without the checks.
A scene is rendered again only when its picture, the shared components, its place in the timeline or its cues changed
(output/<ep>/chunks_<lang>/<scene>.key). --draft renders at half size.
Out, under output/<ep>/: <ep>_<lang>.mp4 (H.264 1080p30, AAC, a soft subtitle track). The sound is brought to -16 LUFS.
"""
import argparse
import hashlib
import json
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT.parent.parent / "scripts"))
import qa_gate  # noqa: E402
VIDEO = ROOT / "video"
LUFS = -16


def run(*cmd, **kw):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, **kw)
    if r.returncode:
        raise SystemExit(f"{cmd[0]} failed: {(r.stderr or r.stdout)[-1500:]}")
    return r


def probe(path, entries, stream=None):
    sel = ["-select_streams", stream] if stream else []
    return run("ffprobe", "-v", "error", *sel, "-show_entries", entries, "-of", "csv=p=0", path).stdout.strip()


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ep")
    ap.add_argument("lang", choices=["zh", "en"])
    ap.add_argument("--draft", action="store_true")
    ap.add_argument("--concurrency", type=int, default=8)
    a = ap.parse_args()
    unit = f"{ROOT.name}/{a.ep}"
    if a.draft:
        print("draft: the checks of this episode were not looked at")
    else:
        missing = qa_gate.gate(unit, "render", [a.lang])
        if missing:
            raise SystemExit(qa_gate.report(f"{unit}（{a.lang}）", missing) + "\n只要看草稿：加 --draft")
        made_from = qa_gate.find(unit).snapshot(a.lang)  # taken now: what is edited during the render makes the film old
    out = ROOT / "output" / a.ep
    name = f"{a.ep}_{a.lang}" + ("_draft" if a.draft else "")
    chunks = out / f"chunks_{a.lang}{'_draft' if a.draft else ''}"
    chunks.mkdir(parents=True, exist_ok=True)
    tl = json.loads((VIDEO / f"src/data/timeline_{a.ep}_{a.lang}.json").read_text(encoding="utf-8"))
    if tl["estimated"]:
        raise SystemExit("the timeline is estimated: run build_audio.py first")

    work = qa_gate.find(unit)

    def key(sc) -> str:
        h = hashlib.sha256()
        for f in sorted(work.scene_sources(sc["id"], a.lang)):  # the same files the picture review covers
            h.update(f.read_bytes())
        h.update(json.dumps([sc, tl["totalFrames"]], ensure_ascii=False).encode())
        return h.hexdigest()

    keys = {sc["id"]: key(sc) for sc in tl["scenes"]}  # taken now: a file edited during the render must count as changed
    todo = [sc for sc in tl["scenes"] if not ((chunks / f"{sc['id']}.mp4").exists() and (chunks / f"{sc['id']}.key").exists()
                                             and (chunks / f"{sc['id']}.key").read_text() == keys[sc["id"]])]
    print(f"{name}: {len(todo)} of {len(tl['scenes'])} scenes to render", flush=True)
    if todo:
        bundle = chunks / ".bundle"
        run("npx", "remotion", "bundle", "src/index.ts", "--out-dir", bundle, "--log", "error", cwd=VIDEO)
        comp = f"{a.ep.capitalize()}{a.lang.capitalize()}"
        for sc in todo:
            mp4, first, n, t = chunks / f"{sc['id']}.mp4", sc["startFrame"], sc["durationInFrames"], time.time()
            run("npx", "remotion", "render", bundle, comp, mp4, f"--frames={first}-{first + n - 1}", "--codec=h264", "--crf=18", "--muted",
                "--image-format=jpeg", "--jpeg-quality=95", f"--concurrency={a.concurrency}", "--gl=angle", "--log=error",
                *(["--scale=0.5"] if a.draft else []), cwd=VIDEO)
            got = int(probe(mp4, "stream=nb_frames", "v:0"))
            if got != n:
                raise SystemExit(f"{sc['id']}: {got} frames, expected {n}")
            (chunks / f"{sc['id']}.key").write_text(keys[sc["id"]])
            print(f"  {sc['id']}: {n} frames, {n / (time.time() - t):.0f} frames/s", flush=True)

    listing = chunks / "concat.txt"
    listing.write_text("".join(f"file '{chunks / sc['id']}.mp4'\n" for sc in tl["scenes"]))
    track = out / f"{a.ep}_{a.lang}.wav"
    level = json.loads(re.search(r"\{[^{}]*\}", run("ffmpeg", "-hide_banner", "-i", track, "-af", f"loudnorm=I={LUFS}:TP=-1.5:LRA=11:print_format=json",
                                                      "-f", "null", "-").stderr).group())
    norm = (f"loudnorm=I={LUFS}:TP=-1.5:LRA=11:linear=true:measured_I={level['input_i']}:measured_TP={level['input_tp']}:"
            f"measured_LRA={level['input_lra']}:measured_thresh={level['input_thresh']}:offset={level['target_offset']}")
    iso = {"zh": "zho", "en": "eng"}[a.lang]
    final = out / f"{name}.mp4"
    run("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", 0, "-i", listing, "-i", track, "-i", out / f"{a.ep}.{a.lang}.srt",
        "-map", "0:v", "-map", "1:a", "-map", "2:s", "-c:v", "copy", "-af", norm, "-ar", 48000, "-c:a", "aac", "-b:a", "192k", "-c:s", "mov_text",
        *(["-metadata", "title=DRAFT - quality checks not done"] if a.draft else []), "-metadata:s:a:0", f"language={iso}", "-metadata:s:s:0", f"language={iso}", "-movflags", "+faststart", final)
    want = tl["totalFrames"] / tl["fps"]
    v, s = float(probe(final, "stream=duration", "v:0")), float(probe(final, "stream=duration", "a:0"))
    if abs(v - want) > 0.1 or abs(s - want) > 0.1:
        raise SystemExit(f"length: video {v}, sound {s}, timeline {want}")
    print(f"{final.relative_to(ROOT)}: {want:.1f} s, {final.stat().st_size / 1e6:.0f} MB, sound {level['input_i']} -> {LUFS} LUFS")
    if not a.draft:
        subprocess.run([sys.executable, "-B", qa_gate.__file__, "media", unit, "--lang", a.lang, "--snapshot", made_from], check=True)


if __name__ == "__main__":
    main()
