# 中英雙語口述腳本審稿版（Bilingual Script Review）

> 本文件由 `validate_script.py` 依據 `scripts/script.json` 自動生成，供審閱技術內容、口述語氣與中英切換對齊狀況使用。

- **中文片名**：從無到有打造精度可重構 NPU INT-MAC：開源架構橫評、混合有號運算到 STA Timing Tuning 極限實戰
- **英文片名**：Building a Precision-Reconfigurable NPU INT-MAC from Scratch: Open-NPU Comparison, Mixed-Sign Math, and STA-Guided Timing Tuning to the Limit
- **品牌識別**：角落浮水印 `assets/brand/arvinsa-logo-reverse.png`（公開教學版，已通過機密字詞與禁用技術詞審查）
- **語音設定**：中文男聲 `en-US-BrianMultilingualNeural` ／ 英文男聲 `en-US-BrianMultilingualNeural`
- **分鏡總數**：8 章、共 28 幕
- **預估總時長**：中文約 `18:19`、英文約 `16:18`、雙語對齊成片約 **`19:02`**

## 章節時長總覽

| 章節 | 標題 | 幕數 | 中文預估 | 英文預估 | 雙語對齊時長 |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Ch 1 | 為什麼 NPU 需要精度可重構 INT-MAC？（Why an NPU Needs a Precision-Reconfigurable INT-MAC） | 3 | 02:07 | 01:48 | 02:11 |
| Ch 2 | 業界座標地圖：四大開源 NPU INT-MAC 橫評（The Open-NPU Landscape: Four Reference INT-MAC Architectures） | 3 | 01:53 | 01:36 | 01:58 |
| Ch 3 | 主打 INT8、底層 INT4：從需求反推原子單元（Atomic Truth: Headline INT8, INT4-Tiled Inside） | 4 | 02:52 | 02:27 | 02:58 |
| Ch 4 | Compose-up 數學與最棘手的混合有號運算（Composition Math & Solving Mixed-Sign Cross-Terms） | 3 | 01:54 | 01:38 | 01:58 |
| Ch 5 | Spatial ↔ Temporal DSE 旋鈕與 Carry-Save 初步提速（Spatial vs. Temporal DSE Knobs & Carry-Save Speedups） | 3 | 01:50 | 01:47 | 01:56 |
| Ch 6 | Timing Tuning 實戰（上）：PIPELINE 參數與 Cut A/B 精準切刀（Timing Tuning Part 1: Cell PIPELINE & Cut A vs. Cut B） | 4 | 02:42 | 02:30 | 02:48 |
| Ch 7 | Timing Tuning 實戰（下）：兩次誤判踩雷、Netlist 鑑識與 1.14 GHz 均衡極限（Timing Tuning Part 2: Two Wrong Guesses, Netlist Forensics & the 1.14 GHz Ceiling） | 4 | 02:29 | 02:21 | 02:35 |
| Ch 8 | 零逃逸驗證把關、IP 交付與下集預告（Zero-Escape Verification, Variant Guide & Episode 2 Preview） | 4 | 02:32 | 02:11 | 02:38 |

---

## Chapter 1｜為什麼 NPU 需要精度可重構 INT-MAC？（Why an NPU Needs a Precision-Reconfigurable INT-MAC）

### `ch01_s01` — One Compute Core, Four Conflicting AI Precisions (`hybrid` · ZH ~46.3s / EN ~38.8s · 比例 1.20x)

- **畫面中文標題（`MainVideoZh`）**：一顆核心、四種精度：AI 推論的兩難
- **畫面中文重點字卡**：邊緣量化權重：追求 INT4 與 INT8 極致吞吐 / 高動態範圍層：仍須保留 INT16 與 INT32 / 單一共用 cell 如何同時向下拆、向上組？
- **畫面英文標題（`MainVideoEn`）**：One Compute Core, Four Conflicting AI Precisions
- **畫面英文重點字卡**：Edge Quantized Weights: INT4 & INT8 Throughput / High Dynamic Range Layers: INT16 & INT32 / Can One Shared Cell Physically Scale Both Ways?
- **程式化動畫規格**：Hero core illustration (ch01_s01_npu_mac_hero.png) paired with 4 animated glowing precision badges (2xINT4, INT8, INT16, INT32) orbiting the 2x2 crystalline cell on the right while left callout cards summarize throughput vs. dynamic-range demands.
- **AI 插畫提示詞**：`Isometric 3D translucent silicon NPU compute core splitting into a 2x2 grid of glowing electric-cyan and amber-gold sub-blocks on deep navy background (#0B1020) with calm darker left 40% for typography overlays, 16:9 widescreen, strictly no text`

**【中文旁白】**  
歡迎來到這堂深度晶片設計實戰課。現代邊緣 AI 加速器每天都要面對一個矛盾的需求：推論層為了拼極致吞吐，恨不得把權重壓到 INT4 與 INT8；但遇到對量化敏感的殘差層、累加與前處理，系統又必須保有 INT16 甚至 INT32 的動態範圍。如果每種精度都獨立放一套乘加器，晶片面積立刻爆炸。我們能不能只設計一顆共用核心單元，既能往下拆成兩組 INT4、又能實體往上組合成 INT16 與 INT32？今天這支影片，就帶你從零走完這顆精度可重構 INT-MAC IP 的完整設計與時序調校之旅。

**【English Narration】**  
Welcome to this deep-dive IC design walkthrough. Modern edge AI accelerators face a fundamental tension: quantized inference layers push down to INT4 and INT8 for maximum throughput, while sensitive residual layers, scaling, and accumulation still demand INT16 or full INT32 dynamic range. Instantiating separate multiplier arrays for every bit width blows up silicon area. What if one shared compute cell could fracture down into dual INT4 lanes and physically compose up into INT16 and INT32? Today, we walk through building that precision-reconfigurable INT-MAC IP from scratch—all the way through STA-guided timing tuning.

---

### `ch01_s02` — Design Contract: 4 Modes, 1 Shared Cell, Zero-Escape Verification (`diagram` · ZH ~40.2s / EN ~35.4s · 比例 1.14x)

- **畫面中文標題（`MainVideoZh`）**：設計規格契約：4 模式、1 共用單元、零逃逸
- **畫面中文重點字卡**：INT8 主打單元 → 向下重構為 2×INT4 內積 / 實體向上組合：INT16（4×INT8）與 INT32（16×INT8） / Sign-off 關卡：Pure-Python Oracle + Mutant（0 逃逸）
- **畫面英文標題（`MainVideoEn`）**：Design Contract: 4 Modes, 1 Shared Cell, Zero-Escape Verification
- **畫面英文重點字卡**：INT8 Atomic -> Fractures to 2xINT4 Inner Product / Composes Up: INT16 (4x INT8) & INT32 (16x INT8) / Sign-Off Gate: Pure-Python Oracle + Mutant Gate (0 Escapes)
- **程式化動畫規格**：Four-quadrant specification blueprint centered around `recmul8_core`: top shows 2xINT4 and INT8 modes; bottom shows 4x and 16x physical composition into INT16 and INT32; bottom banner highlights the pure-Python constructive oracle and mutant-gate verification floor.

**【中文旁白】**  
在動手寫任何一行 RTL 之前，我們先把設計規格與驗收底線釘死。同一份硬體必須支援四種模式：對外以 INT8 作為主打的原子單元，往下能重構成兩組 INT4 的 vector inner product；往上則必須透過這顆共用單元實體組合成 INT16 與 INT32 乘法器，絕對不是寫個行為層級寫法交差。更重要的是驗證紀律：四種模式的每一顆變體，都必須通過獨立 pure-Python oracle 的位元級等價檢查，而且預埋的 mutant 測試必須全部抓到、零逃逸才能 Sign-off。

**【English Narration】**  
Before writing a single line of RTL, we lock down our design contract and sign-off bar. One shared hardware architecture must support four modes: exposing INT8 as the headline atomic unit, fracturing down into a two-lane INT4 vector inner product, and physically composing up into INT16 and INT32 multipliers using real cell instances—not behavioral a-times-b shortcuts. Just as critical is verification discipline: every variant across every mode must pass bit-exact equivalence against an independent pure-Python oracle and catch every injected mutant with zero escapes.

---

### `ch01_s03` — Two-Episode Roadmap: IP Architecture & Timing Tuning First (`diagram` · ZH ~40.0s / EN ~34.2s · 比例 1.17x)

- **畫面中文標題（`MainVideoZh`）**：雙集藍圖：本集聚焦自研 IP 與 Timing Tuning
- **畫面中文重點字卡**：Ep.1（~15%）：4 大開源 NPU MAC 架構座標對照 / Ep.1（~85%）：從零打造 NPU_INT8_16_32 與 STA 調校 / Ep.2 預告：同製程 ASAP7 7nm 硬派 PPA 跑分對決
- **畫面英文標題（`MainVideoEn`）**：Two-Episode Roadmap: IP Architecture & Timing Tuning First
- **畫面英文重點字卡**：Ep.1 (~15%): 4 Famous Open-NPU MACs for Architectural Context / Ep.1 (~85%): Building NPU_INT8_16_32 & STA-Guided Timing Tuning / Ep.2 Preview: Same-Process ASAP7 Head-to-Head Benchmark
- **程式化動畫規格**：Split two-episode roadmap timeline: Ep.1 highlights 15% Open-NPU architectural context + 85% from-scratch IP build, DSE knobs, STA cuts, and equilibrium-limit forensics; Ep.2 card teases extracting open-source NPU MACs onto the exact same ASAP7 Yosys+OpenSTA flow.

