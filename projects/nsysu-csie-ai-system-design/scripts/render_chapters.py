#!/usr/bin/env python3
"""Cross-platform Remotion scene-by-scene renderer with resumable checkpoints (adapted from reconfigurable-int8-mac ep01)."""

from __future__ import annotations

import argparse
import json
import os
import signal
import subprocess
import sys
import time
from collections import defaultdict
from pathlib import Path

EP_ROOT = Path(__file__).resolve().parent.parent
VIDEO_DIR = EP_ROOT / "video"


def npx_executable() -> str:
    """Return platform-appropriate npx binary name."""
    return "npx.cmd" if sys.platform == "win32" else "npx"


def ffprobe_nb_frames(path: Path) -> int:
    """Return exact stream frame count for a rendered MP4 chunk."""
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-show_entries",
            "stream=nb_frames",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return int(res.stdout.strip())


def ffprobe_duration(path: Path) -> float:
    """Return container duration in seconds."""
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


def kill_process_tree(proc: subprocess.Popen | None) -> None:
    """Terminate a spawned Remotion process and its entire child group cleanly across OSes."""
    if proc is None or proc.poll() is not None:
        return
    if sys.platform == "win32":
        subprocess.run(["taskkill", "/T", "/F", "/PID", str(proc.pid)], capture_output=True, check=False)
    else:
        try:
            os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
        except ProcessLookupError:
            pass


def cleanup_orphan_render_processes() -> None:
    """Best-effort cleanup of orphaned headless Chromium workers."""
    if sys.platform == "win32":
        ps_cmd = (
            "Get-CimInstance Win32_Process | Where-Object { "
            "($_.Name -eq 'node.exe' -and $_.CommandLine -like '*remotion*') -or "
            "(($_.Name -eq 'msedge.exe' -or $_.Name -eq 'chrome-headless-shell.exe') -and $_.CommandLine -like '*headless*') "
            "} | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"
        )
        subprocess.run(["powershell", "-NoProfile", "-Command", ps_cmd], capture_output=True, check=False)
    else:
        subprocess.run(["pkill", "-f", "chrome-headless-shell.*--headless"], capture_output=True, check=False)


def build_chunk_specs(manifest: dict, chunks_dir: Path, by_scene: bool, chapters_filter: list[int] | None) -> list[dict]:
    """Build ordered list of renderable chunks (either 1 per scene or 1 per chapter)."""
    specs: list[dict] = []
    if by_scene:
        for sc in manifest["scenes"]:
            ch_num = int(sc["chapterNum"])
            start_frame = int(sc["startFrame"])
            dur_frames = int(sc["durationInFrames"])
            specs.append(
                {
                    "label": sc["id"],
                    "chapter_num": ch_num,
                    "start_frame": start_frame,
                    "end_frame": start_frame + dur_frames - 1,
                    "expected_frames": dur_frames,
                    "path": chunks_dir / f"{sc['id']}.mp4",
                    "selected": (not chapters_filter) or (ch_num in chapters_filter),
                }
            )
        return specs

    by_chapter: dict[int, list[dict]] = defaultdict(list)
    for sc in manifest["scenes"]:
        by_chapter[int(sc["chapterNum"])].append(sc)

    for ch in sorted(by_chapter.keys()):
        scenes = by_chapter[ch]
        start_frame = int(scenes[0]["startFrame"])
        last = scenes[-1]
        end_frame = int(last["startFrame"]) + int(last["durationInFrames"]) - 1
        specs.append(
            {
                "label": f"ch{ch:02d}",
                "chapter_num": ch,
                "start_frame": start_frame,
                "end_frame": end_frame,
                "expected_frames": end_frame - start_frame + 1,
                "path": chunks_dir / f"ch{ch:02d}.mp4",
                "selected": (not chapters_filter) or (ch in chapters_filter),
            }
        )
    return specs


def render_chunk_with_retry(cmd: list[str], chunk_path: Path, expected_frames: int, label: str, timeout_sec: int) -> None:
    """Execute Remotion render for one chunk with full process-group cleanup on failure."""
    max_attempts = 3
    for attempt in range(1, max_attempts + 1):
        t0 = time.perf_counter()
        proc: subprocess.Popen | None = None
        try:
            popen_kwargs: dict = {"cwd": str(VIDEO_DIR)}
            if sys.platform != "win32":
                popen_kwargs["start_new_session"] = True
            proc = subprocess.Popen(cmd, **popen_kwargs)
            rc = proc.wait(timeout=timeout_sec)
            if rc != 0:
                raise subprocess.CalledProcessError(rc, cmd)
            actual = ffprobe_nb_frames(chunk_path)
            if actual != expected_frames:
                raise RuntimeError(f"{label} frame count mismatch: {actual} != {expected_frames}")
            dt = time.perf_counter() - t0
            fps = expected_frames / max(0.1, dt)
            print(f"[OK] {chunk_path.name} rendered ({actual} frames in {dt:.1f}s, {fps:.2f} fps).", flush=True)
            return
        except (subprocess.SubprocessError, RuntimeError, ValueError) as exc:
            print(f"[WARN] {label} attempt {attempt}/{max_attempts} failed: {exc}", flush=True)
            kill_process_tree(proc)
            cleanup_orphan_render_processes()
            if chunk_path.exists():
                chunk_path.unlink(missing_ok=True)
            time.sleep(2)
            if attempt == max_attempts:
                raise RuntimeError(f"Failed rendering {label} after {max_attempts} attempts: {exc}") from exc


