# 開發環境與工具鏈（Toolchain）

> 本文件依據 **macOS 本機實測結果**（2026-12-09 實機探測）撰寫，涵蓋 Ep.1 雙語製片管線與 Ep.2 同製程 ASAP7 EDA 跑分所需之工具、版本、備援路徑與執行指令。

---

## 1. 本機實測基礎環境（macOS）

| 元件 | 實測路徑／版本 | 用途 | 備註 |
| :--- | :--- | :--- | :--- |
| **硬體與作業系統** | **Apple M5**（10 核 CPU / 10 核 GPU **Metal 4** / **32 GB 統一記憶體**）、macOS `27.2` | Remotion 無頭算圖、FFmpeg 封裝與本機開源 EDA 合成 | **無需 NVIDIA CUDA / NVENC**；32 GB 統一記憶體有助多併發穩定算圖。 |
| **瀏覽器（算圖）** | Remotion `chrome-headless-shell`（`--browser auto`）＋ `/Applications/Google Chrome.app` | Remotion 影格繪製與靜態截圖 | `--browser auto` 預設使用 arm64 原生 `chrome-headless-shell`，本機 Chrome 為備援。 |
| **Python** | `Python 3.14.6`（Homebrew `/opt/homebrew/opt/python@3.14`） | 腳本驗證、TTS 音訊建置、PPA 彙整、QA 自動化腳本 | Homebrew Python 受 PEP 668 保護，建議於專案下建隔離 `.venv` 安裝套件。 |
| **Node.js / npm / npx** | `Node v25.9.0`（`/opt/homebrew/bin`） | Remotion 4.0（React 18 + TypeScript）分鏡與算圖 | 需安裝專案 `video/node_modules` 依賴。 |
| **FFmpeg / FFprobe** | `ffmpeg version 8.1.2` | 音檔探測、30fps 音畫對齊、MKV/MP4 多軌多字幕封裝、封面轉 JPG | 已於系統 PATH 可直接呼叫。 |
| **Pillow** | `12.2.0`（本機已裝） | 圖片尺寸／透明層／檔案簽章檢查（`verify_thumbnail.py`） | 建 `.venv` 時一併納入。 |
| **Open-Source EDA（已備妥）** | `yosys`、`sta`（OpenSTA）、`iverilog`（皆位於 `/opt/homebrew/bin`） | 複核 `NPU_INT8_16_32` PPA/STA 結果，及 **Ep.2 開源 NPU 同製程 ASAP7 實跑** | 執行前需確認 `export PATH="/opt/homebrew/bin:$PATH"`。 |

---

## 2. AI 生圖、TTS 語音與 Remotion 引擎設定

### 2.1 AI 情境插畫與封面生圖（`image-gen-skill` 雙後端）
實測 `python3 .agents/skills/image-gen-skill/scripts/generate_image.py --check-env` 結果如下：
- `google-genai` SDK：**已安裝（`True`）**
- `GEMINI_API_KEY` / `GOOGLE_API_KEY`：**未設定（`False`）**
- 目前建議後端：**`RECOMMENDED_BACKEND=subagent`**

| 模式 | 啟用條件 | 模型／機制 | 適用情境 |
| :--- | :--- | :--- | :--- |
| **`subagent`（目前預設零設定）** | 本機無需額外設 Key | Antigravity 內建 `image-generator` Subagent | 零設定直接產製 16:9 深海藍分鏡圖與封面無字底圖。 |
| **`api`（高可控旗艦備選）** | 設定 `GEMINI_API_KEY` 或 Vertex AI 專案 | `google-genai` SDK → **`gemini-nano-banana-3`**（降級 `gemini-3-pro-image` → `gemini-nano-banana-2.1`） | 需精準控制解析度（`1K`–`8K`）或原生 `--transparent` RGBA 透明元件時切換。 |

### 2.2 雙語 TTS 語音與無損字幕層（`edge-tts`）
- **套件狀態**：本機系統 Python 3.14 尚未安裝 `edge-tts`，於 Phase 0 建立專案 `.venv` 安裝 `edge-tts`（`pip install edge-tts`）。
- **選定聲線（1A 同人聲方案）**：中英雙語統一使用 `en-US-BrianMultilingualNeural`，確保中英混讀（如 `OpenSTA`、`recmul8_core`、`Kogge-Stone`）音色連貫不跳針。
- **已知節點避雷**：微軟雲端 `zh-TW-YunJheNeural` 已知存在 `1006 ConnectionClosedBeforeAudio` 異常；若需備援中文男聲，可改用已實測穩定之 `zh-CN-YunyangNeural` 或 `en-US-AndrewMultilingualNeural`。
- **發音層／字幕層分離**：合成前套用 `zh_pronunciation.json` / `en_pronunciation.json`，寫入 `.srt` 前 100% 反向還原原文，禁止為迎合 TTS 而改寫正確英文縮寫。

