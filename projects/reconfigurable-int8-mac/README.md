# Reconfigurable INT8-MAC｜開源 NPU 對標與雙語教學雙集系列

本專案承接自研精度可重構乘加 IP [`NPU_INT8_16_32`](/Users/mcgrady/claude/Arvinsa-skill-development-template/reconfigurable-int8-mac/NPU_INT8_16_32/README.md)，並沿用 `presentation-video-generate` 經過實戰驗證之 7 階段雙語自動製片與 QA 閉環管線，以 **「上集架構對標＋從零到 Timing Tuning 實戰（方案 A）＋ 下集同製程 ASAP7 實跑對決（方案 C）」** 雙集系列呈現硬核 IC 設計工程旅程。

- **公開技術邊界**：全系列嚴守 `0 機密字詞、無 HLS`，畫面僅於角落保留低調的 Arvinsa 品牌標誌。
- **目前里程碑**：**Ep.1 V2.1 教學旗艦版（AI-Driven IP 設計綜合考量＋DRY/五維權衡架構圖＋多輪 MP3 實聽校正，Gate 0–7 全數 PASS）封板完成！** 已於 Apple M5 `--concurrency 8 --gl angle`（130+ fps）交付獨立繁體中文版（[reconfigurable-int8-mac-ep01_zh.mp4](episodes/ep01-ip-and-timing-tuning/output/youtube/reconfigurable-int8-mac-ep01_zh.mp4)，`1350.63s` / 40,519 frames）與獨立純英文版（[reconfigurable-int8-mac-ep01_en.mp4](episodes/ep01-ip-and-timing-tuning/output/youtube/reconfigurable-int8-mac-ep01_en.mp4)，`1163.40s` / 34,902 frames），含各自 `.mkv`、`.srt` 及雙語 `1280×720` YouTube 封面，可隨時啟動下集 **Ep.2（方案 C：同製程 ASAP7 開源 NPU Benchmark）**。

---

## 一、雙集系列規劃與核心亮點

| 集數 | 目錄 | 定位與策略 | 核心看點 | 狀態 |
| :--- | :--- | :--- | :--- | :--- |
| **上集（Ep.1）** | `episodes/ep01-ip-and-timing-tuning/` | **方案 A（V2.1 教學旗艦版）** | **~85% 聚焦 AI-Driven DSE、IP 五大綜合考量、DRY 圖解、從零實作與 Timing Tuning 實戰** ＋ ~15% 4 大開源 NPU（NVDLA FP16 Mantissa / Gemmini / VTA / PULP）＋ Golden Co-Sim／故障注入零漏網簽核 | **COMPLETED（V2.1 中／英雙獨立版成片 ＋ 雙語封面已交付，Gate 0–7 PASS）** |
| **下集（Ep.2）** | [episodes/ep02-open-npu-asap7-benchmark/](episodes/ep02-open-npu-asap7-benchmark/README.md) | **方案 C（下期擴充）** | 抽離 4 大開源 NPU MAC RTL，對齊 I/O 邊界後於同一套 **Yosys + OpenSTA + ASAP7** 跑分對決 | **預排規劃中** |

### Timing Tuning 實戰演進速覽（ASAP7 RVT TT 0.7V 25C, Yosys 0.69）

| 階段／對象 | 關鍵動作 | Fmax / 指標變化 | 核心工程教訓 |
| :--- | :--- | :--- | :--- |
| **共用 Cell `PIPELINE`（T1）** | `recmul8_core` 加入 `PIPELINE=1`（Cut A） | `reconfig_mul8`：`0.99 → 1.81 GHz`（救回 `-49%` 掉速） | 不複製程式碼（DRY），用參數解 timing。 |
| **Carry-Save / CSA（T2）** | `temporal_cs` / `spatial_csa` | Temporal：`INT16 +28%`、`INT32 +40%`<br>Spatial：`INT32 0.77 → 1.05 GHz`（功耗減半） | 先優化累加器與縮減樹結構。 |
| **INT16 Cut A+B（T3）** | `spatial_pipe stages=2`（Cell-bound） | `1.32 → 1.76 GHz`（`+33%` vs csa；yosys 0.66 為 `1.95 GHz`） | 只切 Cut B 反降為 `1.23 GHz`，對症下刀才有用。 |
| **INT32 Cut B（T3）** | `spatial_pipe stages=1`（Tree-bound） | `0.77 → 1.14 GHz`（`+48%` vs spatial，area 僅 `+7%`） | Cut A+B 反而膨脹至 `953.6 µm²` / `1.07 GHz`。 |
| **網表鑑識地板（T4）** | `driving p_o` + `all_fanin` 追蹤 flatten `_NNN_` | 抓出 Cell `851 ps`、CPA `803.5 ps` 三段均衡地板 | 兩次推論切錯（`stages=3 = 917 ps`）→ 確立 **STA-first 原則**。 |

> 完整 12 模組 PPA 表與口徑細節見唯一真源：[research/ip-facts.md](research/ip-facts.md)。

---

## 二、端到端雙集製片與 QA 閉環總覽

