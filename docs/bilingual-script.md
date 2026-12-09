# 中英雙語口述腳本審稿版（Bilingual Script Review）

> 本文件由 `python scripts/validate_script.py` 依據 `scripts/script.json` 自動生成，供審閱技術內容、口述語氣與中英切換對齊狀況使用。

- **中文片名**：從 Pre-Silicon 基礎課到 AI 晶片設計革命：晶片還沒做出來，軟體怎麼寫？AI 如何改寫前段設計流程？
- **英文片名**：From Pre-Silicon Fundamentals to AI-Driven Chip Design: How Software Runs Before Silicon—and How AI Rewrites the Flow
- **品牌識別**：角落浮水印 `assets/brand/arvinsa-logo-reverse.png`（公開教學版，已通過機密字詞與禁用技術詞審查）
- **語音設定**：中文男聲 `en-US-BrianMultilingualNeural` ／ 英文男聲 `en-US-BrianMultilingualNeural`
- **分鏡總數**：7 章、共 28 幕
- **預估總時長**：中文約 `16:36`、英文約 `15:40`、雙語對齊成片約 **`17:49`**

## 章節時長總覽

| 章節 | 標題 | 幕數 | 中文預估 | 英文預估 | 雙語對齊時長 |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Ch 1 | 晶片還沒做出來，軟體怎麼寫？認識 Pre-Silicon Engineer（Before Silicon Exists: Meet the Pre-Silicon Engineer） | 3 | 02:19 | 02:02 | 02:23 |
| Ch 2 | 傳統四大「晶片替身」與規格變更噩夢（The Four "Chip Doubles" & The Spec-Churn Trap） | 4 | 03:05 | 02:45 | 03:11 |
| Ch 3 | AI 破局起點：LLM 驅動的軟體導向虛擬平台（AI Breakthrough: LLM-Driven Software-First Virtual Platform） | 5 | 02:50 | 02:33 | 02:59 |
| Ch 4 | 超早期實戰：Pre-RTL 提前排錯與演化中 CPU 的安全開機（Early Proof: Pre-RTL Rescue & Evolving-CPU Secure Boot） | 4 | 02:31 | 02:24 | 02:42 |
| Ch 5 | AI 寫硬體不是抽獎：確定性 LLM RTL 與驗收框架（Deterministic LLM RTL & The Acceptance Harness） | 4 | 02:12 | 02:17 | 02:27 |
| Ch 6 | AI 終結除錯噩夢：Unified UVM 與 AI 規格除錯（AI-Automated DV, Spec-Driven Debug & HW/SW Co-Debug） | 4 | 01:40 | 01:52 | 01:58 |
| Ch 7 | 企業防線、擴展版圖與人機協作未來（Enterprise Guardrails, Scaling Up & Human Architects） | 4 | 02:00 | 01:48 | 02:09 |

---

## Chapter 1｜晶片還沒做出來，軟體怎麼寫？認識 Pre-Silicon Engineer（Before Silicon Exists: Meet the Pre-Silicon Engineer）

### `ch01_s01` — Day 1 Bring-Up: Software Ready Before Silicon (`hybrid` · ZH ~48.8s / EN ~43.3s · 比例 1.13x)

- **畫面英文重點字卡**：Silicon Returns from Fab -> Boots OS in Hours / Bootloader, Linux & Drivers Built 12 Months Earlier / Meet the Pre-Silicon Platform Engineer
- **程式化動畫規格**：Detailed lab bench illustration with animated glowing callout lines pointing to the evaluation bring-up board ('Day 1 Silicon Power-On: OS Boots Immediately') and the floating virtual twin cube ('Built 12 Months Before Tape-Out'), paired with a side timeline card showing software running months ahead of physical silicon.
- **AI 插畫提示詞**：`Detailed dark-tech editorial illustration of a semiconductor bring-up laboratory bench: on the right side, a freshly fabricated gleaming silicon SoC die mounted on an illuminated bring-up evaluation board glowing with active blue and teal boot circuit traces, while a translucent glowing holographic virtual twin cube floats cleanly above it; calm darker left 42% for annotated callouts, deep navy background (#0B1020), crisp vector-editorial aesthetic, 16:9 widescreen, strictly no text`

**【中文旁白】**  
歡迎來到這堂深度技術課。想像一個發生在晶片實驗室裡的奇妙畫面：一顆全新的系統單晶片 SoC，剛從晶圓廠投片生產回來、裝上評估板 EVB 第一次通電。短短幾小時內，工程師就已經順利啟動開機程式、掛載 Linux 作業系統，甚至跑起 AI 應用程式。等等，這怎麼可能？如果這顆實體晶片今天才剛誕生，上面跑的那整套 Bootloader、驅動程式與作業系統，到底是過去一年多在哪裡寫好並測試完的？答案的背後，藏著半導體業界非常關鍵、卻很少被大眾認識的一群幕後推手：Pre-Silicon Engineer，也就是矽前平台工程師。

**【English Narration】**  
Welcome to this deep-dive technical walkthrough. Picture an astonishing moment inside a silicon bring-up lab: a brand-new System-on-Chip returns from the fab, is mounted onto a bring-up board, and powers on for the very first time. Within hours, engineers run early firmware, boot a full Linux kernel, and launch real AI applications. Wait—how is that possible? If the physical chip was literally born today, where did teams write and test that entire stack of bootloaders, OS drivers, and middleware over the past year? Behind that Day-1 bring-up magic sits one of the most vital yet under-recognized roles in semiconductors: the Pre-Silicon Platform Engineer.

---

### `ch01_s02` — Inside Chip Development: Where Pre-Silicon Engineers Fit (`diagram` · ZH ~44.9s / EN ~38.3s · 比例 1.17x)

- **畫面英文重點字卡**：1. System Architect -> 2. Pre-Silicon Engineer (Virtual Platform) / 3. RTL Designer -> 4. DV Engineer -> 5. Physical Design / Fab / 6. Post-Silicon Bring-Up: Validate Real Silicon
- **程式化動畫規格**：Detailed 6-station silicon lifecycle role blueprint (System Architect, Pre-Silicon Platform Engineer, RTL Design Engineer, Design Verification Engineer, Physical Design & Foundry Tape-Out, Post-Silicon Bring-Up). Station 2 lights up with an expanded mission callout showing inputs (Spec / Memory Map) and outputs (Chip Doubles for SW + System Bug Catching).

**【中文旁白】**  
許多人聽過寫硬體電路的 RTL 工程師，也聽過晶圓廠的製程工程師，卻未必清楚 Pre-Silicon Engineer 在整條晶片開發流程裡扮演什麼角色。從架構師定下規格書開始，一顆晶片要經過 RTL 設計、DV 驗證、後端實體佈局、送進晶圓廠投片，最後才交給 Post-Silicon 工程師通電測試。而 Pre-Silicon 工程師就站在實體晶片誕生之前，負責替整顆還在設計中的晶片打造「替身」——讓軟體與韌體團隊不用乾等硬體完工，提前一年就能在替身上寫程式、除錯，同時在投片前先幫整顆系統做壓力體檢。

**【English Narration】**  
Many people have heard of RTL hardware designers or foundry process engineers, yet far fewer know what a Pre-Silicon Engineer actually does across the chip lifecycle. Starting from the system architect's spec, a chip moves through RTL coding, design verification, physical design, silicon fabrication, and finally post-silicon bring-up. Sitting right before physical silicon exists, the Pre-Silicon Engineer builds working stand-ins—what we might call "chip doubles"—for an SoC still in progress. This lets software and firmware teams start coding and debugging a year early, while stress-testing the whole system before tape-out.

