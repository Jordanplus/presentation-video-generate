# 中英雙語口述腳本審稿版（Bilingual Script Review）

> 本文件由 `validate_script.py` 依據 `scripts/script.json` 自動生成，供審閱技術內容、口述語氣與中英切換對齊狀況使用。

- **中文片名**：從一條 load 指令讀懂 64 位元 RISC-V 處理器 CVA6（第 2 集）：cache、虛擬記憶體與權限
- **英文片名**：Reading the CVA6 RISC-V Processor Through One Load, Episode 2: Caches, Virtual Memory, and Protection
- **品牌識別**：角落浮水印 `assets/brand/arvinsa-logo-reverse.png`（公開教學版，已通過機密字詞與禁用技術詞審查）
- **語音設定**：中文男聲 `en-US-BrianMultilingualNeural` ／ 英文男聲 `en-US-BrianMultilingualNeural`
- **分鏡總數**：8 章、共 29 幕
- **預估總時長**：中文約 `20:02`、英文約 `23:58`；兩種語言各自成片

## 章節時長總覽

| 章節 | 標題 | 幕數 | 中文預估 | 英文預估 |
| :--- | :--- | :---: | :---: | :---: |
| Ch 1 | 接回上一集：ld 算出位址之後（Back to the Load: What Happens After the Address） | 3 | 01:55 | 02:14 |
| Ch 2 | Cache 基本：line、set、tag、way（Cache Basics: Lines, Sets, Tags, and Ways） | 4 | 02:36 | 03:06 |
| Ch 3 | CVA6 的 D-cache：那 15 個週期（The CVA6 D-Cache: Where the 15 Cycles Go） | 5 | 03:24 | 04:12 |
| Ch 4 | 虛擬記憶體：位址要先轉換（Virtual Memory: Translating Addresses） | 5 | 03:45 | 04:16 |
| Ch 5 | TLB，以及跟 cache 同時查（The TLB, and Looking Up Both at Once） | 3 | 02:03 | 02:35 |
| Ch 6 | 特權模式與 PMP：誰可以做什麼（Privilege Modes and PMP: Who May Do What） | 3 | 02:11 | 02:32 |
| Ch 7 | 例外：檢查沒通過會怎樣（Exceptions: When a Check Fails） | 4 | 02:49 | 03:21 |
| Ch 8 | 小結與下集預告（Recap and What Comes Next） | 2 | 01:19 | 01:42 |

---

## Chapter 1｜接回上一集：ld 算出位址之後（Back to the Load: What Happens After the Address）

### `ch01_s01` — Fifteen Extra Cycles (`hybrid` · ZH ~41.0s / EN ~45.0s)

- **畫面中文標題（`MainVideoZh`）**：多出來的 15 個週期
- **畫面中文重點字卡**：原本的版本，正常的一圈：5 個週期 / 每 8 圈有一圈：20 個週期 / 同一段程式跑第 2 遍：每一圈都是 5
- **畫面英文標題（`MainVideoEn`）**：Fifteen Extra Cycles
- **畫面英文重點字卡**：Original version, normal iteration: 5 cycles / One in every eight: 20 cycles / Second pass, same code: 5 every time
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Left 40%: the illustration, dimmed. Right 60%: a bar chart, x axis 'iteration 1-24 / 第 1–24 圈', y axis 'cycles / 週期' 0-20. Bars for pass 1 of sum_a: iterations 1, 2, 4-7, 9-15, 17-23 = 5 (teal); iteration 3 = 10 (grey, small label 'branch mispredict, Ep. 1 / 分支預測錯誤，第 1 集'); iterations 8, 16, 24 = 20 (amber, label '+15'). Teal bars rise at 〔正常的一圈是 5 個週期｜A normal iteration takes 5 cycles〕; amber bars grow from 5 to 20 at 〔多了 15 個週期｜15 cycles more〕. At 〔再跑一遍｜run the same loop again〕 the chart is replaced by pass 2: all 24 bars = 5. At 〔處理器在做什麼｜what is the processor doing〕 a question mark sits on the ghost outline of the amber part of bar 8.
- **AI 插畫提示詞**：`Dark blueprint-style cutaway of a processor core on the left with a single glowing teal data packet travelling along a long corridor toward a distant large memory array, deep navy background (#0B1020), calm darker area on the right for charts, crisp vector-editorial look, 16:9, strictly no text`

**【中文旁白】**  
上一集，我們用 4 條指令的迴圈，把 64 個數字加起來。這一集用的，是還沒對調的原本版本：正常的一圈是 5 個週期。但是第一次跑的時候，每 8 圈就有一圈變成 20 個週期，多了 15 個週期。可是同一個迴圈馬上再跑一遍，這些多出來的週期全部不見了。指令一條都沒改，答案也一樣。那 15 個週期，處理器在做什麼？為什麼第二遍就不用？這一集，我們跟著那條 ld 走進記憶體系統，把答案一個週期一個週期找出來。

**【English Narration】**  
Last time, we added up 64 numbers with a four-instruction loop. In this episode we use the original version, before the swap. A normal iteration takes 5 cycles. But on the first run, one iteration in every eight takes 20, which is 15 cycles more. Stranger still, run the same loop again right away and those extra cycles are gone. Not one instruction changed, and the answer is the same. So what is the processor doing during those 15 cycles, and why does the second pass not need them? In this episode we follow that one load into the memory system and find the answer, cycle by cycle.

---

### `ch01_s02` — Two Questions Every Load Must Answer (`diagram` · ZH ~35.9s / EN ~42.5s)

- **畫面中文標題（`MainVideoZh`）**：一條 ld 要回答的兩個問題
- **畫面中文重點字卡**：LSU 算出位址，接著存取記憶體 / 資料在哪裡？ → cache / 可不可以讀？ → 虛擬記憶體與權限
- **畫面英文標題（`MainVideoEn`）**：Two Questions Every Load Must Answer
- **畫面英文重點字卡**：The LSU computes the address, then accesses memory / Where is the data? -> caches / Is the read allowed? -> virtual memory, privilege
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Top: the pipeline as five boxes 'PC Gen + IF', 'ID', 'Issue', 'EX', 'Commit' (caption: '6 stages; PC Gen and IF drawn together / 6 級，PC Gen 與 IF 畫在一起'). They light up left to right at 〔6 級 pipeline｜six-stage pipeline〕. A box 'LSU' drops out of EX at 〔load store unit｜load-store unit〕, holding the text 'ld a5, 0(a4)' and 'address = a4 + 0'. Two arrows leave the LSU: teal to a box 'D-cache' labelled 'Where is the data? / 資料在哪裡？' at 〔資料在哪裡｜Where is the data〕; red to a box 'MMU + PMP' labelled 'Allowed? / 可以讀嗎？' at 〔可不可以讀它｜allowed to read it〕. Bottom strip, last: episode map with eight ticks: 1 this chapter, 2-3 cache, 4-5 virtual memory and TLB, 6 privilege and PMP, 7 exceptions, 8 recap.

**【中文旁白】**  
先接回上一集。CVA6 是一顆 6 級 pipeline 的 RISC-V 處理器，指令依序發出、依序提交；提交，就是結果正式生效。ld 這條指令，從記憶體讀 8 個 byte，放進暫存器。它由 load store unit 執行，簡稱 LSU。LSU 把位址算出來之後，硬體還要回答兩個問題。第一，資料在哪裡？第二，這支程式可不可以讀它？這一集的前半回答第一個問題，主角是 cache；後半回答第二個，主角是虛擬記憶體和權限檢查。

**【English Narration】**  
A quick recap. CVA6 is a RISC-V processor with a six-stage pipeline. Instructions issue in order and commit in order, and commit is the moment a result becomes official. The load we care about reads 8 bytes from memory into a register, and it runs in the load-store unit, or LSU. Once the LSU has the address, the hardware still has two questions to answer. Where is the data? And is this program allowed to read it? The first half of this episode answers the first question, with the cache. The second half answers the second, with virtual memory and permission checks.

---

### `ch01_s03` — Why Is Memory Slow? (`diagram` · ZH ~38.5s / EN ~46.2s)

- **畫面中文標題（`MainVideoZh`）**：記憶體為什麼慢？
- **畫面中文重點字卡**：資料在核心內：1 個週期拿到 / 資料在外面的記憶體：16 個週期 / cache：核心裡小而快的副本 / 找到叫 hit，找不到叫 miss
- **畫面英文標題（`MainVideoEn`）**：Why Is Memory Slow?
- **畫面英文重點字卡**：Data inside the core: 1 cycle / Data in outside memory: 16 cycles / Cache: a small, fast copy inside the core / Found = hit, not found = miss
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Left: a box 'CVA6 core / 核心' with 'LSU' inside. Far right: a tall box 'Memory / 記憶體' with the small tag 'testbench model, not a real DRAM / 模擬用的模型，不是真實 DRAM'. At 〔下一個週期就拿到｜one cycle after〕 a short teal arrow inside the core with '1 cycle'. At 〔得等 16 個週期｜the wait is 16 cycles〕 a long amber round trip to Memory with a counter running 0 to 16. At 〔小而快的記憶體｜a small, fast memory〕 a box 'D-cache' appears between the LSU and the core's edge. At 〔叫做 hit｜called a hit〕 the word HIT (teal) on the short path; at 〔叫做 miss｜called a miss〕 the word MISS (amber) on the long path.

**【中文旁白】**  
為什麼不能每次都直接去記憶體拿？因為遠。在我們的模擬裡，資料如果就在核心裡面，ld 送出請求之後，下一個週期就拿到。要到外面的記憶體拿，得等 16 個週期。這裡用的是簡化的記憶體模型，不是真實的 DRAM，換一種記憶體，數字就不同。解決的辦法，是在核心裡放一塊小而快的記憶體，把用過的資料留一份副本。這塊記憶體就是 cache，中文叫快取。在 cache 裡找到資料，叫做 hit；找不到，叫做 miss。

**【English Narration】**  
Why not simply go to memory every time? Because it is far away. In our simulation, if the data is already inside the core, the load gets it one cycle after it sends the request. If the data has to come from outside memory, the wait is 16 cycles. This is a simplified memory model, not a real DRAM, so a different memory would give a different number. The solution is to put a small, fast memory inside the core and keep a copy of the data we have used. That memory is the cache. Finding the data there is called a hit, and not finding it is called a miss.

---

## Chapter 2｜Cache 基本：line、set、tag、way（Cache Basics: Lines, Sets, Tags, and Ways）

### `ch02_s01` — Moving One Cache Line at a Time (`diagram` · ZH ~37.3s / EN ~41.2s)

