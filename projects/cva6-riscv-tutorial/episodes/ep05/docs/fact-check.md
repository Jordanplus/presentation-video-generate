# 第 5 集事實查核

- 日期：2026-12-22。範圍：30 幕的中英旁白、條列、`diagram_spec`，以及 `sources.json` 的 163 條引用。
- 做法：每條引用都打開原文看它撐不撐得住那句話；時序數字對 STA 報告，安全開機對 boot ROM 的 C 程式與 OTP 的 RTL。換算的數字（351 ns、12.6%、7.7%、48% 等）重算過。
- 路徑沒有特別說明的，都以 `~/claude_prjs/open-riscv-cva6` 為根目錄。
- 結果：改了 7 處內容；`scripts/check_all.sh ep03 ep05` 通過。

## 改了什麼

| 幕 | 原本 | 現在 | 證據 |
|---|---|---|---|
| ch02_s02 | 標準元件的功能、面積、延遲、耗電「都是固定的」 | 功能和面積固定；延遲和耗電事先算好做成表格，依負載來查 | 同一種元件 BUFx6f 在同一份報告裡，一處延遲 13.0 ps、另一處 17.8 ps（`build/sta/cv64a60ax_nofd/tt/period_1364.txt:45`、`:90`）。延遲也和輸入訊號的快慢有關，旁白只講負載 |
| ch02_s03（英文） | 尺寸、接腳、時序「全部」來自一篇博士論文 | 數字是「依論文估計」 | 有幾項是假設值，不在論文裡，例如陣列效率 0.67 與 hold 10 ps（`docs/ip/zh/implementation-guide.md:442-451`） |
| ch04_s04 | 列出 1,383 ps 之後說「這些都沒有動到 CPU 的 pipeline」 | 「這兩處時序修改，都沒有動到 CPU 的 pipeline」 | 1,383 ps 那一版還併入 patch 0070–0077，其中有改到 frontend、load unit、issue（`docs/ip/zh/implementation-guide.md:650-661`） |
| ch05_s03（只有圖） | 10 組路徑差不到 10 ps，沒有說明限制 | 加小字：這麼接近，有一部分是時序修復工具把來不及的路徑都修到同一個目標 | `docs/reports/2026-12-10-pipeline-depth.md:68` |
| ch07_s01 | 「開機執行的第一個程式，真的是原廠的嗎？」 | 「開機時載入的程式，真的是原廠的嗎？」 | 最先執行的是 boot ROM，不是映像（`demo/secure_boot/README.md:54`）；原句和下一幕互相矛盾 |
| ch07_s02 | 「看 RTL 就懂」，像是 OR 電路讓 OTP 只能燒一次 | 「示範用的 RTL 模型照著這條規則寫」；圖上加註產品要換成真正的 OTP macro | `demo/secure_boot/README.md:44`、`demo/secure_boot/soc/cva6_otp.sv:13-16` |
| ch07_s05（只有圖） | 沒有說這個示範防不到什麼 | 加小字：只防映像被換掉；JTAG 沒有身分驗證，產品要另外關閉或限制 | `docs/ip/zh/integration-guide.md:449` |

## 特別查過、沒有錯的地方

- **STA**：1,364 − 68.2 − 27.6 = 1,268.2 ps，到達 1,267.8 ps；1,363 ps 差 0.5 ps 不合格（`build/sta/cv64a60ax_nofd/tt/result.txt:1`）。路徑各段的長度與 88 個閘都從報告重算過，相符。
- **案例一**：1,581 → 1,983 → 1,504 → 1,381 → 1,383 ps 與實驗紀錄相同。1,983 ps 那次同時改了 atomics 的合成設定，但單獨改那項仍是 1,581 ps，所以變慢可以歸因於前後加的暫存器（`docs/ip/zh/implementation-guide.md:616-617`）。
- **案例二**：CoreMark 週期多 9.01%、週期長度短 1.2%、執行時間多 7.7%，與報告相同（`docs/reports/2026-12-10-pipeline-depth.md:107-112`）。load 的結果晚一個週期，原因在 `build/cva6/core/load_store_unit.sv:652-660`。
- **安全開機**：三項檢查的順序、錯誤碼、兩條上鎖的 PMP 規則、五種情境、42 項檢查，與 `demo/secure_boot/rom/rom.c:59-91` 和 `flow/status/demo_secure_boot.json` 相同。