**【中文旁白】**  
在正式深入我們的架構與時序調校之前，我們先花兩分鐘看清楚業界座標。你可能會好奇：市面上最著名的四套開源 NPU——NVIDIA NVDLA、UC Berkeley Gemmini、Apache TVM VTA，以及 ETH Zurich 的 PULP XpulpNN——它們的 INT-MAC 是怎麼做的？今天這集大約有八成五的篇幅，會聚焦在我們如何從零打造這顆 IP，並把時序一路 tune 上架構極限；至於把這四家開源 MAC 抽出、丟進同一套 ASAP7 7 奈米流程實測 PPA 的硬派對決，我們會留到下集完整揭曉。

**【English Narration】**  
Before diving into our microarchitecture and timing tuning, let's spend two minutes mapping the landscape. How do four of the most famous open-source NPUs—NVIDIA NVDLA, UC Berkeley Gemmini, Apache TVM VTA, and ETH Zurich PULP XpulpNN—implement their INT-MAC cores? About eighty-five percent of this episode focuses on building our own IP from scratch and tuning its timing to the pre-layout ceiling. Then in Episode 2, we will extract those open-source MAC units and run a true same-process ASAP7 benchmark showdown.

---

## Chapter 2｜業界座標地圖：四大開源 NPU INT-MAC 橫評（The Open-NPU Landscape: Four Reference INT-MAC Architectures）

### `ch02_s01` — Industry & Systolic Baselines: NVDLA, Gemmini & VTA (`hybrid` · ZH ~36.8s / EN ~31.7s · 比例 1.16x)

- **畫面中文標題（`MainVideoZh`）**：業界與脈動陣列基準：NVDLA、Gemmini 與 VTA
- **畫面中文重點字卡**：NVDLA（CMAC）：DW02_multp + Wallace Tree（INT8/16/FP16） / Gemmini（Chisel PE）：編譯期固定 INT8→INT32（WS/OS） / TVM VTA（TensorGemm）：固定 INT8×INT8→INT32 簡化排程
- **畫面英文標題（`MainVideoEn`）**：Industry & Systolic Baselines: NVDLA, Gemmini & VTA
- **畫面英文重點字卡**：NVDLA (CMAC): INT8/INT16/FP16 via DW02_multp + Wallace Tree / Gemmini (Chisel PE): Compile-Time INT8->INT32, WS/OS Mesh / TVM VTA (TensorGemm): Fixed INT8xINT8->INT32 for Clean Scheduling
- **程式化動畫規格**：Three architectural cards floating above a panoramic dark server/wafer illustration showing NVDLA (`NV_NVDLA_CMAC_CORE_mac.v`), Gemmini (`Mesh.scala` / `PE.scala`), and VTA (`TensorGemm.scala`), highlighting their fixed or multi-mode precision paths without sub-byte INT4 fracture.
- **AI 插畫提示詞**：`Dark-tech panoramic studio illustration on deep navy (#0B1020) showing three glowing isometric architectural chip monoliths arranged across the lower half—a massive enterprise matrix core, a neat systolic mesh grid, and a compiler-linked tensor crossbar—with clean dark upper space for Remotion overlays, 16:9 widescreen, strictly no text`

**【中文旁白】**  
先看工業與系統級的三套經典。第一套是 NVIDIA NVDLA，在 CMAC 核心裡直接呼叫 DesignWare 基礎元件，搭配 Wallace Tree 與深層 retiming 管線，支援 INT8、INT16 與 FP16，但並不往下拆成 INT4。第二套 UC Berkeley Gemmini 用 Chisel 寫成，強項在於自動生成整片 Weight-Stationary 或 Output-Stationary 脈動陣列，但單顆 PE 的位元寬度在編譯期就固定了。第三套 Apache TVM VTA 的 TensorGemm 更是刻意把計算核心固定在 INT8 乘 INT8 累加進 INT32，換取最乾淨的編譯器排程。

**【English Narration】**  
Let's look at three classic baselines first. NVIDIA NVDLA instantiates DesignWare multiplier primitives with Wallace trees and deep retiming stages inside its CMAC core, supporting INT8, INT16, and FP16—without sub-word INT4 fracturing. UC Berkeley Gemmini excels as a Chisel generator for weight-stationary and output-stationary systolic arrays, yet each PE width is fixed at elaboration time. Similarly, Apache TVM VTA keeps TensorGemm fixed at INT8-by-INT8 into INT32 accumulators so the compiler stack stays clean and predictable.

---

### `ch02_s02` — Sub-Word Peer & Our Niche: PULP XpulpNN vs. NPU_INT8_16_32 (`diagram` · ZH ~41.0s / EN ~33.3s · 比例 1.23x)

- **畫面中文標題（`MainVideoZh`）**：Sub-word 同業與切入點：PULP XpulpNN vs. 自研 IP
- **畫面中文重點字卡**：PULP / XpulpNN（cv32e40p_mult.sv）：4×INT8 / 8×INT4 / 16×INT2 / 聚焦 RISC-V MCU 內部 sub-byte 向下切分 / 自研 IP：單一 cell 兼顧向下拆 2×INT4 與向上組 INT16/32
- **畫面英文標題（`MainVideoEn`）**：Sub-Word Peer & Our Niche: PULP XpulpNN vs. NPU_INT8_16_32
- **畫面英文重點字卡**：PULP / XpulpNN (cv32e40p_mult.sv): 4xINT8 / 8xINT4 / 16xINT2 SIMD / Focuses on Sub-Byte Down-Scaling Inside a RISC-V MCU / Our IP: 1 Shared Cell Fractures Down (2xINT4) & Composes Up (INT16/32)
- **程式化動畫規格**：5-way comparison matrix contrasting NVDLA, Gemmini, VTA, PULP XpulpNN (`cv32e40p_mult.sv`), and `NPU_INT8_16_32` across two axes: Fracture Down to INT4 vs. Compose Up to INT16/32, lighting up our IP in the top-right corner as the bidirectional shared-cell solution.

**【中文旁白】**  
跟我們血緣最近的開源設計，是蘇黎世聯邦理工學院與波隆那大學的 PULP 與 XpulpNN 擴充。在 cv32e40p 乘法器裡，它把 32 位元暫存器切成四組 INT8、八組 INT4 甚至十六組 INT2 做單週期內積，在超低功耗 MCU 裡非常強悍；但它的重心是往低位元切分，並沒有設計把同一顆 cell 實體往上拼成 INT16 或 INT32 乘法器。這正是我們這顆 IP 的切入點：用一顆共用的 INT8 核心，同時打通向下拆成兩組 INT4 與向上實體組合成 INT16、INT32 的雙向路徑。

**【English Narration】**  
The closest open-source peer to our design is ETH Zurich and Bologna's PULP platform with XpulpNN extensions. Inside the cv32e40p multiplier, packed SIMD instructions slice 32-bit registers into four INT8, eight INT4, or sixteen INT2 dot products for ultra-low-power RISC-V MCUs. However, XpulpNN targets sub-byte scaling inside an execution stage rather than physically composing shared cells into INT16 or INT32 array multipliers. That defines our IP's sweet spot: one shared cell bridging both 2xINT4 fracturing and physical INT16/INT32 composition.

---

### `ch02_s03` — Academic Landscape: Camus Taxonomy & Sum-Together (`diagram` · ZH ~35.6s / EN ~30.8s · 比例 1.15x)

- **畫面中文標題（`MainVideoZh`）**：學界座標：Camus 分類法與 Sum-Together 路線
- **畫面中文重點字卡**：Data-Gated：低精度只省功耗、吞吐無法翻倍 / Bit-Serial（Stripes/UNPU）：面積極小、難沿用平行引擎 / Sub-Word Sum-Together（Bit Fusion/DVAFS）：PPA 最均衡
- **畫面英文標題（`MainVideoEn`）**：Academic Landscape: Camus Taxonomy & Sum-Together
- **畫面英文重點字卡**：Data-Gated: Saves Power, Zero Low-Precision Throughput Gain / Bit-Serial (Stripes/UNPU): Tiny Area, Diverges from Parallel Engines / Sub-Word Sum-Together (Bit Fusion/DVAFS): Best PPA Balance
- **程式化動畫規格**：3-column academic taxonomy diagram from Camus & Verhelst (IEEE JETCAS 2019): Data-Gated Conventional vs. Sub-Word Sum-Together (highlighted with Bit Fusion, BitBlade, DVAFS, and our IP) vs. Bit-Serial.

**【中文旁白】**  
把視角拉回學術基準，Camus 與 Verhelst 在 2019 年 IEEE JETCAS 論文裡，把精度可調的 MAC 分成三大類：第一類 Data-Gated 只把高位元關掉省電，低精度吞吐量卻不會翻倍；第二類 Bit-Serial 每次算一個 bit-plane 面積最省，但跟現有平行引擎架構相差太遠；第三類 Sub-Word Sum-Together——也就是 Bit Fusion 與 DVAFS 路線——把子乘法格依模式融合或拆開求和，在面積與能效間最均衡，也正好能直接沿用我們既有的 dot-matrix 引擎。

**【English Narration】**  
In academic benchmarks, Camus and Verhelst's 2019 IEEE JETCAS survey groups precision-scalable MACs into three families. Data-gated designs save power at low precision without doubling throughput. Bit-serial designs like Stripes and UNPU minimize area by sweeping one bit-plane per cycle, yet diverge sharply from parallel datapath engines. That leaves the Sub-Word Sum-Together family—exemplified by Bit Fusion and DVAFS—which delivers the strongest area-energy balance while letting us reuse our proven weighted dot-matrix engine.

---

## Chapter 3｜主打 INT8、底層 INT4：從需求反推原子單元（Atomic Truth: Headline INT8, INT4-Tiled Inside）

### `ch03_s01` — Why Headline INT8 Must Be 2x2 INT4-Tiled Inside (`hybrid` · ZH ~47.1s / EN ~39.2s · 比例 1.20x)

