import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme";
import type { EditionLang } from "../types";
import { Card } from "./DiagramPrimitives";
import { secToFrame } from "./SubShotStage";

export const AiDseLoopDiagram: React.FC<{
  lang: EditionLang;
  startSec?: number;
}> = ({ lang, startSec = 1.2 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const s1 = spring({ frame: Math.max(0, frame - secToFrame(startSec, fps)), fps, config: { damping: 16, stiffness: 115 } });
  const s2 = spring({ frame: Math.max(0, frame - secToFrame(startSec + 0.8, fps)), fps, config: { damping: 16, stiffness: 115 } });
  const s3 = spring({ frame: Math.max(0, frame - secToFrame(startSec + 1.6, fps)), fps, config: { damping: 16, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          title: "AI-DRIVEN DESIGN SPACE EXPLORATION (DSE) 閉環",
          col1Tag: "1. 系統預算輸入",
          col1Title: "Spec Budget",
          col1Items: ["目標精度：2×INT4 / INT8 / 16 / 32", "面積上限 (µm²) 與頻率目標 (GHz)", "吞吐需求（II=1 vs. 分時 II=6/18）"],
          col2Tag: "2. AI 探索與驗證閉環",
          col2Title: "Shared-Cell Generator + STA",
          col2Items: ["共用核心 recmul8_core (57.8 µm²)", "自動調校 Spatial/Temporal 與 Cut A/B", "OpenSTA 實測 + Golden Co-Sim 把關"],
          col3Tag: "3. 依需求交付最佳 IP",
          col3Title: "Ranked RTL Drops",
          col3Items: ["Runtime 雙態：reconfig_mul8 (1.81 GHz)", "高吞吐：int16_pipe / int32_pipe", "極省面積：temporal (189.6 µm²)"],
        }
      : {
          title: "AI-DRIVEN DESIGN SPACE EXPLORATION (DSE) LOOP",
          col1Tag: "1. SPEC BUDGET INPUT",
          col1Title: "System Constraints",
          col1Items: ["Precision: 2xINT4 / INT8 / 16 / 32", "Die Area Cap (um2) & Target Fmax", "Throughput Target (II=1 vs. II=6/18)"],
          col2Tag: "2. AI GENERATOR + STA LOOP",
          col2Title: "Shared-Cell DSE Engine",
          col2Items: ["1 Core: recmul8_core (57.8 um2)", "Sweeps Spatial/Temporal & Cut A/B", "OpenSTA Feedback + Golden Co-Sim"],
          col3Tag: "3. OPTIMAL DELIVERABLE",
          col3Title: "Verified Synthesizable IP",
          col3Items: ["Runtime Dual: reconfig_mul8 (1.81 GHz)", "Peak II=1: int16_pipe / int32_pipe", "Min Area: temporal (189.6 um2)"],
        };

  return (
    <Card borderColor={THEME.cyan} bg={THEME.bgCard} padding="18px 20px">
      <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan, letterSpacing: "0.08em", marginBottom: 14 }}>
        {c.title}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 44px 1.12fr 44px 1fr", alignItems: "center", gap: 6 }}>
        <Card borderColor={THEME.cobalt} bg="rgba(30, 58, 138, 0.25)" padding="14px 16px" opacity={s1}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 12, fontWeight: 800, color: THEME.cobalt }}>{c.col1Tag}</div>
          <div style={{ fontSize: 21, fontWeight: 900, color: THEME.textPrimary, margin: "4px 0 8px" }}>{c.col1Title}</div>
          {c.col1Items.map((it) => (
            <div key={it} style={{ fontSize: 15, color: THEME.textSecondary, lineHeight: 1.45 }}>• {it}</div>
          ))}
        </Card>

        <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 26, fontWeight: 900, color: THEME.cyan, opacity: s2 }}>→</div>

        <Card borderColor={THEME.amber} bg="rgba(120, 53, 15, 0.28)" padding="14px 16px" opacity={s2}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 12, fontWeight: 800, color: THEME.amber }}>{c.col2Tag}</div>
          <div style={{ fontSize: 21, fontWeight: 900, color: THEME.textPrimary, margin: "4px 0 8px" }}>{c.col2Title}</div>
          {c.col2Items.map((it) => (
            <div key={it} style={{ fontSize: 15, color: THEME.textPrimary, lineHeight: 1.45 }}>• {it}</div>
          ))}
        </Card>

        <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 26, fontWeight: 900, color: THEME.emerald, opacity: s3 }}>→</div>

        <Card borderColor={THEME.emerald} bg="rgba(6, 78, 59, 0.30)" padding="14px 16px" opacity={s3}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 12, fontWeight: 800, color: THEME.emerald }}>{c.col3Tag}</div>
          <div style={{ fontSize: 21, fontWeight: 900, color: THEME.textPrimary, margin: "4px 0 8px" }}>{c.col3Title}</div>
          {c.col3Items.map((it) => (
            <div key={it} style={{ fontSize: 15, color: THEME.textPrimary, lineHeight: 1.45 }}>✓ {it}</div>
          ))}
        </Card>
      </div>
    </Card>
  );
};