---

### `ch01_s03` — Why Pre-Silicon Matters: Days to Fix vs. Multi-Million Respin (`hybrid` · ZH ~45.1s / EN ~40.0s · 比例 1.13x)

- **畫面英文重點字卡**：Pre-Tape-Out Fix: Edit RTL + Days of Re-Verification / Post-Silicon Bug: $10M+ Mask Respin & Months Delayed / Software Delays Mean Missed Market Windows
- **程式化動畫規格**：Split detailed economic comparison over illustration: Left card 'Pre-Silicon Fix' (Edit Register/RTL, Re-verify in Days, Minimal Cost); Right card 'Post-Silicon Respin' (3nm/5nm EUV Mask Set Costs Tens of Millions USD, 3–6 Months Foundry Re-Spin, Missed Product Launch), anchored by an exponential cost ruler at the bottom.
- **AI 插畫提示詞**：`Detailed dark-tech split comparison illustration on deep navy background (#0B1020): on the left side, a clean glowing cyan holographic circuit patch neatly fixing a tiny amber node inside a digital twin cube; on the right side, a gleaming 300mm advanced-node silicon wafer and EUV photomask frame showing a dramatic crimson fracture wave and amber alarm pulse; keep clean darker upper and lower bands for Remotion cost-comparison overlays, 16:9 widescreen, strictly no text`

**【中文旁白】**  
你可能會問，這樣大費周章打造晶片替身，究竟有多關鍵？來看一筆殘酷的半導體經濟帳。如果在晶片還沒送去晶圓廠投片、也就是 Tape-Out 之前，Pre-Silicon 平台抓到了一個棘手的軟硬體問題——例如記憶體溢位、匯流排死結，或是兩千次開關機才撞到一次的罕見黑畫面——工程師往往只需要修改幾行程式碼與幾天重新驗證就能解決。但如果等到實體晶片做出來才發現這個硬體缺陷，先進製程重開一次光罩就是數千萬美元的成本，產品上市更是直接延誤好幾個月。

**【English Narration】**  
You might wonder: why go to all this trouble to build stand-ins before real hardware arrives? Look at the brutal economics of silicon. If a pre-silicon platform catches a nasty hardware-software bug before tape-out—such as a memory overflow, a bus deadlock, or a rare black-screen glitch appearing once every two thousand power cycles—engineers can fix a few lines of RTL or firmware and re-verify in days. Discover that same hardware defect after silicon returns from the fab, and a single advanced-node mask respin burns tens of millions of dollars while delaying launch by months.

---

## Chapter 2｜傳統四大「晶片替身」與規格變更噩夢（The Four "Chip Doubles" & The Spec-Churn Trap）

### `ch02_s01` — Traditional Pre-Silicon: The Four "Chip Doubles" (`hybrid` · ZH ~46.6s / EN ~39.6s · 比例 1.18x)

- **畫面英文重點字卡**：1. Virtual Platform (SystemC / TLM-2.0): QEMU / Synopsys VDK / Cadence Helium / Siemens PAVE360 / Arm FVP / 2. RTL Simulation: VCS / Xcelium / Verilator / 3. Emulator: Synopsys ZeBu / Cadence Palladium / Siemens Veloce / 4. FPGA: Synopsys ZeBu EP & HAPS / Cadence Protium / Siemens Veloce proFPGA
- **程式化動畫規格**：4-column annotated hardware-software showcase over panoramic illustration: callout lines connect top header cards cleanly to the 4 physical/virtual tiers below, listing exact industry platforms (Virtual Platform [SystemC / TLM-2.0]: QEMU, Synopsys VDK, Cadence Helium, Siemens PAVE360, Arm FVP [Fast Models]; RTL Sim: VCS/Xcelium/Verilator; Emulators: Synopsys ZeBu, Cadence Palladium, Siemens Veloce; FPGA Prototyping: Synopsys ZeBu EP & HAPS, Cadence Protium, Siemens Veloce proFPGA).
- **AI 插畫提示詞**：`Detailed dark-tech engineering showcase on deep navy background (#0B1020) presenting 4 distinct Pre-Silicon hardware and software verification tiers arranged evenly across the lower-middle horizontal panorama in 4 equal columns (with calm dark breathing room above each column for Remotion callout headers): column 1 shows a sleek dual-monitor workstation displaying glowing virtual chip waveforms; column 2 shows a high-density blue-lit simulation server blade rack; column 3 shows towering enterprise hardware emulation cabinets with dense cobalt and cyan LED arrays; column 4 shows a modular multi-FPGA desktop prototyping board packed with glowing high-speed interconnect cables; ultra-crisp isometric vector-editorial look, 16:9 widescreen, strictly no text`

**【中文旁白】**  
那麼在傳統業界，Pre-Silicon 工程師究竟是用哪四種工具來當晶片的「替身」呢？第一種是純軟體建置的 Virtual Platform 虛擬平台，常以 SystemC 建模，代表平台包含 QEMU、Synopsys VDK、Cadence Helium、Siemens PAVE360，以及基於 Fast Models 的 Arm FVP，直接照著規格書在工作站上模擬晶片行為。第二種是 RTL Simulation，直接執行硬體程式碼。第三種是企業級硬體模擬器 Hardware Emulator，像一整排發光的大型機櫃——業界三大主力就是 Synopsys ZeBu、Cadence Palladium 與 Siemens Veloce。第四種則是 FPGA Prototyping 原型平台，代表系統包括 Synopsys ZeBu EP 與 HAPS、Cadence Protium，以及 Siemens Veloce proFPGA。

**【English Narration】**  
So in traditional chip houses, what four tools do Pre-Silicon Engineers use as stand-ins? First is the pure-software Virtual Platform—often modeled in SystemC—spanning QEMU, Synopsys VDK, Cadence Helium, Siemens PAVE360, and Arm FVP built on Fast Models to mimic chip behavior straight from the spec. Second is RTL Simulation, simulating actual RTL code on compute servers. Third are enterprise Hardware Emulators—rows of towering cabinets led by Synopsys ZeBu, Cadence Palladium, and Siemens Veloce. Fourth is FPGA Prototyping, featuring platforms such as Synopsys ZeBu EP and HAPS, Cadence Protium, and Siemens Veloce proFPGA.

---

### `ch02_s02` — Speed vs. Accuracy vs. Cost: No Free Lunch (`diagram` · ZH ~50.5s / EN ~48.3s · 比例 1.04x)

- **畫面英文重點字卡**：VP: Boots OS in Minutes, No Cycle Timing or RTL Visibility / RTL Sim: 100% Cycle Accurate, Too Slow for Full OS Boot / Emulator & FPGA: MHz Speed, High Cost & Partitioning Effort / Hybrid Emulation: 10x+ Faster via Manual CPU/IP Partitioning
- **程式化動畫規格**：Detailed 4-row x 4-column quantitative comparison dashboard with logarithmic speed bars (VP: 100+ MIPS / Mins Boot; RTL Sim: Hz-KHz / Tens of Thousands of Hours for Full OS; Emulator: 1-5 MHz / Full Signal Visibility / Multi-Million Rack; FPGA: 10-50+ MHz / Partitioning Needed), plus a bottom Hybrid Emulation bar showing fast virtual CPU bridged to RTL IP in emulator.

