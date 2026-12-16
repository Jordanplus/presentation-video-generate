# 平台重整與整合驗證任務清單（Task Lists）

本清單追蹤本次依 **方案 A** 將儲存庫收斂為統一 `projects/` 多專案架構的所有步驟、完成定義（DoD）與驗證紀錄。

---

## Phase 1｜共用平台層建立與檔案遷移（Git 歷史保留）

- [x] **1-1** 建立共用品牌目錄 `shared/brand/` 並放置 `arvinsa-logo-reverse.png`
  - **DoD**：`shared/brand/arvinsa-logo-reverse.png` 存在且位元組數與原始檔案一致（34,513 bytes）。
- [x] **1-2** 遷移作品 2（中山資工演講簡報）至 `projects/nsysu-csie-ai-system-design/`
  - **DoD**：使用 `git mv` 將 `scripts/nsysu-csie-ai-system-design.json` 移至 `projects/nsysu-csie-ai-system-design/scripts/slides.json`、`assets/slides/nsysu/` 移至 `projects/nsysu-csie-ai-system-design/assets/slides/nsysu/`，並複製自備所需之 6 張插畫與品牌 Logo，做到 100% 獨立自給自足。
- [x] **1-3** 遷移作品 1（AI-Driven Chip Design）至 `projects/ai-driven-chip-design/`
  - **DoD**：使用 `git mv` 將原根目錄 `assets/`、`docs/`、`scripts/`、`video/` 完整移入 `projects/ai-driven-chip-design/`；根目錄不再殘留作品專屬 `assets/`、`scripts/`、`video/`。
- [x] **1-4** 補齊作品 3（`reconfigurable-int8-mac` Ep.1）本地品牌資產
  - **DoD**：`projects/reconfigurable-int8-mac/episodes/ep01-ip-and-timing-tuning/assets/brand/arvinsa-logo-reverse.png` 就位，且 `validate_script.py` 支援 `shared/brand/` 備援查找。

---

## Phase 2｜跨專案技能與腳本相容性修訂

- [x] **2-1** 修訂 `.agents/skills/presentation-deck-skill/scripts/verify_deck.py`
  - **DoD**：`load_wording_helpers()` 在 `--root projects/<slug>` 模式下自動回溯載入共用 `.agents/skills/srt-wording-qa-skill/scripts/check_wording.py`；缺少選配 `intro_video` 但有封面 `image` 時降級為 `WARNING` 而非 `ERROR`。
- [x] **2-2** 修訂 `.agents/skills/presentation-deck-skill/scripts/build_web_deck.py`
  - **DoD**：缺席之選配 `intro_video` 印出警告並自動省略 `<video>` 與重播按鈕，以靜態封面圖正常建置 HTML/PDF。
- [x] **2-3** 修訂 `projects/reconfigurable-int8-mac/episodes/ep01-ip-and-timing-tuning/scripts/validate_script.py` 與 `docs/docs-plan.md`
  - **DoD**：`resolve_logo()` 同步支援 `shared/brand/` 查找；`docs-plan.md` 同步反映新共用路徑。

---

## Phase 3｜平台規劃文件與雙層 README 建置

- [x] **3-1** 建立根目錄平台規劃文件 `docs/project-plan.md`、`docs/task-lists.md`、`docs/toolchain.md`
  - **DoD**：涵蓋方案 A 平台架構、新專案版型、QA Gates 1–7 與以 `--root projects/<slug>` 參數化之工具鏈命令。
- [x] **3-2** 建立 `projects/ai-driven-chip-design/README.md` 與 `projects/nsysu-csie-ai-system-design/README.md`
  - **DoD**：每個專案皆有專屬入口文件，清楚列出定位、目錄結構、實作指令與文件索引。
- [x] **3-3** 同步更新根目錄 `README.md`
  - **DoD**：保留 7 階段管線總覽與 QA Gates 表，補齊全部 3 個作品索引表、最新方案 A 目錄樹，並全面更新速查指令路徑。

---

## Phase 4｜全專案端到端 QA 驗證

- [x] **4-1** 驗證 `projects/ai-driven-chip-design`
  - **DoD**：`validate_script.py`、`check_wording.py`（0 ERROR）、`check_overrides.py --mode collisions`（0 collisions）、`verify_video_assets.py --root projects/ai-driven-chip-design`、`build_decks.py --root projects/ai-driven-chip-design --formats html pdf --verify` 全數 PASS。
- [x] **4-2** 驗證 `projects/nsysu-csie-ai-system-design`
  - **DoD**：`check_wording.py --slides`（0 ERROR）與 `build_decks.py --root projects/nsysu-csie-ai-system-design --formats html pdf pptx --verify`（產出 `.html`/`.pdf`/`.pptx` 且 `verify_deck.py` 0 ERROR）全數 PASS。
- [x] **4-3** 驗證 `projects/reconfigurable-int8-mac`（Ep.1）
  - **DoD**：`validate_script.py` 與 `check_wording.py --script`（0 ERROR）全數 PASS。
- [x] **4-4** 檢視 `git status -sb` 並將本清單全數勾選結案
  - **DoD**：工作區無預期外檔案、無追蹤進 Git 之 `output/` 產物。