export const TwoLayerReconfigDiagram: React.FC<{
  lang: EditionLang;
  startSec?: number;
}> = ({ lang, startSec = 1.2 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sLeft = spring({ frame: Math.max(0, frame - secToFrame(startSec, fps)), fps, config: { damping: 16, stiffness: 115 } });
  const sRight = spring({ frame: Math.max(0, frame - secToFrame(startSec + 1.0, fps)), fps, config: { damping: 16, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          leftBadge: "LAYER 1 · 晶片上 RUNTIME 動態切換（PER CYCLE）",
          leftTitle: "reconfig_mul8（單核 8-bit 模組）",
          leftPin: "真實輸入腳位 mode_i → 控制 frac_i",
          leftRow1: "mode_i = 0  →  Signed INT8 8×8 MAC",
          leftRow2: "mode_i = 1  →  2×INT4 Vector Inner Product",
          leftFoot: "Temporal 分時引擎亦於每拍動態切換 sgn_a_i / sgn_b_i",
          rightBadge: "LAYER 2 · 實例化期（ELABORATION-TIME）固定配置",
          rightTitle: "int16_mul* / int32_mul*（寬精度組合）",
          rightPin: "頂層無 mode_i 腳位・產出 RTL 後即鎖定",
          rightRow1: "INT16 = 4 顆 / INT32 = 16 顆實體 recmul8_core",
          rightRow2: "Spatial (II=1) vs. Temporal (II=6/18) ＋ Cut A/B",
          rightFoot: "寬陣列執行期動態拆多路 INT4 列為未來擴充路線",
        }
      : {
          leftBadge: "LAYER 1 · ON-SILICON RUNTIME SWITCHING (PER CYCLE)",
          leftTitle: "reconfig_mul8 (Standalone 8-Bit Core)",
          leftPin: "Live Input Pin: mode_i -> recmul8_core.frac_i",
          leftRow1: "mode_i = 0  ->  Signed INT8 8x8 MAC",
          leftRow2: "mode_i = 1  ->  2xINT4 Vector Inner Product",
          leftFoot: "Temporal FSM also switches sgn_a_i / sgn_b_i per cycle",
          rightBadge: "LAYER 2 · INSTANTIATION-TIME FIXED TOPOLOGY",
          rightTitle: "int16_mul* / int32_mul* (Composed Arrays)",
          rightPin: "No mode_i Port at Top Level — Locked Upon RTL Emission",
          rightRow1: "INT16 (4x cells) & INT32 (16x cells) share 1 core RTL",
          rightRow2: "Spatial (II=1) vs. Temporal (II=6/18) + Cut A/B Knobs",
          rightFoot: "Wide-array runtime multi-INT4 split is on future roadmap",
        };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
      <Card borderColor={THEME.cyan} bg="rgba(8, 51, 68, 0.36)" padding="18px 20px" opacity={sLeft}>
        <div style={{ fontFamily: THEME.fontMono, fontSize: 12, fontWeight: 800, color: THEME.cyan }}>{c.leftBadge}</div>
        <div style={{ fontSize: 24, fontWeight: 900, color: THEME.textPrimary, margin: "6px 0 4px" }}>{c.leftTitle}</div>
        <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.emerald, fontWeight: 700, marginBottom: 12 }}>{c.leftPin}</div>
        <div style={{ padding: "10px 14px", borderRadius: 10, backgroundColor: THEME.bgCard, border: `1px solid ${THEME.borderGlow}`, fontFamily: THEME.fontMono, fontSize: 15, color: THEME.textPrimary, marginBottom: 8 }}>
          {c.leftRow1}
        </div>
        <div style={{ padding: "10px 14px", borderRadius: 10, backgroundColor: THEME.bgCard, border: `1px solid ${THEME.borderEmerald}`, fontFamily: THEME.fontMono, fontSize: 15, color: THEME.emerald, marginBottom: 10 }}>
          {c.leftRow2}
        </div>
        <div style={{ fontSize: 14, color: THEME.textSecondary }}>{c.leftFoot}</div>
      </Card>

      <Card borderColor={THEME.amber} bg="rgba(120, 53, 15, 0.30)" padding="18px 20px" opacity={sRight}>
        <div style={{ fontFamily: THEME.fontMono, fontSize: 12, fontWeight: 800, color: THEME.amber }}>{c.rightBadge}</div>
        <div style={{ fontSize: 24, fontWeight: 900, color: THEME.textPrimary, margin: "6px 0 4px" }}>{c.rightTitle}</div>
        <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.amber, fontWeight: 700, marginBottom: 12 }}>{c.rightPin}</div>
        <div style={{ padding: "10px 14px", borderRadius: 10, backgroundColor: THEME.bgCard, border: `1px solid ${THEME.borderAmber}`, fontFamily: THEME.fontMono, fontSize: 15, color: THEME.textPrimary, marginBottom: 8 }}>
          {c.rightRow1}
        </div>
        <div style={{ padding: "10px 14px", borderRadius: 10, backgroundColor: THEME.bgCard, border: `1px solid ${THEME.borderSubtle}`, fontFamily: THEME.fontMono, fontSize: 15, color: THEME.cyan, marginBottom: 10 }}>
          {c.rightRow2}
        </div>
        <div style={{ fontSize: 14, color: THEME.textSecondary }}>{c.rightFoot}</div>
      </Card>
    </div>
  );
};

export const NvdlaFp16AndNpuSpectrumDiagram: React.FC<{
  lang: EditionLang;
  variant: "nvdla" | "spectrum";
}> = ({ lang, variant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sIn = spring({ frame: Math.max(0, frame - secToFrame(1.0, fps)), fps, config: { damping: 16, stiffness: 115 } });

  if (variant === "nvdla") {
    const c =
      lang === "zh"
        ? {
            title: "NVDLA CMAC 拆解：為何 INT8 / INT16 能與 FP16 共用乘法器？",
            inLabel: "16-bit 整數乘法陣列 (DW02_multp 核心)",
            p1: "INT16 模式：直接做 16×16 有號整數乘法",
            p2: "FP16 模式：複用同套整數陣列算 11-bit Mantissa（尾數）＋ 旁路 5-bit 指數對齊",
            p3: "INT8 模式：把 16-bit 通道對半拆成 2×INT8 平行計算（無 2×INT4）",
          }
        : {
            title: "INSIDE NVDLA CMAC: HOW INT8 / INT16 SHARE HARDWARE WITH FP16",
            inLabel: "Shared 16-Bit Integer Multiplier Array (DW02_multp Core)",
            p1: "INT16 Mode: Full 16x16 signed integer multiply",
            p2: "FP16 Mode: Reuses integer array for 11-bit mantissa + lightweight 5-bit exponent align",
            p3: "INT8 Mode: Splits 16-bit datapath into 2x INT8 lanes (2x throughput, no INT4 fracture)",
          };
    return (
      <Card borderColor={THEME.cyan} bg={THEME.bgCard} padding="16px 20px" opacity={sIn}>
        <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan, marginBottom: 10 }}>
          {c.title}
        </div>
        <div style={{ padding: "10px 14px", borderRadius: 10, backgroundColor: "rgba(8, 51, 68, 0.55)", border: `1.5px solid ${THEME.cyan}`, fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 900, color: THEME.textPrimary, textAlign: "center", marginBottom: 10 }}>
          {c.inLabel}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          <div style={{ padding: "10px 12px", borderRadius: 10, backgroundColor: THEME.bgCardAlt, border: `1px solid ${THEME.cobalt}`, fontSize: 15, color: THEME.textPrimary, lineHeight: 1.4 }}>{c.p1}</div>
          <div style={{ padding: "10px 12px", borderRadius: 10, backgroundColor: THEME.bgCardAlt, border: `1px solid ${THEME.amber}`, fontSize: 15, color: THEME.textPrimary, lineHeight: 1.4 }}>{c.p2}</div>
          <div style={{ padding: "10px 12px", borderRadius: 10, backgroundColor: THEME.bgCardAlt, border: `1px solid ${THEME.emerald}`, fontSize: 15, color: THEME.textPrimary, lineHeight: 1.4 }}>{c.p3}</div>
        </div>
      </Card>
    );
  }

  const s =
    lang === "zh"
      ? {
          title: "為什麼主流 NPU 都沒有 INT32×INT32 乘法器？（ASAP7 面積對比）",
          leftTag: "主流 NPU（NVDLA / Gemmini / VTA）",
          leftMain: "INT8 × INT8 → INT32 Accumulator",
          leftSub: "只加寬「累加器」防溢位；單顆 8-bit 乘法器僅 72.7 µm²",
          rightTag: "真實 SoC 前後處理 / 反量化需求",
          rightMain: "INT32 × INT32 = 752.3 µm²（面積暴增 10 倍！）",
          rightSub: "AI-Driven DSE 解法：不硬塞進每顆 PE，需要時依預算改選 Temporal (189.6 µm²) 或 Spatial_Pipe",
        }
      : {
          title: "WHY MAINSTREAM NPUS SKIP INT32xINT32 MULTIPLIERS (ASAP7 AREA PROOF)",
          leftTag: "MAINSTREAM NPU DATAPATH",
          leftMain: "INT8 x INT8 -> INT32 Accumulator",
          leftSub: "Only widens the accumulator to prevent overflow; 8-bit core is just 72.7 um2",
          rightTag: "SOC PRE/POST-PROC & DEQUANTIZATION",
          rightMain: "INT32 x INT32 = 752.3 um2 (>10x Silicon Area!)",
          rightSub: "AI-Driven DSE Solution: Emit on demand—even tiny 189.6 um2 temporal—without bloating every PE",
        };

  return (
    <Card borderColor={THEME.amber} bg={THEME.bgCard} padding="16px 20px" opacity={sIn}>
      <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.amber, marginBottom: 10 }}>{s.title}</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ padding: "12px 14px", borderRadius: 10, backgroundColor: "rgba(8, 51, 68, 0.42)", border: `1px solid ${THEME.cyan}` }}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 12, fontWeight: 800, color: THEME.cyan }}>{s.leftTag}</div>
          <div style={{ fontSize: 20, fontWeight: 900, color: THEME.textPrimary, margin: "4px 0" }}>{s.leftMain}</div>
          <div style={{ fontSize: 15, color: THEME.textSecondary, lineHeight: 1.4 }}>{s.leftSub}</div>
        </div>
        <div style={{ padding: "12px 14px", borderRadius: 10, backgroundColor: "rgba(120, 53, 15, 0.36)", border: `1px solid ${THEME.amber}` }}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 12, fontWeight: 800, color: THEME.amber }}>{s.rightTag}</div>
          <div style={{ fontSize: 20, fontWeight: 900, color: THEME.red, margin: "4px 0" }}>{s.rightMain}</div>
          <div style={{ fontSize: 15, color: THEME.textPrimary, lineHeight: 1.4 }}>{s.rightSub}</div>
        </div>
      </div>
    </Card>
  );
};

