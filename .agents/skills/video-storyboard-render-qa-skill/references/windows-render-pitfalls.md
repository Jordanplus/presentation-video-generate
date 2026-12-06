# Windows / Remotion 長片渲染與多鏡位踩雷清單

本文件整理在本專案製作 7 章（28 場景、63 子鏡位、`33,559 frames @ 30fps`、`1118.633s`）雙語教學影片時，實際遇到且已驗證解法的技術陷阱與效能基準。

---

## 1. Remotion React 元件時間軸與樣式陷阱

### 1.1 `<Series.Sequence>` 的 `useVideoConfig().durationInFrames` 作用域誤判
- **現象**：在 `<Series.Sequence>` 內的子場景元件呼叫 `useVideoConfig().durationInFrames`，回傳的不是當前子場景的影格數，而是整個 `<Composition>` 的總影格數（例如 `33559`）。
- **後果**：所有以場景總長計算比例、淡出或結尾轉場的動畫全部失準。
- **解法**：子場景務必從 `props.scene.durationInFrames`（源自 `timeline.json`）讀取自身長度，禁止從 `useVideoConfig()` 讀取或解構 `durationInFrames`。

### 1.2 CSS `backdropFilter` 造成 Chromium 合成極度緩慢
- **現象**：在覆蓋高解析 PNG 插圖或 SVG 畫面的文字卡上使用 CSS `backdropFilter`（如 `blur()`），會迫使 headless Chromium 每幀進行全區域跨圖層像素模糊重繪。
- **解法**：移除所有場景元件內的 `backdropFilter`，改用半透明深色實底卡片搭配細邊框，以維持視覺層次與渲染吞吐量。

---

## 2. 靜態資源與旁白時間軸一致性陷阱

### 2.1 `video/public/` 同步遺漏導致渲染 HTTP 404
- **現象**：新生成或裁切後的插圖僅放在 `assets/illustrations/`，未同步複製到 `video/public/assets/illustrations/`，導致 Remotion `staticFile(...)` 載入失敗（畫面出現 404 或黑底）。
- **解法**：每次更新插圖後，必須確認 `assets/illustrations/*.png` 與 `video/public/assets/illustrations/*.png` 的檔案清單與位元組大小完全一致（目前共 16 張 PNG），並確認 `timeline.json` 中每個非空的 `illustrationFile` 皆存在於 `video/public/`。

### 2.2 子鏡位切點未鎖定旁白時間戳（TTS `zhCues`）
- **現象**：若手動估算各子鏡位進場秒數，口述語速微調或重產 TTS 後會立即出現「聲音已經講到下一段、畫面還在上一張圖」的錯位。
- **解法**：透過 `build_audio.py` 匯出含 `leadInSec = 0.6` 與 `zhCues` 相對秒數的 `video/src/data/timeline.json`，再由 `SubShotStage.tsx` 的 `secToFrame` 依關鍵句出現時間點鎖定 `<SubShot>` 切鏡與圖卡觸發。

---

## 3. Windows 長片渲染 OOM 崩潰與 GPU ANGLE 實測調校

### 3.1 `msedge.exe` 長時整片渲染 OOM 與孤兒進程問題
- **現象**：在 Windows（16 核 / `15.42 GB` RAM）環境下若以 `msedge` 單次整片直推 `33,559 frames`，容易累積約 29 個瀏覽器子進程並耗盡記憶體崩潰。
- **孤兒進程陷阱**：Python 若僅呼叫 `proc.kill()` 結束 `npx.cmd` 外殼進程，底層瀏覽器渲染子進程仍會殘留佔用 RAM；逾時或中斷清理時必須呼叫 `taskkill /T /F /PID` 砍掉整棵進程樹。

### 3.2 A/B 實測與標準建議參數
90-frame GPU ANGLE 基準測試（`rc=0`）與長時觀察：
- `chrome-headless-shell`（GPU ANGLE）：**`202.34s`**，長時實跑穩定約 **`0.9–1.0 fps`**（相較純 CPU 模式約 `0.36 fps` 大幅提速）。
- `msedge`（GPU ANGLE）：**`268.70s`**，且進程數較多、記憶體壓力較高。

建議正式渲染標準命令列參數：
```bash
python scripts/render_chapters.py --tag <tag> --chunks-dir output/chunks_v2_full --by-scene --skip-existing --no-bundle --browser auto --concurrency 8 --gl angle
```
（內部啟用 `--hardware-acceleration if-possible`、`--image-format jpeg --jpeg-quality 92` 與 `--scene-timeout 3600`，並在每段場景完成後立即以 `ffprobe` 驗證。）

---

## 4. Windows PowerShell 5.1 指令相容性注意事項

1. **禁止使用 `&&` 與 `||`**：PowerShell 5.1 不支援 Bash 鏈結語法，請改用 `; if ($LASTEXITCODE -eq 0) { ... } else { exit $LASTEXITCODE }`。
2. **工具路徑重載**：若新安裝或未載入 `ffmpeg` / `ffprobe`，請於同一個指令區塊開頭重載 `Machine` 與 `User` `Path` 環境變數：
   ```powershell
   $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
   ```
