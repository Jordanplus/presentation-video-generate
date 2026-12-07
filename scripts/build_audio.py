#!/usr/bin/env python3
"""Synthesize bilingual Edge TTS audio, align per-scene timelines, and generate SRT subtitles."""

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

ROOT = Path(__file__).resolve().parent.parent
SCRIPT_PATH = ROOT / "scripts" / "script.json"
PRONUNCIATION_PATH = ROOT / "scripts" / "zh_pronunciation.json"
EN_PRONUNCIATION_PATH = ROOT / "scripts" / "en_pronunciation.json"
AUDIO_DIR = ROOT / "output" / "audio"
OUTPUT_DIR = ROOT / "output"
TIMELINE_VIDEO_PATH = ROOT / "video" / "src" / "data" / "timeline.json"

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


def load_zh_overrides() -> list[tuple[str, str]]:
    """Load Traditional Chinese TTS pronunciation overrides (display -> tts)."""
    return load_overrides(PRONUNCIATION_PATH)


def load_en_overrides() -> list[tuple[str, str]]:
    """Load English TTS pronunciation overrides (display -> tts)."""
    return load_overrides(EN_PRONUNCIATION_PATH)


def apply_zh_pronunciation(text: str, overrides: list[tuple[str, str]]) -> str:
    """Replace display tokens with TTS-friendly pronunciation spellings."""
    out = text
    for disp, tts in overrides:
        out = out.replace(disp, tts)
    return out


def restore_zh_display(text: str, overrides: list[tuple[str, str]]) -> str:
    """Restore original Traditional Chinese display tokens for SRT subtitles."""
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

    # Split after Chinese punctuation or em-dash while keeping punctuation attached
    parts = re.split(r"(?<=[，。；：、！？])|(?<=——)", text)
    parts = [p.strip() for p in parts if p.strip()]

    # Merge tiny fragments and further split any still-oversized pieces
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
        # Fallback split near midpoint without breaking ASCII tokens
        remaining = chunk
        while len(remaining) > max_len:
            cut = min(max_len, len(remaining) // 2 + 4)
            # Avoid cutting inside ASCII alphanumeric token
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
    text: str,
    voice: str,
    out_mp3: Path,
    lang: str,
    overrides: list[tuple[str, str]] | None = None,
    skip_existing: bool = False,
) -> list[dict[str, Any]]:
    """Synthesize MP3 via Edge TTS and capture/cache SentenceBoundary cues."""
    cues_path = out_mp3.with_suffix(".cues.json")
    if (
        skip_existing
        and out_mp3.exists()
        and out_mp3.stat().st_size > 0
        and cues_path.exists()
    ):
        return json.loads(cues_path.read_text(encoding="utf-8"))

    tts_text = apply_zh_pronunciation(text, overrides or []) if overrides else text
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
                cue_text = restore_zh_display(cue_text, overrides)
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
    cues = fallback_cues(text, actual_dur, lang) if not raw_cues else subdivide_cues(raw_cues, lang)
    cues_path.write_text(json.dumps(cues, ensure_ascii=False, indent=2), encoding="utf-8")
    return cues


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


