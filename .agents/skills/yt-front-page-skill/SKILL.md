---
name: yt-front-page-skill
description: >-
  Use this skill when a video is finalized and ready for YouTube upload to design,
  render, and QA high-CTR 1280x720 (<2MB) custom thumbnails (zh/en) using text-free
  3D AI backgrounds, precision Remotion/HTML typography overlays, 3-candidate
  selection or mix-and-match, and automated format/size verification.
---

# YouTube Front Page Skill (`yt-front-page-skill`)

本技能規範影片定案準備上架 YouTube 時的**高點擊率封面企劃、無字 3D 底圖生成、程式精準疊字與雙語成圖 QA 驗收**流程，與 `.agents/skills/audio-readout-qa-skill/SKILL.md`、`.agents/skills/video-storyboard-render-qa-skill/SKILL.md` 串接為完整製片管線。

---

## Stage 1：對標分析與方向確認（Plan & Confirm First）

1. **解析影片主軸與參考對象**：讀取專案腳本或摘要；若使用者提供參考 YouTube 連結，先抓取標題／縮圖並以視覺檢視其排版階層與視覺焦點。
2. **提出企劃與白話優缺點**：整理以下 4 項設計決策（每項附白話優缺點，待使用者確認方向後再動工）：
   - **技術方案**：預設「AI 生成無字 3D 底圖 ＋ Remotion `<Still>`（或跨專案 HTML/Playwright）精準疊字與圖解」，確保中文極粗字 100% 銳利無錯字且可中／英雙版共用底圖。
   - **視覺配色**：深海暗底 × 電光青＋亮橘金雙撞色（或依該支影片主題微調）。
   - **文案階層**：「頂部窄版系列標頭 ＋ 左上斜切主題徽章 ＋ 3 行超大痛點主標 ＋ 左下深紅重點膠囊 ＋ 右側 3D 視覺故事」。
   - **交付範圍**：單語或中／英雙語同步交付。

---

## Stage 2：無字 3D 底圖 × 精準疊字（3 選 1 或混搭）

1. **平行生成 3 款純無字 16:9 3D 底圖**：
   - 呼叫 `image-generator` 平行產出 3 種不同構圖風格（Prompt 範本見 [design-and-qa-checklist.md](./references/design-and-qa-checklist.md)）：
     - **V1 架構圖解底座流**：右下 3D 磨砂玻璃底座＋上方暗區光柱，供疊加節點與終端圖解。
     - **V2 電影級 AI 水晶核心流**：3/4 視角透明 3D 晶片＋內部神經光絲，大氣吸睛。
     - **V3 3D 光橋變革流**：由下而上從暖金晶片底座經電光青全像電路層直通上方 AI 光球。
   - **強制目視驗收**：逐張檢視底圖，確認**左半 ~52% 深暗乾淨、右半 ~48% 3D 主體突出、全圖完全無文字／字母／數字／Logo**；任一張有殘字即單獨重抽。通過後存至 `assets/thumbnails/thumb_bg_v*.png` 並同步至 `video/public/assets/thumbnails/`。
2. **程式精準疊字產出 3 張候選封面**：
   - **Remotion 專案（預設）**：於 `video/src/components/YouTubeThumbnail.tsx` 與 `video/src/Root.tsx` 建立 `1280×720` `<Still>`（嚴禁使用 CSS `backdropFilter`），執行 `npx.cmd tsc --noEmit` 與 `npx.cmd remotion still src/index.ts <StillId> <out.png> --gl angle` 輸出至 `output/youtube/candidates/`。
   - **非 Remotion 專案（備援）**：改用 [design-and-qa-checklist.md](./references/design-and-qa-checklist.md) 的 HTML/Playwright 無頭截圖或 Pillow 路線疊字。
   - 逐張目視預覽無誤後，提供可點擊圖檔連結讓使用者從 3 張挑選（或指定混搭，例如「V1 文案圖解 ＋ V3 底圖」）。

---

## Stage 3：定案混搭、中／英雙語成圖與強制目視 QA

1. **合成定案版並輸出雙格式**：
   - 依使用者選定版本／混搭方案產出 `output/youtube/thumbnail_zh.png`（及純英版 `thumbnail_en.png`，依影片語系）。
   - 使用 `ffmpeg` 轉出符合 YouTube 上傳規範的高品質 JPG（`< 2MB`）：
     ```powershell
     ffmpeg -y -i output/youtube/thumbnail_zh.png -q:v 2 -frames:v 1 output/youtube/thumbnail_zh.jpg
     ```
2. **強制逐張開圖覆驗**：打開最終 `.png` 實際檢查以下 5 項紅線（任一失敗立即調整座標／字級重出並覆驗）：
   - 中文極粗字重正確渲染（Windows `NotoSansTC-VF` 必設 `fontVariationSettings: '"wght" 900'`）。
   - 3 行主標每行獨立不自動換行（必設 `whiteSpace: "nowrap"`）、無裁切、不侵入右側圖表。
   - 漸層主標字改用 `filter: drop-shadow(...)`（禁搭 `textShadow` 防破圖）。
   - 品牌 Logo、圖示與底圖焦點精準對齊且無錯字。
   - **右下角 YouTube 片長標籤安全區（`x > 1070, y > 625`）完全淨空**，無關鍵文字或按鈕。

---

## Stage 4：自動化規格檢核與文件同步

1. 執行自動化檢核腳本確認解析度（`1280×720` / 16:9）、檔案簽章與 `< 2MB` 上限：
   ```powershell
   python .agents/skills/yt-front-page-skill/scripts/verify_thumbnail.py --dir output/youtube --langs zh en
   ```
   （若僅單語影片可傳 `--langs zh` 或 `--files <path>`）。
2. 若屬既有專案影片管線，亦執行 `python .agents/skills/video-storyboard-render-qa-skill/scripts/verify_video_assets.py` 確認無破壞既定資產。
3. 更新 `docs/status.md` 記錄封面交付路徑與檔案大小，並以繁體中文附上可點擊檔案連結回報使用者。

---

## 參考資料與附帶工具

- **構圖規範、3 風格 Prompt 範本、踩雷清單與跨專案備援**：[design-and-qa-checklist.md](./references/design-and-qa-checklist.md)
- **YouTube 縮圖解析度與 2MB 上限檢核腳本**：[verify_thumbnail.py](./scripts/verify_thumbnail.py)