- **畫面中文標題（`MainVideoZh`）**：一次搬一條 cache line
- **畫面中文重點字卡**：cache line：一次搬動的單位，64 byte / 64 ÷ 8 = 8 個數字 / 64 個數字 = 8 條 line = 8 次 miss
- **畫面英文標題（`MainVideoEn`）**：Moving One Cache Line at a Time
- **畫面英文重點字卡**：Cache line: the unit of transfer, 64 bytes / 64 / 8 = 8 numbers per line / 64 numbers = 8 lines = 8 misses
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Top row: the array as 64 small cells numbered 1-64, grouped in 8 blocks of 8; each block has the caption '64 bytes'. At 〔叫做 cache line｜called a cache line〕 the first block gets a frame 'cache line'. At 〔第 1 個數字的時候 miss｜first number misses〕 cell 1 flashes amber 'miss', then the whole block slides down into a box 'D-cache'. At 〔接下來的 7 次｜the next seven loads〕 cells 2-8 tick teal 'hit' one by one. At 〔讀到第 9 個｜Number nine〕 cell 9 flashes amber and the second block slides down. At 〔剛好占 8 條 line｜fill exactly eight lines〕 all 8 blocks show one amber first cell. Last, a terminal card with the real output lines: 'RESULT a_pass1_events 8' and 'RESULT a_pass2_events 0' (caption 'hardware counter: L1 D-cache misses / 硬體計數器：D-cache miss').

**【中文旁白】**  
cache 和記憶體之間搬資料，不是一次搬 8 個 byte，而是一次搬一整塊。這一塊叫做 cache line。CVA6 的一條 line 是 64 byte，剛好放得下 8 個數字。所以讀第 1 個數字的時候 miss，硬體會把第 1 到第 8 個一起搬進來，接下來的 7 次 ld 全部都是 hit。讀到第 9 個，它在下一條 line，又 miss 一次。64 個數字剛好占 8 條 line，所以應該有 8 次 miss。CVA6 裡面有硬體計數器，實際量到的也是 8 次。

**【English Narration】**  
Data does not move between memory and the cache 8 bytes at a time. It moves in a whole block, and that block is called a cache line. In CVA6 a line is 64 bytes, exactly enough for eight of our numbers. So when the load of the first number misses, the hardware brings in numbers one through eight together, and the next seven loads all hit. Number nine sits in the next line, so it misses again. Sixty-four numbers fill exactly eight lines, so we expect eight misses. CVA6 has hardware counters for this, and they measured eight.

---

### `ch02_s02` — The Address Picks the Place: Sets and Tags (`diagram` · ZH ~36.3s / EN ~47.9s)

- **畫面中文標題（`MainVideoZh`）**：用位址決定放在哪裡：set 與 tag
- **畫面中文重點字卡**：offset（6 bit）：line 裡的哪一個 byte / index（6 bit）：64 個 set 的哪一個 / tag（其餘高位）：確認是不是要找的那一條
- **畫面英文標題（`MainVideoEn`）**：The Address Picks the Place: Sets and Tags
- **畫面英文重點字卡**：Offset (6 bits): which byte in the line / Index (6 bits): which of the 64 sets / Tag (the upper bits): is this really our line?
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Top: a horizontal 56-bit address bar split into 'tag, bits 55-12 (44 bits)', 'index, bits 11-6 (6 bits)', 'offset, bits 5-0 (6 bits)'. Under it the worked example, address of number 9: 0x1_0000_1040 -> tag 0x100001, index 1, offset 0. Fields appear at 〔最低的 6 個 bit｜The lowest 6 bits〕, 〔往上 6 個 bit｜The next 6 bits〕, 〔剩下的高位｜The remaining upper bits〕. Below: a table 'D-cache' with rows 'set 0' ... 'set 63' and two columns 'tag', 'data (64 bytes)'; it appears at 〔64 組｜64 groups〕. At 〔先用 index 選出 set｜the index selects a set〕 row 'set 1' lights up; at 〔再比對存著的 tag｜the stored tag is compared〕 a comparator '=' joins the address tag 0x100001 and the stored tag 0x100001 and turns teal 'hit'.

**【中文旁白】**  
搬進 cache 的 line 要放在哪裡？如果哪裡都能放，找的時候就得把每一格都比一遍。CVA6 把放資料的 cache，也就是 D-cache，分成 64 組，每一組叫一個 set，由位址決定放哪一組。位址切成三段：最低的 6 個 bit 叫 offset，指出 64 byte 裡的哪一個 byte。往上 6 個 bit 叫 index，指出是哪一個 set。剩下的高位叫 tag，跟資料一起存進 cache。要找資料時，先用 index 選出 set，再比對存著的 tag，一樣才是 hit。

**【English Narration】**  
Where in the cache does a new line go? If it could go anywhere, finding it again would mean checking every slot. CVA6 splits the D-cache, the cache that holds data, into 64 groups called sets, and the address decides which set a line belongs to. The address is cut into three fields. The lowest 6 bits are the offset, which byte within the 64. The next 6 bits are the index, which set. The remaining upper bits are the tag, and the tag is stored next to the data. To look something up, the index selects a set, then the stored tag is compared with ours. Only if they match is it a hit.

---

### `ch02_s03` — Eight Lines per Set: Ways (`diagram` · ZH ~43.7s / EN ~49.6s)

- **畫面中文標題（`MainVideoZh`）**：同一個 set 放 8 條：way
- **畫面中文重點字卡**：不同位址會對應到同一個 set / 每個 set 有 8 個 way，靠 tag 分辨 / 64 set × 8 way × 64 byte = 32 KiB
- **畫面英文標題（`MainVideoEn`）**：Eight Lines per Set: Ways
- **畫面英文重點字卡**：Different addresses can share a set / 8 ways per set, told apart by the tag / 64 sets x 8 ways x 64 bytes = 32 KiB
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Left: two address bars. array_a 0x1_0000_1000: tag 0x100001, index 0, offset 0. array_b 0x1_0000_2000: tag 0x100002, index 0, offset 0. The two index fields are outlined together at 〔index 那 6 個 bit 完全一樣｜their 6 index bits are identical〕. Right: a grid, rows 'set 0' to 'set 7' (then '...' and 'set 63'), columns 'way 0' to 'way 7'. At 〔一直把對方擠出去｜keep pushing each other out〕 only the column way 0 is shown and blocks A and B alternate in set 0. At 〔每個位置叫一個 way｜called ways〕 the other seven columns appear; A-lines (teal, tag 0x100001) fill way 0 and B-lines (blue, tag 0x100002) way 1 of sets 0-7 (caption 'which way is only an example / way 的編號只是示意'). At 〔32 KiB｜32 KiB〕 the formula '64 x 8 x 64 = 32,768 bytes = 32 KiB'. At 〔選一個換掉｜picks one to replace〕 a full set with a dice icon over one way.

**【中文旁白】**  
只看 index 會有一個問題：不同的位址會落在同一個 set。我們的程式就有兩個陣列，起點剛好相差 4096 byte，index 那 6 個 bit 完全一樣，所以兩個陣列用到同樣的 8 個 set。如果一個 set 只能放一條 line，它們就會一直把對方擠出去。所以 CVA6 的每個 set 有 8 個位置，每個位置叫一個 way。兩個陣列可以同時留在 cache 裡，用 tag 來分辨。64 個 set，乘 8 個 way，乘 64 byte，就是 D-cache 的容量，32 KiB。如果 8 個 way 都滿了，硬體就用接近隨機的方式，選一個換掉。

**【English Narration】**  
Using only the index creates a problem: different addresses land in the same set. Our own program shows it. It has two arrays whose start addresses are exactly 4096 bytes apart, so their 6 index bits are identical, and both arrays use the same eight sets. If a set could hold just one line, they would keep pushing each other out. So every set in CVA6 has eight places, called ways. Both arrays can stay in the cache at once, and the tag tells them apart. 64 sets, times 8 ways, times 64 bytes gives the size of the D-cache, 32 KiB. When all eight ways are full, the hardware picks one to replace, more or less at random.

---

### `ch02_s04` — Checking the Books: 110 Fewer Cycles (`diagram` · ZH ~38.5s / EN ~47.5s)

- **畫面中文標題（`MainVideoZh`）**：對帳：第二遍為什麼少 110 個週期
- **畫面中文重點字卡**：第 1 遍 428，第 2 遍 318，差 110 / 7 次 miss × 15 = 105 / 加上 1 次分支預測錯誤的 5 = 110
- **畫面英文標題（`MainVideoEn`）**：Checking the Books: 110 Fewer Cycles
- **畫面英文重點字卡**：Pass 1: 428, pass 2: 318, difference 110 / 7 misses x 15 = 105 / Plus 5 for one branch mispredict = 110
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Two horizontal bars on one scale: 'pass 1 / 第 1 遍' 428 (teal base with seven amber notches of 15 and one grey notch of 5) and 'pass 2 / 第 2 遍' 318 (all teal). Bars grow at 〔第一遍花 428 個週期｜pass one takes 428 cycles〕 and 〔第二遍 318 個｜pass two takes 318〕; a bracket '110' marks the difference at 〔相差 110｜a difference of 110〕. The notches of pass 1 fly out into an addition: '7 x 15 = 105' at 〔一共 105｜which makes 105〕, '+ 5' at 〔分支預測錯誤｜branch mispredict〕, '= 110' at 〔剛好就是 110｜exactly 110〕. At 〔開始計時之前｜before the clock started〕 a dimmed amber notch appears left of the zero line of pass 1, labelled 'miss of the first ld / 第 1 個 ld 的 miss'.

**【中文旁白】**  
現在可以解釋第二遍了。整個陣列只有 512 byte，第一遍跑完，8 條 line 都還留在 cache 裡，所以第二遍一次 miss 都沒有。我們來對帳。從第 1 個 ld 提交開始算，第一遍花 428 個週期，第二遍 318 個，相差 110。這段時間裡有 7 次 miss，每次多 15 個週期，一共 105。再加上上一集看過的那次分支預測錯誤，多 5 個週期，剛好就是 110。那第 1 個 ld 自己的 miss 呢？它發生在開始計時之前，所以不在這筆帳裡。

**【English Narration】**  
Now we can explain the second pass. The whole array is only 512 bytes, so when the first pass ends, all eight lines are still in the cache, and the second pass never misses. Do the numbers add up? Let's check. Counting from the commit of the first load, pass one takes 428 cycles and pass two takes 318, a difference of 110. That window contains seven misses at 15 extra cycles each, which makes 105. Add the 5 cycles of the one branch mispredict we saw last time, and we get exactly 110. What about the first load's own miss? It happened before the clock started, so it is not in this count.

