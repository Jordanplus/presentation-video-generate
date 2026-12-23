# 中英雙語口述腳本審稿版（Bilingual Script Review）

> 本文件由 `validate_script.py` 依據 `scripts/script.json` 自動生成，供審閱技術內容、口述語氣與中英切換對齊狀況使用。

- **中文片名**：從一條 load 指令讀懂 64 位元 RISC-V 處理器 CVA6（第 4 集）：怎麼知道它是對的
- **英文片名**：Reading the CVA6 RISC-V Processor Through One Load, Episode 4: How Do We Know It Is Right?
- **品牌識別**：角落浮水印 `assets/brand/arvinsa-logo-reverse.png`（公開教學版，已通過機密字詞與禁用技術詞審查）
- **語音設定**：中文男聲 `en-US-BrianMultilingualNeural` ／ 英文男聲 `en-US-BrianMultilingualNeural`
- **分鏡總數**：8 章、共 30 幕
- **預估總時長**：中文約 `20:19`、英文約 `24:46`；兩種語言各自成片

## 章節時長總覽

| 章節 | 標題 | 幕數 | 中文預估 | 英文預估 |
| :--- | :--- | :---: | :---: | :---: |
| Ch 1 | 答案對，不等於 CPU 對（A Right Answer Is Not a Right CPU） | 3 | 02:01 | 02:18 |
| Ch 2 | 和參考模型逐條比對（Comparing Against a Reference Model） | 6 | 03:54 | 04:48 |
| Ch 3 | 現成的指令集測試（Ready-Made ISA Tests） | 3 | 02:01 | 02:29 |
| Ch 4 | 隨機測試，和一次真實的 FAIL（Random Tests, and One Real FAIL） | 4 | 02:40 | 03:12 |
| Ch 5 | Coverage：測試走過了哪些地方（Coverage: Where Have the Tests Been?） | 4 | 02:34 | 03:17 |
| Ch 6 | Formal：不跑測試，直接證明（Formal: Proof Without Running Tests） | 4 | 03:00 | 03:30 |
| Ch 7 | 誰來檢查 checker？（Who Checks the Checkers?） | 3 | 01:59 | 02:26 |
| Ch 8 | 和 Spike 同步開 Linux，以及還沒做的事（Booting Linux in Lockstep, and What Is Left） | 3 | 02:11 | 02:46 |

---

## Chapter 1｜答案對，不等於 CPU 對（A Right Answer Is Not a Right CPU）

### `ch01_s01` — The Program Got the Right Answer. Is the CPU Right? (`diagram` · ZH ~39.3s / EN ~44.2s)

- **畫面中文標題（`MainVideoZh`）**：程式算對了，CPU 就對了嗎？
- **畫面中文重點字卡**：前三集：一條 load 走過 pipeline、cache、匯流排 / 這一集：怎麼知道設計是對的？ / 驗證：在晶片製造之前，把設計的錯誤找出來
- **畫面英文標題（`MainVideoEn`）**：The Program Got the Right Answer. Is the CPU Right?
- **畫面英文重點字卡**：Ep. 1-3: one load through the pipeline, cache and bus / This episode: how do we know the design is correct? / Verification: find design errors before the chip is made
- **程式化動畫規格**：Left 40%: episode title card 'Ep. 4 / 第 4 集  怎麼知道它是對的：驗證 (How Do We Know It Is Right?)'. Right: a result card with '1 + 2 + … + 64 = 2080' (a caption: the program checks this sum but does not print it) and the program's real output line, a green 'PASS', appearing with [ZH「印出 PASS」 | EN "prints PASS"]. Then an arrow from the panel to a box 'CVA6 沒有錯？ / Is CVA6 correct?' with a large question mark, with [ZH「所以這顆 CPU 是對的嗎」 | EN "So is this CPU correct"]. Last, a three-box timeline 'RTL 設計 / RTL design' -> '驗證 / Verification' (highlighted) -> '製造晶片 / Fabrication', with [ZH「驗證」 | EN "verification"]; no other text.

**【中文旁白】**  
前三集，我們跟著一條 load 指令，走過 pipeline、cache、位址轉換和匯流排。那支把 1 加到 64 的程式，每次都算出正確答案 2,080，也印出 PASS。所以這顆 CPU 是對的嗎？這一集要回答的，就是這個問題。做晶片的人把這件事叫做驗證，英文是 verification：在晶片製造出來之前，用各種方法找出設計裡的錯誤。軟體有錯，可以更新；晶片做好之後才發現電路錯了，通常得改設計、重做一批。所以要在製造之前，盡量把錯誤找完。

**【English Narration】**  
Over the last three episodes we followed one load instruction through the pipeline, the cache, address translation, and the bus. Our little program, which adds up the numbers from 1 to 64, gets 2,080 every time and prints PASS. So is this CPU correct? That is the question for this episode. Chip designers call this work verification: finding the errors in a design before the chip is made. You can patch software after it ships. If a finished chip has a bug in its circuits, you usually have to fix the design and build new silicon. So the errors need to be found before fabrication.

---

### `ch01_s02` — One Program Touches 26 of 192 Instructions (`diagram` · ZH ~44.4s / EN ~50.4s)

- **畫面中文標題（`MainVideoZh`）**：一支程式，只碰到 192 種指令裡的 26 種
- **畫面中文重點字卡**：不印字的版本：1,365 條，只有 26 種 / 這顆 CPU 支援 192 種 / 沒用到的指令有錯，這支程式看不出來
- **畫面英文標題（`MainVideoEn`）**：One Program Touches 26 of 192 Instructions
- **畫面英文重點字卡**：Quiet version: 1,365 instructions, only 26 different ones / Supported by this CPU: 192 / A bug in an unused instruction stays invisible
- **程式化動畫規格**：A 16 x 12 grid of 192 small squares, caption '這顆 CPU 支援的 192 種指令 / 192 instructions this CPU supports', all grey. 26 squares turn cyan, label '這支程式用到 26 種 / used by our program: 26', with [ZH「只有 26 種」 | EN "only 26 different ones"]. Four of the cyan squares carry the names c.ld, c.add, c.addi, bne. With [ZH「一次也沒碰到」 | EN "never touches"] the 166 grey squares get the label '166 種沒碰到 / 166 never executed'. With [ZH「max 指令」 | EN "max instruction"] one grey square turns amber with the name 'max' and a callout: 'max(-1, 1): 正確 / correct = 1,  有錯 / buggy = -1'. With [ZH「照樣算出 2,080」 | EN "still gets 2,080"] a result chip 'sum = 2080' with a green tick appears beside the grid, with no arrow to the amber square. Footnote: '指令種類依 dv/isa_cov/isa.py，壓縮指令分開算 / counted with dv/isa_cov/isa.py, compressed forms listed separately'.

**【中文旁白】**  
回到剛才的問題：答案算對了，CPU 就是對的嗎？先看這支程式到底用到多少東西。拿掉印字的部分，它總共執行 1,365 條指令，可是只有 26 種。這顆 CPU 支援的指令有 192 種，其餘 166 種，它一次也沒碰到。假設設計裡有一個錯誤：從兩個有號數裡挑出較大者的 max 指令，把負 1 當成一個很大的正數。我們的程式沒有用到 max，所以照樣算出 2,080。答案正確，最多只說明：這支程式走過的路徑，沒有出過影響答案的錯。沒走過的地方，它什麼都沒有告訴你。

**【English Narration】**  
Back to our question: the answer is right, so is the CPU correct? Let's start with how much of the CPU this program uses. Without its printing code, it executes 1,365 instructions, but only 26 different ones. This CPU supports 192, so there are 166 the program never touches. Now suppose the design has a bug. The max instruction, which picks the larger of two signed numbers, treats minus one as a huge positive number. Our program has no max in it, so it still gets 2,080. At most, a correct answer tells you that on the paths this program took, nothing went wrong that changed the result. About the paths it did not take, it tells you nothing.

---

### `ch01_s03` — Verification Has to Answer Three Questions (`diagram` · ZH ~37.3s / EN ~43.3s)

- **畫面中文標題（`MainVideoZh`）**：驗證要回答的三個問題
- **畫面中文重點字卡**：什麼才算對？ / 測過了哪些情況？ / 設計真的錯了，檢查抓得到嗎？
- **畫面英文標題（`MainVideoEn`）**：Verification Has to Answer Three Questions
- **畫面英文重點字卡**：What counts as correct? / Which situations have been tested? / If the design is wrong, will our checks notice?
- **程式化動畫規格**：Three wide cards stacked vertically, each appearing with its question. Card 1 '1 什麼才算對？ / What is correct?' with [ZH「什麼才算對」 | EN "what counts as correct"]; card 2 '2 測過了哪些情況？ / What has been tested?' with [ZH「測過了哪些情況」 | EN "which situations have been tested"]; card 3 '3 檢查抓得到錯嗎？ / Would a check notice?' with [ZH「抓得到嗎」 | EN "would our checks notice"]. Then chips slide to the right side of the cards. To card 1: '參考模型 / Reference model' (Ch 2). To card 2: '現成的測試 / Ready-made tests' (Ch 3), '隨機測試 / Random tests' (Ch 4), 'Coverage' (Ch 5), 'Formal' (Ch 6). To card 3: '故意改壞 / Break it on purpose' (Ch 7). Each chip appears with its name in the narration, starting at [ZH「參考模型」 | EN "reference model"].

**【中文旁白】**  
所以驗證要回答三個問題。第一，什麼才算對？要有一份獨立的標準答案可以比。第二，測過了哪些情況？要量得出來，才知道還缺什麼。第三，如果設計真的錯了，我們的檢查抓得到嗎？這一集就照這個順序走。先和一個參考模型逐條比對；再看現成的測試和隨機測試；接著談 coverage，也就是量出測試走過了哪些地方；然後是 formal，用數學證明。最後，我們故意把設計改壞，看檢查會不會報錯。

**【English Narration】**  
So verification has to answer three questions. First, what counts as correct? We need an independent answer to compare against. Second, which situations have been tested? We have to measure that, or we won't know what is missing. Third, if the design really is wrong, would our checks notice? We will take them in that order. We start by comparing against a reference model, one instruction at a time. Next come ready-made tests and random tests. Then coverage, which measures where the tests have been, and formal, which uses mathematical proof. Finally, we break the design on purpose and see whether the checks complain.

---

## Chapter 2｜和參考模型逐條比對（Comparing Against a Reference Model）

### `ch02_s01` — The Reference Model: The Spec as a Program (`diagram` · ZH ~43.7s / EN ~46.2s)

