# 中英雙語口述腳本審稿版（Bilingual Script Review）

> 本文件由 `validate_script.py` 依據 `scripts/script.json` 自動生成，供審閱技術內容、口述語氣與中英切換對齊狀況使用。

- **中文片名**：從一條 load 指令讀懂 64 位元 RISC-V 處理器 CVA6（第 5 集）：合成、時序與安全開機
- **英文片名**：Reading the CVA6 RISC-V Processor Through One Load, Episode 5: From RTL to Gates, Timing, and Secure Boot
- **品牌識別**：角落浮水印 `assets/brand/arvinsa-logo-reverse.png`（公開教學版，已通過機密字詞與禁用技術詞審查）
- **語音設定**：中文男聲 `en-US-BrianMultilingualNeural` ／ 英文男聲 `en-US-BrianMultilingualNeural`
- **分鏡總數**：8 章、共 32 幕
- **預估總時長**：中文約 `21:51`、英文約 `25:46`；兩種語言各自成片

## 章節時長總覽

| 章節 | 標題 | 幕數 | 中文預估 | 英文預估 |
| :--- | :--- | :---: | :---: | :---: |
| Ch 1 | 開場：多切一級，會變快嗎？（The Question: Would One More Stage Make It Faster?） | 3 | 02:03 | 02:22 |
| Ch 2 | 合成：替 RTL 挑邏輯閘（Synthesis: Choosing Gates for the RTL） | 3 | 02:08 | 02:20 |
| Ch 3 | 時序分析：最快能跑多快（Static Timing Analysis: How Fast Can It Go?） | 4 | 02:36 | 03:01 |
| Ch 4 | 案例一：拖慢時脈的不是 CPU（Case 1: The CPU Was Not the Bottleneck） | 4 | 03:18 | 03:40 |
| Ch 5 | 案例二：load 多切一級（Case 2: One More Stage for the Load） | 5 | 03:23 | 04:04 |
| Ch 6 | 面積與功耗，以及數字能信多少（Area and Power, and How Far to Trust Them） | 3 | 02:01 | 02:15 |
| Ch 7 | 安全開機：載入的程式，真的是原廠的嗎？（Secure Boot: Is the Loaded Program Really the Vendor's?） | 7 | 04:28 | 05:38 |
| Ch 8 | 還差什麼，與五集總回顧（What Is Still Missing, and a Look Back） | 3 | 01:54 | 02:27 |

---

## Chapter 1｜開場：多切一級，會變快嗎？（The Question: Would One More Stage Make It Faster?）

### `ch01_s01` — From RTL to Gates: Would One More Stage Help? (`diagram` · ZH ~35.6s / EN ~47.1s)

- **畫面中文標題（`MainVideoZh`）**：從 RTL 到邏輯閘：多切一級會變快嗎？
- **畫面中文重點字卡**：前四集看的是 RTL：對硬體的描述 / 這一集：變成邏輯閘，看它能跑多快 / 問題：在 load 的路徑上加一級暫存器，變快還是變慢？
- **畫面英文標題（`MainVideoEn`）**：From RTL to Gates: Would One More Stage Help?
- **畫面英文重點字卡**：Episodes 1–4: RTL, a description of the hardware / Episode 5: turn it into gates and see how fast it runs / Question: add one register stage to the load path. Faster or slower?
- **程式化動畫規格**：左側 40% 放標題，右側畫一條橫向的路徑：暫存器方塊 A → 一長條標「load 交回結果的電路 | load return path」→ 暫存器方塊 B。① 說到「變成邏輯閘」時，長條由 RTL 文字淡化成一排邏輯閘符號。② 說到「中間加一級暫存器」時，長條中央插入第三個暫存器 C，長條斷成兩段。③ 說到「變快，還是變慢」時，右下出現兩個選項框「變快 | Faster」「變慢 | Slower」，兩個都不標示答案。畫面角落保留系列名稱與「第 5 集 | Episode 5」。

**【中文旁白】**  
前四集看的都是 RTL：ld 怎麼走過 pipeline、怎麼查 cache、請求怎麼走出核心，又怎麼驗證它是對的。但 RTL 只是一份描述，還不是電路。這一集，我們把它變成邏輯閘，看它能跑多快。先給你一個問題。假設分析工具說：load 交回結果的那段電路太長，拖慢了時脈。最直覺的做法，是在中間加一級暫存器，切成兩段。加完之後，程式會變快，還是變慢？先選一個答案，後面用實測來對。

**【English Narration】**  
For four episodes we've been looking at RTL: how a load moves through the pipeline, looks up its data in the cache, sends its request off the core, and how we verify it. But RTL is only a description, not a circuit. In this episode we turn it into logic gates and see how fast it can run. First, a question. Suppose an analysis tool says the path that returns a load's result is too long and is holding back the clock. The obvious fix is to add a register in the middle and split it in two. Does the program get faster, or slower? Pick an answer. We'll check it against measurements.

---

### `ch01_s02` — Execution Time = Cycles × Clock Period (`diagram` · ZH ~41.7s / EN ~45.4s)

- **畫面中文標題（`MainVideoZh`）**：執行時間＝週期數 × 一個週期的長度
- **畫面中文重點字卡**：對調後的版本，第 2 遍（資料都在 D-cache）：254 個週期 / 一個週期 1,383 ps 時：約 351 ns（換算） / 第 1 集減少週期數；這一集縮短週期
- **畫面英文標題（`MainVideoEn`）**：Execution Time = Cycles × Clock Period
- **畫面英文重點字卡**：Swapped version, second pass (data in the D-cache): 254 cycles / At 1,383 ps per cycle: about 351 ns (calculated) / Episode 1 cut the cycles; this episode cuts the period
- **程式化動畫規格**：畫面中央大式子：執行時間 | Execution time = 週期數 | Cycles × 週期長度 | Clock period。① 說到「用第 1 集的迴圈當例子」時，式子下方代入 254 × 1,383 ps ≈ 351 ns，351 ns 旁標小字「換算 | calculated」。② 說到「減少的是週期數」時，「週期數」框亮起並標「第 1 集 | Episode 1」。③ 說到「是週期本身」時，「週期長度」框亮起並標「第 5 集 | Episode 5」。④ 說到「互相影響」時，兩框之間畫雙向箭頭。角落小字：254 週期＝第一個 ld 到最後一個 bne 的 commit 相隔的週期。

**【中文旁白】**  
快或慢，看的是執行時間。它等於週期數，乘上一個週期的長度。用第 1 集的迴圈當例子：資料都在 cache 裡的時候，對調後的版本從第一個 ld 到最後一個 branch，要 254 個週期。如果一個週期是 1,383 ps，ps 是皮秒，也就是一兆分之一秒，整段大約是 351 奈秒。第 1 集我們對調兩條指令，減少的是週期數；這一集要縮短的，是週期本身。麻煩在於，兩個數字會互相影響：同一個修改可能讓週期變短，卻讓週期數變多。所以兩邊都要量。

**【English Narration】**  
Whether a program is fast comes down to execution time: the number of cycles times the length of one cycle. Take the loop from Episode 1. With all the data in the cache, the swapped version needs 254 cycles from its first load to its last branch. If one cycle is 1,383 picoseconds, trillionths of a second, that's about 351 nanoseconds. In Episode 1 we swapped two instructions and cut the number of cycles. This time we want to shorten the cycle itself. The catch is that the two affect each other. The same change can shorten the period and add cycles, so we have to measure both.

---

### `ch01_s03` — From RTL to Tape-Out, and Where This Project Stops (`diagram` · ZH ~46.1s / EN ~49.6s)

- **畫面中文標題（`MainVideoZh`）**：從 RTL 到 tape-out：這個專案做到哪裡
- **畫面中文重點字卡**：合成：RTL 變成邏輯閘的連線圖（netlist） / placement 與繞線：這裡沒有做，所以數字都是 pre-layout / PPA＝performance（速度）、power（功耗）、area（面積）
- **畫面英文標題（`MainVideoEn`）**：From RTL to Tape-Out, and Where This Project Stops
- **畫面英文重點字卡**：Synthesis: RTL becomes a netlist of gates / Placement and routing: not done here, so all numbers are pre-layout / PPA = performance, power, area
- **程式化動畫規格**：橫向流程 5 個方塊，依序出現：RTL →「合成 | Synthesis」→「Placement」→「繞線 | Routing」→「Tape-out」。合成與 Placement 之間的箭頭上標 netlist。① 逐一說到各步驟時對應方塊亮起。② 說到「只做到 placement 之前」時，在合成後畫一條垂直虛線，左側底色亮、標「本專案 | This project」，右側方塊變灰。③ 說到三件事時，下方依序出現三張卡：Performance「能跑多快 | How fast」、Power「耗多少電 | How much power」、Area「佔多大面積 | How much silicon」，最後合成 PPA 三個大字。

**【中文旁白】**  
週期數，跑 RTL 模擬就數得出來；一個週期有多長，要先變成邏輯閘才算得出來。從 RTL 到晶片，中間要走幾步。第一步是合成：把 RTL 換成邏輯閘和它們的連線，結果叫 netlist。接著是 placement，決定每個閘放在哪裡；然後是繞線，用金屬線把它們接起來。全部檢查完，把設計交給晶圓廠製造，叫 tape-out。這個系列介紹的專案只做到 placement 之前：合成、時序分析，加上功耗估算。這時候量到的數字叫 pre-layout。我們會看三件事：跑多快、耗多少電、佔多大面積，英文是 performance、power、area，合起來就是業界常說的 PPA。

**【English Narration】**  
We can count cycles by simulating the RTL, but to find the length of a cycle, we need logic gates first. Getting from RTL to a chip takes several steps. First, synthesis turns the RTL into logic gates and the connections between them. The result is called a netlist. Next, placement decides where every gate sits, and routing connects them with metal wires. Once everything checks out, the design goes to the fab. That handoff is called tape-out. The project we follow in this series stops just before placement: it does synthesis, timing analysis, and a power estimate. Numbers taken at this point are called pre-layout. We'll look at three things: performance, power, and area, or PPA for short.

---

## Chapter 2｜合成：替 RTL 挑邏輯閘（Synthesis: Choosing Gates for the RTL）

### `ch02_s01` — What Synthesis Does: A Real 2-to-1 Mux (`diagram` · ZH ~40.2s / EN ~42.9s)

- **畫面中文標題（`MainVideoZh`）**：合成在做什麼：以一個二選一多工器為例
- **畫面中文重點字卡**：RTL 只說輸出是什麼，沒說用哪些閘 / Yosys 替這個多工器挑了 3 個閘 / 整個 core complex：357,847 個元件
- **畫面英文標題（`MainVideoEn`）**：What Synthesis Does: A Real 2-to-1 Mux
- **畫面英文重點字卡**：RTL says what the output is, not which gates to use / Yosys picked 3 gates for this mux / The whole core complex: 357,847 cells
- **程式化動畫規格**：左右對照。左：RTL 片段，標檔名 hpdcache_mux.sv，內容 4 行：always_comb begin / data_o = '0; / for (int unsigned i = 0; i < NINPUT; i++) begin / data_o |= (i == uint32'(sel_i)) ? data_i[i] : '0;（節錄，末尾兩個 end 省略）。右：netlist 的 3 個閘與接線：INVx1（輸入 data_i[0]，輸出 _0_）、NAND2xp33（輸入 data_i[1]、sel_i，輸出 _1_）、OAI21xp33（輸入 A1=_0_、A2=sel_i、B=_1_，輸出 data_o）。① 說到「是 0」「是 1」時，左側上方畫一個多工器符號並示範兩種選擇。② 說到「它挑了 3 個」時，右側三個閘依反相器、NAND、OAI 的順序出現並接線。③ 說到「整個 core complex」時，三個閘縮小成一點，融入一片密集的格點，標 357,847 cells。

