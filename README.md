# AI-Driven Chip Design 雙語口述教學影片與自動化製片 QA 管線

本專案用於製作具備**中英雙語版本**（雙語母片 ＋ YouTube 純繁體中文／純英文獨立版 ＋ 中英雙語高點擊率封面）的深度技術口述教學影片，主題為 **AI-Driven Pre-Silicon & SoC Front-End Design（AI 驅動晶片前段設計革命）**；同時封裝一套可重複套用於後續技術影片的**七階段標準產製與品質保證（QA）閉環管線**，從腳本用語、TTS 發音實聽、AI 情境生圖、分鏡對齊算圖到 YouTube 上架封面，確保每一項交付物皆通過硬性品質閘門（QA Gates 1–7）。

- **公開技術邊界**：全片僅於角落保留低調的 Arvinsa 品牌識別標誌（`assets/brand/arvinsa-logo-reverse.png`），嚴守公開技術規範（0 機密字詞、無 HLS）。
- **選定技術架構（`B + 3 + 1A + V2 多鏡位`）**：
  - **B｜多音軌雙字幕母片 ＋ YouTube 獨立單語成片**：產出 `output/ai-driven-chip-design.mkv` / `.mp4`（含繁中預設＋英文雙 AAC 音軌及雙語 UTF-8 軟字幕），並支援分流產出純英文版 `output/youtube/ai-driven-chip-design_en_standalone.mp4`。
  - **3｜AI 情境插畫＋TTS Cue-Locked 程式化動畫（7 章／28 幕／63 子鏡位）**：採用 16 張深海藍科技風格 AI 插畫，搭配 Remotion 依 `zhCues` / `enCues` 時間軸精準切鏡的動態圖解與量化儀表。
  - **1A｜Edge TTS 同人聲雙語 ＋ 雙層發音還原保護**：統一採用 `en-US-BrianMultilingualNeural`，搭配 `scripts/zh_pronunciation.json`（81 條）與 `scripts/en_pronunciation.json`（4 條）僅在合成前替換發音、寫入 `.srt` 前無損還原，兼顧自然聽感與 100% 字幕正確性。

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
- **單一資料來源**：所有章節標題、畫面字卡（`on_screen_title`、`on_screen_bullets`）、程式化動畫規格（`diagram_spec`）、AI 插畫提示詞（`illustration_prompt`）與中英逐字旁白（`narration_zh`、`narration_en`）統一維護於 [script.json](scripts/script.json)。
- **Gate 1 硬性驗收**：執行 [validate_script.py](scripts/validate_script.py) 自動產出雙語審稿檔 [bilingual-script.md](docs/bilingual-script.md)，必須通過：
  1. 機密與禁用技術詞彙黑名單 **0 命中**。
  2. 全片 28 幕中英預估時長比皆 **`<= 1.35x`**，避免雙語切換跑拍。
  3. 每幕必要欄位完整且場景 ID 唯一。

---

### Phase 2｜台美半導體與 IC 設計專業用語 QA（Gate 2）
- **對應技能**：[srt-wording-qa-skill](.agents/skills/srt-wording-qa-skill/SKILL.md)
- **核心原則**：**寫稿與審稿去相關**，且**用語層與發音層分離**——本階段只修正真實文稿與 `.srt` 字幕顯示的正確詞彙，絕不為了遷就 TTS 讀音而把正確縮寫寫歪。
- **操作與 Gate 2 硬性驗收**：
  1. **靜態掃描**：執行 `check_wording.py --script scripts/script.json` 檢查陸式詞彙（如 `流片`、`死鎖`、`串行`、`並行`、`映射`、`不定態`、`握手`、`本地部署`、`數位孿生`）、異體字（`平臺` vs `平台`）與英文技術動詞誤用（如 `mount a kernel`、`mounts onto a test board`、`hybrid platforms`）。
  2. **雙語平行唯讀 Subagent 審查**：平行啟動唯讀（`EnableWriteTools: false`）之 `tw-semi-wording-reviewer`（對照 [tw-semiconductor-glossary.md](.agents/skills/srt-wording-qa-skill/references/tw-semiconductor-glossary.md)）與 `us-semi-wording-reviewer`（對照 [us-semiconductor-style.md](.agents/skills/srt-wording-qa-skill/references/us-semiconductor-style.md)），輸出逐幕報告 [wording-qa-report.md](docs/wording-qa-report.md)。
  3. **修訂回驗**：核准改寫後重跑 `validate_script.py` 與 `check_wording.py`，須達成 **`0 ERROR`**。

