# 專案計畫（Project Plan — V2 基礎科普＋AI Scope 升級版）

## 1. 專案目標與定位

- **核心目標**：打造一支約 **15–16 分鐘**、兼顧「零基礎科普鋪陳」與「硬核技術深度」的中英雙語教學影片（`AI-Driven Pre-Silicon & SoC Front-End Design`）。先帶觀眾從零認識鮮為人知的 **Pre-Silicon Engineer（矽前工程師）** 與傳統四大晶片替身、剖析初期架構探索「規格持續變更（Spec Churn）」的最大痛點，再完整拆解 **AI 如何從 Pre-RTL 徹底改寫整套晶片前端開發流程**。
- **對外定位（公開技術教學，選項 2）**：全篇為原創中立教學內容，引用公開業界商用平台（`Synopsys ZeBu` / `ZeBu EP` / `HAPS`、`Cadence Palladium` / `Protium`、`Siemens Veloce` / `Veloce proFPGA`、`QEMU`、`Arm Fast Models`）協助觀眾建立真實產業座標；僅於畫面右上角保留低調的 Arvinsa 品牌標誌（`assets/brand/arvinsa-logo-reverse.png`），嚴禁任何募資、財務、未公開客戶或合約機密，亦不採用 HLS 路線。
- **核心技術主張**：
  1. **從基礎認識 Pre-Silicon Engineer**：晶片還沒流片出來，軟體團隊就已提前一年開發 OS 與驅動程式；幕後功臣正是打造「晶片替身」並攔截系統 Bug 的 Pre-Silicon 工程師。
  2. **傳統四大替身與規格變更（Spec Churn）痛點**：剖析 Virtual Platform、RTL Simulation、Hardware Emulator 與 FPGA Prototyping 之間的速度／精準度／成本權衡，以及架構探索期「規格一再變動導致手工模型與軟韌體全面脫節重工」的核心瓶頸。
  3. **AI 驅動的軟體導向虛擬平台（Ch 3）**：由結構化規格（SystemRDL / IP-XACT）驅動 LLM 同步生成 SystemC VP + Golden Reference Model + FW + Driver，數週開機跑真實 OS 並以真實流量做 Architecture DSE。
  4. **超早期排雷與 Pre-Silicon TrustZone / Secure Boot（Ch 4）**：在第一行 RTL 之前抓出 SRAM 不足，並在演化中的 64-bit RISC-V CPU 上完成 OTP `0→1`、Boot ROM Ed25519、PMP L-bit 隔離與 5 大攻防鎖步驗證。
  5. **確定式 LLM RTL 生成與驗收框架（Ch 5，無 HLS）**：透過結構化契約實現「規格未變、產出一致」的確定式生成，搭配去相關 `Run → QA → Enhance` 驗收閉環與兩段式開源／商用 EDA 簽核。
  6. **AI 自動化 DV、X-Tracing 與企業級未來（Ch 6–Ch 7）**：Unified UVM 跨替身重用、AI 從時序圖萃取檢查點自動追波形與 VP 軟硬協同除錯；地端零外洩、工具／模型中立、延伸至 FuSa／Chiplet（UCIe）／數位孿生，讓工程師專注更大系統。

## 2. 影片七章節架構（28 幕）

