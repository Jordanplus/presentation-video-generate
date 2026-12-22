# 五集用語審核報告

- 日期：2026-12-22
- 審核方式：依 `srt-wording-qa-skill` 的規範，由六位互相獨立、只讀不改的審稿員看完五集腳本（中文、英文各三位），再逐條和實際檔案、出處核對。
- 先前的紀錄 `docs/wording-review.md` 只有自動掃描和一次跨集一致性檢查；規範要求的中英文獨立審稿，找不到先前做過的紀錄，五集都以這一次為準。
- **腳本、畫面、聲音、字幕都還沒有改**，等你決定。

## 一、結論

五集共 151 幕的中英文腳本都看過了。建議修改 **210 處**：一定要改 8 處、建議改 150 處、可改可不改 52 處。自動掃描沒有找到任何禁用詞或簡體字；下面這些問題都是人讀才看得出來的。

| 集 | 語言 | 一定要改 | 建議改 | 可改可不改 | 合計 | 要重錄旁白的幕數（全部採用／只採用前兩級） |
|---|---|---:|---:|---:|---:|---:|
| 第 1 集 | 中文 | 1 | 10 | 5 | 16 | 4／3 |
| 第 1 集 | 英文 | 1 | 6 | 8 | 15 | 3／3 |
| 第 2 集 | 中文 | 0 | 22 | 2 | 24 | 6／4 |
| 第 2 集 | 英文 | 0 | 21 | 7 | 28 | 14／11 |
| 第 3 集 | 中文 | 0 | 19 | 0 | 19 | 7／7 |
| 第 3 集 | 英文 | 1 | 12 | 14 | 27 | 13／8 |
| 第 4 集 | 中文 | 0 | 14 | 2 | 16 | 10／8 |
| 第 4 集 | 英文 | 3 | 17 | 5 | 25 | 13／11 |
| 第 5 集 | 中文 | 2 | 17 | 6 | 25 | 14／11 |
| 第 5 集 | 英文 | 0 | 12 | 3 | 15 | 8／7 |
| **合計** | | **8** | **150** | **52** | **210** | **92／73** |

- 影響聲音 108 處、只影響畫面 59 處、不影響影片 43 處。
- 「不影響影片」指的是條列：現在的影片只畫標題和圖，沒有畫出條列。條列只出現在腳本和雙語文件裡，改了不用重新出片；之後如果拿腳本做投影片，才會看到。
- 同一個詞在旁白、圖和條列各出現一次，就算三處。

**嚴重程度的意思**

- 一定要改：內容不對，或很容易被理解成錯的意思。
- 建議改：意思對，但不是業界說法、像翻譯，或用聽的不容易懂。
- 可改可不改：改了比較順，不改也沒關係。

### 一定要改的 8 處

| 集 | 幕 | 語言 | 問題 |
|---|---|---|---|
| 第 1 集 | ch03_s02 | 中文 | CVA6 的指令快取就在核心內，「離核心很近」會讓初學者以為它在核心外面，也和第 2 集「在核心裡放一塊小而快的記憶體」矛盾。 |
| 第 1 集 | ch03_s02 | 英文 | CVA6 的指令快取就在核心裡面，「在核心旁邊」不對，也和第 2 集矛盾。 |
| 第 3 集 | ch06_s04 | 英文 | the next one 接在「決定換哪個程式」後面，會聽成 OpenSBI 在排程式；它其實只設定計時器。 |
| 第 4 集 | ch07_s03 | 英文 | 原文可以聽成「同一支測試抓到全部 7 個」，意思是每個錯誤各只有一支測試抓到。 |
| 第 4 集 | ch07_s03 | 英文 | 同旁白：加上 each 才不會看錯。 |
| 第 4 集 | ch08_s02 | 英文 | 原文會讓人以為上過 FPGA，只是跑得不久；其實完全還沒上 FPGA。 |
| 第 5 集 | ch03_s03 | 中文 | 「這一段」聽起來像從 CSR 經 MMU 到 PMP 的整段延遲；同一幕的條列、英文旁白和時序報告都說 215 ps 只是 PMP 檢查。 |
| 第 5 集 | ch06_s03 | 中文 | 主詞不搭：工具不是「簽核」；而且 sign-off 是 tape-out 前的最後確認，不是「量產前」。這也是「簽核」首次出現，補上業界常用的英文。 |

### 請你決定

1. **採用到哪一級？** 建議採用「一定要改」和「建議改」；「可改可不改」只在那一幕本來就要重錄或重畫時順便改。
2. **第 1、2 集要不要重新出片？** 這兩集的中英文影片都已經做好，採用後要重錄改到的幕、重新產生字幕，並重新輸出影片。第 3 到第 5 集的聲音也都錄好了，改到的幕要重錄；但第 3 集的圖正在畫，第 4 集的圖都還沒畫，第 5 集只畫了 ch07_s05 和 ch07_s06，現在改最省事。
3. **第 3、5 集的中文長度。** 檢查程式用字數估算長度，上限是 21 分鐘。第 3 集現在剛好 21:00，第 5 集 20:59，只要加字就不會通過：全部採用後估計是 21:03 和 21:11。可以把上限放寬到 22 分鐘，或各刪一句。影片實際長度（含停頓）現在是 22:50 和 23:26，本來就比估算長。

## 二、各集建議

幕的編號：`ch02_s03` 是第 2 章第 3 幕。「英文」列的理由用中文寫，方便你判斷。標「整理時補上」的，是核對時發現同一個問題還出現在別的地方，審稿員沒有列出來。

### 第 1 集（31 處）

