# 目前進度與狀態（Status）

**最後更新**：2026-12-09  
**目前階段**：V2.5 改版與 YouTube 汰舊換新全數完工（純繁體中文版 `https://youtu.be/__uxKyPJb88` ＋ 純英文版 `https://youtu.be/1xoPcE9GjFg`），並已產出中／英雙語高點擊率自訂封面（`output/youtube/thumbnail_zh.jpg`、`thumbnail_en.jpg`）待套用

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
| **V2.2 純英版** | **獨立純英文時間軸、單軌音訊與英文字幕管線（`build_en_standalone.py`）** | **已完成** | `timeline_en.json` 全片 `983.833s`（`29,515 frames @ 30fps`），`ai-driven-chip-design-en_en.m4a` 誤差 `0.0001s` |
| **V2.2 純英版** | **純英文 28 幕場景（`MainVideoEn`）與視覺 QA／GPU 算圖／封裝驗收** | **已完成** | 0 CJK、12 張高潮影格 QA 通過；17 分 14 秒完成 29,515 幀算圖並封裝 [ai-driven-chip-design_en_standalone.mp4](file:///C:/Users/jorda/gemini/presentation-video-generate/output/youtube/ai-driven-chip-design_en_standalone.mp4)（`983.833s`）與 `.mkv` |
| **V2.2 上架** | **純中文版＋純英文版雙獨立影片 YouTube 公開上架與刪除 `HDC5802eZ3Y`** | **已完成** | 純繁中版 `https://youtu.be/B0BUfI9m0BE`（`B0BUfI9m0BE`）與純英文版 `https://youtu.be/7lxsjCk7Chk`（`7lxsjCk7Chk`）皆已設為公開、各附對應語言字幕並於說明欄互掛連結；舊混合版 `HDC5802eZ3Y` 已永久刪除 |
| **V2.3 修訂** | **中英發音精修（`沒收到`、`資安長`、`RTOS`、`Boot ROM`）＋ 鎖時槽無損重封裝** | **已完成** | `zh_pronunciation.json`（72 條）新增 `沒收到`→`梅收到`、`資安長`→`資安掌`，改版 `RTOS`→`R-tawce`、`Boot ROM`→`Boot Rome，`；新增 `en_pronunciation.json`（`RTOS`→`R-toss`）並於 `build_audio.py`／`build_en_standalone.py` 支援英文覆寫與 `--lock-timeline`。僅重產 7 幕快取音檔並由獨立唯讀稽核員實聽 7/7 PASS；免重算畫面無損重封雙語版（`1118.633s`）、YouTube 純中版（`1118.633s`）與純英版（`983.833s`）並通過 `ffprobe`／SRT 零外洩驗收 |
| **V2.3 上架** | **YouTube 新版公開上架與刪除 V2.2 舊片（`B0BUfI9m0BE`、`7lxsjCk7Chk`）** | **已完成** | 新版純繁中版 `https://youtu.be/1HMcRS4aDuw`（`1HMcRS4aDuw`）與純英文版 `https://youtu.be/XqOBzR0m3KU`（`XqOBzR0m3KU`）皆已公開、發布對應 `.srt` 字幕並互掛連結；舊片 `B0BUfI9m0BE` 與 `7lxsjCk7Chk` 已依精準網址永久刪除 |
| **V2.4 改版** | **重寫 `ch07_s01`（開源模型＋任務切分＋驗收框架→本地 LLM 杜絕外洩）與 `ch07_s04`（方案 2 純願景結尾）** | **已完成** | 中、英雙版本同步改版（方案 A）；`zh_pronunciation.json` 新增 `著重`→`卓重` 與 `本地部署的 LLM`→`本地部署的，El, El, M`（74 條 0 碰撞）；4 支新音檔經獨立唯讀稽核員實聽 4/4 PASS；8 張高潮影格視覺 QA 通過；未改動區段無損復用＋僅重算 2 幕完成雙語母片（`1108.700s` / `33,261f`）、YouTube 純繁中版（`1108.700s`）與純英文版（`983.833s` / `29,515f`）全量 `ffprobe` 驗收（依方案 I 暫未更新 YouTube 線上影片） |
| **V2.4.1 謝幕** | **結尾 `ch07_s04` 新增置中 Arvinsa 品牌謝幕頁（方案 A2：+3s 靜音停留，中英雙版同步）** | **已完成** | `VideoFrame.tsx` 於謝幕段自動淡出右上角重複浮水印；`Ch07S04Scene` 新增 Shot C 置中展示 Arvinsa Logo、`https://www.arvinsa.ai/en` 與 `Contact Info: mcgrady.chen@arvinsa.ai`（中文版 `903f / 30.10s`，總長 `1111.700s` / `33,351f`；純英版 `898f / 29.93s`，總長 `986.833s` / `29,605f`）；4 張影格視覺 QA 與 5 支成片 `ffprobe` 驗收全過 |
| **V2.4.1 上架** | **YouTube 新版公開上架與刪除 V2.3 舊片（`1HMcRS4aDuw`、`XqOBzR0m3KU`）** | **已完成** | 新版純繁中版 `https://youtu.be/CzC2LH0UXwA`（`CzC2LH0UXwA`，`18:32`）與純英文版 `https://youtu.be/WACglQVDD3U`（`WACglQVDD3U`，`16:27`）皆已設為公開、發布對應 `.srt` 字幕、填入 Arvinsa 官網／聯絡資訊與 V2.4.1 章節時間軸並互掛連結；舊片 `1HMcRS4aDuw` 與 `XqOBzR0m3KU` 已依精準 ID 永久刪除 |
| **V2.5 修訂** | **擴充 `ch02_s01` Virtual Platform（並列 `QEMU / Synopsys VDK / Cadence Helium / Siemens PAVE360 / Arm FVP`）＋ 雙語增量算圖封裝** | **已完成** | `zh_pronunciation.json`（77 條）新增 `Synopsys VDK`、`PAVE360`、`FVP`；`en_pronunciation.json`（4 條）新增 `QEMU`、`HAPS`、`ZeBu`，0 碰撞／0 外洩；獨立唯讀稽核員實聽 `ch02_s01_zh.mp3` 與 `ch02_s01_en.mp3` 2/2 PASS；2 張 Shot 4.1 高潮影格視覺 QA 通過；無損切段＋單幕增量算圖完成 5 支成片 `ffprobe` 驗收（中文母片與 YT 純中版 `1118.300s / 33,549f`；純英版 `990.533s / 29,716f`） |
| **V2.5 上架** | **YouTube 新版公開上架與刪除 V2.4.1 舊片（`CzC2LH0UXwA`、`WACglQVDD3U`）** | **已完成** | 新版純繁中版 `https://youtu.be/__uxKyPJb88`（`__uxKyPJb88`，`18:38`）與純英文版 `https://youtu.be/1xoPcE9GjFg`（`1xoPcE9GjFg`，`16:31`）皆已設為公開、發布對應 `.srt` 字幕、更新 V2.5 章節時間軸與 Arvinsa 資訊並互掛連結；舊片 `CzC2LH0UXwA` 與 `WACglQVDD3U` 已依精準 ID 永久刪除 |
| **V2.5 封面** | **YouTube 高點擊率中／英雙語自訂封面（V1 文案圖解 × V3 3D 光橋底圖）** | **已完成** | 以 AI 無字 3D 底圖（`assets/thumbnails/thumb_bg_v3.png`）結合 Remotion `YouTubeThumbnail`（`ThumbFinalZh`／`ThumbFinalEn`）精準疊加 `Noto Sans TC` 極粗標題、`OS BOOTED` 終端、`AI 矽前引擎` 與 `Virtual Platform` 架構圖解，輸出 `1280×720` 成圖 `output/youtube/thumbnail_zh.jpg`（`240,771 bytes`）／`.png` 與 `output/youtube/thumbnail_en.jpg`（`226,639 bytes`）／`.png`，通過雙語視覺 QA（待上傳套用至 `__uxKyPJb88` 與 `1xoPcE9GjFg`） |
| **Skill** | **建立專案專屬技能 `yt-front-page-skill`（影片定案 YouTube 封面產製與 QA，已整合升級為 `image-gen-skill`）** | **已完成** | 收錄 4 階段 SOP（`SKILL.md`）、3 大風格無字 3D Prompt 範本與 Windows/Remotion 踩雷清單（`references/design-and-qa-checklist.md`）及零相依縮圖檢核腳本 `scripts/verify_thumbnail.py`（`1280×720` / `<= 2MB` 實測通過） |
| **Skill** | **新增 `srt-wording-qa-skill` ＋ 整合升級 `image-gen-skill`（Nano Banana 3 雙後端）＋ 套用台美半導體專業用語修訂** | **已完成（待重產音影）** | 建立台美半導體用語雙語 QA 技能與 `check_wording.py`；整合原 `yt-front-page-skill` 為 `image-gen-skill`（支援 `google-genai` `gemini-nano-banana-3` 優先＋`image-generator` 自動備援）；完成全 28 幕唯讀稽核報告 `docs/wording-qa-report.md` 並已依報告全面修訂 `scripts/script.json`（含 `Hybrid Emulation` 修正）、重產 `docs/bilingual-script.md`、同步 `scripts/zh_pronunciation.json`（81 條 0 碰撞）與 `V2Chapter02Scenes.tsx` / `V2EnChapter02Scenes.tsx`，通過 `validate_script.py`、`check_wording.py`（0 ERROR）與 `verify_video_assets.py`（尚未重產音訊與畫面） |
| **Skill / 簡報分流** | **新增 `presentation-deck-skill`（免算圖互動網頁簡報 HTML ＋ 原生可編輯 PPTX，中英雙語）** | **已完成** | 維持既有 Remotion 影片管線 0 改動，新增 `.agents/skills/presentation-deck-skill/`（零第三方依賴 Python stdlib）與 `scripts/slides.json`（38 頁含結構化圖解與備忘稿），產出 `output/slides/ai-driven-chip-design_zh/en.html` 與 `.pptx`，通過 `verify_deck.py`（0 錯誤、英文 0 CJK）與 `python-pptx` 跨開驗證（38 slides / 38 notes / 49 pics） |
| **簡報專案 / QA 升級** | **中山資工 20 分鐘專題演講雙語簡報（`nsysu-csie-ai-system-design`）＋ `ZH099` 零簡體字門檻與 `backdrop_image`** | **已完成** | `check_wording.py` 與 `verify_deck.py` 升級支援 `--slides` 與 `ZH099` 零簡體字攔截；簡報引擎新增全頁情境底圖 `backdrop_image`；透過 `image-generator` 產出 8 張 16:9 無字專屬插畫（`assets/slides/nsysu/`，0 殘字）；完成 16 頁雙語講稿經雙語唯讀 Subagent 審查（`0 ERROR / 0 WARN`），產出 `output/slides/nsysu-csie-ai-system-design_zh/en.html` 與 `.pptx` 通過全套驗證與 `python-pptx` 實測（16 slides / 16 notes / 32 pics） |

## 2. 已知風險與對策

1. **`zh-TW-YunJheNeural` 微軟雲端節點異常（Close Code 1006）**
   - *狀況*：以純中文短句重測 `zh-TW-YunJheNeural` 仍於 WebSocket `turn.start` 後回傳 `ConnectionClosedBeforeAudio (close code 1006)` 斷線，確認為微軟雲端該聲線節點故障（與英文混寫無關）。
   - *對策*：已擴充生成共 8 支實測可用的男聲試聽檔（含 `zh-CN-YunjianNeural`、`en-US-BrianMultilingualNeural`、`en-AU-WilliamMultilingualNeural`、`ko-KR-HyunsuMultilingualNeural` 與 `Andrew` 加速版 `rate="+18%"`，以及先前的 `Yunyang`、`Yunxi`、`Andrew` 原速版）供使用者挑選。
2. **中英雙語單節語速落差導致切換跑拍**
   - *對策*：已在 `validate_script.py` 將全數 24 幕之中英預估時長比壓低至 ≤ 1.35x；後續合成實際音檔時會再以真實秒數作為該幕動畫基準，確保雙語切換隨時同步。
3. **公開內容邊界與技術方向控管**
   - *對策*：`validate_script.py` 已內建黑名單自動掃描（包含 `HLS` 及所有投資／客戶／夥伴機密關鍵字），目前檢核為 0 命中。
