# Bilingual Technical Video & Slide Deck Automation Platform (Monorepo)

[繁體中文](README.md) | **English**

This repository is a reusable production platform featuring a **seven-stage bilingual video production pipeline with closed-loop quality assurance (QA)**. Shared agent skills (`.agents/skills/`), brand assets (`shared/brand/`), the video starter template ([`templates/video/`](templates/video/README.md)), and platform docs live at the repository root. Every video or slide deck you create lives locally inside `projects/<slug>/`, which is excluded by `.gitignore` so you can build your own projects without tracking personal media or drafts in Git.

---

## Quick Start (Create Your Own Video or Slide Deck)

| Deliverable | How to Start | Main Toolchain |
| :--- | :--- | :--- |
| **Bilingual instructional video** | `cp -r templates/video projects/<slug>` (see [templates/video/README.md](templates/video/README.md)) | Edge TTS + Whisper verification + Remotion 4.0 + `scripts/qa_gate.py` |
| **Bilingual slide deck** | Create `projects/<slug>/scripts/slides.json` and `qa.json` | [presentation-deck-skill](.agents/skills/presentation-deck-skill/SKILL.md) (HTML5 / PDF / editable PPTX) |

---

## The Six Skills: What They Do and When to Use Them

Each step of video or slide production has a dedicated skill under `.agents/skills/`. `.claude/skills/` contains symlinks to the same directories so Claude Code loads them automatically.

| Skill | Purpose | When to Use | Expected Output |
| :--- | :--- | :--- | :--- |
| [story-coherence-flow-check](.agents/skills/story-coherence-flow-check/SKILL.md) | Checks narrative flow: whether every scene follows logically from the previous one, whether every question raised is answered, and whether the overall goal stays consistent. One independent agent reads through as a first-time viewer; a second challenges weak findings | **First check after writing or editing the script**; must pass before wording review | Change list for review (original vs. suggested line) and per-scene review records |
| [srt-wording-qa-skill](.agents/skills/srt-wording-qa-skill/SKILL.md) | Reviews terminology: natural Taiwan semiconductor phrasing (`zh-TW`) and idiomatic US engineering English (`en-US`). Runs automated linting followed by separate independent zh/en reviewers | After story coherence passes and before TTS synthesis; run again after generating `.srt` subtitles | Change list for review and per-scene review records |
| [audio-readout-qa-skill](.agents/skills/audio-readout-qa-skill/SKILL.md) | Audits TTS narration: catches polyphone mispronunciations, acronym slurring, mixed-language phrasing breaks, rising-pitch artifacts via acoustic comparison, and pronunciation-override leaks into subtitles | Text pre-review before TTS, then per-scene audit after synthesis | Per-scene audit records and timestamps for human spot-listening |
| [image-gen-skill](.agents/skills/image-gen-skill/SKILL.md) | Generates AI editorial illustrations and YouTube thumbnails, checking for stray text, typos, and dimensions | When illustrations are needed; after rendering for video covers | Review record for every illustration and thumbnail |
| [video-storyboard-render-qa-skill](.agents/skills/video-storyboard-render-qa-skill/SKILL.md) | Syncs on-screen visuals to narration cues, inspects still frames of every scene before rendering, and verifies the rendered output | After narration audio is finalized | Per-scene visual review records and final media measurements |
| [presentation-deck-skill](.agents/skills/presentation-deck-skill/SKILL.md) | Builds bilingual slide decks (HTML5, PDF, and editable PPTX) from a single `slides.json`, then visually reviews each page | When delivering slide decks | Per-slide review records and `verify_deck.py` results |

---

## No Output Without Passing All Checks

[`scripts/qa_gate.py`](scripts/qa_gate.py) tracks and enforces every required check. If any check is missing, the render script and deck builder stop and list what remains. Claude Code also re-verifies before sending you finished files (via [`.claude/settings.json`](.claude/settings.json)).