**【中文旁白】**  
合成到底在做什麼？看一個真的例子。CVA6 的 cache 子系統裡，有一個二選一的多工器：選擇訊號是 0，就輸出第一個輸入；是 1，就輸出第二個。RTL 只寫了這個功能，沒有說要用哪些閘。合成工具 Yosys 讀進 RTL，化簡邏輯，再從一份現成的元件清單裡挑。它挑了 3 個：一個反相器、一個 NAND，還有一個把 OR、AND 和反相做在一起的閘。對整個 core complex，也就是核心加上匯流排和周邊，都做一遍，結果大約是 35 萬 8 千個元件。

**【English Narration】**  
So what does synthesis actually do? Here's a real example. CVA6's cache subsystem has a two-to-one multiplexer. When the select signal is 0, it outputs the first input; when it's 1, the second. The RTL states only that behavior, not which gates to use. The synthesis tool, Yosys, reads the RTL, simplifies the logic, and picks parts from a ready-made list. Here it picked three: an inverter, a NAND gate, and one gate that combines OR, AND, and an inversion. Do that for the entire core complex, the core plus its bus and peripherals, and you end up with about 358,000 cells.

---

### `ch02_s02` — Standard Cells, the PDK, and ASAP7 (`diagram` · ZH ~46.1s / EN ~50.4s)

- **畫面中文標題（`MainVideoZh`）**：標準元件、PDK 與 ASAP7
- **畫面中文重點字卡**：標準元件：功能、面積固定；延遲、耗電依負載查表 / PDK：在某個製程上做設計所需的整包資料 / ASAP7：學術用的預測型 7 nm PDK，不是晶圓廠的製程
- **畫面英文標題（`MainVideoEn`）**：Standard Cells, the PDK, and ASAP7
- **畫面英文重點字卡**：A standard cell: fixed function and area; delay and power depend on output load / PDK: the data package for designing in one process / ASAP7: an academic, predictive 7 nm PDK, not a foundry process
- **程式化動畫規格**：左側畫一張元件清單表，欄位：功能 | Function、面積 | Area、延遲 | Delay、漏電 | Leakage；三列都是 NAND2：「標準 | Baseline」、「推力大 | Stronger drive」（面積箭頭↑、延遲箭頭↓）、「低臨界電壓 | Low threshold voltage」（延遲箭頭↓、漏電箭頭↑）。只畫箭頭，不寫數字。① 說到「好幾種版本」時三列依序出現。② 說到「PDK」時，表格被收進標「PDK」的資料夾，裡面另外兩份文件標「設計規則 | Design rules」「電晶體模型 | Transistor models」。③ 說到「ASAP7」時，資料夾換上標籤 ASAP7，旁邊兩行：✓「可以重現 | Reproducible」、✗「不是真實製程的規格 | Not a real process spec」。

**【中文旁白】**  
剛才那份清單，叫標準元件庫。每個元件的功能和面積是固定的；延遲和耗電事先算好，做成表格，依它要推動的負載來查。同一種功能有好幾種版本：推力大的比較快，但面積也大；臨界電壓低，也就是電晶體比較容易導通的，也比較快，但漏電比較多。元件庫來自製程的 PDK，也就是在某個製程上做設計需要的整包資料。這個專案用的是 ASAP7，一套學術用的 PDK，用來預測 7 奈米製程的特性，不是任何一家晶圓廠的製程。所以這一集的數字，都不能當成真實晶片的規格。

**【English Narration】**  
That list of parts is called a standard cell library. Every cell has a fixed function and area. Its delay and power come from tables worked out in advance, and depend on the electrical load it drives. The same function comes in several versions. A stronger drive is faster but larger. A lower threshold voltage, meaning transistors that turn on more easily, is also faster, but it leaks more. The library comes with the process design kit, or PDK: everything you need to design for a given process. This project uses ASAP7, an academic PDK that predicts how a 7-nanometer process behaves. It isn't any foundry's process. So none of the numbers in this episode are specs for a real chip.

---

### `ch02_s03` — Cache SRAM: A Black Box with Estimated Timing (`diagram` · ZH ~41.7s / EN ~46.2s)

- **畫面中文標題（`MainVideoZh`）**：cache 的 SRAM：時序是估計值的黑盒子
- **畫面中文重點字卡**：cache 的陣列用 SRAM，不用正反器（flip-flop） / ASAP7 沒有公開的 memory compiler，專案自己寫了 fakeram / 核心共 32 塊；時脈邊緣到資料輸出：154.5 ps（典型條件，估計）
- **畫面英文標題（`MainVideoEn`）**：Cache SRAM: A Black Box with Estimated Timing
- **畫面英文重點字卡**：Cache arrays use SRAM macros, not flip-flops / ASAP7 has no public memory compiler, so the project wrote fakeram / 32 macros in the core; tt clock-to-data: 154.5 ps (estimated)
- **程式化動畫規格**：左：兩個方塊「I-cache 32 KiB」「D-cache 32 KiB」，說到「flip-flop」時方塊內先填滿小格 flip-flop 並打叉，再換成 SRAM macro。中：黑盒子 fakeram，外框標「尺寸 | Size」「接腳 | Pins」「時序 | Timing」，內部標「?」。說到「32 塊」時展開 4 列小表：I-cache tag 64×45 ×8、I-cache data 64×512 ×8、D-cache directory 64×48 ×8、D-cache data 256×128 ×8。右：說到「我們那條 ld」時畫小波形：clk 上升緣到 read data 有效之間標 154.5 ps，旁註「估計，來自論文 | Estimated from a published thesis」。

**【中文旁白】**  
cache 的陣列，不適合用標準元件拼。CVA6 有兩個 32 KiB 的 cache，如果每個位元都用正反器，也就是 flip-flop 來存，面積會大很多，所以晶片上用的是 SRAM。真實製程的 SRAM，由 memory compiler 這種工具產生，但 ASAP7 沒有公開的 memory compiler。專案就自己做了替代品，叫 fakeram：對合成工具來說，它是黑盒子，只有尺寸、接腳和時序，數字從一篇博士論文推算。整個核心用了 32 塊。我們那條 ld 讀 cache，時序分析用的就是這個估計值：時脈邊緣之後 154.5 ps，資料才出來。

**【English Narration】**  
One thing you don't build out of standard cells is a cache array. CVA6 has two 32-kilobyte caches. Storing every bit in a flip-flop would take far more area, so chips use SRAM. In a real process, a tool called a memory compiler generates it, but ASAP7 has no public one. So this project wrote a stand-in called fakeram. To the synthesis tool it's a black box with only a size, pins, and timing, and the numbers are estimated from a PhD thesis. The core uses 32 of them. When our load reads the cache, timing analysis relies on that estimate: data comes out 154.5 picoseconds after the clock edge.

---

## Chapter 3｜時序分析：最快能跑多快（Static Timing Analysis: How Fast Can It Go?）

### `ch03_s01` — Setup Time and Slack (`diagram` · ZH ~37.3s / EN ~45.0s)

- **畫面中文標題（`MainVideoZh`）**：setup time 與 slack
- **畫面中文重點字卡**：資料要在下一個時脈邊緣之前到達 / setup time：資料要提前這麼久就穩定 / slack＝最晚可到的時間 − 實際到達的時間
- **畫面英文標題（`MainVideoEn`）**：Setup Time and Slack
- **畫面英文重點字卡**：Data must arrive before the next clock edge / Setup time: data must be stable this long before the edge / Slack = latest allowed arrival − actual arrival
- **程式化動畫規格**：上方：flip-flop A → 雲狀「組合邏輯 | Combinational logic」→ flip-flop B，兩者共用 clk。下方時間軸 0 到 1,000 ps，兩端畫時脈上升緣。① 說到「週期 1,000 ps」時標出右端 1,000。② 說到「setup 是 30 ps」時，970–1,000 塗成橘色區塊標 setup 30 ps。③ 說到「900 ps」時，A 出發的箭頭停在 900，900–970 塗綠標 slack +70 ps。④ 說到「slack 是負的」時，箭頭改成停在 990（示意），越過 970，區塊變紅標「負的 slack | Negative slack」。整張圖標「舉例 | Example」，不是 CVA6 的數字。

**【中文旁白】**  
電路有了，它能跑多快？看兩個 flip-flop 之間。時脈邊緣一到，資料從前一個 flip-flop 出發，穿過中間的組合邏輯，必須在下一個邊緣之前，到達後一個 flip-flop。而且不能剛好壓線：資料要提前一小段時間就穩定，這段時間叫 setup time。舉個例子，週期 1,000 ps，setup 是 30 ps，資料最晚要在 970 ps 到。如果 900 ps 就到了，還剩 70 ps，這個餘裕叫 slack。slack 是負的，就代表來不及，後面的 flip-flop 可能存到錯的值。

**【English Narration】**  
Now we have a circuit. How fast can it run? Look between two flip-flops. On a clock edge, data leaves the first one, passes through combinational logic, and has to reach the second before the next edge. It can't arrive at the last instant, either. It has to be stable for a short time before the edge, called the setup time. Say the period is 1,000 picoseconds and setup is 30. The data has to arrive by 970. If it gets there at 900, the 70 to spare is called slack. Negative slack means the data is late, and the second flip-flop may capture the wrong value.

---

### `ch03_s02` — Reading a Real STA Report (`diagram` · ZH ~38.8s / EN ~45.4s)

- **畫面中文標題（`MainVideoZh`）**：讀一份真的 STA 報告
- **畫面中文重點字卡**：STA 把每條路徑的延遲加起來，不必執行程式 / 核心在 1,364 ps：最晚 1,268.2，實際 1,267.8 / 最慢的路徑（關鍵路徑）決定時脈
- **畫面英文標題（`MainVideoEn`）**：Reading a Real STA Report
- **畫面英文重點字卡**：STA adds up the delay of every path; no program is run / Core at 1,364 ps: required 1,268.2, arrival 1,267.8 / The slowest path, the critical path, sets the clock
- **程式化動畫規格**：左半：許多條長短不同的橫條代表路徑，最長一條標「關鍵路徑 | Critical path」，① 說到「只要有一條」時變亮。右半：說到「真的報告」時，出現等寬字的報告節錄（檔名 period_1364.txt）：
1364.0 clock core_clk (rise edge)
-68.2 clock uncertainty
-27.6 library setup time
1268.2 data required time
-1267.8 data arrival time
0.5 slack (MET)
② 逐行跟著旁白高亮：1364.0 → −68.2（旁註 5%）→ −27.6 → 1268.2 → 1267.8 → slack。③ 說到「再縮短 1 ps」時，下方出現兩列：1,364 ps → slack +0.5 ✓；1,363 ps → slack −0.5 ✗。

**【中文旁白】**  
這種檢查叫靜態時序分析，簡稱 STA。靜態的意思是不必執行程式：工具把每一條路徑上的延遲加起來，跟週期比。只要有一條來不及，整顆就不能用這個頻率，所以最慢的那條叫關鍵路徑。看一份真的報告，對象是 CVA6 的核心，週期設成 1,364 ps。先扣掉 5%，留給時脈本身的誤差；再扣掉 setup，資料最晚要在 1,268.2 ps 到。實際到達是 1,267.8 ps，slack 不到 1 ps。週期再縮短 1 ps，資料就來不及了。

**【English Narration】**  
This check is called static timing analysis, or STA. Static means no program has to run. The tool adds up the delays along every path and compares them with the clock period. If even one path is late, the design can't run at that frequency, so the slowest one is called the critical path. Here's a real report for the CVA6 core at 1,364 picoseconds. Take off 5 percent for clock uncertainty, then the setup time, and data has to arrive by 1,268.2. It arrives at 1,267.8, so the slack is under one picosecond. Shorten the period by one more picosecond, and it fails.

---

### `ch03_s03` — The Core's Slowest Path Is a Load Returning Its Result (`diagram` · ZH ~38.5s / EN ~45.8s)

