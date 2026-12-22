---
name: video-storyboard-render-qa-skill
description: >-
  Use this skill when producing Remotion-based bilingual instructional videos to enforce
  TTS cue-locked multi-shot choreography, pre-render illustration sync and climax still QA,
  crash-proof Windows scene-by-scene GPU ANGLE rendering, and dual-audio/dual-subtitle muxing verification.
---

# Video Storyboard & Render QA Skill

本技能規範 Remotion 雙語教學長片的**分鏡切點對齊、渲染前資產檢核、Windows GPU ANGLE 穩定分段渲染與雙音軌/雙字幕封裝驗收**流程，與 [srt-wording-qa-skill](../srt-wording-qa-skill/SKILL.md)、[audio-readout-qa-skill](../audio-readout-qa-skill/SKILL.md) 及 [image-gen-skill](../image-gen-skill/SKILL.md) 串接使用（依序完成用語 QA、音訊 QA 與插畫生成後，再執行本技能）。

---

## Stage 1：TTS Cue-Locked 多鏡位分鏡與圖層同步

1. **對齊旁白時間軸**：確認 `build_audio.py` 已輸出最新 `video/src/data/timeline.json`（含 `leadInSec = 0.6` 與各場景 `zhCues`），由 `SubShotStage.tsx` 的 `secToFrame` 依關鍵句秒數鎖定 `<SubShot>` 切鏡與圖卡觸發。
2. **禁止作用域與效能地雷**：
   - 子場景一律使用 `scene.durationInFrames`，嚴禁讀取 `useVideoConfig().durationInFrames`。
   - 嚴禁使用 CSS `backdropFilter`；文字卡片與插圖重疊時改用半透明深色實底與細邊框。
3. **靜態資源同步與檢核**：每次新增或裁切 `assets/illustrations/*.png` 後，立即同步至 `video/public/assets/illustrations/*.png`，並執行檢核腳本：
   ```bash
   python .agents/skills/video-storyboard-render-qa-skill/scripts/verify_video_assets.py
   ```

---

## Stage 2：編譯與高潮影格視覺 QA

1. 執行 `npx.cmd tsc --noEmit` 與 `video` 打包確認零錯誤，並確認全腳本與場景無禁詞。
2. 使用 Remotion `still` 在每個代表性高潮影格輸出靜態圖並實際開圖檢視（確認字圖無重疊、圖例正確、邊距安全），發現遮擋即當場微調座標並重抽該張靜態圖覆驗。
3. 完成後交給獨立審稿員看每一幕：用 `python3 scripts/qa_gate.py template <專案>/<單元> picture.<zh|en>` 產生審查表，由審稿員自己逐幕填寫；審稿員除了這份審查表，不改任何檔案。沒有這份紀錄，出片腳本會停下來（見根目錄 `README.md` 的「檢查沒做完就不能出片」）。

---

## Stage 3：Windows 斷點續算 GPU ANGLE 分場景渲染

> **新作品**：用專案自己的出片腳本，照 `projects/cva6-riscv-tutorial/scripts/render.py` 的寫法，先確認檢查都做完才算圖；一種語言輸出一支 mp4，檔名含 `_zh` 或 `_en`。下面的 `render_chapters.py` 和 Stage 4 的雙音軌封裝只供舊作品重跑，它們不會確認檢查。

Windows 長片（數十場景、數萬幀）**不可單次整部直推**，細節陷阱見 [windows-render-pitfalls.md](./references/windows-render-pitfalls.md)。

```bash
python scripts/render_chapters.py --tag <tag> --chunks-dir output/chunks_v2_full --by-scene --skip-existing --no-bundle --browser auto --concurrency 8 --gl angle
```

- `--by-scene --skip-existing`：逐場景渲染並以 `ffprobe` 驗證每段輸出，中斷可無痛續算。
- `--browser auto --gl angle`：優先使用 `chrome-headless-shell` 搭配 GPU ANGLE（`--hardware-acceleration if-possible`）與 `--scene-timeout 3600`；逾時須以 `taskkill /T /F /PID` 清理整棵進程樹避免孤兒 Chromium 耗盡記憶體。

---

## Stage 4：雙音軌 / 雙軟字幕封裝與最終 `ffprobe` 驗收

1. 渲染拼接完成後執行 `python scripts/mux_video.py --tag <tag>`，產出 `.mkv` 與 `.mp4`。
2. 以 `ffprobe` 雙重驗證兩個成品均具備完整 5 條串流且時長一致：
   - 視訊：`H.264 1920x1080 @ 30fps`
   - 音訊：雙軌 AAC 48kHz（`zho` 設為 default + `eng`）
   - 字幕：雙語軟字幕 UTF-8（`zho` + `eng`）
3. 確認 `check_overrides.py --mode srt` 零替換外洩與時間軸單調無重疊，且 `validate_script.py` 通過。

---

## 參考資料與附帶工具

- **Windows / Remotion 踩雷清單與基準數據**：[windows-render-pitfalls.md](./references/windows-render-pitfalls.md)
- **靜態資源與場景守護檢核腳本**：[verify_video_assets.py](./scripts/verify_video_assets.py)
