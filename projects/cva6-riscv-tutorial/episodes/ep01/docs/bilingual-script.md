# 中英雙語口述腳本審稿版（Bilingual Script Review）

> 本文件由 `validate_script.py` 依據 `scripts/script.json` 自動生成，供審閱技術內容、口述語氣與中英切換對齊狀況使用。

- **中文片名**：從一條 load 指令讀懂 64 位元 RISC-V 處理器 CVA6（第 1 集）：pipeline，從 5 個週期到 4 個週期
- **英文片名**：Reading the CVA6 RISC-V Processor Through One Load, Episode 1: The Pipeline, and How 5 Cycles Become 4
- **品牌識別**：角落浮水印 `assets/brand/arvinsa-logo-reverse.png`（公開教學版，已通過機密字詞與禁用技術詞審查）
- **語音設定**：中文男聲 `en-US-BrianMultilingualNeural` ／ 英文男聲 `en-US-BrianMultilingualNeural`
- **分鏡總數**：8 章、共 31 幕
- **預估總時長**：中文約 `20:49`、英文約 `22:25`；兩種語言各自成片

## 章節時長總覽

| 章節 | 標題 | 幕數 | 中文預估 | 英文預估 |
| :--- | :--- | :---: | :---: | :---: |
| Ch 1 | 開場：五集導覽與第一個實驗（Opening: Five Episodes and a First Experiment） | 4 | 02:36 | 02:50 |
| Ch 2 | 夠用的 RISC-V（Just Enough RISC-V） | 3 | 02:03 | 02:08 |
| Ch 3 | 為什麼要 pipeline：CVA6 的六級（Why a Pipeline, and CVA6's Six Stages） | 4 | 02:35 | 02:42 |
| Ch 4 | 前端：取指令，還要會猜（The Front End: Fetching and Guessing） | 5 | 03:27 | 03:42 |
| Ch 5 | Issue：資料準備好了嗎？（Issue: Is the Data Ready?） | 5 | 03:25 | 03:45 |
| Ch 6 | 運算單元：各要花多久？（Functional Units: How Long Does Each One Take?） | 3 | 01:59 | 02:10 |
| Ch 7 | Commit：依序提交，並回答這一集的問題（Commit, and the Answer） | 4 | 02:38 | 02:54 |
| Ch 8 | 自己動手（Try It Yourself） | 3 | 02:07 | 02:13 |

---

## Chapter 1｜開場：五集導覽與第一個實驗（Opening: Five Episodes and a First Experiment）

### `ch01_s00` — Opening Up a Real Processor: CVA6 (`diagram` · ZH ~14.4s / EN ~16.7s)

- **畫面中文標題（`MainVideoZh`）**：打開一顆真正的處理器：CVA6
- **畫面中文重點字卡**：處理器裡面怎麼運作？ / CVA6：開源的 64 位元 RISC-V 核心 / 五集系列，都跟著一條 load 指令走
- **畫面英文標題（`MainVideoEn`）**：Opening Up a Real Processor: CVA6
- **畫面英文重點字卡**：What happens inside a processor? / CVA6: an open-source, 64-bit RISC-V core / A five-part series that follows one load instruction
- **程式化動畫規格**：A large closed processor with a question mark on its lid; the series name under it. Cue (ZH '我們打開一顆真正的處理器' | EN 'we open up a real one'): the lid slides apart and uncovers the map of the series, unnamed: the core with a six-slot pipeline (instructions moving through it), cache and address translation, the bus with memory, devices and a Linux prompt, and below two strips, CVA6 =? reference and RTL to gates. Cue (ZH '它叫 CVA6' | EN "It's called CVA6"): the name CVA6 at the top, then open source, 64-bit, RISC-V core as they are spoken. Note: illustration.

**【中文旁白】**  
處理器天天都在用，它裡面到底怎麼運作？這個系列，我們打開一顆真正的處理器來看。它叫 CVA6，是開源的 64 位元 RISC-V 核心，電路的原始碼全部公開。

**【English Narration】**  
You use processors every day. But what actually happens inside one? In this series, we open up a real one and look. It's called CVA6: an open-source, 64-bit RISC-V core, so anyone can read the code that describes its circuits.

---

### `ch01_s04` — Five Episodes, One Instruction (`diagram` · ZH ~54.1s / EN ~59.6s)

- **畫面中文標題（`MainVideoZh`）**：五集，跟著同一條指令走
- **畫面中文重點字卡**：第 1 集 Pipeline：好幾條指令同時進行 / 第 2 集 快取與虛擬記憶體／第 3 集 從匯流排到 Linux / 第 4 集 驗證／第 5 集 從 RTL 到邏輯閘，以及安全開機 / 需要的基礎：正反器、組合邏輯、簡單的 Verilog
- **畫面英文標題（`MainVideoEn`）**：Five Episodes, One Instruction
- **畫面英文重點字卡**：Ep.1 Pipeline: several instructions at once / Ep.2 Caches & virtual memory / Ep.3 From the bus to Linux / Ep.4 Verification / Ep.5 From RTL to gates, and secure boot / You need: flip-flops, combinational logic, a little Verilog
- **程式化動畫規格**：The map of the first scene stays: core with a six-slot pipeline, cache and address translation beside it, bus / memory / devices / Linux outside, and below it two strips, CVA6 =? reference and RTL to gates. A cyan capsule 'ld' starts at the top and goes to each part as it is named; the part lights up and gets its episode number, title and one-line question: 1 Pipeline, 2 Caches and virtual memory／快取與虛擬記憶體, 3 From the bus to Linux／從匯流排到 Linux, 4 Verification／驗證, 5 From RTL to gates／從 RTL 到邏輯閘. Cue (ZH '最後看安全開機'): a green tag, 'secure boot／安全開機', in part 5. Cue (ZH '你只需要懂數位邏輯'): a box at the bottom with a flip-flop, an AND gate and one line of Verilog, 'what you need／需要的基礎'. Last cue (ZH '現在進入第一集'): the load returns to part 1, tag 'this episode／本集'.

**【中文旁白】**  
整個系列有五集，都跟著同一條指令走：load，從記憶體讀資料。第一集看 pipeline，也就是處理器怎麼讓好幾條指令同時進行。第二集看資料放在哪裡，也就是快取和虛擬記憶體。第三集離開核心，看匯流排和中斷，一路講到 Linux 開機。第四集要問：怎麼知道這顆處理器沒有做錯？第五集把 RTL，也就是用程式碼寫的電路，變成邏輯閘，看速度、面積和功耗。最後看安全開機，也就是怎麼確認開機載入的程式，真的是原廠的。你只需要懂數位邏輯：知道正反器和組合邏輯，看得懂簡單的 Verilog，就可以開始。現在進入第一集，先看一個小實驗，裡面的第一條指令，就是 load。

**【English Narration】**  
The series has five episodes, and each one follows the same instruction: the load, which reads data from memory. Episode one is about the pipeline: how a processor works on several instructions at once. Episode two asks where the data lives: caches and virtual memory. Episode three leaves the core for buses and interrupts, all the way to booting Linux. Episode four asks how we know the processor is right. Episode five turns RTL, the code that describes the circuit, into gates, and looks at speed, area, and power. It ends with secure boot: how the chip checks that the program it loads really is the vendor's. All you need is basic digital logic: flip-flops, combinational logic, and a little Verilog. We'll explain the rest. Now for episode one, which starts with a small experiment: a loop whose first instruction is our load.

---

### `ch01_s01` — Same Four Instructions, Swap Two: 5 Cycles Become 4 (`diagram` · ZH ~38.0s / EN ~41.7s)

- **畫面中文標題（`MainVideoZh`）**：同樣四條指令，對調兩條：5 週期變 4 週期
- **畫面中文重點字卡**：指令相同、答案相同，只有順序不同 / 一圈：5 週期 → 4 週期 / 一條指令都沒少，時間從哪裡省下來？
- **畫面英文標題（`MainVideoEn`）**：Same Four Instructions, Swap Two: 5 Cycles Become 4
- **畫面英文重點字卡**：Same instructions, same answer, different order / One loop iteration: 5 cycles -> 4 cycles / Not one instruction removed. Where did the time go?
- **程式化動畫規格**：Two code cards side by side, monospace. Left card, header 'sum_a': four rows 'ld a5,0(a4)', 'add a0,a0,a5', 'addi a4,a4,8', 'bne a4,a1,loop'. Right card, header 'sum_b': same rows with add and addi exchanged. Cue 1 (ZH '每一圈只有四條指令'): the left card appears row by row, each row with its short gloss: read / add up / next address / loop again (讀／加／下一個位址／再一圈). Cue 2 ('把中間兩條指令對調'): the left card is copied to the right and its two middle rows cross over with two curved arrows. Cue 3 ('從 5 個週期變成 4 個週期'): under the cards two bars of unit cells, left 5 cells labelled '5 cycles／週期', right 4 cells labelled '4 cycles／週期'. Cue 4 (last question): a large question mark on the missing fifth cell. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
這是一個把陣列加總的迴圈，每一圈只有四條指令：從記憶體讀一個數、把它加進總和、把位址移到下一格，再判斷要不要跑下一圈。現在只做一個改動，把中間兩條指令對調。加總的答案完全相同，可是在 CVA6 上，每一圈從 5 個週期變成 4 個週期，少了五分之一。一個週期，就是時脈從這個上緣到下一個上緣的時間。指令一條都沒少，時間是從哪裡省下來的？這就是這一集要回答的問題。

**【English Narration】**  
This loop adds up an array. Each iteration, or trip around the loop, takes just four instructions: read a number from memory, add it to the total, move the address to the next element, and decide whether to go again. Now make one change: swap the two in the middle. The answer is identical, but on CVA6, each iteration drops from five cycles to four, a fifth less. A cycle is the time from one rising clock edge to the next. We didn't remove a single instruction, so where did that time come from? That's the question for this episode.

---

### `ch01_s02` — A Closer Look at CVA6: The Design and Our Setup (`diagram` · ZH ~49.0s / EN ~52.1s)