- **畫面中文標題（`MainVideoZh`）**：核心最慢的路徑：load 交回結果
- **畫面中文重點字卡**：CSR → MMU → PMP → load unit ↔ D-cache → issue → scoreboard / 光是 PMP 檢查就約 215 ps / 一個週期內要穿過 88 個閘
- **畫面英文標題（`MainVideoEn`）**：The Core's Slowest Path Is a Load Returning Its Result
- **畫面英文重點字卡**：CSR → MMU → PMP → load unit ↔ D-cache → issue → scoreboard / The PMP check alone takes about 215 ps / 88 gates in one clock cycle
- **程式化動畫規格**：一條橫向分段長條，總長 1,268 ps，各段寬度按比例，標名稱與延遲：CSR 48、MMU 155、PMP 215、load unit 34、D-cache 126、load unit 149、issue 220、scoreboard 321（單位 ps，由報告各模組第一個與最後一個 cell 的時間相減）。① 說到「控制暫存器 CSR」起，長條由左到右逐段亮起，跟著旁白點名的模組。② 說到「215 ps」時 PMP 段放大標字。③ 說到「第 2 集」時，PMP 段上方出現小標「第 2 集 | Episode 2」。④ 說到「切一刀」時，在 issue 段的前面畫一條垂直虛線與剪刀圖示，標「在這裡加暫存器？ | Add a register here?」。

**【中文旁白】**  
這條最慢的路徑，是在做什麼？就是一條 load 要交回結果。訊號從控制暫存器 CSR 出發，經過負責位址轉換的 MMU，再由 PMP 檢查這個位址能不能讀，光是 PMP 檢查就要 215 ps。接著，load unit 和 D-cache 互相確認，把結果交給 issue，最後記進 scoreboard。第 2 集說過，一次 load 要通過好幾道檢查；從時序的角度看，最後的檢查和交回結果，全部擠在同一個週期裡，一路要穿過 88 個閘。所以在這裡切一刀，聽起來很合理。

**【English Narration】**  
What is this slowest path doing? It's a load handing back its result. The signal starts at a CSR, goes through the MMU, which translates addresses, and then the PMP checks whether this address may be read. That check alone takes 215 picoseconds. Next, the load unit and the D-cache confirm the access, the result goes to the issue stage, and it's recorded in the scoreboard. In Episode 2 we saw that a load has to pass several checks. In timing terms, the last of them and the return of the result share a single cycle, through 88 gates in a row. So cutting it in two sounds perfectly reasonable.

---

### `ch03_s04` — Corners: One Design, Several Speeds (`diagram` · ZH ~41.2s / EN ~45.0s)

- **畫面中文標題（`MainVideoZh`）**：Corner：同一個設計，不同條件
- **畫面中文重點字卡**：tt，0.70 V、25°C：1,383 ps（723 MHz） / ss，0.63 V、100°C：2,022 ps（495 MHz） / ff，0.77 V、0°C：1,100 ps（909 MHz） / 對象是 core complex，pre-layout
- **畫面英文標題（`MainVideoEn`）**：Corners: One Design, Several Speeds
- **畫面英文重點字卡**：tt, 0.70 V, 25°C: 1,383 ps (723 MHz) / ss, 0.63 V, 100°C: 2,022 ps (495 MHz) / ff, 0.77 V, 0°C: 1,100 ps (909 MHz) / Core complex, pre-layout
- **程式化動畫規格**：三欄卡片，順序 tt、ss、ff，每欄：電晶體快慢（典型 | Typical、慢 | Slow、快 | Fast）、電壓、溫度、最短週期、頻率。下方一組水平長條比較週期長度：tt 1,383、ss 2,022、ff 1,100 ps，同一比例尺。① 說到各 corner 時對應欄位出現。② 說到「先問它是哪個 corner」時，三個頻率同時閃一下。③ 說到最後一句時，tt 欄加框並標「本集預設 | Default in this episode」。

**【中文旁白】**  
不過，剛才那份報告只算了一種條件。同一個設計，做出來的每一顆晶片快慢都不太一樣，電壓和溫度也會變。所以 STA 要在幾種條件下各算一次，每一種條件叫一個 corner。tt 是典型的電晶體；ss 是慢的電晶體、電壓偏低、溫度高；ff 是快的電晶體、電壓偏高、溫度低。整個 core complex，在 tt 最短是 1,383 ps，換算成 723 MHz；ss 只有 495 MHz，ff 可以到 909 MHz。所以看到一個頻率，先問它是哪個 corner。這一集沒有特別說明的，都是 tt。

**【English Narration】**  
That report, though, covered just one set of conditions. Even with one design, every chip comes out slightly faster or slower, and voltage and temperature change too. So STA runs under several sets of conditions, each called a corner. tt means typical transistors. ss means slow transistors, low voltage, and high temperature. ff means fast transistors, higher voltage, and low temperature. For the whole core complex, the minimum period at tt is 1,383 picoseconds, or 723 megahertz. At ss it's only 495 megahertz, and at ff it reaches 909. So whenever you see a frequency, ask which corner. In this episode it's tt unless I say otherwise.

---

## Chapter 4｜案例一：拖慢時脈的不是 CPU（Case 1: The CPU Was Not the Bottleneck）

### `ch04_s01` — The Slowest Path Was Outside the CPU (`diagram` · ZH ~63.4s / EN ~76.7s)

- **畫面中文標題（`MainVideoZh`）**：最慢的路徑在 CPU 外面
- **畫面中文重點字卡**：核心單獨 1,323 ps；core complex 1,581 ps（較早的 RTL） / 最慢的路徑：I/O 端的 128 → 64 bit 寬度轉換 / 全部共用一個時脈，所以全部跟著慢
- **畫面英文標題（`MainVideoEn`）**：The Slowest Path Was Outside the CPU
- **畫面英文重點字卡**：Core alone: 1,323 ps; core complex: 1,581 ps (earlier RTL) / Worst path: the 128-to-64-bit width converter on the I/O side / One clock for everything, so everything waits for it
- **程式化動畫規格**：方塊圖：左「CPU 核心 | CPU core」標 1,323 ps，中「主 crossbar | Main crossbar」，分兩路：上路往「記憶體 port | Memory port」→「DRAM」，下路經紅色方塊「寬度轉換 128→64 bit | Width converter」→「I/O：UART…」。外框標「core complex：1,581 ps」。① 說到兩個週期數時，核心與外框各自標數字。② 說到「轉換寬度的電路」時紅色方塊閃爍。③ 說到「我們的陣列在主記憶體」時，一個標 ld a5,0(a4) 的點走上路，不經過紅色方塊。④ 說到「共用一個時脈」時，一條 clk 線貫穿所有方塊。角落小字：v1.0.0-rc3（2026-12-09）的 RTL。

**【中文旁白】**  
動手切 load 之前，還要確認一件事：剛才那份報告只看了核心，整個設計最慢的路徑，也在核心裡嗎？剛才的數字，都是時序修過之後量的；想知道原本慢在哪裡，要回到修之前。在這個專案較早的一版 RTL 上，核心單獨分析，最短週期是 1,323 ps。剛才報告裡的 1,364 ps 是後來的版本，變長的原因還沒有查清楚。回到較早的這一版：把匯流排和周邊一起放進來的 core complex，要 1,581 ps。也就是說，限制頻率的不是 CPU。最慢的路徑在核心外面，是匯流排上一個轉換寬度的電路：核心這邊的資料是 128 bit，UART 這類 I/O 那邊是 64 bit，中間要轉換。我們的陣列在主記憶體，那些 ld 不會經過它。但是整個 core complex 共用一個時脈，它慢，大家都要跟著慢。

**【English Narration】**  
Before we cut the load path, there's one more thing to check. That report covered only the core. Is the slowest path in the whole design inside the core too? The numbers so far came after a round of timing fixes. To see where the delay was before that, let's go back. In an earlier version of this project's RTL, the core on its own had a minimum period of 1,323 picoseconds. The 1,364 in the report we just read is from a later version, and exactly why it grew is unknown. In this earlier version, though, the core complex, which adds the bus and the peripherals, needed 1,581. So the CPU wasn't what limited the frequency. The slowest path was outside the core, in a circuit that converts the width of the data: 128 bits on the core side, 64 bits on the side with I/O devices like the UART. Our array is in main memory, so those loads never go through it. But the whole core complex shares one clock. If the converter is slow, everything slows down.

---

### `ch04_s02` — First Try: Registers Around It Made It Slower (`diagram` · ZH ~44.4s / EN ~46.7s)

- **畫面中文標題（`MainVideoZh`）**：第一次嘗試：前後加暫存器，反而更慢
- **畫面中文重點字卡**：轉換電路前後各加一級暫存器：1,581 → 1,983 ps / 最長的延遲超過 1,200 ps，藏在轉換電路裡面 / 暫存器要加在長路徑的中間才有用
- **畫面英文標題（`MainVideoEn`）**：First Try: Registers Around It Made It Slower
- **畫面英文重點字卡**：Registers before and after the converter: 1,581 → 1,983 ps / The long delay, over 1,200 ps, was inside the converter / A register helps only when it splits the long part
- **程式化動畫規格**：上下兩列時間長條。上列「修改前 | Before」：一段前置電路 + 紅色長段「轉換電路內部 | Inside the converter」+ 一段後置電路，標 1,581 ps。① 說到「前後各加一級暫存器」時，下列「修改後 | After」出現：紅色長段的左右各插一個暫存器方塊，長段內標「> 1,200 ps」，總結果標 1,983 ps（紅字）。② 說到「卡在同一個地方」時，下列旁出現扳手圖示與「自動修時序停住 | Automatic repair got stuck」。③ 說到「加在長路徑的中間」時，在紅色長段正中央畫虛線與剪刀，標「要切這裡 | The cut has to go here」。

**【中文旁白】**  
最直覺的修法，是在這個電路的前後各加一級暫存器，把它和其他電路隔開。結果，週期從 1,581 ps 變成 1,983 ps，反而更慢。為什麼？因為最長的延遲藏在轉換電路裡面，那一段自己就超過 1,200 ps。前後加暫存器，只是讓最慢的路徑改從它裡面開始，那一段一點都沒有變短。合成之後，本來有工具會自動換上比較快的元件來修時序，這次也卡在同一個地方。所以，暫存器要加在長路徑的中間才有用；動手之前，先看報告，弄清楚延遲到底花在哪裡。

**【English Narration】**  
The obvious fix is to put a register before and after this circuit and isolate it. The result? The period went from 1,581 picoseconds to 1,983. It got slower. The longest delay was hidden inside the converter, and that section alone took more than 1,200. Registers on either side just moved the start of the path inside it. Nothing in there got shorter. After synthesis, a tool normally repairs timing by swapping in faster cells, but this time it got stuck at that very spot. So a register helps only if it cuts the long path in the middle. Read the report first, and see where the delay is.

---

### `ch04_s03` — Second Try: Is This Circuit Needed at All? (`diagram` · ZH ~43.2s / EN ~45.4s)

- **畫面中文標題（`MainVideoZh`）**：第二次嘗試：這個電路真的需要嗎？
- **畫面中文重點字卡**：每筆 I/O 存取都只有一個 beat，最多 8 byte / 8 byte＝64 bit：不必拆，選出對的那一半就好 / 轉換器換成一個多工器：1,504 ps
- **畫面英文標題（`MainVideoEn`）**：Second Try: Is This Circuit Needed at All?
- **畫面英文重點字卡**：Every I/O access is one beat of at most 8 bytes / 8 bytes = 64 bits: nothing to split, just pick a half / Converter replaced by a multiplexer: 1,504 ps
- **程式化動畫規格**：左「通用轉換器 | General converter」方塊，內有「beat 計數器 | Beat counter」「讀取佇列 | Read queue」。右「實際的需求 | What is needed」：一條 128 bit 的資料，分上下兩半各 64 bit，一個多工器依哪一半有效選出 64 bit。① 說到「拆成好幾個 beat」時，左側把一筆寬資料切成兩個 beat 送出。② 說到「都只有一個 beat，最多 8 個 byte」時，出現小表：beat 數 1、最多 8 byte。③ 說到「選出對的那一半」時，右側多工器動作，旁附 RTL（cva6_cc.sv，3 行）：
for (int unsigned l = IoLanes - 1; l > 0; l--) begin
  if (|io_low_req.w.strb[l*IoLaneBytes+:IoLaneBytes]) io_w_lane = ($bits(io_w_lane))'(l);
