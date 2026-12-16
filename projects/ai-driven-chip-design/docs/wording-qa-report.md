# 雙語專業用語稽核報告（台美半導體與 IC 設計標準）

**稽核對象**：`scripts/script.json`（涵蓋 `meta`、7 章標題與全數 28 幕中英雙語旁白及畫面字卡）  
**目前狀態**：**已核准並完成套用修訂**至 `scripts/script.json` 與 `docs/bilingual-script.md`（同步更新 `scripts/zh_pronunciation.json` 與 `V2Chapter02Scenes.tsx` / `V2EnChapter02Scenes.tsx` 字卡；**尚未重產音訊與視訊畫面**）  
**稽核日期**：2026-12-09  
**依據技能**：`.agents/skills/srt-wording-qa-skill/SKILL.md`  
**參考規範**：
- 中文（`zh-TW`）：`.agents/skills/srt-wording-qa-skill/references/tw-semiconductor-glossary.md`
- 英文（`en-US`）：`.agents/skills/srt-wording-qa-skill/references/us-semiconductor-style.md`

---

## 一、總覽統計

| 審查維度 | 執行方式 | 統計結果 | 重點摘要 |
| :--- | :--- | :--- | :--- |
| **自動化詞彙掃描** | `check_wording.py --script scripts/script.json` | **`18 ERROR` / `18 WARN`**（共 `36` 筆） | 精準命中 `流片`、`死鎖`、`平臺`、`Hybrid 混合平臺`、`串行`、`映射`、`並行`、`不定態`、`握手`、`遮罩的中斷`、`本地部署`、`數位孿生` 及 `mount a full Linux kernel`、`mounts onto a test board`、`for over ten-x speedups`、`hybrid platforms` |
| **中文專業用語審稿** | 唯讀 Subagent `tw-semi-wording-reviewer` | **28 幕中：`5 PASS` / `23 REVISE`**（另 `meta`＋3 章節標題建議微調） | 除陸式用語與異體字外，另揪出 `開機碼`、`暫存器位址`、`負向錯誤測試`、`機械工程`（語意碰撞 ME）、`竄改/篡改`混用、`確定式/確定性`不一致、`多物理`殘缺直譯 |
| **英文專業用語審稿** | 唯讀 Subagent `us-semi-wording-reviewer` | **28 幕中：`6 PASS` / `22 REVISE`**（另 1 章節標題建議微調） | 除兩大技術動詞誤用（`mount a kernel`、`mounts onto`）外，另揪出 `ch02_s02` 字卡 `Lacks ... RTL Bugs` 語意反轉、`ch06_s03` AXI4 訊號 `drops` 應改 `deasserts`、`ch04_s04` `ever retired`、以及 Ch 3 後應回歸正式詞彙而非續用 `Chip Double` |

> **註記**：`PASS` 幕次一覽  
> - 中文 `PASS`（5 幕）：`ch03_s03`、`ch03_s04`、`ch05_s01`、`ch06_s04`、`ch07_s04`  
> - 英文 `PASS`（6 幕）：`ch03_s02`、`ch04_s01`、`ch05_s01`、`ch05_s03`、`ch07_s01`、`ch07_s03`

---

## 二、Part A｜中文版（台灣半導體／IC 設計慣用語）逐幕修訂建議

### A1. 片名與章節標題（`meta.title_zh` & `chapters[].title_zh`）

| 位置 | 判定 | 等級 | 原文片段 | 建議台灣用語 | 原因說明 |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `meta.title_zh` | `REVISE` | `SUGGESTION` | `AI 如何改寫前端開發流程？` | `AI 如何改寫前段設計流程？` | 台灣 IC 設計廠講 `SoC Front-End Design` 固定稱「前段設計」，避免與 Web 前端開發混淆 |
| `ch1.title_zh` | `PASS` | — | — | — | 自然道地 |
| `ch2.title_zh` | `PASS` | — | — | — | 維持「噩夢」（與 Ch 6 統一） |
| `ch3.title_zh` | `PASS` | — | — | — | 自然道地 |
| `ch4.title_zh` | `REVISE` | `SUGGESTION` | `Pre-RTL 排雷與演化中 CPU 的安全啟動` | `Pre-RTL 提前排錯與演化中 CPU 的安全開機（Secure Boot）` | 「安全啟動」偏陸式譯詞，台灣韌體界稱 `Secure Boot` 或「安全開機」；「排雷」偏陸式口語 |
| `ch5.title_zh` | `REVISE` | `SUGGESTION` | `確定式 LLM RTL 與驗收框架` | `確定性（Deterministic）LLM RTL 與驗收框架` | 台灣電機／資工標準譯詞為「確定性」，且與 `ch05_s01` 之「非確定性」統一 |
| `ch6.title_zh` | `REVISE` | `SUGGESTION` | `AI 終結除錯惡夢` | `AI 終結除錯噩夢` | 與 `ch02`、`ch03_s02` 統一使用正寫「噩夢」 |
| `ch7.title_zh` | `PASS` | — | — | — | 自然道地 |

