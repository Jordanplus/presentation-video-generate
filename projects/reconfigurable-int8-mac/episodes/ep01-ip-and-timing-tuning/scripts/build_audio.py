#!/usr/bin/env python3
"""High-concurrency Edge TTS synthesis for independent standalone ZH and EN video editions."""

from __future__ import annotations

import argparse
import asyncio
import json
import math
import re
import subprocess
from pathlib import Path
from typing import Any

import edge_tts

EP_ROOT = Path(__file__).resolve().parent.parent
SCRIPT_PATH = EP_ROOT / "scripts" / "script.json"
ZH_PRONUNCIATION_PATH = EP_ROOT / "scripts" / "zh_pronunciation.json"
EN_PRONUNCIATION_PATH = EP_ROOT / "scripts" / "en_pronunciation.json"
AUDIO_DIR = EP_ROOT / "output" / "audio"
OUTPUT_DIR = EP_ROOT / "output"
TIMELINE_ZH_PATH = EP_ROOT / "video" / "src" / "data" / "timeline_zh.json"
TIMELINE_EN_PATH = EP_ROOT / "video" / "src" / "data" / "timeline_en.json"

TICKS_PER_SEC = 10_000_000.0


def load_overrides(path: Path) -> list[tuple[str, str]]:
    """Load TTS pronunciation overrides (display -> tts) from JSON."""
    if not path.exists():
        return []
    data = json.loads(path.read_text(encoding="utf-8"))
    pairs: list[tuple[str, str]] = []
    for item in data.get("overrides", []):
        disp = item.get("display", "")
        tts = item.get("tts", "")
        if disp and tts:
            pairs.append((disp, tts))
    return pairs


def apply_pronunciation(text: str, overrides: list[tuple[str, str]]) -> str:
    """Replace display tokens with TTS-friendly spellings before synthesis."""
    out = text
    for disp, tts in overrides:
        out = out.replace(disp, tts)
    return out


def restore_display(text: str, overrides: list[tuple[str, str]]) -> str:
    """Restore original display tokens in reverse order for clean SRT subtitles."""
    out = text
    for disp, tts in reversed(overrides):
        out = out.replace(tts, disp)
    return out


def ffprobe_duration(path: Path) -> float:
    """Measure exact media duration in seconds using ffprobe."""
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(res.stdout.strip())


def format_srt_time(seconds: float) -> str:
    """Format seconds as HH:MM:SS,mmm for SRT."""
    ms_total = max(0, int(round(seconds * 1000)))
    hours = ms_total // 3_600_000
    ms_total %= 3_600_000
    minutes = ms_total // 60_000
    ms_total %= 60_000
    secs = ms_total // 1000
    millis = ms_total % 1000
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"


def split_zh_text(text: str, max_len: int = 26) -> list[str]:
    """Split long Traditional Chinese text into readable subtitle chunks."""
    text = text.strip()
    if len(text) <= max_len:
        return [text] if text else []

    parts = re.split(r"(?<=[，。；：、！？])|(?<=——)", text)
    parts = [p.strip() for p in parts if p.strip()]

    merged: list[str] = []
    for part in parts:
        if merged and len(merged[-1]) + len(part) <= max_len:
            merged[-1] += part
        else:
            merged.append(part)

    final: list[str] = []
    for chunk in merged:
        if len(chunk) <= max_len:
            final.append(chunk)
            continue
        remaining = chunk
        while len(remaining) > max_len:
            cut = min(max_len, len(remaining) // 2 + 4)
            while 1 < cut < len(remaining) and remaining[cut - 1].isascii() and remaining[cut].isascii():
                cut -= 1
            if cut <= 4:
                cut = max_len
            final.append(remaining[:cut].strip())
            remaining = remaining[cut:].strip()
        if remaining:
            final.append(remaining)
    return [c for c in final if c]


def split_en_text(text: str, max_len: int = 85) -> list[str]:
    """Split long English text into readable subtitle chunks."""
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) <= max_len:
        return [text] if text else []

    parts = re.split(r"(?<=[,;:\.\!\?])\s+|(?<=—)\s*", text)
    parts = [p.strip() for p in parts if p.strip()]

    merged: list[str] = []
    for part in parts:
        if merged and len(merged[-1]) + 1 + len(part) <= max_len:
            merged[-1] = f"{merged[-1]} {part}"
        else:
            merged.append(part)

    final: list[str] = []
    for chunk in merged:
        if len(chunk) <= max_len:
            final.append(chunk)
            continue
        words = chunk.split(" ")
        cur = ""
        for w in words:
            cand = f"{cur} {w}".strip() if cur else w
            if len(cand) <= max_len:
                cur = cand
            else:
                if cur:
                    final.append(cur)
                cur = w
        if cur:
            final.append(cur)
    return [c for c in final if c]


