#!/usr/bin/env python3
"""Mux standalone Traditional Chinese and standalone English Remotion videos with native audio and SRT."""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
from pathlib import Path

EP_ROOT = Path(__file__).resolve().parent.parent
OUTPUT_DIR = EP_ROOT / "output"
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


def mux_edition(tag_base: str, lang: str) -> None:
    """Mux MKV archive (with soft SRT), YouTube MP4 (faststart), and standalone SRT for one language."""
    tag = f"{tag_base}_{lang}"
    raw_video = OUTPUT_DIR / f"video_raw_{tag}.mp4"
    audio_m4a = AUDIO_DIR / f"{tag}.m4a"
    srt_file = OUTPUT_DIR / f"{tag_base}.{lang}.srt"

    for p in (raw_video, audio_m4a, srt_file):
        if not p.exists():
            raise SystemExit(f"Missing required input file for {lang}: {p}")

    YOUTUBE_DIR.mkdir(parents=True, exist_ok=True)
    iso_lang = "zho" if lang == "zh" else "eng"
    label = "Traditional Chinese (Brian)" if lang == "zh" else "English (Brian)"
    sub_title = "繁體中文" if lang == "zh" else "English"

    out_mkv = OUTPUT_DIR / f"reconfigurable-int8-mac-{tag}.mkv"
    out_yt_mp4 = YOUTUBE_DIR / f"reconfigurable-int8-mac-{tag}.mp4"
    out_yt_srt = YOUTUBE_DIR / f"reconfigurable-int8-mac-{tag_base}.{lang}.srt"

    mkv_cmd = [
        "ffmpeg",
        "-y",
        "-i", str(raw_video),
        "-i", str(audio_m4a),
        "-sub_charenc", "UTF-8",
        "-i", str(srt_file),
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-map", "2:s:0",
        "-c:v", "copy",
        "-c:a", "copy",
        "-c:s", "srt",
        "-metadata:s:a:0", f"language={iso_lang}",
        "-metadata:s:a:0", f"title={label}",
        "-disposition:a:0", "default",
        "-metadata:s:s:0", f"language={iso_lang}",
        "-metadata:s:s:0", f"title={sub_title}",
        "-disposition:s:0", "default",
        str(out_mkv),
    ]
    print(f"[MUX-{lang.upper()}] Creating {out_mkv.name}...", flush=True)
    subprocess.run(mkv_cmd, check=True, capture_output=True, text=True)

    mp4_cmd = [
        "ffmpeg",
        "-y",
        "-i", str(raw_video),
        "-i", str(audio_m4a),
        "-sub_charenc", "UTF-8",
        "-i", str(srt_file),
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-map", "2:s:0",
        "-c:v", "copy",
        "-c:a", "copy",
        "-c:s", "mov_text",
        "-metadata:s:a:0", f"language={iso_lang}",
        "-metadata:s:a:0", f"handler_name={label}",
        "-disposition:a:0", "default",
        "-metadata:s:s:0", f"language={iso_lang}",
        "-metadata:s:s:0", f"handler_name={sub_title}",
        "-movflags", "+faststart",
        str(out_yt_mp4),
    ]
    print(f"[MUX-{lang.upper()}] Creating {out_yt_mp4.name}...", flush=True)
    subprocess.run(mp4_cmd, check=True, capture_output=True, text=True)

    shutil.copy2(srt_file, out_yt_srt)
    print(f"[COPY-{lang.upper()}] Copied SRT -> {out_yt_srt}", flush=True)

    for out in (out_mkv, out_yt_mp4):
        info = json.loads(probe_streams(out))
        dur = float(info["format"]["duration"])
        streams = info["streams"]
        print(f"[OK] {out.name}: duration={dur:.3f}s, size={info['format']['size']} bytes, streams={len(streams)}")
        for s in streams:
            print(f"     #{s['index']} {s['codec_type']} ({s['codec_name']}) tags={s.get('tags', {})}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Mux standalone ZH and EN Remotion videos.")
    parser.add_argument("--tag", default="ep01", help="Base asset tag (default: ep01)")
    parser.add_argument("--lang", default="both", choices=["both", "zh", "en"])
    args = parser.parse_args()

    langs = ["zh", "en"] if args.lang == "both" else [args.lang]
    for lang in langs:
        mux_edition(args.tag, lang)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
