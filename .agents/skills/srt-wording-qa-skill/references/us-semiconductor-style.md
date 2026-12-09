# 美國半導體與晶片設計英文專業用語規範（`en-US`）

本文件規範教學影片中英文旁白、畫面字卡與英文字幕（`.en.srt`）的用詞標準，目標是讓**美國矽谷半導體、SoC 架構、EDA 與驗證工程師（Principal / Staff Engineers）**聽起來完全自然、技術精準、沒有中式英文（Chinglish）或動詞搭配錯誤。

---

## 1. 矽谷晶片開發與 Bring-Up 地道表達

| 常見不自然／誤用寫法 | 建議美式半導體標準寫法 | 原因與技術脈絡 |
| :--- | :--- | :--- |
| `mounts onto a test board`（以晶片為主詞） | **`is mounted onto a bring-up board`** 或 **`is socketed on an evaluation board (EVB)`** | 晶片是被動安裝到載板／評估板上，工程師通常稱 `bring-up board` 或 `EVB` |
| `mount a full Linux kernel` | **`boot a full Linux kernel`**（或 **`mount the root filesystem`**） | **重要技術錯誤**：Linux kernel 是 `boot`，檔案系統（rootfs）才是 `mount` |
| `silicon back` / `after silicon comes back` | **`first silicon`** / **`silicon returns from the fab`** / **`post-silicon bring-up`** | 口語可用 `after silicon comes back from the fab`，字卡標題宜用 `First Silicon` 或 `Silicon Bring-Up` |
| `foundry fabrication` / `from the foundry` | **`fab`** 或 **`foundry`**（`comes back from the fab`） | 美式業界口語常用 `fab`（如 `back from the fab`），`foundry` 多指公司或商業模式（如 `foundry partner`） |
| `hardware code` | **`RTL code`** / **`Verilog/SystemVerilog`** / **`synthesizable RTL`** | 資深硬體工程師不會稱 RTL 為 `hardware code` |
| `boot the firmware` | **`boot the bootloader / firmware`** 或 **`run early firmware`** | 開機流程通常講 `run early boot ROM / bootloader` 或 `boot Linux` |
| `mask respin` | **`mask respin`** / **`metal/all-layer respin`** / **`silicon respin`** | `mask respin` 合理，搭配 `advanced-node mask set` 更精準 |

---

## 2. Pre-Silicon、架構設計與驗證（DV / Formal）慣用語

| 常見不自然／誤用寫法 | 建議美式半導體標準寫法 | 原因與技術脈絡 |
| :--- | :--- | :--- |
| `chip doubles`（全片高頻當正式術語使用） | **`pre-silicon platforms`** / **`virtual prototypes`** / **`pre-silicon models`** | `chip double` 非標準業界術語；若作為第一、二章科普比喻，請用 `what we might call "chip doubles"` 引入，進入 Ch 3 後盡量回歸 `pre-silicon models` 或 `virtual platforms` |
| `for over ten-x speedups` | **`delivering 10x+ speedups`** 或 **`more than an order-of-magnitude speedup`** | 口語講 `ten-x` 很自然，但寫入字幕宜寫 `10x`（`audio-readout-qa-skill` 負責念法） |
| `hundreds of thousands of minutes` | **`weeks or months of wall-clock time`** | 美國工程師形容 RTL 跑全系統開機慢，會用 `days, weeks, or even months` 而非數十萬分鐘 |
| `SystemC virtual platforms`（重複過多） | 視脈絡交替使用 **`SystemC / TLM-2.0 virtual platform`**、**`virtual prototype`** | 兩者在美國 EDA（Synopsys/Cadence/Siemens）文件中皆為標準詞 |
| `drops an active read`（描述 AXI4 協定） | **`deasserts ARVALID before ARREADY`** | 描述硬體訊號拉高／拉低，標準動詞為 **`assert`** 與 **`deassert`** |
| `retire zero payload instructions` / `zero payload instructions ever retired` | **`zero payload instructions retired`** / **`zero architectural instructions committed`** | 在處理器驗證中 `retire`（RISC-V）或 `commit` 是精準用詞 |
| `golden netlist` | **`sign-off netlist`** 或 **`synthesized gate-level netlist`** | 「Golden」通常指 Golden Reference Model 或 Golden RTL；合成後交給 APR/Sign-off 的通常叫 `sign-off netlist` 或 `gate-level netlist` |
| `open-source EDA tools`（涵蓋整個驗證閉環） | **`open-source and extensible EDA tools`** | `Verilator`, `Yosys`, `OpenSTA` 正確無誤；強調擴充性時用 `extensible` |
| `hybrid platforms`（指 VP + Emulator 混合） | **`hybrid emulation`**（VP + FPGA 則為 **`hybrid prototyping`**） | 業界（Synopsys / Cadence / Siemens）固定稱虛擬 CPU 橋接硬體模擬器為 `hybrid emulation`，不可籠統稱 `hybrid platforms` |

---

## 3. 口述節奏與美式工程師語氣指南

1. **避免翻譯腔連接詞**：
   - 少用過長的名詞堆疊與 `In order to...` / `It is important to note that...`。
   - 多用簡潔主動動詞與自然轉折（例如：`Here is the catch.`、`Look at the economics.`、`Why does that matter?`）。
2. **專有名詞與縮寫大小寫規範**：
   - 嚴格保持標準拼寫：`SoC`、`Pre-Silicon`、`Post-Silicon`、`RTL`、`SystemC`、`TLM-2.0`、`SystemRDL`、`IP-XACT`、`AXI4`、`RISC-V`、`CVA6`、`OpenSBI`、`Ed25519`、`TrustZone`、`UVM`、`SVA`、`DPI-C`、`Lint`、`CDC/RDC`、`PPA`、`Multi-Corner STA`、`FuSa`、`Chiplet`、`UCIe`、`BoW`。
3. **數字與單位寫法（字幕 `.en.srt` 規範）**：
   - 字幕中保留工程師習慣的簡寫：`10x+`、`64-bit`、`128 KB`、`24/7`、`0-to-1`、`v1.1`。
   - 若念起來容易糊音（例如 `QEMU`、`HAPS`、`ZeBu`、`RTOS`），**不要修改 `script.json` 拼寫**，一律交由 `scripts/en_pronunciation.json` 處理。
4. **中英雙軌時長協調**：
   - 英文語速通常比中文快（約 2.4 words/sec vs. 中文 4.1 units/sec），修訂英文用語時注意不要大幅膨脹字數，修改後須執行 `python3 scripts/validate_script.py` 確認 `ZH/EN` 比例仍在 `<= 1.35x` 內。
