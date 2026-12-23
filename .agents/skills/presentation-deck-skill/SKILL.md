---
name: presentation-deck-skill
description: >-
  Use this skill when the user wants to generate presentation slide decks instead of (or in
  addition to) rendering videos—producing both interactive Plan C HTML5 web slides and native
  editable PowerPoint (.pptx) decks in Traditional Chinese (zh-TW) and English (en-US) with
  speaker notes, either derived from scripts/script.json or authored for a brand-new topic.
---

# Presentation Deck Skill（互動網頁簡報 HTML ＋ 原生可編輯 PPTX）

本技能在不改動、不中斷既有 Remotion 影片產製管線的前提下，新增一條輕量化的**雙語簡報交付分支**：由單一來源 `scripts/slides.json` 同步輸出 **繁體中文（`zh-TW`）** 與 **英文（`en-US`）** 兩套簡報，各包含：
1. **Plan C 互動式網頁簡報（`<slug>_zh.html` / `<slug>_en.html`）**：單檔可攜、16:9 等比縮放、鍵盤翻頁／全覽格線／演講者備忘稿與計時器／一鍵中英切換／瀏覽器列印匯出 16:9 深色 PDF。
2. **原生可編輯 PowerPoint 簡報（`<slug>_zh.pptx` / `<slug>_en.pptx`）**：零第三方套件依賴生成標準 ECMA-376 OOXML，保留獨立可編輯文字方塊、原生圖解卡片與完整演講者備忘稿（Speaker Notes）。

> 僅需交付簡報時，可**直接跳過**影片管線的 Phase 3（TTS 配音實聽）、Phase 6（Remotion GPU 算圖封裝）與 Phase 7（YouTube 封面）。

---

## Stage 1｜建立或同步雙語簡報規格（`scripts/slides.json`）

1. **從既有影片腳本轉換（現有主題）**：
   ```bash
   python3 .agents/skills/presentation-deck-skill/scripts/init_deck_from_script.py \
     --script scripts/script.json \
     --output scripts/slides.json \
     --slug ai-driven-chip-design \
     --include-dividers
   ```
   - 自動生成封面（`cover`）、議程（`agenda`）、章節轉場（`section`）、內容頁（`hybrid` / `ai_illustration` / `diagram`）與謝幕（`closing`），並將 `narration_zh` / `narration_en` 寫入 `notes_zh` / `notes_en`。
   - 產出後請將 `title_zh`、`subtitle_zh`、`bullets_zh` 與 `visual` 圖解物件本地化為道地台灣繁體中文與簡潔精準的美式工程英文。
2. **從零建立新簡報主題**：
   - 複製起始範本 [slides.template.json](./templates/slides.template.json) 為 `scripts/slides.json`（或指定檔名），依 [deck-schema-and-design.md](./references/deck-schema-and-design.md) 填入 7 種 `layout` 與 5 種 `visual.kind` 圖解結構。
3. **故事連貫檢查（先做）**：文字稿編輯完，先跑 [story-coherence-flow-check](../story-coherence-flow-check/SKILL.md)，確認每一頁都從前一頁接得過來；通過之後才審用詞。
4. **用語與公開邊界檢查**：
   - 串接 [srt-wording-qa-skill](../srt-wording-qa-skill/SKILL.md) 規範，嚴格區分台灣 `zh-TW`（`投片`、`死結`、`序列`、`平行`、`對應`、`地端部署`、`數位分身`、`平台`）與美國 `en-US` 工程用語，並維持 0 機密禁詞。

---

## Stage 2｜AI 配圖與視覺檢查（可選，串接 `image-gen-skill`）

1. 若沿用現有專案，可直接指向 `assets/illustrations/*.png` 與 `assets/thumbnails/*.png`。
2. 若為新簡報需新增配圖，依 [image-gen-skill](../image-gen-skill/SKILL.md)（Mode B）生成 `16:9` 深海藍（`#0B1020`）無字插畫至 `assets/illustrations/<slide_id>.png`，並逐張目視確認 **0 殘字／錯字／亂碼**。
3. 所有圖片在輸出 HTML 與 PPTX 時會自動依真實寬高比置中裁適（不拉伸變形），PPTX 亦會對重複圖片（如品牌 Logo）自動去重共用。

---

## Stage 3｜一鍵生成中英文互動 HTML 與原生 PPTX

在 repo 根目錄執行整合編譯器，於 `projects/<slug>/output/slides/` 產出 4 份成品（並可同時執行自動化驗收）。`--deck`、`--output-dir` 的相對路徑都以 `--root` 為基準：

```bash
python3 .agents/skills/presentation-deck-skill/scripts/build_decks.py \
  --root projects/<slug> \
  --formats html pdf pptx \
  --verify
```

