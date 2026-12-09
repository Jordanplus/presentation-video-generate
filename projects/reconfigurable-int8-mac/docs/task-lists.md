# 可追蹤任務清單（Task Lists）— `reconfigurable-int8-mac` 雙集系列

> 每個任務皆標註相依性、產出物與完成定義（DoD）。完成里程碑時須同步更新本檔核取框與專案 [README.md](../README.md)。

---

## Phase S｜規格定案與專案骨架建置（已完成）

- [x] **S-1** 建立全域工作規則 `~/.gemini/GEMINI.md` 並連結 `~/.gemini/config/GEMINI.md`（單一來源＋自動去重）。
- [x] **S-2** 完成可行性方案分析並拍板 **「上集（Ep.1）方案 A ＋ 下集（Ep.2）方案 C 同製程 Benchmark」**。
- [x] **S-3** 建立自研 IP 與 Timing Tuning 單一事實來源 [research/ip-facts.md](../research/ip-facts.md)（對齊 `NPU_INT8_16_32` PPA 與 STA 報告）。
- [x] **S-4** 產出 [project-plan.md](project-plan.md)、[task-lists.md](task-lists.md)、[toolchain.md](toolchain.md)、[docs-plan.md](docs-plan.md) 與雙集目錄骨架、同步至 [README.md](../README.md)。

---

## 上集 Ep.1｜開源 NPU 對標 ＋ IP 從零到 Timing Tuning 實戰（方案 A）

### Phase 0｜開源 NPU 實碼研究與環境整備（Gate 0）
- [x] **0-1**（依賴 S-4）於專案或共用環境建立隔離 Python `.venv` 並安裝 `edge-tts`、`google-genai`、`Pillow`（避開 Homebrew Python 3.14 PEP 668 限制）。
  - **DoD**：`.venv/bin/python -m edge_tts --version`（`7.4.2`）、`PIL 13.0.0`、`google-genai 3.8.0` 與 `generate_image.py --check-env` 皆正常執行。
- [x] **0-2**（依賴 S-3）查證 4 大開源 NPU（**NVIDIA NVDLA**、**UC Berkeley Gemmini**、**Apache TVM VTA**、**ETH Zurich PULP / XpulpNN**）之官方倉庫與論文，記錄 MAC 模組檔案路徑、資料寬度、支援精度與累加器結構。
  - **DoD**：每項對標皆具可驗證 Repo 路徑／論文 Citation，存為 [research/open-npu/sources.md](../research/open-npu/sources.md)。
- [x] **0-3**（依賴 0-2）撰寫開源 NPU INT-MAC 深度比較報告，納入學界 **Bit Fusion / BitBlade / Camus JETCAS 2019** 座標與自研 `NPU_INT8_16_32` 實測 PPA。
  - **DoD**：產出 [research/open-npu/comparison-report.md](../research/open-npu/comparison-report.md)，通過 Gate 0（所有 IP 數據 100% 吻合 `ip-facts.md`）。

### Phase 1｜Ep.1 八章雙語腳本設計與結構驗證（Gate 1）
- [x] **1-1**（依賴 0-3）複用並調整根目錄腳本範本，建置 [validate_script.py](../episodes/ep01-ip-and-timing-tuning/scripts/validate_script.py)（支援自訂專案路徑、禁用詞與中英時長比 `<= 1.35x` 檢查）。
- [x] **1-2**（依賴 1-1）撰寫 [script.json](../episodes/ep01-ip-and-timing-tuning/scripts/script.json)，涵蓋 Ch01–Ch08（8 章 28 幕，~85% 聚焦本 IP 與 Timing Tuning 演進＋Ch08 Ep.2 預告）。
  - **DoD**：執行 `validate_script.py` 通過 **Gate 1**（0 禁詞、全幕時長比 `<= 1.35x`、預估雙語成片 `18:54`），並產出 [bilingual-script.md](../episodes/ep01-ip-and-timing-tuning/docs/bilingual-script.md)；靜態 `check_wording.py` 亦達 `0 ERROR / 0 WARN`。

