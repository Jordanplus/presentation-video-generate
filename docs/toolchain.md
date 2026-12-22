# 平台共用工具鏈與標準作業指令（Toolchain）

本文件彙整全平台共用之系統需求、軟體套件與各階段標準執行指令。所有共用技能皆位於根目錄 `.agents/skills/`，並透過 `--root projects/<slug>` 指定目標專案目錄執行。

---

## 1. 核心環境與軟體需求

| 類別 | 工具／引擎 | 用途 | 備註 |
| :--- | :--- | :--- | :--- |
| **Python 環境** | Python 3.10+、`edge-tts` | 腳本驗證、用語/發音 QA、Edge TTS 配音、簡報 HTML/PDF/PPTX 建置 | 多集子專案（如 `reconfigurable-int8-mac`）可於專案內建置獨立 `.venv/` |
| **前端動畫引擎** | Node.js LTS、Remotion 4.0（React 18 + TypeScript） | 程式化分鏡與雙語字幕時間軸算圖 | 各影片專案擁有獨立 `video/package.json` |
| **影音處理** | `ffmpeg` / `ffprobe` | 音軌串接、靜音補齊、`H.264` 封裝與串流/畫格檢驗 | Windows 新開終端機若找不到指令需重新載入 PATH |
| **PDF 匯出瀏覽器** | Google Chrome / Chromium / Edge（Headless） | `presentation-deck-skill` 匯出 `16:9` 深色簡報 PDF | macOS 自動偵測 `/Applications/Google Chrome.app` |
| **AI 生圖雙後端** | `google-genai`（`gemini-nano-banana-3`）或 `image-generator` Subagent | 16:9 分鏡插畫、透明元件與無字 3D 封面底圖 | 透過 `generate_image.py --check-env` 偵測可用路徑 |
| **TTS 語音合成** | Edge TTS（`en-US-BrianMultilingualNeural`） | 中／英雙語同人聲配音 | 搭配雙層發音覆寫檔保護 `.srt` 正確性 |

---

## 2. 跨專案共用技能指令（以 `PROJECT=projects/<slug>` 帶入）

### 全部關卡｜查看還缺哪些檢查（`scripts/qa_gate.py`）
```bash
python3 scripts/qa_gate.py status <slug>/<unit>
```
說明見 [README.md](../README.md) 的「檢查沒做完就不能出片」。

### Gate 1｜單一腳本驗證與審稿稿生成
```bash
python3 projects/<slug>/scripts/validate_script.py
```

### Gate 2｜台美半導體用語靜態掃描（`srt-wording-qa-skill`）
```bash
# 影片腳本
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py \
  --script projects/<slug>/scripts/script.json

# 簡報腳本（支援 ZH099 零簡體字門檻）
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py \
  --slides projects/<slug>/scripts/slides.json
```

### Gate 3｜破音字覆寫碰撞與 SRT 終端檢查（`audio-readout-qa-skill`）
```bash
python3 .agents/skills/audio-readout-qa-skill/scripts/check_overrides.py \
  --mode collisions \
  --overrides projects/<slug>/scripts/zh_pronunciation.json \
  --script projects/<slug>/scripts/script.json

python3 .agents/skills/audio-readout-qa-skill/scripts/check_overrides.py \
  --mode srt \
  --overrides projects/<slug>/scripts/zh_pronunciation.json \
  --srt projects/<slug>/output/<tag>.zh.srt
```

### Gate 4｜AI 生圖環境檢查與封面規格驗收（`image-gen-skill`）
```bash
python3 .agents/skills/image-gen-skill/scripts/generate_image.py --check-env

python3 .agents/skills/image-gen-skill/scripts/verify_thumbnail.py \
  --dir projects/<slug>/output/youtube --langs zh en
```

### Gate 5–6｜Remotion 資產守護與型別檢查（`video-storyboard-render-qa-skill`）
```bash
python3 .agents/skills/video-storyboard-render-qa-skill/scripts/verify_video_assets.py \
  --root projects/<slug>

cd projects/<slug>/video && npx tsc --noEmit && cd ../../..
```

### 簡報分流｜免算圖雙語 HTML5 ＋ PDF ＋ PPTX 建置與 QA（`presentation-deck-skill`）
```bash
# 一鍵建置並自動執行 verify_deck.py 驗收
python3 .agents/skills/presentation-deck-skill/scripts/build_decks.py \
  --root projects/<slug> \
  --formats html pdf pptx \
  --verify
```
- **備援模式**：若未安裝 Chrome 無法產 PDF，可改用 `--formats html pptx`；若無需 PPTX 可使用 `--formats html pdf`。
- **選配開場影片（`intro_video`）**：若專案 `slides.json` 宣告了未進 Git 的 `intro_video`，在缺檔環境下 `build_web_deck.py` 與 `verify_deck.py` 會自動發警告並退回靜態封面圖，確保跨機建置不中斷。
