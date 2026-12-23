---
name: srt-wording-qa-skill
description: >-
  Use this skill right after generating bilingual scripts (`scripts/script.json`,
  `docs/bilingual-script.md`) or `.zh.srt`/`.en.srt` subtitles—before TTS synthesis
  (`audio-readout-qa-skill`) and as a final subtitle gate—to enforce authentic Taiwan
  semiconductor/IC design terminology (`zh-TW`) and idiomatic US semiconductor/EDA
  engineering English (`en-US`) via automated linting and de-correlated read-only
  subagent review.
---

# SRT & Script Wording QA Skill（台美半導體與 IC 設計雙語用語稽核）

本技能規範教學腳本與字幕檔的**台灣半導體／IC 設計專業慣用語（`zh-TW`）與美國矽谷／EDA 工程師地道英文（`en-US`）雙重審查閉環**。

- **管線定位**：`scripts/script.json` 撰寫與 `validate_script.py` → [story-coherence-flow-check](../story-coherence-flow-check/SKILL.md)（故事連貫，先通過才審用詞）→ **`srt-wording-qa-skill`** → [audio-readout-qa-skill](../audio-readout-qa-skill/SKILL.md)（破音字與發音）→ [image-gen-skill](../image-gen-skill/SKILL.md) → [video-storyboard-render-qa-skill](../video-storyboard-render-qa-skill/SKILL.md)；並在最終 `.zh.srt` / `.en.srt` 產出後再執行一次字幕終端複驗。

---

## 核心原則（Core Principles）

1. **寫稿與審稿去相關（De-Correlation）**：不得由撰寫腳本的同一個步驟自行宣告用詞地道，必須由**獨立 Subagent（除了自己的審查表，不改任何檔案）** 分別從「台灣 IC 設計廠工程師」與「美國矽谷 SoC 架構師」視角逐幕把關。
2. **用語層與發音層分離**：
   - **`srt-wording-qa-skill`（本技能）**：負責修正文稿與 `.srt` 字幕顯示的真實文字，確保專業術語精準且無中國大陸譯詞或中式英文。
   - **`audio-readout-qa-skill`**：僅在 `zh_pronunciation.json` / `en_pronunciation.json` 調整 TTS 念法，絕不污染字幕文字。
3. **台灣 IC 設計業界真實口語慣例**：台灣半導體工程師習慣中英夾雜且直接沿用英文關鍵專詞（如 `Pre-Silicon`、`Tape-Out`、`Respin`、`Bring-Up`、`EVB`、`SoC`、`RTL`、`DV`、`UVM`、`STA`、`CDC/RDC`、`Lint`、`PPA`、`Sign-off`、`Scoreboard`），嚴禁生硬直譯，更要徹底杜絕中國大陸用語（如 `流片`、`芯片`、`內存`、`寄存器`、`總線`、`固件`、`軟件`、`硬件`、`調試`、`仿真`、`串行`、`並行`、`死鎖`、`映射`、`不定態`、`握手`、`數位孿生`、`本地部署`）與繁體異體字混用（如 `平台` vs `平臺`）。
4. **美國矽谷／EDA 工程師真實表達**：檢查動詞搭配與技術準確度（例如 Linux kernel 是 `boot` 而非 `mount`，晶片是 `is mounted/socketed onto a bring-up board (EVB)` 而非主動 `mounts onto a test board`，硬體碼應稱 `RTL code` 而非籠統的 `hardware code`，時間量級用 `weeks or months of wall-clock time` 而非 `hundreds of thousands of minutes`）。
5. **兼顧雙語節奏平衡**：任何文稿修訂完成後，務必重跑 `python3 scripts/validate_script.py`，確保 0 禁詞與中英時長比例維持 `<= 1.35x`。

---

## 四階段標準作業流程（SOP）