- **畫面中文標題（`MainVideoZh`）**：參考模型：把規格寫成一支程式
- **畫面中文重點字卡**：指令集規格：每條指令做完後該是什麼結果 / Spike：照規格執行的模擬器，一次一條 / 沒有 pipeline、cache：只看結果，不看快慢
- **畫面英文標題（`MainVideoEn`）**：The Reference Model: The Spec as a Program
- **畫面英文重點字卡**：The ISA spec says what each instruction must do / Spike: a simulator that executes the spec, one instruction at a time / No pipeline, no cache: right results, no real timing
- **程式化動畫規格**：Top centre: a document icon 'RISC-V 指令集規格 / RISC-V ISA specification', with [ZH「公開的指令集規格」 | EN "public specification"]. Two arrows go down. Left arrow to box 'Spike（參考模型，軟體） / Spike (reference model, software)', with [ZH「叫 Spike」 | EN "called Spike"]; inside it a single box '一次執行一條 / one instruction at a time'. Right arrow to box 'CVA6 RTL（在模擬器 Verilator 上執行） / CVA6 RTL (simulated with Verilator)' containing six small stage boxes and a 'cache' box. With [ZH「同一支程式」 | EN "Take one program"] a file icon '同一支程式 / same program' feeds both boxes; each outputs a list '每條指令的結果 / result of every instruction', and the two lists meet in a circle '比對 / compare'.

**【中文旁白】**  
第一個問題：什麼才算對？RISC-V 有一份公開的指令集規格，寫明每條指令做完之後，暫存器和記憶體該變成什麼樣子。把這份規格寫成一支軟體，就是參考模型。這個系列介紹的專案，在開源的 CVA6 上修正錯誤、再做驗證，它用的參考模型叫 Spike。它一次執行一條指令，不模擬 pipeline，也不模擬 cache，所以它不能告訴你程式跑多快，只能告訴你每條指令的結果應該是什麼。做法是：同一支程式，在 Spike 上跑一次，在 CVA6 的 RTL 模擬上也跑一次，再把兩邊拿來比。

**【English Narration】**  
First question: what counts as correct? RISC-V has a public specification. It says what the registers and memory must look like after each instruction. Write that specification as a piece of software, and you have a reference model. The project we follow in this series, which adds bug fixes and verification to the open-source CVA6, uses one called Spike. It executes one instruction at a time and models neither the pipeline nor the cache. So it can't tell you how fast a program runs, only what each instruction should produce. Take one program, run it on Spike, run it again on a simulation of the CVA6 RTL, and compare the two.

---

### `ch02_s02` — Compare Every Instruction, Not Just the Answer (`diagram` · ZH ~35.6s / EN ~46.2s)

- **畫面中文標題（`MainVideoZh`）**：不只比答案，每一條都比
- **畫面中文重點字卡**：每提交一條指令，就記一行 / 比對：指令位址、指令、寫哪個暫存器、值、記憶體位址 / 第一圈的 ld：兩邊都把 1 寫進 a5
- **畫面英文標題（`MainVideoEn`）**：Compare Every Instruction, Not Just the Answer
- **畫面英文重點字卡**：One record per committed instruction / Compared: address, instruction, register written, value, memory address / First ld: both sides read element 0 and write 1 to a5
- **程式化動畫規格**：Two log lines, one above the other, in monospace. Upper, label 'CVA6 RTL': 'pc 0x100000700  insn 631c  x15 = 0x1  mem 0x100001000'. Lower, label 'Spike': the same fields and values. The upper line appears with [ZH「就記下一行」 | EN "writes one line"], the lower one with [ZH「Spike 也記」 | EN "Spike logs"]. Above the columns the headings '指令位址 / instruction address', '指令 / instruction', '寫入的暫存器與值 / register written and value', '記憶體位址 / memory address', each lighting up when named. With [ZH「第一圈的 ld」 | EN "first ld"] the label 'ld a5,0(a4)' appears (x15 is a5), then a green tick between the two lines in each column with [ZH「就算一致」 | EN "a match"]. Left margin: small box 'testbench' around a box 'CVA6', arrow out to the upper line, with [ZH「testbench」 | EN "testbench"].

**【中文旁白】**  
只比最後的答案不夠：中間錯了，也可能剛好沒影響到答案。所以要逐條比。CVA6 外面包著一層測試環境，叫做 testbench，負責餵程式、看結果。CVA6 每提交一條指令，testbench 就記下一行：這條指令的位址、指令本身、寫了哪個暫存器、寫進什麼值、存取哪個記憶體位址。Spike 也記同樣的東西。以第一圈的 ld 為例，兩邊都從陣列的開頭讀，都把 1 寫進 a5。這一條就算一致，再比下一條。

**【English Narration】**  
Comparing only the final answer is not enough. Something can go wrong along the way and happen not to change the result. So we compare every instruction. Around CVA6 sits a test environment called the testbench, which feeds in the program and watches what comes out. Each time CVA6 commits an instruction, the testbench writes one line: the instruction's address, the instruction itself, which register it wrote, the value, and the memory address it used. Spike logs the same things. Take the first ld of our loop. Both sides read the start of the array, and both write 1 into a5. That is a match, so on to the next one.

---

### `ch02_s03` — 1,365 Match, and 16 Values Were Not Compared (`diagram` · ZH ~39.0s / EN ~46.2s)

- **畫面中文標題（`MainVideoZh`）**：1,365 條一致，但有 16 個值沒有比
- **畫面中文重點字卡**：不印字的版本：1,365 條全部一致 / 跳過：16 個讀計數器的值，本來就不必相同 / 紀錄裡沒有：寫進控制暫存器的值
- **畫面英文標題（`MainVideoEn`）**：1,365 Match, and 16 Values Were Not Compared
- **畫面英文重點字卡**：Quiet version of our program: 1,365 of 1,365 match / Skipped: 16 counter values, not expected to agree / Not in the log: values written to control registers
- **程式化動畫規格**：Terminal panel with the real tool output, four lines: '"status": "match"', '"compared": 1365', '"value_skips": 16', '"csr_writes_unchecked": 4'. Line 1 and 2 light up with [ZH「1,365 條全部一致」 | EN "all 1,365 instructions match"]; line 3 with [ZH「16 個值沒有比」 | EN "16 values were skipped"]; line 4 with [ZH「控制暫存器」 | EN "control registers"]. Next to line 3 a small table '讀計數器：週期 8 次、D-cache miss 8 次 / counter reads: 8 of cycles, 8 of D-cache misses': row 'CVA6 RTL' = '真正發生的次數 / what really happened', row 'Spike' = '沒有 pipeline 和 cache 可以數 / no pipeline or cache to count from', with [ZH「RTL 數的是」 | EN "the RTL counts"].

**【中文旁白】**  
拿我們的程式去比。這裡用的是不印字的版本，結果是 1,365 條全部一致。不過有 16 個值沒有比。程式會讀兩個計數器：時脈週期，還有 D-cache miss 的次數。RTL 數的是真正發生的，Spike 沒有 pipeline，也沒有 cache，數不出來。所以兩邊的數字對不上，誰都沒有錯。比對程式跳過這種值，但會記下跳過了幾個。另外，寫進控制暫存器的值，不在 testbench 的紀錄裡，所以也沒比到。看驗證結果，要問比了多少，也要問哪些沒有比。

**【English Narration】**  
Now our own program, in the version that prints nothing. The result: all 1,365 instructions match. But 16 values were skipped. The program reads two counters: clock cycles and D-cache misses. There, the RTL counts what really happens, while Spike has no pipeline and no cache to count from. So the numbers do not agree, and neither side is wrong. The comparison tool skips those values and records how many it skipped. There is another gap. Values written to control registers are not in the testbench's log, so they were not compared either. When you read a verification result, ask how much was compared, and also ask what was not.

---

### `ch02_s04` — The Printing Version Fails at Event 545 (`diagram` · ZH ~40.2s / EN ~50.8s)

- **畫面中文標題（`MainVideoZh`）**：會印字的版本，停在第 545 個事件
- **畫面中文重點字卡**：報告：兩邊的指令位址不同 / 打開紀錄：Spike 那一行前面黏了一個 R / 比對程式讀不懂這一行，就漏掉了
- **畫面英文標題（`MainVideoEn`）**：The Printing Version Fails at Event 545
- **畫面英文重點字卡**：Reported: the two instruction addresses differ / The log: Spike's line starts with a stray letter R / The comparison tool could not read that line and lost it
- **程式化動畫規格**：Step 1, terminal in red with [ZH「第 545 個事件」 | EN "event 545"]: 'mismatch at 545: pc 0x100000424 != 0x100000428'. Step 2, two log excerpts. Label 'CVA6 RTL': '…424  sw a4,0(s6)   mem 0x10000000 = 0x52 (R)', with [ZH「把字母 R 寫進」 | EN "writes the letter R"]. Label 'Spike', three lines: 'core   0: 3 …422 (0xdfed)', 'Rcore   0: 3 …424 (0x00eb2023) mem 0x10000000 0x00000052', 'core   0: 3 …428 (0x842a)'. With [ZH「黏在那一行的最前面」 | EN "stuck to the front of that line"] the leading 'R' of the second line turns amber and grows; with [ZH「就漏掉了」 | EN "dropped it"] that whole line is struck through and the RTL line 424 is linked by a red arrow to Spike's 428. Small note: '事件從 0 開始數 / events are counted from 0'.

**【中文旁白】**  
那會印字的版本呢？一行紀錄算一個事件，比對停在第 545 個事件，說兩邊的指令位址不同。是 CPU 跳錯地方了嗎？先看紀錄。RTL 這一行，是把字母 R 寫進 UART，也就是把文字一個一個送出去的序列埠。Spike 其實也執行了同一條指令。只是 Spike 把程式要印的字，也印在同一份紀錄裡，於是字母 R 就黏在那一行的最前面。比對程式認不得這一行，就漏掉了。這次 FAIL，錯的不是 CPU，也不是 Spike，而是我們收集紀錄的方式。

**【English Narration】**  
What about the version that prints? Each log line is one event, and the comparison stops at event 545, saying the two instruction addresses differ. Did the CPU jump to the wrong place? Look at the log first. In the RTL's log, this instruction writes the letter R to the UART, the serial port that sends text out one character at a time. Spike did execute the same instruction. But Spike also prints the program's output into that same log, so the letter R got stuck to the front of that line. The comparison tool didn't recognize the line and dropped it. So this failure was not the CPU's fault, and not Spike's either. It was the way we collected the log.

---

### `ch02_s05` — Clean the Log, and It Stops at 551: Both Are Right (`diagram` · ZH ~36.8s / EN ~47.1s)

