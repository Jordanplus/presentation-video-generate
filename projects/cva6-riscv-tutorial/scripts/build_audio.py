#!/usr/bin/env python3
"""Narration, subtitles and timeline of one episode, one language at a time (the languages are separate videos).

usage (project venv): .venv/bin/python scripts/build_audio.py ep01 [--lang zh|en|both] [--only <scene id> ...]
The narration text goes to Microsoft's Edge TTS service. A scene whose text and spelling did not change is taken from the cache.

Out, under output/<ep>/: audio/<scene>_<lang>.mp3 and .words.json (the service's word times), <ep>_<lang>.wav (the whole
track), <ep>.<lang>.srt; and video/src/data/timeline_<ep>_<lang>.json, which the pictures follow.
Pronunciation: scripts/pronunciation_<lang>.json (all episodes): "display" is what subtitles show, "tts" what is spoken; longer
entries win. Where no spelling helps, a recorded word is put in: scripts/spoken_clips_<lang>.json (spoken_clips.py).
Subtitles are cut from the display text and timed through the word times, so no spelling can leak into them.
Adapted from projects/nsysu-csie-ai-system-design/scripts/build_audio.py.
"""
import argparse
import asyncio
import hashlib
import json
import math
import re
import subprocess
from pathlib import Path

import edge_tts

import spoken_clips

ROOT = Path(__file__).resolve().parent.parent
FPS, RATE = 30, 48000
LEAD_IN, TAIL, CHAPTER_TAIL = 0.6, 0.9, 1.5
SPEED = {"zh": "+8%", "en": "+0%"}  # the voice reads Chinese slowly


def run(*cmd):
    return subprocess.run([str(c) for c in cmd], check=True, capture_output=True, text=True).stdout


def duration(path: Path) -> float:
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path))


class Speller:
    """Display text -> spoken text, with the position of every display character in the spoken text."""

    def __init__(self, lang: str):
        path = ROOT / "scripts" / f"pronunciation_{lang}.json"
        items = json.loads(path.read_text(encoding="utf-8"))["overrides"] if path.exists() else []
        self.map = {o["display"]: o["tts"] for o in items}
        keys = sorted(self.map, key=len, reverse=True)
        self.rx = re.compile("|".join(map(re.escape, keys))) if keys else None

    def spell(self, text: str) -> tuple[str, list[int]]:
        out, pos, last = "", [], 0
        for m in self.rx.finditer(text) if self.rx else ():
            for ch in text[last:m.start()]:
                pos.append(len(out))
                out += ch
            pos += [len(out)] * len(m.group())
            out += self.map[m.group()]
            last = m.end()
        for ch in text[last:]:
            pos.append(len(out))
            out += ch
        return out, pos


async def synth(sem, stem: Path, text: str, voice: str, speed: str) -> dict:
    mp3, meta_path = stem.with_suffix(".mp3"), stem.with_suffix(".words.json")
    digest = hashlib.sha256(f"{voice} {speed}\n{text}".encode()).hexdigest()[:16]
    if mp3.exists() and meta_path.exists():
        meta = json.loads(meta_path.read_text(encoding="utf-8"))
        if meta["hash"] == digest:
            return meta
    async with sem:
        for attempt in range(1, 5):
            try:
                audio, words = bytearray(), []
                async for ch in edge_tts.Communicate(text, voice, rate=speed, boundary="WordBoundary").stream():
                    if ch["type"] == "audio":
                        audio.extend(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        words.append({"start": ch["offset"] / 1e7, "end": (ch["offset"] + ch["duration"]) / 1e7, "text": ch["text"]})
                if not audio or not words:
                    raise RuntimeError("no audio or no word times")
                break
            except Exception as exc:  # the service drops connections now and then
                if attempt == 4:
                    raise RuntimeError(f"{stem.name}: {exc}") from exc
                await asyncio.sleep(2 * attempt)
    cursor, low = 0, text.lower()
    for w in words:  # where each word stands in the spoken text
        i = low.find(w["text"].strip().lower(), cursor)
        w["pos"] = i if 0 <= i <= cursor + 40 else cursor
        cursor = w["pos"] + (len(w["text"].strip()) if w["pos"] == i else 0)
    mp3.write_bytes(bytes(audio))
    meta = {"hash": digest, "text": text, "duration": duration(mp3), "words": words}
    meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"  synthesised {stem.name}: {meta['duration']:.1f} s", flush=True)
    return meta


