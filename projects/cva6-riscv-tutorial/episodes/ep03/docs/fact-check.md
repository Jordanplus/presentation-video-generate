# 第 3 集事實查核

- 日期：2026-12-22。範圍：29 幕的中英旁白、條列、`diagram_spec`，以及 `sources.json` 的 157 條引用。
- 做法：每條引用都打開原文看它撐不撐得住那句話；講因果的地方（load 等待規則、trap、中斷、除錯、開機）再看 RTL。
- 查核之後，第 7 章加入 QBox 實機 demo（新的 ch07_s02），原本的 ch07_s02 改成 ch07_s03，下表用新編號；新的 ch07_s02 與第 7 章縮短後的旁白不在這次查核範圍內。
- 路徑沒有特別說明的，都以 `~/claude_prjs/open-riscv-cva6` 為根目錄。
- 結果：改了 6 處內容；`scripts/check_all.sh ep03 ep05` 通過。

## 改了什麼

| 幕 | 原本 | 現在 | 證據 |
|---|---|---|---|
| ch03_s02 | UART 狀態存進 cache，「以後就一直讀到舊的狀態」；英文是 forever | 「就會繼續讀到舊的狀態」；英文 keep reading the old status | cache line 會被換掉，換掉之後就會重讀，不是永遠。D-cache 32 KiB、8 way，容量有限（`docs/ip/zh/product-brief.md:53`） |
| ch04_s04 | 「mret 做兩件事」：跳回 `mepc`、恢復中斷開關 | 「mret 在這裡做兩件事」 | mret 還會恢復特權模式（`build/cva6/core/csr_regfile.sv:2469`）。例子裡被打斷的程式本來就在 M 模式，所以看不到這件事，但不能說只有兩件 |
| ch04_s05（只有圖） | 寫回 complete 之後，UART 才安靜下來 | 處理程式讀走字元時，UART 的線就放下；complete 只是告訴 PLIC 處理完了 | PLIC 的來源全部是 level 觸發（`docs/ip/zh/architecture-reference.md:913`）；寫 complete 只是「完成該 ID」（同檔 `:923`）。讀走字元會讓 16550 放下中斷線，是 UART 的一般行為，不是 repo 的文字 |
| ch06_s03 | 有一支程式直接拿 device tree 和 RTL 的位址表比對 | 位址只有一份定義：RTL 的位址表由它產生，程式拿它和 device tree 比對 | `soc/check_soc.py:4-21`（比對的對象是 `soc/memory_map.json`）、`rtl/soc/cva6_soc_pkg.sv:3`（由同一份檔案產生） |
| ch07_s03 | 50 MHz 的「真的硬體只要 13 秒」 | 「同樣的週期數只要 13 秒」；圖上加註週期數是用 testbench 的記憶體模型量的 | 671,239,117 週期來自 RTL 模擬（`flow/status/p5_rtl_linux.json:124`）。模擬的記憶體下一個週期就回應（`episodes/ep03/scripts/refill_trace/refill_trace.txt:7-8`），真的 DRAM 較慢，週期數會變多 |
| ch07_s01（只有圖） | 沒有說 RTL 的 6,874 秒包含什麼 | 加註：這段時間包含和 Spike 逐條比對 | 執行參數有 `+tandem=tandem.cfg`（`build/rtl_linux/run.json:9`） |

## 特別查過、沒有錯的地方

- **AXI**：交握規則、valid 拉高後不能改、五個 channel、`len` 是 beat 數減 1、最多 8 筆讀取同時在途，都對。第 6、9、10–13、14–17、20 週期與實測紀錄相同（`refill_trace.txt:6-16`）。
- **load 等待規則**：`build/cva6/core/load_unit.sv:248-250` 與旁白的解釋一致；`sdtrig_load_stall_i` 在這個配置沒有作用（`rtl/config/cv64a60ax_nofd_config_pkg.sv:102`）。
- **中斷**：計時器中斷只能進 M 模式、OpenSBI 設 STIP、UART 經 PLIC 直接到 S 模式，和 `docs/ip/zh/architecture-reference.md:314`、`:877` 及開機紀錄的 MIDELEG（`build/rtl_linux/console.log:170`）一致。
- **開機鏈**：boot ROM 五條指令、`rdtime` 由 OpenSBI 模擬、5,825 次中斷、471,517,122 條指令，都和最新紀錄相同。
- **兩個整合錯誤**：原因、測試順序、修正方式與 errata AE0024、AE0042 相同（`docs/ip/zh/errata.md:194-209`、`:496-513`）。

