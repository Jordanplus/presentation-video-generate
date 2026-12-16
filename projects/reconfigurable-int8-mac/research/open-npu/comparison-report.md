# 四大開源 NPU INT-MAC vs 自研 `NPU_INT8_16_32` 架構對標報告（Ep.1 Phase 0）

> **編劇與架構定位原則**：本報告是 **Ep.1 Ch02（佔全片 ~15% 篇幅）** 的技術依據，目的在於用 2 分鐘幫觀眾建立「業界與學界怎麼做 NPU MAC」的座標地圖，襯托佔全片 **~85% 篇幅的自研 IP 從零實作與 Timing Tuning 實戰**；同製程 ASAP7 硬核實跑數據對決則留待 **Ep.2** 揭曉。
>
> 自研 IP 數據嚴格對齊 SSOT [../ip-facts.md](../ip-facts.md)（ASAP7 RVT TT 0.7V 25C，Yosys 0.69 + OpenSTA）；開源 NPU 原始碼依據見 [sources.md](sources.md)。

---

## 1. 五方架構橫評總表

| 對標維度 | NVIDIA NVDLA | UC Berkeley Gemmini | Apache TVM VTA | ETH Zurich PULP / XpulpNN | **自研 `NPU_INT8_16_32`（本案）** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **定位與生態** | 工業界商用開源 NPU | 學界最主流 RISC-V Systolic Array 產生器 | Compiler + Hardware 全端開源典範 | 超低功耗 RISC-V MCU + QNN ISA 擴充 | **共用 cell 精度可重構 IP 產生器**（含自動化 DSE 與驗證閉包） |
| **RTL 語言 / 核心模組** | Verilog（`NV_NVDLA_CMAC_CORE_mac.v` + DesignWare `DW02_multp`/`DW02_sum`） | Chisel / Scala（`Mesh.scala`、`PE.scala`、`MacUnit`） | Chisel / Scala（`TensorGemm.scala`、`TensorAlu`） | SystemVerilog（`cv32e40p_mult.sv` / `riscv_mult.sv`） | **SystemVerilog + Python 產生器**（`recmul8_core` + `compose_mul` / `reconfig_mac`） |
| **支援精度** | `INT8` / `INT16` / `FP16`（共用整數乘法陣列） | 生成期固定（預設 `SInt(8.W)` → `SInt(32.W)` 累加） | 固定 `SInt(8.W)` → `SInt(32.W)` 累加 | Packed SIMD：`4×INT8`、`8×INT4`、`16×INT2` → 32-bit | **單一產生器四模式**：`reconfig_mul8` Runtime 切 `INT8 ↔ 2×INT4`；實例化期產出 `INT16` / `INT32` |
| **向下拆 `INT4`（Fracture）** | ✗ 不支援 | ✗ 預設單顆固定位寬 | ✗ 不支援 | ✓ 主力強項（可拆至 4b/2b SIMD `sdotp`） | **✓ 單顆 `recmul8_core` 內部 2×2 INT4-tiled，切 `frac_i` Runtime 拆 `2×INT4`** |
| **向上組 `INT16/32`（Compose）** | △ 多模式切換（16-bit 時平行度減半） | ✗ 單顆 PE 固定不重組 | ✗ 不支援 | ✗ 聚焦 MCU 內 sub-byte 運算 | **✓ 4 顆 / 16 顆實體 `recmul8_core` 於實例化期組合（`spatial` / `temporal` 旋鈕）** |
| **精度縮放家族（Camus 分類）** | 傳統多精度資料路徑 | 固定位寬 Systolic PE | 固定位寬 GEMM Crossbar | Sub-word SIMD dot-product | **Sub-word Sum-Together**（Bit Fusion / DVAFS 路線） |
| **算術與時序設計重點** | Wallace-tree + 深管線（`rt_in` / `rt_out` retiming） | Tile 內部組合、Tile 間插 pipeline register（WS/OS 可選） | Micro-op（`uop`）驅動、簡潔固定寬度讓編譯器極簡化 | 動態 per-subword sign/zero extension + Load-MAC 融合 | **5-bit signed extension + `bitmatrix.py` 點陣（Dadda/CSA）+ Kogge-Stone + AI DSE & STA Cut A/B 切刀** |

