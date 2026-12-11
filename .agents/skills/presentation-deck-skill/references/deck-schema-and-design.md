# Slide Deck Schema & Design Reference

本文件定義 `scripts/slides.json` 的完整資料結構、7 種頁面版型（`layout`）、5 種程式化圖解（`visual.kind`）、視覺配色規範與 QA 紅線。

---

## 1. 頂層結構（`slides.json`）

```json
{
  "meta": {
    "slug": "ai-driven-chip-design",
    "title_zh": "繁體中文主標題",
    "title_en": "English Main Title",
    "subtitle_zh": "繁體中文副標題",
    "subtitle_en": "English Subtitle",
    "tagline_zh": "從數季縮短至數週 · SoC 前段設計革命",
    "tagline_en": "SoC Front-End Design, from Quarters to Weeks",
    "author_zh": "Arvinsa 技術簡報",
    "author_en": "Arvinsa Technical Deck",
    "date": "2026-12",
    "logo_path": "assets/brand/arvinsa-logo-reverse.png",
    "cover_image": "assets/thumbnails/thumb_bg_v3.png",
    "website": "https://www.arvinsa.ai/en",
    "contact": "mcgrady.chen@arvinsa.ai",
    "theme": "dark-tech"
  },
  "chapters": [
    {
      "chapter_num": 1,
      "title_zh": "章節中文標題",
      "title_en": "Chapter English Title",
      "summary_zh": "簡短章節摘要（選填）",
      "summary_en": "Brief chapter summary (optional)"
    }
  ],
  "slides": []
}
```

---

## 2. 單頁物件欄位（`slides[]`）

| 欄位 | 必備 | 型別 | 說明 |
| :--- | :---: | :--- | :--- |
| `id` | 是 | `string` | 唯一識別碼，例如 `cover`、`agenda`、`ch01_divider`、`ch01_s01`、`closing` |
| `layout` | 是 | `string` | `cover` \| `agenda` \| `section` \| `hybrid` \| `ai_illustration` \| `diagram` \| `closing` |
| `chapter_num` | 否 | `int \| null` | 所屬章節編號（封面／議程／謝幕可為 `null`） |
| `kicker_zh` / `kicker_en` | 否 | `string` | 左上角眉標膠囊文字（建議 ≤ 35 字元） |
| `title_zh` / `title_en` | 是 | `string` | 投影片主標題（建議 1–2 行內，勿過長折行） |
| `subtitle_zh` / `subtitle_en` | 否 | `string` | 副標／單句核心結論（Key Takeaway） |
| `bullets_zh` / `bullets_en` | 否 | `string[]` | 重點條列（建議 3–4 條，每條 ≤ 24 中文字或 14 英文字） |
| `badge_zh` / `badge_en` | 否 | `string` | 醒目重點膠囊（顯示於條列區下方或視覺旁） |
| `image` | 否 | `string \| null` | 相對 repo 根目錄的 PNG/JPG 路徑（`16:9`），用於 `cover`／`hybrid`／`ai_illustration` 主圖 |
| `backdrop_image` | 否 | `string \| null` | 相對 repo 根目錄的 PNG/JPG 路徑（`16:9`），作為全頁情境底圖並自動疊加深色可讀性遮罩（適用 `diagram` / `section` / `closing` 等所有版型） |
| `intro_video` | 否 | `string \| null` | 相對 repo 根目錄的 MP4 路徑（僅適用 `cover` 版型），於網頁簡報開啟封面頁自動靜音播放並可按 `R` 重播，列印 PDF 時自動切換回靜態 `image` |
| `image_caption_zh` / `image_caption_en` | 否 | `string` | 插畫左下角簡短圖說 |
| `visual` | 否 | `object \| null` | 原生程式化圖解（同時於 HTML 與 PPTX 以向量元件／原生物件繪製） |
| `notes_zh` / `notes_en` | 否 | `string` | 演講者備忘稿（HTML 抽屜與 PPTX Speaker Notes） |

---

## 3. 7 種頁面版型（`layout`）

1. **`cover`**：全幅深海藍背景＋選配 `cover_image` 疊加漸層＋主標題、副標題、Tagline 與日期／講者資訊。
2. **`agenda`**：左側導覽摘要＋右側自動依 `chapters` 產生的章節卡片列表；HTML 版點擊章節卡片可直接跳至對應章節首頁。
3. **`section`**：章節轉場大字頁，顯示大號章節編號（`01`–`07`）、中／英文雙對應標題與摘要。
4. **`hybrid`**：左文右圖（或左文字卡＋下方重點＋右側圖解/插畫複合），適合「AI 情境插畫＋關鍵論點」或「關鍵論點＋結構圖解」。當同時提供 `image` 與 `visual` 時，左側呈現標題與條列，右側優先呈現圖框並在下方或旁側襯以插畫。
5. **`ai_illustration`**：以 16:9 AI 情境插畫為主視覺（佔右側 ~56% 或全幅暗化背景），左側乾淨呈現核心論點與 `badge` 結論。
6. **`diagram`**：以 `visual` 原生結構化圖解為主角（佔滿主要版面或搭配精簡條列），適合流程、對比、指標、架構與多欄矩陣。
7. **`closing`**：置中 Arvinsa 品牌標誌、願景結語、官網與聯絡資訊；此頁自動隱藏右上角重複浮水印。

---

## 4. 5 種結構化圖解（`visual.kind`）