| 章節 | 英文標題 | 中文標題 | 幕數 | 核心教學內容 |
| :--- | :--- | :--- | :---: | :--- |
| Ch 1 | Before Silicon Exists: Meet the Pre-Silicon Engineer | 晶片還沒做出來，軟體怎麼寫？認識 Pre-Silicon Engineer | 3 | Day-1 通電開機奇蹟、6 大晶片角色詳細地圖、Tape-Out 前後經濟帳 |
| Ch 2 | The Four Chip Doubles & The Spec-Churn Trap | 傳統四大「晶片替身」與規格變更噩夢 | 4 | VP / RTL Sim / Emulator（ZeBu, Palladium, Veloce）/ FPGA（ZeBu EP, HAPS, Protium, Veloce proFPGA）、速度×精準×成本矩陣、初期規格持續變更（Spec Churn）最大痛點、AI 轉折點 |
| Ch 3 | AI Breakthrough: LLM-Driven Software-First Virtual Platform | AI 破局起點：LLM 驅動的軟體導向虛擬平台 | 5 | 結構化規格（SystemRDL/IP-XACT）同步產出 VP+Ref+FW+Driver、數週 boot Linux/RTOS、真實流量 DSE、單一標尺貫穿全生命週期 |
| Ch 4 | Early Proof: Pre-RTL Rescue & Evolving-CPU Secure Boot | 超早期實戰：Pre-RTL 排雷與演化中 CPU 的安全啟動 | 4 | Pre-RTL 提前攔截 SRAM 不足、演化中 CVA6 RISC-V 建構 OTP → Ed25519 Boot ROM → PMP Lock、5 大攻防鎖步驗證與負向測試 |
| Ch 5 | Deterministic LLM RTL & The Acceptance Harness | AI 寫硬體不是抽獎：確定式 LLM RTL 與驗收框架 | 4 | 告別抽獎式 Verilog、確定式位元一致 RTL、去相關驗收閉環（Run → QA → Enhance）、兩段式開源＋商用 EDA 簽核 |
| Ch 6 | AI-Automated DV, X-Tracing & HW/SW Co-Debug | AI 終結除錯惡夢：Unified UVM 與自動追波形 | 4 | Unified UVM 跨模型/RTL/FPGA 重用、2000 次一遇的波形惡夢、規格萃取＋反向 X-Tracing、VP 軟硬協同除錯 |
| Ch 7 | Enterprise Guardrails, Scaling Up & Human Architects | 企業防線、擴展版圖與人機協作未來 | 4 | 地端零 IP 外洩與中立性、FuSa / Chiplet (UCIe) / 數位孿生、AI 副駕駛定位與「從季到週」總結 |

## 3. 技術管線與 V2 高詳細度多鏡位視覺標準

1. **單一腳本中心（`scripts/script.json`）**＋ **四大專案技能規範**：
   - `.agents/skills/srt-wording-qa-skill/`：台灣半導體／IC 設計慣用語與美國矽谷英文專業用語雙語稽核（`check_wording.py`＋唯讀審稿員閉環）。
   - `.agents/skills/audio-readout-qa-skill/`：70+ 條破音字／跨語系校正覆寫、雙層獨立審核閉環與 `check_overrides.py` 碰撞／SRT 驗收。
   - `.agents/skills/image-gen-skill/`：雙後端 AI 生圖（`google-genai` `gemini-nano-banana-3` 優先＋`image-generator` 備援）、分鏡插畫、透明元件與 YouTube 定案封面（`verify_thumbnail.py`）。
   - `.agents/skills/video-storyboard-render-qa-skill/`：TTS `zhCues` 時間軸鎖定多鏡位、插圖同步與高潮影格視覺 QA、Windows 分場景 GPU ANGLE 斷點續算與雙軌封裝驗收。
2. **V2 基礎科普插畫＋TTS Cue-Locked 63 子鏡位程式化動畫**：結合 16 張深海藍科技風格 PNG 插畫與 Remotion 精準架構圖／時序引線標註，全部文字由 React/SVG 算圖確保零亂碼。
3. **雙語同步與安全區**：每幕以真實語音取 `max(T_zh, T_en) + 緩衝`（30fps），頂部保留 `105px`（章節膠囊＋右上角 Arvinsa Logo），底部保留 `150px` 乾淨字幕安全區。
4. **交付里程碑（已全數交付並驗收完成）**：
   - **V2 Prototype Gate**：完成 Ch 1 + Ch 2 原型 `output/prototype_v2_ch01_02.mkv`/`.mp4`（7 幕、`343.400s`）與審稿腳本 `docs/bilingual-script.md`。
   - **Full Video Final Release**：完成全 7 章、28 幕、63 子鏡位（`33,559 frames @ 30fps`、`1118.633s`）完整成片 `output/ai-driven-chip-design.mkv`（`1118.655s`）與 `output/ai-driven-chip-design.mp4`（`1118.633s`），包含雙 AAC 音軌（`zho` 預設＋`eng`）與雙語 UTF-8 軟字幕（`323 cues`）。
   - **V2.2 獨立純英文版（Standalone Pure-English Edition）**：因應雙語影片改採獨立頻道分流（純中文版與純英文版各自獨立成片），保留原本 `MainVideo` 中文主版不動，另外建立緊貼英文旁白節奏 `enCues` 的獨立時間軸 `timeline_en.json`、純英文音軌／字幕與零中文字串的 `MainVideoEn` 場景群（`V2EnChapter01..07Scenes.tsx`），經高潮影格視覺 QA 與 GPU ANGLE 分場景算圖後封裝為獨立 YouTube 成片 `output/youtube/ai-driven-chip-design_en_standalone.mp4`（及 `.mkv`），並於 YouTube 與純中文版互掛跨語系連結。