export const DotMatrixCompressionDiagram: React.FC<{
  lang: EditionLang;
}> = ({ lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p1 = spring({ frame: Math.max(0, frame - secToFrame(1.0, fps)), fps, config: { damping: 16, stiffness: 115 } });
  const p2 = spring({ frame: Math.max(0, frame - secToFrame(2.2, fps)), fps, config: { damping: 16, stiffness: 115 } });
  const p3 = spring({ frame: Math.max(0, frame - secToFrame(3.4, fps)), fps, config: { damping: 16, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          title: "DOT-MATRIX 部分積點陣壓縮動畫（INT32 = 16 顆子積按 2ⁿ 權重排列）",
          s1: "1. 加權點陣金字塔（Dot-Matrix）",
          s1Sub: "每顆子積依 2⁰..2⁴⁸ 欄位擺放，中間欄位多達 6–8 排位元點",
          s2: "2. Dadda / CSA 3:2 壓縮樹",
          s2Sub: "逐層把「3 顆點壓成 2 顆」，快速擠成只剩兩排（Sum ＋ Carry）",
          s3: "3. Kogge-Stone 最終加法器",
          s3Sub: "僅在最後一級做一次高速進位傳播，合併出 64-bit 乘積",
        }
      : {
          title: "DOT-MATRIX PARTIAL-PRODUCT COMPRESSION (WEIGHTED 2^n BIT COLUMNS)",
          s1: "1. Weighted Dot-Matrix Pyramid",
          s1Sub: "16 byte sub-products aligned by 2^n weight (tallest stacks in middle)",
          s2: "2. Dadda / CSA 3:2 Compressor Tree",
          s2Sub: "Repeatedly squeezes 3 dots -> 2 dots until only 2 rows remain (Sum + Carry)",
          s3: "3. Kogge-Stone Final CPA",
          s3Sub: "Single fast parallel-prefix carry merge produces final 64-bit output",
        };

  // Column dot heights for pyramid visualization
  const pyramidCols = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];

  return (
    <Card borderColor={THEME.cyan} bg={THEME.bgCard} padding="18px 20px">
      <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan, marginBottom: 14 }}>
        {c.title}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.15fr 32px 1fr 32px 0.95fr", alignItems: "center", gap: 8 }}>
        {/* Step 1: Pyramid of dots */}
        <Card borderColor={THEME.cobalt} bg={THEME.bgCardAlt} padding="14px 14px" opacity={p1}>
          <div style={{ fontSize: 18, fontWeight: 900, color: THEME.cyan, marginBottom: 10 }}>{c.s1}</div>
          <svg viewBox="0 0 260 110" width="100%" height="106">
            <text x="8" y="14" fill={THEME.textMuted} fontSize="11" fontFamily="monospace">2^63</text>
            <text x="230" y="14" fill={THEME.textMuted} fontSize="11" fontFamily="monospace">2^0</text>
            {pyramidCols.map((h, ci) =>
              Array.from({ length: h }).map((_, ri) => (
                <circle
                  key={`${ci}-${ri}`}
                  cx={22 + ci * 21}
                  cy={28 + ri * 14}
                  r={5}
                  fill={ri === 0 && ci < 4 ? THEME.red : ci >= 3 && ci <= 7 ? THEME.amber : THEME.cyan}
                />
              ))
            )}
          </svg>
          <div style={{ fontSize: 14, color: THEME.textSecondary, marginTop: 6, lineHeight: 1.4 }}>{c.s1Sub}</div>
        </Card>

        <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 24, fontWeight: 900, color: THEME.amber, opacity: p2 }}>→</div>

        {/* Step 2: 2-row Sum + Carry */}
        <Card borderColor={THEME.amber} bg="rgba(120, 53, 15, 0.25)" padding="14px 14px" opacity={p2}>
          <div style={{ fontSize: 18, fontWeight: 900, color: THEME.amber, marginBottom: 10 }}>{c.s2}</div>
          <svg viewBox="0 0 240 110" width="100%" height="106">
            <text x="6" y="34" fill={THEME.cyan} fontSize="12" fontWeight="700" fontFamily="monospace">SUM</text>
            <text x="6" y="74" fill={THEME.amber} fontSize="12" fontWeight="700" fontFamily="monospace">CRY</text>
            {Array.from({ length: 10 }).map((_, ci) => (
              <React.Fragment key={ci}>
                <circle cx={50 + ci * 19} cy={30} r={5.5} fill={THEME.cyan} />
                <circle cx={50 + ci * 19} cy={70} r={5.5} fill={THEME.amber} />
              </React.Fragment>
            ))}
            <text x="50" y="98" fill={THEME.textMuted} fontSize="11" fontFamily="monospace">Only 2 rows left (zero carry ripple)</text>
          </svg>
          <div style={{ fontSize: 14, color: THEME.textPrimary, marginTop: 6, lineHeight: 1.4 }}>{c.s2Sub}</div>
        </Card>

        <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 24, fontWeight: 900, color: THEME.emerald, opacity: p3 }}>→</div>

        {/* Step 3: Final Output */}
        <Card borderColor={THEME.emerald} bg="rgba(6, 78, 59, 0.28)" padding="14px 14px" opacity={p3}>
          <div style={{ fontSize: 18, fontWeight: 900, color: THEME.emerald, marginBottom: 10 }}>{c.s3}</div>
          <svg viewBox="0 0 210 110" width="100%" height="106">
            <rect x="10" y="28" width="190" height="44" rx="10" fill="rgba(16,185,129,0.22)" stroke={THEME.emerald} strokeWidth="2" />
            <text x="105" y="54" textAnchor="middle" fill={THEME.textPrimary} fontSize="15" fontWeight="800" fontFamily="monospace">
              64-bit Product P_o
            </text>
          </svg>
          <div style={{ fontSize: 14, color: THEME.textPrimary, marginTop: 6, lineHeight: 1.4 }}>{c.s3Sub}</div>
        </Card>
      </div>
    </Card>
  );
};

