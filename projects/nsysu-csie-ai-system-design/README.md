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
