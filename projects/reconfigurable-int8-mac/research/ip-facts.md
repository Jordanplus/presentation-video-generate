# IP 設計與 Timing Tuning 單一事實來源（SSOT — `ip-facts.md`）

> 本文件彙整上游 IP 專案 `/Users/mcgrady/claude/Arvinsa-skill-development-template/reconfigurable-int8-mac/NPU_INT8_16_32/` 之已驗證規格、PPA 實測與 STA Timing Tuning 紀錄，作為本系列影片（Ep.1 / Ep.2）與開源 NPU 對標報告的**唯一數字真源（Single Source of Truth）**。任何腳本、圖表與文字報告皆須嚴格對齊本檔，不得擅改或混用口徑。

---

## 1. 微架構定位與數學驗證

### 1.1 一顆共用 Cell 與兩層配置邊界（Runtime 動態 vs. 實例化期固定）
整個設計以共用核心單元 `recmul8_core` 為基礎，並以單一參數化產生器框架支援四種精度模式；但**必須嚴格區分「晶片執行期（Runtime）動態切換」與「RTL 產生／實例化期（Elaboration / Instantiation-Time）固定配置」**：

| 模式／模組 | 運算定義 | 物理組成方式 | 可重構層級（Runtime vs. 實例化期） |
| :--- | :--- | :--- | :--- |
| **`reconfig_mul8`（INT8 / 2×INT4）** | `INT8`：`acc += A₈ · B₈`<br>`2×INT4`：`acc += a1₄·b1₄ + a2₄·b2₄` | 內部 2×2 個 INT4 子積融合（Sum-Together）；切入 `2×INT4` 時將 cross-term 閘控歸零並收掉移位 | **晶片上 Runtime 動態切換**：具輸入腳位 `mode_i`（接 `recmul8_core.frac_i`），每個 cycle 可即時切換 `INT8 ↔ 2×INT4` |
| **`int16_mul*`（INT16 MAC）** | `acc += A₁₆ · B₁₆` | 4 顆 `recmul8_core`（`spatial*`）或 1 顆分時多工（`temporal*`）按 `2¹⁶ / 2⁸ / 2⁰` compose-up | **實例化期（Elaboration-Time）固定**：頂層無 `mode_i` 腳位，出片後固定為 INT16；其中 `temporal*` 內部 FSM 逐拍切換同一顆 cell 的 `sgn_a_i` / `sgn_b_i` |
| **`int32_mul*`（INT32 MAC）** | `acc += A₃₂ · B₃₂` | 16 顆 `recmul8_core`（4×4 byte grid，`spatial*`）或 1 顆分時多工（`temporal*`）compose-up | **實例化期（Elaboration-Time）固定**：頂層無 `mode_i` 腳位，出片後固定為 INT32（寬陣列 runtime 拆多路 INT4 留待未來版本） |