### A2. 全 28 幕旁白（`narration_zh`）逐幕稽核明細

| 幕次 | 判定 | 等級 | 原文片段 | 建議台灣用語 | 原因說明 |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `ch01_s01` | `REVISE` | `ERROR` | `剛從晶圓廠流片回來` | `剛從晶圓廠投片生產回來`（或 `剛 Tape-Out 回來`） | 「流片」為大陸用語，台灣固定稱「投片／下線／Tape-Out」 |
| `ch01_s01` | `REVISE` | `WARN/ERROR` | `裝上測試電路板第一次通電` | `裝上評估板（EVB）第一次通電`（或 `Bring-Up 測試板`） | 台灣實驗室通稱 `EVB`（評估板）或 `Bring-Up 測試板` |
| `ch01_s01` | `REVISE` | `WARN/ERROR` | `那整套開機碼、驅動程式與作業系統` | `那整套 Bootloader、驅動程式與作業系統` | 「開機碼」偏生硬且與前句「開機程式」不一致 |
| `ch01_s02` | `REVISE` | `ERROR` | `送進晶圓廠流片` | `送進晶圓廠投片（Tape-Out）` | 禁止「流片」，且應與同幕句尾「投片前」統一 |
| `ch01_s02` | `REVISE` | `SUGGESTION` | `在整條晶片生產線裡` | `在整個晶片開發流程裡` | 「生產線」偏指晶圓廠製造端（Fab），設計開發全週期宜稱「開發流程」 |
| `ch01_s03` | `REVISE` | `ERROR` | `還沒送去晶圓廠流片、也就是 Tape-Out 之前` | `還沒送去晶圓廠投片、也就是 Tape-Out 之前` | 禁止「流片」 |
| `ch01_s03` | `REVISE` | `ERROR` | `記憶體溢位、匯流排死鎖` | `記憶體溢位、匯流排死結` | 「死鎖」為大陸用語，台灣標準名詞為「死結（Deadlock）」 |
| `ch01_s03` | `REVISE` | `WARN` | `先進製程光罩重開一次` | `先進製程重開一次光罩`（或 `光罩改版（Respin）一次`） | 符合台灣口語語序與 `Respin` 習慣 |
| `ch02_s01` | `REVISE` | `SUGGESTION` | `純軟體搭建的 Virtual Platform` | `純軟體建置的 Virtual Platform`（或 `打造的`） | 「搭建」偏大陸習慣用語，台灣技術語境慣用「建置」 |
| `ch02_s02` | `REVISE` | `ERROR` | `Hybrid 混合平臺` | `Hybrid Emulation（混合模擬）`（或 `Hybrid Emulation 混合模擬`） | 同時修正異體字「平臺」與補齊正確 EDA 專詞：VP 橋接 Emulator 跑 RTL IP 在 Synopsys/Cadence/Siemens 業界固定稱 `Hybrid Emulation`，不宜籠統稱「混合平台」 |
| `ch02_s03` | `REVISE` | `SUGGESTION` | `調整匯流排寬度與暫存器位址時` | `調整匯流排寬度與暫存器配置（Register Map）時` | 對應 `register maps`，台灣多稱 `Register Map` 或「暫存器配置」 |
| `ch02_s03` | `REVISE` | `SUGGESTION` | `光是搭出第一版……就立刻對不上號` | `光是建出第一版……就立刻對不起來`（或 `互相脫節`） | 「搭出」、「對不上號」皆偏大陸口語 |
| `ch02_s04` | `REVISE` | `SUGGESTION` | `確定式 RTL……前端探索` | `確定性（Deterministic）RTL……前段設計探索` | 「確定性」與「前段設計」符合台灣 IC 界標準用語 |
| `ch03_s01` | `REVISE` | `ERROR` | `在傳統串行流程裡` | `在傳統循序流程裡` | 「串行」為大陸用語，流程應稱「循序」 |
| `ch03_s01` | `REVISE` | `ERROR` | `系統規格書與記憶體映射表` | `系統規格書與記憶體對應表（Memory Map）` | 「映射」為大陸用語，台灣稱「對應／Memory Map」 |
| `ch03_s01` | `REVISE` | `SUGGESTION` | `協助搭建虛擬平台` | `協助建置虛擬平台` | 避免大陸動詞「搭建」 |
| `ch03_s02` | `REVISE` | `SUGGESTION` | `初期韌體與開機載入程式` | `初期韌體與 Bootloader 開機程式` | 「開機載入程式」為直譯詞，直接用 `Bootloader` 更道地 |
| `ch03_s03` | `PASS` | — | — | — | 用詞精準流暢 |
| `ch03_s04` | `PASS` | — | — | — | 用詞精準流暢 |
| `ch03_s05` | `REVISE` | `ERROR` | `從第一天到流片前夕毫無規格漂移` | `從第一天到投片（Tape-Out）前夕毫無規格偏移` | 禁止「流片」；「偏移」較「漂移」自然 |
| `ch04_s01` | `REVISE` | `ERROR` | `放上 AI 輔助建立的虛擬平台運行時` | `放上 AI 輔助建立的虛擬平台執行時` | 台灣程式語境不用「運行」，應改「執行」 |
| `ch04_s01` | `REVISE` | `ERROR` | `如果等到流片回來才發現` | `如果等到晶片投片回來才發現` | 禁止「流片」 |
| `ch04_s01` | `REVISE` | `WARN` | `數千萬美元光罩重開` | `數千萬美元重開光罩`（或 `光罩改版`） | 調整為自然台灣口語 |
| `ch04_s02` | `REVISE` | `SUGGESTION` | `大幅往左推……才加安全啟動` | `大幅提前（Shift-Left）……才加上 Secure Boot`（或 `安全開機`） | 「安全啟動」偏陸式；「往左推」補充 `Shift-Left` 或直說「提前」 |
| `ch04_s03` | `REVISE` | `ERROR` | `不可竄改的 Boot ROM……無法偷讀或篡改` | `不可竄改的 Boot ROM……無法偷讀或竄改` | 同幕內「竄改」與「篡改」混寫，應統一為「竄改」 |
| `ch04_s04` | `REVISE` | `SUGGESTION` | `逐條指令鎖步比對下，映像……負向錯誤測試` | `逐條指令進行 Lockstep 同步比對下，映像檔……負向測試（Negative Test）` | `Lockstep` 與「映像檔」、「負向測試」更符合台灣 DV 實務用語 |
| `ch05_s01` | `PASS` | — | — | — | 本幕無陸式用語且極自然 |
| `ch05_s02` | `REVISE` | `SUGGESTION` | `生成管線……「確定式 LLM RTL 生成」……規範化中間表示、微架構約束……回歸` | `生成流程……「確定性 LLM RTL 生成」……標準化中間表示（Canonical IR）、微架構限制條件……回歸測試` | 去除直譯腔與陸式「約束／規範化」，並統一「確定性」 |
| `ch05_s03` | `REVISE` | `WARN/ERROR` | `形式等價` | `等價性檢查（LEC）` | 台灣驗證／簽核團隊固定稱「等價性檢查」或 `LEC` |
| `ch05_s03` | `REVISE` | `SUGGESTION` | `去相關把關……閉環自動修正` | `獨立交叉把關（De-correlation）……自動修正迴圈` | 「閉環」偏大陸商業／技術流行詞，台灣慣用「修正迴圈／閉迴路」 |
| `ch05_s04` | `REVISE` | `ERROR` | `輕量高並行的開源 EDA 工具鏈` | `輕量、高平行度的開源 EDA 工具鏈` | 禁止大陸詞「並行」，應改為「平行」並與前句一致 |
| `ch05_s04` | `REVISE` | `SUGGESTION` | `客製化專案專屬的特化功能` | `客製化專案專屬的進階檢查功能` | 「特化功能」偏非標準簡稱 |
| `ch06_s01` | `REVISE` | `SUGGESTION` | `薄轉接器，上面的序列` | `精簡的 Adapter 轉接層，上層的 Sequence` | 台灣 DV 工程師討論 UVM 直稱 `Sequence` 與 `Adapter` |
| `ch06_s02` | `REVISE` | `ERROR` | `往往不是明顯的不定態` | `往往不是明顯的未知態（X-state）` | 「不定態」為大陸用語，台灣稱「未知態」或 `X-state` |
| `ch06_s02` | `REVISE` | `SUGGESTION` | `須翻幾百頁規格書` | `往往得翻好幾百頁規格書` | 提升口語流暢度 |
| `ch06_s03` | `REVISE` | `ERROR` | `沒等握手完成` | `沒等交握（Handshake）完成` | 協定層禁止「握手」，台灣固定稱「交握」 |
| `ch06_s03` | `REVISE` | `ERROR` | `讓該遮罩的中斷照樣闖關` | `讓該被遮蔽的中斷照樣闖關` | 動作／狀態詞應為「遮蔽（Masked）」 |
| `ch06_s03` | `REVISE` | `SUGGESTION` | `AI 一秒標紅違規波形` | `AI 一秒反紅標示違規波形` | 「標紅」為大陸用語，改「反紅標示」 |
| `ch06_s04` | `PASS` | — | — | — | 用詞道地自然 |
| `ch07_s01` | `REVISE` | `ERROR` | `公有雲端模型……本地部署的 LLM` | `公有雲模型……地端部署（On-Premise）的 LLM` | 「本地部署」為大陸用語，應改「地端部署」；「公有雲」比「公有雲端」簡潔道地 |
| `ch07_s01` | `REVISE` | `SUGGESTION` | `工程經驗積累而成` | `工程經驗累積而成` | 台灣慣用「累積」 |
| `ch07_s02` | `REVISE` | `ERROR` | `多物理數位孿生` | `多物理場（Multi-Physics）數位分身` | 「數位孿生」為大陸用語；台灣標準譯名為「數位分身」＋「多物理場」 |
| `ch07_s02` | `REVISE` | `SUGGESTION` | `確定式生成……這根脊椎立起來` | `確定性生成……這套核心骨幹建立起來` | 統一「確定性」且讓隱喻更貼合技術簡報 |
| `ch07_s03` | `REVISE` | `ERROR` | `高重複性卻耗時的機械工程` | `高重複性卻耗時的機械式工作`（或 `例行性苦工`） | 原文為 `mechanical grind`，譯為「機械工程」在半導體影片易誤會成 Mechanical Engineering（機構工程） |
| `ch07_s04` | `PASS` | — | — | — | 收尾自然流暢 |