| 幕 | 語言 | 位置 | 原文 | 建議 | 理由 | 程度 | 影響 |
|---|---|---|---|---|---|---|---|
| 封面 | 英 | 封面 | Swap two. Why faster? | Swap two, go faster? | 「Why faster?」少了主詞和動詞，像逐字翻譯。 | 可改可不改 | 只有畫面 |
| ch01_s02 | 英 | 圖上的字 | jump if not equal | branch if not equal | bne 是分支指令（branch），圖上的說明要和 ch02_s02 旁白的「branch if not equal」相同。 | 可改可不改 | 只有畫面 |
| ch02_s03 | 中 | 圖上的字 | bne 跨過 4 byte 的界線：取指令比較麻煩 | bne 跨過 4 byte 的邊界：取指令比較麻煩 | alignment boundary 在台灣固定說「邊界」，ch04_s01 旁白也用「4 byte 的邊界」；「界線」像直譯，前後也不一致。 | 建議改 | 只有畫面 |
| ch02_s03 | 英 | 圖上的字 | bne crosses a 4-byte line: harder to fetch | bne crosses a 4-byte boundary: harder to fetch | 對齊的界線英文叫 boundary；line 會讓人想到第 2 集的 cache line。 | 建議改 | 只有畫面 |
| ch03_s02 | 中 | 旁白 | 快取是離核心很近的小記憶體 | 快取是核心裡一塊小而快的記憶體 | CVA6 的指令快取就在核心內，「離核心很近」會讓初學者以為它在核心外面，也和第 2 集「在核心裡放一塊小而快的記憶體」矛盾。 | **一定要改** | 聲音 |
| ch03_s02 | 英 | 旁白 | a small memory right next to the core. | a small memory inside the core. | CVA6 的指令快取就在核心裡面，「在核心旁邊」不對，也和第 2 集矛盾。 | **一定要改** | 聲音 |
| ch04_s01 | 英 | 旁白 | Finished instructions line up in a small queue. | Complete instructions line up in a small queue. | 這一集其他地方的 finished 都指「執行完」，這裡是「接成完整的一條」。 | 建議改 | 聲音 |
| ch04_s01 | 英 | 圖上的字 | finished instructions | complete instructions | 同旁白：是接完整，不是執行完。 | 建議改 | 只有畫面 |
| ch04_s02 | 中 | 條列 | RAS：返回哪裡 | RAS：函式結束後回到哪裡 | 「返回哪裡」是翻譯腔，也看不出是函式返回；改成和旁白一致。 | 可改可不改 | 不影響影片 |
| ch04_s02 | 英 | 圖上的字 | don't jump: go on | not taken: fall through | 業界說法是 not taken、fall through，本集其他地方也這樣用。字變長，要看圖確認放得下。 | 建議改 | 只有畫面 |
| ch04_s02 | 英 | 圖上的字 | fetch where next? | where to fetch next? | 英文語序不自然。 | 可改可不改 | 只有畫面 |
| ch04_s02 | 英 | 圖上的字 | wrong ones | wrong path | 沒有主詞不知道指什麼；業界說 wrong path。 | 可改可不改 | 只有畫面 |
| ch04_s02 | 英 | 條列 | BHT: taken or not? / BTB: jump to where? / RAS: return to where? | BHT: taken or not? / BTB: where to jump? / RAS: where to return? | 中文語序直譯。 | 可改可不改 | 不影響影片 |
| ch04_s04 | 中 | 旁白 | 從此前端改信表格，而 1 代表猜不跳 | 從這時候起，前端改看表格，而 1 代表猜不跳 | 「從此」偏書面，「改信表格」不是工程師的說法，用聽的也容易斷錯。 | 建議改 | 聲音 |
| ch04_s05 | 英 | 圖上的字 | the instruction cache delivers | the instruction cache delivers the data | deliver 後面缺受詞，像被截斷；和旁白一致。 | 建議改 | 只有畫面 |
| ch05_s05 | 中 | 旁白 | 這還是資料已經在快取裡，最快的情況。 | 而且這還是最快的情況，也就是資料已經在快取裡。 | 原句「這還是資料已經在快取裡」用聽的很難斷句，要聽到最後才知道主語是什麼。 | 建議改 | 聲音 |
| ch05_s05 | 中 | 圖上的字 | 算位址、問快取 | 算位址、查快取 | 台灣工程師說「查快取」，沒有人說「問快取」。 | 建議改 | 只有畫面 |
| ch06_s02 | 中 | 旁白 | 同樣是除以 3，再加上一條配合用的指令 | 同樣是除以 3，再加上量測用的一條 ori 指令 | 「配合用的指令」聽不出是什麼、配合誰；畫面標的是「加一條 ori」，旁白應對得上。 | 可改可不改 | 聲音 |
| ch06_s02 | 中 | 條列 | 乘法器：中間有一級暫存器 | 乘法器：中間有一級正反器 | 旁白和圖上都說「一級正反器」；本集的「暫存器」一直指 a0、a5 這類架構暫存器，這裡混用會讓初學者誤會。 | 建議改 | 不影響影片 |
| ch06_s03 | 中 | 圖上的字 | 算位址、問快取 | 算位址、查快取 | 和 ch05_s05 相同：「問快取」不是業界說法。 | 建議改 | 只有畫面 |
| ch07_s01 | 中 | 這一幕的標題 | 依序提交，例外才會精確 | 依序提交，才有精確例外 | 「例外才會精確」是拆開直譯；術語是「精確例外」，旁白最後也這樣說。 | 可改可不改 | 只有畫面 |
| ch07_s04 | 中 | 圖上的字 | 只有一個 port 的模型是為了這個實驗做的，不是交付的設定 | 只有一個 port 的模型是為了這個實驗做的，不是這個系列用的設定 | 「交付的設定」是專案內部說法（delivered configuration 直譯），觀眾不知道交付給誰。 | 建議改 | 只有畫面 |
| ch07_s04 | 中 | 圖上的字 | 有積著的指令時，第二個 port 清得快一點 | 指令積在一起時，第二個 port 清得快一點 | 「有積著的指令時」語序不自然；旁白說的是「積在一起的指令」。 | 可改可不改 | 只有畫面 |
| ch07_s04 | 英 | 圖上的字 | it is not a delivered configuration | it is not the configuration used in this series | 整理時補上：和中文同一個問題，delivered configuration 是專案內部說法。 | 可改可不改 | 只有畫面 |
| ch08_s01 | 英 | 旁白 | subtract the cycles of two neighboring appearances, and that's one iteration. | subtract the cycle numbers of two consecutive occurrences, and that's one iteration. | neighboring appearances 是直譯；相減的是週期編號，出現兩次叫 consecutive occurrences。 | 建議改 | 聲音 |
| ch08_s02 | 中 | 圖上的字 | 檔案，與要帶著的問題 | 檔案，和讀的時候要問的問題 | 「要帶著的問題」單獨當欄位標題看不懂。原建議「要找答案的問題」也不順，改成這句。 | 可改可不改 | 只有畫面 |
| ch08_s02 | 英 | 圖上的字 | File, and the question to bring | File, and the question to ask | the question to bring 是直譯，單獨當欄位標題不自然。 | 可改可不改 | 只有畫面 |
| ch08_s02 | 英 | 圖上的字 | conditions of the second port: from line 330 | conditions for the second port: from line 330 | 介系詞錯：是「使用第二個 port 的條件」。 | 可改可不改 | 只有畫面 |
| ch08_s03 | 中 | 圖上的字 | 每個週期只多一條開始 | 每個週期最多開始一條 | 「只多一條開始」是 one more starts 的直譯，中文語序不通。 | 建議改 | 只有畫面 |
| ch08_s03 | 中 | 圖上的字 | 數字：第幾個發生 | 數字：發生的先後順序 | 「第幾個發生」不自然，圖例要一眼看懂。 | 建議改 | 只有畫面 |
| ch08_s03 | 中 | 圖上的字 | 下一集　記憶體與保護：快取、虛擬記憶體 | 下一集　快取、虛擬記憶體與權限 | 「記憶體與保護」是 Memory and Protection 的直譯，單說「保護」不知道保護什麼；第 2 集標題用的是「權限」。 | 建議改 | 只有畫面 |

### 第 2 集（52 處）