### Stage 1｜自動化詞彙與語法靜態掃描
在啟動 AI 人工語意審稿前，先執行零外部相依掃描腳本抓出明確地雷詞彙：
```bash
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py --script scripts/script.json
# 若為簡報規格檔：
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py --slides scripts/<deck>.json
```
- 掃描範圍涵蓋 `meta` 標題、各章中英文標題、`on_screen_title`、`on_screen_bullets`、`narration_zh` 與 `narration_en`（以及 `slides.json` 全數 `*_zh` / `*_en` 欄位）。
- 內建 **`ZH099` 零簡體字門檻**：只要中文欄位出現簡體專用字即回報 `ERROR`。
- `ERROR` 代表明確簡體字、陸式用語、錯別異體或英文技術誤用；`WARN` 代表須依語境判定的邊界用語。

### Stage 2｜雙語平行獨立 Subagent 深度審查
定義並**平行啟動**兩個獨立審稿 Subagent，逐幕檢查 `scripts/script.json`。用 `python3 scripts/qa_gate.py template <專案>/<單元> wording.<zh|en>` 產生審查表，由審稿員自己逐幕填寫；審稿員除了這份審查表，不改任何檔案。沒有這份紀錄，出片腳本會停下來（見根目錄 `README.md` 的「檢查沒做完就不能出片」）。

1. **`tw-semi-wording-reviewer`（台灣半導體與晶片設計用語審稿員）**：
   - 角色設定：台灣一線 IC Design House（如聯發科／瑞昱／聯詠等級）資深 SoC 架構師兼技術審稿編輯。
   - 必讀規範：[tw-semiconductor-glossary.md](./references/tw-semiconductor-glossary.md)。
   - 審查重點：是否混入陸式譯詞、台灣業界不習慣的生硬翻譯、口語過度書面化或中英混排標點不順；逐幕回報 `PASS` 或 `REVISE`，並提供 1:1 可直接替換的原句／改寫句。
2. **`us-semi-wording-reviewer`（美國半導體與 EDA 英文用語審稿員）**：
   - 角色設定：美國矽谷資深 Pre-Silicon / SoC Principal Architect 兼技術總編。
   - 必讀規範：[us-semiconductor-style.md](./references/us-semiconductor-style.md)。
   - 審查重點：`narration_en` 與 `on_screen_title` / `on_screen_bullets` 的動詞搭配、專有名詞大小寫、比喻一致性與美式口語自然度；逐幕回報 `PASS` 或 `REVISE`，並提供 1:1 可直接替換的原句／改寫句。

### Stage 3｜彙整稽核報告、核准修訂與驗證
1. 將 Stage 1 自動化掃描與 Stage 2 兩位獨立 Subagent 的審查意見彙整為 `docs/wording-qa-report.md`，呈交使用者確認修訂清單。這份報告給使用者看；`docs/qa/wording.*.json` 給程式確認，兩份都要。
2. 使用者核准後更新 `scripts/script.json`，立即執行以下驗證（均須通過）：
   ```bash
   python3 scripts/validate_script.py
   python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py --script scripts/script.json
   ```
3. 改過的幾幕重跑 `qa_gate.py template` 並重審，全部 `PASS` 後，請使用者在對話中輸入「核准 <單元> 用詞」。
4. **跨技能聯動檢查**：文稿更新後，進入 [audio-readout-qa-skill](../audio-readout-qa-skill/SKILL.md) 重新執行 `check_overrides.py --mode collisions`，確認新導入的台灣用語（如 `投片`、`死結`、`交握`、`地端部署`）無破音誤讀或覆寫碰撞。

### Stage 4｜最終字幕終端防外洩驗收
音訊與字幕建置完成後（`output/<tag>.zh.srt`、`output/<tag>.en.srt`），於封裝影片前再執行一次 SRT 終端驗證，確保沒有遺漏修訂或誤植詞彙：
```bash
python3 .agents/skills/srt-wording-qa-skill/scripts/check_wording.py \
  --zh-srt output/<tag>.zh.srt \
  --en-srt output/<tag>.en.srt
```

---

## 參考資料與附帶工具

- **台灣半導體／IC 設計專業詞彙對照表**：[tw-semiconductor-glossary.md](./references/tw-semiconductor-glossary.md)
- **美國矽谷半導體／EDA 英文規範**：[us-semiconductor-style.md](./references/us-semiconductor-style.md)
- **腳本與 SRT 自動用語掃描器**：[check_wording.py](./scripts/check_wording.py)
