# 中英雙語口述腳本審稿版（Bilingual Script Review）

> 本文件由 `validate_script.py` 依據 `scripts/script.json` 自動生成，供審閱技術內容、口述語氣與中英切換對齊狀況使用。

- **中文片名**：AI 如何改變 IP 設計與選用：從可重構 NPU INT-MAC 到 AI-Driven DSE 與 STA 調校實戰
- **英文片名**：How AI Reshapes IP Design & Selection: From Precision-Reconfigurable INT-MAC to AI-Driven DSE & STA Tuning
- **品牌識別**：角落浮水印 `assets/brand/arvinsa-logo-reverse.png`（公開教學版，已通過機密字詞與禁用技術詞審查）
- **語音設定**：中文男聲 `en-US-BrianMultilingualNeural` ／ 英文男聲 `en-US-BrianMultilingualNeural`
- **分鏡總數**：8 章、共 28 幕
- **預估總時長**：中文約 `19:33`、英文約 `17:34`、雙語對齊成片約 **`20:19`**

## 章節時長總覽

| 章節 | 標題 | 幕數 | 中文預估 | 英文預估 | 雙語對齊時長 |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Ch 1 | AI 如何改變我們設計 IP 與選用 IP？（How AI Reshapes IP Design & Selection） | 3 | 02:15 | 01:52 | 02:19 |
| Ch 2 | 業界座標地圖：為何開源 NPU 各自鎖定不同精度？（The Open-NPU Landscape: Four Reference INT-MAC Architectures） | 3 | 02:10 | 01:54 | 02:14 |
| Ch 3 | 主打 INT8、底層 INT4：從需求反推原子單元（Atomic Truth: Headline INT8, INT4-Tiled Inside） | 4 | 02:58 | 02:34 | 03:04 |
| Ch 4 | Compose-up 數學與部分積點陣圖（Dot-Matrix）壓縮（Composition Math & Solving Mixed-Sign Cross-Terms） | 3 | 01:58 | 01:49 | 02:03 |
| Ch 5 | AI-Driven DSE 選用：看懂 II 啟動間隔、Spatial 與 Temporal 權衡（AI-Driven DSE Knobs: Spatial vs. Temporal & Carry-Save Speedups） | 3 | 01:57 | 01:57 | 02:02 |
| Ch 6 | Timing Tuning 實戰（上）：從 Datapath 架構圖看懂 Cut A 與 Cut B（Timing Tuning Part 1: Datapath Cut Map & Cut A vs. Cut B） | 4 | 02:47 | 02:42 | 02:56 |
| Ch 7 | AI 帶來的 IP 設計綜合考量與 STA 時序均衡極限（Holistic AI-Driven IP Design Tradeoffs & The 1.14 GHz Equilibrium） | 4 | 02:46 | 02:29 | 02:52 |
| Ch 8 | IC 驗證簽核、AI DSE 速選指南與下集預告（Zero-Escape Sign-Off, AI DSE Selection & Episode 2 Preview） | 4 | 02:43 | 02:17 | 02:49 |

---

## Chapter 1｜AI 如何改變我們設計 IP 與選用 IP？（How AI Reshapes IP Design & Selection）

### `ch01_s01` — How AI Reshapes IP Design & Budget-Driven Selection (`hybrid` · ZH ~45.9s / EN ~39.6s · 比例 1.16x)

- **畫面中文標題（`MainVideoZh`）**：AI 如何改變 IP 設計與選用：從手寫一顆到自動探索
- **畫面中文重點字卡**：傳統作法：手寫單一固定 RTL，規格一改就得重來 / AI-Driven DSE：輸入面積、時脈與精度預算，自動探索最佳變體 / 實戰載體：單核 Runtime 切 INT8/2×INT4＋實例化組 INT16/32
- **畫面英文標題（`MainVideoEn`）**：How AI Reshapes IP Design & Budget-Driven Selection
- **畫面英文重點字卡**：Old Way: Hand-Code One Fixed RTL Variant & Hope It Fits / AI-Driven DSE: Input Area, Clock & Precision Budgets -> Emit Optimal IP / Runtime Switch (INT8 <-> 2xINT4) + Instantiation Scaling (INT16/32)
- **程式化動畫規格**：AI-Driven IP Design Space Exploration (DSE) closed-loop diagram over dark silicon core backdrop: Spec Budget -> AI Exploration Generator (`recmul8_core` + `compose_mul` + OpenSTA + Co-Sim) -> Ranked Synthesizable IP Deliverables.
- **AI 插畫提示詞**：`Isometric 3D translucent silicon NPU compute core splitting into a 2x2 grid of glowing electric-cyan and amber-gold sub-blocks on deep navy background (#0B1020) with calm darker left 40% for typography overlays, 16:9 widescreen, strictly no text`

**【中文旁白】**  
歡迎來到這堂深度晶片設計教學課。過去設計一顆算術 IP，工程師往往只能憑經驗手寫單一版本，一旦系統改了面積或時脈預算，整份 RTL 就得重改重驗。今天我們要帶你看 AI 如何徹底改變 IP 的設計與選用方式：透過 AI-Driven Design Space Exploration，也就是設計空間探索，把同一顆共用運算核心當作積木，依據你的系統預算自動產生並驗證最適合的變體。我們將以這顆支援四種精度的 NPU 整數乘加 IP 為實戰案例，帶你完整走過架構設計、面積時脈權衡與靜態時序調校。

**【English Narration】**  
Welcome to this deep-dive IC design tutorial. Traditionally, designing an arithmetic IP meant hand-coding one fixed RTL topology—and rewriting it whenever system area or clock budgets shifted. Today, we explore how AI changes the way we design and select IP through AI-Driven Design Space Exploration, or DSE. By pairing one verified compute cell with a parameterized generator and automated STA feedback, we can rapidly emit and verify the exact hardware variant your budget needs. Using a multi-precision NPU integer MAC IP as our hands-on example, let's walk through its architecture, tradeoffs, and timing tuning.

---

### `ch01_s02` — Design Contract: Runtime Pin vs. Instantiation-Time Config (`diagram` · ZH ~47.8s / EN ~38.3s · 比例 1.25x)

- **畫面中文標題（`MainVideoZh`）**：精準規格邊界：晶片上 Runtime 切換 vs. 實例化期固定
- **畫面中文重點字卡**：晶片上動態切換（reconfig_mul8）：mode_i 即時切換 INT8 ↔ 2×INT4 / 實例化期固定配置：INT16（4 核）、INT32（16 核）與 Spatial/Temporal / Sign-off 驗收：Golden Reference Model 協同模擬＋故障注入零漏網
- **畫面英文標題（`MainVideoEn`）**：Design Contract: Runtime Pin vs. Instantiation-Time Config
- **畫面英文重點字卡**：On-Silicon Runtime (reconfig_mul8): mode_i Toggles INT8 <-> 2xINT4 / Instantiation-Time Fixed: INT16 (4x), INT32 (16x), Spatial/Temporal / Sign-Off Gate: Golden Reference Model Co-Sim + Fault Injection (0 Escapes)
- **程式化動畫規格**：Two-layer reconfigurability boundary blueprint: Layer 1 highlights on-silicon runtime `mode_i` inside `reconfig_mul8` (`INT8 <-> 2xINT4`); Layer 2 shows elaboration/instantiation-time composition (`int16_mul*`, `int32_mul*`, `spatial`/`temporal`, `PIPELINE`) locked at RTL generation, gated by Golden Co-Sim + Fault Injection.

**【中文旁白】**  
動手寫第一行 RTL 之前，我們先把「可重構」的真實邊界講清楚，避免誤解。這顆 IP 分成兩層：第一層在晶片執行期、也就是 runtime，單顆 8 位元模組 reconfig_mul8 確實有一根 mode_i 腳位，可以每個週期動態切換 INT8 與兩路 INT4 內積；第二層在系統實例化期，也就是產生 RTL 當下，我們透過同一顆共用核心往上組出 INT16 與 INT32，搭配空間或分時結構，這些配置一旦實例化進晶片就固定了。同時全部變體都必須通過 Golden Reference Model、也就是黃金參考模型的位元精確協同模擬，加上故障注入測試零漏網才能簽核。

**【English Narration】**  
Before writing line one of RTL, let's be crystal clear about where reconfigurability actually lives. Our IP separates two layers. First, at runtime on silicon, the standalone 8-bit module reconfig_mul8 exposes a mode_i pin to toggle every cycle between INT8 and a two-lane INT4 inner product. Second, at instantiation time—when our generator emits RTL for your SoC—the same shared cell scales up into INT16 or INT32 across spatial or temporal topologies, which stay fixed once instantiated. Every emitted variant must pass bit-exact Golden Reference Model co-simulation and zero-escape fault injection.

---

### `ch01_s03` — Two-Episode Roadmap: AI-Driven IP Design & Tuning First (`diagram` · ZH ~41.0s / EN ~34.6s · 比例 1.18x)