### 1.1 關鍵架構疑問解答（NVDLA FP16 共用原理與為何主流 NPU 少做 INT32×INT32）
1. **NVDLA 的 `INT8 / INT16` 為何能與 `FP16` 共用硬體？**
   - IEEE-754 `FP16` 由 `1-bit sign + 5-bit exponent + 10-bit mantissa（含隱含前導 1，實質為 11-bit 無號整數相乘）` 組成。
   - NVDLA CMAC 底層以 **16-bit 整數乘法陣列**為骨幹：跑 `INT16` 時直接執行 16×16 整數乘法；跑 `FP16` 時**複用同一套整數乘法器**來計算 11-bit mantissa 相乘，外圍僅額外配置輕量的指數相加與對齊移位邏輯；跑 `INT8` 時則將 16-bit 通道對半拆成 2 條 8-bit 通道，使有效平行度翻倍。
2. **為何主流 NPU 看起來都沒有 `INT32 × INT32` 乘法器？**
   - AI 模型推論權重幾乎不需 32-bit 整數相乘，主流 NPU 皆採 **`INT8 × INT8 → INT32 累加器（Accumulator）`**（防多筆乘積相加溢位）。若將硬體放大為 `INT32 × INT32` 乘法器，面積會暴增 **10 倍以上**（本案 ASAP7 實測：`reconfig_mul8` `72.7 µm²` vs. `int32_mul_pipe` `752.3 µm²`）。
   - 然而實務 SoC 仍常在**前／後處理、反量化縮放（dequantization scaling）或感測器 DSP** 需要少量 `INT16` / `INT32` 運算。透過 **AI-Driven Design Space Exploration（DSE）產生器**，團隊不需把昂貴的 32-bit 乘法器硬塞進每顆 NPU PE，而是依應用預算隨需產出剛好的 IP（若面積吃緊甚至可選 `temporal` 僅 `189.6 µm²`）。

---

## 2. 一句白話看懂各家取捨（Ch02 觀眾記憶點）

1. **NVDLA（重裝工業艦隊）**：為資料中心／車規大規模卷積而生，吃透 `INT8/INT16/FP16` 與深管線時序，但底層綁定商用 DesignWare 原語且不切 `INT4`。
2. **Gemmini（系統架構師的樂高）**：最強處在用 Chisel 參數快速生成整片 Systolic Array 與 WS/OS 資料流，但單顆 PE 還是固定位寬的傳統乘加，沒有在單一 cell 內同時解決「向下拆 INT4、向上組 INT32」的問題。
3. **VTA（極簡編譯器搭檔）**：故意只做乾淨的 `INT8 × INT8 → INT32`，把複雜度全部交給 TVM 編譯器排程，換取極高的教學與軟硬整合清晰度。
4. **PULP / XpulpNN（MCU 省電極限流）**：把 32-bit 暫存器切得極碎（`8×INT4`、`16×INT2`），塞進嵌入式 RISC-V 核心的 `EX` 級裡擠出超高能效，但它的目標不是拿同一顆 cell 往上拼出 `INT16`/`INT32` 乘法器。
5. **我們的 `NPU_INT8_16_32`（單核通吃＋STA 打磨極限）**：鎖定現代邊緣 NPU 最痛的兩難——**既要低位元高吞吐（`2×INT4`），又要保留高位元動態範圍（`INT16/INT32`）**——而且**只維護一顆共用 `recmul8_core`（`57.8 µm²`）**，向上向下物理可組合，還把面積 vs 速度（`spatial` / `temporal`）與關鍵路徑切刀（`Cut A` / `Cut B`）全部做成可驗證參數旋鈕。

---

## 3. 自研 IP 差異化實測亮點（Ep.1 主角核心論據，對齊 SSOT）

