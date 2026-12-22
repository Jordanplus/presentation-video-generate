# 雙語技術教學影片與簡報自動化產製平台（Monorepo）

本儲存庫為一套整合**七階段雙語製片與品質保證（QA）閉環管線**的多專案產製平台。所有共用技能（`.agents/skills/`）、品牌資產（`shared/brand/`）與平台規範集中於根目錄；每部技術教學影片、演講簡報與多集專題系列皆獨立收斂於 [`projects/`](projects/) 下，確保單一作品可獨立研發、驗證與交付，互不干擾。

---

## 作品總覽（Projects Index）

| 專案目錄 | 作品名稱與定位 | 交付型態 | 目前狀態 |
| :--- | :--- | :--- | :--- |
| [projects/ai-driven-chip-design](projects/ai-driven-chip-design/README.md) | **AI-Driven Chip Design**（AI 驅動晶片前段設計革命） | 7 章 28 幕雙語教學影片 ＋ 38 頁同名簡報 ＋ YouTube 雙語封面 | **已完成（V2.5 雙語上架）** |
| [projects/nsysu-csie-ai-system-design](projects/nsysu-csie-ai-system-design/README.md) | **中山大學資工系專題演講**（AI 時代資訊工程的升維之路） | 17 頁雙語互動 HTML5 ＋ 16:9 PDF ＋ 可編輯 PPTX | **已完成（可跨機一鍵重編）** |
| [projects/reconfigurable-int8-mac](projects/reconfigurable-int8-mac/README.md) | **Reconfigurable INT8-MAC**（開源 NPU 對標與 Timing Tuning 雙集系列） | Ep.1 雙語獨立成片 ＋ 雙語封面（Ep.2 同製程 ASAP7 規劃中） | **Ep.1 COMPLETED／Ep.2 規劃中** |
| [projects/cva6-riscv-tutorial](projects/cva6-riscv-tutorial/README.md) | **從一條 load 指令讀懂 CVA6**（64 位元 RISC-V 處理器教學） | 五集雙語教學影片 | **五集腳本與 Ep.1 樣張完成／待審稿** |

---

## 端到端製片與 QA 閉環總覽

```mermaid
flowchart TD
    P1["Phase 1｜撰寫單一來源腳本 scripts/script.json"] --> G1{"Gate 1｜validate_script.py<br/>0 禁詞・中英時長比 <= 1.35x"}
    G1 -->|FAIL| P1
    G1 -->|PASS| P2["Phase 2｜台美半導體用語審查 (srt-wording-qa-skill)"]
    P2 --> G2{"Gate 2｜check_wording.py + 雙語唯讀審稿員<br/>台灣 zh-TW 慣用語・美國 en-US 工程英文"}
    G2 -->|REVISE| P2
    G2 -->|0 ERROR| P3["Phase 3｜破音預審與雙語 TTS 合成 (audio-readout-qa-skill)"]
    P3 --> G3{"Gate 3｜覆寫零碰撞 + 獨立 MP3 實聽 + SRT 外洩檢查"}
    G3 -->|FAIL| P3
    G3 -->|ALL PASS| P4["Phase 4｜雙後端 AI 分鏡插畫與元件生成 (image-gen-skill)"]
    P4 --> G4{"Gate 4｜目視驗收 0 殘字 + assets/public 同步"}
    G4 -->|重抽| P4
    G4 -->|PASS| P5["Phase 5｜Remotion 分鏡編譯與靜態守護 (video-storyboard-render-qa-skill)"]
    P5 --> G5{"Gate 5｜tsc + verify_video_assets.py + 高潮影格開圖 QA"}
    G5 -->|遮擋/違規| P5
    G5 -->|PASS| P6["Phase 6｜分場景 GPU ANGLE 算圖與影音封裝"]
    P6 --> G6{"Gate 6｜逐段 ffprobe + 成片 5 串流/時長 + 終端 SRT 雙檢"}
    G6 -->|異常| P6
    G6 -->|PASS| P7["Phase 7｜YouTube 封面企劃・疊字與成圖驗收 (image-gen-skill)"]
    P7 --> G7{"Gate 7｜5 項紅線開圖覆驗 + verify_thumbnail.py (1280x720 <= 2MB)"}
    G7 -->|微調| P7
    G7 -->|RELEASE| DONE["交付上架成品 (MKV / MP4 / SRT / Thumbnails)"]
```

