# 中英雙語口述腳本審稿版（Bilingual Script Review）

> 本文件由 `validate_script.py` 依據 `scripts/script.json` 自動生成，供審閱技術內容、口述語氣與中英切換對齊狀況使用。

- **中文片名**：從一條 load 指令讀懂 64 位元 RISC-V 處理器 CVA6（第 3 集）：匯流排、中斷、除錯，一路開到 Linux
- **英文片名**：Reading the CVA6 RISC-V Processor Through One Load, Episode 3: Bus, Interrupts, Debug, and Booting Linux
- **品牌識別**：角落浮水印 `assets/brand/arvinsa-logo-reverse.png`（公開教學版，已通過機密字詞與禁用技術詞審查）
- **語音設定**：中文男聲 `en-US-BrianMultilingualNeural` ／ 英文男聲 `en-US-BrianMultilingualNeural`
- **分鏡總數**：8 章、共 30 幕
- **預估總時長**：中文約 `21:36`、英文約 `24:53`；兩種語言各自成片

## 章節時長總覽

| 章節 | 標題 | 幕數 | 中文預估 | 英文預估 |
| :--- | :--- | :---: | :---: | :---: |
| Ch 1 | 接回第 2 集：請求離開核心（The Load Leaves the Core） | 3 | 02:05 | 02:19 |
| Ch 2 | AXI4 入門：請求怎麼走到記憶體（AXI4: How the Request Travels） | 4 | 02:54 | 03:08 |
| Ch 3 | 位址表：每個位址各有規矩（The Address Map: Every Address Has Rules） | 4 | 02:44 | 03:00 |
| Ch 4 | 中斷：裝置怎麼通知核心（Interrupts: How Devices Get Attention） | 5 | 03:33 | 03:59 |
| Ch 5 | 除錯：核心卡住了，怎麼看進去（Debug: Looking Inside a Stuck Core） | 3 | 02:13 | 02:27 |
| Ch 6 | 開機流程：從重置到命令列（The Boot Chain: From Reset to a Shell） | 5 | 03:35 | 04:04 |
| Ch 7 | 同一份映像檔，三個平台（One Image, Three Platforms） | 3 | 02:07 | 03:07 |
| Ch 8 | 兩個整合時真的踩到的錯誤（Two Real Integration Bugs） | 3 | 02:24 | 02:48 |

---

## Chapter 1｜接回第 2 集：請求離開核心（The Load Leaves the Core）

### `ch01_s01` — What Does It Take to Boot Linux? (`diagram` · ZH ~35.4s / EN ~40.8s)

- **畫面中文標題（`MainVideoZh`）**：一顆 CPU 要加上什麼，才開得了 Linux？
- **畫面中文重點字卡**：這個 Linux 命令列，跑在模擬的 CVA6 RTL 上 / 只有核心，開不了作業系統 / 要補上：記憶體、位址表、計時器與中斷、序列埠、開機程式
- **畫面英文標題（`MainVideoEn`）**：What Does It Take to Boot Linux?
- **畫面英文重點字卡**：This Linux shell runs on simulated CVA6 RTL / A core alone cannot boot an operating system / To add: a path to memory, an address map, timer and interrupts, a serial port, boot code
- **程式化動畫規格**：Backdrop: the illustration, darkened. Foreground, left 60%: a terminal window with the last five console lines of the real RTL run: `CVA6-MMU: sv39` / `CVA6-MEM-KB: 220272` / `CVA6-KERNEL: 6.18.63` / `CVA6-SOC-BOOT-OK` / `~ #` with a blinking cursor. [ZH sentences 1-2: 「這是一個 Linux 的命令…」 to 「執行它的不是一顆晶片，而是…」] the terminal fades in, caption under it: 'RTL simulation (Verilator), not a chip'. [ZH sentences 3-4: 「前兩集我們看完了核心：pip…」 to 「但是光有核心，還開不了 Li…」] a square labelled 'CVA6 core' appears on the right with four small tags: pipeline, cache, virtual memory, privilege modes. [ZH sentence 5: 「程式要有地方放，時間到了要有…」] five empty checklist boxes appear below the core, one per phrase: 'memory path', 'address map', 'timer + interrupts', 'serial port', 'boot code'. They stay empty; scene ch08_s03 ticks them. [ZH sentences 6-7: 「所以這一集的問題是：一顆 C…」 to 「我們一項一項補上，最後再回到…」] the question 'What must be added?' above the list.

**【中文旁白】**  
這是一個 Linux 的命令列。執行它的不是一顆晶片，而是 CVA6 的 RTL，跑在模擬器裡。前兩集我們看完了核心：pipeline、cache、虛擬記憶體，還有特權模式。但是光有核心，還開不了 Linux。程式要有地方放，時間到了要有人提醒，外面有資料進來要有人通知，印字也要有出口。所以這一集的問題是：一顆 CPU 要加上哪些東西，才開得了 Linux？我們一項一項補上，最後再回到這個命令列。

**【English Narration】**  
This is a Linux command prompt. It isn't running on a chip. It's running on the CVA6 RTL, inside a simulator. So far we've covered the core itself: the pipeline, the caches, virtual memory, and privilege modes. But a core alone can't boot Linux. Programs need a place to live. Something has to keep time, something has to report incoming data, and text needs a way out. So here's our question: what do you have to add to a CPU before it can boot Linux? We'll add the pieces one by one, then come back to this prompt.

---

### `ch01_s02` — First Piece, Memory: One Load Takes 15 Extra Cycles (`diagram` · ZH ~40.7s / EN ~42.1s)

- **畫面中文標題（`MainVideoZh`）**：第一項，記憶體：load 多等的 15 個週期
- **畫面中文重點字卡**：迴圈四條指令：ld、add、addi、bne，一圈 5 個週期 / 一條 64 byte 的 line = 8 個 8 byte 整數 / 第 9 個整數不在 D-cache：20 個週期，不是 5 個
- **畫面英文標題（`MainVideoEn`）**：First Piece, Memory: One Load Takes 15 Extra Cycles
- **畫面英文重點字卡**：Loop: ld, add, addi, bne - 5 cycles per iteration / One 64-byte line = eight 8-byte integers / Integer 9 is not in the D-cache: 20 cycles instead of 5
- **程式化動畫規格**：Top: the loop of sum_a, four lines: `ld a5,0(a4)` / `add a0,a0,a5` / `addi a4,a4,8` / `bne a4,a1`. Middle: a horizontal cycle axis from the commit of load 7 to the commit of load 10, with tick marks at the loads: load 7 -> load 8 = 5 cycles, load 8 -> load 9 = 20 cycles (this bar is orange, the extra 15 hatched), load 9 -> load 10 = 5 cycles. Below: array as 16 cells of 8 bytes, cells 1-8 boxed as 'line 1 (64 bytes, in the D-cache)', cells 9-16 boxed dashed as 'line 2 (not in the D-cache yet)'. [ZH sentence 2: 「我們的迴圈把 64 個整數加…」] loop appears. [ZH sentences 3-4: 「一條 cache line…」 to 「讀到第 9 個整數時，它不在…」] array and line boxes. [ZH sentence 5: 「這條 ld 隔了 20 個週…」] the 20-cycle bar grows. [ZH sentences 6-7: 「上一集看的是核心裡面怎麼處理」 to 「這一集，我們跟著這個請求走出…」] an arrow labelled 'request' leaves a 'core' box to the right, towards an empty box '?'. Small print: 'commit cycles from the RTL trace, first pass'.

**【中文旁白】**  
先補第一項：通往記憶體的路。上一集就有一個要走這條路的例子。我們的迴圈把 64 個整數加起來，一圈四條指令；用原本還沒對調的版本，平常是 5 個週期。一條 cache line 有 64 個 byte，剛好放 8 個整數。讀到第 9 個整數時，它不在 D-cache 裡，這叫 cache miss。這條 ld 隔了 20 個週期才提交，比平常多 15 個。上一集看的是核心裡面怎麼處理。這一次，我們跟著這個請求走出核心，看它怎麼到記憶體，又怎麼把整條 line 帶回來。

**【English Narration】**  
The first piece is the path to memory, and last episode gave us an example that needs it. Our loop adds up 64 integers, four instructions per iteration. In the original version, before the swap, that normally takes 5 cycles. One cache line is 64 bytes, exactly eight integers. Integer number 9 isn't in the D-cache. That's a cache miss, and that load commits 20 cycles after the previous one, 15 more than usual. Last time, we looked at what happens inside the core. This time, we follow the request out to memory, and watch it bring the whole line back.

---

### `ch01_s03` — The Core Complex: Core Plus Its Helpers (`diagram` · ZH ~48.5s / EN ~56.2s)

- **畫面中文標題（`MainVideoZh`）**：Core complex：核心加上它的幫手
- **畫面中文重點字卡**：裡面：核心、I-cache、D-cache、CLINT、PLIC、Debug Module / 對外兩個匯流排 port：一個接記憶體、一個接裝置 / 再加上記憶體、boot ROM、UART，就是一個 SoC
- **畫面英文標題（`MainVideoEn`）**：The Core Complex: Core Plus Its Helpers
- **畫面英文重點字卡**：Inside: core, I-cache, D-cache, CLINT, PLIC, Debug Module / Outside: two bus ports - one for memory, one for devices / Add memory, boot ROM and a UART: a complete SoC
- **程式化動畫規格**：Block diagram, revealed from inside to outside. Large rounded box 'core complex (cva6_cc)'. Inside, left: 'CVA6 core' with 'I-cache 32 KiB' and 'D-cache 32 KiB' attached. Below the core: a horizontal bar 'main crossbar' with two exits: left exit goes down to a port 'memory port, 128-bit AXI4'; right exit goes to a second bar 'I/O crossbar', from which hang three boxes 'CLINT - time', 'PLIC - interrupts', 'Debug Module - debugger', and a second port 'device port (MMIO), 64-bit AXI4'. Outside: the memory port connects to 'SRAM' and 'DRAM'; the device port connects to 'boot ROM' and 'UART'. A dashed outer frame 'SoC' surrounds everything. [ZH sentence 1: 「核心外面還有一層電路，叫 c…」] core complex frame. [ZH sentences 2-3: 「裡面有核心和兩個 cache…」 to 「這些名字後面會一個一個解釋」] caches, then the three helpers one per clause. [ZH sentences 4-5: 「Core complex 對…」 to 「匯流排，就是一組照著共同約定…」] the two ports light up. [ZH sentence 6: 「再往外，加上記憶體、開機用的…」] outside boxes and the SoC frame. [ZH sentence 7: 「專案附了一個接好的範例…」] the SoC frame gets the label "reference SoC / 參考 SoC". The path core -> D-cache -> main crossbar -> memory port -> DRAM is highlighted cyan at the end (this is our load). Keep this layout; later scenes reuse it as a map. Small print: 'bus error unit, JTAG pins and register slices not drawn'.

**【中文旁白】**  
核心外面還有一層電路，叫 core complex；這個系列介紹的專案，在開源的 CVA6 上修正錯誤、再加上驗證，交付的就是這一整塊。裡面有核心和兩個 cache，再加上三個幫手：CLINT 管時間，PLIC 管中斷，Debug Module 給除錯器用。這些名字後面會一個一個解釋。Core complex 對外有兩個匯流排的 port，一個接記憶體，一個接其他裝置。匯流排，就是一組照著共同約定傳資料的連線。再往外，加上記憶體、開機用的 ROM，還有收送文字的序列埠 UART，就成了一個完整的系統，叫 SoC。專案附了一個接好的範例，叫參考 SoC，後面都用它來看。

**【English Narration】**  
Around the core there's another layer, called the core complex. The project we follow in this series adds bug fixes and verification to the open-source CVA6, and this is the unit it delivers. It holds the core and its two caches, plus three helpers. The CLINT keeps time, the PLIC manages interrupts, and the Debug Module serves the debugger. We'll explain each one as we get to it. The core complex has two bus ports: one for memory, one for other devices. A bus is a set of wires that move data by agreed rules. Add memory, a boot ROM, and a UART, the serial port that sends and receives text, and you have a complete system: an SoC. The project includes a working example, the reference SoC, and we use it from here on.

---

## Chapter 2｜AXI4 入門：請求怎麼走到記憶體（AXI4: How the Request Travels）

### `ch02_s01` — Valid and Ready: When Is It Really Sent? (`diagram` · ZH ~42.7s / EN ~43.8s)