### 2.3 Apple M5 macOS vs Windows / NVIDIA GPU 影響與移植清單
本管線（`edge-tts`、`image-gen-skill`、Remotion H.264 算圖 `--codec=h264 --crf=18`、FFmpeg `-c copy` 封裝）**完全沒有 CUDA 或 NVENC 相依性**，因此沒有 NVIDIA GPU 並不會阻斷執行；實際影響與必須移植處理的 4 項跨平台差異如下：

1. **舊版 `render_chapters.py` 含 Windows 專屬系統呼叫（Phase 6 必改）**：
   - 根目錄 `scripts/render_chapters.py` 原實作寫死 `npx.cmd`（第 170、204 行）、`powershell Get-CimInstance Win32_Process`（第 60–68 行）與 `taskkill /T /F /PID`（第 137 行）。
   - Ep.1 專屬版須改寫為跨平台 POSIX/macOS 版本：依 `sys.platform` 切換 `npx`、`Popen(..., start_new_session=True)`，並在逾時／失敗時以 `os.killpg(..., signal.SIGKILL)` 與 `pkill` 清理孤兒進程。
2. **GPU / ANGLE 後端（Direct3D11/NV → Apple Metal 4）與高併發設定**：
   - Apple M5 具備 10 核 CPU / 10 核 GPU（Metal 4）與 32 GB 統一記憶體：
     - Remotion 分場景算圖預設 `--concurrency=8`（可調至 `10`），`--gl=angle --hardware-acceleration=if-possible`（並以 `--gl=swangle` 作確定性備援）。
     - Edge TTS 採用高併發非同步合成 `build_audio.py --workers 8`（平行合成 28 幕中／英音軌）。
     - AI 插畫採用交錯平行呼叫（每次 2–3 路 `image-generator` Subagent，避免瞬間 6 路並發觸發模型伺服器 `503` 容載限制）。
   - 進入 Ep.1 Phase 5 時，**先以 `remotion still` 實測單幕基準再鎖定最終 `--gl` 與 `--concurrency`**。
3. **跨平台字型一致性（Font Parity）**：
   - 不可依賴 Windows 系統字型（如 `Microsoft JhengHei` 或 Windows 本機安裝版 `NotoSansTC-VF`），須將 `Noto Sans TC`、`Inter`、`JetBrains Mono` 直接打包進 `video/public/fonts/`（或透過 `@remotion/google-fonts`），確保 macOS 上正片與 YouTube 封面極粗字重（`wght 900`）完全一致。
4. **無頭瀏覽器路徑**：
   - 預設 `--browser auto`（Remotion 內建 arm64 `chrome-headless-shell`），若需備援可改指 `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`。

### 2.4 Google Colab 雲端 GPU 整合（`google-cola-cli` 備援與 I2V 升級）
- **工具來源與安裝現況**：
  - `colab` CLI：**已安裝**於 `~/.local/bin/colab`（`google-colab-cli 0.1.dev40+g6ee996207`，透過 `uv tool install --editable /Users/mcgrady/gemini/google-cola-cli` 建置）。
  - `gcloud` CLI：**已安裝**於 `~/google-cloud-sdk/bin/gcloud`（Google Cloud SDK `595.0.0` 獨立 Apple Silicon 壓縮包，並已軟連結至 `~/.local/bin/gcloud`，避開 Homebrew Xcode CLT 依賴問題）。
  - **Google ADC 授權與 Colab T4 實測結果（已驗證通過）**：
    - 已完成 4 個 OAuth scope ADC 授權並實跑 `run_video.sh --gpu T4`（`i2vgen-xl`，`56s` 模型載入 + `106s` 產片，輸出 `672×384` H.264 `2.0s` 並自動停止 VM，`colab sessions` 確認零殘留計費）。
    - **目視 QA 結論**：`i2vgen-xl` 偏向寫實自然景物，套用在深海藍科技極簡 3D 硬體圖時會產生色偏（紫銀色化）、左半留白區出現雜訊塊且幾何微幅變形；因此 **Ep.1 技術教學片建議維持「靜態 1344×756 深海藍插畫 ＋ Remotion 高解析度原生動態」** 以保字卡與構圖銳利度，Colab T4 則保留供日後寫實 B-Roll 或雲端 CUDA 實驗使用。