---

## 七階段完整產製與 QA Flow 詳解

### Phase 1｜單一腳本設計與結構驗證（Gate 1）
- **單一資料來源**：各專案所有章節標題、畫面字卡（`on_screen_title`、`on_screen_bullets`）、程式化動畫規格（`diagram_spec`）、AI 插畫提示詞（`illustration_prompt`）與中英逐字旁白統一維護於 `projects/<slug>/scripts/script.json`。
- **Gate 1 硬性驗收**：執行 `projects/<slug>/scripts/validate_script.py` 自動產出雙語審稿檔 `docs/bilingual-script.md`，必須通過：
  1. 機密與禁用技術詞彙黑名單 **0 命中**（0 機密字詞、無 HLS）。
  2. 單幕中英預估時長比 **`<= 1.35x`**，避免雙語切換跑拍。
  3. 每幕必要欄位完整且場景 ID 唯一。

### Phase 2｜台美半導體與 IC 設計專業用語 QA（Gate 2）
- **對應技能**：[srt-wording-qa-skill](.agents/skills/srt-wording-qa-skill/SKILL.md)
- **核心原則**：**寫稿與審稿去相關**，且**用語層與發音層分離**——本階段只修正真實文稿與 `.srt` 字幕顯示的正確詞彙，絕不為了遷就 TTS 讀音而把正確縮寫寫歪。
- **操作與 Gate 2 硬性驗收**：
  1. **靜態掃描**：執行 `check_wording.py --script projects/<slug>/scripts/script.json`（或簡報 `--slides ...`）檢查陸式詞彙、簡體字（`ZH099`）與英文技術動詞誤用。
  2. **雙語平行唯讀 Subagent 審查**：平行啟動唯讀（`EnableWriteTools: false`）之 `tw-semi-wording-reviewer`（對照 [tw-semiconductor-glossary.md](.agents/skills/srt-wording-qa-skill/references/tw-semiconductor-glossary.md)）與 `us-semi-wording-reviewer`（對照 [us-semiconductor-style.md](.agents/skills/srt-wording-qa-skill/references/us-semiconductor-style.md)），輸出逐幕報告 `docs/wording-qa-report.md`。
  3. **修訂回驗**：核准改寫後重跑 `validate_script.py` 與 `check_wording.py`，須達成 **`0 ERROR`**。

### Phase 3｜破音字預審、TTS 合成與獨立實聽稽核（Gate 3）
- **對應技能**：[audio-readout-qa-skill](.agents/skills/audio-readout-qa-skill/SKILL.md)
- **核心原則**：
  - **只改發音層，不污染字幕**：TTS 前套用 `zh_pronunciation.json` / `en_pronunciation.json`，寫入 `.srt` 前透過反向替換 100% 還原原文。
  - **區分連讀成詞縮寫 vs. 逐字母拼讀**：嚴禁將 `SRAM`、`Boot ROM`、`Lint`、`RTOS`、`QEMU`、`HAPS`、`ZeBu` 一律拆字母拼讀（Over-spelling）。
- **操作與 Gate 3 硬性驗收**：
  1. **唯讀文本預審 ＋ 碰撞檢查**：對照 [pronunciation-patterns.md](.agents/skills/audio-readout-qa-skill/references/pronunciation-patterns.md) 補充字典，執行 `check_overrides.py --mode collisions` 確認 **`0 script collisions` 與無損往返還原**。
  2. **合成與單幕快取**：執行 `build_audio.py`（或純英版 `build_en_standalone.py`）產出各幕 `.mp3`、`.cues.json`、`.m4a`、`.srt` 與 `timeline.json`。
  3. **分章獨立實聽 QA**：啟動唯讀 `zh-audio-qa-auditor` 以 `read_file` **直接實聽 `.mp3`** 逐句比對，遇 `FAIL` 僅刪該幕快取修音重產。
  4. **SRT 終端雙檢**：執行 `check_overrides.py --mode srt` 與 `check_wording.py --zh-srt ... --en-srt ...` 雙雙通過（0 替換詞外洩）。

