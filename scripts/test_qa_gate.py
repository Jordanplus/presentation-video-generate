#!/usr/bin/env python3
"""Negative and positive tests of qa_gate.py on a small made-up repository: every check left out, and every change after a check, must stop the
film or the deck. Run: python3 -B scripts/test_qa_gate.py   (needs ffmpeg; about 20 s)"""
import json
import os
import shutil
import stat
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
TMP = Path(tempfile.mkdtemp(prefix="qa_gate_")).resolve()
os.environ["QA_GATE_REPO"] = str(TMP / "repo")
sys.path.insert(0, str(HERE))
import qa_gate as q  # noqa: E402

REPO = TMP / "repo"
P = REPO / "projects" / "demo"
V, D = "demo/ep01", "demo/deck"
LINES = {"s1": ("第一句旁白。", "First line."), "s2": ("第二句，旁白。", "Second line.")}


def write(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(data if isinstance(data, str) else json.dumps(data, ensure_ascii=False), encoding="utf-8")


def setUpModule():
    stub = TMP / "bin" / "npx"
    write(stub, "#!/bin/sh\nexit 0\n")
    stub.chmod(stub.stat().st_mode | stat.S_IXUSR)
    os.environ["PATH"] = f"{stub.parent}:{os.environ['PATH']}"
    write(P / "qa.json", {"works": [
        {"kind": "video", "units": ["ep01", "ep02"], "langs": ["zh"], "evidence": "{unit}/qa", "script": "{unit}/script.json", "validate": ["true"],
         "audio": "output/{unit}/{scene}_{lang}.mp3", "srt": "output/{unit}/{unit}.{lang}.srt", "track": "output/{unit}/{unit}_{lang}.wav", "timeline": "video/src/{unit}_{lang}.json",
         "scene": "video/src/scenes/{unit}/{scene}.tsx", "frame": "video/src/Frame.tsx", "cover": "output/{unit}/{unit}_cover_{lang}.jpg",
         "film": "output/{unit}/{unit}_{lang}.mp4"},
        {"kind": "deck", "units": ["deck"], "evidence": "docs/qa", "script": "scripts/slides.json", "out": "output/slides"}]})
    write(P / "ep01/script.json", {"meta": {"title_zh": "標題"}, "chapters": [{"title_zh": "章", "scenes": [
        {"id": k, "on_screen_title": "T", "on_screen_title_zh": "字卡", "narration_zh": z, "narration_en": e} for k, (z, e) in LINES.items()]}]})
    write(P / "video/src/Frame.tsx", "export const Frame = 1;\n")
    write(P / "video/src/kit.tsx", "export const kit = 1;\n")
    for k in LINES:
        write(P / f"video/src/scenes/ep01/{k}.tsx", 'import {kit} from "../../kit";\nexport const S = kit;\n')
        write(P / f"output/ep01/{k}_zh.mp3", "voice " + k)
    write(P / "output/ep01/ep01_zh.wav", "sound")
    write(P / "video/src/ep01_zh.json", {"estimated": False, "fps": 30, "totalFrames": 120, "width": 320, "height": 180, "scenes": [
        {"id": k, "startFrame": 60 * i, "durationInFrames": 60, "cues": []} for i, k in enumerate(LINES)]})
    write(P / "output/ep01/ep01.zh.srt", "1\n00:00:00,100 --> 00:00:01,900\n第一句旁白\n\n2\n00:00:02,100 --> 00:00:03,900\n第二句，旁白\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=navy:s=1280x720", "-frames:v", "1", P / "output/ep01/ep01_cover_zh.jpg"], check=True)
    write(P / "scripts/slides.json", {"meta": {"slug": "demo"}, "slides": [
        {"id": "a", "layout": "section", "title_zh": "投影片標題", "title_en": "Slide title", "bullets_zh": [], "bullets_en": [], "notes_zh": "備忘", "notes_en": "Notes"}]})


def tearDownModule():
    shutil.rmtree(TMP)


def film(vol="-13.0", sub=True, colour="0x0B1020"):
    out, srt = P / "output/ep01/ep01_zh.mp4", P / "output/ep01/ep01.zh.srt"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color={colour}:s=320x180:r=30:d=4", "-f", "lavfi", "-i", "sine=1000:d=4:r=48000",
                    "-i", srt, "-map", "0:v", "-map", "1:a", *(["-map", "2:s", "-c:s", "mov_text"] if sub else []),
                    "-af", f"volume={vol}dB,loudnorm=I=-16:TP=-1.5" if vol == "-13.0" else f"volume={vol}dB", "-ar", "48000", "-t", "4", out], check=True)