def main() -> int:
    parser = argparse.ArgumentParser(description="Cross-platform scene-by-scene Remotion renderer.")
    parser.add_argument("--tag", default="nsysu-csie-ai-system-design_zh", help="Render tag (e.g. ep01_zh or ep01_en)")
    parser.add_argument("--chunks-dir", default="output/video/chunks_zh")
    parser.add_argument("--skip-existing", action="store_true")
    parser.add_argument("--by-scene", action="store_true")
    parser.add_argument("--chapters", type=int, nargs="+")
    parser.add_argument("--browser", default="auto")
    parser.add_argument("--image-format", default="jpeg", choices=["jpeg", "png"])
    parser.add_argument("--jpeg-quality", type=int, default=92)
    parser.add_argument("--concurrency", type=int, default=8)
    parser.add_argument("--gl", default="angle")
    parser.add_argument("--hardware-acceleration", default="if-possible")
    parser.add_argument("--scene-timeout", type=int, default=3600)
    parser.add_argument("--no-bundle", action="store_true")
    parser.add_argument("--composition", default="MainVideoZh")
    parser.add_argument("--timeline", default="video/src/data/timeline_zh.json")
    args = parser.parse_args()

    npx = npx_executable()
    if not args.no_bundle:
        print("[BUNDLE] Building Remotion bundle at video/build...", flush=True)
        subprocess.run([npx, "remotion", "bundle", "src/index.ts"], cwd=str(VIDEO_DIR), check=True)
    elif not (VIDEO_DIR / "build").exists():
        raise SystemExit("--no-bundle specified but video/build does not exist.")

    timeline_path = Path(args.timeline) if Path(args.timeline).is_absolute() else (EP_ROOT / args.timeline)
    manifest = json.loads(timeline_path.read_text(encoding="utf-8"))
    chunks_dir = Path(args.chunks_dir) if Path(args.chunks_dir).is_absolute() else (EP_ROOT / args.chunks_dir)
    chunks_dir.mkdir(parents=True, exist_ok=True)

    specs = build_chunk_specs(manifest, chunks_dir, args.by_scene, args.chapters)
    chunk_paths: list[Path] = [sp["path"] for sp in specs]

    for idx, sp in enumerate(specs, start=1):
        chunk_path: Path = sp["path"]
        expected_frames: int = sp["expected_frames"]
        if not sp["selected"]:
            continue

        if args.skip_existing and chunk_path.exists() and chunk_path.stat().st_size > 0:
            try:
                actual = ffprobe_nb_frames(chunk_path)
                if actual == expected_frames:
                    print(f"[SKIP] ({idx}/{len(specs)}) {chunk_path.name} verified ({actual} frames).", flush=True)
                    continue
                print(f"[REDO] {chunk_path.name} frame mismatch ({actual} != {expected_frames}).", flush=True)
            except Exception:
                pass

        print(
            f"[RENDER] ({idx}/{len(specs)}) {sp['label']}: frames {sp['start_frame']}-{sp['end_frame']} ({expected_frames} frames)...",
            flush=True,
        )
        rel_chunk = chunk_path.relative_to(EP_ROOT).as_posix()
        cmd = [
            npx,
            "remotion",
            "render",
            "build",
            args.composition,
            f"../{rel_chunk}",
            f"--frames={sp['start_frame']}-{sp['end_frame']}",
            "--codec=h264",
            "--crf=18",
            f"--image-format={args.image_format}",
            f"--concurrency={args.concurrency}",
        ]
        if args.browser and args.browser.lower() != "auto":
            cmd.append(f"--browser-executable={args.browser}")
        if args.image_format == "jpeg":
            cmd.append(f"--jpeg-quality={args.jpeg_quality}")
        if args.gl and args.gl.lower() != "none":
            cmd.append(f"--gl={args.gl}")
        if args.hardware_acceleration and args.hardware_acceleration.lower() != "none":
            cmd.append(f"--hardware-acceleration={args.hardware_acceleration}")

        render_chunk_with_retry(cmd, chunk_path, expected_frames, sp["label"], args.scene_timeout)

    concat_list = chunks_dir / "concat_list.txt"
    concat_list.write_text(
        "\n".join(f"file '{p.resolve().as_posix()}'" for p in chunk_paths) + "\n",
        encoding="utf-8",
    )

    raw_out = EP_ROOT / "output" / "video" / f"video_raw_{args.tag}.mp4"
    print(f"[CONCAT] Merging {len(chunk_paths)} chunks -> {raw_out.name}...", flush=True)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_list),
            "-c",
            "copy",
            str(raw_out),
        ],
        check=True,
        capture_output=True,
        text=True,
    )

    total_actual_dur = ffprobe_duration(raw_out)
    expected_dur = float(manifest["totalDurationSec"])
    print(
        f"[DONE] {raw_out}: duration={total_actual_dur:.3f}s (manifest={expected_dur:.3f}s, "
        f"diff={abs(total_actual_dur - expected_dur):.3f}s)",
        flush=True,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
