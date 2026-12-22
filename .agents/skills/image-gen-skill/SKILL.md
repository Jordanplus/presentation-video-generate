---
name: image-gen-skill
description: >-
  Use this skill for all AI image generation in the video pipeline—scene editorial
  illustrations (16:9 dark-tech), transparent-background graphic assets, and finalized
  YouTube custom thumbnails (1280x720 <2MB, zh/en)—supporting dual-backend generation
  (Google GenAI SDK `gemini-nano-banana-3` with automatic fallback to Antigravity's
  built-in `image-generator` subagent), Remotion/HTML typography overlays, visual QA,
  and automated asset/thumbnail verification.
---

# Image Generation & Thumbnail QA Skill（`image-gen-skill`）

本技能整合原 `yt-front-page-skill` 與專案分鏡情境插畫／透明元件產製流程，統一規範**雙後端 AI 生圖（Nano Banana 3 API 優先 ＋ Antigravity `image-generator` 備援）、YouTube 高點擊率封面（`1280×720` `< 2MB`）、16:9 深海藍分鏡插畫、透明底元件與成圖 QA 驗收**。

---

> **檢查紀錄**：影片或投影片用到的圖片、YouTube 封面，都要由沒有參與製圖的審稿員逐張看過。用 `python3 scripts/qa_gate.py template <專案>/<單元> images.<zh|en>`（封面是 `cover.<zh|en>`） 產生審查表，由審稿員自己逐張填寫；審稿員除了這份審查表，不改任何檔案。沒有這份紀錄，出片腳本會停下來（見根目錄 `README.md` 的「檢查沒做完就不能出片」）。

## 雙後端自適應架構（Dual-Backend Architecture）

執行生圖前，先檢查目前環境可用的生圖後端：
```bash
python3 .agents/skills/image-gen-skill/scripts/generate_image.py --check-env
```

1. **`api` 後端（首選精準控管：`google-genai` SDK + `gemini-nano-banana-3`）**
   - 採用現代 **`google-genai`** SDK（嚴禁使用已棄用之 `google-generativeai`）呼叫旗艦模型 **`gemini-nano-banana-3`**，支援 `1K` / `2K` / `4K` / `8K` 解析度、原生透明背景（`--transparent`，`v1beta`）與失敗自動降級（`gemini-3-pro-image` → `gemini-nano-banana-2.1`）。
   - **如何以 Google 訂閱額度啟用**：
     - 消費版 Google AI Pro / Ultra 訂閱可於 **Google AI Studio (`ai.google.dev`)** 領取每月 Developer / Cloud Promotional Credits，綁定帳單後產生 **`GEMINI_API_KEY`**。
     - 或於 Google Cloud 專案執行 `gcloud auth application-default login` 並設定 `GOOGLE_GENAI_USE_VERTEXAI=true` 與 `GOOGLE_CLOUD_PROJECT=<PROJECT_ID>`。
     - 安裝套件：`python3 -m pip install -U google-genai`。
2. **`subagent` 後端（零設定備援：Antigravity 內建 `image-generator`）**
   - 當本機尚未設定 `GEMINI_API_KEY`／Vertex AI 或未安裝 `google-genai` 時（`--check-env` 回報 `RECOMMENDED_BACKEND=subagent`），**自動退回呼叫 Antigravity 內建 `image-generator` Subagent** 平行產圖，直接走既有訂閱額度，不中斷作業。
   - 注意：`subagent` 後端無法由 Python CLI 強制指定 `gemini-nano-banana-3` 原生 RGBA 透明層；如需透明貼圖應使用高對比純黑底再進行後製去背，或切換至 `api` 後端。

---

## Mode A｜YouTube 高點擊率封面產製（`1280×720`，`< 2MB`）

完整承接原 `yt-front-page-skill` 四階段流程：

### Stage 1｜對標分析與方向確認（Plan & Confirm First）
1. **解析影片主軸與參考對象**：讀取專案腳本或摘要；若使用者提供參考 YouTube 連結，先抓取標題／縮圖並目視檢視其排版階層與視覺焦點。
2. **提出企劃與白話優缺點**（待使用者確認後再動工）：
   - **技術方案**：預設「AI 生成無字 3D 底圖 ＋ Remotion `<Still>`（或跨專案 HTML/Playwright）精準疊字與圖解」，確保中文極粗字 100% 銳利無錯字且可中／英雙版共用底圖。
   - **視覺配色**：深海暗底 × 電光青＋亮橘金雙撞色（或依影片主題微調）。
   - **文案階層**：「頂部窄版系列標頭 ＋ 左上斜切主題徽章 ＋ 3 行超大痛點主標 ＋ 左下深紅重點膠囊 ＋ 右側 3D 視覺故事」。
   - **交付範圍**：單語或中／英雙語同步交付。

