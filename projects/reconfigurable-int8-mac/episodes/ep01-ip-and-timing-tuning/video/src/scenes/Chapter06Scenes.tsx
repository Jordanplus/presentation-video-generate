import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import {
  AnimatedBar,
  BulletStack,
  Card,
  MetricBadge,
  StageCanvas,
} from "../components/DiagramPrimitives";
import { SceneHeader, secToFrame } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { EditionLang, TimelineScene } from "../types";

interface SceneProps {
  scene: TimelineScene;
  lang: EditionLang;
}

export const Ch06S01Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "STEP T1 · 共用 CELL 參數化 PIPELINE=0/1",
          m1: "PURE COMB 災難",
          v1: "0.99 GHz (-49%)",
          s1: "25 級邏輯全擠在單一 stage",
          m2: "PARAM PIPELINE=1",
          v2: "1.81 GHz",
          s2: "reconfig_mul8 · 72.7 µm² · 70 DFF",
          insight: "切在「4 顆 nibble 子積」與「placement 加總」之間：compose 維持 PIPELINE=0，守住同一份 RTL (DRY)。",
        }
      : {
          eyebrow: "STEP T1 · PARAMETERIZED PIPELINE=0/1 ON SHARED CELL",
          m1: "UNPIPELINED COLLAPSE",
          v1: "0.99 GHz (-49%)",
          s1: "~25 logic levels crammed into 1 stage",
          m2: "CUT A (PIPELINE=1)",
          v2: "1.81 GHz",
          s2: "reconfig_mul8 · 72.7 um2 · 70 DFF",
          insight: "Placed between the 4 nibble products and placement merge: compose keeps PIPELINE=0 without duplicating RTL.",
        };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src={scene.illustrationFile ?? "assets/illustrations/ch06_s01.png"}
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 56%, rgba(11,16,32,0.22) 100%)"
      />
      <StageCanvas>
        <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

        <div style={{ display: "flex", gap: 20 }}>
          <MetricBadge label={c.m1} value={c.v1} sub={c.s1} color={THEME.red} />
          <MetricBadge label={c.m2} value={c.v2} sub={c.s2} color={THEME.emerald} />
        </div>

        <Card borderColor={THEME.cyan}>
          <div style={{ fontSize: 21, fontWeight: 700, color: THEME.textPrimary, lineHeight: 1.45, marginBottom: 14 }}>{c.insight}</div>
          <BulletStack bullets={scene.onScreenBullets} baseSec={2.4} stepSec={2.6} accent={THEME.cyan} />
        </Card>
      </StageCanvas>
    </div>
  );
};

export const Ch06S02Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "OPENSTA BASELINE · Gate Netlist 真實診斷",
          c1Title: "int16_mul (spatial baseline)",
          c1Body: "關鍵路徑 766.7 ps · 21 logic levels · Launch FF fanout=29（clk→Q 達 105.4 ps）",
          c2Title: "int32_mul (spatial baseline)",
          c2Body: "關鍵路徑 1276.5 ps · 39 logic levels · Launch FF fanout=2（clk→Q 僅 60.6 ps）",
          cutsTitle: "兩把參數化切刀座標（Cut Map）",
          cutA: "Cut A：recmul8_core 內部 PIPELINE=1（+1 latency）",
          cutB: "Cut B：CSA reduction 與 64-bit Kogge-Stone CPA 之間插 2 條 carry-save reg（+1 latency）",
        }
      : {
          eyebrow: "OPENSTA BASELINE · GATE NETLIST DIAGNOSTICS",
          c1Title: "int16_mul (spatial baseline)",
          c1Body: "766.7 ps path · 21 logic levels · Launch FF fanout=29 (clk->Q = 105.4 ps)",
          c2Title: "int32_mul (spatial baseline)",
          c2Body: "1276.5 ps path · 39 logic levels · Launch FF fanout=2 (clk->Q = 60.6 ps)",
          cutsTitle: "Two Parameterized Cut Locations (Cut Map)",
          cutA: "Cut A: Inside recmul8_core via PIPELINE=1 (+1 latency)",
          cutB: "Cut B: Register slice between CSA reduction & 64-bit Kogge-Stone CPA (+1 latency)",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
        <Card borderColor={THEME.amber}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: THEME.amber }}>{c.c1Title}</div>
          <div style={{ fontSize: 20, color: THEME.textPrimary, marginTop: 10, lineHeight: 1.45 }}>{c.c1Body}</div>
        </Card>
        <Card borderColor={THEME.red}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: THEME.red }}>{c.c2Title}</div>
          <div style={{ fontSize: 20, color: THEME.textPrimary, marginTop: 10, lineHeight: 1.45 }}>{c.c2Body}</div>
        </Card>
      </div>

      <Card borderColor={THEME.cyan} bg="rgba(8, 51, 68, 0.34)">
        <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: THEME.cyan, marginBottom: 10 }}>{c.cutsTitle}</div>
        <div style={{ fontSize: 20, fontWeight: 700, color: THEME.textPrimary, marginBottom: 8 }}>• {c.cutA}</div>
        <div style={{ fontSize: 20, fontWeight: 700, color: THEME.emerald }}>• {c.cutB}</div>
      </Card>
    </StageCanvas>
  );
};

