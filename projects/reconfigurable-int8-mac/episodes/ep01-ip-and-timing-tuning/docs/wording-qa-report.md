# 台美半導體專業用語稽核報告（Ep.1 V2 改版｜Wording QA Report）

- **檢查範圍**：`episodes/ep01-ip-and-timing-tuning/scripts/script.json`（8 章 28 幕，中英雙語標題、畫面字卡、逐字旁白）與對應 Remotion TSX 場景文案。
- **自動化掃描**：`validate_script.py` ＋ `check_wording.py`
- **人工審稿分工**：`tw-semi-wording-reviewer`（台灣 IC 設計慣用語，對照 `tw-semiconductor-glossary.md`）＋ `us-semi-wording-reviewer`（美國矽谷／EDA 工程英文，對照 `us-semiconductor-style.md`）

---

## 1. 修訂摘要（V2 全片雙語審查）

| 檢查項目／幕別 | 原始問題 | 修訂後定案 | 來源 |
| :--- | :--- | :--- | :--- |
| **`ch08_s01`（`ZH040`）** | `形式等價` | `等價性檢查（Equivalence Check）` | `check_wording.py`＋`tw-reviewer` |
| **`ch01_s01`, `ch01_s03`, `ch05`, `ch08_s02`** | 陸式用詞 `選型`、`最優`、`折衷` | `選用`、`最佳`、`權衡` | `tw-reviewer` |
| **`ch01_s02`, `ch03_s04`, `ch08_s01`** | 直譯 `位元級`、`抓獲` | `位元精確（bit-exact）`、`攔截` | `tw-reviewer` |
| **`ch02_s01`, `ch03_s03`, `ch08_s03`** | 陸式 `生成期`、`支撐`、`實例陣列`、`獨立重生`、`無外部依賴` | `產生期`、`支援`、`展開陣列`、`獨立重建`、`零外部相依` | `tw-reviewer` |
| **`ch05_s01`, `ch06_s03`, `ch07_s04`** | `波浪圖`、`映出`、`均衡地板` | `時序波形圖`、`合成出`、`均衡底線` | `tw-reviewer` |
| **`ch06_s01` + `HardwareDiagrams.tsx`** | 誤用 P&R 術語 `placement` / `placement summation` | `Shift-Add` / `weighted summation`（`Weighted Sum`） | `us-reviewer` |
| **`ch07_s02`** | `_20872_` `never touches the output ports at all`（實為中間 register） | `does not directly drive the output ports at all`（未直接驅動輸出埠） | `us-reviewer` |
| **`ch02_s02`** | `32-bit MCU registers` 與 `one shared cell generates...` | `32-bit MCU multiplier datapath` 與 `our generator scales one shared cell...` | `us-reviewer` |
| **`ch04_s02`, `ch04_s03`** | `signed extension`、`bit dots`、`merge the final product` | `sign extension` / `Sign/Zero`、`partial-product dots`、`merge them into the final product` | `us-reviewer` |
| **`ch01_s02`, `ch01_s03`, `ch02_s03`, `ch03_s03`, `ch05_s01`, `ch07_s03`, `ch07_s04`, `ch08_s01`, `ch08_s03`** | 冠詞、複數、`famous`→`well-known`、`academic benchmarks`→`academic literature`、`Multi-Cuts`→`Deeper Cuts`、`Re-Cut`→`Adder Rebalance` | 全數依矽谷 EDA 慣用語修訂完成 | `us-reviewer` |

---

## 2. 回驗結果（Gate 1 ＋ Gate 2）

- `validate_script.py`：8 章 28 幕、0 禁詞、全幕中英預估時長比 `<= 1.35x`。
- `check_wording.py --script scripts/script.json`：**`0 ERROR(s), 0 WARN(s)`**。
- 全面去除軟體工程詞彙（`Pure-Python Oracle`、`Mutant`）與過時實作敘述（`cst_sign_ext` / `Baugh-Wooley`），改採標準 IC 驗證術語（**Golden Reference Model ＋ Fault Injection**）與真實 RTL 實作（**5-bit sign extension**），並嚴格區分 **Runtime（`reconfig_mul8` `mode_i`）vs. 實例化期固定（`INT16` / `INT32` / `spatial` / `temporal`）**。
