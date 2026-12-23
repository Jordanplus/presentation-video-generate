---
name: audio-readout-qa-skill
description: >-
  Use this skill when generating or auditing Traditional Chinese or bilingual mixed-script TTS narration
  (such as Edge TTS) to catch polyphone mispronunciations, acronym slurring, and mixed-language phrasing
  breaks using a de-correlated two-layer independent agent QA loop (text pre-review + MP3 audio audit).
---

# Audio Readout QA Skill（雙層去相關配音品質稽核閉環）

本技能封裝「**唯讀文本預審 ＋ 獨立實聽稽核**」的四階段閉環流程，確保生成長篇教學／簡報旁白時，TTS（特別是多語系神經網路語音如 `en-US-BrianMultilingualNeural`）不會念錯中文破音字或把英文技術縮寫連讀成怪詞，同時維持 `.srt` 字幕原文 100% 正確。**執行順序**：本技能應於 [srt-wording-qa-skill](../srt-wording-qa-skill/SKILL.md) 完成台美專業用語審查定稿後執行，確保文稿字詞先通過產業慣用語檢查再調整發音。

## 核心原則（De-Correlation Principles）

1. **生成與審核去相關**：絕不由產出音檔或寫稿的同一個步驟「自己說過關」，必須交由**獨立 Subagent（除了自己的審查表，不改任何檔案）** 依原文與實聽查核。
2. **只改發音層，不污染字幕**：所有發音替換僅存在於獨立的覆寫字典（見 [zh_pronunciation.template.json](./templates/zh_pronunciation.template.json)），送進 TTS 前替換、寫入 `.srt` 前必須反向還原。
3. **零碰撞與最小干預**：已由實聽確認念對的高頻詞不強行替換；新增替換字之前，必先檢查不會與原稿其他片段發生反向還原碰撞。
4. **區分「業界連讀成詞縮寫（Word-like Acronyms）」與「逐字母拼讀縮寫（Initialisms）」**：嚴禁因為預設發音糊讀就把所有英文縮寫一律用連字號拆成逐字母拼讀（例如把 `SRAM` 拆成 `S-R-A-M`、`Boot ROM` 拆成 `Boot, R-O-M`、`Lint` 拆成 `L-I-N-T`、`RTOS` 拆成 `R-T-O-S`、`QEMU` 拆成 `Q-E-M-U`）。凡業界慣例連讀成詞的專有名詞，必須優先以音節切分、雙寫尾音或後置逗號等英語同音拼寫引導 TTS 念出自然單字讀音，並經實聽確認無糊音。

---

## 四階段標準作業流程（SOP）

### Stage 1｜唯讀文本預審 Subagent（`zh-polyphone-reviewer`）
1. 定義獨立 Subagent（不改任何檔案，只回報建議）全面掃描腳本中所有中文旁白欄位。
2. 參考實戰地雷清單 [pronunciation-patterns.md](./references/pronunciation-patterns.md)，挑出高風險破音詞（如 `重開`、`重蓋`、`重工`、`重跑`、`一行`、`調效能`、`量測`、`得等`、`得在`、`行號`、`能為`）與易連讀縮寫。
3. 將建議條目寫入專案字典（例如 `scripts/zh_pronunciation.json`），並執行碰撞驗證工具確認退出碼為 `0`：
   ```powershell
   python .agents/skills/audio-readout-qa-skill/scripts/check_overrides.py --mode collisions --script scripts/script.json --overrides scripts/zh_pronunciation.json
   ```

### Stage 2｜TTS 合成＋字幕還原層＋單幕快取
1. 在合成管線中載入覆寫字典：
   - **合成前**：`apply_zh_pronunciation(text)` 將 `display -> tts` 套用於送進 TTS 的文字。
   - **字幕產生後**：`restore_zh_display(text)` 依 `reversed(overrides)` 將 `tts -> display` 還原，確保 `.srt` 顯示正確繁體中文原字與英文縮寫。
2. 為每幕保存單獨 `.mp3` 與 `.cues.json` 快取，並提供 `--skip-existing` 與 `--only-zh` 旗標，讓後續局部修音可在數秒內重組全片。

### Stage 3｜分章平行實聽 Audio QA Subagent（`zh-audio-qa-auditor`）
1. 定義獨立稽核員 Subagent（除了自己的審查表，不改任何檔案），按章節平行分派（每組約 2–5 幕），能播放聲音的環境直接聽 `.mp3`，並逐句對照腳本原文；不能的環境見第 3 點。
2. 查核重點：
   - 中文破音字實際聲調是否正確且自然；
   - 英文縮寫是否誤讀為英文單字或怪詞（例如 `HAL -> hell`、`Netlist -> Netflix`、`EDA -> ee-dah`、`SRAM -> shrem`、`RTL -> RTO`、`Boot ROM -> 布朗`、`M-Mode -> Ammo`、`AXI4 -> ax-ee 4`）；
   - **是否過度拆字母（Over-spelling）**：檢查業界慣例連讀成詞的專有名詞（如 `SRAM`、`Boot ROM`、`Lint`、`RTOS`、`QEMU`）是否被誤拆成逐字母拼讀（`S-R-A-M`、`R-O-M`、`L-I-N-T`、`R-T-O-S`、`Q-E-M-U`），確保聽感自然地道；
   - 中英混讀異常斷句（如連字號 `64-bit`、頓號接英文、`一 byte -> 一百`）。
