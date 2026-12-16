# 專案計畫書（Project Plan）— Reconfigurable INT8-MAC 開源對標與實戰雙集系列

## 1. 系列總體定位與雙集架構

本專案以既有可重構乘加 IP [`NPU_INT8_16_32`](/Users/mcgrady/claude/Arvinsa-skill-development-template/reconfigurable-int8-mac/NPU_INT8_16_32/README.md) 與自動化雙語製片管線為基礎，採 **「上集方案 A ＋ 下集方案 C」** 雙集連貫架構製作深度技術教學系列（延續 `1xoPcE9GjFg` 之深海藍科技圖解＋雙語口述＋硬核工程敘事風格）：

| 集數 | 專案代碼 | 對應策略 | 核心任務與定位 | 狀態 |
| :--- | :--- | :--- | :--- | :--- |
| **上集（Ep.1）** | `ep01-ip-and-timing-tuning` | **方案 A（本期主力）** | 四大開源 NPU INT-MAC **實碼架構對標** ＋ 從零打造 `NPU_INT8_16_32` ＋ **Timing Tuning 實戰演進** ＋ Oracle/Mutant 零逃逸簽核（12–16 分鐘中英雙語教學片＋純英獨立版＋雙語封面），片尾預告下集實跑對決。 | **Planning 完成，待進入 Phase 0** |
| **下集（Ep.2）** | `ep02-open-npu-asap7-benchmark` | **方案 C（下期擴充）** | 將 NVDLA / Gemmini / VTA / PULP 之 MAC 單元單獨抽出、對齊 I/O 與 pipeline 邊界後，丟入同一套 **Yosys + OpenSTA + ASAP7** 流程進行 **apples-to-apples 同製程 PPA 對決**，並產製下集影片與封面。 | **預排規劃（Ep.1 封板後啟動）** |

---

## 2. 範圍邊界（Scope Boundaries）

### In-Scope（Ep.1 本期必達）
1. 查證並讀懂 4 大開源 NPU（**NVIDIA NVDLA**、**UC Berkeley Gemmini**、**Apache TVM VTA**、**ETH Zurich PULP / XpulpNN**）之官方 MAC RTL / 微架構規格，產出附帶原始碼路徑與論文出處的架構對標報告。
2. 完整呈現自研 IP 從 `INT4` 原子格設計、混合帶號 `compose-up`、`spatial↔temporal` DSE 旋鈕，到 **STA Timing Tuning 實戰（Cell `PIPELINE`、Cut A/B、兩次推論踩坑、Flattened Netlist `all_fanin` 鑑識、`1.14 GHz` 均衡地板）** 之工程全貌。
3. 通過 **QA Gates 0–7**，分別產製**兩支完全獨立的語系成片與封面**（共用同一套 16:9 無字深海藍 AI 底圖，各自擁有原生語言畫面字卡、時間軸、配音、`.srt` 字幕與 YouTube 封面）：
   - **獨立繁體中文版（`ep01_zh`）**：`MainVideoZh`（繁中畫面標題、字卡與圖解標註，鎖定 `timeline_zh.json` / `zhCues`）＋ 繁中配音（`.zh.m4a`）＋ `.zh.srt` 字幕 ＋ 繁中封面（`1280×720` ≤ 2MB）→ `output/youtube/reconfigurable-int8-mac-ep01_zh.mp4`。
   - **獨立純英文版（`ep01_en`）**：`MainVideoEn`（純英畫面標題、字卡與圖解標註，**0 中文字串**，鎖定 `timeline_en.json` / `enCues`）＋ 純英配音（`.en.m4a`）＋ `.en.srt` 字幕 ＋ 英文封面（`1280×720` ≤ 2MB）→ `output/youtube/reconfigurable-int8-mac-ep01_en.mp4`。
   - （選配彙整母片：另可透過 `mux_video.py` 封裝雙音軌雙字幕 `.mkv` 存檔。）