def fallback_cues(text: str, total_dur: float, lang: str) -> list[dict[str, Any]]:
    """Build proportional fallback cues if Edge TTS returns no boundary events."""
    chunks = split_zh_text(text) if lang == "zh" else split_en_text(text)
    if not chunks:
        return []
    weights = [max(1, len(c)) for c in chunks]
    total_w = sum(weights)
    cues: list[dict[str, Any]] = []
    t = 0.0
    for idx, (chunk, w) in enumerate(zip(chunks, weights)):
        dur = total_dur * (w / total_w)
        end = total_dur if idx == len(chunks) - 1 else t + dur
        cues.append({"start": t, "end": end, "text": chunk})
        t = end
    return cues


def subdivide_cues(raw_cues: list[dict[str, Any]], lang: str) -> list[dict[str, Any]]:
    """Subdivide overly long boundary cues proportionally by character length."""
    result: list[dict[str, Any]] = []
    for cue in raw_cues:
        start = cue["start"]
        end = cue["end"]
        text = cue["text"].strip()
        if not text:
            continue
        pieces = split_zh_text(text) if lang == "zh" else split_en_text(text)
        if len(pieces) <= 1:
            result.append({"start": start, "end": end, "text": text})
            continue
        total_chars = sum(max(1, len(p)) for p in pieces)
        span = max(0.2, end - start)
        t = start
        for idx, p in enumerate(pieces):
            part_dur = span * (max(1, len(p)) / total_chars)
            p_end = end if idx == len(pieces) - 1 else t + part_dur
            result.append({"start": t, "end": p_end, "text": p})
            t = p_end
    return result


async def synth_with_cues(
    sem: asyncio.Semaphore,
    sid: str,
    text: str,
    voice: str,
    out_mp3: Path,
    lang: str,
    overrides: list[tuple[str, str]],
    skip_existing: bool,
) -> tuple[str, str, list[dict[str, Any]], float]:
    """Synthesize MP3 via Edge TTS with bounded concurrency and retry, returning cues and duration."""
    cues_path = out_mp3.with_suffix(".cues.json")
    if skip_existing and out_mp3.exists() and out_mp3.stat().st_size > 0 and cues_path.exists():
        cues = json.loads(cues_path.read_text(encoding="utf-8"))
        dur = ffprobe_duration(out_mp3)
        return sid, lang, cues, dur

    tts_text = apply_pronunciation(text, overrides) if overrides else text

    async with sem:
        last_exc: Exception | None = None
        for attempt in range(1, 4):
            try:
                comm = edge_tts.Communicate(tts_text, voice, boundary="SentenceBoundary")
                raw_cues: list[dict[str, Any]] = []
                audio_bytes = bytearray()
                async for chunk in comm.stream():
                    ctype = chunk.get("type")
                    if ctype == "audio":
                        audio_bytes.extend(chunk["data"])
                    elif ctype in ("SentenceBoundary", "WordBoundary"):
                        offset_sec = chunk["offset"] / TICKS_PER_SEC
                        dur_sec = chunk["duration"] / TICKS_PER_SEC
                        cue_text = chunk["text"]
                        if overrides:
                            cue_text = restore_display(cue_text, overrides)
                        raw_cues.append(
                            {
                                "start": offset_sec,
                                "end": offset_sec + dur_sec,
                                "text": cue_text,
                            }
                        )
                if not audio_bytes:
                    raise RuntimeError(f"Empty audio returned for {out_mp3.name} ({voice})")
                out_mp3.write_bytes(bytes(audio_bytes))
                actual_dur = ffprobe_duration(out_mp3)
                cues = (
                    fallback_cues(text, actual_dur, lang)
                    if not raw_cues
                    else subdivide_cues(raw_cues, lang)
                )
                cues_path.write_text(json.dumps(cues, ensure_ascii=False, indent=2), encoding="utf-8")
                print(f"[TTS-{lang.upper()}] {sid}: {actual_dur:.2f}s ({len(cues)} cues)", flush=True)
                return sid, lang, cues, actual_dur
            except Exception as exc:
                last_exc = exc
                print(f"[WARN] {sid}_{lang} attempt {attempt}/3 failed: {exc}", flush=True)
                await asyncio.sleep(1.5 * attempt)
        raise RuntimeError(f"Failed TTS for {sid}_{lang}: {last_exc}") from last_exc