end
④ 說到「回報錯誤」時，多工器前分出一條紅線到「回錯誤 | Error response」。⑤ 最後標 1,504 ps。角落小字：同時調整了 atomic 電路的合成設定。

**【中文旁白】**  
第二個想法是：這個電路真的需要嗎？它是通用的寬度轉換器，要能把一筆很寬的資料拆成好幾個 beat 送出去，所以裡面有計數器和佇列。但是查 RTL 就會發現，core complex 送往 I/O 的存取，每一筆都只有一個 beat，最多 8 個 byte。8 個 byte 就是 64 bit，不用拆，只要從 128 bit 裡選出對的那一半。於是整個轉換器拿掉，換成一個多工器，再加一級暫存器。萬一出現不符合這個前提的存取，就回報錯誤，不會悄悄給出錯的資料。週期降到 1,504 ps。

**【English Narration】**  
The second idea was to ask whether this circuit is needed at all. A general-purpose width converter has to split one wide transfer into several beats, so it has counters and queues inside. But read the RTL, and every access the core complex sends to I/O is a single beat of at most 8 bytes. That's 64 bits, so there's nothing to split. You just pick the correct half of the 128. So the converter came out, replaced by a multiplexer and one register stage. If an access ever breaks that assumption, it gets an error response, not silently wrong data. The period dropped to 1,504 picoseconds.

---

### `ch04_s04` — Fix One Path and the Next One Shows Up (`diagram` · ZH ~47.1s / EN ~51.2s)

- **畫面中文標題（`MainVideoZh`）**：修掉一條，下一條就浮出來
- **畫面中文重點字卡**：接下來最慢：記憶體端的 atomic 電路，加一級暫存器 / 最後：1,383 ps，633 → 723 MHz（tt、pre-layout） / CoreMark 週期數 −0.04%，執行時間短 12.6%
- **畫面英文標題（`MainVideoEn`）**：Fix One Path and the Next One Shows Up
- **畫面英文重點字卡**：Next worst: the atomics unit on the memory side; one register stage added / Final: 1,383 ps, 633 → 723 MHz (tt, pre-layout) / CoreMark cycles −0.04%; execution time 12.6% shorter
- **程式化動畫規格**：階梯圖，縱軸最短週期（ps），橫軸依序 5 格：原本 | Original 1,581 → 前後加暫存器 | Registers around it 1,983（紅，標「不採用 | Rejected」）→ 換成多工器 | Lane selection 1,504 → atomic 加一級、時序多修一輪 | Cut in atomics, second repair pass 1,381 → 完整回歸測試 | Full regression 1,383（綠）。① 前三格一開始就在畫面上，後兩格跟著旁白出現。② 說到「633 升到 723」時，右上角出現頻率 633 → 723 MHz。③ 說到「執行時間」時，下方出現：週期數 718,855 → 718,572；執行時間 −12.6%（換算 | calculated）。角落小字：最後一格的 RTL 另含 patch 0060–0077，那些不是為了時序做的。

**【中文旁白】**  
修掉最慢的一條，原本第二慢的就浮上來。接下來是記憶體這一側，處理 atomic 指令的電路。atomic 是讀出、修改、寫回，中間不能被打斷的操作。這次長路徑的中間有合適的位置，加一級暫存器，再讓工具多修一輪時序，就降到 1,381 ps。併入其他修正、重跑全部的測試之後，最後是 1,383 ps，頻率從 633 升到 723 MHz。這級暫存器讓離開核心的記憶體存取，去、回各多 1 個週期，但常用的效能測試程式 CoreMark，總週期數幾乎沒有變，執行時間短了 12.6%。而這兩處時序修改，都沒有動到 CPU 的 pipeline。

**【English Narration】**  
Fix the slowest path, and the second slowest takes its place. Next was the memory-side circuit for atomic instructions, which read, modify, and write back without being interrupted. This time there was a good spot in the middle of the long path. One register stage there, plus a second round of timing repair, brought it to 1,381 picoseconds. After merging other fixes and rerunning every test, it was 1,383, and the frequency went from 633 to 723 megahertz. That register adds a cycle each way to memory accesses that leave the core, but CoreMark, a common benchmark, takes almost the same number of cycles. Its execution time works out 12.6 percent shorter, and neither timing fix touched the CPU's pipeline.

---

## Chapter 5｜案例二：load 多切一級（Case 2: One More Stage for the Load）

### `ch05_s01` — The Experiment: One Parameter, from 0 to 1 (`diagram` · ZH ~39.3s / EN ~46.2s)

- **畫面中文標題（`MainVideoZh`）**：實驗：把一個參數從 0 改成 1
- **畫面中文重點字卡**：load_store_unit.sv 已經留了暫存器，級數由 NrLoadPipeRegs 決定 / 級數 0：直接通過；級數 1：晚一個週期 / 結果不變：1,365 條指令與參考模型一致
- **畫面英文標題（`MainVideoEn`）**：The Experiment: One Parameter, from 0 to 1
- **畫面英文重點字卡**：load_store_unit.sv already has a pipeline register, depth set by NrLoadPipeRegs / Depth 0: pass through. Depth 1: one cycle later / Same results: 1,365 instructions match the reference model
- **程式化動畫規格**：上方 RTL 片段（檔名 load_store_unit.sv，8 行）：
shift_reg #(
    .dtype(logic [...]),
    .Depth(CVA6Cfg.NrLoadPipeRegs)
) i_pipe_reg_load (
    ...
    .d_i({ld_valid, ld_trans_id, ld_result, ld_ex}),
    .d_o({load_valid_o, load_trans_id_o, load_result_o, load_exception_o})
);
下方兩列：NrLoadPipeRegs = 0：load unit → 直線 → issue；NrLoadPipeRegs = 1：load unit → 暫存器方塊 → issue。① 說到「級數由一個參數決定」時，.Depth 那行高亮。② 說到「設成 0」「改成 1」時上下兩列依序亮起。③ 說到「1,365 條」時出現 ✓「與 Spike 一致 | Matches Spike」。④ 最後兩問：「週期數？| Cycles?」「週期長度？| Clock period?」。

**【中文旁白】**  
回到開頭的問題：把 load 交回結果的路徑切成兩段。CVA6 的 RTL 早就留了這個選項。load 的結果離開 load store unit 之前，會經過一組暫存器，級數由一個參數決定。這個專案設成 0，代表直接通過；改成 1，結果就先存起來，下一個週期才送出去。程式算出來的結果不能變，我們用第 4 集的方法確認過：和參考模型逐條比對，1,365 條指令全部一致。所以要問的只剩兩件事：週期數多了多少？週期短了多少？

**【English Narration】**  
Back to our opening question: splitting the path that returns a load's result. CVA6's RTL already has this option built in. Before a load result leaves the load-store unit, it goes through a set of registers whose depth is a parameter. This project sets it to 0, so the result passes straight through. Set it to 1, and the result is held and sent out one cycle later. That must not change what a program computes. We checked with the method from Episode 4, and all 1,365 instructions matched the reference model. That leaves two questions. How many cycles does it add, and how much shorter does the period get?

---

### `ch05_s02` — Cycles: One More per Iteration (`diagram` · ZH ~42.0s / EN ~49.6s)

- **畫面中文標題（`MainVideoZh`）**：週期數：每一圈多 1 個週期
- **畫面中文重點字卡**：原本的版本（add 緊接在 ld 後面）：一圈 5 → 6 個週期 / 對調後的版本（中間隔一條 addi）：一圈 4 → 5 個週期 / 對調後的版本，整個第 2 遍：254 → 317 個週期
- **畫面英文標題（`MainVideoEn`）**：Cycles: One More per Iteration
- **畫面英文重點字卡**：Original version (add right after ld): 5 → 6 cycles per iteration / Swapped version (addi in between): 4 → 5 cycles per iteration / Swapped version, whole second pass: 254 → 317 cycles
- **程式化動畫規格**：兩組 commit 時間軸（第 2 遍，一圈），每組上下兩列比較 NrLoadPipeRegs 0 與 1，格子寬＝1 週期。原本的版本（sum_a）：0 級 ld@0 add@1 addi@2 bne@3，下一圈 ld@5；1 級 ld@0 add@1 addi@2 bne@3，下一圈 ld@6。對調後的版本（sum_b）：0 級 ld@0 addi@0 add@1 bne@2，下一圈 ld@4；1 級 ld@0 addi@0 add@1 bne@2，下一圈 ld@5。① 說到「原本的版本」時出現第一組，② 說到「對調後的版本」時出現第二組，多出的那 1 格塗橘。③ 說到「254 個週期變成 317 個」時下方出現長條比較：原本的版本 318 → 381、對調後的版本 254 → 317。角落小字：RTL 模擬實測；時間軸是提交（commit）的週期，不是停頓發生的位置。

**【中文旁白】**  
先看週期數。用同一份 RTL，只把這個參數改成 1，重跑第 1 集的兩個迴圈，看資料都在 cache 裡的第 2 遍。原本的版本，add 緊接在 ld 後面，一圈從 5 個週期變成 6 個。對調後的版本，中間隔了一條 addi，一圈也從 4 個變成 5 個。原因是 ld 的結果晚一個週期才回來，要用它的 add 就得多等一個週期。整遍算下來，對調後的版本從 254 個週期變成 317 個，多了將近 25%。不過這個迴圈幾乎只做 load 和加法，一般程式不會差這麼多。

**【English Narration】**  
Cycles first. We took the same RTL, changed only this parameter to 1, and reran the two loops from Episode 1. Look at the second pass, with all the data in the cache. In the original version, the add comes right after the load, and each iteration went from 5 cycles to 6. In the swapped version there's an addi in between, and it still went from 4 to 5. The load's result comes back one cycle later, so the add that needs it waits one cycle longer. Over the whole pass, the swapped version went from 254 cycles to 317, almost 25 percent more. This loop does little but load and add, so a typical program loses less.

---

### `ch05_s03` — Clock Period: Only 1.2% Shorter (`diagram` · ZH ~40.2s / EN ~47.9s)

- **畫面中文標題（`MainVideoZh`）**：週期長度：只縮短 1.2%
- **畫面中文重點字卡**：核心單獨：1,323 → 1,307 ps / 以 1,000 ps 為目標，最差的 10 組相差不到 10 ps / 只切一條，其他幾條還是一樣長
- **畫面英文標題（`MainVideoEn`）**：Clock Period: Only 1.2% Shorter
- **畫面英文重點字卡**：Core alone: 1,323 → 1,307 ps / At a 1,000 ps target, the 10 worst groups are within 10 ps of each other / Cut one path, and the others are still just as long
- **程式化動畫規格**：水平長條圖，標題「1,000 ps 目標下的 slack | Slack at a 1,000 ps target」，10 列依序：取指令 | Frontend −305.9、load 結果 | Load result −305.8（標色）、除法器 | Divider −305.5、ALU −305.5、效能計數器 | Performance counters −304.7、指令佇列 | Instruction queue −301.3、LSU 位址 | LSU address −299.6、CSR −298.8、乘法器 | Multiplier −296.8；第 10 組在報告表格中沒有列出，所以只畫這 9 列。① 說到「1,307」時上方出現 1,323 → 1,307 ps（−1.2%）。② 說到「最差的 10 組」時長條依序出現，幾乎一樣長。③ 說到「切短了 load」時 load 那條縮短，其他不變，一條垂直虛線停在其他長條的末端。角落小字：v1.0.0-rc3 的 RTL，pre-layout，tt；目前的 RTL 核心單獨是 1,364 ps（ch03_s02），變慢的原因專案沒有逐條分析。另一行小字：各組這麼接近，有一部分是時序修復工具把來不及的路徑都修到同一個目標。

