# 第 2 集事實查核

- 查核日：2026-12-22。範圍：`scripts/script.json` 的 29 幕（中英文旁白、重點字卡、圖的規格）與 `scripts/sources.json` 的 138 條引用。
- 路徑沒有特別註明時，都是相對於 `open-riscv-cva6`；`本專案:` 開頭的是這個教學專案的檔案。
- 結論：沒有發現數字錯誤。改了 3 處：2 處說得太絕對，1 處的圖會畫錯。懸念的答案（多出的 15 個週期是搬一條 cache line 的時間）成立。

## 改了什麼

| 幕 | 原本 | 現在 | 證據 |
|---|---|---|---|
| ch03_s05 write buffer | 「處理器要等嗎？不用……處理器繼續往下做」，字卡「處理器不用等」 | 「只要還有空位，處理器就繼續往下做」，字卡「沒滿就不用等」；補一條出處 | write buffer 滿了，store 要排隊重試（`build/cva6/core/cache_subsystem/hpdcache/docs/source/architecture.rst:880-882`、`build/cva6/core/cache_subsystem/hpdcache/rtl/src/hpdcache_ctrl_pe.sv:1226-1234`） |
| ch05_s03 每個 way 最多 4 KiB | 「VIPT 有一個限制」，聽起來像所有 VIPT 的 cache 都這樣 | 「在 CVA6 裡，VIPT 帶來一個限制」 | 這個限制來自 CVA6 的 tag 只存 index 以上的 bit（`docs/ip/zh/hardware-user-guide.md:396`、`build/cva6/core/include/build_config_pkg.sv:166`）。其他處理器可以用額外的硬體處理超過 4 KiB 的 way（一般知識，repo 內沒有出處） |
| ch03_s04 圖的規格 | 第二種寫法的 miss「互相重疊」，照做會畫成 8 個全部重疊 | 「前 5 個互相重疊，接著是後 3 個」 | 提交週期是 0、5、10、15、20，然後才是 40、45、50（`本專案:episodes/ep02/scripts/measurements/measurements.txt:46`）；模擬紀錄裡第 6 個 ld 的請求在第 40 週期才被接受。旁白的 141 與 54 不變 |

## 查過而且成立的重點

- **15 個週期**：hit 在第 1 週期、miss 在第 16 週期拿到資料。記憶體每個 beat 多等 5 個週期，每次 miss 就多 20 個週期，證明要等 4 個 beat 到齊；RTL 也是收到最後一個 beat 才開始 refill（`build/cva6/core/cache_subsystem/hpdcache/rtl/src/hpdcache_miss_handler.sv:709-711`）。
- **110 個週期的對帳**：逐圈看過第 1 遍，只有第 3 圈（+5）與第 8、16……56 圈（各 +15）比較長，5 + 7 × 15 = 110。
- **兩個陣列會互相擠掉**：程式每一遍都先跑陣列 A 再跑陣列 B，所以每個 set 只有一條 line 時確實會來回替換（`本專案:demo/01_array_sum/main.c`）。
- **PMP 改寫 page fault 的錯誤**：修正前後的條件、取指令路徑本來就對、7 號與 15 號，都和 RTL、patch 0014、errata 與規格的優先順序表一致。作業系統可能終止程式是推論，旁白已說明是推論。

## 仍不確定，或刻意簡化的地方

- **「最多 8 個 miss 同時進行」（ch03_s03）**：這是 MSHR 的筆數上限。我們的實驗最多只看到 5 個重疊；第 6 個 ld 為什麼要等到前面的 refill 都結束，沒有查出原因，不要在旁白裡解釋。
- **61 個週期（ch04_s05、ch08_s01）**：只對這次實驗成立，三筆 PTE 裡有兩筆 miss、資料也 miss；PTE 都在 cache 時會短很多。旁白已說明條件。
- **所有週期數**：RTL 模擬、`cv64a60ax_nofd`、測試用的固定延遲記憶體模型，不是真實 DRAM。
- **「位址要是 8 的倍數」（ch06_s03）**：這是 CVA6 硬體的行為（例外 4 號）。RISC-V 規格允許其他處理器用硬體支援未對齊的存取。
- **上游的錯誤 #3694**：errata 記錄的查詢日是 2026-11-15，當時還沒有修正。這次沒有上網重查，錄影前要再確認一次。