### Phase 2｜台美半導體與 IC 設計專業用語 QA（Gate 2）
- [x] **2-1**（依賴 1-2）執行 `.agents/skills/srt-wording-qa-skill/scripts/check_wording.py` 靜態掃描 `script.json`。
- [x] **2-2**（依賴 2-1）平行啟動唯讀 `tw-semi-wording-reviewer` 與 `us-semi-wording-reviewer`，產出 [wording-qa-report.md](../episodes/ep01-ip-and-timing-tuning/docs/wording-qa-report.md) 並修訂回驗至 **`0 ERROR`**。
  - **DoD**：`validate_script.py`（`19:02`, 0 禁詞, `<= 1.35x`）與 `check_wording.py`（`0 ERROR / 0 WARN`）雙雙通過 **Gate 2**。

### Phase 3｜破音字預審、TTS 合成與獨立實聽 QA（Gate 3）
- [x] **3-1**（依賴 2-2）定義唯讀 `zh-polyphone-reviewer` 進行破音與縮寫預審，建立 Ep.1 專屬發音覆寫字典 [zh_pronunciation.json](../episodes/ep01-ip-and-timing-tuning/scripts/zh_pronunciation.json)（120 條，含 `GHz -> giga hertz`）／[en_pronunciation.json](../episodes/ep01-ip-and-timing-tuning/scripts/en_pronunciation.json)（61 條），通過 `check_overrides.py --mode collisions`（`0 collisions`）。
- [x] **3-2**（依賴 3-1）以 `en-US-BrianMultilingualNeural` 分別合成獨立繁中版（[timeline_zh.json](../episodes/ep01-ip-and-timing-tuning/video/src/data/timeline_zh.json) `1311.93s` / `39358 frames` + `ep01_zh.m4a` + [ep01.zh.srt](../episodes/ep01-ip-and-timing-tuning/output/ep01.zh.srt)）與獨立純英版（[timeline_en.json](../episodes/ep01-ip-and-timing-tuning/video/src/data/timeline_en.json) `1113.73s` / `33412 frames` + `ep01_en.m4a` + [ep01.en.srt](../episodes/ep01-ip-and-timing-tuning/output/ep01.en.srt)）。
- [x] **3-3**（依賴 3-2）啟動 4 路唯讀 `zh-audio-qa-auditor` 逐幕實聽 `.mp3` 並迭代修音重產，全片 **28/28 幕實聽 PASS**，且重組後字幕與時間軸通過 `check_overrides.py --mode srt`（434 cues / 0 leaked）、`check_wording.py`（`0 ERROR, 0 WARN`）及 `timeline_en.json`（`0 CJK`）（**Gate 3 PASS**）。

### Phase 4｜雙後端 AI 情境插畫與關鍵工程圖表（Gate 4）
- [x] **4-1**（依賴 1-2）依 `image-gen-skill` 自動選擇可用後端（無 API Key 時採 `image-generator` subagent 交錯平行產出）完成全部 7 張 `16:9`（`1344×756`）深海藍（`#0B1020`）無字情境插畫（中英文版共用底圖），全數開圖目視確認 0 殘字錯字。
- [x] **4-2**（依賴 0-3, 1-2）設計支援中英雙語切換之程式化圖表元件（`DiagramPrimitives.tsx` ＋ `Chapter01–08Scenes.tsx`）：4 大開源 NPU MAC 比較、2×2 `INT4` 格、`-12345×6789` / `4×4 byte grid`、`spatial↔temporal` PPA 對比、**Cut A / Cut B 切刀實驗**與 **INT32 851 ps vs 803.5 ps Netlist 鑑識圖**。
- [x] **4-3**（依賴 4-1, 4-2）同步全 7 張插畫、Arvinsa Logo 與 Ep.1 專屬無字封面底圖 `thumb_bg_ep01.png` 至 `video/public/assets/`（**Gate 4 PASS**）。

### Phase 5｜Remotion 雙獨立版分鏡編譯與靜態視覺 QA（Gate 5）
- [x] **5-1**（依賴 3-3, 4-3）建置 `episodes/ep01-ip-and-timing-tuning/video/`（Remotion 4.0，實作獨立繁中 `MainVideoZh` ＋ 獨立純英 `MainVideoEn` 0 中文字串，分別鎖定 `zhCues` / `enCues` via `cueSec()`，禁用 `backdropFilter`，遵守頂部＋底部 `132px` 安全區，採 macOS `PingFang TC / Noto Sans TC / SF Mono` 字型）。
- [x] **5-2**（依賴 5-1）於 Apple M5 Metal 4 實測 Chromium `--gl=angle` ＋ `--concurrency 8`（實測算圖速度 **130+ fps**），並通過 `npx tsc --noEmit`、`verify_video_assets` 檢查與 12 張中／英雙版高潮影格 `remotion still` 開圖目視 QA（**Gate 5 PASS**）。