| 幕 | 語言 | 位置 | 原文 | 建議 | 理由 | 程度 | 影響 |
|---|---|---|---|---|---|---|---|
| ch01_s03 | 中 | 條列 | cache：核心裡小而快的副本 | cache：核心裡小而快的記憶體，存放副本 | cache 是記憶體，副本是裡面的資料；「小而快的副本」語意不通，也和旁白的定義不同。 | 建議改 | 不影響影片 |
| ch01_s03 | 英 | 旁白 | If the data has to come from outside memory, the wait is 16 cycles. | If the data has to come from external memory, the wait is 16 cycles. | 標準說法是 external memory。 | 建議改 | 聲音 |
| ch01_s03 | 英 | 條列 | Data in outside memory: 16 cycles | Data in external memory: 16 cycles | 同旁白。 | 建議改 | 不影響影片 |
| ch01_s03 | 英 | 圖上的字 | data in outside memory | data in external memory | 同旁白。 | 建議改 | 只有畫面 |
| ch01_s03 | 英 | 條列 | Cache: a small, fast copy inside the core | Cache: a small, fast memory inside the core | cache 是記憶體，裡面放的才是副本；旁白的定義是對的。 | 建議改 | 不影響影片 |
| ch02_s01 | 中 | 旁白 | 64 個數字剛好占 8 條 line | 64 個數字剛好佔 8 條 line | 第 1 集一律寫「佔」（佔 8 個 byte、佔一格），兩集用字要一致。 | 可改可不改 | 聲音（念起來一樣，字幕會變） |
| ch02_s01 | 英 | 旁白 | It moves in a whole block, and that block is called a cache line. | It moves a whole block at a time, and that block is called a cache line. | 和前一句「8 bytes at a time」對應，才是自然的英文。 | 建議改 | 聲音 |
| ch02_s02 | 英 | 旁白 | The lowest 6 bits are the offset, which byte within the 64. The next 6 bits are the index, which set. | The lowest 6 bits are the offset, which picks the byte within the 64. The next 6 bits are the index, which picks the set. | 用聽的像少了動詞的子句。 | 建議改 | 聲音 |
| ch02_s04 | 英 | 旁白 | It happened before the clock started, so it is not in this count. | It happened before we started counting, so it is not in this count. | 在講電路的影片裡，clock 會被聽成時脈，意思變成「時脈還沒開始跑」。 | 建議改 | 聲音 |
| ch02_s04 | 英 | 這一幕的標題 | Checking the Books: 110 Fewer Cycles | Do the Numbers Add Up? 110 Fewer Cycles | Checking the books 在英文是查帳；旁白已經有自然的說法「Do the numbers add up?」。 | 建議改 | 只有畫面 |
| ch03_s01 | 英 | 旁白 | In cycle 14, the last piece is back at the D-cache. | In cycle 14, the last piece reaches the D-cache. | 資料原本就不在 D-cache，不能說「回到」。 | 可改可不改 | 聲音 |
| ch03_s03 | 英 | 旁白 | it can keep track of up to eight unfinished misses at a time. | it can keep track of up to eight outstanding misses at a time. | 還沒回來的 miss，業界叫 outstanding miss。 | 建議改 | 聲音 |
| ch03_s03 | 英 | 旁白 | a new miss has to wait in line until one of them finishes. | a new miss has to wait until one of them finishes. | wait in line 的 line 會和這一幕一直講的 cache line 混淆。 | 可改可不改 | 聲音 |
| ch03_s03 | 英 | 條列 | MSHR: one entry per unfinished miss | MSHR: one entry per outstanding miss | 同旁白。 | 建議改 | 不影響影片 |
| ch03_s04 | 英 | 圖上的字 | ld, add in turn | ld, add alternating | in turn 會讓人以為各做一次；意思是兩種指令一直交替。 | 可改可不改 | 只有畫面 |
| ch04_s03 | 中 | 圖上的字 | 第 N 筆 | 編號 N | index 從 0 起算，畫面的「第 1 筆」會被看成第一筆，其實是第二筆；旁白說的是「編號 1 的那一筆」。 | 建議改 | 只有畫面 |
| ch04_s03 | 英 | 旁白 | This example program turns Sv39 on, runs on the RTL simulation, and accesses the virtual address on screen. | This example program turns Sv39 on, runs in RTL simulation, and accesses the virtual address on screen. | 介系詞錯；第 1 集說的是 in RTL simulation。 | 建議改 | 聲音 |
| ch04_s04 | 中 | 圖上的字 | 的第 N 筆 | 編號 N 的那一筆 | 同 ch04_s03：從 0 起算的 index 寫成「第 N 筆」會差一筆，改成和旁白相同的「編號」。 | 建議改 | 只有畫面 |
| ch04_s04 | 中 | 條列 | A 存取過、D 寫過：CVA6 請軟體來設 | A 存取過、D 寫過：CVA6 由軟體來設 | 「請軟體來設」太擬人，規格類的條列應說「由軟體設定」。 | 建議改 | 不影響影片 |
| ch04_s05 | 中 | 圖上的字 | 都這樣查？慢非常多 | 都這樣查？會慢非常多 | 「慢非常多」少了「會」，中文不成句；旁白說的是「會慢非常多」。 | 建議改 | 只有畫面 |
| ch05_s03 | 中 | 旁白 | 而在這個寫法裡，tag 只存 index 上面的 bit | 而在 CVA6 的 RTL 裡，tag 只存 index 上面的 bit | 前面沒有提過任何「寫法」，用聽的不知道指什麼；實際上是指 CVA6 的 RTL 實作。 | 建議改 | 聲音 |
| ch05_s03 | 英 | 旁白 | So the way to grow is to add ways. | So to make the cache bigger, you add ways. | 同一句的 way 有兩個意思，剛學到 way 這個詞的人會混淆。 | 建議改 | 聲音 |
| ch06_s01 | 中 | 旁白 | U 模式給一般程式，權限最小。 | U 模式給一般程式，權限最低。 | 權限的等級用高低來說。同一幕的條列寫「權限最高」、旁白後面說「權限更高的軟體」，大小和高低混用。 | 建議改 | 聲音 |
| ch06_s01 | 中 | 旁白 | M 模式權限最大，處理器重置之後就在這個模式 | M 模式權限最高，處理器重置之後就在這個模式 | 同一幕的條列是「權限最高」，用詞要統一。 | 建議改 | 聲音 |
| ch06_s01 | 中 | 旁白 | 權限不夠的指令不能執行，例如在 U 模式執行 sfence.vma，硬體會產生例外。 | 權限不夠時，有些指令不能執行，例如在 U 模式執行 sfence.vma，硬體會產生例外。 | 權限不夠的是目前的模式，不是指令，原句主語錯了。 | 建議改 | 聲音 |
| ch06_s01 | 中 | 圖上的字 | 權限最小 | 權限最低 | 配合旁白統一用高低。 | 建議改 | 只有畫面 |
| ch06_s01 | 中 | 圖上的字 | 權限最大 | 權限最高 | 旁白和條列統一用「最高」，圖上也要一樣。 | 建議改 | 只有畫面 |
| ch06_s01 | 英 | 旁白 | RISC-V separates powers with privilege modes, and CVA6 has three. | RISC-V controls this with privilege modes, and CVA6 has three. | separates powers 會讓人想到三權分立。 | 建議改 | 聲音 |
| ch06_s01 | 英 | 條列 | M: highest privilege, where reset starts | M: highest privilege, where execution starts after reset | 重置不是從 M 模式開始，是重置之後從 M 模式開始執行；和旁白一致。 | 建議改 | 不影響影片 |
| ch06_s02 | 中 | 旁白 | 每一筆指定一段實體位址，可不可以讀、寫、執行。 | 每一筆指定一段實體位址，以及這段位址可不可以讀、寫、執行。 | 原句後半沒有連接，用聽的像另外問一個問題。 | 建議改 | 聲音 |
| ch06_s02 | 中 | 圖上的字 | 權限最大 | 權限最高 | 和 ch06_s01 的「權限最高」統一。 | 建議改 | 只有畫面 |
| ch06_s02 | 中 | 條列 | 8 筆設定，編號最小而符合的那筆決定 | 8 筆設定，從編號最小的看起，第一筆符合的決定結果 | 「編號最小而符合的那筆決定」是翻譯句型，動詞也沒有受詞，要讀兩次才懂。 | 建議改 | 不影響影片 |
| ch06_s02 | 中 | 圖上的字 | 關閉（只當第 1 筆的起點） | 關閉（只當編號 1 的起點） | 這一列的編號是 0，又是表上第一列；寫「第 1 筆的起點」會被看成是它自己的起點，其實指編號 1 那一筆。 | 建議改 | 只有畫面 |
| ch06_s02 | 英 | 旁白 | S-mode and U-mode are refused, while M-mode is allowed. | S-mode and U-mode are denied, while M-mode is allowed. | 權限檢查固定說 allowed／denied，同一幕的條列也是 denied。 | 可改可不改 | 聲音 |
| ch06_s02 | 英 | 圖上的字 | S, U: refused | S, U: denied | 同旁白與條列。 | 可改可不改 | 只有畫面 |
| ch07_s01 | 中 | 旁白 | U 模式的程式去讀 PMP 沒有開放的位址，得到 5 號，也就是 load access fault。 | U 模式的程式去讀 PMP 沒有開放的位址，得到 5 號例外，也就是 load access fault。 | 只說「得到 5 號」，用聽的不知道是什麼的 5 號；第一次出現要補上名詞。 | 可改可不改 | 聲音 |
| ch07_s01 | 英 | 旁白 | The hardware writes a number for the reason into the mcause register | The hardware writes a cause code into the mcause register | mcause 裡的值叫 cause code；後面也說 cause 5。 | 建議改 | 聲音 |
| ch07_s01 | 英 | 旁白 | A U-mode program reads an address that PMP has not opened up, and it gets cause 5 | A U-mode program reads an address that PMP does not allow, and it gets cause 5 | opened up 是「開放」的直譯。 | 建議改 | 聲音 |
| ch07_s01 | 英 | 圖上的字 | number of the reason | cause code | 同旁白；原文不是英文的說法。 | 建議改 | 只有畫面 |
| ch07_s02 | 中 | 條列 | demand paging：第一次用到才對應 | demand paging：第一次用到才準備記憶體 | 「才對應」沒有受詞，不知道對應什麼；旁白和圖上說的都是「準備記憶體」。 | 建議改 | 不影響影片 |
| ch07_s02 | 英 | 圖上的字 | writes a new page | first write to this page | 原文像是「寫出一個新的 page」；重點是第一次寫這個 page。字變長，要看圖確認放得下。 | 建議改 | 只有畫面 |
| ch07_s03 | 英 | 旁白 | the PMP check for data accesses sits at the end of the path | the PMP check for data accesses sat at the end of the path | 同一句後半是過去式，時態要一致。 | 可改可不改 | 聲音 |
| ch07_s03 | 英 | 圖上的字 | rights on the address | address permissions | 搭配不自然；本集其他地方都說 permissions。 | 建議改 | 只有畫面 |
| ch07_s04 | 中 | 這一幕的標題 | 修正只有一個條件 | 修正：只改一個條件 | 原標題會讀成「修正有一個前提條件」；旁白的意思是「只改一個條件」。 | 建議改 | 只有畫面 |
| ch07_s04 | 中 | 條列 | 先寫出會 FAIL 的測試，再確認修正有效 | 拿掉修正，測試就會 FAIL：證明抓得到這個錯誤 | 條列的順序和旁白相反：旁白是先確認修正後通過，再拿掉修正看到 FAIL。 | 建議改 | 不影響影片 |
| ch08_s01 | 中 | 旁白 | 就用精確的例外交給軟體處理 | 就用精確例外交給軟體處理 | 術語是「精確例外」（第 1 集和本集 ch07_s02 都這樣說），加「的」就變成一般形容詞。 | 建議改 | 聲音 |
| ch08_s01 | 中 | 圖上的字 | 沒通過：精確的例外 | 沒通過：精確例外 | 同上，術語要一致。 | 建議改 | 只有畫面 |
| ch08_s01 | 英 | 旁白 | The same load can take very different times to get its data. | The same load can take very different amounts of time to get its data. | take very different times 不是自然的英文。 | 可改可不改 | 聲音 |
| ch08_s01 | 英 | 旁白 | in our experiment that made 61 cycles. | in our experiment that brought the total to 61 cycles. | 累計的總數不能用 made。 | 建議改 | 聲音 |
| ch08_s02 | 中 | 圖上的字 | 在匯流排上：？ | 匯流排上有什麼？ | 冒號後面直接接問號不是中文標點用法；旁白問的是「這條路上到底有什麼」。 | 建議改 | 只有畫面 |
| ch08_s02 | 中 | 圖上的字 | ，一路開到 Linux | ，一路到 Linux 開機 | 「開到 Linux」少了「機」，讀起來像開車；第 1 集說的是「一路講到 Linux 開機」。 | 建議改 | 只有畫面 |
| ch08_s02 | 英 | 旁白 | What is on that road? | What is along the way? | road 是直譯，前一句講的是匯流排。 | 建議改 | 聲音 |

### 第 3 集（46 處）