- **畫面中文標題（`MainVideoZh`）**：為何主打 INT8 骨子裡必然是 2×2 INT4 網格
- **畫面中文重點字卡**：運算元高低切半：A = a_hi·16 + a_lo，B = b_hi·16 + b_lo / INT8 模式：4 個子積按 256、16、1 加權融合求和 / 2×INT4 模式：交叉項閘控歸零、對角兩積同權重相加
- **畫面英文標題（`MainVideoEn`）**：Why Headline INT8 Must Be 2x2 INT4-Tiled Inside
- **畫面英文重點字卡**：Split Operands: A = a_hi * 16 + a_lo, B = b_hi * 16 + b_lo / INT8 Mode: Sum All 4 Sub-Products Weighted by 256, 16, 1 / 2xINT4 Mode: Gate Cross-Terms to Zero, Sum Diagonal Pair
- **程式化動畫規格**：Interactive 2x2 nibble grid over dark silicon tile: diagonal cells (`a_hi*b_hi`, `a_lo*b_lo`) glow electric cyan; off-diagonal cross-terms (`a_hi*b_lo`, `a_lo*b_hi`) glow amber-gold and fade to zero when `frac_i` switches from 0 (INT8) to 1 (2xINT4).
- **AI 插畫提示詞**：`Macro dark-tech illustration of a glowing 2x2 crystalline silicon tile grid on deep navy (#0B1020), diagonal pair glowing bright electric cyan while off-diagonal pair glows warm amber with optical control gates, darker left margin for math overlay, 16:9 widescreen, strictly no text`

**【中文旁白】**  
現在正式進到從零設計我們這顆 IP 的第一個核心洞見：對外主打的規格是 INT8，但乘法器骨子裡真正的原子單元，必須是 INT4。為什麼？把兩個 8 位元運算元切成高低各 4 個 bit，展開乘積會出現四個 4 乘 4 子積：對角線是高位乘高位、低位乘低位，交叉項則是高低交錯乘。在 INT8 模式下，我們把四個子積按二的八次方、四次方與零次方權重全部融合相加；一旦切進 2×INT4 模式，只要把交叉項閘控歸零並收掉移位，對角兩個子積直接同權重相加，自然就成了兩路 INT4 內積！

**【English Narration】**  
Now let's jump into the first core insight of building our IP from scratch: while we expose INT8 as the headline unit, the true atomic tile inside must be INT4. Split each 8-bit operand into high and low 4-bit nibbles, and multiplication yields four 4-by-4 sub-products: two diagonal terms and two cross-terms. In INT8 mode, we keep all four weighted by 256, 16, and 1. Switch into 2xINT4 mode, gate the two cross-terms to zero, drop the shifts, and add the two diagonal sub-products at equal weight—giving an exact two-lane INT4 inner product.

---

### `ch03_s02` — Hand-Verified 2xINT4 Fracture & Guard-Bit SIMD Option (`diagram` · ZH ~46.1s / EN ~40.4s · 比例 1.14x)

- **畫面中文標題（`MainVideoZh`）**：2×INT4 手算驗證與可選配 Guard-Bit SIMD
- **畫面中文重點字卡**：手算範例：(3)(-2) + (-4)(5) = -6 + (-20) = -26 / 交叉項（15 與 8）閘控歸零 → 純淨 Sum-Together 內積 / 若需獨立 SIMD 輸出：須留 Guard Bits ≥ ceil(log2(N))
- **畫面英文標題（`MainVideoEn`）**：Hand-Verified 2xINT4 Fracture & Guard-Bit SIMD Option
- **畫面英文重點字卡**：Example: (3)(-2) + (-4)(5) = -6 + (-20) = -26 / Cross-Terms (15 & 8) Gated Out -> Clean Sum-Together / Optional SIMD Split Readout Needs Guard Bits >= ceil(log2(N))
- **程式化動畫規格**：Step-by-step arithmetic verification panel showing signed INT4 inputs `a1=3, b1=-2` and `a2=-4, b2=5` converging to `-26`, paired with a side callout showing how independent SIMD readout packs results in `[7:0]` and `[15:8]` using Xilinx DSP-packing guard bits.

**【中文旁白】**  
我們拿一組有號數手算核對看看：假設第一組 INT4 輸入是 3 乘負 2 等於負 6，第二組是負 4 乘 5 等於負 20，期望內積和是負 26。透過把兩組運算元排進高低 nibble 的對角位置，交叉項算出的 15 與 8 在控制訊號下直接被閘控歸零，對角和正好算出負 26。這裡也補一個工程細節：如果是要做分開讀取的 SIMD 模式，低位通道的進位會溢位污染到高位通道，必須比照 FPGA DSP-packing 規則留出 guard bits；但因為我們的目標是 inner product 本來就要相加，反而完全不需額外 guard bits。

**【English Narration】**  
Let's verify this with concrete signed numbers: take 3 times minus 2, which is minus 6, plus minus 4 times 5, which is minus 20, targeting minus 26. Mapping the two pairs onto the high and low diagonal nibbles gates off the cross-terms of 15 and 8, leaving the diagonal sum at exactly minus 26. Note one subtle detail: if you ever wanted separate SIMD lane outputs instead of a fused inner product, you would need guard bits between lanes to block carry bleed. Because a sum-together inner product adds them natively, we avoid that guard-bit overhead.

---

### `ch03_s03` — One Shared Cell, Three Roles: recmul8_core (57.8 um2) (`diagram` · ZH ~39.8s / EN ~34.6s · 比例 1.15x)

- **畫面中文標題（`MainVideoZh`）**：一顆共用單元、三種角色：recmul8_core（57.8 µm²）
- **畫面中文重點字卡**：recmul8_core：57.8 µm² 純組合核心（ASAP7 RVT TT 0.7V） / 控制腳位：frac_i（INT8/2×INT4）+ 動態 sgn_a_i / sgn_b_i / 同時支撐獨立重構、Spatial 陣列與 Temporal 分時複用
- **畫面英文標題（`MainVideoEn`）**：One Shared Cell, Three Roles: recmul8_core (57.8 um2)
- **畫面英文重點字卡**：recmul8_core: 57.8 um2 Combinational Core (ASAP7 RVT TT 0.7V) / Signals: frac_i (INT8/2xINT4) + Runtime sgn_a_i / sgn_b_i / Drives Standalone, Spatial Array & Temporal Reuse
- **程式化動畫規格**：Centered architectural schematic of `recmul8_core` (`57.8 µm²`, 0 DFF, `PIPELINE` parameter) branching out into three usage paths: standalone `reconfig_mul8`, `spatial` 4x/16x arrays, and `temporal` single-cell time-multiplexing.

**【中文旁白】**  
收斂下來，整顆 IP 的關鍵核心就是這顆共用單元 recmul8_core。在 ASAP7 7 奈米製程下，純組合邏輯的核心面積只有 57.8 平方微米。它對外提供四個關鍵控制：切換 INT8 與 2×INT4 的 frac_i、獨立決定兩個運算元是否帶號的 runtime 訊號 sgn_a_i 與 sgn_b_i，以及待會要講的 PIPELINE 參數。為什麼需要 runtime 動態控制有號或無號呢？因為這同一顆 cell，接下來不僅要單獨跑 INT8 與 2×INT4，還要被拿去實體組合成 INT16 與 INT32 的四種混合有號子積！

**【English Narration】**  
Everything converges onto one shared compute cell: recmul8_core. In ASAP7 7nm technology, this combinational core measures just 57.8 square microns. It exposes four key controls: frac_i to toggle INT8 versus 2xINT4, runtime sign flags sgn_a_i and sgn_b_i for each operand, and a PIPELINE parameter we will examine shortly. Why do we need runtime sign control on the core? Because the exact same cell will serve both standalone reconfigurable mode and physical multi-cell composition into INT16 and INT32, where sub-products carry mixed signs.

---

### `ch03_s04` — Why Mixed-Sign Runtime Control Eliminates Code Duplication (`diagram` · ZH ~39.3s / EN ~32.9s · 比例 1.19x)

- **畫面中文標題（`MainVideoZh`）**：Runtime 動態有號控制：消除重複程式碼、守住 DRY
- **畫面中文重點字卡**：涵蓋 4 種位元組乘積組合：S×S、S×U、U×S、U×U / recmul8_core 完成 524,288 筆向量窮舉驗證 / 9 個預埋 cell mutant 100% 抓出、零逃逸
- **畫面英文標題（`MainVideoEn`）**：Why Mixed-Sign Runtime Control Eliminates Code Duplication
- **畫面英文重點字卡**：4 Byte-Product Flavors: SxS, SxU, UxS, UxU / 524,288 Exhaustive Vectors Verified on recmul8_core / Zero Mutant Escapes Across 9 Injected Cell Mutants
- **程式化動畫規格**：2x2 sign-combination grid (`S×S`, `S×U`, `U×S`, `U×U`) mapped onto a single `recmul8_core` module block, paired with a green verification badge showing `524,288 vectors / 9 mutants: 100% caught`.

**【中文旁白】**  
如果沒有把 sgn_a_i 與 sgn_b_i 做成單一模組的輸入腳位，設計者往往得寫四份幾乎長一樣的 8 乘 8 乘法器，立刻破壞 DRY 單一維護原則。我們讓同一份算術引擎吃進兩個帶號位元，並在驗證階段把四種有號無號組合乘上 byte 與 fracture 模式，一共窮舉掃過 52 萬 4288 筆測試向量，同時抓出全部 9 個預埋的 mutant。把這顆 57.8 平方微米的 cell 打磨到百分之百可靠後，我們就能放心地把它當樂高積木往上組合。

**【English Narration】**  
Without runtime sgn_a_i and sgn_b_i ports on one shared module, you would have to maintain four nearly identical 8-by-8 multiplier variants—violating the DRY principle from day one. By feeding both sign flags into one unified engine, we exhaustively verified all four sign combinations across byte and fracture modes—524,288 vectors in total—while catching all nine injected cell mutants. Once this 57.8-square-micron building block is rock solid, we can stack it like verified silicon Lego bricks.