def concat_audio_track(
    scene_mp3s: list[Path],
    scene_durations: list[float],
    lead_in: float,
    out_m4a: Path,
) -> None:
    """Concatenate per-scene MP3s with exact per-scene lead-in and tail padding into AAC M4A."""
    cmd = ["ffmpeg", "-y"]
    for p in scene_mp3s:
        cmd.extend(["-i", str(p)])

    lead_ms = int(round(lead_in * 1000))
    filters: list[str] = []
    labels: list[str] = []
    for idx, dur in enumerate(scene_durations):
        lbl = f"a{idx}"
        labels.append(f"[{lbl}]")
        filters.append(
            f"[{idx}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,"
            f"adelay={lead_ms}|{lead_ms},apad=whole_dur={dur:.6f},"
            f"atrim=0:{dur:.6f},asetpts=PTS-STARTPTS[{lbl}]"
        )

    filter_complex = ";".join(filters) + f";{''.join(labels)}concat=n={len(scene_mp3s)}:v=0:a=1[outa]"
    cmd.extend(["-filter_complex", filter_complex, "-map", "[outa]", "-c:a", "aac", "-b:a", "192k", str(out_m4a)])
    subprocess.run(cmd, check=True, capture_output=True, text=True)


def write_srt(cues: list[dict[str, Any]], out_path: Path) -> None:
    """Write monotonic, non-overlapping UTF-8 SRT file."""
    lines: list[str] = []
    prev_end = 0.0
    idx = 1
    for cue in cues:
        start = max(cue["start"], prev_end)
        end = max(cue["end"], start + 0.35)
        if start >= cue["max_end"]:
            continue
        end = min(end, cue["max_end"])
        if end - start < 0.15:
            continue
        lines.append(str(idx))
        lines.append(f"{format_srt_time(start)} --> {format_srt_time(end)}")
        lines.append(cue["text"].strip())
        lines.append("")
        prev_end = end
        idx += 1
    out_path.write_text("\n".join(lines), encoding="utf-8")


