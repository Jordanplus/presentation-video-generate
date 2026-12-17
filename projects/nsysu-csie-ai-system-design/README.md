# NSYSU CSIE Keynote｜AI 時代，資訊工程已經不需要了嗎？

本專案為國立中山大學資訊工程學系暨研究所（NSYSU CSIE）20 分鐘專題演講之**雙語互動簡報（Plan C HTML5 ＋ 16:9 深色 PDF ＋ 原生可編輯 PPTX）**，共 17 頁完整涵蓋「AI 時代資工價值升維 → AI-Driven ESL to Chip 工業實踐 → 應用導向 System-of-Systems 跨系統架構 → 資工學習指南」。

- **公開技術邊界**：嚴守 `0 機密字詞、無 HLS` 與 `ZH099` 零簡體字門檻；全簡報資源（品牌 Logo、專屬演講插畫、音訊檔與借用之 6 張架構插畫）皆已收斂至專案自身 `assets/` 下，做到 **100% 獨立自給自足**。
- **選配開場影片降級機制**：封面頁 `s01_cover` 宣告選配空拍片段 `output/slides/nsysu-sizihwan-intro.mp4`（屬 Git 忽略之本地產出）。當跨機環境未放置該 `.mp4` 時，`build_web_deck.py` 與 `verify_deck.py` 會自動輸出警告並優雅降級為靜態實景封面圖 `assets/slides/nsysu/intro_nsysu_real_cover.png`，不影響 HTML／PDF／PPTX 產製與驗證。

---

## 目錄結構

```text
projects/nsysu-csie-ai-system-design/
├── README.md                              # 本文件：演講簡報入口與建置指令
├── scripts/
│   └── slides.json                        # 簡報 SSOT：16 頁雙語內容、圖解規格與講者備忘稿
├── assets/
│   ├── brand/arvinsa-logo-reverse.png     # Arvinsa 品牌標誌
│   ├── illustrations/                     # 自備之 6 張晶片／系統概念插畫（由主專案複製獨立）
│   └── slides/nsysu/                      # 中山校園實景、演講專屬圖卡與結尾引句音檔（.mp3）
└── output/slides/                         # 建置產出：nsysu-csie-ai-system-design_{zh,en}.{html,pdf,pptx}（Git 忽略）
```

---

## 常用驗證與建置指令（於儲存庫根目錄執行）

```bash
# 1. 簡報雙語用語與零簡體字（ZH099）掃描
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py \
  --slides projects/nsysu-csie-ai-system-design/scripts/slides.json

# 2. 一鍵建置中／英雙語 HTML5 + PDF + PPTX 並執行 verify_deck.py 全檢
python3 .agents/skills/presentation-deck-skill/scripts/build_decks.py \
  --root projects/nsysu-csie-ai-system-design \
  --formats html pdf pptx \
  --verify
```

- **互動網頁快捷鍵**：`→` / `Space` 下一頁、`G` 全覽縮圖格線、`N` 演講者備忘稿與計時器、`L` 切換中／英文版（保留目前頁碼）、`P` 列印匯出 `16:9` 深色 PDF。

---

## 雙語口述教學影片（中文版、英文版各一支獨立成片）

影片直接重用簡報本身：每一頁的 HTML／CSS／SVG 由 `build_web_deck.py` 產生，Remotion 依旁白逐格控制「逐步出現的段落」與 CSS 動畫進度，所以影片畫面永遠和簡報一致。旁白 = `slides.json` 的講者備忘稿（去掉「（下一步）」標記），段落出現時機與動畫對齊寫在 `scripts/video_cues.json`（以旁白中的錨點句定位，對到 Edge TTS 逐詞時間點）。