- **畫面中文標題（`MainVideoZh`）**：去掉黏上的字再比，停在第 551 個事件：兩邊都對
- **畫面中文重點字卡**：第 551 個事件：讀到的 UART 狀態不同 / 印 176 個字元：RTL 讀狀態 1,410 次，Spike 176 次 / 程式走哪條路，取決於裝置有多快
- **畫面英文標題（`MainVideoEn`）**：Clean the Log, and It Stops at 551: Both Are Right
- **畫面英文重點字卡**：Event 551: the UART status read differs / 176 characters: RTL reads the status 1,410 times, Spike 176 / The program's path depends on how fast the device is
- **程式化動畫規格**：Top: terminal line 'mismatch at 551: register write x15=0x20 != x15=0x60', with [ZH「第 551 個事件」 | EN "event 551"]. Middle: C code box, two lines: 'while (!(UART_LSR & UART_LSR_THRE)) ;   // 等到可以送 / wait until ready' and 'UART_THR = c;   // 送一個字元 / send one character', with [ZH「一直讀狀態」 | EN "keeps reading the status"]. Bottom: two timelines for one character. 'CVA6 RTL': a long bar '送出中 / sending' with a row of 8 to 9 small ticks '讀狀態 / read status' under it; 'Spike': one tick followed at once by the next character. Right end: counters '1,410' and '176' (status reads for 176 characters), with [ZH「RTL 讀了 1,410 次」 | EN "the RTL reads it 1,410 times"]. Footnote: '次數只算 printf 迴圈，本專案實測 / printf loop only, measured for this tutorial'.

**【中文旁白】**  
把黏上去的字拿掉，再比一次。這次停在第 551 個事件：程式讀 UART 的狀態，兩邊讀到的值不同。RTL 裡的 UART，送出一個字元真的要花時間；Spike 的 UART，一寫就算送完。程式會一直讀狀態，等到可以送下一個字元。所以同樣印 176 個字元，RTL 讀了 1,410 次狀態，Spike 只讀 176 次。兩邊都沒有違反規格，只是這支程式走哪條路，取決於裝置有多快。所以逐條比對時，我們改用不印字的版本。

**【English Narration】**  
Take the stray characters off and compare again. This time it stops at event 551. The program reads the UART's status, and the two sides get different values. In the RTL, sending a character really takes time. In Spike, a character counts as sent the moment you write it. The program keeps reading the status until it can send the next character. So for the same 176 characters, the RTL reads it 1,410 times and Spike reads it 176 times. Neither side breaks the specification. The path this program takes simply depends on how fast the device is. That is why we use the quiet version when we compare instruction by instruction.

---

### `ch02_s06` — A FAIL Has Four Possible Causes (`diagram` · ZH ~38.3s / EN ~50.8s)

- **畫面中文標題（`MainVideoZh`）**：比對 FAIL，有四種可能
- **畫面中文重點字卡**：RTL 錯了：我們要抓的 / 參考模型錯了：Spike 本身有 13 個錯誤，修了 10 個 / 測試環境或工具錯了：第 545 個事件 / 兩邊都對：第 551 個事件
- **畫面英文標題（`MainVideoEn`）**：A FAIL Has Four Possible Causes
- **畫面英文重點字卡**：RTL is wrong: the case we are looking for / Reference model is wrong: 13 errors in Spike itself, 10 fixed / Testbench or tool is wrong: event 545 / Both are right: event 551
- **程式化動畫規格**：Centre: red box 'FAIL：兩邊不一致 / the two sides differ'. Four arrows to four boxes, one per sentence: 'RTL 錯了 / RTL is wrong' (highlighted as the target) with [ZH「RTL 錯了」 | EN "the RTL is wrong"]; '參考模型錯了 / Reference model is wrong' with the numbers '13 個模型錯誤：修 10、避開 3 / 13 model errors: 10 fixed, 3 avoided' and small '另外 13 個是建置、執行環境，或模型沒有這個平台的裝置 / the other 13: build, run environment, platform parts Spike lacks', with [ZH「26 個問題」 | EN "26 problems"]; '測試環境或工具錯了 / Testbench or tool is wrong' with tag '#545'; '兩邊都對 / Both are right' with tag '#551'. With [ZH「回到規格」 | EN "go back to the specification"] a document icon 'RISC-V 規格 / RISC-V spec' appears below with lines to all four boxes.

**【中文旁白】**  
所以比對 FAIL 的時候，有四種可能。第一，RTL 錯了，這是我們想抓的。第二，參考模型錯了：這個專案替 Spike 記了 26 個問題，其中 13 個是模型本身的錯誤，修好 10 個，剩下 3 個，寫測試時避開。第三，測試環境或工具錯了，像剛才黏在一起的字母。第四，兩邊都對，只是規格允許不同的結果，或是裝置的快慢不同。要回到規格，看它到底怎麼寫，才能判斷是哪一種。所以看到 FAIL，先找原因，不要急著改 RTL。

**【English Narration】**  
So when a comparison fails, there are four possible causes. One: the RTL is wrong, which is what we are hunting for. Two: the reference model is wrong. This project logged 26 problems with Spike, and 13 were errors in the model itself. It fixed ten of those and writes its tests to avoid the other three. Three: the testbench or a tool is wrong, like the letter stuck to the log line. Four: both sides are right, because the specification allows more than one result, or a device runs at a different speed. To tell which, you go back to the specification and read it. So when you see a FAIL, find the cause first. Don't rush to change the RTL.

---

## Chapter 3｜現成的指令集測試（Ready-Made ISA Tests）

### `ch03_s01` — riscv-tests: A Program That Checks Itself (`diagram` · ZH ~38.8s / EN ~48.3s)

- **畫面中文標題（`MainVideoZh`）**：riscv-tests：會自己檢查答案的程式
- **畫面中文重點字卡**：讀出已知的值，和正確答案比，不同就 fail / 共 256 支，包含專案自己寫的 / 每一支還要和 Spike 逐條比對
- **畫面英文標題（`MainVideoEn`）**：riscv-tests: A Program That Checks Itself
- **畫面英文重點字卡**：Load a known value, compare it with the expected one, else fail / 256 programs, including the project's own / Every one is also compared with Spike
- **程式化動畫規格**：Left: code box, file name 'riscv-tests/isa/rv64ui/ld.S', one line 'TEST_LD_OP( 2, ld, 0x00ff00ff00ff00ff, 0,  tdat );', with [ZH「以 ld 為例」 | EN "Take ld"]. Right, the three steps it expands to, as a flow: box '從 tdat 讀出值 / load from tdat' -> box '載入正確值 0x00ff00ff00ff00ff / load the expected value' -> diamond '相同？ / equal?' -> '下一題 / next test' or red 'fail' (code under the diamond: 'bne testreg, x7, fail;'), with [ZH「跳到 fail」 | EN "jumps to fail"]. Then a counter '256' with [ZH「256 支」 | EN "256 programs"]. Bottom strip, with [ZH「自我檢查看不出來」 | EN "the program cannot see that"]: a register file x0–x31 where 'x7 被多寫了 / x7 written by mistake' turns amber, with two verdicts: '自我檢查 / self-check: PASS' and '逐條比對 / compare with Spike: FAIL'. The strip carries the label '說明用的例子 / illustrative example'.

**【中文旁白】**  
有了標準答案，接下來要準備程式。riscv-tests 是一組公開的測試，多半一支針對一種指令。以 ld 為例：先在記憶體放好一個已知的值，用 ld 讀出來，再和寫在程式裡的正確值比，不一樣就跳到 fail。這叫自我檢查。這個專案跑 256 支，包含自己補寫的。每一支除了自我檢查，還要和 Spike 逐條比對。為什麼？假如某條指令多寫了一個不該寫的暫存器，而程式沒有去看它，自我檢查看不出來，逐條比對就看得到。

**【English Narration】**  
With a reference in hand, we need programs to run. riscv-tests is a public set of tests, most of them aimed at one kind of instruction each. Take ld. The test puts a known value in memory, loads it with ld, and compares it with the expected value written in the program. If they differ, it jumps to fail. That is called a self-checking test. This project runs 256 programs, including some it wrote itself. Each one is also compared with Spike, one instruction at a time. Why both? Suppose an instruction also writes a register it should not touch. If the test never looks at that register, the program cannot see that. The comparison can.

---

### `ch03_s02` — riscv-arch-test: Compare Signatures With a Second Model (`diagram` · ZH ~41.5s / EN ~50.4s)

- **畫面中文標題（`MainVideoZh`）**：riscv-arch-test：再請另一個模型核對
- **畫面中文重點字卡**：程式把結果依序存進記憶體：signature / Sail：RISC-V 官方模型，不同於 Spike / 177 支 × 2 種配置＝354 份，全部相同
- **畫面英文標題（`MainVideoEn`）**：riscv-arch-test: Compare Signatures With a Second Model
- **畫面英文重點字卡**：Each program stores its results in memory: the signature / Sail: RISC-V's official model, separate from Spike / 177 tests x 2 configurations = 354 signatures, all equal
- **程式化動畫規格**：Left: box '測試程式 / test program' with an arrow to a memory strip of 8 cells filling one by one, label 'signature', with [ZH「叫做 signature」 | EN "called the signature"]. Two copies of the strip: upper from 'CVA6 RTL', lower from 'Sail（官方模型） / Sail (official model)', with [ZH「另一個參考模型 Sail」 | EN "another reference model, Sail"]; an equals sign between them, label '一字不差 / identical'. Around the whole flow a thin frame labelled 'RISCOF', with [ZH「RISCOF」 | EN "RISCOF"]. Bottom: '177 支 × 2 種配置 = 354 份 signature，全部相同 / 177 tests x 2 configurations = 354 signatures, all identical', with [ZH「354 份」 | EN "354 signatures"]; small note '兩種配置：有、沒有協同處理器介面 / two configurations: with and without the coprocessor interface'.

**【中文旁白】**  
第二組是 riscv-arch-test，用來檢查設計是否符合 RISC-V 指令集。它的做法不同：程式把算出來的值，依序存進一塊記憶體，跑完再把這塊記憶體整個讀出來，叫做 signature。接著用 RISC-V 官方的參考模型跑同一支程式，兩份 signature 必須一字不差。多一份答案，就多一次核對。這個專案選了 177 支，在兩種配置上都跑，共 354 份，全部相同。兩種配置的差別，是有沒有協同處理器介面，也就是讓核心外接自訂運算電路的介面。負責執行和比對的工具，叫 RISCOF。

**【English Narration】**  
The second set is riscv-arch-test, which checks that a design follows the RISC-V instruction set. It works differently. The program stores each result into a block of memory, and at the end we read out the whole block. That block is called the signature. Then we run the same program on another reference model, Sail, and the two signatures must be identical. Sail is RISC-V's official model, so it gives us a second opinion. The project selected 177 tests and ran them on two configurations, with and without the coprocessor interface, which lets you attach your own custom circuits to the core. That makes 354 signatures, and all of them match. The tool that runs and compares them is called RISCOF.

---