- **畫面中文標題（`MainVideoZh`）**：Valid 與 ready：怎樣才算真的傳到
- **畫面中文重點字卡**：AXI4：兩個 port 都用的匯流排協定，由 Arm 定義 / 時脈上升緣時 valid = 1 且 ready = 1，才算傳完 / valid 拉高後，要連同內容維持到傳完為止
- **畫面英文標題（`MainVideoEn`）**：Valid and Ready: When Is It Really Sent?
- **畫面英文重點字卡**：AXI4: the bus protocol on both ports, defined by Arm / Transfer happens when valid = 1 and ready = 1 at a rising clock edge / Once valid is high, it and its data must hold until the transfer
- **程式化動畫規格**：Timing diagram, 5 clock cycles numbered 1-5. Rows: clk, valid (low in 1, high in 2-4, low in 5), data (value 'A' held through 2-4, hatched elsewhere), ready (low in 1-3, high in 4, low in 5). Above it two boxes 'sender' and 'receiver' joined by three wires: valid ->, data ->, <- ready. [ZH sentences 1-3: 「核心這邊和記憶體那邊，忙的時…」 to 「最基本的規則只看兩條線」] boxes and wires. [ZH sentence 4: 「送的一方有東西要送，就把 v…」] valid row. [ZH sentence 5: 「收的一方可以收，就把 rea…」] ready row. [ZH sentences 6-7: 「時脈上升緣的時候，兩條線都是…」 to 「例如 valid 從第 2…」] a vertical orange line at the rising edge that ends cycle 4, label 'transfer'. [ZH sentence 8: 「等待的時候，送的一方不能改內…」] cycles 2-4 of valid and data get a bracket 'must not change'. This is a constructed example: small print 'illustrative waveform'.

**【中文旁白】**  
核心這邊和記憶體那邊，忙的時間不一樣，所以要先約定：怎樣才算真的傳到？這兩個 port 用的約定叫 AXI4，是 Arm 定義的匯流排協定。最基本的規則只看兩條線。送的一方有東西要送，就把 valid 拉高。收的一方可以收，就把 ready 拉高。時脈上升緣的時候，兩條線都是 1，這一筆才算傳完，這叫交握。例如 valid 從第 2 個週期開始是 1，ready 到第 4 個週期才是 1，那就在第 4 個週期傳完。等待的時候，送的一方不能改內容，也不能把 valid 收回去。

**【English Narration】**  
The core side and the memory side are busy at different times, so they have to agree: when does a transfer really count? Both ports use a protocol called AXI4, defined by Arm. The basic rule involves two wires. When the sender has something to send, it raises valid. When the receiver can take it, it raises ready. If both are high at a rising clock edge, the transfer is done. That's a handshake. Say valid goes high in cycle 2, but ready only in cycle 4. The transfer happens in cycle 4. While it waits, the sender can't change the data or drop valid.

---

### `ch02_s02` — Five Channels: Address and Data Travel Apart (`diagram` · ZH ~37.1s / EN ~40.8s)

- **畫面中文標題（`MainVideoZh`）**：五個 channel：位址和資料分開走
- **畫面中文重點字卡**：讀取：AR 送位址，R 送回資料 / 寫入：AW 送位址、W 送資料，B 回報結果 / 每個 channel 各有自己的 valid 與 ready / CVA6：最多 8 筆記憶體讀取同時在路上（outstanding）
- **畫面英文標題（`MainVideoEn`）**：Five Channels: Address and Data Travel Apart
- **畫面英文重點字卡**：Read: AR (address) -> R (data) / Write: AW (address), W (data) -> B (result) / Each channel has its own valid and ready / CVA6: up to 8 memory reads in flight
- **程式化動畫規格**：Two tall boxes: 'core complex' (left) and 'memory' (right). Between them five horizontal lanes with direction arrows, top to bottom: 'AR read address ->', '<- R read data', a gap, 'AW write address ->', 'W write data ->', '<- B write response'. [ZH sentences 1-2: 「AXI4 把存取記憶體的工作…」 to 「每個 channel 是一組…」] five empty lanes. [ZH sentence 3: 「讀取用兩個：AR 送出要讀的…」] AR and R light up. [ZH sentence 4: 「寫入用三個：AW 送位址，W…」] AW, W, B light up one per clause. [ZH sentences 5-7: 「為什麼要拆開」 to 「拆開以後，前一筆資料還在路上…」] animation on the read lanes: three address tokens A1, A2, A3 leave on AR one after another before the first data token D1 comes back on R. [ZH sentence 8: 「這顆 core comple…」] counter 'reads in flight: max 8' next to the AR lane.

**【中文旁白】**  
AXI4 把存取記憶體的工作，分給五個 channel。每個 channel 是一組訊號，各有自己的 valid 和 ready。讀取用兩個：AR 送出要讀的位址，R 把資料送回來。寫入用三個：AW 送位址，W 送資料，B 回報寫入有沒有成功。為什麼要拆開？因為位址送出去以後，資料要過一陣子才會回來。拆開以後，前一筆資料還在路上，下一個位址就可以先送出去。這顆 core complex 最多可以有 8 筆記憶體讀取同時在路上。

**【English Narration】**  
AXI4 splits memory access across five channels. Each channel is a group of signals with its own valid and ready. A read uses two: AR sends the address, and R brings the data back. A write uses three: AW sends the address, W sends the data, and B reports whether the write succeeded. Why split them up? Because the data takes a while to come back. With separate channels, the next address can go out while the previous data is still on its way. This core complex can have up to 8 memory reads in flight at once.

---

### `ch02_s03` — One Address, Four Beats (`diagram` · ZH ~37.6s / EN ~42.1s)

- **畫面中文標題（`MainVideoZh`）**：一個位址，換回 4 個 beat
- **畫面中文重點字卡**：記憶體 port 寬 128 bit = 每個 beat 16 byte / 一條 cache line 64 byte = 4 個 beat，一次 burst 送完 / len = 3 代表 4 個 beat：欄位寫的是 beat 數減 1
- **畫面英文標題（`MainVideoEn`）**：One Address, Four Beats
- **畫面英文重點字卡**：Memory port: 128 bits = 16 bytes per beat / One cache line: 64 bytes = 4 beats, sent as one burst / len = 3 means 4 beats: the field holds beats minus 1
- **程式化動畫規格**：Top: a 64-byte line drawn as 8 cells (integers 9-16), grouped two by two into 4 blocks 'beat 1..4', each block labelled '16 bytes'. Middle: the AR request as a real record with four fields: `addr = 0x1_0000_1040`, `len = 3`, `size = 4`, `burst = INCR`. Arrows from the fields to notes: len -> '3 + 1 = 4 beats', size -> '2^4 = 16 bytes per beat', INCR -> 'addresses count up'. [ZH sentence 1: 「我們的 ld 只要 8 個…」] line with only integer 9 highlighted ('ld needs 8 bytes'), then the whole line. [ZH sentences 2-3: 「記憶體 port 的寬度是…」 to 「每送一次，叫做一個 beat…」] grouping into beats with '4 x 16 = 64'. [ZH sentences 4-6: 「位址不用送 4 遍」 to 「這種一次請求、連續多筆資料的…」] AR record, one arrow to memory, then four beats come back. [ZH sentence 7: 「看欄位的時候要小心：長度寫的…」] `len = 3` pulses with its note.

**【中文旁白】**  
我們的 ld 只要 8 個 byte，cache 卻要拿回整條 line，64 個 byte。記憶體 port 的寬度是 128 個位元，一次能送 16 個 byte。每送一次，叫做一個 beat，所以整條 line 要送 4 個 beat。位址不用送 4 遍。請求裡只寫起始位址、要幾個 beat、每個 beat 多大，記憶體就會依序送回來。這種一次請求、連續多筆資料的傳法，叫 burst。看欄位的時候要小心：長度寫的是 beat 的數目減 1，所以畫面上的 3，代表 4 個 beat。

**【English Narration】**  
Our load only needs 8 bytes, but the cache brings back the whole line: 64 bytes. The memory port is 128 bits wide, so it moves 16 bytes at a time. Each transfer is called a beat, so a full line takes 4 beats. You don't send the address four times. The request gives the starting address, how many beats, and how big each one is, and memory sends them back in order. That's called a burst. Watch out for one field, though. The length is the number of beats minus one, so the 3 on the screen means 4 beats.

---

### `ch02_s04` — Measured: Where the 15 Cycles Go (`diagram` · ZH ~56.8s / EN ~61.7s)