def subtitle_chunks(text: str, zh: bool) -> list[tuple[int, int]]:
    """Cut a sentence into subtitle lines, [(start, end), ...]: the cheapest set of cuts, where a cut costs more the more
    it separates what belongs together, and lines that are very short or uneven cost too. A Chinese line under 7 characters
    is allowed only between punctuation marks: elsewhere it is gone before it can be read."""
    limit, short = (26, 9) if zh else (84, 28)
    cost = {0: 0, len(text): 0}
    for i in range(1, len(text)):
        before, after = text[i - 1], text[i]
        if zh and before in "，；：" or not zh and after != " " and before == " " and text[i - 2] in ",;:":
            cost[i] = 0
        elif not zh and before == " " and re.match(r"(and|or|but|so|which|that|because|when|where|while|then|to|from|in|on|with|of|for)\b", text[i:]):
            cost[i] = 30
        elif zh and before == "、":
            cost[i] = 15
        elif before == " ":
            cost[i] = 110 if zh and text[i - 2].isascii() and after.isascii() else 60  # an English term stays in one piece
        elif zh and not before.isascii() and not after.isascii() and after not in "，、；：。？！）」" and before not in "（「":
            cost[i] = 40 if before in "的裡中上下時後了" else 90
    best = {0: (0, 0)}
    for i in sorted(cost)[1:]:
        options = [(best[j][0] + cost[i] + 10 + 4 * max(0, short - (i - j)) + (i - j) ** 2 / limit / 4, j)
                   for j in best if i - j <= limit + 1 and (not zh or i - j >= 7 or cost[j] == cost[i] == 0)]
        if options:
            best[i] = min(options)
    cuts, i = [], len(text)
    while i:
        cuts.append((best[i][1], i))
        i = best[i][1]
    return cuts[::-1]


