# 系列計畫：從一條 load 指令讀懂 64 位元 RISC-V 處理器（CVA6）

## 1. 定位

- **觀眾**：學過數位邏輯與計算機組織、看得懂簡單 Verilog 的大學生或新進工程師。不假設懂 cache、虛擬記憶體、AXI、formal。
- **形式**：與 `projects/ai-driven-chip-design` 相同：深海藍圖解、每集 7–8 章約 28 幕。中文版與英文版是兩支獨立的影片（2026-12-22 使用者決定），各有自己的旁白、畫面文字與字幕：中文約 20 分鐘，英文約 22–25 分鐘，不需要互相對齊。
- **素材**：`~/claude_prjs/open-riscv-cva6`（CVA6 上游 `742dc82` 加本專案的 patch、驗證與實作流程）。2026-12-22 使用者確認內容全部可公開。
- **主線**：同一個 4 條指令的陣列加總迴圈（`demo/`、`research/demo-results.md`）貫穿 5 集。每集都回到那條 `ld a5,0(a4)`，看它在這一集的主題裡遇到什麼。

## 2. 五集與章節

### Ep1　一條指令的旅程：總覽與 pipeline
懸念：同樣四條指令，只對調兩條，一圈由 5 週期變 4 週期，為什麼？
1. 開場：對調兩條指令的實測；CVA6 是什麼、為什麼值得讀；五集地圖
2. 夠用的 RISC-V：暫存器、`ld`／`add`／`addi`／`bne`、壓縮指令；C 迴圈怎麼變成這四條
3. 為什麼要 pipeline；CVA6 的 6 級與對應的 RTL module
4. 前端：取指、對齊、分支預測（BHT、BTB、RAS）；第 3 圈多出的 5 週期
5. Issue：資料相依、scoreboard；依序發出、可亂序寫回；load 的結果何時能用
6. 功能單元：ALU、乘法、除法、LSU 各要多久（附實測延遲）
7. Commit：依序提交、一週期最多 2 條、精確例外；回答懸念（5 → 4）
8. 自己動手：怎麼讀 commit trace、從哪個 RTL 檔開始讀；下集預告

### Ep2　記憶體與保護：cache、虛擬記憶體、特權
懸念：陣列加總的第 1 遍，每 8 圈就有一圈多 15 週期（`research/demo-results.md`），那 15 週期發生了什麼？
1. 接回 Ep1：`ld` 算出位址之後；記憶體為什麼慢
2. Cache 基本：line、set、way、tag；64 次 load 為什麼剛好 8 次 miss
3. CVA6 的 D-cache（HPDcache）：write-through、write buffer、MSHR 與同時多筆 miss
4. 虛擬記憶體：page、Sv39 三層 page table、page table walk
5. TLB；TLB 與 cache 同時查（VIPT）與每個 way 最多 4 KiB 的限制
6. 特權模式 M／S／U、PMP；一次 load 要過哪些檢查
7. 例外：page fault 與 access fault 的差別；一個真實的 RTL 錯誤（從 errata 選一個初學者能懂的）
8. 小結與下集預告：miss 之後，請求離開核心

### Ep3　從核心到 SoC：匯流排、中斷、除錯，一路開到 Linux
懸念：一顆 CPU 要加上哪些東西，才開得了 Linux？
1. 接回 Ep2：miss 的請求離開核心；core complex 是什麼
2. AXI4 入門：五個 channel、valid／ready、一次 refill 的 4 個 beat
3. 位址表與記憶體屬性：可執行、可快取、讀取有副作用的 I/O；為什麼不能推測讀取 I/O
4. 中斷：CLINT、PLIC、一次計時器中斷的完整流程
5. 除錯：JTAG、Debug Module、halt 與單步
6. 開機鏈：boot ROM → OpenSBI → Linux → BusyBox shell；device tree
7. 同一份映像在 Spike、QBox、RTL 上開機，各自用來做什麼
8. 整合時真實踩到的錯誤（從 errata 選 1–2 個）；下集預告

### Ep4　怎麼知道它是對的：驗證
懸念：程式算出正確答案，就代表 CPU 沒有錯嗎？
1. 模擬通過不等於正確；驗證要回答的問題
2. 與參考模型逐條比對：1,365 條一致；印字版第 545 個事件不同，誰對？
3. 現成的 ISA 測試：riscv-tests、riscv-arch-test、RISCOF 與 Sail
4. 隨機測試；一次真實的 FAIL：同一個 seed 每次產生不同程式
5. Coverage：code coverage 與 functional coverage；數字的意義與限制
6. Formal：不跑測試也能證明；PMP、decoder 的例子；EQY 比對修正前後
7. 誰來檢查 checker：negative test 與植入錯誤（27 個全抓到）
8. RTL 開 Linux 與 Spike 逐條比對；還沒做的事；下集預告