- **畫面中文標題（`MainVideoZh`）**：多認識 CVA6：照 RISC-V 規格做的電路
- **畫面中文重點字卡**：RISC-V 是公開的指令集規格，不是電路 / CVA6：64 位元、6 級 pipeline、每週期最多發出 1 條指令 / RTL 模擬中已開機到 Linux / 本集的週期數：RTL 模擬，DRAM 是固定延遲的模型
- **畫面英文標題（`MainVideoEn`）**：A Closer Look at CVA6: The Design and Our Setup
- **畫面英文重點字卡**：RISC-V: an open instruction set, not a circuit / CVA6: 64-bit, 6-stage pipeline, at most 1 instruction issued per cycle / Boots Linux in RTL simulation / All cycle counts here: RTL simulation, fixed-latency DRAM model
- **程式化動畫規格**：Left third: a document icon titled 'RISC-V ISA' with the caption 'what each instruction does／每條指令做什麼'. An arrow labelled 'implemented by／實作' points to a chip block titled 'CVA6' in the centre with three tags: '64-bit', '6-stage pipeline', 'SystemVerilog, open source／開源'. Cue 1 (ZH '先多認識 CVA6'): the CVA6 block. Cue 2 ('RISC-V 是公開的規格'): the document and the arrow. Then (ZH '修正了一些錯誤'): three small tags appear one by one on the CVA6 block: 'bug fixes／修正錯誤', 'verification／驗證', 'RTL to gates／轉成邏輯閘'. Cue 3 ('開機到 Linux'): right third, a terminal card with the three lines 'OpenSBI', 'Linux', 'shell' and a check mark on each, caption 'RTL simulation／RTL 模擬'. Cue 4 ('全部來自 RTL 模擬'): a bottom strip 'Configuration cv64a60ax_nofd (no floating-point unit)｜RTL simulation｜fixed-latency DRAM model／無浮點單元｜RTL 模擬｜固定延遲的 DRAM 模型'. Small legal line, bottom left, during the whole scene: 'CVA6 is a trademark of Eclipse Foundation AISBL; this video is not endorsed by the Eclipse Foundation or OpenHW／CVA6 是 Eclipse Foundation AISBL 的商標；本影片未經 Eclipse Foundation 或 OpenHW 背書'

**【中文旁白】**  
回答之前，先多認識 CVA6 一點。這顆 64 位元的核心，是用 SystemVerilog 寫成的。它執行的是 RISC-V 指令集。RISC-V 是公開的規格，規定有哪些指令、每條指令做什麼；電路要怎麼做，由設計的人決定。這個系列看的電路，來自一個實際的專案：它以開源的 CVA6 為基礎，修正了一些錯誤，做了驗證，也把它轉成邏輯閘來分析。我們用的設定，每個週期最多只發出一條指令，結構還算單純；功能卻很完整，已經在 RTL 模擬裡開機到 Linux。要先說明，這一集的週期數全部來自 RTL 模擬，不是真實晶片的量測，記憶體也是延遲固定的模型。

**【English Narration】**  
Before we answer that, let's get to know CVA6 a little better. This 64-bit core is written in SystemVerilog. It runs the RISC-V instruction set. RISC-V is an open specification: it says which instructions exist and what each one does. How to build the circuit is up to the designer. The circuit in this series comes from a real project that starts from the open-source CVA6, fixes some bugs, verifies the result, and turns it into logic gates. The configuration we use issues at most one instruction per cycle, which keeps it fairly simple, yet it's complete: it has booted Linux in RTL simulation. One caveat: every cycle count in this episode comes from RTL simulation, not real silicon, and memory is a fixed-latency model.

---

## Chapter 2｜夠用的 RISC-V（Just Enough RISC-V）

### `ch02_s01` — Registers and Memory: Load, Compute, Store (`diagram` · ZH ~43.9s / EN ~46.2s)

- **畫面中文標題（`MainVideoZh`）**：暫存器與記憶體：先讀進來，算完再寫回去
- **畫面中文重點字卡**：32 個整數暫存器，本核心每個 64 位元；第 0 個永遠是 0 / 運算只用暫存器：先 load，算完再 store / a0 總和／a4 位址／a5 剛讀到的數／a1 結尾位址
- **畫面英文標題（`MainVideoEn`）**：Registers and Memory: Load, Compute, Store
- **畫面英文重點字卡**：32 integer registers, 64 bits each in this core; x0 is always 0 / Arithmetic works on registers only: load first, store after / a0 total / a4 address / a5 number just read / a1 end address
- **程式化動畫規格**：Left: a register file drawn as a ladder of 32 thin rows labelled x0 to x31, x0 with a fixed '0'. Right: a much taller column 'Memory／記憶體' with the array as a run of 64 cells. Between them two arrows: 'load' from memory to registers, 'store' from registers to memory; an ALU symbol sits below the register file with arrows only to and from the registers. Cue 1 (ZH '有 32 個整數暫存器'): register file, tag '32 x 64 bit'. Cue 2 ('記憶體大得多'): memory column. Cue 3 ('先用 load'): the load arrow, then the ALU loop, then the store arrow. Cue 4 ('我們的迴圈用到四個'): four rows light up and get name plates: 'a0 = total／總和' (amber), 'a4 = address of the next element／下一個元素的位址' (green), 'a5 = number just read／剛讀進來的數' (cyan), 'a1 = end of the array／陣列結尾' (violet); a4 and a1 also draw a pointer to a cell of the array.

**【中文旁白】**  
要看懂迴圈裡的那四條指令，先認識暫存器。處理器做運算之前，資料要先放進暫存器。RISC-V 有 32 個整數暫存器，在這顆核心裡，每個都是 64 位元，其中第 0 個永遠是 0。記憶體大得多，可是比較慢，而且裡面的資料不能直接拿來相加：要先用 load 指令讀進暫存器，算完之後，再用 store 指令寫回去。我們的迴圈用到四個暫存器：a0 放目前的總和，a4 放下一個元素的位址，a5 放剛讀進來的數，a1 放陣列結尾的位址。記住這四個角色，後面會一直用到。

**【English Narration】**  
Back to our loop. To read its four instructions, start with registers. Before a processor can compute on data, the data has to be in a register. RISC-V has thirty-two integer registers. In this core each holds sixty-four bits, and register zero always reads as zero. Memory is far bigger but slower, and you can't add numbers while they sit in it. You load them into registers, compute, then store the result back. Our loop uses four registers. a0 holds the running total. a4 holds the address of the next element. a5 holds the number we just read. a1 holds the address where the array ends. Keep those roles in mind.

---

### `ch02_s02` — The Four Instructions, One by One (`diagram` · ZH ~38.0s / EN ~41.2s)

- **畫面中文標題（`MainVideoZh`）**：四條指令，一條一條讀
- **畫面中文重點字卡**：ld a5,0(a4)：從位址 a4 讀 8 byte，放進 a5 / add a0,a0,a5：a0 ＝ a0 ＋ a5 / addi a4,a4,8：移到下一個 8 byte 的元素 / bne a4,a1,迴圈開頭：還沒到結尾就再跑一圈
- **畫面英文標題（`MainVideoEn`）**：The Four Instructions, One by One
- **畫面英文重點字卡**：ld a5,0(a4): read 8 bytes at address a4 into a5 / add a0,a0,a5: a0 = a0 + a5 / addi a4,a4,8: step to the next 8-byte element / bne a4,a1,loop: not at the end yet? Go again
- **程式化動畫規格**：Top left: C code card, 3 lines: 'for (p = a; p != a + 64; p++)' / '  sum += *p;' . Below it the four assembly rows of sum_a in large monospace. Right: the register strip a5, a0, a4, a1 with values, and the first four array cells holding 1, 2, 3, 4. One cue per instruction, in narration order: 'ld' row highlighted, value 1 flies from the cell a4 points at into a5; 'add' row, a0 goes 0 -> 1; 'addi' row, the a4 pointer moves one cell right, tag '+8'; 'bne' row, compare a4 with a1, a green loop-back arrow to the ld row labelled 'not equal: again／不相等：再一圈' and a grey arrow down labelled 'equal: leave／相等：離開'. Last cue ('會跑 64 圈'): counter '64 iterations／圈'. Footnote: 'the example fixes the order with inline assembly／範例用 inline assembly 固定指令順序'. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
一條一條讀。第一條 ld，load doubleword，用 a4 的值當位址，從記憶體讀 8 個 byte，放進 a5。第二條 add，把 a5 加進總和 a0。第三條 addi，把 a4 加上 8；一個元素佔 8 個 byte，所以加 8 就指到下一個元素。第四條 bne，意思是 branch if not equal，不相等就跳：a4 還不等於 a1，就跳回第一條，再跑一圈；相等了就往下走，離開迴圈。這四條合起來，就是 C 語言裡的一個 for 迴圈。陣列有 64 個元素，所以會跑 64 圈。

**【English Narration】**  
Let's read them one at a time. First, ld, load doubleword: use a4 as an address, read eight bytes from memory, and put them in a5. Second, add: add a5 to the total in a0. Third, addi: add eight to a4. Each element takes eight bytes, so that points at the next one. Fourth, bne, branch if not equal: while a4 differs from a1, jump back to the first instruction for another iteration. Once they match, fall through and leave the loop. Together, that's a for loop in C. The array has sixty-four elements, so it runs sixty-four times.

---

### `ch02_s03` — Compressed Instructions: The Same Work in 2 Bytes (`diagram` · ZH ~41.2s / EN ~40.8s)

- **畫面中文標題（`MainVideoZh`）**：壓縮指令：同樣的事，只用 2 byte
- **畫面中文重點字卡**：一般指令 4 byte／壓縮指令 2 byte / 我們的迴圈：2＋2＋2＋4＝10 byte，不是 16 / CVA6 在解碼時先展開
- **畫面英文標題（`MainVideoEn`）**：Compressed Instructions: The Same Work in 2 Bytes
- **畫面英文重點字卡**：Regular instruction: 4 bytes / compressed: 2 bytes / Our loop: 2 + 2 + 2 + 4 = 10 bytes, not 16 / CVA6 expands them during decode
- **程式化動畫規格**：Upper half: the four instructions of sum_a, each with its machine code in a box whose width is proportional to its size: 'ld 631c' (2 bytes), 'add 953e' (2), 'addi 0721' (2), 'bne feb71de3' (4). Cue 1 (ZH '機器碼'): the assembly text morphs into the hex boxes. Cue 2 ('縮成 2 個 byte'): size labels '2 bytes' x3 and '4 bytes'. Cue 3 ('只佔 10 個 byte'): the four boxes slide together into one bar '10 bytes'; a dashed outline of 16 bytes stays behind it. Cue 4 ('先把壓縮指令展開'): lower half, a flow '16-bit instruction -> compressed_decoder -> 32-bit instruction -> decoder', caption 'id_stage.sv'.

**【中文旁白】**  
處理器看到的不是這些文字，而是機器碼，一串 0 和 1。RISC-V 的一般指令長 4 個 byte。另外有一組壓縮指令，把常用的指令縮成 2 個 byte，做的事情一樣，程式卻比較小。我們的迴圈裡，ld、add、addi 都是 2 個 byte，只有 bne 是 4 個 byte，所以一整圈只佔 10 個 byte，而不是 16 個。CVA6 在解碼的時候，會先把壓縮指令展開成 4 byte 的指令，後面就不必另外做一套運算電路。不過長短混在一起，取指令會比較麻煩，等一下就會看到。

**【English Narration】**  
The processor doesn't see this text. It sees machine code: zeros and ones. A regular RISC-V instruction is four bytes long. There's also a set of compressed instructions that squeeze common operations into two bytes. They do the same work in a smaller program. In our loop, ld, add, and addi take two bytes each, and only bne takes four, so an iteration fits in ten bytes instead of sixteen. During decode, CVA6 expands each compressed instruction into its four-byte equivalent, so it needs no separate arithmetic hardware. Mixing sizes does complicate fetching, though, as we'll see shortly.

---