---

### Phase 3｜破音字預審、TTS 合成與獨立實聽稽核（Gate 3）
- **對應技能**：[audio-readout-qa-skill](.agents/skills/audio-readout-qa-skill/SKILL.md)
- **核心原則**：
  - **只改發音層，不污染字幕**：TTS 前由 `apply_zh_pronunciation()` 套用 [zh_pronunciation.json](scripts/zh_pronunciation.json)（或 [en_pronunciation.json](scripts/en_pronunciation.json)），寫入 `.srt` 前透過反向替換 100% 還原原文。
  - **區分連讀成詞縮寫 vs. 逐字母拼讀**：嚴禁將 `SRAM`、`Boot ROM`、`Lint`、`RTOS`、`QEMU`、`HAPS`、`ZeBu` 一律拆字母拼讀（Over-spelling），須改用音節切分／尾音引導讓發音自然地道。
- **操作與 Gate 3 硬性驗收**：
  1. **唯讀文本預審 ＋ 碰撞檢查**：由唯讀 `zh-polyphone-reviewer` 對照 [pronunciation-patterns.md](.agents/skills/audio-readout-qa-skill/references/pronunciation-patterns.md) 補充字典，執行 `check_overrides.py --mode collisions` 確認 **`0 script collisions` 與無損往返還原**。
  2. **合成與單幕快取**：執行 `build_audio.py --all --tag <tag> --skip-existing`（或純英版 `build_en_standalone.py`）產出各幕 `.mp3`、`.cues.json`、`.m4a`、`.srt` 與 `timeline.json`。
  3. **分章獨立實聽 QA**：啟動唯讀 `zh-audio-qa-auditor` 以 `read_file` **直接實聽 `.mp3`** 逐句比對，遇有 `FAIL` 僅刪該幕快取修音重產，複驗至全數 **`PASS`**。
  4. **關鍵防踩雷**：若影片具雙語音軌，修音定案後進入算圖前**務必執行一次不帶 `--only-zh` 的 `--skip-existing` 全片重組**，確保中英 `.m4a` 與 `timeline.json` 使用同一份最新時槽。
  5. **SRT 終端雙檢**：執行 `check_overrides.py --mode srt` 與 `check_wording.py --zh-srt ... --en-srt ...` 雙雙通過（0 替換詞外洩、時間軸單調無重疊）。

---

### Phase 4｜雙後端 AI 情境插畫與透明元件生成（Gate 4）
- **對應技能**：[image-gen-skill](.agents/skills/image-gen-skill/SKILL.md)
- **雙後端自適應架構**：先執行 `generate_image.py --check-env` 偵測可用生圖路徑：
  - **`api` 後端（首選精準控管）**：使用現代 **`google-genai`** SDK 呼叫旗艦模型 **`gemini-nano-banana-3`**（失敗自動降級 `gemini-3-pro-image` → `gemini-nano-banana-2.1`），支援 `1K`–`8K` 與 `--transparent` 原生 RGBA 透明層（透過 Google AI Studio 領取 Google AI Pro/Ultra 每月額度取得 `GEMINI_API_KEY`，或設定 Vertex AI）。
  - **`subagent` 後端（零設定備援）**：本機未設 Key 或未裝 SDK 時，自動退回呼叫 Antigravity 內建 `image-generator` Subagent 平行產圖，不中斷製片。
- **Gate 4 硬性驗收**：
  1. 分鏡圖維持 `16:9` 深海藍（`#0B1020`）一致基調並為 Remotion 字卡保留暗色留白區。
  2. 逐張開圖目視確認 **0 殘字／錯字／亂碼數字／浮水印**；有殘字立即單張重抽。
  3. 同步存至 `assets/illustrations/` 與 `video/public/assets/illustrations/`（可用 `--sync-public` 自動同步）。

---