**【中文旁白】**  
再看週期短了多少。這個實驗是在案例一修改之前的 RTL 上做的，當時核心單獨是 1,323 ps。load 多切一級，重新合成、重新分析，得到 1,307 ps，只縮短 1.2%。為什麼這麼少？因為 load 只是許多條慢路徑的其中一條。把目標週期設成 1,000 ps，再把來不及的路徑，依所在的電路分組。最差的 10 組，slack 相差不到 10 ps：取指令、ALU、除法器、乘法器，全都差不多長。切短了 load，其他幾條還是一樣長，所以週期幾乎沒有動。

**【English Narration】**  
Now, how much shorter did the period get? This experiment used the RTL from before the Case 1 changes, when the core on its own was at 1,323 picoseconds. With the extra load stage, it came to 1,307, just 1.2 percent shorter. Why so little? Because the load is only one of many slow paths. Set the target to 1,000 picoseconds, group the failing paths by circuit, and the ten worst groups have slacks within 10 picoseconds of each other. Instruction fetch, the ALU, the divider, and the multiplier are all about equally long. Shorten the load path, and the rest are as long as ever, so the period barely moves.

---

### `ch05_s04` — The Answer: Slower (`diagram` · ZH ~41.0s / EN ~50.0s)

- **畫面中文標題（`MainVideoZh`）**：答案：變慢
- **畫面中文重點字卡**：CoreMark 週期數：718,855 → 783,633（+9.0%） / 週期長度：1,323 → 1,307 ps（−1.2%） / 執行時間：951 → 1,024 µs（+7.7%，換算）
- **畫面英文標題（`MainVideoEn`）**：The Answer: Slower
- **畫面英文重點字卡**：CoreMark cycles: 718,855 → 783,633 (+9.0%) / Clock period: 1,323 → 1,307 ps (−1.2%) / Execution time: 951 → 1,024 µs (+7.7%, calculated)
- **程式化動畫規格**：沿用 ch01_s02 的式子版面，兩列。上列「原本 | Original」：718,855 × 1,323 ps = 951 µs；下列「load 多一級 | One more load stage」：783,633 × 1,307 ps = 1,024 µs。① 說到週期數時左欄出現並標 +9.0%（紅）。② 說到「乘上各自的週期長度」時中欄出現並標 −1.2%（綠）、右欄出現並標 +7.7%（紅）。③ 說到「所以答案是，變慢」時，重現 ch01_s01 的兩個選項框，「變慢 | Slower」打勾。④ 說到「參數維持 0」時右下出現 NrLoadPipeRegs = 0。角落小字：在案例一之後的 RTL 上重跑，718,572 → 783,405 個週期，同樣多 9.0%。

**【中文旁白】**  
兩個數字合起來看。剛才的迴圈幾乎只做 load 和加法，所以週期數改用測試程式 CoreMark 來比。CoreMark 原本要 718,855 個週期，load 多一級之後是 783,633 個，多了 9%。乘上各自的週期長度：原本大約 951 微秒，後來大約 1,024 微秒，多花 7.7% 的時間。所以答案是，變慢。時脈快了 1.2%，補不回多出來的 9% 週期。這也是為什麼不能只看頻率，也不能只看週期數，要看兩個相乘。專案的結論是不加這一級，參數維持 0。這種事，要量過才知道。

**【English Narration】**  
Now put the two together. That loop did little but load and add, so for the cycle count, let's use the CoreMark benchmark instead. CoreMark originally took 718,855 cycles. With the extra load stage it takes 783,633, or 9 percent more. Multiply each by its own clock period: about 951 microseconds before, and about 1,024 after. That's 7.7 percent more time. So the answer is slower. A clock that's 1.2 percent faster can't make up for 9 percent more cycles. Neither frequency nor cycle count is enough by itself. The product is what counts. The project decided not to add the stage, and the parameter stays at 0. You only find that out by measuring.

---

### `ch05_s05` — When Would a Deeper Pipeline Pay Off? (`diagram` · ZH ~40.5s / EN ~50.0s)

- **畫面中文標題（`MainVideoZh`）**：什麼時候加深 pipeline 才划算？
- **畫面中文重點字卡**：長度接近的路徑要一起切：4 處會增加週期數，另外幾處不會 / 估計：約 1,000 ps，CoreMark 週期數多 12–21% / 和做完案例一的版本相比，估計快 10–21%；沒有實作
- **畫面英文標題（`MainVideoEn`）**：When Would a Deeper Pipeline Pay Off?
- **畫面英文重點字卡**：All the long paths must be cut together: 4 costly places, plus a few cheap ones / Estimate: about 1,000 ps, with 12–21% more CoreMark cycles / Estimated net gain over the Case 1 design: 10–21%. Not built
- **程式化動畫規格**：沿用 ch05_s03 的長條圖。① 說到「一起切」時，4 條標色並各畫一刀：load、乘法器 | Multiplier、取指令 | Frontend、LSU 位址與 DTLB | LSU address and DTLB；其餘幾條以淺色一刀表示「不影響週期數 | No cycle cost」。所有長條一起縮到約 1,000 ps 的虛線。② 說到「估計」起，右側表格出現：週期長度 約 1,000 ps；CoreMark 週期數 +12–21%；整體效能（與案例一之後相比）+10–21%，每格都加「估計 | Estimated」標籤。③ 說到「沒有做出來」時，整張表加虛線外框。角落小字：ALU 的 bypass 迴圈約 980 ps，是再往下的限制。

**【中文旁白】**  
那加深 pipeline 就一定不划算嗎？也不是，但長度差不多的路徑得一起切。評估報告估計，load、乘法器、取指令，還有 load 和 store 的位址計算，這 4 個地方都要多一級，再改幾個不影響週期數的地方，週期才有機會到 1,000 ps 左右。那時 CoreMark 的週期數估計多 12% 到 21%，但時脈快得夠多，和做完案例一的版本相比，整體大約還能快 10% 到 21%。這些都是估計，沒有做出來。而且每一處都要改 RTL、重新驗證，所以專案決定先不做。

**【English Narration】**  
Does that mean a deeper pipeline never pays off? Not quite, but you'd have to cut all the similarly long paths together. The project's study estimates that four places would each need another stage: the load, the multiplier, instruction fetch, and address calculation for loads and stores. Add a few changes that cost no cycles, and the period might reach about 1,000 picoseconds. CoreMark would need an estimated 12 to 21 percent more cycles, but the faster clock would more than make up for it: roughly 10 to 21 percent faster than the design after Case 1. These are estimates; nobody has built it. Every cut also means more RTL changes and verification, so the project is holding off.

---

## Chapter 6｜面積與功耗，以及數字能信多少（Area and Power, and How Far to Trust Them）

### `ch06_s01` — Area: Mostly for Supplying Instructions and Data (`diagram` · ZH ~42.9s / EN ~47.5s)

- **畫面中文標題（`MainVideoZh`）**：面積：大部分用來準備資料
- **畫面中文重點字卡**：core complex 合成後：62,459 µm²，邊長約 0.25 mm / 兩個 cache 合計約 48%；其中 SRAM 佔全部的 36% / 執行單元：約 5%
- **畫面英文標題（`MainVideoEn`）**：Area: Mostly for Supplying Instructions and Data
- **畫面英文重點字卡**：Core complex after synthesis: 62,459 µm², about 0.25 mm on a side / The two caches: about 48%; SRAM alone: 36% / Execution units: about 5%
- **程式化動畫規格**：面積比例的矩形圖（treemap），總和 62,459 µm²，方塊依面積：D-cache 16,881、I-cache 13,101、issue 5,680、記憶體端 atomic 電路 | Memory atomics 3,486、MMU 3,452、執行單元 | Execute 3,358、主 crossbar 2,778、LSU 2,746、取指令 | Frontend 2,383、I/O 路徑 1,696、PLIC 1,485、其他 | Others 5,413。兩個 cache 內以斜線區標 SRAM（10,136 與 12,398）。① 說到「邊長」時外框標 0.25 mm。② 說到「將近一半」時兩個 cache 高亮，標 48%。③ 說到「執行單元」時該小塊高亮，標 5%。④ 說到最後一句時，外框旁出現 62,459 → 68,415 µm²（+9.5%）。

**【中文旁白】**  
速度看完了，接著看面積。整個 core complex 合成之後是 62,459 平方微米，換成正方形，邊長大約 0.25 毫米。兩個 cache 加上它們的控制電路，合起來將近一半，光是 SRAM 就佔了 36%。執行單元，也就是做加法、乘法、除法的地方，只佔 5% 左右。也就是說，面積大部分不是花在計算，而是用來把指令和資料準備好。合成之後還要加上 buffer，也就是用來推動遠處或很多個負載的元件，再把一些元件換成比較快的版本，面積會再多大約一成，到 68,415 平方微米。

**【English Narration】**  
That covers speed. Next, area. After synthesis, the whole core complex takes 62,459 square microns. As a square, that's about a quarter of a millimeter on a side. The two caches with their control logic take up almost half, and the SRAM alone is 36 percent. The execution units, which add, multiply, and divide, take only about 5 percent. In other words, most of this CPU's area goes into getting instructions and data ready, not into computing. After synthesis you still have to insert buffers, cells that drive long wires or many other gates, and swap in some faster cells. That adds roughly 10 percent, for a total of 68,415 square microns.

---

### `ch06_s02` — Power: Compare Energy per Cycle (`diagram` · ZH ~41.5s / EN ~46.7s)

- **畫面中文標題（`MainVideoZh`）**：功耗：比較每個週期的能量
- **畫面中文重點字卡**：723 MHz（tt）、執行 Dhrystone：22.8 mW / 案例一前後：19.8 → 22.8 mW，但每週期 31.3 → 31.5 pJ / SRAM 約佔一半
- **畫面英文標題（`MainVideoEn`）**：Power: Compare Energy per Cycle
- **畫面英文重點字卡**：22.8 mW at 723 MHz (tt), running Dhrystone / Before and after Case 1: 19.8 → 22.8 mW, but 31.3 → 31.5 pJ per cycle / SRAM is about half of the total
- **程式化動畫規格**：左：流程小圖「netlist 模擬 | Gate-level simulation」→「訊號翻轉次數 | Switching activity」→「功耗 | Power」。中：兩組並排長條，第一組 mW：19.8（633 MHz）與 22.8（723 MHz）；第二組 pJ／週期：31.3 與 31.5。① 說到「記下每條線翻轉了幾次」時左圖出現。② 說到「19.8」時第一組長條出現，③ 說到「換算成每個週期的能量」時第二組出現，兩條幾乎等高。右：④ 說到「組成」時圓環圖：SRAM 50.8%、組合邏輯 | Combinational 30.5%、循序邏輯 | Sequential 18.8%。角落小字：不含時脈樹、繞線與 glitch。

**【中文旁白】**  
功耗怎麼估？先用合成出來的 netlist 模擬執行一個程式，記下每條線翻轉了幾次，因為訊號每翻轉一次，就要花一次能量；再換算成功率。執行測試程式 Dhrystone 時，結果是 22.8 mW。比較功耗的時候要小心。案例一修改之前是 19.8 mW，看起來變耗電了，其實主要是時脈變快，每秒做的事變多。換算成每個週期的能量，修改前是 31.3 皮焦耳，修改後是 31.5，幾乎一樣。看組成，SRAM 大約佔一半，其中一個原因是 I-cache 每次取指令都要讀 8 個 way。

**【English Narration】**  
How do you estimate power? You simulate a program on the netlist and record how often each wire switches, because every transition costs energy. Then you convert that into power. Running the Dhrystone benchmark, the result is 22.8 milliwatts. Be careful when you compare, though. Before the Case 1 changes it was 19.8, so the design looks less efficient now. Most of the increase is just the faster clock doing more work every second. Per cycle, it was 31.3 picojoules before and 31.5 after, practically the same. SRAM accounts for about half of the total. One reason is that the I-cache reads all 8 ways on every fetch.

---

### `ch06_s03` — How Far Can You Trust Pre-Layout Numbers? (`diagram` · ZH ~36.8s / EN ~41.2s)