async def async_main(args: argparse.Namespace) -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    TIMELINE_VIDEO_PATH.parent.mkdir(parents=True, exist_ok=True)

    data = json.loads(SCRIPT_PATH.read_text(encoding="utf-8"))
    zh_overrides = load_zh_overrides()
    en_overrides = load_en_overrides()
    print(f"[INFO] Loaded {len(zh_overrides)} ZH and {len(en_overrides)} EN pronunciation overrides.")

    locked_map: dict[str, dict[str, Any]] = {}
    unlocked_set = set(args.unlock_scenes or [])
    if args.lock_timeline:
        lock_path = Path(args.lock_timeline)
        if not lock_path.exists():
            raise SystemExit(f"Locked timeline file not found: {lock_path}")
        lock_data = json.loads(lock_path.read_text(encoding="utf-8"))
        locked_map = {s["id"]: s for s in lock_data.get("scenes", [])}
        print(f"[INFO] Locking scene durations to {lock_path} ({len(locked_map)} scenes; unlocked={sorted(unlocked_set)}).")

    meta = data["meta"]
    voice_zh = meta["voices"]["zh"]
    voice_en = meta["voices"]["en"]

    selected_chapters = []
    for ch in data["chapters"]:
        if args.all or ch["chapter_num"] in (args.chapters or []):
            selected_chapters.append(ch)

    if not selected_chapters:
        raise SystemExit("No chapters selected. Use --chapters 1 or --all.")

    fps = args.fps
    lead_in = args.lead_in
    tail_pad = args.tail_pad

    zh_mp3s: list[Path] = []
    en_mp3s: list[Path] = []
    scene_durations: list[float] = []
    timeline_scenes: list[dict[str, Any]] = []
    all_zh_cues: list[dict[str, Any]] = []
    all_en_cues: list[dict[str, Any]] = []

    current_frame = 0

    for ch in selected_chapters:
        ch_num = ch["chapter_num"]
        ch_title_en = ch["title_en"]
        ch_title_zh = ch["title_zh"]
        for sc in ch["scenes"]:
            sid = sc["id"]
            zh_mp3 = AUDIO_DIR / f"{sid}_zh.mp3"
            en_mp3 = AUDIO_DIR / f"{sid}_en.mp3"

            if args.only_zh:
                print(f"[TTS-ZH] Processing {sid} ({voice_zh})...", flush=True)
                zh_cues = await synth_with_cues(
                    sc["narration_zh"],
                    voice_zh,
                    zh_mp3,
                    "zh",
                    zh_overrides,
                    skip_existing=args.skip_existing,
                )
                en_cues = []
                dur_zh = ffprobe_duration(zh_mp3)
                if en_mp3.exists():
                    dur_en = ffprobe_duration(en_mp3)
                elif sid in locked_map:
                    dur_en = float(locked_map[sid]["enDurationSec"])
                else:
                    raise SystemExit(f"Missing EN audio {en_mp3} when using --only-zh.")
            else:
                print(f"[TTS] Processing {sid} ({voice_zh} / {voice_en})...", flush=True)
                zh_cues = await synth_with_cues(
                    sc["narration_zh"],
                    voice_zh,
                    zh_mp3,
                    "zh",
                    zh_overrides,
                    skip_existing=args.skip_existing,
                )
                en_cues = await synth_with_cues(
                    sc["narration_en"],
                    voice_en,
                    en_mp3,
                    "en",
                    en_overrides,
                    skip_existing=args.skip_existing,
                )
                dur_zh = ffprobe_duration(zh_mp3)
                dur_en = ffprobe_duration(en_mp3)

            if locked_map and sid not in unlocked_set:
                if sid not in locked_map:
                    raise SystemExit(f"Scene {sid} not found in locked timeline.")
                dur_frames = int(locked_map[sid]["durationInFrames"])
                dur_sec = dur_frames / float(fps)
                if lead_in + dur_zh + 0.3 > dur_sec:
                    raise RuntimeError(
                        f"{sid}: new ZH audio ({lead_in + dur_zh + 0.3:.2f}s with padding) "
                        f"exceeds locked slot ({dur_sec:.2f}s); video re-render required."
                    )
                if not args.only_zh and lead_in + dur_en + 0.3 > dur_sec:
                    raise RuntimeError(
                        f"{sid}: new EN audio ({lead_in + dur_en + 0.3:.2f}s with padding) "
                        f"exceeds locked slot ({dur_sec:.2f}s); video re-render required."
                    )
            else:
                raw_total = lead_in + max(dur_zh, dur_en) + tail_pad
                dur_frames = math.ceil(raw_total * fps)
                dur_sec = dur_frames / float(fps)

            start_sec = current_frame / float(fps)
            max_cue_end = start_sec + dur_sec - 0.1

            for c in zh_cues:
                all_zh_cues.append(
                    {
                        "start": start_sec + lead_in + c["start"],
                        "end": start_sec + lead_in + c["end"],
                        "max_end": max_cue_end,
                        "text": c["text"],
                    }
                )
            for c in en_cues:
                all_en_cues.append(
                    {
                        "start": start_sec + lead_in + c["start"],
                        "end": start_sec + lead_in + c["end"],
                        "max_end": max_cue_end,
                        "text": c["text"],
                    }
                )

            illust_rel: str | None = None
            if sc["visual_type"] in ("ai_illustration", "hybrid"):
                candidate = ROOT / "assets" / "illustrations" / f"{sid}.png"
                if candidate.exists():
                    illust_rel = f"assets/illustrations/{sid}.png"

            timeline_scenes.append(
                {
                    "id": sid,
                    "chapterNum": ch_num,
                    "chapterTitleEn": ch_title_en,
                    "chapterTitleZh": ch_title_zh,
                    "visualType": sc["visual_type"],
                    "onScreenTitle": sc["on_screen_title"],
                    "onScreenBullets": sc.get("on_screen_bullets", []),
                    "startFrame": current_frame,
                    "durationInFrames": dur_frames,
                    "startSec": round(start_sec, 4),
                    "durationSec": round(dur_sec, 4),
                    "zhDurationSec": round(dur_zh, 4),
                    "enDurationSec": round(dur_en, 4),
                    "leadInSec": lead_in,
                    "illustrationFile": illust_rel,
                    "zhCues": [
                        {
                            "start": round(lead_in + c["start"], 3),
                            "end": round(lead_in + c["end"], 3),
                            "text": c["text"],
                        }
                        for c in zh_cues
                    ],
                }
            )

            zh_mp3s.append(zh_mp3)
            en_mp3s.append(en_mp3)
            scene_durations.append(dur_sec)
            current_frame += dur_frames
            print(
                f"      {sid}: ZH={dur_zh:.2f}s, EN={dur_en:.2f}s -> "
                f"slot={dur_sec:.2f}s ({dur_frames} frames)"
            )

    out_zh_m4a = AUDIO_DIR / f"{args.tag}_zh.m4a"
    out_en_m4a = AUDIO_DIR / f"{args.tag}_en.m4a"
    print(f"[MUX-AUDIO] Building {out_zh_m4a.name}...")
    concat_audio_track(zh_mp3s, scene_durations, lead_in, out_zh_m4a)
    if not args.only_zh:
        print(f"[MUX-AUDIO] Building {out_en_m4a.name}...")
        concat_audio_track(en_mp3s, scene_durations, lead_in, out_en_m4a)

    out_zh_srt = OUTPUT_DIR / f"{args.tag}.zh.srt"
    out_en_srt = OUTPUT_DIR / f"{args.tag}.en.srt"
    write_srt(all_zh_cues, out_zh_srt)
    if not args.only_zh:
        write_srt(all_en_cues, out_en_srt)

    total_sec = round(current_frame / float(fps), 4)
    manifest = {
        "tag": args.tag,
        "fps": fps,
        "width": 1920,
        "height": 1080,
        "totalFrames": current_frame,
        "totalDurationSec": total_sec,
        "voices": {"zh": voice_zh, "en": voice_en},
        "logoFile": meta.get("logo_path", "assets/brand/arvinsa-logo-reverse.png"),
        "scenes": timeline_scenes,
    }
    manifest_text = json.dumps(manifest, ensure_ascii=False, indent=2)
    TIMELINE_VIDEO_PATH.write_text(manifest_text, encoding="utf-8")
    (OUTPUT_DIR / f"timeline_{args.tag}.json").write_text(manifest_text, encoding="utf-8")

    print(f"[DONE] Total synced timeline: {total_sec:.2f}s ({current_frame} frames @ {fps}fps)")
    print(f"       ZH audio : {out_zh_m4a} ({ffprobe_duration(out_zh_m4a):.3f}s)")
    print(f"       EN audio : {out_en_m4a} ({ffprobe_duration(out_en_m4a):.3f}s)")
    print(f"       ZH SRT   : {out_zh_srt}")
    print(f"       EN SRT   : {out_en_srt}")
    print(f"       Manifest : {TIMELINE_VIDEO_PATH}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Build synced bilingual audio and SRT subtitles.")
    parser.add_argument("--chapters", type=int, nargs="+", help="Chapter numbers to build (e.g. 1)")
    parser.add_argument("--all", action="store_true", help="Build all chapters")
    parser.add_argument("--tag", required=True, help="Output filename tag (e.g. prototype_ch01)")
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--lead-in", type=float, default=0.6)
    parser.add_argument("--tail-pad", type=float, default=1.2)
    parser.add_argument("--lock-timeline", help="Path to existing timeline.json to keep scene frames fixed")
    parser.add_argument("--unlock-scenes", nargs="*", default=[], help="Scene IDs allowed to recompute duration when --lock-timeline is set")
    parser.add_argument("--only-zh", action="store_true", help="Only re-synthesize ZH audio and ZH SRT")
    parser.add_argument("--skip-existing", action="store_true", help="Reuse cached MP3 and cues.json when present")
    args = parser.parse_args()
    asyncio.run(async_main(args))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