### Phase 4｜雙後端 AI 情境插畫與透明元件生成（Gate 4）
- **對應技能**：[image-gen-skill](.agents/skills/image-gen-skill/SKILL.md)
- **雙後端自適應架構**：執行 `generate_image.py --check-env` 偵測：
  - **`api` 後端**：使用 `google-genai` SDK 呼叫 `gemini-nano-banana-3`（失敗自動降級 `gemini-3-pro-image` → `gemini-nano-banana-2.1`）。
  - **`subagent` 後端**：未設 Key 時自動退回 Antigravity 內建 `image-generator` Subagent 平行產圖。
- **Gate 4 硬性驗收**：維持 `16:9` 深海藍（`#0B1020`）基調、逐張目視確認 **0 殘字／錯字／亂碼**，並同步至專案內 `assets/illustrations/` 與 `video/public/assets/illustrations/`。

### Phase 5｜Remotion 程式化分鏡開發與視覺 QA（Gate 5）
- **對應技能**：[video-storyboard-render-qa-skill](.agents/skills/video-storyboard-render-qa-skill/SKILL.md)
- **核心開發規範**：子鏡位切點鎖定 `zhCues`/`enCues`、使用 `scene.durationInFrames`（嚴禁 `useVideoConfig().durationInFrames`）、嚴禁 CSS `backdropFilter`、保留頂部 `105px` 與底部 `150px` 安全區。
- **Gate 5 硬性驗收**：`npx tsc --noEmit` 零錯誤、`verify_video_assets.py --root projects/<slug>` 通過、`remotion still` 高潮影格開圖目視 QA。

### Phase 6｜分場景 GPU ANGLE 斷點算圖與封裝驗收（Gate 6）
- **對應技能**：[video-storyboard-render-qa-skill](.agents/skills/video-storyboard-render-qa-skill/SKILL.md)（踩雷清單見 [windows-render-pitfalls.md](.agents/skills/video-storyboard-render-qa-skill/references/windows-render-pitfalls.md)）
- **Gate 6 硬性驗收**：使用 `render_chapters.py --by-scene --skip-existing --no-bundle --browser auto --concurrency 8 --gl angle` 分場景算圖，封裝後通過 `ffprobe` 串流／時長驗證與 `.srt` 終端雙檢。

### Phase 7｜YouTube 高點擊率自訂封面產製與 QA（Gate 7）
- **對應技能**：[image-gen-skill](.agents/skills/image-gen-skill/SKILL.md)（設計規範見 [design-and-qa-checklist.md](.agents/skills/image-gen-skill/references/design-and-qa-checklist.md)）
- **Gate 7 硬性驗收**：5 項紅線逐張開圖覆驗（含右下角安全區 `x > 1070, y > 625` 淨空）與 `verify_thumbnail.py --dir projects/<slug>/output/youtube --langs zh en`（`1280×720`、`<= 2MB`）。

---

## 品質閘門總覽表（QA Gates Quick Reference）

| Gate | 對應階段 | 負責技能 | 自動化檢核工具 | 人工 / 獨立 Subagent 檢核 | 失敗處置 |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **Gate 1** | Phase 1 腳本 | — | `validate_script.py` | 審閱 `docs/bilingual-script.md` | 刪禁詞、調整單幕字數至 `<= 1.35x` |
| **Gate 2** | Phase 2 用語 | `srt-wording-qa-skill` | `check_wording.py` | `tw-semi-wording-reviewer`＋`us-semi-wording-reviewer`（唯讀） | 更新 `script.json` / `slides.json` 並回驗 Gate 1–2 |
| **Gate 3** | Phase 3 配音 | `audio-readout-qa-skill` | `check_overrides.py --mode collisions/srt`、`check_wording.py` | `zh-polyphone-reviewer`＋`zh-audio-qa-auditor` 實聽 `.mp3` | 增補覆寫字典、刪 FAIL 幕重產＋全片重組 |
| **Gate 4** | Phase 4 插畫 | `image-gen-skill` | `generate_image.py --check-env`、`verify_video_assets.py` | 逐張開圖確認 `0` 殘字與暗區留白 | 單張重抽並同步 `video/public/assets/` |
| **Gate 5** | Phase 5 分鏡 | `video-storyboard-render-qa-skill` | `npx tsc --noEmit`、`verify_video_assets.py --root ...` | `remotion still` 高潮影格開圖目視 QA | 微調座標／字級並重抽該影格覆驗 |
| **Gate 6** | Phase 6 算圖 | `video-storyboard-render-qa-skill` | `render_chapters.py` 逐段 `ffprobe`＋成品 `ffprobe` | 抽查成片音畫同步與軟字幕切換 | 單幕重算續接，無損重封 `.mkv`/`.mp4` |
| **Gate 7** | Phase 7 封面 | `image-gen-skill` | `verify_thumbnail.py`（`1280×720`、`<= 2MB`） | 5 項紅線逐張開圖覆驗（含右下角安全區） | 調整版面座標／重新轉檔覆驗 |