**Always launch Claude Code from the repository root.** If launched from a subdirectory, build scripts still enforce the gates, but user approvals will not be recorded and pre-delivery hooks will not run.

| Stage | Required Video Checks | Required Slide Deck Checks |
| :--- | :--- | :--- |
| Before build / render | Script & citations, **story coherence**, wording review, speech audit, picture review, image review, subtitle-to-script match, **user wording approval** | **Story coherence**, wording review, speech audit (if audio exists), image review, **user wording approval** |
| Before delivery | Thumbnail review, media measurement (duration, loudness, black frames, embedded subtitles) | Per-slide visual review of rendered output, `verify_deck.py` |
| Before release (not auto-blocked; verify with `check --stage release`) | **User deliverable approval** | **User deliverable approval** |

- A **unit** is one video episode (e.g., `ep01`) or one slide deck (e.g., `deck`), as declared in the project's `qa.json`.
- Per-scene/per-slide review records live in each work's `docs/qa/` for machine verification; `docs/wording-qa-report.md` is the human-readable change list.
- Whenever the script changes, run story coherence first. Until it passes, `qa_gate.py` refuses to generate wording review forms or record wording approvals.
- Editing a reviewed scene automatically invalidates that scene's fingerprint, so only the changed scene needs re-review (for story coherence, the following scene as well). Changing wording requires re-approval. Modifying shared visual components or deck build scripts invalidates every affected scene/slide.
- To preview an unverified draft, pass `--draft`: checks are skipped and the output filename is marked `draft`.
- **Approvals can only be granted by you**, never by Claude. Regular conversation works to agree to proposed edits. After edits are applied and re-reviewed to `PASS`, the `qa_gate.py` hook recognizes exact approval lines in Traditional Chinese — either selected from Claude Code's `AskUserQuestion` menu or typed directly on their own line: `核准 ep01 用詞` (wording sign-off) or `核准 ep01 成品` (final deliverable sign-off). You can list multiple units (`核准 ep01 ep02 用詞`) and optionally append `中文` or `英文` to approve one language. Outside Claude Code, you can run `python3 scripts/qa_gate.py approve` directly in your terminal.

```bash
python3 scripts/qa_gate.py status                                      # Show missing checks for every work
python3 scripts/qa_gate.py template <slug>/ep01 flow.zh                # First check after editing the script
python3 scripts/qa_gate.py template <slug>/ep01 wording.zh             # Generate/refresh review form (keeps valid entries)
python3 scripts/qa_gate.py check <slug>/ep01 --stage deliver
```

Every new project must register its works in `projects/<slug>/qa.json`; otherwise decks will not build and Claude Code will refuse delivery. Use [templates/video/qa.json](templates/video/qa.json) for videos, and the following format for slide decks:

```json
{"works": [{"kind": "deck", "units": ["deck"], "langs": ["zh", "en"], "evidence": "docs/qa", "script": "scripts/slides.json", "out": "output/slides"}]}
```

**What it cannot catch**: The gate verifies that every scene was reviewed against its latest content, not how carefully the reviewer inspected it. Speech recognition can also miss subtle tone errors, so humans must still review change lists and spot-listen to rendered media. Copying files elsewhere by hand or opening `output/` directly bypasses the delivery hook. The gate suite has been tested on macOS; on Windows, enable Git `core.symlinks` so `.claude/skills/` symlinks resolve properly.

---

## End-to-End Production & QA Pipeline Overview