### Ep5　從 RTL 到閘：合成、時序、PPA 與安全開機
懸念：想讓它跑更快，把 load 那一段多切一級，結果變快還是變慢？
1. RTL 之後：合成、STA、PPA 是什麼
2. 合成：Yosys、標準元件、ASAP7（學術用的預測型 PDK）、cache SRAM 的 fakeram
3. STA：setup、slack、關鍵路徑、corner
4. 案例一：限制頻率的不是 CPU，是旁邊的匯流排轉換（1,581 → 1,383 ps）
5. 案例二（回答懸念）：load 多切一級，頻率只快 1.2%，CoreMark 週期多 9%，整體變慢
6. 面積與功耗；pre-layout 數字能信多少
7. 安全開機：OTP、boot ROM、Ed25519 簽章、PMP 上鎖；5 個情境
8. 離 tape-out 還差什麼；五集總回顧

### 實機 demo（2026-12-22 使用者決定加入）

- 第 3 集：QBox 虛擬平台開 Linux，並在 shell 輸入指令；第 5 集：安全開機。其他集不放：QBox 與 Spike 不模擬 pipeline 和 cache。
- 不錄螢幕，而是錄下真實輸出與時間（`demo/capture_linux.py`、`demo/capture_secure_boot.py` → `demo/captures/`），用影片的圖形元件重播。
- 畫面上的每一行輸出都必須來自 `demo/captures/`，可以節錄，不可以改寫；畫面要標「真實輸出，節錄，播放速度經過調整」。

## 3. 寫稿規則

1. **先問題、再概念、再 CVA6 的實際數字或 RTL**。每個術語第一次出現時用一句白話解釋，後面才能單獨使用。
2. **不自創比喻當術語**；類比可以用一次來幫助理解，但要接著講出真正的機制，而且類比不能推出錯誤的結論。
3. **每個數字、行為、檔名都要有出處**，寫在 `episodes/<ep>/scripts/sources.json`，附原文引句；`scripts/validate_script.py` 會逐條比對引句。
   沒有出處的推論不寫進旁白；要寫就在旁白說明是推論。
4. 用 repo 最新的數字：規格與 PPA 以 `docs/ip/zh/hardware-user-guide.md`、`product-brief.md`、`flow/status/*.json` 為準；README 有舊數字，不要用。
5. 講成果時一起講條件：ASAP7 是學術 PDK、pre-layout、testbench 的 DRAM 模型、開源工具而非商用簽核。
6. CVA6 是 Eclipse Foundation 的商標；影片不能讓人以為內容經 OpenHW／Eclipse Foundation 背書。Ep1 第 1 章與每集結尾的字卡要有這句聲明。
7. 旁白裡不出現 repo 內部行話、內部網址、個人路徑；錯誤編號（AE…）只在畫面小字當出處，不當成觀眾該記的詞。
8. 中文用台灣 IC 業界用語，英文縮寫維持原文；英文稿是獨立寫好的英文，不是逐字翻譯，但每幕講的事實要相同。
9. 旁白是用聽的：一句一個重點，十六進位位址、檔名與行號放畫面，不唸出來。

## 4. 每幕的欄位（`episodes/<ep>/scripts/script.json`）

沿用平台格式：`id`（`chNN_sNN`）、`visual_type`（`diagram`｜`hybrid`｜`ai_illustration`）、`on_screen_title`、`on_screen_title_zh`、
`on_screen_bullets`、`on_screen_bullets_zh`（各 2–4 條）、`diagram_spec`、`illustration_prompt`、`narration_zh`、`narration_en`。
以 `diagram` 為主；`hybrid` 只用在開場與結尾。`diagram_spec` 要具體到能直接照做：畫哪些方塊、箭頭、數字，跟著哪一句旁白出現。

## 5. 這一輪的交付與下一輪

- **這一輪**：5 集腳本、出處、事實查核與用語檢查；第 1 集關鍵畫面的靜態圖。做完停下來等確認。
- **第二輪（2026-12-22）**：第 3、5 集加入實機 demo 與樣張、第 5 集補講安全開機的限制、改成中英分開出片。
- **確認之後**：配音（Edge TTS，旁白會送到 Microsoft 的服務）、動畫、算圖、字幕、封面。