### Phase 5｜Remotion 程式化分鏡開發與視覺 QA（Gate 5）
- **對應技能**：[video-storyboard-render-qa-skill](.agents/skills/video-storyboard-render-qa-skill/SKILL.md)
- **核心開發規範**：
  - 子鏡位切點由 `SubShotStage.tsx` 的 `secToFrame` 鎖定 `timeline.json` 的 `zhCues`（或純英版 `timeline_en.json` 的 `enCues`）。
  - 子場景一律使用 `scene.durationInFrames`，**嚴禁**讀取 `useVideoConfig().durationInFrames`。
  - **嚴禁**使用 CSS `backdropFilter`（改用高不透明度深色實底＋細邊框＋`boxShadow`），避免 GPU ANGLE 算圖閃爍或崩潰。
  - 頂部保留 `105px`（章節膠囊＋Arvinsa Logo）、底部保留 `150px` 乾淨字幕安全區；純英版 `MainVideoEn` 必須 **0 中文字串**。
- **Gate 5 硬性驗收**：
  1. `cd video && npx tsc --noEmit` 零型別錯誤。
  2. `verify_video_assets.py` 通過（16 張插圖雙邊一致、`timeline.json` 完整、TSX 守護掃描 0 違規）。
  3. 使用 `remotion still` 針對代表性高潮影格抽圖並實際開圖目視 QA（字圖無遮擋、邊距安全、圖例與數值一致）。

---

### Phase 6｜分場景 GPU ANGLE 斷點算圖與封裝驗收（Gate 6）
- **對應技能**：[video-storyboard-render-qa-skill](.agents/skills/video-storyboard-render-qa-skill/SKILL.md)（踩雷清單見 [windows-render-pitfalls.md](.agents/skills/video-storyboard-render-qa-skill/references/windows-render-pitfalls.md)）
- **核心操作**：長片嚴禁單次整部直推，務必使用 [render_chapters.py](scripts/render_chapters.py) 搭配 `--by-scene --skip-existing --no-bundle --browser auto --concurrency 8 --gl angle` 分場景算圖與斷點續算；完成後執行 [mux_video.py](scripts/mux_video.py)（或純英版 [mux_video_en.py](scripts/mux_video_en.py)）封裝 `.mkv` 與 `.mp4`。
- **Gate 6 硬性驗收**：
  1. 每段分場景 `.mp4` 均自動經 `ffprobe` 檢驗畫格數正確才標記完成。
  2. 最終 `.mkv` 與 `.mp4` 皆須通過 `ffprobe` 驗證串流完整性與時長一致性（雙語版為 `H.264 1920×1080 @ 30fps` ＋ 雙 AAC 48kHz 音軌 `zho`/`eng` ＋ 雙語 UTF-8 軟字幕，共 5 條串流）。
  3. 封裝前後再次確認 `.zh.srt` / `.en.srt` 通過 `check_overrides.py --mode srt` 與 `check_wording.py`。

---

### Phase 7｜YouTube 高點擊率自訂封面產製與 QA（Gate 7）
- **對應技能**：[image-gen-skill](.agents/skills/image-gen-skill/SKILL.md)（設計規範見 [design-and-qa-checklist.md](.agents/skills/image-gen-skill/references/design-and-qa-checklist.md)）
- **產製流程**：
  1. **方向確認（Plan & Confirm First）**：對標解析影片主軸，確認技術方案（無字 3D AI 底圖 ＋ Remotion `<Still>` 或 HTML/Playwright 疊字）、配色、文案階層與交付語系（`zh`/`en`）。
  2. **3 款無字 3D 底圖平行生成**：產出 V1（架構圖解底座流）、V2（電影級水晶核心流）、V3（3D 光橋變革流），逐張目視驗收**左半 ~52% 深暗乾淨、右半 ~48% 主體突出、全圖 0 殘字**，再合成 3 款候選圖供挑選或混搭。
  3. **轉檔與定案**：以 `ffmpeg -y -i ...png -q:v 2 -frames:v 1 ...jpg` 轉出高畫質 JPG。
- **Gate 7 硬性驗收**：
  1. **5 項紅線逐張開圖覆驗**：極粗字重正確（Windows `NotoSansTC-VF` 必設 `fontVariationSettings: '"wght" 900'`）、3 行主標每行 `whiteSpace: "nowrap"` 無換行裁切、漸層字使用 `filter: drop-shadow(...)` 禁搭 `textShadow`、Logo 與視覺焦點對齊、**右下角片長標籤安全區（`x > 1070, y > 625`）完全淨空**。
  2. **自動化規格檢核**：執行 `verify_thumbnail.py --dir output/youtube --langs zh en` 確認 `1280×720`（16:9）、檔案簽章合法且 **`<= 2MB`**。