## Chapter 3｜為什麼要 pipeline：CVA6 的六級（Why a Pipeline, and CVA6's Six Stages）

### `ch03_s01` — Why Pipeline: Overlap the Work (`diagram` · ZH ~41.0s / EN ~43.3s)

- **畫面中文標題（`MainVideoZh`）**：為什麼要 pipeline：讓工作重疊
- **畫面中文重點字卡**：一條一條做：4 條 × 6 級＝24 週期 / 重疊做，理想情況：9 週期 / 每條指令還是走 6 級；變多的是單位時間做完的條數
- **畫面英文標題（`MainVideoEn`）**：Why Pipeline: Overlap the Work
- **畫面英文重點字卡**：One at a time: 4 instructions x 6 stages = 24 cycles / Overlapped, ideal case: 9 cycles / Each instruction still takes 6 stages; more finish per unit of time
- **程式化動畫規格**：Two charts on one cycle axis 1 to 24. Top chart 'one at a time／一條一條做': 4 instructions drawn end to end, each 6 cells long, total bracket '24 cycles／週期'. Bottom chart 'pipelined／pipeline': the same 4 bars of 6 cells, each starting one cycle after the previous, total bracket '9 cycles／週期'. Cells are numbered 1 to 6 (the stage). Cue 1 (ZH '一條完全做完'): top chart draws. Cue 2 ('級和級之間放一排正反器'): inset of combinational cloud - D flip-flop - cloud - D flip-flop with a clock line. Cue 3 ('重疊起來做'): bottom chart draws; from cycle 6 on, one tick per finished instruction. Cue 4 ('沒有變快'): highlight one 6-cell bar in both charts, same length, label 'latency unchanged／單條時間不變'. Mark the chart 'ideal, no waiting／理想情況，沒有等待'.

**【中文旁白】**  
一條指令要做好幾件事：從記憶體取出來、看懂它、準備資料、運算，最後寫回結果。最簡單的做法，是一條完全做完才開始下一條，可是這樣大部分的電路都在等。Pipeline 的想法，是把工作切成幾級，級和級之間放一排正反器，每個週期把手上的指令往下一級送。假設切成六級，四條指令一條一條做，要 24 個週期；重疊起來做，理想上只要 9 個。要注意，每條指令還是走六級，自己沒有變快；變多的，是同一段時間裡做完的條數。

**【English Narration】**  
One instruction involves several jobs: fetch it, work out what it is, get its data ready, compute, and write the result back. The simplest approach is to finish one instruction before starting the next, but then most of the hardware sits idle. A pipeline cuts the work into stages, puts a row of flip-flops between them, and moves every instruction forward one stage per cycle. With six stages, four instructions one at a time take twenty-four cycles. Overlapped, ideally, just nine. Notice that each instruction still goes through six stages. It didn't get faster. More of them finish in the same amount of time.

---

### `ch03_s02` — CVA6's Six Stages (`diagram` · ZH ~38.8s / EN ~37.9s)

- **畫面中文標題（`MainVideoZh`）**：CVA6 的六級
- **畫面中文重點字卡**：PC Gen → Fetch → Decode → Issue → Execute → Commit / Issue：資料準備好了才發出 / Commit：結果正式生效
- **畫面英文標題（`MainVideoEn`）**：CVA6's Six Stages
- **畫面英文重點字卡**：PC Gen -> Fetch -> Decode -> Issue -> Execute -> Commit / Issue: go only when the operands are ready / Commit: the result becomes official
- **程式化動畫規格**：Six boxes left to right joined by arrows, a thin vertical flip-flop bar between neighbours: '1 PC Gen', '2 Fetch', '3 Decode', '4 Issue', '5 Execute', '6 Commit'. Under each box one line, appearing when the narration names it: 'where to fetch next／下一個取指令位址', 'get it from the instruction cache／從指令快取拿進來', 'what is it, which registers／是什麼、用哪些暫存器', 'operands ready?／資料準備好了嗎？', 'compute or access memory／運算或讀寫記憶體', 'write the register／寫進暫存器'. A capsule 'ld' moves along the boxes in step with the narration. Last cue (ZH '今天的答案'): the Issue box gets a bright outline and the tag 'the answer is here／答案在這裡'.

**【中文旁白】**  
CVA6 的 pipeline 有六級。第一級 PC Generation，決定下一次要從哪個位址取指令；PC 是 program counter，存的就是這個位址。第二級 Fetch，從指令快取把指令拿進來；快取是核心裡一塊小而快的記憶體。第三級 Decode，看懂這是什麼指令、要用哪些暫存器。第四級 Issue，確認需要的資料都準備好了，才把指令發出去。第五級 Execute，真正做運算，或是讀寫記憶體。第六級 Commit，讓結果正式生效，寫進暫存器。今天的答案就藏在第四級，Issue。

**【English Narration】**  
CVA6's pipeline has six stages. One, PC Generation, picks the address to fetch from next. PC stands for program counter, which holds that address. Two, Fetch, brings the instruction in from the instruction cache, a small memory inside the core. Three, Decode, works out what the instruction is and which registers it uses. Four, Issue, checks that its data is ready, and only then sends it on. Five, Execute, computes or accesses memory. Six, Commit, makes the result official by writing the register. Today's answer is hiding in stage four: Issue.

---

### `ch03_s03` — Find the Stages in the RTL (`diagram` · ZH ~32.9s / EN ~35.4s)

- **畫面中文標題（`MainVideoZh`）**：在 RTL 裡找到這六級
- **畫面中文重點字卡**：PC Gen＋Fetch：frontend / 接著是 id_stage、issue_stage、ex_stage、commit_stage / Pipeline 暫存器就是一排正反器
- **畫面英文標題（`MainVideoEn`）**：Find the Stages in the RTL
- **畫面英文重點字卡**：PC Gen + Fetch: frontend / Then id_stage, issue_stage, ex_stage, commit_stage / A pipeline register is just a row of flip-flops
- **程式化動畫規格**：Top: the six stage boxes of the previous scene, small, with module names on a second row: a bracket over boxes 1 and 2 'frontend (cva6.sv:709)', then 'id_stage (:743)', 'issue_stage (:884)', 'ex_stage (:990)', 'commit_stage (:1157)'. Cue 1 (ZH '合在同一個 module'): the bracket, then the other names one by one. Cue 2 ('畫面上這段 RTL'): code card, title 'core/id_stage.sv:473-479', exactly these lines: 'always_ff @(posedge clk_i or negedge rst_ni) begin' / '  if (~rst_ni) begin' / '    issue_q <= '0;' / '  end else begin' / '    issue_q <= issue_n;' / '  end' / 'end'. The line 'issue_q <= issue_n;' is highlighted. Cue 3 ('組合邏輯算出下一個值'): beside the card, a drawing: cloud 'decode' -> wire 'issue_n' -> D flip-flop with clock -> wire 'issue_q' -> cloud 'issue'.

**【中文旁白】**  
打開 CVA6 最上層的檔案，可以直接找到這些級。前兩級合在同一個 module，叫 frontend；後面是 id_stage、issue_stage、ex_stage 和 commit_stage，一級一個。級和級之間的那排正反器，也看得到。畫面上這段 RTL 在 decode 的最後：每個時脈上緣，把這個週期解碼的結果存進 issue_q，下一個週期，issue stage 就拿它來用。這就是數位邏輯課學過的寫法：組合邏輯算出下一個值，正反器把它存起來。

**【English Narration】**  
Open CVA6's top-level file and you can find these stages directly. The first two share one module, called frontend. Then come id_stage, issue_stage, ex_stage, and commit_stage, one per stage. You can also see the flip-flops between them. This RTL sits at the end of decode: on every rising clock edge, it saves the decoded instruction into issue_q, and in the next cycle the issue stage works from it. It's the pattern you learned in class: combinational logic computes the next value, and flip-flops store it.

---

### `ch03_s04` — A Sharper Question: Where Is the Wasted Cycle? (`diagram` · ZH ~42.0s / EN ~45.4s)

- **畫面中文標題（`MainVideoZh`）**：把問題問準：浪費的那一個週期在哪裡？
- **畫面中文重點字卡**：Single-issue：每週期最多發出 1 條 / 4 條指令 → 至少 4 週期；對調後已經到下限 / 沒有做事的空格叫做 bubble / 三種來源：指令沒來／資料沒到／單元在忙
- **畫面英文標題（`MainVideoEn`）**：A Sharper Question: Where Is the Wasted Cycle?
- **畫面英文重點字卡**：Single-issue: at most 1 instruction per cycle / 4 instructions -> at least 4 cycles; the swapped loop is at the limit / An empty slot is called a bubble / Three causes: no instruction / no data / unit busy
- **程式化動畫規格**：Upper half: two rows of issue slots over a cycle axis 0 to 5. Row 'swapped／對調後': ld, addi, add, bne in slots 0 to 3, then the next ld in slot 4. Row 'original／原本': five slots, four coloured cells for ld, add, addi, bne and one empty cell, drawn as a loose cell to the right with a question mark (its position is not revealed yet). Cue 1 (ZH 'single-issue'): one cell per tick, label '1 per cycle／每週期 1 條'. Cue 2 ('最少要四個週期'): the swapped row, bracket '4 = minimum／下限'. Cue 3 ('浪費了一個週期'): the original row and the loose empty cell, label 'bubble'. Cue 4 ('來源有三種'): lower half, three cards in order: 'instruction not here yet／指令還沒取進來 -> Ch.4', 'data not ready／資料還沒算好 -> Ch.5', 'unit busy／運算單元在忙 -> Ch.6'. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
有了 pipeline，就可以把問題問得更準。CVA6 每個週期最多發出一條指令，這種設計叫 single-issue。迴圈一圈接著一圈重疊地跑，每一圈都要發出四條指令，所以每圈最少要四個週期。對調後的版本剛好是四個，已經到了下限。也就是說，是原本的版本每一圈都浪費了一個週期。Pipeline 裡這種沒有做事的空格，叫做 bubble，也就是氣泡。空格常見的來源有三種：下一條指令還沒取進來、要用的資料還沒算好，或是運算單元正在忙。接下來就一種一種看。

**【English Narration】**  
Now we can ask a sharper question. CVA6 issues at most one instruction per cycle, a design called single-issue. The iterations overlap too, one right after another, but each has four instructions to issue, so it needs at least four cycles. The swapped version takes exactly four, so it's already at the limit. So the real story is that the original loop wastes one cycle on every iteration. An empty slot like that is called a bubble. Bubbles commonly have three causes: the next instruction hasn't been fetched yet, the data it needs isn't ready, or the unit it needs is busy. Let's take them one at a time.

---

## Chapter 4｜前端：取指令，還要會猜（The Front End: Fetching and Guessing）

### `ch04_s01` — Fetch: 4 Bytes at a Time, Sometimes Half an Instruction (`diagram` · ZH ~38.8s / EN ~40.4s)