def build_edition(
    lang: str,
    tag_base: str,
    selected_chapters: list[dict[str, Any]],
    synth_results: dict[tuple[str, str], tuple[list[dict[str, Any]], float]],
    meta: dict[str, Any],
    fps: int,
    lead_in: float,
    tail_pad: float,
    locked_map: dict[str, dict[str, Any]],
    unlocked_set: set[str],
) -> None:
    """Assemble standalone timeline JSON, M4A audio, and SRT subtitles for one language edition."""
    tag = f"{tag_base}_{lang}"
    mp3_list: list[Path] = []
    durations: list[float] = []
    all_cues: list[dict[str, Any]] = []
    timeline_scenes: list[dict[str, Any]] = []
    current_frame = 0

    for ch in selected_chapters:
        ch_num = ch["chapter_num"]
        for sc in ch["scenes"]:
            sid = sc["id"]
            cues, speech_dur = synth_results[(sid, lang)]
            mp3_path = AUDIO_DIR / f"{sid}_{lang}.mp3"

            if locked_map and sid not in unlocked_set:
                if sid not in locked_map:
                    raise SystemExit(f"Scene {sid} not found in locked timeline for {lang}.")
                dur_frames = int(locked_map[sid]["durationInFrames"])
                dur_sec = dur_frames / float(fps)
                if lead_in + speech_dur + 0.3 > dur_sec:
                    raise RuntimeError(
                        f"{sid} ({lang}): audio ({lead_in + speech_dur + 0.3:.2f}s) exceeds locked slot ({dur_sec:.2f}s)."
                    )
            else:
                raw_total = lead_in + speech_dur + tail_pad
                dur_frames = math.ceil(raw_total * fps)
                dur_sec = dur_frames / float(fps)

            start_sec = current_frame / float(fps)
            max_cue_end = start_sec + dur_sec - 0.1
            for c in cues:
                all_cues.append(
                    {
                        "start": start_sec + lead_in + c["start"],
                        "end": start_sec + lead_in + c["end"],
                        "max_end": max_cue_end,
                        "text": c["text"],
                    }
                )

            illust_rel: str | None = None
            if sc["visual_type"] in ("ai_illustration", "hybrid"):
                candidate = EP_ROOT / "assets" / "illustrations" / f"{sid}.png"
                if candidate.exists():
                    illust_rel = f"assets/illustrations/{sid}.png"
                elif sid == "ch01_s01":
                    hero = EP_ROOT / "assets" / "illustrations" / "ch01_s01_npu_mac_hero.png"
                    if hero.exists():
                        illust_rel = "assets/illustrations/ch01_s01_npu_mac_hero.png"

            scene_cues = [
                {
                    "start": round(lead_in + c["start"], 3),
                    "end": round(lead_in + c["end"], 3),
                    "text": c["text"],
                }
                for c in cues
            ]

            if lang == "zh":
                scene_obj: dict[str, Any] = {
                    "id": sid,
                    "chapterNum": ch_num,
                    "chapterTitle": ch["title_zh"],
                    "visualType": sc["visual_type"],
                    "onScreenTitle": sc["on_screen_title_zh"],
                    "onScreenBullets": sc.get("on_screen_bullets_zh", []),
                    "startFrame": current_frame,
                    "durationInFrames": dur_frames,
                    "startSec": round(start_sec, 4),
                    "durationSec": round(dur_sec, 4),
                    "audioDurationSec": round(speech_dur, 4),
                    "leadInSec": lead_in,
                    "illustrationFile": illust_rel,
                    "zhCues": scene_cues,
                }
            else:
                # Strictly 0 Chinese strings in pure-English manifest
                scene_obj = {
                    "id": sid,
                    "chapterNum": ch_num,
                    "chapterTitle": ch["title_en"],
                    "visualType": sc["visual_type"],
                    "onScreenTitle": sc["on_screen_title"],
                    "onScreenBullets": sc.get("on_screen_bullets", []),
                    "startFrame": current_frame,
                    "durationInFrames": dur_frames,
                    "startSec": round(start_sec, 4),
                    "durationSec": round(dur_sec, 4),
                    "audioDurationSec": round(speech_dur, 4),
                    "leadInSec": lead_in,
                    "illustrationFile": illust_rel,
                    "enCues": scene_cues,
                }

            timeline_scenes.append(scene_obj)
            mp3_list.append(mp3_path)
            durations.append(dur_sec)
            current_frame += dur_frames

    out_m4a = AUDIO_DIR / f"{tag}.m4a"
    out_srt = OUTPUT_DIR / f"{tag_base}.{lang}.srt"
    timeline_path = TIMELINE_ZH_PATH if lang == "zh" else TIMELINE_EN_PATH

    print(f"[MUX-AUDIO] Building {out_m4a.name} ({len(mp3_list)} scenes)...", flush=True)
    concat_audio_track(mp3_list, durations, lead_in, out_m4a)
    write_srt(all_cues, out_srt)

    total_sec = round(current_frame / float(fps), 4)
    manifest = {
        "tag": tag,
        "lang": lang,
        "fps": fps,
        "width": 1920,
        "height": 1080,
        "totalFrames": current_frame,
        "totalDurationSec": total_sec,
        "voice": meta["voices"][lang],
        "logoFile": meta.get("logo_path", "assets/brand/arvinsa-logo-reverse.png"),
        "scenes": timeline_scenes,
    }
    manifest_text = json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
    timeline_path.parent.mkdir(parents=True, exist_ok=True)
    timeline_path.write_text(manifest_text, encoding="utf-8")
    (OUTPUT_DIR / f"timeline_{lang}.json").write_text(manifest_text, encoding="utf-8")

    print(f"[DONE-{lang.upper()}] Total={total_sec:.2f}s ({current_frame} frames @ {fps}fps)")
    print(f"          Audio    : {out_m4a} ({ffprobe_duration(out_m4a):.3f}s)")
    print(f"          SRT      : {out_srt}")
    print(f"          Timeline : {timeline_path}")