---

## Chapter 3｜CVA6 的 D-cache：那 15 個週期（The CVA6 D-Cache: Where the 15 Cycles Go）

### `ch03_s01` — One Miss, Cycle by Cycle (`diagram` · ZH ~45.1s / EN ~54.6s)

- **畫面中文標題（`MainVideoZh`）**：一次 miss，一個週期一個週期看
- **畫面中文重點字卡**：hit：第 1 週期拿到資料 / miss：第 16 週期拿到資料 / 16 − 1 = 15：搬一條 line 進來的時間
- **畫面英文標題（`MainVideoEn`）**：One Miss, Cycle by Cycle
- **畫面英文重點字卡**：Hit: data in cycle 1 / Miss: data in cycle 16 / 16 - 1 = 15: the time to bring in one line
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. A cycle ruler 0-17 across the full width. Lane 'hit (number 8) / hit（第 8 個數字）': '0 request', '1 data', '2 commit', all teal; it appears at 〔第 1 週期就拿到資料｜the data is there in cycle 1〕. Lane group 'miss (number 9) / miss（第 9 個數字）', four sub-lanes 'load unit', 'D-cache', 'bus / 匯流排', 'memory / 記憶體', filled left to right: 0 request (load unit); 1 tag compare, no match (D-cache) at 〔比對 tag，發現沒有｜nothing matches〕; 2 miss recorded (D-cache, small, not narrated); 3 read request leaves at 〔第 3 週期｜In cycle 3〕; arrow through the bus lane to 6 'request arrives' (memory) at 〔請求到達記憶體｜the request reaches memory〕; 7, 8, 9, 10 four amber blocks '16 B' (memory) at 〔第 7 到第 10 週期｜From cycle 7 to cycle 10〕; the same four blocks at 11, 12, 13, 14 (D-cache) at 〔第 14 週期｜In cycle 14〕; 16 data (load unit) at 〔第 16 週期｜In cycle 16〕; 17 commit. At 〔剛好是 15｜is exactly 15〕 a bracket '15' spans cycle 1 to cycle 16.

**【中文旁白】**  
現在把第 9 個數字的那次 miss 放大來看。以下是 RTL 模擬實際印出來的時間，ld 把請求送進 D-cache 的那一刻，當成第 0 週期。如果是 hit，第 1 週期就拿到資料。這次是 miss。第 1 週期，比對 tag，發現沒有。第 3 週期，D-cache 送出讀取的請求。第 6 週期，請求到達記憶體。第 7 到第 10 週期，記憶體分 4 次，把 64 byte 送出來。第 14 週期，最後一份回到 D-cache。第 16 週期，ld 拿到資料。16 減 1，剛好是 15。這就是答案：多出來的 15 個週期，是從記憶體搬一條 line 進來的時間。

**【English Narration】**  
Let's zoom in on the miss for number nine. These are times printed by the RTL simulation, and cycle zero is when the load hands its request to the D-cache. On a hit, the data is there in cycle 1. This one is a miss. In cycle 1, the tags are compared and nothing matches. In cycle 3, the D-cache sends out a read request. In cycle 6, the request reaches memory. From cycle 7 to cycle 10, memory sends the 64 bytes in four pieces. In cycle 14, the last piece is back at the D-cache. In cycle 16, the load gets its data. 16 minus 1 is exactly 15. There is the answer: the 15 extra cycles are the time it takes to bring in one line from memory.

---

### `ch03_s02` — All Four Beats Have to Arrive (`diagram` · ZH ~40.0s / EN ~49.2s)

- **畫面中文標題（`MainVideoZh`）**：4 個 beat 都到齊才算數
- **畫面中文重點字卡**：beat：匯流排的一次傳輸，16 byte / 64 byte = 4 個 beat / 每個 beat 慢 5 週期 → 每次 miss 多 35，而不是 15 / 第 2 遍不受影響：還是 318
- **畫面英文標題（`MainVideoEn`）**：All Four Beats Have to Arrive
- **畫面英文重點字卡**：Beat: one bus transfer, 16 bytes / 64 bytes = 4 beats / Each beat 5 cycles slower -> a miss costs 35, not 15 / Pass 2 is unaffected: still 318
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Top: a pipe '128-bit bus / 128 bit 匯流排' carrying four blocks 'beat 1' to 'beat 4', '16 B' each; label at 〔叫做一個 beat｜called a beat〕. They stack in a tray of four slots at the D-cache; only when the fourth slot fills does a gate open to 'cache' and 'ld', at 〔4 個 beat 都到齊｜all four beats have arrived〕. Bottom: a table built row by row, columns 'extra wait per beat / 每個 beat 多等', 'extra cycles per miss / 每次 miss 多花', 'pass 1', 'pass 2': (0, 15, 428, 318), (5, 35, 568, 318). Row 2 appears at 〔變成多 35 個｜to 35〕; '4 x 5 = 20' joins 15 and 35 at 〔增加 4 乘 5｜4 times 5〕; the two 318 cells are circled at 〔還是 318 個週期｜Still 318 cycles〕. Small print: 'RTL simulation, testbench memory model / RTL 模擬，測試用記憶體模型'.

**【中文旁白】**  
為什麼要分 4 次？因為連到記憶體的匯流排，一次只能傳 16 byte。每傳一次，叫做一個 beat，64 byte 就是 4 個 beat。CVA6 的 D-cache 會等 4 個 beat 都到齊，才開始把資料寫進 cache，同時交給 ld。這可以用實驗確認。我們讓模擬的記憶體，每個 beat 都多等 5 個週期。結果，每次 miss 從多 15 個週期，變成多 35 個，剛好增加 4 乘 5，也就是 20。那第二遍呢？還是 318 個週期，完全沒變。資料已經在 cache 裡，記憶體再慢也沒有影響。

**【English Narration】**  
Why four pieces? Because the bus to memory carries only 16 bytes at a time. Each transfer is called a beat, and 64 bytes makes four beats. The D-cache in CVA6 waits until all four beats have arrived before it starts writing the line into the cache and handing the data to the load. We can confirm that with an experiment. We made the simulated memory wait 5 extra cycles on every beat. The cost of a miss went from 15 extra cycles to 35, an increase of 4 times 5, or 20. And the second pass? Still 318 cycles, completely unchanged. The data is already in the cache, so it does not matter how slow memory is.

---

### `ch03_s03` — MSHRs: Remembering Misses in Flight (`diagram` · ZH ~35.4s / EN ~46.2s)

- **畫面中文標題（`MainVideoZh`）**：MSHR：記住哪些 miss 還沒回來
- **畫面中文重點字卡**：MSHR：每一筆記錄一個還沒完成的 miss / 內容：等哪一條 line、交給哪一條 load / CVA6 有 8 筆：最多同時記住 8 個 miss
- **畫面英文標題（`MainVideoEn`）**：MSHRs: Remembering Misses in Flight
- **畫面英文重點字卡**：MSHR: one entry per unfinished miss / Holds: which line, and which load gets the data / CVA6 has 8: it can track up to 8 misses at a time
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Centre: a table 'MSHR' with 8 rows (0-7) and three columns 'valid', 'line address / line 位址', 'which load / 哪一條 load'. It appears at 〔叫做 MSHR｜made of MSHRs〕. At 〔就填一筆｜fills in one entry〕 row 0 fills with '1', '0x1_0000_1040', 'load #0'. Then two more misses fill rows 1 and 2 while row 0 is still valid; three amber request arrows are on the bus together at 〔同時記住 8 個還沒完成的 miss｜keep track of up to eight unfinished misses〕. At 〔新的 miss 就得排隊｜a new miss has to wait in line〕 all rows are valid and a ninth miss sits in a small box 'waiting / 等待' beside the table; then row 0 clears and the ninth enters.

**【中文旁白】**  
等一條 line 要這麼久，能不能在等的時候，先去要下一條？可以，但是 D-cache 必須記得自己在等什麼。記錄這件事的表，叫做 MSHR，全名是 miss status holding register。每發生一次 miss，就填一筆，寫下兩件事：在等哪一條 line，還有資料回來之後要交給哪一條 load。CVA6 的 D-cache 有 8 筆 MSHR，所以最多可以同時記住 8 個還沒完成的 miss。8 筆都用完了，新的 miss 就得排隊，等前面有一筆完成。

**【English Narration】**  
If a line takes this long to arrive, can we ask for the next one while we wait? Yes, but the D-cache has to remember what it is waiting for. The table that remembers is made of MSHRs, short for miss status holding registers. Every miss fills in one entry, and the entry records two things: which line we are waiting for, and which load should get the data when it comes back. The CVA6 D-cache has 8 MSHRs, so it can keep track of up to eight unfinished misses at a time. When all eight are taken, a new miss has to wait in line until one of them finishes.

---

### `ch03_s04` — Reordered: 141 Cycles Become 54 (`diagram` · ZH ~40.0s / EN ~48.3s)

- **畫面中文標題（`MainVideoZh`）**：只換順序：141 個週期變 54 個
- **畫面中文重點字卡**：ld、add、ld、add……：141 個週期 / 8 個 ld 之後再 8 個 add：54 個週期 / 指令種類與數量相同，miss 重疊了
- **畫面英文標題（`MainVideoEn`）**：Reordered: 141 Cycles Become 54
- **畫面英文重點字卡**：ld, add, ld, add...: 141 cycles / 8 ld, then 8 add: 54 cycles / Same number of each instruction; the misses overlap
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Two code columns. Left 'A': ld / add / ld / add / ... (8 pairs). Right 'B': ld x 8, then add x 8. Under each a cycle axis 0-141 on the same scale. A: load commits at 0, 20, 40, 60, 80, 100, 120, 140, each add one cycle later; amber miss bars end to end, never overlapping, at 〔miss 一次只能處理一個｜Only one miss is handled at a time〕; end mark '141' at 〔141 個週期｜141 cycles〕. B: load commits at 0, 5, 10, 15, 20, 40, 45, 50 and adds from 50 to 54; amber miss bars drawn stacked: the first five overlap one another, then the last three (as the commit times show), at 〔miss 可以重疊｜the misses can overlap〕; end mark '54' at 〔54 個週期｜54 cycles〕. Small print: 'measured from the commit of the first ld to the commit of the last add; RTL simulation / 從第 1 個 ld 提交到最後一個 add 提交；RTL 模擬'.

