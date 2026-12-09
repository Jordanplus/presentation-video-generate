# 四大開源 NPU INT-MAC 原始碼與文獻查證索引（`sources.md`）

> 本文件記錄 Ep.1（Ch02 開源架構座標定位）與 Ep.2（ASAP7 同製程 RTL 抽取跑分）所對標之四大開源 NPU 及學界參考文獻，所有倉庫位置、檔案路徑、資料型態與論文 Citation 皆經查證核實。

---

## 1. 四大開源 NPU INT-MAC 查證清單

### 1.1 NVIDIA NVDLA（工業界商用級開源 NPU）
- **官方倉庫**：`https://github.com/nvdla/hw`
- **關鍵 RTL 路徑**：
  - `vmod/nvdla/cmac/NV_NVDLA_CMAC_CORE_mac.v`（Convolution MAC 核心乘加單元）
  - `vmod/nvdla/cmac/NV_NVDLA_CMAC_CORE_rt_in.v`、`NV_NVDLA_CMAC_CORE_rt_out.v`（輸入／輸出 retiming 管線控制）
  - 下游累加器模組：CMAC `_acc` / CACC 累加管線並接往 SDP
- **算術原語與壓縮樹**：
  - 內部直接實例化 Synopsys DesignWare 原語，例如 `DW02_multp`（如 `DW02_multp #(8, 8, 18)` 產生部分積）與 `DW02_sum`（如 `DW02_sum #(16, 19)`）搭配 Wallace-tree 壓縮。
- **支援精度與吞吐規模**：
  - 支援 `INT8` / `INT16` / `FP16`；內部整數管線維持較寬位寬（如 32-bit）防溢位。
  - `nvdlav1` 完整組態含 2048 個 INT8 MAC（切換至 INT16 / FP16 時有效平行 MAC 減半為 1024 個）；`nv_small` 縮減組態為 64 個 MAC。
  - **無 `2×INT4` sub-word 拆分模式**。
- **Ep.2 抽取預警**：因依賴 Synopsys DesignWare（`DW02_multp` / `DW02_sum`），在 Yosys / Icarus Verilog 開源流程必須替換為等價開源結構或行為模型方能合成。

---

### 1.2 UC Berkeley Gemmini（學術與 RISC-V Systolic Array 產生器）
- **官方倉庫**：`https://github.com/ucb-bar/gemmini`
- **代表論文**：Hasan Genc et al., *"Gemmini: Enabling Systematic Deep-Learning Architecture Evaluation via Full-Stack Integration"*, DAC 2021.
- **關鍵原始碼（Chisel / Scala）**：
  - `src/main/scala/gemmini/Mesh.scala`（`Mesh` 與 `MeshWithDelays` 雙層架構：由多顆組合邏輯 PE 組成的 `Tile`（`tileRows × tileColumns`），外層排成 `meshRows × meshColumns` 並在 Tile 之間插管線 register 維持時脈）
  - `src/main/scala/gemmini/PE.scala`（單顆 Processing Element，控制鄰近路由、Weight-Stationary 權重暫存與內嵌 `MacUnit`）
  - `src/main/scala/gemmini/GemminiConfigs.scala`（全域參數與預設 `INT8` 組態）
- **支援精度與 Dataflow**：
  - 支援參數化或執行期切換 **Weight-Stationary（WS）** 與 **Output-Stationary（OS）** 兩種 dataflow。
  - 標準 `INT8` 組態：`inputType` / `spatialArrayInputType` 與 `weightType` 為 `SInt(8.W)`，累加端 `accType` / `spatialArrayOutputType` 採較寬精度（如 `SInt(32.W)` 或 20-bit 中間寬度）防累加溢位。
  - 屬**編譯期／生成期決定位寬**，單顆 PE 不具備執行期拆 `2×INT4` 或向上組合 `INT16/INT32` 之動態重構能力。
- **Ep.2 抽取預警**：原始碼為 Chisel/Scala，Ep.2 須透過對應 release 之預生成 Verilog 或 `sbt` / `firtool` 產出獨立 `PE` / `MacUnit` Verilog 後再包 register 測試。

---