async def async_main(args: argparse.Namespace) -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    data = json.loads(SCRIPT_PATH.read_text(encoding="utf-8"))
    zh_overrides = load_overrides(ZH_PRONUNCIATION_PATH)
    en_overrides = load_overrides(EN_PRONUNCIATION_PATH)
    print(f"[INFO] Loaded {len(zh_overrides)} ZH and {len(en_overrides)} EN overrides (workers={args.workers}).")

    selected_chapters = [
        ch for ch in data["chapters"] if args.all or ch["chapter_num"] in (args.chapters or [])
    ]
    if not selected_chapters:
        raise SystemExit("No chapters selected. Use --chapters 1 or --all.")

    langs = ["zh", "en"] if args.lang == "both" else [args.lang]
    sem = asyncio.Semaphore(args.workers)
    meta = data["meta"]

    tasks = []
    for ch in selected_chapters:
        for sc in ch["scenes"]:
            sid = sc["id"]
            if "zh" in langs:
                tasks.append(
                    synth_with_cues(
                        sem,
                        sid,
                        sc["narration_zh"],
                        meta["voices"]["zh"],
                        AUDIO_DIR / f"{sid}_zh.mp3",
                        "zh",
                        zh_overrides,
                        args.skip_existing,
                    )
                )
            if "en" in langs:
                tasks.append(
                    synth_with_cues(
                        sem,
                        sid,
                        sc["narration_en"],
                        meta["voices"]["en"],
                        AUDIO_DIR / f"{sid}_en.mp3",
                        "en",
                        en_overrides,
                        args.skip_existing,
                    )
                )

    results_list = await asyncio.gather(*tasks)
    synth_results: dict[tuple[str, str], tuple[list[dict[str, Any]], float]] = {
        (sid, lang): (cues, dur) for sid, lang, cues, dur in results_list
    }

    locked_map: dict[str, dict[str, Any]] = {}
    unlocked_set = set(args.unlock_scenes or [])
    if args.lock_timeline:
        lock_path = Path(args.lock_timeline)
        if not lock_path.exists():
            raise SystemExit(f"Locked timeline file not found: {lock_path}")
        lock_data = json.loads(lock_path.read_text(encoding="utf-8"))
        locked_map = {s["id"]: s for s in lock_data.get("scenes", [])}

    for lang in langs:
        build_edition(
            lang=lang,
            tag_base=args.tag,
            selected_chapters=selected_chapters,
            synth_results=synth_results,
            meta=meta,
            fps=args.fps,
            lead_in=args.lead_in,
            tail_pad=args.tail_pad,
            locked_map=locked_map,
            unlocked_set=unlocked_set,
        )


def main() -> int:
    parser = argparse.ArgumentParser(description="High-concurrency Edge TTS builder for standalone ZH/EN editions.")
    parser.add_argument("--chapters", type=int, nargs="+", help="Chapter numbers to build")
    parser.add_argument("--all", action="store_true", help="Build all chapters")
    parser.add_argument("--tag", default="ep01", help="Base output filename tag (default: ep01)")
    parser.add_argument("--lang", default="both", choices=["both", "zh", "en"], help="Language edition(s) to build")
    parser.add_argument("--workers", type=int, default=8, help="Concurrent async TTS requests (default: 8)")
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--lead-in", type=float, default=0.6)
    parser.add_argument("--tail-pad", type=float, default=0.9)
    parser.add_argument("--lock-timeline", help="Path to existing timeline JSON to keep scene frames fixed")
    parser.add_argument("--unlock-scenes", nargs="*", default=[], help="Scene IDs allowed to recompute duration")
    parser.add_argument("--skip-existing", action="store_true", help="Reuse cached MP3 and cues.json when present")
    args = parser.parse_args()
    asyncio.run(async_main(args))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