---

## Chapter 4｜Compose-up 數學與最棘手的混合有號運算（Composition Math & Solving Mixed-Sign Cross-Terms）

### `ch04_s01` — Physical Composition: INT16 (2x2 Grid) & INT32 (4x4 Grid) (`hybrid` · ZH ~39.5s / EN ~36.7s · 比例 1.08x)

- **畫面中文標題（`MainVideoZh`）**：實體組合：INT16（2×2 網格）與 INT32（4×4 網格）
- **畫面中文重點字卡**：INT16 = 4 顆 INT8 子積按 2¹⁶、2⁸、2⁰ 加權組合 / INT32 = 16 顆 INT8 子積展開於 4×4 byte 網格 / 手算驗證：-12,345 × 6,789 = -83,810,205 ✓
- **畫面英文標題（`MainVideoEn`）**：Physical Composition: INT16 (2x2 Grid) & INT32 (4x4 Grid)
- **畫面英文重點字卡**：INT16 = 4x INT8 Sub-Products Weighted by 2^16, 2^8, 2^0 / INT32 = 16x INT8 Sub-Products Over a 4x4 Byte Grid / Verified Example: -12,345 x 6,789 = -83,810,205
- **程式化動畫規格**：Animated 2x2 (INT16) expanding into 4x4 (INT32) byte-grid diagram over dark matrix backdrop, with the hand-checked arithmetic walkthrough `Ah=-49, Al=199, Bh=26, Bl=133 -> -83,810,205` lighting up step by step.
- **AI 插畫提示詞**：`Isometric dark-tech 4x4 crystalline compute array on deep navy (#0B1020) showing 16 glowing cyan and amber silicon cells connected by tiered optical adder pathways, calm darker left side for equations, 16:9 widescreen, strictly no text`

**【中文旁白】**  
有了穩固的 INT8 cell，往上組合成 INT16 與 INT32 的數學就很直觀：把寬運算元切成一個個 byte。以 INT16 為例，A 乘 B 展開成 Ah 乘 Bh 左移 16 位元、加上交叉項左移 8 位元，再加上 Al 乘 Bl，剛好由四顆 recmul8_core 實體完成。我們拿負 12345 乘 6789 驗算：高 byte 當作有號數取負 49 與 26，低 byte 當作無號數取 199 與 133，四項加權求和精確算出負 8381 萬 0205。同理擴展到 4 乘 4 的 byte grid，就是 16 顆 INT8 cell 實體組成的 INT32！

**【English Narration】**  
With a verified INT8 core in hand, composing up to INT16 and INT32 is pure byte tiling. For INT16, A times B splits into Ah-times-Bh shifted by 16 bits, cross-terms shifted by 8 bits, and Al-times-Bl—mapped directly onto four physical recmul8_core instances. Checking minus 12,345 times 6,789: signed high bytes minus 49 and 26, combined with unsigned low bytes 199 and 133, sum exactly to minus 83,810,205. Extend that pattern across a 4-by-4 byte grid, and 16 physical INT8 cells assemble into INT32.

---

### `ch04_s02` — The Real Arithmetic Trap: Mixed-Sign Cross-Terms (`diagram` · ZH ~39.8s / EN ~33.8s · 比例 1.18x)

- **畫面中文標題（`MainVideoZh`）**：Compose-up 真正陷阱：混合有號交叉項
- **畫面中文重點字卡**：僅最高位 byte 帶負號權重，其餘低位 byte 皆為無號數 / 角落為 S×S、邊界為 S×U / U×S、內部 9 顆為 U×U / 透過加權 dot-matrix ＋ 隨模式切換之 cst_sign_ext 一次解決
- **畫面英文標題（`MainVideoEn`）**：The Real Arithmetic Trap: Mixed-Sign Cross-Terms
- **畫面英文重點字卡**：Only the Most Significant Byte Is Signed; Lower Bytes Unsigned / Corner Cell = SxS, Borders = SxU / UxS, Interior = UxU / Solved via Weighted Dot-Matrix & Mode-Dependent cst_sign_ext
- **程式化動畫規格**：4x4 byte-grid heatmap color-coding the 16 sub-products by sign flavor (1 red/amber S×S top-left corner, 6 purple S×U and U×S border cells, 9 cyan U×U cells), pointing into `bitmatrix.py` weighted column matrix with mode-dependent `cst_sign_ext`.

**【中文旁白】**  
不過這張 4 乘 4 格子底下，藏著整個算術設計最容易寫錯的陷阱：只有最高位的 byte 帶負號權重，其餘低位 byte 全部都是無號數。也就是說，左上角那顆是 signed 乘 signed，第一列與第一行邊界是 signed 乘 unsigned 的混合有號運算，其餘九顆則是 unsigned 乘 unsigned。這四種帶號方式混在一起，sign extension 一不小心就會算爆。我們的做法是把整個展開塞進 bitmatrix.py 的加權 dot-matrix 裡，搭配隨模式切換的全域 Baugh-Wooley 補償常數 cst_sign_ext，一次乾淨解決。

**【English Narration】**  
Hidden inside that 4-by-4 grid is the hardest arithmetic trap in composable multipliers: only the most significant byte carries a negative sign weight, while every lower byte is unsigned. That means the top-left corner cell is signed-by-signed, the border cells are mixed signed-by-unsigned and unsigned-by-signed, and the remaining nine are unsigned-by-unsigned. Rather than ad-hoc sign patching, we feed the full decomposition into bitmatrix.py's weighted dot-matrix with a mode-dependent Baugh-Wooley sign-extension constant, cst_sign_ext, resolving every sign rule in one clean matrix.

---

### `ch04_s03` — From Bit-Matrix to Silicon: Booth, Dadda & Kogge-Stone (`diagram` · ZH ~34.4s / EN ~27.9s · 比例 1.23x)

- **畫面中文標題（`MainVideoZh`）**：從 Bit-Matrix 到可合成矽智財：Booth、Dadda 與 Kogge-Stone
- **畫面中文重點字卡**：Bit-Matrix 產生器已於 width=32 驗證完備 / 交叉項縮減樹：支援 Dadda / Wallace / CSA 架構軸 / 末端進位傳播加法器：採用 Kogge-Stone 衝刺高頻
- **畫面英文標題（`MainVideoEn`）**：From Bit-Matrix to Silicon: Booth, Dadda & Kogge-Stone
- **畫面英文重點字卡**：Bit-Matrix Generator Already Proven Up to Width=32 / Cross-Term Reduction: Dadda / Wallace / CSA Reduction Trees / Final Carry-Propagate Adder: Kogge-Stone for High Fmax
- **程式化動畫規格**：Horizontal compiler-to-RTL pipeline flow: `Weighted Bit-Matrix + cst_sign_ext` -> `Dadda / CSA Reduction Tree` -> `Kogge-Stone Final CPA`, showing clean SystemVerilog emission.

**【中文旁白】**  
這麼做還能帶來極大的開發綜效：我們原本的 bitmatrix.py 引擎，已經在 width 等於 32 的有號乘法器上驗證過 Booth radix-4、Dadda 與 Wallace 縮減樹，以及末端的 Kogge-Stone 快速加法器。因此 compose-up 並不需要重寫一套算術底層，只是在既有 dot-matrix 上把不同權重的 byte 子積擺對欄位、再把 sign 常數換成依精度模式查表。站在已經驗證過的算術引擎上延伸，風險遠低於從頭手寫進位邏輯。

**【English Narration】**  
This design unlocks massive engineering leverage: our existing bitmatrix.py engine is already proven up to width 32 with Booth radix-4 encoding, Dadda and Wallace reduction trees, and a high-speed Kogge-Stone final adder. Instead of hand-coding fragile carry networks from scratch, composition simply places byte-weighted sub-products into the dot-matrix columns and parameterizes the sign-extension constant per mode. Extending a battle-tested arithmetic generator keeps functional risk dramatically lower.

---

## Chapter 5｜Spatial ↔ Temporal DSE 旋鈕與 Carry-Save 初步提速（Spatial vs. Temporal DSE Knobs & Carry-Save Speedups）

### `ch05_s01` — Don't Hardcode the Tradeoff: Budget-Driven DSE Knobs (`diagram` · ZH ~39.3s / EN ~35.4s · 比例 1.11x)

- **畫面中文標題（`MainVideoZh`）**：不在設計期寫死折衷：Budget-Driven DSE 可調參數
- **畫面中文重點字卡**：Spatial：平行擺放 4 或 16 顆 cell、II=1、極致吞吐 / Temporal：單顆 cell 分時多工複用（II=6 / II=18） / Temporal 面積劇降：INT16 省 40%、INT32 省 73%
- **畫面英文標題（`MainVideoEn`）**：Don't Hardcode the Tradeoff: Budget-Driven DSE Knobs
- **畫面英文重點字卡**：Spatial: 4 or 16 Parallel Cells, II=1, Maximum Throughput / Temporal: 1 Shared Cell Time-Multiplexed (II=6 / II=18) / Temporal Saves 40% Area on INT16 & 73% on INT32
- **程式化動畫規格**：Animated trade-off chart comparing `spatial` vs. `temporal` in ASAP7: INT16 area `188.7 -> 114.0 µm²` (-40%, II=6), INT32 area `730.8 -> 189.6 µm²` (-74% vs plain spatial / -73% vs `704.9 µm²` csa, II=18), routed by `explore.py` spec budgets.

