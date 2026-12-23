#!/usr/bin/env python3
"""Validate one episode's script.json and sources.json, and generate its docs/bilingual-script.md.

usage: validate_script.py ep01 [ep02 ...]
Adapted from projects/reconfigurable-int8-mac/episodes/ep01-ip-and-timing-tuning/scripts/validate_script.py; what is new
is the citation check: every scene needs at least one source, and every source's quote must stand, character for
character (white space aside), within 3 lines of the lines it cites.

sources.json: {"<scene id>": [{"claim": "...", "path": "<file>", "lines": "120" or "120-134", "quote": "..."}]}
path is relative to the CVA6 repo (CVA6_ROOT, default ~/claude_prjs/open-riscv-cva6), or "tutorial:<file>" for a file of
this project. A scene that states no fact (a transition) has [{"claim": "none", "reason": "..."}].
"""

from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path

SERIES_ROOT = Path(__file__).resolve().parent.parent
CVA6_ROOT = Path(os.environ.get("CVA6_ROOT", Path.home() / "claude_prjs" / "open-riscv-cva6"))

# Strict confidentiality and technical-constraint blacklist (case-insensitive)
FORBIDDEN_TERMS = [
    r"\bHLS\b",
    r"High-Level Synthesis",
    r"高層合成",
    r"Airoha",
    r"達發",
    r"1\.5[–-]2\s*億",
    r"Seed Round",
    r"種子輪",
    r"募資",
    r"釋股",
    r"股權",
    r"估值",
    r"\bM&A\b",
    r"\bIPO\b",
    r"2027\s*Q1",
    r"VIA Next",
    r"\bCIDM\b",
    r"芯測",
]

VALID_VISUAL_TYPES = {"ai_illustration", "diagram", "hybrid"}

# Approximate natural speaking speeds for duration estimation
ZH_CHARS_PER_SEC = 4.1
EN_WORDS_PER_SEC = 2.4
# Length of a film, one language each: measured on the voice once it is recorded, estimated from the text before that (the
# estimate is about 9 % too long in English and 8 % too short in Chinese). Limit 25 minutes in both, user decision 2026-12-23.
MINUTES = {"ZH": (14, 25), "EN": (14, 25)}


def recorded_seconds(ep: str, lang: str) -> float | None:
    path = SERIES_ROOT / "video" / "src" / "data" / f"timeline_{ep}_{lang.lower()}.json"
    if not path.is_file():
        return None
    tl = json.loads(path.read_text(encoding="utf-8"))
    return None if tl.get("estimated") else tl["totalFrames"] / tl["fps"]


def count_zh_units(text: str) -> int:
    """Count Chinese characters plus English words/numbers inside ZH text."""
    cjk = len(re.findall(r"[\u4e00-\u9fff]", text))
    latin_tokens = len(re.findall(r"[A-Za-z0-9_.\-]+", text))
    return cjk + int(latin_tokens * 1.5)


def count_en_words(text: str) -> int:
    """Count spoken words in English narration."""
    return len(re.findall(r"[A-Za-z0-9_'\-]+", text))


def check_forbidden(text: str, location: str, errors: list[str]) -> None:
    """Ensure no forbidden or confidential terms appear in public script fields."""
    for pattern in FORBIDDEN_TERMS:
        if re.search(pattern, text, flags=re.IGNORECASE):
            errors.append(f"Forbidden pattern `{pattern}` found in {location}")


def format_mmss(seconds: float) -> str:
    total = int(round(seconds))
    return f"{total // 60:02d}:{total % 60:02d}"


def squash(text: str) -> str:
    return re.sub(r"\s+", "", text)


def check_sources(ep_root: Path, scene_ids: list[str], errors: list[str]) -> int:
    path = ep_root / "scripts" / "sources.json"
    if not path.exists():
        errors.append(f"Missing {path}")
        return 0
    sources = json.loads(path.read_text(encoding="utf-8"))
    for extra in sorted(set(sources) - set(scene_ids)):
        errors.append(f"sources.json: unknown scene {extra}")
    count = 0
    for sid in scene_ids:
        entries = sources.get(sid) or []
        if not entries:
            errors.append(f"{sid}: no source")
        for i, src in enumerate(entries):
            where = f"{sid}.sources[{i}]"
            if src.get("claim") == "none":
                if not src.get("reason"):
                    errors.append(f"{where}: claim none needs a reason")
                continue
            count += 1
            rel, quote = src.get("path", ""), squash(src.get("quote", ""))
            base = SERIES_ROOT if rel.startswith("tutorial:") else CVA6_ROOT
            file = base / rel.removeprefix("tutorial:")
            m = re.fullmatch(r"(\d+)(?:-(\d+))?", str(src.get("lines", "")))
            if not file.is_file() or not m or len(quote) < 8 or not src.get("claim"):
                errors.append(f"{where}: needs claim, an existing path, lines and a quote of 8+ characters ({rel})")
                continue
            first, last = int(m.group(1)), int(m.group(2) or m.group(1))
            text = file.read_text(encoding="utf-8", errors="replace").split("\n")
            if quote not in squash("".join(text[max(0, first - 4):last + 3])):
                errors.append(f"{where}: quote not found at {rel}:{src['lines']}")
    return count


