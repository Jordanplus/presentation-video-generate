# Episode 2｜開源 NPU MAC 同製程（ASAP7）跑分大對決（方案 C）

> **目前狀態**：已納入雙集系列規劃（Ep.1 片尾預告直通本集），將於 **Ep.1 完成 Gate 7 封板交付後**正式啟動。

---

## 1. 本集任務定位

在上集（Ep.1）完成四大開源 NPU 的**實碼架構對標**與自研 `NPU_INT8_16_32` 的 **Timing Tuning 實戰教學**後，本集進一步回應工程師最想看的實戰問題：

> **「如果把 NVDLA、Gemmini、VTA、PULP / XpulpNN 的 MAC 單元單獨抽出來，跟我們的 `recmul8_core` / `reconfig_mul8` / `int16_mul_pipe` / `int32_mul_pipe` 丟進同一套 ASAP7 7nm 標準元件庫跑分，誰面積最小、誰頻率最高、誰綜合能效最強？」**

---

## 2. 啟動前置條件與公平性基準（Entry Criteria）

啟動本集（Phase B0）前須滿足以下條件，並將正式契約寫入 `../../benchmark/FAIRNESS.md`：

1. **同一製程與工具基準**：沿用上游 `NPU_INT8_16_32` 驗證過之 **ASAP7 RVT TT 0.7V 25C (7.5-track)**、`yosys 0.69` ＋ `OpenSTA`（2026-09-29 flop-power 修正版 liberty）。
2. **統一 I/O 邊界**：所有抽取之開源 MAC 外部一律包覆相同的輸入／輸出 register wrapper（量測 reg-to-reg Fmax，避免 combinational path 與 registered path 直接誤比）。
3. **功能等價前置檢查**：每個抽取模組必須附最小 `iverilog` testbench，通過基礎 signed INT8 / INT4 / INT16 運算驗證後才列入 PPA 榜單。
4. **雙維度正規化指標**：除了絕對面積（µm²）與 Fmax（GHz），同時比較 **Area Efficiency（Gop/s/µm²）**、**Power Efficiency（Gop/s/mW）** 與 **Precision Flexibility（支援幾種精度模式）**。

---

## 3. 工作目錄與任務索引

- **抽離 RTL 與 Wrapper**：`../../benchmark/rtl-extract/`
- **合成與 OpenSTA 跑分腳本／結果**：`../../benchmark/runs/`
- **詳細任務清單（Phase B0–B5）**：見 [docs/task-lists.md](../../docs/task-lists.md#下集-ep2開源-npu-mac-同製程asap7跑分大對決方案-c-ep1-後啟動)
- **系列總計畫（Ep.2 六章架構大綱）**：見 [docs/project-plan.md](../../docs/project-plan.md#5-ep2-規劃大綱下集同製程-benchmark-藍圖)