- **畫面中文標題（`MainVideoZh`）**：雙集學習地圖：本集拆解從零設計與 AI DSE 調校
- **畫面中文重點字卡**：Ep.1（~15%）：4 大開源 NPU MAC 架構座標與精度取捨 / Ep.1（~85%）：共用核心設計、AI DSE 選用與 STA 切刀調校 / Ep.2 預告：同製程 ASAP7 7 奈米開源 MAC 實跑對決
- **畫面英文標題（`MainVideoEn`）**：Two-Episode Roadmap: AI-Driven IP Design & Tuning First
- **畫面英文重點字卡**：Ep.1 (~15%): 4 Well-Known Open-NPU MACs for Architectural Context / Ep.1 (~85%): Shared-Cell Design, AI-Driven DSE & STA Timing Tuning / Ep.2 Preview: Same-Process ASAP7 Head-to-Head Benchmark
- **程式化動畫規格**：Split two-episode roadmap timeline: Ep.1 highlights 15% Open-NPU architectural context + 85% shared-cell build, DSE knobs, STA cuts, and equilibrium-limit forensics; Ep.2 card teases extracting open-source NPU MACs onto the exact same ASAP7 Yosys+OpenSTA flow.

**【中文旁白】**  
為了幫助大家看懂這顆設計在業界的位置，我們先用兩分鐘對照市面上四套知名開源 NPU——NVIDIA NVDLA、UC Berkeley Gemmini、Apache TVM VTA，以及 ETH Zurich 的 PULP XpulpNN——看看它們怎麼取捨乘法器精度。接著今天大約八成五的篇幅，會聚焦在共用核心的算術原理、AI 如何幫我們探索空間與分時架構，以及如何用 STA 靜態時序分析精準切出管線。至於把這四家開源 MAC 抽出、丟進同一套 ASAP7 7 奈米流程實跑比較，我們留到下集完整揭曉。

**【English Narration】**  
To anchor this design in industry context, we start with a two-minute map of four well-known open-source NPUs—NVIDIA NVDLA, UC Berkeley Gemmini, Apache TVM VTA, and ETH Zurich's PULP XpulpNN—examining how each trades off precision. Roughly eighty-five percent of this episode then walks through our shared-cell math, how AI-driven DSE navigates area-versus-speed tradeoffs, and how OpenSTA guides exact pipeline cuts. In Episode 2, we will extract those open-source MAC units and benchmark them head-to-head on the exact same ASAP7 7nm flow.

---

## Chapter 2｜業界座標地圖：為何開源 NPU 各自鎖定不同精度？（The Open-NPU Landscape: Four Reference INT-MAC Architectures）

### `ch02_s01` — NVDLA (INT8/16/FP16 Mantissa Sharing), Gemmini & VTA (`hybrid` · ZH ~43.7s / EN ~38.8s · 比例 1.13x)

- **畫面中文標題（`MainVideoZh`）**：NVDLA（整數/FP16 尾數共用）、Gemmini 與 VTA 基準
- **畫面中文重點字卡**：NVDLA CMAC：16 位元整數乘法器共用算 FP16 尾數，或對半拆 2×INT8 / Gemmini（Chisel PE）：產生期固定位寬，主攻 WS/OS 脈動陣列 / TVM VTA：固定 INT8×INT8 累加進 INT32，換取最乾淨編譯器排程
- **畫面英文標題（`MainVideoEn`）**：NVDLA (INT8/16/FP16 Mantissa Sharing), Gemmini & VTA
- **畫面英文重點字卡**：NVDLA CMAC: 16-bit Int Array Shared for FP16 Mantissa & 2xINT8 Split / Gemmini (Chisel PE): Elaboration-Time Width, WS/OS Systolic Array / TVM VTA: Fixed INT8xINT8->INT32 Acc for Clean Compiler Scheduling
- **程式化動畫規格**：NVDLA CMAC shared 16-bit integer multiplier schematic showing INT16 direct path, FP16 11-bit mantissa sharing + side exponent logic, and 2xINT8 lane split, paired with Gemmini and VTA summary cards.
- **AI 插畫提示詞**：`Dark-tech panoramic studio illustration on deep navy (#0B1020) showing three glowing isometric architectural chip monoliths arranged across the lower half—a massive enterprise matrix core, a neat systolic mesh grid, and a compiler-linked tensor crossbar—with clean dark upper space for Remotion overlays, 16:9 widescreen, strictly no text`

**【中文旁白】**  
先看三套經典。第一套 NVIDIA NVDLA 同時支援 INT8、INT16 跟 FP16 半精度浮點數，它們怎麼共用硬體？關鍵在於 FP16 拆開後是一個 11 位元尾數與指數部分，NVDLA 的 CMAC 直接用底層 16 位元整數乘法陣列去算 FP16 尾數相乘，旁邊再補輕量的指數加法與對齊邏輯；切到 INT8 時則把 16 位元通道對半拆成兩條 8 位元運算，讓吞吐翻倍，但並不往下拆到 INT4。第二套 Gemmini 跟第三套 VTA 同樣在編譯或產生期就固定單顆 PE 位寬為 INT8 乘 INT8，換取最乾淨的陣列排程。

**【English Narration】**  
Let's inspect three classic baselines. NVIDIA NVDLA supports INT8, INT16, and FP16 half-precision floating point. How does it share one multiplier array across integer and floating point? FP16 breaks into an 11-bit mantissa plus exponent logic, so NVDLA reuses its 16-bit integer multiplier array for mantissa multiplication with lightweight exponent alignment on the side—and splits each 16-bit lane into dual INT8 paths for double throughput, without going down to INT4. Meanwhile, UC Berkeley Gemmini and Apache TVM VTA fix each PE at INT8-by-INT8 during generation to keep array and compiler scheduling predictable.

---

### `ch02_s02` — Why No NPU Builds INT32xINT32—And Our On-Demand Niche (`diagram` · ZH ~49.5s / EN ~44.2s · 比例 1.12x)

- **畫面中文標題（`MainVideoZh`）**：為何主流 NPU 少做 INT32×INT32？與 PULP XpulpNN 的對比
- **畫面中文重點字卡**：NPU 只做 INT8×INT8→INT32 累加（做 32×32 乘法面積暴增十倍） / 系統前／後處理仍偶需 INT16/32：由 AI DSE 依預算隨需產出 / PULP XpulpNN 主攻 MCU 向下切分，本案兼顧單核雙態與產生期向上組合
- **畫面英文標題（`MainVideoEn`）**：Why No NPU Builds INT32xINT32—And Our On-Demand Niche
- **畫面英文重點字卡**：NPUs Use INT8xINT8 -> INT32 Accumulator (INT32x32 Costs >10x Area) / SoC Pre/Post-Proc Still Needs INT16/32 -> AI DSE Emits On Demand / PULP XpulpNN: Down-Scales 4b/2b SIMD vs. Our Bidirectional Generator
- **程式化動畫規格**：NPU Precision Spectrum diagram comparing `INT8xINT8 -> INT32 Accumulator` vs. `INT32xINT32 Multiplier` (highlighting 72.7 um2 vs 752.3 um2 >10x ASAP7 area jump), plus PULP XpulpNN (`cv32e40p_mult.sv`) vs. our on-demand DSE IP positioning.

**【中文旁白】**  
你可能會問：為什麼這些開源 NPU 看起來都沒有 INT32 乘法器？因為 AI 權重推論只需要 INT8 乘 INT8、再累加進 32 位元暫存器防止溢位，並不需要 32 乘 32 乘法；我們實測 32 位元乘法器面積比 8 位元大了十倍以上！但真實 SoC 在反量化縮放或感測器前處理時仍會用到 INT16 或 INT32。像血緣最近的 ETH Zurich PULP XpulpNN，專注在 MCU 裡把 32 位元暫存器向下切成 INT4 與 INT2，卻沒有往上組合出寬乘法器的產生器。這正是 AI-Driven DSE 的價值：不把昂貴大乘法器硬塞進每顆核心，而是用同一顆小核心隨需產生剛好的配置。

**【English Narration】**  
You might notice none of these open-source NPUs instantiate an INT32-by-INT32 multiplier. Why? AI inference multiplies INT8 weights and accumulates into a wide 32-bit accumulator—never needing 32-by-32 multiplication, which costs over ten times the silicon area in our ASAP7 measurements! Yet real SoCs still need INT16 or INT32 for dequantization scaling and sensor DSP. ETH Zurich's PULP XpulpNN excels at slicing a 32-bit MCU multiplier datapath down into INT4 and INT2 SIMD lanes, but lacks a physical compose-up generator. That is where AI-Driven DSE shines: instead of bloating every PE, our generator scales one shared cell to emit the exact bit width your subsystem needs.

---

### `ch02_s03` — Academic Landscape: Camus Taxonomy & Sum-Together (`diagram` · ZH ~36.6s / EN ~31.2s · 比例 1.17x)

- **畫面中文標題（`MainVideoZh`）**：學界座標：Camus 分類法與 Sum-Together 路線
- **畫面中文重點字卡**：Data-Gated：低精度只省功耗、吞吐無法翻倍 / Bit-Serial（Stripes/UNPU）：面積極小、難沿用平行引擎 / Sub-Word Sum-Together（Bit Fusion/DVAFS）：PPA 最均衡
- **畫面英文標題（`MainVideoEn`）**：Academic Landscape: Camus Taxonomy & Sum-Together
- **畫面英文重點字卡**：Data-Gated: Saves Power, Zero Low-Precision Throughput Gain / Bit-Serial (Stripes/UNPU): Tiny Area, Diverges from Parallel Engines / Sub-Word Sum-Together (Bit Fusion/DVAFS): Best PPA Balance
- **程式化動畫規格**：3-column academic taxonomy diagram from Camus & Verhelst (IEEE JETCAS 2019): Data-Gated Conventional vs. Sub-Word Sum-Together (highlighted with Bit Fusion, BitBlade, DVAFS, and our IP) vs. Bit-Serial.