- 省略 `--root` 時，從 `--deck` 推回 project 根目錄（`--deck projects/<slug>/scripts/slides.json` → `projects/<slug>`）；推不出來，或推出來的是 repo 根目錄，會直接報錯。
- `--output-dir` 若落在 repo 內但不在該 project 底下（例如 repo 根目錄的 `output/slides`）會報錯；指到 repo 外（如暫存資料夾）則允許。

產出檔案（位於 `projects/<slug>/` 之下）：
- `output/slides/<slug>_zh.html`（繁體中文互動網頁簡報）
- `output/slides/<slug>_en.html`（英文互動網頁簡報）
- `output/slides/<slug>_zh.pptx`（繁體中文原生可編輯 PowerPoint）
- `output/slides/<slug>_en.pptx`（英文原生可編輯 PowerPoint）

正式版會先確認用詞、配音、圖片的檢查和使用者的核准，缺一項就停下來；只想先看效果，加 `--draft`（輸出到 `output/slides/draft/`，檔名含 `_draft`）。

亦可單獨呼叫子腳本（只供預覽；正式版一律用 `build_decks.py`，它會記錄成品的檢查結果）：
- 僅產 HTML：`build_web_deck.py --deck scripts/slides.json --lang zh --output output/slides/<slug>_zh.html --peer-file <slug>_en.html`
- 僅產 PPTX：`build_pptx_deck.py --deck scripts/slides.json --lang en --output output/slides/<slug>_en.pptx`

### Plan C 互動網頁簡報快捷鍵與 PDF 匯出

| 按鍵 | 功能說明 |
| :--- | :--- |
| `→` / `Space` / `PageDown` | 下一步動畫或下一頁（`Shift + →` 直接跳下一頁） |
| `←` / `PageUp` | 上一步動畫或上一頁（`Shift + ←` 直接跳上一頁） |
| `Home` / `End` | 跳至首頁 / 末頁 |
| `G` / `Esc` | 開啟／關閉全覽縮圖格線（點擊任意頁立即跳轉） |
| `N` / `S` | 開啟／關閉演講者備忘稿與計時器抽屜 |
| `L` | 切換中／英文版（保留目前頁碼 `#slide-N`） |
| `A` | 切換逐步顯示動畫開關 |
| `F` | 進入／離開全螢幕簡報模式 |
| `P` | 觸發列印，選擇 **另存為 PDF**（已內建 `@page { size: 1920px 1080px; margin: 0; }` 與背景顯色，可直接輸出 16:9 深色簡報 PDF） |
| `?` | 顯示快捷鍵說明面板 |

---

## Stage 4｜自動化品質閘門驗收（`verify_deck.py`）

獨立執行或透過 `build_decks.py --verify` 觸發：

```bash
python3 .agents/skills/presentation-deck-skill/scripts/verify_deck.py \
  --root projects/<slug> \
  --formats html pdf pptx
```

驗收紅線（須全數 `PASS`）：
1. **機密禁詞 0 命中**（對齊 `scripts/validate_script.py` 黑名單）。
2. **台美半導體專業用語 0 `ERROR`**（即時載入 `srt-wording-qa-skill` 之 `ZH_RULES` / `EN_RULES`）。
3. **英文版 0 中文字串**：`_en.html` 與 `_en.pptx`（含頁面文字與演講者備忘稿）不得出現任何 CJK 字元。
4. **HTML 結構與互動完整性**：所有頁數吻合 `slides.json`、內嵌圖片可解析、互動控制與列印 CSS 完整。
5. **PPTX OOXML 結構完整性**：ZIP 校驗無損、所有 `.xml`/`.rels` 解析無誤、`[Content_Types].xml` 與關聯目標完整、圖片為合法 PNG/JPEG、每頁皆含對應演講者備忘稿。

---

## Stage 5｜逐頁看成品

`verify_deck.py` 只檢查結構和用詞，看不出文字超出、重疊或圖文不符。成品輸出後，由沒有參與製作的審稿員逐頁看（Claude Code 可以直接讀 PDF 的頁面）。用 `python3 scripts/qa_gate.py template <專案>/<單元> picture.<zh|en>` 產生審查表，由審稿員自己逐頁填寫；審稿員除了這份審查表，不改任何檔案。沒有這份紀錄，就不能交付（見根目錄 `README.md` 的「檢查沒做完就不能出片」）。

---

## 參考資料與附帶工具

- **Schema 規格、7 種版型與 5 種圖解設計規範**：[deck-schema-and-design.md](./references/deck-schema-and-design.md)
- **新主題起始範本**：[slides.template.json](./templates/slides.template.json)
- **腳本轉檔工具**：[init_deck_from_script.py](./scripts/init_deck_from_script.py)
- **互動網頁簡報生成器**：[build_web_deck.py](./scripts/build_web_deck.py)
- **原生 PPTX 生成器**：[build_pptx_deck.py](./scripts/build_pptx_deck.py)
- **雙語整包建置器**：[build_decks.py](./scripts/build_decks.py)
- **自動化品質檢核器**：[verify_deck.py](./scripts/verify_deck.py)