### `ch03_s03` — What the Ready-Made Tests Leave Out (`diagram` · ZH ~40.5s / EN ~50.4s)

- **畫面中文標題（`MainVideoZh`）**：現成的測試，漏掉了什麼
- **畫面中文重點字卡**：riscv-arch-test 這一版沒有：PMP、Sv39、控制暫存器、幾個較新的擴充 / 一次只測一件事，而且是有人想到的事 / 剩下的是組合：miss＋等資料的 add＋中斷
- **畫面英文標題（`MainVideoEn`）**：What the Ready-Made Tests Leave Out
- **畫面英文重點字卡**：Not in this version of riscv-arch-test: PMP, Sv39, control registers, some newer extensions / Each test covers one thing somebody thought of / Combinations are left: miss + dependent add + interrupt
- **程式化動畫規格**：Left panel, with [ZH「都沒有對應的測試」 | EN "have no tests in it"]: a checklist headed '這個版本的 riscv-arch-test / riscv-arch-test, this version'. Ticked: 'I、M、A、C、B、Zifencei、部分例外 / some traps'. Empty boxes: 'PMP', 'Sv39 page table', '控制暫存器 / control registers (CSR)', 'Zicond、Zcb、Zicbom'. Right panel, with [ZH「同時發生」 | EN "at the same time"]: a cycle timeline with three overlapping bars 'ld：cache miss', 'add：等 ld 的結果 / add waits for ld', '中斷 / interrupt', the overlap shaded amber with the label '組合 / combination' and a question mark.

**【中文旁白】**  
全部 PASS，就夠了嗎？還不行。第一，riscv-arch-test 沒有涵蓋所有功能。在這個專案用的版本裡，PMP、Sv39 的 page table、控制暫存器，還有幾個較新的指令擴充，都沒有對應的測試，要靠 riscv-tests、自己寫的測試，和後面介紹的方法補上。第二，這類測試多半一次只檢查一件事，而且是有人事先想到的事。但是錯誤也可能藏在幾件事同時發生的時候：ld 剛好 cache miss，後面的 add 正等著它的結果，中斷又在這時候進來。這樣的組合太多，人寫不完。

**【English Narration】**  
Everything passes. Is that enough? Not yet. First, riscv-arch-test does not cover every feature. In the version this project uses, PMP, Sv39 page tables, the control registers, and a few newer instruction extensions have no tests in it. The project covers them with riscv-tests, with its own tests, and with the methods coming up next. Second, tests like these mostly check one thing at a time, and it is always something a person thought of. But a bug can also hide where several things happen at the same time. An ld misses in the cache, the add behind it is waiting for the data, and right then an interrupt arrives. There are too many combinations like that to write by hand.

---

## Chapter 4｜隨機測試，和一次真實的 FAIL（Random Tests, and One Real FAIL）

### `ch04_s01` — Let the Computer Write the Programs (`diagram` · ZH ~39.5s / EN ~48.8s)

- **畫面中文標題（`MainVideoZh`）**：寫不完，就讓電腦來寫
- **畫面中文重點字卡**：產生器隨機挑指令、暫存器、數值 / 程式裡沒有答案，由參考模型判斷 / 專挑容易出錯的：極端值、相依、例外、中斷
- **畫面英文標題（`MainVideoEn`）**：Let the Computer Write the Programs
- **畫面英文重點字卡**：Generator picks instructions, registers and values at random / No expected answer inside: the reference model judges / Aimed at trouble: edge values, dependences, exceptions, interrupts
- **程式化動畫規格**：Flow left to right: box '產生器 / generator' -> file '隨機程式 / random program' -> two boxes 'CVA6 RTL' and 'Spike' -> circle '逐條比對 / compare each instruction', built with [ZH「寫一支產生器」 | EN "write a generator"] to [ZH「逐條比對」 | EN "compare them"]. Under the generator, three dials appear one by one: '數值 / values: 0、全 1 / all ones、最大 / max、最小 / min' with [ZH「容易出錯的數值」 | EN "values that tend to cause trouble"]; '相依 / dependence: 下一條馬上用 / used by the next instruction' with a mini example 'ld a5,0(a4)' then 'add a0,a0,a5' joined by an amber arrow on a5, with [ZH「ld 後面緊接著 add」 | EN "add right after the ld"]; '穿插 / mixed in: 例外、模式切換、中斷 / exceptions, mode changes, interrupts' with [ZH「再穿插」 | EN "Exceptions"].

**【中文旁白】**  
人寫不完，就讓電腦來寫。隨機測試的做法是：寫一支產生器，隨機挑選指令、暫存器和數值，組成合法的程式，再放到 RTL 和 Spike 上逐條比對。這種程式裡沒有寫正確答案，所以一定要有參考模型。不過，隨機不是亂選。產生器會刻意挑容易出錯的數值，像是 0、每個 bit 都是 1、最大和最小的數；也刻意讓下一條指令馬上用到上一條的結果，就像我們的迴圈，ld 後面緊接著 add。再穿插例外、模式切換和中斷。

**【English Narration】**  
If people can't write them all, let the computer do it. For random testing you write a generator. It picks instructions, registers, and values at random and builds legal programs from them. Then you run each program on the RTL and on Spike and compare them. A program like this contains no expected answers, so a reference model is a must. Random does not mean careless, though. The generator favors values that tend to cause trouble: zero, all ones, the largest and the smallest numbers. It also makes the next instruction use the previous result right away, like the add right after the ld in our loop. Exceptions, mode changes, and interrupts are mixed in as well.

---

### `ch04_s02` — A Seed Must Give the Same Program Again (`diagram` · ZH ~37.3s / EN ~42.1s)

- **畫面中文標題（`MainVideoZh`）**：同一個種子（seed），要能產生同一支程式
- **畫面中文重點字卡**：種子（seed）：決定隨機程式內容的一個數字 / 平常的 regression：200 個 seed，每種配置約 3,400 萬條 / 長跑：700 個 seed，每種配置約 1 億 2,400 萬條，全部一致
- **畫面英文標題（`MainVideoEn`）**：A Seed Must Give the Same Program Again
- **畫面英文重點字卡**：Seed: the number a random program is generated from / Every regression: 200 seeds, about 34 million instructions per configuration / Long run: 700 seeds, about 124 million per configuration, no mismatch
- **程式化動畫規格**：Top: 'seed 7' -> generator -> 'program A', and again 'seed 7' -> generator -> 'program A', an equals sign between the two, with [ZH「同一個 seed」 | EN "The same seed"]. (seed 7 is only an example; label it '示意 / example'.) Below, two horizontal bars to scale: 'regression：200 seeds，34,214,401 條 / instructions' with [ZH「200 個 seed」 | EN "200 seeds"] and '長跑 / long run：700 seeds，123,829,493 條 / instructions' with [ZH「700 個 seed」 | EN "700 seeds"], both ending in '全部一致 / 0 mismatches'. Note under the bars: '沒有協同處理器介面的配置；另一種配置數字相近 / configuration without the coprocessor interface; the other one is similar'. Right corner, with [ZH「找到過一個」 | EN "did find one"]: small box 'MMU 隨機測試 / MMU random test：1 個 RTL 錯誤 / 1 RTL bug (AE0031)'.

**【中文旁白】**  
每支隨機程式，都由一個數字決定，叫做種子。同一個種子應該產生同一支程式，這樣發現錯誤之後，才能再產生一次來找原因。設計改過之後，要把所有測試重跑一遍，這叫 regression。其中的隨機測試用 200 個種子，每種配置約 3,400 萬條指令。另外有一次長跑，用 700 個種子，每種配置約 1 億 2,400 萬條，全部一致。這組測試沒有找到新的 RTL 錯誤；另一組專門測位址轉換的，找到過一個。

**【English Narration】**  
Every random program comes from a single number, called the seed. The same seed should always produce the same program, so when something fails you can generate it again and look for the cause. After a design change, you rerun all the tests. That is called a regression. In it, the random test uses 200 seeds, about 34 million instructions per configuration. There was also one long run with 700 seeds, about 124 million instructions per configuration, without a single mismatch. This set has not found a new RTL bug. A separate random test, aimed at address translation, did find one.

---

### `ch04_s03` — Same Seed, a Different Program Every Time (`diagram` · ZH ~42.2s / EN ~50.0s)

- **畫面中文標題（`MainVideoZh`）**：同一個 seed，每次都是不同的程式
- **畫面中文重點字卡**：第 131 號程式，第 92,613 個事件：指令位址不同 / seed 1 執行 3 次，得到 3 支不同的程式 / 原因：逐一取出 Python 的 set，順序不固定
- **畫面英文標題（`MainVideoEn`）**：Same Seed, a Different Program Every Time
- **畫面英文重點字卡**：Program 131, event 92,613: the instruction addresses differ / Seed 1, run three times: three different programs / Cause: looping over a Python set, which has no fixed order
- **程式化動畫規格**：Top: real log line in red, with [ZH「第 92,613 個事件」 | EN "event 92,613"]: 'rnd_isa_131 … TANDEM-MISMATCH at event 92613: pc differs'. Middle, with [ZH「執行三次」 | EN "run three times"]: 'seed 1' with three arrows to three differently coloured files 'program A', 'program B', 'program C', red not-equal signs between them. Bottom: code diff, file name 'dv/random_isa/gen.py': red line '- for reg in {a, b}:' and green line '+ for reg in dict.fromkeys((a, b)):   # in order', the red one with [ZH「一個 set」 | EN "a Python set"], the green one with [ZH「有固定順序的寫法」 | EN "in a fixed order"].

**【中文旁白】**  
回到用 200 個種子的那組測試。2026 年 12 月的一次完整 regression，隨機測試 FAIL 了。第 131 號程式，在第 92,613 個事件，RTL 和 Spike 的指令位址不同。照理說，用同一個種子再產生一次，就能重現。但是這支產生器做不到：同一個種子，每次產生的程式都不同。種子設成 1，執行三次，得到三支不同的程式。原因在產生器的 Python 程式碼：它從一個集合裡，逐一取出暫存器名稱，而集合的順序，每次執行都可能不同。修正很小：改成有固定順序的寫法。

**【English Narration】**  
Back to the test with 200 seeds. In a full regression in December 2026, the random test failed. In program number 131, at event 92,613, the RTL and Spike were at different instruction addresses. Normally you generate the program again from the same seed and replay the failure. This generator could not do that. It produced a different program every time, even with the same seed. Seed 1, run three times, gave three different programs. The cause was in the generator's Python code. It looped over register names stored in a Python set, and the order of a set can change from one run to the next. The fix was small: loop over the names in a fixed order.

---

### `ch04_s04` — Why They Differed: Two Legal Answers (`diagram` · ZH ~40.5s / EN ~51.2s)

