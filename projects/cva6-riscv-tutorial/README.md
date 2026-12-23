# 從一條 load 指令讀懂 64 位元 RISC-V 處理器 CVA6（五集）

給懂數位邏輯、但沒學過 cache、虛擬記憶體、匯流排與驗證方法的觀眾。五集跟著同一個 4 條指令的陣列加總迴圈走，
從核心內部的 pipeline 一路講到 Linux 開機、驗證與合成。素材來自 `~/claude_prjs/open-riscv-cva6`（只讀取，不修改）。

| 集 | 主題 | 開場的問題 | 狀態 |
|---|---|---|---|
| 1 | pipeline | 同樣四條指令，只對調兩條，為什麼一圈從 5 週期變 4 週期？ | 已公開（2026-12-24）：[中文](https://youtu.be/-MAg3xvkYMc)、[英文](https://youtu.be/2hvs6z_6LxU) |
| 2 | cache、虛擬記憶體、權限 | 為什麼每 8 圈就有一圈多 15 週期？ | 已公開（2026-12-24）：[中文](https://youtu.be/yTJN1Sh61bY)、[英文](https://youtu.be/xPTi6mlp3xQ) |
| 3 | 匯流排、中斷、除錯、Linux 開機 | 一顆 CPU 還缺什麼，才開得了 Linux？ | 已公開（2026-12-24）：[中文](https://youtu.be/hwlTygAPjNI)、[英文](https://youtu.be/4H7DMO3nKSo) |
| 4 | 驗證 | 答案算對，就代表 CPU 沒有錯嗎？ | 已公開（2026-12-24）：[中文](https://youtu.be/9svkN4UW6vg)、[英文](https://youtu.be/S9i0T7mrQ0g) |
| 5 | 合成、時序、功耗、安全開機 | load 多切一級，會變快還是變慢？ | 已公開（2026-12-24）：[中文](https://youtu.be/aPjcuhYlqcc)、[英文](https://youtu.be/VVhrW0yvVFM) |

中文版與英文版是兩支獨立的影片。播放清單：[中文](https://www.youtube.com/playlist?list=PLCAqn_oG3NA8)、[英文](https://www.youtube.com/playlist?list=PLO7s2W8wWdeg)。第 3、5 集各有一段實機 demo，用 `demo/captures/` 裡錄下的真實輸出重播。

第 4 集的 coverage、植入錯誤與第 5 集的 PPA 數字，都已用含 patch 0078 的 RTL 重測。patch 0078 已在 2026-12-23 合併到 CVA6 的 `main`（`a88d019`），`episodes/*/scripts/sources.json` 的引文與行號對應 `main` 的 `df66849`。成片在 `output/<ep>/`（不進 git）。

## 檔案

| 位置 | 內容 |
|---|---|
| `docs/project-plan.md` | 觀眾、章節、寫稿規則 |
| `docs/wording-review.md` | 用語與跨集一致性檢查，以及待決定的事項 |
| `research/demo-results.md` | 示範程式的實跑數據，五集共用 |
| `demo/` | 示範程式與重跑腳本；`captures/` 是實機 demo 錄下的輸出 |
| `episodes/<ep>/scripts/script.json` | 腳本（唯一來源） |
| `episodes/<ep>/scripts/sources.json` | 每一幕的出處與原文引句 |
| `episodes/<ep>/docs/bilingual-script.md` | 由腳本產生的中英對照審稿版 |
| `episodes/<ep>/docs/fact-check.md` | 事實查核改了什麼、還有什麼不確定 |
| `video/` | 五集共用的 Remotion 專案；`src/components/kit.tsx` 是圖形元件 |

## 指令

```bash
demo/run.sh                                      # 在 Spike 與 RTL 模型上重跑示範程式，並逐條比對
python3 demo/capture_linux.py                    # 重錄：虛擬平台開 Linux（約 4 秒）
python3 demo/capture_secure_boot.py rtl          # 重錄：安全開機的五種情境（RTL 模擬，數分鐘；spike 約 10 秒）
python3 scripts/build_captures.py                # 重錄之後：把 demo/captures/ 複製成影片用的資料
scripts/check_all.sh                             # 五集的結構、時長、引句與用語檢查
(cd video && npm install)                        # 第一次使用
python3 scripts/build_preview_timeline.py ep01   # 改過腳本之後，重新產生預估時間軸
python3 scripts/stills.py ep01 ch07_s03          # 輸出一幕的中英靜態圖到 output/stills/ep01/

# 成片（第一次先建環境：uv venv --python 3.13 .venv && uv pip install --python .venv/bin/python -r scripts/requirements.txt）
.venv/bin/python scripts/build_audio.py ep01     # 配音、字幕、時間軸（旁白會送到 Microsoft Edge TTS）
.venv/bin/python scripts/check_speech.py ep01 zh # 用本機 Whisper 把配音轉回文字，和腳本比對
python3 scripts/render.py ep01 zh                # 算圖與封裝；只重算有改動的幕
scripts/cover.sh ep01                            # 中英封面；底圖 video/public/assets/covers/ 由 scripts/cover_art.py 用 Image-gen 的本機模型產生
python3 scripts/youtube_text.py                  # YouTube 標題與說明（章節時間取自時間軸）；文字與影片代碼在 docs/youtube.json
```

- 引句檢查會讀 `~/claude_prjs/open-riscv-cva6`（可用 `CVA6_ROOT` 指定），包含它的 `build/` 產物；也會讀 `output/demo/`，
  所以新的 clone 要先跑 `demo/run.sh`。那邊的檔案重建後行號若改變，檢查會失敗，要更新 `sources.json`。
- CVA6 是 Eclipse Foundation AISBL 的商標；本系列未經 Eclipse Foundation 或 OpenHW 背書。
