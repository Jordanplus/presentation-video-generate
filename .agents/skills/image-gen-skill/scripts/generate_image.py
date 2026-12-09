#!/usr/bin/env python3
"""Dual-backend AI image generator CLI using google-genai (Nano Banana 3 primary) with subagent fallback guidance."""

from __future__ import annotations

import argparse
import base64
import importlib.util
import os
import shutil
import sys
from pathlib import Path
from typing import Any

DEFAULT_MODEL = "gemini-nano-banana-3"
DEFAULT_FALLBACKS = ("gemini-3-pro-image", "gemini-nano-banana-2.1")
NO_TEXT_GUARD = (
    "STRICT NEGATIVE CONSTRAINT: ABSOLUTELY NO text, NO letters, NO words, "
    "NO numbers, NO code characters, NO logos, and NO watermarks anywhere in the image."
)


def inspect_environment() -> dict[str, Any]:
    """Check google-genai SDK availability and API/Vertex AI credentials."""
    try:
        sdk_installed = importlib.util.find_spec("google.genai") is not None
    except ModuleNotFoundError:
        sdk_installed = False
    gemini_key = bool(os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY"))
    use_vertex = os.environ.get("GOOGLE_GENAI_USE_VERTEXAI", "").lower() in {"1", "true", "yes"}
    gcp_project = os.environ.get("GOOGLE_CLOUD_PROJECT") or os.environ.get("GCLOUD_PROJECT") or ""
    vertex_ready = use_vertex and bool(gcp_project)

    api_ready = sdk_installed and (gemini_key or vertex_ready)
    return {
        "sdk_installed": sdk_installed,
        "gemini_api_key_set": gemini_key,
        "vertex_ai_enabled": use_vertex,
        "vertex_project": gcp_project,
        "api_ready": api_ready,
        "recommended_backend": "api" if api_ready else "subagent",
    }


def print_env_report(env_info: dict[str, Any]) -> None:
    """Print human- and machine-readable backend readiness status."""
    print("=== image-gen-skill Backend Environment Check ===")
    print(f"google-genai SDK installed : {env_info['sdk_installed']}")
    print(f"GEMINI_API_KEY / GOOGLE_API_KEY set : {env_info['gemini_api_key_set']}")
    print(f"GOOGLE_GENAI_USE_VERTEXAI  : {env_info['vertex_ai_enabled']}")
    print(f"GOOGLE_CLOUD_PROJECT       : {env_info['vertex_project'] or '<unset>'}")
    print(f"RECOMMENDED_BACKEND={env_info['recommended_backend']}")

    if not env_info["api_ready"]:
        print(
            "\n[INFO] Direct Nano Banana 3 API backend is not ready on this machine.\n"
            "  - Option 1 (Zero-config fallback): Use Antigravity built-in `image-generator` subagent.\n"
            "  - Option 2 (Enable Nano Banana 3 API):\n"
            "      1) python3 -m pip install -U google-genai\n"
            "      2) Claim monthly credits in Google AI Studio (ai.google.dev) and set GEMINI_API_KEY,\n"
            "         OR configure Vertex AI (gcloud auth application-default login +\n"
            "         GOOGLE_GENAI_USE_VERTEXAI=true + GOOGLE_CLOUD_PROJECT=<id>)."
        )


def build_final_prompt(
    prompt: str,
    aspect_ratio: str,
    resolution: str,
    transparent: bool,
    allow_text: bool,
) -> str:
    """Assemble generation prompt with aspect ratio, transparency, and text-free guardrails."""
    parts = [prompt.strip()]
    if aspect_ratio:
        parts.append(f"Composition aspect ratio: {aspect_ratio}.")
    if resolution:
        parts.append(f"Target output quality tier: {resolution}.")
    if transparent:
        parts.append("Isolated subject on a clean transparent background with crisp edges.")
    if not allow_text and "NO text" not in prompt:
        parts.append(NO_TEXT_GUARD)
    return " ".join(p for p in parts if p)


def decode_image_payload(raw_data: bytes | str) -> bytes:
    """Normalize inline_data bytes or base64-encoded string into raw PNG/JPEG bytes."""
    if isinstance(raw_data, bytes):
        # Some SDK surfaces return raw image bytes; base64 ASCII payloads start with iVBOR/9j/ etc.
        if raw_data.startswith((b"\x89PNG", b"\xff\xd8", b"RIFF")):
            return raw_data
        try:
            decoded = base64.b64decode(raw_data, validate=True)
            if decoded.startswith((b"\x89PNG", b"\xff\xd8", b"RIFF")):
                return decoded
        except Exception:
            pass
        return raw_data
    return base64.b64decode(raw_data)


def extract_image_bytes(result: Any) -> bytes | None:
    """Extract the first image payload from Interactions API or generate_content response."""
    # 1) Interactions API shape (interaction.outputs)
    outputs = getattr(result, "outputs", None)
    if outputs:
        for part in outputs:
            inline = getattr(part, "inline_data", None)
            if inline and getattr(inline, "data", None):
                return decode_image_payload(inline.data)
            data = getattr(part, "data", None)
            if data:
                return decode_image_payload(data)

    # 2) Standard generate_content shape (response.candidates[0].content.parts)
    candidates = getattr(result, "candidates", None)
    if candidates:
        for cand in candidates:
            content = getattr(cand, "content", None)
            for part in getattr(content, "parts", []) or []:
                inline = getattr(part, "inline_data", None)
                if inline and getattr(inline, "data", None):
                    return decode_image_payload(inline.data)
    return None


def invoke_single_model(
    client: Any,
    types_mod: Any,
    model: str,
    prompt: str,
    aspect_ratio: str,
    resolution: str,
    transparent: bool,
    timeout_sec: int,
) -> bytes:
    """Invoke a Nano Banana / Gemini image model via Interactions API or generate_content."""
    # Prefer Interactions API for Nano Banana 3 (especially for native transparency)
    interactions_api = getattr(client, "interactions", None)
    if interactions_api is not None and (model == "gemini-nano-banana-3" or transparent):
        response_fmt: dict[str, Any] = {
            "type": "image",
            "mime_type": "image/png",
        }
        if transparent:
            response_fmt["background"] = "transparent"
        if aspect_ratio:
            response_fmt["aspect_ratio"] = aspect_ratio
        if resolution:
            response_fmt["resolution"] = resolution

        try:
            interaction = interactions_api.create(
                model=model,
                input=prompt,
                response_format=response_fmt,
                http_options=types_mod.HttpOptions(api_version="v1beta", timeout=timeout_sec),
            )
            img_bytes = extract_image_bytes(interaction)
            if img_bytes:
                return img_bytes
        except Exception as exc:
            # Fall back to standard generate_content if Interactions API rejects a flag or model
            print(f"[WARN] Interactions API failed on {model} ({exc}); trying generate_content...", file=sys.stderr)

    config_kwargs: dict[str, Any] = {
        "response_mime_type": "image/png",
        "http_options": types_mod.HttpOptions(api_version="v1beta", timeout=timeout_sec),
    }
    if hasattr(types_mod, "ImageConfig"):
        img_cfg_kwargs: dict[str, Any] = {}
        if aspect_ratio:
            img_cfg_kwargs["aspect_ratio"] = aspect_ratio
        if resolution:
            img_cfg_kwargs["image_size"] = resolution
        try:
            config_kwargs["image_config"] = types_mod.ImageConfig(**img_cfg_kwargs)
        except Exception:
            pass

    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types_mod.GenerateContentConfig(**config_kwargs),
    )
    img_bytes = extract_image_bytes(response)
    if not img_bytes:
        raise RuntimeError(f"Model {model} returned no image payload.")
    return img_bytes


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    """Parse CLI arguments for image generation and environment diagnostics."""
    parser = argparse.ArgumentParser(
        description="Generate images with Google GenAI SDK (Nano Banana 3) or inspect backend readiness."
    )
    parser.add_argument(
        "--check-env",
        action="store_true",
        help="Inspect google-genai SDK and API/Vertex AI credentials, then exit.",
    )
    parser.add_argument("--prompt", type=str, help="Prompt text for image generation.")
    parser.add_argument("--prompt-file", type=Path, help="Read prompt text from UTF-8 file.")
    parser.add_argument("--output", type=Path, help="Destination image path (e.g., assets/thumbnails/thumb_bg_v1.png).")
    parser.add_argument(
        "--sync-public",
        type=Path,
        default=None,
        help="Optional public directory to copy generated file into (e.g., video/public/assets/thumbnails).",
    )
    parser.add_argument(
        "--model",
        default=DEFAULT_MODEL,
        help=f"Primary model ID (default: {DEFAULT_MODEL}).",
    )
    parser.add_argument(
        "--fallback-models",
        default=",".join(DEFAULT_FALLBACKS),
        help="Comma-separated fallback models on failure (pass empty string to disable).",
    )
    parser.add_argument(
        "--aspect-ratio",
        default="16:9",
        help="Target aspect ratio hint (default: 16:9).",
    )
    parser.add_argument(
        "--resolution",
        choices=["1K", "2K", "4K", "8K"],
        default="2K",
        help="Output resolution tier (default: 2K).",
    )
    parser.add_argument(
        "--transparent",
        action="store_true",
        help="Request native transparent RGBA background (Nano Banana 3 v1beta).",
    )
    parser.add_argument(
        "--allow-text",
        action="store_true",
        help="Disable automatic no-text negative constraint.",
    )
    parser.add_argument(
        "--timeout",
        type=int,
        default=None,
        help="Request timeout in seconds (default: 120, or 300 for 8K).",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print resolved model, prompt, and output paths without calling any API.",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint."""
    args = parse_args(argv)
    env_info = inspect_environment()

    if args.check_env:
        print_env_report(env_info)
        return 0

    prompt_text = args.prompt
    if args.prompt_file:
        if not args.prompt_file.is_file():
            print(f"[ERROR] Missing prompt file: {args.prompt_file}", file=sys.stderr)
            return 1
        prompt_text = args.prompt_file.read_text(encoding="utf-8")

    if not prompt_text or not args.output:
        print("[ERROR] Both --prompt/--prompt-file and --output are required unless --check-env is used.", file=sys.stderr)
        return 1

    final_prompt = build_final_prompt(
        prompt=prompt_text,
        aspect_ratio=args.aspect_ratio,
        resolution=args.resolution,
        transparent=args.transparent,
        allow_text=args.allow_text,
    )
    fallbacks = [m.strip() for m in args.fallback_models.split(",") if m.strip()]
    model_chain = [args.model, *[m for m in fallbacks if m != args.model]]
    timeout_sec = args.timeout if args.timeout is not None else (300 if args.resolution == "8K" else 120)

    if args.dry_run:
        print("=== image-gen-skill Dry Run ===")
        print(f"Recommended Backend : {env_info['recommended_backend']}")
        print(f"Model Chain         : {' -> '.join(model_chain)}")
        print(f"Output Path         : {args.output}")
        print(f"Sync Public Dir     : {args.sync_public or '<none>'}")
        print(f"Aspect Ratio        : {args.aspect_ratio}")
        print(f"Resolution / Alpha  : {args.resolution} / transparent={args.transparent}")
        print(f"Timeout (sec)       : {timeout_sec}")
        print(f"Final Prompt        : {final_prompt}")
        return 0

    if not env_info["api_ready"]:
        print_env_report(env_info)
        print(
            "\n[BLOCKED] API backend unavailable. Fall back to Antigravity `image-generator` subagent.",
            file=sys.stderr,
        )
        return 2

    # Lazy import so --check-env and --dry-run work even before google-genai is installed.
    from google import genai
    from google.genai import types

    client = genai.Client()
    last_error: Exception | None = None
    for idx, model_id in enumerate(model_chain):
        try:
            print(f"[INFO] Generating with {model_id} ({args.resolution}, {args.aspect_ratio})...")
            img_bytes = invoke_single_model(
                client=client,
                types_mod=types,
                model=model_id,
                prompt=final_prompt,
                aspect_ratio=args.aspect_ratio,
                resolution=args.resolution,
                transparent=args.transparent,
                timeout_sec=timeout_sec,
            )
            args.output.parent.mkdir(parents=True, exist_ok=True)
            args.output.write_bytes(img_bytes)
            print(f"[PASS] Saved {args.output} ({len(img_bytes):,} bytes) via {model_id}")

            if args.sync_public:
                args.sync_public.mkdir(parents=True, exist_ok=True)
                dest = args.sync_public / args.output.name
                shutil.copy2(args.output, dest)
                print(f"[PASS] Synced to {dest}")
            return 0
        except Exception as exc:
            last_error = exc
            has_next = idx + 1 < len(model_chain)
            print(
                f"[WARN] Model {model_id} failed: {exc}"
                + (" -> falling back..." if has_next else ""),
                file=sys.stderr,
            )

    print(
        f"[ERROR] All models in chain failed ({last_error}). "
        "Fall back to Antigravity `image-generator` subagent.",
        file=sys.stderr,
    )
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
