#!/usr/bin/env python3
"""Mux standalone pure-English Remotion video with English AAC audio and English SRT subtitles."""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUTPUT_DIR = ROOT / "output"
AUDIO_DIR = OUTPUT_DIR / "audio"
YOUTUBE_DIR = OUTPUT_DIR / "youtube"


def probe_streams(path: Path) -> str:
    """Return concise ffprobe JSON summary for verification."""
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration,size:stream=index,codec_type,codec_name,width,height,channels,sample_rate:stream_tags=language,title,handler_name",
            "-of",
            "json",
            str(path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return res.stdout


def main() -> int:
    parser = argparse.ArgumentParser(description="Mux standalone pure-English YouTube MP4 & MKV.")
    parser.add_argument("--tag", default="ai-driven-chip-design-en", help="Standalone English asset tag")
    args = parser.parse_args()

    tag = args.tag
    raw_video = OUTPUT_DIR / f"video_raw_{tag}.mp4"
    en_audio = AUDIO_DIR / f"{tag}_en.m4a"
    en_srt = OUTPUT_DIR / f"{tag}.en.srt"

    for p in (raw_video, en_audio, en_srt):
        if not p.exists():
            raise SystemExit(f"Missing required input file: {p}")

    YOUTUBE_DIR.mkdir(parents=True, exist_ok=True)
    out_mkv = OUTPUT_DIR / f"{tag}.mkv"
    out_yt_mp4 = YOUTUBE_DIR / "ai-driven-chip-design_en_standalone.mp4"
    out_yt_srt = YOUTUBE_DIR / "ai-driven-chip-design_en_standalone.en.srt"

    # 1. MKV mux (H.264 + single eng AAC + native eng SRT)
    mkv_cmd = [
        "ffmpeg",
        "-y",
        "-i", str(raw_video),
        "-i", str(en_audio),
        "-sub_charenc", "UTF-8",
        "-i", str(en_srt),
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-map", "2:s:0",
        "-c:v", "copy",
        "-c:a", "copy",
        "-c:s", "srt",
        "-metadata:s:a:0", "language=eng",
        "-metadata:s:a:0", "title=English (Brian)",
        "-disposition:a:0", "default",
        "-metadata:s:s:0", "language=eng",
        "-metadata:s:s:0", "title=English",
        "-disposition:s:0", "default",
        str(out_mkv),
    ]
    print(f"[MUX] Creating {out_mkv.name}...", flush=True)
    subprocess.run(mkv_cmd, check=True, capture_output=True, text=True)

    # 2. Clean YouTube-ready MP4 (H.264 + single eng AAC + faststart; SRT uploaded separately in YouTube Studio)
    mp4_cmd = [
        "ffmpeg",
        "-y",
        "-i", str(raw_video),
        "-i", str(en_audio),
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-c:v", "copy",
        "-c:a", "copy",
        "-metadata:s:a:0", "language=eng",
        "-metadata:s:a:0", "handler_name=English (Brian)",
        "-disposition:a:0", "default",
        "-movflags", "+faststart",
        str(out_yt_mp4),
    ]
    print(f"[MUX] Creating {out_yt_mp4.name}...", flush=True)
    subprocess.run(mp4_cmd, check=True, capture_output=True, text=True)

    shutil.copy2(en_srt, out_yt_srt)
    print(f"[COPY] Copied SRT -> {out_yt_srt}", flush=True)

    for out in (out_mkv, out_yt_mp4):
        info = json.loads(probe_streams(out))
        dur = float(info["format"]["duration"])
        streams = info["streams"]
        print(f"[OK] {out.name}: duration={dur:.3f}s, size={info['format']['size']} bytes, streams={len(streams)}")
        for s in streams:
            print(f"     #{s['index']} {s['codec_type']} ({s['codec_name']}) tags={s.get('tags', {})}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