- **畫面中文標題（`MainVideoZh`）**：pre-layout 的數字能信多少？
- **畫面中文重點字卡**：沒算進去的：繞線、實際的時脈樹、實際的 SRAM / 做完 placement 之後，週期會變長 / 適合比較兩個版本，不適合當規格
- **畫面英文標題（`MainVideoEn`）**：How Far Can You Trust Pre-Layout Numbers?
- **畫面英文重點字卡**：Not included: wires, a real clock tree, real SRAM / After placement the period gets longer / Good for comparing two versions, not for a datasheet
- **程式化動畫規格**：左欄「沒有算進去 | Not included」清單，逐條跟著旁白出現：線長 = 0 | Wire length = 0；時脈同時到達 | Ideal clock；SRAM 是估計值 | Estimated SRAM；學術用 PDK | Academic PDK；開源工具，非簽核 | Open-source tools, not sign-off。右欄：說到「同一套條件」時出現兩個標「版本 A」「版本 B」的方塊放在同一個天平上，標 ✓「可以比 | Fair comparison」；說到「其他晶片的規格」時出現 pre-layout 數字與「規格表 | Datasheet」之間打叉，標 ✗「不能比 | Not comparable」。

**【中文旁白】**  
這些數字能信多少？先看哪些東西沒有算進去。沒有 placement 和繞線，所以線長當成 0；時脈假設同時到達每一個 flip-flop；SRAM 是估計值；製程是學術用的；工具是開源的，也還沒有做 tape-out 前的簽核，也就是 sign-off。真的擺上去、把線接起來，週期會變長。那為什麼還要算？因為在同一套條件下比較兩個版本，看得出方向：案例一有效，案例二沒有效。至於絕對數字，不要拿去和其他晶片的規格比。

**【English Narration】**  
How far can you trust these numbers? Start with what they leave out. There's no placement or routing, so wire length counts as zero. The clock is assumed to reach every flip-flop at the same instant. The SRAM figures are estimates, the process is academic, and with open-source tools this isn't production sign-off. Once the gates are placed and wired, the period will get longer. So why bother? Because comparing two versions under the same conditions shows which way a change goes. Case 1 worked. Case 2 didn't. Just don't hold the absolute values up against another chip's datasheet.

---

## Chapter 7｜安全開機：載入的程式，真的是原廠的嗎？（Secure Boot: Is the Loaded Program Really the Vendor's?）

### `ch07_s01` — The Problem, and Digital Signatures (`diagram` · ZH ~42.0s / EN ~51.2s)

- **畫面中文標題（`MainVideoZh`）**：問題，以及數位簽章
- **畫面中文重點字卡**：開機映像檔可能被別人換掉 / 私鑰簽章、公鑰驗證；改 1 個 byte 簽章就不符 / 這是示範用的 SoC，不在交付的 core complex 裡
- **畫面英文標題（`MainVideoEn`）**：The Problem, and Digital Signatures
- **畫面英文重點字卡**：Someone may replace the boot image / Private key signs, public key verifies; one changed byte breaks the signature / A demo SoC, not part of the delivered core complex
- **程式化動畫規格**：左「原廠 | Vendor」：映像檔 | Image ＋ 私鑰 | Private key →「簽章 | Sign」→ 映像檔＋簽章。右「晶片 | Chip」：映像檔＋簽章 ＋ 公鑰 | Public key →「驗證 | Verify」→ ✓ 或 ✗。① 說到「換掉」時，中間出現一個人影圖示把映像檔換成紅色映像檔。② 說到「私鑰」「公鑰」時左右兩側依序出現。③ 說到「改了一個 byte」時，映像檔中一格變紅，右側結果變成 ✗。④ 說到「示範」時，下方出現範圍框：core complex（實線）外面接 OTP 與 secure boot ROM（虛線，標「示範 | Demo」）。

**【中文旁白】**  
效能、功耗和面積都看完了，最後一個主題是安全。假設晶片已經做好了，還有一個問題：開機時載入的程式，真的是原廠的嗎？這個檔案叫開機映像檔，拿得到板子的人，可能把它換掉。解法是數位簽章：原廠用自己保管的私鑰簽章，晶片用公開的公鑰驗證。映像檔改了一個 byte，簽章就對不上；沒有私鑰，也做不出新的簽章。這個專案在 CVA6 上做了示範，用 Ed25519 簽章。示範的 SoC 不屬於交付的 core complex，但用到的保護機制，核心本來就有。

**【English Narration】**  
That covers performance, power, and area. Our last topic is security. Suppose the chip has been made. One question remains. Is the program it loads at boot really the vendor's? That file is called the boot image, and anyone who can get at the board might swap it. The answer is a digital signature. The vendor signs the image with a private key that stays secret, and a public key verifies it. Change even one byte, and the signature no longer matches. Without the private key, nobody can make a new one. This project built a demo on CVA6, using Ed25519 signatures. The demo SoC isn't part of the delivered core complex, but the protection it relies on is already in the core.

---

### `ch07_s02` — What Cannot Be Changed: Boot ROM and OTP (`diagram` · ZH ~44.1s / EN ~51.2s)

- **畫面中文標題（`MainVideoZh`）**：改不了的東西：boot ROM 與 OTP
- **畫面中文重點字卡**：boot ROM：內容在製造時固定，第一條指令從這裡執行 / OTP：每個位元只能從 0 變 1 / 裡面存啟用位元，和公鑰的雜湊值
- **畫面英文標題（`MainVideoEn`）**：What Cannot Be Changed: Boot ROM and OTP
- **畫面英文重點字卡**：Boot ROM: contents fixed when the chip is made; the first instruction runs here / OTP: bits go from 0 to 1 only / It holds an enable bit and the hash of the public key
- **程式化動畫規格**：左上「boot ROM」方塊加鎖頭，內寫「檢查程式 | Checking code」；一條箭頭「重置 | Reset」指向它。左下 OTP 方塊畫成 32 列表格：word 0 = 00000001（標「啟用位元 | Enable bit」）、word 1–8 = 公鑰雜湊 | Public key hash（第一列示例 7cd7dfe7），其餘空白。右側 RTL 片段（檔名 cva6_otp.sv，3 行；下方小字「OTP 的模型，產品要換成真正的 OTP macro | A model; a product uses a real OTP macro」）：
always_ff @(posedge clk_i) begin
  if (prog_ok) otp_q[prog_idx] <= otp_q[prog_idx] | pwdata_i;
end
① 說到「第一條指令」時箭頭亮起。② 說到「做 OR」時 RTL 的「|」高亮，並示範 4 bit 小例子：0101 OR 0011 = 0111；再寫 0000，仍是 0111。③ 說到「雜湊」時，長短不同的兩條資料各自變成一樣長的值 | hash。

**【中文旁白】**  
但檢查程式和公鑰本身，怎麼保證沒被換掉？放在改不了的地方。檢查程式放在 boot ROM，內容在製造時就固定，CPU 重置後的第一條指令就從這裡執行。公鑰的資訊放在 OTP，也就是只能燒錄一次的記憶體，每個位元只能從 0 變成 1。示範的 RTL 模型在寫入時，把新舊兩個值做 OR，所以 1 永遠變不回 0。OTP 存兩樣東西：啟用位元，決定開機要不要檢查；還有公鑰的雜湊值。雜湊是把任意長度的資料，算成固定長度的值；資料改了一點，結果就不一樣。

**【English Narration】**  
But what if someone swaps the checking code or the public key? You keep them where they can't be changed. The checking code lives in the boot ROM. It's fixed when the chip is made, and the CPU's first instruction after reset comes from there. The key information goes into OTP, one-time programmable memory, where bits only go from 0 to 1. In the demo's RTL model, a write ORs the new value into the old one, so a 1 can never go back to 0. The OTP holds an enable bit, which turns the checking on, and a hash of the public key. A hash turns data of any length into a fixed-length value. Change the data slightly, and the hash changes.

---

### `ch07_s03` — Three Checks, in Order (`diagram` · ZH ~32.4s / EN ~41.7s)

- **畫面中文標題（`MainVideoZh`）**：依序做三項檢查
- **畫面中文重點字卡**：1. 標頭格式　2. 公鑰雜湊　3. 簽章 / 任何一項不過：寫下錯誤碼，停在 ROM / 約 150 萬條指令，幾乎都花在驗證簽章
- **畫面英文標題（`MainVideoEn`）**：Three Checks, in Order
- **畫面英文重點字卡**：1. Header format  2. Public key hash  3. Signature / Any failure: write an error code and stop in the ROM / About 1.5 million instructions, nearly all in the signature check
- **程式化動畫規格**：直向流程：重置 | Reset →「標頭格式對嗎？| Header valid?」→「公鑰雜湊 = OTP？| Key hash matches OTP?」→「簽章正確？| Signature valid?」→「上鎖 | Lock」→「跳到程式 | Jump to the program」。每個菱形右側有紅箭頭到「停在 ROM | Stop in the ROM」，分別標錯誤碼 0x10、0x11、0x12。① 三個菱形跟著「第一、第二、第三」亮起。② 說到「150 萬」時下方兩條長條：公鑰錯，停在第二項 | Wrong key, stops at check 2：11,678 條；簽章錯，停在第三項 | Bad signature, stops at check 3：1,518,831 條。

**【中文旁白】**  
重置之後，boot ROM 依序做三項檢查。第一，映像檔開頭有一段標頭，記錄大小和程式的起點，先看格式對不對。第二，標頭裡附了公鑰，算出它的雜湊值，和 OTP 裡的比；一樣，才相信是原廠的。第三，用這把公鑰驗證簽章，確認內容沒有被改過。任何一項不過，就停在 ROM 裡，不會執行映像檔。三項都過，總共大約 150 萬條指令，幾乎都花在第三項。

**【English Narration】**  
After reset, the boot ROM performs three checks, in order. First, the image starts with a header that records its size and where the program begins. Is it valid? Second, the header includes a public key. The ROM hashes it and compares the result with the OTP. Only a match proves the key is the vendor's. Third, it uses that key to verify the signature, to confirm nothing has changed. If any check fails, the ROM stops there and never runs the image. Passing all three takes about 1.5 million instructions, nearly all of them in the third check.

---

### `ch07_s04` — Lock the Doors Before Leaving (`diagram` · ZH ~32.2s / EN ~40.0s)

- **畫面中文標題（`MainVideoZh`）**：離開之前先上鎖
- **畫面中文重點字卡**：上鎖的 PMP 規則，連 M 模式都要遵守，直到重置 / boot ROM：只能讀和執行；OTP：完全不能碰 / 擋下 OTP 讀取的，是關鍵路徑上那 215 ps 的 PMP 檢查
- **畫面英文標題（`MainVideoEn`）**：Lock the Doors Before Leaving
- **畫面英文重點字卡**：A locked PMP rule applies to M mode too, until reset / Boot ROM: read and execute only. OTP: no access / An OTP read is stopped by the 215 ps PMP check on the critical path
- **程式化動畫規格**：上方小表「PMP」：entry 0｜boot ROM｜L=1 R=1 W=0 X=1；entry 1｜OTP｜L=1 R=0 W=0 X=0。中間 RTL 片段（檔名 pmp.sv，1 行）：if (priv_lvl_i == riscv::PRIV_LVL_M && !conf_i[i].locked) allow_o = 1'b1;① 說到「平常」時 RTL 高亮，標「沒上鎖：M 模式直接通過 | Unlocked: M mode passes」。② 說到「鎖了兩條」時表格兩列依序出現，L 欄顯示鎖頭。③ 說到「讀 OTP」時，下方出現指令 lw t0, 0(…) 撞上 OTP 前的鎖（真實輸出留到 ch07_s05 才出現）。④ 說到「215 ps」時，右下角縮小重現 ch03_s03 的長條，PMP 段高亮。

**【中文旁白】**  
檢查通過，跳到程式之前，還要上鎖，用的是第 2 集的 PMP。平常 M 模式的權限最高，沒上鎖的 PMP 規則擋不住它。但 L 位元設成 1 的規則，連 M 模式都要遵守，而且到下次重置之前都改不了。boot ROM 鎖了兩條規則：自己這塊只能讀和執行，OTP 完全不能碰。之後誰想用 load 讀 OTP，擋下它的就是關鍵路徑上那段 215 ps 的 PMP 檢查。