- **畫面中文標題（`MainVideoZh`）**：為什麼不一致：兩個都合法的答案
- **畫面中文重點字卡**：mtvec：存放中斷處理程式的入口位址 / 測試把它寫成全 1，還沒還原，中斷就來了 / RTL 和 Spike 修正這個值的方式不同，都合法
- **畫面英文標題（`MainVideoEn`）**：Why They Differed: Two Legal Answers
- **畫面英文重點字卡**：mtvec holds the address of the trap handler / The test wrote all ones; an interrupt came before it was restored / RTL and Spike make that value legal in different ways; both are allowed
- **程式化動畫規格**：Instruction timeline, top to bottom: 'csrw mtvec, 全 1 / all ones' ; amber lightning '中斷 / interrupt' ; 'csrw mtvec, 原來的值 / original value'. The first and last appear with [ZH「先把它寫成」 | EN "first writes"], the lightning with [ZH「就在這兩條之間」 | EN "between those two instructions"]. From the lightning two arrows: 'CVA6 RTL：入口對齊到 256 byte / aligns the base to 256 bytes' -> '位址 A / address A' and 'Spike：照寫入的值 / keeps the value as written' -> '位址 B / address B', with [ZH「跳到不同的地方」 | EN "jumped to different places"]. A document icon 'RISC-V 規格：兩種都可以 / RISC-V spec: both allowed' with [ZH「規格兩種都允許」 | EN "The specification allows both"]. Last, with [ZH「全部 PASS」 | EN "everything passed"]: green badge '修正產生器 → 重跑 PASS / generator fixed -> rerun PASS'.

**【中文旁白】**  
回到那次 FAIL：RTL 和 Spike 為什麼不一致？程式正在測一個控制暫存器 mtvec，它存放中斷處理程式的入口位址。測試先把它寫成每個 bit 都是 1，下一條指令再還原。偏偏中斷就在這兩條之間進來，CPU 只好拿這個奇怪的值去算入口。RTL 和 Spike 修正這個值的方式不同，於是跳到不同的地方，而規格兩種都允許。所以設計沒有錯，是測試走進了沒有唯一答案的地方。修正後，會進中斷的程式不再這樣寫，重跑全部 PASS。

**【English Narration】**  
So why did the two sides differ in that run? The program was testing a control register called mtvec, which holds the address of the trap handler. The test first writes all ones into it and restores it with the next instruction. The interrupt happened to arrive between those two instructions, so the CPU had to work out the handler's address from that odd value. The RTL and Spike turn such a value into a legal one in different ways, so they jumped to different places. The specification allows both. The design was fine. The test had wandered into a spot with no single right answer. After the fix, programs that take interrupts no longer do this, and in the rerun everything passed.

---

## Chapter 5｜Coverage：測試走過了哪些地方（Coverage: Where Have the Tests Been?）

### `ch05_s01` — Counting Instructions Is Not Enough (`diagram` · ZH ~40.5s / EN ~52.9s)

- **畫面中文標題（`MainVideoZh`）**：光數指令條數不夠
- **畫面中文重點字卡**：add 跑一億次，還是不知道除法對不對 / line coverage：這段 RTL 執行過嗎？ / toggle coverage：每個 bit 都有 0 變 1、1 變 0 嗎？
- **畫面英文標題（`MainVideoEn`）**：Counting Instructions Is Not Enough
- **畫面英文重點字卡**：A hundred million adds say nothing about divide / Line coverage: was this piece of RTL code executed? / Toggle coverage: did each bit go 0 to 1 and 1 to 0?
- **程式化動畫規格**：Left, with [ZH「line coverage」 | EN "Line coverage"]: RTL excerpt, file name 'core/alu.sv', five lines: 'if ((fu_data_i.operation == SLTS) ||', '    (fu_data_i.operation == LTS)  ||', '    (fu_data_i.operation == GES)  ||', '    (fu_data_i.operation == MAX)  ||', '    (fu_data_i.operation == MIN))' followed by a sixth line 'sgn = 1\'b1;'. A counter column at the left edge shows '0 次 / 0 times' in amber beside line six. Right, with [ZH「toggle coverage」 | EN "Toggle coverage"]: one signal bit as a waveform rising then falling, the rising edge ticked '0→1', the falling edge ticked '1→0'; below it a second waveform stuck at 0, marked '沒有翻轉過 / never toggled' in amber. Bottom, with [ZH「還缺什麼」 | EN "what is still missing"]: banner '沒走過 = 一定還沒測到 / not reached = certainly not tested'. The counts are illustrative; label '示意 / example'.

**【中文旁白】**  
隨機測試跑了一億多條，夠了嗎？這要看第二個問題：測過了哪些情況？條數回答不了這個問題。add 跑一億次，還是不知道除法對不對。我們要量的，是測試走過了設計的哪些地方，這叫 coverage，覆蓋率。第一種是 code coverage，由模擬器自動記錄。其中 line coverage 看每一段 RTL 程式碼有沒有執行過；toggle coverage 看每個訊號的每個 bit，有沒有從 0 變 1，也從 1 變 0。沒走過的地方，一定還沒測到。coverage 最大的用處，就是告訴你還缺什麼。

**【English Narration】**  
The random tests ran more than a hundred million instructions. Is that enough? That depends on our second question: which situations have been tested? The count can't answer that. Run add a hundred million times, and you still know nothing about divide. What we need to measure is which parts of the design the tests have reached. That is called coverage. The first kind is code coverage, recorded automatically by the simulator. Line coverage asks whether each piece of RTL code was ever executed. Toggle coverage asks whether every bit of every signal has gone from 0 to 1, and also from 1 to 0. If a place was never reached, it has certainly not been tested. Coverage is best at telling you what is still missing.

---

### `ch05_s02` — CVA6's Numbers: 97.1% and 82.22% (`diagram` · ZH ~39.5s / EN ~48.3s)

- **畫面中文標題（`MainVideoZh`）**：CVA6 的數字：97.1% 和 82.22%
- **畫面中文重點字卡**：line 97.1%，門檻 95%：達到 / toggle 82.22%，門檻 85%：沒達到 / line 原本 100%，加了新電路才下降 / waiver：排除某一項，要附理由和證據
- **畫面英文標題（`MainVideoEn`）**：CVA6's Numbers: 97.1% and 82.22%
- **畫面英文重點字卡**：Line 97.1%, target 95%: met / Toggle 82.22%, target 85%: not met / Line was 100% until new circuits were added / Waiver: an exclusion with its reason and evidence
- **程式化動畫規格**：Two horizontal gauges. 'line' filled to 97.1% with a target mark at 95% and a green tick, with [ZH「97.1%」 | EN "97.1 percent"]; 'toggle' filled to 82.22% with a target mark at 85% and an amber cross, with [ZH「82.22%」 | EN "82.22 percent"]. Below, with [ZH「本來是 100%」 | EN "used to be 100 percent"], a two-step line: '100%（12 月 9 日 / Dec 9）' -> '加入新電路 / new circuits added' -> '97.1%（12 月 14 日 / Dec 14）'. Then, with [ZH「分母不是直接拿全部的程式碼來算」 | EN "the denominator"], a funnel for line: '登記的點 / points registered 16,699' -> '排除 / excluded: 2,720 + 2,240 + 1,129 + 420' -> '計入 / counted 10,190' -> '走過 / covered 9,894'; the word 'waiver' appears next to 1,129 with [ZH「waiver」 | EN "waiver"].

**【中文旁白】**  
CVA6 量出來的結果是：line 97.1%，超過專案訂的門檻 95%；toggle coverage 是 82.22%，沒有達到 85% 的門檻。這裡有兩件事值得學。第一，line 本來是 100%，後來加了新電路，測試還沒補齊，數字就掉下來。所以設計一改，coverage 就要重新量。第二，分母不是直接拿全部的程式碼來算。有些程式碼在這個設計裡不可能執行到，例如已經關掉的功能，就要排除。人工排除的每一項叫做 waiver，都要寫明理由和證據，否則數字再高也沒有意義。

**【English Narration】**  
Here are the numbers for CVA6. Line coverage is 97.1 percent, above the project's target of 95. Toggle coverage is 82.22 percent, short of its target of 85. There are two lessons here. First, line coverage used to be 100 percent. Then new circuits came in without a full set of tests, and the number dropped. So whenever the design changes, you measure again. Second, look at the denominator. Some code can never run in this design, for example a feature that is switched off, so it is excluded. Each item that a person excludes is called a waiver. It needs a written reason and evidence. Without that, even a high number means nothing.

---

### `ch05_s03` — Functional Coverage: A List of Situations (`diagram` · ZH ~39.3s / EN ~50.8s)

- **畫面中文標題（`MainVideoZh`）**：Functional coverage：列出想看到的情況
- **畫面中文重點字卡**：由人照規格列出情況，每一個叫 bin / 我們的兩個迴圈，剛好落在兩個 bin / 2,298 個 bin：命中 2,281，其餘 17 個不可能發生
- **畫面英文標題（`MainVideoEn`）**：Functional Coverage: A List of Situations
- **畫面英文重點字卡**：People list situations from the spec; each one is a bin / Our two loops land in two different bins / 2,298 bins: 2,281 hit, 17 cannot happen here
- **程式化動畫規格**：Left: the two loops side by side. 'sum_a': 'ld a5,0(a4)' / 'add a0,a0,a5' / 'addi a4,a4,8' / 'bne'; 'sum_b': 'ld a5,0(a4)' / 'addi a4,a4,8' / 'add a0,a0,a5' / 'bne'. An amber arrow on a5 from ld to add in each: length 1 in sum_a with [ZH「緊接著的下一條」 | EN "the very next instruction"], length 2 in sum_b with [ZH「隔一條才用」 | EN "one instruction later"]. The arrows end in two bins of a wall of small bins: 'load → 計算，距離 1 / load to compute, distance 1' and 'load → 計算，距離 2 / load to compute, distance 2'; both fill cyan. Then the wall zooms out to a counter '2,298 個 bin：命中 / hit 2,281' with [ZH「2,298」 | EN "2,298"] and '17 個附理由排除 / 17 waived with a reason' in grey, with [ZH「17 個」 | EN "other 17"].

**【中文旁白】**  
code coverage 只看程式碼，看不出某種情況有沒有發生過。所以還有第二種，functional coverage：先由人照著規格，列出想看到的情況，再統計測試有沒有遇到。每一種情況，叫做一個 bin。例如 load 的結果，被緊接著的下一條指令使用，是一個 bin；隔一條才用，是另一個 bin。這剛好就是第 1 集的迴圈：原本的版本，和對調後的版本。這個專案列了 2,298 個 bin，命中 2,281 個。其餘 17 個，在這種配置下不可能發生，都附了理由。