**【中文旁白】**  
同時處理多個 miss，差別有多大？我們寫了兩段程式，都讀 8 條不在 cache 裡的 line。第一種寫法，每個 ld 後面緊跟著一個要用它的 add。add 得等資料，而 CVA6 是依序發出指令，後面的 ld 只好跟著等，結果 miss 一次只能處理一個，總共 141 個週期。第二種寫法，先連續做 8 個 ld，再做 8 個 add。這時候 miss 可以重疊，只要 54 個週期。指令的數量一樣，只換了順序。我們的加總迴圈屬於第一種，所以它用不到這 8 筆 MSHR。

**【English Narration】**  
How much does overlapping misses help? We wrote two short programs that each read eight lines not yet in the cache. In the first, every load is followed at once by the add that uses it. The add has to wait for its data, and because CVA6 issues instructions in order, the next load is stuck behind it. Only one miss is handled at a time, and the total is 141 cycles. The second does eight loads in a row, then eight adds. Now the misses can overlap, and it takes just 54 cycles. Same number of instructions, different order. Our summing loop is the first kind, so it gets no benefit from having 8 MSHRs.

---

### `ch03_s05` — Stores: Write-Through and the Write Buffer (`diagram` · ZH ~43.9s / EN ~53.8s)

- **畫面中文標題（`MainVideoZh`）**：store：write-through 與 write buffer
- **畫面中文重點字卡**：write-through：每一筆寫入都送到記憶體 / line 在 cache 裡就一起更新；不在就不搬進來 / write buffer（8 筆）：先放著，沒滿就不用等
- **畫面英文標題（`MainVideoEn`）**：Stores: Write-Through and the Write Buffer
- **畫面英文重點字卡**：Write-through: every write goes to memory / Line in the cache: update it too; if not, do not fetch it / Write buffer (8 entries): no waiting until it is full
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Left to right: 'store sd' -> 'D-cache' and, below it, 'write buffer' with 8 slots of 8 bytes -> 'bus / 匯流排' -> 'Memory / 記憶體'. At 〔每一筆寫入都會送到記憶體｜every write goes to memory〕 a data block travels the full lower path. Case 1 at 〔就一起更新｜it is updated too〕: a copy of the block also lands in the line in the D-cache. Case 2 at 〔不會為了寫入把它搬進來｜not brought in just for the write〕: the D-cache slot stays empty, only the lower path is used. At 〔8 筆的 write buffer｜a write buffer with 8 entries〕 the slots fill while a small pipeline icon keeps moving with the label 'no wait / 不用等'. At 〔直接丟掉就可以｜just means dropping it〕 a line in the D-cache fades out with no arrow to memory. At 〔都得經過匯流排｜writes always go out on the bus〕 the bus is highlighted amber.

**【中文旁白】**  
讀講完了，寫呢？把暫存器的值寫進記憶體的指令，叫做 store。CVA6 的 D-cache 採用 write-through：每一筆寫入都會送到記憶體。如果那條 line 剛好在 cache 裡，就一起更新；如果不在，不會為了寫入把它搬進來。寫到記憶體很慢，處理器要等嗎？不用。寫入的資料先放進一個 8 筆的 write buffer，再由它送往記憶體；只要還有空位，處理器就繼續往下做。write-through 的好處是，寫入都已經另外送去記憶體了，所以要換掉一條 line，直接丟掉就可以，不用先寫回去。代價是，寫入都得經過匯流排。

**【English Narration】**  
So much for reads. What about writes? The instruction that writes a register to memory is called a store. The CVA6 D-cache is write-through, which means every write goes to memory. If the line happens to be in the cache, it is updated too. If not, the line is not brought in just for the write. Writing to memory is slow, so does the processor wait? No. The data goes into a write buffer with 8 entries, the buffer sends it on to memory, and as long as it has room, the processor keeps going. The nice thing about write-through is that the cache never needs to write a line back, so replacing one just means dropping it. The price is that writes always go out on the bus.

---

## Chapter 4｜虛擬記憶體：位址要先轉換（Virtual Memory: Translating Addresses）

### `ch04_s01` — Every Program Gets Its Own Addresses (`diagram` · ZH ~45.9s / EN ~48.3s)

- **畫面中文標題（`MainVideoZh`）**：每支程式都有自己的位址
- **畫面中文重點字卡**：虛擬位址：程式用的位址 / 實體位址：記憶體真正的位址 / 每支程式一份對照表，互相碰不到
- **畫面英文標題（`MainVideoEn`）**：Every Program Gets Its Own Addresses
- **畫面英文重點字卡**：Virtual address: what the program uses / Physical address: where the data really is / One mapping per program keeps them apart
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Left: boxes 'Program A / 程式 A', 'Program B / 程式 B'. Right: a tall 'physical memory / 實體記憶體' with coloured blocks A (teal) and B (blue). At 〔互相讀寫對方的資料｜read and overwrite each other's data〕 both programs have direct arrows into memory and a red arrow goes from A into block B. At 〔虛擬記憶體｜virtual memory〕 a box 'mapping A / 對照表 A' and a box 'mapping B / 對照表 B' slide in between. At 〔同一個虛擬位址｜the same virtual address〕 both programs send the same address 'virtual 0x4000_0000'; A's arrow lands in block A, B's in block B (addresses illustrative / 位址僅為示意). At 〔就碰不到｜out of reach〕 A's red arrow stops at its mapping with an X.

**【中文旁白】**  
接著回答第二個問題：這支程式可不可以讀這個位址？我們的加總程式直接使用記憶體真正的位址，整台機器只有它一支程式，沒有問題。但是作業系統要同時執行很多支程式，如果都用真正的位址，它們就能互相讀寫對方的資料。解決的辦法是虛擬記憶體。程式使用的位址叫虛擬位址，硬體每次存取都把它換成真正的位址，叫做實體位址。每支程式有自己的一份對照表。同一個虛擬位址，在兩支程式裡可以對應到不同的地方；對照表裡沒有的地方，就碰不到。

**【English Narration】**  
That settles the first question. Now the second: is this program allowed to read this address? Our summing program uses real memory addresses directly, and as the only program on the machine, that is fine. An operating system, though, runs many programs at once. If they all used real addresses, they could read and overwrite each other's data. The solution is virtual memory. The address a program uses is a virtual address, and on every access the hardware turns it into the real one, called the physical address. Each program has its own mapping. Two programs can use the same virtual address and reach different places, and anything outside the mapping is simply out of reach.

---

### `ch04_s02` — Pages and the Three-Level Page Table (`diagram` · ZH ~43.2s / EN ~51.7s)

- **畫面中文標題（`MainVideoZh`）**：page 與三層的 page table
- **畫面中文重點字卡**：page：4 KiB，對照的單位 / Sv39：39 bit 虛擬位址 = 27 bit 編號 + 12 bit / 一張大表要 1 GiB，所以拆成三層
- **畫面英文標題（`MainVideoEn`）**：Pages and the Three-Level Page Table
- **畫面英文重點字卡**：Page: 4 KiB, the unit of mapping / Sv39: 39-bit address = 27-bit page number + 12 / One flat table would need 1 GiB, so use three levels
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Top: a 39-bit bar. First split 'page number (27 bits) / page 編號' and 'offset (12 bits)' at 〔最低的 12 個 bit｜The lowest 12 bits〕; the 12-bit part drops straight down unchanged into a physical address bar 'page number (44 bits)' + 'offset (12 bits)'. Middle left, at 〔一張大表｜single flat table〕: one very tall table with '2^27 entries x 8 bytes = 1 GiB' in red. At 〔切成三段｜three fields of 9 bits〕 the 27-bit part splits into 'VPN[2]', 'VPN[1]', 'VPN[0]', 9 bits each, and the tall table is replaced by a tree: one root table -> level-1 tables -> level-0 tables, each '512 entries x 8 bytes = 4 KiB' at 〔只有 512 筆｜just 512 entries〕. At 〔就不用建｜do not need to exist〕 most branches of the tree fade to dotted outlines.

**【中文旁白】**  
對照表不可能替每個 byte 都記一筆，所以用 4 KiB 當單位，叫做一個 page。位址最低的 12 個 bit，是在 page 裡面的位置，轉換前後不變；要換掉的，只有上面的 page 編號。這份對照表就叫 page table。CVA6 支援的格式是 Sv39，虛擬位址有 39 個 bit，扣掉 12 個，編號有 27 個 bit。如果做成一張大表，每筆 8 byte，一張就要 1 GiB。所以 Sv39 把 27 個 bit 切成三段，每段 9 個 bit，分三層查。每一張小表只有 512 筆，剛好一個 page；沒用到的範圍，下一層的表就不用建。

**【English Narration】**  
A mapping cannot have an entry for every byte, so it works in units of 4 KiB, called pages. The lowest 12 bits of an address are the position inside the page, and translation leaves them alone. Only the page number above them changes. The mapping itself is called a page table. CVA6 supports the Sv39 format: 39-bit virtual addresses, which leaves a 27-bit page number. At 8 bytes per entry, a single flat table would take a full gigabyte. So Sv39 cuts the 27 bits into three fields of 9 bits and looks them up in three levels. Each small table has just 512 entries and fills exactly one page, and for ranges nobody uses, the lower tables do not need to exist.

---

### `ch04_s03` — Following One Page Table Walk (`diagram` · ZH ~48.5s / EN ~53.3s)

- **畫面中文標題（`MainVideoZh`）**：跟著硬體查一次表
- **畫面中文重點字卡**：satp：第一層表在哪裡 / root[1] → l1[0] → l0[0] → 資料的 page / 多讀三次記憶體：page table walk
- **畫面英文標題（`MainVideoEn`）**：Following One Page Table Walk
- **畫面英文重點字卡**：satp: where the root table is / root[1] -> l1[0] -> l0[0] -> the data's page / Three extra memory reads: a page table walk
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Top: virtual address 0x4000_0000 with fields VPN[2] = 1, VPN[1] = 0, VPN[0] = 0, offset = 0x000. Four boxes left to right: 'root 0x1_0000_8000', 'l1 0x1_0000_7000', 'l0 0x1_0000_6000', 'page_a 0x1_0000_5000' (each table shown as a column of entries). 'satp' points at root at 〔叫 satp 的控制暫存器｜a control register called satp〕. Read 1 at 〔讀第一層編號 1 的那一筆｜reads entry 1 of the root table〕: entry 1, address 0x1_0000_8008, value 0x4000_1c01, arrow to l1. Read 2 at 〔讀第二層編號 0 的那一筆｜reads entry 0 there〕: address 0x1_0000_7000, value 0x4000_1801, arrow to l0. Read 3 at 〔讀第三層編號 0 的那一筆｜entry 0 of that table〕: address 0x1_0000_6000, value 0x4000_14c7, arrow to page_a. At 〔就是實體位址｜you have the physical address〕: '0x1_0000_5000 + 0x000 = 0x1_0000_5000'. At 〔page table walk｜page table walk〕 the three reads are numbered 1, 2, 3 under one bracket. Side note: 'next table = (value >> 10) x 4096'. Source line: 'sw/examples/06_sv39'.