**【中文旁白】**  
把視角拉回學術基準，Camus 與 Verhelst 在 2019 年 IEEE JETCAS 論文裡，把精度可調的 MAC 分成三大類：第一類 Data-Gated 只把高位元關掉省電，低精度吞吐量卻不會翻倍；第二類 Bit-Serial 每次算一個 bit-plane 面積最省，但跟現有平行引擎架構相差太遠；第三類 Sub-Word Sum-Together——也就是 Bit Fusion 與 DVAFS 路線——把子乘法格依模式融合或拆開求和，在面積與能效間最均衡，也正好能直接沿用我們既有的部分積點陣引擎。

**【English Narration】**  
In the academic literature, Camus and Verhelst's 2019 IEEE JETCAS survey groups precision-scalable MACs into three families. Data-gated designs save power at low precision without doubling throughput. Bit-serial designs like Stripes and UNPU minimize area by sweeping one bit-plane per cycle, yet diverge sharply from parallel datapath engines. That leaves the Sub-Word Sum-Together family—exemplified by Bit Fusion and DVAFS—which delivers the strongest area-energy balance while letting us reuse our proven partial-product dot-matrix engine.

---

## Chapter 3｜主打 INT8、底層 INT4：從需求反推原子單元（Atomic Truth: Headline INT8, INT4-Tiled Inside）

### `ch03_s01` — Why Headline INT8 Must Be 2x2 INT4-Tiled Inside (`hybrid` · ZH ~44.1s / EN ~39.2s · 比例 1.13x)

- **畫面中文標題（`MainVideoZh`）**：為何主打 INT8 骨子裡必然是 2×2 INT4 網格
- **畫面中文重點字卡**：運算元高低切半：A = a_hi·16 + a_lo，B = b_hi·16 + b_lo / INT8 模式：4 個子積按 256、16、1 加權融合求和 / 2×INT4 模式：交叉項閘控歸零、對角兩積同權重相加
- **畫面英文標題（`MainVideoEn`）**：Why Headline INT8 Must Be 2x2 INT4-Tiled Inside
- **畫面英文重點字卡**：Split Operands: A = a_hi * 16 + a_lo, B = b_hi * 16 + b_lo / INT8 Mode: Sum All 4 Sub-Products Weighted by 256, 16, 1 / 2xINT4 Mode: Gate Cross-Terms to Zero, Sum Diagonal Pair
- **程式化動畫規格**：Interactive 2x2 nibble grid over dark silicon tile: diagonal cells (`a_hi*b_hi`, `a_lo*b_lo`) glow electric cyan; off-diagonal cross-terms (`a_hi*b_lo`, `a_lo*b_hi`) glow amber-gold and fade to zero when `frac_i` switches from 0 (INT8) to 1 (2xINT4).
- **AI 插畫提示詞**：`Macro dark-tech illustration of a glowing 2x2 crystalline silicon tile grid on deep navy (#0B1020), diagonal pair glowing bright electric cyan while off-diagonal pair glows warm amber with optical control gates, darker left margin for math overlay, 16:9 widescreen, strictly no text`

**【中文旁白】**  
現在進到從零設計我們這顆共用核心的第一個核心洞見：對外主打的單位是 INT8，但乘法器骨子裡真正的原子單元，必須是 INT4。為什麼？把兩個 8 位元運算元切成高低各 4 個 bit，展開乘積會出現四個 4 乘 4 子積：對角線是高位乘高位、低位乘低位，交叉項則是高低交錯乘。在 INT8 模式下，四個子積按 256、16 與 1 的權重全部相加；一旦透過 mode_i 切進 2×INT4 模式，只要把交叉項閘控歸零並收掉移位，對角兩個子積直接相加，就成了兩路 INT4 內積！

**【English Narration】**  
Now let's examine the first core insight of building our shared cell from scratch: while we expose INT8 as the headline unit, the true atomic tile inside must be INT4. Split each 8-bit operand into high and low 4-bit nibbles, and multiplication yields four 4-by-4 sub-products: two diagonal terms and two cross-terms. In INT8 mode, we keep all four weighted by 256, 16, and 1. Toggle mode_i into 2xINT4 mode, gate the two cross-terms to zero, drop the shifts, and add the diagonal sub-products at equal weight—giving an exact two-lane INT4 inner product.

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

### `ch03_s03` — One Shared Cell, Three Roles: recmul8_core (57.8 um2) (`diagram` · ZH ~43.2s / EN ~37.1s · 比例 1.16x)

- **畫面中文標題（`MainVideoZh`）**：一顆共用單元、三種角色：recmul8_core（57.8 µm²）
- **畫面中文重點字卡**：recmul8_core：57.8 µm² 共用邏輯核心（ASAP7 RVT TT 0.7V） / 控制腳位：frac_i（切換 2×INT4）與 sgn_a_i / sgn_b_i 帶號控制 / 同時支援 Runtime 單核、Spatial 展開陣列與 Temporal 分時複用
- **畫面英文標題（`MainVideoEn`）**：One Shared Cell, Three Roles: recmul8_core (57.8 um2)
- **畫面英文重點字卡**：recmul8_core: 57.8 um2 Combinational Core (ASAP7 RVT TT 0.7V) / Pins: frac_i (INT8/2xINT4) + sgn_a_i / sgn_b_i Sign Control / Powers Runtime reconfig_mul8, Spatial Arrays & Temporal Reuse
- **程式化動畫規格**：Centered architectural schematic of `recmul8_core` (`57.8 µm²`, 0 DFF, `PIPELINE` parameter) branching out into three usage paths: standalone runtime `reconfig_mul8`, instantiation-time `spatial` 4x/16x arrays, and `temporal` single-cell time-multiplexing.

**【中文旁白】**  
收斂下來，整套產生器的關鍵心臟就是這顆共用單元 recmul8_core。在 ASAP7 7 奈米製程下，純組合邏輯的核心面積只有 57.8 平方微米。它對外有四個關鍵設定：切換 INT8 與 2×INT4 的 frac_i、決定兩個運算元是否帶號的 sgn_a_i 與 sgn_b_i 腳位，以及待會要講的 PIPELINE 參數。為什麼需要可動態控制的帶號腳位呢？因為在實例化成 INT16 與 INT32 時，同一顆單元有的位置接常數固定跑有號或無號，但在分時複用的 temporal 模式裡，同一顆單元每一拍還得切換不同的帶號規則！

**【English Narration】**  
Everything converges onto one shared compute cell: recmul8_core. In ASAP7 7nm technology, this combinational core measures just 57.8 square microns. It exposes four key controls: frac_i to toggle INT8 versus 2xINT4, sign control pins sgn_a_i and sgn_b_i for each operand, and a PIPELINE parameter we will examine shortly. Why expose sign controls as input pins instead of hardcoding them? Because while spatial INT16 and INT32 tie those pins to constants at instantiation time, a time-multiplexed temporal engine toggles the sign pins every cycle on the exact same cell!

---

### `ch03_s04` — Enforcing DRY: 1 Shared Core vs. 4 Copy-Pasted Multipliers (`diagram` · ZH ~44.6s / EN ~37.5s · 比例 1.19x)