### Stage 2｜無字 3D 底圖 × 精準疊字（3 選 1 或混搭）
1. **平行生成 3 款純無字 16:9 3D 底圖**（Prompt 範本見 [design-and-qa-checklist.md](./references/design-and-qa-checklist.md)）：
   - **V1 架構圖解底座流**／**V2 電影級 AI 水晶核心流**／**V3 3D 光橋變革流**。
   - 若為 `api` 後端，平行執行 3 次 `generate_image.py --aspect-ratio 16:9 --resolution 2K --sync-public video/public/assets/thumbnails`；若為 `subagent` 後端，平行呼叫 3 個 `image-generator`。
   - **強制目視驗收**：逐張檢視底圖，確認**左半 ~52% 深暗乾淨、右半 ~48% 3D 主體突出、全圖完全無文字／字母／數字／Logo**；任一張有殘字即單獨重抽。存至 `assets/thumbnails/thumb_bg_v*.png` 並同步至 `video/public/assets/thumbnails/`。
2. **程式精準疊字產出 3 張候選封面**：
   - **Remotion 專案（預設）**：於 `video/src/components/YouTubeThumbnail.tsx` 與 `video/src/Root.tsx` 建立 `1280×720` `<Still>`（嚴禁 CSS `backdropFilter`），執行 `npx tsc --noEmit`（Windows 下用 `npx.cmd`）與 `remotion still src/index.ts <StillId> <out.png> --gl angle` 輸出至 `output/youtube/candidates/`。
   - **非 Remotion 專案（備援）**：依 [design-and-qa-checklist.md](./references/design-and-qa-checklist.md) 使用 HTML/Playwright 無頭截圖或 Pillow 疊字。
   - 逐張目視預覽無誤後，提供可點擊圖檔連結讓使用者 3 選 1 或指定混搭。

### Stage 3｜定案混搭、雙語成圖與強制目視 QA
1. 依選定方案輸出 `output/youtube/thumbnail_zh.png`（及純英版 `thumbnail_en.png`），並用 `ffmpeg` 轉出高品質 JPG（`< 2MB`）：
   ```bash
   ffmpeg -y -i output/youtube/thumbnail_zh.png -q:v 2 -frames:v 1 output/youtube/thumbnail_zh.jpg
   ```
2. **強制逐張開圖覆驗 5 項紅線**：
   - 中文極粗字重正確渲染（Windows `NotoSansTC-VF` 必設 `fontVariationSettings: '"wght" 900'`）。
   - 3 行主標每行獨立不換行（必設 `whiteSpace: "nowrap"`）、無裁切、不侵入右側圖表。
   - 漸層主標字改用 `filter: drop-shadow(...)`（禁搭 `textShadow` 防破圖）。
   - 品牌 Logo、圖示與底圖焦點對齊且無錯字。
   - **右下角 YouTube 片長標籤安全區（`x > 1070, y > 625`）完全淨空**。

### Stage 4｜自動化規格檢核與文件同步
```bash
python3 .agents/skills/image-gen-skill/scripts/verify_thumbnail.py --dir output/youtube --langs zh en
python3 .agents/skills/video-storyboard-render-qa-skill/scripts/verify_video_assets.py
```
確認通過後更新 `docs/status.md` 並附上可點擊檔案連結回報使用者。

---

## Mode B｜分鏡情境插畫（16:9 Scene Editorial Illustrations）

1. 從 `scripts/script.json` 擷取 `visual_type` 為 `ai_illustration` 或 `hybrid` 場景的 `illustration_prompt`。
2. 確認提示詞包含深海藍基調（`#0B1020`）、Remotion 疊字留白區及 `strictly no text` 負向約束。
3. 透過 `generate_image.py`（`--sync-public video/public/assets/illustrations`）或 `image-generator` 產出至 `assets/illustrations/<scene_id>.png` 並同步至 `video/public/assets/illustrations/`。
4. 逐張開圖目視確認無殘字與構圖正確後，執行：
   ```bash
   python3 .agents/skills/video-storyboard-render-qa-skill/scripts/verify_video_assets.py
   ```

---

## Mode C｜透明底視覺元件與圖示（Nano Banana 3 Native Alpha）

當簡報動畫或圖卡需要可獨立移動、無矩形邊框的 3D 圖示／晶片零件時：
```bash
python3 .agents/skills/image-gen-skill/scripts/generate_image.py \
  --prompt "Isometric glowing translucent silicon chiplet icon, electric cyan rim light" \
  --output assets/elements/chiplet_icon.png \
  --model gemini-nano-banana-3 \
  --transparent \
  --resolution 2K
```
- `--transparent` 會自動啟用 `v1beta` 與原生透明背景設定；產出後須以 `read_file` 或 Pillow 檢查 RGBA Alpha 通道邊緣是否乾淨無白邊。

---

## 參考資料與附帶工具

- **Nano Banana 3 設定、3 風格封面 Prompt、分鏡插畫規範與踩雷清單**：[design-and-qa-checklist.md](./references/design-and-qa-checklist.md)
- **雙後端環境偵測與 Nano Banana 3 生圖 CLI**：[generate_image.py](./scripts/generate_image.py)
- **YouTube 縮圖解析度與 2MB 上限檢核腳本**：[verify_thumbnail.py](./scripts/verify_thumbnail.py)