**【中文旁白】**  
來看一次真的查表。這是一支打開 Sv39 的範例程式，在 RTL 模擬上執行，要存取畫面上這個虛擬位址。硬體先看一個叫 satp 的控制暫存器，裡面寫著第一層表在哪裡。位址的第一段 9 個 bit，值是 1，所以讀第一層編號 1 的那一筆，得到第二層表的位置。第二段是 0，讀第二層編號 0 的那一筆，得到第三層表的位置。第三段也是 0，讀第三層編號 0 的那一筆，裡面寫的就是資料所在的 page。把 page 的起點，加上最低的 12 個 bit，就是實體位址。查一次要多讀三次記憶體，這個過程叫 page table walk。

**【English Narration】**  
Here is a real lookup. This example program turns Sv39 on, runs on the RTL simulation, and accesses the virtual address on screen. The hardware starts from a control register called satp, which says where the root table is. The first 9-bit field is 1, so it reads entry 1 of the root table, which points to the second-level table. The second field is 0, so it reads entry 0 there, which points to the third-level table. The third field is also 0, and entry 0 of that table names the page that holds the data. Add the lowest 12 bits to the start of that page, and you have the physical address. That is three extra memory reads, and the procedure is called a page table walk.

---

### `ch04_s04` — Inside a Page Table Entry (`diagram` · ZH ~47.8s / EN ~54.2s)

- **畫面中文標題（`MainVideoZh`）**：PTE：一筆裡面有什麼
- **畫面中文重點字卡**：PTE：page table 的一筆，64 bit / V 有效；R／W／X 可讀、可寫、可執行 / U：U 模式的程式可以用 / A 存取過、D 寫過：CVA6 請軟體來設
- **畫面英文標題（`MainVideoEn`）**：Inside a Page Table Entry
- **畫面英文重點字卡**：PTE: one page table entry, 64 bits / V valid; R/W/X readable, writable, executable / U: user programs may use the page / A accessed, D dirty: software sets them on CVA6
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Centre: a 64-bit PTE bar: 'other / 其他' (63-54), 'page number (44 bits) / page 編號' (53-10), 'RSW' (9-8), then single-bit cells D A G U X W R V (7 to 0). The cells light up one at a time: V at 〔V 表示這一筆有效｜V means the entry is valid〕; R, W, X at 〔可讀、可寫、可執行｜readable, writable, and executable〕; U at 〔U 表示｜U means〕; A at 〔A 表示｜A means〕; D at 〔D 表示｜D means〕. Below, two real PTEs from the previous scene decoded into the cells: '0x4000_1c01: V only -> pointer to l1' at 〔指向下一層的表｜just points to the next table〕 and '0x4000_14c7: V R W A D -> data page 0x1_0000_5000'. At 〔都會產生例外｜raises an exception〕 a third PTE '0x4000_1007: V R W, A = 0, D = 0' with a red mark 'load -> page fault'.

**【中文旁白】**  
表裡的每一筆，叫 page table entry，簡稱 PTE。它有 64 個 bit，上面主要是 page 編號，最低的幾個 bit 是權限。V 表示這一筆有效。R、W、X 分別是可讀、可寫、可執行；如果三個都是 0，代表這一筆不是資料的 page，而是指向下一層的表。U 表示一般的使用者程式可以用。A 表示這個 page 被存取過，D 表示被寫過。CVA6 的硬體不會自己去設 A 和 D。讀一個 A 是 0 的 page，或寫一個 D 是 0 的 page，都會產生例外，也就是停下來，跳到軟體的處理程式去設。所以查完表，得到的不只是位址，還有權限。

**【English Narration】**  
Each entry in the table is called a page table entry, or PTE. It is 64 bits wide: mostly the page number, with permissions in the lowest bits. V means the entry is valid. R, W, and X mean readable, writable, and executable. If all three are zero, the entry just points to the next table. U means ordinary programs may use the page. A means it has been accessed, and D means it has been written. CVA6 hardware does not set A and D by itself. Reading a page whose A bit is 0, or writing one whose D bit is 0, raises an exception: execution stops and jumps to a software handler, which sets the bit. So a walk returns not just an address but the permissions too.

---

### `ch04_s05` — What a Walk Costs (`diagram` · ZH ~39.8s / EN ~48.3s)

- **畫面中文標題（`MainVideoZh`）**：查表的代價
- **畫面中文重點字卡**：page table walker：查表的硬體 / 讀 PTE 也走 D-cache，也會 miss / 實測第 1 個 ld：61 個週期才拿到資料
- **畫面英文標題（`MainVideoEn`）**：What a Walk Costs
- **畫面英文重點字卡**：Page table walker: the hardware that does it / PTE reads go through the D-cache and can miss / Measured, first ld: 61 cycles to get its data
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. A cycle ruler 0-61. Lane 'page table walker': block 1-4 'PTE 1: hit' (teal), block 5-22 'PTE 2: miss' (amber), block 25-42 'PTE 3: miss' (amber); they fill left to right during 〔第 1 週期開始查表｜the walk began in cycle 1〕, with an end mark '42' at 〔到第 42 週期才查完｜until cycle 42〕. Lane 'load unit': '0 request', '1 aborted, waits for the walk / 取消，等查表', '45 request again', block 45-61 'data: miss' (amber); end mark '61' at 〔第 61 週期｜in cycle 61〕. At 〔只要 1 個週期｜takes 1 cycle〕 a tiny teal bar 0-1 'hit' under the same ruler for scale. Inset top right: walker, load unit and store unit as three arrows into one box 'D-cache', shown at 〔也經過 D-cache｜go through the D-cache〕.

**【中文旁白】**  
負責查表的硬體，叫 page table walker，是一個狀態機，一次讀一筆 PTE。它讀 PTE 也經過 D-cache，所以 PTE 自己也會 hit 或 miss。代價有多大？我們把加總的陣列改用虛擬位址，再跑一次模擬。第 1 個 ld 送出請求，一樣當成第 0 週期。第 1 週期開始查表，到第 42 週期才查完，因為三筆 PTE 裡有兩筆不在 cache。接著讀資料，又 miss，到第 61 週期才拿到。平常 hit 只要 1 個週期。如果每一次 ld 都要這樣查三層，程式會慢非常多。

**【English Narration】**  
The hardware that does the walk is the page table walker, a state machine that reads one PTE at a time. Its reads go through the D-cache too, so a PTE can hit or miss just like data. How expensive is it? We gave our array a virtual address and ran the simulation again. Again, cycle 0 is the load's request. The walk began in cycle 1 and did not finish until cycle 42, because two of the three PTEs were not in the cache. Then the data itself missed too, so it arrived in cycle 61. A normal hit takes 1 cycle. If every load had to walk three levels, programs would run far slower.

---

## Chapter 5｜TLB，以及跟 cache 同時查（The TLB, and Looking Up Both at Once）

### `ch05_s01` — The TLB: Keep the Translations (`diagram` · ZH ~40.7s / EN ~50.4s)

- **畫面中文標題（`MainVideoZh`）**：TLB：把查過的結果留下來
- **畫面中文重點字卡**：TLB：最近用過的位址轉換 / 指令、資料各一個，各 16 筆，同時比對 / 實測：128 次 ld，只查 1 次表 / 改了 page table 要執行 sfence.vma
- **畫面英文標題（`MainVideoEn`）**：The TLB: Keep the Translations
- **畫面英文重點字卡**：TLB: recently used translations / One for fetch, one for data, 16 entries each / Measured: 128 loads, 1 walk / After changing the page table: sfence.vma
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Centre: a table 'data TLB / 資料 TLB', 16 rows, columns 'virtual page', 'physical page', 'permissions / 權限'. It appears at 〔叫做 TLB｜called the TLB〕; a twin table 'instruction TLB / 指令 TLB' behind it at 〔CVA6 有兩個｜CVA6 has two〕. At 〔16 筆同時比對｜compares all 16 at once〕 sixteen '=' marks flash together. Row 0 fills: 0x4_0000 -> 0x10_0001, 'V R W A D'. A counter pair on the right: 'loads / ld 次數' runs 0 to 128, 'walks / 查表次數' stops at 1, at 〔只查了 1 次 page table｜walked the page table just once〕. At 〔可能還是舊的內容｜may still hold the old contents〕 the page table on the left changes its entry while row 0 keeps the old one (red outline); at 〔sfence.vma｜sfence.vma〕 the instruction text 'sfence.vma' wipes row 0.

**【中文旁白】**  
解決的辦法和前面一樣：用過的結果留下來。專門存放位址轉換結果的小表，叫做 TLB。CVA6 有兩個，取指令用一個，讀寫資料用一個，各有 16 筆，查的時候 16 筆同時比對。我們的陣列只有 512 byte，全部在同一個 page 裡。所以跑兩遍、總共 128 次 ld，硬體只查了 1 次 page table，其他都直接用 TLB 裡的結果。不過副本會過期。作業系統改了 page table 之後，TLB 裡可能還是舊的內容，所以要執行一條叫 sfence.vma 的指令，讓硬體把舊的清掉。

**【English Narration】**  
The solution is the same as before: keep the results you have already looked up. The small table that holds address translations is called the TLB. CVA6 has two, one for fetching instructions and one for loads and stores. Each has 16 entries, and a lookup compares all 16 at once. Our array is only 512 bytes, all inside a single page. So in two passes, 128 loads in total, the hardware walked the page table just once. Every other load used the TLB. But a copy can go stale. After the operating system changes a page table, the TLB may still hold the old contents, so software executes an instruction called sfence.vma to have the hardware clear them out.

---

### `ch05_s02` — TLB and Cache in Parallel: VIPT (`diagram` · ZH ~38.5s / EN ~49.6s)

