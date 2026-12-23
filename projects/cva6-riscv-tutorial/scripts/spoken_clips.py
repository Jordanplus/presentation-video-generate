"""Put a recorded word into a scene's narration, where no spelling makes the voice say it right (build_audio.py calls this).

scripts/spoken_clips_<lang>.json: {"clips": [{"episode", "scene", "word", "nth", "clip", "fade", "note"}, ...]}
  word, nth  which word of the scene is replaced: the nth time it is spoken, counted from 1
  clip       wav with the word alone, same voice (assets/voice/), taken from a sentence in which it is said right and chosen by the user by ear
  fade       seconds of fade at its end: long before a pause, short when the next word follows at once
The word is brought to the loudness of the one it replaces and crossfaded in; the word times after it move by the difference in length.
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT.parent.parent / ".agents/skills/audio-readout-qa-skill/scripts"))
from compare_pronunciation import places  # noqa: E402

RATE, CROSS = 24000, 240  # the rate of Edge TTS; 10 ms


def clips_of(ep: str, lang: str) -> dict:
    """{scene: [entry, ...]}"""
    f, out = ROOT / "scripts" / f"spoken_clips_{lang}.json", {}
    for e in json.loads(f.read_text(encoding="utf-8"))["clips"] if f.is_file() else ():
        if e["episode"] == ep:
            out.setdefault(e["scene"], []).append(e)
    return out


def read(path: Path) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(RATE), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)


def rms(x: np.ndarray) -> float:
    return float(np.sqrt(np.mean(x ** 2) + 1e-12))


def quiet(x: np.ndarray, t: float, reach: float) -> int:
    """The quietest 8 ms near second t: the place to cut."""
    i, r, n = int(t * RATE), int(reach * RATE), int(0.008 * RATE)
    return min((np.mean(x[k:k + n] ** 2), k) for k in range(max(0, i - r), min(len(x) - n, i + r), n // 2))[1] + n // 2


def cross(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    r = np.linspace(0, 1, CROSS)
    return np.concatenate([a[:-CROSS], a[-CROSS:] * (1 - r) + b[:CROSS] * r, b[CROSS:]])


def put_in(raw: Path, final: Path, entries: list) -> dict:
    """raw(.mp3, .words.json) with the recorded words -> final(.mp3, .words.json); its word times."""
    meta = json.loads(raw.with_suffix(".words.json").read_text(encoding="utf-8"))
    digest = hashlib.sha256((meta["hash"] + json.dumps(entries, sort_keys=True)).encode() + b"".join((ROOT / e["clip"]).read_bytes() for e in entries)).hexdigest()[:16]
    done = final.with_suffix(".words.json")
    if done.exists() and final.with_suffix(".mp3").exists():
        old = json.loads(done.read_text(encoding="utf-8"))
        if old["hash"] == digest:
            return old
    x, todo = read(raw.with_suffix(".mp3")), []
    for e in entries:
        found = places(raw.with_suffix(".mp3"), e["word"])
        if len(found) < e["nth"]:
            raise SystemExit(f"{final.name}: 「{e['word']}」 is spoken {len(found)} times, the clip is for number {e['nth']}")
        todo.append((*found[e["nth"] - 1], e))
    for a, b, e in sorted(todo, key=lambda t: t[0], reverse=True):  # from the end, so that the earlier times stay right
        w, i, j = read(ROOT / e["clip"]), quiet(x, a, 0.04), quiet(x, b, 0.05)
        w = w * rms(x[i:i + int(0.6 * (j - i))]) / rms(w[:int(0.6 * len(w))])
        n = int(e["fade"] * RATE)
        w[-n:] *= np.linspace(1, 0.05, n)
        x = cross(cross(x[:i + CROSS], w), x[j - CROSS:])
        d = (len(w) - (j - i)) / RATE
        for v in meta["words"]:
            v["end"] = round(v["end"] + (d if v["end"] >= b - 0.001 else 0), 4)
            v["start"] = round(v["start"] + (d if v["start"] >= b - 0.001 else 0), 4)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-b:a", "96k", str(final.with_suffix(".mp3"))],
                   input=x.astype(np.float32).tobytes(), check=True)
    meta.update(hash=digest, duration=len(x) / RATE, clips=[e["clip"] for e in entries])
    done.write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"  recorded words put into {final.name}: {', '.join(e['word'] for e in entries)}", flush=True)
    return meta
