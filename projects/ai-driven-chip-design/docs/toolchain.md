# 開發環境與工具鏈（Toolchain）

## 1. 基礎執行環境（Windows 11）

- **作業系統**：Windows（PowerShell 5.1）
- **Python**：`C:\Users\jorda\AppData\Local\Programs\Python\Python312\python.exe`（Python 3.12）
- **Node.js / npm**：`v24.15.0` / `npm 11.12.1`
- **瀏覽器（供無頭渲染用）**：Remotion `chrome-headless-shell`（正式 GPU ANGLE 算圖預設 `--browser auto`，實測穩定 `~1.0 fps`）與 Microsoft Edge（`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`）

## 2. 已驗證語音與影音處理工具鏈（Phase A 實測完成）

| 工具 / 套件 | 已驗證版本 | 用途 | 安裝來源 |
| :--- | :--- | :--- | :--- |
| `edge-tts` | `7.4.2` | 免費神經網路雙語男聲旁白生成 | `python -m pip install edge-tts` |
| `ffmpeg` / `ffprobe` | `9.1-full_build-www.gyan.dev` | 音檔探測、雙音軌與雙字幕封裝（MKV / MP4） | `winget install --id Gyan.FFmpeg -e` |
| `Pillow` | `12.2.0` | 檢視品牌 Logo 與圖片解析度／透明通道 | 已內建安裝 |

### Edge TTS 男聲實測紀錄

- **最終選定聲線（`1A` 同人聲方案）**：中英雙語皆使用 `en-US-BrianMultilingualNeural`（已於 `scripts/script.json` 鎖定）。
- **台灣男聲重測結果**：`zh-TW-YunJheNeural`（純中文短句亦重測）仍於微軟雲端服務端回傳 `ConnectionClosedBeforeAudio (close code 1006, received: turn.start, response)`，確認目前服務端節點持續異常，非中英混寫所致。
- **已驗證可用之中文男聲候選（共 8 支試聽檔，皆為 `mp3, 24000 Hz`）**：
  - 第一批試聽句（較短測試句）：
    1. `zh-CN-YunyangNeural`（預設，專業穩重新聞解說風）→ `output/samples/sample_zh_yunyang.mp3`（49,968 bytes，時長 `8.328s`）
    2. `zh-CN-YunxiNeural`（活潑陽光說書風）→ `output/samples/sample_zh_yunxi.mp3`（53,280 bytes，時長 `8.880s`）
    3. `en-US-AndrewMultilingualNeural`（同聲線跨語系中文，原速 `+0%`）→ `output/samples/sample_zh_andrew_multi.mp3`（67,392 bytes，時長 `11.232s`）
  - 第二批擴充試聽句（來自 `ch01_s01` 三句技術教學文，含 `SoC`）：
    4. `zh-CN-YunjianNeural`（沉穩渾厚解說男聲）→ `output/samples/sample_zh_yunjian.mp3`（101,664 bytes，時長 `16.944s`）
    5. `en-US-BrianMultilingualNeural`（溫和對話型美式多語男聲）→ `output/samples/sample_zh_brian_multi.mp3`（106,272 bytes，時長 `17.712s`）
    6. `en-AU-WilliamMultilingualNeural`（澳洲英語多語男聲）→ `output/samples/sample_zh_william_multi.mp3`（92,880 bytes，時長 `15.480s`）
    7. `ko-KR-HyunsuMultilingualNeural`（韓語多語男聲跨講中文）→ `output/samples/sample_zh_hyunsu_multi.mp3`（103,824 bytes，時長 `17.304s`）
    8. `en-US-AndrewMultilingualNeural`（同聲線跨語系中文，語速優化 `rate="+18%"`）→ `output/samples/sample_zh_andrew_fast.mp3`（99,072 bytes，時長 `16.512s`）

## 3. 視覺生成、專案技能與封裝工具鏈