---

## 品質閘門總覽表（QA Gates Quick Reference）

| Gate | 對應階段 | 負責技能 | 自動化檢核工具 | 人工 / 獨立 Subagent 檢核 | 失敗處置 |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **Gate 1** | Phase 1 腳本 | — | `validate_script.py` | 審閱 `docs/bilingual-script.md` | 刪禁詞、調整單幕字數至 `<= 1.35x` |
| **Gate 2** | Phase 2 用語 | `srt-wording-qa-skill` | `check_wording.py` | `tw-semi-wording-reviewer`＋`us-semi-wording-reviewer`（唯讀） | 更新 `script.json` 並回驗 Gate 1–2 |
| **Gate 3** | Phase 3 配音 | `audio-readout-qa-skill` | `check_overrides.py --mode collisions/srt`、`check_wording.py` | `zh-polyphone-reviewer`＋`zh-audio-qa-auditor` 實聽 `.mp3` | 增補覆寫字典、刪 FAIL 幕重產＋全片不帶 `--only-zh` 重組 |
| **Gate 4** | Phase 4 插畫 | `image-gen-skill` | `generate_image.py --check-env`、`verify_video_assets.py` | 逐張開圖確認 `0` 殘字與暗區留白 | 單張重抽並同步 `video/public/assets/` |
| **Gate 5** | Phase 5 分鏡 | `video-storyboard-render-qa-skill` | `npx tsc --noEmit`、`verify_video_assets.py` | `remotion still` 高潮影格開圖目視 QA | 微調座標／字級並重抽該影格覆驗 |
| **Gate 6** | Phase 6 算圖 | `video-storyboard-render-qa-skill` | `render_chapters.py` 逐段 `ffprobe`＋成品 `ffprobe` | 抽查成片音畫同步與軟字幕切換 | 單幕重算續接，無損重封 `.mkv`/`.mp4` |
| **Gate 7** | Phase 7 封面 | `image-gen-skill` | `verify_thumbnail.py`（`1280×720`、`<= 2MB`） | 5 項紅線逐張開圖覆驗（含右下角安全區） | 調整版面座標／重新轉檔覆驗 |

---

### 選配分流｜免算圖雙語簡報產製（互動網頁 HTML ＋ 可編輯 PPTX）

若本次交付僅需報告用投影片而**不需要影片算圖與配音**，可直接略過 Phase 3（TTS）、Phase 6（影片算圖封裝）與 Phase 7（YouTube 封面），改用 [presentation-deck-skill](.agents/skills/presentation-deck-skill/SKILL.md) 由單一來源 `scripts/slides.json` 同步產出中／英雙語**互動式網頁簡報（Plan C HTML5）**與**原生可編輯簡報（`.pptx`）**：

```bash
# 選配：從既有 scripts/script.json 初始化簡報規格檔
python3 .agents/skills/presentation-deck-skill/scripts/init_deck_from_script.py \
  --script scripts/script.json --output scripts/slides.json --slug ai-driven-chip-design --include-dividers

# 一鍵產出中英文 HTML + PPTX 並執行自動化 QA 驗收
python3 .agents/skills/presentation-deck-skill/scripts/build_decks.py \
  --deck scripts/slides.json --output-dir output/slides --verify
```

- **產出位置（`output/slides/`）**：`<slug>_zh.html`、`<slug>_en.html`、`<slug>_zh.pptx`、`<slug>_en.pptx`（皆附帶完整中／英演講者備忘稿與雙語同步檢核）。
- **互動網頁簡報快捷鍵**：`→`/`Space` 下一頁、`G` 全覽縮圖格線、`N` 演講者備忘稿與計時器、`L` 切換中／英文版（保留頁碼）、`P` 瀏覽器列印匯出 `16:9` 深色 PDF。

---

## 專案專屬技能（`.agents/skills/`）與目錄結構