**【中文旁白】**  
這四種替身各有絕活，卻也各自卡在物理極限上。虛擬平台速度極快，幾分鐘就能開機跑完整作業系統，但它缺乏精準的時序，就算硬體 RTL 寫錯它也不知道。RTL 模擬行為跟真晶片一模一樣，但速度慢到在全晶片規模開一次完整作業系統，可能要跑上幾十萬分鐘。Emulator 可以跑到每秒一兩百萬拍且每條訊號都看得到，但機櫃極度昂貴；FPGA 速度更快，大晶片卻常得改電路切分才能塞進去。即使改用 Hybrid Emulation 混合模擬把成熟 CPU 跑在虛擬模型、新設計 IP 放進 Emulator 來加速十幾倍，背後依然得靠大量工程師手工維護。

**【English Narration】**  
Each of these four stand-ins excels at one dimension while hitting a hard wall on another. Virtual platforms run fast enough to boot a full OS in minutes, yet they lack cycle timing and stay blind to RTL coding bugs. RTL simulation matches digital silicon cycle-for-cycle, yet booting a full mobile OS at chip scale can take weeks or even months of wall-clock time. Emulators hit megahertz speeds with full signal visibility at multi-million-dollar rack costs, while FPGAs run even faster but often require multi-FPGA RTL partitioning on large SoCs. Even hybrid emulation—running proven CPUs on a virtual platform while mapping new IPs onto an emulator, delivering over 10x speedups—still requires heavy manual engineering.

---

### `ch02_s03` — The Biggest Pain Point: Spec Churn Breaks Manual Models (`hybrid` · ZH ~46.3s / EN ~40.0s · 比例 1.16x)

- **畫面英文重點字卡**：Early Architecture Exploration = Constant Spec Changes / Manual VP, Ref Model, FW & Drivers Drift Out of Sync / Months of Rework Force Teams Back to Whiteboard Guessing
- **程式化動畫規格**：Animated Spec Churn shockwave overlay over illustration: sequential spec revision tags flash ('v1.1: +2 DMA Channels', 'v1.2: Bus Width 64->128b', 'v1.3: Register & IRQ Map Shifted'), causing 4 manual engineering cards (SystemC VP, Golden Ref Model, Early Firmware, OS Drivers) to flash RED 'OUT OF SYNC · REWORK REQUIRED', revealing the Accountability Gap.
- **AI 插畫提示詞**：`Detailed dark-tech illustration on deep navy background (#0B1020): at the center-right, a glowing architectural blueprint core pulsing with chaotic amber-red revision shockwaves radiating outward to crack and misalign four surrounding interconnected translucent glass engineering modules (a virtual hardware chip block, a golden reference prism, a firmware memory chip, and a driver software module), illustrating constant spec churn; keep darker spacious upper and left margins for overlay explanation cards, 16:9 widescreen, strictly no text`

**【中文旁白】**  
而這一切背後，傳統 Pre-Silicon 流程還有一個更致命的痛點：在早期架構探索階段，「規格本身會持續變更（Spec Churn）」。當團隊還沒凍結 RTL、還在反覆權衡記憶體大小、增減 DMA 通道、或調整匯流排寬度與 Register Map 暫存器配置時，規格書可能每週都在改。過去靠人力手寫 SystemC 虛擬平台、黃金參考模型、初期韌體與驅動程式，光是建出第一版就要耗費好幾季；更痛苦的是規格一改，這四套手工程式碼就立刻對不起來、全部重工，很多團隊最後乾脆跳過驗證，退回會議室的白板憑經驗估算。

**【English Narration】**  
Behind all those hardware tradeoffs sits an even deadlier bottleneck in traditional Pre-Silicon flows: during early architecture exploration, the specification itself keeps changing. Before RTL freezes, architects constantly adjust memory sizes, add or trim DMA channels, widen buses, and shift register maps—weekly spec churn is the norm. When teams build SystemC / TLM-2.0 virtual prototypes, reference models, firmware, and drivers by hand, building version one already takes quarters. Worse, every spec tweak breaks alignment across all four manual codebases, triggering exhausting rework—forcing many teams to skip early modeling and fall back to whiteboard intuition.

---

### `ch02_s04` — The AI Turning Point: Shift-Left Before First RTL (`diagram` · ZH ~41.2s / EN ~37.1s · 比例 1.11x)

- **畫面英文重點字卡**：Wrong Path: Naive Prompting -> Lottery Verilog / Right Path: Automated Pre-RTL Modeling + Deterministic RTL + AI Debug / Compressing Front-End Exploration from Quarters to Weeks
- **程式化動畫規格**：Split comparison card: Top red-crossed track 'Naive AI: Spec -> LLM -> Verilog?' ('Spec Churn Still Breaks Architecture'); bottom glowing cyan track 'AI-Driven Pre-Silicon & Front-End Flow' linking Structured Spec -> Parallel VP/Ref/FW/Driver -> Deterministic RTL & Harness -> AI Waveform Debug, compressing Quarters into Weeks.

**【中文旁白】**  
現在，AI 正在從根本改寫這套規則。但許多人剛把生成式 AI 帶進晶片設計時，第一反應卻是：「太好了，叫 LLM 直接幫我寫 Verilog！」只把 AI 塞在寫 RTL 那一關，就像規格地基還沒穩就急著砌磚，規格一改照樣全部重來。真正顛覆產業的 AI-Driven Chip Design，是直接從 Pre-RTL 著手——讓 AI 自動把持續變動的規格轉成同步更新的晶片替身與軟體堆疊，再接上確定性 RTL 與自動追波形除錯，將過去以「季」計算的前段設計探索，壓縮到以「週」完成。

**【English Narration】**  
Today, AI is rewriting those rules from the ground up. Yet when generative AI first entered chip design, most teams jumped straight to: great, let an LLM write Verilog! Dropping AI only at the RTL stage is like laying bricks on a shifting foundation—the moment the spec changes, everything cracks. Truly transformative AI-driven chip design starts at the Pre-RTL phase: letting AI turn evolving specs into continuously synchronized pre-silicon models and software stacks, backed by deterministic RTL and automated waveform debug—compressing front-end exploration from quarters to weeks.

---

## Chapter 3｜AI 破局起點：LLM 驅動的軟體導向虛擬平台（AI Breakthrough: LLM-Driven Software-First Virtual Platform）

### `ch03_s01` — Serial Handoff vs. LLM Parallel Launch (`diagram` · ZH ~34.4s / EN ~29.6s · 比例 1.16x)

- **畫面英文重點字卡**：Traditional: HW First -> SW Waits 9+ Months / AI-Driven: Spec In -> VP + Ref + FW + Drivers Together
- **程式化動畫規格**：Two-track animated Gantt chart. Top track (Traditional Serial): Spec -> RTL -> FPGA -> Silicon Back -> SW Bring-up, highlighting long idle wait for software team. Bottom track (AI-Driven Parallel): Spec + Block Diagram feeds an LLM Orchestrator that branches simultaneously into SystemC VP, Golden Ref Model, Firmware, and Drivers within Weeks 1-4.

**【中文旁白】**  
懂了傳統 Pre-Silicon 的痛點後，我們直接看 AI 驅動的新引擎怎麼解題。在傳統循序流程裡，只要規格還沒定案、RTL 還沒凍結，軟體團隊就只能苦等。但在 AI 驅動的新流程裡，只要有概念方塊圖、系統規格書與記憶體對應表 Memory Map，AI 就能在虛擬平台階段立刻點火啟動。LLM 不只協助建置虛擬平台，而是從同一份結構化規格出發，同步產出四樣關鍵資產。