- **畫面中文標題（`MainVideoZh`）**：TLB 和 cache 同時查：VIPT
- **畫面中文重點字卡**：最低 12 bit 轉換前後相同 / offset 6 + index 6 = 12 bit / 第 0 週期：index 查 cache，同時查 TLB / 第 1 週期：用實體位址的 tag 比對
- **畫面英文標題（`MainVideoEn`）**：TLB and Cache in Parallel: VIPT
- **畫面英文重點字卡**：Translation leaves the lowest 12 bits alone / Offset 6 + index 6 = 12 bits / Cycle 0: index the cache and look up the TLB / Cycle 1: compare the physical tag
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Top: a virtual address bar 'page number' (38-12) and 'lowest 12 bits' (11-0); under the 12-bit part the split 'index 6' + 'offset 6' lines up exactly, at 〔剛好也是 12 個 bit｜is exactly 12 bits〕. Middle: two parallel paths. Path 1 'index -> D-cache set -> 8 stored tags'. Path 2 'page number -> TLB -> physical page number'. Both start together in the column 'cycle 0' at 〔在第 0 週期｜in cycle 0〕 and meet in the column 'cycle 1' at a comparator '=' at 〔去比對 tag｜compared with the stored tags〕. Bottom: RTL card 'core/load_unit.sv:229-234': assign req_port_o.address_index = (state_q == WAIT_FLUSH_GNT) ? flush_index_q : lsu_ctrl_i.vaddr[CVA6Cfg.DCACHE_INDEX_WIDTH-1:0]; assign req_port_o.address_tag = paddr_i[CVA6Cfg.DCACHE_TAG_WIDTH + CVA6Cfg.DCACHE_INDEX_WIDTH-1 : CVA6Cfg.DCACHE_INDEX_WIDTH]; 'vaddr' is underlined blue and 'paddr_i' teal at 〔index 用虛擬位址，tag 用實體位址｜Virtual index, physical tag〕. Last label: 'VIPT = virtually indexed, physically tagged'.

**【中文旁白】**  
還有一個問題。找 cache 要用位址，而位址要先查 TLB 才知道。如果先查 TLB、再查 cache，每個 ld 都會變慢。CVA6 讓兩件事同時做。關鍵是，位址最低的 12 個 bit，轉換前後一樣；而 cache 的 offset 加 index，剛好也是 12 個 bit。所以在第 0 週期，LSU 直接用虛擬位址的最低 12 個 bit 去選 cache 的 set，同時去查 TLB。到第 1 週期，實體位址出來了，再拿它的高位，去比對 tag。index 用虛擬位址，tag 用實體位址，這種做法叫 VIPT。

**【English Narration】**  
There is one more problem. The cache needs an address, but we only know the real one after the TLB lookup. Doing the TLB first and the cache second would slow down every load. CVA6 does both at once. The key is that translation does not change the lowest 12 bits of an address, and in this cache the offset plus the index is exactly 12 bits. So in cycle 0, the LSU uses the lowest 12 bits of the virtual address to select the set, while the TLB lookup runs alongside. By cycle 1 the physical address is ready, and its upper bits are compared with the stored tags. Virtual index, physical tag: this scheme is called VIPT.

---

### `ch05_s03` — Why a Way Can Be at Most 4 KiB (`diagram` · ZH ~44.1s / EN ~55.0s)

- **畫面中文標題（`MainVideoZh`）**：為什麼一個 way 最多 4 KiB
- **畫面中文重點字卡**：32 KiB ÷ 8 way = 4 KiB：剛好在上限 / 64 KiB ÷ 8 way = 8 KiB：index 用到會變的 bit / 要加大：加 way（64 KiB、16 way）
- **畫面英文標題（`MainVideoEn`）**：Why a Way Can Be at Most 4 KiB
- **畫面英文重點字卡**：32 KiB / 8 ways = 4 KiB: right at the limit / 64 KiB / 8 ways = 8 KiB: index uses a translated bit / To grow, add ways (64 KiB, 16 ways)
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. An address bar with a fixed vertical dashed line between bit 12 and bit 11, labelled 'above: may change / 上面：轉換後可能會變' and 'below: never changes / 下面：不變'. Row 1 (now): 'index + offset = 12 bits', ends exactly at the line, teal tick. Row 2 at 〔多用一個 bit｜one more bit〕: 'index + offset = 13 bits', the extra cell 'bit 12' crosses the line and turns red; the tag field starts at bit 13, and bit 12 of the physical address is marked 'not compared / 沒有比對' at 〔不會被比對｜never compared〕. At 〔同一條 line｜the same line〕 two physical addresses that differ only in bit 12, 0x1_0000_1000 and 0x1_0000_0000, both point at one line with a red X (example addresses / 位址為示意). Bottom table 'size / ways / bytes per way': 32 KiB, 8, 4 KiB (now, teal); 64 KiB, 8, 8 KiB (red X); 64 KiB, 16, 4 KiB (teal) at 〔64 KiB 配 16 個 way｜64 KiB and 16 ways〕. Small print: 'only the 32 KiB, 8-way configuration is verified / 只有 32 KiB、8 way 這組經過驗證'.

**【中文旁白】**  
在 CVA6 裡，VIPT 帶來一個限制：cache 的每個 way，最多 4 KiB。假設要把 D-cache 加大到 64 KiB，還是 8 個 way，那麼一個 way 就變成 8 KiB，index 要多用一個 bit。但是這個 bit 屬於 page 編號，轉換之後可能會變。而在這個寫法裡，tag 只存 index 上面的 bit，這個 bit 沒有存進去，也就不會被比對。結果，兩個不同的實體位址會被當成同一條 line，讀到錯的資料。所以要加大，就增加 way 的數量：64 KiB 配 16 個 way，一個 way 還是 4 KiB。現在的 32 KiB 配 8 個 way，剛好就在上限。

**【English Narration】**  
In CVA6, VIPT comes with a limit: each way of the cache can be at most 4 KiB. Why? Suppose we wanted a 64 KiB D-cache and kept 8 ways. Each way would become 8 KiB, and the index would need one more bit. But that bit belongs to the page number, so translation may change it. And in this design, the stored tag covers only the bits above the index, so this bit is not stored and never compared. Two different physical addresses would then be taken for the same line, and a load would read the wrong data. So the way to grow is to add ways. With 64 KiB and 16 ways, each way is still 4 KiB. Today's 32 KiB with 8 ways sits exactly at the limit.

---

## Chapter 6｜特權模式與 PMP：誰可以做什麼（Privilege Modes and PMP: Who May Do What）

### `ch06_s01` — Three Privilege Modes: M, S, U (`diagram` · ZH ~44.4s / EN ~50.0s)

- **畫面中文標題（`MainVideoZh`）**：三種特權模式：M、S、U
- **畫面中文重點字卡**：U：一般程式 / S：作業系統，管理 page table / M：權限最高，重置後從這裡開始 / 往上求助：ecall
- **畫面英文標題（`MainVideoEn`）**：Three Privilege Modes: M, S, U
- **畫面英文重點字卡**：U: ordinary programs / S: the operating system, owns the page tables / M: highest privilege, where reset starts / Asking for help: ecall
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Three stacked layers, bottom to top 'M', 'S', 'U', each a wide bar: 'U: programs / 一般程式' at 〔U 模式給一般程式｜U-mode is for ordinary programs〕, 'S: operating system / 作業系統' with a small page-table icon at 〔S 模式給作業系統｜S-mode is for the operating system〕, 'M: highest privilege / 權限最高' with a tag 'reset' at 〔重置之後｜after reset〕. At 〔sfence.vma｜sfence.vma〕 the text 'sfence.vma' in the U bar gets a red X 'illegal instruction'. At 〔ecall｜ecall〕 an arrow 'ecall' leaves the U bar for the layers below, and a return arrow 'return / 返回' comes back up. At 〔全程都在 M 模式｜ran entirely in M-mode〕 one real trace line: '511 0x100000700 M (0x0000631c)' with the 'M' circled and the caption 'commit trace of the loop / 迴圈的 commit trace'.

**【中文旁白】**  
page table 由誰管理？當然不能讓一般程式自己改。RISC-V 用特權模式來區分權限，CVA6 有三種。U 模式給一般程式，權限最小。S 模式給作業系統，page table 由它管理。M 模式權限最大，處理器重置之後就在這個模式。權限不夠的指令不能執行，例如在 U 模式執行 sfence.vma，硬體會產生例外。一般程式需要幫忙時，就用 ecall 這條指令，把控制權交給權限更高的軟體。順帶一提，一開始的加總程式全程都在 M 模式，沒有位址轉換，所以那 15 個週期裡，沒有查表的時間。

**【English Narration】**  
Who manages the page tables? Certainly not ordinary programs. RISC-V separates powers with privilege modes, and CVA6 has three. U-mode is for ordinary programs and has the least privilege. S-mode is for the operating system, which manages the page tables. M-mode has the most privilege, and it is where the processor starts after reset. An instruction that needs more privilege than you have will not run. Execute sfence.vma in U-mode, for example, and the hardware raises an exception. When a program needs help, it executes the ecall instruction, which hands control to more privileged software. By the way, our original summing program ran entirely in M-mode with no address translation, so those 15 cycles include no page table walk.

---

### `ch06_s02` — PMP: Even the OS Gets Checked (`diagram` · ZH ~45.4s / EN ~52.1s)

- **畫面中文標題（`MainVideoZh`）**：PMP：連作業系統也要檢查
- **畫面中文重點字卡**：PMP：實體位址的存取權限，由 M 模式設定 / 8 筆設定，編號最小而符合的那筆決定 / 都不符合：S、U 不准，M 可以
- **畫面英文標題（`MainVideoEn`）**：PMP: Even the OS Gets Checked
- **畫面英文重點字卡**：PMP: access rights on physical addresses, set by M-mode / 8 entries; the lowest-numbered match decides / No match: S and U denied, M allowed
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Left: a table of 8 rows 'entry 0-7', columns 'physical range / 實體位址範圍', 'R W X'. Rows 0-2 are the real settings of sw/examples/05_user_pmp: entry 0 'OFF (lower bound 0x1_0000_0000)'; entry 1 '0x1_0000_0000 to end of program / 到程式結尾', 'R W X'; entry 2 '0x8000_0000, 4 KiB', 'R'. Rows 3-7 'OFF'. It appears at 〔8 筆設定｜8 entries〕. Right: an arrow 'physical address' runs down the rows; at 〔第一筆符合的就決定結果｜the first one that matches decides〕 it stops at row 2 and reads 'R' -> teal 'load ok'. At 〔沒有任何一筆符合｜If none match〕 a second arrow passes all rows and ends in a small box 'S, U: denied / 不准; M: allowed / 可以'. At 〔把 page table 指到不該碰的地方｜points a page table at memory it should not touch〕 a chain 'virtual -> page table -> physical -> PMP' with a red X at PMP. At the last sentence three labels light up beside the PMP box: 'fetch / 取指令', 'load and store / 讀寫資料', 'page table walk / 查表'.

