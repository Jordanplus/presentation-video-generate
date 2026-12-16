# 專案文件規劃（Documentation Architecture Plan）

## 1. 文件架構與單一來源原則

本專案採用「**文件先行（Docs-First）＋ 單一腳本來源（Single Source of Truth）**」的管理方式，確保技術論述、雙語口述腳本、分鏡規格與產出成片始終保持一致：

| 檔案路徑 | 定位 | 維護者／更新方式 |
| :--- | :--- | :--- |
| `README.md` | 專案入口簡介、選定方案（`B+3+I`）、目錄與快速指令 | 隨階段切換手動更新 |
| `docs/project-plan.md` | 專案目標、七章架構、技術管線、里程碑與驗收標準 | 架構或範疇調整時同步更新 |
| `docs/status.md` | 即時進度表、目前卡點與風險緩解狀態 | 每次完成里程碑即更新 |
| `docs/toolchain.md` | 系統環境、已驗證工具版本與常用命令 | 新增或升級工具後立即補記實測版本 |
| `docs/docs-plan.md` | 文件架構規範、命名慣例與公開內容審查紀律 | 本文件 |
| `scripts/script.json` | **雙語腳本與視覺規格的唯一事實來源（SSOT）** | 手動或結構化編輯，修改後必跑驗證 |
| `docs/bilingual-script.md` | 供人類閱讀與審核的雙語逐字稿文件 | **由 `scripts/validate_script.py` 自動生成，勿手動單獨修改** |

## 2. 命名慣例與語言策略

- **文件檔案命名**：`docs/` 目錄下所有 Markdown 文件一律採用英文小寫與連字號（kebab-case），例如 `project-plan.md`、`bilingual-script.md`。
- **程式碼與資料識別字**：Python / TypeScript 腳本、JSON Key、場景 ID（如 `ch02_s01`）及程式註解一律使用標準英文（Standard English）。
- **對外說明與文件內文**：除技術專有名詞（如 `RTL`, `SystemC/TLM`, `Unified UVM`, `Ed25519`, `PMP`, `X-Tracing`）可保留英文外，所有文件與對話說明皆使用**繁體中文（台灣用語習慣）**。

## 3. 公開內容與機密審查紀律

由於本影片屬於「公開技術教學（Option 2）」，每次修改 `scripts/script.json` 後，必須執行 `python scripts/validate_script.py`，確認以下事項皆為零違規：
1. **禁止出現任何投資／募資／估值／股權資訊**。
2. **禁止出現未公開客戶名稱、合約金額、特定投片日期或合作夥伴 NDA 細節**。
3. **技術路線對齊**：嚴格符合最新研發方向（移除 HLS，改以確定式 LLM RTL 生成為核心；完整呈現 Pre-RTL 虛擬平台、早期 TrustZone/Secure Boot、AI 波形除錯與人機協作主軸）。