### Deferred to Ep.2（下集方案 C 執行）
- 對開源 NPU 第三方 MAC RTL 進行模組抽離、Chisel/Verilog 轉譯整理、I/O register 包裝對齊與 ASAP7 合成跑分實測（存放於 `benchmark/`）。

### Out-of-Scope（嚴守邊界）
- 不修改上游 `NPU_INT8_16_32` 既有 RTL 與 PPA 驗證結果。
- 全片遵守公開技術邊界：**0 機密字詞、無 HLS**，僅保留低調之 Arvinsa 角落品牌浮水印。

---

## 3. 四大開源 NPU INT-MAC 對標維度框架

| 對標對象 | 產業／學界代表性 | 支援精度與重構粒度 | 對比本案（`NPU_INT8_16_32`）的核心切入點 |
| :--- | :--- | :--- | :--- |
| **NVIDIA NVDLA** | 工業界商用級開源 NPU 標竿 | `INT8` / `INT16` / `FP16`（CMAC + CACC 傳統多模式，無 `2×INT4` sub-word 拆分） | 工業級完整資料路徑 vs 我們「單一 `recmul8_core` 兼具 INT4 拆解與 INT16/32 物理組合」的極簡可重構路線。 |
| **UC Berkeley Gemmini** | 學界最著名 RISC-V Systolic Array 產生器（Chisel） | 標準 `INT8` 固定位寬 MAC PE 為主（搭配 WS/OS dataflow） | 陣列級產生器哲學 vs 我們在 PE 微架構層把「空間／時分復用 ＋ STA pipeline 切刀」做成參數化 DSE 旋鈕。 |
| **Apache TVM VTA** | 編譯器＋硬體全端教學與開源經典 | 固定 `INT8×INT8 → INT32` GEMM 乘加核心 | 說明為何多數全端架構選擇固定精度簡化編譯器排程，反襯多精度彈性對邊緣端 AI 模型量化（INT4/INT8 混用）的價值。 |
| **ETH Zurich PULP / XpulpNN**（輔以 Bit Fusion / BitBlade） | Sub-word 精度縮放血緣最近之開源實作 | 支援 `INT8` / `INT4` / `INT2` sub-word SIMD / dot-product 運算 | 同為 sub-word 路線，對比彼此如何處理 signed 混合帶號、guard bits / sum-together，以及向上組合 INT16/32 的能力。 |

---

## 4. Ep.1 八章影片敘事架構（預估 14–16 分鐘，28–32 幕）

> **篇幅配置原則**：全片 **~85% 篇幅聚焦於自研 `NPU_INT8_16_32` IP 從零打造與 Timing Tuning 實戰（Ch01, Ch03–Ch08）**；四大開源 NPU 對照僅作為 **Ch02 業界座標定位（~15% 篇幅）**，不喧賓奪主；同製程 ASAP7 實跑對決留待 **Ep.2** 獨立展開。