---

## 三、Part B｜英文版（美國矽谷半導體／EDA 工程用語）逐幕修訂建議

### B1. 片名與章節標題（`meta.title_en` & `chapters[].title_en`）

| 位置 | 判定 | 等級 | 原文片段 | 建議美式寫法 | 原因說明 |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `meta.title_en` | `PASS` | — | — | — | 道地、簡潔且有架構演講張力 |
| `ch1.title_en` | `PASS` | — | — | — | — |
| `ch2.title_en` | `REVISE` | `SUGGESTION` | `The Four Chip Doubles & The Spec-Churn Trap` | `The Four "Chip Doubles" & The Spec-Churn Trap`（或 `The Four Pre-Silicon Platforms & The Spec-Churn Trap`） | `Chip Doubles` 非正式 EDA 術語，標題宜加引號或改用標準詞 |
| `ch3.title_en` | `PASS` | — | — | — | — |
| `ch4.title_en` | `PASS` | — | — | — | — |
| `ch5.title_en` | `PASS` | — | — | — | — |
| `ch6.title_en` | `PASS` | — | — | — | — |
| `ch7.title_en` | `PASS` | — | — | — | — |

### B2. 全 28 幕英文旁白與畫面字卡（`narration_en`、`on_screen_title`、`on_screen_bullets`）