- **畫面中文標題（`MainVideoZh`）**：看懂 DRY 原則：1 顆共用核心取代 4 份複製乘法器
- **畫面中文重點字卡**：DRY（Don't Repeat Yourself）：絕不複製四份乘法器，單一 RTL 維護 / 524,288 筆向量完成 Golden Reference Model 位元精確窮舉驗證 / Fault Injection 故障注入：9 個刻意埋入 Bug 100% 攔截、零漏網
- **畫面英文標題（`MainVideoEn`）**：Enforcing DRY: 1 Shared Core vs. 4 Copy-Pasted Multipliers
- **畫面英文重點字卡**：DRY (Don't Repeat Yourself): 1 recmul8_core Handles SxS, SxU, UxS, UxU / 524,288 Exhaustive Vectors Verified Against Golden Reference Model / Fault Injection (Bug-Seeding): 9 / 9 Injected RTL Bugs Caught (0 Escapes)
- **程式化動畫規格**：Left-vs-right DRY schematic (`DryPrincipleDiagram`): red left compares 4 duplicated RTL files (`mul8_ss.sv`, `mul8_su.sv`, `mul8_us.sv`, `mul8_uu.sv`, 4x bug fix effort) against emerald right (`recmul8_core.sv` driven by `sgn_a_i` and `sgn_b_i` pins with 2x2 truth table), plus green verification badges (`524,288 vectors`, `9/9 Fault Injection Caught`).

**【中文旁白】**  
這裡體現了軟體跟硬體共通的 DRY 原則，也就是 Don't Repeat Yourself、絕不重複造輪子。看畫面左邊：要往上組合大乘法器，會同時用到有號乘有號、有號乘無號、無號乘有號與無號乘無號四種模式；如果用複製貼上寫四份 8 乘 8 RTL，改一個 Bug 就要同步改四份、驗四套。看畫面右邊：我們只維護唯一一份 recmul8_core，透過 sgn_a_i 與 sgn_b_i 兩根開關腳位包辦四種帶號，搭配 Golden Reference Model 窮舉 52 萬 4288 筆向量與 9 個故障注入測試全部攔截，改一次、驗一次，整個系列同步生效。

**【English Narration】**  
This clearly illustrates the DRY principle—Don't Repeat Yourself—in hardware design. Look at the left side of the diagram: composing wide multipliers requires all four signed and unsigned mode combinations. Copy-pasting four separate 8-by-8 RTL files means every single bug fix must be edited and verified four times. On the right side, we maintain one single source of truth—recmul8_core—controlled by sgn_a_i and sgn_b_i select pins. Paired with 524,288 Golden Reference Model vectors and 9 out of 9 fault-injection catches, fix once and every module updates together.

---

## Chapter 4｜Compose-up 數學與部分積點陣圖（Dot-Matrix）壓縮（Composition Math & Solving Mixed-Sign Cross-Terms）

### `ch04_s01` — Physical Composition: INT16 (2x2 Grid) & INT32 (4x4 Grid) (`hybrid` · ZH ~40.5s / EN ~35.8s · 比例 1.13x)

- **畫面中文標題（`MainVideoZh`）**：實體組合：INT16（2×2 網格）與 INT32（4×4 網格）
- **畫面中文重點字卡**：INT16 = 4 顆 INT8 子積按 2¹⁶、2⁸、2⁰ 加權組合 / INT32 = 16 顆 INT8 子積展開於 4×4 byte 網格 / 手算驗證：-12,345 × 6,789 = -83,810,205 ✓
- **畫面英文標題（`MainVideoEn`）**：Physical Composition: INT16 (2x2 Grid) & INT32 (4x4 Grid)
- **畫面英文重點字卡**：INT16 = 4x INT8 Sub-Products Weighted by 2^16, 2^8, 2^0 / INT32 = 16x INT8 Sub-Products Over a 4x4 Byte Grid / Verified Example: -12,345 x 6,789 = -83,810,205
- **程式化動畫規格**：Animated 2x2 (INT16) expanding into 4x4 (INT32) byte-grid diagram over dark matrix backdrop, with the hand-checked arithmetic walkthrough `AH=-49, AL=199, BH=26, BL=133 -> -83,810,205` lighting up step by step.
- **AI 插畫提示詞**：`Isometric dark-tech 4x4 crystalline compute array on deep navy (#0B1020) showing 16 glowing cyan and amber silicon cells connected by tiered optical adder pathways, calm darker left side for equations, 16:9 widescreen, strictly no text`

**【中文旁白】**  
有了驗證完畢的共用核心，實例化期往上組合成 INT16 與 INT32 的數學就很直觀：把寬運算元切成一個個 byte。以 INT16 為例，A 乘 B 展開成 AH 乘 BH 左移 16 位元、加上交叉項左移 8 位元，再加上 AL 乘 BL，剛好由四顆 recmul8_core 實體完成。我們拿負 12345 乘 6789 驗算：高 byte 當作有號數取負 49 與 26，低 byte 當作無號數取 199 與 133，四項加權求和精確算出負 8381 萬 0205。同理擴展到 4 乘 4 網格，就是 16 顆實體組合而成的 INT32！

**【English Narration】**  
With a verified INT8 core in hand, instantiation-time composition into INT16 and INT32 is pure byte tiling. For INT16, A times B splits into AH-times-BH shifted by 16 bits, cross-terms shifted by 8 bits, and AL-times-BL—mapped onto four physical recmul8_core instances. Checking minus 12,345 times 6,789: signed high bytes minus 49 and 26, combined with unsigned low bytes 199 and 133, sum exactly to minus 83,810,205. Extend that pattern across a 4-by-4 byte grid, and 16 physical cells assemble into INT32.

---

### `ch04_s02` — Solving Mixed-Sign Cross-Terms via 5-Bit Extension & Dot-Matrix (`diagram` · ZH ~39.8s / EN ~36.7s · 比例 1.08x)

- **畫面中文標題（`MainVideoZh`）**：混合帶號陷阱解法：5-Bit 符號擴充與部分積點陣（Dot-Matrix）
- **畫面中文重點字卡**：僅最高位 byte 帶負號權重，其餘 9 顆內部子積全為 U×U / recmul8_core 採 5-bit 符號擴充控制帶號（實作精簡、無需額外補償常數） / 什麼是 Dot-Matrix？把每個部分積按二的冪次權重對齊成點陣金字塔
- **畫面英文標題（`MainVideoEn`）**：Solving Mixed-Sign Cross-Terms via 5-Bit Extension & Dot-Matrix
- **畫面英文重點字卡**：Only the Most Significant Byte Is Signed; Lower Bytes Are Unsigned / recmul8_core Uses 5-Bit Sign/Zero Nibble Extension (Clean RTL, Zero Extra Constants) / What Is a Dot Matrix? A Bit-Weight Pyramid Aligning Every Partial Product
- **程式化動畫規格**：4x4 byte-grid heatmap color-coding the 16 sub-products by sign flavor (`S×S`, `S×U`, `U×S`, `U×U`), paired with `recmul8_core`'s 5-bit sign nibble extension schematic and `dot-matrix` explanation card.

**【中文旁白】**  
不過這張 4 乘 4 格子底下藏著一個最容易寫錯的陷阱：只有最高位的 byte 帶負號，其餘低位 byte 全部是無號數。所以左上角是雙有號、邊界是混合有號、內部九顆全是雙無號。在最終定案的 RTL 裡，我們讓 recmul8_core 把每個 4 位元輸入依控制腳位做 5 位元符號擴充，從源頭把四種帶號算乾淨，完全不必額外插補償常數；接著再用 dot-matrix，也就是把每一顆子積按二進位權重對齊排成點陣金字塔，一次收攏加總！

**【English Narration】**  
Hidden inside that 4-by-4 grid is a classic arithmetic trap: only the most significant byte carries a sign, while every lower byte is unsigned. That makes the corner cell signed-by-signed, the edges mixed-sign, and the nine interior cells unsigned-by-unsigned. In our final RTL, recmul8_core solves this cleanly at the source using 5-bit sign extension per nibble controlled by sgn_a_i and sgn_b_i—requiring zero extra sign constants. Then a dot matrix—a pyramid of partial-product bits aligned by powers of two—stacks all 16 weighted terms cleanly for summation.

---

### `ch04_s03` — Dot-Matrix Compression in Action: Dadda / CSA to Kogge-Stone (`diagram` · ZH ~38.0s / EN ~36.7s · 比例 1.04x)

- **畫面中文標題（`MainVideoZh`）**：Dot-Matrix 壓縮動畫：多排點陣如何壓成高速加法器
- **畫面中文重點字卡**：步驟 1：將 4 顆或 16 顆子積按 2ⁿ 權重擺入點陣欄位 / 步驟 2：透過 CSA / Dadda 壓縮器把多排點陣擠成兩排（Sum + Carry） / 步驟 3：末端交給 Kogge-Stone 快速加法器完成最終輸出
- **畫面英文標題（`MainVideoEn`）**：Dot-Matrix Compression in Action: Dadda / CSA to Kogge-Stone
- **畫面英文重點字卡**：Step 1: Byte Sub-Products Populate Weighted Dot-Matrix Columns / Step 2: CSA / Dadda Compressors Squeeze Rows Down to 2 (Sum + Carry) / Step 3: Kogge-Stone Fast Carry-Propagate Adder Merges Final Output
- **程式化動畫規格**：Animated dot-matrix compression diagram (`DotMatrixCompressionDiagram`): colored bit-dot columns aligned by weight `2^0..2^63` -> 3:2 CSA / Dadda compression reducing many rows down to 2 redundant rows (`Sum` + `Carry`) -> Kogge-Stone CPA -> Final Product.

**【中文旁白】**  
用一張動畫看懂什麼是 dot-matrix 壓縮：就像小時候寫直式乘法，把 16 顆子積的每個位元按 2 的次方欄位排開，中間欄位會疊出好幾排點。如果直接逐排相加，進位鏈會慢到爆炸；因此 bitmatrix.py 會套用已經在 32 位元乘法器驗證過的 CSA 與 Dadda 壓縮器，把每一欄的三顆點壓成兩顆，反覆擠壓直到整個金字塔只剩下兩排：一排是 sum 與另一排 carry 向量，最後才交給高速的 Kogge-Stone 加法器一次合併輸出！

**【English Narration】**  
Let's visualize how dot-matrix compression actually works. Think of grade-school long multiplication: placing 16 byte sub-products by powers of two forms a tall pyramid of partial-product dots in the middle columns. Adding them row by row would create a massive carry chain. Instead, our bitmatrix.py generator applies proven Dadda and Carry-Save compressors—squeezing every three dots in a column down to two—until the entire pyramid collapses to just two rows: Sum and Carry. Only then does a fast Kogge-Stone adder merge them into the final product.

---

## Chapter 5｜AI-Driven DSE 選用：看懂 II 啟動間隔、Spatial 與 Temporal 權衡（AI-Driven DSE Knobs: Spatial vs. Temporal & Carry-Save Speedups）

### `ch05_s01` — Understanding II (Initiation Interval) & Spatial vs. Temporal DSE (`diagram` · ZH ~45.6s / EN ~45.0s · 比例 1.01x)

- **畫面中文標題（`MainVideoZh`）**：看懂 II（啟動間隔）與 AI DSE 面積吞吐探索
- **畫面中文重點字卡**：什麼是 II（啟動間隔）？每隔幾拍才能送入下一筆新資料（II=1 代表每拍不斷流） / Spatial（II=1）：放滿 4 或 16 顆核心，追求極致單拍吞吐量 / Temporal（II=6 / 18）：單核分時跑多拍，INT32 面積暴省 73%
- **畫面英文標題（`MainVideoEn`）**：Understanding II (Initiation Interval) & Spatial vs. Temporal DSE
- **畫面英文重點字卡**：What Is II? Cycles Between Consecutive Inputs (II=1 = Every Cycle) / Spatial (II=1): 4 or 16 Parallel Cells for Peak Throughput / Temporal (II=6 / II=18): 1 Shared Cell Cuts INT32 Area by 73%
- **程式化動畫規格**：Cycle-by-cycle Initiation Interval waveform diagram (`InitiationIntervalWaveDiagram`): Cycle 0..11 showing `Spatial (II=1)` accepting T0..T11 every clock cycle vs. `Temporal INT16 (II=6)` accepting T0, T1 every 6 cycles (-40% area) vs. `Temporal INT32 (II=18)` (-73% area, 189.6 um2).

**【中文旁白】**  
算術搞定後，AI-Driven Design Space Exploration 怎麼幫團隊選用最適合的 IP？關鍵在於一個指標叫 II，也就是 Initiation Interval、啟動間隔——白話講就是「每隔幾個時脈週期，硬體才能吃進下一筆新資料」。看右邊這張時序波形圖：選 Spatial 架構時，放滿 16 顆核心，II 等於 1，代表每個週期都能連續吞入新運算、吞吐量最高；如果晶片面積吃緊，AI 探索引擎可以切到 Temporal 架構，只留一顆核心分時慢慢算，雖然 II 拉長到 6 拍跟 18 拍，INT32 面積卻能從 704.9 平方微米直接砍到 189.6 平方微米，足足省下 73%！

**【English Narration】**  
With the arithmetic solved, how does AI-Driven Design Space Exploration choose the right IP for your chip? It starts with a key metric: II, or Initiation Interval—simply how many clock cycles must pass before the hardware accepts the next input. Look at the cycle timeline: a Spatial topology instantiates 16 parallel cells for an II of 1, accepting a brand-new multiply every single clock cycle. When die area is tight, our DSE generator pivots to a Temporal topology using just one time-multiplexed cell: II stretches to 6 cycles for INT16 or 18 cycles for INT32, slashing INT32 area by 73 percent down to 189.6 square microns!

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

## Chapter 6｜Timing Tuning 實戰（上）：從 Datapath 架構圖看懂 Cut A 與 Cut B（Timing Tuning Part 1: Datapath Cut Map & Cut A vs. Cut B）

### `ch06_s01` — Cut A (PIPELINE=1) Reverses 49% Fmax Collapse While Keeping DRY (`hybrid` · ZH ~43.7s / EN ~37.5s · 比例 1.16x)

- **畫面中文標題（`MainVideoZh`）**：第一刀 Cut A（PIPELINE=1）：在單核內救回 49% 掉速
- **畫面中文重點字卡**：純組合邏輯使 reconfig_mul8 單級擠進 ~25 級邏輯（掉至 0.99 GHz） / Cut A 座標：切在 recmul8_core 內部「4 顆子積」與「對齊加總」之間 / PIPELINE=1 救回 1.81 GHz；向上組合維持 0，守住 DRY 單一核心
- **畫面英文標題（`MainVideoEn`）**：Cut A (PIPELINE=1) Reverses 49% Fmax Collapse While Keeping DRY
- **畫面英文重點字卡**：Combinational Cell Crammed ~25 Levels into reconfig_mul8 (0.99 GHz) / Cut A Inside recmul8_core: Registers Between 4 Nibbles & Shift-Add / PIPELINE=1 Recovers 1.81 GHz; Composed Variants Keep PIPELINE=0 (DRY)
- **程式化動畫規格**：Hardware datapath schematic (`PipelineCutArchitectureDiagram mode='cut_a'`) over pipeline backdrop highlighting Cut A inside `recmul8_core` between 4x nibble multiply and shift-add summation, recovering `0.99 -> 1.81 GHz`.
- **AI 插畫提示詞**：`Dark-tech isometric pipeline illustration on deep navy (#0B1020) showing glowing cyan silicon register latches cleanly slicing a long amber combinational logic wave into two balanced half-waves, dark upper area for metrics, 16:9 widescreen, strictly no text`

**【中文旁白】**  
進到整支影片最硬派的 Timing Tuning 實戰！我們直接把硬體資料路徑攤開來看「到底切在哪裡」。第一個危機出現在共用 cell 上：為了讓外層能自由插管線，我們起初把 recmul8_core 做成純組合邏輯，結果單獨包成 reconfig_mul8 時，約 25 級邏輯擠在同一拍，Fmax 從 1.93 GHz 慘跌 49% 到 0.99 GHz！如果為此複製另一套單元又違反 DRY 原則，因此我們在架構圖標出的 Cut A 位置——也就是 4 顆 nibble 子積與後段加總之間——加上 PIPELINE 參數：獨立版設 1、組合版設 0，一口氣救回 1.81 GHz！

**【English Narration】**  
Now we enter the hardcore timing-tuning centerpiece, looking directly at our hardware datapath schematic to see where every register cut lands. Crisis one hit the shared cell: keeping recmul8_core combinational crammed roughly 25 logic levels into standalone reconfig_mul8, collapsing Fmax by 49 percent from 1.93 down to 0.99 GHz. To preserve DRY without forking the RTL, we added a PIPELINE parameter right at Cut A—between the four nibble multipliers and weighted summation inside the cell. Setting PIPELINE to 1 on standalone reconfig_mul8 instantly recovers 1.81 GHz.

---

### `ch06_s02` — Full Datapath Cut Map: Baseline STA Diagnostics & Cut A / Cut B (`diagram` · ZH ~41.7s / EN ~40.4s · 比例 1.03x)

- **畫面中文標題（`MainVideoZh`）**：完整 Datapath 切刀地圖：OpenSTA 基線診斷與 Cut A / Cut B 座標
- **畫面中文重點字卡**：INT16 基線：766.7 ps（21 級邏輯、起點 Fanout=29 拖累 105.4 ps） / INT32 基線：1,276.5 ps（39 級邏輯橫跨 Cell、CSA 樹與 64 位元 CPA） / Cut A（Cell 內）vs. Cut B（CSA 縮減樹與 64 位元加法器之間）
- **畫面英文標題（`MainVideoEn`）**：Full Datapath Cut Map: Baseline STA Diagnostics & Cut A / Cut B
- **畫面英文重點字卡**：INT16 Baseline: 766.7 ps (21 Levels, Launch Fanout=29 -> 105.4 ps) / INT32 Baseline: 1,276.5 ps (39 Levels) Across Cell + CSA + 64b CPA / Cut A = Inside Cell | Cut B = Between CSA Tree & 64-bit CPA
- **程式化動畫規格**：Full horizontal hardware datapath schematic (`PipelineCutArchitectureDiagram mode='cut_map'`) showing Input FF -> `recmul8_core [Cut A]` -> `CSA Tree` -> `[Cut B]` -> `Kogge-Stone CPA` -> Output FF, annotated with INT16 766.7 ps and INT32 1276.5 ps.

**【中文旁白】**  
接著看這張完整的 Datapath 切刀架構圖。對照 Yosys 合成後的 gate netlist 跑 OpenSTA 分析：INT16 關鍵路徑 766.7 ps、共 21 級邏輯，而且起點暫存器 fanout 高達 29；INT32 更是把 39 級邏輯一路串成 1276.5 ps 的高山。因為延遲平均分布在這條前饋資料路徑上，最適合在不影響 II 等於 1 的前提下插入管線暫存器。於是我們在圖上定義了兩把參數化切刀：左邊第一把 Cut A 切在 recmul8_core 裡面，右邊第二把 Cut B 切在 CSA 縮減樹跟 64 位元 Kogge-Stone 加法器之間！

**【English Narration】**  
Look at the full hardware datapath schematic from input flip-flops to output flip-flops. Running OpenSTA on synthesized netlists showed INT16 spanning 766.7 picoseconds across 21 logic levels with a high launch fanout of 29, while INT32 stacked 39 levels into a 1,276.5-picosecond critical path. Because delay builds steadily across this feed-forward pipeline, inserting registers keeps II equal to 1 cleanly. So our generator exposes two exact cut points on this schematic: Cut A inside recmul8_core on the left, and Cut B between the CSA reduction tree and the 64-bit Kogge-Stone adder on the right.

---

### `ch06_s03` — INT16 Is Cell-Bound: Cut B Alone Hurts, Cut A+B Hits 1.76 GHz (`diagram` · ZH ~41.2s / EN ~40.4s · 比例 1.02x)

- **畫面中文標題（`MainVideoZh`）**：INT16 屬於 Cell-Bound：單切 Cut B 反降，Cut A+B 衝 1.76 GHz
- **畫面中文重點字卡**：僅啟用 Cut B（stages=1）：1.23 GHz（比 plain spatial 還低 2%） / Cut A+B（stages=2）：1.32 → 1.76 GHz（+33% vs CSA） / PPA 綜合代價：面積 263.2 µm²（+39%）、功耗 557.8 µW、延遲 3→5 拍
- **畫面英文標題（`MainVideoEn`）**：INT16 Is Cell-Bound: Cut B Alone Hurts, Cut A+B Hits 1.76 GHz
- **畫面英文重點字卡**：Cut B Only (stages=1): 1.23 GHz (-2% vs Plain Spatial!) / Cut A+B (stages=2): 1.32 -> 1.76 GHz (+33% vs CSA) / PPA Tradeoff: 263.2 um2 Area (+39%), 557.8 uW Power, Latency 3->5 Cycles
- **程式化動畫規格**：Datapath schematic (`mode='int16_win'`) highlighting Cut A + Cut B active on INT16, paired with INT16 Fmax & PPA comparison bars (`1.23` red X vs `1.26` vs `1.32` vs `1.76 GHz` green win at `263.2 um2`, latency `3->5`).

**【中文旁白】**  
實測這兩把切刀後，第一個震撼教育出現了：切錯刀不但沒變快，反而還會變慢！看 INT16 的資料路徑，它只有 4 顆子積，CSA 縮減樹非常淺，真正的瓶頸卡在左邊的共用 cell 裡面——屬於 cell-bound。如果只切右邊的 Cut B，多出的暫存器反而讓 Fmax 掉到 1.23 GHz；必須同時打開 Cut A 跟 Cut B 兩刀，Fmax 才從 1.32 一舉衝上 1.76 GHz 大漲 33%，代價則是面積來到 263.2 平方微米、延遲從 3 拍變成 5 拍——每一度提速都必須搭配精確的 PPA 權衡。

**【English Narration】**  
Testing both cuts exposed a classic lesson: cutting the wrong stage actually makes timing worse. Look at INT16 on the datapath: with only four sub-products, its CSA tree is shallow, so the real bottleneck lives inside the shared cell—it is cell-bound. Slicing only Cut B on the right added flop overhead and dropped Fmax to 1.23 GHz! Enabling both Cut A and Cut B lifted Fmax by 33 percent from 1.32 to 1.76 GHz, trading 263.2 square microns of area, 557.8 microwatts of power, and 3-to-5-cycle latency for high clock speed.

---

### `ch06_s04` — INT32 Is Tree-Bound: Cut B Alone Jumps +48% to 1.14 GHz (`diagram` · ZH ~40.2s / EN ~43.3s · 比例 1.08x)

- **畫面中文標題（`MainVideoZh`）**：INT32 屬於 Tree-Bound：單切 Cut B 飆升 48% 達 1.14 GHz
- **畫面中文重點字卡**：強開 Cut A+B（stages=2）：16 顆全加 Flop 膨脹至 953.6 µm² 且退回 1.07 GHz / 僅切 Cut B（stages=1）：0.77 → 1.14 GHz（較 plain spatial +48%） / 面積較 CSA 僅 +7%（752.3 µm²），功耗反而省 15%（1,844.9 µW）
- **畫面英文標題（`MainVideoEn`）**：INT32 Is Tree-Bound: Cut B Alone Jumps +48% to 1.14 GHz
- **畫面英文重點字卡**：Cut A+B (stages=2): Bloats to 953.6 um2 & Drops to 1.07 GHz / Cut B Only (stages=1): 0.77 -> 1.14 GHz (+48% vs Plain Spatial) / Area Only +7% vs CSA (752.3 um2) & Power -15% (1,844.9 uW)
- **程式化動畫規格**：Datapath schematic (`mode='int32_win'`) highlighting Cut B active (green) and Cut A rejected (red X due to 16x cell flop bloat to 953.6 um2), paired with INT32 Fmax/Area comparison bars (`1.14 GHz`).

**【中文旁白】**  
但看 INT32 的架構圖，最佳解卻完全相反！INT32 有 16 顆子積匯進龐大的 CSA 樹跟 64 位元末端加法器，瓶頸在右半段、屬於 tree-bound。如果強開左邊 Cut A，等於 16 顆單元全部加插暫存器，面積暴衝到 953.6 平方微米，Fmax 反退回 1.07 GHz；反之，只在右邊 CSA 跟加法器之間單切 Cut B，Fmax 就從 0.77 一舉衝上 1.14 GHz 提升 48%，面積只比 csa 多 7%，功耗還省 15% 降到 1844.9 微瓦！這就是 AI DSE 必須依據各精度瓶頸自動挑切刀的原因。

**【English Narration】**  
Now flip to INT32 on the exact same schematic—and the winning cut flips completely! With 16 sub-products feeding a deep CSA tree and 64-bit adder, baseline INT32 is tree-bound on the right. Forcing Cut A across all 16 cells bloats area to 953.6 square microns and regresses Fmax to 1.07 GHz. Cutting only Cut B between the CSA tree and the Kogge-Stone adder pushes Fmax up 48 percent from 0.77 to 1.14 GHz, adding only 7 percent area while cutting power by 15 percent. Different bit widths hit different bottlenecks—which is why AI-driven DSE tunes cuts per variant.

---

## Chapter 7｜AI 帶來的 IP 設計綜合考量與 STA 時序均衡極限（Holistic AI-Driven IP Design Tradeoffs & The 1.14 GHz Equilibrium）

### `ch07_s01` — Plot Twist: Why Intuition-Only Cuts Miss System Tradeoffs (`hybrid` · ZH ~36.8s / EN ~36.7s · 比例 1.00x)

- **畫面中文標題（`MainVideoZh`）**：劇情反轉：為什麼只靠直覺追單一指標會踩雷？
- **畫面中文重點字卡**：誤判 1：「瓶頸仍在 CSA 樹」→ 實作 stages=3 → 917 ps（1.09 GHz） / 誤判 2：「64-bit CPA 是下一瓶頸」→ 規劃拆解 CPA / 教訓：不能只盯單一頻率猜測，必須仰賴 STA 數據與全盤權衡
- **畫面英文標題（`MainVideoEn`）**：Plot Twist: Why Intuition-Only Cuts Miss System Tradeoffs
- **畫面英文重點字卡**：Guess 1: 'CSA Tree Is Still Bottleneck' -> Built stages=3 -> 917 ps (1.09 GHz) / Guess 2: '64-Bit CPA Is Next Bottleneck' -> Planned CPA-Split / Lesson: IP Design Needs Holistic Data Over Single-Metric Guesswork
- **程式化動畫規格**：Dramatic investigation card over dark circuit background showing two crossed-out intuition hypotheses (`stages=3` regressing to `917 ps / 1.09 GHz` vs `stages=1` `851 ps / 1.14 GHz`, and planned `CPA-split`) halted by the red STA wake-up check.
- **AI 插畫提示詞**：`Moody dark-tech hardware forensics illustration on deep navy (#0B1020) showing a glowing amber probe beam scanning deep into dense flattened silicon logic pathways with diagnostic pulse waves, calm darker left space for callouts, 16:9 widescreen, strictly no text`

**【中文旁白】**  
把 INT32 推到 1.14 GHz 之後，我們當然想繼續往上衝 1.5 甚至 2 GHz。結果團隊連續犯了兩次「只看直覺追單一指標」的錯誤：第一次猜瓶頸還在 CSA 縮減樹，真的寫出 stages 等於 3 切深管線，一量竟然惡化成 917 ps、掉回 1.09 GHz；第二次又猜是 64 位元 Kogge-Stone 加法器太慢，正準備去拆 CPA 時被一句話點破：「STA 數據真的這樣說嗎？」這正好逼我們退後一步思考 AI 時代真正的 IP 設計全局。

**【English Narration】**  
After pushing INT32 to 1.14 GHz, we naturally tried pushing even higher toward 1.5 or 2 GHz—and ran straight into two intuition-driven mistakes back to back. First, guessing CSA reduction was still slowest, we built a deeper three-stage pipeline—and measured 917 picoseconds, regressing to 1.09 GHz! Second, assuming the 64-bit Kogge-Stone adder was next, we planned a CPA split until one question stopped us cold: 'Does OpenSTA data actually confirm that?' That pause points directly to how AI changes holistic IP design.

---

### `ch07_s02` — Five-Pillar Holistic IP Design in the AI Era (`diagram` · ZH ~49.0s / EN ~37.1s · 比例 1.32x)

- **畫面中文標題（`MainVideoZh`）**：AI 帶來的 IP 設計五大綜合考量（Multi-Objective Trade-offs）
- **畫面中文重點字卡**：精度邊界（Runtime vs. 實例化）＋ 吞吐 II 與面積的系統權衡 / 頻率 Fmax、管線拍數 Latency 與功耗的連動取捨（防多刀反噬） / DRY 單一核心維護性 ＋ 自動化驗證與 STA 數據驅動閉環
- **畫面英文標題（`MainVideoEn`）**：Five-Pillar Holistic IP Design in the AI Era
- **畫面英文重點字卡**：Precision Scope (Runtime vs. Instantiation) + Throughput II vs. Area / Co-Optimizing Fmax, Pipeline Latency & Power (Avoiding Flop Bloat) / DRY Single-Core Maintainability + Automated Verification & STA Loop
- **程式化動畫規格**：Five-pillar radial diagram (`AiIpTradeoffDiagram`) showing an AI-Driven IP Engine coordinating: (1) Precision Scope (Runtime vs Instantiation), (2) Throughput II vs Area, (3) Fmax vs Latency & Power, (4) Maintainability (DRY), and (5) Automated Sign-Off & STA Feedback Loop.

**【中文旁白】**  
這正是 AI 帶給 IP 設計最深層的改變：它讓我們跳脫「頭痛醫頭、只看單一指標」的舊習慣，同時展開五大維度的綜合考量！看這張架構圖：第一是精度邊界，分清晶片執行期切換與實例化固定，絕不浪費無用邏輯；第二是吞吐與面積，用 II 參數在 Spatial 與 Temporal 間精準對齊預算；第三是頻率、延遲與功耗的連動取捨；第四是守住 DRY 單一核心維護性；第五則是把黃金參考模型驗證與 STA 數據分析做成自動閉環。AI 幫我們把這五個維度攤在同一個平面上量化比較，每一個設計決策都有真實數據撐腰！

**【English Narration】**  
This captures the deepest shift AI brings to IP engineering: moving beyond isolated single-metric tweaking into unified five-pillar co-design. First is precision boundary—splitting runtime mode switching from fixed instantiation sizing to eliminate dead silicon. Second is throughput II versus die area, dialing cleanly between spatial parallelism and temporal reuse. Third is co-optimizing Fmax, latency cycles, and flop power overhead. Fourth is DRY single-core maintainability. Fifth is closing the loop with automated Golden Reference Model verification and OpenSTA measurements—letting AI evaluate all five dimensions together with hard data.

---

### `ch07_s03` — True Culprit: Shared Cell's 22-Level Carry Chain (851 ps) (`diagram` · ZH ~37.8s / EN ~37.9s · 比例 1.00x)

- **畫面中文標題（`MainVideoZh`）**：回到 STA 數據證據：共用 Cell 內部 22 級進位鏈（851 ps）
- **畫面中文重點字卡**：851 ps 路徑 = Operand Reg → recmul8_core → Sub-Product Reg / Cell 後段加法器內含 22 級複合 OAI/AOI 邏輯閘鏈 / 為何 CPA 拆刀與 stages=3 全無效：兩者皆未觸及 Cell 段
- **畫面英文標題（`MainVideoEn`）**：True Culprit: Shared Cell's 22-Level Carry Chain (851 ps)
- **畫面英文重點字卡**：851 ps Path = Operand Reg -> recmul8_core -> Sub-Product Reg / 22 Logic Levels of Compound OAI/AOI Gates in Cell Adder / Why CPA-Split & stages=3 Failed: Neither Touched the Cell!
- **程式化動畫規格**：Datapath schematic (`mode='forensics'`) highlighting Stage 0 Cell at 851.0 ps (red, 22-level OAI/AOI carry chain) vs Stage 1 CSA <800 ps and CPA 803.5 ps, explaining why CPA-split and stages=3 missed.

**【中文旁白】**  
回到剛剛的 INT32 實戰案例，只要把 STA 數據直接對照到資料路徑圖，答案立刻一目了然：851 ps 這條最慢路徑，起點是輸入的 operand register，終點則是 sub-product register——真兇正躲在左邊共用 cell 內部，整整串了 22 級複合 OAI 與 AOI 進位鏈！這也瞬間解釋了為什麼前面兩次切刀全白忙一場：拆加法器或切深 CSA 樹，打的都是右半段，根本沒碰左邊 cell；而原本的 Cut A 又偏重在 nibble 端、沒切在後段進位鏈上。

**【English Narration】**  
Returning to our INT32 case, mapping OpenSTA timing directly onto the datapath makes the answer crystal clear: that slowest 851-picosecond path starts at an operand register and ends at a sub-product register—meaning the bottleneck hides inside the shared recmul8_core on the left, driven by 22 levels of compound OAI and AOI carry gates! That immediately explains why both guesses failed: splitting the CSA tree or CPA attacked the right half of the schematic and never touched the cell stage, while Cut A sat too early on the lighter nibble side.

---

### `ch07_s04` — 851 ps Balanced Floor (1.14 GHz Ceiling) & The STA-First Rule (`diagram` · ZH ~42.2s / EN ~37.5s · 比例 1.13x)

- **畫面中文標題（`MainVideoZh`）**：851 ps 三段均衡底線（1.14 GHz 極限）與 STA-First 鐵律
- **畫面中文重點字卡**：Datapath 三段均衡卡在 ~800–850 ps：Cell 851｜CSA <800｜CPA 803.5 / 單切一段立刻撞上下一道牆；多刀反被 Flop overhead 吃掉 / 寫入 AI Agent SKILL.md 鐵律：動刀前先用 STA 測歸屬，改完必重測
- **畫面英文標題（`MainVideoEn`）**：851 ps Balanced Floor (1.14 GHz Ceiling) & The STA-First Rule
- **畫面英文重點字卡**：Balanced ~800-850 ps Floor: Cell 851 | CPA 803.5 | Reduction <800 ps / Cutting One Stage Hits the Next Wall; Deeper Cuts Add Flop Overhead / AI-Driven STA-First Rule: Measure Path Attribution First, Cut & Re-Verify
- **程式化動畫規格**：Full datapath schematic (`mode='forensics'`) showing all three stage delays balanced around ~800–850 ps (`Cell 851.0 ps`, `CSA <800 ps`, `CPA 803.5 ps`) capping Fmax at `1.14 GHz`, paired with the codified `STA-first` AI workflow law.

**【中文旁白】**  
把三段延遲一起標上架構圖，你就會看到一個驚人的均衡：左邊 cell 是 851 ps，中間 CSA 縮減樹不到 800 ps，右邊 CPA 則是 803.5 ps！這代表 1.14 GHz 就是這套拓撲在繞線前的均衡極限：單切任何一段，隔壁段立刻封頂；多切又會被暫存器 overhead 反噬。這也正是 AI 如何改變設計流程的關鍵：我們把五大綜合考量與動刀鐵律寫進 AI Agent 的 SKILL.md——動刀前先跑 OpenSTA 確認路徑歸屬，切完再量一次驗證瓶頸移動，讓工程師專注在系統架構判斷上！

**【English Narration】**  
Mapping all three delays onto the datapath reveals an extraordinary balance: 851 picoseconds in the cell, under 800 in CSA reduction, and 803.5 in the final CPA! That makes 1.14 GHz the true pre-layout equilibrium ceiling of this topology—cutting any single stage hits the next 800-picosecond wall, while deeper cuts add flop overhead. Best of all, this shows how AI elevates IP workflows: we codified both multi-objective tradeoffs and the STA-first rule directly into our AI agent's SKILL.md, freeing engineers to focus on high-level architectural judgment.

---

## Chapter 8｜IC 驗證簽核、AI DSE 速選指南與下集預告（Zero-Escape Sign-Off, AI DSE Selection & Episode 2 Preview）

### `ch08_s01` — IC Sign-Off: Golden Reference Co-Sim + Latency + Fault Injection (`diagram` · ZH ~45.4s / EN ~35.4s · 比例 1.28x)

- **畫面中文標題（`MainVideoZh`）**：雙層 IC 簽核：Golden Reference 協同模擬 ＋ 故障注入零漏網
- **畫面中文重點字卡**：全數 12 顆 RTL 模組通過 Golden Reference Model 位元精確協同模擬 / 管線切刀變體額外鎖定精確週期延遲：latency == 3 + stages / 故障注入埋錯測試（每模組 5–9 個 Bug）零漏網＋8-bit 等價性檢查
- **畫面英文標題（`MainVideoEn`）**：IC Sign-Off: Golden Reference Co-Sim + Latency + Fault Injection
- **畫面英文重點字卡**：All 12 RTL Modules Pass Bit-Exact Golden Reference Model Co-Sim / Pipelined Variants Assert Exact Cycle Latency == 3 + Stages / Fault Injection (Bug-Seeding): 0 Escapes (5-9 Bugs/Module) + SymbiYosys 8b
- **程式化動畫規格**：IC Verification Sign-Off diagram (`VerificationSignOffDiagram`): Stimulus driving `DUT (SystemVerilog)` and `Golden Reference Model` -> `Bit-Exact Comparator + Latency Checker (3 + stages)`, plus red `Fault Injection (Bug-Seeding)` verifying `100% Bug Detection (0 Escapes)` and `SymbiYosys width=8`.

**【中文旁白】**  
切完這麼多刀、產出這麼多變體，怎麼確保 AI 產生器沒有一刀不小心把算術或管線拍數切壞？這就要靠標準 IC 驗證的雙層 Sign-off 關卡：因為寬乘法器會讓開源形式驗證的 SAT solver 算到超時，我們以獨立的黃金參考模型、也就是 Golden Reference Model 進行位元精確的協同模擬作為主簽核，管線變體還會檢查延遲是否嚴格等於 3 加 stages；同時執行故障注入測試——故意在 RTL 埋進 5 到 9 個 Bug 反向考驗 Testbench，加上 8 位元 SymbiYosys 等價性檢查佐證，全數 12 顆模組零漏網通過！

**【English Narration】**  
With so many generated variants and pipeline cuts, how do we guarantee zero arithmetic or latency bugs? Because wide multipliers choke open-source SAT solvers, our sign-off relies on standard IC verification discipline: bit-exact co-simulation against an independent Golden Reference Model, plus strict cycle-accurate checks ensuring pipeline latency equals 3 plus stages. We also run fault injection—deliberately seeding 5 to 9 bugs per module to stress-test our testbench—alongside formal equivalence checking in SymbiYosys at 8 bits. All 12 modules passed with zero bug escapes.

---

### `ch08_s02` — AI-Driven IP Selection: Pick the Optimal ASAP7 Variant for Your Budget (`diagram` · ZH ~40.2s / EN ~37.9s · 比例 1.06x)

- **畫面中文標題（`MainVideoZh`）**：AI-Driven IP 選用指南：依系統預算秒挑最佳 ASAP7 變體
- **畫面中文重點字卡**：Runtime 雙態 INT8/2×INT4：選 reconfig_mul8（72.7 µm²、1.81 GHz） / 極致 II=1 吞吐：int16_mul_pipe（1.76 GHz）/ int32_mul_pipe（1.14 GHz） / 極致省面積預算：選 temporal（INT16 114.0 µm² / INT32 189.6 µm²）
- **畫面英文標題（`MainVideoEn`）**：AI-Driven IP Selection: Pick the Optimal ASAP7 Variant for Your Budget
- **畫面英文重點字卡**：Runtime INT8 / 2xINT4: reconfig_mul8 (72.7 um2, 1.81 GHz) / Peak II=1 Throughput: int16_mul_pipe (1.76 GHz) / int32_mul_pipe (1.14 GHz) / Minimum Area: temporal (INT16 114.0 um2 / INT32 189.6 um2)
- **程式化動畫規格**：AI-Driven DSE summary selector pairing the closed-loop budget-to-RTL selector (`AiDseLoopDiagram`) with exact ASAP7 RVT TT 0.7V 25C Fmax and area metrics across `reconfig_mul8`, `int16_mul_pipe`, `int32_mul_pipe`, and `temporal`.

**【中文旁白】**  
回頭看這集的核心命題：AI 如何改變我們選用 IP？過去工程師只能就現成 IP 妥協；現在透過 AI-Driven DSE，只要把精度、面積跟時脈預算丟進產生器，它就能從同一套經過驗證的設計空間精準排出最佳解：要晶片上動態切換 INT8 跟 2×INT4，就選 72.7 平方微米、跑 1.81 GHz 的 reconfig_mul8；要 II 等於 1 極速吞吐，INT16 選 1.76 GHz、INT32 選 1.14 GHz；如果面積極度吃緊，改用 temporal 只要 114 跟 189.6 平方微米。同一套架構，隨預算快速挑選交付。

**【English Narration】**  
Returning to our core theme—how AI changes IP selection: instead of settling for one rigid off-the-shelf block, AI-Driven DSE takes your precision, area, and clock budget and immediately ranks verified variants from one unified design space. Need on-silicon runtime INT8 and 2xINT4 switching? Pick reconfig_mul8 at 72.7 square microns and 1.81 GHz. Need peak II=1 throughput? Pick int16_mul_pipe at 1.76 GHz or int32_mul_pipe at 1.14 GHz. Tight on die area? Switch to temporal at 114 or 189.6 square microns—all emitted ready for synthesis.

---

### `ch08_s03` — Standalone Deliverable & Open Roadmap (`diagram` · ZH ~37.8s / EN ~30.4s · 比例 1.24x)

- **畫面中文標題（`MainVideoZh`）**：可獨立重建 IP 交付套件與下一步工程路線
- **畫面中文重點字卡**：獨立完整套件：tools/ + regen.sh（零外部相依） / 雙重整合方式：直接掛載 int32_mul.sv 或呼叫 recmul8_core 組陣列 / 下一代演進：重平衡 Cell 加法器、OpenROAD 實體 P&R 與寬陣列動態 INT4
- **畫面英文標題（`MainVideoEn`）**：Standalone Deliverable & Open Roadmap
- **畫面英文重點字卡**：Self-Contained IP Package: tools/ + regen.sh (Zero External Dependencies) / Drop-In Integration: Use int32_mul.sv Directly or Tile recmul8_core / Next Frontier: Cell Adder Rebalance, OpenROAD P&R & Wide-Array INT4
- **程式化動畫規格**：Deliverable package tree diagram (`rtl/`, `sdc/`, `ppa/`, `verify/`, `tools/`, `regen.sh`) showing two drop-in integration paths (direct precision module vs. custom `recmul8_core` array) and next-step P&R + wide-array INT4 frontier.

**【中文旁白】**  
整份成果也已經打包成可完全脫離開發環境、獨立重建的 IP 套件：裡面不只包含所有可合成 SystemVerilog、對應的時脈限制條件 SDC、PPA 與驗證證據，還附上完整的 Python 產生器 tools 與一鍵腳本 regen.sh。你可以直接把 int32_mul.sv 丟進系統，也可以直接呼叫底層 recmul8_core 自組陣列。至於未來想再突破 1.14 GHz 極限，下一步就會是重切 cell 內部加法結構、加上 OpenROAD 實體繞線，以及擴充寬陣列執行期多路 INT4 動態拆解。

**【English Narration】**  
The final deliverable is packaged as a completely self-contained IP drop: synthesizable SystemVerilog, single-clock SDC constraints, PPA and verification reports, plus standalone Python generators and a one-command regen.sh script. You can instantiate modules like int32_mul.sv directly or tile recmul8_core into custom arrays. Pushing past the 1.14 GHz ceiling next requires rebalancing the partial-product adder inside the cell, running OpenROAD place-and-route, and extending wide arrays with runtime multi-lane INT4 split readout.

---

### `ch08_s04` — Coming in Episode 2: Same-Process ASAP7 Open-NPU Showdown (`hybrid` · ZH ~39.3s / EN ~32.9s · 比例 1.19x)

- **畫面中文標題（`MainVideoZh`）**：下集 Ep.2 預告：同製程 ASAP7 開源 NPU 硬派對決
- **畫面中文重點字卡**：抽離 NVDLA、Gemmini、VTA 與 PULP MAC 單元轉成純 Verilog / 對齊相同 I/O Wrapper ＋ 同一套 Yosys & OpenSTA ASAP7 流程 / 面積、頻率、功耗與 Ops/µm² 誰勝出？歡迎追蹤下集實測揭曉！
- **畫面英文標題（`MainVideoEn`）**：Coming in Episode 2: Same-Process ASAP7 Open-NPU Showdown
- **畫面英文重點字卡**：Extracting NVDLA, Gemmini, VTA & PULP MAC Units to Pure Verilog / Matched I/O Wrappers + Identical Yosys & OpenSTA ASAP7 Flow / Who Wins on Area, Fmax, Power & Ops/um2? Subscribe for Ep.2!
- **程式化動畫規格**：Dramatic Episode 2 teaser over dark-tech arena illustration: 4 open-NPU contenders (NVDLA, Gemmini, VTA, PULP) lining up alongside `NPU_INT8_16_32` entering a unified Yosys + OpenSTA ASAP7 benchmark pipeline.
- **AI 插畫提示詞**：`Cinematic dark-tech arena illustration on deep navy (#0B1020) showing five distinct glowing isometric silicon compute cores lined up in perspective entering a unified cyan laser measurement gate, dark left side for callout typography, 16:9 widescreen, strictly no text`

**【中文旁白】**  
從 AI-Driven DSE 的設計思維出發、拆解 Runtime 與實例化邊界、看懂 dot-matrix 壓縮與 II 權衡，到用五大綜合考量與 STA 時序收斂抓出 1.14 GHz 均衡極限，我們已經完整走過現代化 IP 的設計與選用方法論。不過還留著一個最刺激的問題：如果把開頭那四家開源 NPU——NVDLA、Gemmini、VTA 與 PULP——的 MAC 單獨抽出來，包上相同的暫存器邊界，丟進同一套 ASAP7 流程實跑，誰的面積、頻率與能效會勝出？訂閱追蹤，我們下集同製程對決見！

**【English Narration】**  
From AI-Driven DSE and strict runtime versus instantiation boundaries, to dot-matrix compression, II tradeoffs, and holistic multi-objective tradeoffs converging on the 1.14 GHz ceiling, we have walked through a modern workflow for designing and selecting IP. Yet one thrilling question remains: what happens when we extract the actual MAC units from NVDLA, Gemmini, VTA, and PULP, wrap them with identical register boundaries, and benchmark them head-to-head on this exact ASAP7 flow? Subscribe and stay tuned for Episode 2!

---