```mermaid
flowchart TD
    P1["Phase 1 | Single-source script scripts/script.json"] --> G1{"Gate 1 | validate_script.py<br/>0 forbidden terms, EN/ZH pacing check"}
    G1 -->|FAIL| P1
    G1 -->|PASS| F1["Phase 1b | Story coherence check (story-coherence-flow-check)"]
    F1 -->|DISCONNECT| P1
    F1 -->|PASS| P2["Phase 2 | TW/US terminology review (srt-wording-qa-skill)"]
    P2 --> G2{"Gate 2 | check_wording.py + independent zh/en reviewers<br/>TW zh-TW glossary & US en-US engineering style"}
    G2 -->|REVISE| P2
    G2 -->|0 ERROR| P3["Phase 3 | Polyphone pre-review & bilingual TTS (audio-readout-qa-skill)"]
    P3 --> G3{"Gate 3 | 0 override collisions + MP3/ASR audit + SRT leak check"}
    G3 -->|FAIL| P3
    G3 -->|ALL PASS| P4["Phase 4 | Dual-backend AI illustrations (image-gen-skill)"]
    P4 --> G4{"Gate 4 | Visual QA: 0 stray text + assets/public sync"}
    G4 -->|REGEN| P4
    G4 -->|PASS| P5["Phase 5 | Remotion storyboard & static QA (video-storyboard-render-qa-skill)"]
    P5 --> G5{"Gate 5 | tsc + verify_video_assets.py + climax still QA"}
    G5 -->|OVERLAP/FAIL| P5
    G5 -->|PASS| P6["Phase 6 | Scene-by-scene GPU ANGLE render & mux"]
    P6 --> G6{"Gate 6 | Per-scene ffprobe + media check + final SRT checks"}
    G6 -->|FAIL| P6
    G6 -->|PASS| P7["Phase 7 | YouTube thumbnail design & QA (image-gen-skill)"]
    P7 --> G7{"Gate 7 | 5-rule visual QA + verify_thumbnail.py (1280x720 <= 2MB)"}
    G7 -->|ADJUST| P7
    G7 -->|RELEASE| DONE["Release Deliverables (MP4 / MKV / SRT / Thumbnails)"]
```

---

## Seven-Stage Production & QA Flow Details

### Phase 1 | Single-Source Script & Structural Validation (Gate 1)
- **Single source of truth (SSOT)**: All chapter titles, on-screen titles/bullets (`on_screen_title`, `on_screen_bullets`), diagram specs (`diagram_spec`), AI illustration prompts (`illustration_prompt`), and bilingual narration scripts are maintained in `projects/<slug>/scripts/script.json` (or `episodes/<ep>/scripts/script.json`).
- **Gate 1 checks**: Run `projects/<slug>/scripts/validate_script.py` to generate `docs/bilingual-script.md` and enforce:
  1. **Zero hits** on any project-specific confidential or forbidden-term blacklist (configurable in `validate_script.py`).
  2. Bilingual pacing alignment (for projects that enforce an EN/ZH estimated duration ratio such as `<= 1.35x`).
  3. Complete required fields and unique scene IDs across all chapters.

### Phase 1b | Story Coherence Check (First Check After Script Edits)
- **Skill**: [story-coherence-flow-check](.agents/skills/story-coherence-flow-check/SKILL.md)
- **Why first**: Other reviewers inspect one scene at a time and miss broken transitions between scenes. Catching narrative gaps before voice synthesis and animation avoids costly re-renders.
- **Process**: Separate independent zh and en agents read the script end-to-end looking for moments where a viewer would ask "why did we suddenly jump here?". A second agent filters out weak findings. Approved suggestions are applied only after user confirmation.
- **Pass criteria**: All items in `flow.zh` and `flow.en` are `PASS` before wording review forms are generated.

