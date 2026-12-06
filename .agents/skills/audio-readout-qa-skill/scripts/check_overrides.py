#!/usr/bin/env python3
"""Validate TTS pronunciation override dictionaries against script collisions and SRT leakage."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

SRT_TIME_RE = re.compile(
    r"^(\d{2}):(\d{2}):(\d{2}),(\d{3})\s+-->\s+(\d{2}):(\d{2}):(\d{2}),(\d{3})$"
)


def load_overrides(path: Path) -> list[dict[str, str]]:
    data = json.loads(path.read_text(encoding="utf-8"))
    return [
        item
        for item in data.get("overrides", [])
        if item.get("display") and item.get("tts")
    ]


def extract_script_narrations(script_path: Path) -> str:
    data = json.loads(script_path.read_text(encoding="utf-8"))
    chunks: list[str] = []
    for ch in data.get("chapters", []):
        for sc in ch.get("scenes", []):
            if sc.get("narration_zh"):
                chunks.append(sc["narration_zh"])
    return "\n".join(chunks)


def check_collisions(script_path: Path, overrides_path: Path) -> int:
    overrides = load_overrides(overrides_path)
    full_text = extract_script_narrations(script_path)
    errors: list[str] = []

    seen_tts: dict[str, str] = {}
    for item in overrides:
        disp = item["display"]
        tts = item["tts"]
        if tts in full_text:
            errors.append(
                f"Collision: tts target '{tts}' (for '{disp}') already exists in script narration_zh."
            )
        if tts in seen_tts:
            errors.append(
                f"Duplicate tts target '{tts}' shared by '{seen_tts[tts]}' and '{disp}'."
            )
        seen_tts[tts] = disp

    # Simulate round-trip apply -> restore on the whole script to guarantee lossless SRT output
    transformed = full_text
    for item in overrides:
        transformed = transformed.replace(item["display"], item["tts"])
    restored = transformed
    for item in reversed(overrides):
        restored = restored.replace(item["tts"], item["display"])

    if restored != full_text:
        errors.append("Round-trip apply->restore test did not reproduce identical original script text.")

    if errors:
        for err in errors:
            print(f"[ERROR] {err}", file=sys.stderr)
        return 1

    print(
        f"[PASS] {len(overrides)} overrides verified: 0 script collisions, lossless apply->restore round-trip."
    )
    return 0


def parse_srt_ms(match: re.Match[str], offset: int) -> int:
    h, m, s, ms = (int(match.group(i + offset)) for i in range(1, 5))
    return ((h * 3600 + m * 60 + s) * 1000) + ms


def check_srt(srt_path: Path, overrides_path: Path) -> int:
    overrides = load_overrides(overrides_path)
    content = srt_path.read_text(encoding="utf-8")
    errors: list[str] = []

    for item in overrides:
        tts = item["tts"]
        if tts in content:
            errors.append(f"Leaked TTS override '{tts}' (for '{item['display']}') found in {srt_path.name}.")

    prev_end_ms = -1
    cue_count = 0
    for line_no, raw_line in enumerate(content.splitlines(), start=1):
        line = raw_line.strip()
        m = SRT_TIME_RE.match(line)
        if not m:
            continue
        cue_count += 1
        start_ms = parse_srt_ms(m, 0)
        end_ms = parse_srt_ms(m, 4)
        if end_ms <= start_ms:
            errors.append(f"Line {line_no}: non-positive cue duration ({line}).")
        if start_ms < prev_end_ms:
            errors.append(
                f"Line {line_no}: overlapping/non-monotonic timestamp ({start_ms}ms < prev {prev_end_ms}ms)."
            )
        prev_end_ms = end_ms

    if cue_count == 0:
        errors.append(f"No valid SRT timing cues found in {srt_path}.")

    if errors:
        for err in errors:
            print(f"[ERROR] {err}", file=sys.stderr)
        return 1

    print(
        f"[PASS] {srt_path.name}: {cue_count} cues monotonic & non-overlapping, 0 leaked TTS overrides."
    )
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate TTS overrides and SRT integrity.")
    parser.add_argument("--mode", choices=["collisions", "srt"], required=True)
    parser.add_argument("--script", type=Path, help="Path to script.json (for collisions mode)")
    parser.add_argument("--srt", type=Path, help="Path to .zh.srt (for srt mode)")
    parser.add_argument("--overrides", type=Path, required=True, help="Path to zh_pronunciation.json")
    args = parser.parse_args()

    if args.mode == "collisions":
        if not args.script:
            raise SystemExit("--script is required in collisions mode")
        return check_collisions(args.script, args.overrides)

    if not args.srt:
        raise SystemExit("--srt is required in srt mode")
    return check_srt(args.srt, args.overrides)


if __name__ == "__main__":
    raise SystemExit(main())