| 幕 | 語言 | 位置 | 原文 | 建議 | 理由 | 程度 | 影響 |
|---|---|---|---|---|---|---|---|
| ch01_s03 | 中 | 旁白 | 這個系列跟著的專案，在開源的 CVA6 上修正錯誤、再加上驗證，交付的就是這一整塊。 | 這個系列介紹的專案，在開源的 CVA6 上修正錯誤、再加上驗證，交付的就是這一整塊。 | 「跟著的專案」是 the project we follow 的直譯，台灣不這樣說。第 3、4、5 集一起改；原建議多改的字沒有必要，只換這個詞。 | 建議改 | 聲音 |
| ch02_s01 | 英 | 旁白 | the sender can't change the data or take valid back. | the sender can't change the data or drop valid. | take valid back 是直譯；前面說 raises valid，這裡對應 drop。 | 建議改 | 聲音 |
| ch02_s02 | 中 | 條列 | CVA6：最多 8 筆記憶體讀取同時在途 | CVA6：最多 8 筆記憶體讀取同時在路上（outstanding） | 「在途」是書面直譯，台灣工程師講 outstanding；旁白用的是「同時在路上」，要一致。 | 建議改 | 不影響影片 |
| ch02_s04 | 中 | 旁白 | 把第 8 條 ld 提交，當作第 0 個週期；上一集是從第 9 條 ld 送出請求開始算，所以同一件事，這裡的數字會多 3。 | 把第 8 條 ld 提交的那一刻，當作第 0 個週期；上一集是從第 9 條 ld 送出請求開始算，所以同一件事，這裡的數字比上一集多 3。 | 「把 ld 提交」用聽的像是要去提交它；「多 3」也沒說和誰比。原建議太長，這裡縮短。 | 建議改 | 聲音 |
| ch02_s04 | 英 | 旁白 | We attached a small probe at the edge of the core complex that only prints every handshake, and ran the same loop. | We attached a small probe at the edge of the core complex that does nothing but print every handshake, and ran the same loop. | only prints every handshake 前後矛盾，想說的是「只負責印，不影響電路」。 | 可改可不改 | 聲音 |
| ch03_s02 | 中 | 旁白 | 第三，讀取會不會有副作用，下一幕專門講。 | 第三，讀取會不會有副作用，下一段專門講。 | 「下一幕」是腳本製作用語，觀眾看到的是連續的影片，講解時會說「下一段」或「等一下」。 | 建議改 | 聲音 |
| ch03_s02 | 中 | 條列 | 可不可快取，也決定走哪個 port，兩者一定一致 | 能不能快取，也決定走哪個 port，兩者一定一致 | 「可不可快取」不通順，旁白說的是「能不能快取」。 | 建議改 | 不影響影片 |
| ch03_s02 | 中 | 圖上的字 | 下一幕 | 下一段 | 整理時補上：旁白改成「下一段」，圖上的字要一起改。 | 建議改 | 只有畫面 |
| ch03_s02 | 英 | 旁白 | Third, does reading it have side effects? That's the next scene. | Third, does reading it have side effects? We'll get to that next. | scene 是製作影片的用語，講者不會對觀眾這樣說。 | 建議改 | 聲音 |
| ch03_s02 | 英 | 圖上的字 | next scene | coming up next | 整理時補上：旁白不再說 scene，圖上的字要一起改。 | 建議改 | 只有畫面 |
| ch03_s03 | 英 | 旁白 | because any instruction can be cancelled before it commits. If an ordinary load goes out early and gets cancelled, no harm done. | because any instruction can be canceled before it commits. If an ordinary load goes out early and gets canceled, no harm done. | 美式拼法；念法不變，只有字幕不同。 | 可改可不改 | 聲音（念起來一樣，字幕會變） |
| ch03_s03 | 英 | 條列 | A load sent early, then cancelled: the interrupt is lost | A load sent early, then canceled: the interrupt is lost | 美式拼法是 canceled。 | 可改可不改 | 不影響影片 |
| ch03_s03 | 英 | 圖上的字 | : cancelled | : canceled | 整理時補上：美式拼法，和旁白一致。 | 可改可不改 | 只有畫面 |
| ch03_s03 | 英 | 圖上的字 | then gets cancelled? | then gets canceled? | 整理時補上：美式拼法，和旁白一致。 | 可改可不改 | 只有畫面 |
| ch03_s04 | 英 | 旁白 | so nothing ahead of it can get it cancelled. | so nothing ahead of it can get it canceled. | 美式拼法；念法不變，只有字幕不同。 | 可改可不改 | 聲音（念起來一樣，字幕會變） |
| ch03_s04 | 英 | 圖上的字 | it can't be cancelled now | it can't be canceled now | 整理時補上：美式拼法，和旁白一致。 | 可改可不改 | 只有畫面 |
| ch04_s01 | 英 | 旁白 | when a device needs something, it raises a wire. That's an interrupt. | when a device needs something, it drives a wire high. That's an interrupt. | 電線是被 drive high；raises a wire 像把線抬起來。 | 建議改 | 聲音 |
| ch04_s01 | 英 | 條列 | Interrupt: the device raises a wire, the core stops and handles it | Interrupt: the device drives a wire high, the core stops and handles it | 同旁白。 | 建議改 | 不影響影片 |
| ch04_s02 | 中 | 旁白 | 軟體要寫入更晚的時間，例如 108，它才會放下。 | 軟體要寫入更晚的時間，例如 108，中斷線才會回到 0。 | 訊號「放下」不是台灣工程師的說法，一般說拉低或回到 0；「它」的指稱也不清楚。 | 建議改 | 聲音 |
| ch04_s02 | 中 | 圖上的字 | 改寫成 108，中斷線放下 | 改寫成 108，中斷線回到 0 | 整理時補上：配合旁白，訊號不說「放下」。 | 建議改 | 只有畫面 |
| ch04_s04 | 中 | 旁白 | 就把下一次的時間寫進 mtimecmp，中斷線就放下了。 | 就把下一次的時間寫進 mtimecmp，中斷線就回到 0。 | 訊號不說「放下」。原建議再縮短一點。 | 建議改 | 聲音 |
| ch04_s04 | 中 | 圖上的字 | 中斷線放下 | 中斷線 | 整理時補上：旁邊已經畫了 1 變 0，只留名稱就好，英文版也是這樣。 | 建議改 | 只有畫面 |
| ch04_s05 | 中 | 圖上的字 | → UART 的中斷線放下 | → UART 的中斷線回到 0 | 整理時補上：配合 ch04_s02 的說法。 | 建議改 | 只有畫面 |
| ch04_s05 | 英 | 條列 | Claim: read the number of the most important interrupt | Claim: read the number of the highest-priority interrupt | PLIC 的術語是 priority，同一幕的旁白也這樣說。 | 建議改 | 不影響影片 |
| ch05_s01 | 英 | 旁白 | Anyone on JTAG can control the whole core. | Anyone with JTAG access can control the whole core. | on JTAG 不自然；資安的固定說法是 with JTAG access。 | 建議改 | 聲音 |
| 第 6 章 | 中 | 章標題 | 開機鏈：從重置到命令列 | 開機流程：從重置到命令列 | 「開機鏈」是 boot chain 的直譯，台灣工程師說「開機流程」或 boot flow。 | 建議改 | 只有畫面 |
| ch06_s02 | 英 | 旁白 | The main program of Linux is called the kernel, and it runs one level down, in S mode. | The central part of Linux is called the kernel, and it runs one level down, in S mode. | 「Linux 的主程式」是直譯，kernel 不會這樣介紹。 | 可改可不改 | 聲音 |
| ch06_s04 | 中 | 旁白 | RTL 上一共受理了 5,825 次中斷。 | RTL 上一共處理了 5,825 次中斷。 | 「受理」像公務機關收件；台灣工程師說「處理中斷」。 | 建議改 | 聲音 |
| ch06_s04 | 中 | 條列 | RTL 上從重置到命令列：受理 5,825 次中斷 | RTL 上從重置到命令列：處理 5,825 次中斷 | 同旁白。 | 建議改 | 不影響影片 |
| ch06_s04 | 中 | 圖上的字 | RTL 從重置到命令列，一共受理 | RTL 從重置到命令列，一共處理 | 整理時補上：配合旁白，「受理」改成「處理」。 | 建議改 | 只有畫面 |
| ch06_s04 | 英 | 旁白 | decides which program runs next, and uses ecall to ask OpenSBI to schedule the next one. | decides which program runs next, and uses ecall to ask OpenSBI to set the next timer interrupt. | the next one 接在「決定換哪個程式」後面，會聽成 OpenSBI 在排程式；它其實只設定計時器。 | **一定要改** | 聲音 |
| ch06_s05 | 英 | 條列 | Kernel finds the machine, the PLIC and the UART | Kernel identifies the machine, then finds the PLIC and the UART | kernel 不是「找到」機器，是從 device tree 讀出型號。 | 可改可不改 | 不影響影片 |
| ch07_s01 | 中 | 條列 | Spike：只執行指令集、不模擬 pipeline，當參考模型 | Spike：只照規格執行指令、不模擬 pipeline，當參考模型 | 執行的是「指令」，不是「指令集」；旁白的說法是正確的。 | 建議改 | 不影響影片 |
| ch07_s01 | 中 | 條列 | 幾秒、幾秒，以及 1.9 小時 | 開到命令列：Spike、QBox 各要幾秒，RTL 要 1.9 小時 | 英文 seconds, seconds, and 1.9 hours 的直譯，單看這一行不知道在比什麼。 | 建議改 | 不影響影片 |
| ch07_s01 | 英 | 條列 | Spike: executes the instruction set, no pipeline - the reference | Spike: an instruction set simulator, no pipeline - the reference | 模擬器執行的是指令，不是指令集；標準說法是 instruction set simulator。 | 建議改 | 不影響影片 |
| ch07_s02 | 中 | 圖上的字 | 開機鏈 | 開機流程 | 整理時補上：配合第 6 章的標題。 | 建議改 | 只有畫面 |
| ch07_s03 | 中 | 旁白 | 它模擬了大約 6 億 7 千萬週期， | 它模擬了大約 6 億 7 千萬個週期， | 漏了量詞「個」，和同一幕條列的「6.7 億個週期」也不一致。 | 建議改 | 聲音 |
| ch07_s03 | 英 | 旁白 | was compared with Spike on the spot, from reset to the prompt, | was compared with Spike as it happened, from reset to the prompt, | on the spot 是「當場」的直譯。 | 可改可不改 | 聲音 |
| ch08_s01 | 英 | 旁白 | The circuit for that was already in the RTL. | The logic for that was already in the RTL. | RTL 描述的是 logic。 | 建議改 | 聲音 |
| ch08_s01 | 英 | 旁白 | The region with side effects had a length of zero, so no address ever had to wait. | The region with side effects had a length of zero, so no load ever had to wait its turn. | 同一集 ch03_s04 教的規則是「load 要等輪到自己」，所以等的是 load，不是位址。 | 可改可不改 | 聲音 |
| ch08_s01 | 英 | 條列 | Length 0: no address ever had to wait | Length 0: no load ever had to wait its turn | 等的是 load，不是位址。補上 its turn，才不會讓人以為 load 從來不用等資料。 | 可改可不改 | 不影響影片 |
| ch08_s01 | 英 | 圖上的字 | cancelled | canceled | 整理時補上：美式拼法，和旁白一致。 | 可改可不改 | 只有畫面 |
| ch08_s01 | 英 | 圖上的字 | length 0: no address waits | length 0: no load waits | 整理時補上：配合旁白：等的是 load。 | 可改可不改 | 只有畫面 |
| ch08_s02 | 英 | 旁白 | What didn't match was the agreement between them. | What was broken was the agreement between them. | 約定不會 match，只有「守住」或「被破壞」。 | 建議改 | 聲音 |
| ch08_s02 | 英 | 條列 | A load from an empty address read the boot ROM instead | A load from an address with no device read the boot ROM instead | empty address 不是術語。原建議 unmapped 會和第 2 集 page 的 mapped 混淆，改成和旁白「with no device behind it」一致。 | 建議改 | 不影響影片 |
| ch08_s03 | 英 | 旁白 | And the agreements between all these pieces have to match. | And all these pieces have to agree with each other. | 和 ch08_s02 同一個問題：是各部分要一致，不是約定要一致。 | 建議改 | 聲音 |