### Phase 2 | TW/US Semiconductor Terminology QA (Gate 2)
- **Skill**: [srt-wording-qa-skill](.agents/skills/srt-wording-qa-skill/SKILL.md)
- **Core principles**: **De-correlated authoring and review**, and **strict separation between wording and pronunciation** — fix text for accurate industry terminology without distorting abbreviations to placate TTS.
- **Gate 2 checks**:
  1. **Static lint**: Run `check_wording.py --script projects/<slug>/scripts/script.json` (or `--slides ...`) to catch non-Taiwan terms, Simplified Chinese characters (`ZH099`), and awkward English technical phrasing.
  2. **Parallel independent reviewers**: Launch `tw-semi-wording-reviewer` (against [tw-semiconductor-glossary.md](.agents/skills/srt-wording-qa-skill/references/tw-semiconductor-glossary.md)) and `us-semi-wording-reviewer` (against [us-semiconductor-style.md](.agents/skills/srt-wording-qa-skill/references/us-semiconductor-style.md)). Reviewers only fill their own review forms and produce `docs/wording-qa-report.md`.
  3. **Re-verify**: After approved edits, re-run `validate_script.py` and `check_wording.py` to achieve **`0 ERROR`**.

### Phase 3 | Polyphone Pre-Review, TTS Synthesis & Independent Audio Audit (Gate 3)
- **Skill**: [audio-readout-qa-skill](.agents/skills/audio-readout-qa-skill/SKILL.md)
- **Core principles**:
  - **Override only the speech layer, never subtitles**: Apply `zh_pronunciation.json` / `en_pronunciation.json` before TTS synthesis, and keep `.srt` subtitles generated from (or cleanly restored to) the exact display text.
  - **Respect word-like acronyms vs. initialisms**: Do not over-spell pronounceable acronyms (`SRAM`, `Boot ROM`, `Lint`, `RTOS`, `QEMU`, `HAPS`, `ZeBu`) letter by letter.
- **Gate 3 checks**:
  1. **Read-only text pre-review + collision check**: Consult [pronunciation-patterns.md](.agents/skills/audio-readout-qa-skill/references/pronunciation-patterns.md) and run `check_overrides.py --mode collisions` to confirm **`0 script collisions` and lossless round-trip restoration**.
  2. **Per-scene synthesis & caching**: Run `build_audio.py` to generate per-scene `.mp3`, word timings/cues, joined audio track, `.srt`, and `timeline.json`.
  3. **Independent audio QA**: Run `zh-audio-qa-auditor` to listen directly to each `.mp3`. In environments that cannot play audio (such as Claude Code), use `templates/video/scripts/check_speech.py` (Whisper transcription diff) plus acoustic pitch comparison (`compare_pronunciation.py`), and explicitly list timestamps for human spot-listening.
  4. **Final SRT checks**: Run both `check_overrides.py --mode srt` and `check_wording.py --zh-srt ... --en-srt ...` (zero override leaks).

### Phase 4 | Dual-Backend AI Illustrations & Graphic Assets (Gate 4)
- **Skill**: [image-gen-skill](.agents/skills/image-gen-skill/SKILL.md)
- **Dual-backend detection**: Run `generate_image.py --check-env`:
  - **`api` backend**: Uses `google-genai` SDK with `gemini-nano-banana-3` (auto-fallback: `gemini-3-pro-image` -> `gemini-nano-banana-2.1`).
  - **`subagent` backend**: Automatically falls back to the built-in `image-generator` subagent when no API key is configured.
- **Gate 4 checks**: Maintain a cohesive `16:9` dark-navy (`#0B1020`) style, visually confirm **0 stray text / garbled glyphs**, and keep `assets/illustrations/` synced with `video/public/assets/illustrations/`.

### Phase 5 | Remotion Storyboarding & Visual QA (Gate 5)
- **Skill**: [video-storyboard-render-qa-skill](.agents/skills/video-storyboard-render-qa-skill/SKILL.md)
- **Implementation rules**: Lock sub-shot transitions to `zhCues`/`enCues` (or `cues` word marks), always use `scene.durationInFrames` (never `useVideoConfig().durationInFrames`), avoid CSS `backdropFilter`, and respect top `105px` and bottom `150px` safe margins.
- **Gate 5 checks**: Zero errors from `npx tsc --noEmit`, passing `verify_video_assets.py --root projects/<slug>`, and visual inspection of `remotion still` climax frames for every scene.