- **學界分類對應**：Camus & Verhelst（IEEE JETCAS 2019, `10.1109/JETCAS.2019.2950386`）分類法下的 **Sub-word Sum-Together** 族（同 Bit Fusion / BitBlade / DVAFS 路線），兼顧面積與能耗均衡。
- **關鍵洞察（「頭牌 INT8、骨子 INT4」）**：要讓 `reconfig_mul8` 乾淨拆成 `2×INT4`，乘法器內部真正的原子單元必然是 **INT4**（2×2 INT4 子積格）。階層關係：`INT4（原子）→ INT8 = 4×INT4 → INT16 = 4×INT8 = 16×INT4 → INT32 = 16×INT8 = 64×INT4`。
- **混合帶號處理與最終 RTL 實作口徑**：切 byte 後只有最高 sub-word 帶號、其餘無號，四個子積涵蓋 `signed×signed`、`signed×unsigned`、`unsigned×signed`、`unsigned×unsigned` 四種混合帶號。最終驗證定案的 [recmul8_core.sv](file:///Users/mcgrady/claude/Arvinsa-skill-development-template/reconfigurable-int8-mac/NPU_INT8_16_32/rtl/core/recmul8_core.sv) 採用**受 `frac_i` 與 `sgn_a_i`/`sgn_b_i` 動態控制的 5-bit 符號擴充（無須 Baugh-Wooley 補償常數）**，壓縮樹由 `bitmatrix.py` 部分積點陣（dot-matrix）搭配 Dadda / 結構化 CSA 生成、末端加法器採 Kogge-Stone CPA。

### 1.2 手算驗證基準案例（可直接作為影片圖解數字）
- **INT16 Compose 驗證**：取 `A = -12345`（`0xCFC7`）、`B = 6789`（`0x1A85`），切 byte 得 `AH = -49, AL = 199` 與 `BH = 26, BL = 133`：
  - `(-49)(26)·65536 + ((-49)(133) + (199)(26))·256 + (199)(133) = -83,492,864 - 343,808 + 26,467 = -83,810,205` ✓
- **2×INT4 Fracture 驗證**：取 `a1 = 3, b1 = -2`（`-6`）與 `a2 = -4, b2 = 5`（`-20`），cross-term（`15`、`8`）閘控為 `0`，對角直接相加得 `-6 + (-20) = -26` ✓

---

## 2. 完整 PPA 實測總表（主口徑）

> **量測基準（Primary Headline）**：Corner = **ASAP7 RVT TT 0.7V 25C (7.5-track)**，工具 = **Yosys 0.69 面積 + OpenSTA Fmax / power**（STA 時脈 2000 ps，power 為 default toggle 估計無 VCD）。已納入 **2026-09-29 ASAP7 liberty flop-power 修正**（修正前合併 liberty 遺漏 flop 內部功耗表，修正後有 DFF 模組功耗為舊值 1.13–1.94×，無 DFF 之 `recmul8_core` 不變）。`throughput = Fmax / II`。

| 模組 | 變體說明 | area (µm²) | Fmax (GHz) | throughput (Gop/s) | power (µW) | DFF | II | latency | Golden Co-Sim + 故障注入驗證（零漏網） |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `recmul8_core` | shared cell（`PIPELINE=0`） | 57.8 | comb | — | 119.1 | 0 | — | — | ✅ 524,288 / 9 bugs |
| `reconfig_mul8` | INT8 / 2×INT4（`PIPELINE=1`） | 72.7 | **1.81** | 1.810 | 136.6 | 70 | 1 | 3 | ✅ 131,072 / 6 bugs |
| `int16_mul` | `spatial`（baseline） | 188.7 | 1.26 | 1.260 | 454.0 | 131 | 1 | 3 | ✅ 60,169 / 5 bugs |
| `int16_mul_csa` | `spatial_csa` | 189.2 | 1.32 | 1.320 | 440.8 | 131 | 1 | 3 | ✅ 6,169 / 5 bugs |
| `int16_mul_pipe` | `spatial_pipe`（stages=2, Cut A+B） | 263.2 | **1.76** | 1.760 | 557.8 | 322 | 1 | 5 | ✅ 6,169 / 5 bugs |
| `int16_mul_t` | `temporal` | **114.0** | 0.71 | 0.118 | 741.7 | 102 | 6 | 6 | ✅ 20,169 / 5 bugs |
| `int16_mul_tcs` | `temporal_cs`（carry-save） | 135.9 | 0.91 | 0.152 | 691.5 | 133 | 6 | 6 | ✅ 20,169 / 5 bugs |
| `int32_mul` | `spatial`（baseline） | 730.8 | 0.77 | 0.770 | 4174.6 | 387 | 1 | 3 | ✅ 60,169 / 5 bugs |
| `int32_mul_csa` | `spatial_csa` | 704.9 | 1.05 | 1.050 | 2169.4 | 387 | 1 | 3 | ✅ 6,169 / 5 bugs |
| `int32_mul_pipe` | `spatial_pipe`（stages=1, Cut B） | 752.3 | **1.14** | 1.140 | 1844.9 | 508 | 1 | 4 | ✅ 6,169 / 5 bugs |
| `int32_mul_t` | `temporal` | **189.6** | 0.47 | 0.026 | 1224.1 | 200 | 18 | 18 | ✅ 20,169 / 5 bugs |
| `int32_mul_tcs` | `temporal_cs`（carry-save） | 230.4 | 0.66 | 0.037 | 1027.0 | 263 | 18 | 18 | ✅ 20,169 / 5 bugs |

---

## 3. Timing Tuning 完整實戰演進（Ep.1 Ch06–Ch07 核心素材）

### Step T1｜共用 Cell `PIPELINE` 參數化：救回 49% 掉速且守住 DRY
- **問題浮現**：起初為了讓 `compose_mul` 乾淨規劃管線而將 `recmul8_core` 寫成純組合邏輯，卻導致 standalone 的 `reconfig_mul8` 把約 25 級邏輯全擠在單一 stage，Fmax 從 `1.93 GHz` 暴跌至 `0.99 GHz`（`-49%`）。
- **關鍵決策**：不複製兩份算術邏輯（避免違反 DRY），而是在 `recmul8_core` 加上 `PIPELINE` 參數（**Cut A**）：當 `PIPELINE=1` 時，在「4 個 nibble 子積」與「placement」之間插入一層 register。
- **成效**：`reconfig_mul8` Fmax 從 `0.99 GHz` 拉回 **`1.81 GHz`**，同時 `compose` 路徑可維持 `PIPELINE=0` 共用同一份 cell RTL。

### Step T2｜Carry-Save（`temporal_cs`）與 CSA 結構化縮減樹（`spatial_csa`）
- **Temporal 路線**：原本每 cycle 做完整 carry 傳播累加，導入 carry-save accumulator（`temporal_cs`）後：
  - INT16：`0.71 → 0.91 GHz`（`+28%`）
  - INT32：`0.47 → 0.66 GHz`（`+40%`）
- **Spatial 路線**：將部分積加總改為結構化 CSA reduction（`spatial_csa`）後：
  - INT16：`1.26 → 1.32 GHz`（`+5%`）
  - INT32：`0.77 → 1.05 GHz`（`+36%`，power 由 `4174.6` 大降至 `2169.4 µW`）

### Step T3｜STA-Guided Critical Path 切刀：INT16（Cell-Bound）vs INT32（Tree-Bound）
- **Baseline Gate Netlist 量測**（OpenSTA `report_checks -path_delay max`）：
  - `int16_mul`（spatial）：critical path `766.7 ps`、logic levels = `21`、launch FF（`QN`）`fanout = 29` 拖累 clk→Q 達 `105.4 ps`。
  - `int32_mul`（spatial）：critical path `1276.5 ps`、logic levels = `39`、launch FF `fanout = 2`（clk→Q `60.6 ps`）。
- **兩處參數化切刀（Cut Map）**：
  - **Cut A（cell 內部）**：`recmul8_core #(.PIPELINE(1))`（`+1` latency）。
  - **Cut B（reduction tree 中段）**：在 CSA reduction 與 64-bit Kogge-Stone CPA 之間對 2 條 carry-save rows 插 register（`+1` latency）。
- **交叉實驗結果（切錯刀反而變慢）**：
  - **INT16 是 cell-bound**：只切 Cut B（`stages=1`）降到 `1.23 GHz`（未重量舊表數據，反降 2%）；採用 **Cut A+B（`stages=2`）** 後由 `1.32 → 1.76 GHz`（yosys 0.69，較 csa `+33%`、較 plain spatial `+40%`；yosys 0.66 為 `1.95 GHz` / `+48%` vs csa）。代價為 latency `3→5`、area `189.2 → 263.2 µm²`（`+39%`）、power `440.8 → 557.8 µW`（`+27%`）。
  - **INT32 是 tree-bound**：採用 Cut A+B（`stages=2`）Fmax 反跌為 `1.07 GHz`（未重量舊表數據）且面積膨脹至 `953.6 µm²`；改用 **只切 Cut B（`stages=1`）** 由 `0.77 → 1.14 GHz`（`+48%` vs plain spatial），area 相對 `spatial_csa` 僅多 `7%`（`704.9 → 752.3 µm²`），power 反降 `15%`（`2169.4 → 1844.9 µW`）。

### Step T4｜戲劇轉折：兩次推論切錯刀、Flattened Netlist `all_fanin` 鑑識與 `1.14 GHz` 均衡地板
- **兩次靠推論猜測的踩坑**：
  - 推論 1：認為 INT32 `stages=1` 仍卡在 CSA reduction → 實作 `stages=3`（two-group deep reduction，equiv PASS），結果 PPA 測出 `917 ps / 1.09 GHz`，反而比 `1.14 GHz` 更差。
  - 推論 2：懷疑瓶頸在 64-bit Kogge-Stone CPA → 規劃 CPA-split 切刀。
- **被「STA 真的這樣說嗎？」點醒，直接做 Gate Netlist 連通性鑑識**：
  - 合成 flatten 後 register 名稱皆為 `_NNN_`，無法靠命名辨識 stage。團隊改以 OpenSTA **連通性反推**：找出直接驅動輸出 `p_o` 的 64 顆 product registers 量測 CPA 段，再對 `851 ps` critical path 跑 `all_fanin` 與下游追蹤。
  - **實測真相**：
    1. **CPA segment 僅 `803.5 ps`**（第二名、並非瓶頸）。
    2. **`851 ps` 關鍵路徑 endpoint `_20872_` 根本不是 product reg**（未組合連往 `p_o`），其 startpoint `_20594_` 由 input port 餵入 → 整條路其實是 **operand reg → `recmul8_core` 8×8 乘法 → sub-product reg（cell 內 22 級 compound OAI/AOI carry 鏈）**。
- **均衡地板與核心工程法則**：
  - 三段延遲其實均衡落在 **~800–850 ps**（Cell `851 ps`、CPA `803.5 ps`、CSA reduction `<800 ps`），單切任何一段只會讓另一段立刻封頂；而 `stages=2` / `stages=3` 已證明多刀 register overhead 與壅塞會反噬效益。
  - 因此定案 **`int32_mul_pipe` 鎖定 `stages=1`（`1.14 GHz`）**，`stages=3` 保留為 verified 旋鈕但不出貨，並將 **「STA-first 動刀原則（先量關鍵路徑歸屬，改完再量確認瓶頸移動）」** 正式寫入 `arvinsa-rtl-designer/SKILL.md`。

---

## 4. 口徑紅線（Yosys 0.66 vs 0.69 與舊版 Segment Delay 對照）

1. **主口徑一律以 `yosys 0.69`（2026-09-29 修正後）為準**：`int16_mul_pipe` = `1.76 GHz` / `263.2 µm²` / `557.8 µW`；`int32_mul_pipe` = `1.14 GHz` / `752.3 µm²` / `1844.9 µW`。
2. **談到 `1.95 GHz` 或 `486 ps` 時必須明確標註工具版本差異**：同一份 `int16_mul_pipe` RTL 在 `yosys 0.66+115` 曾量得 `1.95 GHz` / `263.27 µm²`（worst reg→reg `486 ps`），`yosys 0.69` 降為 `1.76 GHz`（min period `569.3 ps`）完全源自新版 `abc` 選用不同標準元件組合，**並非 RTL 修改所致**。
3. **未重量之對照列（`int16 spatial_pipe s1`、`int32 spatial_pipe s2`、`int32 stages=3`）**：屬舊工具（`yosys 0.66+115`）與舊 liberty（flop 內部功耗計為 0）之實驗數據，引用時僅作為「切錯刀導致 Fmax 未升反降」之對照佐證，不與主表新功耗值直接混算。