**【English Narration】**  
Now that we see the traditional Pre-Silicon bottleneck, let's look at how an AI-driven engine breaks it open. In a traditional serial flow, software teams sit blocked whenever specs shift or RTL is still in flux. In an AI-driven flow, starting from a concept block diagram, system spec, and memory map, an LLM kicks off directly at the virtual platform stage—generating four foundational artifacts in parallel from one structured specification.

---

### `ch03_s02` — Taming Spec Churn: One Contract, Four Synchronized Outputs (`diagram` · ZH ~40.0s / EN ~34.2s · 比例 1.17x)

- **畫面英文重點字卡**：1. SystemC / TLM-2.0 Virtual Platform / 2. Golden Reference Model / 3. Bare-Metal Firmware & Bootloader / 4. OS Drivers & HAL
- **程式化動畫規格**：Central node 'Structured Spec + SystemRDL / IP-XACT Memory Map' radiating animated glowing buses into 4 distinct module cards: (1) SystemC/TLM-2.0 Virtual Platform, (2) Bit/Instruction-Accurate Golden Reference Model, (3) Firmware / OpenSBI / Bootloader, and (4) Linux/RTOS Drivers & HAL, showing automatic re-sync whenever spec v1.x updates.

**【中文旁白】**  
這怎麼解決前面說的「規格持續變更」噩夢？關鍵是先把自然語言規格轉成機器可讀的結構化契約——包含匯流排拓撲、IP-XACT 與 SystemRDL 暫存器定義。接著，LLM 編排引擎就能同時生成與更新：第一，SystemC 與 TLM-2.0 虛擬平台；第二，精準對齊規格的黃金參考模型；第三，初期韌體與 Bootloader 開機程式；第四，作業系統驅動程式與硬體抽象層 Driver & HAL。就算規格每週微調，只要更新契約就能一鍵重新對齊這四套資產，徹底告別脫節重工。

**【English Narration】**  
How does that cure the spec-churn nightmare we saw earlier? The secret is converting prose specs into a machine-readable contract first—capturing bus topology alongside IP-XACT and SystemRDL register definitions. From that single source of truth, an LLM orchestration engine generates and updates four synchronized outputs together: an executable SystemC TLM-2.0 virtual platform, a golden reference model, bare-metal firmware and bootloaders, plus OS drivers and HAL. Even when specs evolve weekly, updating the contract keeps all four codebases locked in sync.

---

### `ch03_s03` — Booting Real OS & Apps Before RTL Exists (`hybrid` · ZH ~33.7s / EN ~35.4s · 比例 1.05x)

- **畫面英文重點字卡**：SystemC / TLM-2.0 Executable Prototype / Boots RTOS / Linux to Shell in Weeks / Runs Real Application Binaries
- **程式化動畫規格**：Terminal-style animated boot sequence panel overlaid on the right showing OpenSBI -> Linux Kernel -> BusyBox Shell / RTOS task execution running at interactive speed on a SystemC TLM-2.0 virtual platform, while an RTL editor panel on the left explicitly displays '0 Lines of SoC RTL Written Yet'.
- **AI 插畫提示詞**：`Sleek dark-tech editorial visual of a glowing translucent virtual processor chip executing colorful software waveforms and terminal boot streams inside a holographic glass cube, zero physical silicon transistors yet, deep navy background (#0B1020), cobalt and teal accents, 16:9, no text`

**【中文旁白】**  
這帶來一個過去難以想像的畫面：在你連一行系統 RTL 都還沒寫出來之前，整套由 AI 協助建構的 SystemC 虛擬平台，幾週內就能成功啟動真實的 RTOS 甚至完整的 Linux 作業系統，直接開到 Shell 並執行目標應用的真實執行檔。軟體工程師與演算法團隊不再空等半年，在晶片概念剛定案的第一個月，就能在虛擬晶片上除錯、調效能、跑真實工作負載。

**【English Narration】**  
This unlocks a scene that used to sound like science fiction: before a single line of SoC RTL has been written, the AI-constructed TLM-2.0 virtual prototype boots a real RTOS or full Linux kernel to an interactive shell in just weeks—executing the exact target application binaries. Software and algorithm engineers no longer sit idle for half a year. In the very first month after concept lock, they are already debugging drivers, tuning workloads, and exercising the full stack on a living virtual chip.

---

### `ch03_s04` — Your Software Is the Yardstick: Traffic-Driven DSE (`diagram` · ZH ~37.3s / EN ~33.3s · 比例 1.12x)

- **畫面英文重點字卡**：Real App Traffic -> Bus & Memory Profiling / Size SRAM, FIFOs & NoC Bandwidth with Empirical Data / Lock Architecture Before RTL
- **程式化動畫規格**：Architecture DSE loop diagram: Real Application Binary drives synthetic/recorded AXI & NoC traffic through a parameterized Virtual Platform (CPU Cluster, NPU, NoC/AXI Interconnect, SRAM, DDR Controller). Live animated bar gauges display Buffer Utilization, Bus Latency, and DDR Bandwidth converging to green optimal sizing before hitting 'Architecture Locked'.

**【中文旁白】**  
更重要的是，這讓團隊能建立一條鐵律：「真實軟體，就是架構唯一的尺規」。以前架構師靠白板估算：「這裡給 128 KB SRAM 應該夠吧？匯流排寬度設 64-bit 差不多吧？」現在，工程團隊把真實應用程式產生的記憶體存取與 DMA 流量直接灌進虛擬平台，讓 AI 協助做架構設計空間探索 DSE——實際量測哪裡會塞車、Buffer 深度要多少、NoC 頻寬需要多高。所有關鍵硬體參數，在寫 RTL 之前就用數據定案。

**【English Narration】**  
Even more importantly, this establishes an iron rule: real software becomes the sole yardstick of the architecture. Previously, architects guessed on whiteboards—maybe 128 KB of SRAM is enough, maybe a 64-bit bus will hold up. Now, engineering teams feed real application memory traces and DMA traffic directly into the virtual platform, letting AI drive architectural design space exploration (DSE). Teams measure exact buffer watermarks, interconnect contention, and DDR bandwidth bottlenecks—locking hardware parameters with empirical data before RTL begins.

---

### `ch03_s05` — One Reference Model & Binary Across All Phases (`diagram` · ZH ~24.1s / EN ~20.4s · 比例 1.18x)

- **畫面英文重點字卡**：Virtual Platform -> RTL -> Emulator / FPGA / Identical Real Software Binary & Pass/Fail Criteria / Zero Spec Drift
- **程式化動畫規格**：Horizontal continuity rail showing a glowing 'Real Software Binary + Golden Reference Model' golden thread passing seamlessly through 4 gates: Virtual Platform -> Synthesizable RTL -> Emulator/FPGA -> Silicon Back, guaranteeing identical pass/fail acceptance criteria.

**【中文旁白】**  
而且這份在虛擬平台階段誕生的黃金參考模型、韌體、驅動程式與軟體測試檔，不會用完就丟。它會成為貫穿四大晶片替身與整顆晶片生命週期的單一驗收標尺，一路沿用到 RTL 模擬、Emulator 與 FPGA 加速平台，確保從第一天到投片前夕毫無規格偏移。