### 第 4 集（41 處）

| 幕 | 語言 | 位置 | 原文 | 建議 | 理由 | 程度 | 影響 |
|---|---|---|---|---|---|---|---|
| ch02_s01 | 中 | 旁白 | 這個系列跟著的專案，在開源的 CVA6 上修正錯誤、再做驗證，它用的參考模型叫 Spike。 | 這個系列介紹的專案，在開源的 CVA6 上修正錯誤、再做驗證，它用的參考模型叫 Spike。 | 和第 3 集 ch01_s03 同一個說法，一起改。 | 建議改 | 聲音 |
| ch02_s05 | 中 | 這一幕的標題 | 清掉雜字再比，停在 551：兩邊都對 | 去掉黏上的字再比，停在第 551 個事件：兩邊都對 | 「雜字」是自創說法，旁白說的是「黏上去的字」；「551」也沒有單位。 | 建議改 | 只有畫面 |
| ch02_s05 | 英 | 旁白 | Take the stray characters off and compare again. | Strip out the stray characters and compare again. | 從紀錄裡去掉字元，常用 strip out。 | 可改可不改 | 聲音 |
| ch03_s02 | 中 | 旁白 | 這個專案選了 177 支，在兩種配置上都跑，差別是有沒有協處理器介面，也就是讓核心外接自訂運算電路的介面，共 354 份，全部相同。 | 這個專案選了 177 支，在兩種配置上都跑，共 354 份，全部相同。兩種配置的差別，是有沒有協同處理器介面，也就是讓核心外接自訂運算電路的介面。 | 原句把解釋插在兩個數字中間，用聽的跟不上。順便把「協處理器」改成台灣較常說的「協同處理器」。 | 建議改 | 聲音 |
| ch04_s02 | 中 | 旁白 | 約 1 億 2,400 萬條，沒有一條不一致。 | 約 1 億 2,400 萬條，全部一致。 | 雙重否定用聽的要多想一次，其他幕都說「全部一致」。 | 建議改 | 聲音 |
| ch04_s02 | 中 | 條列 | 長跑：700 個 seed，約 1 億 2,400 萬條，0 不一致 | 長跑：700 個 seed，約 1 億 2,400 萬條，全部一致 | 「0 不一致」是 0 mismatches 的直譯，中文不通。 | 建議改 | 不影響影片 |
| ch04_s02 | 中 | 條列 | 平常的 regression：200 個 seed，約 3,400 萬條 | 平常的 regression：200 個 seed，每種配置約 3,400 萬條 | 整理時補上：和英文同一個問題，旁白有說「每種配置」，條列漏了。 | 建議改 | 不影響影片 |
| ch04_s02 | 英 | 條列 | Every regression: 200 seeds, about 34 million instructions | Every regression: 200 seeds, about 34 million instructions per configuration | 3,400 萬是每種配置的數字，旁白有說，條列漏了。 | 建議改 | 不影響影片 |
| ch04_s03 | 英 | 旁白 | The fix was small: a form with a fixed order. | The fix was small: loop over the names in a fixed order. | a form with a fixed order 聽不出是什麼；實際的修正是照固定順序逐一取出。 | 建議改 | 聲音 |
| ch04_s04 | 英 | 旁白 | which holds the address of the interrupt handler. | which holds the address of the trap handler. | mtvec 不只管中斷，也管例外；條列和第 3 集都用 trap。 | 建議改 | 聲音 |
| ch04_s04 | 英 | 旁白 | The RTL and Spike correct such a value in different ways, so they jumped to different places. | The RTL and Spike turn such a value into a legal one in different ways, so they jumped to different places. | correct 像是在更正錯誤；其實是把不合法的值轉成合法的值。 | 可改可不改 | 聲音 |
| ch04_s04 | 英 | 條列 | RTL and Spike correct that value differently, both legally | RTL and Spike make that value legal in different ways; both are allowed | 整理時補上：配合旁白，correct 像是在更正錯誤。 | 可改可不改 | 不影響影片 |
| ch05_s02 | 中 | 旁白 | 第二，分母是算過的。 | 第二，分母不是直接拿全部的程式碼來算。 | 「分母是算過的」語意不明，聽眾不知道要表達什麼，要到下一句才猜得出來。 | 建議改 | 聲音 |
| ch05_s02 | 英 | 旁白 | Here is what CVA6 measures. | Here are the numbers for CVA6. | CVA6 是被量的，不是量的人。 | 建議改 | 聲音 |
| ch05_s03 | 英 | 旁白 | Then a tool counts whether the tests ran into them. | Then a tool records whether the tests hit them. | counts whether 文法不通；coverage 的動詞是 hit。 | 建議改 | 聲音 |
| ch06_s01 | 英 | 旁白 | It has 8 sets of settings. Those setting registers alone hold 496 bits, | It has 8 entries. The registers for those entries alone hold 496 bits, | sets of settings 是直譯；PMP 的術語是 entry。 | 建議改 | 聲音 |
| ch06_s02 | 中 | 旁白 | 工具證明了，任何位址，加上任何暫存器存得進去的設定，都是如此。 | 工具證明了，不管是哪個位址，配上暫存器存得進去的哪一種設定，都是如此。 | 「任何暫存器存得進去的設定」用聽的會斷成「任何暫存器」，意思就跑掉了。 | 建議改 | 聲音 |
| ch06_s02 | 中 | 條列 | 12 個區塊，共 27 個 property（只做了沒有協處理器介面的配置） | 12 個區塊，共 27 個 property（只做了沒有協同處理器介面的配置） | 與 ch03_s02 統一為「協同處理器」。畫圖用的說明裡也有「協處理器」，畫圖時一起改。 | 建議改 | 不影響影片 |
| ch06_s02 | 英 | 旁白 | the project wrote a second PMP decision straight from the specification, | the project wrote a second version of the PMP check straight from the specification, | 判斷（decision）不能「寫」；寫的是另一份檢查。 | 建議改 | 聲音 |
| ch06_s03 | 中 | 旁白 | 位址轉換的一條假設，漏看了 load 會暫停等待的情況。 | 位址轉換的一條假設，沒有考慮到 load 會暫停等待的情況。 | 「假設」不會「漏看」，主詞和動詞不搭。 | 可改可不改 | 聲音 |
| ch06_s03 | 英 | 旁白 | Formal has traps of its own. The tool tries every input, | Formal has pitfalls of its own. The tool considers every input, | trap 在第 3 集已經是專有名詞；formal 也不是一個一個試。 | 建議改 | 聲音 |
| ch06_s03 | 英 | 旁白 | code was being executed from a page that is not allowed to execute. | code was being executed from a page that is not marked executable. | page 不會執行，是「可不可執行」。 | 建議改 | 聲音 |
| ch06_s04 | 中 | 旁白 | CVA6 的原始開源版本叫做上游，這個專案在上面加了 77 個修改， | CVA6 的原始開源版本，叫做 upstream，也就是上游，這個專案在上面加了 77 個修改， | 台灣工程師口語直接講 upstream；對初學者只說「上游」，會以為是供應鏈的上游。 | 可改可不改 | 聲音 |
| ch06_s04 | 英 | 旁白 | Here only the next counter value differs, and it proved that the difference appears only when two instructions commit together. | Here only the next counter value differs, and EQY proved that the difference appears only when two instructions commit together. | it 會被當成計數器的值；直接說工具的名字。 | 可改可不改 | 聲音 |
| ch06_s04 | 英 | 條列 | 71 changes compared this way, 6 explained by other evidence | 71 changes compared this way, 6 covered by other evidence | 證據是「支持」修改，不是「解釋」；和旁白一致。 | 建議改 | 不影響影片 |
| ch07_s03 | 中 | 旁白 | 其中有 7 個，只被一支測試抓到。 | 其中有 7 個，各自都只有一支測試抓得到。 | 整理時補上：和英文同一個問題，原句可以聽成「同一支測試抓到全部 7 個」。 | 建議改 | 聲音 |
| ch07_s03 | 中 | 條列 | 27 個裡，有 7 個只被一支測試抓到 | 27 個裡，有 7 個各自只有一支測試抓得到 | 整理時補上：同旁白。 | 建議改 | 不影響影片 |
| ch07_s03 | 英 | 旁白 | Seven of them were caught by just one test. | Seven of them were each caught by just one test. | 原文可以聽成「同一支測試抓到全部 7 個」，意思是每個錯誤各只有一支測試抓到。 | **一定要改** | 聲音 |
| ch07_s03 | 英 | 條列 | 7 of the 27 were caught by a single test | 7 of the 27 were each caught by only one test | 同旁白：加上 each 才不會看錯。 | **一定要改** | 不影響影片 |
| 第 8 章 | 英 | 章標題 | Booting Linux in Step, and What Is Left | Booting Linux in Lockstep, and What Is Left | 兩個模型同步前進，業界叫 lockstep。 | 建議改 | 只有畫面 |
| ch08_s01 | 英 | 旁白 | This time we don't compare afterwards. | This time we don't compare afterward. | 美式用 afterward，第 3 集也是。 | 可改可不改 | 聲音 |
| ch08_s01 | 英 | 旁白 | That is called tandem. | That is called tandem verification. | tandem 單獨是形容詞，這個方法叫 tandem verification。 | 建議改 | 聲音 |
| ch08_s01 | 英 | 旁白 | From power-on to the shell, it compared about 472 million events | From reset to the shell, it compared about 472 million events | RTL 模擬從重置開始，沒有通電；和第 3 集一致。 | 建議改 | 聲音 |
| ch08_s02 | 中 | 旁白 | 第三，這個模擬器裡，訊號只有 0 和 1，沒有初始化的未知值，它顯示不出來。 | 第三，這個模擬器裡，訊號只有 0 和 1；如果有訊號忘了初始化，本來該是未知值，它顯示不出來。 | 「沒有初始化的未知值」用聽的會誤解成「沒有未知值」，因果也不清楚。 | 建議改 | 聲音 |
| ch08_s02 | 英 | 旁白 | First, the design has not run on an FPGA, a chip you can program with your own circuit, for long periods at close to real speed. | First, the design has not run on an FPGA, a chip you can program with your own circuit, so there have been no long runs at close to real speed. | 原文會讓人以為上過 FPGA，只是跑得不久；其實完全還沒上 FPGA。 | **一定要改** | 聲音 |
| ch08_s02 | 英 | 旁白 | Second, signals that cross from one clock to another, called CDC, have not been checked with a tool. | Second, places where signals cross from one clock domain to another, called CDC, have not been checked with a tool. | CDC 是「跨時脈域的地方」，不是訊號本身。 | 建議改 | 聲音 |
| ch08_s02 | 英 | 旁白 | Third, in this simulator a signal has only 0 and 1, | Third, in this simulator a signal can only be 0 or 1, | 逐字翻譯。 | 建議改 | 聲音 |
| ch08_s03 | 中 | 旁白 | 如果把 load 那一段多切一級，會變快，還是變慢？ | 如果把 load 那一段 pipeline 多切一級，會變快，還是變慢？ | 前面在講邏輯閘和面積，沒有提到 pipeline，聽眾不知道「多切一級」切的是什麼。 | 建議改 | 聲音 |
| ch08_s03 | 中 | 條列 | 下一集：從 RTL 到邏輯閘，多切一級會更快嗎？ | 下一集：從 RTL 到邏輯閘，pipeline 多切一級會更快嗎？ | 同上，「多切一級」缺少對象。 | 建議改 | 不影響影片 |
| ch08_s03 | 英 | 旁白 | At most, it means that nothing went wrong on the paths this program took that changed the result. | At most, it means that on the paths this program took, nothing went wrong that changed the result. | 修飾的位置錯，聽起來像「改變結果的路徑」；ch01_s02 的語序是對的。 | 建議改 | 聲音 |
| ch08_s03 | 英 | 旁白 | If we cut the load path into one more pipeline stage, does it get faster or slower? | If we split the load path with one more pipeline stage, does it get faster or slower? | cut into one more stage 是直譯。 | 建議改 | 聲音 |