### Phase 6 | Scene-by-Scene GPU ANGLE Rendering & Muxing (Gate 6)
- **Skill**: [video-storyboard-render-qa-skill](.agents/skills/video-storyboard-render-qa-skill/SKILL.md) (see [windows-render-pitfalls.md](.agents/skills/video-storyboard-render-qa-skill/references/windows-render-pitfalls.md) for Windows troubleshooting).
- **Gate 6 checks**: Render new projects with the gate-checked per-language script modeled on `templates/video/scripts/render.py` (one MP4 per language, normalized to `-16 LUFS` with embedded soft subtitles). Verify duration, streams, loudness, black frames, and embedded subtitles via `qa_gate.py media`.

### Phase 7 | YouTube Custom Thumbnail Design & QA (Gate 7)
- **Skill**: [image-gen-skill](.agents/skills/image-gen-skill/SKILL.md) (see [design-and-qa-checklist.md](.agents/skills/image-gen-skill/references/design-and-qa-checklist.md)).
- **Gate 7 checks**: Visually verify all 5 red-line rules (including keeping the bottom-right duration-badge safe zone `x > 1070, y > 625` clear) and run `verify_thumbnail.py --dir projects/<slug>/output/youtube --langs zh en` (`1280x720`, `<= 2MB`).

---

## QA Gates Quick Reference

| Gate | Phase | Skill | Automated Check | Human / Independent Agent Review | On Failure |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **Gate 1** | Phase 1 Script | — | `validate_script.py` | Review `docs/bilingual-script.md` | Fix forbidden terms, missing fields, or pacing |
| **Gate 2** | Phase 2 Wording | `srt-wording-qa-skill` | `check_wording.py` | `tw-semi-wording-reviewer` + `us-semi-wording-reviewer` | Update `script.json` / `slides.json`, re-run Gates 1–2 |
| **Gate 3** | Phase 3 Audio | `audio-readout-qa-skill` | `check_overrides.py --mode collisions/srt`, `check_wording.py` | `zh-polyphone-reviewer` + `zh-audio-qa-auditor` (or Whisper + acoustic check) | Update overrides, re-synthesize failing scenes & rebuild track |
| **Gate 4** | Phase 4 Images | `image-gen-skill` | `generate_image.py --check-env`, `verify_video_assets.py` | Inspect each image for `0` stray text and clean framing | Regenerate asset and sync `video/public/assets/` |
| **Gate 5** | Phase 5 Storyboard | `video-storyboard-render-qa-skill` | `npx tsc --noEmit`, `verify_video_assets.py --root ...` | Inspect `remotion still` climax frames | Adjust layout/font size and re-inspect still |
| **Gate 6** | Phase 6 Render | `video-storyboard-render-qa-skill` | Project `render.py` + `qa_gate.py media` (`ffprobe` / `ffmpeg`) | Spot-check A/V sync and soft subtitles | Re-render affected scene and re-mux `.mp4` |
| **Gate 7** | Phase 7 Cover | `image-gen-skill` | `verify_thumbnail.py` (`1280x720`, `<= 2MB`) | 5-rule visual inspection (incl. bottom-right safe zone) | Adjust layout/export and re-verify |

---

### Optional Track | Render-Free Bilingual Slide Decks (Interactive HTML5 + 16:9 PDF + Editable PPTX)

If you only need presentation slides without video rendering or narration, skip Phases 3, 6, and 7 and use [presentation-deck-skill](.agents/skills/presentation-deck-skill/SKILL.md) to generate bilingual decks and speaker notes from `projects/<slug>/scripts/slides.json`:

```bash
# Optional: initialize slides.json from an existing video script.json
python3 .agents/skills/presentation-deck-skill/scripts/init_deck_from_script.py \
  --script projects/<slug>/scripts/script.json \
  --output projects/<slug>/scripts/slides.json \
  --slug <slug> --include-dividers

# Build zh/en HTML + PDF + PPTX and run automated QA verification
python3 .agents/skills/presentation-deck-skill/scripts/build_decks.py \
  --root projects/<slug> --formats html pdf pptx --verify
```