def validate(ep: str) -> int:
    ep_root = SERIES_ROOT / "episodes" / ep
    SCRIPT_PATH = ep_root / "scripts" / "script.json"
    OUTPUT_DOC = ep_root / "docs" / "bilingual-script.md"
    if not SCRIPT_PATH.exists():
        print(f"ERROR: Missing script file: {SCRIPT_PATH}", file=sys.stderr)
        return 1

    data = json.loads(SCRIPT_PATH.read_text(encoding="utf-8"))
    errors: list[str] = []
    warnings: list[str] = []

    meta = data.get("meta", {})
    chapters = data.get("chapters", [])
    if not chapters:
        errors.append("No chapters found in script.json")

    logo_rel = meta.get("logo_path", "")
    if not (logo_rel and (SERIES_ROOT / logo_rel).is_file()):
        errors.append(f"Missing logo asset at `{logo_rel}`")

    seen_ids: set[str] = set()
    chapter_summaries: list[dict] = []
    total_zh_sec = 0.0
    total_en_sec = 0.0
    total_scenes = 0

    for ch in chapters:
        ch_num = ch.get("chapter_num")
        ch_en = ch.get("title_en", "")
        ch_zh = ch.get("title_zh", "")
        check_forbidden(ch_en, f"chapter {ch_num} title_en", errors)
        check_forbidden(ch_zh, f"chapter {ch_num} title_zh", errors)

        ch_zh_sec = 0.0
        ch_en_sec = 0.0

        scenes = ch.get("scenes", [])
        if not scenes:
            errors.append(f"Chapter {ch_num} has no scenes")

        for sc in scenes:
            total_scenes += 1
            sid = sc.get("id", "")
            if not sid:
                errors.append(f"Scene missing id in chapter {ch_num}")
            elif sid in seen_ids:
                errors.append(f"Duplicate scene id: {sid}")
            seen_ids.add(sid)

            vtype = sc.get("visual_type", "")
            if vtype not in VALID_VISUAL_TYPES:
                errors.append(f"{sid}: invalid visual_type `{vtype}`")

            if vtype in {"diagram", "hybrid"} and not sc.get("diagram_spec"):
                errors.append(f"{sid}: visual_type={vtype} requires diagram_spec")
            if vtype in {"ai_illustration", "hybrid"} and not sc.get("illustration_prompt"):
                errors.append(f"{sid}: visual_type={vtype} requires illustration_prompt")

            zh_text = (sc.get("narration_zh") or "").strip()
            en_text = (sc.get("narration_en") or "").strip()
            if not zh_text or not en_text:
                errors.append(f"{sid}: narration_zh and narration_en must be non-empty")

            if not (sc.get("on_screen_title_zh") or "").strip():
                errors.append(f"{sid}: on_screen_title_zh must be non-empty")
            if not sc.get("on_screen_bullets_zh"):
                errors.append(f"{sid}: on_screen_bullets_zh must be non-empty")
            if re.search(r"[\u4e00-\u9fff]", sc.get("on_screen_title", "")):
                errors.append(f"{sid}: on_screen_title (EN) must not contain Chinese characters")
            for idx, b in enumerate(sc.get("on_screen_bullets", [])):
                if re.search(r"[\u4e00-\u9fff]", b):
                    errors.append(f"{sid}.on_screen_bullets[{idx}] (EN) must not contain Chinese characters")

            for field_name in [
                "on_screen_title",
                "on_screen_title_zh",
                "diagram_spec",
                "illustration_prompt",
                "narration_zh",
                "narration_en",
            ]:
                val = sc.get(field_name)
                if isinstance(val, str):
                    check_forbidden(val, f"{sid}.{field_name}", errors)
            for idx, b in enumerate(sc.get("on_screen_bullets", [])):
                check_forbidden(b, f"{sid}.on_screen_bullets[{idx}]", errors)
            for idx, b in enumerate(sc.get("on_screen_bullets_zh", [])):
                check_forbidden(b, f"{sid}.on_screen_bullets_zh[{idx}]", errors)

            zh_units = count_zh_units(zh_text)
            en_words = count_en_words(en_text)
            zh_sec = zh_units / ZH_CHARS_PER_SEC
            en_sec = en_words / EN_WORDS_PER_SEC


            sc["_metrics"] = {
                "zh_units": zh_units,
                "en_words": en_words,
                "zh_sec": zh_sec,
                "en_sec": en_sec,
            }

            ch_zh_sec += zh_sec
            ch_en_sec += en_sec

        chapter_summaries.append(
            {
                "chapter_num": ch_num,
                "title_en": ch_en,
                "title_zh": ch_zh,
                "scene_count": len(scenes),
                "zh_sec": ch_zh_sec,
                "en_sec": ch_en_sec,
            }
        )
        total_zh_sec += ch_zh_sec
        total_en_sec += ch_en_sec

    source_count = check_sources(ep_root, [sc.get("id", "") for ch in chapters for sc in ch.get("scenes", [])], errors)
    lengths: list[str] = []
    for lang, seconds in (("ZH", total_zh_sec), ("EN", total_en_sec)):
        low, high = MINUTES[lang]
        real = recorded_seconds(ep, lang)
        seconds = seconds if real is None else real
        lengths.append(f"{lang} length: {format_mmss(seconds)} ({'estimated from the text' if real is None else 'measured, recorded voice'})")
        if not low * 60 <= seconds <= high * 60:
            warnings.append(f"{lang} length {format_mmss(seconds)} is outside {low}:00-{high}:00")

    OUTPUT_DOC.parent.mkdir(parents=True, exist_ok=True)
    lines: list[str] = [
        "# 中英雙語口述腳本審稿版（Bilingual Script Review）",
        "",
        "> 本文件由 `validate_script.py` 依據 `scripts/script.json` 自動生成，供審閱技術內容、口述語氣與中英切換對齊狀況使用。",
        "",
        f"- **中文片名**：{meta.get('title_zh', '')}",
        f"- **英文片名**：{meta.get('title_en', '')}",
        f"- **品牌識別**：角落浮水印 `{meta.get('logo_path', '')}`（公開教學版，已通過機密字詞與禁用技術詞審查）",
        f"- **語音設定**：中文男聲 `{meta.get('voices', {}).get('zh', '')}` ／ 英文男聲 `{meta.get('voices', {}).get('en', '')}`",
        f"- **分鏡總數**：{len(chapters)} 章、共 {total_scenes} 幕",
        f"- **預估總時長**：中文約 `{format_mmss(total_zh_sec)}`、英文約 `{format_mmss(total_en_sec)}`；兩種語言各自成片",
        "",
        "## 章節時長總覽",
        "",
        "| 章節 | 標題 | 幕數 | 中文預估 | 英文預估 |",
        "| :--- | :--- | :---: | :---: | :---: |",
    ]

    for cs in chapter_summaries:
        lines.append(
            f"| Ch {cs['chapter_num']} | {cs['title_zh']}（{cs['title_en']}） | "
            f"{cs['scene_count']} | {format_mmss(cs['zh_sec'])} | {format_mmss(cs['en_sec'])} |"
        )

    lines.extend(["", "---", ""])

    for ch in chapters:
        lines.append(f"## Chapter {ch['chapter_num']}｜{ch['title_zh']}（{ch['title_en']}）")
        lines.append("")
        for sc in ch["scenes"]:
            m = sc["_metrics"]
            lines.append(
                f"### `{sc['id']}` — {sc['on_screen_title']} "
                f"(`{sc['visual_type']}` · ZH ~{m['zh_sec']:.1f}s / EN ~{m['en_sec']:.1f}s)"
            )
            lines.append("")
            bullets = " / ".join(sc.get("on_screen_bullets", []))
            bullets_zh = " / ".join(sc.get("on_screen_bullets_zh", []))
            lines.append(f"- **畫面中文標題（`MainVideoZh`）**：{sc.get('on_screen_title_zh', '')}")
            lines.append(f"- **畫面中文重點字卡**：{bullets_zh}")
            lines.append(f"- **畫面英文標題（`MainVideoEn`）**：{sc.get('on_screen_title', '')}")
            lines.append(f"- **畫面英文重點字卡**：{bullets}")
            if sc.get("diagram_spec"):
                lines.append(f"- **程式化動畫規格**：{sc['diagram_spec']}")
            if sc.get("illustration_prompt"):
                lines.append(f"- **AI 插畫提示詞**：`{sc['illustration_prompt']}`")
            lines.append("")
            lines.append(f"**【中文旁白】**  \n{sc['narration_zh']}")
            lines.append("")
            lines.append(f"**【English Narration】**  \n{sc['narration_en']}")
            lines.append("")
            lines.append("---")
            lines.append("")

    if not OUTPUT_DOC.exists() or OUTPUT_DOC.read_text(encoding="utf-8") != "\n".join(lines):
        OUTPUT_DOC.write_text("\n".join(lines), encoding="utf-8")

    print(f"=== {ep} ===")
    print(f"Sources  : {source_count} quotes checked")
    print(f"Chapters : {len(chapters)}")
    print(f"Scenes   : {total_scenes}")
    print(f"ZH est   : {format_mmss(total_zh_sec)} ({total_zh_sec:.1f}s)")
    print(f"EN est   : {format_mmss(total_en_sec)} ({total_en_sec:.1f}s)")
    print("\n".join(lengths))
    print(f"Output   : {OUTPUT_DOC}")

    if warnings:
        print("\nWARNINGS:")
        for w in warnings:
            print(f"  - {w}")

    if errors:
        print("\nERRORS:", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        return 1

    if warnings:
        print("\nValidation failed due to the warnings above.", file=sys.stderr)
        return 1

    print("\nALL CHECKS PASSED (structure, length, citations).")
    return 0


def main() -> int:
    eps = sys.argv[1:] or sorted(p.name for p in (SERIES_ROOT / "episodes").iterdir() if p.is_dir())
    return max([validate(ep) for ep in eps])


if __name__ == "__main__":
    raise SystemExit(main())