---

### 選配分流｜免算圖雙語簡報產製（互動網頁 HTML ＋ 16:9 PDF ＋ 可編輯 PPTX）

若交付項目為報告用投影片而**不需要影片算圖與配音**，可直接略過 Phase 3、Phase 6 與 Phase 7，使用 [presentation-deck-skill](.agents/skills/presentation-deck-skill/SKILL.md) 由 `projects/<slug>/scripts/slides.json` 一鍵產出中／英雙語簡報與演講者備忘稿：

```bash
# 選配：從既有影片腳本初始化簡報規格檔
python3 .agents/skills/presentation-deck-skill/scripts/init_deck_from_script.py \
  --script projects/<slug>/scripts/script.json \
  --output projects/<slug>/scripts/slides.json \
  --slug <slug> --include-dividers

# 一鍵產出中英文 HTML + PDF + PPTX 並執行自動化 QA 驗收
python3 .agents/skills/presentation-deck-skill/scripts/build_decks.py \
  --root projects/<slug> --formats html pdf pptx --verify
```

---

## 平台專用技能（`.agents/skills/`）與統一目錄結構

### 平台共用技能清單
- [srt-wording-qa-skill](.agents/skills/srt-wording-qa-skill/SKILL.md)：台美半導體與 IC 設計雙語用語稽核（`zh-TW` / `en-US`、`check_wording.py` 與唯讀審稿員閉環）。
- [audio-readout-qa-skill](.agents/skills/audio-readout-qa-skill/SKILL.md)：中英雙語 TTS 破音字預審、覆寫碰撞檢查、SRT 還原檢查與獨立實聽稽核。
- [image-gen-skill](.agents/skills/image-gen-skill/SKILL.md)：雙後端 AI 生圖（`google-genai` `gemini-nano-banana-3` 優先＋`image-generator` 備援）、16:9 分鏡插畫、透明元件與 YouTube 封面產製／`verify_thumbnail.py` 驗收。
- [video-storyboard-render-qa-skill](.agents/skills/video-storyboard-render-qa-skill/SKILL.md)：TTS 時間軸鎖定分鏡、插圖同步與 TSX 守護檢查（`verify_video_assets.py`）、高潮影格 QA、GPU ANGLE 算圖與雙軌封裝驗收。
- [presentation-deck-skill](.agents/skills/presentation-deck-skill/SKILL.md)：免算圖雙語簡報產製分支，單一 `slides.json` 同步輸出互動網頁簡報（`.html`）、`16:9` 深色 PDF 與零相依原生可編輯 PowerPoint（`.pptx`），內含 `verify_deck.py` 品質閘門。

### 統一 Monorepo 目錄結構（方案 A）

```text
presentation-video-generate/
├── .agents/skills/                        # 全平台共用 5 套製片／簡報／QA 技能
├── shared/
│   └── brand/arvinsa-logo-reverse.png     # 跨專案共用品牌識別標誌（主檔）
├── docs/                                  # 平台級規劃與規範文件
│   ├── project-plan.md                    # 平台方案 A 架構計畫、規範與風險對策
│   ├── task-lists.md                      # 平台重整與驗證追蹤清單
│   └── toolchain.md                       # 跨平台共用工具鏈與 --root 參數化指令
├── projects/
│   ├── ai-driven-chip-design/             # 作品 1：旗艦雙語影片 ＋ 38 頁同名簡報
│   │   ├── README.md
│   │   ├── assets/                        # brand/, illustrations/, thumbnails/
│   │   ├── docs/                          # project-plan, status, toolchain, bilingual-script, wording-qa-report
│   │   ├── scripts/                       # script.json, slides.json, pronunciation, build/render/mux
│   │   ├── video/                         # Remotion 4.0（React 18 + TypeScript）專案
│   │   └── output/                        # 成片、SRT、slides/ 與 youtube/（Git 忽略）
│   ├── nsysu-csie-ai-system-design/       # 作品 2：中山大學資工系專題演講雙語簡報（100% 自給自足）
│   │   ├── README.md
│   │   ├── assets/                        # brand/, illustrations/, slides/nsysu/
│   │   ├── scripts/slides.json            # 17 頁雙語簡報 SSOT
│   │   └── output/slides/                 # HTML / PDF / PPTX 產出（Git 忽略）
│   └── reconfigurable-int8-mac/           # 作品 3：開源 NPU 對標與 Timing Tuning 雙集系列
│       ├── README.md
│       ├── docs/                          # 系列級 project-plan, task-lists, toolchain, docs-plan
│       ├── research/                      # ip-facts.md（SSOT）與 open-npu/ 實碼查證
│       ├── benchmark/                     # Ep.2 同製程 ASAP7 實跑區
│       └── episodes/
│           ├── ep01-ip-and-timing-tuning/ # 上集製片工作區（COMPLETED）
│           └── ep02-open-npu-asap7-benchmark/
└── README.md                              # 本文件：平台總控入口與作品索引
```