## 還不確定的事

1. 回來的路比去的路多 1 個週期（去 3 個、回 4 個）。文件只說每個方向各有 3 級暫存器（`docs/ip/zh/hardware-user-guide.md:519`），多出的 1 個週期在哪裡沒有查。旁白沒有解釋它，請不要在動畫裡自行補原因。
2. 三個平台的開機時間不是同一天量的，QBox 那次的 repo 版本也較舊（`flow/status/p3_boot_qbox.json:8`）。圖上已註明不同天；拿來比「幾秒」和「1.9 小時」沒有問題，不要拿來比 Spike 和 QBox 誰快。
3. ch04_s04 的範例處理 3 次中斷，前兩次照旁白設定下一次時間，第 3 次改成關掉計時器中斷（`sw/examples/03_timer/main.c:16-19`）。旁白說「就這樣連續處理 3 次」是簡化，沒有改。

## 第二輪（2026-12-22）：QBox demo 與第 7 章

- 範圍：第 6–8 章全部，重點是新的 ch07_s02 和縮短過的 ch07_s01、ch07_s03。
- 做法：旁白和圖的規格逐句對擷取檔 `demo/captures/linux_on_qbox.json`、QBox 的設定檔和開機紀錄；規格裡引用的每一行輸出都用程式比對過，全部在擷取檔裡。
- 結果：改了 4 處；`scripts/check_all.sh` 五集通過。

| 幕 | 原本 | 現在 | 證據 |
|---|---|---|---|
| ch07_s02 標題 | 「實機 demo」／Live Demo | 「Demo」／Demo | 「實機」會讓人以為是真的硬體；這一幕的 CPU 是 QEMU，而且是播放錄下來的輸出，不是現場操作。下一幕也說還沒有在 FPGA 上開過機 |
| ch07_s02 中文旁白 | RV64IMAC 只講乘除法和壓縮指令，漏了 A | 補上「中間不會被打斷的 atomic 指令」，和英文一樣。為了不超過時間，刪掉「全程幾秒」（ch07_s01 已經說過幾秒就開到命令列） | `soc/dts/cva6_soc.dts:42`；說法和第 5 集 ch04_s04 一致 |
| ch07_s02（只有圖） | 右側面板寫「原子操作」 | 「atomic 指令」 | 和旁白、第 5 集用同一個詞 |
| ch07_s02（只有圖） | 畫面上兩個中斷都顯示 Edge，沒有說明 | 加小字：device tree 沒有寫觸發方式時，Linux 就印 Edge；CVA6 的 PLIC 是 level 觸發 | `soc/dts/cva6_soc.dts:80` 只有一個 interrupt cell；Linux v6.18 的 `kernel/irq/proc.c:508` 對沒有標成 level 的中斷一律印 Edge；`docs/ip/zh/architecture-reference.md:913`。輸出那一行照原樣，沒有改 |

查過、沒有錯的地方：

- **同一份映像檔**：重新算過 `build/sw/fw_payload.elf` 的 sha256，和第 6 章那次 RTL 開機用的相同（`build/rtl_linux/run.json:14`）。
- **平台**：QBox 的 CPU 是 QEMU 的 `rv64`，用參數設成 CVA6 的樣子；從 DRAM 開頭執行，不經過 boot ROM（`vp/qbox/cva6_soc.lua:7-8`、`:28-64`）。
- **兩條中斷路線**：Sstc 關掉，所以計時器一樣要靠 OpenSBI 設 STIP（同檔 `:40`）；擷取檔裡計時器是 5 號、UART 是 PLIC 的 1 號，和 ch06_s04、ch04_s05 相同。

還要注意：中文估計剛好在 21:00 的上限，再加任何一句都要先刪別的；配音後的實際長度要再量。