### 4.1 `flow`（流程／生命週期節點）
```json
{
  "kind": "flow",
  "steps": [
    {
      "num": "01",
      "label_zh": "系統架構師",
      "label_en": "System Architect",
      "desc_zh": "定義規格與 Memory Map",
      "desc_en": "Defines Spec & Memory Map",
      "accent": "slate",
      "highlight": false
    }
  ]
}
```
- 建議 `3`–`6` 個節點；`highlight: true` 會以發光邊框突顯該關鍵站點。

### 4.2 `compare`（雙欄對比／前後差異）
```json
{
  "kind": "compare",
  "columns": [
    {
      "tag_zh": "傳統串接",
      "tag_en": "LEGACY SERIAL",
      "title_zh": "等待硬體逐站交棒",
      "title_en": "Wait for Hardware Handoff",
      "accent": "red",
      "points_zh": ["規格一改模型即失效", "軟體團隊被迫延後開工"],
      "points_en": ["Spec churn breaks manual models", "Software waits months to start"]
    },
    {
      "tag_zh": "AI 驅動",
      "tag_en": "AI-DRIVEN",
      "title_zh": "規格即虛擬平台與測項",
      "title_en": "Spec Drives VP & Tests Day 1",
      "accent": "emerald",
      "points_zh": ["一份合約同步更新四端輸出", "軟體於 Pre-RTL 即開機驗證"],
      "points_en": ["One contract syncs four outputs", "Full OS boots pre-RTL"]
    }
  ],
  "footer_zh": "關鍵轉折：從線性等待改為平行同步工程",
  "footer_en": "Shift from serial waiting to parallel co-engineering"
}
```

### 4.3 `grid`（3–5 張多欄卡片矩陣）
```json
{
  "kind": "grid",
  "cards": [
    {
      "tag_zh": "SPEED · 10M+ CPS",
      "tag_en": "SPEED · 10M+ CPS",
      "title_zh": "Virtual Platform",
      "title_en": "Virtual Platform",
      "desc_zh": "軟體驅動開機最快，Pre-RTL 即可使用",
      "desc_en": "Fastest OS boot, available pre-RTL",
      "accent": "cyan"
    }
  ]
}
```

### 4.4 `metrics`（大字量化 KPI ＋ 說明）
```json
{
  "kind": "metrics",
  "stats": [
    { "value_zh": "數小時", "value_en": "Hours", "label_zh": "投片回廠後 OS 啟動", "label_en": "Day-1 OS Bring-Up", "accent": "emerald" },
    { "value_zh": "數千萬 USD", "value_en": "$10M+", "label_zh": "先進製程重開光罩代價", "label_en": "Advanced-Node Respin Cost", "accent": "red" }
  ],
  "note_zh": "越早於矽前暴露軟硬體缺陷，邊際修復成本越低",
  "note_en": "Earlier pre-silicon bug detection slashes mask respin risk"
}
```

### 4.5 `architecture`（核心中樞 ＋ 周邊節點）
```json
{
  "kind": "architecture",
  "hub": {
    "title_zh": "單一規格合約 (SSOT)",
    "title_en": "Single Spec Contract",
    "sub_zh": "Reg / Memory Map / IRQ / Timing",
    "sub_en": "Reg / Memory Map / IRQ / Timing",
    "accent": "cyan"
  },
  "nodes": [
    { "title_zh": "Virtual Platform", "title_en": "Virtual Platform", "desc_zh": "SystemC / QEMU 模型同步更新", "desc_en": "Auto-synced SystemC / QEMU models", "accent": "cobalt" }
  ]
}
```

---

## 5. 視覺規範與設計紅線

1. **配色 Token（對齊 `video/src/theme.ts`）**：
   - 背景深藍：`#0B1020`；卡片實底：`#0F172A`；次級表面：`#1E293B`
   - 強調色 Token（`accent` 合法值）：`cyan` (`#22D3EE`)、`cobalt` (`#3B82F6`)、`indigo` (`#6366F1`)、`emerald` (`#10B981`)、`amber` (`#F59E0B`)、`red` (`#F87171`)、`slate` (`#94A3B8`)
   - 文字主色：`#F8FAFC`；次色：`#CBD5E1`；輔助說明：`#94A3B8`
2. **嚴禁與影片字幕安全區混淆**：
   - 簡報無需預留底部 `150px` 字幕區，下方版面可完整運用（僅底部右下角保留頁碼安全邊距 `56px`）。
3. **跨平台效能與安全紅線**：
   - HTML 簡報禁止過度使用重度 `backdrop-filter: blur(...)`（避免大量卡片於列印／低功耗筆電卡頓），改採高對比半透明深底與 1px 細邊框。
   - 英文版簡報（`_en.html`、`_en.pptx`）所有 UI 控件、標題、圖說與備忘稿皆須 **0 CJK 字元**。
   - PPTX 內所有文字均須進行 XML 跳脫與控制字元過濾，圖片依實際像素長寬比計算 `cx`/`cy` EMU，禁止硬拉變形。
4. **免算圖管線對照**：
   - 影片標準 7 階段：`Phase 1 (script)` → `Phase 2 (wording)` → `Phase 3 (TTS)` → `Phase 4 (image)` → `Phase 5 (Remotion)` → `Phase 6 (render/mux)` → `Phase 7 (thumbnail)`
   - **簡報精簡 4 階段**：`Stage 1 (slides.json + wording QA)` → `Stage 2 (illustrations, optional)` → `Stage 3 (build HTML + PPTX)` → `Stage 4 (verify_deck.py)`