| 檔案 | 用途 |
| :--- | :--- |
| `scripts/export_deck_for_video.py` | 匯出每頁 HTML＋CSS 到 `video/src/data/deck_{zh,en}.json`，並把用到的素材複製到 `video/public/`（Git 忽略） |
| `scripts/video_cues.json` | 影片專用編排：每頁段落在哪句話出現、長動畫時間軸對齊、Stay Hungry 原音插入點 |
| `scripts/build_video_script.py` | `slides.json` ＋ `video_cues.json` → `scripts/script.json`（錨點找不到或段落漏掉會直接報錯） |
| `scripts/validate_script.py` | Gate 1：禁詞、欄位、場景順序與 `slides.json` 一致 |
| `scripts/{zh,en}_pronunciation.json` | TTS 發音覆寫（只影響配音；字幕直接取原文，替換字不會外洩） |
| `scripts/build_audio.py` | Edge TTS 配音、逐詞時間點、SRT、`video/src/data/timeline_{zh,en}.json` |
| `scripts/render_chapters.py`／`mux_standalone.py` | 逐場景算圖（可斷點續算）與 MKV／MP4＋軟字幕封裝 |
| `video/` | Remotion 4.0 專案（`MainVideoZh`、`MainVideoEn`、`ThumbFinalZh/En` 封面） |

```bash
# 於本專案目錄執行；配音需專案虛擬環境（uv venv --python 3.13 .venv && uv pip install --python .venv/bin/python edge-tts）
python3 scripts/export_deck_for_video.py
python3 scripts/build_video_script.py && python3 scripts/validate_script.py
python3 ../../.agents/skills/srt-wording-qa-skill/scripts/check_wording.py --script scripts/script.json
python3 ../../.agents/skills/audio-readout-qa-skill/scripts/check_overrides.py --mode collisions \
  --script scripts/script.json --overrides scripts/zh_pronunciation.json
.venv/bin/python scripts/build_audio.py --skip-existing
(cd video && npm install && npx tsc --noEmit && npx remotion bundle src/index.ts)
python3 scripts/render_chapters.py --tag nsysu-csie-ai-system-design_zh --composition MainVideoZh \
  --timeline video/src/data/timeline_zh.json --chunks-dir output/video/chunks_zh --by-scene --skip-existing --no-bundle
python3 scripts/render_chapters.py --tag nsysu-csie-ai-system-design_en --composition MainVideoEn \
  --timeline video/src/data/timeline_en.json --chunks-dir output/video/chunks_en --by-scene --skip-existing --no-bundle
python3 scripts/mux_standalone.py --tag nsysu-csie-ai-system-design
```

- **成品**：`output/video/youtube/nsysu-csie-ai-system-design_{zh,en}.mp4`（＋同名 `.srt`、`thumbnail_{zh,en}.jpg`），封存版 `output/video/*.mkv`。
- **改了 `slides.json` 之後**：重跑上面整串即可；`--skip-existing` 只會重新合成文字有變的配音段落，算圖則只重算長度有變的場景（若總長改變，建議刪掉 `output/video/chunks_*` 全部重算，頂端進度條才會一致）。
- **配音稽核**：本專案以 whisper（`mlx-whisper`）把配音轉回文字與原稿比對，取代人工實聽；英文字母 L 在中文語境會被念成「歐」，因此 L1/L2/L3 一律以 `Level 1/2/3` 發音（見 `zh_pronunciation.json` 註記）。
- **YouTube 封面**：`video` 的 `ThumbFinalZh/En`（`npx remotion still src/index.ts ThumbFinalZh ../output/video/youtube/thumbnail_zh.png`），底圖 `assets/thumbnails/thumb_bg_v3.png` 以本機 `~/Gemini/Image-gen` 的 FLUX.2-klein-4B（Apache-2.0，可商用；q4、6 步、guidance 1.0、seed 7）依 `image-gen-skill/references/design-and-qa-checklist.md` 第 3 節 V3 提示詞生成，無任何文字；驗收用 `verify_thumbnail.py --dir output/video/youtube --langs zh en`。
