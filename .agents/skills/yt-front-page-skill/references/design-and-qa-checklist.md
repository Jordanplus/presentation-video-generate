# YouTube 封面設計規範、Prompt 範本與實戰踩雷清單

本參考文件彙整實戰驗證的 16:9 YouTube 高點擊率封面版型、無字 3D 底圖提示詞範本、Windows / Remotion 渲染防呆細節，以及跨專案備援流程。

---

## 1. YouTube 硬性規格與構圖安全區（`1280×720`）

| 項目 | 規範值 | 說明 |
| :--- | :--- | :--- |
| 畫布解析度 | `1280 × 720` px | 標準 16:9；支援高畫質縮圖與手機縮圖清晰度 |
| 檔案大小上限 | `<= 2,097,152` bytes（`2 MB`） | 建議交付高畫質 JPG（`ffmpeg -q:v 2`，約 200–400 KB）並保留 PNG 母檔 |
| 右下角避讓區 | `x > 1070, y > 625` | YouTube 播放器固定於右下角顯示片長標籤（如 `18:38`），嚴禁放置關鍵字或圖卡 |
| 左右黃金比例 | 左文 ~52–55% ／ 右圖 ~45–48% | 左側鋪設暗化漸層遮罩（`rgba(6,10,22,0.92)` → 透明）確保手機小圖高對比可讀 |

---

## 2. 高點擊率排版階層與配色公式

1. **頂部導覽列（`y ≈ 26px`）**：左側雙色短橫線 ＋ 系列識別文字（如 `AI-DRIVEN CHIP DESIGN | SoC 深度技術解析`）；右側置入真實品牌 Logo（如 `arvinsa-logo-reverse.png`，高約 `30px`）。
2. **左上斜切徽章（`skewX(-10deg)`）**：亮橘金漸層（`#FBBF24` → `#F59E0B`）＋ 極粗深黑字，交代主題標籤。
3. **三行超大主標**：
   - 第 1 行：純白（點出痛點或核心懸念）
   - 第 2 行：純白（或把關鍵詞跳電光青 `#22D3EE`）
   - 第 3 行：亮金橘漸層（`#FEF08A` → `#FBBF24` → `#F59E0B`，點出反轉或價值主張）
4. **左下斜切重點膠囊（`skewX(-8deg)`）**：深紅漸層（`#E11D48` → `#991B1B`）＋ 粗白字，收斂核心關鍵詞。

---

## 3. 無字 3D 主視覺底圖 Prompt 範本（供 `image-generator` 平行生成）

**共通負向約束（務必附加於每段 Prompt 結尾）**：
> `STRICT NEGATIVE CONSTRAINT: ABSOLUTELY NO text, NO letters, NO words, NO numbers, NO code characters, NO logos, and NO watermarks anywhere in the image. Left 52% of the frame must remain clean dark deep-sea navy (#060A15) negative space with soft vignette for typography overlay. Bottom-right corner must stay dark and subdued.`

* **V1｜架構圖解底座流**：
  > 16:9 widescreen cinematic 3D tech YouTube thumbnail background. Left 52% clean dark deep-sea navy negative space. Right 48% lower section features a sleek 3D translucent frosted glass rectangular pedestal resting on a dark shallow-DOF motherboard, emitting warm amber-gold (#F59E0B) rim light and electric cyan (#22D3EE) top holographic glow, with subtle vertical cyan light rays rising into clean dark space above. Octane Render look.
* **V2｜電影級 3D 水晶全像核心流**：
  > 16:9 movie-poster-grade 3D macro hardware background. Left 52% ultra-dark deep navy negative space. Right 48% shows a dramatic 3/4 perspective translucent crystal-glass 3D processor floating above a dark silicon motherboard, pulsing internally with intertwined electric cyan and fiery amber-gold neural network light filaments and concentric holographic rings. Volumetric god-rays, Octane Render.
* **V3｜3D 光橋變革流**：
  > 16:9 futuristic 3D isometric tech architecture background. Left 52% clean midnight-blue negative space. Right 48% displays a bottom-to-top illuminated light-bridge: lower-right dark metallic silicon base with warm amber-gold edge light, rising through stacked translucent electric-cyan holographic circuit layers and vertical digital light streams into a radiant golden-cyan neural light sphere at upper-right.

---

## 4. 實戰踩雷防呆清單（Windows / Remotion）

1. **Variable Font 字重掉回細體**：Windows 內建 `NotoSansTC-VF.ttf` 在 Chromium 下僅設 `fontWeight: 900` 有時會失效，必須同時加 `fontVariationSettings: '"wght" 900'` 並從實算圖肉眼確認筆畫夠粗。
2. **漸層字搭配 `textShadow` 破圖**：使用 `backgroundClip: "text"` ＋ `WebkitTextFillColor: "transparent"` 時不可同時設 `textShadow`（陰影會蓋在透明文字上變髒）；應改用 `filter: "drop-shadow(0 6px 16px rgba(2,6,23,0.96)) drop-shadow(0 2px 3px rgba(2,6,23,1))"`。
3. **中文標點觸發意外換行**：第一行（如「晶片還沒做出來，」）若寬度接近容器上限，最後一個字與逗號容易掉到下一行擠壓版面；主標每一行都必須加上 `whiteSpace: "nowrap"`，中文建議 `~70–74px`、英文 `~52–56px`。
4. **禁用 CSS `backdropFilter`**：遵守本專案 GPU ANGLE 渲染安全規範，所有懸浮卡片改用高不透明度深色實底（如 `rgba(9, 15, 30, 0.93)`）＋ 亮邊框 ＋ `boxShadow`。
5. **Remotion 4.0 `<Still>` 型別約束**：元件 Props 介面需 `extends Record<string, unknown>` 且屬性為可選並附預設值，才能直接傳入 `<Still component={...} />` 通過 `tsc --noEmit`。
6. **Windows 算圖旗標**：執行 `npx.cmd remotion still` 時一律加上 `--gl angle`；若跨專案環境無 GPU 可改試 `--gl swiftshader`。

---

## 5. 跨專案備援路線（無 Remotion 時）

若將本技能用於沒有 Remotion 的影片專案：
1. **備援路線 A（推薦，效果等同 Remotion）**：撰寫單一獨立 `1280×720` HTML/CSS/SVG 檔（嵌入本地底圖、Logo 與 `@font-face` / 本機 `Noto Sans TC`），以 Playwright 或本機 Edge/Chrome `--headless --screenshot --window-size=1280,720` 截圖輸出 PNG，再用 `ffmpeg -q:v 2` 轉 JPG 並執行 `verify_thumbnail.py`。
2. **備援路線 B（輕量腳本）**：使用 Python `Pillow`（`ImageFont.truetype("NotoSansTC-VF.ttf", ...)` 並設定 variation axis `wght=900`）合成底圖、暗化遮罩、斜切色塊與文字，輸出後同樣執行目視 QA 與 `verify_thumbnail.py`。
