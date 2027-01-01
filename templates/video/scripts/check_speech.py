#!/usr/bin/env python3
"""Listen to the narration with a local speech recogniser (Whisper large-v3-turbo) and compare what it hears with the script.

usage (project venv): .venv/bin/python scripts/check_speech.py ep01 zh|en [<scene id> ...]
Prints, per scene, the places where the two differ. Chinese is compared by syllable without tone, so a wrong character with the right sound is no
difference; a wrong TONE (重 zhòng/chóng) shows only when the recogniser picks another word, so polyphones still need a review of
the text. English is compared by word. A difference is a place to look at, not yet an error: the recogniser mishears too, above all
letters and code names. Transcripts are cached in output/<ep>/asr/ by the hash of the audio.
"""
import difflib
import hashlib
import json
import re
import sys
from pathlib import Path

import mlx_whisper
import opencc
from pypinyin import lazy_pinyin

ROOT = Path(__file__).resolve().parent.parent
MODEL = "mlx-community/whisper-large-v3-turbo"
TO_TW = opencc.OpenCC("s2tw")
DIGITS = "零一二三四五六七八九"


def numeral(m: re.Match) -> str:
    """12 -> 十二, as the voice reads it; up to 9999, larger ones digit by digit."""
    n = int(m.group())
    if n > 9999:
        return "".join(DIGITS[int(c)] for c in m.group())
    out, zero = "", False
    for unit, name in ((1000, "千"), (100, "百"), (10, "十"), (1, "")):
        d, n = n // unit, n % unit
        if d:
            out += ("零" if zero and out else "") + DIGITS[d] + name
            zero = False
        else:
            zero = bool(out)
    return (out[1:] if out.startswith("一十") else out) or "零"


def tokens(text: str, zh: bool) -> list[tuple[str, str]]:
    """[(what is compared, what is shown), ...]"""
    if not zh:
        return [(w.lower().replace("'", ""), w) for w in re.findall(r"[A-Za-z0-9']+", text)]
    text = re.sub(r"\d+", numeral, TO_TW.convert(text))
    out = []
    for m in re.finditer(r"[A-Za-z]+|[一-鿿]+", text):
        s = m.group()
        out += [(c.lower(), c) for c in s] if s.isascii() else list(zip(lazy_pinyin(s), s))
    return out


def main() -> None:
    ep, lang, only = sys.argv[1], sys.argv[2], sys.argv[3:]
    zh = lang == "zh"
    script = json.loads((ROOT / "episodes" / ep / "scripts" / "script.json").read_text(encoding="utf-8"))
    cache = ROOT / "output" / ep / "asr"
    cache.mkdir(parents=True, exist_ok=True)
    for sc in (s for c in script["chapters"] for s in c["scenes"] if not only or s["id"] in only):
        mp3 = ROOT / "output" / ep / "audio" / f"{sc['id']}_{lang}.mp3"
        digest = hashlib.sha256(mp3.read_bytes()).hexdigest()[:16]
        store = cache / f"{sc['id']}_{lang}.json"
        heard = json.loads(store.read_text()) if store.exists() else {}
        if heard.get("hash") != digest:
            heard = {"hash": digest, "text": mlx_whisper.transcribe(str(mp3), path_or_hf_repo=MODEL, language=lang, condition_on_previous_text=False)["text"]}
            store.write_text(json.dumps(heard, ensure_ascii=False))
        a, b = tokens(sc[f"narration_{lang}"], zh), tokens(heard["text"], zh)
        sm = difflib.SequenceMatcher(None, [x[0] for x in a], [x[0] for x in b], autojunk=False)
        sep = "" if zh else " "
        print(f"== {sc['id']}  match {sm.ratio():.3f}")
        for op, i1, i2, j1, j2 in sm.get_opcodes():
            if op != "equal":
                show = lambda t, x, y: sep.join(v for _, v in t[max(0, x - 4):x]) + "[" + sep.join(v for _, v in t[x:y]) + "]" + sep.join(v for _, v in t[y:y + 4])
                print(f"   script {show(a, i1, i2)}   heard {show(b, j1, j2)}")


if __name__ == "__main__":
    main()