**【English Narration】**  
Best of all, that golden reference model, firmware, driver stack, and application binary forged during the virtual platform stage are never throwaway code. Together, they become the single continuous acceptance yardstick across every pre-silicon platform—carrying straight through RTL simulation, hardware emulators, and FPGA prototypes with zero specification drift.

---

## Chapter 4｜超早期實戰：Pre-RTL 提前排錯與演化中 CPU 的安全開機（Early Proof: Pre-RTL Rescue & Evolving-CPU Secure Boot）

### `ch04_s01` — Case Example #1: Catching On-Chip SRAM Shortfall Pre-RTL (`hybrid` · ZH ~41.5s / EN ~32.9s · 比例 1.26x)

- **畫面英文重點字卡**：Real RTOS + App Workloads on VP / SRAM Overflow Caught Before RTL / Cost: Days vs. Multi-Million Respin
- **程式化動畫規格**：Memory bar gauge animated rising from 70% to 104% RED OVERFLOW inside 'On-Chip SRAM' during RTOS + app workload execution on VP, triggering an automated DSE recommendation that resizes SRAM and brings utilization safely to 72%, paired with an exponential cost curve (VP: Days vs. RTL: Months vs. Silicon: Respin).
- **AI 插畫提示詞**：`Dark editorial tech scene showing a clean glowing circuit memory grid with a pulsing amber-red overflow alert intercepted cleanly inside a holographic containment box, preventing downstream cracks on a silicon wafer in the background, deep navy background, 16:9, no text`

**【中文旁白】**  
這套 AI 加速後的 Pre-Silicon 流程，在真實工程場景究竟有多大威力？舉兩個實戰範例來說明。第一個範例發生在連 RTL 都還沒寫的超早期：當團隊把真實 RTOS 與目標應用軟體放上 AI 輔助建立的虛擬平台執行時，流量監測立刻亮起紅燈——原本架構書規劃的晶片內建 SRAM 容量根本不夠用。如果等到晶片投片回來才發現，就是災難性的數千萬美元重開光罩；但因為在虛擬平台抓到，團隊只花幾天調整記憶體配置就徹底排雷。

**【English Narration】**  
What concrete impact does an AI-accelerated Pre-Silicon flow unlock in real engineering scenarios? Consider two illustrative examples. The first happens before a single line of RTL exists. When an engineering team boots a real RTOS and target application stack on an AI-constructed virtual platform, live traffic profiling immediately trips an alarm: the planned on-chip SRAM is too small for real-world execution bursts. Catching that post-silicon means a multi-million-dollar respin; catching it on the virtual platform takes days to fix.

---

### `ch04_s02` — Case Example #2: Early TrustZone & Secure Boot on Evolving CPUs (`diagram` · ZH ~36.1s / EN ~32.5s · 比例 1.11x)

- **畫面英文重點字卡**：Hardening Incomplete / Evolving RISC-V CPU (CVA6) / System Security Cannot Wait Until Tape-Out / Dual-Platform Co-Verification: Golden VP + RTL
- **程式化動畫規格**：Architecture spotlight on a 64-bit RISC-V Core Complex (CVA6-class) still under active hardening: peripheral bus attaching an OTP Root-of-Trust controller (non-idempotent space), Immutable Boot ROM, and Hardware PMP / TrustZone enforcement unit, bridged to Golden VP (Spike/SystemC) and Verilator RTL tandem comparator.

**【中文旁白】**  
第二個範例則把「系統安全架構」也大幅提前 Shift-Left。許多開源或客製化處理器——例如 64-bit RISC-V CVA6 核心——在開發初期往往還在持續演化中。傳統做法得等 CPU 全部穩定後才加上安全開機與記憶體隔離；但透過現代 Pre-Silicon 虛擬平台與 AI 輔助建構，工程團隊在 CPU 還沒完全定型的超早期，就能同步建出完整的 TrustZone 等級硬體隔離與 Secure Boot 信任鏈，直接用安全實戰幫處理器體檢。

**【English Narration】**  
Our second example pushes system security architecture way to the left. Open or custom processors—such as a 64-bit RISC-V CVA6 core complex—are often still evolving and being hardened during early integration. Traditional teams wait until the CPU freezes before bolting on Secure Boot and memory isolation. With an AI-accelerated Pre-Silicon platform, engineers can build full TrustZone-grade hardware isolation and Secure Boot while the CPU is still evolving, using real security workloads to harden the core early.

---

### `ch04_s03` — Root of Trust: OTP Fuse, Ed25519 Boot ROM & PMP Lock (`diagram` · ZH ~43.2s / EN ~45.8s · 比例 1.06x)

- **畫面英文重點字卡**：OTP (0->1 Only, Non-Idempotent, Post-Boot LOCK) / Boot ROM: Header + SHA-512 Hash + Ed25519 Verify / PMP L-bit Lock: Enforces M-Mode & U-Mode Isolation
- **程式化動畫規格**：Three-stage cryptographic boot chain animation: Stage 1 (OTP Controller: 0->1 fuse array holding SB_EN & PK_HASH in non-idempotent address region to block speculative reads); Stage 2 (Boot ROM executes Ed25519 signature verification over header + payload); Stage 3 (PMP Lock-bit L latches Boot ROM as R/X-only and locks out OTP even from Machine Mode before jumping to payload and dropping to User Mode).

**【中文旁白】**  
在這個範例裡，超早期安全機制絕非空殼展示，而是從硬體到韌體的完整防線。底層是只能「由 0 燒成 1」的 OTP 控制器，放在禁止推測讀取的記憶體區間，存放啟用旗標與公鑰雜湊，開機後立刻寫入 LOCK 鎖死。接著不可竄改的 Boot ROM 會先逐位元比對公鑰雜湊，再驗證 Ed25519 數位簽章。通過後，透過硬體 PMP 的 L 鎖定位元——或同等 TrustZone 隔離邊界——把 Boot ROM 鎖成唯讀可執行並封鎖 OTP，連最高特權的 M-Mode 都無法偷讀或竄改，再安全交棒給應用層。

**【English Narration】**  
In this workflow example, the early security stack is no toy demo—it is a real hardware-to-firmware root of trust. At the base sits a write-once, 0-to-1 OTP controller mapped inside a non-idempotent memory region to block speculative reads, storing the enable fuse and public-key hash before latching a hardware LOCK register. Next, an immutable Boot ROM performs constant-time public-key hash checks and full Ed25519 cryptographic signature verification before touching any payload. Once verification passes, hardware PMP lock bits—serving as a TrustZone-style isolation boundary—lock Boot ROM as read-execute only and seal off the OTP completely, enforcing rules even against Machine Mode before handing control to unprivileged user workloads.

---

### `ch04_s04` — 5 Attack Scenarios & Tandem Instruction Lockstep (`diagram` · ZH ~30.5s / EN ~32.9s · 比例 1.08x)

- **畫面英文重點字卡**：provision / good / tampered (0 Payload Insns) / wrong_key / unsigned / Instruction-by-Instruction Tandem Lockstep (VP vs RTL) / Bug-Injection Negative Tests Prove the Checker Works
- **程式化動畫規格**：5-row security verification matrix lighting up pass badges: (1) provision -> OTP fused & locked; (2) good -> 6 expected privilege/PMP exception traps verified; (3) tampered (1-byte flip) -> rejected 0x12 with ZERO payload instructions retired; (4) wrong_key -> rejected 0x11; (5) unsigned -> rejected 0x10. Bottom bar shows Golden VP & RTL retiring every instruction in tandem lockstep, plus a 'Negative Test / Bug Injection' shield proving removed lock bits trigger instant FAIL.