| 章節 | 標題與核心主軸 | 關鍵技術內容與視覺亮點 |
| :--- | :--- | :--- |
| **Ch01** | **為什麼 NPU 需要可重構 INT-MAC？** | 從現代 AI 推論對 `INT4 / INT8 / INT16 / INT32` 的矛盾需求破題，引出單顆硬體如何一魚四吃。 |
| **Ch02** | **四大著名開源 NPU INT-MAC 實碼橫評（~15% 座標定位）** | 用 2 分鐘拆解 NVDLA、Gemmini、VTA、PULP-XpulpNN 的 MAC 構造差異與取捨，精準定位本案位置。 |
| **Ch03** | **頭牌 INT8、骨子 INT4：從需求反推原子格** | 揭露為何要乾淨拆 `2×INT4` 就必須內部 2×2 INT4-tiled；展示 Camus Sum-Together 家族選型。 |
| **Ch04** | **Compose-up 數學與最難的混合帶號** | `-12345×6789` 手算展開、`4×4` byte grid、cross-term 四種帶號與 mode-dependent `cst_sign_ext`。 |
| **Ch05** | **Spatial ↔ Temporal DSE 與 Carry-Save 初步提速** | 不在設計期寫死面積或速度：`temporal_cs`（INT32 `+40%`）與 `spatial_csa`（INT32 `+36%`、功耗減半）實測折衷。 |
| **Ch06** | **Timing Tuning 實戰（上）：`PIPELINE` 參數與 Cut A/B 精準切刀** | `reconfig_mul8` 因純組合 cell 掉速 `49%`（`1.93→0.99 GHz`）靠 `PIPELINE=1` 救回 `1.81 GHz`；INT16（cell-bound, Cut A+B → `1.76 GHz`）vs INT32（tree-bound, Cut B → `1.14 GHz`）切錯刀反變慢實證。 |
| **Ch07** | **Timing Tuning 實戰（下）：兩次誤判、網表鑑識與 `1.14 GHz` 均衡地板** | **全片高潮**：`stages=3`（`917 ps`）與 CPA-split 兩次猜錯；OpenSTA 對 flatten `_NNN_` 網表靠 `driving p_o` + `all_fanin` 抓出真相（CPA `803.5 ps`、Cell `851 ps` 三段均衡地板）與 **STA-first 原則**。 |
| **Ch08** | **Oracle + Mutant 零逃逸簽核與 Ep.2 對決預告** | pure-Python golden + mutant gate 0 逃逸、standalone `regen.sh` 閉包，預告下集 Ep.2 同製程 ASAP7 實跑對決。 |

---

## 5. Ep.2 規劃大綱（下集同製程 Benchmark 藍圖）

1. **公平性基準規範（Fairness Contract）**：
   - 統一製程庫與工具鏈：ASAP7 RVT TT 0.7V 25C（`yosys 0.69` + `OpenSTA`）。
   - 統一邊界條件：所有受測 MAC 外層包覆同級 input/output registers（registered-to-registered），並清楚標註各自 pipeline depth（latency 與 II）。
   - 統一正規化指標：面積（µm²）、Fmax（GHz）、吞吐（Gop/s）、面積效率（Gop/s/µm²）與能效（Gop/s/mW），對多精度 MAC 另列 `INT8` 與 `INT4` 模式換算值。
2. **RTL 抽取與等價驗證**：依 NVDLA / Gemmini / VTA / PULP 各別抽取單顆 MAC／dot-product unit，補上 minimal self-check testbench（Icarus Verilog）確認功能語意正確後再跑 PPA。
3. **預計 6 章架構**：公平規則制定 → RTL 抽取踩坑實錄 → 同製程面積與頻率榜單 → 能效與精度彈性象限圖 → 架構優劣深層歸因 → 給自研 IP 下一代的改進清單。

---

## 6. 品質驗收閘門（QA Gates 0–7）

| Gate | 階段 | 核心檢核工具／角色 | 放行標準（Exit Criteria） |
| :---: | :--- | :--- | :--- |
| **Gate 0** | 開源對標研究 | 人工實碼查證 ＋ `ip-facts.md` 交叉核對 | 4 大開源 NPU 皆附官方 repo 路徑或論文出處；全數 IP/STA 數據與 `ip-facts.md` 100% 一致。 |
| **Gate 1** | 腳本設計 | `validate_script.py` | 0 機密／禁用詞；全幕中英預估時長比 `<= 1.35x`；場次 ID 唯一且完整。 |
| **Gate 2** | 用語審查 | `check_wording.py` ＋ 雙語唯讀 Subagent | 台灣 `zh-TW` / 美國 `en-US` 半導體術語通過，`0 ERROR`。 |
| **Gate 3** | 配音與字幕 | `check_overrides.py` ＋ 唯讀實聽稽核員 | 0 覆寫碰撞；全數 `.mp3` 實聽 PASS；`.srt` 0 替換詞外洩且時間軸單調。 |
| **Gate 4** | 視覺素材 | `generate_image.py --check-env` ＋ 目視檢查 | 16:9 深海藍分鏡圖 0 殘字錯字；自製 SVG/圖表數據與 `ip-facts.md` 一致；雙邊目錄同步。 |
| **Gate 5** | 分鏡編譯 | `npx tsc --noEmit` ＋ `verify_video_assets.py` ＋ `remotion still` | 0 TS 錯誤；0 TSX 守護違規；高潮影格（含 Ch06–07 時序圖）開圖無遮擋。 |
| **Gate 6** | 算圖封裝 | `render_chapters.py` ＋ `ffprobe` ＋ `check_overrides.py` | 逐段畫格正確；MKV/MP4 5 串流與時長一致；純英版 0 中文字串。 |
| **Gate 7** | YouTube 封面 | 5 項紅線開圖覆驗 ＋ `verify_thumbnail.py` | `1280×720`、合法簽章、`<= 2MB`、右下角片長安全區淨空。 |