3. **不能播放聲音的環境（例如 Claude Code）**：改用 `projects/cva6-riscv-tutorial/scripts/check_speech.py` 轉成文字逐幕比對（它讀的是該專案的目錄結構，需要專案內的 `.venv` 和 `scripts/requirements.txt`；新的影片專案要一起複製過去，投影片的配音則要另外轉文字比對），審查表的 `note` 寫明「語音辨識比對，沒有人實聽」，並列出要請使用者試聽的時間點。語音辨識可能漏掉聲調錯誤，不可以寫成已經聽過，所以還要做第 4 點的聲學比對。
4. **聲學比對（中文旁白裡的英文詞）**：語音辨識認得出這個詞，不代表念對了。實例：`way` 辨識正確，但尾音上揚，使用者聽成「威」，應該像「位」。用 [compare_pronunciation.py](./scripts/compare_pronunciation.py) 量音高走向和發音差距（需要 `numpy`、`ffmpeg`，以及合成時存下的 `<音檔>.words.json`）：
   ```bash
   C=.agents/skills/audio-readout-qa-skill/scripts/compare_pronunciation.py
   python $C --scan output/ep02/audio/*_zh.mp3            # 列出尾端上揚的英文詞，上揚最多的在前
   python $C way output/ep02/audio/ch02_s03_zh.mp3        # 一個詞每次出現時的音高：上揚、平或下降
   python $C "cache line" 新版*.mp3 --ref 認可的錄音.mp3   # 和使用者認可過的錄音比較
   ```
   - 尾端上揚只是線索，不等於念錯：2026-12-23 請使用者聽了上揚最多的 12 個詞（core、page、PTE 等，上揚 6～14 個半音），全部都可以接受；念錯的 `way` 只上揚 5.5 個半音。所以同一個詞只挑一句，最多十幾句給使用者聽，沒聽過之前不要自己改。
   - 字尾是 n、m、ng 的詞要看「鼻音收尾」：`line` 的鼻音只比母音小聲 10 dB 左右、又短，使用者就聽成「賴」；加強到 -8～-5 dB、180 ms 後可以接受。
   - 「距離」是頻譜差距，不含音高；只能在同一個參考錄音之下互相比較，沒有「低於多少就對」的門檻。
   - 量測只用來找可疑的地方和說明原因，不能寫成「有人聽過」，也不能取代使用者的決定。
5. 用 `python3 scripts/qa_gate.py template <專案>/<單元> speech.<zh|en>` 產生審查表，由審稿員自己逐幕填寫；審稿員除了這份審查表，不改任何檔案。沒有這份紀錄，出片腳本會停下來（見根目錄 `README.md` 的「檢查沒做完就不能出片」）。
6. 嚴格要求輸出逐幕 `PASS` / `FAIL` 報告；任何 `FAIL` 需給出精準 1:1 替換建議。

### Stage 4｜定向重產、複驗閉環與雙語同步重組
1. 彙整所有 `FAIL` 項目補進 `zh_pronunciation.json`，再次執行 `check_overrides.py --mode collisions` 確認零碰撞。
2. 只刪除 `FAIL` 幕次對應的 `*_zh.mp3` 與 `*_zh.cues.json`，以 `--skip-existing --only-zh` 快速重產，再透過 `send_message` 通知對應稽核員實聽複驗至全數 `PASS`（最多閉環 2 輪）。
   **使用者說某個詞念不好時**：先用 `compare_pronunciation.py` 量出是音高還是發音的問題，再錄幾種寫法（原拼法、加引號、換標點、同音的中文字），用同一支腳本淘汰問題還在的版本，剩下的用傳檔案工具直接傳給使用者試聽，再用選單（AskUserQuestion）讓使用者選。不要為了讓語音辨識通過而改寫英文拼法。使用者選定的念法套用到全部出現的地方，但**同一種寫法在不同句子裡音高會不同**，每一處都要再量一次。
   **怎麼改拼法都念不好時**：用同一個聲音念一句英文，把念得好的那個詞剪出來，接進中文句（實例：`cache line` 取自英文句「One cache line never moves.」，n 後面接 n，鼻音自然又長又清楚）。做法見 `projects/cva6-riscv-tutorial/scripts/spoken_clips.py` 和 `spoken_clips_zh.json`；剪出來的音檔要收進專案，重做配音時會自動接回去。
3. **關鍵防踩雷**：若影片具備雙語音軌（如中文＋英文），在所有修音定案後、進入視訊算圖前，**務必執行一次不帶 `--only-zh` 的全片快取重組**（`--skip-existing`），讓中英 `.m4a` 與 `timeline.json` 使用同一份最新時槽長度重新對齊。
4. 執行字幕零外洩與單調性驗證，確認退出碼為 `0`：
   ```powershell
   python .agents/skills/audio-readout-qa-skill/scripts/check_overrides.py --mode srt --srt output/<tag>.zh.srt --overrides scripts/zh_pronunciation.json
   ```
