#!/usr/bin/env python3
"""Edge TTS narration, SRT subtitles and Remotion timelines for the standalone ZH / EN videos.

Adapted from reconfigurable-int8-mac ep01 build_audio.py, with three changes:
  * WordBoundary events give word-level timing, so frag reveals / animation keys in
    video_cues.json lock to the exact word where an anchor phrase starts.
  * Subtitles are cut from the DISPLAY text and timed through the word map, so TTS
    pronunciation spellings can never leak into the .srt.
  * Optional audio inserts (e.g. the Stay Hungry clip) are spliced between narration parts.

Run with the project venv (needs edge-tts):
  .venv/bin/python scripts/build_audio.py --skip-existing
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import math
import re
import subprocess
from pathlib import Path
from typing import Any

import edge_tts

PROJECT_ROOT = Path(__file__).resolve().parent.parent
SCRIPT_PATH = PROJECT_ROOT / "scripts" / "script.json"
PRON_PATHS = {
    "zh": PROJECT_ROOT / "scripts" / "zh_pronunciation.json",
    "en": PROJECT_ROOT / "scripts" / "en_pronunciation.json",
}
OUTPUT_DIR = PROJECT_ROOT / "output" / "video"
AUDIO_DIR = OUTPUT_DIR / "audio"
DATA_DIR = PROJECT_ROOT / "video" / "src" / "data"
TICKS_PER_SEC = 10_000_000.0
SAMPLE_RATE = 48000


# ---------------------------------------------------------------- pronunciation
def load_overrides(lang: str) -> list[tuple[str, str]]:
    path = PRON_PATHS[lang]
    if not path.exists():
        return []
    data = json.loads(path.read_text(encoding="utf-8"))
    return [(o["display"], o["tts"]) for o in data.get("overrides", []) if o.get("display") and o.get("tts")]


def apply_pron(text: str, overrides: list[tuple[str, str]]) -> str:
    for disp, tts in overrides:
        text = text.replace(disp, tts)
    return text


# ---------------------------------------------------------------- media helpers
def ffprobe_duration(path: Path) -> float:
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(res.stdout.strip())


def fmt_srt(sec: float) -> str:
    ms = max(0, int(round(sec * 1000)))
    return f"{ms // 3_600_000:02d}:{ms % 3_600_000 // 60_000:02d}:{ms % 60_000 // 1000:02d},{ms % 1000:03d}"


# ---------------------------------------------------------------- subtitle chunking (display text)
def split_zh(text: str, max_len: int = 24) -> list[str]:
    parts = [p for p in re.split(r"(?<=[，。；：！？])|(?<=——)", text) if p.strip()]
    out: list[str] = []
    for p in parts:
        if out and len(out[-1]) + len(p) <= max_len and not out[-1].endswith(("。", "！", "？")):
            out[-1] += p
        else:
            out.append(p)
    final: list[str] = []
    for c in out:
        while len(c) > max_len + 6:
            cut = max_len
            # do not split inside an ASCII word
            while 4 < cut < len(c) and c[cut - 1].isascii() and c[cut].isascii() and c[cut] != " ":
                cut -= 1
            final.append(c[:cut])
            c = c[cut:]
        final.append(c)
    return [c for c in final if c.strip()]


def split_en(text: str, max_len: int = 84) -> list[str]:
    parts = [p for p in re.split(r"(?<=[,;:\.\!\?])\s+|(?<=—)", text) if p.strip()]
    out: list[str] = []
    for p in parts:
        if out and len(out[-1]) + 1 + len(p) <= max_len and not out[-1].endswith((".", "!", "?")):
            out[-1] = out[-1] + ("" if out[-1].endswith("—") else " ") + p
        else:
            out.append(p)
    final: list[str] = []
    for c in out:
        if len(c) <= max_len:
            final.append(c)
            continue
        cur = ""
        for w in c.split(" "):
            cand = f"{cur} {w}".strip()
            if len(cand) <= max_len:
                cur = cand
            else:
                final.append(cur)
                cur = w
        if cur:
            final.append(cur)
    return final


# ---------------------------------------------------------------- TTS with word map
def word_positions(tts_text: str, words: list[dict[str, Any]]) -> int:
    """Attach `pos` (char index in tts_text) to each word by sequential search. Returns misses."""
    cursor = 0
    misses = 0
    low = tts_text.lower()
    for w in words:
        tok = w["text"].strip()
        idx = low.find(tok.lower(), cursor) if tok else -1
        if idx < 0 or idx - cursor > 40:
            w["pos"] = cursor
            misses += 1
        else:
            w["pos"] = idx
            cursor = idx + len(tok)
    return misses


async def synth_part(sem: asyncio.Semaphore, key: str, tts_text: str, voice: str, skip_existing: bool) -> dict[str, Any]:
    mp3 = AUDIO_DIR / f"{key}.mp3"
    meta_path = AUDIO_DIR / f"{key}.words.json"
    digest = hashlib.sha256(f"{voice}\n{tts_text}".encode("utf-8")).hexdigest()[:16]
    if skip_existing and mp3.exists() and meta_path.exists():
        meta = json.loads(meta_path.read_text(encoding="utf-8"))
        if meta.get("hash") == digest:
            return meta
    async with sem:
        last: Exception | None = None
        for attempt in range(1, 4):
            try:
                comm = edge_tts.Communicate(tts_text, voice, boundary="WordBoundary")
                audio = bytearray()
                words: list[dict[str, Any]] = []
                async for ch in comm.stream():
                    if ch["type"] == "audio":
                        audio.extend(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        st = ch["offset"] / TICKS_PER_SEC
                        words.append({"start": round(st, 3), "end": round(st + ch["duration"] / TICKS_PER_SEC, 3), "text": ch["text"]})
                if not audio or not words:
                    raise RuntimeError("empty audio or no word boundaries")
                mp3.write_bytes(bytes(audio))
                misses = word_positions(tts_text, words)
                meta = {"hash": digest, "tts_text": tts_text, "duration": ffprobe_duration(mp3), "words": words, "misses": misses}
                meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
                print(f"[TTS] {key}: {meta['duration']:.2f}s, {len(words)} words, {misses} unmatched", flush=True)
                return meta
            except Exception as exc:  # network hiccups
                last = exc
                print(f"[WARN] {key} attempt {attempt}/3: {exc}", flush=True)
                await asyncio.sleep(2.0 * attempt)
        raise RuntimeError(f"TTS failed for {key}: {last}")


def time_at(meta: dict[str, Any], tts_offset: int) -> float:
    """Start time of the first word whose tts position >= tts_offset."""
    for w in meta["words"]:
        if w["pos"] >= tts_offset:
            return w["start"]
    return meta["words"][-1]["end"]


# ---------------------------------------------------------------- scene planning
def split_parts(narr: str, inserts: list[dict[str, Any]]) -> list[str]:
    parts: list[str] = []
    rest = narr
    for ins in inserts:
        i = rest.index(ins["after"]) + len(ins["after"])
        parts.append(rest[:i].strip())
        rest = rest[i:]
    parts.append(rest.strip())
    return parts


def build(args: argparse.Namespace) -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    data = json.loads(SCRIPT_PATH.read_text(encoding="utf-8"))
    meta = data["meta"]
    fps = int(meta["fps"])
    langs = ["zh", "en"] if args.lang == "both" else [args.lang]
    scenes = [(ch, sc) for ch in data["chapters"] for sc in ch["scenes"]]
    if args.only:
        scenes = [(ch, sc) for ch, sc in scenes if sc["id"] in set(args.only)]

    for lang in langs:
        overrides = load_overrides(lang)
        voice = meta["voices"][lang]
        sem = asyncio.Semaphore(args.workers)
        jobs: list[tuple[str, str, str]] = []  # key, display, tts
        plan: dict[str, list[tuple[str, str]]] = {}
        for _, sc in scenes:
            choreo = sc[f"choreo_{lang}"]
            parts = split_parts(sc[f"narration_{lang}"], choreo.get("insert", []))
            plan[sc["id"]] = []
            for k, disp in enumerate(parts):
                key = f"{sc['id']}_{lang}_p{k}"
                plan[sc["id"]].append((key, disp))
                jobs.append((key, disp, apply_pron(disp, overrides)))

        async def run_all() -> dict[str, dict[str, Any]]:
            res = await asyncio.gather(*(synth_part(sem, k, t, voice, args.skip_existing) for k, _, t in jobs))
            return {k: r for (k, _, _), r in zip(jobs, res)}

        metas = asyncio.run(run_all())
        if args.only:
            print(f"[INFO] --only given: synthesized {len(jobs)} part(s); timeline/track not rebuilt.")
            continue

        timeline_scenes: list[dict[str, Any]] = []
        srt_cues: list[tuple[float, float, str]] = []
        scene_wavs: list[Path] = []
        frame = 0
        for ch, sc in scenes:
            sid = sc["id"]
            choreo = sc[f"choreo_{lang}"]
            inserts = choreo.get("insert", [])
            lead = float(sc["lead_in"])
            # layout: lead, part0, [gap_before, clip, gap_after, part1]..., tail
            pieces: list[tuple[str, Any, float]] = [("sil", None, lead)]
            part_start: list[float] = []
            t = lead
            for k, (key, disp) in enumerate(plan[sid]):
                part_start.append(t)
                d = metas[key]["duration"]
                pieces.append(("file", AUDIO_DIR / f"{key}.mp3", d))
                t += d
                if k < len(inserts):
                    ins = inserts[k]
                    clip = PROJECT_ROOT / ins["audio"]
                    cd = ffprobe_duration(clip)
                    pieces += [("sil", None, ins["gap_before"]), ("clip", clip, cd), ("sil", None, ins["gap_after"])]
                    ins["_sec"] = t + ins["gap_before"]
                    ins["_dur"] = cd
                    t += ins["gap_before"] + cd + ins["gap_after"]
            raw = t + float(sc["tail_pad"])
            dur_frames = math.ceil(raw * fps)
            dur_sec = dur_frames / fps
            pieces.append(("sil", None, dur_sec - t))

            def locate(phrase: str) -> float:
                """Scene-local seconds at which `phrase` starts being spoken."""
                for k, (key, disp) in enumerate(plan[sid]):
                    i = disp.find(phrase)
                    if i >= 0:
                        off = len(apply_pron(disp[:i], overrides))
                        return round(part_start[k] + time_at(metas[key], off), 3)
                raise SystemExit(f"{sid}.{lang}: anchor not found in parts: {phrase!r}")

            reveals = [{"sec": locate(r["at"]), "frags": r["f"], "at": r["at"]} for r in choreo.get("reveals", [])]
            for ins in inserts:  # the frag that carries the clip is revealed by its own anchor; nothing extra
                pass
            anim = None
            if choreo.get("anim"):
                a = choreo["anim"]
                anim = {"start": a["start"], "keys": [[locate(p), tt] for p, tt in a["keys"]], "after": a["after"]}

            # subtitles from display text
            scene_t0 = frame / fps
            for k, (key, disp) in enumerate(plan[sid]):
                chunks = split_zh(disp) if lang == "zh" else split_en(disp)
                pos = 0
                starts: list[float] = []
                for c in chunks:
                    i = disp.find(c, pos)
                    pos = i + len(c)
                    starts.append(part_start[k] + time_at(metas[key], len(apply_pron(disp[:i], overrides))))
                part_end = part_start[k] + metas[key]["words"][-1]["end"]
                for j, c in enumerate(chunks):
                    st = starts[j]
                    en = starts[j + 1] - 0.05 if j + 1 < len(chunks) else part_end + 0.25
                    srt_cues.append((scene_t0 + st, scene_t0 + max(en, st + 0.4), c.strip()))

            # scene wav
            wav = AUDIO_DIR / f"scene_{sid}_{lang}.wav"
            render_scene_wav(pieces, dur_sec, wav)
            scene_wavs.append(wav)

            timeline_scenes.append({
                "id": sid,
                "slideIndex": sc["slide_index"],
                "chapterNum": ch["chapter_num"],
                "chapterTitle": ch[f"title_{lang}"],
                "startFrame": frame,
                "durationInFrames": dur_frames,
                "startSec": round(frame / fps, 4),
                "durationSec": round(dur_sec, 4),
                "leadInSec": lead,
                "speechSec": round(t - lead, 3),
                "init": choreo.get("init", []),
                "reveals": reveals,
                "anim": anim,
                "inserts": [{"sec": round(i["_sec"], 3), "dur": round(i["_dur"], 3), "audio": i["audio"]} for i in inserts],
            })
            frame += dur_frames

        total_sec = frame / fps
        tag = f"{args.tag}_{lang}"
        m4a = AUDIO_DIR / f"{tag}.m4a"
        concat_wavs(scene_wavs, m4a)
        srt = OUTPUT_DIR / f"{args.tag}.{lang}.srt"
        write_srt(srt_cues, srt, total_sec)
        manifest = {
            "tag": tag, "lang": lang, "fps": fps, "width": 1920, "height": 1080,
            "totalFrames": frame, "totalDurationSec": round(total_sec, 4), "voice": voice,
            "revealStagger": meta.get("reveal_stagger", 0.35),
            "scenes": timeline_scenes,
        }
        txt = json.dumps(manifest, ensure_ascii=False, indent=1) + "\n"
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        (DATA_DIR / f"timeline_{lang}.json").write_text(txt, encoding="utf-8")
        (OUTPUT_DIR / f"timeline_{lang}.json").write_text(txt, encoding="utf-8")
        print(f"[DONE-{lang.upper()}] {len(timeline_scenes)} scenes, {total_sec:.2f}s ({frame} frames) | "
              f"audio {ffprobe_duration(m4a):.3f}s -> {m4a.relative_to(PROJECT_ROOT)} | srt {srt.relative_to(PROJECT_ROOT)}")


def render_scene_wav(pieces: list[tuple[str, Any, float]], dur_sec: float, out: Path) -> None:
    """Concatenate silence / speech / clip pieces into one exact-length 48 kHz stereo WAV."""
    cmd = ["ffmpeg", "-y", "-v", "error"]
    filters: list[str] = []
    labels: list[str] = []
    n_in = 0
    for idx, (kind, path, d) in enumerate(pieces):
        lbl = f"p{idx}"
        if kind == "sil":
            if d <= 0.0005:
                continue
            filters.append(f"anullsrc=r={SAMPLE_RATE}:cl=stereo,atrim=0:{d:.6f}[{lbl}]")
        else:
            cmd += ["-i", str(path)]
            gain = ",volume=1.0" if kind == "file" else ",volume=0.95"
            filters.append(
                f"[{n_in}:a]aresample={SAMPLE_RATE},aformat=sample_fmts=fltp:channel_layouts=stereo{gain},"
                f"apad=whole_dur={d:.6f},atrim=0:{d:.6f},asetpts=PTS-STARTPTS[{lbl}]"
            )
            n_in += 1
        labels.append(f"[{lbl}]")
    filters.append(f"{''.join(labels)}concat=n={len(labels)}:v=0:a=1,apad=whole_dur={dur_sec:.6f},atrim=0:{dur_sec:.6f}[out]")
    cmd += ["-filter_complex", ";".join(filters), "-map", "[out]", "-c:a", "pcm_s16le", str(out)]
    subprocess.run(cmd, check=True)


def concat_wavs(wavs: list[Path], out_m4a: Path) -> None:
    lst = out_m4a.with_suffix(".concat.txt")
    lst.write_text("".join(f"file '{w.resolve().as_posix()}'\n" for w in wavs), encoding="utf-8")
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c:a", "aac", "-b:a", "192k", str(out_m4a)],
        check=True,
    )


def write_srt(cues: list[tuple[float, float, str]], path: Path, total: float) -> None:
    lines: list[str] = []
    prev = 0.0
    n = 0
    for st, en, txt in cues:
        st = max(st, prev)
        en = min(max(en, st + 0.4), total)
        if en - st < 0.15 or not txt:
            continue
        n += 1
        lines += [str(n), f"{fmt_srt(st)} --> {fmt_srt(en)}", txt, ""]
        prev = en
    path.write_text("\n".join(lines), encoding="utf-8")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--tag", default="nsysu-csie-ai-system-design")
    ap.add_argument("--lang", default="both", choices=["both", "zh", "en"])
    ap.add_argument("--workers", type=int, default=6)
    ap.add_argument("--skip-existing", action="store_true", help="reuse cached parts whose text hash is unchanged")
    ap.add_argument("--only", nargs="*", help="synthesize only these scene ids (no timeline/track rebuild)")
    build(ap.parse_args())
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
