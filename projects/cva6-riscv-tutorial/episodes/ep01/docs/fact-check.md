# 第 1 集事實查核

- 查核日：2026-12-22。範圍：`scripts/script.json` 的 30 幕（中英文旁白、重點字卡、圖的規格）與 `scripts/sources.json` 的 136 條引用。
- 路徑沒有特別註明時，都是相對於 `open-riscv-cva6`；`本專案:` 開頭的是這個教學專案的檔案。
- 結論：改了 2 處，其中 1 處是真的錯（除法的週期數）。懸念的答案「5 週期變 4 週期」經 RTL 與重跑模擬確認，原因講對了。

## 改了什麼

| 幕 | 原本 | 現在 | 證據 |
|---|---|---|---|
| ch06_s02 除法 | 「用一個很大的數除以 3，加上一條配合用的指令，平均要 17.68 個週期」 | 「被除數有 62 個位元時，要 65 個週期；只有 11 個位元時，14 個週期就夠」。字卡、圖的規格與出處一起改 | 17.68 是 256 次除法的平均，而且大部分的被除數很小。程式從 63 位元的數開始，每次除以 3 之後只 `ori 0x700`（`sw/examples/08_perf/main.c:31-33`），約 33 次之後就停在 11 位元。除法器一步算一個位元，步數由兩個數的長度差決定（`build/cva6/core/serdiv.sv:128`、`:165`、`:245`），所以很大的數不可能只要 17.68 個週期。commit trace 直接看得到：第 2 次除法（被除數 62 位元）1378 − 1313 = 65，後段（11 位元）2725 − 2711 = 14（`build/sw_examples/run/cv64a60ax_nofd/08_perf/trace_hart_0.dasm:796-798`、`:878-880`） |
| ch01_s02 每週期發出幾條 | 「CVA6 每個週期最多只發出一條指令」 | 「我們用的設定，每個週期最多只發出一條指令」 | 這是設定，不是 CVA6 的固定性質：`SuperscalarEn` = 0（`rtl/config/cv64a60ax_nofd_config_pkg.sv:39`）；RTL 裡有一次發出兩條的寫法（`build/cva6/core/issue_read_operands.sv:358` 起） |

## 「5 週期對 4 週期」的原因：逐檔追過

以 `ld` 發出的週期為第 0 週期，資料已在 D-cache。下面沒寫目錄的 RTL 檔都在 `build/cva6/core/`。

1. **第 1 週期，load 還沒有結果**：load unit 送出位址的低 12 個 bit，拿到 grant 且 DTLB hit 時進入 `SEND_TAG`（`load_unit.sv:310-311`）。
2. **第 2 週期，結果回來**：D-cache 回應時 `valid_o` 在同一個週期拉高（`load_unit.sv:499` 的 `rvalid_output`）；這個配置在 load 結果上沒有多加暫存器（`NrLoadPipeRegs` = 0，`rtl/config/cv64a60ax_nofd_config_pkg.sv:139`）。
3. **`add` 為什麼第 1 週期不能發出**：`add` 的 rs2 是 a5，比對到 scoreboard 裡還沒完成的 `ld`；值既不在 scoreboard，也不在寫回 port 上，所以 `stall_raw` 拉高（`issue_read_operands.sv:533-542`、`:595-601`）。
4. **`add` 為什麼第 2 週期就能發出**：寫回 port 的值在同一個週期轉送過來（`scoreboard.sv:287` 起、`issue_read_operands.sv:537-541`），不必等寫進 scoreboard 或暫存器。
5. **對調後**：第 1 週期輪到 `addi`，它只用 a4，直接發出；第 2 週期輪到 `add`，a5 剛好到。空格被填滿。
6. **不是 commit 的功勞**：第二個 commit port 只在第一條也提交時才用（`commit_stage.sv:334-344`）。把 `NrCommitPorts` 改成 1，對調後仍是每圈 4 週期（整遍 254 → 255），原本的版本不變（318）。

查核時把 `scripts/issue_timeline.py` 複製到 `output/scratch/` 重新建模、重跑一次，結果與 `scripts/issue-timeline.txt` 逐字相同。

## 仍不確定，或刻意簡化的地方

- **「資料要先 load 進暫存器才能相加」（ch02_s01）**：對 `add` 這類一般運算指令成立。這顆核心也支援 A 擴充（`RVA` = 1），`amoadd` 可以直接加到記憶體；入門教學沒有提，保留原文。
- **「猜對了，一個週期都不浪費」（ch04_s02）**：對這個迴圈有波形證據（`本專案:episodes/ep01/scripts/issue-timeline.txt:32-36`）；沒有測過其他程式。
- **2.24 與 2.13 週期**：含量測迴圈的開銷。trace 顯示相鄰兩個相依的 `mul` 剛好差 2 個週期，與旁白「要兩個週期」一致。
- **對調後的版本在第 1 遍還有幾圈是 5 而不是 4**：原因沒有查，旁白也沒有提。
- **CVA6 repo 的文件本身有同一個錯**：`docs/ip/zh/software-user-guide.md:161`（英文版 `:167`）與 `sw/examples/08_perf/main.c:5-6` 說 `ori` 讓被除數「保持很大」，實際上只保證至少 11 位元。那個 repo 是唯讀，沒有改；建議另外修正。
- 除法的 trace 是 repo 既有的模擬產物（`build/` 底下）；repo 重新建置而行號改變時，引用檢查會 FAIL，要重新對行號。