---

## 常用驗證與產製指令速查（於儲存庫根目錄執行）

> **Windows 環境提醒**：若於新開啟的 PowerShell 找不到 `ffmpeg`/`ffprobe`，請先載入系統與使用者 PATH：  
> `$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")`

```bash
# 1. 作品 1（ai-driven-chip-design）自動化 QA（Gate 1 + Gate 2 + Gate 3 碰撞 + Gate 5 資產）
python3 projects/ai-driven-chip-design/scripts/validate_script.py
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py --script projects/ai-driven-chip-design/scripts/script.json
python3 .agents/skills/audio-readout-qa-skill/scripts/check_overrides.py --mode collisions --overrides projects/ai-driven-chip-design/scripts/zh_pronunciation.json --script projects/ai-driven-chip-design/scripts/script.json
python3 .agents/skills/video-storyboard-render-qa-skill/scripts/verify_video_assets.py --root projects/ai-driven-chip-design

# 2. 作品 1 音訊建置與 Remotion 算圖封裝（雙語主版 ／ 純英獨立版）
python3 projects/ai-driven-chip-design/scripts/build_audio.py --all --tag ai-driven-chip-design --skip-existing
python3 projects/ai-driven-chip-design/scripts/build_en_standalone.py
cd projects/ai-driven-chip-design/video && npx tsc --noEmit && cd ../../..
python3 projects/ai-driven-chip-design/scripts/render_chapters.py --tag ai-driven-chip-design --chunks-dir output/chunks_v2_full --by-scene --skip-existing --no-bundle --browser auto --concurrency 8 --gl angle
python3 projects/ai-driven-chip-design/scripts/mux_video.py --tag ai-driven-chip-design

# 3. 作品 1 & 2 免算圖雙語簡報建置與 QA 驗收（HTML5 + PDF + PPTX）
python3 .agents/skills/presentation-deck-skill/scripts/build_decks.py --root projects/ai-driven-chip-design --formats html pdf pptx --verify
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py --slides projects/nsysu-csie-ai-system-design/scripts/slides.json
python3 .agents/skills/presentation-deck-skill/scripts/build_decks.py --root projects/nsysu-csie-ai-system-design --formats html pdf pptx --verify

# 4. 作品 3（reconfigurable-int8-mac Ep.1）腳本與用語檢核
python3 projects/reconfigurable-int8-mac/episodes/ep01-ip-and-timing-tuning/scripts/validate_script.py
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py --script projects/reconfigurable-int8-mac/episodes/ep01-ip-and-timing-tuning/scripts/script.json
```

---

## 核心文件索引

### 平台層文件
- [平台架構計畫（docs/project-plan.md）](docs/project-plan.md)
- [平台重整與驗證清單（docs/task-lists.md）](docs/task-lists.md)
- [平台共用工具鏈（docs/toolchain.md）](docs/toolchain.md)

### 各作品入口
- [AI-Driven Chip Design 雙語影片與簡報（projects/ai-driven-chip-design/README.md）](projects/ai-driven-chip-design/README.md)
- [NSYSU CSIE 專題演講雙語簡報（projects/nsysu-csie-ai-system-design/README.md）](projects/nsysu-csie-ai-system-design/README.md)
- [Reconfigurable INT8-MAC 雙集系列（projects/reconfigurable-int8-mac/README.md）](projects/reconfigurable-int8-mac/README.md)
