#!/usr/bin/env python3
"""Build standalone pure-English audio, SRT subtitles, and English-locked timeline from cached EN TTS."""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path
from typing import Any

SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from build_audio import concat_audio_track, ffprobe_duration, write_srt  # noqa: E402

ROOT = SCRIPTS_DIR.parent
SCRIPT_PATH = ROOT / "scripts" / "script.json"
AUDIO_DIR = ROOT / "output" / "audio"
OUTPUT_DIR = ROOT / "output"
TIMELINE_EN_PATH = ROOT / "video" / "src" / "data" / "timeline_en.json"


def build_english_standalone(
    tag: str = "ai-driven-chip-design-en",
    fps: int = 30,
    lead_in: float = 0.6,
    tail_pad: float = 1.2,
    lock_timeline: str | None = None,
    unlock_scenes: list[str] | None = None,
) -> int:
    """Assemble English-only timeline, concatenated M4A, SRT subtitles, and cue summary."""
    data = json.loads(SCRIPT_PATH.read_text(encoding="utf-8"))
    meta = data["meta"]
    voice_en = meta["voices"]["en"]

    locked_map: dict[str, dict[str, Any]] = {}
    unlocked_set = set(unlock_scenes or [])
    if lock_timeline:
        lock_path = Path(lock_timeline)
        if not lock_path.exists():
            raise SystemExit(f"Locked timeline file not found: {lock_path}")
        lock_data = json.loads(lock_path.read_text(encoding="utf-8"))
        locked_map = {s["id"]: s for s in lock_data.get("scenes", [])}
        print(f"[INFO] Locking EN scene durations to {lock_path} ({len(locked_map)} scenes; unlocked={sorted(unlocked_set)}).")

    en_mp3s: list[Path] = []
    scene_durations: list[float] = []
    timeline_scenes: list[dict[str, Any]] = []
    all_en_cues: list[dict[str, Any]] = []
    summary_lines: list[str] = []

    current_frame = 0

    for ch in data["chapters"]:
        ch_num = int(ch["chapter_num"])
        ch_title_en = ch["title_en"]
        ch_title_zh = ch["title_zh"]
        ch_start_sec = current_frame / float(fps)
        summary_lines.append(
            f"\n=== CH {ch_num:02d} ({int(ch_start_sec // 60):02d}:{int(ch_start_sec % 60):02d} / {ch_start_sec:.2f}s) | {ch_title_en} ==="
        )

        for sc in ch["scenes"]:
            sid = sc["id"]
            en_mp3 = AUDIO_DIR / f"{sid}_en.mp3"
            cues_json = AUDIO_DIR / f"{sid}_en.cues.json"
            if not en_mp3.exists() or en_mp3.stat().st_size == 0:
                raise SystemExit(f"Missing or empty cached EN MP3: {en_mp3}")
            if not cues_json.exists() or cues_json.stat().st_size == 0:
                raise SystemExit(f"Missing or empty cached EN cues: {cues_json}")

            raw_en_cues = json.loads(cues_json.read_text(encoding="utf-8"))
            dur_en = ffprobe_duration(en_mp3)
            if locked_map and sid not in unlocked_set:
                if sid not in locked_map:
                    raise SystemExit(f"Scene {sid} not found in locked EN timeline.")
                dur_frames = int(locked_map[sid]["durationInFrames"])
                dur_sec = dur_frames / float(fps)
                if lead_in + dur_en + 0.3 > dur_sec:
                    raise RuntimeError(
                        f"{sid}: new EN audio ({lead_in + dur_en + 0.3:.2f}s with padding) "
                        f"exceeds locked EN slot ({dur_sec:.2f}s); EN video re-render required."
                    )
            else:
                raw_total = lead_in + dur_en + tail_pad
                dur_frames = math.ceil(raw_total * fps)
                dur_sec = dur_frames / float(fps)
            start_sec = current_frame / float(fps)
            max_cue_end = start_sec + dur_sec - 0.1

            scene_en_cues: list[dict[str, Any]] = []
            for c in raw_en_cues:
                c_start = round(lead_in + float(c["start"]), 3)
                c_end = round(lead_in + float(c["end"]), 3)
                scene_en_cues.append({"start": c_start, "end": c_end, "text": c["text"]})
                all_en_cues.append(
                    {
                        "start": start_sec + lead_in + float(c["start"]),
                        "end": start_sec + lead_in + float(c["end"]),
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
                    "zhDurationSec": round(dur_en, 4),
                    "enDurationSec": round(dur_en, 4),
                    "leadInSec": lead_in,
                    "illustrationFile": illust_rel,
                    "enCues": scene_en_cues,
                }
            )

            summary_lines.append(
                f"\n[{sid}] start={start_sec:.2f}s dur={dur_sec:.2f}s ({dur_frames}f) en_tts={dur_en:.2f}s"
            )
            for c in scene_en_cues:
                summary_lines.append(f"  {c['start']:6.2f}s -> {c['end']:6.2f}s | {c['text']}")

            en_mp3s.append(en_mp3)
            scene_durations.append(dur_sec)
            current_frame += dur_frames

    out_en_m4a = AUDIO_DIR / f"{tag}_en.m4a"
    print(f"[MUX-AUDIO] Building {out_en_m4a.name} from {len(en_mp3s)} cached EN MP3s...", flush=True)
    concat_audio_track(en_mp3s, scene_durations, lead_in, out_en_m4a)

    out_en_srt = OUTPUT_DIR / f"{tag}.en.srt"
    write_srt(all_en_cues, out_en_srt)

    total_sec = round(current_frame / float(fps), 4)
    manifest = {
        "tag": tag,
        "fps": fps,
        "width": 1920,
        "height": 1080,
        "totalFrames": current_frame,
        "totalDurationSec": total_sec,
        "voices": {"zh": meta["voices"]["zh"], "en": voice_en},
        "logoFile": meta.get("logo_path", "assets/brand/arvinsa-logo-reverse.png"),
        "scenes": timeline_scenes,
    }
    manifest_text = json.dumps(manifest, ensure_ascii=False, indent=2)
    TIMELINE_EN_PATH.parent.mkdir(parents=True, exist_ok=True)
    TIMELINE_EN_PATH.write_text(manifest_text, encoding="utf-8")
    out_manifest_copy = OUTPUT_DIR / f"timeline_{tag}.json"
    out_manifest_copy.write_text(manifest_text, encoding="utf-8")

    summary_path = OUTPUT_DIR / "en_cues_summary.txt"
    header = [
        f"Standalone English Timeline Summary ({tag})",
        f"Total Frames: {current_frame} @ {fps}fps | Total Duration: {total_sec:.3f}s ({int(total_sec // 60):02d}:{int(total_sec % 60):02d})",
    ]
    summary_path.write_text("\n".join(header + summary_lines) + "\n", encoding="utf-8")

    actual_m4a_dur = ffprobe_duration(out_en_m4a)
    print(f"[DONE] Total EN timeline : {total_sec:.3f}s ({current_frame} frames @ {fps}fps)")
    print(f"       EN M4A duration   : {actual_m4a_dur:.3f}s (diff={abs(actual_m4a_dur - total_sec):.4f}s)")
    print(f"       EN SRT            : {out_en_srt}")
    print(f"       Manifest          : {TIMELINE_EN_PATH}")
    print(f"       Summary           : {summary_path}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Build standalone pure-English audio, SRT, and timeline_en.json.")
    parser.add_argument("--tag", default="ai-driven-chip-design-en")
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--lead-in", type=float, default=0.6)
    parser.add_argument("--tail-pad", type=float, default=1.2)
    parser.add_argument("--lock-timeline", help="Path to existing timeline_en.json to keep scene frames fixed")
    parser.add_argument("--unlock-scenes", nargs="*", default=[], help="Scene IDs allowed to recompute duration when --lock-timeline is set")
    args = parser.parse_args()
    return build_english_standalone(args.tag, args.fps, args.lead_in, args.tail_pad, args.lock_timeline, args.unlock_scenes)


if __name__ == "__main__":
    raise SystemExit(main())