export const Ch06S03Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "INT16 IS CELL-BOUND · 切錯刀反而降速",
          chartTitle: "INT16 切刀交叉實驗（ASAP7 7nm / Yosys 0.69 主口徑）",
          caveat: "工具差異備註：同一份 RTL 於 Yosys 0.66 舊版 abc 曾跑出 1.95 GHz，差異純粹源自標準元件挑選。",
        }
      : {
          eyebrow: "INT16 IS CELL-BOUND · WRONG CUT HURTS FMAX",
          chartTitle: "INT16 Pipeline Cut Matrix (ASAP7 7nm / Yosys 0.69 Primary)",
          caveat: "Tool Note: Identical RTL measured 1.95 GHz on legacy Yosys 0.66 abc due solely to std-cell mapping.",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <Card borderColor={THEME.cyan}>
        <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.cyan, marginBottom: 14 }}>{c.chartTitle}</div>
        <AnimatedBar label="int16_mul_pipe (Cut B only · stages=1)" valueLabel="1.23 GHz (REGRESSED)" pct={62} color={THEME.red} triggerSec={1.5} />
        <AnimatedBar label="int16_mul (spatial baseline)" valueLabel="1.26 GHz" pct={65} color={THEME.textMuted} triggerSec={2.1} subLabel="188.7 um2" />
        <AnimatedBar label="int16_mul_csa (stages=0)" valueLabel="1.32 GHz" pct={69} color={THEME.cobalt} triggerSec={2.7} subLabel="189.2 um2" />
        <AnimatedBar label="int16_mul_pipe (Cut A+B · stages=2)" valueLabel="1.76 GHz (+33% vs csa)" pct={92} color={THEME.emerald} triggerSec={3.4} highlight subLabel="263.2 um2 · 557.8 uW" />
      </Card>

      <Card borderColor={THEME.amber} bg="rgba(120, 53, 15, 0.25)">
        <div style={{ fontSize: 19, fontWeight: 700, color: THEME.amber }}>{c.caveat}</div>
      </Card>
    </StageCanvas>
  );
};

export const Ch06S04Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "INT32 IS TREE-BOUND · 單切 Cut B 爆發 +48%",
          chartTitle: "INT32 切刀交叉實驗（少切反比多切更香）",
          summary: "僅切 Cut B（stages=1）即達 1.14 GHz（+48% vs plain）、面積僅增 7%（704.9 → 752.3 µm²）、功耗反降 15%（1844.9 µW）！",
        }
      : {
          eyebrow: "INT32 IS TREE-BOUND · CUT B ALONE JUMPS +48%",
          chartTitle: "INT32 Pipeline Cut Matrix (1 Cut Beats 2 Cuts)",
          summary: "Cut B only (stages=1) achieves 1.14 GHz (+48% vs spatial) with only +7% area (752.3 um2) and -15% power (1844.9 uW)!",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <Card borderColor={THEME.emerald}>
        <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald, marginBottom: 14 }}>{c.chartTitle}</div>
        <AnimatedBar label="int32_mul (spatial baseline)" valueLabel="0.77 GHz · 4174.6 uW" pct={52} color={THEME.textMuted} triggerSec={1.4} />
        <AnimatedBar label="int32_mul_csa (structured CSA)" valueLabel="1.05 GHz · 704.9 um2" pct={74} color={THEME.cobalt} triggerSec={2.1} />
        <AnimatedBar label="int32_mul_pipe (Cut A+B · stages=2)" valueLabel="1.07 GHz · 953.6 um2 (BLOATED)" pct={76} color={THEME.red} triggerSec={2.8} />
        <AnimatedBar label="int32_mul_pipe (Cut B only · stages=1)" valueLabel="1.14 GHz (+48%) · 752.3 um2" pct={90} color={THEME.emerald} triggerSec={3.5} highlight subLabel="1844.9 uW" />
      </Card>

      <Card borderColor={THEME.emerald} bg="rgba(6, 78, 59, 0.30)">
        <div style={{ fontSize: 21, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.45 }}>{c.summary}</div>
      </Card>
    </StageCanvas>
  );
};