### 專案專屬技能清單
- [srt-wording-qa-skill](.agents/skills/srt-wording-qa-skill/SKILL.md)：台美半導體與 IC 設計雙語用語稽核（`zh-TW` / `en-US`、`check_wording.py` 與唯讀審稿員閉環）。
- [audio-readout-qa-skill](.agents/skills/audio-readout-qa-skill/SKILL.md)：中英雙語 TTS 破音字預審、覆寫碰撞檢查、SRT 還原檢查與獨立實聽稽核。
- [image-gen-skill](.agents/skills/image-gen-skill/SKILL.md)：雙後端 AI 生圖（`google-genai` `gemini-nano-banana-3` 優先＋`image-generator` 備援）、16:9 分鏡插畫、透明元件與 YouTube 封面產製／`verify_thumbnail.py` 驗收。
- [video-storyboard-render-qa-skill](.agents/skills/video-storyboard-render-qa-skill/SKILL.md)：TTS 時間軸鎖定分鏡、插圖同步與 TSX 守護檢查（`verify_video_assets.py`）、高潮影格 QA、Windows GPU ANGLE 算圖與雙軌封裝驗收。
- [presentation-deck-skill](.agents/skills/presentation-deck-skill/SKILL.md)：免算圖雙語簡報產製分支，單一 `slides.json` 同步輸出 Plan C 互動網頁簡報（`.html`）與零相依原生可編輯 PowerPoint（`.pptx`），內含 `verify_deck.py` 品質閘門。

### 目錄結構

```text
presentation-video-generate/
├── .agents/skills/
│   ├── srt-wording-qa-skill/              # 台美半導體／IC 設計雙語用語 QA 技能與 check_wording.py
│   ├── audio-readout-qa-skill/            # 雙層語音／破音字 QA 技能與 check_overrides.py
│   ├── image-gen-skill/                   # 雙後端 AI 生圖（Nano Banana 3／image-generator）與 YouTube 封面 QA
│   ├── video-storyboard-render-qa-skill/  # 分鏡與 Windows GPU ANGLE 渲染 QA 技能與 verify_video_assets.py
│   └── presentation-deck-skill/           # 免算圖雙語簡報技能（Plan C 互動 HTML ＋ 可編輯 PPTX）
├── assets/
│   ├── brand/arvinsa-logo-reverse.png     # Arvinsa 角落浮水印標誌
│   ├── illustrations/                     # 16 張深海藍科技風格 PNG 分鏡插畫
│   └── thumbnails/                        # 3 款無字 3D YouTube 封面底圖（thumb_bg_v1..v3.png）
├── docs/
│   ├── project-plan.md                    # 專案目標、七章架構、技術管線與驗收標準
│   ├── status.md                          # 專案進度、已完成版本紀錄與風險追蹤
│   ├── toolchain.md                       # 開發環境、工具版本與常用指令
│   ├── docs-plan.md                       # 文件架構、命名慣例與機密審查規範
│   ├── bilingual-script.md                # 由 scripts/script.json 自動產生的 28 幕雙語審稿腳本
│   └── wording-qa-report.md               # 台美半導體專業用語逐幕稽核報告
├── scripts/
│   ├── script.json                        # 單一來源：7 章 28 幕雙語逐字稿與分鏡規格
│   ├── slides.json                        # 單一來源：雙語報告投影片規格（38 頁含備忘稿與圖解）
│   ├── zh_pronunciation.json              # 81 條中文 TTS 發音修正覆寫與 SRT 原字還原規則
│   ├── en_pronunciation.json              # 4 條英文 TTS 發音修正覆寫與 SRT 原字還原規則
│   ├── validate_script.py                 # Gate 1：腳本驗證、機密過濾與審稿文件產生器
│   ├── build_audio.py                     # Phase 3：Edge TTS 雙語音軌、字幕與 timeline.json 生成器
│   ├── build_en_standalone.py             # Phase 3：純英文獨立音軌、字幕與 timeline_en.json 生成器
│   ├── render_chapters.py                 # Phase 6：分場景 GPU ANGLE 斷點續算算圖器
│   ├── mux_video.py                       # Phase 6：雙音軌＋雙軟字幕 MKV/MP4 封裝器
│   └── mux_video_en.py                    # Phase 6：純英文獨立版 MKV/MP4 封裝器
├── video/                                 # Remotion 4.0（React 18 + TypeScript）動畫專案
└── output/
    ├── ai-driven-chip-design.mkv          # 雙語母片 MKV（5 串流）
    ├── ai-driven-chip-design.mp4          # 雙語母片 MP4（5 串流）
    ├── slides/                            # 雙語互動網頁簡報（_zh/_en.html）與可編輯簡報（_zh/_en.pptx）
    └── youtube/                           # YouTube 獨立單語成品與 1280x720 雙語自訂封面
```

