# 目前進度與狀態（Status）

**最後更新**：2026-12-06  
**目前階段**：V2.1 修訂版全片（7 章節、28 幕、63+ 子鏡位）已完成局部音畫重算、雙層 QA 閉環與雙軌封裝驗收（`output/ai-driven-chip-design.mkv` / `.mp4`）

## 1. 進度清單

| 階段 | 工作項目 | 狀態 | 備註 |
| :--- | :--- | :--- | :--- |
| Phase A | 建立核心專案文件（`README`, `project-plan`, `status`, `toolchain`, `docs-plan`） | **已完成** | 全部採用繁體中文並遵循 Docs-First 原則 |
| Phase A | 導入 Arvinsa 角落識別標誌（`assets/brand/arvinsa-logo-reverse.png`） | **已完成** | 1028×280 RGBA PNG，僅作角落低調浮水印 |
| Phase A | 選定雙語同聲線 `en-US-BrianMultilingualNeural` 並建置 Edge TTS 與 ffmpeg 工具鏈 | **已完成** | 實測 `zh-TW-YunJheNeural` 雲端 1006 異常，改採 Brian 中英同人聲 |
| V2 改版 | 撰寫 7 章 28 幕 V2 雙語腳本並建立 `audio-readout-qa-skill` | **已完成** | `validate_script.py` 通過（0 禁詞）；70 條破音覆寫 0 碰撞 |
| V2 改版 | 生成並同步 16 張 PNG 場景插畫與 V2 原型成片 `output/prototype_v2_ch01_02.mkv`/`.mp4` | **已完成** | `assets/illustrations/` 與 `video/public/assets/illustrations/` 16 張完全一致 |
| Full V2 | 擴展 Ch 1–Ch 7 共 28 幕（TTS `zhCues` 時間軸鎖定）與高潮影格視覺 QA | **已完成** | `npx tsc --noEmit` 與 `verify_video_assets.py` 全數通過 |
| Full V2 | 完成全片 28 幕音訊與雙語字幕 `ai-driven-chip-design_zh/en.m4a` 及 `.srt` QA | **已完成** | 雙音軌精準 `1118.633s`；`ai-driven-chip-design.zh.srt` 321 cues 0 外洩 |
| Skill | 建立專案專屬技能 `video-storyboard-render-qa-skill` | **已完成** | 含 4 階段 SOP、Windows GPU ANGLE 踩雷清單與 `verify_video_assets.py` |
| Phase C/D | Windows GPU ANGLE 分場景算圖與雙語封裝驗收 | **已完成** | 33,559 幀（`1118.633s`）；`.mkv`／`.mp4` 皆含完整 5 條串流 |
| **V2.1 修訂** | **1A 自然連讀發音修正 ＋ 升級 `audio-readout-qa-skill`（禁止過度拆字母）** | **已完成** | 實聽定案 `SRAM`→`S Ram`、`Boot ROM`→`Boot Romm，`、`Lint`→`Lint,`、`RTOS`→`R-toss`、`QEMU`→`Q emu`、`AXI4`→`A-X-I 4`；11 幕新版中文音檔 11/11 實聽 PASS |
| **V2.1 修訂** | **2A 移除 EDA 成本段落並加入 AI × Open EDA 客製化特化功能（`ch05_s04`）** | **已完成** | 徹底刪除成本／授權費／60%–70% 說法，聚焦開源高並行、AI 客製化特化 EDA 與商用簽核分工 |
| **V2.1 修訂** | **3A-1/3A-2 以「Spec 萃取規則抓無 X 違規」取代 Trace X（Ch 6 & Ch 7）** | **已完成** | 納入 AMBA AXI4 A3.2.1（Reset 撤回 `ARVALID`）與 RISC-V PLIC 1.0.0（3-bit 門檻溢位）雙真實案例與雙 SVG 波形動畫，並完成高潮影格視覺 QA |
| **V2.1 修訂** | **R1 鎖時槽（`timeline_v2_locked.json`）7 幕增量算圖與雙軌封裝驗收** | **已完成** | 保留 21 幕快取、僅重算 7 幕並完成拼接與 `.mkv`/`.mp4` 封裝驗收 |

## 2. 已知風險與對策

1. **`zh-TW-YunJheNeural` 微軟雲端節點異常（Close Code 1006）**
   - *狀況*：以純中文短句重測 `zh-TW-YunJheNeural` 仍於 WebSocket `turn.start` 後回傳 `ConnectionClosedBeforeAudio (close code 1006)` 斷線，確認為微軟雲端該聲線節點故障（與英文混寫無關）。
   - *對策*：已擴充生成共 8 支實測可用的男聲試聽檔（含 `zh-CN-YunjianNeural`、`en-US-BrianMultilingualNeural`、`en-AU-WilliamMultilingualNeural`、`ko-KR-HyunsuMultilingualNeural` 與 `Andrew` 加速版 `rate="+18%"`，以及先前的 `Yunyang`、`Yunxi`、`Andrew` 原速版）供使用者挑選。
2. **中英雙語單節語速落差導致切換跑拍**
   - *對策*：已在 `validate_script.py` 將全數 24 幕之中英預估時長比壓低至 ≤ 1.35x；後續合成實際音檔時會再以真實秒數作為該幕動畫基準，確保雙語切換隨時同步。
3. **公開內容邊界與技術方向控管**
   - *對策*：`validate_script.py` 已內建黑名單自動掃描（包含 `HLS` 及所有投資／客戶／夥伴機密關鍵字），目前檢核為 0 命中。
