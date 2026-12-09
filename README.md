# AI-Driven Chip Design 雙語口述教學影片專案

本專案用於打造一支具備**中英雙語切換**（雙音軌＋雙字幕）、約 **18 分 38 秒（`1118.633s` / `33,559 frames @ 30fps`）** 的深層技術口述教學影片，主題為 **AI-Driven Pre-Silicon & SoC Front-End Design（AI 驅動晶片前端設計革命）**。影片從基礎科普鮮為人知的 **Pre-Silicon Engineer（矽前工程師）** 與傳統四大晶片替身切入，深入初期規格變更（Spec Churn）痛點，再完整展示 AI 如何重塑虛擬平台、Pre-RTL 排雷與安全啟動、確定式 RTL、DV／X-Tracing 與企業級導入；僅於畫面角落保留低調的 Arvinsa 品牌識別標誌（`assets/brand/arvinsa-logo-reverse.png`），嚴守公開技術邊界（絕無 HLS 或未公開機密）。

## 選定技術架構（`B + 3 + 1A + V2 多鏡位`）

- **B｜單一影片多音軌＋多字幕封裝**：同時輸出 `output/ai-driven-chip-design.mkv` 與 `output/ai-driven-chip-design.mp4`，內嵌繁體中文（預設）與英文雙語 AAC 音軌及可切換軟字幕（`subrip` / `mov_text`），並保留獨立 `.zh.srt` / `.en.srt` 字幕檔。
- **3｜AI 情境插畫＋TTS Cue-Locked 程式化動畫（7 章／28 幕／63 子鏡位）**：採用 16 張深海藍科技風格 AI 情境插畫，搭配 Remotion 依旁白 `zhCues` 時間軸自動切鏡的 63 個子鏡位圖解與量化儀表，確保圖文與口述同步。
- **1A｜微軟神經網路語音（Edge TTS）同人聲雙語**：中英雙語統一採用 `en-US-BrianMultilingualNeural`，並搭配 `scripts/zh_pronunciation.json` 70 條破音字／跨語系校正覆寫與獨立 `.zh.srt` 原字還原層，確保唸對讀音且字幕無外洩。

## 專案專屬技能（`.agents/skills/`）

- [srt-wording-qa-skill](.agents/skills/srt-wording-qa-skill/SKILL.md)：台美半導體與 IC 設計雙語用語稽核（台灣業界 `zh-TW` 慣用語＋美國矽谷 `en-US` 工程用語，含 `check_wording.py` 與唯讀審稿員閉環）。
- [audio-readout-qa-skill](.agents/skills/audio-readout-qa-skill/SKILL.md)：中英雙語 TTS 破音字預審、70+ 條覆寫碰撞檢查、SRT 還原檢查與獨立實聽稽核。
- [image-gen-skill](.agents/skills/image-gen-skill/SKILL.md)：統一雙後端 AI 生圖（`google-genai` `gemini-nano-banana-3` 優先＋`image-generator` 備援），涵蓋分鏡情境插畫、透明元件與 YouTube 定案封面（3 款無字 3D 底圖＋程式疊字、`1280×720` `< 2MB` `verify_thumbnail.py`）。
- [video-storyboard-render-qa-skill](.agents/skills/video-storyboard-render-qa-skill/SKILL.md)：TTS 時間軸鎖定分鏡、插圖同步與 TSX 靜態守護檢查（`verify_video_assets.py`）、高潮影格視覺 QA、Windows 分場景 GPU ANGLE 渲染與雙軌封裝驗收。

## 目錄結構

```text
yt-readout/
├── .agents/skills/
│   ├── srt-wording-qa-skill/              # 台美半導體／IC 設計雙語用語 QA 技能與 check_wording.py
│   ├── audio-readout-qa-skill/            # 雙層語音／破音字 QA 技能與 check_overrides.py
│   ├── image-gen-skill/                   # 雙後端 AI 生圖（Nano Banana 3／image-generator）與 YouTube 封面 QA
│   └── video-storyboard-render-qa-skill/  # 分鏡與 Windows GPU ANGLE 渲染 QA 技能與 verify_video_assets.py
├── assets/
│   ├── brand/arvinsa-logo-reverse.png     # Arvinsa 角落浮水印標誌
│   └── illustrations/                     # 16 張深海藍科技風格 PNG 分鏡插畫
├── docs/
│   ├── project-plan.md                    # 專案目標、七章架構、技術管線與驗收標準
│   ├── status.md                          # 專案進度、已完成項目與風險追蹤
│   ├── toolchain.md                       # 開發環境、工具版本與常用指令
│   ├── docs-plan.md                       # 文件架構、命名慣例與機密審查規範
│   └── bilingual-script.md                # 由 scripts/script.json 自動產生的 28 幕雙語審稿腳本
├── scripts/
│   ├── script.json                        # 單一來源：7 章 28 幕雙語逐字稿與分鏡規格
│   ├── zh_pronunciation.json              # 70 條 TTS 發音修正覆寫與原字還原規則
│   ├── validate_script.py                 # 腳本驗證、機密過濾與審稿文件產生器
│   ├── build_audio.py                     # Edge TTS 雙語音軌、字幕與 timeline.json 生成器
│   ├── render_chapters.py                 # Windows 分場景 GPU ANGLE 斷點續算算圖器
│   └── mux_video.py                       # 雙音軌＋雙軟字幕 MKV/MP4 封裝器
├── video/                                 # Remotion 4.0（React 18 + TS）動畫專案
└── output/
    ├── ai-driven-chip-design.mkv          # 最終成片 MKV（1118.655s，5 串流）
    └── ai-driven-chip-design.mp4          # 最終成片 MP4（1118.633s，5 串流）
```

## 常用驗證與產製指令

```powershell
# 載入系統與使用者 PATH（確保 ffmpeg/ffprobe 可用）
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# 驗證雙語腳本、台美半導體用語、TTS 覆寫碰撞與場景靜態資產守護
python3 scripts/validate_script.py
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py --script scripts/script.json
python3 .agents/skills/audio-readout-qa-skill/scripts/check_overrides.py --mode collisions --overrides scripts/zh_pronunciation.json --script scripts/script.json
python3 .agents/skills/video-storyboard-render-qa-skill/scripts/verify_video_assets.py

# 全片 28 幕雙語音軌／字幕／時間軸、Windows GPU ANGLE 算圖與封裝
python scripts/build_audio.py --all --tag ai-driven-chip-design --skip-existing
python scripts/render_chapters.py --tag ai-driven-chip-design --chunks-dir output/chunks_v2_full --by-scene --skip-existing --no-bundle --browser auto --concurrency 8 --gl angle
python scripts/mux_video.py --tag ai-driven-chip-design
```

## 核心專案文件

- [專案計畫（project-plan.md）](docs/project-plan.md)
- [目前進度與風險（status.md）](docs/status.md)
- [工具鏈與環境說明（toolchain.md）](docs/toolchain.md)
- [專案文件規劃（docs-plan.md）](docs/docs-plan.md)
- [完整中英雙語腳本審稿版（bilingual-script.md）](docs/bilingual-script.md)