---

## 7. 里程碑與風險對策

### 里程碑（Milestones）
- **M-S（已完成）**：建立專案計畫、任務清單、工具鏈文件、文件地圖與目錄骨幹。
- **Ep.1 V1 M0–M7（已完成）**：完成初版雙語成片與封面交付。
- **Ep.1 V2 教學旗艦改版（Option C，進行中）**：以「**AI 如何改變我們設計 IP 與選用 IP（AI-Driven DSE）**」重塑全片教學主線，嚴格區分 Runtime vs. 實例化期重構邊界、全面替換為 IC 設計地道驗證術語、補齊 6 大核心 Remotion 硬體架構動畫／Cut 切刀圖、修正 `收斂`/`GHz` 發音並採兩段式交付：
  - **Phase 1（腳本＋新架構圖靜態影格審查）**：更新 `ip-facts.md`／`comparison-report.md`／`script.json` 通過 Gate 1–2，完成 6 組硬體架構圖元件並輸出 `remotion still` 預覽圖呈交審核（**於此暫停確認**）。
  - **Phase 2（使用者核准後量產）**：執行新版中／英 TTS 合成、MP3 實聽 QA、全片分場景算圖封裝與封面定案。
- **Ep.2 B0–B5**：Ep.1 V2 封板後啟動，依序完成公平基準規格（B0）→ 開源 MAC 抽離與驗證（B1–B2）→ ASAP7 實跑報告（B3）→ Ep.2 製片與封裝（B4–B5）。

### 核心風險與對策
| 風險項目 | 影響 | 預防與緩解對策 |
| :--- | :--- | :--- |
| **Yosys 0.66 vs 0.69 數字口徑混亂** | 觀眾或審稿抓出 `1.76` 與 `1.95 GHz`、舊版功耗落差 | 鎖定 `research/ip-facts.md` 為主口徑（0.69 + 2026-09-29 修正），講到 `1.95 GHz`/`486 ps` 時在旁白與圖註明確交代 `abc` mapping 差異。 |
| **macOS Apple M5 vs 原 Windows/NV GPU 算圖移植差異** | 原 `render_chapters.py` 寫死 `npx.cmd`、`powershell`、`taskkill`，且 Windows 系統字型與 Direct3D ANGLE 行為不同（註：整套管線無 CUDA/NVENC 相依） | Ep.1 Phase 5–6 改寫為跨平台 `render_chapters.py`（`npx` + `start_new_session=True` + `os.killpg`）、將字型直接打包至 `video/public/fonts/`，並於 Phase 5 先行以 `remotion still` 實測鎖定 Metal 4 `--gl=angle`（或 `swangle`）與最佳併發數。 |
| **Edge TTS `zh-TW-YunJheNeural` 節點異常** | 台灣男聲節點已知回傳 `1006` 錯誤 | 沿用已實測穩定之 `en-US-BrianMultilingualNeural` 1A 同人聲方案搭配發音覆寫與無損還原字典。 |
| **AI 生圖未設 API Key 與殘字問題** | 無法直接呼叫 Nano Banana 3 API 或圖片出現亂碼字 | 依 `image-gen-skill` 自動降級使用 Antigravity `image-generator` subagent；所有技術數字與公式改由 Remotion / SVG 程式化渲染，底圖保持純無字情境。 |
