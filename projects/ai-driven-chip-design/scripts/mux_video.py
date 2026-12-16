#!/usr/bin/env python3
"""Mux raw Remotion video with bilingual audio tracks and soft SRT subtitles into MKV & MP4."""

from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUTPUT_DIR = ROOT / "output"
AUDIO_DIR = OUTPUT_DIR / "audio"


def probe_streams(path: Path) -> str:
    """Return concise ffprobe summary for verification."""
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration,size:stream=index,codec_type,codec_name,width,height:stream_tags=language,title",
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
    parser = argparse.ArgumentParser(description="Mux dual-audio, dual-subtitle MKV and MP4.")
    parser.add_argument("--tag", required=True, help="Asset tag (e.g. prototype_ch01)")
    args = parser.parse_args()

    tag = args.tag
    raw_video = OUTPUT_DIR / f"video_raw_{tag}.mp4"
    zh_audio = AUDIO_DIR / f"{tag}_zh.m4a"
    en_audio = AUDIO_DIR / f"{tag}_en.m4a"
    zh_srt = OUTPUT_DIR / f"{tag}.zh.srt"
    en_srt = OUTPUT_DIR / f"{tag}.en.srt"

    for p in (raw_video, zh_audio, en_audio, zh_srt, en_srt):
        if not p.exists():
            raise SystemExit(f"Missing required input file: {p}")

    out_mkv = OUTPUT_DIR / f"{tag}.mkv"
    out_mp4 = OUTPUT_DIR / f"{tag}.mp4"

    # 1. MKV mux (native SRT subtitles + dual AAC audio)
    mkv_cmd = [
        "ffmpeg",
        "-y",
        "-i", str(raw_video),
        "-i", str(zh_audio),
        "-i", str(en_audio),
        "-sub_charenc", "UTF-8",
        "-i", str(zh_srt),
        "-sub_charenc", "UTF-8",
        "-i", str(en_srt),
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-map", "2:a:0",
        "-map", "3:s:0",
        "-map", "4:s:0",
        "-c:v", "copy",
        "-c:a", "copy",
        "-c:s", "srt",
        "-metadata:s:a:0", "language=zho",
        "-metadata:s:a:0", "title=繁體中文 (Brian)",
        "-disposition:a:0", "default",
        "-metadata:s:a:1", "language=eng",
        "-metadata:s:a:1", "title=English (Brian)",
        "-disposition:a:1", "0",
        "-metadata:s:s:0", "language=zho",
        "-metadata:s:s:0", "title=繁體中文",
        "-disposition:s:0", "default",
        "-metadata:s:s:1", "language=eng",
        "-metadata:s:s:1", "title=English",
        "-disposition:s:1", "0",
        str(out_mkv),
    ]
    print(f"[MUX] Creating {out_mkv.name}...")
    subprocess.run(mkv_cmd, check=True, capture_output=True, text=True)

    # 2. MP4 mux (mov_text soft subtitles + dual AAC audio + faststart)
    mp4_cmd = [
        "ffmpeg",
        "-y",
        "-i", str(raw_video),
        "-i", str(zh_audio),
        "-i", str(en_audio),
        "-sub_charenc", "UTF-8",
        "-i", str(zh_srt),
        "-sub_charenc", "UTF-8",
        "-i", str(en_srt),
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-map", "2:a:0",
        "-map", "3:s:0",
        "-map", "4:s:0",
        "-c:v", "copy",
        "-c:a", "copy",
        "-c:s", "mov_text",
        "-metadata:s:a:0", "language=zho",
        "-metadata:s:a:0", "handler_name=繁體中文 (Brian)",
        "-disposition:a:0", "default",
        "-metadata:s:a:1", "language=eng",
        "-metadata:s:a:1", "handler_name=English (Brian)",
        "-disposition:a:1", "0",
        "-metadata:s:s:0", "language=zho",
        "-metadata:s:s:0", "handler_name=繁體中文",
        "-disposition:s:0", "default",
        "-metadata:s:s:1", "language=eng",
        "-metadata:s:s:1", "handler_name=English",
        "-disposition:s:1", "0",
        "-movflags", "+faststart",
        str(out_mp4),
    ]
    print(f"[MUX] Creating {out_mp4.name}...")
    subprocess.run(mp4_cmd, check=True, capture_output=True, text=True)

    for out in (out_mkv, out_mp4):
        info = json.loads(probe_streams(out))
        dur = float(info["format"]["duration"])
        streams = info["streams"]
        print(f"[OK] {out.name}: duration={dur:.3f}s, streams={len(streams)}")
        for s in streams:
            print(f"     #{s['index']} {s['codec_type']} ({s['codec_name']}) tags={s.get('tags', {})}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
