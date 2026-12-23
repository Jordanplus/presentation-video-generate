#!/usr/bin/env python3
"""Measure how a word is spoken: does its pitch rise, stay level or fall, and how close is its sound to a recording known to be right.
For what a speech recogniser cannot tell: the word is recognised, and still has the wrong tone (an English word in Chinese speech that ends like
a question: "way" heard as 威 instead of 位) or the wrong vowel.

usage (needs numpy and ffmpeg):
  compare_pronunciation.py WORD FILE...                       every place where WORD is spoken in the recordings
  compare_pronunciation.py WORD FILE... --ref REF [--ref-word W]   and the distance to WORD (or W) in REF
  compare_pronunciation.py --span 1.25-1.88 FILE              a place given in seconds (one file, no word list needed)
  compare_pronunciation.py --scan FILE...                     every English word whose pitch rises at the end, largest rise first
  compare_pronunciation.py --selftest

Next to x.mp3 there must be x.words.json with the word times of the synthesiser: {"words": [{"text", "start", "end"}, ...]} in seconds
(edge-tts: WordBoundary; projects/cva6-riscv-tutorial/scripts/build_audio.py writes it). WORD may be several words ("cache line").

Reading the result: pitch is the median in 5 equal parts of the voiced sound. "尾端" compares the last part with the lowest part before it (rise) or
the first part (fall), in semitones: +2 or more is a rise that can be heard, -2 or less a fall. "距離" is a spectral distance (MFCC, DTW), without pitch;
only compare distances to the same reference with each other: there is no limit that means right or wrong.
"鼻音收尾" is the closing murmur of a word that ends in n, m or ng: how long it lasts and how much weaker it is than the loudest sound. Short or weak
(about -10 dB and less) is heard as no n at all: "line" becomes 賴. Look at it only for such words; it also reacts to l and to a long closed vowel.
A measurement finds candidates and explains what a listener heard. It never replaces the listener: the user decides by ear.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 16000
WIN, HOP = 640, 160  # 40 ms, 10 ms
LOW, HIGH = 60, 320  # Hz
HEARD = 2.0  # semitones


def load(path: Path) -> np.ndarray:
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True)
    if r.returncode or not r.stdout:
        sys.exit(f"cannot read {path}: {r.stderr.decode(errors='replace').strip()}")
    return np.frombuffer(r.stdout, np.float32)


def pitch(x: np.ndarray) -> np.ndarray:
    """Hz per frame, voiced frames only (autocorrelation, corrected for the window)."""
    w = np.hanning(WIN)
    ac = lambda v: np.fft.irfft(np.abs(np.fft.rfft(v, 2 * WIN)) ** 2)[:WIN]  # noqa: E731
    ww, a, b, out = ac(w), SR // HIGH, SR // LOW, []
    level = np.sqrt(np.mean(x ** 2)) if len(x) else 0
    for i in range(0, len(x) - WIN + 1, HOP):
        f = x[i:i + WIN]
        if np.sqrt(np.mean(f ** 2)) < 0.15 * level:
            continue
        r = ac((f - f.mean()) * w)
        r = r[:b + 2] / (ww[:b + 2] / ww[0]) / (r[0] + 1e-12)
        top = r[a:b + 1].max()
        if top < 0.5:
            continue
        k = next(k for k in range(a, b + 1) if r[k] >= 0.9 * top and r[k] >= r[k - 1] and r[k] >= r[k + 1] or k == b)  # the first high peak: no octave too low
        out.append(SR / k)
    return np.array(out)


def contour(x: np.ndarray, parts: int = 5) -> list:
    p = pitch(x)
    return [float(np.median(q)) for q in np.array_split(p, parts)] if len(p) >= parts else []


def ending(c: list) -> tuple:
    """(semitones, word) of the movement at the end."""
    if not c:
        return 0.0, "量不到音高"
    st = lambda a, b: 12 * np.log2(b / a)  # noqa: E731
    up, down = st(min(c[:-1]), c[-1]), st(max(c[:-1]), c[-1])
    if up >= HEARD and up >= -down:
        return up, "上揚"
    return (down, "下降") if down <= -HEARD else (st(c[0], c[-1]), "平")


def mfcc(x: np.ndarray) -> np.ndarray:
    n, bands = 400, 28
    if len(x) < n + HOP:
        x = np.pad(x, (0, n + HOP - len(x)))
    f = np.array([x[i:i + n] * np.hamming(n) for i in range(0, len(x) - n + 1, HOP)])
    power = np.abs(np.fft.rfft(f, 512)) ** 2
    mel = lambda h: 2595 * np.log10(1 + h / 700)  # noqa: E731
    e = 700 * (10 ** (np.linspace(mel(80), mel(7000), bands + 2) / 2595) - 1) / SR * 512
    k = np.arange(257)
    bank = np.maximum(0, np.minimum((k - e[:-2, None]) / (e[1:-1] - e[:-2])[:, None], (e[2:, None] - k) / (e[2:] - e[1:-1])[:, None]))
    dct = np.sqrt(2 / bands) * np.cos(np.pi / bands * (np.arange(bands)[:, None] + 0.5) * np.arange(1, 13))
    return np.log(power @ bank.T + 1e-8) @ dct


def distance(x: np.ndarray, y: np.ndarray) -> float:
    a, b = mfcc(x), mfcc(y)
    d = np.linalg.norm(a[:, None] - b[None], axis=2)
    t = np.full((len(a) + 1, len(b) + 1), np.inf)
    t[0, 0] = 0
    for i in range(len(a)):
        for j in range(len(b)):
            t[i + 1, j + 1] = d[i, j] + min(t[i, j], t[i, j + 1], t[i + 1, j])
    return float(t[-1, -1] / (len(a) + len(b)))


def nasal(x: np.ndarray) -> tuple:
    """(ms, dB against the loudest frame) of the closing murmur: sound with almost nothing above 700 Hz, back from the last audible frame."""
    n, hz, out = 400, np.fft.rfftfreq(1024, 1 / SR), []
    for i in range(0, len(x) - n + 1, 80):
        p = np.abs(np.fft.rfft(x[i:i + n] * np.hanning(n), 1024)) ** 2 + 1e-12
        out.append((10 * np.log10(p[hz > 80].sum()), 10 * np.log10(p[(hz > 700) & (hz < 3500)].sum() / p[(hz > 80) & (hz < 500)].sum())))
    if not out:
        return 0, 0.0
    t = np.array(out)
    top = t[:, 0].max()
    end = int(np.nonzero(t[:, 0] > top - 22)[0][-1])
    k = end
    while k >= 0 and t[k, 1] < -12:
        k -= 1
    return (end - k) * 5, float(t[k + 1:end + 1, 0].mean() - top) if end > k else 0.0


def words(path: Path) -> list:
    f = path.with_suffix(".words.json")
    if not f.is_file():
        sys.exit(f"no word times: {f} (or give the place with --span)")
    return json.loads(f.read_text(encoding="utf-8"))["words"]


def places(path: Path, word: str) -> list:
    """[(start, end), ...]: neighbouring words that together read as WORD, whatever the case, blanks, hyphens and quotes."""
    norm = lambda s: re.sub(r"[\W_]+", "", s).lower()  # noqa: E731
    ws, want, out, i = words(path), norm(word), [], 0
    while i < len(ws):
        got, j = "", i
        while j < len(ws) and len(got) < len(want):
            got, j = got + norm(ws[j]["text"]), j + 1
        if got == want and norm(ws[i]["text"]):
            out.append((ws[i]["start"], ws[j - 1]["end"]))
            i = j
        else:
            i += 1
    return out


def cut(x: np.ndarray, a: float, b: float) -> np.ndarray:
    return x[max(0, int((a - 0.01) * SR)):int((b + 0.03) * SR)]


def show(name: str, a: float, b: float, x: np.ndarray, ref) -> None:
    c = contour(x)
    st, how = ending(c)
    near = f"  距離 {min(distance(x, r) for r in ref):.2f}" if ref else ""
    ms, db = nasal(x)
    print(f"{name}  {int(a // 60)}:{a % 60:05.2f}  {b - a:.2f} 秒  音高 {' '.join(f'{v:.0f}' for v in c)} Hz  尾端{how} {st:+.1f} 半音  鼻音收尾 {ms} ms {db:+.0f} dB{near}")


def selftest() -> None:
    def tone(*hz, sec=0.4, loud=lambda k: 1 / k):
        f = np.interp(np.arange(int(sec * SR)), np.linspace(0, sec * SR, len(hz)), hz)
        ph = np.cumsum(f) / SR
        return sum(np.sin(2 * np.pi * k * ph) * loud(k) for k in range(1, 13)).astype(np.float32) * 0.1
    for hz, how in (((100, 100), "平"), ((100, 132), "上揚"), ((130, 95), "下降"), ((115, 105, 140), "上揚"), ((95, 125, 95), "下降"), ((220, 220), "平")):
        c = contour(tone(*hz))
        assert c and ending(c)[1] == how, (hz, how, c)
        assert abs(c[-1] / hz[-1] - 1) < 0.1, (hz, c)
    assert ending(contour(np.zeros(8000, np.float32)))[1] == "量不到音高"
    noise = np.random.default_rng(1).normal(0, 0.05, 6400).astype(np.float32)
    a, b = tone(100, 120), tone(100, 120, sec=0.55)
    assert distance(a, a) < 1e-6 and distance(a, b) < distance(a, noise)
    vowel = tone(110, 110, sec=0.3, loud=lambda k: 1.0 if 6 <= k <= 11 else 0.4)  # strong at 660-1210 Hz
    murmur = tone(110, 110, sec=0.15, loud=lambda k: 1.5 if k <= 3 else 0.0)  # nothing above 330 Hz
    long_, short = nasal(np.concatenate([vowel, murmur])), nasal(vowel)
    weak = nasal(np.concatenate([vowel, murmur * 0.3]))
    assert long_[0] >= 100 and short[0] <= 40 and weak[1] < long_[1] - 5, (long_, short, weak)
    print("selftest PASS")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("what", nargs="*", metavar="WORD FILE")
    ap.add_argument("--ref", type=Path)
    ap.add_argument("--ref-word")
    ap.add_argument("--span")
    ap.add_argument("--scan", action="store_true")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        selftest()
        return 0
    if a.scan:
        found = []
        for f in map(Path, a.what):
            x = load(f)
            for w in words(f):
                if re.search(r"[A-Za-z]{2}", w["text"]):
                    c = contour(cut(x, w["start"], w["end"]))
                    st, how = ending(c)
                    if how == "上揚":
                        found.append((st, w["text"], f.stem, w["start"]))
        for st, w, f, t in sorted(found, reverse=True):
            print(f"{st:+5.1f} 半音  {w:20} {f} {int(t // 60)}:{t % 60:05.2f}")
        print(f"尾端上揚的英文詞：{len(found)} 處")
        return 0
    word = None if a.span else a.what.pop(0) if a.what else ap.error("give a word and files")
    if not a.what:
        ap.error("no recording given")
    ref = []
    if a.ref:
        rx = load(a.ref)
        ref = [cut(rx, *p) for p in places(a.ref, a.ref_word or word or "")]
        if not ref:
            sys.exit(f"{a.ref}: the reference does not contain {a.ref_word or word}")
    missing = 0
    for f in map(Path, a.what):
        x = load(f)
        spots = [tuple(float(v) for v in a.span.split("-"))] if a.span else places(f, word)
        missing += not spots
        if not spots:
            print(f"{f.stem}  找不到 {word}")
        for p in spots:
            show(f.stem, *p, cut(x, *p), ref)
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