**【中文旁白】**  
團隊還能同時用五種真實攻防情境做極端驗證：空白燒錄、合法放行、金鑰不符、未簽章，以及「偷偷竄改一個位元組」的惡意攻擊。在 Golden 虛擬平台與 RTL 逐條指令進行 Lockstep 同步比對下，映像檔只要被改動一 byte，系統立刻拒絕並確保 Payload 執行「零條指令」；就連故意拿掉 PMP 鎖定的負向測試，檢查器也能百分之百攔截。

**【English Narration】**  
Teams can stress-test this across five real attack scenarios: blank provisioning, valid signed boot, wrong signing key, unsigned image, and a tampered image with a single flipped byte. Running instruction-by-instruction in tandem lockstep between the golden virtual platform and the RTL, a single altered byte forces immediate rejection with zero payload instructions retired. Negative bug-injection tests—such as deliberately omitting the PMP lock bit—prove automated checkers catch real security regressions instantly, hardening an evolving CPU long before tape-out.

---

## Chapter 5｜AI 寫硬體不是抽獎：確定性 LLM RTL 與驗收框架（Deterministic LLM RTL & The Acceptance Harness）

### `ch05_s01` — Why Probabilistic 'LLM Lottery' RTL Cannot Tape Out (`ai_illustration` · ZH ~26.3s / EN ~31.2s · 比例 1.19x)

- **畫面英文重點字卡**：Raw LLM Verilog = Non-Deterministic Output / Re-Prompting Breaks Verified Sub-Modules / Zero Auditability or Regression Stability
- **AI 插畫提示詞**：`Dark editorial tech illustration of a glowing neural network slot machine tossing inconsistent glowing logic gates and tangled Verilog wires onto a dark blueprint table, contrasted against a sharp cobalt laser grid waiting to impose order, deep navy background, 16:9, no text`

**【中文旁白】**  
架構與安全地基打穩後，接著就是生成可合成 RTL。但資深工程師一定會問：「LLM 每次回答都不太一樣，今天驗證過了、明天改個小需求重跑，整個 Verilog 面目全非怎麼辦？誰敢拿抽獎來的 RTL 投片？」這正是純模型路線的死穴：非確定性生成會破壞原本已驗證通過的微架構。

**【English Narration】**  
With architecture and security locked down, it is time to generate synthesizable RTL. Here, every seasoned chip engineer asks the toughest question: LLMs are probabilistic—if a module passes verification today, and tomorrow I tweak one small feature and regenerate, what happens if the rest of the Verilog completely mutates? Who would dare tape out lottery-ticket RTL? That is the fatal flaw of naive model-centric AI: non-deterministic generation breaks previously verified micro-architecture on every run.

---

### `ch05_s02` — Deterministic LLM RTL Generation (`diagram` · ZH ~36.1s / EN ~35.0s · 比例 1.03x)

- **畫面英文重點字卡**：Unchanged Spec Section -> Byte-Identical RTL Output / Structured IR + Canonical Constraints + Locked Seeds / Reproducible Diffs for Real Engineering Teams
- **程式化動畫規格**：Side-by-side comparison diagram: Left 'Naive Prompting' shows Spec v1 -> RTL A, Spec v1 + tiny change -> completely scrambled RTL B. Right 'Deterministic LLM Pipeline' shows Spec broken into hashed structured blocks passing through Canonical Constraints + Formalized Micro-Arch Contracts: unchanged blocks yield identical green checksum RTL across Run 1 and Run 2, while only the modified spec block produces a clean localized RTL diff.

**【中文旁白】**  
要解決這個痛點，現代 AI 晶片流程已經能透過從根源改造生成流程，實現「確定性 LLM RTL 生成」。核心做法是把設計規格拆成嚴格結構化的契約單元，結合標準化中間表示、微架構限制條件與固定生成控制。只要某個模組規格沒有更動，無論重跑幾次，LLM 產出的 RTL 都一字不差完全一致；局部修改規格也只會產生精準的局部差異，讓版本比對與回歸測試徹底可控。

**【English Narration】**  
To eliminate that risk at its source, modern AI design pipelines enable deterministic LLM RTL generation. Instead of throwing free-form prompts at a model, specifications are decomposed into hashed, strictly typed structural contracts paired with canonical intermediate constraints and locked generation rules. The result is transformative: whenever a specification section remains unchanged, the LLM produces byte-for-byte identical RTL across every single run. When you update one requirement, only that localized block produces a clean, diffable RTL change—restoring full version control and regression predictability.

---

### `ch05_s03` — Harness Is the Core: Run -> QA -> Enhance (`diagram` · ZH ~32.7s / EN ~36.7s · 比例 1.12x)

- **畫面英文重點字卡**：LLM Is a Swappable Engine; Harness Is the Core / De-Correlation: Generator Never Grades Itself / Hard Gates: Spec SVA -> UVM -> Equiv -> Lint/CDC -> PPA
- **程式化動畫規格**：Circular closed-loop architecture diagram: Swappable LLM Engine sits inside an outer iron ring labeled 'Acceptance Harness (Run -> QA -> Enhance)'. Candidate RTL flows sequentially through lexicographic hard gates G0-G6: Spec Extraction -> Independent Human/Spec Formal SVA -> Unified UVM Coverage -> Formal Equivalence -> Lint/CDC/RDC -> PPA Gate -> Human Sign-Off, with red rejection arrows feeding structured EDA error logs back into the LLM loop.

**【中文旁白】**  
除了確定性生成，業界還必須遵守第二條關鍵工程原則：「模型是可替換引擎，外圍的驗收框架 Acceptance Harness 才是核心。」LLM 絕不能自己驗收自己。框架強制執行獨立交叉把關：由獨立規格衍生的 SVA 屬性、Unified UVM 覆蓋率、等價性檢查 LEC、Lint 與 CDC/RDC 檢查，最後才是 PPA 門檻與人工簽核；沒過關就把 EDA 錯誤訊息送回 Run → QA → Enhance 自動修正迴圈。

**【English Narration】**  
Beyond determinism sits a second iron rule: the LLM is a swappable engine; the Acceptance Harness wrapping it is the core system. An AI model is never allowed to grade its own homework. An acceptance harness enforces strict de-correlation, placing hard correctness gates first: spec-derived formal SVA properties, Unified UVM coverage, formal equivalence checking, structural Lint and CDC/RDC rules, followed by PPA thresholds and final human sign-off. Any failure routes exact EDA diagnostic logs straight back into the Run, QA, Enhance loop until every gate turns green.

---

### `ch05_s04` — Two-Stage Hybrid EDA: Open Extensibility, Commercial Sign-Off (`diagram` · ZH ~36.8s / EN ~34.2s · 比例 1.08x)

- **畫面英文重點字卡**：Stage 1: Open EDA (Verilator / Yosys / OpenSTA) 24/7 Parallel AI Loop / AI + Open EDA: Customize Specialized Checks & Analysis Passes / Stage 2: Commercial EDA (Synopsys / Cadence) Final Sign-Off
- **程式化動畫規格**：Two-stage technical funnel: Left side 'Stage 1: Open-Source EDA & AI Customization' shows parallel Verilator/Yosys/OpenSTA pods running 24/7 plus custom AI-built specialized EDA passes (architecture rule checks, cross-module coverage analysis). Converged RTL feeds Right side 'Stage 2: Commercial EDA Sign-Off' (Synopsys/Cadence Synthesis, Multi-Corner STA) producing clean Golden Netlist + Sign-Off SDC.