def cli(*args):
    r = subprocess.run([sys.executable, "-B", HERE / "qa_gate.py", *args], capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


def fill(name, review, result="PASS", by="reviewer", note="looked at it"):
    code, text = cli("template", name, review)
    assert code == 0, text
    f = q.find(name).form(*review.split("."))
    form = json.loads(f.read_text())
    for e in form["items"].values():
        if not e["result"]:
            e.update(result=result, by=by, note=note)
    write(f, form)


def hook(tool, **given):
    r = subprocess.run([sys.executable, "-B", HERE / "qa_gate.py", "hook"], input=json.dumps({"tool_name": tool, "tool_input": given, "cwd": str(REPO)}),
                       capture_output=True, text=True)
    assert r.returncode == 0, r.stderr
    out = json.loads(r.stdout)["hookSpecificOutput"] if r.stdout else {}
    return out.get("permissionDecision"), out.get("permissionDecisionReason", "") + out.get("additionalContext", "")


class Video(unittest.TestCase):
    """One work taken from nothing to released; at each step what is missing is named, and nothing later is let through."""

    def missing(self, stage):
        q.run_once.cache_clear()
        return "\n".join(q.gate(V, stage, ["zh"]))

    def ready(self):
        shutil.rmtree(P / "ep01/qa", ignore_errors=True)
        for r in ("flow.zh", "wording.zh", "speech.zh", "picture.zh", "cover.zh"):
            fill(V, r)
        self.assertEqual(cli("approve", V, "wording", "--lang", "zh", "--words", "可以")[0], 0)
        film()
        snap = cli("snapshot", V, "--lang", "zh")[1].strip()
        code, text = cli("media", V, "--lang", "zh", "--snapshot", snap)
        self.assertEqual(code, 0, text)
        self.assertEqual(self.missing("deliver"), "")

    def changed(self, path, old, new, stage, *expect):
        """Change a file after all checks: the stage must stop and name the reasons; put it back: it goes on."""
        before = path.read_bytes()
        path.write_bytes(before.replace(old.encode(), new.encode()))
        self.assertNotEqual(path.read_bytes(), before)
        try:
            text = self.missing(stage)
            for e in expect:
                self.assertIn(e, text)
        finally:
            path.write_bytes(before)
        self.assertEqual(self.missing(stage), "")

    def test_order_from_nothing(self):
        shutil.rmtree(P / "ep01/qa", ignore_errors=True)
        (P / "output/ep01/ep01_zh.mp4").unlink(missing_ok=True)
        for step, what in (("flow.zh", "故事連貫檢查"), ("wording.zh", "用詞審稿"), ("speech.zh", "配音檢查"), ("picture.zh", "畫面檢查")):
            self.assertIn(what, self.missing("render"))
            fill(V, step)
            self.assertNotIn(what, self.missing("render"))
        self.assertIn("你的核准：用詞定稿", self.missing("render"))
        self.assertEqual(cli("approve", V, "wording", "--lang", "zh", "--words", "可以")[0], 0)
        self.assertEqual(self.missing("render"), "")
        self.assertIn("封面檢查", self.missing("deliver"))
        self.assertIn("還沒有成品", self.missing("deliver"))
        self.assertEqual(cli("approve", V, "film", "--lang", "zh", "--words", "好")[0], 1)  # not before the film is checked

    def test_release_needs_the_users_word(self):
        self.ready()
        self.assertIn("你的核准：成品", self.missing("release"))
        self.assertEqual(cli("approve", V, "film", "--lang", "zh", "--words", " ")[0], 1)
        self.assertEqual(cli("approve", V, "film", "--lang", "zh", "--words", "沒問題")[0], 0)
        self.assertEqual(cli("check", V, "--stage", "release", "--lang", "zh")[0], 0)

    def test_changes_after_the_checks(self):
        self.ready()
        self.changed(P / "ep01/script.json", "字卡", "字幕卡", "deliver", "用詞審稿（zh）：審過之後又改了（s1、s2）", "核准之後又改了", "成品是舊的")
        self.changed(P / "ep01/script.json", "第二句", "第三句", "render", "用詞審稿（zh）：審過之後又改了（s2）", "和旁白原稿的文字不一樣", "配音檢查（zh）：審過之後又改了（s2）")
        self.changed(P / "ep01/script.json", "標題", "新標題", "render", "審過之後又改了（titles）")
        self.changed(P / "output/ep01/s1_zh.mp3", "voice", "noise", "deliver", "配音檢查（zh）：審過之後又改了（s1）", "成品是舊的")
        self.changed(P / "video/src/scenes/ep01/s2.tsx", "S = kit", "S = kit + 1", "deliver", "畫面檢查（zh）：審過之後又改了（s2）", "成品是舊的")
        self.changed(P / "video/src/kit.tsx", "= 1", "= 2", "render", "畫面檢查（zh）：審過之後又改了（s1、s2）")
        self.changed(P / "video/src/ep01_zh.json", '"durationInFrames": 60', '"durationInFrames": 61', "render", "畫面檢查（zh）")
        self.changed(P / "output/ep01/ep01.zh.srt", "00:00:02,100", "00:00:01,100", "render", "時間重疊")
        self.changed(P / "output/ep01/ep01.zh.srt", "00:00:02,100", "00:00:03,000", "deliver", "成品是舊的")
        self.changed(P / "output/ep01/ep01_zh.wav", "sound", "other", "deliver", "成品是舊的")
        with open(P / "output/ep01/ep01_cover_zh.jpg", "ab") as f:
            f.write(b"x")
        self.assertIn("封面檢查（zh）：審過之後又改了", self.missing("deliver"))

    def test_review_results(self):
        self.ready()
        f = P / "ep01/qa/wording.zh.json"
        good = json.loads(f.read_text())
        for change, expect in (({"result": "REVISE"}, "審稿沒有通過（s1）"), ({"result": ""}, "沒有審過（s1）"), ({"by": ""}, "沒寫是誰審的"), ({"note": " "}, "沒寫是誰審的")):
            bad = json.loads(json.dumps(good))
            bad["items"]["s1"].update(change)
            write(f, bad)
            self.assertIn(expect, self.missing("render"))
        del bad["items"]["s1"]
        write(f, bad)
        self.assertIn("沒有審過（s1）", self.missing("render"))
        write(f, good)

    def test_template_keeps_what_is_still_valid(self):
        self.ready()
        path = P / "ep01/script.json"
        before = path.read_bytes()
        path.write_bytes(before.replace("第二句".encode(), "第三句".encode()))
        fill(V, "flow.zh")
        self.assertIn("要審的有 1 項：s2", cli("template", V, "wording.zh")[1])
        path.write_bytes(before)
        fill(V, "flow.zh")
        fill(V, "wording.zh")

    def test_flow_comes_first(self):
        """No wording form and no approval of the text before the story holds together; a changed scene voids itself and the step to the next one."""
        shutil.rmtree(P / "ep01/qa", ignore_errors=True)
        code, text = cli("template", V, "wording.zh")
        self.assertEqual(code, 1)
        self.assertIn("先檢查故事連貫", text)
        self.assertFalse((P / "ep01/qa/wording.zh.json").exists())
        self.assertIn("要審的有 3 項：whole s1 s2", cli("template", V, "flow.zh")[1])
        self.ready()
        form = P / "ep01/qa/flow.zh.json"
        good = form.read_text()
        bad = json.loads(good)
        bad["items"]["s2"]["result"] = "REVISE"
        write(form, bad)
        self.assertIn("故事連貫檢查（zh）：審稿沒有通過（s2）", self.missing("render"))
        self.assertEqual(cli("template", V, "wording.zh")[0], 1)
        self.assertEqual(cli("approve", V, "wording", "--lang", "zh", "--words", "可以")[0], 1)
        write(form, good)
        self.changed(P / "ep01/script.json", "第一句", "最初一句", "render", "故事連貫檢查（zh）：審過之後又改了（s1、s2）", "用詞審稿（zh）：審過之後又改了（s1）")
        self.changed(P / "ep01/script.json", "第二句", "第三句", "render", "故事連貫檢查（zh）：審過之後又改了（s2）")
        self.changed(P / "ep01/script.json", "字卡", "字幕卡", "render", "故事連貫檢查（zh）：審過之後又改了（whole、s1、s2）")

    def test_automatic_checks(self):
        self.ready()
        self.changed(P / "ep01/script.json", "第一句", "這顆芯片", "render", "用詞掃描：FAIL")
        self.changed(P / "video/src/scenes/ep01/s1.tsx", "S = kit", "S = {backdropFilter: 1}", "render", "backdropFilter")
        self.changed(P / "video/src/ep01_zh.json", '"estimated": false', '"estimated": true', "render", "估計值")
        self.changed(P / "qa.json", '["true"]', '["false"]', "render", "腳本與引用出處：FAIL")

    def test_bad_films(self):
        self.ready()
        snap = cli("snapshot", V, "--lang", "zh")[1].strip()
        for kw, expect in (({"vol": "-30"}, "LUFS"), ({"sub": False}, "少了 subtitle"), ({"colour": "black"}, "全黑")):
            film(**kw)
            snap = cli("snapshot", V, "--lang", "zh")[1].strip()
            self.assertIn("量測之後成品又換了", self.missing("deliver"))
            code, text = cli("media", V, "--lang", "zh", "--snapshot", snap)
            self.assertEqual(code, 1, kw)
            self.assertIn(expect, text)
            self.assertIn(expect, self.missing("deliver"))

    def test_a_film_older_than_its_sources(self):
        self.ready()
        tsx = P / "video/src/scenes/ep01/s1.tsx"
        before = tsx.read_bytes()
        try:
            tsx.write_bytes(before + b"// changed\n")
            fill(V, "picture.zh")
            snap = cli("snapshot", V, "--lang", "zh")[1].strip()
            code, text = cli("media", V, "--lang", "zh", "--snapshot", snap)  # without a new film
            self.assertEqual(code, 1)
            self.assertIn("比它的來源舊", text)
            self.assertIn("成品是舊的", self.missing("deliver"))
        finally:
            tsx.write_bytes(before)

    def test_generated_pictures(self):
        """However a scene reaches a picture, it needs a review, and a new picture voids it. A picture of another episode does not matter."""
        public, kit = P / "video/public/assets/illustrations", P / "video/src/kit.tsx"
        before = kit.read_bytes()
        for use, name in (('staticFile("assets/illustrations/a.png")', "a.png"), ('<Pic src="assets/illustrations/b.webp"/>', "b.webp"),
                          ("staticFile(`assets/illustrations/${x}.png`)", "c.png"), ('((f) => staticFile(`assets/illustrations/${f}`))("d.png")', "d.png"),
                          ('staticFile("assets/illustrations/" + n + ".png")', "e.png"), ('staticFile(`assets/illustrations/${n ? "f" : "g"}.png`)', "f.png")):
            write(public / name, "picture")
            try:
                kit.write_bytes(before + f"export const p = {use};\n".encode())
                shutil.rmtree(P / "ep01/qa", ignore_errors=True)
                fill(V, "picture.zh")
                self.assertIn("AI 圖片檢查", self.missing("render"), use)
                fill(V, "images.zh")
                self.assertNotIn("AI 圖片檢查", self.missing("render"))
                write(public / name, "another picture")
                self.assertIn("AI 圖片檢查（zh）：審過之後又改了", self.missing("render"))
            finally:
                kit.write_bytes(before)
                shutil.rmtree(P / "video/public")
        # a picture named in imported JSON; and in a folder used through a template, only the pictures this episode names
        try:
            write(P / "video/src/pics.json", {"a": "assets/illustrations/h.png"})
            write(public / "h.png", "picture")
            kit.write_bytes(before + b'import p from "./pics.json";\n')
            self.assertEqual(list(q.find(V).items("images", "zh")), ["video/public/assets/illustrations/h.png"])
            write(public / "s1.png", "picture")
            write(public / "ep02_x.png", "picture")
            kit.write_bytes(before + b"export const p = (s) => staticFile(`assets/illustrations/${s.id}.png`);\n")
            self.assertIn("video/public/assets/illustrations/s1.png", [q.find(V).short(f) for f in q.find(V).scene_sources("s1", "zh")])
            self.assertNotIn("video/public/assets/illustrations/ep02_x.png", [q.find(V).short(f) for f in q.find(V).scene_sources("s1", "zh")])
        finally:
            kit.write_bytes(before)
            shutil.rmtree(P / "video/public")
        self.ready()
        write(public / "ep02_only.png", "picture")
        self.assertEqual(self.missing("deliver"), "")
        shutil.rmtree(P / "video/public")

    def test_broken_form_is_a_message(self):
        self.ready()
        write(P / "ep01/qa/wording.zh.json", {"items": {"s1": "PASS"}})
        self.assertIn("格式不對", self.missing("render"))
        code, text = cli("template", V, "wording.zh")
        self.assertNotIn("Traceback", text)
        self.assertEqual(code, 1)
        shutil.rmtree(P / "ep01/qa")
        for bad in ("{", "{}", '{"works": [{"kind": "deck"}]}'):
            write(REPO / "projects/broken/qa.json", bad)
            for args in (("status",), ("status", "broken"), ("check", "broken/x", "--stage", "render")):
                self.assertNotIn("Traceback", cli(*args)[1])
            self.assertTrue(q.all_works()[0] and q.all_works()[1])  # the other projects still work
        shutil.rmtree(REPO / "projects/broken")

    def test_hook_files(self):
        shutil.rmtree(P / "ep01/qa", ignore_errors=True)
        film()
        mp4, small = "projects/demo/output/ep01/ep01_zh.mp4", P / "output/ep01/ep01_zh_preview720.mp4"
        shutil.copy(REPO / mp4, small)
        for tool, files in (("SendUserFile", [mp4]), ("SendUserFile", [str(small)]), ("mcp__claude-artifacts__publish_files", [{"as": "a.mp4", "path": str(small)}])):
            self.assertEqual(hook(tool, files=files)[0], "deny", files)
        self.ready()
        self.assertEqual(hook("SendUserFile", files=[mp4]), (None, ""))
        self.assertEqual(hook("SendUserFile", files=["projects/demo/output/ep01/handout_zh.pptx"])[0], "deny")  # a deck is not judged by the film
        old = time.time() - 9999
        os.utime(small, (old, old))
        self.assertEqual(hook("SendUserFile", files=[str(small)])[0], "deny")
        os.utime(small)
        self.assertEqual(hook("SendUserFile", files=[str(small)])[0], None)
        for f in ("projects/demo/output/ep01/ep01_zh_draft.mp4", "projects/demo/output/scratch/ep01/a_zh.mp4", ".work/x/film_zh.mp4"):
            self.assertIn("還沒有完成檢查", hook("SendUserFile", files=[f])[1])
        self.assertEqual(hook("SendUserFile", files=["projects/demo/output/ep01/something.mp4"])[0], "deny")
        for f in ("projects/new-one/output/film_zh.mp4", "projects/new-one/film_zh.mp4", "projects/new-one/deck_zh.pptx",  # a project without qa.json
                  "projects/ai-driven-chip-design/output/slides/brand_new_deck_zh.pptx", "projects/demo/final_zh.pptx"):
            self.assertEqual(hook("SendUserFile", files=[f])[0], "deny", f)
        for f in ("projects/demo/output/ep01/wording_review_zh.html", "projects/demo/video/public/intro.mp4"):
            self.assertEqual(hook("SendUserFile", files=[f]), (None, ""), f)
        self.assertEqual(hook("mcp__claude_ai_Google_Drive__create_file", title="x", base64Content="sha256:" + "a" * 64 + ":" + str(P / "final_zh.pptx"))[0], "deny")
        self.assertEqual(hook("mcp__claude-artifacts__upload_asset", files=[{"name": "a.mp4", "path": str(P / "final_zh.mp4")}])[0], "deny")
        self.assertEqual(hook("SendUserFile", files=["projects/demo/output/ep01/ep01_cover_zh.jpg", "README.md"])[0], None)
        old = ("projects/nsysu-csie-ai-system-design/output/video/youtube/nsysu-csie-ai-system-design_zh.mp4", "projects/ai-driven-chip-design/output/slides/ai-driven-chip-design_zh.pptx",
               "projects/reconfigurable-int8-mac/episodes/ep01-ip-and-timing-tuning/output/video/a_zh.mp4")
        for f in old:
            self.assertEqual(hook("SendUserFile", files=[f]), (None, ""), f)
        write(REPO / "projects/reconfigurable-int8-mac/qa.json", {"works": [{"kind": "deck", "units": ["new"], "evidence": "qa", "script": "s.json", "out": "output/slides"}]})
        self.assertEqual(hook("SendUserFile", files=[old[2]]), (None, ""))  # still exempt when the project starts a new work
        shutil.rmtree(REPO / "projects/reconfigurable-int8-mac")
        self.assertEqual(hook("SendUserFile", files=["projects/nsysu-csie-ai-system-design/output/video/talk2_zh.mp4"])[0], "deny")
        # a registered film is judged wherever it lies
        write(REPO / "projects/other/qa.json", {"works": [{"kind": "video", "units": ["ep01"], "langs": ["zh"], "evidence": "qa", "script": "s.json", "film": "video/out/{unit}_{lang}.mp4"}]})
        self.assertEqual(hook("SendUserFile", files=["projects/other/video/out/ep01_zh.mp4"])[0], "deny")
        shutil.rmtree(REPO / "projects/other")

    def test_hook_commands(self):
        self.assertEqual(hook("Bash", command="python3 scripts/qa_gate.py approve demo/ep01 wording --lang zh --words 好")[0], "deny")
        self.assertEqual(hook("Bash", command="cd x && python3 -B 'scripts/qa_gate.py' approve demo/ep01 film --lang zh --words 好")[0], "deny")
        self.assertEqual(hook("Bash", command="echo '{}' > projects/demo/ep01/qa/approvals.json")[0], "deny")
        self.assertEqual(hook("Write", file_path=str(P / "ep01/qa/approvals.json"), content="{}")[0], "deny")
        self.assertEqual(hook("Bash", command="python3 - <<'E'\nopen('ep01/qa/approvals.json', 'w').write('{}')\nE\n")[0], "deny")
        self.assertEqual(hook("Bash", command="cd video && npx remotion render b Ep01Zh out.mp4")[0], "deny")
        self.assertEqual(hook("Bash", command="npx remotion render b Ep01Zh ../output/ep01/ep01_zh.mp4 > /tmp/scratchpad/r.log")[0], "deny")
        for bad in ("for u in a b; do python3 scripts/qa_gate.py approve $u wording; done", "timeout 60 python3 scripts/qa_gate.py approve x film",
                    "X=1 python3 scripts/qa_gate.py approve x film", "python3 scripts/qa_gate.py \\\n approve x film"):
            self.assertEqual(hook("Bash", command=bad)[0], "deny", bad)
        for ok in ("git commit -m 'gate\n\nqa_gate.py approve is refused'", "python3 - <<'E'\nd = json.load(open('approvals.json'))\nprint(d['a'])\nE\n",
                   "cat projects/demo/ep01/qa/approvals.json", "cat projects/demo/ep01/qa/approvals.json 2>/dev/null",
                   "git add ep01/qa/approvals.json && git commit -m 'x <noreply@anthropic.com>'", "python3 scripts/qa_gate.py status; git check-ignore approvals.json",
                   "cd projects/ai-driven-chip-design/video && npx remotion render src/index.ts Main out.mp4", "npx remotion render b Ep01Zh output/scratch/x.mp4", "npx remotion still b x y.png", "ls",
                   "grep -rn 'remotion render' .", "cat > notes.md <<'E'\nnever run: qa_gate.py approve\nnpx remotion render b\nE\n",
                   "python3 scripts/qa_gate.py status"):
            self.assertEqual(hook("Bash", command=ok)[0], None, ok)


    def test_approval_in_the_users_message(self):
        def say(text):
            r = subprocess.run([sys.executable, "-B", HERE / "qa_gate.py", "hook"], input=json.dumps({"hook_event_name": "UserPromptSubmit", "prompt": text}),
                               capture_output=True, text=True)
            self.assertEqual(r.returncode, 0, r.stderr)
            return json.loads(r.stdout)["hookSpecificOutput"]["additionalContext"] if r.stdout else ""
        shutil.rmtree(P / "ep01/qa", ignore_errors=True)
        self.assertIn("這些要先完成", say("核准 ep01 用詞"))
        self.assertFalse((P / "ep01/qa/approvals.json").exists())
        for r in ("flow.zh", "wording.zh", "speech.zh", "picture.zh", "cover.zh"):
            fill(V, r)
        for text in ("沒問題", "我還沒核准 ep01 用詞", "要怎麼核准 ep01 用詞？", "先不要核准 ep01 用詞", "<task-notification>\n核准 ep01 用詞\n</task-notification>",
                     '<teammate-message from="x">\n核准 ep01 用詞\n</teammate-message>', "核准 " + "a" * 280):
            self.assertEqual(say(text), "", text)
        self.assertFalse((P / "ep01/qa/approvals.json").exists())
        self.assertIn("找不到叫 ep09 的作品", say("核准 ep09 用詞"))
        for text in ("核准 用詞", "核准第一集用詞", "核准 ep01 用詞和成品", "好，核准 ep01 用詞", "- 核准 ep01 用詞", "核準 ep01 用詞"):
            self.assertIn("看不懂這一行", say(text), text)
        for text in ("核准ep01用詞", "「核准 ep01 用詞」", "核准 EP01 的用詞", "核准 ep01 用詞，謝謝", "核准 ep01 用詞（中文）",
                     '<pasted_content id="1">\nx\n</pasted_content id="1">\n核准 ep01 用詞'):
            self.assertIn("已記錄核准", say(text), text)
            (P / "ep01/qa/approvals.json").unlink()
        self.assertIn("沒有記錄核准", say("核准 ep01 用詞 英文") or "沒有記錄核准")
        self.assertIn("已記錄核准：demo/ep01 用詞定稿（zh）", say("看完了。\n核准 ep01 用詞"))
        self.assertEqual(self.missing("render"), "")
        self.assertIn("這些要先完成", say("核准 demo/ep01 成品"))
        self.ready()
        self.assertIn("已記錄核准：demo/ep01 成品（zh）", say("核准 ep01、deck 成片"))
        self.assertEqual(self.missing("release"), "")

    def test_approval_in_a_menu(self):
        def pick(result, tool="AskUserQuestion", **given):
            r = subprocess.run([sys.executable, "-B", HERE / "qa_gate.py", "hook"], capture_output=True, text=True, input=json.dumps(
                {"hook_event_name": "PostToolUse", "tool_name": tool, "tool_input": given, "tool_response": result}))
            self.assertEqual(r.returncode, 0, r.stderr)
            out = json.loads(r.stdout)["hookSpecificOutput"] if r.stdout else {}
            self.assertEqual(out.get("hookEventName", "PostToolUse"), "PostToolUse")
            return out.get("additionalContext", "")
        shutil.rmtree(P / "ep01/qa", ignore_errors=True)
        yes = {"answers": {"第 1 集的用詞可以定稿嗎？": "核准 ep01 用詞"}}
        self.assertIn("這些要先完成", pick(yes))
        for r in ("flow.zh", "wording.zh", "speech.zh", "picture.zh", "cover.zh"):
            fill(V, r)
        asked = {"questions": [{"question": "核准 ep01 用詞", "options": [{"label": "核准 ep01 用詞"}, {"label": "先不要"}]}]}
        for answers in ({"answers": {"核准 ep01 用詞": "先不要"}}, {"answers": {}}, {}, None, "核准 ep01 用詞", ["核准 ep01 用詞"], {**asked, "answers": {"q": "不核准 ep01 用詞"}},
                        {"answers": {"q": ["核准 ep01 用詞"]}}):
            self.assertEqual(pick(answers, **asked), "", answers)
        self.assertEqual(pick({"answers": {}}, answers={"q": "核准 ep01 用詞"}), "")  # written by Claude into the call
        self.assertEqual(pick(yes, tool="Bash"), "")
        self.assertFalse((P / "ep01/qa/approvals.json").exists())
        self.assertEqual(hook("AskUserQuestion", answers={"q": "核准 ep01 用詞"})[0], "deny")
        self.assertEqual(hook("AskUserQuestion", **asked), (None, ""))
        self.assertIn("已記錄核准：demo/ep01 用詞定稿（zh）", pick({**yes, "answers": {**yes["answers"], "另一題": "可以"}}))
        self.assertEqual(self.missing("render"), "")


class Deck(unittest.TestCase):
    BUILD = HERE.parent / ".agents/skills/presentation-deck-skill/scripts"

    def build(self, out, tool="build_web_deck.py"):
        r = subprocess.run([sys.executable, "-B", self.BUILD / tool, "--root", P, "--deck", "scripts/slides.json", "--lang", "zh", "--output", out], capture_output=True, text=True)
        return r.returncode, r.stdout + r.stderr

    def test_deck(self):
        for tool, end in (("build_web_deck.py", "html"), ("build_pptx_deck.py", "pptx")):
            code, text = self.build(f"output/slides/demo_zh.{end}", tool)
            self.assertNotEqual(code, 0)
            self.assertIn("用詞審稿", text)
            self.assertFalse((P / f"output/slides/demo_zh.{end}").exists())
            self.assertEqual(self.build(f"output/slides/draft/demo_zh.{end}", tool)[0], 0)
        self.assertEqual(self.decks("--draft", "--formats", "html", "pptx")[0], 0)
        self.assertTrue((P / "output/slides/draft/demo_draft_zh.pptx").exists())
        shutil.rmtree(P / "output/slides")
        self.assertIn("先檢查故事連貫", cli("template", D, "wording.zh")[1])
        fill(D, "flow.zh")
        fill(D, "wording.zh")
        self.assertIn("你的核准", self.build("output/slides/demo_zh.html")[1])
        self.assertEqual(cli("approve", D, "wording", "--lang", "zh", "--words", "可以")[0], 0)
        self.assertIn("先輸出成品", cli("template", D, "picture.zh")[1])
        self.assertIn("成品要輸出到", self.decks("--output-dir", "output/slides_v3", "--formats", "html")[1])
        code, text = self.decks("--formats", "html", "pptx", "--verify")
        self.assertEqual(code, 0, text)
        pptx = "projects/demo/output/slides/demo_zh.pptx"
        self.assertIn("畫面檢查", hook("SendUserFile", files=[pptx])[1])
        fill(D, "picture.zh")
        self.assertEqual(hook("SendUserFile", files=[pptx]), (None, ""))
        s = P / "scripts/slides.json"
        s.write_text(s.read_text().replace("備忘", "備忘稿"))
        self.assertIn("用詞審稿（zh）：審過之後又改了（a）", hook("SendUserFile", files=[pptx])[1])
        self.assertNotEqual(self.build("output/slides/demo_zh.html")[0], 0)
        # approved again, but only one of the two formats is built again: the other one is old
        fill(D, "flow.zh")
        fill(D, "wording.zh")
        self.assertEqual(cli("approve", D, "wording", "--lang", "zh", "--words", "可以")[0], 0)
        self.assertEqual(self.decks("--formats", "pptx")[0], 0)
        q.run_once.cache_clear()
        self.assertIn("要重新輸出（demo_zh.html）", "\n".join(q.gate(D, "deliver", ["zh"])))

    def decks(self, *args):
        r = subprocess.run([sys.executable, "-B", self.BUILD / "build_decks.py", "--root", P, "--langs", "zh", *args], capture_output=True, text=True)
        return r.returncode, r.stdout + r.stderr

    def test_order_and_languages(self):
        s = P / "scripts/slides.json"
        before, w = s.read_text(), q.find(D)
        deck = json.loads(before)
        deck["slides"].append({**deck["slides"][0], "id": "b"})
        try:
            write(s, deck)
            first = w.snapshot("zh")
            deck["slides"].reverse()
            write(s, deck)
            self.assertNotEqual(w.snapshot("zh"), first)
            deck["slides"][0]["id"] = "deck"
            write(s, deck)
            self.assertIn("不能有名叫", "\n".join(q.gate(D, "render", ["zh"])))
        finally:
            s.write_text(before)
        cfg = P / "qa.json"
        old = cfg.read_text()
        try:
            cfg.write_text(old.replace('"units": ["deck"],', '"units": ["deck"], "langs": ["zh"],'))
            shutil.rmtree(P / "output/slides", ignore_errors=True)
            r = subprocess.run([sys.executable, "-B", self.BUILD / "build_decks.py", "--root", P, "--draft", "--formats", "html"], capture_output=True, text=True)
            self.assertEqual(r.returncode, 0, r.stderr)
            self.assertEqual([f.name for f in (P / "output/slides/draft").iterdir()], ["demo_draft_zh.html"])
        finally:
            cfg.write_text(old)
            shutil.rmtree(P / "output/slides", ignore_errors=True)

    def test_pictures_and_voice_of_a_deck(self):
        s = P / "scripts/slides.json"
        before, w = s.read_text(), q.find(D)
        deck = json.loads(before)
        deck["meta"]["cover_image"] = "art/cover.png"
        deck["slides"][0]["visual"] = {"kind": "cards", "cards": [{"image": "art/card.png", "audio": "art/a.mp3"}]}
        try:
            for f in ("cover.png", "card.png", "a.mp3"):
                write(P / "art" / f, f)
            write(s, deck)
            self.assertEqual(sorted(w.items("images", "zh")), ["art/card.png", "art/cover.png"])
            self.assertEqual(len(w.items("speech", "zh")), 1)
            voice = w.items("speech", "zh")
            deck["slides"][0]["notes_zh"] = "新的備忘"
            write(s, deck)
            self.assertNotEqual(w.items("speech", "zh"), voice)  # new words, old recording
            first = w.items("picture", "zh")
            write(P / "art/card.png", "new")
            self.assertEqual([k for k, v in w.items("picture", "zh").items() if v != first[k]], ["a"])
            write(P / "art/cover.png", "new")
            self.assertEqual([k for k, v in w.items("picture", "zh").items() if v != first[k]], ["deck", "a"])
        finally:
            s.write_text(before)
            shutil.rmtree(P / "art")


if __name__ == "__main__":
    unittest.main()
