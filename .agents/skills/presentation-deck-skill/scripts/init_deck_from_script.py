#!/usr/bin/env python3
"""Bootstrap scripts/slides.json from an existing scripts/script.json."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


def resolve_scene_image(root: Path, scene_id: str) -> str | None:
    """Find a matching illustration image for a given scene ID."""
    candidates = [
        f"assets/illustrations/{scene_id}.png",
        f"assets/illustrations/{scene_id}_shot1.png",
        f"assets/illustrations/{scene_id}_shot2.png",
        f"assets/illustrations/{scene_id}.jpg",
    ]
    for rel in candidates:
        if (root / rel).is_file():
            return rel
    return None


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Initialize a bilingual presentation slides.json from scripts/script.json"
    )
    parser.add_argument("--script", default="scripts/script.json", help="Input script.json path")
    parser.add_argument("--output", default="scripts/slides.json", help="Output slides.json path")
    parser.add_argument("--slug", default="ai-driven-chip-design", help="Output filename slug")
    parser.add_argument(
        "--include-dividers",
        dest="include_dividers",
        action="store_true",
        default=True,
        help="Insert a section divider slide before each chapter (default)",
    )
    parser.add_argument(
        "--no-dividers",
        dest="include_dividers",
        action="store_false",
        help="Do not insert chapter divider slides",
    )
    parser.add_argument(
        "--cover-image",
        default="assets/thumbnails/thumb_bg_v3.png",
        help="Optional cover background image relative to repo root",
    )
    parser.add_argument("--website", default="https://www.arvinsa.ai/en", help="Closing website URL")
    parser.add_argument("--contact", default="mcgrady.chen@arvinsa.ai", help="Closing contact email")
    parser.add_argument("--date", default="2026-12", help="Presentation date string")
    parser.add_argument("--root", default=".", help="Repository root directory")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite existing output file")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    script_path = Path(args.script)
    if not script_path.is_absolute():
        script_path = root / script_path
    out_path = Path(args.output)
    if not out_path.is_absolute():
        out_path = root / out_path

    if not script_path.is_file():
        print(f"ERROR: Script file not found: {script_path}", file=sys.stderr)
        return 1
    if out_path.exists() and not args.overwrite:
        print(f"ERROR: Output already exists (pass --overwrite): {out_path}", file=sys.stderr)
        return 1

    data = json.loads(script_path.read_text(encoding="utf-8"))
    meta_src = data.get("meta", {})
    chapters_src = data.get("chapters", [])

    cover_img = args.cover_image if (root / args.cover_image).is_file() else None
    logo_rel = meta_src.get("logo_path", "assets/brand/arvinsa-logo-reverse.png")

    chapters_out = []
    slides_out = []

    slides_out.append(
        {
            "id": "cover",
            "layout": "cover",
            "chapter_num": None,
            "kicker_zh": "TECHNICAL PRESENTATION · 深度技術簡報",
            "kicker_en": "TECHNICAL PRESENTATION",
            "title_zh": meta_src.get("title_zh", "AI-Driven Chip Design"),
            "title_en": meta_src.get("title_en", "AI-Driven Chip Design"),
            "subtitle_zh": "從 Pre-Silicon 晶片替身基礎到 LLM 平行設計、確定性 RTL 驗收與規格驅動除錯",
            "subtitle_en": "From Pre-Silicon Chip Doubles to LLM Parallel Virtual Platforms, Deterministic RTL & Spec-Driven Debug",
            "bullets_zh": [],
            "bullets_en": [],
            "badge_zh": meta_src.get("tagline", "SoC Front-End Design, from Quarters to Weeks"),
            "badge_en": meta_src.get("tagline", "SoC Front-End Design, from Quarters to Weeks"),
            "image": cover_img,
            "visual": None,
            "notes_zh": f"本次簡報主軸：{meta_src.get('title_zh', '')}",
            "notes_en": f"Presentation overview: {meta_src.get('title_en', '')}",
        }
    )

    slides_out.append(
        {
            "id": "agenda",
            "layout": "agenda",
            "chapter_num": None,
            "kicker_zh": "AGENDA · 簡報議程",
            "kicker_en": "AGENDA",
            "title_zh": "七大核心章節總覽",
            "title_en": "Seven-Chapter Technical Walkthrough",
            "subtitle_zh": "完整涵蓋矽前平台工程基礎、AI 破局實證、確定性 RTL 到企業地端防線",
            "subtitle_en": "Covering pre-silicon fundamentals, AI breakthroughs, deterministic RTL, and enterprise guardrails",
            "bullets_zh": [
                "Ch 01–02：矽前工程價值與四大傳統替身痛點",
                "Ch 03–04：LLM 軟體導向虛擬平台與 Pre-RTL 實證",
                "Ch 05–07：確定性 RTL、AI 除錯與地端企業防線",
            ],
            "bullets_en": [
                "Ch 01–02: Pre-silicon economics & four legacy chip doubles",
                "Ch 03–04: LLM software-first virtual platform & pre-RTL proof",
                "Ch 05–07: Deterministic RTL, AI debug & on-prem guardrails",
            ],
            "image": None,
            "visual": None,
            "notes_zh": "這份簡報共分為七個章節，從矽前工程的基礎角色出發，一路延伸至 AI 驅動的設計與驗證落地架構。",
            "notes_en": "This walkthrough spans seven chapters, progressing from pre-silicon fundamentals to production AI-driven design and verification workflows.",
        }
    )

    unlocalized_zh: list[str] = []

    for ch in chapters_src:
        ch_num = ch["chapter_num"]
        ch_zh = ch.get("title_zh", f"Chapter {ch_num}")
        ch_en = ch.get("title_en", f"Chapter {ch_num}")
        chapters_out.append(
            {
                "chapter_num": ch_num,
                "title_zh": ch_zh,
                "title_en": ch_en,
                "summary_zh": ch.get("scenes", [{}])[0].get("on_screen_title", ""),
                "summary_en": ch.get("scenes", [{}])[0].get("on_screen_title", ""),
            }
        )

        if args.include_dividers:
            slides_out.append(
                {
                    "id": f"ch{ch_num:02d}_divider",
                    "layout": "section",
                    "chapter_num": ch_num,
                    "kicker_zh": f"CHAPTER {ch_num:02d} · {ch_en.upper()}",
                    "kicker_en": f"CHAPTER {ch_num:02d}",
                    "title_zh": ch_zh,
                    "title_en": ch_en,
                    "subtitle_zh": "",
                    "subtitle_en": "",
                    "bullets_zh": [],
                    "bullets_en": [],
                    "image": None,
                    "visual": None,
                    "notes_zh": f"接下來進入第 {ch_num} 章：{ch_zh}。",
                    "notes_en": f"Moving into Chapter {ch_num}: {ch_en}.",
                }
            )

        for sc in ch.get("scenes", []):
            sid = sc["id"]
            vtype = sc.get("visual_type", "hybrid")
            if vtype not in {"hybrid", "ai_illustration", "diagram"}:
                vtype = "hybrid"
            img_rel = resolve_scene_image(root, sid)
            title_en = sc.get("on_screen_title", sid)
            bullets_en = list(sc.get("on_screen_bullets", []))
            unlocalized_zh.append(sid)

            slides_out.append(
                {
                    "id": sid,
                    "layout": vtype,
                    "chapter_num": ch_num,
                    "kicker_zh": f"CH {ch_num:02d} · {ch_zh}",
                    "kicker_en": f"CH {ch_num:02d} · {ch_en.upper()}",
                    "title_zh": title_en,
                    "title_en": title_en,
                    "subtitle_zh": "",
                    "subtitle_en": "",
                    "bullets_zh": bullets_en,
                    "bullets_en": bullets_en,
                    "image": img_rel,
                    "visual": None,
                    "notes_zh": sc.get("narration_zh", ""),
                    "notes_en": sc.get("narration_en", ""),
                }
            )

    slides_out.append(
        {
            "id": "closing",
            "layout": "closing",
            "chapter_num": None,
            "kicker_zh": "CLOSING · 展望與交流",
            "kicker_en": "CLOSING",
            "title_zh": "站在 AI 的肩膀上，讓軟體與系統視野引領晶片架構",
            "title_en": "Standing on the Shoulders of AI to Architect Next-Gen Silicon",
            "subtitle_zh": "AI 是強大的副駕駛，而人類工程師始終是掌握設計意圖的系統架構師",
            "subtitle_en": "AI is the co-pilot; human engineers remain the architects commanding design intent",
            "bullets_zh": [],
            "bullets_en": [],
            "image": None,
            "visual": None,
            "notes_zh": "感謝您的參與，歡迎透過螢幕上的網站與聯絡信箱與 Arvinsa 團隊進一步討論。",
            "notes_en": "Thank you for attending. Reach out via the website or contact email on screen to connect with the Arvinsa team.",
        }
    )

    deck = {
        "meta": {
            "slug": args.slug,
            "title_zh": meta_src.get("title_zh", "AI-Driven Chip Design"),
            "title_en": meta_src.get("title_en", "AI-Driven Chip Design"),
            "subtitle_zh": "從 Pre-Silicon 基礎課到 AI 驅動前段設計與驗證",
            "subtitle_en": "From Pre-Silicon Fundamentals to AI-Driven Front-End Design & Verification",
            "tagline_zh": meta_src.get("tagline", "SoC Front-End Design, from Quarters to Weeks"),
            "tagline_en": meta_src.get("tagline", "SoC Front-End Design, from Quarters to Weeks"),
            "author_zh": "Arvinsa 技術團隊",
            "author_en": "Arvinsa Engineering",
            "date": args.date,
            "logo_path": logo_rel,
            "cover_image": cover_img,
            "website": args.website,
            "contact": args.contact,
            "theme": "dark-tech",
        },
        "chapters": chapters_out,
        "slides": slides_out,
    }

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(deck, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Generated {out_path} ({len(chapters_out)} chapters, {len(slides_out)} slides)")
    if unlocalized_zh:
        print(
            f"Note: {len(unlocalized_zh)} content slides initialized with English titles/bullets in *_zh fields; "
            "localize title_zh, bullets_zh, and add structured visual diagrams before final delivery."
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
