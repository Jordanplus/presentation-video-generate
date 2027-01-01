# 雙語影片專案範本（Video Project Starter）

本目錄是可重複使用的雙語技術教學影片範本，整合 `scripts/qa_gate.py` 品質閘門、Edge TTS 雙語配音與字幕時間軸、Whisper 語音辨識比對，以及 Remotion 4.0 分場景算圖流程。

> `projects/` 目錄已被 `.gitignore` 排除，只留在本機，不會被 Git 追蹤。

## 快速開始

### 1. 複製範本建立新專案
於 repo 根目錄執行：

```bash
cp -r templates/video projects/<slug>
```

### 2. 安裝 Python 與 Node.js 依賴

```bash
python3 -m venv projects/<slug>/.venv
projects/<slug>/.venv/bin/pip install -r projects/<slug>/scripts/requirements.txt

cd projects/<slug>/video && npm install && cd ../../..
```

> 若使用 macOS Apple Silicon 以外的環境，`requirements.txt` 中的 `mlx-whisper` 可依需要替換或移除。

### 3. 編輯腳本與引用來源
- 腳本單一來源：`episodes/ep01/scripts/script.json`
- 引用出處驗證：`episodes/ep01/scripts/sources.json`（預設接受 `project:<相對路徑>`、`tutorial:<相對路徑>`，或相對於環境變數 `SOURCE_ROOT` 的路徑；無需引用的過場幕填 `[{"claim": "none", "reason": "..."}]`）
- 專案禁詞與時長範圍：可依專案需求在 `scripts/validate_script.py` 填入 `FORBIDDEN_TERMS` 與 `MINUTES`
- 可選品牌浮水印：於 `script.json` 的 `meta.logo_path` 填入相對路徑並將圖片放入 `video/public/`（留空則不顯示浮水印）

### 4. 檢查與製作流程

```bash
# 查看目前缺少哪些 QA 檢查
python3 scripts/qa_gate.py status <slug>/ep01

# 驗證腳本結構與引用（會產出 episodes/ep01/docs/bilingual-script.md）
python3 -B projects/<slug>/scripts/validate_script.py ep01
# 或一次跑腳本驗證＋台美用語掃描
projects/<slug>/scripts/check_all.sh ep01

# 先產生預估時間軸，在配音前預覽分鏡靜態圖
python3 -B projects/<slug>/scripts/build_preview_timeline.py ep01

# 正式雙語配音與字幕時間軸
projects/<slug>/.venv/bin/python projects/<slug>/scripts/build_audio.py ep01 --lang both

# 語音辨識逐幕比對（不能實聽聲音的環境使用）
projects/<slug>/.venv/bin/python projects/<slug>/scripts/check_speech.py ep01 zh
projects/<slug>/.venv/bin/python projects/<slug>/scripts/check_speech.py ep01 en

# 輸出高潮影格靜態圖供畫面檢查
python3 -B projects/<slug>/scripts/stills.py ep01 ch01_s01

# 正式分場景算圖與封裝（需先通過 qa_gate.py render 關卡；草稿預覽加 --draft）
python3 -B projects/<slug>/scripts/render.py ep01 zh
python3 -B projects/<slug>/scripts/render.py ep01 en
```

## 目錄結構

```text
templates/video/
├── README.md
├── qa.json                              # 登記集數與檔案路徑供 qa_gate.py 檢查
├── episodes/ep01/scripts/
│   ├── script.json                      # 雙語腳本單一來源
│   └── sources.json                     # 引用出處驗證檔
├── scripts/
│   ├── requirements.txt                 # Python 依賴
│   ├── validate_script.py               # 結構、禁詞與引用驗證
│   ├── check_all.sh                     # 腳本驗證＋用語掃描
│   ├── build_preview_timeline.py        # 預估時間軸（配音前預覽用）
│   ├── build_audio.py                   # Edge TTS 配音、字幕與真實時間軸
│   ├── spoken_clips.py                  # 難以修正的字詞改用預錄音檔拼接
│   ├── spoken_clips_zh.json             # 預錄音檔設定
│   ├── pronunciation_zh.json            # 中文發音覆寫字典
│   ├── pronunciation_en.json            # 英文發音覆寫字典
│   ├── check_speech.py                  # Whisper 語音辨識逐幕比對
│   ├── stills.py                        # 靜態影格輸出
│   └── render.py                        # 通過檢查閘門後分場景算圖與封裝
└── video/                               # Remotion 4.0（React 18 + TypeScript）
    ├── package.json
    ├── remotion.config.ts
    ├── tsconfig.json
    └── src/
        ├── index.ts
        ├── Root.tsx                     # 動態註冊所有集數與封面
        ├── Episode.tsx
        ├── Cover.tsx                    # 1280×720 YouTube 封面範本
        ├── episodes.ts
        ├── theme.ts
        ├── types.ts
        ├── components/
        │   ├── VideoFrame.tsx
        │   └── kit.tsx
        ├── data/
        │   ├── timeline_ep01_zh.json
        │   └── timeline_ep01_en.json
        └── scenes/ep01/
            ├── index.ts
            └── ch01_s01.tsx
```

## 新增集數（例如 `ep02`）
1. 建立 `episodes/ep02/scripts/script.json` 與 `sources.json`。
2. 在 `qa.json` 的 `units` 加入 `"ep02"`。
3. 在 `video/src/scenes/ep02/` 建立該集分鏡並於 `video/src/episodes.ts` 註冊 `ep02` 與對應 `timeline_ep02_{zh,en}.json`。
4. 在 `video/src/Cover.tsx` 新增 `ep02` 封面設定。