- **畫面中文標題（`MainVideoZh`）**：取指令：一次 4 byte，有時只拿到半條
- **畫面中文重點字卡**：前端每次取 4 byte / 我們的 bne 跨在兩次取指令之間，由 realign 接起來 / 小佇列把取指令和後面的級隔開
- **畫面英文標題（`MainVideoEn`）**：Fetch: 4 Bytes at a Time, Sometimes Half an Instruction
- **畫面英文重點字卡**：The front end fetches 4 bytes at a time / Our bne straddles two fetches; realign joins the halves / A small queue decouples fetch from the later stages
- **程式化動畫規格**：Top: byte strip of sum_a from address 0x700 to 0x70b with a heavy line every 4 bytes; blocks: ld at 0x700 (2 bytes), add at 0x702 (2), addi at 0x704 (2), bne at 0x706 (4, crossing the heavy line at 0x708). Label under the strip: '...700', '...704', '...708'. Cue 1 (ZH '每次從指令快取拿 4 個 byte'): a 4-byte window slides over the strip in three steps, 'fetch 1', 'fetch 2', 'fetch 3'. Cue 2 ('前半段在這一次'): bne's two halves flash in fetch 2 and fetch 3. Cue 3 ('realign'): both halves drop into a box 'instr_realign' and leave as one violet block 'bne'. Cue 4 ('放進一個小佇列'): a queue of 4 cells 'instruction queue／指令佇列' after the box, then an arrow to 'Decode'; when Decode pauses, the queue fills by one more cell. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
第一種空格，是指令還沒取進來。CVA6 的前端每次從指令快取拿 4 個 byte，可能是一條一般指令，或是兩條壓縮指令。麻煩的是，指令不一定對齊這個 4 byte 的邊界。我們的 bne 就是這樣：前半段在這一次取到的資料裡，後半段要等下一次。前端裡有一個叫 realign 的電路，專門把兩半接回一條完整的指令。整理好的指令先放進一個小佇列排隊。有了這個緩衝，後面偶爾停一下，前端還是可以先往前取。

**【English Narration】**  
The first cause: the instruction isn't here yet. CVA6's front end fetches four bytes at a time from the instruction cache. That could be one regular instruction or two compressed ones. The catch is that instructions don't always line up with those four-byte boundaries. Our bne is a real example: its first half arrives in one fetch and its second half in the next. A circuit called realign joins the halves back together. Complete instructions line up in a small queue. With that buffer, the front end can keep fetching ahead even when the later stages pause.

---

### `ch04_s02` — A Branch Forces the Front End to Guess (`diagram` · ZH ~43.9s / EN ~45.4s)

- **畫面中文標題（`MainVideoZh`）**：遇到分支，前端只能先猜
- **畫面中文重點字卡**：答案要到 Execute 才知道，可是下一次取指令不能等 / 猜對：我們的迴圈不浪費週期；猜錯：丟掉重來 / BHT：會不會跳／BTB：跳去哪裡／RAS：函式結束後回到哪裡
- **畫面英文標題（`MainVideoEn`）**：A Branch Forces the Front End to Guess
- **畫面英文重點字卡**：The answer comes in Execute; the next fetch cannot wait that long / Right guess: no cycle lost in our loop. Wrong guess: discard and refetch / BHT: taken or not? / BTB: where to jump? / RAS: where to return?
- **程式化動畫規格**：Top: the six stage boxes; a bne capsule at 'Fetch' with a fork behind it: upper path 'back to ld／跳回 ld', lower path 'go on／往下走'. Cue 1 (ZH '得等到第五級'): the Execute box shows 'a4 = a1 ?' and a dotted line 'answer known here／這裡才知道答案' back to the front end. Cue 2 ('前端就先猜'): the upper path lights up with a tag 'guess: taken／猜會跳'. Cue 3 ('猜對了'): green check 'no cycle lost／不浪費週期'; ('猜錯了'): red cross 'discard, refetch／丟掉重取'. Cue 4 ('三個小表格'): bottom row, three table icons: 'BHT 64 entries: taken or not?／會不會跳', 'BTB 16 entries: target of jumps through a register／經由暫存器跳躍的目的地', 'RAS depth 2: return address／函式返回位址'. The BHT icon stays highlighted with 'our loop uses this one／我們的迴圈用這個'.

**【中文旁白】**  
遇到 bne，前端就有麻煩了。要不要跳回去，得等到第五級比較完 a4 和 a1 才知道，可是前端馬上就要決定下一次去哪裡取指令。停下來等的話，每一圈都會多好幾個空格。所以前端就先猜，照猜的方向繼續取，這叫分支預測。在我們的迴圈裡，猜對了，一個週期都不浪費；猜錯了，就把取錯的指令丟掉，重新來過。CVA6 用三個小表格幫忙猜：BHT 記錄一條分支常不常跳，BTB 記錄某些跳躍的目的位址，RAS 記錄函式結束後要回到哪裡。這個迴圈靠的是 BHT。

**【English Narration】**  
When bne shows up, the front end has a problem. Whether it jumps back isn't known until stage five compares a4 with a1, but the front end has to pick the next fetch address right away. Waiting would add several bubbles to every iteration. So it guesses and keeps fetching. That's branch prediction. In our loop, guess right and no cycle is lost. Guess wrong, and the wrongly fetched instructions are thrown away. Three small tables help. The BHT records whether a branch tends to be taken. The BTB remembers where certain jumps go. The RAS remembers where to return after a function. Our loop relies on the BHT.

---

### `ch04_s03` — BHT: A 2-Bit Counter per Entry (`diagram` · ZH ~40.5s / EN ~45.4s)

- **畫面中文標題（`MainVideoZh`）**：BHT：每一格是一個 2 位元計數器
- **畫面中文重點字卡**：64 格，用分支的位址選其中一格 / 有跳 ＋1，沒跳 −1，到 0 或 3 就停 / 2、3 猜會跳；0、1 猜不跳
- **畫面英文標題（`MainVideoEn`）**：BHT: A 2-Bit Counter per Entry
- **畫面英文重點字卡**：64 entries, selected by the branch's address / Taken: +1, not taken: -1, stops at 0 and 3 / 2 or 3: predict taken / 0 or 1: predict not taken
- **程式化動畫規格**：Left: a table of 64 rows, the address of bne feeds a selector that lights one row, cell content 'valid' and 'counter'. Right: a state diagram of four circles 0, 1, 2, 3 in a row, arrows to the right '+1 taken／有跳', to the left '-1 not taken／沒跳', self loops at 0 and 3. Circles 0 and 1 grey under a bracket 'predict not taken／猜不跳', 2 and 3 violet under 'predict taken／猜會跳'. Cue 1 (ZH '有 64 格'): the table. Cue 2 ('2 位元的計數器'): the four circles. Cue 3 ('到頂或到底就停住'): the arrows and self loops. Cue 4 ('值是 2 或 3'): the brackets. Cue 5 ('要連續兩次'): a marker starts on 3, one 'not taken' moves it to 2 (still 'taken'), it stays the right guess for the next run of the loop.

**【中文旁白】**  
BHT 是 branch history table，分支歷史表，有 64 格，用分支指令的位址選出其中一格。每一格裡有一個 2 位元的計數器，值從 0 到 3：這條分支跳了一次就加 1，沒跳就減 1，到頂或到底就停住。值是 2 或 3，就猜會跳；0 或 1，就猜不跳。為什麼不只用一個位元？因為迴圈的最後一圈一定不跳，只有一個位元的話，馬上就改變主意，下次再進迴圈，第一圈就猜錯。有兩個位元，計到 3 之後，要連續兩次沒跳，才會改猜不跳。

**【English Narration】**  
The BHT, or branch history table, has sixty-four entries, and the branch's address selects one. Each entry holds a two-bit counter, from zero to three. Each time the branch is taken, add one. Each time it isn't, subtract one. It stops at either end. Two or three means predict taken; zero or one means predict not taken. Why not a single bit? Because the last iteration of a loop never jumps back. A single bit would change its mind right then and guess wrong the next time the loop starts. With two bits, once the counter reaches three, it takes two not-takens in a row to flip the prediction.

---

### `ch04_s04` — Seen in Simulation: Iteration 3 Is Mispredicted (`diagram` · ZH ~44.9s / EN ~48.8s)

- **畫面中文標題（`MainVideoZh`）**：實測看得到：第 3 圈猜錯
- **畫面中文重點字卡**：空的格子：改用固定規則「往回跳就猜會跳」（第 1、2 圈猜對） / 第一次更新：0 → 1，表格說「不跳」（第 3 圈猜錯） / 第二次更新：變成 2 → 一路猜對，直到迴圈結束
- **畫面英文標題（`MainVideoEn`）**：Seen in Simulation: Iteration 3 Is Mispredicted
- **畫面英文重點字卡**：Empty entry: fall back to 'backward branch = taken' (iterations 1, 2: right) / First update: counter 0 -> 1, now the table says 'not taken' (iteration 3: wrong) / Second update: 2 -> right until the loop ends
- **程式化動畫規格**：A row of iteration cards 1 to 5, and '64' after an ellipsis. Above each card the state of the BHT entry when that bne is predicted, below it the guess and a check or a cross: 1 'empty -> rule: taken', check; 2 'empty -> rule: taken', check; 3 'counter 1 -> not taken', red cross; 4 'counter 2 or more -> taken', check; 5 'counter 2 or more -> taken', check; 64 'taken', red cross with 'loop ends／迴圈結束'. Cue 1 (ZH '格子還是空的'): cards 1 and 2 with the rule 'backward = taken／往回跳＝猜會跳'. Cue 2 ('從 0 加到 1'): an arrow from the result of iteration 1's bne to the entry, the entry shows '0 -> 1'. Cue 3 ('第 3 圈就猜錯了'): card 3. Cue 4 ('變成 2'): cards 4 and 5. Corner note: 'waveform: the bne of iteration 2 was fetched before the first update／波形確認：第 2 圈的 bne 在第一次更新之前就取進來了'. Small source line: 'frontend.sv:289-298'.

**【中文旁白】**  
實測裡，這個表格真的猜錯過。第一次跑迴圈時，這條 bne 對應的格子還是空的，前端就改用一條固定的規則：往回跳的分支，一律猜會跳。迴圈正是往回跳，所以第 1 圈猜對；第 2 圈的 bne 取進來時，格子還沒更新，用同一條規則，也猜對。等第 1 圈的 bne 算出結果，這一格才從 0 加到 1。從這時候起，前端改看表格，而 1 代表猜不跳，所以第 3 圈就猜錯了。再更新一次，變成 2，之後就一路猜對，直到迴圈結束那一次。這不是電路壞了，是預測器還在累積紀錄。

**【English Narration】**  
In our measurements, this table really does get one wrong. The first time the loop runs, the entry for this bne is empty, so the front end falls back on a fixed rule: a backward branch is assumed taken. Loops jump backward, so iteration one is guessed correctly. So is iteration two, because its bne is fetched before the entry gets any update. When the first bne resolves, the entry goes from zero to one. Now the front end trusts the table, and one means not taken, so iteration three is guessed wrong. One more update makes it two, and every guess is right until the loop ends. The circuit isn't broken. It's still building up history.