**【English Narration】**  
Code coverage looks only at the code. It can't tell you whether a particular situation ever came up. So there is a second kind, functional coverage. People read the specification and list the situations they want to see. Then a tool records whether the tests hit them. Each situation is called a bin. For example, a load whose result is used by the very next instruction is one bin. A load whose result is used one instruction later is another. Those happen to be the original and the swapped version of our loop from Episode 1. This project lists 2,298 bins, and its tests hit 2,281. The other 17 cannot happen in this configuration, and each has a written reason.

---

### `ch05_s04` — What Coverage Cannot Tell You (`diagram` · ZH ~35.1s / EN ~45.0s)

- **畫面中文標題（`MainVideoZh`）**：Coverage 說不出來的事
- **畫面中文重點字卡**：走過了，不代表檢查過 / 沒想到的情況，就沒有 bin / 這裡沒量的：pipeline、cache 內部的狀態組合
- **畫面英文標題（`MainVideoEn`）**：What Coverage Cannot Tell You
- **畫面英文重點字卡**：Reached does not mean checked / Situations nobody listed have no bin / Not measured here: states inside the pipeline and caches
- **程式化動畫規格**：Two test runs side by side. Left 'RTL + 比對 / with comparison', right 'RTL，比對關掉 / comparison switched off' (the comparison circle greyed out), with [ZH「把所有比對都關掉」 | EN "switch off every comparison"]. Under both the same bar 'line 97.1%', with [ZH「一點也不會變」 | EN "would not change at all"]; under the right one a red note '錯了也不會有人知道 / errors go unnoticed'. Label the pair '假想的實驗 / thought experiment'. Below, with [ZH「bin 是人列的」 | EN "written by people"]: a row of bins with one dashed empty outline '沒想到的情況 / not thought of'. Last line, with [ZH「不能證明設計正確」 | EN "does not prove"]: two columns, 'coverage 低 → 測試不夠 / low: not enough tests' and 'coverage 高 → 不能證明正確 / high: not a proof'.

**【中文旁白】**  
不過，coverage 有一個很大的限制：它只說這裡走過了，沒有說結果是對的。假設把所有比對都關掉，測試照樣走過同樣的程式碼，coverage 一點也不會變。所以高 coverage，一定要搭配可靠的檢查。另外，bin 是人列的，沒想到的情況，就不會有對應的 bin。這個專案的 bin 只量到指令這一層，pipeline 和 cache 內部的狀態組合，沒有量。總之，coverage 低，表示測試不夠；coverage 高，卻不能證明設計正確。

**【English Narration】**  
Coverage has one big limitation. It tells you a place was reached, not that the result was right. Imagine you switch off every comparison. The tests still run through the same code, and the coverage number would not change at all. So high coverage only means something when it comes with reliable checks. Also, the list of bins is written by people. If nobody thought of a situation, it has no bin. This project's bins stop at the instruction level, so combinations of states inside the pipeline and caches are not measured. Low coverage means you need more tests. High coverage does not prove the design is correct.

---

## Chapter 6｜Formal：不跑測試，直接證明（Formal: Proof Without Running Tests）

### `ch06_s01` — Simulation Shows Examples; Formal Covers All Inputs (`diagram` · ZH ~43.2s / EN ~49.6s)

- **畫面中文標題（`MainVideoZh`）**：模擬是舉例，formal 是涵蓋所有輸入
- **畫面中文重點字卡**：PMP：8 筆設定，共 496 個 bit，還要加上位址 / 組合太多，不可能一一模擬 / formal 問：有沒有任何輸入，讓這個條件不成立？
- **畫面英文標題（`MainVideoEn`）**：Simulation Shows Examples; Formal Covers All Inputs
- **畫面英文重點字卡**：PMP: 8 entries, 496 bits of settings, plus the address / Too many combinations to simulate / Formal asks: is there any input that breaks this statement?
- **程式化動畫規格**：Left, with [ZH「8 筆設定」 | EN "8 entries"]: box 'PMP' with inputs '8 × (8 bit 權限設定 / permission settings + 54 bit 位址設定 / address setting) = 496 bit' and '要存取的位址 / access address'; output '允許／擋下 / allow or deny'. Right top, with [ZH「一個一個例子」 | EN "one example after another"]: panel '模擬 / simulation', a large rectangle '所有輸入 / all inputs' with a dozen scattered dots. Right bottom, with [ZH「換一個做法」 | EN "takes a different approach"]: panel 'formal', the same rectangle fully shaded, and a question box '有沒有任何輸入讓條件不成立？ / is there any input that breaks it?' with two exits: '有 → 給你那一組輸入 / yes: here is that input' with [ZH「找得到」 | EN "If there is"] and '沒有 → 證明成立 / no: proved' with [ZH「找不到」 | EN "If there is none"].

**【中文旁白】**  
模擬再多，也只是一個一個例子。以 PMP 為例，就是第 2 集講過的，決定誰能存取哪一段記憶體的電路。它有 8 筆設定，光是設定暫存器就有 496 個 bit，還要加上存取的位址，組合多到不可能一一模擬。formal verification，形式驗證，換一個做法：把電路當成數學式子，再寫下一個必須成立的條件，問工具：有沒有任何一組輸入，會讓它不成立？找得到，工具就把那組輸入給你看；找不到，就證明了這個條件對所有輸入都成立。不用寫測試程式，也不用挑數值。

**【English Narration】**  
However much you simulate, you are only trying one example after another. Take PMP from Episode 2, the circuit that decides who may access which part of memory. It has 8 entries. The registers for those entries alone hold 496 bits, and then there is the address being accessed. You could never simulate every combination. Formal verification takes a different approach. It treats the circuit as a mathematical formula. You state a condition that must always hold and ask the tool: is there any input at all that breaks it? If there is, the tool shows you that input. If there is none, the condition is proved for every input. You write no test programs and pick no values.

---

### `ch06_s02` — What Was Proved: PMP and the Decoder (`diagram` · ZH ~41.5s / EN ~49.2s)

- **畫面中文標題（`MainVideoZh`）**：證明了什麼：PMP 和 decoder
- **畫面中文重點字卡**：property：你要證明的那句話 / PMP：擋下的情況，和規格說的完全一致 / decoder：每一個 32-bit 指令碼，合法與否都照規格 / 12 個區塊，共 27 個 property（只做了沒有協同處理器介面的配置）
- **畫面英文標題（`MainVideoEn`）**：What Was Proved: PMP and the Decoder
- **畫面英文重點字卡**：Property: the statement you want proved / PMP: denies exactly when the spec's rules deny / Decoder: every 32-bit word, legal or illegal, as the spec says / 27 properties in 12 blocks, only on the configuration without the coprocessor interface
- **程式化動畫規格**：Top: two boxes fed by the same '任意輸入 / any input': 'CVA6 的 PMP 電路 / CVA6 PMP circuit' and '照規格另外寫的判斷 / decision written from the spec'; outputs meet in '必須一致 / must agree', with [ZH「另外寫一份」 | EN "a second version of the PMP check"]. Middle: code box, file name 'formal/pmp/fv_pmp.sv': 'data_ok : assert (lsu_ex_out.valid == !data_allow &&' and '    (data_allow || (lsu_ex_out.cause == lsu_cause && …)));', with 'lsu_ex_out.valid' labelled 'CVA6 擋下 / CVA6 denies' and '!data_allow' labelled '規格不允許 / spec denies', with [ZH「CVA6 擋下」 | EN "CVA6 denies"]. Small note under the code: '前提：存取已對齊，設定是暫存器存得進去的值 / assumes aligned accesses and settings the registers can hold'. Lower: '2^32 ≈ 43 億 / 4.3 billion' next to a 'decoder' box, with [ZH「43 億」 | EN "4.3 billion"]. Bottom counter: '12 個區塊 / blocks，27 個 property', with [ZH「27 個」 | EN "27 properties"].

**【中文旁白】**  
要證明什麼，得自己寫清楚，寫下來的這句話叫做 property。PMP 的做法是：不看 CVA6 的程式碼，照著規格另外寫一份判斷。然後要求兩邊完全一致：CVA6 擋下一次存取的時候，規格也必須說不允許；CVA6 放行的時候，規格也必須允許。工具證明了，不管是哪個位址，配上暫存器存得進去的哪一種設定，都是如此。decoder 也一樣：32 個 bit 的指令碼有 43 億種，每一種是合法還是非法，都和規格一致。整個專案在 12 個區塊上，證明了 27 個 property。

**【English Narration】**  
You have to spell out what you want proved. That statement is called a property. For PMP, the project wrote a second version of the PMP check straight from the specification, without looking at CVA6's code. Then it requires the two to agree completely. When CVA6 denies an access, the specification must deny it too. When CVA6 allows it, the specification must allow it. The tool proved this for any address and any settings the registers can hold. The decoder gets the same treatment. A 32-bit instruction word has about 4.3 billion possible values, and for each one, the choice between legal and illegal matches the specification. In all, the project proved 27 properties across 12 blocks.

---

### `ch06_s03` — A Wrong Assumption Can Hide a Real Bug (`diagram` · ZH ~46.3s / EN ~55.8s)

- **畫面中文標題（`MainVideoZh`）**：假設寫錯，會把真的錯誤藏起來
- **畫面中文重點字卡**：假設：告訴工具哪些輸入不用考慮 / 有一條寫得太強，藏住了位址轉換的錯誤 / cover：確認要檢查的情況真的會發生
- **畫面英文標題（`MainVideoEn`）**：A Wrong Assumption Can Hide a Real Bug
- **畫面英文重點字卡**：Assumption: which inputs the tool may ignore / One was too strong and hid a real address-translation bug / Cover: show that the situation can really happen
- **程式化動畫規格**：A large rectangle '所有輸入 / all inputs'. With [ZH「要加上假設」 | EN "add assumptions"] a boundary labelled '假設 / assumption' shades out the right third as '不考慮 / ignored'. With [ZH「寫得太強」 | EN "too strong"] the boundary moves left and a red dot '真的錯誤 / real bug' ends up inside the ignored part. With [ZH「把假設改正」 | EN "corrected the assumption"] the boundary moves back right, the dot is outside the ignored part and flashes, with the text 'load 的轉換結果被存進取指令用的 TLB → 不可執行的 page 被執行 / a load's translation went into the instruction TLB, so a non-executable page was executed (CVA6-3757)', with [ZH「不允許執行的 page」 | EN "not marked executable"]. Last, with [ZH「叫做 cover」 | EN "called a cover"], a second small rectangle completely shaded, caption '假設互相矛盾 → 沒有輸入可檢查，一律 PASS / contradicting assumptions: nothing left to check, always PASS', and next to it a green dot 'cover：找出一個實例 / find one real example'.

