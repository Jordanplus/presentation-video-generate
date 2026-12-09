# 台美半導體專業用語逐幕稽核報告（Wording QA Report — Ep.1）

> 本報告依據 `srt-wording-qa-skill` 規範產出，執行「寫稿與審稿去相關」雙語平行審查閉環：由台灣半導體與晶片設計審稿員（`tw-semi-wording-reviewer`）與美國矽谷 EDA／架構師審稿員（`us-semi-wording-reviewer`）兩位唯讀 Subagent 獨立逐幕稽核 `scripts/script.json`，在不更動任何硬性 PPA / STA 實測數字與不混入 TTS 發音替換字詞的前提下完成修訂並回驗通過 **Gate 1 ＋ Gate 2**。

---

## 1. 總覽統計與核心修正主軸

| 審查對象／階段 | 總項目 | PASS | REVISE（已全數修訂） | 關鍵收穫與修訂原則 |
| :--- | :---: | :---: | :---: | :--- |
| **Stage 1｜`check_wording.py`（初版靜態掃描）** | 全腳本 | PASS | `0 ERROR / 0 WARN` | 無明確禁用陸詞或異體字（`平臺`），但語氣與工程慣用搭配仍待人工級審稿把關。 |
| **Stage 2A｜`tw-semi-wording-reviewer`（台灣 IC 設計廠）** | 28 幕＋9 標題 | 8 項 | 29 項 | 抓出隱性陸詞／直譯詞（如 `對標`、`原語`、`位寬`、`實例化`、`物理組合`、`時分多工`、`選型`、`約束`、`開銷`、`閉環`、`硬核`、`踩坑`、`頭牌`、`細胞`、`網表`、`簽核`、`重用`、`帶號`），統一為台灣業界慣用語或保留業界英文原詞（`Netlist`、`Sign-off`、`dot-matrix`、`Wallace Tree`、`clock-to-Q`、`solver`、`overhead`）。 |
| **Stage 2B｜`us-semi-wording-reviewer`（美國矽谷 Principal Architect）** | 28 幕＋10 標題 | 10 項 | 28 項 | 抓出關鍵工程語意與 Chinglish 搭配（見下方 4 大亮點），使技術表達完全符合美國 EDA／SoC 架構師語境。 |
| **Stage 3｜修訂後雙閘門回驗（Gate 1 + Gate 2）** | 全腳本 | **PASS** | **`0 ERROR / 0 WARN`** | `validate_script.py` 全 28 幕時長比 `<= 1.35x`、0 禁詞；`check_wording.py` 零違規。 |

---

## 2. 兩位審稿員共同抓出的 5 大高價值修正亮點

1. **釐清 `851 ps` Delay Floor vs. `1.14 GHz` Fmax Ceiling（`meta.tagline`、`Ch 7`、`ch07_s04`、`ch08_s03`、`ch08_s04`）**：
   - 兩位審稿員**同時指出**「`1.14 GHz` 均衡地板 / `Floor`」在物理意義上自相矛盾（延遲 `851 ps` 才有最低**地板**，頻率 `1.14 GHz` 則是最高**極限／天花板 Ceiling**）。已全片統一修正為 `851 ps Delay Floor` / `1.14 GHz Ceiling`（中文：`1.14 GHz 均衡極限`）。
2. **區分 RTL「部分積加法」與實體 P&R「Placement」（`ch06_s01`、`ch07_s03`、`ch08_s03`）**：
   - 在 OpenSTA 與 OpenROAD 脈絡下，`placement` 專指實體標準元件擺放；原稿拿它指涉 `recmul8_core` 內部 nibble 子積後段加法容易嚴重誤導。已改為 `summation` / `cell adder` / `partial-product adder`（中文：`後段加法` / `部分積加法`）。
3. **去除台灣 IC 設計口語與英文表達的隱性不道地用詞**：
   - 台灣用語：`對標` → `橫評`；`頭牌` → `主打`；`細胞` → 保留 `cell`；`物理組合` → `實體組合`；`時分多工` → `分時多工`；`原語/位寬/實例化` → `基礎元件/位元寬度/呼叫`；`網表/簽核` → 保留 `Netlist`/`Sign-off`；`重用` → `沿用`；`帶號` → `有號`。
   - 美國工程英文：`STA Timing Tuning`（重複 timing）→ `STA-Guided Timing Tuning`；`Open-NPU Coordinate Map` / `Our Gap` → `The Open-NPU Landscape` / `Our Niche`；`surged Fmax` → `boosted Fmax`；`Cutting only Cut B` → `Enabling only Cut B`；`past 851 ps` → `below 851 ps`；`Equal I/O Wrappers` → `Matched I/O Wrappers`；`Zero Skill Dependency`（內部名詞）→ `Zero External Dependencies`。