### 第 5 集（40 處）

| 幕 | 語言 | 位置 | 原文 | 建議 | 理由 | 程度 | 影響 |
|---|---|---|---|---|---|---|---|
| ch01_s01 | 英 | 旁白 | looks up the cache, sends its request off the core | looks up its data in the cache, sends its request off the core | 查的是 cache 裡的資料，不是「查 cache」。 | 建議改 | 聲音 |
| ch01_s03 | 中 | 旁白 | 這個系列跟著的專案只做到 placement 之前 | 這個系列介紹的專案只做到 placement 之前 | 和第 3 集 ch01_s03 同一個說法，一起改。 | 建議改 | 聲音 |
| ch02_s01 | 中 | 這一幕的標題 | 合成在做什麼：一個真的二選一多工器 | 合成在做什麼：以一個二選一多工器為例 | 「一個真的多工器」是 a real multiplexer 的直譯，標題讀起來像是另有假的多工器。 | 建議改 | 只有畫面 |
| ch02_s02 | 英 | 旁白 | depend on the load it drives | depend on the electrical load it drives | 這個系列的 load 都是指令，加上 electrical 才不會誤會。 | 建議改 | 聲音 |
| ch02_s02 | 英 | 條列 | delay and power looked up by load | delay and power depend on output load | 同上；元件庫的標準說法是 output load。 | 建議改 | 不影響影片 |
| ch02_s03 | 中 | 條列 | 核心共 32 塊；tt 的時脈到資料：154.5 ps（估計） | 核心共 32 塊；時脈邊緣到資料輸出：154.5 ps（典型條件，估計） | tt 到 ch03_s04 才解釋，這裡先出現初學者看不懂；「時脈到資料」是 clock-to-data 的直譯，少了「邊緣」與「輸出」，語意不完整。 | 建議改 | 不影響影片 |
| ch03_s03 | 中 | 旁白 | 再由 PMP 檢查這個位址能不能讀，光這一段就要 215 ps。 | 再由 PMP 檢查這個位址能不能讀，光是 PMP 檢查就要 215 ps。 | 「這一段」聽起來像從 CSR 經 MMU 到 PMP 的整段延遲；同一幕的條列、英文旁白和時序報告都說 215 ps 只是 PMP 檢查。 | **一定要改** | 聲音 |
| ch04_s01 | 中 | 旁白 | 但在這一版，把匯流排和周邊一起放進來的 core complex，卻要 1,581 ps。 | 回到較早的這一版：把匯流排和周邊一起放進來的 core complex，要 1,581 ps。 | 前一句剛岔開講「後來的版本」，接著說「這一版」，只用聽的分不清是哪一版；「但……卻」也接不上 1,323 ps 的對比。 | 建議改 | 聲音 |
| ch04_s01 | 英 | 旁白 | exactly why it grew hasn't been worked out | nobody has worked out exactly why it grew | 被動句太長，用聽的不好懂。 | 可改可不改 | 聲音 |
| ch04_s02 | 中 | 旁白 | 所以，暫存器要切在長路徑的中間才有用；動手之前，先看報告，延遲到底花在哪裡。 | 所以，暫存器要加在長路徑的中間才有用；動手之前，先看報告，弄清楚延遲到底花在哪裡。 | 暫存器是「加」在路徑中間，不是「切」；後半句「先看報告，延遲到底花在哪裡」少了動詞，聽起來斷掉。 | 建議改 | 聲音 |
| ch04_s02 | 中 | 條列 | 暫存器要切在長路徑的中間才有用 | 暫存器要加在長路徑的中間才有用 | 動詞搭配錯誤：切的是路徑，暫存器是「加」或「插」進去的。 | 建議改 | 不影響影片 |
| ch04_s03 | 中 | 條列 | 8 byte＝64 bit：不必拆，選對一半就好 | 8 byte＝64 bit：不必拆，選出對的那一半就好 | 「選對一半」會被讀成「只選對了一半」，與原意相反；旁白的說法「選出對的那一半」才清楚。 | 建議改 | 不影響影片 |
| ch04_s04 | 中 | 旁白 | 這級暫存器讓離開核心的記憶體存取，去、回各多 1 個週期 | 這級暫存器讓離開核心的記憶體存取，去程和回程各多 1 個週期 | 「去、回各多」用聽的太短，不容易聽懂。 | 可改可不改 | 聲音 |
| ch05_s03 | 中 | 旁白 | 把目標設成 1,000 ps，來不及的路徑依所在的電路分組，最差的 10 組，slack 相差不到 10 ps： | 把目標週期設成 1,000 ps，再把來不及的路徑，依所在的電路分組。最差的 10 組，slack 相差不到 10 ps： | 一句塞了四個片段又沒有連接詞，只用聽的跟不上；「目標」也沒說是週期。 | 建議改 | 聲音 |
| ch05_s05 | 中 | 旁白 | 評估報告估計，load、乘法器、取指令，還有 load 和 store 的位址計算，這 4 個地方都要多一級 | 專案的評估報告估計，load、乘法器、取指令，還有 load 和 store 的位址計算，這 4 個地方都要多一級 | 「評估報告」第一次出現，前面沒有提過，觀眾不知道是誰的報告。 | 可改可不改 | 聲音 |
| ch05_s05 | 中 | 條列 | 長度接近的路徑要一起切：4 處會增加週期數，另加幾處不會的 | 長度接近的路徑要一起切：4 處會增加週期數，另外幾處不會 | 「另加幾處不會的」語句不通順，要看兩次才懂。 | 建議改 | 不影響影片 |
| ch05_s05 | 中 | 條列 | 和案例一之後相比，估計快 10–21%；沒有實作 | 和做完案例一的版本相比，估計快 10–21%；沒有實作 | 「和案例一之後相比」缺少比較對象；旁白說的是「和做完案例一的版本相比」。 | 建議改 | 不影響影片 |
| ch06_s01 | 中 | 旁白 | 再把一些元件換快，面積會再多大約一成 | 再把一些元件換成比較快的版本，面積會再多大約一成 | 「把元件換快」不是台灣工程師的說法，語法也不通；ch02_s02 已用過「版本」的說法，可以呼應。 | 建議改 | 聲音 |
| ch06_s01 | 英 | 旁白 | The execute units, which add, multiply, and divide | The execution units, which add, multiply, and divide | 標準名稱是 execution unit。 | 建議改 | 聲音 |
| ch06_s01 | 英 | 旁白 | cells that drive long wires or many loads | cells that drive long wires or many other gates | 這裡的 loads 是「推動的對象」，會和 load 指令混淆。 | 建議改 | 聲音 |
| ch06_s01 | 英 | 這一幕的標題 | Area: Mostly About Getting the Data Ready | Area: Mostly for Supplying Instructions and Data | 直譯，而且漏了指令；旁白說的是指令和資料。 | 建議改 | 只有畫面 |
| ch06_s01 | 英 | 條列 | Execute units: about 5% | Execution units: about 5% | 同旁白。 | 建議改 | 不影響影片 |
| ch06_s02 | 中 | 旁白 | 先拿合成出來的 netlist 模擬一個程式，記下每條線翻轉了幾次 | 先用合成出來的 netlist 模擬執行一個程式，記下每條線翻轉了幾次 | 被模擬的是 netlist，不是程式；「拿 netlist 模擬一個程式」會讓初學者弄反。 | 建議改 | 聲音 |
| ch06_s02 | 英 | 旁白 | so the design seems to use more power now. Most of that is just the faster clock | so the design looks less efficient now. Most of the increase is just the faster clock | 22.8 mW 本來就比 19.8 mW 多，不能說「好像」比較耗電；要澄清的是效率沒有變差。後一句的 that 會失去所指，所以一起改。 | 建議改 | 聲音 |
| ch06_s03 | 中 | 旁白 | 工具是開源的，還不是量產前的簽核。 | 工具是開源的，也還沒有做 tape-out 前的簽核，也就是 sign-off。 | 主詞不搭：工具不是「簽核」；而且 sign-off 是 tape-out 前的最後確認，不是「量產前」。這也是「簽核」首次出現，補上業界常用的英文。 | **一定要改** | 聲音 |
| ch06_s03 | 中 | 條列 | 沒算進去的：繞線、真的時脈樹、真的 SRAM | 沒算進去的：繞線、實際的時脈樹、實際的 SRAM | 「真的時脈樹」是 real clock tree 的直譯，書面條列用「實際的」較自然。 | 可改可不改 | 不影響影片 |
| ch07_s04 | 中 | 旁白 | 平常 M 模式的權限最高，沒上鎖的 PMP 規則擋不住它。 | M 模式的權限最高，沒上鎖的 PMP 規則擋不住它。 | 整理時補上：和英文同一個問題，M 模式的權限一直都最高，不是「平常」才最高。 | 可改可不改 | 聲音 |
| ch07_s04 | 英 | 旁白 | Normally M mode has the highest privilege, and an unlocked PMP rule doesn't stop it. | M mode has the highest privilege, so an unlocked PMP rule doesn't stop it. | M 模式的權限一直都最高，不是「平常」才最高。 | 建議改 | 聲音 |
| ch07_s05 | 中 | 旁白 | 這個程式在 M 模式去讀 OTP，得到 load access fault。 | 這個程式就算在 M 模式讀 OTP，也會被擋下，得到 load access fault。 | 「在 M 模式去讀」不通順，也沒說出重點是連最高權限都被擋下。 | 建議改 | 聲音 |
| ch07_s06 | 中 | 圖上的字 | 「0 條」在 Spike 的執行紀錄裡數的；RTL 逐條和 Spike 比對一致 | 「0 條」是從 Spike 的執行紀錄數出來的；RTL 和 Spike 逐條比對一致 | 「在……裡數的」少了「是」，句子不完整；「逐條和 Spike 比對」語序也不順。 | 建議改 | 只有畫面 |
| ch07_s06 | 英 | 旁白 | then compares it with the run's record | then compares it with the execution log | 「the run’s record」是直譯，驗證工程師說 execution log。 | 建議改 | 聲音 |
| ch07_s06 | 英 | 圖上的字 | the run record | the execution log | 同旁白。 | 建議改 | 只有畫面 |
| ch07_s07 | 中 | 旁白 | 至少有三點，來自程式碼和文件，示範沒有測。 | 至少有三點，是從程式碼和文件看出來的，示範沒有測。 | 「三點，來自程式碼和文件」是 from the code and documents 的直譯，聽起來像弱點是程式碼造成的；條列已用「看出來」。 | 建議改 | 聲音 |
| ch07_s07 | 中 | 旁白 | 第三，JTAG 沒有身分驗證，接得上的人就能控制 CPU。 | 第三，除錯用的 JTAG 介面沒有身分驗證，接得上的人就能控制 CPU。 | JTAG 在本集第一次出現，只在第 3 集解釋過，補一個「除錯用的」觀眾才知道為什麼能控制 CPU。 | 建議改 | 聲音 |
| ch08_s01 | 中 | 旁白 | netlist 和 RTL 的功能相同，也還沒有用工具證明。 | netlist 和 RTL 的功能是不是相同，也還沒有用工具證明。 | 原句先聽到「功能相同」會以為是已確定的事實，後半才說沒有證明，用聽的容易誤解。 | 建議改 | 聲音 |
| ch08_s01 | 中 | 條列 | placement、繞線、時脈樹、真的 SRAM | placement、繞線、時脈樹、實際的 SRAM | 整理時補上：和 ch06_s03 的條列用同一個說法。 | 可改可不改 | 不影響影片 |
| ch08_s01 | 英 | 旁白 | today's simulations can't see it | the current simulations can't see it | 聽起來像「現今的模擬技術」，其實是指這個專案現在的模擬。 | 建議改 | 聲音 |
| ch08_s01 | 英 | 旁白 | lets the factory find manufacturing defects | lets production test find manufacturing defects | 業界說 production test，不說 the factory。 | 可改可不改 | 聲音 |
| ch08_s01 | 英 | 條列 | Netlist-vs-RTL equivalence check | RTL-to-netlist equivalence check | 這項檢查通常叫 RTL-to-netlist。 | 可改可不改 | 不影響影片 |
| ch08_s03 | 中 | 這一幕的標題 | 帶走三個習慣 | 記住三個習慣 | 「帶走習慣」是 take away 的直譯，搭配不自然；旁白說的是「請記得三件事」。 | 可改可不改 | 只有畫面 |

