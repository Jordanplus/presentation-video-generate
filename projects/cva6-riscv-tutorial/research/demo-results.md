# 示範程式的實跑結果（全系列共用的數據）

- 程式：`demo/01_array_sum/main.c`，把 64 個 8 byte 整數加總（512 byte，剛好 8 條 64 byte 的 cache line）。
- 重跑：`demo/run.sh`（約數秒；用 `~/claude_prjs/open-riscv-cva6` 既有的 Verilator model 與 Spike，只讀不改）。
- 實跑日期 2026-12-22；RTL 模型是 `cv64a60ax_nofd`；testbench 的 DRAM 是固定延遲的模型，不是真實 DRAM。

## 迴圈的四條指令

| 版本 | 指令順序 |
|---|---|
| `sum_a` | `ld a5,0(a4)` → `add a0,a0,a5` → `addi a4,a4,8` → `bne a4,a1` |
| `sum_b` | `ld a5,0(a4)` → `addi a4,a4,8` → `add a0,a0,a5` → `bne a4,a1` |

兩個版本的指令完全相同，只對調中間兩條。`ld`、`add`、`addi` 都是 2 byte 的壓縮指令。

## 每一圈的週期：腳本一律用這一組

從 RTL 的 commit trace 算出（`demo/loop_cycles.py`；不印字的版本）。commit 週期以該遍第一個 `ld` 為 0；「一圈」是兩個相鄰 `ld` 的 commit 相隔的週期。圈數從第 1 圈開始數。

| | 一般的一圈 | 第 8、16、24…56 圈（第 1 遍） | 第 3 圈（第 1 遍） | 整遍：第一個 ld 到最後的 bne |
|---|---|---|---|---|
| sum_a | 5 | 20（多 15） | 10（多 5） | 第 1 遍 428、第 2 遍 318 |
| sum_b | 4 | 19（多 15） | 9（多 5） | 第 1 遍 372、第 2 遍 254 |

- sum_a 一圈內 commit 的相對週期：`ld` 0、`add` 1、`addi` 2、`bne` 3，下一圈的 `ld` 5。
- sum_b 一圈內：`ld` 0、`addi` 0（同一週期提交兩條）、`add` 1、`bne` 2，下一圈的 `ld` 4。
- 第 2 遍（資料都在 D-cache）sum_b 比 sum_a 少 64 週期，剛好每圈 1 週期，少 20.1%。
- **第 8、16…圈多 15 週期**：下一圈的 `ld` 要讀新的 cache line。64 byte ÷ 8 byte = 每條 line 8 個元素；硬體計數器量到第 1 遍 8 次 D-cache miss（第 1 個 `ld` 也是一次）、第 2 遍 0 次。
- sum_b 在第 1 遍還有幾圈是 5 而不是 4（第 1 圈與每次 miss 之後的那一圈）；波形顯示 `add` 多等一個週期，因為 load unit 的請求沒有馬上被 D-cache 接受；為什麼沒有馬上接受沒有查證，旁白不解釋。
- **第 3 圈多 5 週期是分支預測錯誤**：硬體計數器量到第 1 遍共 2 次預測錯誤，另一次是迴圈結束時。原因在 RTL：
  BHT 重置時計數器是 00、valid 是 0（`build/cva6/core/frontend/bht.sv` 的重置段）；valid 是 0 時用靜態規則，往回跳就猜會跳
  （`build/cva6/core/frontend/frontend.sv:288-297`），猜對；第一次更新後 valid 變 1、計數器是 01，bit 1 是 0，所以改猜「不跳」，猜錯；
  再更新成 10 之後就一直猜「跳」。第 2 圈沒有錯，因為它的 bne 取進來時第一次更新還沒寫進去（波形確認，見 `episodes/ep01/scripts/issue-timeline.txt`）。
- commit 週期只說明「何時提交」，不直接說明 issue 停在哪裡；要講停頓的原因，必須再從 RTL 或波形找證據。

## 程式自己量到的週期（`mcycle`；含函式呼叫、讀計數器與印字造成的影響，不用在旁白）

| | sum_a | sum_b |
|---|---|---|
| 第 1 遍 | 509 | 427 |
| 第 2 遍 | 374 | 285 |

Spike 不模擬 pipeline 與 cache，它的 `mcycle` 不能當效能數字。程式位址或前後的程式碼一變，這組數字就會變。

## 與 Spike 逐條比對（`dv/trace_compare.py`）

- 不印字的版本：1,365 條指令全部一致（`status: match`）；16 筆讀計數器的值不比（RTL 數真的週期，Spike 不數）。
- 會印字的版本：第 545 個事件（從 0 數）就停，但那是紀錄的問題：Spike 那一行前面黏了程式印出的字母 R，比對程式讀不懂就略過了。清掉黏上的字再比，停在第 551 個事件：程式在輪詢 UART 是否送完，兩邊 UART 的速度不同，讀到的狀態與輪詢的圈數就不同（證據：`episodes/ep04/scripts/evidence/`）。
  不是 RTL 錯誤；是「程式的路徑取決於裝置時序」的例子。