### Phase 6｜分場景斷點算圖與中英獨立成片封裝（Gate 6）
- [x] **6-1**（依賴 5-2）執行跨平台 POSIX/macOS 版 [render_chapters.py](../episodes/ep01-ip-and-timing-tuning/scripts/render_chapters.py)，分別完成 `MainVideoZh`（28 幕 / `39,358 frames` / `1311.933s`, `diff=0.000s`）與 `MainVideoEn`（28 幕 / `33,412 frames` / `1113.733s`, `diff=0.000s`）`--by-scene --concurrency 8 --gl angle` 算圖。
- [x] **6-2**（依賴 6-1）透過 [mux_standalone.py](../episodes/ep01-ip-and-timing-tuning/scripts/mux_standalone.py) 分別封裝獨立繁中版（[reconfigurable-int8-mac-ep01_zh.mp4](../episodes/ep01-ip-and-timing-tuning/output/youtube/reconfigurable-int8-mac-ep01_zh.mp4) / `.mkv` / `.zh.srt`）與獨立純英版（[reconfigurable-int8-mac-ep01_en.mp4](../episodes/ep01-ip-and-timing-tuning/output/youtube/reconfigurable-int8-mac-ep01_en.mp4) / `.mkv` / `.en.srt`），通過 `ffprobe` 三軌串流與 SRT 檢查（**Gate 6 PASS**）。

### Phase 7｜YouTube 雙語封面與 Ep.1 封板（Gate 7）
- [x] **7-1**（依賴 6-2）產製 Ep.1 專屬無字 3D 底圖 `thumb_bg_ep01.png` ＋ Remotion `<Still>`（`ThumbFinalZh` / `ThumbFinalEn`），目視通過 5 項紅線（零重疊、單行不換行、右下安全區淨空），並通過 `verify_thumbnail.py --langs zh en`（`1280×720`, `181.1 KB / 174.6 KB JPG`, **Gate 7 PASS**）。
- [x] **7-2**（依賴 7-1）同步更新本清單與專案 `README.md` 里程碑狀態，Ep.1 雙版本封板交付。

---

## 下集 Ep.2｜開源 NPU MAC 同製程（ASAP7）跑分大對決（方案 C，Ep.1 後啟動）

- [ ] **B0**（依賴 7-2）制定《同製程 Benchmark 公平性契約》（統一 ASAP7 RVT TT 0.7V 25C、統一 registered-to-registered I/O 邊界、統一吞吐與面積效率正規化指標）並記錄於 `benchmark/FAIRNESS.md`。
- [ ] **B1**（依賴 B0）抽取 NVDLA（CMAC core）、Gemmini（MAC PE Verilog）、VTA（GEMM MAC）、PULP/XpulpNN（dot-product MAC）之獨立 RTL 至 `benchmark/rtl-extract/`，必要時備妥 `sbt` / `firtool` 產出純 Verilog。
- [ ] **B2**（依賴 B1）以 `iverilog` 跑最小功能自測確認語意等價後，透過 `yosys 0.69` ＋ `sta`（OpenSTA）與 ASAP7 跑完統一 PPA 腳本，將數據鎖入 `benchmark/runs/` 與 `research/open-npu/asap7-benchmark.md`。
- [ ] **B3**（依賴 B2）撰寫 Ep.2 六章雙語腳本，依循相同 **QA Gates 1–5** 完成用語、TTS 實聽、PPA 象限圖表與 Remotion 分鏡開發。
- [ ] **B4**（依賴 B3）完成 Ep.2 雙語母片、純英獨立版與雙語 YouTube 封面（**Gate 6–7 PASS**）。
- [ ] **B5**（依賴 B4）串接上下集互鏈資訊與系列 `README.md` 最終總結。
