#!/usr/bin/env python3
"""Quality gates of every video and slide deck in this repository: no film or deck is built or handed over with a check missing.

  qa_gate.py status   [<project>[/<unit>]]                     what is done, what is missing
  qa_gate.py template <project>/<unit> <review>.<lang>         write or refresh a review form (docs/qa/<review>.<lang>.json)
  qa_gate.py approve  <project>/<unit> wording|film --lang zh --words "<what the user wrote>"
  qa_gate.py check    <project>/<unit> --stage render|deliver|release [--lang zh]      exit 1 and a list when something is missing
  qa_gate.py snapshot <project>/<unit> --lang zh               one hash of everything a film or deck is made from
  qa_gate.py media    <project>/<unit> --lang zh --snapshot H [--files ...]   measure what a build script just made and record the result
  qa_gate.py hook                                              Claude Code hook, PreToolUse and UserPromptSubmit (.claude/settings.json)

A project describes its works in projects/<slug>/qa.json: {"works": [{"kind": "video"|"deck", "units": [...], "langs": [...], <paths>}]};
{unit}, {lang} and {scene} in a path are filled in. projects/cva6-riscv-tutorial/qa.json is the example for a video: one mp4 per language.

Reviews (independent agents that change nothing but the form), one form per language, one entry per scene or slide:
  flow     story-coherence-flow-check: does every scene follow from the one before; comes first, `template` gives no wording form before it is done
  wording  srt-wording-qa-skill: the text                      picture  video-storyboard-render-qa-skill: every scene looked at
  speech   audio-readout-qa-skill: the voice, if there is any  images   image-gen-skill: the pictures used, if there are any
  cover    image-gen-skill: the YouTube cover (video)
An entry holds the fingerprint of what was reviewed, taken when the form was written, that is before the review. When the scene
changes afterwards the entry no longer counts, and only that scene has to be reviewed again (flow: also the scene after it).
Approvals (docs/qa/approvals.json) are the user's: a line 「核准 ep01 用詞」 or 「核准 ep01 成品」 (several units, 中文 or 英文 allowed) in a
message of the user, or an option with exactly these words that the user picks in a menu (AskUserQuestion), is recorded by the hook; the hook refuses `approve` as a command of Claude Code. In a terminal the user can run it.

What this cannot do: tell whether a reviewer looked carefully, or stop someone who copies a file elsewhere by hand.
Python standard library only. Tests: scripts/test_qa_gate.py
"""
import argparse
import datetime
import functools
import hashlib
import importlib.util
import json
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

REPO = Path(os.environ.get("QA_GATE_REPO") or Path(__file__).resolve().parent.parent).resolve()
SKILLS = Path(__file__).resolve().parent.parent / ".agents" / "skills"
# Finished before the gates existed (user decision 2026-12-22: left as they are): their scripts and their output files, not whole projects.
LEGACY = {
    "AI-Driven Chip Design": r"projects/ai-driven-chip-design/(scripts/slides\.json$|video\b|output/(.+/)?(video_raw_)?ai-driven-chip-design[_.][^/]*$)",
    "中山大學演講": r"projects/nsysu-csie-ai-system-design/(scripts/slides\.json$|video\b|output/(.+/)?(_prev_[^/]*/.*|(video_raw_)?nsysu-(csie-ai-system-design|sizihwan-intro)[_.][^/]*)$)",
    "INT8-MAC 第 1 集": r"projects/reconfigurable-int8-mac/episodes/ep01-ip-and-timing-tuning(/|$)",
}
PICTURES, SOUNDS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}, {".mp3", ".wav", ".m4a"}
STAGES = ("render", "deliver", "release")
REVIEWS = {"flow": "故事連貫檢查", "wording": "用詞審稿", "speech": "配音檢查", "picture": "畫面檢查", "images": "AI 圖片檢查", "cover": "封面檢查"}
APPROVALS = {"wording": "用詞定稿", "film": "成品"}
MEDIA = {".mp4", ".mkv", ".mov", ".webm", ".pptx", ".pdf", ".html", ".srt"}
ENGLISH_KEYS = {"on_screen_title", "on_screen_bullets", "tagline"}  # script.json: no suffix means English
LUFS = -16


class Missing(Exception):
    """The gate cannot even be evaluated; the text says what to do."""


def sha(*parts) -> str:
    h = hashlib.sha256()
    for p in parts:
        b = p if isinstance(p, bytes) else str(p).encode()
        h.update(len(b).to_bytes(8, "big") + b)
    return h.hexdigest()[:20]


