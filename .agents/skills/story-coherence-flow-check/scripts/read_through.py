#!/usr/bin/env python3
"""The text of a video script or a slide deck as the audience gets it: in order, one language, without picture notes.

usage: read_through.py <script.json or slides.json> --lang zh|en [--joints]
default    title and spoken text of every scene or slide (a slide without speaker notes: its bullets)
--joints   only where two scenes meet: the end of the one before, the title and the start of the next; and every sentence that points to
           another place (上一集, 剛才, earlier, this one ...), because each of them needs something to point to
"""
import argparse
import json
import re

POINT = {
    "zh": r"上一集|前[一二三四五兩幾]集|下一集|這一集|上一章|下一章|剛才|剛剛|前面|後面會|待會|稍早|回到|接回|接著|一開始|開場|第[一二三四五]個問題|[兩三四]個問題",
    "en": r"last (?:time|episode)|next (?:time|episode)|this episode|earlier|just (?:saw|read|now)|so far|back to|recap|left off|as we saw|at the start|(?:first|second|third|last) question|(?:two|three|four) questions",
}


def sentences(text: str) -> list:
    return [s.strip() for s in re.split(r"(?<=[。？！])|(?<=[.?!])\s+(?=[\"'A-Z0-9])", text) if s.strip()]


def entries(data: dict, lang: str) -> list:
    """[(chapter heading or "", id, title, spoken text)]"""
    title = lambda x, *keys: next((x[k] for k in keys if x.get(k)), "")
    if "slides" in data:
        return [(title(s, f"kicker_{lang}"), s["id"], title(s, f"title_{lang}"), s.get(f"notes_{lang}") or " / ".join(s.get(f"bullets_{lang}") or [])) for s in data["slides"]]
    shown = ("on_screen_title_zh",) if lang == "zh" else ("on_screen_title",)
    return [(f"{c.get('chapter_num', '')} {c.get(f'title_{lang}', '')}", s["id"], title(s, *shown), s[f"narration_{lang}"]) for c in data["chapters"] for s in c["scenes"]]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("script")
    ap.add_argument("--lang", required=True, choices=["zh", "en"])
    ap.add_argument("--joints", action="store_true")
    a = ap.parse_args()
    with open(a.script, encoding="utf-8") as f:
        items = entries(json.load(f), a.lang)
    last, before = None, None
    for head, name, title, text in items:
        said = sentences(text)
        if head != last:
            print(f"\n==== {head}")
            last = head
        print(f"\n[{name}] {title}")
        if not a.joints:
            print(text)
        else:
            if before:
                print("  …", " ".join(before[-2:]))
            print("  →", " ".join(said[:2]))
            for s in said:
                if re.search(POINT[a.lang], s, re.I):
                    print("  指向別處：", s)
        before = said


if __name__ == "__main__":
    main()