```mermaid
flowchart TD
    S["Phase S｜規劃定案<br/>(project-plan / task-lists / toolchain / SSOT)"] --> P0["Ep.1 Phase 0｜四大開源 NPU 實碼查證<br/>(+ .venv 環境整備)"]
    P0 --> G0{"Gate 0｜官方路徑/論文核實<br/>+ ip-facts.md 一致性"}
    G0 -->|PASS| P1["Phase 1–2｜8 章腳本與台美用語 QA<br/>(validate_script + srt-wording-qa-skill)"]
    P1 --> P3["Phase 3｜破音預審 + 雙語 TTS + MP3 實聽<br/>(audio-readout-qa-skill)"]
    P3 --> P4["Phase 4–5｜雙後端插畫 + SVG 圖表 + Remotion<br/>(image-gen-skill + video-storyboard-render-qa-skill)"]
    P4 --> P6["Phase 6–7｜中英雙獨立版算圖封裝 + 雙語封面<br/>(ep01_zh.mp4 + ep01_en.mp4 / .srt / 1280x720 <= 2MB)"]
    P6 --> EP2["Ep.2 Phase B0–B5｜方案 C 同製程 Benchmark<br/>(抽取 NVDLA / Gemmini / VTA / PULP 跑 ASAP7)"]
```

---

## 三、專案目錄與資料結構

```text
projects/reconfigurable-int8-mac/
├── README.md                                  # 本文件：系列總覽、工作流、工具鏈與文件索引
├── docs/                                      # 系列級規劃與規範文件
│   ├── project-plan.md                        # 雙集目標、8 章/6 章架構、QA Gates 0–7 與風險對策
│   ├── task-lists.md                          # Phase S / Ep.1 (0–7) / Ep.2 (B0–B5) 可追蹤清單
│   ├── toolchain.md                           # macOS 實測工具鏈、.venv、雙後端生圖與 EDA 環境
│   └── docs-plan.md                           # 文件地圖、SSOT 紅線與版控邊界
├── research/                                  # 事實真源與開源 NPU 研究資產（兩集共用）
│   ├── ip-facts.md                            # SSOT：自研 IP 架構、12 模組 PPA 與 T1–T4 時序演進
│   └── open-npu/                              # Ep.1 Phase 0 產出：sources.md 與 comparison-report.md
├── benchmark/                                 # Ep.2（方案 C）ASAP7 同製程實跑區
│   ├── rtl-extract/                           # 抽離後對齊邊界之開源 NPU MAC RTL 與 wrapper
│   └── runs/                                  # Yosys + OpenSTA + ASAP7 腳本與實測報告
└── episodes/
    ├── ep01-ip-and-timing-tuning/             # 上集（方案 A）製片工作區
    │   ├── docs/                              # bilingual-script.md, wording-qa-report.md
    │   ├── scripts/                           # script.json, pronunciation.json, build/mux 腳本
    │   ├── assets/                            # illustrations/, diagrams/, thumbnails/
    │   ├── video/                             # Remotion 4.0 專案（MainVideo + MainVideoEn）
    │   └── output/                            # 成片 MKV/MP4、SRT 與 youtube/ 成品
    └── ep02-open-npu-asap7-benchmark/         # 下集（方案 C）藍圖與未來製片工作區
        └── README.md                          # Ep.2 啟動條件與公平性準則
```

---

## 四、工具鏈摘要（macOS 實測）與共享技能

- **本機已探測工具**：`Python 3.14.6`（將於專案 `.venv` 安裝 `edge-tts`）、`Node v25.9.0` / `npx`、`FFmpeg 8.1.2`、`Pillow 12.2.0`、`google-genai` SDK（無 API Key 時自動走 `image-generator` Subagent），以及開源 EDA 工具 `/opt/homebrew/bin/{yosys, sta, iverilog}`。
- **繼承根目錄四大 QA 技能（`../../.agents/skills/`）**：`srt-wording-qa-skill`、`audio-readout-qa-skill`、`image-gen-skill`、`video-storyboard-render-qa-skill`。

---

## 五、文件索引

- [專案計畫書（docs/project-plan.md）](docs/project-plan.md)
- [可追蹤任務清單（docs/task-lists.md）](docs/task-lists.md)
- [開發環境與工具鏈（docs/toolchain.md）](docs/toolchain.md)
- [文件規劃與 SSOT 規範（docs/docs-plan.md）](docs/docs-plan.md)
- [IP 與 Timing Tuning 事實真源（research/ip-facts.md）](research/ip-facts.md)
- [四大開源 NPU 原始碼與文獻索引（research/open-npu/sources.md）](research/open-npu/sources.md)
- [四大開源 NPU INT-MAC 對標報告（research/open-npu/comparison-report.md）](research/open-npu/comparison-report.md)
- [Ep.1 雙語口述腳本審稿版（episodes/ep01-ip-and-timing-tuning/docs/bilingual-script.md）](episodes/ep01-ip-and-timing-tuning/docs/bilingual-script.md)
- [Ep.1 台美半導體用語稽核報告（episodes/ep01-ip-and-timing-tuning/docs/wording-qa-report.md）](episodes/ep01-ip-and-timing-tuning/docs/wording-qa-report.md)
- [下集 Ep.2 同製程 Benchmark 藍圖（episodes/ep02-open-npu-asap7-benchmark/README.md）](episodes/ep02-open-npu-asap7-benchmark/README.md)
- [上游 IP 來源目錄（NPU_INT8_16_32）](/Users/mcgrady/claude/Arvinsa-skill-development-template/reconfigurable-int8-mac/NPU_INT8_16_32/README.md)