**【中文旁白】**  
當你同時有 INT16 跟 INT32 需求時，一個經典的架構問題來了：到底要放滿 16 顆 cell 拼單週期吞吐量，還是只放一顆 cell 分 16 個週期慢慢算？我們的答案是不在設計期寫死，而是做成 budget-driven 的 DSE 可調參數！選 spatial 變體時，Initiation Interval 等於 1，每拍吐出一筆結果；選 temporal 變體時，只用單顆 cell 分時多工，INT16 面積直接砍到 114 平方微米，INT32 更是只要 189.6 平方微米，比 spatial_csa 足足省下 73% 面積，代價則是 II 拉長到 6 與 18。

**【English Narration】**  
Once you compose INT16 and INT32, a classic hardware dilemma appears: instantiate 16 parallel cells for single-cycle throughput, or time-multiplex one cell over many cycles? Rather than hardcoding one choice, we expose spatial versus temporal as a budget-driven DSE knob. Spatial achieves an Initiation Interval of 1 for peak throughput. Temporal reuses a single cell, shrinking INT16 down to 114 square microns and INT32 to just 189.6 square microns—73 percent smaller than spatial_csa—at the cost of II values of 6 and 18.

---

### `ch05_s02` — Carry-Save Accumulator Rescues Temporal Fmax (+28% / +40%) (`diagram` · ZH ~36.1s / EN ~36.7s · 比例 1.02x)

- **畫面中文標題（`MainVideoZh`）**：Carry-Save 累加器拉回 Temporal 頻率（+28% / +40%）
- **畫面中文重點字卡**：基本 Temporal 每週期皆須走完長進位鏈加法 / temporal_cs 以 Sum + Carry 雙向量暫存器保留累加 / INT16：0.71→0.91 GHz（+28%）｜INT32：0.47→0.66 GHz（+40%）
- **畫面英文標題（`MainVideoEn`）**：Carry-Save Accumulator Rescues Temporal Fmax (+28% / +40%)
- **畫面英文重點字卡**：Plain Temporal Pays Full Carry Propagation Every Cycle / temporal_cs Keeps Accumulator in Sum + Carry Form / INT16: 0.71->0.91 GHz (+28%) | INT32: 0.47->0.66 GHz (+40%)
- **程式化動畫規格**：Before/after loop diagram for `temporal` vs `temporal_cs`: top loop highlights slow 64-bit CPA inside every iteration (`0.71 / 0.47 GHz`); bottom loop replaces it with fast 3:2 carry-save registers pushing Fmax up to `0.91 / 0.66 GHz` before final CPA.

**【中文旁白】**  
不過實測早期的 temporal 變體時，我們立刻看到一個速度瓶頸：它每累積一個 byte 子積，就要跑一次長進位傳播加法，導致 INT16 只有 0.71 GHz，INT32 更跌到 0.47 GHz。解法也很經典：在累加迴圈裡導入 carry-save 暫存器，也就是 temporal_cs 變體！在迴圈中間只保存 sum 與 carry 兩條向量、延後到最後一拍才做總進位，立刻把 INT16 拉到 0.91 GHz 提升 28%，INT32 更衝到 0.66 GHz 大漲 40%，而且面積只增加約兩成。

**【English Narration】**  
Yet early measurements of our plain temporal variants hit an immediate speed wall: propagating a full carry every accumulation cycle dragged INT16 down to 0.71 GHz and INT32 to 0.47 GHz. The fix is a classic hardware upgrade—our temporal_cs carry-save accumulator. Instead of resolving full carries inside every loop iteration, we hold sum and carry vectors separately until the final cycle. That boosts INT16 by 28 percent to 0.91 GHz and lifts INT32 by 40 percent to 0.66 GHz for modest register overhead.

---

### `ch05_s03` — Structured CSA Reduction: Spatial INT32 +36% Fmax & Half Power (`diagram` · ZH ~35.1s / EN ~35.0s · 比例 1.00x)

- **畫面中文標題（`MainVideoZh`）**：結構化 CSA 縮減樹：Spatial INT32 頻率 +36%、功耗腰斬
- **畫面中文重點字卡**：平坦樹狀加法重整為結構化 Carry-Save 縮減樹（spatial_csa） / INT32 Fmax：0.77 GHz → 1.05 GHz（+36%） / INT32 功耗大幅下降：4,174.6 µW → 2,169.4 µW（-48%）
- **畫面英文標題（`MainVideoEn`）**：Structured CSA Reduction: Spatial INT32 +36% Fmax & Half Power
- **畫面英文重點字卡**：Flat Tree Summation -> Structured Carry-Save Reduction (spatial_csa) / INT32 Fmax: 0.77 GHz -> 1.05 GHz (+36%) / INT32 Power Drops 4,174.6 uW -> 2,169.4 uW (-48%)
- **程式化動畫規格**：Bar comparison between `int32_mul` (spatial baseline) and `int32_mul_csa` (`spatial_csa`): Fmax jumps `0.77 -> 1.05 GHz`, area drops slightly `730.8 -> 704.9 µm²`, and default-toggle power plunges `4174.6 -> 2169.4 µW`.

**【中文旁白】**  
同樣的結構化思維也用在 spatial 變體上。原本 INT32 spatial 直接把 16 顆子積餵進平坦樹狀加法，雖然 II 等於 1，Fmax 卻只有 0.77 GHz，功耗更高達 4174.6 微瓦。當我們把縮減樹重整為結構化 CSA 的 spatial_csa 後，不只面積小降到 704.9 平方微米，Fmax 一舉跳上 1.05 GHz 大增 36%，功耗更是幾乎腰斬到 2169.4 微瓦！做到這裡，基本結構都對了，但這還遠不是它的極限——真正的硬仗在下一章。

**【English Narration】**  
Applying structured reduction to our spatial variants paid off just as dramatically. Plain INT32 spatial fed all 16 sub-products into a flat adder tree, capping Fmax at 0.77 GHz and burning 4,174.6 microwatts. Reorganizing that network into a structured carry-save tree—spatial_csa—trimmed area slightly to 704.9 square microns, boosted Fmax by 36 percent to 1.05 GHz, and cut power nearly in half to 2,169.4 microwatts. With the structural baseline solid, the real timing-tuning battle begins next.

---

## Chapter 6｜Timing Tuning 實戰（上）：PIPELINE 參數與 Cut A/B 精準切刀（Timing Tuning Part 1: Cell PIPELINE & Cut A vs. Cut B）

### `ch06_s01` — Core Insight: Parameterized PIPELINE Reverses 49% Fmax Drop (`hybrid` · ZH ~40.0s / EN ~36.7s · 比例 1.09x)

- **畫面中文標題（`MainVideoZh`）**：核心洞見：參數化 PIPELINE 救回 49% 掉速危機
- **畫面中文重點字卡**：純組合邏輯 cell 使 reconfig_mul8 單級擠進 ~25 級邏輯 / Fmax 慘跌：1.93 GHz → 0.99 GHz（-49%） / PIPELINE=1 暫存 nibble 子積 → 救回 1.81 GHz（守住 DRY）
- **畫面英文標題（`MainVideoEn`）**：Core Insight: Parameterized PIPELINE Reverses 49% Fmax Drop
- **畫面英文重點字卡**：Combinational Cell Crammed ~25 Levels into reconfig_mul8 / Fmax Collapsed: 1.93 GHz -> 0.99 GHz (-49%) / PIPELINE=1 Registers Sub-Products -> 1.81 GHz (DRY Preserved)
- **程式化動畫規格**：Visual timeline over dark chip pipeline backdrop showing `reconfig_mul8` collapsing `1.93 -> 0.99 GHz (-49%)` when `recmul8_core` is combinational, then recovering to `1.81 GHz` via `PIPELINE=1` parameter without duplicating RTL.
- **AI 插畫提示詞**：`Dark-tech isometric pipeline illustration on deep navy (#0B1020) showing glowing cyan silicon register latches cleanly slicing a long amber combinational logic wave into two balanced half-waves, dark upper area for metrics, 16:9 widescreen, strictly no text`

**【中文旁白】**  
進到整支影片最硬派的 Timing Tuning 實戰！第一個危機出現在共用 cell 上。為了讓 compose 路徑可以彈性切管線，我們起初把 recmul8_core 做成純組合邏輯；結果單獨包成 reconfig_mul8 時，大約 25 級邏輯全擠在同一個時脈週期，Fmax 從 1.93 GHz 慘跌 49% 到 0.99 GHz！如果為此複製一份不同管線的 cell，又違反 DRY 原則。我們的解法是在共用 cell 加上 PIPELINE 參數：compose 設 0，reconfig 設 1，直接在 nibble 子積跟後段加法之間切一刀，一口氣把 reconfig_mul8 救回 1.81 GHz！

**【English Narration】**  
Now we hit the hardcore timing-tuning centerpiece! Our first crisis struck the shared cell itself. Keeping recmul8_core purely combinational helped composed wrappers, yet inside standalone reconfig_mul8 it crammed roughly 25 logic levels into one cycle—crashing Fmax by 49 percent from 1.93 down to 0.99 GHz. Forking a second cell would violate the DRY principle. Instead, we added a PIPELINE parameter to recmul8_core: composed wrappers set zero, while reconfig_mul8 sets one—inserting registers between nibble sub-products and summation to recover Fmax back to 1.81 GHz.

---

### `ch06_s02` — STA Baseline: Deep Combinational Cones & High-Fanout Launch (`diagram` · ZH ~42.2s / EN ~36.7s · 比例 1.15x)