**【中文旁白】**  
要支撐 24 小時全自動 AI 迭代，業界正走向「兩段式混搭 EDA 流程」。第一階段把大量平行回歸測試、Lint 與早期時序估算，跑在輕量、高平行度的開源 EDA 工具鏈上，讓 AI 高速收斂；更能結合 AI 與 Open EDA 開放架構，客製化專案專屬的進階檢查功能，像是架構檢查或跨模組覆蓋率分析。等到 RTL 穩定後，第二階段再切進 Synopsys 或 Cadence 商用流程，完成最終合成、Multi-corner STA 與可簽核 Netlist 交付。

**【English Narration】**  
To sustain round-the-clock AI iteration, teams adopt a two-stage hybrid EDA flow. In Stage 1, parallel lint, regression runs, and early timing checks execute on lightweight, open-source and extensible EDA tools for rapid convergence. Because open EDA is extensible, engineers can also pair AI with open tools to build specialized custom capabilities—like architecture rule checks or cross-module coverage analyzers. Once RTL stabilizes, Stage 2 hands off into Synopsys or Cadence flows for final synthesis, multi-corner STA, and a clean sign-off netlist.

---

## Chapter 6｜AI 終結除錯噩夢：Unified UVM 與 AI 規格除錯（AI-Automated DV, Spec-Driven Debug & HW/SW Co-Debug）

### `ch06_s01` — Unified UVM: One Testbench Across Every Pre-Silicon Platform (`diagram` · ZH ~28.8s / EN ~33.8s · 比例 1.17x)

- **畫面英文重點字卡**：Same Sequences, Scoreboard & Coverage Model / SystemC VP <-> RTL Sim <-> Emulator / FPGA / AI Failure Triage & Coverage Hole Closure
- **程式化動畫規格**：Vertical architectural stack showing a solid Unified UVM Core block (Sequences, Scoreboard, Reference DPI-C Model, Coverage DB) at the top, plugging via a thin swappable Driver/Adapter layer into three interchangeable targets below: SystemC Virtual Platform, Synthesizable RTL, and Emulator/FPGA, with an AI Coverage Agent closing gaps from 68% to 99.4%.

**【中文旁白】**  
晶片開發中，設計驗證 DV 往往吞掉超過六成時間。過去在系統模型、RTL 與硬體平台階段都要各寫一套測試，十分浪費。透過 Unified UVM 架構，從 Pre-RTL SystemC 模型到 RTL 與 Emulator 或 FPGA，底層只換一層精簡的 Adapter 轉接層，上層的 Sequence、Scoreboard 與覆蓋率模型全部沿用；同時由 AI 自動分類失敗案例並補齊覆蓋率缺口。

**【English Narration】**  
In traditional SoC projects, design verification devours over sixty percent of total engineering effort. Teams write ad-hoc tests for system models, then rebuild separate environments for RTL and hardware platforms. With a Unified UVM architecture, the exact same test sequences, scoreboards, golden DPI-C comparators, and coverage databases run continuously from the Pre-RTL SystemC model through RTL and emulators or FPGAs—swapping only a thin adapter layer. Meanwhile, AI agents triage failing regressions and synthesize targeted stimuli to close stubborn coverage holes.

---

### `ch06_s02` — The Waveform Nightmare: Silent Spec Violations in a Million Signals (`ai_illustration` · ZH ~20.0s / EN ~22.9s · 比例 1.15x)

- **畫面英文重點字卡**：Clean 0/1 Waveforms with Zero Obvious 'X' States / Subtle Protocol & Boundary Violations Buried in Spec / Days Cross-Checking Spec Pages Against Massive Waveform Dumps
- **AI 插畫提示詞**：`Moody dark editorial tech illustration of an exhausted verification engineer at night staring at an overwhelming wall of glowing green and red digital logic waveforms stretching into infinity, a single tiny crimson 'X' glitch buried deep in the waveform sea, cinematic lighting, 16:9, no text`

**【中文旁白】**  
還記得兩千次才撞到一次的罕見問題嗎？最折磨工程師的，往往不是明顯的未知態 X-state，而是訊號全是零和一、系統也沒當機，卻隱晦違反規格協定或邊界條件，往往得翻好幾百頁規格書對照波形好幾天。

**【English Narration】**  
Remember that rare one-in-two-thousand failure? The toughest bugs rarely announce themselves with an obvious unknown state. Instead, every signal stays at a clean zero or one while silently violating a protocol rule or boundary condition buried in the spec. Engineers end up cross-checking hundreds of spec pages against hundreds of thousands of signals for days.

---

### `ch06_s03` — Spec-Driven AI Debug: Extract Rules & Catch Silent Violations (`diagram` · ZH ~29.8s / EN ~29.6s · 比例 1.01x)

- **畫面英文重點字卡**：Extract Executable Rules Directly from Spec & Timing Diagrams / Case 1 (AXI4 A3.2.1): Reset Deasserts ARVALID Before ARREADY / Case 2 (PLIC 1.0.0): Max Threshold Overflows & Leaks IRQs
- **程式化動畫規格**：Three-shot animated sequence: Shot A shows AI extracting executable protocol and boundary checkers directly from specification text and timing diagrams. Shot B demonstrates Case 1 (AMBA AXI4 A3.2.1): clean 0/1 waveforms where ndmreset drops ARVALID before ARREADY, causing late RVALID bus hang. Shot C demonstrates Case 2 (RISC-V PLIC 1.0.0): clean 0/1 waveforms where 3-bit max threshold 7 overflows +1 to 0, letting priority-0 irq_o fire illegally—pinpointing the exact offending RTL line.

**【中文旁白】**  
AI 除錯真正的價值，在於直接從規格書萃取規則，抓出違反 Spec 的精確時刻。看兩個真實案例：第一，系統重置沒等交握完成就撤回讀取請求，波形全正常卻違反 AXI4 規範導致卡死；第二，中斷門檻設到最高值七卻溢位歸零，讓該被遮蔽的中斷照樣闖關。AI 一秒反紅標示違規波形，直接鎖定問題 RTL 行號。

**【English Narration】**  
AI debugging shines by extracting executable rules from specs to catch silent violations. Take two real cases: first, a reset deasserts ARVALID before ARREADY completes the AXI4 handshake—no unknown states, yet it violates the protocol spec and deadlocks the bus; second, setting an interrupt threshold to its max value of seven overflows to zero, letting masked interrupts fire. Spec-extracted checkers flag both in seconds and pinpoint the offending RTL line.

---

### `ch06_s04` — VP HW/SW Co-Debug: Bridging Firmware & Hardware Traces (`diagram` · ZH ~21.5s / EN ~25.8s · 比例 1.20x)

- **畫面英文重點字卡**：Correlate C/Assembly Execution with Bus & IRQ Events / Catch Driver-Hardware Timing Mismatches in Seconds / One Unified View from App Stack to Bus & Signal Activity
- **程式化動畫規格**：Vertical synchronized timeline linking top software trace (C driver call -> register write -> ISR) directly via glowing vertical alignment markers to bottom hardware TLM/AXI bus transactions and IRQ pin transitions inside the VP Debug Platform, highlighting a mismatched polling mask in amber.