def load(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise Missing(f"找不到 {rel(path)}")
    except ValueError as e:
        raise Missing(f"{rel(path)} 不是有效的 JSON：{e}")


def rel(path: Path) -> str:
    try:
        return path.resolve().relative_to(REPO).as_posix()
    except ValueError:
        return str(path)


def is_legacy(path: Path) -> bool:
    return any(re.match(p, rel(path)) for p in LEGACY.values())


def run(*cmd, cwd=None):
    r = subprocess.run([str(c) for c in cmd], cwd=cwd, capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip()


@functools.lru_cache(maxsize=None)
def run_once(*cmd, cwd=None):
    """For checks that only read: the same command is not repeated for the next stage or language."""
    return run(*cmd, cwd=cwd)


def strings(obj) -> list:
    """Every string in a JSON value."""
    if isinstance(obj, str):
        return [obj]
    return [s for x in (obj.values() if isinstance(obj, dict) else obj if isinstance(obj, list) else []) for s in strings(x)]


@functools.lru_cache(maxsize=None)
def literals(path: Path, mtime: int) -> tuple:
    """(strings of a source or JSON file, patterns of the static files it puts together: a template or a folder)"""
    if path.suffix == ".json":
        return frozenset(strings(load(path))), frozenset()
    if path.suffix not in (".ts", ".tsx"):
        return frozenset(), frozenset()
    text = path.read_text(encoding="utf-8")
    plain = {a or b for a, b in re.findall(r"""'([^'\n]{1,200})'|"([^"\n]{1,200})\"""", text)}
    made = {re.sub(r"\$\{[^}]*\}", "*", t).lstrip("/") for t in re.findall(r"`([^`\n]{1,300})`", text)}
    plain |= {t for t in made if "*" not in t}
    made |= {s.lstrip("/") + "*" for s in plain if s.endswith("/")}
    return frozenset(plain), frozenset(t for t in made if re.fullmatch(r"[\w.@ -]+/[\w./@* -]*\*[\w./@* -]*", t))


def texts(obj, lang: str, inside: str = "") -> list:
    """Every string of one language in a script or deck entry, in order."""
    if isinstance(obj, str):
        return [obj] if inside == lang else []
    if isinstance(obj, list):
        return [t for x in obj for t in texts(x, lang, inside)]
    if isinstance(obj, dict):
        out = []
        for k, v in obj.items():
            m = re.search(r"_(zh|en)$", k)
            out += texts(v, lang, m.group(1) if m else "en" if k in ENGLISH_KEYS else inside)
        return out
    return []


class Work:
    """One film (an episode) or one deck."""

    def __init__(self, project: str, unit: str, cfg: dict):
        self.project, self.unit, self.cfg = project, unit, cfg
        self.root = REPO / "projects" / project
        self.name, self.kind, self.langs = f"{project}/{unit}", cfg["kind"], cfg.get("langs", ["zh", "en"])
        self.qa = self.path("evidence")
        self.reviews = ("flow", "wording", "speech", "picture", "images", "cover") if self.kind == "video" else ("flow", "wording", "speech", "images", "picture")

    def path(self, key: str, **kw) -> Path:
        if key not in self.cfg:
            raise Missing(f"projects/{self.project}/qa.json 少了 \"{key}\"")
        return self.root / self.cfg[key].format(unit=self.unit, **{"lang": "", "scene": "", **kw})

    def script(self) -> dict:
        return load(self.path("script"))

    def scenes(self) -> list:
        s = self.script()
        got = [sc for ch in s["chapters"] for sc in ch["scenes"]] if self.kind == "video" else s["slides"]
        if not got:
            raise Missing(f"{rel(self.path('script'))} 裡沒有任何一幕或一頁")
        if {"whole", "titles", "deck"} & {sc["id"] for sc in got}:
            raise Missing(f"{rel(self.path('script'))} 不能有名叫 whole、titles 或 deck 的幕或頁：審查表已經用了這些名稱")
        return got

    def order(self) -> list:
        return [sc["id"] for sc in self.scenes()]

    def short(self, path: Path) -> str:
        """The name of a file in a form: from the project folder, or from the repository when it lies outside."""
        return rel(path).removeprefix(f"projects/{self.project}/")

    # ---- fingerprints: {entry: hash of what the reviewer judges}

    def items(self, review: str, lang: str) -> dict:
        return getattr(self, "_" + review)(lang)

    def _flow(self, lang):
        """whole: the order and all titles, the thread of the work; every scene: its text and the text it has to follow from."""
        said = self._wording(lang)
        heads = [texts({k: v for k, v in sc.items() if "title" in k}, lang) for sc in self.scenes()]
        ids = self.order()
        return {"whole": sha(said["titles"], json.dumps([ids, heads], ensure_ascii=False)),
                **{k: sha(said[before] if before else "", said[k]) for before, k in zip([None, *ids], ids)}}

    def _wording(self, lang):
        s = self.script()
        heads = {"meta": s.get("meta", {}), "chapters": [{k: v for k, v in c.items() if k != "scenes"} for c in s.get("chapters", [])]}
        return {"titles": sha(*texts(heads, lang)), **{sc["id"]: sha(*texts(sc, lang)) for sc in self.scenes()}}

    def _speech(self, lang):
        if self.kind == "deck":
            said = {f: [texts(sl, lang) for sl in self.scenes() if f in self.named_files(sl)] for f in self.named_files(self.script()) if f.suffix.lower() in SOUNDS}
            return {self.short(f): sha(f.read_bytes(), t) for f, t in said.items()}  # new words need a new recording
        out = {}
        for sc in self.scenes():
            mp3 = self.path("audio", scene=sc["id"], lang=lang)
            out[sc["id"]] = sha(mp3.read_bytes(), sc[f"narration_{lang}"]) if mp3.is_file() else ""  # new words need a new recording
        return out

    def _picture(self, lang):
        if self.kind == "deck":
            here = SKILLS / "presentation-deck-skill" / "scripts"
            look = [(here / f).read_bytes() for f in ("build_web_deck.py", "build_pptx_deck.py", "custom_visuals.py")]
            parts = {"deck": {k: v for k, v in self.script().items() if k != "slides"}, **{sl["id"]: sl for sl in self.scenes()}}
            parts["deck"]["order"] = self.order()
            return {k: sha(json.dumps(v, ensure_ascii=False, sort_keys=True), *look, *(f.read_bytes() for f in self.named_files(v))) for k, v in parts.items()}
        tl = {sc["id"]: sc for sc in self.timeline(lang)["scenes"]}
        out = {}
        for sc in self.scenes():
            tsx = self.path("scene", scene=sc["id"])
            if sc["id"] not in tl or not tsx.is_file():
                out[sc["id"]] = ""
                continue
            when = {k: v for k, v in tl[sc["id"]].items() if k != "startFrame"}
            files = sorted(self.scene_sources(sc["id"], lang))
            out[sc["id"]] = sha(json.dumps(when, ensure_ascii=False, sort_keys=True), *(f.read_bytes() for f in files))
        return out

    def _images(self, lang):
        return {self.short(f): self.file_hash(f) for f in self.image_files(lang)}

    def _cover(self, lang):
        return {"cover": self.file_hash(self.path("cover", lang=lang))}

    def _film(self, lang):
        return {f.name: self.file_hash(f) for f in self.films(lang)}

    @staticmethod
    def file_hash(path: Path) -> str:
        """"" when the file is not there: such an entry can never pass."""
        return sha(path.read_bytes()) if path.is_file() else ""

    def named_files(self, obj) -> list:
        """The files of this project that some string in a deck names."""
        out = set()
        for s in strings(obj):
            if re.fullmatch(r"[^\n]{1,200}\.\w{2,5}", s) and (self.root / s).is_file():
                out.add(self.root / s)
        return sorted(out)

    def image_files(self, lang: str) -> list:
        """The pictures this work uses, the brand logo apart."""
        if self.kind == "deck":
            files = self.named_files(self.script())
        else:
            files = {f for sc in self.scenes() for f in self.scene_sources(sc["id"], lang)}
        return sorted(f for f in files if f.suffix.lower() in PICTURES and "brand" not in f.parts)

    def scene_sources(self, scene: str, lang: str) -> set:
        """Every file the picture of a scene is made from: the code, what it imports, and the static files it names.

        A static file counts as named when its path, its name or its name without ending is a string in this code, in imported JSON or in the
        timeline entry of the scene. Of a folder named in a template or a sum of strings, all files count when none of them is named so."""
        code = self.imports(self.path("frame"), set())
        self.imports(self.path("scene", scene=scene), code)
        tl = self.timeline(lang)
        said, folders = set(strings([sc for sc in tl["scenes"] if sc["id"] == scene])) | {str(tl.get("logoFile"))}, set()
        for f in code:
            a, b = literals(f, f.stat().st_mtime_ns)
            said |= a
            folders |= b
        said = {s.lstrip("/") for s in said}
        public = self.root / "video" / "public"
        files = [f for f in public.rglob("*") if f.is_file()]
        used = {f for f in files if {f.name, f.stem, f.relative_to(public).as_posix()} & said
                or any(f.relative_to(public).as_posix().endswith("/" + s) for s in said if s.endswith("/" + f.name))}
        for pattern in folders:
            if (public / pattern.split("*")[0].rpartition("/")[0]).is_dir():
                found = {f for f in public.glob(pattern) if f.is_file()}
                used |= found & used or found
        return code | used

    def imports(self, path: Path, seen: set) -> set:
        """path and every file of this project it imports, directly or not."""
        path = path.resolve()
        if path in seen or not path.is_file():
            return seen
        seen.add(path)
        if path.suffix in (".ts", ".tsx"):
            for name in re.findall(r"""(?:from|import|require\(|import\()\s*["'](\.[^"']+)["']""", path.read_text(encoding="utf-8")):
                base = (path.parent / name).resolve()
                for f in (base, base.with_name(base.name + ".tsx"), base.with_name(base.name + ".ts"), base / "index.ts", base / "index.tsx"):
                    if f.is_file():
                        self.imports(f, seen)
                        break
        return seen

    def timeline(self, lang: str) -> dict:
        return load(self.path("timeline", lang=lang))

    def films(self, lang: str) -> list:
        if self.kind == "video":
            return [self.path("film", lang=lang)]
        slug = self.script().get("meta", {}).get("slug", "presentation-deck")
        return [f for f in (self.path("out") / f"{slug}_{lang}{s}" for s in (".html", ".pdf", ".pptx")) if f.is_file()]

    def made(self, path: Path) -> bool:
        """Is this one of the finished files of this work?"""
        try:
            return any(path == f.resolve() for lang in self.langs for f in self.films(lang))
        except Missing:  # registered, but there is no script yet
            return False

    def snapshot(self, lang: str) -> str:
        parts = [self.items(r, lang) for r in ("wording", "speech", "picture", "images")]
        return sha(json.dumps([self.order(), parts, [self.file_hash(f) for f in self.tracks(lang)]], sort_keys=True))

    def tracks(self, lang: str) -> list:
        """The subtitles and the joined sound that go into a film."""
        return [self.path(k, lang=lang) for k in ("srt", "track")] if self.kind == "video" else []

    # ---- evidence

    def form(self, review: str, lang: str) -> Path:
        return self.qa / f"{review}.{lang}.json"

    def review_problems(self, review: str, lang: str) -> list:
        want = self.items(review, lang)
        if not want and (review == "images" or self.kind == "deck" and review == "speech"):
            return []  # no pictures, no voice
        form, what = self.form(review, lang), f"{REVIEWS[review]}（{lang}）"
        gone = [k for k, fp in want.items() if not fp]
        if gone:
            return [f"{what}：要檢查的檔案不存在（{some(gone)}）"]
        if not form.is_file():
            first = "先輸出成品，再" if self.kind == "deck" and review == "picture" else "先"
            return [f"{what}：還沒做。{first}執行 qa_gate.py template {self.name} {review}.{lang}，再交給獨立審稿的代理填寫"]
        got, bad = load(form).get("items", {}), {"沒有審過": [], "審過之後又改了": [], "審稿沒有通過": [], "沒寫是誰審的或看了什麼": []}
        for k, fp in want.items():
            e = got.get(k) or {}
            if not e.get("result"):
                bad["沒有審過"].append(k)
            elif e.get("fingerprint") != fp:
                bad["審過之後又改了"].append(k)
            elif e["result"] != "PASS":
                bad["審稿沒有通過"].append(k)
            elif not str(e.get("by", "")).strip() or not str(e.get("note", "")).strip():
                bad["沒寫是誰審的或看了什麼"].append(k)
        return [f"{what}：{why}（{some(ids)}）" for why, ids in bad.items() if ids]

    def approval_problems(self, what: str, lang: str) -> list:
        f = self.qa / "approvals.json"
        got = (load(f) if f.is_file() else {}).get(f"{what}.{lang}")
        title = f"你的核准：{APPROVALS[what]}（{lang}）"
        if not got:
            return [f"{title}：還沒有"]
        want = self.items(what, lang)
        changed = [k for k, fp in want.items() if got["items"].get(k) != fp]
        return [f"{title}：核准之後又改了（{some(changed)}）"] if changed or not want else []

    # ---- automatic checks, run every time

    def automatic(self, stage: str, lang: str) -> list:
        out, tools = [], []

        def tool(what, *cmd, cwd=None):
            tools.append((what, tuple(str(c) for c in cmd), cwd))

        py, wording = (sys.executable, "-B"), SKILLS / "srt-wording-qa-skill" / "scripts" / "check_wording.py"
        flag = "--script" if self.kind == "video" else "--slides"
        tool("用詞掃描", *py, wording, flag, self.path("script"))
        if self.kind == "video":
            tool("腳本與引用出處", *[c.format(unit=self.unit) for c in self.cfg["validate"]], cwd=self.root)
            if self.timeline(lang).get("estimated"):
                out.append(f"時間軸（{lang}）還是估計值：先跑正式配音")
            out += self.subtitle_problems(lang)
            srt = self.path("srt", lang=lang)
            if srt.is_file():
                tool(f"字幕用詞掃描（{lang}）", *py, wording, f"--{lang}-srt", srt)
            out += self.scene_code_problems()
            if stage == "render":  # later stages need a film made from exactly these files, so this check was passed
                tool("TypeScript 型別檢查", "npx", "tsc", "--noEmit", "--pretty", "false", "--incremental", "--tsBuildInfoFile",
                     self.root / "output" / "qa.tsbuildinfo", cwd=self.root / "video")
            elif self.path("cover", lang=lang).is_file():
                tool(f"封面規格（{lang}）", *py, SKILLS / "image-gen-skill" / "scripts" / "verify_thumbnail.py", "--files", self.path("cover", lang=lang))
        with ThreadPoolExecutor(4) as pool:
            for (what, _, _), (code, text) in zip(tools, pool.map(lambda x: run_once(*x[1], cwd=x[2]), tools)):
                lines = text.splitlines()
                if what.startswith("TypeScript") and code:  # an error in a scene of another episode does not touch this film
                    others = [str(self.path("scene").parent.relative_to(self.root / "video")).replace(self.unit, u) + "/"
                              for u in self.cfg["units"] if u != self.unit]
                    lines = [ln for ln in lines if ln.strip() and not ln.startswith((*others, " "))]
                    code = bool(lines)
                if code:
                    out.append(f"{what}：FAIL\n      " + "\n      ".join(lines[-8:]))
        return out

    def subtitle_problems(self, lang: str) -> list:
        srt = self.path("srt", lang=lang)
        if not srt.is_file():
            return [f"字幕（{lang}）：找不到 {rel(srt)}"]
        cues = parse_srt(srt.read_text(encoding="utf-8"))
        said = "".join(sc[f"narration_{lang}"] for sc in self.scenes())
        out, bare = [], lambda text: re.sub(r"[。，、：；？！\s]", "", text)  # a Chinese subtitle line ends without its mark
        if bare("".join(t for _, _, t in cues)) != bare(said):
            out.append(f"字幕（{lang}）：和旁白原稿的文字不一樣，要重新執行配音（字幕會一起更新）")
        if any(b <= a for a, b, _ in cues) or any(x[1] > y[0] for x, y in zip(cues, cues[1:])):
            out.append(f"字幕（{lang}）：時間重疊或長度不對")
        return out

    def scene_code_problems(self) -> list:
        spec = importlib.util.spec_from_file_location("_assets", SKILLS / "video-storyboard-render-qa-skill" / "scripts" / "verify_video_assets.py")
        rules = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(rules)
        out = []
        for sc in self.scenes():
            f = self.path("scene", scene=sc["id"])
            if not f.is_file():
                out.append(f"畫面：{sc['id']} 還沒有程式")
                continue
            t = f.read_text(encoding="utf-8")
            if "backdropFilter" in t:
                out.append(f"畫面：{sc['id']} 用了禁用的 backdropFilter")
            if any(p.search(t) for p in rules.USE_VIDEO_CONFIG_PATTERNS):
                out.append(f"畫面：{sc['id']} 用了整部影片的長度，應該用這一幕的長度")
            out += [f"畫面：{sc['id']} 有禁用詞 {label}" for label, p in rules.FORBIDDEN_PATTERNS if p.search(t)]
        return out

    # ---- the finished file

    def media_problems(self, lang: str) -> list:
        files, what = self.films(lang), f"成品量測（{lang}）"
        if not files or not all(f.is_file() for f in files):
            return [f"{what}：還沒有成品"]
        form = self.qa / f"media.{lang}.json"
        if not form.is_file():
            return [f"{what}：還沒做。請用{'出片腳本' if self.kind == 'video' else ' build_decks.py '}重新輸出，它會自動量測"]
        got, now, snap = load(form), self.items("film", lang), self.snapshot(lang)
        was = got.get("files", {})
        other = [k for k, h in now.items() if was.get(k, {}).get("hash") != h]
        old = [k for k in now if k not in other and was[k]["snapshot"] != snap]
        out = [f"{what}：量測之後成品又換了（{some(other)}）"] if other else []
        out += [f"{what}：成品是舊的，之後腳本、配音或畫面又改了，要重新輸出（{some(old)}）"] if old else []
        return out + [f"{what}：{p}" for p in got["problems"]]

    def measure(self, lang: str) -> tuple:
        if self.kind == "deck":
            formats = sorted({f.suffix[1:] for f in self.films(lang)})
            if not formats:
                raise Missing("還沒有簡報成品")
            code, text = run(sys.executable, "-B", SKILLS / "presentation-deck-skill" / "scripts" / "verify_deck.py", "--root", self.root, "--deck",
                             self.path("script"), "--dir", self.path("out"), "--langs", lang, "--formats", *formats)
            return {"formats": formats}, [text[-1500:]] if code else []
        film = self.films(lang)[0]
        if not film.is_file():
            raise Missing(f"找不到 {rel(film)}")
        if film.suffix != ".mp4":
            raise Missing(f"{film.name}：成品請輸出成 mp4，一種語言一支")
        made_from = {self.path("audio", scene=sc["id"], lang=lang) for sc in self.scenes()} | {self.path("timeline", lang=lang), *self.tracks(lang)}
        made_from |= {f for sc in self.scenes() for f in self.scene_sources(sc["id"], lang)}
        later = [rel(f) for f in sorted(made_from) if f.is_file() and f.stat().st_mtime > film.stat().st_mtime]
        if later:
            raise Missing(f"{film.name} 比它的來源舊，要重新輸出（{some(later)}）")
        problems, tl = [], self.timeline(lang)
        want = tl["totalFrames"] / tl["fps"]
        code, text = run("ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,duration", "-of", "json", film)
        if code:
            raise Missing(f"ffprobe 讀不了成品：{text[-300:]}")
        streams = {s["codec_type"]: s for s in json.loads(text)["streams"]}
        for kind in ("video", "audio", "subtitle"):
            if kind not in streams:
                problems.append(f"少了 {kind} 軌")
        for kind in ("video", "audio"):
            if kind in streams and abs(float(streams[kind]["duration"]) - want) > 0.1:
                problems.append(f"{kind} 長度 {streams[kind]['duration']} 秒，時間軸是 {want:.2f} 秒")
        size = (streams.get("video", {}).get("width"), streams.get("video", {}).get("height"))
        if size != (tl["width"], tl["height"]):
            problems.append(f"畫面大小是 {size[0]}x{size[1]}")
        text = run("ffmpeg", "-hide_banner", "-i", film, "-map", "0:v:0", "-map", "0:a:0", "-vf", "scale=480:-2,blackdetect=d=0.2:pic_th=0.995:pix_th=0.03", "-af", "ebur128=framelog=quiet", "-f", "null", "-")[1]
        level = re.findall(r"I:\s+(-?[\d.]+) LUFS", text)
        loud = float(level[-1]) if level else None
        if loud is None or abs(loud - LUFS) > 1:
            problems.append(f"音量是 {loud} LUFS，應為 {LUFS}")
        black = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", text)
        problems += [f"{a}–{b} 秒是全黑畫面" for a, b in black]
        if "subtitle" in streams:
            code, inner = run("ffmpeg", "-v", "error", "-i", film, "-map", "0:s:0", "-f", "srt", "-")
            outer = self.path("srt", lang=lang).read_text(encoding="utf-8")
            a, b = parse_srt(inner), parse_srt(outer)
            if code or [squeeze(t) for _, _, t in a] != [squeeze(t) for _, _, t in b]:
                problems.append("影片裡的字幕和字幕檔不一樣")
            elif any(abs(x[0] - y[0]) > 50 or abs(x[1] - y[1]) > 50 for x, y in zip(a, b)):
                problems.append("影片裡的字幕和字幕檔的時間不一樣")
        return {"seconds": round(want, 2), "LUFS": loud}, problems

    # ---- the gate

    def problems(self, stage: str, lang: str) -> list:
        steps = [lambda: self.automatic(stage, lang)]
        before_build = ("flow", "wording", "speech", "images") if self.kind == "deck" else ("flow", "wording", "speech", "picture", "images")
        steps += [lambda r=r: self.review_problems(r, lang) for r in before_build]
        steps.append(lambda: self.approval_problems("wording", lang))
        if stage != "render":
            steps.append(lambda: self.review_problems("picture" if self.kind == "deck" else "cover", lang))
            steps.append(lambda: self.media_problems(lang))
        if stage == "release":
            steps.append(lambda: self.approval_problems("film", lang))
        out = []
        for step in steps:
            try:
                out += step()
            except Missing as e:
                out.append(str(e))
            except (KeyError, TypeError, AttributeError, ValueError) as e:
                out.append(f"{self.name} 的檢查資料格式不對：{e!r}")
        return list(dict.fromkeys(out))


def some(ids: list) -> str:
    return "、".join(ids[:6]) + (f" 等 {len(ids)} 項" if len(ids) > 6 else "")


def squeeze(text: str) -> str:
    return re.sub(r"\s+", "", text)


def parse_srt(text: str) -> list:
    """[(start ms, end ms, text), ...]"""
    out = []
    for block in re.split(r"\n\s*\n", text.replace("\r\n", "\n").strip()):
        lines = block.split("\n")
        at = next((i for i, ln in enumerate(lines) if "-->" in ln), None)
        if at is None:
            continue
        n = [int(x) for x in re.findall(r"\d+", lines[at])[:8]]
        out.append((((n[0] * 60 + n[1]) * 60 + n[2]) * 1000 + n[3], ((n[4] * 60 + n[5]) * 60 + n[6]) * 1000 + n[7], "\n".join(lines[at + 1:])))
    return out


def works(project: str) -> list:
    try:
        return _works(project)
    except (KeyError, TypeError, AttributeError) as e:
        raise Missing(f"projects/{project}/qa.json 的格式不對：{e!r}")


def all_works() -> tuple:
    """(every work of the repository, what could not be read)"""
    out, bad = [], []
    for f in sorted((REPO / "projects").glob("*/qa.json")):
        try:
            out += works(f.parent.name)
        except Missing as e:
            bad.append(str(e))
    return out, bad


def _works(project: str) -> list:
    f = REPO / "projects" / project / "qa.json"
    if not f.is_file():
        raise Missing(f"projects/{project} 沒有 qa.json，所以沒有任何檢查紀錄。寫法見 README.md 的「檢查沒做完就不能出片」")
    out = [Work(project, u, w) for w in load(f)["works"] for u in w["units"]]
    twice = {w.unit for w in out if [x.unit for x in out].count(w.unit) > 1}
    if twice:
        raise Missing(f"projects/{project}/qa.json 有同名的作品：{some(sorted(twice))}，請改成不同的名稱")
    return out


def find(name: str) -> Work:
    project, _, unit = name.partition("/")
    got = [w for w in works(project) if w.unit == unit]
    if not got:
        raise Missing(f"projects/{project}/qa.json 裡沒有 {unit!r}；有的是：{'、'.join(w.unit for w in works(project))}")
    return got[0]


def gate(name: str, stage: str, langs=None) -> list:
    """What is missing; [] when the stage may go on. For the build scripts."""
    try:
        w = find(name)
        return [p for lang in (langs or w.langs) for p in w.problems(stage, lang)]
    except Missing as e:
        return [str(e)]
    except (KeyError, TypeError, AttributeError, ValueError) as e:
        return [f"{name} 的檢查資料格式不對：{e!r}"]


def deck_work(deck: Path):
    """The registered work of a slides.json, or None."""
    m = re.match(r"projects/([^/]+)/", rel(deck))
    if not m or not (REPO / "projects" / m.group(1) / "qa.json").is_file():
        return None
    return next((w for w in works(m.group(1)) if w.kind == "deck" and w.path("script").resolve() == deck.resolve()), None)


def require_deck(deck: Path, out: Path, lang: str):
    """For the deck builders: stop unless the checks before building are done. Returns the work, or None when no check applies:
    a draft (the output path has a part named draft), an old work, a deck outside projects/."""
    m = re.match(r"projects/([^/]+)/", rel(deck))
    if not m or "draft" in out.resolve().parts:
        return None
    work = None
    try:
        work = deck_work(deck)
        if not work and is_legacy(deck):
            return None
        works(m.group(1))
        missing = work.problems("render", lang) if work else [f"projects/{m.group(1)}/qa.json 沒有登記這份簡報 {rel(deck)}"]
        if work and (out.parent if out.suffix else out).resolve() != work.path("out").resolve():
            missing.append(f"成品要輸出到 qa.json 登記的 {rel(work.path('out'))}")
    except Missing as e:
        missing = [str(e)]
    if missing:
        raise SystemExit(report(f"{m.group(1)} 簡報（{lang}）", missing) + "\n只要看草稿：build_decks.py 加 --draft")
    return work


def report(name: str, missing: list) -> str:
    return f"[擋下] {name} 還有 {len(missing)} 項檢查沒完成：\n" + "\n".join(f"  - {m}" for m in missing)


# ---- commands

def cmd_status(a) -> int:
    if a.name and "/" in a.name:
        todo = [find(a.name)]
    else:
        todo, bad = (works(a.name), []) if a.name else all_works()
        print("".join(f"[擋下] {b}\n" for b in bad), end="")
    for w in todo:
        for lang in w.langs:
            left = {s: w.problems(s, lang) for s in STAGES}
            verdict = ("全部完成" if not left["release"] else "檢查完成，等你核准成品" if not left["deliver"]
                       else "可以輸出成品" if not left["render"] else "還不能輸出成品")
            print(f"{w.name} {lang}：{verdict}")
            for m in dict.fromkeys(left["render"] + left["release"]):
                print(f"  - {m}")
    if not a.name:
        print("沒有套用檢查的舊作品：" + "、".join(LEGACY))
    return 0


def cmd_template(a) -> int:
    w = find(a.name)
    review, _, lang = a.review.partition(".")
    if review not in w.reviews or lang not in w.langs:
        raise Missing(f"沒有這種檢查：{a.review}。可用的是 {'、'.join(w.reviews)}，語言 {'、'.join(w.langs)}")
    form = w.form(review, lang)
    if w.kind == "deck" and review == "picture" and w.media_problems(lang):
        raise Missing("投影片要先輸出成品，才能逐頁看：\n" + "\n".join(f"  - {p}" for p in w.media_problems(lang)))
    if review == "wording" and w.review_problems("flow", lang):
        raise Missing("先檢查故事連貫，再審用詞（story-coherence-flow-check）：\n" + "\n".join(f"  - {p}" for p in w.review_problems("flow", lang)))
    old = load(form)["items"] if form.is_file() else {}
    items = {k: old[k] if fp and old.get(k, {}).get("fingerprint") == fp else {"fingerprint": fp, "result": "", "by": "", "note": ""}
             for k, fp in w.items(review, lang).items()}
    gone = [k for k, e in items.items() if not e["fingerprint"]]
    if gone:
        raise Missing(f"要檢查的檔案不存在：{some(gone)}")
    form.parent.mkdir(parents=True, exist_ok=True)
    how = "result: PASS or REVISE; by: who reviewed, not the author; note: what was looked at, or what must change. Do not touch fingerprint."
    form.write_text(json.dumps({"review": a.review, "how": how, "items": items}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    left = [k for k, e in items.items() if e["result"] != "PASS"]
    print(f"{rel(form)}：共 {len(items)} 項，要審的有 {len(left)} 項" + (f"：{' '.join(left)}" if left else ""))
    return 0


def approve(w: Work, what: str, lang: str, words: str) -> str:
    before = w.problems("deliver", lang) if what == "film" else w.review_problems("flow", lang) + w.review_problems("wording", lang)
    if before:
        raise Missing(f"{w.name}（{lang}）核准之前，這些要先完成：\n" + "\n".join(f"  - {p}" for p in before))
    if not words.strip():
        raise Missing("--words 要寫使用者的原話")
    f = w.qa / "approvals.json"
    all_ = load(f) if f.is_file() else {}
    all_[f"{what}.{lang}"] = {"date": datetime.date.today().isoformat(), "words": words, "items": w.items(what, lang)}
    f.write_text(json.dumps(all_, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return f"已記錄核准：{w.name} {APPROVALS[what]}（{lang}）"


def cmd_approve(a) -> int:
    print(approve(find(a.name), a.what, a.lang, a.words))
    return 0


SAID = re.compile(r"[\s「『\"]*核准\s*([A-Za-z0-9_./\-\s、,，和]+?)(?:的\s*)?(用詞|成品|成片)\s*[（(]?(中文|英文)?[)）]?[\s」』\"。.!！]*(?:[，,]?\s*謝謝[。!！]?)?\s*")


def heard(prompt: str) -> str:
    """Record the approvals in a message of the user; what to tell Claude about it."""
    prompt = re.sub(r"<pasted_content\b.*?</pasted_content[^>]*>", "", prompt, flags=re.S)
    if re.search(r"^\s*<|<task-notification|\[SYSTEM NOTIFICATION|<pasted_content|<[\w-]+-message\b", prompt):
        return ""  # not typed by the user
    (every, bad), out = all_works(), []
    for line in prompt.splitlines():
        m = SAID.fullmatch(line) if len(line) < 300 else None
        if not m or not re.search(r"\w", m.group(1)):
            if len(line) < 80 and re.search(r"核[准準].*(用[詞词]|成品|成片)", line) and not re.search(r"[?？嗎不沒未別]", line):
                out.append("沒有記錄核准：看不懂這一行。請使用者單獨寫一行「核准 ep01 用詞」或「核准 ep01 成品」")
            continue
        what = "wording" if m.group(2) == "用詞" else "film"
        for name in filter(None, re.split(r"[\s、,，和]+", m.group(1))):
            try:
                got = [w for w in every if name.lower() in (w.unit.lower(), w.name.lower())]
                if not got:
                    raise Missing(f"找不到叫 {name} 的作品；有的是：{'、'.join(w.name for w in every)}" + "".join(f"；{b}" for b in bad))
                if len(got) > 1:
                    raise Missing(f"有 {len(got)} 部作品都叫 {name}，請寫全名：{'、'.join(w.name for w in got)}")
                for lang in [{"中文": "zh", "英文": "en"}[m.group(3)]] if m.group(3) else got[0].langs:
                    try:
                        out.append(approve(got[0], what, lang, line.strip()))
                    except Missing as e:
                        out.append(f"沒有記錄核准：{e}")
            except Missing as e:
                out.append(f"沒有記錄核准：{e}")
            except (KeyError, TypeError, AttributeError, ValueError) as e:
                out.append(f"沒有記錄核准：{name} 的檢查資料格式不對：{e!r}")
    return "\n".join(dict.fromkeys(out))


def cmd_check(a) -> int:
    missing = gate(a.name, a.stage, [a.lang] if a.lang else None)
    label = {"render": "輸出成品", "deliver": "交付", "release": "上架"}[a.stage]
    print(report(f"{a.name} {label}", missing) if missing else f"[PASS] {a.name} 可以{label}")
    return 1 if missing else 0


def cmd_snapshot(a) -> int:
    print(find(a.name).snapshot(a.lang))
    return 0


def cmd_media(a) -> int:
    w = find(a.name)
    facts, problems = w.measure(a.lang)
    form, now = w.qa / f"media.{a.lang}.json", w.items("film", a.lang)
    was = load(form).get("files", {}) if form.is_file() else {}
    built = {Path(f).name for f in a.files} if a.files else set(now)
    files = {k: {"hash": h, "snapshot": a.snapshot} if k in built else was.get(k, {"hash": "", "snapshot": ""}) for k, h in now.items()}
    w.qa.mkdir(parents=True, exist_ok=True)
    form.write_text(json.dumps({"date": datetime.date.today().isoformat(), "files": files, **facts, "problems": problems}, ensure_ascii=False, indent=1) + "\n",
                    encoding="utf-8")
    print(report(f"{w.name} 成品（{a.lang}）", problems) if problems else f"[PASS] {w.name} 成品（{a.lang}）：{facts}")
    return 1 if problems else 0


# ---- hook

def judge_file(path: Path) -> tuple:
    """(decision, reason) for one file about to be handed over; (None, "") = nothing to say."""
    kind = path.suffix.lower()
    if kind not in MEDIA or REPO not in path.parents:
        return None, ""
    film = kind in (".mp4", ".mkv", ".mov", ".webm")
    draft = f"{path.name} 是草稿或樣張：要告訴使用者它還沒有完成檢查。"
    m = re.match(r"projects/([^/]+)/(.+)", rel(path))
    if not m:
        return None, draft if film or kind == ".pptx" else ""
    project, inner = m.groups()
    parts, all_, broken = Path(inner).parts, [], ""
    try:
        all_ = works(project)
    except Missing as e:
        broken = str(e)
    w = next((w for w in all_ if w.made(path)), None)
    if not w:
        if is_legacy(path):
            return None, ""
        if "scratch" in parts or re.search(r"(^|[/_.-])draft([/_.-]|$)", inner):
            return None, draft
        if parts[0] in ("assets", "demo", "research") or parts[:2] in (("video", "public"), ("video", "src")):
            return None, ""  # material, not a finished work
        w = next((w for w in all_ if w.kind == "deck" and path.parent == w.path("out").resolve()), None)
        if not w and kind in (".html", ".pdf") and "slides" not in parts:
            return None, ""  # a report
        if broken:
            return "deny", broken
        if not w and (film or kind == ".srt"):
            w = next((w for w in all_ if w.kind == "video" and re.search(rf"(^|[/_.]){re.escape(w.unit)}([/_.]|$)", inner)), None)
    langs = re.findall(r"[._](zh|en)(?=[._])", path.name)
    if not w or not langs or set(langs) - set(w.langs):
        return "deny", f"看不出 {path.name} 是 qa.json 裡哪一部作品、哪一種語言，無法確認檢查有沒有做完。草稿和樣張請放在 output/scratch/。"
    missing = []
    for lang in langs:
        films = [f.resolve() for f in w.films(lang) if f.is_file()]
        left = w.problems("deliver", lang)
        if not left and kind != ".srt" and path not in films and path.is_file() and path.stat().st_mtime < max(f.stat().st_mtime for f in films):
            left = [f"{path.name} 比成品舊，要從現在的成品重做"]
        missing += left
    return ("deny", report(f"{w.name}（{'、'.join(langs)}）", missing)) if missing else (None, "")


def picked(answer) -> str:
    """The options the user picked in a menu, one per line. Only the tool's own result counts, never what Claude wrote into the call."""
    answers = answer.get("answers") if isinstance(answer, dict) else None
    return "\n".join(v for v in answers.values() if isinstance(v, str)) if isinstance(answers, dict) else ""


def judge(tool: str, given: dict, cwd: str) -> tuple:
    if tool == "AskUserQuestion":
        return ("deny", "選單的答案只能由使用者點選，不能先填好。") if given.get("answers") else (None, "")
    if tool == "Bash":
        cmd = given.get("command", "")
        runs = re.sub(r"<<-?\s*(['\"]?)(\w+)\1[^\n]*\n.*?\n\s*\2\s*(?:\n|$)", "\n", cmd, flags=re.S)  # without the text of heredocs
        bare = re.sub(r"'[^']*\s[^']*'|\"[^\"]*\s[^\"]*\"", "''", runs)  # without quoted sentences
        if re.search(r"qa_gate\.py[\"']?[\s\\]+approve\b", bare):
            return "deny", "核准只能由使用者自己給：請他在對話中輸入「核准 <單元> 用詞」或「核准 <單元> 成品」，會自動記錄。"
        if re.search(r">{1,2}\s*\S*approvals\.json|\b(tee|sed\s+-i|cp|mv|rm)\b[^;&|\n]*approvals\.json", runs) \
                or re.search(r"open\([^)\n]*approvals\.json[^)\n]*,\s*[\"'][wa]|approvals\.json[\"']?\)*\.write_", cmd):  # writing it, not naming it
            return "deny", "核准紀錄只能由使用者在對話中輸入「核准 <單元> 用詞」或「核准 <單元> 成品」產生。"
        for call in re.findall(r"\bremotion\s+render\b([^|;&\n]*)", bare):
            films = re.findall(r"[^\s\"'=>]+\.(?:mp4|mkv|webm|mov)\b", call)
            if films and all(re.search(r"draft|scratch", f) for f in films) or any(re.search(p, f"{cmd}\n{rel(Path(cwd))}/", re.M) for p in LEGACY.values()):
                continue
            return "deny", "不要直接用 remotion render 輸出影片：請用專案的出片腳本（會先確認檢查），草稿加 --draft。"
        return None, ""
    if tool in ("Write", "Edit", "MultiEdit"):
        if Path(given.get("file_path", "")).name == "approvals.json":
            return "deny", "核准紀錄只能由使用者在對話中輸入「核准 <單元> 用詞」或「核准 <單元> 成品」產生。"
        return None, ""
    names = [f if isinstance(f, str) else f.get("path", "") for f in given.get("files", [])]
    names += re.findall(r"^sha256:[0-9a-f]+:(.+)$", given.get("base64Content") or given.get("content") or "")  # Google Drive
    said = [judge_file(Path(cwd, os.path.expanduser(n)).resolve()) for n in names if n]
    denied = [r for d, r in said if d == "deny"]
    return ("deny", "\n".join(denied)) if denied else (None, "\n".join(r for _, r in said if r))


def cmd_hook(a) -> int:
    given = json.load(sys.stdin)
    event = given.get("hook_event_name")
    if event in ("UserPromptSubmit", "PostToolUse"):
        said = heard(given.get("prompt", "") if event == "UserPromptSubmit" else picked(given.get("tool_response")) if given.get("tool_name") == "AskUserQuestion" else "")
        if said:
            print(json.dumps({"hookSpecificOutput": {"hookEventName": event, "additionalContext": said}}, ensure_ascii=False))
        return 0
    tool = given.get("tool_name", "")
    try:
        decision, reason = judge(tool, given.get("tool_input") or {}, given.get("cwd") or os.getcwd())
    except Exception as e:  # handing a file over: when in doubt, no; any other tool goes on
        decision, reason = (None, "") if tool in ("Bash", "Write", "Edit", "MultiEdit") else ("deny", f"檢查程式出錯，不能確認檢查有沒有做完：{e!r}")
    out = {"hookEventName": "PreToolUse"}
    if decision:
        out.update(permissionDecision=decision, permissionDecisionReason=reason)
    elif reason:
        out["additionalContext"] = reason
    if len(out) > 1:
        print(json.dumps({"hookSpecificOutput": out}, ensure_ascii=False))
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    def add(name, fn, *args):
        p = sub.add_parser(name)
        for names, kw in args:
            p.add_argument(names, **kw)
        p.set_defaults(fn=fn)

    unit, lang = ("name", {"help": "<project>/<unit>"}), ("--lang", {"required": True, "choices": ["zh", "en"]})
    add("status", cmd_status, ("name", {"nargs": "?"}))
    add("template", cmd_template, unit, ("review", {"help": "for example wording.zh"}))
    add("approve", cmd_approve, unit, ("what", {"choices": list(APPROVALS)}), lang, ("--words", {"required": True}))
    add("check", cmd_check, unit, ("--stage", {"required": True, "choices": STAGES}), ("--lang", {"choices": ["zh", "en"]}))
    add("snapshot", cmd_snapshot, unit, lang)
    add("media", cmd_media, unit, lang, ("--snapshot", {"required": True}), ("--files", {"nargs": "*"}))
    add("hook", cmd_hook)
    a = ap.parse_args()
    try:
        return a.fn(a)
    except Missing as e:
        print(f"[擋下] {e}", file=sys.stderr)
        return 1
    except (KeyError, TypeError, AttributeError, ValueError) as e:
        print(f"[擋下] 檢查資料的格式不對：{e!r}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