---

## Shared Skills & Repository Structure

```text
presentation-video-generate/
├── CLAUDE.md                              # Rules loaded automatically by Claude Code
├── .agents/skills/                        # 6 shared production, deck, and QA skills
├── .claude/                               # skills/ symlinks + settings.json (pre-delivery hooks)
├── scripts/
│   ├── qa_gate.py                         # Enforces all checks before build/delivery/release
│   └── test_qa_gate.py                    # Automated test suite for qa_gate.py
├── shared/
│   └── brand/arvinsa-logo-reverse.png     # Optional shared brand watermark asset
├── templates/
│   └── video/                             # Bilingual video starter template (copy to projects/<slug>/)
│       ├── README.md
│       ├── qa.json
│       ├── episodes/ep01/scripts/         # script.json, sources.json
│       ├── scripts/                       # validate, build_audio, check_speech, stills, render
│       └── video/                         # Remotion 4.0 (React 18 + TypeScript) project skeleton
├── docs/                                  # Platform-level documentation
│   ├── project-plan.md                    # Architecture plan, conventions, and risk mitigation
│   ├── task-lists.md                      # Platform refactor tracking checklist
│   └── toolchain.md                       # Shared toolchain and --root parameterized commands
├── projects/                              # Git-ignored: local workspace for your own videos and decks
│   └── <slug>/                            # Copy from templates/video/ or create slides.json + qa.json
├── README.md                              # Platform hub (Traditional Chinese)
└── README.en.md                           # This file: platform hub (English)
```

---

## Common Verification & Build Commands (Run from Repo Root)

> **Windows Tip**: If a new PowerShell session cannot find `ffmpeg`/`ffprobe`, reload the PATH environment variable:  
> `$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")`

```bash
# 1. Create a new video project and check missing QA items
cp -r templates/video projects/<slug>
python3 scripts/qa_gate.py status <slug>/ep01

# 2. Validate video script, lint wording, and generate estimated preview timeline
python3 -B projects/<slug>/scripts/validate_script.py ep01
python3 -B .agents/skills/srt-wording-qa-skill/scripts/check_wording.py --script projects/<slug>/episodes/ep01/scripts/script.json
python3 -B projects/<slug>/scripts/build_preview_timeline.py ep01

# 3. Synthesize narration, verify via Whisper, capture stills, and render final MP4s
projects/<slug>/.venv/bin/python projects/<slug>/scripts/build_audio.py ep01 --lang both
projects/<slug>/.venv/bin/python projects/<slug>/scripts/check_speech.py ep01 zh
python3 -B projects/<slug>/scripts/stills.py ep01 ch01_s01
python3 -B projects/<slug>/scripts/render.py ep01 zh
python3 -B projects/<slug>/scripts/render.py ep01 en

# 4. Build and verify render-free bilingual slide decks (HTML5 + PDF + PPTX)
python3 -B .agents/skills/srt-wording-qa-skill/scripts/check_wording.py --slides projects/<slug>/scripts/slides.json
python3 -B .agents/skills/presentation-deck-skill/scripts/build_decks.py --root projects/<slug> --formats html pdf pptx --verify

# 5. Run the QA gate test suite
python3 -B scripts/test_qa_gate.py
```

---

## Core Documentation Index

### Platform Docs
- [Platform Architecture Plan (`docs/project-plan.md`)](docs/project-plan.md)
- [Platform Task Checklist (`docs/task-lists.md`)](docs/task-lists.md)
- [Shared Toolchain Guide (`docs/toolchain.md`)](docs/toolchain.md)
- [Bilingual Video Starter Template (`templates/video/README.md`)](templates/video/README.md)
- [繁體中文版 README (`README.md`)](README.md)