- **算力分工原則（本機 Apple M5 vs 雲端 Colab GPU）**：
  - **本機 Apple M5（主力）**：負責 Remotion `1080p@30fps` 主體算圖、Edge TTS、FFmpeg 封裝與本機 Yosys / OpenSTA / Icarus EDA 驗證（零檔案上下傳延遲、不消耗 Colab 運算點數）。
  - **Colab GPU（`colab run --gpu T4/L4/A100`，兩大選配用途）**：
    1. **電影級動態插畫 B-Roll 升級**：可直接調用 `/Users/mcgrady/gemini/google-cola-cli/cloude-colab-video-gen/scripts/run_video.sh`（使用 Colab `T4` ＋ `ali-vilab/i2vgen-xl`），將 Ch01 開場或 Ch06/Ch07 高潮靜態插畫轉為微動短片嵌入 Remotion（詳見 [cloude-colab-video-gen/SKILL.md](/Users/mcgrady/gemini/google-cola-cli/cloude-colab-video-gen/SKILL.md)）。
    2. **雲端 Linux / CUDA GPU 備援**：若需執行依賴 NVIDIA CUDA 之工作（例如實測 PyTorch `INT4`/`INT8` 量化推論示範或雲端 Linux 算圖備援），皆採單次執行即自動回收 VM 的 `colab run`。
- **安全與額度紅線**：一律優先使用單次自動關機的 **`colab run`**（避免使用 `colab new` 後忘記 `colab stop` 持續消耗運算額度）；`cloude-colab-video-gen` 已內建 `diffusers==0.32.2` / `transformers==4.49.0` / `huggingface_hub==0.26.5` 版本鎖定與 T4 CPU offload / VAE slicing。

---

## 3. 共用專案技能（繼承自 Workspace `.agents/skills/`）

專案位於 `/Users/mcgrady/gemini/presentation-video-generate/projects/reconfigurable-int8-mac/`，可直接調用根目錄既有 4 套標準技能與 QA 腳本：

1. **用語稽核**：[srt-wording-qa-skill](../../../../.agents/skills/srt-wording-qa-skill/SKILL.md) → `check_wording.py` ＋ 雙語唯讀審稿 Subagent
2. **語音實聽稽核**：[audio-readout-qa-skill](../../../../.agents/skills/audio-readout-qa-skill/SKILL.md) → `check_overrides.py` ＋ `zh-polyphone-reviewer` / `zh-audio-qa-auditor`
3. **AI 生圖與封面 QA**：[image-gen-skill](../../../../.agents/skills/image-gen-skill/SKILL.md) → `generate_image.py` ＋ `verify_thumbnail.py`
4. **分鏡與渲染守護**：[video-storyboard-render-qa-skill](../../../../.agents/skills/video-storyboard-render-qa-skill/SKILL.md) → `verify_video_assets.py`

---

## 4. 下集（Ep.2）額外 EDA 工具需求備註

本機已備妥 `yosys`、`sta`（OpenSTA）、`iverilog` 與上游 [`NPU_INT8_16_32/ppa/`](/Users/mcgrady/claude/Arvinsa-skill-development-template/reconfigurable-int8-mac/NPU_INT8_16_32/ppa) ASAP7 腳本架構。執行 Ep.2 抽取第三方開源 NPU RTL 時，依目標倉庫語言補充：
- **NVDLA / PULP / VTA**（Verilog / SystemVerilog）：直接以 `yosys` + `iverilog` 驗證與合成（若遇 SystemVerilog 進階語法可視需要搭配 `slang` / `yosys-slang` 或做最小合成化清理）。
- **Gemmini**（Chisel / Scala）：若官方分支未附預生成單獨 PE Verilog，需於 Ep.2 Phase B1 準備 JDK + `sbt`（或抓取對應 release / Chipyard 已生成之 `MACUnit.sv`）。

---

## 5. 常用環境與驗證指令速查

```bash
# 1. 建立並啟用本專案隔離 Python 環境（Ep.1 Phase 0）
cd /Users/mcgrady/gemini/presentation-video-generate/projects/reconfigurable-int8-mac
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip edge-tts Pillow google-genai

# 2. 確認 EDA 工具與 AI 生圖後端狀態
export PATH="/opt/homebrew/bin:$PATH"
which yosys sta iverilog ffmpeg ffprobe node npx
python3 ../../.agents/skills/image-gen-skill/scripts/generate_image.py --check-env

# 3. Gate 1-3 腳本、用語與發音碰撞驗證（Phase 1-3 建置腳本後執行）
python3 episodes/ep01-ip-and-timing-tuning/scripts/validate_script.py
python3 ../../.agents/skills/srt-wording-qa-skill/scripts/check_wording.py --script episodes/ep01-ip-and-timing-tuning/scripts/script.json
python3 ../../.agents/skills/audio-readout-qa-skill/scripts/check_overrides.py --mode collisions --overrides episodes/ep01-ip-and-timing-tuning/scripts/zh_pronunciation.json --script episodes/ep01-ip-and-timing-tuning/scripts/script.json
```