- **極致精簡的單核共用原子**：`recmul8_core`（ASAP7 RVT TT 0.7V 25C）僅 **`57.8 µm²`**；包裝為支援 `INT8 / 2×INT4` 之 `reconfig_mul8` 僅 **`72.7 µm²`**、Fmax 高達 **`1.81 GHz`**（`II=1`）。
- **真正可切換的 DSE 空間折衷**：
  - 要極致面積：選 `temporal`（`int16_mul_t` 僅 **`114.0 µm²`**、`int32_mul_t` 僅 **`189.6 µm²`**，比 `spatial_csa` 省下 **73%** 面積）；加 carry-save（`temporal_cs`）還能分別拉回 `+28%` / `+40%` 頻率。
  - 要極致吞吐（`II=1`）：選 STA-guided `spatial_pipe`——INT16（Cut A+B）達 **`1.76 GHz`**（yosys 0.69；yosys 0.66 為 `1.95 GHz`）、INT32（Cut B）達 **`1.14 GHz`**（較 plain spatial `0.77 GHz` 提升 **`+48%`**，面積較 `spatial_csa` 僅多 `7%`、功耗反降 `15%`）。
- **真實踩坑的 Timing Tuning 故事線（Ch06–Ch07 亮點）**：
  - 證明不是盲切 pipeline 就變快：INT16 只切 Cut B 反而掉到 `1.23 GHz`，INT32 加切 Cut A 反而膨脹至 `953.6 µm²` / `1.07 GHz`，`stages=3` 反而降到 `917 ps`（`1.09 GHz`）。
  - 透過 OpenSTA 對 flatten 網表跑 `driving p_o` + `all_fanin` 鑑識，實測釘死 **Cell `851 ps` / CPA `803.5 ps` / Reduction `<800 ps` 三段均衡地板**，確立 **STA-first 動刀原則**。
- **零逃逸算術簽核**：全數 12 個模組皆通過 Golden Reference Model（位元級協同模擬）與故障注入／埋錯測試（Fault Injection / Bug-Seeding，**0 漏網**，其中 `recmul8_core` 掃過 524,288 向量＋9 處刻意埋錯），並附獨立 `tools/` + `regen.sh` 脫離 skill 一鍵重生。

---

## 4. Ep.1 Ch02 取用指南 vs Ep.2（下集方案 C）預留伏筆

### 4.1 Ep.1 Ch02 編排紅線（確保 ~85% 篇幅聚焦本 IP）
- Ch02 只保留 **2–3 幕（約 1.5–2 分鐘）**：用一張「四象限＋五方對照總表」快速交代 NVDLA / Gemmini / VTA / PULP 各自的位置與取捨，立刻切回 Ch03「如果我們想在一顆硬體同時做到向下拆 `2×INT4`、向上組 `INT16/INT32`，該從哪裡下手？」
- 上集**不比較絕對 ASAP7 面積或時脈數字**（因為四家開源專案官方報告使用的製程與基準各異，如 28nm / 16nm / FPGA / 不同綜合工具），避免不公平對比。

### 4.2 Ep.2（下集方案 C）抽取避雷清單
下集啟動時，我們將依序克服以下四項工程轉換工作，讓四家開源 MAC 與我們的 IP 在同一套 **Yosys 0.69 + OpenSTA + ASAP7** 下公平競速：
1. **NVDLA**：為 `NV_NVDLA_CMAC_CORE_mac.v` 中的 `DW02_multp` / `DW02_sum` 補上可合成開源結構替代模組。
2. **Gemmini**：從 Chisel 編譯／抽取單顆 `PE`（含 `MacUnit`）純 Verilog，統一外圍 I/O register。
3. **VTA**：從 `TensorGemm.scala` 剝離 `uop` 控制與 SRAM 介面，獨立出純 `16×16` 或單 lane `INT8×INT8→INT32` MAC 核心。
4. **PULP / XpulpNN**：從 `cv32e40p_mult.sv` 分離 RV32M 共享路徑，獨立出 `4×INT8` / `8×INT4` `sdotp` 資料路徑並統一補上 reg-to-reg 邊界。