---

### `ch04_s05` — The Price of a Wrong Guess: 5 Cycles (`diagram` · ZH ~38.5s / EN ~42.1s)

- **畫面中文標題（`MainVideoZh`）**：猜錯一次的代價：5 個週期
- **畫面中文重點字卡**：第 3 圈花 9 個週期，平常是 4 個 / Pipeline 的前半段要重新填滿 / 另一個量測程式：每次猜錯 5.00 個週期
- **畫面英文標題（`MainVideoEn`）**：The Price of a Wrong Guess: 5 Cycles
- **畫面英文重點字卡**：Iteration 3: 9 cycles instead of 4 / The front half of the pipeline has to refill / Repository benchmark: 5.00 cycles per misprediction
- **程式化動畫規格**：Timeline of sum_b, pass 1, iteration 3, cycle axis 0 to 9. Row 'issue': ld 0, addi 1, add 2, bne 3, empty slots 4 to 8, next ld 9. Above the five empty slots five step cards, one per sentence: cycle 4 'Execute: bne resolves, guess was wrong; younger instructions discarded／bne 算完，發現猜錯，作廢取錯的指令', cycle 5 'PC Gen: correct address／改用正確的位址', cycle 6 'Fetch: instruction cache／指令快取送回', cycle 7 'front end: align, queue／整理、放進佇列', cycle 8 'Decode／解碼'. Then ld lands on cycle 9. Cue 'normally' : a ghost ld at cycle 4 labelled 'right guess: here／猜對的話在這裡', with a bracket '+5' from 4 to 9. Bottom line: '08_perf benchmark: 5.00 cycles per misprediction／每次預測錯誤 5.00 週期'. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
猜錯一次要付出多少？對調後的版本，第 3 圈花了 9 個週期，比平常多 5 個。波形裡看得到這 5 個空格。第一格，bne 在 execute 算完，發現猜錯，後面取錯的指令全部作廢。第二格，前端改用正確的位址去取。第三格，指令快取把資料送出來。第四格，前端整理指令，放進佇列。第五格，解碼。再下一個週期，正確的 ld 才能發出。也就是說，pipeline 的前半段要重新填滿一次；前段切得越多級，猜錯的代價就越大。

**【English Narration】**  
What does a wrong guess cost? In the swapped version, iteration three takes nine cycles, five more than usual. The waveform shows where those bubbles come from. One: bne finishes in execute, the guess was wrong, and everything fetched after it is discarded. Two: the front end switches to the correct address. Three: the instruction cache delivers the data. Four: the front end lines up the instruction and queues it. Five: decode. Only in the next cycle can the correct ld issue. The front half of the pipeline has to refill, so more stages up front make a wrong guess costlier.

---

## Chapter 5｜Issue：資料準備好了嗎？（Issue: Is the Data Ready?）

### `ch05_s01` — Data Dependence: Who Has to Wait for Whom (`diagram` · ZH ~42.0s / EN ~45.0s)

- **畫面中文標題（`MainVideoZh`）**：資料相依：誰必須等誰
- **畫面中文重點字卡**：ld 寫 a5，add 讀 a5：add 一定要等 / addi 不需要 a5，也不需要 a0：可以移到 add 前面 / bne 需要新的 a4：一定要排在 addi 後面
- **畫面英文標題（`MainVideoEn`）**：Data Dependence: Who Has to Wait for Whom
- **畫面英文重點字卡**：ld writes a5, add reads a5: add must wait / addi needs neither a5 nor a0: it may move ahead of add / bne needs the new a4: it must stay behind addi
- **程式化動畫規格**：The four instructions of sum_a as nodes in a column. Dependence arrows from writer to reader, each labelled with the register: ld -> add 'a5', addi -> bne 'a4'. Cue 1 (ZH 'ld 把讀到的數放進 a5'): the first arrow, thick cyan. Cue 2 ('再看 addi'): addi's registers shown 'reads a4, writes a4／讀 a4、寫 a4', no arrow to add. Cue 3 ('可以排到 add 前面'): addi and add swap places, both arrows stay valid (pointing downwards), green check 'same answer／答案相同'. Cue 4 ('bne 要比較的是'): the second arrow is highlighted. Last cue ('中間隔了一條'): the arrow ld -> add is now longer, tag 'one unrelated instruction in between／中間多了一條不相干的指令'. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
第二種空格，是資料還沒準備好，也是今天的重點。ld 把讀到的數放進 a5，下一條 add 馬上要用 a5。前面寫、後面讀同一個暫存器，叫做資料相依，後面那條一定要等前面的結果。再看 addi：它只讀寫 a4，跟 a5 和 a0 都沒有關係；而 ld 排在它前面，用的是還沒加 8 的 a4。所以 addi 可以排到 add 前面，答案不會變。bne 要比較的是加過 8 的 a4，所以一定要排在 addi 後面。對調真正改變的，只有 ld 和 add 的中間隔了一條不相干的指令。

**【English Narration】**  
The second cause, and today's main topic: data that isn't ready. ld puts a number into a5, and the very next instruction, add, needs a5. When one instruction writes a register and a later one reads it, that's a data dependence, and the later one must wait. Now look at addi. It only touches a4, not a5 or a0, and the ld ahead of it uses a4 before the eight is added. So addi can move ahead of add without changing the answer. bne needs the updated a4, so it stays behind addi. The swap changes just one thing: an unrelated instruction now sits between ld and add.

---

### `ch05_s02` — The Scoreboard: 8 Slots for Unfinished Business (`diagram` · ZH ~40.7s / EN ~45.8s)

- **畫面中文標題（`MainVideoZh`）**：Scoreboard：用 8 格記住還沒結束的指令
- **畫面中文重點字卡**：每發出一條就佔一格，共 8 格 / 記錄：要寫哪個暫存器、結果、做完了沒 / Issue 拿來源暫存器跟每一格比對
- **畫面英文標題（`MainVideoEn`）**：The Scoreboard: 8 Slots for Unfinished Business
- **畫面英文重點字卡**：One entry per issued instruction, 8 in total / Records: destination register, result, finished or not / Issue compares its source registers with every entry
- **程式化動畫規格**：A table of 8 rows (0 to 7), columns 'instruction／指令', 'rd (writes)／寫入', 'result／結果', 'done?／完成'. Cue 1 (ZH '指令一發出，就佔一格'): row 0 'ld | a5 | - | no', row 1 'addi | a4 | - | no'. Cue 2 ('結果也先存進同一格'): row 1 gets a result value and 'yes'. Cue 3 ('等正式提交了'): row 0 then row 1 clear. Cue 4 ('拿它的來源暫存器'): below the table the waiting instruction 'add a0,a0,a5'; its 'a5' sends a comparison line to the rd column of all rows, row 0 answers. Three outcome tags: 'in the register file／在暫存器', 'in the table／在表格裡', 'not ready yet／還沒算好'. Order of the cues in the picture: refill all 8 rows after cue 3, before cue 4 (nothing can issue past the waiting add). Cue 5 ('8 格都滿了'): the full table and the issue stage get a red outline and 'nothing new can issue'. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
要知道資料準備好了沒，處理器得記住每一條還沒結束的指令。CVA6 用的是一張叫 scoreboard 的表，一共 8 格，照順序循環使用。指令一發出，就佔一格，記下它要寫哪個暫存器；算完之後，結果也先存進同一格，並且標成完成；等正式提交了，這一格才空出來。新的指令要發出之前，issue stage 會拿它的來源暫存器，跟每一格比對，就知道要的資料是已經在暫存器裡、在這張表裡，還是還沒算好。8 格都滿了，就先不能發新的指令。

**【English Narration】**  
To know whether data is ready, the processor tracks every unfinished instruction in a table called the scoreboard. It has eight entries, used in order, round and round. When an instruction issues, it takes an entry, which records the register it will write. When its result is computed, that goes into the same entry, marked done. The entry is freed only when the instruction commits. Before a new instruction issues, the issue stage compares its source registers with every entry. That tells it whether the data is in the register file, in this table, or not ready yet. If all eight entries are full, nothing new can issue for now.

---

### `ch05_s03` — Issue in Order, Finish out of Order (`diagram` · ZH ~39.3s / EN ~42.9s)

- **畫面中文標題（`MainVideoZh`）**：依序發出，但不一定依序做完
- **畫面中文重點字卡**：第一次讀陣列：ld 等了 17 個週期才拿到資料 / 後發出的 addi，早 15 個週期做完 / add 需要 a5：停住，後面的也跟著停
- **畫面英文標題（`MainVideoEn`）**：Issue in Order, Finish out of Order
- **畫面英文重點字卡**：First pass: the ld waits 17 cycles for its data / addi, issued after it, finishes 15 cycles earlier / add needs a5: it waits, and so does everything behind it
- **程式化動畫規格**：Timeline of sum_b, pass 1, iteration 1, cycle axis 0 to 18 (0 = issue of ld). Row ld: 'issue' at 0, a long hatched bar 'waiting for memory／等記憶體', 'result' at 17. Row addi: 'issue' at 1, 'result' at 2. Row add: arrives at the issue stage at 2, hatched 'waits for a5／等 a5' until 16, 'issue' at 17. Row bne: 'issue' at 18. Cue 1 (ZH '過了 17 個週期'): the ld row. Cue 2 ('緊跟在後面的 addi'): the addi row, then a bracket '15 cycles earlier／早 15 個週期' between 2 and 17. Cue 3 ('亂序寫回'): inset, scoreboard with row addi 'done' above an unfinished row ld. Cue 4 ('add，它需要 a5'): the add row and, behind it, a queue of dimmed instructions with a lock. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
指令一定照程式的順序發出，卻不一定照順序做完。例如對調後的版本第一次讀陣列時，資料不在快取裡，ld 發出之後，過了 17 個週期才拿到結果。緊跟在後面的 addi 不需要那筆資料，隔一個週期就發出，再過一個週期就算完，比前面的 ld 早了 15 個週期。結果先回來的，先寫進自己在 scoreboard 的那一格，這叫亂序寫回。至於 add，它需要 a5，只能停在 issue stage 等。發出要照順序，所以 add 一停，後面的也跟著停。

**【English Narration】**  
Instructions always issue in program order, but they don't always finish in order. For example, the first time the swapped version reads the array, the data isn't in the cache, and ld gets its result seventeen cycles after it issues. The addi behind it doesn't need that data. It issues one cycle later and finishes one cycle after that, fifteen cycles ahead of the ld. Whichever result comes back first goes into its own scoreboard entry first. That's out-of-order write-back. The add, though, needs a5, so it waits in the issue stage. And since issue is in order, everything behind it waits too.

---

### `ch05_s04` — Forwarding: Don't Wait for the Register File (`diagram` · ZH ~40.2s / EN ~43.8s)