**【中文旁白】**  
作業系統可以管一般程式，那誰來限制作業系統？這是 PMP 的工作，全名是 physical memory protection。M 模式的軟體最多可以寫 8 筆設定，每一筆指定一段實體位址，可不可以讀、寫、執行。檢查時從編號最小的開始看，第一筆符合的就決定結果。如果沒有任何一筆符合，S 和 U 模式一律不准，M 模式可以。重點是，PMP 檢查的是轉換之後的實體位址。所以，就算作業系統把 page table 指到不該碰的地方，還是會被擋下來。在 CVA6 裡，取指令、讀寫資料，還有查 page table，都要經過這個檢查。

**【English Narration】**  
The operating system controls the programs, but what keeps the operating system in check? That is the job of PMP, physical memory protection. M-mode software can set up to 8 entries, each saying whether a range of physical addresses may be read, written, or executed. The check starts from the lowest-numbered entry, and the first one that matches decides. If none match, S-mode and U-mode are refused, while M-mode is allowed. The key point is that PMP looks at the physical address, after translation. So even if the operating system points a page table at memory it should not touch, PMP still blocks the access. In CVA6, instruction fetches, loads and stores, and the reads of a page table walk all go through this check.

---

### `ch06_s03` — The Checks One Load Must Pass (`diagram` · ZH ~41.0s / EN ~50.0s)

- **畫面中文標題（`MainVideoZh`）**：一條 ld 要通過的檢查
- **畫面中文重點字卡**：1. 位址對齊 8 byte / 2. 有對應的 page，而且權限允許 / 3. PMP 允許這個實體位址 / 4. 記憶體正常回應
- **畫面英文標題（`MainVideoEn`）**：The Checks One Load Must Pass
- **畫面英文重點字卡**：1. The address is 8-byte aligned / 2. The page is mapped and the permissions allow it / 3. PMP allows the physical address / 4. Memory responds without an error
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. A vertical checklist on the left with four rows; each row has a check mark that turns teal and, to its right, what a failure is called (red text, dimmed until the next chapter): '1 aligned to 8 bytes / 對齊 8 byte' -> 'load address misaligned (cause 4)' at 〔位址要對齊｜alignment〕; '2 page mapped, V, R, U, A / 有這個 page 且權限允許' -> 'load page fault (13)' at 〔權限允許讀｜with permission to read〕; '3 PMP allows / PMP 允許' -> 'load access fault (5)' at 〔PMP 要允許｜PMP must allow〕; '4 no bus error / 匯流排沒有錯誤' -> 'load access fault (5)' at 〔不能回報錯誤｜must not report an error〕. Right: a two-column timing strip 'cycle 0 | cycle 1'. Cycle 0: 'send index to the cache', 'look up the TLB'. Cycle 1: 'compare tag', 'check page permissions', 'check PMP', 'data'. It appears at 〔同時進行｜while the cache is being read〕; the word 'data' in cycle 1 is boxed teal at 〔下一個週期就拿到資料｜in the very next cycle〕.

**【中文旁白】**  
把前面講的合在一起。作業系統上的一支程式，執行一條 ld，硬體要做哪些檢查？第一，位址要對齊，讀 8 個 byte，位址就要是 8 的倍數。第二，TLB 或 page table 裡，要有這個 page，而且權限允許讀。第三，PMP 要允許這個實體位址。第四，資料如果要去記憶體拿，記憶體不能回報錯誤。這樣會不會很慢？不會，因為這些檢查和讀 cache 是同時進行的。我們打開位址轉換再量一次：只要 TLB 和 cache 都 hit，ld 還是在下一個週期就拿到資料。

**【English Narration】**  
Let's put it all together. A program running under an operating system executes one load. What does the hardware check? First, alignment: to read 8 bytes, the address must be a multiple of 8. Second, the page must be in the TLB or the page table, with permission to read. Third, PMP must allow the physical address. Fourth, if the data has to come from memory, memory must not report an error. That sounds like a lot. Is it slow? No, because the checks happen while the cache is being read. We turned address translation on and measured again. As long as the TLB and the cache both hit, the load still gets its data in the very next cycle.

---

## Chapter 7｜例外：檢查沒通過會怎樣（Exceptions: When a Check Fails）

### `ch07_s01` — Page Fault Versus Access Fault (`diagram` · ZH ~44.6s / EN ~52.1s)

- **畫面中文標題（`MainVideoZh`）**：page fault 和 access fault
- **畫面中文重點字卡**：page fault：位址轉換這一步不通過 / access fault：實體位址這一步不通過 / mcause：原因；mtval：出錯的位址
- **畫面英文標題（`MainVideoEn`）**：Page Fault Versus Access Fault
- **畫面英文重點字卡**：Page fault: the translation step fails / Access fault: the physical access fails / mcause: the reason; mtval: the address
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Top: a chain 'virtual address' -> [translation / 位址轉換] -> 'physical address' -> [PMP, memory / PMP、記憶體] -> 'data'. At 〔位址轉換這一步不通過｜the translation step failed〕 the first box turns red with 'page fault, load: 13'. At 〔實體位址這一步不通過｜the physical access failed〕 the second box turns red with 'access fault, load: 5'. Middle at 〔mcause 暫存器｜the mcause register〕: two register cards 'mcause = reason / 原因', 'mtval = address / 位址' and an arrow to 'handler / 處理程式'. Small print: 'traps delegated to S-mode use scause and stval / 委派給 S 模式時是 scause、stval'. Bottom: a terminal card with the real output of sw/examples/05_user_pmp: U-mode read 0x5a5a from the read-only SRAM page fault 0: mcause 7 at 0x80000000 fault 1: mcause 5 at 0x80002000 The last line is highlighted at 〔得到 5 號｜it gets cause 5〕; the line with 7 carries the small tag 'store access fault'.

**【中文旁白】**  
檢查沒有通過，就產生例外。最容易搞混的是這兩種。page fault，是位址轉換這一步不通過：page table 裡沒有這個 page，或是權限不允許。access fault，是實體位址這一步不通過：PMP 不准，或是記憶體回報錯誤。兩種的處理方式一樣。這條 ld 不會提交，硬體把原因的編號寫進 mcause 暫存器，把出錯的位址寫進 mtval，然後跳到軟體事先準備好的處理程式。畫面上是範例程式在 RTL 上實際跑出來的結果：U 模式的程式去讀 PMP 沒有開放的位址，得到 5 號，也就是 load access fault。

**【English Narration】**  
When a check fails, the hardware raises an exception. Two kinds are easy to mix up. A page fault means the translation step failed: the page is not in the page table, or its permissions say no. An access fault means the physical access failed: PMP refused it, or memory reported an error. Both are handled the same way. The load does not commit. The hardware writes a number for the reason into the mcause register and the offending address into mtval, then jumps to a handler that software prepared in advance. On screen is real output from an example program on the RTL. A U-mode program reads an address that PMP has not opened up, and it gets cause 5, a load access fault.

---

### `ch07_s02` — A Page Fault Is Not Always Bad News (`diagram` · ZH ~40.5s / EN ~49.2s)

- **畫面中文標題（`MainVideoZh`）**：page fault 不一定是壞事
- **畫面中文重點字卡**：demand paging：第一次用到才對應 / 處理程式填好 PTE，執行 sfence.vma / 回到原來那條指令，重做一次
- **畫面英文標題（`MainVideoEn`）**：A Page Fault Is Not Always Bad News
- **畫面英文重點字卡**：Demand paging: map a page on first use / The handler fills in the PTE, runs sfence.vma / Then the same instruction runs again
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. A circular flow of five numbered boxes built clockwise: '1 sd to a new page / 寫一個新的 page' at 〔第一次用到它｜for the first time〕; '2 page fault'; '3 handler: map the page / 填好 PTE' at 〔把 PTE 填好｜fill in the PTE〕; '4 sfence.vma' at 〔執行 sfence.vma｜execute sfence.vma〕; '5 run the same instruction again / 重做同一條指令' at 〔重做一次｜run again〕, arrow back to 1, which now turns teal. Right: code card from sw/examples/06_sv39/main.c (5 lines): if (!(l0[idx] & PTE_V)) { l0[idx] = PTE(page_c, PTE_V | PTE_R | PTE_W | PTE_A | PTE_D); demand_maps++; } __asm__ volatile("sfence.vma" ::: "memory"); Bottom at 〔demand paging｜demand paging〕: the real output line 'page faults: 1 load (A), 1 store (D), 1 mapped on demand', last part highlighted.

**【中文旁白】**  
聽到 fault，很容易以為是程式寫錯了。其實 page fault 常常是故意安排的。系統可以先不替一個 page 準備記憶體，等程式第一次用到它，自然會產生 page fault。這時候處理程式才找一塊記憶體，把 PTE 填好，執行 sfence.vma，然後回到原來那條指令，讓它重做一次。這次就成功了，程式不會察覺。這種做法叫 demand paging。它能成立，靠的是上一集講過的精確例外：出錯的指令沒有提交，它前面的都做完了，所以可以從同一條指令重新開始。

**【English Narration】**  
The word fault makes it sound like a bug in the program. In fact, page faults are often intentional. The system can leave a page without any memory behind it. When the program touches that page for the first time, a page fault occurs. Only then does the handler find some memory, fill in the PTE, execute sfence.vma, and go back to the original instruction so it can run again. This time it works, and the program never knows anything happened. This technique is called demand paging. It relies on the precise exceptions we covered last time. The faulting instruction has not committed, and everything before it is finished, so execution can restart from that same instruction.

---

### `ch07_s03` — A Real Bug: Both Checks Fail, Which One Wins? (`diagram` · ZH ~43.4s / EN ~52.5s)

- **畫面中文標題（`MainVideoZh`）**：真實的錯誤：兩個檢查都不過，該報哪一個？
- **畫面中文重點字卡**：寫一個唯讀的 page，PMP 也不准 / 規格：先報 page fault（15） / 修正前的 CVA6：報成 access fault（7）
- **畫面英文標題（`MainVideoEn`）**：A Real Bug: Both Checks Fail, Which One Wins?
- **畫面英文重點字卡**：A store to a read-only page that PMP also denies / Spec: report the page fault (15) / CVA6 before the fix: reported an access fault (7)
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. The chain of the page fault scene, for a store: 'virtual address' -> [translation: page is read-only / 唯讀] -> [PMP: denied / 不准] -> 'exception to report / 報出的例外'. At 〔照理是 page fault｜should be a page fault〕 the first box turns red and emits a token '15 store page fault'. At 〔PMP 也不准｜PMP also forbids〕 the second box turns red. At 〔page fault 優先｜comes first〕 a card quotes the priority: '1. during translation: 13, 15, 5, 7 / 2. with the physical address: 5, 7'. At 〔改寫成 access fault｜turned it into an access fault〕 the token '15' passes through the PMP box and comes out as '7 store access fault' with a red flash. At 〔我們的推論｜Our inference〕 two small outcome cards, tagged 'inference / 推論': 'page fault -> the OS can handle it / 有機會補救', 'access fault -> kill the program? / 終止程式？'. Small print: 'upstream issue #3694'.