| 幕次．欄位 | 判定 | 等級 | 原文片段 | 建議美式寫法 | 技術原因 |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `ch01_s01.on_screen_bullets[0]` | `REVISE` | `SUGGESTION` | `Silicon Arrives from Foundry -> Boots OS in Hours` | `Silicon Returns from Fab -> Boots OS in Hours` | 美式工程語境取回實體晶片慣稱 `fab` |
| `ch01_s01.narration_en` | `REVISE` | `ERROR` | `mounts onto a test board` | `is mounted onto a bring-up board`（或 `is socketed on an evaluation board (EVB)`） | 晶片是被動安裝於載板，且業界稱 `bring-up board` / `EVB` |
| `ch01_s01.narration_en` | `REVISE` | `ERROR` | `mount a full Linux kernel` | `boot a full Linux kernel` | **嚴重技術誤用**：kernel 是 `boot`，rootfs 才是 `mount` |
| `ch01_s01.narration_en` | `REVISE` | `SUGGESTION` | `returns from the foundry ... boot the firmware` | `returns from the fab ... run early firmware` | 更符合矽谷 bring-up 實驗室實際口吻 |
| `ch01_s02.on_screen_bullets[0..1]` | `REVISE` | `SUGGESTION` | `(Digital Twin)` / `5. Physical / Foundry` | `(Virtual Platform)` / `5. Physical Design / Fab` | `Digital Twin` 留待 Ch 7 系統級多物理再登場；`Physical Design / Fab` 命名完整 |
| `ch01_s02.narration_en` | `REVISE` | `SUGGESTION` | `physical layout, foundry fabrication ... stand-ins—chip doubles—` | `physical design, silicon fabrication ... stand-ins—what we might call "chip doubles"—` | `physical design` 對應數位 APR；首次引入比喻須明確標記 |
| `ch01_s03.on_screen_bullets[0]` | `REVISE` | `SUGGESTION` | `Edit Code + Days of Verification` | `Edit RTL + Days of Re-Verification` | 半導體修正應指明 `RTL` |
| `ch01_s03.narration_en` | `REVISE` | `SUGGESTION` | `fix a few lines of code ... after silicon comes back` | `fix a few lines of RTL or firmware ... after silicon returns from the fab` | 避免 `silicon back` 略語並精確點出 RTL/FW |
| `ch02_s01.on_screen_title` | `REVISE` | `SUGGESTION` | `The Four Chip Doubles` | `The Four "Chip Doubles"`（或 `Four Stand-In Platforms`） | 避免把比喻當成正式工業名詞 |
| `ch02_s01.narration_en` | `REVISE` | `ERROR` | `executing actual hardware code on servers` | `simulating actual RTL code on compute servers` | 資深工程師不會稱 RTL 為 `hardware code` |
| `ch02_s01.narration_en` | `REVISE` | `SUGGESTION` | `Fast Models-based Arm FVP` | `Arm FVP built on Fast Models` | 唸起來較自然順暢 |
| `ch02_s02.on_screen_bullets[0]` | `REVISE` | `ERROR` | `Lacks Cycle Timing & RTL Bugs` | `No Cycle Timing or RTL Visibility`（或 `Lacks Cycle Accuracy & RTL Bug Visibility`） | 原句字面語意反轉成「沒有 RTL bug（優點）」 |
| `ch02_s02.narration_en` | `REVISE` | `ERROR` | `hundreds of thousands of minutes` | `weeks or even months of wall-clock time` | 直譯腔；美國工程師講全晶片 RTL 開機時間會說 `weeks or months` |
| `ch02_s02.on_screen_bullets[3]` | `REVISE` | `ERROR` | `Hybrid Platform: 10x+ Faster via Manual CPU/IP Partitioning` | `Hybrid Emulation: 10x+ Faster via Manual CPU/IP Partitioning` | 業界（Synopsys / Cadence / Siemens）固定稱虛擬 CPU 橋接硬體模擬器為 `Hybrid Emulation`，不能籠統寫 `Hybrid Platform` |
| `ch02_s02.narration_en` | `REVISE` | `ERROR` | `Even hybrid platforms—running proven CPUs virtually while putting new IPs in an emulator for over ten-x speedups—still require heavy manual engineering.` | `Even hybrid emulation—running proven CPUs on a virtual platform while mapping new IPs onto an emulator, delivering 10x+ speedups—still requires heavy manual engineering.` | 同時修正 `hybrid platforms` → `hybrid emulation`、`for over ten-x speedups` → `delivering 10x+ speedups` 並補齊精確架構動詞 |
| `ch02_s02.narration_en` | `REVISE` | `SUGGESTION` | `bit-for-bit ... circuit partitioning` | `cycle-for-cycle ... multi-FPGA RTL partitioning` | RTL 核心優勢是 `cycle-for-cycle`；FPGA 切分稱 `RTL/design partitioning` |
| `ch02_s03.on_screen_bullets[1]` | `REVISE` | `ERROR` | `FW & Driver Drift Out of Sync` | `FW & Drivers Drift Out of Sync` | 複數形態一致化 |
| `ch02_s03.narration_en` | `REVISE` | `SUGGESTION` | `write SystemC virtual platforms` | `build SystemC / TLM-2.0 virtual prototypes` | 交替使用 `virtual prototype` 降低重複感 |
| `ch02_s04.narration_en` | `REVISE` | `SUGGESTION` | `synchronized chip doubles` | `synchronized pre-silicon models` | 由 Ch 2 尾聲過渡至 Ch 3 應回歸正式術語 |
| `ch03_s01.on_screen_title` | `REVISE` | `SUGGESTION` | `Serial Relay vs. LLM Parallel Launch` | `Serial Handoff vs. LLM Parallel Launch` | `Serial Relay` 為中式「接力」直譯 |
| `ch03_s01.on_screen_bullets[1]` | `REVISE` | `SUGGESTION` | `FW + Driver Together` | `FW + Drivers Together` | 複數形態一致化 |
| `ch03_s01.narration_en` | `REVISE` | `SUGGESTION` | `let us look at ... RTL stays unfrozen ... ignites directly` | `let's look at ... before RTL freezes ... kicks off directly` | 改善口語收縮與去除「點火」直譯 |
| `ch03_s02` | `PASS` | — | — | — | 全場用詞道地精準 |
| `ch03_s03.narration_en` | `REVISE` | `SUGGESTION` | `AI-constructed SystemC virtual platform` | `AI-constructed TLM-2.0 virtual prototype` | 與字卡對齊並適度變換術語 |
| `ch03_s04.on_screen_bullets[1]` | `REVISE` | `SUGGESTION` | `Size SRAM, FIFOs & NoC Bandwidth by Data` | `Size SRAM, FIFOs & NoC Bandwidth with Empirical Data` | 去除中式精簡 `by Data` |
| `ch03_s04.narration_en` | `REVISE` | `ERROR` | `128 kilobytes of SRAM ... Architecture Design Space Exploration` | `128 KB of SRAM ... architectural design space exploration (DSE)` | 字幕保留單位簡寫 `128 KB`（念法歸發音表），補上 `(DSE)` 呼應標題 |
| `ch03_s05.narration_en` | `REVISE` | `SUGGESTION` | `across all chip stand-ins` | `across every pre-silicon platform` | Ch 3 後回歸正式工程用語 |
| `ch04_s01` | `PASS` | — | — | — | 節奏與用詞極佳 |
| `ch04_s02.narration_en` | `REVISE` | `SUGGESTION` | `secure boot` / `Secure Boot`；`pre-silicon platform` | 統一大小寫為 `Secure Boot` 與 `Pre-Silicon platform` | 保持全片專有名詞大小寫一致 |
| `ch04_s03.narration_en` | `REVISE` | `ERROR` | `zero-to-one OTP controller` | `0-to-1 OTP controller` | 與字卡 `0->1` 對齊保留技術數字格式 |
| `ch04_s03.narration_en` | `REVISE` | `SUGGESTION` | `Upon pass, ... lock Boot ROM to read-execute` | `Once verification passes, ... lock Boot ROM as read-execute only` | 句型更完整自然並明確「唯讀執行」 |
| `ch04_s04.narration_en` | `REVISE` | `ERROR` | `zero payload instructions ever retired` | `zero payload instructions retired` | 處理器驗證標準講法不加冗贅 `ever` |
| `ch04_s04.narration_en` | `REVISE` | `SUGGESTION` | `deliberately dropping the PMP lock bit` | `deliberately omitting the PMP lock bit`（或 `clearing the PMP L-bit`） | 暫存器控制位元不用 `drop` 動詞 |
| `ch05_s01` | `PASS` | — | — | — | 非常道地 |
| `ch05_s02.on_screen_bullets[0]` & `narration_en` | `REVISE` | `SUGGESTION` | `Bit-Identical RTL Output` / `at the root` | `Byte-Identical RTL Output` / `at its source` | Verilog 原始碼檔案一致性稱 `byte-for-byte` / `byte-identical` |
| `ch05_s03` | `PASS` | — | — | — | 符合矽谷 DV/CAD 主管級水準 |
| `ch05_s04.narration_en` | `REVISE` | `SUGGESTION` | `open-source EDA tools ... clean netlist sign-off` | `open-source and extensible EDA tools ... a clean sign-off netlist` | 強調可擴充性並使用標準詞序 `sign-off netlist` |
| `ch06_s01.on_screen_title` | `REVISE` | `ERROR` | `One Testbench Across Every Chip Double` | `One Testbench Across Every Pre-Silicon Platform` | Ch 6 標題不可繼續使用非標準比喻 `Chip Double` |
| `ch06_s02.on_screen_bullets[2]` & `narration_en` | `REVISE` | `SUGGESTION` | `Massive Dumps` / `stays clean zero or one` | `Massive Waveform Dumps` / `stays at a clean zero or one` | 補齊 `Waveform` 避免歧義並補足冠詞介系詞 |
| `ch06_s03.on_screen_bullets[1]` & `narration_en` | `REVISE` | `ERROR` | `Reset Drops ARVALID` / `drops an active read ... breaks spec` | `Reset Deasserts ARVALID` / `deasserts ARVALID before ARREADY ... violates the protocol spec` | 描述 AXI4 訊號必須用 **`deassert`**，協定檢查用 `violates` |
| `ch06_s03.narration_en` | `REVISE` | `SUGGESTION` | `max seven overflows to zero` | `its max value of seven overflows to zero` | 補充量詞讓口語更清楚 |
| `ch06_s04.on_screen_bullets[2]` & `narration_en` | `REVISE` | `SUGGESTION` | `Gate Activity` / `VP Debug Platform` / `dropped a handshake cycle, root cause` | `Bus & Signal Activity` / `VP debug platform` / `missed a handshake cycle, the root cause` | VP Co-Debug 尚未進入閘級網表（`Gate Activity`）；`missed` 與冠詞更順暢 |
| `ch07_s01` | `PASS` | — | — | — | 邏輯清晰（備註：字卡 `On-Premise` 若改為 `On-Premises` 更符合美式嚴格拼寫） |
| `ch07_s02.narration_en` | `REVISE` | `SUGGESTION` | `Once this spine` | `Once this backbone` | `spine` 屬中文「脊椎」直譯，`backbone` 才是系統架構標準用詞 |
| `ch07_s03` | `PASS` | — | — | — | 極具感染力且道地 |
| `ch07_s04.narration_en` | `REVISE` | `SUGGESTION` | `far more complex and far more secure systems` | `far more complex, safer, and more secure systems` | 與字卡 `Safer System Integration` 及前文 FuSa 呼應（區分 `Safety` 與 `Security`） |

