# 製作影片或投影片前必讀

這個 repo 的影片和投影片，**每一項檢查都做完才能輸出和交付**。各 skill 的功能與完整流程見 [README.md](README.md) 的「六個 skill」與「檢查沒做完就不能出片」兩節；動手做影片或投影片之前先讀完這兩節。

**Claude Code 一定要從 repo 根目錄啟動。** 從子資料夾啟動時，`.claude/settings.json` 不會載入：使用者的核准不會記錄，傳送檔案前也不會檢查。發現是這種情況，先告訴使用者重新從根目錄啟動。

## 每次都要做
1. 開工先看缺什麼：`python3 scripts/qa_gate.py status <專案>/<單元>`。單元是影片的一集（例如 `ep01`）或一份投影片（例如 `deck`），名稱以該專案的 `qa.json` 為準。
2. 做到哪一步，就用 Skill 工具載入那一步的 skill，照它的步驟做：

   | 步驟 | skill | 影片 | 投影片 |
   |---|---|---|---|
   | 故事連貫檢查（`flow`）：文字稿一編輯完就先做，通過才審用詞 | `story-coherence-flow-check` | 要 | 要 |
   | 用詞審稿（`wording`） | `srt-wording-qa-skill` | 要 | 要 |
   | 配音檢查（`speech`） | `audio-readout-qa-skill` | 要 | 有配音才要 |
   | 圖片檢查（`images`） | `image-gen-skill` | 有用到圖片才要 | 有用到圖片才要 |
   | 畫面檢查（`picture`） | 影片 `video-storyboard-render-qa-skill`；投影片 `presentation-deck-skill` | 算圖前逐幕看靜態圖 | 輸出成品後逐頁看 |
   | 封面檢查（`cover`） | `image-gen-skill` | 要 | 不用 |

3. 每一項審查都交給**沒有參與製作的獨立代理**，中文、英文分開審。先用 `qa_gate.py template` 產生審查表，再由審稿的代理自己逐幕填寫。審稿的代理除了自己那一份審查表，不可以改任何檔案；製作的人不可以代填。
4. 你不能播放聲音。配音檢查改用 `templates/video/scripts/check_speech.py`（新專案會複製成專案內的 `scripts/check_speech.py`）轉成文字逐幕比對，再用 `audio-readout-qa-skill` 的 `compare_pronunciation.py` 做聲學比對（英文詞的尾音有沒有上揚），在 `note` 寫明「語音辨識比對，沒有人實聽」，並列出要請使用者試聽的時間點（破音字、縮寫）。
5. 使用者的核准有兩種，不要混在一起：
   - **修改清單**：審稿後把建議的修改列給使用者看，用一般的話同意即可，**同意後才改**。例外（使用者 2026-12-23 同意）：重審時才發現的一兩句小修改，直接照審稿意見改，請使用者核准用詞之前**一次列出全部的原句和新句**，不同意的再改回來；技術內容、數字或結論有變的，仍然先問。
   - **定稿與成品**：改完、重審到全部 `PASS` 之後，用選單（AskUserQuestion）請使用者核准，選項文字要剛好是「核准 ep01 用詞」；成品檢查完、看過之後，選項是「核准 ep01 成品」。使用者自己輸入這一行也可以。Claude Code 會自動記錄，並回覆「已記錄核准」或「沒有記錄核准」。使用者只說「沒問題」時，要請他點選或輸入這一行。其他要使用者決定的事，也用選單問。你不能替他核准。
6. 告訴使用者成品完成、給出檔案路徑或傳送檔案之前，先執行 `qa_gate.py check <專案>/<單元> --stage deliver`，沒通過就說明還缺什麼。上架或公開之前改用 `--stage release`。

## 不可以
- 為了通過檢查而改 `qa_gate.py`、`qa.json`、審查表的 `fingerprint`，或沒看就填 `PASS`。檢查規則真的有錯時，先告訴使用者。
- 繞過出片腳本（直接用 `remotion render`、把成品複製到別處再傳）。要先看效果就用 `--draft`，並說明那是未完成檢查的草稿。

## 新專案
- `projects/` 已被 Git 忽略，只留在本機存放你自己的影片與投影片作品。
- 建立 `projects/<slug>/qa.json` 登記每一部作品：投影片的寫法在 `README.md`；影片以 `templates/video/` 為範本（複製為 `projects/<slug>/`），沿用它的 `qa.json`、`scripts/` 和 `video/` 結構（一種語言一支 mp4，檔名含 `_zh` 或 `_en`，音量 −16 LUFS）。不要以舊專案為範本，它們的 `render_chapters.py` 不會檢查。
- 舊作品（清單在 `qa_gate.py` 的 `LEGACY`）維持原狀；同一個專案要做新作品時，在該專案新增 `qa.json`。

改了 `qa_gate.py` 或投影片建置腳本，要跑 `python3 -B scripts/test_qa_gate.py`。