**【中文旁白】**  
這股除錯力也延伸到虛擬平台的軟硬體協同除錯 VP Co-Debug。當驅動程式寫入暫存器卻沒收到中斷時，平台會把 C 程式碼執行紀錄、中斷狀態與匯流排交易對齊在同一條時間軸，幾秒內釐清是軟體漏寫還是硬體漏拍。

**【English Narration】**  
Crucially, this intelligence extends directly to virtual-platform hardware-software co-debug. When a driver writes a control register and misses an expected interrupt, the VP debug platform correlates C-code execution traces, interrupt controller state, and bus transactions on one unified timeline. Whether software forgot to clear a status bit or hardware missed a handshake cycle, the root cause emerges in seconds instead of days.

---

## Chapter 7｜企業防線、擴展版圖與人機協作未來（Enterprise Guardrails, Scaling Up & Human Architects）

### `ch07_s01` — Local Open-Source LLMs: Keep Core IP Off the Cloud (`hybrid` · ZH ~32.2s / EN ~27.5s · 比例 1.17x)

- **畫面英文重點字卡**：Maturing Open-Source Models Run Locally On-Premise / Structured Task Decomposition + Experience-Driven Harness / Core Secrets Never Leave Your Network — Zero Cloud Leakage
- **程式化動畫規格**：Two-shot educational overlay over on-premise vault illustration: Shot A explains that maturing open-source models eliminate the need to send confidential chip IP to public clouds; Shot B presents the 3-part engineering methodology for reliable local LLM adoption: (01) Structured Task Decomposition, (02) Experience-Driven Acceptance Harness, and (03) On-Premise Local Deployment with Zero Cloud Exposure.
- **AI 插畫提示詞**：`Clean dark-tech architectural illustration of a luminous cobalt security vault shield enclosing glowing microchip blueprints on-premises, isolated from external clouds, crisp metallic and glass aesthetic on deep navy background, 16:9, no text`

**【中文旁白】**  
提到晶片設計導入 AI，企業最常擔心的就是核心機密外洩。其實，隨著開源模型日漸成熟，我們已經不必依賴公有雲模型。只要建立完善的任務切分規劃，再搭配由工程經驗累積而成的驗收框架，就能直接使用地端部署的 LLM，在每個子任務上穩定達標。如此一來，公司的核心機密完全不需要上雲，就能從根本徹底杜絕外洩。

**【English Narration】**  
When bringing AI into chip design, enterprises naturally worry about leaking core proprietary IP. Fortunately, as open-source models rapidly mature, teams no longer have to rely on external public clouds. With well-structured task decomposition paired with an experience-driven acceptance harness, locally deployed LLMs can reliably execute every well-scoped engineering subtask. Your company's core secrets never need to touch the cloud, eliminating leakage risk at the source.

---

### `ch07_s02` — Scaling Beyond One SoC: FuSa, Chiplets & Digital Twins (`diagram` · ZH ~29.0s / EN ~23.3s · 比例 1.24x)

- **畫面英文重點字卡**：Automotive FuSa Modeling & Fault Injection / Chiplet Partitioning & UCIe / BoW Interconnect / Multi-Domain Digital Twins Across Verticals
- **程式化動畫規格**：Ascending 4-step architectural progression stair: Step 1 'Single IP & SoC Front-End' -> Step 2 'Automotive FuSa Modeling (Safety Manager & Fault Injection)' -> Step 3 'Chiplet Virtual Partitioning (UCIe/BoW + Thermal Screening)' -> Step 4 'System-Level Multi-Physics Digital Twin (SDV / HPC / Robotics)'.

**【中文旁白】**  
一旦「AI 建模＋確定性生成＋嚴格驗收框架」這套核心骨幹建立起來，它的威力就不會只停留在單一顆晶片。往前一步，它能支撐車用功能安全建模與大量故障注入分析；橫向擴展，它能為多晶粒 Chiplet 進行虛擬分割與 UCIe 互連頻寬評估；再往上延伸，更能串起整車軟體定義平台與多物理場數位分身。

**【English Narration】**  
Once this backbone—AI modeling, deterministic generation, and an ironclad acceptance harness—is in place, its leverage scales far beyond a single SoC. It extends into automotive functional safety modeling and automated fault injection, scales outward into Chiplet virtual partitioning and UCIe interconnect analysis, and climbs into multi-physics digital twins for software-defined vehicles and hyperscale systems.

---

### `ch07_s03` — AI Is the Co-Pilot — Engineers Are the Architects (`ai_illustration` · ZH ~35.1s / EN ~30.4s · 比例 1.15x)

- **畫面英文重點字卡**：Free Pre-Silicon & DV Teams from Spec-Churn Rework / Focus Human Minds on System Architecture & Innovation / Lean Teams Building Far Larger Worlds
- **AI 插畫提示詞**：`Inspiring dark editorial tech illustration of a human chip architect standing calmly at a futuristic panoramic console, orchestrating multiple glowing cobalt and teal autonomous AI co-pilot drones assembling a vast, luminous multi-chiplet system architecture in space, deep navy background, 16:9, no text`

**【中文旁白】**  
來到這堂課的最後，留下一個最核心的觀念：AI 絕對不是要取代 Pre-Silicon 或晶片工程師，而是成為工程師最強大的副駕駛。過去，頂尖工程師把寶貴腦力消耗在追著規格變更重改虛擬模型、手寫繁瑣的 Testbench 樣板、以及半夜翻規格書盯波形的苦工裡。當 AI 接手了這些高重複性卻耗時的機械式工作，人類工程師就能徹底解放，去駕馭更龐大的系統與創新應用。

**【English Narration】**  
To close this walkthrough, here is the mindset shift that matters most: AI is never about replacing Pre-Silicon or hardware engineers—it is about giving every engineer an extraordinary co-pilot. For decades, brilliant engineers burned their best energy chasing weekly spec-churn model rewrites, boilerplate testbenches, and midnight waveform hunting. When AI absorbs that mechanical grind under strict verification guardrails, human engineers are freed to orchestrate vastly larger systems and build bold new applications.

---

### `ch07_s04` — Standing on the Shoulders of AI (`diagram` · ZH ~23.9s / EN ~26.2s · 比例 1.10x)

- **畫面英文重點字卡**：AI-Driven Chip Design Will Fundamentally Transform the Flow / Focus on Innovation, Higher Complexity & Safer System Integration / Standing on the Shoulders of AI
- **程式化動畫規格**：Clean two-shot cinematic vision finale (no dense recap bullets): Shot A presents the fundamental transformation of the AI-driven chip design flow; Shot B resolves into the hero headline 'Standing on the Shoulders of AI' with three luminous focus badges (Drive Innovation, Higher Complexity, Safer System Integration) and a clean closing sign-off pill.

**【中文旁白】**  
走完這堂課，我們看見的不只是工具升級——AI 驅動下的晶片設計流程，將徹底改變。當繁瑣的前端建構與驗證交給嚴謹框架下的 AI，我們將站在 AI 的肩膀上，著重於發揮創新，並挑戰更複雜、以及更安全的系統設計整合。感謝收看，我們下次見！

**【English Narration】**  
Stepping back from everything we covered, this is far more than a tool upgrade—AI-driven chip design is fundamentally transforming the entire development flow. With disciplined AI frameworks handling the heavy lifting across modeling and verification, we will stand on the shoulders of AI—focusing our energy on true innovation, and integrating far more complex, safer, and more secure systems. Thanks for watching!

---
