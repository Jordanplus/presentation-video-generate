# 文件規劃與單一事實來源規範（Docs Plan）

> 本文件定義 `reconfigurable-int8-mac` 雙集系列的文件架構、資料流向、數字口徑紅線與版控規範，確保後續研究報告、雙語腳本、Remotion 圖表與兩集影片不會出現數據打架或機密外洩。

---

## 1. 文件地圖與單一事實來源（SSOT）依賴圖

```mermaid
flowchart TD
    UP["上游實測來源<br/>NPU_INT8_16_32/ppa + critical_path + docs"] --> FACT["research/ip-facts.md<br/>(IP 與 Timing Tuning 唯一真源)"]
    OPEN["四大開源 NPU 官方倉庫與論文<br/>(NVDLA / Gemmini / VTA / PULP)"] --> SRC["research/open-npu/sources.md<br/>(原始碼路徑與 Citation)"]
    FACT --> CMP["research/open-npu/comparison-report.md<br/>(Ep.1 架構對標報告)"]
    SRC --> CMP
    FACT --> EP1S["episodes/ep01-.../scripts/script.json<br/>(Ep.1 單一腳本來源)"]
    CMP --> EP1S
    EP1S --> EP1D["episodes/ep01-.../docs/<br/>bilingual-script.md + wording-qa-report.md"]
    EP1S --> EP1V["episodes/ep01-.../video/ & output/<br/>(Remotion + MKV/MP4/SRT/封面)"]
    FACT --> BM["benchmark/<br/>(Ep.2 公平性契約 + 抽離 RTL + ASAP7 實跑)"]
    SRC --> BM
    BM --> EP2["episodes/ep02-open-npu-asap7-benchmark/<br/>(下集同製程 Benchmark 影片)"]
```

---

## 2. 完整文件清冊與權責

| 文件路徑 | 類型 | 負責階段 | 核心用途 |
| :--- | :--- | :--- | :--- |
| [README.md](../README.md) | 總入口 | 全階段同步 | 系列定位、Timing Tuning 摘要、目錄結構、工作流程與文件索引。 |
| [docs/project-plan.md](project-plan.md) | 專案計畫 | Phase S | 雙集範圍邊界、8 章／6 章架構、QA Gates 0–7、里程碑與風險對策。 |
| [docs/task-lists.md](task-lists.md) | 任務追蹤 | 全階段同步 | Phase S / Ep.1 Phase 0–7 / Ep.2 Phase B0–B5 可勾選任務與 DoD。 |
| [docs/toolchain.md](toolchain.md) | 工具鏈 | Phase S / 0 / 5 | macOS 實測環境、`.venv`、雙後端生圖、TTS 與 EDA 工具說明。 |
| [docs/docs-plan.md](docs-plan.md) | 文件規範 | Phase S | 文件地圖、SSOT 紅線、命名規約與公開技術邊界。 |
| [research/ip-facts.md](../research/ip-facts.md) | **SSOT** | Phase S | 12 模組 PPA 表、Timing Tuning T1–T4 數據與 Yosys 口徑紅線。 |
| `research/open-npu/sources.md` | 研究依據 | Ep.1 Phase 0 | NVDLA / Gemmini / VTA / PULP 官方 Repo 路徑、版本與論文 Citation。 |
| `research/open-npu/comparison-report.md` | 對標報告 | Ep.1 Phase 0 | 四大開源 NPU vs 自研 IP 深度架構對照報告。 |
| `episodes/ep01-.../docs/bilingual-script.md` | 審稿腳本 | Ep.1 Phase 1 | 由 `validate_script.py` 自動產製，供人工與用語 Subagent 審稿。 |
| `episodes/ep01-.../docs/wording-qa-report.md` | QA 報告 | Ep.1 Phase 2 | 台美半導體專業用語逐幕審查與修訂追蹤。 |
| [episodes/ep02-.../README.md](../episodes/ep02-open-npu-asap7-benchmark/README.md) | 下集藍圖 | Phase S / Ep.2 | Ep.2 同製程 ASAP7 Benchmark 啟動條件與公平性原則。 |

---

## 3. 數字口徑與事實查證紅線

1. **IP 與 Timing Tuning 數字一律以 `research/ip-facts.md` 為準**：
   - 主口徑：`yosys 0.69` ＋ `2026-09-29` flop-power 修正值（如 `int16_mul_pipe = 1.76 GHz / 263.2 µm² / 557.8 µW`；`int32_mul_pipe = 1.14 GHz / 752.3 µm² / 1844.9 µW`）。
   - 若腳本或圖表引用 `yosys 0.66+115` 舊量測（如 `1.95 GHz`、`486 ps` 或 `int16 s1 / int32 s2 / stages=3` 未重量數據），**必須明文註記工具版本／未重量差異**，嚴禁直接跨版本混算比較。
2. **開源 NPU 資料必須可追查**：
   - Ep.1 的架構描述皆須附上實際原始碼檔案路徑（如某 `.v` / `.sv` / `.scala` 模組）或官方論文 / 文件出處，**不得憑印象編造對手支援的位寬、管線級數或官方數據**。
3. **Ep.2 跑分公平性與可重現性**：
   - Ep.2 所有第三方 RTL 合成數據必須保留完整 `yosys` / `sta` 腳本、`.sdc` 與 wrapper 說明於 `benchmark/`，讓任何觀眾可驗證「為何公平」。

---

## 4. 命名規範、公開技術邊界與 Git 版控策略

### 4.1 命名規範
- 檔案與目錄一律採用 `kebab-case`（如 `comparison-report.md`、`ep01-ip-and-timing-tuning/`）；Remotion TSX 元件採 `PascalCase`。
- 場景 ID 採 `ch01_s01` 格式，插畫命名採 `ch01_s01_hook.png` 或 `fig01_atom_int4.png`。

### 4.2 公開技術邊界（Public Boundary）
- 嚴守 `0 機密字詞、無 HLS` 原則（沿用 `validate_script.py` 禁詞過濾閘門）。
- 僅於畫面安全區保留低調之 Arvinsa 品牌標誌（複用根目錄 `assets/brand/arvinsa-logo-reverse.png`）。

### 4.3 Git 版控排除建議（不應進版控之大型暫存產物）
以下路徑於開始執行 Phase 0–6 前應納入 `.gitignore` 管理：
- `projects/reconfigurable-int8-mac/.venv/`
- `projects/reconfigurable-int8-mac/episodes/*/video/node_modules/`
- `projects/reconfigurable-int8-mac/episodes/*/output/chunks_*`
- `projects/reconfigurable-int8-mac/episodes/*/output/*.mp4` / `*.mkv`（視倉庫政策保留 `.srt`、縮圖與腳本原始碼）
- `projects/reconfigurable-int8-mac/benchmark/runs/work_*`

---

## 5. 同步更新紀律

每次完成任一 Phase 或變更文件結構時，**必須同步更新**：
1. [docs/task-lists.md](task-lists.md)（勾選對應 `- [x]` 任務並記錄產出路徑）。
2. [README.md](../README.md)（更新進度表與新增文件連結）。