- **畫面中文標題（`MainVideoZh`）**：OpenSTA 基線剖析：深組合路徑與高 Fanout 起點
- **畫面中文重點字卡**：ASAP7 Gate Netlist 實測 report_checks（TT 0.7V 25C） / INT16 Spatial：766.7 ps（21 級、起點 Fanout=29 → 105.4 ps） / INT32 Spatial：1,276.5 ps（39 級）→ 適合前饋管線切刀
- **畫面英文標題（`MainVideoEn`）**：STA Baseline: Deep Combinational Cones & High-Fanout Launch
- **畫面英文重點字卡**：OpenSTA report_checks on ASAP7 Gate Netlist (TT 0.7V 25C) / INT16 Spatial: 766.7 ps (21 Levels, Launch Fanout=29 -> 105.4 ps) / INT32 Spatial: 1,276.5 ps (39 Levels) -> Ideal for Feed-Forward Cuts
- **程式化動畫規格**：Two critical-path profile bars from OpenSTA `report_checks`: INT16 spatial (`766.7 ps`, 21 levels, highlighted red launch FF fanout=29 / `105.4 ps` clk-to-Q) vs. INT32 spatial (`1276.5 ps`, 39 levels, evenly distributed cone), mapping Cut A and Cut B locations.

**【中文旁白】**  
接著我們對 spatial 變體跑 OpenSTA 靜態時序分析。在 Yosys 產出的 gate netlist 上量到：INT16 關鍵路徑長達 766.7 ps、21 級邏輯，其中起點暫存器的 fanout 甚至衝到 29，光 clock-to-Q 延遲就被拖到 105.4 ps；INT32 更是誇張，39 級組合邏輯擠出 1276.5 ps 的高山。因為整個路徑延遲是均勻累積在前饋資料流上，沒有單一壞掉的 gate，這代表中段切 register 維持 II 等於 1 的 CP 值最高！我們鎖定了兩個參數化切點：cell 內部的 Cut A，以及 CSA 跟末端加法器之間的 Cut B。

**【English Narration】**  
Next, we ran OpenSTA `report_checks` on the synthesized spatial gate netlists. INT16 spatial measured 766.7 picoseconds across 21 logic levels, with a launch flip-flop fanout of 29 dragging clock-to-Q delay to 105.4 picoseconds. INT32 spatial stacked 39 logic levels into a 1,276.5-picosecond mountain. Because delay accumulates evenly along a feed-forward DAG with no single outlier gate hotspot, mid-cone pipelining preserves II=1 throughput cleanly. That gave us two parameterized cut points: Cut A inside the cell, and Cut B right before the final adder.

---

### `ch06_s03` — INT16 Is Cell-Bound: Cut B Alone Hurts, Cut A+B Hits 1.76 GHz (`diagram` · ZH ~42.9s / EN ~40.0s · 比例 1.07x)

- **畫面中文標題（`MainVideoZh`）**：INT16 屬於 Cell-Bound：單切 Cut B 反降，Cut A+B 衝 1.76 GHz
- **畫面中文重點字卡**：僅啟用 Cut B（stages=1）：1.23 GHz（比 plain spatial 還低 2%） / Cut A+B（stages=2）：1.32 → 1.76 GHz（Yosys 0.69；+33% vs CSA） / 註：同 RTL 於 Yosys 0.66 曾達 1.95 GHz；面積 263.2 µm²、功耗 +27%
- **畫面英文標題（`MainVideoEn`）**：INT16 Is Cell-Bound: Cut B Alone Hurts, Cut A+B Hits 1.76 GHz
- **畫面英文重點字卡**：Cut B Only (stages=1): 1.23 GHz (-2% vs Plain Spatial!) / Cut A+B (stages=2): 1.32 -> 1.76 GHz (Yosys 0.69; +33% vs CSA) / Note: Yosys 0.66 Mapped Same RTL to 1.95 GHz; Area 263.2 um2, +27% Power
- **程式化動畫規格**：INT16 progression chart: `spatial` (`1.26 GHz`) -> `spatial_csa` (`1.32 GHz`) -> `Cut B only s1` (`1.23 GHz`, red X) -> `Cut A+B s2` (`1.76 GHz` under Yosys 0.69, annotated footnote: `1.95 GHz` under Yosys 0.66 ABC mapping; `557.8 µW` after 2026-09-29 flop-power fix).

**【中文旁白】**  
實測這兩刀之後，第一個重要現象出現了：INT16 跟 INT32 切錯刀不但沒變快，反而還會變慢！INT16 的縮減樹只有四項很淺，真正的瓶頸在共用 cell 裡面——屬於 cell-bound。如果我們只切 tree 後段的 Cut B，Fmax 反而從 1.26 掉到 1.23 GHz；必須開啟 Cut A 搭配 Cut B 兩級切刀，Fmax 才從 1.32 一口氣跳上 Yosys 0.69 實測的 1.76 GHz！這裡也誠實交代工具差異：同一份 RTL 在舊版 Yosys 0.66 的 abc gate mapping 下曾跑出 1.95 GHz，差別純粹來自標準元件的選用差異，並不是 RTL 改動。

**【English Narration】**  
Testing those two cuts revealed a crucial insight: cutting the wrong stage actually slows the circuit down. INT16 has a shallow four-term reduction tree, so its bottleneck sits inside the shared cell—it is cell-bound. Enabling only Cut B dropped Fmax slightly to 1.23 GHz. Only enabling Cut A plus Cut B pushed Fmax from 1.32 up to 1.76 GHz on Yosys 0.69. Note one transparent toolchain detail: the exact same RTL hit 1.95 GHz on earlier Yosys 0.66 purely due to different ABC standard-cell mapping, not any RTL change.

---

### `ch06_s04` — INT32 Is Tree-Bound: Cut B Alone Jumps +48% to 1.14 GHz (`diagram` · ZH ~36.6s / EN ~36.2s · 比例 1.01x)

- **畫面中文標題（`MainVideoZh`）**：INT32 屬於 Tree-Bound：單切 Cut B 飆升 48% 達 1.14 GHz
- **畫面中文重點字卡**：強開 Cut A+B（stages=2）：面積膨脹至 953.6 µm² 且退回 1.07 GHz / 僅啟用 Cut B（stages=1）：0.77 → 1.14 GHz（較 plain spatial +48%） / 面積較 CSA 僅 +7%（752.3 µm²），功耗反而省 15%（1,844.9 µW）
- **畫面英文標題（`MainVideoEn`）**：INT32 Is Tree-Bound: Cut B Alone Jumps +48% to 1.14 GHz
- **畫面英文重點字卡**：Cut A+B (stages=2): Bloats to 953.6 um2 & Drops to 1.07 GHz / Cut B Only (stages=1): 0.77 -> 1.14 GHz (+48% vs Plain Spatial) / Area Only +7% vs CSA (752.3 um2) & Power -15% (1,844.9 uW)
- **程式化動畫規格**：INT32 progression chart: `spatial` (`0.77 GHz`) -> `spatial_csa` (`1.05 GHz`) -> `Cut B only s1` (`1.14 GHz`, green check, `752.3 µm²`, `1844.9 µW`) vs `Cut A+B s2` (`1.07 GHz`, `953.6 µm²`, red X).

**【中文旁白】**  
反過來看 INT32，結果完全相反！INT32 有 16 項子積的 CSA 樹跟 64 位元末端加法器，起初屬於 tree-bound。如果強迫打開 cell 裡面的 Cut A，面積會暴增到 953.6 平方微米，Fmax 反而倒退到 1.07 GHz；反之，只在 reduction 跟 CPA 之間單切 Cut B，Fmax 就從原本的 0.77 一路爬上 1.14 GHz 提升 48%，面積比 csa 只多 7%，功耗反而省下 15% 降到 1844.9 微瓦！INT16 切 cell、INT32 切 tree，因為它們的關鍵路徑根本在不同地方。

**【English Narration】**  
Flip over to INT32, and the exact opposite happens! With 16 sub-products feeding a deep CSA tree and a 64-bit final adder, baseline INT32 is tree-bound. Forcing Cut A inside the cell bloats area to 953.6 square microns and regresses Fmax to 1.07 GHz. Enabling only Cut B between CSA reduction and the Kogge-Stone adder pushes Fmax up 48 percent from 0.77 to 1.14 GHz, adding just 7 percent area over spatial_csa while reducing power by 15 percent to 1,844.9 microwatts.

---

## Chapter 7｜Timing Tuning 實戰（下）：兩次誤判踩雷、Netlist 鑑識與 1.14 GHz 均衡極限（Timing Tuning Part 2: Two Wrong Guesses, Netlist Forensics & the 1.14 GHz Ceiling）

### `ch07_s01` — Plot Twist: Two Intuition-Based Cuts Both Missed the Bottleneck (`hybrid` · ZH ~38.5s / EN ~36.7s · 比例 1.05x)

- **畫面中文標題（`MainVideoZh`）**：劇情反轉：兩次憑直覺切刀都沒打中真正瓶頸
- **畫面中文重點字卡**：誤判 1：「瓶頸仍在 CSA 樹」→ 實作 stages=3 → 917 ps（1.09 GHz） / 誤判 2：「64-bit CPA 是下一瓶頸」→ 規劃拆解 CPA / 點醒關鍵一問：「OpenSTA 數據真的這樣說嗎？」
- **畫面英文標題（`MainVideoEn`）**：Plot Twist: Two Intuition-Based Cuts Both Missed the Bottleneck
- **畫面英文重點字卡**：Guess 1: 'CSA Tree Is Still Bottleneck' -> Built stages=3 -> 917 ps (1.09 GHz) / Guess 2: '64-Bit CPA Is Next Bottleneck' -> Planned CPA-Split / Wake-Up Question: 'Did OpenSTA Actually Confirm That?'
- **程式化動畫規格**：Dramatic investigation card over dark circuit background showing two crossed-out intuition hypotheses (`stages=3` regressing to `917 ps / 1.09 GHz` vs `stages=1` `851 ps / 1.14 GHz`, and planned `CPA-split`) halted by the red STA wake-up check.
- **AI 插畫提示詞**：`Moody dark-tech hardware forensics illustration on deep navy (#0B1020) showing a glowing amber probe beam scanning deep into dense flattened silicon logic pathways with diagnostic pulse waves, calm darker left space for callouts, 16:9 widescreen, strictly no text`

