---
name: story-coherence-flow-check
description: >-
  Story coherence and flow check of a video script (`scripts/script.json`) or slide deck
  (`scripts/slides.json`), zh and en: does every scene or slide follow from the one before, is every
  question that is asked also answered, does the work keep one aim from start to end. Use it as the
  FIRST check, every time the text of a project has been written or edited, before
  `srt-wording-qa-skill`, voice, pictures or rendering; also when scenes are added, removed or
  reordered, and whenever the user says a passage jumps, does not connect, feels abrupt or has no
  thread (沒有延續性、不連貫、銜接、跳太快、為什麼突然講這個、故事線、鋪陳).
---

# 故事連貫檢查（Story Coherence & Flow Check）

文字稿寫完或改完之後的**第一步**。這一步通過，才審用詞、配音和畫面。

**為什麼要單獨一步**：用詞、配音、畫面的審稿都是一幕一幕看，每一幕單獨看都對，接在一起卻可能讓觀眾愣住。
這種問題也最貴：等配音和畫面做完才發現，那幾幕要全部重錄、重審。

**流程位置**：文字稿 → `validate_script.py` → **本 skill** → [srt-wording-qa-skill](../srt-wording-qa-skill/SKILL.md) → 配音 → 畫面。
`qa_gate.py template … wording.<語言>` 在這一步通過之前不會產生用詞審查表。

## 步驟

### 1. 產生審查表
```bash
python3 scripts/qa_gate.py template <專案>/<單元> flow.zh     # 英文是 flow.en
```
- `whole`：整部作品的主線。順序或任何標題改了，就要重審。
- 每一幕的 id：**從前一幕接到這一幕**，以及這一幕交代的事。這一幕或前一幕改了，就要重審。

### 2. 第一位代理：像第一次看的觀眾一樣，從頭讀到尾
交給沒有參與寫稿的代理，中文、英文各一位。提示裡要說明觀眾是誰、已經懂什麼。系列作品還要給前一集的結尾。
```bash
python3 .agents/skills/story-coherence-flow-check/scripts/read_through.py <script.json> --lang zh            # 只有觀眾聽到的內容
python3 .agents/skills/story-coherence-flow-check/scripts/read_through.py <script.json> --lang zh --joints   # 只看交接處，和「剛才」「上一集」這類指向別處的句子
```
1. **先整份讀一次，中間不回頭**，記下每個停下來想「為什麼現在講這個」的地方。觀眾不能倒回去查，所以第一次讀的感覺就是證據；先看過後面才說得通的，不算接得上。
2. 再用 `--joints` 逐一看每個交接處，對照 [flow-patterns.md](references/flow-patterns.md) 的七種問題。
3. 寫下主線：開場問了什麼、答應要做什麼、每一章做了哪一部分、結尾有沒有回答。

每個問題要寫：哪一幕到哪一幕、觀眾會卡在哪、**可以直接替換的原句和新句**。改法愈小愈好，通常在開頭或結尾補一句就夠。
只報告思路斷掉的地方，不報告用詞喜好；換章時清楚說了「接下來看……」，就算接得上。

嚴重程度分兩級：
- **會停下來想**：觀眾會問「為什麼突然講這個」。填 `REVISE`。
- **輕微**：讀稿時才會注意到。填 `PASS`，在 `note` 寫明建議，一併列給使用者選。

### 3. 第二位代理：反過來懷疑每一條
把第一位的發現交給另一位代理，請它設法推翻：一般觀眾其實跟得上嗎？改了會不會更長、更差、技術上變錯？新句子有沒有先把後面的答案講掉？
留下站得住的，並把替換句改得更短、更自然。由第二位更新審查表：被推翻的改成 `PASS`，在 `note` 寫理由；留下的把 `note` 換成新的句子；`whole` 的 `note` 也要和最後結果一致。第二位自己也要從頭讀一次，補上第一位漏掉的。

作品已經有畫面時，還要確認新句子沒有刪掉畫面用來對時間的片語（影片場景檔裡的 `at("中文", "English")`），刪掉會讓算圖失敗。

審查表由審稿的代理填寫，`by` 寫「flow reviewer (independent agent), 日期」。審稿的代理只能改審查表；寫稿的人不能代填，也不要動 `fingerprint`。

### 4. 列給使用者，同意後才改
一次列出全部，會停下來想的排前面：問題一句話，加上現在的句子和建議的句子。中英文意思要一起改。使用者用一般的話同意即可。

### 5. 改完重審
改 `script.json` → `validate_script.py` → 重跑 `template`（只會留下改過的幕和它的下一幕）→ 只重審那幾項。全部 `PASS` 才進入用詞審稿。

後面的步驟（用詞、配音）又改了旁白時，這幾幕會回到「審過之後又改了」，同樣只重審那幾項。只換一個詞的，確認前後仍接得上就好。

## 和使用者說話時
用「接不起來」「觀眾會停下來想」這種說法，直接引用那兩幕的句子。不要用「敘事弧線」「過場張力」之類的行話。