def stamp(sec: float) -> str:
    ms = round(sec * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def build(ep: str, lang: str, only: list[str]) -> None:
    script = json.loads((ROOT / "episodes" / ep / "scripts" / "script.json").read_text(encoding="utf-8"))
    out = ROOT / "output" / ep
    (out / "audio").mkdir(parents=True, exist_ok=True)
    zh, speller = lang == "zh", Speller(lang)
    scenes = [(ch, sc) for ch in script["chapters"] for sc in ch["scenes"] if not only or sc["id"] in only]
    texts = {sc["id"]: re.sub(r"\s+", " ", sc[f"narration_{lang}"].strip()) for _, sc in scenes}

    clips = spoken_clips.clips_of(ep, lang)
    (out / "audio" / "raw").mkdir(exist_ok=True)

    def stem(sid: str) -> Path:  # a scene with recorded words is synthesised apart, then put together
        return out / "audio" / ("raw" if sid in clips else "") / f"{sid}_{lang}"

    async def all_scenes():
        sem = asyncio.Semaphore(6)
        return await asyncio.gather(*(synth(sem, stem(sid), speller.spell(t)[0], script["meta"]["voices"][lang], SPEED[lang]) for sid, t in texts.items()))

    metas = dict(zip(texts, asyncio.run(all_scenes())))
    metas |= {sid: spoken_clips.put_in(stem(sid), out / "audio" / f"{sid}_{lang}", clips[sid]) for sid in texts if sid in clips}
    if only:
        return

    frame, entries, subs, wavs = 0, [], [], []
    for n, (ch, sc) in enumerate(scenes):
        sid, text = sc["id"], texts[sc["id"]]
        meta, (_, pos) = metas[sid], speller.spell(text)
        words = meta["words"]
        speech_end = LEAD_IN + words[-1]["end"]

        def when(i: int) -> float:
            """Scene second at which display character i is spoken."""
            return LEAD_IN + next((w["start"] for w in words if w["pos"] >= pos[i]), words[-1]["end"]) if i < len(text) else speech_end

        last_of_chapter = n + 1 == len(scenes) or scenes[n + 1][0] is not ch
        frames = math.ceil((LEAD_IN + meta["duration"] + (CHAPTER_TAIL if last_of_chapter else TAIL)) * FPS)
        cues = []
        for m in re.finditer(r"[^。？！]+[。？！]*" if zh else r".+?(?:[.?!]+(?=\s|$)|$)\s*", text):
            a, b = m.span()
            while text[a] == " ":
                a += 1
            marks = []
            for i in range(a, b):
                t = round(when(i), 3)
                if not marks or t > marks[-1][1]:
                    marks.append([i - a, t])
            end = round(when(b) if b < len(text) else speech_end, 3)
            cues.append({"start": marks[0][1], "end": end, "text": text[a:b].rstrip(), "marks": marks})
            for x, y in subtitle_chunks(text[a:b].rstrip(), zh):
                subs.append([frame / FPS + when(a + x), frame / FPS + (when(a + y) if a + y < b else end), text[a + x:a + y].strip()])
        entries.append({"id": sid, "chapterNum": ch["chapter_num"], "chapterTitle": ch[f"title_{lang}"],
                        "title": sc["on_screen_title_zh" if zh else "on_screen_title"],
                        "bullets": sc["on_screen_bullets_zh" if zh else "on_screen_bullets"],
                        "startFrame": frame, "durationInFrames": frames, "cues": cues})
        wav = out / "audio" / f"{sid}_{lang}.wav"
        run("ffmpeg", "-y", "-v", "error", "-i", out / "audio" / f"{sid}_{lang}.mp3", "-af",
            f"aresample={RATE},adelay={round(LEAD_IN * 1000)}:all=1,apad=whole_len={frames * RATE // FPS},atrim=end_sample={frames * RATE // FPS}",
            "-ac", 1, "-c:a", "pcm_s16le", wav)
        wavs.append(wav)
        frame += frames

    track = out / f"{ep}_{lang}.wav"
    listing = out / "audio" / f"concat_{lang}.txt"
    listing.write_text("".join(f"file '{w}'\n" for w in wavs))
    run("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", 0, "-i", listing, "-c", "copy", track)
    for w in wavs:
        w.unlink()

    lines = []
    for n, (a, b, text) in enumerate(subs):
        nxt = subs[n + 1][0] if n + 1 < len(subs) else 1e9
        b = min(max(b, a + 0.8), nxt)  # a line stays until the next one, at most 0.3 s after its words
        lines += [str(n + 1), f"{stamp(a)} --> {stamp(b)}", text.rstrip("，、；：。") if zh else text, ""]
    (out / f"{ep}.{lang}.srt").write_text("\n".join(lines), encoding="utf-8")

    timeline = {"episode": ep, "lang": lang, "estimated": False, "fps": FPS, "width": 1920, "height": 1080, "totalFrames": frame,
                "logoFile": script["meta"]["logo_path"], "scenes": entries}
    dest = ROOT / "video" / "src" / "data" / f"timeline_{ep}_{lang}.json"
    tmp = dest.with_suffix(".tmp")  # others may be rendering from it
    tmp.write_text(json.dumps(timeline, ensure_ascii=False, indent=None, separators=(",", ":")).replace('{"id"', '\n{"id"') + "\n", encoding="utf-8")
    tmp.replace(dest)
    print(f"{ep} {lang}: {len(entries)} scenes, {frame / FPS:.2f} s ({stamp(frame / FPS)[3:8]}), track {duration(track):.2f} s, {len(subs)} subtitles")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ep")
    ap.add_argument("--lang", choices=["zh", "en", "both"], default="both")
    ap.add_argument("--only", nargs="+", default=[], help="only synthesise these scenes; track, subtitles and timeline stay")
    args = ap.parse_args()
    for language in ["zh", "en"] if args.lang == "both" else [args.lang]:
        build(args.ep, language, args.only)
