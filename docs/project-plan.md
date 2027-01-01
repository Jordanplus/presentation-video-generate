# 平台架構計畫書（Platform Project Plan — 方案 A 多專案工作區）

## 1. 專案定位與架構目標

本儲存庫（`presentation-video-generate`）為一套**共用技術教學影片與雙語簡報產製平台（Monorepo）**，核心目標是將經過實戰驗證的「七階段雙語製片與品質保證（QA）閉環管線」、六套專屬技能（`.agents/skills/`）與可重複使用的影片範本（`templates/video/`）集中管理，並將使用者的作品隔離於本機的 `projects/`（Git 忽略）。

### 選定架構：平台共用層 ＋ 本機作品工作區（`projects/` 不進 Git）
- **平台共用層（根目錄，進 Git 版控）**：
  - `.agents/skills/`：全平台共用之 6 套專業技能（故事連貫檢查、用語 QA、TTS 實聽 QA、AI 生圖與封面 QA、Remotion 分鏡與算圖 QA、雙語互動簡報與 PPTX 產製）。
  - `templates/video/`：可重複使用的雙語影片專案範本（含 `qa.json`、腳本驗證、Edge TTS 配音、Whisper 語音比對與 Remotion 4.0 骨架）。
  - `shared/brand/`：跨專案共用品牌識別資產（`arvinsa-logo-reverse.png`，供選用）。
  - `docs/`：平台級架構規劃、任務追蹤與共用工具鏈文件（本文件、`task-lists.md`、`toolchain.md`）。
  - `README.md`：全平台總控入口、7 階段流程圖與 QA Gates 總表。
- **作品工作區（`projects/<slug>/`，Git 忽略）**：
  - 所有個人影片、簡報或系列企劃一律放於本機 `projects/<slug>/`，各自擁有獨立且自給自足的 `assets/`、`scripts/`、`docs/`、`video/`（若為影片專案）與 `output/`。

---

## 2. 範圍邊界與公開技術規範

1. **公開內容紅線（0 機密字詞、無 HLS）**：所有納入本平台之專案均須遵守公開技術揭露邊界，嚴禁出現未公開客戶名稱、募資估值數據或 `HLS` / `High-Level Synthesis` / `高層合成` 字樣，並由 `validate_script.py` 與 `verify_deck.py` 強制把關。
2. **單一事實來源（SSOT）**：
   - 影片專案以 `projects/<slug>/scripts/script.json`（或各集數 `episodes/<ep>/scripts/script.json`）為唯一來源。
   - 簡報專案以 `projects/<slug>/scripts/slides.json` 為唯一來源。
3. **不重複跨專案耦合**：簡報或影片專案所需插畫與 Logo 一律自備於專案自身 `assets/` 下（必要時自 `shared/brand/` 複製），確保單一專案可獨立編譯、封存或複製而不斷圖。

---

## 3. 新專案建置規範（Convention over Configuration）

依交付型態區分三種標準目錄版型：

| 專案類型 | 標準目錄配置 | 範本／建立方式 |
| :--- | :--- | :--- |
| **單集／多集雙語影片** | `projects/<slug>/{README.md, qa.json, episodes/<ep>/, scripts/, video/, output/}` | `cp -r templates/video projects/<slug>`（見 [templates/video/README.md](../templates/video/README.md)） |
| **獨立雙語演講簡報** | `projects/<slug>/{README.md, qa.json, scripts/slides.json, assets/, output/slides/}` | 參考 `README.md` 建立 `qa.json` 與 `slides.json` |

---

## 4. 品質驗收閘門（QA Gates 1–7）

所有作品依循根目錄 [README.md](../README.md) 所定義之標準閉環：
- **Gate 1**：`validate_script.py`（0 禁詞、中英時長比 `<= 1.35x`）。
- **Gate 2**：`srt-wording-qa-skill`（`check_wording.py` 支援 `--script` / `--slides` / `--zh-srt`＋雙語唯讀審稿員、`ZH099` 零簡體字）。
- **Gate 3**：`audio-readout-qa-skill`（覆寫 `0` 碰撞、分章 MP3 獨立實聽、SRT 零外洩）。
- **Gate 4**：`image-gen-skill`（雙後端 AI 生圖、`0` 殘字、`assets/` 與 `video/public/assets/` 同步）。
- **Gate 5**：`video-storyboard-render-qa-skill`（`tsc --noEmit`、`verify_video_assets.py --root projects/<slug>`、高潮影格開圖 QA）或 `presentation-deck-skill`（`verify_deck.py --root projects/<slug>`）。
- **Gate 6**：分場景 GPU ANGLE 算圖與 `ffprobe` 5 串流／時長驗證。
- **Gate 7**：YouTube `1280×720` `<= 2MB` 雙語封面紅線驗收（`verify_thumbnail.py`）。

---

## 5. 重整里程碑與風險對策

### 里程碑
- **M1（目錄結構收斂）**：將平台共用層與個人作品分離，個人作品統一置於本機 `projects/`（`.gitignore` 排除）。
- **M2（技能相容修正）**：確保 `presentation-deck-skill` 在 `--root projects/<slug>` 模式下能正確載入根目錄 `srt-wording-qa-skill` 規則，且選配 `intro_video` 缺檔時自動降級靜態封面。
- **M3（範本與品質閘門）**：抽出可重複使用的 `templates/video/` 範本，並以 `scripts/qa_gate.py` 與 `scripts/test_qa_gate.py` 把關交付流程。

### 已知風險與對策
1. **本機作品不進 Git**：
   - *狀況*：`projects/` 已被 `.gitignore` 排除，克隆此儲存庫的使用者只會拿到共用平台與範本，需自行在 `projects/<slug>/` 建立作品。
   - *對策*：於 `templates/video/` 提供完整的雙語影片專案範本與說明文件；投影片專案可直接依 `README.md` 規範建立 `qa.json` 與 `slides.json`。
2. **簡報選配開場影片（`intro_video`）可能缺檔**：
   - *狀況*：部分簡報可能引用未進版控的 `intro_video` 檔案。
   - *對策*：`build_web_deck.py` 與 `verify_deck.py` 在偵測到 `intro_video` 檔案不存在且具備有效封面圖 `image` 時，改發 `WARN` 並優雅降級為靜態封面渲染，不中斷建置。