## 還不確定的事

1. ch05 的 7 條引用（`trace_compare_ld1.txt`、`loop_cycles_ld1.txt`、`loop_cycles_base.txt`、`bench_coremark/sim.log`）指向 `output/scratch/ep05/`。`output/` 被 `.gitignore` 排除，換一台機器或清掉之後，引用檢查會失敗。建議把這幾份紀錄移到 `episodes/ep05/scripts/` 下。
2. 安全開機在 DRAM 原地驗證映像，驗完就直接執行（`demo/secure_boot/rom/rom.c:40-51`）。驗證之後、執行之前若有人改掉 DRAM 的內容，這個示範沒有測；也沒有防止換回舊版的合法映像。這是讀程式得到的推論，旁白沒有提。
3. 核心單獨的週期由 1,323 變成 1,364 ps，專案沒有查出原因（`docs/ip/zh/implementation-guide.md:681`）。圖上已註明，旁白不要解釋。
4. SRAM 的時序、面積、功耗都是估計值，所以「SRAM 佔面積 36%、功耗約一半」也跟著是估計（`docs/ip/zh/implementation-guide.md:457-458`）。ch06_s03 已說明 SRAM 是估計值。
5. 「週期可到約 1,000 ps、整體快 10–21%」是專案的估計，報告自己也說實際可能是 1,050–1,100 ps（`docs/reports/2026-12-10-pipeline-depth.md:138-143`）。旁白已說是估計。

## 第二輪（2026-12-22）：安全開機 demo 與第 7、8 章

- 範圍：第 7、8 章全部。新的 ch07_s05–s07 逐句對擷取檔 `demo/captures/secure_boot_rtl.json`、`secure_boot_spike.json`、boot ROM 的程式、OTP 的 RTL 和 checker 的程式；也和第 2 集的 PMP、第 4 集的 checker 與 negative test 對過，沒有互相矛盾。
- 規格裡引用的每一行終端機輸出都用程式比對過，全部在擷取檔裡。
- 結果：改了 4 處；`scripts/check_all.sh` 五集通過。
- 上面第一輪的表格用的是舊編號。「這個示範防不到什麼」現在由新的 ch07_s07 說出來，所以第一輪「還不確定的事」第 2 項，以及 `docs/wording-review.md` 第四節第 5 項，都已經處理。

| 幕 | 原本 | 現在 | 證據 |
|---|---|---|---|
| ch07_s05、ch07_s06 標題 | 「實機示範」／Live Demo | 「Demo」／Demo | 這是 RTL 模擬的錄製輸出，不是真的晶片。「實機」會和 ch08_s01 的「FPGA 也還沒上」互相矛盾；第 3 集也一起改 |
| ch07_s07 | 「以下三點」／Three things，聽起來像只有這三點 | 「至少有三點」／At least three things；字卡和圖上註明不是完整的清單 | 這三點是從程式碼和文件看出來的，這裡沒有做完整的安全分析。例如空白晶片在燒錄 OTP 之前，什麼程式都會執行（`demo/secure_boot/rom/rom.c:65-71`） |
| ch07_s07（只有圖） | 防得住的項目寫「開機前映像檔被改」 | 「檢查之前映像檔被改」 | ROM 只檢查一次。檢查之後、執行之前被改，也算在開機過程裡，但是防不住（`demo/secure_boot/rom/rom.c:86-91`） |
| ch07_s06（只有圖） | 「映像檔執行 0 條」沒有說是怎麼知道的 | 加小字：在 Spike 的執行紀錄裡數的；RTL 逐條和 Spike 比對一致 | checker 只在 Spike 那次數這個（`demo/secure_boot/judge.py` 的 `judge_run`）。三個被拒絕的映像檔都是 0 條（`build/secure_boot/run/<情境>/spike/result.json` 的 `payload_retired`） |