**【中文旁白】**  
formal 也有陷阱。工具會嘗試所有輸入，包括真實電路不會出現的，所以要加上假設，告訴它哪些不用考慮。但是假設寫得太強，會把真的錯誤一起排除。這個專案就遇過：位址轉換的一條假設，漏看了 load 會暫停等待的情況。後來對照 CVA6 社群回報的問題，把假設改正，工具馬上找到錯誤：不允許執行的 page，裡面的程式居然被執行了。另外，假設如果互相矛盾，就沒有輸入可以檢查，什麼都會 PASS。所以還要請工具找出一個實際的例子，證明要檢查的情況真的會發生，這叫做 cover。

**【English Narration】**  
Formal has pitfalls of its own. The tool considers every input, including ones the real circuit never sees. So you add assumptions that tell it what to ignore. But if an assumption is too strong, it rules out real bugs as well. It happened in this project. One assumption about address translation overlooked a case where a load pauses and waits. Later the team checked it against an issue reported in the CVA6 community and corrected the assumption. The tool found the bug right away: code was being executed from a page that is not marked executable. Also, if assumptions contradict each other, no inputs are left to check, and everything passes. So you also ask the tool for a real example, to show that the situation can happen. That is called a cover.

---

### `ch06_s04` — EQY: Did the Fix Change Only What It Should? (`diagram` · ZH ~49.0s / EN ~55.4s)

- **畫面中文標題（`MainVideoZh`）**：EQY：修正有沒有改到別的地方？
- **畫面中文重點字卡**：上游 CVA6 之上，加了 78 個修改，大多是修正錯誤 / EQY：比較修改前後的電路 / 例：同一週期提交兩條，計數器只加 1 / 72 個做了比較，6 個用其他證據說明
- **畫面英文標題（`MainVideoEn`）**：EQY: Did the Fix Change Only What It Should?
- **畫面英文重點字卡**：78 changes on top of upstream CVA6, mostly bug fixes / EQY compares the circuit before and after a change / Example: event counter, two commits in a cycle counted as one / 72 changes compared this way, 6 covered by other evidence
- **程式化動畫規格**：Top: 'CVA6 上游 / upstream CVA6' + '78 個修改 / 78 changes', with [ZH「78 個修改」 | EN "78 changes"]. Middle: two copies of a block 'perf_counters', left '修正前 / before', right '修正後 / after', each cut into small tiles; all tiles get green equals signs except one amber tile '計數器的下一個值 / next counter value', with [ZH「只有計數器的下一個值不同」 | EN "only the next counter value differs"]. Beside it a mini table for one cycle: commit port 0 'ld', commit port 1 'ld'; '修正前 +1 / before +1', '修正後 +2 / after +2', with [ZH「卻只算一次」 | EN "counted them as one"]; and a condition label '只在兩條同時提交時不同，已證明 / differs only when both commit together (proved)', with [ZH「而且證明」 | EN "it proved"]. Bottom: bar split '72' and '6', with [ZH「72 個」 | EN "72 were compared"]. Tool name 'EQY' in the title bar.

**【中文旁白】**  
formal 還可以比較修改前後的電路。CVA6 的原始開源版本叫做上游，這個專案在上面加了 78 個修改，大多是修正錯誤。每次修改都要問：有沒有不小心改到別的地方？例如效能計數器。CVA6 一個週期最多提交兩條指令，但是兩條同類的指令同時提交，原本卻只算一次。EQY 這個工具，把修正前後的電路切成小塊逐一比較，結果只有計數器的下一個值不同，而且證明只在兩條同時提交時才不同。78 個修改裡，72 個做了這種比較；另外 6 個，有的是換掉整塊設計，有的改在核心外面，就用其他證據說明。

**【English Narration】**  
Formal can also compare a circuit before and after a change. This project adds 78 changes on top of upstream, the original open-source CVA6. Most are bug fixes. For every change you have to ask: did it change anything else by accident? Take the performance counters. CVA6 can commit up to two instructions per cycle. When two instructions of the same kind committed together, the original counted them as one. A tool called EQY cuts the old and new circuits into small pieces and compares them. Here only the next counter value differs, and it proved that the difference appears only when two instructions commit together. Of the 78 changes, 72 were compared this way. The other 6 either replace a whole block or sit outside the core, so other evidence covers them.

---

## Chapter 7｜誰來檢查 checker？（Who Checks the Checkers?）

### `ch07_s01` — Negative Tests: This One Must FAIL (`diagram` · ZH ~38.3s / EN ~49.2s)

- **畫面中文標題（`MainVideoZh`）**：Negative test：這一次必須 FAIL
- **畫面中文重點字卡**：checker 壞了，會不管對錯都印 PASS / negative test：故意弄壞，檢查必須 FAIL / regression 74 項，其中 38 項是 negative test
- **畫面英文標題（`MainVideoEn`）**：Negative Tests: This One Must FAIL
- **畫面英文重點字卡**：A broken checker prints PASS no matter what / Negative test: break something, then the check must FAIL / 38 of the 74 regression items are negative tests
- **程式化動畫規格**：Two flows. Upper: '正確的設計 / correct design' -> '檢查 / check' -> green 'PASS'. Lower, with [ZH「故意拿掉一個修正」 | EN "remove a fix"]: '拿掉一個修正的設計 / design with one fix removed' -> the same '檢查 / check' -> two possible results: 'FAIL → 檢查有效 / the check works' (green frame) and 'PASS → 檢查抓不到錯誤 / the check misses the error' (red frame), with [ZH「必須 FAIL」 | EN "has to FAIL"]. Right, with [ZH「74 項」 | EN "74 items"]: a block of 74 small squares, 38 of them amber, label '38 項 negative test / 38 negative tests'.

**【中文旁白】**  
現在回到第三個問題。比對、測試、證明，全部 PASS。可是負責檢查的程式，也就是 checker，如果本身寫壞了，不管設計對不對都印 PASS，你看得出來嗎？光看結果是看不出來的。所以要反過來試：故意拿掉一個修正，或是把設計改壞，這時候檢查必須 FAIL。這種測試叫 negative test。這個專案的 regression 有 74 項，其中 38 項是 negative test。例如每一個修正，都要試著把它拿掉：對應的測試會 FAIL，才證明它抓得到原來的錯誤。

**【English Narration】**  
Now back to the third question. The comparisons, the tests, and the proofs all pass. But the program that does the checking, the checker, could be broken. Suppose it prints PASS whether the design is right or not. Could you tell? Not from the results alone. So you try the opposite. You remove a fix, or damage the design on purpose, and now the check has to FAIL. That is called a negative test. The regression in this project has 74 items, and 38 of them are negative tests. For example, every fix has a case where it is taken out. If the matching test then fails, we know that the test really can catch the original bug.

---

### `ch07_s02` — Bug Injection: 27 Planted Bugs, 27 Caught (`diagram` · ZH ~41.2s / EN ~47.9s)

- **畫面中文標題（`MainVideoZh`）**：植入錯誤：放進 27 個，抓到 27 個
- **畫面中文重點字卡**：每次放一個錯誤，重建模型、重跑測試 / 例：拿掉一行，max 就變成無號比較 / 對照：只改註解的假錯誤，必須回報「沒抓到」
- **畫面英文標題（`MainVideoEn`）**：Bug Injection: 27 Planted Bugs, 27 Caught
- **畫面英文重點字卡**：One bug at a time: rebuild the model, rerun the tests / Example: remove one line, and max compares unsigned / Control: a comment-only change must be reported as not caught
- **程式化動畫規格**：Left, with [ZH「拿掉一行」 | EN "Remove one line"]: RTL excerpt, file name 'core/alu.sv': '(fu_data_i.operation == LTS)  ||', '(fu_data_i.operation == GES)  ||', red struck-through '(fu_data_i.operation == MAX)  ||', '(fu_data_i.operation == MIN))', 'sgn = 1\'b1;   // 有號比較 / signed compare'. Beside it, with [ZH「就會選到負 1」 | EN "it picks minus one"]: 'max(-1, 1)：有號 / signed = 1，無號 / unsigned = -1'. Right, with [ZH「27 個錯誤」 | EN "27 bugs"]: nine columns of squares, height = number of bugs: ALU 3, branch 2, decoder 4, mul/div 2, LSU 4, CSR 2, interrupt 3, MMU 4, cache 3; each square flips to a green tick with [ZH「全部被抓到」 | EN "all 27 were caught"]. Bottom, with [ZH「只改註解」 | EN "changes only a comment"]: a grey 28th square outside the chart, '只改註解 / comment only' -> '沒抓到 / not caught' marked '預期的結果 / expected'.

**【中文旁白】**  
再進一步，是植入錯誤，英文叫 bug injection。每次在 RTL 裡放進一個人工挑選的錯誤，重新建一次模擬模型，把測試跑一遍，看有沒有任何一支發現。例如開頭說的 max：拿掉一行，有號比較就變成無號比較，拿負 1 和 1 去比，就會選到負 1。這個專案放了 27 個錯誤，分布在 ALU、decoder、中斷、位址轉換、cache 等單元，全部被抓到。還有一個對照：放進一個只改註解的假錯誤，這時必須回報沒抓到。不然，一個永遠說抓到的程式，也會拿滿分。

**【English Narration】**  
The next step is called bug injection. You put one hand-picked bug into the RTL, rebuild the simulation model, run the tests, and see whether any of them notices. Take the max bug from the beginning. Remove one line, and the signed comparison becomes an unsigned one. Compare minus one with one, and it picks minus one. The project planted 27 bugs in units such as the ALU, the decoder, interrupts, address translation, and the caches, and all 27 were caught. There is also a control. One fake bug changes only a comment, and the result must be reported as not caught. Otherwise a program that always says caught would get a perfect score too.

---

### `ch07_s03` — What 27 out of 27 Does Not Mean (`diagram` · ZH ~39.0s / EN ~48.8s)

- **畫面中文標題（`MainVideoZh`）**：27 個全抓到，不等於什麼錯都抓得到
- **畫面中文重點字卡**：27 個裡，有 7 個各自只有一支測試抓得到 / 錯誤是人工挑的，只在兩種配置之一做過 / 它的意思是：抓得到這 27 個，不是抓得到所有錯誤
- **畫面英文標題（`MainVideoEn`）**：What 27 out of 27 Does Not Mean
- **畫面英文重點字卡**：7 of the 27 were each caught by only one test / Bugs were hand-picked, on one of the two configurations / It means: the tests catch these 27, not every possible bug
- **程式化動畫規格**：Bipartite picture: left 27 bug squares, right a column of tests. Most squares have several lines to tests (drawn thin); 7 squares have a single thick amber line, with [ZH「有 7 個」 | EN "Seven of them"]. One of the 7 is labelled 'max' and its only line goes to 'arch-test: max-01', with [ZH「只有一支發現」 | EN "only one test"]. With [ZH「哪天被拿掉」 | EN "were ever removed"] that test fades out, the line breaks and the 'max' square turns red: '這三組都抓不到 / none of the three sets catches it'. The number of lines for the other squares is schematic, note '線數為示意 / number of lines is schematic'. Bottom, with [ZH「正確的說法」 | EN "the right way to say it"]: two sentences, green tick '抓得到這 27 個錯誤 / catches these 27 bugs', red cross '抓得到所有錯誤 / catches every bug'.