**【English Narration】**  
Once the checks pass, before jumping to the program, the ROM sets two locks, using the PMP from Episode 2. M mode has the highest privilege, so an unlocked PMP rule doesn't stop it. But once a rule's L bit is set to 1, even M mode has to obey it, and it can't be changed until the next reset. The ROM's own region can only be read and executed, and the OTP can't be touched. From then on, what stops any load from reading the OTP is that 215-picosecond PMP check on the critical path.

---

### `ch07_s05` — Demo: One Chip, Five Boots (`diagram` · ZH ~34.1s / EN ~47.5s)

- **畫面中文標題（`MainVideoZh`）**：Demo：同一顆晶片，連續開機五次
- **畫面中文重點字卡**：第 1 次，空白晶片：燒錄程式寫入 OTP / 第 2 次，原廠簽章：檢查全部通過才執行 / 通過驗證的程式，也讀不到 OTP
- **畫面英文標題（`MainVideoEn`）**：Demo: One Chip, Five Boots
- **畫面英文重點字卡**：Boot 1, blank chip: the provisioning program burns the OTP / Boot 2, signed by the vendor: every check passes, then it runs / Even the verified program cannot read the OTP
- **程式化動畫規格**：版面（左、中、右三欄，兩幕 ch07_s05、ch07_s06 共用，切幕時不清空，接著播）。
左欄：晶片框「同一顆晶片（RTL 模擬）| One chip (RTL simulation)」，內有 OTP 兩格：啟用位元 | Enable bit、公鑰雜湊 | Key hash；下方是映像檔清單 5 列：1 燒錄程式 | Provisioning program、2 原廠簽章 | Signed by the vendor、3 改了 1 個 byte | One byte changed、4 別人的金鑰 | Signed with another key、5 沒有標頭 | No header；目前這一列加亮框，跑完後右端標「執行 | Ran」（綠）或「拒絕 | Refused」（紅）。
中欄：直向 7 步：重置 | Reset → 讀 OTP | Read OTP → 標頭 | Header → 公鑰雜湊 | Key hash → 簽章 | Signature → 上鎖 | Lock → 執行 | Run。每次開機先全部變暗，再跟著終端機的行亮起；跳過的步驟畫成虛線，被拒絕的那一步亮紅，後面的步驟維持暗。
右欄：終端機，標題「第 N 次開機 | Boot N of 5」，等寬字約 22 px；每次開機先清空。下面引號內的行都逐字取自 demo/captures/secure_boot_rtl.json（boots 依序為 provision、good、tampered、wrong_key、unsigned），只節錄、不改寫；省略的地方畫一條短虛線，不寫字；雜湊那行太長，折成兩列。終端機下緣全程固定顯示「真實輸出，節錄，播放速度經過調整 | Real output, excerpt, playback speed adjusted」。
這一幕播第 1、2 次開機：
① 「連續開機五次」／"five times in a row"：三欄出現，5 列映像檔由上到下亮一次。
② 「第一次」／"First boot"：第 1 列加亮，OTP 兩格顯示 00000000 與「全是 0 | All zeros」（otp_before）；「重置」亮；終端機出現 "rom: CVA6 secure boot ROM"。
③ 「檢查還沒啟用」／"checking is off"：「讀 OTP」亮，標頭到上鎖四步變虛線（跳過 | Skipped）；出現 "rom: secure boot disabled (OTP SB_EN = 0), jump to the image unchecked"。
④ 「燒錄程式」／"provisioning program"：「執行」亮；出現 "provision: programming the OTP"。
⑤ 「寫進 OTP」／"into the OTP"：依序出現 "provision: PASS 1 PK_HASH programmed"、"provision: PASS 2 SB_EN programmed"；同時左欄公鑰雜湊由 0 變成 7cd7dfe7…（otp_after 的 word 1），啟用位元變成 00000001（word 0），標「已燒錄 | Provisioned」；接著 "provision: done, all checks passed"，第 1 列標「執行」。
⑥ 「第二次」／"Second boot"：清空終端機，步驟變暗，OTP 保持已燒錄；第 2 列加亮；出現 "rom: CVA6 secure boot ROM"。
⑦ 「檢查啟用了」／"checking is on"：「讀 OTP」亮；出現 "rom: secure boot enabled"。
⑧ 「標頭正確」／"header is valid"：「標頭」亮；出現 "rom: public key hash e7dfd77cc7883f2b894ebcda86321105d4b78b9d5d76e0fb7ec13c752743fbe2"（ROM 沒有印「標頭正確」；走到這一行就表示標頭已通過）。OTP 旁小字：7cd7dfe7 與 e7dfd77c 是同樣 4 個 byte，低位在前 | Same 4 bytes, little-endian。
⑨ 「公鑰相符」／"key matches the OTP"：「公鑰雜湊」亮，左欄與終端機的雜湊之間連一條線；出現 "rom: public key matches the OTP, verifying the signature"。
⑩ 「signature OK」（中英相同）：「簽章」亮；出現 "rom: signature OK"（這一步在模擬裡等了約 115 秒，影片剪短）。
⑪ 「上鎖」／"sets its locks"：「上鎖」亮，左欄 OTP 加鎖頭；出現 "rom: OTP and PMP locked, jump to the payload"。
⑫ 「然後才執行」／"only then"：「執行」亮；出現 "payload: running in M mode after secure boot"。
⑬ 「load access fault」（中英相同）：出現 "payload: PASS 1 M-mode OTP read: load access fault"，高亮；左欄 OTP 的鎖頭閃一次；第 2 列標「執行」。

**【中文旁白】**  
現在實際跑一次：用 RTL 模擬一顆晶片，連續開機五次，畫面上是它真正印出的內容。第一次，晶片是空白的，OTP 全是 0，檢查還沒啟用。boot ROM 直接執行燒錄程式，把公鑰雜湊和啟用位元寫進 OTP。第二次，換上原廠簽章的映像檔。這次檢查啟用了：標頭正確，公鑰相符，signature OK，上鎖，然後才執行。這個程式就算在 M 模式讀 OTP，也會被擋下，得到 load access fault。

**【English Narration】**  
Now let's run it. This chip is simulated from the RTL, and we'll boot it five times in a row. What you see is real output. First boot. The chip is blank. The OTP is all zeros, so checking is off, and the ROM goes straight to a provisioning program. It burns the key hash and the enable bit into the OTP. Second boot, with an image the vendor signed. Now checking is on. The header is valid, the key matches the OTP, and then, signature OK. The ROM sets its locks, and only then does the program run. In M mode, it tries to read the OTP and gets a load access fault.

---

### `ch07_s06` — Demo: Three Images Refused (`diagram` · ZH ~39.8s / EN ~50.0s)

- **畫面中文標題（`MainVideoZh`）**：Demo：三個被拒絕的映像檔
- **畫面中文重點字卡**：改 1 個 byte：簽章檢查擋下 / 別人的金鑰：公鑰雜湊擋下；沒有標頭：第一項就擋下 / 完整測試在 Spike 和 RTL 各跑一次：42 項檢查全部 PASS / 拿掉簽章檢查，checker 會報 FAIL
- **畫面英文標題（`MainVideoEn`）**：Demo: Three Images Refused
- **畫面英文重點字卡**：One byte changed: stopped at the signature / Another key: stopped at the key hash. No header: stopped at the first check / Full test on Spike and the RTL: 42 of 42 checks pass / With the signature check removed, the checker reports FAIL
- **程式化動畫規格**：版面沿用 ch07_s05 的三欄（左：晶片的 OTP 與 5 個映像檔；中：7 個開機步驟；右：終端機），OTP 維持已燒錄、第 1 與第 2 列已標「執行 | Ran」。終端機的行同樣逐字取自 demo/captures/secure_boot_rtl.json，下緣固定顯示「真實輸出，節錄，播放速度經過調整 | Real output, excerpt, playback speed adjusted」。每次開機先清空終端機、步驟變暗、OTP 的鎖頭消失（重置會解鎖）。
① 「第三次」／"Third boot"：第 3 列加亮，映像檔圖示中一格變紅；出現 boots[2]（tampered）的 "rom: CVA6 secure boot ROM"、"rom: secure boot enabled"；「重置」「讀 OTP」亮。
② 「過了前兩項」／"passes the first two checks"：「標頭」「公鑰雜湊」依序亮綠；出現 "rom: public key matches the OTP, verifying the signature"。
③ 「算到簽章」／"signature check stops it"：「簽章」亮紅；出現 "rom: boot refused: signature does not verify"（紅）；第 3 列標「拒絕 | Refused　0x12」。
④ 「第四次」／"Fourth boot"：第 4 列加亮；出現 boots[3]（wrong_key）的 "rom: secure boot enabled"；「重置」「讀 OTP」「標頭」亮。
⑤ 「公鑰的雜湊和 OTP 不同」／"key's hash doesn't match"：出現 "rom: public key hash 16cd74edb72f0cc306e64298c55ce474d7e2e7908c8c372dfd12d11c8f74cc72"，與左欄 OTP 的雜湊之間出現 ≠；「公鑰雜湊」亮紅；接著 "rom: boot refused: public key hash differs from the OTP"（紅）；第 4 列標「拒絕　0x11」。
⑥ 「第五次」／"Fifth boot"：第 5 列加亮；出現 boots[4]（unsigned）的 "rom: secure boot enabled"；「重置」「讀 OTP」亮；接著「標頭」亮紅；出現 "rom: boot refused: no valid image header"（紅）；第 5 列標「拒絕　0x10」。
⑦ 「一條指令都沒有執行」／"Not one instruction"：第 3–5 列右側同時出現「映像檔執行 0 條 | 0 image instructions」；小字「在 Spike 的執行紀錄裡數的；RTL 逐條和 Spike 比對一致 | Counted in Spike's log; the RTL matched Spike instruction by instruction」。
⑧ 「checker」（中英相同）：終端機淡出，右欄換成三格小流程：映像檔＋OTP | Image + OTP →「checker 自己算出預期結果 | Checker derives the expected result」→「比對執行紀錄 | Compare with the run record」；下方 5 列各出現 PASS（這 5 次開機在擷取檔裡的 outcome、otp、tandem 全是 PASS），旁邊小字「完整測試：5 種情境 × Spike 與 RTL，42/42 PASS | Full test: 5 scenarios on Spike and the RTL, 42/42 PASS」。這一格不是終端機輸出，不要畫成終端機的樣子。
⑨ 「拿掉」／"Take the signature check out"：中欄「簽章」被劃掉，第 3 列閃成「執行」，checker 標 FAIL；小字「植入的錯誤，不在這五次開機裡 | A deliberate bug, not one of these five boots」。

**【中文旁白】**  
接下來三次，都應該被拒絕。第三次，同一個映像檔，簽完之後改了一個 byte。公鑰還是原廠的，所以過了前兩項，算到簽章才被擋下。第四次，同樣的程式，換別人的金鑰來簽。簽章本身沒錯，但公鑰的雜湊和 OTP 不同，拒絕。第五次，沒有標頭，第一項就擋下。這三個映像檔，一條指令都沒有執行。判定的是 checker，不看程式印了什麼：它從映像檔和 OTP 算出預期結果，再比對執行紀錄。故意拿掉 ROM 的簽章檢查，checker 就報 FAIL。

**【English Narration】**  
The next three should all be refused. Third boot: the same image, with one byte changed after signing. The key is still the vendor's, so it passes the first two checks, but the signature check stops it. Fourth boot: the same program, signed with someone else's key. The signature itself is fine, but the key's hash doesn't match the OTP. Refused. Fifth boot: no header. Refused at the first check. Not one instruction from those three images ran. A checker decides that, not what the program prints. It works out the expected result from the image and the OTP, then compares it with the execution log. Take the signature check out of the ROM, and the checker reports a failure.

---

### `ch07_s07` — What This Demo Does Not Protect Against (`diagram` · ZH ~43.2s / EN ~55.8s)

