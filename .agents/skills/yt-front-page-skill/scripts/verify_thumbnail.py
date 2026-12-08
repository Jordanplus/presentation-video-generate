#!/usr/bin/env python3
"""Verify YouTube thumbnail image dimensions (1280x720, 16:9), format, and <= 2MB size limit."""

from __future__ import annotations

import argparse
import struct
import sys
from pathlib import Path

EXPECTED_WIDTH = 1280
EXPECTED_HEIGHT = 720
DEFAULT_MAX_BYTES = 2 * 1024 * 1024  # 2 MiB YouTube custom thumbnail limit

PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"
JPEG_SOF_MARKERS = frozenset(
    {
        0xC0,
        0xC1,
        0xC2,
        0xC3,
        0xC5,
        0xC6,
        0xC7,
        0xC9,
        0xCA,
        0xCB,
        0xCD,
        0xCE,
        0xCF,
    }
)
JPEG_STANDALONE_MARKERS = frozenset(
    {0x01, 0xD0, 0xD1, 0xD2, 0xD3, 0xD4, 0xD5, 0xD6, 0xD7, 0xD8, 0xD9}
)


def detect_repo_root() -> Path:
    """Resolve the repository root directory from CWD or script location."""
    candidates = [Path.cwd(), *Path(__file__).resolve().parents]
    for candidate in candidates:
        if (candidate / "output").is_dir() or (candidate / ".git").exists():
            return candidate
    return Path.cwd().resolve()


def parse_png_dimensions(data: bytes) -> tuple[int, int]:
    """Extract (width, height) from a PNG IHDR chunk."""
    if len(data) < 24 or not data.startswith(PNG_SIGNATURE):
        raise ValueError("Invalid PNG signature or truncated header")
    if data[12:16] != b"IHDR":
        raise ValueError("Missing PNG IHDR chunk")
    width, height = struct.unpack(">II", data[16:24])
    return width, height


def parse_jpeg_dimensions(data: bytes) -> tuple[int, int]:
    """Extract (width, height) by scanning JPEG Start-Of-Frame markers."""
    if len(data) < 4 or data[0:2] != b"\xff\xd8":
        raise ValueError("Invalid JPEG SOI header")

    idx = 2
    length = len(data)
    while idx < length:
        # Skip fill bytes (0xFF padding) to reach marker byte.
        while idx < length and data[idx] != 0xFF:
            idx += 1
        while idx < length and data[idx] == 0xFF:
            idx += 1
        if idx >= length:
            break

        marker = data[idx]
        idx += 1

        if marker == 0xD9 or marker == 0xDA:
            # EOI or SOS reached before any SOF frame header.
            break
        if marker in JPEG_STANDALONE_MARKERS:
            continue

        if idx + 2 > length:
            raise ValueError("Truncated JPEG segment length")
        seg_len = struct.unpack(">H", data[idx : idx + 2])[0]
        if seg_len < 2 or idx + seg_len > length:
            raise ValueError(f"Invalid JPEG segment length ({seg_len}) at offset {idx}")

        if marker in JPEG_SOF_MARKERS:
            if seg_len < 7:
                raise ValueError("Truncated JPEG SOF segment")
            height, width = struct.unpack(">HH", data[idx + 3 : idx + 7])
            return width, height

        idx += seg_len

    raise ValueError("No JPEG SOF frame header found")


def read_image_info(path: Path) -> tuple[str, int, int]:
    """Validate signature against extension and return (format_name, width, height)."""
    data = path.read_bytes()
    ext = path.suffix.lower()

    if ext == ".png":
        w, h = parse_png_dimensions(data)
        return "PNG", w, h
    if ext in {".jpg", ".jpeg"}:
        w, h = parse_jpeg_dimensions(data)
        return "JPEG", w, h

    if data.startswith(PNG_SIGNATURE):
        w, h = parse_png_dimensions(data)
        return "PNG", w, h
    if data.startswith(b"\xff\xd8"):
        w, h = parse_jpeg_dimensions(data)
        return "JPEG", w, h

    raise ValueError(f"Unsupported thumbnail format: {path.suffix or '<none>'}")


def verify_single_file(path: Path, max_bytes: int) -> str | None:
    """Return None on pass or an error description string on failure."""
    if not path.is_file():
        return f"Missing file: {path}"

    size_bytes = path.stat().st_size
    if size_bytes <= 0:
        return f"Empty file: {path}"

    try:
        fmt, width, height = read_image_info(path)
    except (OSError, ValueError) as exc:
        return f"{path}: {exc}"

    issues: list[str] = []
    if (width, height) != (EXPECTED_WIDTH, EXPECTED_HEIGHT):
        issues.append(
            f"dimensions {width}x{height} != required {EXPECTED_WIDTH}x{EXPECTED_HEIGHT}"
        )
    if size_bytes > max_bytes:
        issues.append(
            f"size {size_bytes:,} bytes exceeds limit {max_bytes:,} bytes"
        )

    if issues:
        return f"{path} ({fmt}): " + "; ".join(issues)

    size_kb = size_bytes / 1024.0
    print(f"[PASS] {path} ({fmt}, {width}x{height}, {size_kb:.1f} KB / {size_bytes:,} bytes)")
    return None


def collect_target_files(
    out_dir: Path, langs: list[str], explicit_files: list[str] | None
) -> list[Path]:
    """Build ordered list of thumbnail paths to validate."""
    if explicit_files:
        return [Path(f) for f in explicit_files]

    targets: list[Path] = []
    for lang in langs:
        targets.append(out_dir / f"thumbnail_{lang}.png")
        targets.append(out_dir / f"thumbnail_{lang}.jpg")
    return targets


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint returning 0 if all thumbnails pass and 1 otherwise."""
    root = detect_repo_root()
    parser = argparse.ArgumentParser(
        description="Verify YouTube thumbnail files (1280x720, valid PNG/JPEG, <= 2MB)."
    )
    parser.add_argument(
        "--dir",
        default=str(root / "output" / "youtube"),
        help="Directory containing thumbnail_<lang>.png/.jpg (default: output/youtube).",
    )
    parser.add_argument(
        "--langs",
        nargs="+",
        default=["zh", "en"],
        help="Language suffixes to check when --files is omitted (default: zh en).",
    )
    parser.add_argument(
        "--files",
        nargs="+",
        default=None,
        help="Explicit thumbnail file paths to verify instead of --dir/--langs.",
    )
    parser.add_argument(
        "--max-bytes",
        type=int,
        default=DEFAULT_MAX_BYTES,
        help=f"Maximum allowed file size in bytes (default: {DEFAULT_MAX_BYTES}).",
    )
    args = parser.parse_args(argv)

    targets = collect_target_files(Path(args.dir), args.langs, args.files)
    if not targets:
        print("[FAIL] No target thumbnail files specified.", file=sys.stderr)
        return 1

    errors: list[str] = []
    for path in targets:
        err = verify_single_file(path, args.max_bytes)
        if err is not None:
            errors.append(err)

    if errors:
        for err in errors:
            print(f"[FAIL] {err}", file=sys.stderr)
        return 1

    print(f"[PASS] All {len(targets)} YouTube thumbnail file(s) passed verification.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