**【中文旁白】**  
接著看一個真實的 RTL 錯誤。假設程式要寫一個唯讀的 page，照理是 page fault。但是剛好，PMP 也不准寫那個實體位址。兩個檢查都不通過，要報哪一個？RISC-V 規格有明確規定：位址轉換時發現的 page fault 優先。可是在我們拿來當基礎的那一版開源 CVA6 裡，資料存取的 PMP 檢查放在最後面，它一發現不准，就把前面報好的 page fault，改寫成 access fault。這會有什麼後果？我們的推論是，作業系統看到 page fault，會有機會補救；看到 access fault，可能就直接把程式終止了。

**【English Narration】**  
Now for a real RTL bug. Suppose a program writes to a read-only page. That should be a page fault. But it so happens that PMP also forbids writing that physical address. Both checks fail, so which one do we report? The RISC-V specification is clear: a page fault found during translation comes first. In the open-source version we started from, however, the PMP check for data accesses sits at the end of the path, and whenever it said no, it overwrote the page fault already reported and turned it into an access fault. Does that matter? Our inference is that an operating system seeing a page fault gets a chance to repair the situation, but on an access fault it may simply kill the program.

---

### `ch07_s04` — The Fix Is One Condition (`diagram` · ZH ~40.5s / EN ~47.5s)

- **畫面中文標題（`MainVideoZh`）**：修正只有一個條件
- **畫面中文重點字卡**：前面已經有例外，PMP 就不改它 / 取指令的路徑本來就對，讀寫資料的沒有 / 先寫出會 FAIL 的測試，再確認修正有效
- **畫面英文標題（`MainVideoEn`）**：The Fix Is One Condition
- **畫面英文重點字卡**：If an exception is already set, PMP leaves it alone / The fetch path had it right; the data path did not / A test that FAILs without the fix proves the fix
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Top: a diff card 'core/pmp/src/pmp_data_if.sv' (5 lines). Red, before: 'if (lsu_valid_i && !data_allow_o &&' / ' !(lsu_exception_i.valid &&' / ' (lsu_exception_i.cause inside {riscv::LD_ADDR_MISALIGNED, riscv::ST_ADDR_MISALIGNED}))) begin'. Green, after: 'if (lsu_valid_i && !data_allow_o && !lsu_exception_i.valid) begin'. The green line appears at 〔只改一個條件｜changing one condition〕 with '!lsu_exception_i.valid' underlined. Bottom: a results table, columns 'RTL', 'Spike', 'result / 結果'. Row 'with the fix / 有修正': 15, 15, PASS at 〔兩邊都報 page fault，15 號｜both report a page fault, cause 15〕. Row 'without the fix / 拿掉修正': 7, 15, FAIL at 〔測試結果是 FAIL｜the test FAILs〕. At 〔真的抓得到這個錯誤｜can actually catch this bug〕 the FAIL cell is circled. Caption: 'test: rv64si-p-pmp_after_page_fault'.

**【中文旁白】**  
怎麼修？只改一個條件：前面已經有例外了，PMP 就不要再改它。有意思的是，取指令的路徑本來就會保留 page fault，只有讀寫資料的路徑漏掉。怎麼知道真的修好了？我們寫了一支測試，故意製造剛才的情況，然後跟 Spike 比對。Spike 是用軟體寫的 RISC-V 參考模型。修正之後，兩邊都報 page fault，15 號。再把修正拿掉，RTL 就報 access fault，7 號，Spike 還是 15 號，測試結果是 FAIL。最後這一步很重要，它證明這支測試真的抓得到這個錯誤。

**【English Narration】**  
How do you fix it? By changing one condition: if an exception has already been raised, PMP must leave it alone. Interestingly, the instruction fetch path already preserved page faults. Only the data path missed it. And how do we know it is really fixed? We wrote a test that sets up exactly this situation and compares the RTL against Spike, a RISC-V reference model written in software. With the fix, both report a page fault, cause 15. Take the fix out, and the RTL reports an access fault, cause 7, while Spike still says 15, so the test FAILs. That last step matters, because it proves the test can actually catch this bug.

---

## Chapter 8｜小結與下集預告（Recap and What Comes Next）

### `ch08_s01` — Three Timings for One Load (`diagram` · ZH ~40.5s / EN ~52.9s)

- **畫面中文標題（`MainVideoZh`）**：一條 ld 的三種時間
- **畫面中文重點字卡**：TLB 和 cache 都 hit：1 個週期 / cache miss：16 個週期 / TLB 也 miss：61 個週期（我們的實驗） / 條件：RTL 模擬、簡化的記憶體模型
- **畫面英文標題（`MainVideoEn`）**：Three Timings for One Load
- **畫面英文重點字卡**：TLB and cache both hit: 1 cycle / Cache miss: 16 cycles / TLB miss as well: 61 cycles (our experiment) / Conditions: RTL simulation, simplified memory model
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Three horizontal bars on one cycle scale 0-61: 'TLB hit, cache hit' 1 (teal) at 〔1 個週期｜1 cycle〕; 'cache miss' 16 (amber, with a bracket '+15') at 〔16 個週期｜16 cycles〕; 'TLB miss + cache miss' 61 (red-amber, split at 42 'walk / 查表' and 45-61 'data / 資料') at 〔61 個週期｜61 cycles〕. Caption under the bars at 〔簡化的記憶體模型｜a simplified memory model〕: 'RTL simulation (cv64a60ax_nofd), testbench memory model / RTL 模擬，測試用記憶體模型'. Then three small cards: 'keep copies: cache, TLB / 留副本' at 〔留在近的地方｜close at hand〕, 'check in parallel / 同時檢查' at 〔同時進行｜run alongside〕, 'precise exceptions / 精確例外' at 〔精確的例外｜a precise exception〕.

**【中文旁白】**  
總結這一集。同一條 ld，拿到資料的時間差很多。TLB 和 cache 都 hit，1 個週期。cache miss，要從記憶體搬一條 line，16 個週期，比 hit 多 15 個，這就是一開始的答案。如果連 TLB 都 miss，還要先查三層 page table，我們的實驗是 61 個週期。這些數字來自 RTL 模擬和簡化的記憶體模型，換一種記憶體就會變。原則不變：cache 和 TLB，都是把用過的結果留在近的地方；權限檢查和讀資料同時進行；沒通過，就用精確的例外交給軟體處理。

**【English Narration】**  
Let's wrap up. The same load can take very different times to get its data. If the TLB and the cache both hit, 1 cycle. On a cache miss, a line has to come from memory, and it takes 16 cycles, 15 more than a hit. That is the answer to our opening question. If the TLB misses as well, a three-level walk comes first, and in our experiment that made 61 cycles. These numbers come from RTL simulation with a simplified memory model, and a different memory will change them. The principles stay the same. Caches and TLBs keep what you have used close at hand. Permission checks run alongside the data read. And when a check fails, a precise exception hands the problem to software.

---

### `ch08_s02` — Next: The Request Leaves the Core (`hybrid` · ZH ~38.0s / EN ~49.2s)

- **畫面中文標題（`MainVideoZh`）**：下一集：請求離開核心之後
- **畫面中文重點字卡**：第 3 到第 14 週期：請求在 D-cache 外面 / 第 3 集：匯流排、中斷、除錯，開機到 Linux / CVA6 是 Eclipse Foundation AISBL 的商標；本影片未經 Eclipse Foundation 或 OpenHW 背書
- **畫面英文標題（`MainVideoEn`）**：Next: The Request Leaves the Core
- **畫面英文重點字卡**：Cycles 3 to 14: the request is outside the D-cache / Episode 3: buses, interrupts, debug, booting Linux / CVA6 is a trademark of Eclipse Foundation AISBL; this video is not endorsed by the Eclipse Foundation or OpenHW
- **程式化動畫規格**：Style: deep-navy blueprint (#0B1020), hits teal, misses amber, faults red. Top: the miss timeline of the D-cache chapter (cycles 0-17), dimmed; the span 3 to 14 is highlighted amber at 〔第 3 週期 D-cache 送出請求｜From cycle 3〕 and labelled '?'. At 〔鍵盤或網路這類周邊｜a keyboard or a network port〕 the span opens into a fork: one arrow to 'memory / 記憶體', one to 'devices / 周邊', with a question mark at the fork. At 〔下一集｜the next episode〕 a card 'Episode 3 / 第 3 集: From the Core to an SoC / 從核心到 SoC'. At 〔miss handler｜miss handler〕 the file name 'core/cache_subsystem/hpdcache/rtl/src/hpdcache_miss_handler.sv'. End card (stays 4 seconds): 'CVA6 is a trademark of the Eclipse Foundation. This video is not endorsed by the Eclipse Foundation or OpenHW. / CVA6 是 Eclipse Foundation 的商標，本影片未經 Eclipse Foundation 或 OpenHW 背書。'
- **AI 插畫提示詞**：`Dark blueprint-style illustration of a glowing amber request packet leaving the edge of a processor core and entering a branching network of roads toward a large memory array and several small peripheral blocks in the distance, deep navy background (#0B1020), calm darker upper area for overlays, crisp vector-editorial look, 16:9, strictly no text`

**【中文旁白】**  
最後回頭看那次 miss。從第 3 週期 D-cache 送出請求，到第 14 週期最後一個 beat 回來，我們只說它經過匯流排。這條路上到底有什麼？請求怎麼知道要去記憶體，而不是去鍵盤或網路這類周邊？如果位址指到的不是記憶體，還可以放進 cache 嗎？下一集，我們跟著這個請求離開核心，看看還要加上哪些東西，才能啟動 Linux。想先自己找答案，可以從 D-cache 的 miss handler 開始讀，檔名在畫面上。我們下一集見。

**【English Narration】**  
One last look at that miss. From cycle 3, when the D-cache sends the request, to cycle 14, when the last beat comes back, all we said was that it travels over the bus. What is on that road? How does the request know to go to memory, and not to a device such as a keyboard or a network port? And if the address is not memory, may it still go into the cache? In the next episode we follow the request out of the core, and see what else a processor needs before it can boot Linux. To look for answers yourself, start with the D-cache miss handler, the file on screen. See you next time.

---