export const InitiationIntervalWaveDiagram: React.FC<{
  lang: EditionLang;
}> = ({ lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sweep = interpolate(frame, [secToFrame(1.2, fps), secToFrame(5.0, fps)], [0, 12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const c =
    lang === "zh"
      ? {
          title: "什麼是 II（INITIATION INTERVAL，啟動間隔）？看時脈格就知道",
          r1: "Spatial (II = 1 · 16 核)",
          r1Sub: "每拍可送入 1 筆新運算 · 704.9–752.3 µm²",
          r2: "Temporal INT16 (II = 6 · 1 核)",
          r2Sub: "每 6 拍收 1 筆新運算 · 僅 114.0 µm² (-40%)",
          r3: "Temporal INT32 (II = 18 · 1 核)",
          r3Sub: "單核分時跑 18 拍 · 僅 189.6 µm² (-73%)",
        }
      : {
          title: "INITIATION INTERVAL (II): HOW OFTEN HARDWARE ACCEPTS A NEW MULTIPLY",
          r1: "Spatial (II = 1 · 16x cells)",
          r1Sub: "New input EVERY cycle · 704.9–752.3 um2",
          r2: "Temporal INT16 (II = 6 · 1 cell)",
          r2Sub: "1 input every 6 cycles · 114.0 um2 (-40%)",
          r3: "Temporal INT32 (II = 18 · 1 cell)",
          r3Sub: "1 input every 18 cycles · 189.6 um2 (-73%)",
        };

  const cycles = Array.from({ length: 12 }, (_, i) => i);

  return (
    <Card borderColor={THEME.cyan} bg={THEME.bgCard} padding="16px 20px">
      <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan, marginBottom: 12 }}>
        {c.title}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {/* Cycle header */}
        <div style={{ display: "grid", gridTemplateColumns: "310px repeat(12, 1fr)", gap: 6, alignItems: "center" }}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 12, color: THEME.textMuted }}>CLOCK CYCLE</div>
          {cycles.map((cy) => (
            <div key={cy} style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 12, color: THEME.textMuted }}>
              C{cy}
            </div>
          ))}
        </div>

        {/* Spatial II=1 */}
        <div style={{ display: "grid", gridTemplateColumns: "310px repeat(12, 1fr)", gap: 6, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: THEME.cyan }}>{c.r1}</div>
            <div style={{ fontSize: 13, color: THEME.textSecondary }}>{c.r1Sub}</div>
          </div>
          {cycles.map((cy) => (
            <div
              key={cy}
              style={{
                height: 34,
                borderRadius: 6,
                backgroundColor: cy < sweep ? "rgba(34, 211, 238, 0.28)" : "rgba(30, 41, 59, 0.55)",
                border: `1.5px solid ${cy < sweep ? THEME.cyan : THEME.borderSubtle}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: THEME.fontMono,
                fontSize: 13,
                fontWeight: 800,
                color: THEME.textPrimary,
              }}
            >
              T{cy}
            </div>
          ))}
        </div>

        {/* Temporal II=6 */}
        <div style={{ display: "grid", gridTemplateColumns: "310px repeat(12, 1fr)", gap: 6, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: THEME.emerald }}>{c.r2}</div>
            <div style={{ fontSize: 13, color: THEME.textSecondary }}>{c.r2Sub}</div>
          </div>
          {cycles.map((cy) => {
            const isStart = cy === 0 || cy === 6;
            const active = cy < sweep;
            return (
              <div
                key={cy}
                style={{
                  height: 34,
                  borderRadius: 6,
                  backgroundColor: isStart && active ? "rgba(16, 185, 129, 0.36)" : active ? "rgba(16, 185, 129, 0.12)" : "rgba(30, 41, 59, 0.55)",
                  border: `1.5px solid ${isStart && active ? THEME.emerald : THEME.borderSubtle}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: THEME.fontMono,
                  fontSize: 12,
                  fontWeight: 800,
                  color: isStart ? THEME.emerald : THEME.textMuted,
                }}
              >
                {cy === 0 ? "T0" : cy === 6 ? "T1" : "busy"}
              </div>
            );
          })}
        </div>

        {/* Temporal II=18 */}
        <div style={{ display: "grid", gridTemplateColumns: "310px repeat(12, 1fr)", gap: 6, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: THEME.amber }}>{c.r3}</div>
            <div style={{ fontSize: 13, color: THEME.textSecondary }}>{c.r3Sub}</div>
          </div>
          {cycles.map((cy) => {
            const isStart = cy === 0;
            const active = cy < sweep;
            return (
              <div
                key={cy}
                style={{
                  height: 34,
                  borderRadius: 6,
                  backgroundColor: isStart && active ? "rgba(245, 158, 11, 0.36)" : active ? "rgba(245, 158, 11, 0.12)" : "rgba(30, 41, 59, 0.55)",
                  border: `1.5px solid ${isStart && active ? THEME.amber : THEME.borderSubtle}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: THEME.fontMono,
                  fontSize: 12,
                  fontWeight: 800,
                  color: isStart ? THEME.amber : THEME.textMuted,
                }}
              >
                {cy === 0 ? "T0" : "busy→"}
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};

export type PipelineCutMode = "cut_a" | "cut_map" | "int16_win" | "int32_win" | "forensics";

export const PipelineCutArchitectureDiagram: React.FC<{
  lang: EditionLang;
  mode: PipelineCutMode;
}> = ({ lang, mode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sIn = spring({ frame: Math.max(0, frame - secToFrame(0.8, fps)), fps, config: { damping: 16, stiffness: 115 } });

  const cutAActive = mode === "cut_a" || mode === "int16_win";
  const cutBActive = mode === "int16_win" || mode === "int32_win" || mode === "forensics";
  const cutAReject = mode === "int32_win";

  const cutAColor = cutAActive ? THEME.emerald : cutAReject ? THEME.red : THEME.amber;
  const cutBColor = cutBActive ? THEME.emerald : THEME.cyan;

  const titles: Record<PipelineCutMode, { zh: string; en: string }> = {
    cut_a: {
      zh: "DATAPATH 切刀位置：CUT A（PIPELINE=1）切在 CELL 內部 NIBBLE 與加總之間",
      en: "DATAPATH CUT LOCATION: CUT A (PIPELINE=1) SLICES INSIDE recmul8_core",
    },
    cut_map: {
      zh: "完整 DATAPATH 切刀地圖：CUT A（CELL 內）vs. CUT B（CSA 樹與 64-BIT CPA 之間）",
      en: "FULL HARDWARE DATAPATH CUT MAP: CUT A (INTRA-CELL) VS. CUT B (TREE -> CPA)",
    },
    int16_win: {
      zh: "INT16 (CELL-BOUND)：同時切 CUT A ＋ CUT B 才能飆升至 1.76 GHz",
      en: "INT16 (CELL-BOUND): REQUIRES BOTH CUT A + CUT B TO REACH 1.76 GHz",
    },
    int32_win: {
      zh: "INT32 (TREE-BOUND)：單切 CUT B 達 1.14 GHz；強開 CUT A 反膨脹至 953.6 µm²",
      en: "INT32 (TREE-BOUND): CUT B ONLY HITS 1.14 GHz; CUT A BLOATS TO 953.6 um2",
    },
    forensics: {
      zh: "OPENSTA 時序歸屬實證：CELL 851.0 ps / CSA <800 ps / CPA 803.5 ps 三段均衡底線",
      en: "OPENSTA TIMING ATTRIBUTION: BALANCED 851 ps / <800 ps / 803.5 ps CEILING",
    },
  };

  return (
    <Card borderColor={mode === "forensics" ? THEME.red : THEME.cyan} bg={THEME.bgCard} padding="14px 18px" opacity={sIn}>
      <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: mode === "forensics" ? THEME.amber : THEME.cyan, marginBottom: 8 }}>
        {lang === "zh" ? titles[mode].zh : titles[mode].en}
      </div>

      <svg viewBox="0 0 1120 215" width="100%" height="205">
        {/* Input FF */}
        <rect x="10" y="54" width="90" height="96" rx="10" fill="rgba(30,41,59,0.9)" stroke={THEME.cobalt} strokeWidth="2" />
        <text x="55" y="96" textAnchor="middle" fill={THEME.textPrimary} fontSize="14" fontWeight="800" fontFamily="monospace">Input</text>
        <text x="55" y="118" textAnchor="middle" fill={THEME.cobalt} fontSize="13" fontWeight="700" fontFamily="monospace">Reg [FF]</text>

        <line x1="100" y1="102" x2="128" y2="102" stroke={THEME.textMuted} strokeWidth="3" />

        {/* recmul8_core box */}
        <rect x="128" y="34" width="290" height="136" rx="12" fill={mode === "forensics" ? "rgba(127,29,29,0.34)" : "rgba(8,51,68,0.45)"} stroke={mode === "forensics" ? THEME.red : THEME.cyan} strokeWidth="2.5" />
        <text x="273" y="58" textAnchor="middle" fill={mode === "forensics" ? THEME.red : THEME.cyan} fontSize="14" fontWeight="800" fontFamily="monospace">
          recmul8_core (22-lvl OAI/AOI)
        </text>
        <rect x="144" y="72" width="112" height="74" rx="8" fill="rgba(15,23,42,0.9)" stroke={THEME.borderSubtle} strokeWidth="1.5" />
        <text x="200" y="103" textAnchor="middle" fill={THEME.textPrimary} fontSize="13" fontWeight="700" fontFamily="monospace">4x Nibble</text>
        <text x="200" y="123" textAnchor="middle" fill={THEME.textSecondary} fontSize="12" fontFamily="monospace">5x5 Mult</text>

        <rect x="292" y="72" width="112" height="74" rx="8" fill="rgba(15,23,42,0.9)" stroke={THEME.borderSubtle} strokeWidth="1.5" />
        <text x="348" y="103" textAnchor="middle" fill={THEME.textPrimary} fontSize="13" fontWeight="700" fontFamily="monospace">Weighted Sum</text>
        <text x="348" y="123" textAnchor="middle" fill={THEME.textSecondary} fontSize="12" fontFamily="monospace">Shift-Add</text>

        {/* CUT A dashed scissor line */}
        <line x1="274" y1="22" x2="274" y2="184" stroke={cutAColor} strokeWidth="3.5" strokeDasharray="7 5" />
        <rect x="218" y="2" width="112" height="24" rx="6" fill={cutAColor} />
        <text x="274" y="18" textAnchor="middle" fill="#0B1020" fontSize="12" fontWeight="900" fontFamily="monospace">
          {cutAReject ? "CUT A (BLOAT)" : "CUT A (PIPE=1)"}
        </text>
        {mode === "forensics" ? (
          <text x="273" y="196" textAnchor="middle" fill={THEME.red} fontSize="15" fontWeight="900" fontFamily="monospace">
            Stage 0 Cell = 851.0 ps (MAX!)
          </text>
        ) : null}

        <line x1="418" y1="102" x2="446" y2="102" stroke={THEME.textMuted} strokeWidth="3" />

        {/* Sub-product FF */}
        <rect x="446" y="54" width="96" height="96" rx="10" fill="rgba(30,41,59,0.9)" stroke={THEME.cobalt} strokeWidth="2" />
        <text x="494" y="96" textAnchor="middle" fill={THEME.textPrimary} fontSize="14" fontWeight="800" fontFamily="monospace">Sub-Prod</text>
        <text x="494" y="118" textAnchor="middle" fill={THEME.cobalt} fontSize="13" fontWeight="700" fontFamily="monospace">Reg [FF]</text>

        <line x1="542" y1="102" x2="570" y2="102" stroke={THEME.textMuted} strokeWidth="3" />

        {/* CSA Reduction Tree */}
        <rect x="570" y="48" width="184" height="108" rx="12" fill="rgba(30,58,138,0.28)" stroke={THEME.cobalt} strokeWidth="2" />
        <text x="662" y="92" textAnchor="middle" fill={THEME.textPrimary} fontSize="16" fontWeight="900" fontFamily="monospace">CSA Reduction</text>
        <text x="662" y="116" textAnchor="middle" fill={THEME.textSecondary} fontSize="11.5" fontFamily="monospace">16 Tiles -&gt; 2 Rows</text>
        {mode === "forensics" ? (
          <text x="662" y="196" textAnchor="middle" fill={THEME.cyan} fontSize="15" fontWeight="900" fontFamily="monospace">
            CSA Tree &lt; 800 ps
          </text>
        ) : null}

        <line x1="754" y1="102" x2="806" y2="102" stroke={THEME.textMuted} strokeWidth="3" />

        {/* CUT B dashed line */}
        <line x1="780" y1="22" x2="780" y2="184" stroke={cutBColor} strokeWidth="4" strokeDasharray="7 5" />
        <rect x="720" y="2" width="120" height="24" rx="6" fill={cutBColor} />
        <text x="780" y="18" textAnchor="middle" fill="#0B1020" fontSize="12" fontWeight="900" fontFamily="monospace">
          CUT B (ROW REG)
        </text>

        {/* Kogge-Stone CPA */}
        <rect x="806" y="48" width="184" height="108" rx="12" fill="rgba(120,53,15,0.28)" stroke={THEME.amber} strokeWidth="2" />
        <text x="898" y="92" textAnchor="middle" fill={THEME.amber} fontSize="16" fontWeight="900" fontFamily="monospace">Kogge-Stone</text>
        <text x="898" y="116" textAnchor="middle" fill={THEME.textPrimary} fontSize="13" fontFamily="monospace">64-bit Final CPA</text>
        {mode === "forensics" ? (
          <text x="898" y="196" textAnchor="middle" fill={THEME.amber} fontSize="15" fontWeight="900" fontFamily="monospace">
            Stage 1 CPA = 803.5 ps
          </text>
        ) : null}

        <line x1="990" y1="102" x2="1018" y2="102" stroke={THEME.textMuted} strokeWidth="3" />

        {/* Output FF */}
        <rect x="1018" y="54" width="92" height="96" rx="10" fill="rgba(30,41,59,0.9)" stroke={THEME.emerald} strokeWidth="2" />
        <text x="1064" y="96" textAnchor="middle" fill={THEME.textPrimary} fontSize="14" fontWeight="800" fontFamily="monospace">Output</text>
        <text x="1064" y="118" textAnchor="middle" fill={THEME.emerald} fontSize="13" fontWeight="700" fontFamily="monospace">p_o [FF]</text>
      </svg>
    </Card>
  );
};

export const VerificationSignOffDiagram: React.FC<{
  lang: EditionLang;
}> = ({ lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sIn = spring({ frame: Math.max(0, frame - secToFrame(1.0, fps)), fps, config: { damping: 16, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          title: "雙層 IC 設計簽核（SIGN-OFF）：GOLDEN REFERENCE CO-SIM ＋ 故障注入",
          stim: "測試激勵向量 (524,288 Exhaustive / Directed)",
          dut: "DUT：SystemVerilog RTL（全 12 顆可合成變體）",
          gold: "Golden Reference Model（獨立高精度參考模型）",
          comp: "Bit-Exact 比對器 ＋ Latency 檢查 (L == 3 + stages)",
          inj: "Fault Injection（故障注入／刻意埋錯 5–9 個 RTL Bug）→ 100% 攔截（0 漏網）＋ SymbiYosys 8b",
        }
      : {
          title: "DUAL-LAYER IC VERIFICATION SIGN-OFF: GOLDEN CO-SIM + FAULT INJECTION",
          stim: "Testbench Stimulus (524,288 Exhaustive / Directed Vectors)",
          dut: "DUT: SystemVerilog RTL (All 12 Synthesizable Variants)",
          gold: "Golden Reference Model (Independent Arithmetic Spec)",
          comp: "Bit-Exact Comparator + Latency Assertion (L == 3 + stages)",
          inj: "Fault Injection / Bug-Seeding (5–9 RTL Bugs/Module) -> 100% Detected (0 Escapes) + SymbiYosys 8b",
        };

  return (
    <Card borderColor={THEME.emerald} bg={THEME.bgCard} padding="16px 20px" opacity={sIn}>
      <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.emerald, marginBottom: 12 }}>
        {c.title}
      </div>
      <div style={{ padding: "8px 14px", borderRadius: 8, backgroundColor: THEME.bgCardAlt, border: `1px solid ${THEME.cobalt}`, fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.cobalt, textAlign: "center", marginBottom: 12 }}>
        {c.stim}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 12 }}>
        <div style={{ padding: "12px 14px", borderRadius: 10, backgroundColor: "rgba(8,51,68,0.42)", border: `1.5px solid ${THEME.cyan}`, fontSize: 16, fontWeight: 800, color: THEME.textPrimary, textAlign: "center" }}>
          {c.dut}
        </div>
        <div style={{ padding: "12px 14px", borderRadius: 10, backgroundColor: "rgba(6,78,59,0.34)", border: `1.5px solid ${THEME.emerald}`, fontSize: 16, fontWeight: 800, color: THEME.textPrimary, textAlign: "center" }}>
          {c.gold}
        </div>
      </div>
      <div style={{ padding: "10px 14px", borderRadius: 10, backgroundColor: "rgba(16,185,129,0.18)", border: `1.5px solid ${THEME.emerald}`, fontSize: 16, fontWeight: 900, color: THEME.emerald, textAlign: "center", marginBottom: 10 }}>
        {c.comp}
      </div>
      <div style={{ padding: "10px 14px", borderRadius: 10, backgroundColor: "rgba(127,29,29,0.34)", border: `1.5px solid ${THEME.red}`, fontSize: 15, fontWeight: 800, color: THEME.textPrimary, textAlign: "center" }}>
        {c.inj}
      </div>
    </Card>
  );
};

export const DryPrincipleDiagram: React.FC<{
  lang: EditionLang;
}> = ({ lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sLeft = spring({ frame: Math.max(0, frame - secToFrame(0.8, fps)), fps, config: { damping: 16, stiffness: 115 } });
  const sRight = spring({ frame: Math.max(0, frame - secToFrame(1.8, fps)), fps, config: { damping: 16, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          title: "DRY 原則圖解：DON'T REPEAT YOURSELF — 一顆共用核心取代 4 份複製貼上",
          badTitle: "✕ 違反 DRY：複製貼上 4 份 8×8 RTL",
          badFoot: "改 1 個 Bug ＝ 同步改 4 份檔案 ＋ 驗 4 套（風險 ×4）",
          goodTitle: "✓ 守住 DRY：唯一共用核心 + 雙開關腳位",
          goodFoot: "改 1 次、驗 1 套 → INT8 / INT16 / INT32 全系列生效",
          pinSub: "0: Unsigned · 1: Signed",
          coreSub: "唯一真實來源 (Single Core)",
          tableHead: "2-bit 帶號模式",
        }
      : {
          title: "DRY PRINCIPLE SCHEMATIC: DON'T REPEAT YOURSELF — 1 CORE VS. 4 DUPLICATED FILES",
          badTitle: "X VIOLATES DRY: 4 COPY-PASTED 8x8 RTL FILES",
          badFoot: "1 Bug Fix = Edit 4 Files + Run 4x Test Suites (4x Risk)",
          goodTitle: "+ ENFORCES DRY: 1 SHARED CORE + SELECT PINS",
          goodFoot: "Fix Once, Verify Once -> Synced Across INT8 / INT16 / INT32",
          pinSub: "0: Unsigned · 1: Signed",
          coreSub: "Single Source of Truth",
          tableHead: "4 Sign Modes",
        };

  const dupFiles = [
    { name: "mul8_ss.sv", mode: "Signed x Signed (S x S)" },
    { name: "mul8_su.sv", mode: "Signed x Unsigned (S x U)" },
    { name: "mul8_us.sv", mode: "Unsigned x Signed (U x S)" },
    { name: "mul8_uu.sv", mode: "Unsigned x Unsigned (U x U)" },
  ];

  const modes = [
    { sel: "(0, 0)", label: "U x U", color: THEME.cyan },
    { sel: "(0, 1)", label: "U x S", color: THEME.amber },
    { sel: "(1, 0)", label: "S x U", color: THEME.amber },
    { sel: "(1, 1)", label: "S x S", color: THEME.emerald },
  ];

  return (
    <Card borderColor={THEME.cyan} bg={THEME.bgCard} padding="14px 18px">
      <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan, letterSpacing: "0.06em", marginBottom: 8 }}>
        {c.title}
      </div>
      <svg viewBox="0 0 1160 355" width="100%" style={{ display: "block", overflow: "visible" }}>
        {/* Left Panel: Violates DRY */}
        <g opacity={sLeft}>
          <rect x="6" y="6" width="466" height="340" rx="14" fill="rgba(127, 29, 29, 0.22)" stroke={THEME.red} strokeWidth="2.5" />
          <text x="239" y="36" textAnchor="middle" fill={THEME.red} fontSize="16" fontWeight="900" fontFamily="monospace">
            {c.badTitle}
          </text>
          {dupFiles.map((df, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const rx = 24 + col * 220;
            const ry = 56 + row * 106;
            return (
              <g key={df.name}>
                <rect x={rx} y={ry} width="208" height="90" rx="10" fill="rgba(15, 23, 42, 0.9)" stroke={THEME.red} strokeWidth="1.8" />
                <text x={rx + 104} y={ry + 36} textAnchor="middle" fill={THEME.textPrimary} fontSize="17" fontWeight="900" fontFamily="monospace">
                  {df.name}
                </text>
                <text x={rx + 104} y={ry + 62} textAnchor="middle" fill={THEME.amber} fontSize="11.5" fontWeight="700" fontFamily="monospace">
                  {df.mode}
                </text>
              </g>
            );
          })}
          <rect x="24" y="280" width="430" height="48" rx="10" fill="rgba(239, 68, 68, 0.2)" stroke={THEME.red} strokeWidth="1.5" />
          <text x="239" y="310" textAnchor="middle" fill={THEME.textPrimary} fontSize="15" fontWeight="800">
            {c.badFoot}
          </text>
        </g>

        {/* Center Transition Badge */}
        <g opacity={sRight}>
          <line x1="482" y1="176" x2="536" y2="176" stroke={THEME.emerald} strokeWidth="4" />
          <polygon points="534,166 552,176 534,186" fill={THEME.emerald} />
          <rect x="486" y="132" width="54" height="24" rx="6" fill={THEME.emerald} />
          <text x="513" y="148" textAnchor="middle" fill="#0B1020" fontSize="13" fontWeight="900" fontFamily="monospace">
            DRY
          </text>
        </g>

        {/* Right Panel: Enforces DRY */}
        <g opacity={sRight}>
          <rect x="558" y="6" width="596" height="340" rx="14" fill="rgba(6, 78, 59, 0.24)" stroke={THEME.emerald} strokeWidth="2.5" />
          <text x="856" y="36" textAnchor="middle" fill={THEME.emerald} fontSize="16" fontWeight="900" fontFamily="monospace">
            {c.goodTitle}
          </text>

          {/* Left Pins */}
          <rect x="572" y="72" width="174" height="68" rx="10" fill="rgba(8, 51, 68, 0.65)" stroke={THEME.cyan} strokeWidth="2" />
          <text x="659" y="100" textAnchor="middle" fill={THEME.cyan} fontSize="16" fontWeight="900" fontFamily="monospace">
            sgn_a_i
          </text>
          <text x="659" y="124" textAnchor="middle" fill={THEME.textSecondary} fontSize="11" fontFamily="monospace">
            {c.pinSub}
          </text>

          <rect x="572" y="172" width="174" height="68" rx="10" fill="rgba(8, 51, 68, 0.65)" stroke={THEME.cyan} strokeWidth="2" />
          <text x="659" y="200" textAnchor="middle" fill={THEME.cyan} fontSize="16" fontWeight="900" fontFamily="monospace">
            sgn_b_i
          </text>
          <text x="659" y="224" textAnchor="middle" fill={THEME.textSecondary} fontSize="11" fontFamily="monospace">
            {c.pinSub}
          </text>

          <line x1="746" y1="106" x2="778" y2="142" stroke={THEME.cyan} strokeWidth="3" />
          <line x1="746" y1="206" x2="778" y2="174" stroke={THEME.cyan} strokeWidth="3" />

          {/* Single Core */}
          <rect x="778" y="66" width="186" height="180" rx="14" fill="rgba(16, 185, 129, 0.16)" stroke={THEME.emerald} strokeWidth="3" />
          <text x="871" y="138" textAnchor="middle" fill={THEME.textPrimary} fontSize="18" fontWeight="900" fontFamily="monospace">
            recmul8_core.sv
          </text>
          <text x="871" y="168" textAnchor="middle" fill={THEME.emerald} fontSize="13.5" fontWeight="800">
            {c.coreSub}
          </text>
          <text x="871" y="198" textAnchor="middle" fill={THEME.amber} fontSize="12.5" fontWeight="800" fontFamily="monospace">
            57.8 um2 · 5-bit ext
          </text>

          {/* Truth Table on Right */}
          <line x1="964" y1="156" x2="990" y2="156" stroke={THEME.emerald} strokeWidth="3" />
          <text x="1066" y="72" textAnchor="middle" fill={THEME.textSecondary} fontSize="12.5" fontWeight="800" fontFamily="monospace">
            {c.tableHead}
          </text>
          {modes.map((m, idx) => {
            const my = 84 + idx * 42;
            return (
              <g key={m.sel}>
                <rect x="990" y={my} width="148" height="34" rx="7" fill="rgba(15, 23, 42, 0.9)" stroke={m.color} strokeWidth="1.6" />
                <text x="1064" y={my + 22} textAnchor="middle" fill={m.color} fontSize="14" fontWeight="900" fontFamily="monospace">
                  {m.sel} → {m.label}
                </text>
              </g>
            );
          })}

          <rect x="576" y="280" width="560" height="48" rx="10" fill="rgba(16, 185, 129, 0.22)" stroke={THEME.emerald} strokeWidth="1.8" />
          <text x="856" y="310" textAnchor="middle" fill={THEME.textPrimary} fontSize="15.5" fontWeight="800">
            {c.goodFoot}
          </text>
        </g>
      </svg>
    </Card>
  );
};

export const AiIpTradeoffDiagram: React.FC<{
  lang: EditionLang;
}> = ({ lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sHub = spring({ frame: Math.max(0, frame - secToFrame(0.8, fps)), fps, config: { damping: 16, stiffness: 115 } });
  const sRings = spring({ frame: Math.max(0, frame - secToFrame(1.4, fps)), fps, config: { damping: 16, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          title: "AI 時代的 IP 設計五大綜合考量（MULTI-OBJECTIVE CO-DESIGN ARCHITECTURE）",
          hubTitle: "AI-Driven IP Engine",
          hubSub: "Spec Budget → DSE + STA",
          pillars: [
            {
              num: "1. 精度與重構邊界",
              line1: "Runtime 切換 (mode_i)",
              line2: "vs. 實例化固定（零冗餘）",
              color: THEME.cyan,
              x: 40,
              y: 26,
            },
            {
              num: "2. 吞吐 II 與晶片面積",
              line1: "Spatial II=1 極速吞吐",
              line2: "vs. Temporal 省 73% 面積",
              color: THEME.amber,
              x: 780,
              y: 26,
            },
            {
              num: "3. 頻率、延遲與功耗",
              line1: "精準 Cut A / Cut B 切刀",
              line2: "避免多餘 Flop 反噬",
              color: THEME.emerald,
              x: 790,
              y: 238,
            },
            {
              num: "4. DRY 核心維護性",
              line1: "唯一 recmul8_core RTL",
              line2: "1 處修改全系列同步",
              color: THEME.cobalt,
              x: 388,
              y: 274,
            },
            {
              num: "5. 自動簽核與 STA 閉環",
              line1: "Golden Co-Sim + 故障注入",
              line2: "STA 實測歸屬防猜錯",
              color: THEME.cyan,
              x: 30,
              y: 238,
            },
          ],
        }
      : {
          title: "FIVE-PILLAR HOLISTIC IP DESIGN IN THE AI ERA (MULTI-OBJECTIVE CO-DESIGN)",
          hubTitle: "AI-Driven IP Engine",
          hubSub: "Spec Budget -> DSE + STA",
          pillars: [
            {
              num: "1. Precision Boundary",
              line1: "Runtime Toggle (mode_i)",
              line2: "vs. Fixed Instantiation",
              color: THEME.cyan,
              x: 40,
              y: 26,
            },
            {
              num: "2. Throughput (II) vs Area",
              line1: "Spatial II=1 Peak Rate",
              line2: "vs. Temporal -73% Area",
              color: THEME.amber,
              x: 780,
              y: 26,
            },
            {
              num: "3. Fmax, Latency & Power",
              line1: "Targeted Cut A / Cut B",
              line2: "Prevent Flop Overhead",
              color: THEME.emerald,
              x: 790,
              y: 238,
            },
            {
              num: "4. Maintainability (DRY)",
              line1: "1 Shared recmul8_core",
              line2: "Fix Once, Sync All",
              color: THEME.cobalt,
              x: 388,
              y: 274,
            },
            {
              num: "5. Auto Sign-Off & STA Loop",
              line1: "Golden Co-Sim + 0 Escapes",
              line2: "STA Attribution Feedback",
              color: THEME.cyan,
              x: 30,
              y: 238,
            },
          ],
        };

  const hubCx = 580;
  const hubCy = 152;
  const boxW = 340;
  const boxH = 98;

  return (
    <Card borderColor={THEME.cyan} bg={THEME.bgCard} padding="14px 18px">
      <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan, letterSpacing: "0.06em", marginBottom: 8 }}>
        {c.title}
      </div>
      <svg viewBox="0 0 1160 385" width="100%" style={{ display: "block", overflow: "visible" }}>
        {/* Spokes from Center Hub to 5 Pillars */}
        <g opacity={sRings}>
          {c.pillars.map((p) => {
            const px = p.x + boxW / 2;
            const py = p.y + boxH / 2;
            return (
              <line
                key={p.num}
                x1={hubCx}
                y1={hubCy}
                x2={px}
                y2={py}
                stroke={p.color}
                strokeWidth="2.5"
                strokeDasharray="6 5"
              />
            );
          })}
        </g>

        {/* Center Hub */}
        <g opacity={sHub}>
          <rect
            x={hubCx - 145}
            y={hubCy - 46}
            width="290"
            height="92"
            rx="16"
            fill="rgba(8, 51, 68, 0.92)"
            stroke={THEME.cyan}
            strokeWidth="3"
          />
          <text x={hubCx} y={hubCy - 6} textAnchor="middle" fill={THEME.cyan} fontSize="20" fontWeight="900" fontFamily="monospace">
            {c.hubTitle}
          </text>
          <text x={hubCx} y={hubCy + 24} textAnchor="middle" fill={THEME.textPrimary} fontSize="14.5" fontWeight="800" fontFamily="monospace">
            {c.hubSub}
          </text>
        </g>

        {/* 5 Pillar Cards */}
        <g opacity={sRings}>
          {c.pillars.map((p) => (
            <g key={p.num}>
              <rect
                x={p.x}
                y={p.y}
                width={boxW}
                height={boxH}
                rx="12"
                fill="rgba(15, 23, 42, 0.94)"
                stroke={p.color}
                strokeWidth="2.2"
              />
              <text x={p.x + 18} y={p.y + 30} fill={p.color} fontSize="16" fontWeight="900" fontFamily="monospace">
                {p.num}
              </text>
              <text x={p.x + 18} y={p.y + 58} fill={THEME.textPrimary} fontSize="15.5" fontWeight="700">
                {p.line1}
              </text>
              <text x={p.x + 18} y={p.y + 82} fill={THEME.textSecondary} fontSize="14.5" fontWeight="600">
                {p.line2}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </Card>
  );
};