## 三、沒有採用的建議

審稿員一共提出 199 條，每一條的原文都在檔案裡找得到，而且只出現一次。沒有採用 8 條：

| 集 | 幕 | 語言 | 原文 | 審稿員的建議 | 不採用的原因 |
|---|---|---|---|---|---|
| 第 1 集 | ch02_s02 | 英 | a4 ≠ a1: jump | a4 ≠ a1: branch | 同一秒的旁白就是說「jump back to the first instruction」，圖上寫 jump 剛好對得上，對初學者也最直白。 |
| 第 1 集 | ch04_s01 | 中 | CVA6 的前端每次從指令快取拿 4 個 byte | CVA6 的前端，也就是 frontend，每次從指令快取拿 4 個 byte | 第 4 章的標題就是「前端：取指令，還要會猜」，前一章也講過 frontend 這個 module；句子中間再插一段解釋，用聽的反而會斷掉。 |
| 第 1 集 | ch08_s01 | 英 | it leaves behind a text file with one line per committed instruction | it writes out a text file with one line per committed instruction | leaves behind a text file 是自然的英文，換掉沒有好處，還要多改一處動畫的時間點。 |
| 第 2 集 | 封面 | 英 | Why is every 8th slow? | Why is 1 in 8 slow? | 「1 in 8」只剩比例，少了「固定每隔 8 圈」這個重點，也和中文封面「每 8 圈就卡一次」不同；封面短標題省略名詞很常見。 |
| 第 3 集 | ch02_s03 | 中 | 一條 cache line 64 byte = 4 個 beat，一次 burst 送完 | 一條 cache line 有 64 byte = 4 個 beat，一次 burst 送完 | 原文是等式，寫成「有 64 byte = 4 個 beat」反而不通；條列也沒有畫在影片上。 |
| 第 3 集 | ch03_s02 | 中 | CVA6 有一份參數設定，叫配置，裡面替每一段位址寫好屬性。 | CVA6 有一份參數設定，英文叫 configuration，這裡簡稱配置，裡面替每一段位址寫好屬性。 | 前半句就寫了「參數設定，叫配置」，已經說明白；第 3 集中文長度剛好在檢查上限，不值得再加長。 |
| 第 3 集 | ch07_s03 | 中 | 慢，但有價值：每條提交的指令、每次例外和中斷都當場和 Spike 比對， | 雖然慢，但是很值得：每條提交的指令、每次例外和中斷，都當場和 Spike 比對， | 「慢，但有價值」短而清楚，後面緊接著說明價值在哪裡；第 3 集中文長度剛好在檢查上限。 |
| 第 4 集 | ch05_s01 | 中 | 這叫 coverage，覆蓋率。 | 這叫 coverage，涵蓋率。 | 「覆蓋率」和「涵蓋率」台灣都有人用，用語規範也沒有禁止；這個詞全系列只出現一次，前面又有英文 coverage，不值得為它重錄。 |