**【中文旁白】**  
到這裡故事已經很精彩了嗎？還沒——真正的反轉現在才要上場！把 INT32 推到 1.14 GHz、critical path 851 ps 之後，我們當然想繼續往上衝 1.5 甚至 2 GHz。結果我們連續犯了兩次「先推論後動刀」的錯誤：第一次猜瓶頸還在 CSA 縮減樹，真的寫出 stages 等於 3 切深管線，一量竟然惡化成 917 ps、掉回 1.09 GHz；第二次又猜是 64 位元 Kogge-Stone 加法器太慢，正準備去拆 CPA 時，團隊被一句話點醒：「等一下，STA 真的這樣說嗎？」

**【English Narration】**  
Think the story peaks at 1.14 GHz? Not even close—the biggest plot twist happens right here. Trying to push INT32 below 851 picoseconds toward 1.5 or 2 GHz, we made two intuition-driven mistakes back to back. First, guessing CSA reduction was still the bottleneck, we implemented a deeper three-stage cut—and measured 917 picoseconds, regressing to 1.09 GHz! Second, assuming the 64-bit Kogge-Stone CPA was next, we planned a CPA split until one question stopped us cold: 'Wait—did OpenSTA actually confirm that?'

---

### `ch07_s02` — Flattened Netlist Forensics: Tracing `_NNN_` with `all_fanin` (`diagram` · ZH ~36.3s / EN ~35.4s · 比例 1.03x)

- **畫面中文標題（`MainVideoZh`）**：Flatten Netlist 鑑識：用 `all_fanin` 追查匿名 `_NNN_`
- **畫面中文重點字卡**：Yosys flatten 後將 stage register 轉為匿名 `_NNN_` 名稱 / Step 1：量測驅動 `p_o` 路徑 → CPA 段僅 803.5 ps（第二名！） / Step 2：對 851 ps 終點 `_20872_` 跑 `all_fanin` → 未連往 `p_o`
- **畫面英文標題（`MainVideoEn`）**：Flattened Netlist Forensics: Tracing `_NNN_` with `all_fanin`
- **畫面英文重點字卡**：Yosys Flattens Stage Registers to Anonymous `_NNN_` Names / Step 1: Measure Paths Driving `p_o` -> CPA Segment = 803.5 ps (2nd!) / Step 2: Trace 851 ps Endpoint `_20872_` via `all_fanin` -> Not `p_o`!
- **程式化動畫規格**：Step-by-step OpenSTA netlist connectivity trace diagram: `p_o` backwards to 64 product regs measures `803.5 ps`; meanwhile the true `851 ps` path ends at anonymous FF `_20872_` and traces via `all_fanin` back to `_20594_` (input port operand reg).

**【中文旁白】**  
這時候有一個真實工程難題：Yosys 合成 flatten 後，所有 stage register 都變成 _20872_ 這種匿名編號，根本看不出哪一段屬於誰。於是我們不靠猜測，直接用 OpenSTA 做 Netlist 連通性鑑識：第一步，找出直接驅動輸出腳位 p_o 的 64 顆 product register，實測整個 CPA 段只有 803.5 ps，根本不是最慢那段！第二步，針對 851 ps 最關鍵路徑的終點 _20872_ 往下游追蹤並跑 all_fanin 反推起點，這才驚覺它根本沒連到輸出腳位！

**【English Narration】**  
Here we hit a practical EDA obstacle: Yosys flattens stage registers into anonymous `_NNN_` names like `_20872_`, hiding which pipeline stage owns which path. So we stopped guessing and ran netlist connectivity forensics in OpenSTA. First, isolating paths ending at the 64 registers driving output `p_o` proved the entire CPA segment takes only 803.5 picoseconds—second place, not the bottleneck! Second, tracing downstream from the critical 851-picosecond endpoint `_20872_` and running `all_fanin` back to `_20594_` revealed it never touches the output ports at all.

---

### `ch07_s03` — True Culprit: Shared Cell's 22-Level Carry Chain (851 ps) (`diagram` · ZH ~34.9s / EN ~34.2s · 比例 1.02x)

- **畫面中文標題（`MainVideoZh`）**：真兇現形：共用 Cell 內部 22 級進位鏈（851 ps）
- **畫面中文重點字卡**：851 ps 路徑 = Operand Reg → recmul8_core → Sub-Product Reg / Cell 後段加法器內含 22 級複合 OAI/AOI 邏輯閘鏈 / 為何 CPA 拆刀與 stages=3 全無效：兩者皆未觸及 Cell 段
- **畫面英文標題（`MainVideoEn`）**：True Culprit: Shared Cell's 22-Level Carry Chain (851 ps)
- **畫面英文重點字卡**：851 ps Path = Operand Reg -> recmul8_core -> Sub-Product Reg / 22 Logic Levels of Compound OAI/AOI Gates in Cell Adder / Why CPA-Split & stages=3 Failed: Neither Touched the Cell!
- **程式化動畫規格**：3-stage delay breakdown of `int32_mul_pipe` (`stages=1`): Stage 1 Cell (`851 ps`, red critical badge, 22-level OAI/AOI carry chain) | Stage 2 CSA Reduction (`< 800 ps`) | Stage 3 Kogge-Stone CPA (`803.5 ps`).

**【中文旁白】**  
真相徹底大白！這條 851 ps 的起點是吃進 input port 的 operand register，終點則是 sub-product register——換句話說，這條最慢路徑就是共用的 recmul8_core 本身，裡面整整串了 22 級複合 OAI 與 AOI 進位鏈！這也瞬間解釋了為什麼我們前面兩刀全白忙一場：換 adder 或切深 CSA reduction，打的根本不是 cell 那一段；而開啟原本的 Cut A 沒有效，則是因為它切在較輕的 nibble 端，真正重的是後段部分積加法。

**【English Narration】**  
The truth snapped into focus: that 851-picosecond path starts at an operand register fed by input ports and ends at a sub-product register. In other words, the critical path is the shared recmul8_core itself—22 levels of compound OAI and AOI carry gates inside the cell adder! That immediately explains why both earlier attempts failed: swapping the adder or splitting CSA reduction never touched the cell stage, while existing Cut A sliced the lighter nibble side instead of the heavier partial-product adder.

---

### `ch07_s04` — 851 ps Delay Floor (1.14 GHz Ceiling) & The STA-First Rule (`diagram` · ZH ~38.8s / EN ~34.6s · 比例 1.12x)

- **畫面中文標題（`MainVideoZh`）**：851 ps 延遲地板（1.14 GHz 極限）與 STA-First 鐵律
- **畫面中文重點字卡**：三段均衡卡在 ~800–850 ps：Cell 851｜CPA 803.5｜Reduction <800 ps / 單切一段立刻撞上下一道牆；多刀反被 Flop overhead 吃掉 / 寫入 SKILL.md 鐵律：動刀前先用 STA 確認歸屬，改完再量一次
- **畫面英文標題（`MainVideoEn`）**：851 ps Delay Floor (1.14 GHz Ceiling) & The STA-First Rule
- **畫面英文重點字卡**：Balanced ~800-850 ps Floor: Cell 851 | CPA 803.5 | Reduction <800 ps / Cutting One Stage Hits the Next Wall; Multi-Cuts Add Flop Overhead / New Law in SKILL.md: Measure STA First, Cut Second, Re-Measure
- **程式化動畫規格**：Equilibrium ceiling diagram showing three balanced delay bars around ~800–850 ps (`Cell 851 ps`, `Reduction <800 ps`, `CPA 803.5 ps`) capping Fmax at `1.14 GHz`, plus callouts listing architectural next steps (redesign cell partial-product adder, P&R in OpenROAD) and the codified `STA-first` engineering rule.

**【中文旁白】**  
更關鍵的結論是：三段延遲其實已經均衡卡在 800 到 850 ps 之間——cell 851 ps、CPA 803.5 ps、reduction 不到 800 ps。這意味著 1.14 GHz 就是這套 RTL 架構在 pre-layout 下的均衡極限：單切任何一段，另一段立刻封頂；同時多切幾刀又會被 register 的 overhead 與繞線複雜度吃掉。因此我們把 INT32 定案在 stages 等於 1，並把這兩次踩雷濃縮成一條寫進 SKILL.md 的鐵律：動刀前先用 STA 量歸屬，切完再量確認瓶頸真的移動，絕不靠直覺猜！

**【English Narration】**  
Even more revealing, all three pipeline stages sit in tight equilibrium between 800 and 850 picoseconds: cell at 851, CPA at 803.5, and reduction below 800. That makes 1.14 GHz the true pre-layout equilibrium ceiling of this RTL topology—cutting any single stage immediately hits the next 800-picosecond wall, while deeper cuts add register overhead. So we ship INT32 at stages=1 and codify one golden rule into SKILL.md: always verify critical-path ownership in STA before cutting, and re-measure after.

---

## Chapter 8｜零逃逸驗證把關、IP 交付與下集預告（Zero-Escape Verification, Variant Guide & Episode 2 Preview）

### `ch08_s01` — 100% Equivalence: Pure-Python Oracle + Latency + Mutant Gate (`diagram` · ZH ~38.8s / EN ~35.0s · 比例 1.11x)