---

## 四、Part C｜已套用修訂與後續重產清單

本報告所列修訂**已套用完成**至 `scripts/script.json`、`docs/bilingual-script.md`、`scripts/zh_pronunciation.json` 與 `V2Chapter02Scenes.tsx` / `V2EnChapter02Scenes.tsx`（`Hybrid Emulation`），並已通過：
- `python3 scripts/validate_script.py`（0 禁詞、全 28 幕中英時長比例 `<= 1.35x`）
- `python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py --script scripts/script.json`（`0 ERROR(s)`，僅餘 Ch 1–2 刻意保留科普引導比喻之 3 筆 `EN007` WARN）
- `python3 .agents/skills/audio-readout-qa-skill/scripts/check_overrides.py --mode collisions`（`0 script collisions`）
- `python3 .agents/skills/video-storyboard-render-qa-skill/scripts/verify_video_assets.py`（通過）

後續若需重製成片與字幕，請依序執行：
1. **同步其餘 Remotion 畫面字卡（視需要）**：檢查 `V2Chapter*.tsx` / `V2EnChapter*.tsx` 中其餘舊版字樣（例如 `ch02_s02` `Lacks Cycle Timing & RTL Bugs`、`ch06_s01` `Chip Double`、`ch06_s03` 註解）。
2. **重產音訊與實聽 QA（`audio-readout-qa-skill`）**：執行 `build_audio.py` 重產變動幕次之 `*_zh.mp3` / `*_en.mp3` 與最新 `timeline.json` / `.srt`，並針對新詞（`EVB`、`Bootloader`、`LEC`、`X-state`、`Hybrid Emulation`、`Lockstep`、`10x`、`128 KB`、`0-to-1`）做實聽驗收。
3. **重算與封裝（`video-storyboard-render-qa-skill`）**：執行 `tsc --noEmit`、分場景 GPU ANGLE 算圖與 `mux_video.py` 封裝，最後以 `check_wording.py --zh-srt ... --en-srt ...` 與 `check_overrides.py --mode srt ...` 複驗。