### 1.3 Apache TVM VTA（Compiler + Hardware 全端開源加速器）
- **官方倉庫**：`https://github.com/apache/tvm-vta`
- **代表論文**：Thierry Moreau et al., *"A Hardware–Software Blueprint for Flexible Deep Learning Specialization"*, IEEE Micro 2019.
- **關鍵原始碼（Chisel / Scala）**：
  - `hardware/chisel/src/main/scala/core/TensorGemm.scala`（受 micro-op `uop` 驅動之矩陣乘加核心，含 Matrix-Vector / Matrix-Matrix Crossbar，預設 `16×16` 區塊尺寸）
  - `TensorAlu`（負責累加記憶體上的元素級運算如 ReLU、移位與加法）
- **支援精度與運算路徑**：
  - 採固定精度流水線：輸入緩衝區 `INP` 與權重緩衝區 `WGT` 為 `SInt(8.W)`，點積後累加至 `SInt(32.W)` 累加緩衝區 `ACC`，最後截斷／移位回 `INT8` 寫出。
  - 設計哲學強調「編譯器排程友善的極簡固定精度硬體」，無執行期混合精度重構。
- **Ep.2 抽取預警**：`TensorGemm.scala` 緊密耦合 `uop` 解碼與 SRAM 讀寫控制，Ep.2 抽取時須將單純 GEMM MAC 乘加路徑與控制介面剝離。

---

### 1.4 ETH Zurich / Univ. of Bologna PULP & XpulpNN（Sub-word SIMD 血緣最近代表）
- **代表架構與實作**：PULP 平台（RI5CY / OpenHW `cv32e40p` 核心家族）與 **XpulpNN** ISA 擴充
- **代表論文**：Angelo Garofalo, Luca Benini et al., *"XpulpNN: Enabling Energy Efficient and Flexible Inference of Quantized Neural Networks on RISC-V Based IoT End Nodes"*, *IEEE Transactions on Emerging Topics in Computing*.
- **關鍵 RTL 路徑（SystemVerilog）**：
  - `cv32e40p_mult.sv` / `riscv_mult.sv`（位於核心執行級 `EX` 階段之多功能乘法／乘加單元）
- **支援精度與 Sub-word 機制**：
  - 除了標準 RV32M 整數乘法外，透過 packed SIMD sum-of-dot-product（`sdotp`，如 `cv.dotsp`、`cv.dotup`）將 32-bit 暫存器動態切分為 **`4×INT8`**、**`8×INT4`**（nibbles）或 **`16×INT2`**（crumbs），單週期乘加進 32-bit 純量暫存器。
  - 支援混號運算（如 signed activation × unsigned weight），在硬體內部動態對各 sub-word 進行 sign / zero extension（例如將 4-bit nibble 擴為 5-bit 輸入子乘法器陣列），並搭配 Load-MAC 融合減少記憶體瓶頸。
  - **設計焦點在於 MCU 核心內的 sub-byte 向下切分**，並未朝向實體多顆 cell 向上組合成 `INT16`/`INT32` 矩陣乘法器發展。
- **Ep.2 抽取預警**：`cv32e40p_mult.sv` 同時復用標準 RV32M 乘法與多週期狀態控制，Ep.2 抽取時須分離出純 QNN `sdotp` MAC 資料路徑進行等價比較。

---

## 2. 學界精度可重構 MAC 基準座標（交叉引用上游研究）

依據上游 [`research-synthesis.md`](/Users/mcgrady/claude/Arvinsa-skill-development-template/reconfigurable-int8-mac/research-synthesis.md)：
- **Camus, Mei, Enz, Verhelst（IEEE JETCAS 2019, DOI `10.1109/JETCAS.2019.2950386`）**：建立 Precision-Scalable MAC 三大分類法（Data-gated conventional / Sub-word Sum-Apart vs **Sum-Together** / Bit-serial），本案 `NPU_INT8_16_32` 落在面積與能耗綜合最均衡的 **Sub-word Sum-Together** 族。
- **Bit Fusion（ISCA 2018）** 與 **BitBlade（DAC 2019）**：`BitBlade` 以 bitwise-summation 取代 per-PE shift-add，於 28nm 驗證相比 `Bit Fusion` 減少 **41% 面積**與 **36–46% 能耗**，印證減少重構控制／shift-add 開銷的關鍵性。
- **DVAFS / Envision（ISSCC / DATE 2017）**：`1×(1-16b) → 2×(1-8b) → 4×(1-4b)` sub-word reuse 原型。
