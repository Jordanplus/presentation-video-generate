# AI-Driven Chip Design｜雙語口述教學影片與同名簡報

本專案為平台首部完整實作之旗艦技術教學作品，主題為 **AI-Driven Pre-Silicon & SoC Front-End Design（AI 驅動晶片前段設計革命）**，包含 **7 章／28 幕／63 子鏡位**中英雙語教學影片，以及由同一技術敘事延伸之 **38 頁雙語互動簡報與可編輯 PPTX**。

- **公開技術邊界**：全片與簡報僅於角落保留低調之 Arvinsa 品牌標誌（`assets/brand/arvinsa-logo-reverse.png`），嚴守 `0 機密字詞、無 HLS` 規範。
- **選定影片架構（`B + 3 + 1A + V2 多鏡位`）**：
  - **雙語母片與 YouTube 獨立單語版**：`output/ai-driven-chip-design.mkv` / `.mp4`（5 串流雙音軌＋雙語軟字幕）、`output/youtube/ai-driven-chip-design_en_standalone.mp4` 與中／英 `1280×720` 自訂封面。
  - **Edge TTS 同人聲雙語 ＋ 雙層發音還原**：`en-US-BrianMultilingualNeural`，搭配 `scripts/zh_pronunciation.json`（81 條）與 `scripts/en_pronunciation.json`（4 條）。
  - **簡報分流產出**：`output/slides/ai-driven-chip-design_{zh,en}.{html,pdf,pptx}`。

---

## 目錄結構

```text
projects/ai-driven-chip-design/
├── README.md                              # 本文件：專案入口與指令速查
├── assets/
│   ├── brand/arvinsa-logo-reverse.png     # Arvinsa 角落品牌識別標誌
│   ├── illustrations/                     # 16 張深海藍科技風格 PNG 分鏡插畫
│   └── thumbnails/                        # 3 款無字 3D YouTube 封面底圖（thumb_bg_v1..v3.png）
├── docs/
│   ├── project-plan.md                    # 專案目標、七章架構、技術管線與驗收標準
│   ├── status.md                          # 版本進度（V2–V2.5 上架紀錄）與風險追蹤
│   ├── toolchain.md                       # 開發環境、工具版本與常用指令
│   ├── docs-plan.md                       # 文件架構與機密審查規範
│   ├── bilingual-script.md                # 由 scripts/validate_script.py 自動產生之 28 幕雙語稿
│   └── wording-qa-report.md               # 台美半導體專業用語逐幕稽核報告
├── scripts/
│   ├── script.json                        # 影片 SSOT：7 章 28 幕雙語逐字稿與分鏡規格
│   ├── slides.json                        # 簡報 SSOT：38 頁雙語投影片規格
│   ├── zh_pronunciation.json              # 中文 TTS 發音覆寫與 SRT 無損還原字典
│   ├── en_pronunciation.json              # 英文 TTS 發音覆寫與 SRT 無損還原字典
│   ├── validate_script.py                 # Gate 1：腳本驗證與雙語審稿檔產生器
│   ├── build_audio.py                     # Phase 3：Edge TTS 雙語音軌、字幕與 timeline.json
│   ├── build_en_standalone.py             # Phase 3：純英文獨立音軌、字幕與 timeline_en.json
│   ├── render_chapters.py                 # Phase 6：分場景 GPU ANGLE 斷點續算算圖器
│   ├── mux_video.py                       # Phase 6：雙音軌＋雙軟字幕 MKV/MP4 封裝器
│   └── mux_video_en.py                    # Phase 6：純英文獨立版 MKV/MP4 封裝器
├── video/                                 # Remotion 4.0（React 18 + TypeScript）專案
└── output/                                # 本地成片、SRT、slides/ 與 youtube/（Git 忽略）
```

---

## 常用驗證與建置指令（於儲存庫根目錄執行）

```bash
# 1. Gate 1–3 & Gate 5 自動化檢核
python3 projects/ai-driven-chip-design/scripts/validate_script.py
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py \
  --script projects/ai-driven-chip-design/scripts/script.json
python3 .agents/skills/audio-readout-qa-skill/scripts/check_overrides.py \
  --mode collisions \
  --overrides projects/ai-driven-chip-design/scripts/zh_pronunciation.json \
  --script projects/ai-driven-chip-design/scripts/script.json
python3 .agents/skills/video-storyboard-render-qa-skill/scripts/verify_video_assets.py \
  --root projects/ai-driven-chip-design

# 2. 音訊與字幕建置（雙語主版 ／ 純英獨立版）
python3 projects/ai-driven-chip-design/scripts/build_audio.py --all --tag ai-driven-chip-design --skip-existing
python3 projects/ai-driven-chip-design/scripts/build_en_standalone.py

# 3. Remotion 型別檢查、分場景算圖與封裝
cd projects/ai-driven-chip-design/video && npx tsc --noEmit && cd ../../..
python3 projects/ai-driven-chip-design/scripts/render_chapters.py \
  --tag ai-driven-chip-design --chunks-dir output/chunks_v2_full --by-scene --skip-existing --no-bundle --browser auto --concurrency 8 --gl angle
python3 projects/ai-driven-chip-design/scripts/mux_video.py --tag ai-driven-chip-design

# 4. 雙語簡報產製與 QA 驗收（HTML5 + PDF + PPTX）
python3 .agents/skills/presentation-deck-skill/scripts/build_decks.py \
  --root projects/ai-driven-chip-design --formats html pdf pptx --verify
```

---

## 文件索引

- [專案計畫（docs/project-plan.md）](docs/project-plan.md)
- [進度與上架紀錄（docs/status.md）](docs/status.md)
- [工具鏈說明（docs/toolchain.md）](docs/toolchain.md)
- [文件架構規範（docs/docs-plan.md）](docs/docs-plan.md)
- [28 幕雙語口述腳本（docs/bilingual-script.md）](docs/bilingual-script.md)
- [台美半導體用語稽核報告（docs/wording-qa-report.md）](docs/wording-qa-report.md)
