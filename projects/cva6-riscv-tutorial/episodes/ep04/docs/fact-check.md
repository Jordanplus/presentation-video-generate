# 第 4 集事實查核

- 查核日期：2026-12-22；對象：`scripts/script.json` 的 30 幕（旁白、條列、`diagram_spec`）與 `scripts/sources.json`。
- 做法：逐幕回到 CVA6 專案的文件、RTL、測試程式與實跑紀錄查證，另外檢查中英文是否講同一件事、圖上的提示詞是否真的出現在旁白裡。沒有重跑模擬。
- 結果：更正 11 項，都已直接改在 `script.json`，並補上出處。
- 下表的路徑以 CVA6 專案為根目錄；`tutorial:` 開頭的是本教學專案的檔案。

## 一、更正的內容

| 幕 | 原本 | 現在 | 證據 |
|---|---|---|---|
| ch01_s02、ch08_s03 | 答案正確，說明「走過的路徑沒有出錯」 | 答案正確，最多只說明「走過的路徑，沒有出過影響答案的錯」。原句和 ch02_s02 的「中間錯了，也可能剛好沒影響到答案」互相矛盾 | `docs/ip/zh/verification-report.md:113`：植入兩種錯誤後，程式結果與正確時相同，只有 checker 抓到 |
| ch01_s01、ch01_s02、ch08_s03（圖） | 終端機畫面顯示「1 + 2 + … + 64 = 2080」 | 改成結果卡片。程式只檢查總和，不會印出這一行；真正印出的是 PASS | `tutorial:demo/01_array_sum/main.c:64-75` |
| ch02_s03 | 沒比的 16 個值都是週期計數器 | 8 次讀週期、8 次讀 D-cache miss 次數。兩邊的值改說「對不上」，不說「不可能相同」 | `tutorial:demo/01_array_sum/main.c:9、43-46`；`tutorial:output/demo/compare/rtl/rvfi.trace`（CSR 0xb00 與 0xb03 各讀 8 次） |
| ch02_s06 | 參考模型錯了：Spike 有 26 個問題，修好 23 個 | 記了 26 個問題，其中 13 個是模型本身的錯誤，修好 10 個、避開 3 個。另外 13 個是建置、執行環境，或 Spike 本來就沒有這個平台的裝置，不能算模型錯 | `docs/errata.md:171-175`（四種類別的定義）、`docs/errata.md:181-206`（逐筆類別） |
| ch03_s01 | riscv-tests 每支針對一種指令 | 多半一支針對一種指令；同一組裡也有測控制暫存器和例外的 | `third_party/riscv-tests/isa/rv64mi/Makefrag:5-10` |
| ch03_s03 | 「官方測試」沒有 PMP、Sv39、控制暫存器 | 說清楚是 riscv-arch-test 這一組沒有。riscv-tests 有控制暫存器測試，也有開 Sv39 的版本，原句會讓人以為兩組都沒有 | `docs/ip/zh/verification-report.md:205-206、212`；`third_party/riscv-tests/isa/rv64mi/Makefrag:8-9` |
| ch04_s04（圖） | 兩邊跳到「handler A」「handler B」 | 改成「位址 A」「位址 B」。mtvec 全是 1 時算出來的位址，不是軟體放處理程式的地方 | `build/cva6/core/csr_regfile.sv:1771-1778、2762-2784` |
| ch06_s02 | PMP 的證明涵蓋「任何設定」 | 「任何暫存器存得進去的設定」；圖上加註前提：存取已對齊 | `formal/pmp/fv_pmp.sv:124-138`（證明的假設） |
| ch06_s04 | 在上游之上加了 77 個修正 | 78 個修改（第 78 個是 AE0055 的修正），大多是修正錯誤。有幾個只改時序、換授權乾淨的寫法或加聲明 | `docs/errata.md:142-152` |
| ch07_s03 | 唯一抓到 max 錯誤的測試被拿掉後，錯誤就會溜過去，沒有人抓到 | 改成「這三組就都抓不到」。實驗只跑三組測試；regression 裡的隨機指令測試也會產生 max 並和 Spike 比對，不能說沒有人抓得到 | `docs/ip/zh/verification-report.md:438`；`dv/bug_injection/run.py:39`；`dv/random_isa/gen.py:70` |
| ch08_s01（英文、圖） | 471 million | about 472 million。471,563,393 四捨五入是 4.72 億；第 3 集英文說提交了 472 million 條指令，事件數不能比指令數少 | `flow/status/p5_rtl_linux.json:136`；`build/regression/rtl-linux.log:89` |

另有兩處不是錯誤、只為了各集說法一致：ch05_s03 的「a 版和 b 版」改成第 1 集用的「原本的版本」和「對調後的版本」；ch06_s01 的 PMP「8 組設定」改成第 2 集用的「8 筆設定」。

## 二、查過、確認正確的重點

- 停在第 545 個事件：Spike 有執行同一條 store，只是紀錄行前面黏了字母 R，比對程式略過那一行（`tutorial:output/scratch/ep04/spike_glued_lines.txt:2`、`dv/trace_compare.py:70`）。
- max 的錯誤：拿掉 `sgn` 條件裡的 MAX 之後，比較變成無號，`max(-1, 1)` 會選到 -1（`build/cva6/core/alu.sv:203-211、345`）。
- line coverage 的分母：16,699 − 2,720 − 2,240 − 1,129 − 420 ＝ 10,190；9,894 ÷ 10,190 ＝ 97.1%。
- 開 Linux 的事件數：471,517,122 條指令 ＋ 40,446 次例外 ＋ 5,825 次中斷 ＝ 471,563,393。
- formal 用的是可涵蓋任意長時間的證明模式，不是只檢查前幾個週期（`formal/run_formal.sh:71`）。

## 三、仍不確定或要留意的地方

1. **mtvec 那次 FAIL 的細節**：原因引自驗證報告和修正該問題的 commit 說明。那一次的隨機程式無法重現，這次沒有獨立重做。
2. **ch06_s01 的 496 個 bit** 是暫存器的欄位寬度（8 × (8 + 54)），其中每組有 2 個保留 bit，所以有意義的組合比 2 的 496 次方少。「多到不可能一一模擬」的結論不變。
3. **ch05_s04 的「coverage 低，表示測試不夠」** 是簡化。也可能是走不到的點還沒有排除；ch05_s02 已經講過分母要扣掉走不到的點，所以沒有改。
4. **配置範圍**：coverage、formal、植入錯誤、開 Linux 的數字都是沒有協處理器介面的配置。formal、植入錯誤、開 Linux 在另一種配置上沒有做；旁白只在植入錯誤那一幕說明，開 Linux 寫在圖的註腳，formal 沒有提。
5. **一般知識**：riscv-tests、Sail、CDC、FPGA 的一句話說明是通用知識，不是逐字引自專案文件。