4. **守住「用語層與發音層分離」**：所有英文縮寫（`Netlist`、`Sign-off`、`clock-to-Q`、`solver`、`Oracle`、`Yosys`、`OpenSTA`）皆保持正確拼寫，留待 Phase 3 以 `zh_pronunciation.json` / `en_pronunciation.json` 處理讀音，絕不污染 `.srt` 字幕。
5. **硬數字 100% 鎖定不變**：對照 `research/ip-facts.md` 複核，全數 12 模組 PPA 與 T1–T4 數據（`57.8 µm²`、`1.81 GHz`、`1.76 GHz` vs `1.95 GHz`、`1.14 GHz`、`851 ps` vs `803.5 ps`、`524,288 / 9 mut` 等）均維持原值零更動。

---

## 3. 逐項修訂摘要紀錄（依章節整理）

### 3.1 `meta` 與章節標題修訂
- **`meta.title_zh`**：`對標開源架構、混合帶號數學` → `開源架構橫評、混合有號運算`
- **`meta.title_en` / `tagline`**：`STA Timing Tuning` → `STA-Guided Timing Tuning`；`Pre-Layout Floor` → `Pre-Layout Limit`
- **`Ch 2 title_en`**：`Coordinate Map` → `The Open-NPU Landscape: Four Reference INT-MAC Architectures`
- **`Ch 3 title`**：`頭牌 INT8、骨子 INT4：從需求反推原子格` → `主打 INT8、底層 INT4：從需求反推原子單元`；`Tiled with INT4 Inside` → `INT4-Tiled Inside`
- **`Ch 4 title`**：`最難的混合帶號` → `最棘手的混合有號運算`；`Compose-Up Math` → `Composition Math`
- **`Ch 7 title`**：`踩坑、網表鑑識與 1.14 GHz 地板` → `踩雷、Netlist 鑑識與 1.14 GHz 均衡極限`；`1.14 GHz Floor` → `1.14 GHz Ceiling`
- **`Ch 8 title_zh`**：`驗證閉環` → `驗證把關`

### 3.2 分場內容修訂總表（28 幕）
- **Ch01（`ch01_s01`–`ch01_s03`）**：修正「深度／硬派」取代「硬核」、統一「兩組 INT4」、「主打原子單元」、「行為層級寫法」、保留 `Sign-off`、修順「大約有八成五的篇幅…實測 PPA」；英文修正 `fundamental tension`、`STA-guided timing tuning`、`bit-exact equivalence`、`0 Escapes`、`Architectural Context`。
- **Ch02（`ch02_s01`–`ch02_s03`）**：修正「基礎元件」「位元寬度」「Wallace Tree」「實體組合」「內積」「沿用」；英文修正 `Industry & Systolic Baselines`、`Our Niche`、`Academic Landscape`、`Tiny Area, Diverges from Parallel Engines`。
- **Ch03（`ch03_s01`–`ch03_s04`）**：修正「主打」「有號數」「溢位污染」「對外提供」「cell」「9 個預埋的 mutant」；英文修正 `a sum-together inner product`、`shared compute cell`、`violating the DRY principle`。
- **Ch04（`ch04_s01`–`ch04_s03`）**：修正「實體完成」「當作有號數／無號數」「dot-matrix」「開發綜效」；英文修正 `CSA Reduction Trees`。
- **Ch05（`ch05_s01`–`ch05_s03`）**：修正「DSE 可調參數」「分時多工」；英文修正 `at the cost of II values of 6 and 18`、`boosted Fmax`。
- **Ch06（`ch06_s01`–`ch06_s04`）**：修正「硬派」「後段加法」「起點暫存器」「clock-to-Q」「選用差異」「反而省下 15%」；英文修正 `Reverses 49% Fmax Drop`、`Registers Sub-Products`、`summation`、`outlier gate hotspot`、`Enabling only Cut B`、`Yosys`。
- **Ch07（`ch07_s01`–`ch07_s04`）**：修正 `Netlist`、「部分積加法」、「這套 RTL 架構」、「均衡極限」、「overhead」、「踩雷」；英文修正 `CSA Tree Is Still Bottleneck`、`below 851 picoseconds`、`cell adder` / `partial-product adder`、`851 ps Delay Floor (1.14 GHz Ceiling)`、`Add Flop Overhead`、`verify critical-path ownership in STA`。
- **Ch08（`ch08_s01`–`ch08_s04`）**：修正 `Sign-off`、`solver`、「檢查」、「窮舉等價性檢查」、「選用速查表」、「限制條件」、「1.14 GHz 極限」、統一「橫評／cell／有號運算／Netlist／均衡極限／PPA 實測對決」；英文修正 `Pure-Python Oracle`、`pipeline latency`、`Zero External Dependencies`、`partial-product adder`、`Matched I/O Wrappers`、`1.14 GHz ceiling`。

---

## 4. Gate 1 + Gate 2 複驗結果

修訂完成後重新執行 `validate_script.py` 與 `check_wording.py`：
- **Gate 1（`validate_script.py`）**：8 章 28 幕全數通過，**0 禁詞**、全 28 幕中英時長比皆 `<= 1.35x`。
- **Gate 2（`check_wording.py`）**：`0 ERROR(s), 0 WARN(s)`。
- **結論**：**Gate 2 PASS**，可進入 Phase 3（`audio-readout-qa-skill` 破音字預審與雙語 TTS 實聽）。