- **畫面中文標題（`MainVideoZh`）**：Forwarding：不必等結果寫進暫存器
- **畫面中文重點字卡**：暫存器要到提交時才寫入 / Forwarding：從寫回 port 直接接走結果 / ALU 結果 → 相依的指令：沒有空格
- **畫面英文標題（`MainVideoEn`）**：Forwarding: Don't Wait for the Register File
- **畫面英文重點字卡**：The register is written only at commit / Forwarding: take the result straight from the write-back port / ALU result -> dependent instruction: no bubble
- **程式化動畫規格**：Left: a circuit sketch: Execute box with an output bus 'write-back／寫回' going to the scoreboard and on to 'commit' and 'register file' (long path, grey), and a short bright path from the same bus back into the operand multiplexer of the Issue box, labelled 'forwarding'. Cue 1 (ZH '要等提交才算'): the long path. Cue 2 ('forwarding'): the short path. Cue 3 ('畫面上這段 RTL'): code card on the right, title 'core/issue_read_operands.sv:537-542', exactly: 'for (int unsigned i = 0; i < CVA6Cfg.NrWbPorts; i++) begin' / '  if (fwd_i.wb[i].valid && !fwd_i.wb[i].ex_valid) begin' / '    fwd_res[fwd_i.wb[i].trans_id] = fwd_i.wb[i].data;' / '    fwd_res_valid[fwd_i.wb[i].trans_id] = 1'b1;' / '  end' / 'end'; highlight the two assignments. Cue 4 ('例如 addi'): bottom strip with two cycles of sum_a: cycle 3 'addi issues／發出'; cycle 4 'addi in the ALU -> new a4' with a curved arrow inside the same cycle to 'bne issues／發出', caption 'same cycle, no bubble／同一個週期，沒有空格'. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
結果存進 scoreboard，還不算寫進暫存器，要等提交才算。每次都等到那時候，就太慢了。所以 CVA6 用了 forwarding，直接轉送：運算單元送出結果的出口，叫寫回 port；結果一出現，issue stage 在同一個週期就把它接過來，當成下一條指令的輸入。畫面上這段 RTL 就在做這件事：檢查每一個寫回 port，只要有結果，就記下它的值，並且標成可以用。例如 addi 在這個週期算出新的 a4，bne 在同一個週期，就可以帶著新的 a4 發出，中間沒有空格。

**【English Narration】**  
Putting a result in the scoreboard isn't the same as writing the register. That happens only at commit. Always waiting for that would be slow. So CVA6 uses forwarding. Each unit sends its results out through a write-back port. As soon as one appears, the issue stage picks it up in the same cycle as an input for the next instruction. This RTL does exactly that: it checks every write-back port, and if a result is there, records the value and marks it available. For example, while addi computes the new a4, bne can issue in that very same cycle, with no bubble in between.

---

### `ch05_s05` — When Can a Load's Result Be Used? (`diagram` · ZH ~42.4s / EN ~47.5s)

- **畫面中文標題（`MainVideoZh`）**：Load 的結果，什麼時候能用？
- **畫面中文重點字卡**：第 1 週期：算位址，向資料快取要資料 / 第 2 週期：資料回來，add 這時才能發出 / ALU 的結果第 1 週期就有，早一個週期 / 這個空格叫做 load-use 延遲
- **畫面英文標題（`MainVideoEn`）**：When Can a Load's Result Be Used?
- **畫面英文重點字卡**：Cycle 1: compute the address, ask the D-cache / Cycle 2: the data comes back; only now can add issue / An ALU result is ready in cycle 1, one cycle earlier / The empty slot has a name: load-use delay
- **程式化動畫規格**：Upper half, timeline of sum_a (pass 2) with cycles 0, 1, 2, 3. Row ld: 0 'issue／發出', 1 'address -> D-cache／算位址、問快取', 2 'data／資料回來'. Row add: 1 empty slot 'a5 not ready: stall／a5 還沒好：停', 2 'issue／發出' with an arrow from ld's data in the same cycle. For comparison a dimmed row 'if it were an ALU instruction／如果是 ALU 指令': 0 issue, 1 result. Cue 1 (ZH '第 0 週期') to cue 3 ('第 2 週期') draw the ld row; cue 4 ('晚了一個') the comparison row; cue 5 ('只能停一個週期') the add row. Lower half, code card, title 'core/issue_read_operands.sv:595-601', exactly: 'if (rs2_has_raw[i]) begin' / '  if (rs2_valid[i]) begin' / '    forward_rs2[i] = 1'b1;' / '  end else begin  // the operand is not available -> stall' / '    stall_raw[i] = 1'b1;' / '    stall_rs2[i] = 1'b1;' / '  end'; highlight 'stall_raw[i] = 1'b1;'. Note beside it: 'rs2 of add = a5／add 的 rs2 就是 a5'. Cue: 'ZH 畫面上這段 RTL'. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
那 load 呢？把 ld 發出的週期當成第 0 週期。第 1 週期，LSU，也就是負責讀寫記憶體的單元，算出位址，把請求送進資料快取。第 2 週期，資料才回來。如果是做加法的 ALU，第 1 週期就有結果，load 晚了一個週期。所以緊跟在後面的 add，在第 1 週期檢查資料時，發現 a5 還沒好，只能停一個週期。畫面上這段 RTL 就是這個判斷：有相依，結果又還不能用，就拉高 stall。這個空格，叫做 load-use 延遲。而且這還是最快的情況，也就是資料已經在快取裡。

**【English Narration】**  
What about a load? Call the cycle when ld issues cycle zero. In cycle one, the LSU, the unit that handles memory access, computes the address and sends a request to the data cache. In cycle two, the data comes back. The ALU, which does our additions, has its result in cycle one. A load is one cycle later. So when the add right behind it checks for a5 in cycle one, it isn't ready, and add has to wait a cycle. This RTL decides: if there's a dependence and no result yet, assert stall. That bubble is called the load-use delay. And that's the best case, with the data already in the cache.

---

## Chapter 6｜運算單元：各要花多久？（Functional Units: How Long Does Each One Take?）

### `ch06_s01` — ALU and Branch Unit: One Cycle (`diagram` · ZH ~37.3s / EN ~41.7s)

- **畫面中文標題（`MainVideoZh`）**：ALU 與 branch unit：一個週期
- **畫面中文重點字卡**：一個 ALU：加減、移位、邏輯、比較，純組合邏輯 / Branch unit：拿結果跟當初的猜測對照 / add、addi、bne 執行的那個週期就有結果
- **畫面英文標題（`MainVideoEn`）**：ALU and Branch Unit: One Cycle
- **畫面英文重點字卡**：One ALU: add, shift, logic, compare; purely combinational / Branch unit: compares the outcome with the guess / add, addi and bne finish in the cycle they execute
- **程式化動畫規格**：The Execute stage opens into four blocks: 'ALU', 'Branch unit', 'Multiplier / Divider／乘法器、除法器', 'LSU'. In this scene the first two are lit. Cue 1 (ZH '先看最快的 ALU'): ALU block with the operand inputs a and b, a cloud of logic and the result, a one-cycle clock bar under it, tag 'combinational／組合邏輯'. Cue 2 ('Branch unit 也是一個週期'): branch block with two inputs 'ALU compare: a4 != a1 ?' and 'guess from the front end／前端的猜測', output 'mispredict?／猜錯了嗎？' going back to the front end. Cue 3 ('add、addi、bne'): the three capsules pass through their blocks. Cue 4 ('只有一個 ALU'): tag 'NrALUs = 1' next to '1 issue per cycle／每週期發出 1 條'. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
第三種空格，是運算單元正在忙。先看最快的 ALU，它負責加減、移位、邏輯運算和比較大小。ALU 是純粹的組合邏輯，輸入送進去，同一個週期就有結果，相依的下一條不用多等。Branch unit 也是一個週期：它拿 ALU 的比較結果，跟前端當初猜的方向對照，不一樣，就發出猜錯的訊號。迴圈裡的 add 和 addi 用 ALU，bne 則是兩個都用到。整顆核心只有一個 ALU，每個週期最多發出一條指令，剛好夠用。

**【English Narration】**  
The third cause is a busy unit. Let's start with the fastest one, the ALU. It handles addition, subtraction, shifts, logic, and comparisons. It's purely combinational: inputs go in, and the result comes out in the same cycle, so a dependent instruction right behind it doesn't have to wait. The branch unit also takes one cycle. It checks the ALU's comparison against the front end's guess, and if they disagree, it signals a misprediction. In our loop, add and addi use the ALU, and bne uses both. There's only one ALU, but at one instruction per cycle, one is enough.

---

### `ch06_s02` — Multiply Takes 2 Cycles, Divide Many More (`diagram` · ZH ~46.1s / EN ~49.6s)

- **畫面中文標題（`MainVideoZh`）**：乘法要 2 個週期，除法要很多個
- **畫面中文重點字卡**：乘法器：中間有一級正反器；實測 2.24 週期 / 除法器：一步算一個位元；實測 62 位元的數 65 週期，11 位元的 14 週期 / 除法進行中，不能再發出 ALU、分支、乘法
- **畫面英文標題（`MainVideoEn`）**：Multiply Takes 2 Cycles, Divide Many More
- **畫面英文重點字卡**：Multiplier: one pipeline register inside; measured 2.24 cycles / Divider: one bit per step; measured 65 cycles for a 62-bit number, 14 for an 11-bit one / While dividing, no new ALU, branch or multiply can issue
- **程式化動畫規格**：Two blocks. Left 'Multiplier／乘法器': cloud - flip-flop bar - output, two clock ticks, label 'measured／實測 2.24'. Right 'Divider／除法器': one subtract block with a feedback loop through a register, a step counter running, label 'measured／實測 65 (62-bit number / 3, plus one ori／62 位元的數 ÷ 3，加一條 ori), 14 (11-bit number／11 位元的數)'. Bottom: horizontal bar chart 'cycles until a dependent instruction can go／相依的指令要等多久', bars: ALU 1 (from the waveform), mul 2.24, load hit 2.13, div + ori 14 (11-bit dividend／被除數 11 位元), div + ori 65 (62-bit dividend／被除數 62 位元); note on the mul and load bars 'includes loop overhead of the test program／含量測程式本身的開銷'. Cue 1 (ZH '乘法器中間放了一級'): left block. Cue 2 ('除法更慢'): right block. Cue 3 ('65 個週期'): bar chart. Cue 4 ('沒做完之前'): a divide in progress, and behind it add, bne and mul with locks at the issue stage; ld and store stay unlocked.

**【中文旁白】**  
乘法的電路比較大，所以乘法器中間放了一級正反器，要兩個週期。用一長串相依的乘法去量，平均 2.24 個週期，零頭是量測程式的開銷。除法更慢：除法器反覆使用同一套電路，一步只算出答案的一個位元，要走幾步，還要看數字的大小。同樣是除以 3，再加上一條配合用的指令，被除數有 62 個位元時，要 65 個週期；只有 11 個位元時，14 個週期就夠。而且除法還沒做完之前，ALU、分支和乘法的指令都不能再發出，就算跟這個除法毫無關係。這就是單元在忙造成的空格。