- **畫面中文標題（`MainVideoZh`）**：實測：那 15 個週期花在哪裡
- **畫面中文重點字卡**：第 6 週期請求離開 cache；第 9 週期到記憶體 port / 第 10～13 週期：4 個 beat，每個帶 2 個整數 / 第 14～17 週期資料回到核心；第 20 週期 ld 提交 / 模擬用的記憶體下一個週期就回應，不是真的 DRAM
- **畫面英文標題（`MainVideoEn`）**：Measured: Where the 15 Cycles Go
- **畫面英文重點字卡**：Cycle 6: request leaves the caches; cycle 9: at the memory port / Cycles 10-13: four beats, two integers each / Cycles 14-17: data back at the core; cycle 20: load commits / Simulation memory answers the next cycle - not real DRAM
- **程式化動畫規格**：Waterfall chart, x axis = cycle 0 to 20, cycle 0 = commit of load 8. Four rows. Row 'commit': markers at 0 (ld #8), 1 (add), 2 (addi), 3 (bne), 20 (ld #9); a ghost marker at 5 'normal position of ld #9'. Row 'core <-> crossbar': block at 6 'AR', blocks at 14, 15, 16, 17 'beat 1..4'. Row 'memory port': block at 9 'AR', blocks at 10, 11, 12, 13 with contents '9,10' '11,12' '13,14' '15,16'. Small print at the axis: 'cycle 0 here = 3 cycles before cycle 0 of Episode 2 / 這裡的第 0 週期，比第 2 集的早 3 個週期'. Row 'path': arrow 6->9 labelled '3 cycles', arrow 10->14 labelled '4 cycles'. [ZH sentences 3-8: 「把第 8 條 ld 提交，當…」 to 「第 20 個週期，下一條 l…」] each marker appears with the sentence that names its cycle. [ZH sentence 9: 「平常它在第 5 個週期就提交…」] the span 5->20 is shaded orange with '15 extra cycles'. [ZH sentence 10: 「這裡的記憶體是模擬用的模型…」] small print: 'sum_a, first pass; the same pattern at all 7 line crossings; testbench memory model'. Second small print under the arrow 6->9: 'three register stages on the way, placed there for a faster clock (more in Episode 5)'.

**【中文旁白】**  
現在看實測。我們在 core complex 的邊界加了一小段程式，只負責印出每一次交握，再跑同一個迴圈。把第 8 條 ld 提交的那一刻，當作第 0 個週期；上一集是從第 9 條 ld 送出請求開始算，所以同一件事，這裡的數字比上一集多 3。第 6 個週期，讀取請求離開 cache。第 9 個週期，請求出現在記憶體 port。第 10 到 13 個週期，4 個 beat 連續回來，每個帶兩個整數。第 14 到 17 個週期，資料回到核心這邊。第 20 個週期，下一條 ld 提交。平常它在第 5 個週期就提交了，多出來的 15 個週期，就是在等這一趟來回。這裡的記憶體是模擬用的模型，下一個週期就回應，不能當成真正 DRAM 的數字。

**【English Narration】**  
Now the measurement. We attached a small probe at the edge of the core complex that only prints every handshake, and ran the same loop. Call the commit of load number 8 cycle 0. Last episode we counted from the moment load number 9 sent its request, so the same event is 3 cycles later on this scale. In cycle 6, the read request leaves the cache. In cycle 9, it shows up at the memory port. In cycles 10 through 13, four beats come back, two integers in each. In cycles 14 through 17, the data reaches the core side. In cycle 20, the next load commits. Normally that would be cycle 5. The 15 extra cycles are the wait for this round trip. Keep in mind that this memory is a simulation model that answers in the very next cycle. It's not a real DRAM number.

---

## Chapter 3｜位址表：每個位址各有規矩（The Address Map: Every Address Has Rules）

### `ch03_s01` — Devices Live at Addresses Too (`diagram` · ZH ~39.5s / EN ~46.2s)

- **畫面中文標題（`MainVideoZh`）**：裝置也有位址
- **畫面中文重點字卡**：存取記憶體和裝置，用的都是 load 與 store / 由位址決定誰來回應 / Memory-mapped I/O：裝置的暫存器也佔用位址 / 沒有裝置的位址：回錯誤，核心產生 access fault
- **畫面英文標題（`MainVideoEn`）**：Devices Live at Addresses Too
- **畫面英文重點字卡**：Loads and stores reach memory and devices alike / The address decides who answers / Memory-mapped I/O: device registers appear as addresses / Nobody there: error response, then an access fault
- **程式化動畫規格**：Vertical address map of the reference SoC, low address at the bottom, gaps marked with '...': `0x0000_0000` boot ROM 64 KiB; `0x0200_0000` CLINT 768 KiB; `0x0300_0000` Debug Module 4 KiB; `0x0C00_0000` PLIC 64 MiB; `0x1000_0000` UART 4 KiB; `0x8000_0000` SRAM 64 KiB; `0x1_0000_0000` DRAM 256 MiB. [ZH sentences 1-2: 「記憶體接好了，那其他裝置呢」 to 「核心要操作裝置，用的還是 l…」] a 'core' box with one arrow 'load / store'. [ZH sentence 3: 「SoC 會先排好一張位址表…」] the regions appear, DRAM, boot ROM, UART highlighted as they are named. [ZH sentence 4: 「把一個字元 store 到…」] arrow to DRAM, label 'store: keeps 'A' in memory'. [ZH sentence 5: 「同一個字元 store 到…」] arrow to UART, label 'store: sends 'A' out of the serial port'. [ZH sentence 6: 「這種做法叫 memory-m…」] title 'memory-mapped I/O'. [ZH sentence 7: 「如果讀了一個沒有裝置的位址…」] arrow to an empty gap at `0x2000_0000`, comes back red 'DECERR -> access fault'. Small print: 'not to scale; bus error unit at 0x0400_0000 not drawn'.

**【中文旁白】**  
記憶體接好了，那其他裝置呢？核心要操作裝置，用的還是 load 和 store，差別只在位址。SoC 會先排好一張位址表：這一段是 DRAM，這一段是開機的 ROM，這一段是 UART。把一個字元 store 到 DRAM 的位址，它就存起來。同一個字元 store 到 UART 的某個位址，就會從序列埠送出去。這種做法叫 memory-mapped I/O，意思是裝置的暫存器也排進位址表。如果讀了一個沒有裝置的位址，匯流排會回報錯誤，核心就產生上一集講過的 access fault。

**【English Narration】**  
Memory is connected. What about the other devices? The core talks to them with the same loads and stores. Only the address is different. The SoC lays out an address map: this range is DRAM, this one is the boot ROM, this one is the UART. Store a character to a DRAM address, and it's kept in memory. Store it to a particular UART address, and it goes out the serial port. That's memory-mapped I/O: device registers get a place in the address map too. Load from an address with no device, and the bus returns an error, so the core raises an access fault, as we saw last time.

---

### `ch03_s02` — Three Attributes for Every Region (`diagram` · ZH ~43.2s / EN ~49.2s)

- **畫面中文標題（`MainVideoZh`）**：每段位址的三個屬性
- **畫面中文重點字卡**：可執行：能不能從這裡抓指令 / 可快取：資料能不能留在 cache / Idempotent：讀取是不是沒有副作用 / 能不能快取，也決定走哪個 port，兩者一定一致
- **畫面英文標題（`MainVideoEn`）**：Three Attributes for Every Region
- **畫面英文重點字卡**：Executable: may instructions be fetched here? / Cacheable: may the data be kept in the cache? / Idempotent: is reading it free of side effects? / Cacheable also picks the port, so the two always agree
- **程式化動畫規格**：Table with 5 rows and 3 yes/no columns 'executable', 'cacheable', 'idempotent (reading changes nothing)'. Rows: DRAM yes/yes/yes; boot ROM yes/no/yes; UART no/no/no; CLINT no/no/no; PLIC no/no/no. [ZH sentences 2-3: 「CVA6 有一份參數設定，叫…」 to 「RISC-V 規格叫它 PM…」] title chip: 'PMA = Physical Memory Attributes'. [ZH sentences 5-7: 「第一，能不能執行：從 UAR…」 to 「第三，讀取會不會有副作用，下…」] one column per sentence, in the order executable, cacheable, idempotent. With the cacheable column a small loop icon at the UART row: 'cached status = old status'. [ZH sentences 8-9: 「Core complex 還…」 to 「兩件事用同一組規則，就不會互…」] the cacheable column feeds a two-way switch: 'yes -> memory port', 'no -> device side'; our load's path to DRAM highlighted cyan. Values from the reference SoC.

**【中文旁白】**  
不同的位址，規矩也不一樣。CVA6 有一份參數設定，叫配置，裡面替每一段位址寫好屬性。RISC-V 規格叫它 PMA，意思是實體記憶體屬性。這裡看三個。第一，能不能執行：從 UART 抓指令一定是錯的，直接擋下來。第二，能不能快取：UART 的狀態隨時會變，如果存進 cache，就會繼續讀到舊的狀態。第三，讀取會不會有副作用，下一段專門講。Core complex 還用第二個屬性來分路：可以快取的位址，走記憶體 port；其他的，走裝置那一邊。兩件事用同一組規則，就不會互相矛盾。

**【English Narration】**  
Different addresses come with different rules. CVA6 has a set of parameters called its configuration, and it gives each range of addresses its attributes. RISC-V calls these PMAs: physical memory attributes. Here are three. First, is it executable? Fetching instructions from the UART is always a mistake, so it gets blocked. Second, is it cacheable? The UART's status keeps changing. Put it in the cache, and you'd keep reading the old status. Third, does reading it have side effects? We'll get to that next. The core complex also uses the second attribute for routing. Cacheable addresses go to the memory port, and the rest go to the device side. One set of rules, so the two can't disagree.

---

### `ch03_s03` — When Reading Changes the Device (`diagram` · ZH ~42.0s / EN ~45.4s)

- **畫面中文標題（`MainVideoZh`）**：讀一次，裝置的狀態就變了
- **畫面中文重點字卡**：一般記憶體：讀一百次，結果都一樣 / PLIC 的 claim 暫存器：讀了就把中斷領走 / load 提早送出又被取消，中斷就不見了
- **畫面英文標題（`MainVideoEn`）**：When Reading Changes the Device
- **畫面英文重點字卡**：Memory: read it 100 times, same answer / PLIC claim register: reading it takes the interrupt / A load sent early, then canceled: the interrupt is lost
- **程式化動畫規格**：Split screen. Left 'memory': three reads of the same address return 7, 7, 7. Right 'PLIC claim register': read 1 returns '2' (interrupt number 2), a ticket labelled 'interrupt 2' moves from the PLIC to the core; read 2 returns '0'. [ZH sentences 1-2: 「什麼叫讀取有副作用」 to 「一般的記憶體，讀一百次，內容…」] left side; [ZH sentences 3-6: 「有些裝置的暫存器不是這樣，你…」 to 「讀完，這個中斷就被領走了；如…」] right side. [ZH sentences 7-9: 「這對 pipeline 是個…」 to 「可是讀 claim 的 lo…」] a mini pipeline strip under the right half: an older instruction (red X at commit, 'exception') and behind it `lw t4, claim` whose request arrow has already reached the PLIC; the ticket falls to the floor, label 'interrupt lost'.

**【中文旁白】**  
什麼叫讀取有副作用？一般的記憶體，讀一百次，內容都一樣。有些裝置的暫存器不是這樣，你一讀，它的狀態就變了。管中斷的 PLIC 有一個暫存器，叫 claim。讀它的意思是：把現在最優先的中斷交給我。讀完，這個中斷就被領走了；如果沒有別的中斷在等，再讀一次只會拿到 0。這對 pipeline 是個麻煩，因為指令在提交之前，都可能被取消。一般的 load 提早送出去再被取消，頂多白讀一次。可是讀 claim 的 load 提早送出去再被取消，中斷就不見了。

**【English Narration】**  
What does it mean for a read to have side effects? Ordinary memory gives you the same answer if you read it a hundred times. Some device registers change the moment you read them. The PLIC, which manages interrupts, has a register called claim. Reading it means: hand me the most important pending interrupt. After that, the interrupt is taken, and if nothing else is waiting, the next read returns 0. That's a problem for a pipeline, because any instruction can be canceled before it commits. If an ordinary load goes out early and gets canceled, no harm done. If a load from claim does, the interrupt is gone.

---

### `ch03_s04` — The Rule in RTL: Wait Until You Are the Oldest (`diagram` · ZH ~39.0s / EN ~39.6s)

- **畫面中文標題（`MainVideoZh`）**：RTL 裡的規則：等到自己是最老的指令
- **畫面中文重點字卡**：位址在有副作用的區域：load 要等到自己最老才送出 / 最老 = 前面的指令都已提交，不會再被取消 / 前面的 store 也要先送完 / 代價：不能和前面的指令重疊執行
- **畫面英文標題（`MainVideoEn`）**：The Rule in RTL: Wait Until You Are the Oldest
- **畫面英文重點字卡**：Region with side effects: hold the load until it is the oldest / Oldest = everything before it has committed; nothing can cancel it / Earlier stores must have finished too / Cost: slower, no overlap with earlier instructions
- **程式化動畫規格**：RTL excerpt, exactly these lines, title `core/load_unit.sv`:
assign not_commit_time = commit_tran_id_i != lsu_ctrl_i.trans_id;
assign inflight_stores = (!dcache_wbuffer_not_ni_i || !store_buffer_empty_i);
assign stall_ni = (inflight_stores || not_commit_time)
    && (paddr_ni && CVA6Cfg.NonIdemPotenceEn) || sdtrig_load_stall_i;
`sdtrig_load_stall_i` is greyed out ('debug trigger, not used in this configuration'). [ZH sentences 3-6: 「看 RTL 的這幾行」 to 「只要有一個答案是「是」，而且…」] callouts, one per sentence: line 1 'not my turn to commit yet?', line 2 'stores still on their way?', line 3-4 'and the address has side effects -> wait'. Right, [ZH sentences 1-2: 「所以 CVA6 對這種位址有…」 to 「最老的意思是，前面的指令都已…」] a queue of three instructions, oldest on top; the load from claim is third and holds a stop sign; the two above commit and leave; the sign turns green and the request goes out.

**【中文旁白】**  
所以 CVA6 對這種位址有一條規則：load 要等到自己是最老的一條指令，才能送出去。最老的意思是，前面的指令都已經提交，不會再害它被取消。看 RTL 的這幾行。第一行在問：現在是不是還沒輪到這條 load 提交？第二行在問：前面的 store 是不是還沒全部送完？只要有一個答案是「是」，而且位址落在有副作用的區域，stall 訊號就是 1，這條 load 停下來等。代價是會慢一點，因為它不能和前面的指令重疊執行。

**【English Narration】**  
So CVA6 has a rule for these addresses: a load can't go out until it's the oldest instruction in the machine. Oldest means everything before it has committed, so nothing ahead of it can get it canceled. Look at the RTL. The first line asks: is it not yet this load's turn to commit? The second asks: are earlier stores still on their way out? If either answer is yes, and the address has side effects, the stall signal goes high and the load waits. The cost is speed: it can't overlap with earlier instructions.

---

## Chapter 4｜中斷：裝置怎麼通知核心（Interrupts: How Devices Get Attention）

### `ch04_s01` — Keep Asking, or Be Told? (`diagram` · ZH ~44.4s / EN ~50.0s)

- **畫面中文標題（`MainVideoZh`）**：一直問，還是等通知？
- **畫面中文重點字卡**：輪詢（polling）：程式一直讀狀態暫存器 / 中斷（interrupt）：裝置拉起一條線，核心停下來處理 / 計時器中斷：讓作業系統拿回控制權
- **畫面英文標題（`MainVideoEn`）**：Keep Asking, or Be Told?
- **畫面英文重點字卡**：Polling: the program keeps reading the status register / Interrupt: the device drives a wire high, the core stops and handles it / Timer interrupt: gives control back to the operating system
- **程式化動畫規格**：Two horizontal timelines. Top 'polling': the core row is filled with repeated small blocks 'ready?' 'ready?' 'ready?' and finally 'send'. Next to it the real code from the example's console driver, title `sw/examples/bsp/bsp.c`: `while (!(REG32(UART_LSR) & UART_LSR_THRE)) ;` / `REG32(UART_THR) = (uint8_t)c;`. Bottom 'interrupt': the core row shows 'loop' blocks, the device row raises a line, the core row shows 'handler', then 'loop' again. [ZH sentences 2-4: 「最簡單的方法是一直問，叫輪詢…」 to 「這段時間，核心什麼正事也沒做」] top. [ZH sentences 5-6: 「另一個方法反過來：核心先做自…」 to 「核心停下手上的程式，處理完再…」] bottom. [ZH sentences 7-8: 「作業系統特別需要計時器中斷」 to 「如果某個程式一直佔住核心，時…」] the device label changes to 'timer', the core row shows 'program A' -> 'OS' -> 'program B'. Illustrative timelines, not to scale.

**【中文旁白】**  
核心可以操作裝置了。那裝置有事要告訴核心，該怎麼做？最簡單的方法是一直問，叫輪詢，英文是 polling。我們的示範程式印字就是這樣：它一直讀 UART 的狀態，直到 UART 說，可以再收一個字元。這段時間，核心什麼正事也沒做。另一個方法反過來：核心先做自己的事，裝置需要處理的時候，拉起一條線，這叫中斷。核心停下手上的程式，處理完再接著做。作業系統特別需要計時器中斷。如果某個程式一直佔住核心，時間到了，計時器中斷會讓作業系統拿回控制權。

**【English Narration】**  
The core can reach its devices now. But how does a device get the core's attention? The simplest way is for the core to keep asking. That's polling. Our demo program prints text this way: it reads the UART's status over and over until the UART can take another character. Meanwhile, the core gets nothing useful done. The other way turns it around. The core does its own work, and when a device needs something, it drives a wire high. That's an interrupt. The core pauses the program, handles it, and picks up where it left off. An operating system especially needs the timer interrupt. If some program hogs the core, the timer gives control back to the operating system.

---

### `ch04_s02` — CLINT: A Counter and a Comparator (`diagram` · ZH ~38.3s / EN ~42.1s)

- **畫面中文標題（`MainVideoZh`）**：CLINT：一個計數器，加一個比較器
- **畫面中文重點字卡**：mtime：一直往上數，參考 SoC 每秒數 32,768 下 / mtimecmp：下一次中斷的時間 / mtime >= mtimecmp 的期間，中斷線就是 1 / 要清除，就把更晚的時間寫進 mtimecmp
- **畫面英文標題（`MainVideoEn`）**：CLINT: A Counter and a Comparator
- **畫面英文重點字卡**：mtime: counts up, 32,768 times per second in the reference SoC / mtimecmp: the time of the next interrupt / Interrupt line = 1 while mtime >= mtimecmp / To clear it, write a later time to mtimecmp
- **程式化動畫規格**：Left: two 64-bit registers 'mtime' and 'mtimecmp' feeding a comparator '>=' whose output is the wire 'timer interrupt -> core'; a small input arrow 'rtc_i tick' into mtime. Right: RTL excerpt, title `corev_apu/clint/clint.sv`: `if (mtime_q >= mtimecmp_q[i]) begin` / `  timer_irq_o[i] = 1'b1;` / `end else begin` / `  timer_irq_o[i] = 1'b0;` / `end`. Bottom: number line 100, 101, 102, 103, 104, 105, 106: a flag 'mtimecmp = 104'; the wire below is 0 up to 103 and 1 from 104. [ZH sentences 1-2: 「計時器放在 CLINT 裡…」 to 「第一個叫 mtime，它一直…」] mtime. [ZH sentence 3: 「第二個叫 mtimecmp…」] mtimecmp. [ZH sentences 4-5: 「只要 mtime 大於或等於…」 to 「看 RTL，真的就只是一個比…」] comparator and RTL. [ZH sentences 6-7: 「舉例來說，現在數到 100…」 to 「條件成立的期間，它會一直是…」] number line animates. [ZH sentence 8: 「軟體要寫入更晚的時間，例如…」] the flag moves to 108 and the wire drops to 0. The numbers 100-108 are an example.

**【中文旁白】**  
計時器放在 CLINT 裡，靠兩個 64 位元的暫存器工作。第一個叫 mtime，它一直往上數，在這個參考 SoC 裡，每秒數 32,768 下。第二個叫 mtimecmp，由軟體寫入，代表下一次中斷的時間。只要 mtime 大於或等於 mtimecmp，中斷線就是 1。看 RTL，真的就只是一個比較器。舉例來說，現在數到 100，軟體寫入 104，再數 4 下，中斷線就拉起來。條件成立的期間，它會一直是 1。軟體要寫入更晚的時間，例如 108，中斷線才會回到 0。

**【English Narration】**  
The timer lives in the CLINT, and it uses two 64-bit registers. The first, mtime, just keeps counting up, 32,768 times per second in this reference SoC. The second, mtimecmp, is written by software and holds the time of the next interrupt. Whenever mtime is greater than or equal to mtimecmp, the interrupt line is 1. Look at the RTL: it really is just a comparator. Say the count is 100, and software writes 104. Four ticks later, the line goes high. It stays at 1 as long as the condition holds, until software writes a later time, say 108.

---

### `ch04_s03` — Hardware's Half: Four Steps of a Trap (`diagram` · ZH ~42.0s / EN ~50.0s)

- **畫面中文標題（`MainVideoZh`）**：硬體做的一半：trap 的四個動作
- **畫面中文重點字卡**：mepc：記下要回來的位址 / mcause：記下原因（計時器是 7 號） / 關掉中斷，再跳到 mtvec 指的位址 / a0、a5 這些一般暫存器，硬體不會存
- **畫面英文標題（`MainVideoEn`）**：Hardware's Half: Four Steps of a Trap
- **畫面英文重點字卡**：mepc: save the address to come back to / mcause: record the reason (timer = 7) / Turn interrupts off, then jump to the address in mtvec / General registers such as a0 and a5 are not saved
- **程式化動畫規格**：Left column, [ZH sentences 2-3: 「假設迴圈的 ld 和 add…」 to 「addi 先不執行，硬體接著…」] the loop `ld a5,0(a4)` / `add a0,a0,a5` / `addi a4,a4,8` / `bne a4,a1`. Green ticks at ld and add ('committed'); a lightning icon 'timer interrupt' points between add and addi; addi is outlined 'not executed yet'. Right, [ZH sentences 4-7: 「第一，把 addi 的位址存…」 to 「第四，跳到 mtvec 指的…」] four register boxes, one per sentence: '1 mepc = address of addi', '2 mcause = interrupt, 7', '3 mstatus.MIE = 0', '4 PC = mtvec'. An arrow from box 4 leads to a grey box 'handler code'. [ZH sentence 9: 「但是 a0、a5 這些一般暫…」] a row of registers a0, a5, ... with the note 'untouched, not saved'. Small print: 'example situation; M mode shown'.

**【中文旁白】**  
中斷來了，硬體會做什麼？假設迴圈的 ld 和 add 都提交了，輪到 addi 的時候，計時器中斷到了。addi 先不執行，硬體接著做四個動作。第一，把 addi 的位址存進 mepc，等一下要從這裡回來。第二，把原因寫進 mcause，計時器是 7 號。第三，把中斷的總開關關掉，免得才剛開始處理，又被打斷。第四，跳到 mtvec 指的位址，軟體事先把處理程式放在那裡。這整個過程叫 trap，和上一集的例外是同一套機制。但是 a0、a5 這些一般暫存器，硬體一個都沒有存。

**【English Narration】**  
An interrupt arrives. What does the hardware do? Say the loop has committed the load and the add, and it's addi's turn when the timer interrupt comes in. The addi doesn't execute yet. The hardware does four things. One: it saves the address of the addi in mepc, so we know where to come back to. Two: it records the reason in mcause. The timer is number 7. Three: it turns interrupts off, so the handler isn't interrupted right away. Four: it jumps to the address in mtvec, where software has placed its handler. This is called a trap, the same mechanism as last episode's exceptions. But general registers like a0 and a5? The hardware doesn't save a single one.

---

### `ch04_s04` — Software's Half: Save, Handle, Return (`diagram` · ZH ~44.6s / EN ~48.8s)

- **畫面中文標題（`MainVideoZh`）**：軟體做的一半：存起來、處理、還原
- **畫面中文重點字卡**：先把 31 個整數暫存器存到記憶體 / 看 mcause，再設定下一次的 mtimecmp / 還原暫存器，用 mret 跳回 mepc / 迴圈不知道自己被打斷過
- **畫面英文標題（`MainVideoEn`）**：Software's Half: Save, Handle, Return
- **畫面英文重點字卡**：Save 31 integer registers to memory / Read mcause, then set the next mtimecmp / Restore the registers; mret jumps back to mepc / The loop never knows it was interrupted
- **程式化動畫規格**：Continues the previous picture. [ZH sentences 2-5: 「處理程式一開始，先把 31…」 to 「Mret 在這裡做兩件事：跳…」] vertical flow, step by step, in the 'handler code' box: '1 save x1-x31 to the stack' -> '2 mcause = 7 -> timer handler' -> '3 mtimecmp = mtime + 4' -> '4 restore x1-x31' -> '5 mret'. Beside step 3 the real code, title `sw/examples/03_timer/main.c`: `REG64(CLINT_MTIMECMP) = REG64(CLINT_MTIME) + TICKS;`. [ZH sentence 6: 「於是 addi 接著執行，加…」] an arrow from mret goes back to `addi a4,a4,8` in the loop, which now gets its green tick; next to it 'interrupts back on'. [ZH sentence 7: 「專案裡有一支範例程式，就這樣…」] a terminal card with the example's checked output: `timer: 3 interrupts` / `software interrupt: 1, msip now 0` / `PASS`.

**【中文旁白】**  
接下來輪到軟體。處理程式一開始，先把 31 個整數暫存器全部存到記憶體。接著讀 mcause，知道原因是計時器，就把下一次的時間寫進 mtimecmp，中斷線就回到 0。然後把暫存器還原，最後執行一條特別的指令，叫 mret。Mret 在這裡做兩件事：跳回 mepc 記下的位址，同時把中斷的總開關恢復成原來的樣子。於是 addi 接著執行，加總的結果不受影響，迴圈根本不知道自己被打斷過。專案裡有一支範例程式，就這樣連續處理 3 次計時器中斷，在 RTL 上執行，輸出也檢查過。

**【English Narration】**  
The rest is up to software. The handler starts by saving all 31 integer registers to memory. Then it reads mcause, sees that it was the timer, and writes the next time to mtimecmp, so the interrupt line drops. It restores the registers, and finally executes a special instruction called mret. Here, mret does two things: it jumps back to the address in mepc, and it puts the interrupt switch back the way it was. So the addi runs next, the sum comes out the same, and the loop never knows it was interrupted. The project has an example program that handles three timer interrupts this way. It runs on the RTL, and its output is checked.

---

### `ch04_s05` — PLIC: Many Devices, One Line (`diagram` · ZH ~43.9s / EN ~48.3s)

- **畫面中文標題（`MainVideoZh`）**：PLIC：很多裝置，怎麼排隊
- **畫面中文重點字卡**：30 個中斷來源，每個都有優先權 / 參考 SoC 裡，UART 是 1 號 / Claim：讀出最優先的中斷編號 / Complete：處理完，把編號寫回去
- **畫面英文標題（`MainVideoEn`）**：PLIC: Many Devices, One Line
- **畫面英文重點字卡**：30 interrupt sources, each with a priority / Reference SoC: the UART is source 1 / Claim: read the number of the highest-priority interrupt / Complete: write the number back when done
- **程式化動畫規格**：[ZH sentences 1-3: 「計時器只有一個，外部的裝置卻…」 to 「在參考 SoC 裡，UART…」] Left: a column of source boxes, '1 UART', '2 bus error unit', '3 ... 30'. Middle: box 'PLIC' with 'pick the highest priority'. Right: 'core'. [ZH sentences 5-8: 「第一步，UART 拉起自己的…」 to 「第四步，處理完以後，把 1…」] four numbered arrows, one per sentence: 1 'UART -> PLIC: wire goes high', 2 'PLIC -> core: external interrupt', 3 'core -> PLIC: read claim, gets 1', 4 'core -> PLIC: write 1 back (complete)'. Between arrows 3 and 4 a small label 'handler reads the character' appears and the UART's wire goes low (reading the character clears it, not the complete); after arrow 4 the PLIC marks source 1 as finished. [ZH sentence 9: 「這個 claim，就是剛才說…」] claim box gets the label from chapter 3, 'reading has a side effect'.

**【中文旁白】**  
計時器只有一個，外部的裝置卻可以有很多個，所以要有人幫它們排隊，這就是 PLIC。它有 30 個中斷來源，每個都可以設定優先權。在參考 SoC 裡，UART 是 1 號。假設 UART 收到一個字元，流程有四步。第一步，UART 拉起自己的中斷線。第二步，PLIC 從等待中的來源，挑出優先權最高的，通知核心。第三步，處理程式去讀 claim，得到編號 1，就知道是 UART。第四步，處理完以後，把 1 寫回去，這叫 complete，告訴 PLIC 這件事結束了。這個 claim，就是剛才說讀了會有副作用的暫存器。

**【English Narration】**  
There's only one timer, but there can be many outside devices, so someone has to line them up. That's the PLIC. It has 30 interrupt sources, each with its own priority. In the reference SoC, the UART is source number 1. Suppose the UART receives a character. First, the UART raises its interrupt line. Second, the PLIC picks the highest-priority source that's waiting, and notifies the core. Third, the handler reads claim, gets the number 1, and knows it's the UART. Fourth, when it's done, it writes the 1 back. That's called complete, and it tells the PLIC this one is finished. And claim is the register we just met, the one with a side effect.

---

## Chapter 5｜除錯：核心卡住了，怎麼看進去（Debug: Looking Inside a Stuck Core）

### `ch05_s01` — JTAG and the Debug Module (`diagram` · ZH ~47.1s / EN ~53.3s)

- **畫面中文標題（`MainVideoZh`）**：JTAG 與 Debug Module
- **畫面中文重點字卡**：JTAG：只用幾根腳位的串列介面 / Debug Module：停下、繼續、讀寫暫存器 / 它另外有一條自己的路，通到匯流排 / 這裡沒有身分驗證：產品要自己限制 JTAG
- **畫面英文標題（`MainVideoEn`）**：JTAG and the Debug Module
- **畫面英文重點字卡**：JTAG: a serial interface with a few pins / Debug Module: halt, resume, read and write registers / It also has its own path to the bus / No authentication here: a product must restrict JTAG itself
- **程式化動畫規格**：Left to right: 'debugger (on a PC)' -> four thin wires labelled TCK, TMS, TDI, TDO -> 'Debug Module' inside the core complex map from ch01_s03 -> two arrows: one to 'CVA6 core' labelled 'halt / resume / registers', one to 'main crossbar' labelled 'memory and devices, without the core'. [ZH sentence 1: 「假設程式卡住了，一個字都沒印…」] a terminal with no output and a question mark over 'a0 = ?'. [ZH sentences 3-5: 「外面的除錯器透過 JTAG…」 to 「它在晶片裡接到 Debug…」] wires, bits moving one at a time. [ZH sentence 6: 「Debug Module 收…」] arrow to the core. [ZH sentence 7: 「它還有一條自己的路通到匯流排…」] arrow to the crossbar. [ZH sentences 8-9: 「不過這個設計沒有身分驗證，接…」 to 「所以做成產品時，SoC 要自…」] an open padlock on the JTAG pins, caption 'product: disable or restrict'. Small print: 'optional reset pin TRST not drawn'.

**【中文旁白】**  
三個幫手看了兩個，最後一個是給除錯用的。假設程式卡住了，一個字都沒印出來，你要怎麼知道 a0 現在是多少？這就要靠除錯的硬體。外面的除錯器透過 JTAG 連進來。JTAG 是一種串列介面，只用幾根腳位，一次傳一個位元。它在晶片裡接到 Debug Module。Debug Module 收到命令，可以叫核心停下、繼續，也可以讀寫暫存器。它還有一條自己的路通到匯流排，不必停下核心，就能讀寫記憶體。不過這個設計沒有身分驗證，接上 JTAG 就能控制整顆核心。所以做成產品時，SoC 要自己關掉它，或是加上限制。

**【English Narration】**  
That's two of the three helpers. The last one is for debugging. Suppose your program hangs without printing a thing. How do you find out what's in a0? That's what the debug hardware is for. A debugger on the outside connects through JTAG, a serial interface that uses just a few pins and moves one bit at a time. Inside the chip, it leads to the Debug Module, which takes commands: stop the core, resume it, read or write its registers. It also has its own path to the bus, so it can access memory without stopping the core. But there's no authentication in this design. Anyone with JTAG access can control the whole core. So in a real product, the SoC has to disable or restrict it.

---

### `ch05_s02` — Halt: The Core Runs a Different Program (`diagram` · ZH ~42.0s / EN ~47.9s)

- **畫面中文標題（`MainVideoZh`）**：Halt：讓核心改跑另一段程式
- **畫面中文重點字卡**：dpc 記下下一條指令的位址 / 核心跳到 Debug Module 裡的一小段 ROM / 在那裡繞圈，一直問：有沒有命令？ / 繼續執行：跳回 dpc
- **畫面英文標題（`MainVideoEn`）**：Halt: The Core Runs a Different Program
- **畫面英文重點字卡**：dpc keeps the address of the next instruction / The core jumps to a small ROM in the Debug Module / There it loops, asking: any command for me? / Resume: jump back to dpc
- **程式化動畫規格**：Left: the sum loop with the core's PC arrow. Right: a box 'debug ROM (in the Debug Module)' with a small loop of three steps: 'report: halted' -> 'command?' -> 'resume?' -> back. [ZH sentence 4: 「收到 halt 的要求，核心…」] arrow 'halt request'; a register box 'dpc = address of addi' fills, then the PC arrow flies to the debug ROM. [ZH sentence 5: 「這段程式只會繞圈，一直問：除…」] the loop spins. [ZH sentence 6: 「想看 a0 的時候，Debu…」] a short program strip 'store a0 to the data register' slides in from the Debug Module, the core executes it, the value of a0 appears in the debugger. [ZH sentence 7: 「要繼續的時候，核心跳回 dp…」] PC arrow returns to addi. Small print: 'entry address 0x0300_0800'.

**【中文旁白】**  
叫核心停下來，叫做 halt。可是核心的時脈一直在跑，要怎麼停？CVA6 的做法不是停掉時脈，而是讓核心改跑另一段程式。收到 halt 的要求，核心先把下一條指令的位址存進一個暫存器，叫 dpc，然後進入 Debug Mode，跳到 Debug Module 裡面的一小段 ROM。這段程式只會繞圈，一直問：除錯器有沒有新的命令？想看 a0 的時候，Debug Module 準備好幾條指令讓核心執行，把 a0 的值存到除錯器讀得到的地方。要繼續的時候，核心跳回 dpc，原本的程式接著跑。

**【English Narration】**  
Stopping the core is called a halt. But the clock keeps running, so how do you halt it? CVA6 has the core run a different program. When a halt request comes in, the core saves the address of the next instruction in a register called dpc. Then it enters Debug Mode and jumps to a small ROM inside the Debug Module. The code there just loops, asking: does the debugger have a command for me? To show you a0, the Debug Module prepares a few instructions for the core to execute, and they store a0 where the debugger can read it. To resume, the core jumps back to dpc, and the original program carries on.

---

### `ch05_s03` — Single Step: One Instruction at a Time (`diagram` · ZH ~44.4s / EN ~45.8s)

- **畫面中文標題（`MainVideoZh`）**：單步：一次只走一條指令
- **畫面中文重點字卡**：把 dcsr 的 step 位元設成 1，再叫核心繼續 / 核心提交一條指令，馬上又停下 / 真實測試：dpc 前進 4；壓縮指令前進 2 / 51 支 JTAG 測試通過；OpenOCD／GDB 尚未驗證
- **畫面英文標題（`MainVideoEn`）**：Single Step: One Instruction at a Time
- **畫面英文重點字卡**：Set the step bit in dcsr, then resume / The core commits one instruction and halts again / Real test: dpc moves by 4, or by 2 for a compressed instruction / 51 JTAG tests pass; OpenOCD/GDB not verified yet
- **程式化動畫規格**：Left: the real test script, title `dv/debug/tests/dbg_step.jtag`, five lines: `reg_write dcsr 0x40000007   # step, prv 3` / `reg_write dpc @step_seq` / `resume_to_halt` / `reg_read dpc @step_seq+4` / `reg_read a1 1`. Right: the stepped code: `step_seq: addi a1,a1,1` / `j step_tgt` / `addi a1,a1,100` / `step_tgt: c.addi a1,2`, with a PC arrow. [ZH sentences 2-3: 「有一個暫存器叫 dcsr，裡…」 to 「除錯器先把它設成 1，再叫核…」] line 1 lights up. [ZH sentences 4-5: 「核心離開 Debug Mod…」 to 「畫面上是專案真正的測試腳本」] lines 2-3, the arrow moves one instruction. [ZH sentence 6: 「走一步以後，再讀 dpc，必…」] line 4 with '+4 bytes'. [ZH sentence 7: 「如果走的是壓縮指令，就只前進…」] `c.addi` with '+2 bytes'. [ZH sentences 8-10: 「這類透過 JTAG 的測試一…」 to 「工程師平常用的 GDB，還沒…」] status card 'JTAG tests: 51 pass' next to 'OpenOCD / GDB: not verified, planned for the FPGA phase'.

**【中文旁白】**  
有了 halt，單步執行就簡單了。有一個暫存器叫 dcsr，裡面有一個位元叫 step。除錯器先把它設成 1，再叫核心繼續。核心離開 Debug Mode，只提交一條指令，馬上又停下來。畫面上是專案真正的測試腳本。走一步以後，再讀 dpc，必須剛好前進 4 個 byte，也就是一條指令的長度。如果走的是壓縮指令，就只前進 2 個 byte。這類透過 JTAG 的測試一共有 51 支，全部通過。不過這些測試用的是專案自己寫的 JTAG 驅動程式。工程師平常用的 GDB，還沒有在這顆設計上驗證過。

**【English Narration】**  
Once you have halt, single-stepping is easy. A register called dcsr has a bit called step. The debugger sets that bit to 1 and resumes the core. The core leaves Debug Mode, commits exactly one instruction, and halts again. On the screen is one of the project's real test scripts. After one step, dpc must have moved by exactly 4 bytes, the length of one instruction. For a compressed instruction, it moves by only 2. There are 51 tests like this that run through JTAG, and they all pass. But they use the project's own JTAG driver. GDB, the debugger most engineers use, hasn't been verified on this design yet.

---

## Chapter 6｜開機流程：從重置到命令列（The Boot Chain: From Reset to a Shell）

### `ch06_s01` — The First Instruction After Reset (`diagram` · ZH ~41.7s / EN ~48.3s)

- **畫面中文標題（`MainVideoZh`）**：重置之後的第一條指令
- **畫面中文重點字卡**：重置之後：M 模式，中斷關閉 / 抓第一條指令的位址由 SoC 接線決定，指到 boot ROM / 五條指令：設好 a0、a1，跳到 DRAM / 匯流排上看得到：第一個記憶體請求就是 DRAM 開頭
- **畫面英文標題（`MainVideoEn`）**：The First Instruction After Reset
- **畫面英文重點字卡**：After reset: M mode, interrupts off / The SoC wires the first fetch address to the boot ROM / Five instructions: set a0 and a1, jump to DRAM / Seen on the bus: first memory request = start of DRAM
- **程式化動畫規格**：Left: a vertical boot chain that stays on screen for the whole chapter, five boxes: 'reset' -> 'boot ROM' -> 'OpenSBI (M mode)' -> 'Linux kernel (S mode)' -> 'shell (U mode)'; only the first two are lit here. Right: listing titled 'boot ROM of the reference SoC': `csrr a0, mhartid` / `li a1, 0` / `auipc t0, 0` / `ld t0, 16(t0)` / `jr t0` / `.dword 0x100000000`. [ZH sentence 2: 「重置放開以後，核心在 M 模…」] chain box 'reset' with tags 'M mode', 'interrupts off'. [ZH sentence 3: 「它抓第一條指令的位址是固定的…」] arrow 'boot_addr_i' to the boot ROM. [ZH sentences 4-6: 「參考 SoC 的 boot…」 to 「後面三條，是從 ROM 裡讀…」] listing lines light up in order, an arrow from `jr t0` to 'DRAM 0x1_0000_0000'. [ZH sentence 7: 「我們的實測也看得到這一刻：記…」] a strip from our bus measurement: `mem AR addr=0100000000 len=3 size=4`. Small print: 'one nop between jr and the constant not shown'.

**【中文旁白】**  
零件都有了，現在開機。重置放開以後，核心在 M 模式，中斷是關著的。它抓第一條指令的位址是固定的，由 SoC 接線決定，指到 boot ROM，也就是固定寫在晶片裡的一小段程式。參考 SoC 的 boot ROM 只有五條指令。先把核心的編號讀到 a0，再把 a1 清成 0。後面三條，是從 ROM 裡讀出 DRAM 的起始位址，然後跳過去。我們的實測也看得到這一刻：記憶體 port 上的第一個請求，就是 DRAM 的開頭。產品的 boot ROM 還可以先檢查簽章，第 5 集會講。

**【English Narration】**  
We have all the parts, so let's boot. When reset is released, the core is in M mode with interrupts off. The address of its first instruction is fixed by how the SoC is wired, and it points to the boot ROM, a small program built into the chip. In the reference SoC, that's only five instructions. They read the core's ID into a0 and clear a1. Then the last three load the starting address of DRAM and jump there. You can see that moment in our measurement: the very first request on the memory port is for the start of DRAM. A product's boot ROM can also check a signature first. That's in Episode 5.

---

### `ch06_s02` — OpenSBI: Firmware Below the Kernel (`diagram` · ZH ~38.3s / EN ~46.7s)

- **畫面中文標題（`MainVideoZh`）**：OpenSBI：在 kernel 下面的韌體
- **畫面中文重點字卡**：在 M 模式執行，開機後也一直留著 / Linux 在 S 模式，用 ecall 請它服務 / 它補上硬體沒做的部分：CVA6 沒有 time 暫存器 / rdtime 產生例外，OpenSBI 讀 mtime 再把結果交回
- **畫面英文標題（`MainVideoEn`）**：OpenSBI: Firmware Below the Kernel
- **畫面英文重點字卡**：Runs in M mode and stays there after boot / Linux runs in S mode and asks for services with ecall / It fills hardware gaps: CVA6 has no time register / rdtime traps; OpenSBI reads mtime and returns the value
- **程式化動畫規格**：Boot chain at the left, box 'OpenSBI (M mode)' lit. Centre, [ZH sentences 1-3: 「DRAM 的開頭放的是 Op…」 to 「Linux 的主程式叫 ke…」] three stacked layers 'programs (U mode)', 'Linux kernel (S mode)', 'OpenSBI (M mode)', and below them 'CVA6 + CLINT'. [ZH sentences 4-5: 「有些事情 kernel 沒有…」 to 「兩邊的約定叫 SBI」] arrow 'ecall: set the next timer' from the kernel down to OpenSBI, label 'SBI'. [ZH sentences 7-8: 「例如讀時間的指令 rdtim…」 to 「OpenSBI 接到這個例外…」] arrow sequence for `rdtime`: '1 rdtime (S mode)' -> '2 illegal instruction, trap to M mode' -> '3 OpenSBI reads CLINT mtime' -> '4 value back in the register, continue'. Right: real console lines: `OpenSBI v1.9` / `Platform Timer Device : aclint-mtimer @ 32768Hz` / `Domain0 Next Mode : S-mode`.

**【中文旁白】**  
DRAM 的開頭放的是 OpenSBI。它是一套開源的韌體，在權限最高的 M 模式執行，開完機以後也不會離開。Linux 的主程式叫 kernel，在低一級的 S 模式。有些事情 kernel 沒有權限做，例如設定計時器，就用 environment call 指令，請 OpenSBI 幫忙。兩邊的約定叫 SBI。OpenSBI 還會補上硬體沒有做的部分。例如讀時間的指令 rdtime，CVA6 沒有實作，一執行就會產生例外。OpenSBI 接到這個例外，去讀 CLINT 的 mtime，把結果放回暫存器，再讓 kernel 繼續。

**【English Narration】**  
At the start of DRAM sits OpenSBI, open-source firmware that runs in M mode, the highest privilege level, and stays there after boot. The main program of Linux is called the kernel, and it runs one level down, in S mode. Some things the kernel isn't allowed to do, like setting the timer, so it uses the ecall instruction to ask OpenSBI. The agreement between them is called SBI. OpenSBI also fills in for missing hardware. Take rdtime, the instruction that reads the time. CVA6 doesn't implement it, so it causes an exception. OpenSBI catches that, reads mtime from the CLINT, puts the result in the register, and lets the kernel continue.

---

### `ch06_s03` — Device Tree: Telling Linux What Is There (`diagram` · ZH ~45.9s / EN ~51.7s)

- **畫面中文標題（`MainVideoZh`）**：Device tree：告訴 Linux 有哪些硬體
- **畫面中文重點字卡**：一份描述硬體的文字檔 / 每個裝置寫：型號、位址、中斷編號 / 編譯成 DTB，包進韌體映像檔 / RTL 的位址表由同一份定義產生，程式拿它和 device tree 比對
- **畫面英文標題（`MainVideoEn`）**：Device Tree: Telling Linux What Is There
- **畫面英文重點字卡**：A text file that describes the hardware / Each device: type, address, interrupt number / Compiled to a DTB and packed into the firmware image / A script checks it against the definition that generates the RTL's address map
- **程式化動畫規格**：Left: excerpt titled `soc/dts/cva6_soc.dts`: `UART0: serial@10000000 {` / `  compatible = "ns16550a";` / `  reg = <0x0 0x10000000 0x0 0x1000>;` / `  interrupt-parent = <&PLIC0>;` / `  interrupts = <1>;` / `};`. Right: the address map from ch03_s01 with the UART region, and the PLIC with source 1. [ZH sentence 3: 「答案是 device tre…」] excerpt appears. [ZH sentence 4: 「看 UART 這一段：第一…」] three connector lines, one per phrase: compatible -> 'which driver', reg -> UART region, interrupts -> PLIC source 1. [ZH sentence 5: 「這份檔案編譯成二進位格式，叫…」] arrow 'dts -> dtb -> inside the firmware image', then to OpenSBI and Linux in the boot chain. [ZH sentence 6: 「位址只要寫錯一個，Linux…」] a box 'one address definition' (`soc/memory_map.json`) between 'device tree' and 'RTL address map': an arrow 'generates' to the RTL address map, a check mark 'compared by a script' to the device tree.

**【中文旁白】**  
同一個版本的 Linux，可以在很多不同的板子上執行。那它怎麼知道，這塊板子的 UART 放在哪個位址？答案是 device tree，一份描述硬體的文字檔。看 UART 這一段：第一，它相容哪一種型號，kernel 才知道要用哪個驅動程式；第二，暫存器從哪個位址開始；第三，接到 PLIC 的幾號中斷。這份檔案編譯成二進位格式，叫 DTB，包在韌體的映像檔裡，交給 OpenSBI 和 Linux。位址只要寫錯一個，Linux 就會去操作錯的地方，所以專案只留一份位址定義：RTL 的位址表由它產生，device tree 也由程式自動和它比對。

**【English Narration】**  
The same version of Linux can run on many different boards. So how does it know where this board's UART is? The answer is the device tree, a text file that describes the hardware. Look at the UART's entry. First, which model it's compatible with, so the kernel knows which driver to use. Second, where its registers start. Third, which PLIC interrupt it uses. The file is compiled into a binary called a DTB, packed into the firmware image, and handed to OpenSBI and Linux. If even one address is wrong, Linux will poke at the wrong place. So the project keeps a single address definition. The RTL's address map is generated from it, and a script automatically checks the device tree against it.

---

### `ch06_s04` — A Timer Interrupt Under Linux (`diagram` · ZH ~46.1s / EN ~50.8s)

- **畫面中文標題（`MainVideoZh`）**：Linux 底下的計時器中斷
- **畫面中文重點字卡**：CLINT 的計時器中斷，一定先到 M 模式 / OpenSBI 設定 STIP 位元：S 模式的計時器中斷 / UART 的中斷可以直接送到 S 模式 / RTL 上從重置到命令列：處理 5,825 次中斷
- **畫面英文標題（`MainVideoEn`）**：A Timer Interrupt Under Linux
- **畫面英文重點字卡**：CLINT's timer interrupt always goes to M mode first / OpenSBI sets the STIP bit: timer interrupt for S mode / The UART's interrupt can go straight to S mode / Reset to shell on RTL: 5,825 interrupts taken
- **程式化動畫規格**：Three horizontal lanes: 'S mode: Linux kernel', 'M mode: OpenSBI', 'hardware: CLINT / PLIC'. Path 1 (orange), [ZH sentences 2-5: 「CLINT 的計時器中斷只能…」 to 「回到 S 模式，kernel…」] arrow by arrow: CLINT 'mtime >= mtimecmp' -> up to OpenSBI 'machine timer interrupt' -> small box 'set STIP = 1' -> up to Linux 'supervisor timer interrupt' -> box 'scheduler' -> arrow back down 'ecall: next time'. Path 2 (cyan), [ZH sentence 6: 「UART 的中斷就比較直接…」] PLIC 'UART, source 1' -> directly up to Linux, passing OpenSBI's lane without stopping. [ZH sentence 7: 「從重置到出現命令列，RTL…」] counter card '5,825 interrupts, reset to shell'. 

**【中文旁白】**  
啟動 kernel 之前，先看一樣它一直要用到的東西：計時器中斷。在 Linux 底下，它的路線多轉了一手。CLINT 的計時器中斷只能送到 M 模式，所以先接到的是 OpenSBI。但是真正需要它的是 Linux。於是 OpenSBI 去設定一個位元，叫 STIP，意思是：S 模式的計時器中斷來了。回到 S 模式，kernel 就收到這個中斷，決定接下來換哪個程式執行，再用 ecall 請 OpenSBI 約好下一次的時間。UART 的中斷就比較直接：PLIC 有一條線專門通知 S 模式，不必經過 OpenSBI。從重置到出現命令列，RTL 上一共處理了 5,825 次中斷。

**【English Narration】**  
Before we start the kernel, let's look at something it relies on all the time: the timer interrupt. Under Linux, it takes one extra hop. The CLINT's timer interrupt can only go to M mode, so OpenSBI gets it first. But Linux is the one that needs it. So OpenSBI sets a bit called STIP, which means: there's a timer interrupt for S mode. Back in S mode, the kernel receives it, decides which program runs next, and uses ecall to ask OpenSBI to set the next timer interrupt. The UART's interrupt is more direct. The PLIC has a separate line for S mode, so it skips OpenSBI. From reset to the command prompt, the RTL took 5,825 interrupts in all.

---

### `ch06_s05` — Linux Comes Up (`diagram` · ZH ~43.4s / EN ~46.2s)

- **畫面中文標題（`MainVideoZh`）**：Linux 開起來了
- **畫面中文重點字卡**：Kernel 依序找到機器型號、PLIC、UART / Kernel 時間 10.78 秒：執行第一支使用者程式 init / BusyBox 提供 shell / 畫面全部是 RTL 模擬真正的紀錄
- **畫面英文標題（`MainVideoEn`）**：Linux Comes Up
- **畫面英文重點字卡**：Kernel identifies the machine, then finds the PLIC and the UART / Kernel time 10.78 s: runs init, the first user program / BusyBox provides the shell / All of it is the real log of the RTL run
- **程式化動畫規格**：Boot chain at the left, 'Linux kernel' then 'shell' light up. Centre: terminal with real lines of the RTL run, revealed one by one, [ZH sentences 3-9: 「第一行的機器名稱，就是從 d…」 to 「init 印出幾行檢查用的訊…」] `[    0.000000] Machine model: CVA6 reference SoC (CV64A60AX without F/D)` / `[    8.597045] riscv-plic: interrupt-controller@c000000: mapped 30 interrupts ...` / `[   10.021392] 10000000.serial: ttyS0 at MMIO 0x10000000 ... is a 16550A` / `[   10.782318] Run /init as init process` / `CVA6-SOC-BOOT-OK` / `~ #`. Right margin notes tied to lines: 'from the device tree', 'PLIC', 'UART', 'first user program', 'shell'. [ZH sentence 10: 「開場看到的那個畫面，就是這樣…」] a mini version of the five-box checklist from ch01_s01 slides in next to the prompt, still unticked (ticked in the closing scene). Small print: 'time in brackets = kernel time, seconds'.

**【中文旁白】**  
接下來輪到 Linux 的 kernel。畫面上是 RTL 模擬真正印出來的紀錄。第一行的機器名稱，就是從 device tree 讀來的。接著它找到 PLIC，登記了 30 個中斷。再來找到 UART，把它當成輸出文字的地方。kernel 自己準備好以後，執行第一支使用者程式，叫 init。它是一段腳本，由 BusyBox 執行。BusyBox 是一個小程式，把常用的指令和執行腳本的程式都包在一起。init 印出幾行檢查用的訊息，最後啟動命令列程式，可以輸入指令的畫面就出現了。開場看到的那個畫面，就是這樣來的。

**【English Narration】**  
Now it's the Linux kernel's turn. On the screen is the actual log from the RTL simulation. The machine name on the first line comes from the device tree. Next, the kernel finds the PLIC and registers 30 interrupts. Then it finds the UART and makes it the console. Once the kernel is ready, it runs the first user program, called init. Here, that's a shell script run by BusyBox, a small program that packs the common commands and a shell into one. Init prints a few lines that our automated check looks for, then starts a shell, and the prompt appears. And that's the screen you saw at the beginning.

---

## Chapter 7｜同一份映像檔，三個平台（One Image, Three Platforms）

### `ch07_s01` — Spike, QBox, RTL: What Each One Is For (`diagram` · ZH ~44.6s / EN ~57.9s)

- **畫面中文標題（`MainVideoZh`）**：Spike、QBox、RTL：各自用來做什麼
- **畫面中文重點字卡**：Spike：只照規格執行指令、不模擬 pipeline，當參考模型 / QBox：另一套獨立的虛擬平台，用來交叉比對 / RTL：真正的設計，一個週期一個週期模擬 / 開到命令列：Spike、QBox 各要幾秒，RTL 要 1.9 小時
- **畫面英文標題（`MainVideoEn`）**：Spike, QBox, RTL: What Each One Is For
- **畫面英文重點字卡**：Spike: an instruction set simulator, no pipeline - the reference / QBox: an independent virtual platform for cross-checking / RTL: the actual design, simulated cycle by cycle / Seconds, seconds, and 1.9 hours
- **程式化動畫規格**：Top: one box 'firmware image: OpenSBI + Linux + BusyBox + DTB', three arrows down to three columns. Column 1 'Spike': 'RISC-V instruction set simulator', 'to the boot marker: 5.1 s'. Column 2 'QBox': 'SystemC platform, CPU from QEMU', '1.4 s'. Column 3 'CVA6 RTL (Verilator)': 'every clock cycle', '6,874 s'. [ZH sentences 2-6: 「第一個是 Spike，RIS…」 to 「第三個才是 CVA6 的 R…」] column by column: Spike, QBox, RTL. [ZH sentence 5: 「它和 Spike 各自獨立，…」] between columns 1 and 2 a double arrow 'same result?'. [ZH sentences 7-8: 「前兩個幾秒就開到命令列，R…」 to 「先用快的平台確認軟體，再跑…」] the times light up, then a left-to-right arrow under the columns 'check the software first -> then the hardware'. Small print: 'host seconds on one development machine; recorded on different days, image builds differ in one comment line; the RTL time includes the step-by-step comparison with Spike'.

**【中文旁白】**  
剛才的開機紀錄來自 RTL 模擬。可是 RTL 模擬很慢，總不能每改一次軟體，都等它跑完。所以同一份開機映像檔，在三個平台都開過機。第一個是 Spike，RISC-V 的指令集模擬器。它照規格執行指令，不模擬 pipeline 和 cache，所以很快，適合當參考答案。第二個是虛擬平台 QBox，CPU 用另一套開源模擬器 QEMU。它和 Spike 各自獨立，互相比對，比較容易抓出錯誤。第三個才是 CVA6 的 RTL，真正要做成電路的設計。前兩個幾秒就開到命令列，RTL 要 1.9 小時。先用快的平台確認軟體，再跑 RTL。

**【English Narration】**  
That boot log came from RTL simulation, which is far too slow to wait for after every software change. So the project has booted the same image on three platforms. The first is Spike, the RISC-V instruction set simulator. It executes instructions one at a time, following the spec, without modeling the pipeline or caches. That makes it fast, and a good reference. The second is QBox, a virtual platform whose CPU comes from QEMU, another open-source simulator. It's independent of Spike, so comparing the two helps catch a mistake in either one. Only the third is the CVA6 RTL, the design that would become a circuit. The first two reach the prompt in seconds. The RTL takes 1.9 hours. So you check the software on the fast platforms first, and then spend the time on the RTL.

---

### `ch07_s02` — Demo: Linux Boots on QBox (`diagram` · ZH ~51.2s / EN ~82.1s)

- **畫面中文標題（`MainVideoZh`）**：Demo：在 QBox 上開 Linux
- **畫面中文重點字卡**：同一份映像檔：OpenSBI、kernel、shell 依序出現 / Linux 看到的處理器：RV64IMAC、Sv39 / 計時器走核心自己的中斷控制器，UART 走 PLIC / CPU 是 QEMU，不是 CVA6 的 RTL：看不出週期與 cache
- **畫面英文標題（`MainVideoEn`）**：Demo: Linux Boots on QBox
- **畫面英文重點字卡**：Same image: OpenSBI, then the kernel, then a shell / Linux reports RV64IMAC and Sv39 / Timer: the core's own controller; UART: the PLIC / CPU here is QEMU, not the CVA6 RTL: no cycles, no cache
- **程式化動畫規格**：DEMO, a replay of demo/captures/linux_on_qbox.json. Left, about two thirds of the width: a terminal in a large monospace font, 60 columns, at most 11 lines visible, older lines scroll off the top; a line longer than 60 columns is cut after 59 characters and ends in '…', tabs expand to 8 columns, nothing else is changed. Where capture lines are skipped, a dim divider '⋯' is drawn by the player in its own colour, so that it cannot be taken for output; it counts as a line. Title bar: 'QBox virtual platform | QBox 虛擬平台'. A label that stays on screen for the whole scene: EN 'real output, excerpt, playback speed adjusted', ZH '真實輸出，節錄，播放速度經過調整'. Right: a panel with three groups, all dimmed at first: (1) 'Boot chain | 開機鏈' with the five boxes of chapter 6 'reset', 'boot ROM', 'OpenSBI (M mode)', 'Linux kernel (S mode)', 'shell (U mode)'; 'reset' and 'boot ROM' stay grey with the note 'not used here: QBox starts at the DRAM base | 這裡沒用到：QBox 直接從 DRAM 開頭執行'; (2) 'Instruction set and MMU | 指令集與虛擬記憶體'; (3) 'Two interrupt paths | 兩條中斷路線'. The capture line that is being explained gets a highlight bar in the colour of its panel entry. [ZH sentence 1: 「直接看它開機。」; EN: "Let's watch it boot. ..."] empty terminal, cursor blinking; the label and the panel outline fade in. [ZH sentence 2: 「這是 QBox 真正的輸…」; EN: "This is real output from ..."] a small tag above the terminal: 'same image as the RTL boot log: OpenSBI + Linux + BusyBox + DTB | 和 RTL 開機紀錄同一份映像檔'. [ZH sentence 3: 「先是 OpenSBI 的…」; EN: "First comes the OpenSBI banner, ..."] capture events at 0.06 s and 0.08 s: the line `OpenSBI v1.9`, the 8 banner lines from `   ____                    _____ ____ _____` to `        |_|`, divider, then `Domain0 Next Mode           : S-mode` (exactly 11 lines). Panel: 'OpenSBI (M mode)' lights up with the banner; with 'S mode' an arrow grows from it to the kernel box. [ZH sentence 4: 「接著 kernel 啟動…」; EN: "Then the Linux kernel takes ..."] the banner scrolls off. Events at 0.1, 1.04, 1.22 and 1.36 s: `[    0.000000] Booting Linux on hartid 0` / `[    0.000000] Machine model: CVA6 reference SoC (CV64A60AX without F/D)` (cut) / `[    0.841583] riscv-plic: interrupt-controller@c000000: mapped 30 interrupts with 1 handlers for 2 contexts.` (cut) / `[    1.006988] 10000000.serial: ttyS0 at MMIO 0x10000000 (irq = 12, base_baud = 3125000) is a 16550A` (cut) / `[    1.155792] Run /init as init process`, a divider wherever lines are skipped. Then events at 1.68 to 1.76 s: `CVA6-MMU: sv39` / `CVA6-MEM-KB: 220272` / `CVA6-KERNEL: 6.18.63` / `CVA6-SOC-BOOT-OK` / `~ # `. Panel: 'Linux kernel (S mode)' lights up at 'kernel', 'shell (U mode)' at the prompt. [ZH sentence 5: 「輸入指令，先看版本，再看…」; EN: "Now let's type some commands: ..."] events at 1.96 and 1.98 s: `uname -srm` is typed character by character after the prompt, answer `Linux 6.18.63 riscv64`, new prompt. Then the event at 2.2 s: `cat /proc/cpuinfo` is typed. [ZH sentence 6: 「指令集是 RV64IMA…」; EN: "The instruction set is RV64IMAC: ..."] event at 2.22 s: all nine lines from `processor` to `hart isa`, then the prompt; the empty line before the prompt is left out, so that the typed command and the answer fill 11 lines; the two long isa lines are cut. Highlight the line `isa             : rv64imac_zicbom_zicntr_zicond_zicsr_zifen…`. Panel group 2: 'RV64 = 64-bit', then I, M, A, C light up one by one with 'I integer | 整數', 'M multiply, divide | 乘除法', 'A atomic operations: read, modify and write memory in one unbroken step | atomic 指令：讀、改、寫一次做完，中間不會被打斷', 'C compressed, 2 bytes | 壓縮指令，2 byte'. Small print: 'Linux reads the isa line from the device tree | isa 這一行是 Linux 從 device tree 讀來的'. [ZH sentence 7: 「虛擬記憶體是 Sv39，…」; EN: "Virtual memory is Sv39, the ..."] highlight `mmu             : sv39`. Panel group 2: a mini three-level page table labelled 'Sv39, Episode 2 | Sv39，第 2 集'. [ZH sentence 8: 「再看中斷。」; EN: "Next, the interrupts. ..."] events at 2.42 and 2.44 s: `cat /proc/interrupts` is typed; the answer is shown from the CPU0 header line down to `IPI4:         0  IRQ work interrupts`, then a divider for the last three IPI lines, then the prompt (11 lines with the command). [ZH sentence 9: 「計時器走核心自己的中斷控…」; EN: "The timer comes in through ..."] highlight ` 10:        346 RISC-V INTC   5 Edge      riscv-timer`. Panel group 3, path 1 in orange as in ch06_s04: 'CLINT -> OpenSBI sets STIP -> interrupt 5 -> Linux'. Small print: '7 = M-mode timer (chapter 4), 5 = S-mode timer | 7 號是 M 模式的計時器（第 4 章），5 號是 S 模式的'. [ZH sentence 10: 「UART 走 PLIC，…」; EN: "The UART comes in through ..."] highlight ` 12:        204 SiFive PLIC   1 Edge      ttyS0`. Panel group 3, path 2 in cyan as in ch06_s04: 'UART -> PLIC source 1 -> Linux'. Small print: 'Edge: what Linux prints when the device tree gives no trigger type; the PLIC inputs of CVA6 are level-triggered | Edge：device tree 沒有寫觸發方式時，Linux 就這樣印；CVA6 的 PLIC 是 level 觸發'. [ZH sentence 11: 「正是前面講的兩條路線。」; EN: "Those are exactly the two ..."] both paths pulse together; the count column of the terminal is dimmed, note 'counts differ in every run | 次數每次開機都不同'. No number of this column is enlarged or counted up. [ZH sentences 12-13: 「注意，這裡的處理器是設定…」 to 「它會執行指令，但是看不出…」; EN: "One caution. The processor inside ..." to "It runs the same instructions, ..."] the terminal dims to half, the panel is replaced by a card with two columns. 'You can see here | 看得到': 'which instructions run, what software does | 執行哪些指令、軟體做了什麼'. 'You cannot see here | 看不到': 'cycles, pipeline, cache | 週期、pipeline、cache', crossed out one by one as they are named. Card title: 'CPU in QBox = QEMU set up like CVA6, not the CVA6 RTL | QBox 的 CPU＝設定成 CVA6 樣子的 QEMU，不是 CVA6 的 RTL'. Small print at the bottom: 'number in brackets = kernel time, seconds; differs in every run | 方括號內是 kernel 時間（秒），每次開機都不同'.

**【中文旁白】**  
先看快的平台開機。這是 QBox 真正的輸出，開的就是上一章那份映像檔。先是 OpenSBI 的標誌，它說下一段在 S 模式執行。接著 kernel 啟動，執行 init，命令列出現。輸入指令，先看版本，再看處理器。指令集是 RV64IMAC，64 位元，有乘除法、中間不會被打斷的 atomic 指令，和壓縮指令。虛擬記憶體是 Sv39，就是第 2 集的三層 page table。再看中斷。計時器走核心自己的中斷控制器，編號 5，就是 OpenSBI 設定的 STIP。UART 走 PLIC，編號 1。正是前面講的兩條路線。注意，這裡的處理器是設定成 CVA6 樣子的 QEMU，不是 CVA6 的 RTL。它會執行指令，但是看不出週期、pipeline 和 cache。

**【English Narration】**  
Let's watch one of the fast platforms boot. This is real output from QBox, running the same image we walked through in the last chapter. First comes the OpenSBI banner, and it reports that the next stage runs in S mode. Then the Linux kernel takes over, runs init, and there's the prompt, all within seconds. Now let's type some commands: first the Linux version, then the processor. The instruction set is RV64IMAC: 64-bit, with multiply and divide, atomic operations that read and update memory in one unbroken step, and compressed instructions. Virtual memory is Sv39, the three-level page table from Episode 2. Next, the interrupts. The timer comes in through the core's own interrupt controller as number 5. That's S mode's timer interrupt, the STIP bit that OpenSBI sets. The UART comes in through the PLIC, as source number 1. Those are exactly the two paths we traced earlier. The counts don't matter; they change from run to run. One caution. The processor inside QBox is QEMU, set up to look like CVA6. It isn't the CVA6 RTL. It runs the same instructions, but it can't tell you anything about cycles, the pipeline, or the cache.

---

### `ch07_s03` — What Happened in the RTL's 1.9 Hours (`diagram` · ZH ~31.5s / EN ~47.1s)

- **畫面中文標題（`MainVideoZh`）**：RTL 那 1.9 小時裡發生了什麼
- **畫面中文重點字卡**：6.7 億個週期、4.7 億條指令 / 用 50 MHz 換算，同樣的週期數大約 13 秒 / 每條指令、每次例外與中斷都和 Spike 比對：全部一致 / 這是模擬；還沒有在 FPGA 上開機
- **畫面英文標題（`MainVideoEn`）**：What Happened in the RTL's 1.9 Hours
- **畫面英文重點字卡**：671 million cycles, 472 million instructions / At 50 MHz, the same cycles would take about 13 seconds / Every instruction, trap and interrupt compared with Spike: all match / This is simulation; no FPGA boot yet
- **程式化動畫規格**：[ZH sentence 2: 「那 1.9 小時，它模擬了…」] Left: counters roll up to '671,239,117 cycles' and '471,517,122 instructions'. [ZH sentence 3: 「照參考 SoC 的 50 M…」] a formula card '671,239,117 cycles / 50 MHz = 13.4 s' next to '6,932 s simulated on a computer', bar lengths 1 : 516. [ZH sentence 4: 「慢，但有價值：每條提交的指令…」] two parallel tapes 'CVA6 RTL' and 'Spike' advancing in step, an '=' between each pair of entries, counter '471,563,393 events, all equal'. [ZH sentence 5: 「比了什麼、比不到什麼，下一集…」] tag 'Episode 4'. [ZH sentence 6: 「這是模擬，還沒有在 FPG…」] a grey card 'FPGA: not started'. Small print: 'cycle count with the testbench memory model, not a real DRAM'; 'device reads and counter values are handed from the RTL to Spike, not compared'.

**【中文旁白】**  
回到 RTL。那 1.9 小時，它模擬了大約 6 億 7 千萬個週期，提交 4 億 7 千萬條指令。照參考 SoC 的 50 MHz 換算，同樣的週期數只要約 13 秒，模擬慢了大約五百倍。慢，但有價值：每條提交的指令、每次例外和中斷都當場和 Spike 比對，從重置到命令列，全部一致。比了什麼、比不到什麼，下一集講。這是模擬，還沒有在 FPGA 上開過機。

**【English Narration】**  
Back to the RTL. What happened in those 1.9 hours? The simulation ran about 671 million cycles and committed about 472 million instructions. The reference SoC is specified at 50 megahertz. At that speed, the same number of cycles would take about 13 seconds, so the simulation is roughly five hundred times slower. But it buys us something. Every committed instruction, every exception, and every interrupt was compared with Spike on the spot, from reset to the prompt, and all of them matched. What gets compared, and what can't be, is the topic of the next episode. Just remember that this is simulation. The design hasn't been booted on an FPGA yet.

---

## Chapter 8｜兩個整合時真的踩到的錯誤（Two Real Integration Bugs）

### `ch08_s01` — Bug 1: The Interrupt That Disappeared (`diagram` · ZH ~55.1s / EN ~65.0s)

- **畫面中文標題（`MainVideoZh`）**：錯誤一：消失的中斷
- **畫面中文重點字卡**：RTL 裡有規則，配置卻沒有宣告任何區域 / 長度是 0：沒有一個位址需要等 / claim 提早讀走，前面的 load 才產生例外 / 修正：把裝置的範圍填進去，不用改 RTL
- **畫面英文標題（`MainVideoEn`）**：Bug 1: The Interrupt That Disappeared
- **畫面英文重點字卡**：The rule was in the RTL, but no region was declared / Length 0: no load ever had to wait its turn / Claim was read early, then the older load trapped / Fix: fill in the device region - no RTL change
- **程式化動畫規格**：Top left: configuration before and after, title 'CPU configuration': before `NonIdempotentLength: {64'b0, 64'b0}` (red), after `NonIdempotentLength: {64'b0, 64'h7E00_0000}` (green). Next to it the address map with the range 0x0200_0000 - 0x8000_0000 shaded after the fix. Bottom: the real test sequence, title `speculative_claim.S`: `ld t6, 1(t0)   # misaligned: traps at commit` / `lw t4, 0(s1)   # claim`. Timeline with three marks: 'claim read reaches the PLIC, interrupt 2 taken' -> 'ld traps' -> 'handler returns, claim read again: 0 (expected 2)'. [ZH sentences 4-5: 「這個電路 RTL 裡本來就有」 to 「問題出在配置：有副作用的位址…」] configuration. [ZH sentences 6-8: 「測試是這樣寫的：先放一條位址…」 to 「等例外處理完，再讀一次 cl…」] timeline mark by mark. [ZH sentence 9: 「修正不用改 RTL，把裝置的…」] fix, timeline replays with the claim read held back, result 2. Small print: 'errata AE0024'.

**【中文旁白】**  
零件都補齊了，接在一起還是可能出錯。最後看兩個整合時真的踩到的錯誤。第一個：中斷不見了。前面說過，讀 claim 的 load 要等到自己最老，才能送出去。這個電路 RTL 裡本來就有。問題出在配置：有副作用的位址範圍，長度填的是 0，等於沒有任何位址需要等。測試是這樣寫的：先放一條位址沒有對齊的 ld，也就是位址不是 8 的倍數，它會產生例外；後面緊跟著一條讀 claim 的 load。結果，例外還沒處理，claim 已經送出去，把中斷領走了。等例外處理完，再讀一次 claim，拿到的是 0，正確答案是 2，也就是那個中斷的編號。修正不用改 RTL，把裝置的位址範圍填進配置就好。

**【English Narration】**  
Even with all the pieces in place, things can still go wrong where they connect. Let's finish with two bugs that really came up during integration. Bug one: the interrupt that disappeared. Earlier, we said a load from claim has to wait until it's the oldest instruction. The logic for that was already in the RTL. The problem was the configuration. The region with side effects had a length of zero, so no load ever had to wait its turn. In the test, an 8-byte load from an address that isn't a multiple of 8 raises an exception, and right behind it is a load from claim. Before the exception was handled, the claim read had already gone out and taken the interrupt. Afterward, the program read claim again and got 0. The right answer was 2, the number of that interrupt. The fix didn't touch the RTL. It just filled in the devices' address range.

---

### `ch08_s02` — Bug 2: The Address That Lost Its Top Bits (`diagram` · ZH ~48.0s / EN ~55.4s)

- **畫面中文標題（`MainVideoZh`）**：錯誤二：被截掉高位元的位址
- **畫面中文重點字卡**：實體位址 56 bit；配置裡的 AXI 位址只有 39 bit / 高 17 個位元直接被丟掉，也不會報錯 / 讀一個沒有裝置的位址，卻讀到 boot ROM / 修正：改送 64 bit，先檢查範圍，超出就回錯誤
- **畫面英文標題（`MainVideoEn`）**：Bug 2: The Address That Lost Its Top Bits
- **畫面英文重點字卡**：Physical address: 56 bits; AXI address in the configuration: 39 / The upper 17 bits were dropped, with no error / A load from an address with no device read the boot ROM instead / Fix: carry 64 bits, check the range, return an error
- **程式化動畫規格**：Top, [ZH sentences 2-3: 「核心算出來的實體位址有 56…」 to 「多出來的高位元，就這樣被丟掉…」] a 56-bit bar 'physical address' feeding a narrower 39-bit bar 'AXI address'; the upper 17 bits fall off in red. [ZH sentence 4: 「用小一點的數字想：你送出二進…」] inset: a 4-bit value `1000` going into three wires, received as `000`. Middle, [ZH sentence 5: 「所以程式讀一個根本沒有裝置的…」] example `0x80_0000_0000` (bit 39 set) -> after truncation `0x00_0000_0000` -> arrow into the address map, landing on 'boot ROM' (red) while the real position is an empty area marked 'no device'. [ZH sentence 6: 「用 store 就更糟，會寫…」] a store arrow following the same wrong path. [ZH sentence 7: 「修正是把核心這一端加寬到 6…」] the fixed path: 64-bit bar -> check box 'bits 63..39 = 0?' -> no -> 'DECERR -> access fault'. [ZH sentence 8: 「這兩個錯誤很像：每個模組單獨…」] both bugs side by side with the caption 'each side fine alone; the agreement was wrong'. Small print: 'errata AE0042'.

**【中文旁白】**  
第二個錯誤：讀到別的裝置。核心算出來的實體位址有 56 個位元，可是配置裡，核心接到 AXI 的位址只有 39 個位元。多出來的高位元，就這樣被丟掉了。用小一點的數字想：你送出二進位的 1000，但是線只接了三條，對方收到的就是 000。所以程式讀一個根本沒有裝置的高位址，沒有得到錯誤，反而讀到 boot ROM 的內容。用 store 就更糟，會寫到別的地方去。修正是把核心這一端加寬到 64 個位元，先檢查範圍，超出就回報錯誤。這兩個錯誤很像：每個模組單獨看都沒問題，錯在兩邊的約定沒有對上。

**【English Narration】**  
Bug two: reading the wrong device. The core computes a 56-bit physical address, but in the configuration, the AXI address coming out of it was only 39 bits wide. The upper bits were simply dropped. Think of smaller numbers. You send binary 1000, but only three wires are connected, so the other side receives 000. So when a program read a high address with no device behind it, it didn't get an error. It got the contents of the boot ROM. A store was even worse: it would write to the wrong place. The fix widens the core's side to 64 bits, checks the range, and returns an error if the address is too high. In both bugs, each module made sense on its own. What was broken was the agreement between them.

---

### `ch08_s03` — The Answer - and the Next Question (`diagram` · ZH ~41.2s / EN ~47.5s)

- **畫面中文標題（`MainVideoZh`）**：答案，以及下一個問題
- **畫面中文重點字卡**：記憶體匯流排、位址表、計時器與中斷、序列埠、開機程式 / 再加上除錯的路，卡住時才看得進去 / 下一集：Linux 開起來了、答案也對，CPU 就沒有錯嗎？ / CVA6 是 Eclipse Foundation AISBL 的商標；本影片未經 Eclipse Foundation 或 OpenHW 背書
- **畫面英文標題（`MainVideoEn`）**：The Answer - and the Next Question
- **畫面英文重點字卡**：Memory bus, address map, timer and interrupts, serial port, boot code / A debug path to look inside when something hangs / Next: Linux boots and the answers are right - is the CPU correct? / CVA6 is a trademark of Eclipse Foundation AISBL; this video is not endorsed by the Eclipse Foundation or OpenHW
- **程式化動畫規格**：Same backdrop as ch01_s01, sockets now lit. The five checklist boxes from the opening get their ticks one per phrase, [ZH sentence 2: 「一條通往記憶體的匯流排，一張…」] 'memory path: AXI4', 'address map: PMA', 'timer + interrupts: CLINT, PLIC', 'serial port: UART', 'boot code: boot ROM, OpenSBI, device tree'; a sixth dashed box 'debug: JTAG' appears, [ZH sentence 3: 「另外還要留一條除錯的路，卡住…」]. The terminal `~ #` returns on the right. [ZH sentence 5: 「下一集換一個問題：Linux…」] the question of episode 4 in large type. [ZH sentence 6: 「CVA6 是 Eclipse…」] full-width text card with the trademark statement (fourth bullet), stays at least 3 seconds.

**【中文旁白】**  
回到開頭的問題：一顆 CPU 要加上哪些東西，才開得了 Linux？一條通往記憶體的匯流排，一張寫清楚規矩的位址表，計時器和中斷控制器，一個序列埠，還有從 boot ROM、OpenSBI 到 kernel，一段接一段的開機程式。另外還要留一條除錯的路，卡住的時候才看得進去。這些東西之間的約定，也要對得上。下一集換一個問題：Linux 開起來了，程式的答案也對，這樣就能說 CPU 沒有錯嗎？CVA6 是 Eclipse Foundation 的商標，這部影片沒有經過 OpenHW 或 Eclipse Foundation 背書。

**【English Narration】**  
Back to our question: what do you have to add to a CPU before it can boot Linux? A bus to memory. An address map with clear rules. A timer and an interrupt controller. A serial port. And a chain of boot code, from the boot ROM to OpenSBI to the kernel. You also want a debug path, so you can look inside when something hangs. And all these pieces have to agree with each other. Next time: Linux boots, and the program gets the right answer. Does that mean the CPU is correct? CVA6 is a trademark of the Eclipse Foundation, and this video is not endorsed by OpenHW or the Eclipse Foundation.

---