另外有幾條採用了問題，但換了寫法或調低了程度：

- 第 1 集 ch08_s02 中文欄位標題、第 3 集 ch08_s02 英文條列：原建議仍然不順或會混淆，改用別的寫法。
- 第 3 集 ch01_s03、ch02_s04、ch04_s04 和第 4 集 ch02_s01 的中文旁白：原建議加的字太多，改短。
- 第 3 集 ch08_s01 英文「no load ever had to wait」：補上 its turn，不然會變成「load 從來不用等資料」。
- 第 5 集 ch06_s02 英文：只改前一句，後一句的 that 會失去所指，所以兩句一起改。
- 第 5 集 ch08_s01 英文「today's simulations」：改成一樣長的說法，全集估算長度才不會超過 25 分鐘。
- 第 2 集 ch02_s04 英文、ch06_s02 中文，和第 4 集 ch08_s02 英文的 CDC：審稿員列為一定要改，這裡改成建議改，因為前後文還聽得出正確的意思。
- 第 1 集 ch01_s02 英文、ch08_s02 中英文欄位標題、英文封面，和第 3 集 ch08_s01 英文的 load 兩處：從建議改調成可改可不改，因為原文看得懂。

## 四、改旁白時要一起改的動畫時間點

圖上的動畫是靠旁白裡的一小段文字決定出現時間。旁白改了、這段文字找不到，影片就無法輸出。下面是第 1 到第 3 集要一起改的地方，只要改有採用的那幾條；第 4、5 集不受影響。

| 集 | 幕 | 語言 | 現在用的文字 | 改成 |
|---|---|---|---|---|
| 第 1 集 | ch04_s04 | 中 | 從此前端改信表格 | 從這時候起，前端改看表格 |
| 第 1 集 | ch05_s05 | 中 | 這還是資料已經在快取裡 | 而且這還是最快的情況 |
| 第 1 集 | ch08_s01 | 英 | subtract the cycles | subtract the cycle numbers |
| 第 2 集 | ch02_s01 | 中 | 64 個數字剛好占 8 條 | 64 個數字剛好佔 8 條 |
| 第 2 集 | ch02_s01 | 英 | It moves in a whole block | It moves a whole block |
| 第 2 集 | ch02_s02 | 英 | which byte within | which picks the byte within |
| 第 2 集 | ch02_s02 | 英 | index, which set | index, which picks the set |
| 第 2 集 | ch04_s03 | 英 | runs on the RTL simulation | runs in RTL simulation |
| 第 2 集 | ch05_s03 | 英 | to add ways | you add ways |
| 第 2 集 | ch06_s01 | 中 | M 模式權限最大 | M 模式權限最高 |
| 第 2 集 | ch06_s01 | 中 | 權限最小 | 權限最低 |
| 第 2 集 | ch06_s01 | 中 | 權限不夠的指令 | 權限不夠時 |
| 第 2 集 | ch06_s01 | 英 | RISC-V separates | RISC-V controls this |
| 第 2 集 | ch06_s02 | 英 | S-mode and U-mode are refused | S-mode and U-mode are denied |
| 第 2 集 | ch07_s01 | 英 | writes a number for the reason | writes a cause code |
| 第 2 集 | ch08_s02 | 英 | What is on that road | What is along the way |
| 第 3 集 | ch02_s01 | 英 | or take valid back | or drop valid |
| 第 3 集 | ch02_s04 | 中 | 這裡的數字會多 3 | 這裡的數字比上一集多 3 |
| 第 3 集 | ch02_s04 | 英 | only prints every handshake | does nothing but print every handshake |
| 第 3 集 | ch03_s02 | 中 | 下一幕專門講 | 下一段專門講 |
| 第 3 集 | ch03_s02 | 英 | That's the next scene | We'll get to that next |
| 第 3 集 | ch03_s03 | 英 | and gets cancelled | and gets canceled |
| 第 3 集 | ch04_s01 | 英 | it raises a wire | it drives a wire high |
| 第 3 集 | ch04_s04 | 中 | 中斷線就放下了 | 中斷線就回到 0 |
| 第 3 集 | ch06_s02 | 英 | The main program of Linux | The central part of Linux |
| 第 3 集 | ch06_s04 | 英 | to schedule the next one | to set the next timer interrupt |
| 第 3 集 | ch08_s01 | 英 | The circuit for that | The logic for that |
| 第 3 集 | ch08_s01 | 英 | so no address ever | so no load ever |
| 第 3 集 | ch08_s02 | 英 | What didn't match was | What was broken was |
| 第 3 集 | ch08_s03 | 英 | And the agreements between | And all these pieces |

採用之後還要做的事：

- 每一幕畫圖用的說明文字（存在腳本裡）也引用了部分舊旁白，要跟著改。
- 有新字詞的旁白要試聽，尤其是 `ori`、`upstream`、`sign-off`：現在的念法設定裡沒有這三個字。
- 圖上變長的字要看圖確認放得下，特別是第 1 集 ch04_s02 的「not taken: fall through」和第 2 集 ch07_s02 的「first write to this page」。

## 五、自動掃描結果

用 `check_wording.py` 掃描五集腳本，以及五集的中英文字幕。字幕的文字和腳本旁白逐字比對過，完全相同，所以旁白的建議也適用於字幕：

| 集 | 腳本 | 中英文字幕 |
|---|---|---|
| 第 1 集 | 0 個錯誤、0 個警告 | 0 個錯誤、0 個警告 |
| 第 2 集 | 0 個錯誤、0 個警告 | 0 個錯誤、0 個警告 |
| 第 3 集 | 0 個錯誤、0 個警告 | 0 個錯誤、0 個警告 |
| 第 4 集 | 0 個錯誤、0 個警告 | 0 個錯誤、0 個警告 |
| 第 5 集 | 0 個錯誤、0 個警告 | 0 個錯誤、0 個警告 |

- 這支程式只比對禁用詞清單和簡體字，抓不到翻譯腔、用錯動詞或前後不一致，所以「0 個錯誤」不代表用語沒有問題。
- 另外在複本上把全部建議套用一次，再跑同一支掃描和專案的腳本檢查：掃描仍是 0 個錯誤、0 個警告；出處引用全部通過；只有第 3、5 集的中文長度超過上限（見第一節）。

## 六、沒有審核到的部分

- **第 3 集圖上的字**：審核時還在畫，審稿員只看了腳本。表中第 3 集「圖上的字」，都是為了配合旁白補上的，不是完整審核。圖畫完要再審一次。
- **第 4 集的圖，和第 5 集大部分的圖**：還沒畫，沒有東西可以審。第 5 集只看了 ch07_s05、ch07_s06。
- **第 3 集的封面**：沒有指派審稿員；第 4、5 集還沒有封面。
- **聲音**：沒有試聽，發音不在這次範圍。
- **影片成品**：沒有看輸出的影片，改字之後放不放得下也還沒確認。
- **事實**：只核對了建議會動到的句子，沒有重查全部內容。