**【English Narration】**  
Multiplication needs a bigger circuit, so the multiplier has a row of flip-flops in the middle and takes two cycles. Measured with a long chain of dependent multiplies, it averages 2.24 cycles each; the extra fraction is test-program overhead. Division is slower. The divider reuses the same circuit over and over, producing one bit of the answer per step, and the number of steps depends on the operands. Dividing by three, plus one helper instruction, takes 65 cycles when the number is 62 bits long, but only 14 when it is 11 bits long. And until it finishes, no ALU, branch, or multiply instruction can issue, even if it's unrelated. That's a bubble caused by a busy unit.

---

### `ch06_s03` — LSU: Loads Read Early, Stores Write Late (`diagram` · ZH ~35.9s / EN ~39.2s)

- **畫面中文標題（`MainVideoZh`）**：LSU：load 提早讀，store 最後才寫
- **畫面中文重點字卡**：Load：每週期最多開始一筆，可以同時有好幾筆在等 / Store：位址和資料先放在 store buffer / 提交之後，才真的改到記憶體
- **畫面英文標題（`MainVideoEn`）**：LSU: Loads Read Early, Stores Write Late
- **畫面英文重點字卡**：Load: up to one new load per cycle, several may be in flight / Store: address and data wait in the store buffer / Memory changes only after the store commits
- **程式化動畫規格**：The LSU block split in two lanes. Lane 'load': 'address／算位址' -> 'D-cache' -> 'result to write-back／結果送去寫回'; three ld capsules follow each other one cycle apart. Lane 'store': 'address + data／位址＋資料' -> box 'store buffer' with two sections 'not committed: 4／未提交' and 'committed: 4／已提交' -> 'D-cache'. Cue 1 (ZH '一筆接一筆'): load lane. Cue 2 ('Store 就不一樣'): store lane up to the first section. Cue 3 ('等這條指令真正提交'): a signal 'commit' opens a gate between the two sections. Cue 4 ('前面的指令還可能出錯'): replay with an older instruction turning red; the entry in the first section is erased and nothing reaches the D-cache.

**【中文旁白】**  
最後是 LSU，load-store unit。Load 可以一筆接一筆地處理，不必等前一筆的資料回來，才開始下一筆。Store 就不一樣，因為記憶體一旦改了，就很難收回。所以執行 store 的時候，只是把位址和資料放進一個叫 store buffer 的小佇列；等這條指令真正提交，才准它往快取寫。為什麼要分成兩步？因為排在它前面的指令還可能出錯，真的出錯時，這個 store 就不應該發生。這就帶到最後一級：commit。

**【English Narration】**  
Last comes the LSU, the load-store unit. It can handle loads back to back, without waiting for one load's data before starting the next. Stores are different, because once memory has changed, it's hard to take back. So when a store executes, it only puts its address and data in a small queue called the store buffer. It may write to the cache only after it commits. Why two steps? Because an instruction ahead of it might still fail, and then this store should never happen. That brings us to the last stage: commit.

---

## Chapter 7｜Commit：依序提交，並回答這一集的問題（Commit, and the Answer）

### `ch07_s01` — Commit in Order, So Exceptions Are Precise (`diagram` · ZH ~41.0s / EN ~43.8s)

- **畫面中文標題（`MainVideoZh`）**：依序提交，才有精確例外
- **畫面中文重點字卡**：Commit 從最老的指令開始看 / ld 出錯：後面的結果還在 scoreboard，清掉就好 / 暫存器剛好停在 ld 之前的狀態
- **畫面英文標題（`MainVideoEn`）**：Commit in Order, So Exceptions Are Precise
- **畫面英文重點字卡**：Commit starts from the oldest instruction / ld fails: younger results are still in the scoreboard, simply discard them / The registers look as if execution stopped right before the ld
- **程式化動畫規格**：Left: scoreboard with rows from oldest to youngest: ld, addi; below it, as not issued yet: add (needs a5), bne (behind add). Right: register file with a0, a4, a5. A gate 'commit' between them, open only at the oldest row. Cue 1 (ZH '最老的指令開始看'): a pointer 'oldest／最老' on ld. Cue 2 ('位址不合法'): row ld turns red 'exception／例外', row addi shows 'done／完成' with the new a4 inside the table, the register a4 on the right still holds the old value. Cue 3 ('整張表清掉'): all rows vanish; registers unchanged, green outline 'state right before ld／ld 之前的狀態'. Cue 4 ('精確例外'): title tag 'precise exception／精確例外', and an arrow to a box 'operating system handler／作業系統的處理程式'. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
指令可以亂序做完，但一定依序提交。Commit stage 從 scoreboard 裡最老的指令開始看：它做完了，也沒有出錯，才把結果寫進暫存器。這是為了應付出錯的時候。假設 ld 的位址不合法，就會產生例外：處理器要停下程式，跳去執行作業系統的處理程式。這時候，後面的 addi 可能早就算完了，可是還沒提交，結果只在 scoreboard 裡，把整張表清掉就好。作業系統看到的暫存器，剛好停在 ld 之前，後面的指令就像從來沒有執行過。這叫做精確例外。

**【English Narration】**  
Instructions can finish out of order, but they always commit in order. The commit stage starts from the oldest instruction in the scoreboard. Only when that one is done, with no error, is its result written to the register file. Why? Because things go wrong. Suppose ld uses an illegal address. That raises an exception: the processor stops the program and jumps to a handler in the operating system. The addi behind it may have finished long ago, but it hasn't committed, so clearing the scoreboard gets rid of its result. The registers look exactly as they did before the ld. That's a precise exception.

---

### `ch07_s02` — Up to Two Commits per Cycle (`diagram` · ZH ~37.8s / EN ~40.8s)

- **畫面中文標題（`MainVideoZh`）**：一個週期最多提交兩條
- **畫面中文重點字卡**：有兩個 commit port；第二條只能跟著第一條一起提交 / 對調後的迴圈：ld 和 addi 同一個週期提交 / 是因為這樣才變快嗎？先別下結論
- **畫面英文標題（`MainVideoEn`）**：Up to Two Commits per Cycle
- **畫面英文重點字卡**：Two commit ports; the second goes only together with the first / Swapped loop: ld and addi commit in the same cycle / Is that why it is faster? Don't conclude yet
- **程式化動畫規格**：Left: two gates 'port 0' and 'port 1' from the scoreboard to the register file; a checklist on port 1 with four ticks in narration order: 'port 0 commits too／第一條也在提交', 'finished／已經做完', 'no exception／沒有例外', 'not a store or CSR instruction／不是 store 或 CSR 指令'. Right: timeline of sum_b (pass 2), cycles 0 to 5 with 0 = issue of ld: rows ld, addi, add, bne; markers 'result' and 'commit': ld result 2, commit 3; addi result 2, commit 3; add result 3, commit 4; bne result 4, commit 5. Cue (ZH '同一個週期回來'): the two results in cycle 2 are ringed. Cue ('兩條就一起提交'): the two commits in cycle 3 are ringed. Last cue: a speech bubble 'Because of the second port?／因為有第二個 port？' with a yellow 'to be checked／待確認' tag. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
CVA6 有兩個 commit port，也就是兩個出口，一個週期最多提交兩條指令。第二條要符合幾個條件：第一條也在這個週期提交、它自己已經做完、沒有例外，而且不是 store 這類需要特別處理的指令。對調後的版本，每一圈都用得到：ld 的資料和 addi 的結果，在同一個週期回來，下一個週期，兩條就一起提交。那麼，是不是因為一次提交兩條，才快了一個週期？先不要急著下結論，把每個週期排出來看。

**【English Narration】**  
CVA6 has two commit ports, like two exits, so at most two instructions can commit per cycle. The second has conditions: the first must commit in the same cycle, and the second must be finished, have no exception, and not need special handling, as a store does. The swapped loop uses this on every iteration. The ld's data and the addi's result come back in the same cycle, and one cycle later the two commit together. So is committing two at once what saves the cycle? Let's not jump to conclusions. Let's lay it out cycle by cycle.

---

### `ch07_s03` — The Answer: The Empty Slot Got Filled (`diagram` · ZH ~42.4s / EN ~47.9s)

- **畫面中文標題（`MainVideoZh`）**：答案：那個空格被填滿了
- **畫面中文重點字卡**：原本：ld、（空）、add、addi、bne ＝ 5 週期 / 對調：ld、addi、add、bne ＝ 4 週期 / Load 沒有變快，只是等待的時間拿去做事了
- **畫面英文標題（`MainVideoEn`）**：The Answer: The Empty Slot Got Filled
- **畫面英文重點字卡**：Original: ld, (empty), add, addi, bne = 5 cycles / Swapped: ld, addi, add, bne = 4 cycles / The load is not faster; its wait is now used for work
- **程式化動畫規格**：Two issue timelines above each other on one axis, cycles 0 to 5. Row 'original／原本': 0 ld, 1 empty (label 'a5 not ready／a5 還沒好'), 2 add, 3 addi, 4 bne, 5 next ld. Row 'swapped／對調': 0 ld, 1 addi, 2 add, 3 bne, 4 next ld. In both rows a cyan marker 'a5 arrives／a5 到了' at cycle 2 with an arrow into add. The cells appear one per cycle in narration order, first the upper row, then the lower row. Then brackets '5 cycles／週期' and '4 cycles／週期'. Last cue (ZH '拿去做了有用的事'): addi in cycle 1 of the lower row pulses, a thin line connects it to the empty cell above. Small caption: 'from the waveform, second pass, data in the cache／取自波形，第二遍，資料已在快取'. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
現在可以回答這一集的問題了。把 ld 發出的週期當成第 0 週期。原本的順序：第 1 週期輪到 add，可是 a5 要到第 2 週期才有，所以第 1 週期空著；add 在第 2，addi 在第 3，bne 在第 4，下一圈的 ld 在第 5。對調之後：第 1 週期輪到 addi，它不需要 a5，直接發出；第 2 週期輪到 add，a5 剛好到了；bne 在第 3，下一圈的 ld 在第 4。Load 本身沒有變快，該等的時間也還在，只是那個週期拿去做了有用的事。5 變成 4，就是這樣來的。

**【English Narration】**  
Now we can answer this episode's question. In both versions, ld issues in cycle zero. In the original order, add is up in cycle one, but a5 doesn't arrive until cycle two, so cycle one stays empty. add goes in cycle two, addi in three, bne in four, and the next ld in five. After the swap, addi is up in cycle one. It doesn't need a5, so it issues right away. In cycle two it's add's turn, and a5 has just arrived. bne goes in three, and the next ld in four. The load didn't get faster. The wait is still there, but now that cycle does useful work. That's how five becomes four.

---

### `ch07_s04` — Check It: What If There Were Only One Commit Port? (`diagram` · ZH ~37.1s / EN ~41.2s)