---

## 常用驗證與產製指令速查

> **Windows 環境提醒**：若於新開啟的 PowerShell 找不到 `ffmpeg`/`ffprobe`，請先載入系統與使用者 PATH：  
> `$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")`

```bash
# 1. 全套自動化品質檢查（Gate 1 + Gate 2 + Gate 3 碰撞 + Gate 4 環境 + Gate 5 資產）
python3 scripts/validate_script.py
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py --script scripts/script.json
python3 .agents/skills/audio-readout-qa-skill/scripts/check_overrides.py --mode collisions --overrides scripts/zh_pronunciation.json --script scripts/script.json
python3 .agents/skills/image-gen-skill/scripts/generate_image.py --check-env
python3 .agents/skills/video-storyboard-render-qa-skill/scripts/verify_video_assets.py

# 2. 音訊、字幕與時間軸建置（雙語主版 ／ 純英獨立版）
python3 scripts/build_audio.py --all --tag ai-driven-chip-design --skip-existing
python3 scripts/build_en_standalone.py

# 3. 字幕終端驗收（Gate 3：零外洩＋單調性＋台美專業用語）
python3 .agents/skills/audio-readout-qa-skill/scripts/check_overrides.py --mode srt --overrides scripts/zh_pronunciation.json --srt output/ai-driven-chip-design.zh.srt
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py --zh-srt output/ai-driven-chip-design.zh.srt --en-srt output/ai-driven-chip-design.en.srt

# 4. Remotion 型別檢查、分場景 GPU ANGLE 算圖與封裝（Gate 5 + Gate 6）
cd video && npx tsc --noEmit && cd ..
python3 scripts/render_chapters.py --tag ai-driven-chip-design --chunks-dir output/chunks_v2_full --by-scene --skip-existing --no-bundle --browser auto --concurrency 8 --gl angle
python3 scripts/mux_video.py --tag ai-driven-chip-design

# 5. 純英文獨立版算圖與封裝
python3 scripts/render_chapters.py --tag ai-driven-chip-design-en --composition MainVideoEn --timeline video/src/data/timeline_en.json --chunks-dir output/chunks_v2_en --by-scene --skip-existing --no-bundle --browser auto --concurrency 8 --gl angle
python3 scripts/mux_video_en.py --tag ai-driven-chip-design-en

# 6. YouTube 自訂封面規格驗收（Gate 7：1280x720, <= 2MB）
python3 .agents/skills/image-gen-skill/scripts/verify_thumbnail.py --dir output/youtube --langs zh en

# 7. 免算圖雙語簡報產製與 QA 驗收（互動 HTML5 ＋ 可編輯 PPTX，中英雙語）
python3 .agents/skills/presentation-deck-skill/scripts/build_decks.py --deck scripts/slides.json --output-dir output/slides --verify
python3 .agents/skills/presentation-deck-skill/scripts/verify_deck.py --deck scripts/slides.json --dir output/slides
```

---

## 核心專案文件

- [專案計畫（project-plan.md）](docs/project-plan.md)
- [目前進度與風險（status.md）](docs/status.md)
- [工具鏈與環境說明（toolchain.md）](docs/toolchain.md)
- [專案文件規劃（docs-plan.md）](docs/docs-plan.md)
- [完整中英雙語腳本審稿版（bilingual-script.md）](docs/bilingual-script.md)
- [台美半導體專業用語稽核報告（wording-qa-report.md）](docs/wording-qa-report.md)

---

## 延伸專題專案

- [Reconfigurable INT8-MAC 開源對標與 Timing Tuning 雙集教學系列](projects/reconfigurable-int8-mac/README.md)：基於本專案 7 階段自動化雙語製片管線建置的獨立子專案（上集 Ep.1 開源 NPU 實碼對標＋Timing Tuning 實戰；下集 Ep.2 同製程 ASAP7 實跑對決）。