**【中文旁白】**  
27 個全部抓到，要看清楚它代表什麼。其中有 7 個，各自都只有一支測試抓得到。剛才的 max 就是：這次跑的三組測試裡，只有一支發現。那支測試要是哪天被拿掉，這三組就都抓不到這個錯誤了。另外，這 27 個是人工挑的，不是用工具大量產生的，而且只在兩種配置的其中一種上做過。所以正確的說法是：這些測試抓得到這 27 個錯誤，而不是抓得到所有錯誤。報告這種數字的時候，範圍要一起講。

**【English Narration】**  
Be clear about what 27 out of 27 means. Seven of them were each caught by just one test. The max bug is one of those. In the three sets of tests that ran, only one test noticed it. If that test were ever removed, none of the three sets would catch the bug. Also, a person picked these 27 bugs. They were not generated in large numbers by a tool, and the experiment was done on only one of the two configurations. So the right way to say it is that these tests catch these 27 bugs, not that they catch every bug. Whenever you report a number like this, report its scope along with it.

---

## Chapter 8｜和 Spike 同步開 Linux，以及還沒做的事（Booting Linux in Lockstep, and What Is Left）

### `ch08_s01` — 472 Million Events, Checked While Linux Boots (`diagram` · ZH ~45.6s / EN ~56.7s)

- **畫面中文標題（`MainVideoZh`）**：開 Linux 的同時，核對 4.7 億個事件
- **畫面中文重點字卡**：tandem：RTL 走一步，Spike 跟一步，一不同就停 / 讀裝置的值，由 RTL 交給 Spike / 到 shell 共 471,563,393 個事件，全部一致，不到 2 小時
- **畫面英文標題（`MainVideoEn`）**：472 Million Events, Checked While Linux Boots
- **畫面英文重點字卡**：Tandem: Spike runs one step for each RTL step, stops at the first difference / Device reads: the RTL hands its value to Spike / 471,563,393 events to the shell, all match, under 2 hours
- **程式化動畫規格**：Two lanes side by side, 'CVA6 RTL' and 'Spike', in one frame '同一個模擬程式 / one simulation program'. A token moves one step in the RTL lane, then one in the Spike lane, with an equals sign after each pair, with [ZH「跟著執行一條」 | EN "follows with the same one"]. Label 'tandem' with [ZH「tandem」 | EN "tandem"]. With [ZH「直接由 RTL 交給 Spike」 | EN "goes straight from the RTL to Spike"] a device box 'UART、中斷控制器… / UART, interrupt controller…' connects to the RTL lane only, and an amber arrow '讀到的值 / value read' goes from the RTL lane to the Spike lane (904,296 次 / times). Bottom: progress line 'boot ROM → OpenSBI → Linux → shell' with a counter running up to '471,563,393', then the real output line 'TANDEM-MATCH events 471563393', with [ZH「4 億 7,156 萬」 | EN "472 million"]. Footnote: '6,932 秒；沒有協同處理器介面的配置 / 6,932 s; configuration without the coprocessor interface'.

**【中文旁白】**  
三個問題都走過一遍了，但是最大的一次比對還沒講，就是上一集提過的：讓 RTL 開機進 Linux。這次不是跑完再比，而是把 Spike 連進模擬程式裡：RTL 每提交一條，Spike 就跟著執行一條，一有不同就停，這叫 tandem。那 UART 快慢不同，前面讓比對停了下來，這次怎麼辦？讀裝置得到的值，直接由 RTL 交給 Spike，兩邊就會走同一條路。代價是，裝置給的值對不對，這個方法查不到。從開機到命令列出現，一共比了 4 億 7,156 萬個事件，包括指令、例外和中斷，全部一致，跑了將近兩個小時。

**【English Narration】**  
That covers all three questions. But we haven't looked at the biggest comparison yet, the one from last episode: booting Linux on the RTL. This time we don't compare afterward. Spike is linked into the simulation. Each time the RTL commits an instruction, Spike follows with the same one, and the run stops at the first difference. That is called tandem verification. But what about the UART running at a different speed, which stopped our comparison earlier? When the program reads a device, the value goes straight from the RTL to Spike, so both take the same path. The price is that this method can't tell whether the device's value was right. From reset to the shell, it compared about 472 million events: instructions, exceptions, and interrupts. All of them matched, in just under two hours.

---

### `ch08_s02` — What Has Not Been Done Yet (`diagram` · ZH ~44.1s / EN ~55.0s)

- **畫面中文標題（`MainVideoZh`）**：還沒做的事
- **畫面中文重點字卡**：還沒放上 FPGA：沒有真實速度的長時間執行 / 不同時脈之間的訊號（CDC）沒有用工具檢查 / 沒有用商用工具再驗一次 / 專案自訂的 10 項標準：2 項達成、5 項部分、3 項未達成
- **畫面英文標題（`MainVideoEn`）**：What Has Not Been Done Yet
- **畫面英文重點字卡**：Not on an FPGA: no long runs at real speed / No tool check of clock-domain crossings (CDC) / No commercial simulator or sign-off tools / Own exit criteria: 2 met, 5 partly, 3 not met
- **程式化動畫規格**：Left: four empty checkboxes appearing one by one: 'FPGA：真實速度、長時間 / real speed, long runs' with [ZH「FPGA」 | EN "FPGA"]; 'CDC：不同時脈之間的訊號 / signals between clocks' with a tiny picture of two clocks 'JTAG clock' and 'CPU clock' of different period and an arrow between two flip-flops, with [ZH「CDC」 | EN "CDC"]; '未知值 X / unknown value X' with a bit drawn as '0 / 1' and a crossed-out 'X', with [ZH「只有 0 和 1」 | EN "can only be 0 or 1"]; '商用工具 / commercial tools' with [ZH「商用工具」 | EN "commercial tools"]. Right, with [ZH「10 項標準」 | EN "ten criteria"]: ten squares E1–E10 in three colours: green E3, E4 '達成 / met'; amber E2, E5, E6, E7, E8 '部分達成 / partly met'; red E1, E9, E10 '未達成 / not met'.

**【中文旁白】**  
到這裡，可以說它全對了嗎？還不行，要講清楚哪些還沒做。第一，還沒有放到 FPGA，也就是可以燒錄電路的晶片上，用接近真實的速度長時間執行。第二，訊號從一個時脈傳到另一個時脈，叫做 CDC，還沒有用工具檢查。第三，這個模擬器裡，訊號只有 0 和 1；如果有訊號忘了初始化，本來該是未知值，它顯示不出來。第四，全部都是開源工具的結果，還沒用商用工具再驗一次。專案替開源階段訂了 10 項標準，目前達成 2 項，部分達成 5 項，3 項還沒達成。

**【English Narration】**  
So can we say it is all correct now? Not yet. We should be clear about what has not been done. First, the design has not run on an FPGA, a chip you can program with your own circuit, so there have been no long runs at close to real speed. Second, places where signals cross from one clock domain to another, called CDC, have not been checked with a tool. Third, in this simulator a signal can only be 0 or 1, so the unknown value of an uninitialized register never shows up. Fourth, all of these results come from open-source tools. No commercial tools have confirmed them. For its open-source stage, the project set ten criteria. So far two are met, five are partly met, and three are not met.

---

### `ch08_s03` — No Failure Found Is Not the Same as No Bugs (`diagram` · ZH ~41.0s / EN ~54.6s)

- **畫面中文標題（`MainVideoZh`）**：沒找到錯，不等於沒有錯
- **畫面中文重點字卡**：答案正確，只涵蓋一支程式走過的路徑 / 參考模型＋coverage＋formal＋negative test / 下一集：從 RTL 到邏輯閘，pipeline 多切一級會更快嗎？ / CVA6 是 Eclipse Foundation AISBL 的商標；本影片未經 Eclipse Foundation 或 OpenHW 背書
- **畫面英文標題（`MainVideoEn`）**：No Failure Found Is Not the Same as No Bugs
- **畫面英文重點字卡**：A right answer covers only the paths one program took / Reference model + coverage + formal + negative tests / Next, Ep. 5: from RTL to gates. Does one more stage make it faster? / CVA6 is a trademark of Eclipse Foundation AISBL; this video is not endorsed by the Eclipse Foundation or OpenHW
- **程式化動畫規格**：Return to the picture of ch01_s01: result card '2080  PASS' and the question 'CVA6 沒有錯？ / Is CVA6 correct?'. With [ZH「不代表」 | EN "No"] the question mark is replaced by '走過的路徑，沒有出過影響答案的錯 / on the paths it took, no error changed the result'. Then the three cards of ch01_s03 return, each with its answer: card 1 '參考模型 / Reference model' with [ZH「獨立的標準答案」 | EN "independent answer"]; card 2 'Coverage、Formal' with [ZH「測過了哪些情況」 | EN "which situations were tested"]; card 3 'Negative test、植入錯誤 / bug injection' with [ZH「檢查真的抓得到錯」 | EN "the checks really catch errors"]. Last, end card with [ZH「下一集」 | EN "Next time"]: 'Ep. 5  從 RTL 到閘 / From RTL to Gates' with a small sketch of the load path cut by one extra register and '變快？變慢？ / faster? slower?'. Bottom of the end card, small but readable, the trademark sentence of the last bullet, held to the end.

**【中文旁白】**  
回到一開始的問題：程式算出正確答案，代表 CPU 沒有錯嗎？不代表。它最多只說明，這支程式走過的路徑，沒有出過影響答案的錯。要更有把握，就要有獨立的標準答案，要量出測過了哪些情況，要對關鍵的區塊做 formal 證明，還要確認檢查真的抓得到錯。就算都做了，也要說清楚哪些沒有檢查。下一集，我們把 RTL 變成真正的邏輯閘，看它能跑多快、佔多大面積。如果把 load 那一段 pipeline 多切一級，會變快，還是變慢？我們下一集見。

**【English Narration】**  
Back to where we started. The program got the right answer. Does that mean the CPU has no bugs? No. At most, it means that on the paths this program took, nothing went wrong that changed the result. To be more confident, you need an independent answer to compare against. You need to measure which situations were tested, prove the critical blocks with formal, and confirm that the checks really catch errors. And even after all that, you still have to say what was not checked. Next time, we turn the RTL into real logic gates and see how fast it runs and how much area it takes. If we split the load path with one more pipeline stage, does it get faster or slower? See you in the next episode.

---
