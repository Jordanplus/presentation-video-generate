#!/usr/bin/env python3
"""Verify static illustration sync, Remotion timeline cues, and TSX scene guards."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

FORBIDDEN_PATTERNS = (
    ("HLS", re.compile(r"\bHLS\b", re.IGNORECASE)),
    ("High-Level Synthesis", re.compile(r"High-Level Synthesis", re.IGNORECASE)),
    ("高層合成", re.compile(r"高層合成")),
)

USE_VIDEO_CONFIG_PATTERNS = (
    re.compile(r"useVideoConfig\s*\(\s*\)\s*\.\s*durationInFrames"),
    re.compile(r"\{[^}]*\bdurationInFrames\b[^}]*\}\s*=\s*useVideoConfig\s*\("),
)


def detect_repo_root(explicit_root: str | None) -> Path:
    """Resolve the repository root directory from CLI argument or script path."""
    if explicit_root:
        return Path(explicit_root).resolve()

    candidates = [Path.cwd(), *Path(__file__).resolve().parents]
    for candidate in candidates:
        if (candidate / "video" / "src" / "data" / "timeline.json").is_file():
            return candidate
    return Path.cwd().resolve()


def check_illustrations_sync(root: Path) -> list[str]:
    """Ensure every source illustration PNG exists in video/public with matching size."""
    errors: list[str] = []
    src_dir = root / "assets" / "illustrations"
    dst_dir = root / "video" / "public" / "assets" / "illustrations"

    if not src_dir.is_dir():
        return [f"Missing source illustrations directory: {src_dir}"]
    if not dst_dir.is_dir():
        return [f"Missing Remotion public illustrations directory: {dst_dir}"]

    src_files = {p.name: p for p in sorted(src_dir.glob("*.png"))}
    dst_files = {p.name: p for p in sorted(dst_dir.glob("*.png"))}

    if not src_files:
        errors.append(f"No PNG files found in {src_dir}")

    for name, src_path in src_files.items():
        dst_path = dst_files.get(name)
        if dst_path is None:
            errors.append(f"Missing synced public PNG: {dst_dir / name}")
            continue
        src_size = src_path.stat().st_size
        dst_size = dst_path.stat().st_size
        if src_size == 0:
            errors.append(f"Empty source PNG: {src_path}")
        if src_size != dst_size:
            errors.append(
                f"Size mismatch for {name}: src={src_size} bytes, public={dst_size} bytes"
            )

    extra_public = sorted(set(dst_files) - set(src_files))
    if extra_public:
        errors.append(f"Unsynced extra PNG(s) in {dst_dir}: {', '.join(extra_public)}")

    if not errors:
        print(
            f"[PASS] Illustrations synced: {len(src_files)} PNG files match in "
            f"{src_dir.relative_to(root)} and {dst_dir.relative_to(root)}"
        )
    return errors


def check_timeline(root: Path) -> list[str]:
    """Validate timeline.json frame totals, scene zhCues, and referenced public assets."""
    errors: list[str] = []
    timeline_path = root / "video" / "src" / "data" / "timeline.json"
    public_dir = root / "video" / "public"

    if not timeline_path.is_file():
        return [f"Missing timeline manifest: {timeline_path}"]

    try:
        data = json.loads(timeline_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        return [f"Invalid JSON in {timeline_path}: {exc}"]

    scenes = data.get("scenes")
    total_frames = data.get("totalFrames")
    if not isinstance(scenes, list) or not scenes:
        return [f"timeline.json has empty or invalid 'scenes' list: {timeline_path}"]
    if not isinstance(total_frames, int) or total_frames <= 0:
        errors.append(f"Invalid timeline.json totalFrames={total_frames!r}")

    logo_file = data.get("logoFile")
    if isinstance(logo_file, str) and logo_file.strip():
        logo_path = public_dir / logo_file.lstrip("/")
        if not logo_path.is_file():
            errors.append(f"Missing timeline logoFile in video/public: {logo_file}")

    frame_sum = 0
    for idx, scene in enumerate(scenes):
        scene_id = scene.get("id", f"<index:{idx}>")
        dur = scene.get("durationInFrames")
        if not isinstance(dur, int) or dur <= 0:
            errors.append(f"Scene {scene_id} has invalid durationInFrames={dur!r}")
        else:
            frame_sum += dur

        zh_cues = scene.get("zhCues")
        if not isinstance(zh_cues, list) or len(zh_cues) == 0:
            errors.append(f"Scene {scene_id} has empty or missing 'zhCues'")

        ill_file = scene.get("illustrationFile")
        if isinstance(ill_file, str) and ill_file.strip():
            ill_path = public_dir / ill_file.lstrip("/")
            if not ill_path.is_file():
                errors.append(
                    f"Scene {scene_id} references missing public illustrationFile: {ill_file}"
                )

    if isinstance(total_frames, int) and frame_sum != total_frames:
        errors.append(
            f"Frame sum mismatch: sum(scene.durationInFrames)={frame_sum} != totalFrames={total_frames}"
        )

    if not errors:
        print(
            f"[PASS] Timeline verified: {len(scenes)} scenes, {total_frames} frames, "
            "all zhCues non-empty, all referenced public assets present"
        )
    return errors


def check_scene_tsx_guards(root: Path) -> list[str]:
    """Scan V2Chapter0*.tsx files for Remotion perf/scope traps and forbidden terms."""
    errors: list[str] = []
    scenes_dir = root / "video" / "src" / "scenes"
    tsx_files = sorted(scenes_dir.glob("V2Chapter0*.tsx"))

    if not tsx_files:
        return [f"No V2Chapter0*.tsx files found in {scenes_dir}"]

    for path in tsx_files:
        text = path.read_text(encoding="utf-8")
        rel = path.relative_to(root)

        if "backdropFilter" in text:
            errors.append(f"{rel}: contains banned CSS 'backdropFilter'")

        for pattern in USE_VIDEO_CONFIG_PATTERNS:
            if pattern.search(text):
                errors.append(
                    f"{rel}: uses useVideoConfig().durationInFrames inside scene component"
                )

        for label, pattern in FORBIDDEN_PATTERNS:
            if pattern.search(text):
                errors.append(f"{rel}: contains forbidden term '{label}'")

    if not errors:
        print(
            f"[PASS] Scene TSX guards verified across {len(tsx_files)} files: "
            "0 backdropFilter, 0 useVideoConfig().durationInFrames, 0 forbidden terms"
        )
    return errors


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint returning 0 on pass and 1 if any check fails."""
    parser = argparse.ArgumentParser(
        description="Verify illustration sync, timeline.json cues, and TSX scene guards."
    )
    parser.add_argument(
        "--root",
        default=None,
        help="Repository root directory (auto-detected if omitted).",
    )
    args = parser.parse_args(argv)
    root = detect_repo_root(args.root)

    all_errors: list[str] = []
    all_errors.extend(check_illustrations_sync(root))
    all_errors.extend(check_timeline(root))
    all_errors.extend(check_scene_tsx_guards(root))

    if all_errors:
        for err in all_errors:
            print(f"[FAIL] {err}", file=sys.stderr)
        return 1

    print("[PASS] All video storyboard asset and scene checks passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
