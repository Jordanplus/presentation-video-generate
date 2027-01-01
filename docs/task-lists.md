# 平台重整與範本抽離任務清單（Task Lists）

本清單追蹤平台架構調整的步驟：抽出可重複使用的影片範本 `templates/video/`，並將 `projects/` 設為僅留於本機的 `.gitignore` 工作區，讓此儲存庫專注提供共用的影片與投影片製作工具。

---

## 目前架構任務

- [x] **1-1** 建立共用品牌目錄 `shared/brand/`（選用）
- [x] **1-2** 修訂 `.agents/skills/presentation-deck-skill/scripts/verify_deck.py` 與 `build_web_deck.py`，支援 `--root projects/<slug>` 與選配 `intro_video` 優雅降級
- [x] **1-3** 建立 `scripts/qa_gate.py` 與自動化測試 `scripts/test_qa_gate.py`
- [x] **1-4** 抽出通用雙語影片範本 `templates/video/`（含 `qa.json`、腳本驗證、Edge TTS 配音、Whisper 語音比對與 Remotion 4.0 骨架）
- [x] **1-5** 於 `.gitignore` 排除整個 `projects/`，移除個人作品追蹤並同步更新文件與技能引用路徑
- [x] **1-6** 通過範本語法/驗證檢查、`check_wording.py` 與 `scripts/test_qa_gate.py`