查過、沒有錯的地方：

- **五次開機**：順序、每次停在哪一步、錯誤碼 0x12、0x11、0x10，以及 OTP 前後的內容，都和擷取檔相同。第 2 次驗證簽章在模擬裡等了 114.6 秒，規格寫約 115 秒。
- **雜湊的兩種寫法**：終端機的 `e7dfd77c` 和 OTP 的 `7cd7dfe7` 是同樣 4 個 byte，順序相反（`demo/secure_boot/include/sb_platform.h:24`）。
- **拿掉簽章檢查，checker 報 FAIL**：negative test 的 n1（`demo/secure_boot/neg.sh`）。
- **三個限制**：映像檔在 DRAM 原地驗證，之後不再檢查，PMP 只鎖 boot ROM 和 OTP（`rom.c:40-57`）；OTP 和標頭都沒有版本號（`sb_platform.h:21-24`、`:42-49`）；JTAG 沒有身分驗證（`docs/ip/zh/integration-guide.md:449`）。

還要注意：中文和英文的估計長度都離上限不到 2 秒，配音後要再量。

## 第三輪（2026-12-23）：PPA 重測後的數字

- 原因：CVA6 加入 patch 0078（修正 DTLB miss 事件的計數，AE0055）後，在 Mac 上用相同工具重跑合成、STA 與功耗（commit d93e7f3）。面積與 tt 的時序只差在末位；ss 的最短週期由 2,022 變成 1,928 ps。
- ss 變快的原因沒有查證。推測是 netlist 稍有不同之後，時序修復選了不同的路徑來修。旁白沒有解釋，也不要解釋。
- 引用改指向 `scripts/evidence/ppa_d93e7f3/`，那裡是新報告的原檔複本。上面第一輪寫到的 `build/sta/` 是舊報告，數字以本節為準。

| 幕 | 原本 | 現在 | 出現在 |
|---|---|---|---|
| ch03_s02 | 到達 1,267.8 ps；slack +0.5 ps；1,363 ps 時 −0.5 ps | 1,267.6 ps；+0.6 ps；−0.4 ps | 旁白、字卡、圖（slack 只在圖上） |
| ch03_s04 | ss 2,022 ps、495 MHz | 1,928 ps、519 MHz | 旁白（只唸頻率）、字卡、圖 |
| ch06_s01 | 62,459 → 68,415 µm²；MMU 3,452 | 62,458 → 68,420 µm²；MMU 3,451 | 旁白、字卡、圖；MMU 只影響方塊大小 |
| ch02_s01 | 357,847 個元件 | 357,845 | 字卡、圖；旁白的「大約 35 萬 8 千」不變 |
| ch03_s03 | 路徑全長 1,267.8 ps；第一段 load unit 34 ps | 1,267.6 ps；33 ps | 只有圖；PMP 215 ps 與 88 個閘不變 |
| ch06_s02 | SRAM 佔功耗 50.8% | 50.7% | 只有圖；22.8 mW 與旁白的「大約一半」不變 |
| ch07_s04、ch08_s02 | 路徑縮圖以 1,267.8 換算比例 | 1,267.6 | 只有圖，肉眼看不出差別 |

重算過：1,268.2 − 1,267.6 = 0.6；68,420.4 ÷ 62,458.2 = 1.095（多 9.5%）；兩個 cache 29,983 ÷ 62,458 = 48%；SRAM 22,534 ÷ 62,458 = 36%；執行單元 3,358 ÷ 62,458 = 5.4%；1 ÷ 1,928 ps = 519 MHz；22.8 mW × 1,383 ps = 31.5 pJ。