- **畫面中文標題（`MainVideoZh`）**：這個示範防不住什麼
- **畫面中文重點字卡**：檢查之後記憶體被改：映像檔在 DRAM 原地驗證，只驗一次 / 換回簽章正確的舊版：沒有版本號可以比 / JTAG：沒有身分驗證 / 以上從程式碼和文件看出來，示範沒有測；也不是完整的清單
- **畫面英文標題（`MainVideoEn`）**：What This Demo Does Not Protect Against
- **畫面英文重點字卡**：Memory changed after the check: verified in place in DRAM, checked only once / An older signed image: no version number to compare / JTAG: no authentication / Read from the code and documents, not tested in this demo; not a complete list
- **程式化動畫規格**：三張橫向卡片由上到下依序出現，每張左邊是小圖、右邊是一句原因；右上角全程標「這個示範沒有測 | Not tested in this demo」。
① 「記憶體又被改掉」／"memory that changes after the check"：第一張卡。時間軸：驗證 | Verify → 跳過去 | Jump → 執行中 | Running，下方是同一塊 DRAM 裡的映像檔；驗證時打勾，之後（跳轉前後各示範一次）其中一格變紅，勾仍然在。說到「不會再檢查」／"never checks again" 時出現原因：「只驗一次；PMP 只鎖了 boot ROM 和 OTP，沒有鎖 DRAM | Checked once; the PMP locks cover the boot ROM and the OTP, not DRAM」。小字：rom.c。
② 「換回舊版」／"an old version"：第二張卡。兩個映像檔「新版 | New」「舊版，有已知漏洞 | Old, known bug」都帶原廠簽章，都通過三項檢查。說到「沒有版本號」／"no version number" 時，OTP 展開成兩格：啟用位元 | Enable bit、公鑰雜湊 | Key hash，旁邊一格虛線空格標「版本號：沒有 | Version: none」；標頭旁也標「標頭也沒有版本號 | None in the header either」。小字：sb_platform.h。
③ 「JTAG」（中英相同）：第三張卡。JTAG 接頭直接連到 CPU 與匯流排，中間沒有鎖；原因：「沒有身分驗證；產品要另外關閉或限制 | No authentication; a product must disable or restrict it」。
④ 「它防的是什麼」／"against what"：三張卡縮到右側，左側出現一個框，框內「防得住 | Covered」：檢查之前映像檔被改、別人的金鑰、沒有標頭 | Image changed before the check, another key, no header；框外「防不住 | Not covered」：上面三項，下方小字「不是完整的清單 | Not a complete list」。框線加亮，表示邊界 | Boundary。

**【中文旁白】**  
那它防不住什麼？至少有三點，是從程式碼和文件看出來的，示範沒有測。第一，檢查之後，記憶體又被改掉。boot ROM 直接在 DRAM 裡驗證映像檔，驗完就跳過去執行，不會再檢查。執行前或執行中有人改了內容，它不會知道。第二，換回舊版。舊版就算有漏洞，原廠的簽章還是對的；OTP 只有啟用位元和公鑰雜湊，沒有版本號，分不出新舊。第三，除錯用的 JTAG 介面沒有身分驗證，接得上的人就能控制 CPU。所以聽到「安全」，要接著問：它防的是什麼，不防什麼？

**【English Narration】**  
So what doesn't this demo protect against? At least three things, taken from the code and the documents; the demo doesn't test them. First, memory that changes after the check. The ROM verifies the image where it sits in DRAM, jumps to it, and never checks again. If someone changes that memory before the program starts, or while it's running, the ROM won't know. Second, an old version. It may have a known bug, but its signature is still valid. The OTP holds only an enable bit and a key hash, with no version number, so the ROM can't tell old from new. Third, JTAG, the debug interface, has no authentication. Anyone who can connect controls the CPU. So when someone calls a chip secure, ask: against what? Every security claim has a boundary.

---

## Chapter 8｜還差什麼，與五集總回顧（What Is Still Missing, and a Look Back）

### `ch08_s01` — What Still Stands Between This and Tape-Out (`diagram` · ZH ~35.6s / EN ~46.7s)

- **畫面中文標題（`MainVideoZh`）**：離 tape-out 還差什麼
- **畫面中文重點字卡**：placement、繞線、時脈樹、實際的 SRAM / 可測試性設計（DFT）、跨時脈域分析（CDC） / netlist 與 RTL 的等價性檢查、商用工具簽核 / 還沒有上 FPGA
- **畫面英文標題（`MainVideoEn`）**：What Still Stands Between This and Tape-Out
- **畫面英文重點字卡**：Placement, routing, clock tree, real SRAM / DFT, and clock domain crossing (CDC) analysis / RTL-to-netlist equivalence check and commercial sign-off / No FPGA run yet
- **程式化動畫規格**：檢查清單，左「已完成 | Done」：RTL、模擬與驗證 | Simulation and verification、合成 | Synthesis、pre-layout STA、功耗估算 | Power estimate，皆打勾。右「還沒做 | Not done」逐條跟著旁白出現，方框留空：實體設計 | Physical design（小字：不在本專案範圍 | Out of scope here）、真的 SRAM | Real SRAM macros、DFT、CDC、LEC、商用簽核 | Commercial sign-off、FPGA。說到 DFT 時旁邊小圖：一排 flip-flop 串成一條鏈；說到 CDC 時小圖：jtag clk 與 core clk 兩個波形，中間一條訊號跨過去。

**【中文旁白】**  
離 tape-out 還差多遠？照專案自己的清單，placement、繞線和時脈樹不在範圍內；SRAM 也要換成真的。可測試性設計，簡稱 DFT，還沒有加，它是讓工廠測出製造缺陷的電路。跨時脈域分析，簡稱 CDC，還沒有做：JTAG 和系統用不同的時脈，訊號跨過去可能出錯，現在的模擬看不到。netlist 和 RTL 的功能是不是相同，也還沒有用工具證明。FPGA 也還沒上。最後，還要用商用工具和真實製程做簽核。

**【English Narration】**  
So how far is this CPU from tape-out? By the project's own list, placement, routing, and the clock tree are out of scope, and the SRAM has to be replaced with the real thing. Design for test, or DFT, hasn't been added. That's the circuitry that lets production test find manufacturing defects. Clock domain crossing analysis, or CDC, hasn't been done. JTAG and the system run on different clocks. A signal crossing between them can go wrong, and the current simulations can't see it. No tool has proven that the netlist matches the RTL. Nothing has run on an FPGA. And it still needs sign-off with commercial tools and a real process.

---

### `ch08_s02` — Five Episodes, One Load Instruction (`diagram` · ZH ~39.5s / EN ~52.5s)

- **畫面中文標題（`MainVideoZh`）**：五集，一條 load 指令
- **畫面中文重點字卡**：第 1 集：對調兩條指令，5 → 4 個週期 / 第 2、3 集：換 cache line 多 15 個週期，用 4 個 beat 搬回來 / 第 4 集：1,365 條一致；第 5 集：核心最慢的路徑
- **畫面英文標題（`MainVideoEn`）**：Five Episodes, One Load Instruction
- **畫面英文重點字卡**：Ep1: swap two instructions, 5 → 4 cycles / Ep2 and Ep3: 15 extra cycles per new cache line, refilled in 4 beats / Ep4: 1,365 instructions match. Ep5: the core's slowest path
- **程式化動畫規格**：中央固定顯示 ld a5,0(a4)。五張卡片圍繞它，依旁白順序出現並連線：① 第 1 集：迷你時間軸，一圈 5 → 4 週期。② 第 2 集：一條 64 byte line 分 8 格，標「每 8 圈 +15 週期 | +15 cycles every 8 iterations」。③ 第 3 集：4 個 beat 的方塊，每個 128 bit，標 4 × 16 byte = 64 byte。④ 第 4 集：RTL 與 Spike 兩欄對齊，標 1,365 條一致 | 1,365 match。⑤ 第 5 集：縮小的關鍵路徑長條，標 1,364 ps。說到最後一句時五張卡同時亮起。

**【中文旁白】**  
回頭看這條 ld。第 1 集，它走過 6 級 pipeline，把 add 往後挪一條，一圈從 5 個週期變成 4 個。第 2 集，第一次讀陣列時，每 8 圈換一條 cache line，多花 15 個週期，也認識了 TLB 和 PMP。第 3 集，miss 的請求經過 AXI，用 4 個 beat 搬回一條 line。第 4 集，它和參考模型逐條比對，1,365 條全部一致。這一集，它交回結果的路徑是核心裡最慢的；硬把它切開，程式反而變慢。同一條指令，我們從 C 程式一路追到邏輯閘。

**【English Narration】**  
Let's look back at this one load. In Episode 1 it went through six pipeline stages, and moving the add one slot later took each iteration from 5 cycles to 4. In Episode 2, on the first pass through the array, a new cache line every 8 iterations cost 15 extra cycles, and we met the TLB and the PMP. In Episode 3 the miss went out over AXI, and the line came back in 4 beats. In Episode 4 we compared the run with the reference model, and all 1,365 instructions matched. In this episode, its return path was the slowest in the core, and cutting it in two made the program slower. We've followed one instruction from C code down to logic gates.

---

### `ch08_s03` — Three Habits to Take with You (`diagram` · ZH ~39.0s / EN ~47.5s)

- **畫面中文標題（`MainVideoZh`）**：記住三個習慣
- **畫面中文重點字卡**：執行時間＝週期數 × 週期長度，兩邊都要量 / PASS 要有意義，測試得抓得到錯 / 看到數字先問：什麼製程、哪個 corner、跑什麼程式？ / CVA6 是 Eclipse Foundation AISBL 的商標；本影片未經 Eclipse Foundation 或 OpenHW 背書
- **畫面英文標題（`MainVideoEn`）**：Three Habits to Take with You
- **畫面英文重點字卡**：Execution time = cycles × period: measure both / A PASS counts only if the test can catch a bug / For any number, ask: which process, which corner, which program? / CVA6 is a trademark of Eclipse Foundation AISBL; this video is not endorsed by the Eclipse Foundation or OpenHW
- **程式化動畫規格**：左側 40% 依序出現三條習慣，每條配一個小圖示：① 乘號與兩個方塊；② 一隻被放大鏡照到的蟲；③ 問號與數字。說到「自己動手」時，右側出現一列工具名稱卡：Verilator（模擬 | Simulation）、Yosys（合成 | Synthesis）、OpenSTA（時序 | Timing）。說到商標那句時，畫面底部出現聲明字卡，停留至少 4 秒：「CVA6 是 Eclipse Foundation AISBL 的商標；本影片未經 Eclipse Foundation 或 OpenHW 背書 | CVA6 is a trademark of Eclipse Foundation AISBL; this video is not endorsed by the Eclipse Foundation or OpenHW」最後淡出到系列名稱與品牌標誌。

**【中文旁白】**  
五集到這裡結束，請記得三件事。第一，執行時間是週期數乘上週期長度，兩邊都要量。第二，測試通過時，先問它抓不抓得到錯。第三，看到數字，先問條件：什麼製程、哪個 corner、跑什麼程式。接下來，換你自己動手。CVA6 的原始碼是公開的，模擬用的 Verilator、合成用的 Yosys、時序分析用的 OpenSTA，也都開源。從那條 ld 開始，挑一個 module 讀下去。最後說明，CVA6 是 Eclipse Foundation 的商標，這個系列沒有經過 Eclipse Foundation 或 OpenHW 的背書。謝謝收看。

**【English Narration】**  
That's all five episodes. Remember three things. First, execution time is the number of cycles times the length of a cycle, so measure both. Second, when a test passes, ask whether it could have caught a bug. Third, when you see a number, ask about the conditions: which process, which corner, which program. Now it's your turn. The CVA6 source code is public, and the tools are open source too: Verilator for simulation, Yosys for synthesis, and OpenSTA for timing. Start from that one load, pick a module, and keep reading. CVA6 is a trademark of the Eclipse Foundation, and this series is not endorsed by the Eclipse Foundation or OpenHW. Thanks for watching.

---