- **畫面中文標題（`MainVideoZh`）**：100% 等價驗證：Pure-Python Oracle ＋ Latency ＋ Mutant Gate
- **畫面中文重點字卡**：全數 12 顆模組通過 Pure-Python Oracle 位元級比對 / Pipelined 變體額外檢查精確週期延遲：latency == 3 + stages / 零 Mutant 逃逸（每模組 5–9 個）＋ SymbiYosys width=8 佐證
- **畫面英文標題（`MainVideoEn`）**：100% Equivalence: Pure-Python Oracle + Latency + Mutant Gate
- **畫面英文重點字卡**：All 12 Modules Pass Bit-Exact Check vs. Pure-Python Oracle / Pipelined Variants Assert Exact Latency == 3 + Stages / Zero Mutant Escapes (5-9 Mutants/Module) + SymbiYosys Width=8
- **程式化動畫規格**：Verification sign-off scorecard listing `recmul8_core (524,288 / 9 mut)`, `reconfig_mul8 (131,072 / 6 mut)`, and all 10 composed INT16/INT32 variants (`6,169–60,169 vectors / 5 mut`, latency assertion `3 + stages`, 0 mutant escapes), plus SymbiYosys width=8 formal check.

**【中文旁白】**  
切完這麼多刀、支援這麼多模式，怎麼確保沒有一刀不小心把算術或管線期數改壞？這要看我們的雙層 Sign-off 驗收關卡。因為寬乘法器是開源 formal SAT solver 的天敵，我們把 pure-Python constructive oracle 與 mutant gate 當作主要 Sign-off 依據：每一個模組都必須與獨立的 Python 乘法及內積模型 bit-identical 一致，pipelined 變體還要額外檢查 latency 嚴格等於 3 加 stages，同時在 width 等於 8 接上 SymbiYosys 窮舉等價性檢查。全部 12 顆模組全數通過，零 mutant 逃逸！

**【English Narration】**  
With so many modes and pipeline cuts, how do we guarantee no edit broke arithmetic or pipeline latency? Because wide multipliers choke open-source SAT solvers, our primary sign-off relies on a pure-Python constructive oracle paired with a mutant gate—backed by SymbiYosys formal equivalence at width 8. Every variant must match an independent Python oracle bit for bit, pipelined variants must assert exact latency equal to 3 plus stages, and all injected mutants must be caught. All 12 modules passed with zero mutant escapes.

---

### `ch08_s02` — Complete ASAP7 PPA Guide: Pick the Variant for Your Budget (`diagram` · ZH ~36.1s / EN ~34.2s · 比例 1.06x)

- **畫面中文標題（`MainVideoZh`）**：ASAP7 PPA 完整選用指南：依預算精準挑選變體
- **畫面中文重點字卡**：獨立 INT8 / 2×INT4：選 reconfig_mul8（72.7 µm²、1.81 GHz） / 最高 II=1 吞吐：int16_mul_pipe（1.76 GHz）/ int32_mul_pipe（1.14 GHz） / 極致省面積：選 temporal（INT16 114.0 µm² / INT32 189.6 µm²）
- **畫面英文標題（`MainVideoEn`）**：Complete ASAP7 PPA Guide: Pick the Variant for Your Budget
- **畫面英文重點字卡**：Standalone INT8 / 2xINT4: reconfig_mul8 (72.7 um2, 1.81 GHz) / Peak Throughput (II=1): int16_mul_pipe (1.76 GHz) / int32_mul_pipe (1.14 GHz) / Minimum Area: temporal (INT16 114.0 um2 / INT32 189.6 um2)
- **程式化動畫規格**：Complete ASAP7 RVT TT 0.7V 25C decision table summarizing best variants per objective (`reconfig_mul8`, `int16_mul_pipe`, `int32_mul_pipe`, `spatial_csa`, `temporal`, `temporal_cs`) with exact area, Fmax, power, II, and latency figures.

**【中文旁白】**  
最後來看整套 IP 在 ASAP7 7 奈米下的選用速查表。如果只需要單顆 INT8 與 2×INT4，就選 reconfig_mul8，72.7 平方微米就能跑出 1.81 GHz。要最高 II 等於 1 的頻率，INT16 選 stages 等於 2 的 spatial_pipe 跑 1.76 GHz，INT32 選 stages 等於 1 的 spatial_pipe 跑 1.14 GHz。如果面積預算最緊繃，改選 temporal 變體，INT16 與 INT32 分別只要 114 與 189.6 平方微米。同一套產生器，吃進不同的設計預算，就能自動挑出最對味的可合成變體。

**【English Narration】**  
Here is your complete ASAP7 decision guide across all variants. For standalone INT8 and 2xINT4, pick reconfig_mul8 at 72.7 square microns and 1.81 GHz. For peak II=1 clock speed, choose int16_mul_pipe at 1.76 GHz and int32_mul_pipe at 1.14 GHz. If die area is tightest, switch to temporal at just 114.0 square microns for INT16 and 189.6 square microns for INT32. One parameterized generator automatically ranks and emits the exact synthesizable variant your spec budget demands.

---

### `ch08_s03` — Standalone Deliverable & Open Roadmap (`diagram` · ZH ~37.6s / EN ~28.8s · 比例 1.31x)

- **畫面中文標題（`MainVideoZh`）**：可獨立重生 IP 交付套件與下一步工程路線
- **畫面中文重點字卡**：自含完整套件：tools/ + regen.sh（完全無外部依賴） / 雙重整合方式：直接掛載 int32_mul.sv 或呼叫 recmul8_core 組陣列 / 下一代突破方向：重平衡 Cell 加法器 ＋ OpenROAD 實體 P&R
- **畫面英文標題（`MainVideoEn`）**：Standalone Deliverable & Open Roadmap
- **畫面英文重點字卡**：Self-Contained IP Package: tools/ + regen.sh (Zero External Dependencies) / Drop-In Integration: Use int32_mul.sv Directly or Tile recmul8_core / Next Engineering Frontier: Finer Cell Re-Cut & OpenROAD P&R
- **程式化動畫規格**：Deliverable package tree diagram (`rtl/`, `sdc/`, `ppa/`, `verify/`, `tools/`, `regen.sh`) showing two drop-in integration paths (direct precision module vs. custom `recmul8_core` array) and next-step P&R frontier.

**【中文旁白】**  
整份成果也已經打包成可完全脫離開發環境、獨立重生的 IP 套件：裡面不只包含所有可合成 SystemVerilog、對應的時脈限制條件 SDC、PPA 與驗證證據，還附上完整的 Python 產生器 tools 與一鍵腳本 regen.sh。你可以直接把 int32_mul.sv 丟進系統，也可以直接呼叫底層 recmul8_core 自組陣列。至於未來想再突破 1.14 GHz 極限，下一步就會是重切 cell 內部加法結構、加上 OpenROAD 實體繞線，以及支援更寬陣列的 SIMD 獨立讀取模式。

**【English Narration】**  
The final deliverable is packaged as a completely self-contained IP drop: synthesizable SystemVerilog, single-clock SDC constraints, PPA and equivalence reports, plus standalone Python generators and a one-command regen.sh script. You can instantiate modules like int32_mul.sv directly or tile recmul8_core into custom arrays. Pushing past the 1.14 GHz ceiling next requires rebalancing the partial-product adder inside the cell, running OpenROAD place-and-route, and adding wide-array SIMD split readout.

---

### `ch08_s04` — Coming in Episode 2: Same-Process ASAP7 Open-NPU Showdown (`hybrid` · ZH ~40.0s / EN ~33.3s · 比例 1.20x)

- **畫面中文標題（`MainVideoZh`）**：下集 Ep.2 預告：同製程 ASAP7 開源 NPU 硬派對決
- **畫面中文重點字卡**：抽離 NVDLA、Gemmini、VTA 與 PULP MAC 單元轉成純 Verilog / 對齊相同 I/O Wrapper ＋ 同一套 Yosys 0.69 & OpenSTA ASAP7 流程 / 面積、頻率、功耗與 Ops/µm² 誰勝出？歡迎追蹤下集實測揭曉！
- **畫面英文標題（`MainVideoEn`）**：Coming in Episode 2: Same-Process ASAP7 Open-NPU Showdown
- **畫面英文重點字卡**：Extracting NVDLA, Gemmini, VTA & PULP MAC Units to Pure Verilog / Matched I/O Wrappers + Identical Yosys 0.69 & OpenSTA ASAP7 Flow / Who Wins on Area, Fmax, Power & Ops/um2? Subscribe for Ep.2!
- **程式化動畫規格**：Dramatic Episode 2 teaser over dark-tech arena illustration: 4 open-NPU contenders (NVDLA, Gemmini, VTA, PULP) lining up alongside `NPU_INT8_16_32` entering a unified Yosys + OpenSTA ASAP7 benchmark pipeline.
- **AI 插畫提示詞**：`Cinematic dark-tech arena illustration on deep navy (#0B1020) showing five distinct glowing isometric silicon compute cores lined up in perspective entering a unified cyan laser measurement gate, dark left side for callout typography, 16:9 widescreen, strictly no text`

**【中文旁白】**  
從一開始橫評開源架構、設計出骨子裡是 INT4 的共用 cell、解決混合有號運算，到透過 OpenSTA Netlist 鑑識抓出 1.14 GHz 均衡極限，我們已經把這顆 IP 從零打磨到徹底成熟。不過還留著一個最刺激的問題還沒回答：如果把開頭那四家著名開源 NPU——NVDLA、Gemmini、VTA 與 PULP——的 MAC 單獨抽出來，包上相同的輸入輸出暫存器，丟進同一套 ASAP7 流程實跑，誰的面積、頻率與綜合能效會勝出？訂閱追蹤，我們下集同製程 PPA 實測對決見！

**【English Narration】**  
From mapping open-source NPUs and uncovering the INT4 atomic tile, to solving mixed-sign math and tracing flattened netlists to the 1.14 GHz equilibrium ceiling, we have built and tuned this IP from scratch. Yet one thrilling question remains: what happens when we extract the actual MAC units from NVDLA, Gemmini, VTA, and PULP, wrap them with identical register boundaries, and benchmark them head-to-head on this exact ASAP7 flow? Subscribe and stay tuned for our same-process showdown in Episode 2!

---