- **AI 情境插畫與封面生圖（`image-gen-skill` 雙後端）**：優先使用 `google-genai` SDK 呼叫 **Nano Banana 3（`gemini-nano-banana-3`）**（透過 `scripts/generate_image.py` 產圖，支援 16:9 深海藍分鏡圖、透明底元件與 YouTube 封面底圖）；若環境未設定 `GEMINI_API_KEY`／Vertex AI 則自動退回 Antigravity 內建 `image-generator` Subagent 產出，並同步至 `assets/illustrations/` 與 `video/public/assets/illustrations/`（目前共 16 張分鏡 PNG）。
- **程式化架構圖與動畫**：**Remotion 4.0**（React 18 + TypeScript + SVG，專案位於 `video/`），搭配 `SubShotStage.tsx` 依旁白 `zhCues` 秒數切鏡，並以 Remotion `chrome-headless-shell` 啟用 GPU ANGLE 分場景無頭算圖輸出 `1920x1080 @ 30fps` H.264 視訊。
- **音訊與字幕管線**：`scripts/build_audio.py`（Edge TTS `SentenceBoundary` + `scripts/zh_pronunciation.json` 發音修正與字幕還原層 + `ffprobe` 量測 + `ffmpeg` `adelay`/`apad` 精準 30fps 對齊＋輸出場景相對 `zhCues`）。
- **專案專屬技能（`.agents/skills/`）**：
  - `srt-wording-qa-skill`：台灣半導體／IC 設計中文用語與美國矽谷英文用語審查，含 `check_wording.py` 與雙語唯讀 Subagent 稽核。
  - `audio-readout-qa-skill`：獨立 `zh-polyphone-reviewer`（文本預審）＋ `zh-audio-qa-auditor`（MP3 實聽稽核）與 `check_overrides.py`（碰撞與 SRT 外洩驗收）。
  - `image-gen-skill`：整合 Nano Banana 3 API 與 `image-generator` 雙後端生圖、分鏡插畫、透明元件與 YouTube 封面產製／`verify_thumbnail.py` 檢核。
  - `video-storyboard-render-qa-skill`：分鏡時間軸與高潮影格視覺 QA、Windows GPU ANGLE 踩雷清單與 `verify_video_assets.py`（插圖同步＋`timeline.json`＋TSX 守護檢查）。
- **斷點續算與雙軌／獨立封裝管線**：`scripts/render_chapters.py`（支援 `--composition` / `--timeline` 切換 `MainVideo` 與 `MainVideoEn`，搭配 `--by-scene --skip-existing --browser auto --gl angle`＋每場景 `ffprobe` 檢查）、`scripts/mux_video.py`（封裝雙 AAC 音軌＋雙軟字幕 `.mkv` / `.mp4`），以及 `scripts/build_en_standalone.py`＋`scripts/mux_video_en.py`（從快取 `*_en.mp3` 與 `*_en.cues.json` 建置獨立純英文時間軸、單軌英文 MP4/MKV 與 `.en.srt`）。

## 4. 常用指令

```powershell
# 驗證腳本結構、機密字詞過濾並生成雙語審稿文件
python3 scripts/validate_script.py

# 驗證台美半導體專業用語、TTS 覆寫規則碰撞、生圖環境與場景靜態資源守護
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py --script scripts/script.json
python3 .agents/skills/audio-readout-qa-skill/scripts/check_overrides.py --mode collisions --overrides scripts/zh_pronunciation.json --script scripts/script.json
python3 .agents/skills/image-gen-skill/scripts/generate_image.py --check-env
python3 .agents/skills/video-storyboard-render-qa-skill/scripts/verify_video_assets.py

# 若於新開啟的 PowerShell 找不到 ffmpeg，先重新載入系統與使用者 PATH
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# 生成全片 28 幕雙語音軌、字幕與時間軸 timeline.json
python scripts/build_audio.py --all --tag ai-driven-chip-design --skip-existing

# Remotion 型別檢查與分場景 GPU ANGLE 算圖
cd video; npx tsc --noEmit; cd ..
python scripts/render_chapters.py --tag ai-driven-chip-design --chunks-dir output/chunks_v2_full --by-scene --skip-existing --no-bundle --browser auto --concurrency 8 --gl angle

# 封裝雙音軌＋雙字幕 .mkv 與 .mp4，並執行最終驗收
python scripts/mux_video.py --tag ai-driven-chip-design
python .agents/skills/audio-readout-qa-skill/scripts/check_overrides.py --mode srt --overrides scripts/zh_pronunciation.json --srt output/ai-driven-chip-design.zh.srt

# V2.2 獨立純英文版：建立英文時間軸／音軌／字幕、渲染 MainVideoEn 並封裝
python scripts/build_en_standalone.py
python scripts/render_chapters.py --tag ai-driven-chip-design-en --composition MainVideoEn --timeline video/src/data/timeline_en.json --chunks-dir output/chunks_v2_en --by-scene --skip-existing --no-bundle --browser auto --concurrency 8 --gl angle
python scripts/mux_video_en.py --tag ai-driven-chip-design-en
```