- **畫面中文標題（`MainVideoZh`）**：做實驗確認：如果只有一個 commit port 呢？
- **畫面中文重點字卡**：同一份 RTL、同一個程式，只把 NrCommitPorts 從 2 改成 1 / 對調後：每圈仍是 4 週期（64 圈合計 254 → 255） / 原本：318 → 318 / 瓶頸在 issue，不在 commit
- **畫面英文標題（`MainVideoEn`）**：Check It: What If There Were Only One Commit Port?
- **畫面英文重點字卡**：Same RTL and program, only NrCommitPorts changed from 2 to 1 / Swapped: still 4 cycles per iteration (254 -> 255 for all 64) / Original: 318 -> 318 / The bottleneck is issue, not commit
- **程式化動畫規格**：Cue 1 (ZH '複製一份設定'): a config card with one line, 'NrCommitPorts: unsigned'(2)' changing to 'NrCommitPorts: unsigned'(1)'. Cue 2 ('還是 4 個週期'): a table draws, columns '2 commit ports' and '1 commit port', rows 'swapped, per iteration／對調，每圈' 4 | 4, 'swapped, 64 iterations／對調，64 圈' 254 | 255, 'original, 64 iterations／原本，64 圈' 318 | 318. Cue 3 ('每個週期最多只發出一條'): a pipe picture: a narrow inlet 'issue: 1 per cycle' and a wide outlet 'commit: 2 per cycle', the flow is set by the inlet. Footnote: 'RTL simulation, second pass, data in the D-cache; the one-port model is an experiment, not a delivered configuration／RTL 模擬，第二遍，資料在 D-cache；單一 port 的模型只是實驗，不是交付的配置'.

**【中文旁白】**  
那兩個 commit port，到底有沒有功勞？做個實驗就知道。我們複製一份設定，只把 commit port 從兩個改成一個，再跑同一個程式。結果，對調後的版本每一圈還是 4 個週期，64 圈合計只從 254 變成 255；原本的版本完全不變，還是 318。因為每個週期最多只發出一條，長期下來，提交也不可能更快；第二個 port 只能讓積在一起的指令快一點清掉。所以在這個迴圈裡，決定速度的是 issue，不是 commit。

**【English Narration】**  
So did those two commit ports help at all? We can test it. We copied the configuration, changed only the number of commit ports from two to one, and ran the same program. The swapped version still takes four cycles per iteration. All sixty-four iterations go from 254 cycles to 255. The original doesn't change at all: still 318. If at most one instruction issues per cycle, then over time, no more than one per cycle can commit. The second port only helps clear instructions that have piled up. So in this loop, issue sets the pace, not commit.

---

## Chapter 8｜自己動手（Try It Yourself）

### `ch08_s01` — Read a Commit Trace (`diagram` · ZH ~43.9s / EN ~44.6s)

- **畫面中文標題（`MainVideoZh`）**：讀懂一份 commit trace
- **畫面中文重點字卡**：每提交一條就一行：週期、位址、特權模式、機器碼 / 相鄰兩個 ld 相減就是一圈：1877 − 1873 ＝ 4 / 它只說何時提交；要知道原因，看 issue stage 的波形
- **畫面英文標題（`MainVideoEn`）**：Read a Commit Trace
- **畫面英文重點字卡**：One line per committed instruction: cycle, address, privilege mode, machine code / Next ld minus this ld = one iteration: 1877 - 1873 = 4 / It tells you when, not why; for why, look at the issue stage's waveform
- **程式化動畫規格**：Terminal card, title 'trace_hart_0.dasm', five lines exactly: '1873 0x100000740 M (0x0000631c)' / '1873 0x100000742 M (0x00000721)' / '1874 0x100000744 M (0x0000953e)' / '1875 0x100000746 M (0xfeb71de3)' / '1877 0x100000740 M (0x0000631c)'. To the right of each line a coloured tag: ld, addi, add, bne, ld. Cue 1 (ZH '一行的開頭依序是'): four column labels appear one at a time: 'cycle／週期', 'address／位址', 'mode／特權模式', 'machine code／機器碼'. Cue 2 ('相減'): bracket from line 1 to line 5 '1877 - 1873 = 4'. Cue 3 ('前兩行的週期一樣'): ring around the two 1873. Cue 4 ('為什麼停住'): a small waveform icon with the signal name 'stall_raw'. Colours used for the four instructions in the whole episode: ld cyan, add amber, addi green, bne violet; an empty slot is a hatched grey cell with a red outline.

**【中文旁白】**  
這些數字都可以自己查。CVA6 用開源的模擬工具 Verilator 跑完，會留下一個文字檔，每提交一條指令就寫一行，叫做 commit trace。一行的開頭依序是：提交的週期、指令的位址、當時的特權模式，和機器碼。特權模式留到下一集。找出迴圈第一條指令的位址，把相鄰兩次出現的週期相減，就是一圈花了多久。畫面上是對調後的版本，剛好相差 4 個週期；前兩行的週期一樣，就是一起提交的 ld 和 addi。這份紀錄只說何時提交，想知道為什麼停住，要看 issue stage 的波形。

**【English Narration】**  
You can check these numbers yourself. When CVA6 runs in Verilator, an open-source simulator, it leaves behind a text file with one line per committed instruction: the commit trace. Each line starts with the commit cycle, the address, the privilege mode, which we'll cover next episode, and the machine code. Find the first instruction of the loop, subtract the cycle numbers of two consecutive occurrences, and that's one iteration. Here, in the swapped version, it's exactly four. The first two lines share a cycle: that's ld and addi committing together. The trace only says when, though. To see why something stalled, look at the issue stage's waveform.

---

### `ch08_s02` — Where to Start Reading the RTL (`diagram` · ZH ~41.2s / EN ~44.2s)

- **畫面中文標題（`MainVideoZh`）**：RTL 從哪裡開始讀
- **畫面中文重點字卡**：scoreboard.sv：一格裡存了什麼 / issue_read_operands.sv：stall_raw 什麼時候拉高 / commit_stage.sv：兩個 commit port / load_unit.sv：快取沒有馬上回應時怎麼辦
- **畫面英文標題（`MainVideoEn`）**：Where to Start Reading the RTL
- **畫面英文重點字卡**：scoreboard.sv: what one entry stores / issue_read_operands.sv: when does stall_raw go high? / commit_stage.sv: the two commit ports / load_unit.sv: what if the cache can't answer right away?
- **程式化動畫規格**：Four file cards in a vertical path, numbered 1 to 4, each appearing when named: '1 core/scoreboard.sv, 356 lines／行', '2 core/issue_read_operands.sv, 1,117 lines, search: stall_raw', '3 core/commit_stage.sv, 489 lines, search: Commit Port 2', '4 core/load_unit.sv, 732 lines, search: state_q'. Each card has a small icon of the picture used earlier in the episode: table, empty slot, two gates, state machine. Last cue (ZH '也動手試試'): an exercise card: 'ld / addi / your own instruction／你加的指令 / add / bne', text 'How many cycles per iteration? Predict first, then simulate.／一圈幾個週期？先預測，再模擬。' No answer is shown.

**【中文旁白】**  
想讀 RTL 的話，建議照這個順序。先看 scoreboard，只有三百多行，弄懂一格裡存了什麼。再看 issue_read_operands，這個檔案比較長，先只追一個訊號，stall_raw，看它什麼時候拉高，它就是今天那個空格的來源。接著看 commit_stage 裡的兩個 commit port。最後再看 load_unit，它是一個狀態機，處理快取沒有馬上回應的各種情況。先帶著一個問題，再去找回答它的訊號，不要從頭讀到尾。也動手試試：在 ld 和 add 之間多放一條不相干的指令，先預測一圈幾個週期，再用模擬確認。

**【English Narration】**  
If you'd like to read the RTL, here's a good order. Start with the scoreboard, only about three hundred fifty lines, and learn what one entry stores. Next, issue_read_operands. It's longer, so follow just one signal, stall_raw, and see when it goes high. That's the source of today's bubble. Then the two commit ports in commit_stage. Finally, load_unit, a state machine for all the cases where the cache can't answer right away. Don't read from top to bottom. Bring a question, then find the signal that answers it. And try this: put another unrelated instruction between ld and add, predict the cycles per iteration, then simulate.

---

### `ch08_s03` — Recap, and a Question for Next Time (`diagram` · ZH ~41.7s / EN ~44.6s)

- **畫面中文標題（`MainVideoZh`）**：重點回顧，與留給下一集的問題
- **畫面中文重點字卡**：Pipeline 讓指令重疊；CVA6 每週期最多發出 1 條 / Load 的結果比 ALU 晚 1 個週期，馬上要用就會空一格 / 依序發出、可以亂序做完、依序提交 / 下一集：每 8 圈就有一圈多 15 個週期，為什麼？
- **畫面英文標題（`MainVideoEn`）**：Recap, and a Question for Next Time
- **畫面英文重點字卡**：A pipeline overlaps instructions; CVA6 issues at most 1 per cycle / A load's result comes 1 cycle later than an ALU's: use it at once and a slot stays empty / Issue in order, finish out of order, commit in order / Next: every 8th iteration takes 15 extra cycles. Why?
- **程式化動畫規格**：Three recap cards, one per point, each with a miniature of an earlier picture: overlapped bars (ch03_s01), the empty slot (ch07_s03), the scoreboard (ch05_s02). Cue (ZH '最後留一個問題'): the cards shrink to the top; a bar chart 'cycles per iteration, original version, first pass／每圈週期，原本的版本，第一遍' for iterations 4 to 24 draws: all bars 5, except iterations 8, 16 and 24 with 20, labelled '+15'. Next to it a dim chart 'second pass／第二遍': all bars 5. End card, last 3 seconds: 'Next: Episode 2, Caches, Virtual Memory, and Protection／下一集　快取、虛擬記憶體與權限' and the legal line 'CVA6 is a trademark of Eclipse Foundation AISBL; this video is not endorsed by the Eclipse Foundation or OpenHW／CVA6 是 Eclipse Foundation AISBL 的商標；本影片未經 Eclipse Foundation 或 OpenHW 背書'

**【中文旁白】**  
回顧三個重點。第一，pipeline 讓指令重疊執行，CVA6 每個週期最多發出一條。第二，load 的結果比 ALU 晚一個週期，緊接著就要用，就會空一格；移一條不相干的指令過來，就能填滿。第三，指令依序發出，可以亂序做完，再依序提交，靠 scoreboard 記住每一條的狀態。最後留一個問題。第一次跑這個陣列，每 8 圈就有一圈多花了 15 個週期；第二次再跑，就完全沒有了。那 15 個週期裡，ld 到底在等什麼？下一集，我們就跟著它，走進快取和虛擬記憶體。

**【English Narration】**  
Let's recap. First, a pipeline overlaps instructions, and CVA6 issues at most one per cycle. Second, a load's result arrives one cycle later than an ALU's. Use it immediately and you get a bubble; move an unrelated instruction into that slot and you fill it. Third, instructions issue in order, may finish out of order, and commit in order, with the scoreboard tracking each one. Now, a question to leave you with. The first time through this array, every eighth iteration takes fifteen extra cycles. The second time, that never happens. What is ld waiting for? Next episode, we'll follow it into the caches and virtual memory.

---
