import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import {
  AnimatedBar,
  Card,
  MetricBadge,
  StageCanvas,
} from "../components/DiagramPrimitives";
import { PipelineCutArchitectureDiagram } from "../components/HardwareDiagrams";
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
          eyebrow: "STEP T1 · 共用 CELL 參數化 CUT A (PIPELINE=0/1)",
          m1: "PURE COMB 災難",
          v1: "0.99 GHz (-49%)",
          s1: "25 級邏輯全擠在單一 stage",
          m2: "PARAM CUT A (PIPELINE=1)",
          v2: "1.81 GHz",
          s2: "reconfig_mul8 · 72.7 µm² · 守住 DRY",
        }
      : {
          eyebrow: "STEP T1 · PARAMETERIZED CUT A (PIPELINE=0/1) ON SHARED CELL",
          m1: "UNPIPELINED COLLAPSE",
          v1: "0.99 GHz (-49%)",
          s1: "~25 logic levels crammed into 1 stage",
          m2: "CUT A (PIPELINE=1)",
          v2: "1.81 GHz",
          s2: "reconfig_mul8 · 72.7 um2 · DRY preserved",
        };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src={scene.illustrationFile ?? "assets/illustrations/ch06_s01.png"}
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.96) 0%, rgba(11,16,32,0.88) 62%, rgba(11,16,32,0.34) 100%)"
      />
      <StageCanvas style={{ gap: 16 }}>
        <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

        <PipelineCutArchitectureDiagram lang={lang} mode="cut_a" />

        <div style={{ display: "flex", gap: 20 }}>
          <MetricBadge label={c.m1} value={c.v1} sub={c.s1} color={THEME.red} />
          <MetricBadge label={c.m2} value={c.v2} sub={c.s2} color={THEME.emerald} />
        </div>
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
          eyebrow: "OPENSTA BASELINE · DATAPATH 切刀地圖",
          c1Title: "int16_mul 基線：766.7 ps（21 級邏輯）",
          c1Body: "起點暫存器 Fanout=29（clk→Q 達 105.4 ps）· 瓶頸偏向左邊 Cell",
          c2Title: "int32_mul 基線：1,276.5 ps（39 級邏輯）",
          c2Body: "16 顆子積橫跨深 CSA 樹與 64-bit CPA · 適合插管線維持 II=1",
        }
      : {
          eyebrow: "OPENSTA BASELINE · DATAPATH CUT MAP",
          c1Title: "int16_mul Baseline: 766.7 ps (21 Levels)",
          c1Body: "Launch FF fanout=29 (clk->Q = 105.4 ps) · Bottleneck sits toward Cell",
          c2Title: "int32_mul Baseline: 1,276.5 ps (39 Levels)",
          c2Body: "16 tiles span deep CSA tree & 64-bit CPA · Ideal for II=1 pipelining",
        };

  return (
    <StageCanvas style={{ gap: 16 }}>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <PipelineCutArchitectureDiagram lang={lang} mode="cut_map" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Card borderColor={THEME.amber} padding="14px 18px">
          <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: THEME.amber }}>{c.c1Title}</div>
          <div style={{ fontSize: 18, color: THEME.textPrimary, marginTop: 6, lineHeight: 1.4 }}>{c.c1Body}</div>
        </Card>
        <Card borderColor={THEME.red} padding="14px 18px">
          <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: THEME.red }}>{c.c2Title}</div>
          <div style={{ fontSize: 18, color: THEME.textPrimary, marginTop: 6, lineHeight: 1.4 }}>{c.c2Body}</div>
        </Card>
      </div>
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
          chartTitle: "INT16 切刀交叉實驗（ASAP7 7nm / Cut A+B 權衡實測）",
          caveat: "PPA 綜合取捨：1.76 GHz (+33% vs CSA) · 面積 263.2 µm² (+39%) · 功耗 557.8 µW · 延遲 3→5 拍",
        }
      : {
          eyebrow: "INT16 IS CELL-BOUND · WRONG CUT HURTS FMAX",
          chartTitle: "INT16 Pipeline Cut Matrix (ASAP7 7nm PPA Measurements)",
          caveat: "PPA Tradeoff: 1.76 GHz (+33% vs CSA) · 263.2 um2 Area (+39%) · 557.8 uW Power · Latency 3->5",
        };

  return (
    <StageCanvas style={{ gap: 14 }}>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <PipelineCutArchitectureDiagram lang={lang} mode="int16_win" />

      <Card borderColor={THEME.cyan} padding="14px 18px">
        <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan, marginBottom: 8 }}>{c.chartTitle}</div>
        <AnimatedBar label="int16_mul_pipe (Cut B only · stages=1)" valueLabel="1.23 GHz (REGRESSED)" pct={62} color={THEME.red} triggerSec={1.5} />
        <AnimatedBar label="int16_mul (spatial baseline)" valueLabel="1.26 GHz" pct={65} color={THEME.textMuted} triggerSec={2.1} subLabel="188.7 um2" />
        <AnimatedBar label="int16_mul_csa (stages=0)" valueLabel="1.32 GHz" pct={69} color={THEME.cobalt} triggerSec={2.7} subLabel="189.2 um2" />
        <AnimatedBar label="int16_mul_pipe (Cut A+B · stages=2)" valueLabel="1.76 GHz (+33% vs csa)" pct={92} color={THEME.emerald} triggerSec={3.4} highlight subLabel="263.2 um2 · 557.8 uW" />
        <div style={{ fontSize: 15, fontWeight: 700, color: THEME.amber, marginTop: 8 }}>{c.caveat}</div>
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
          chartTitle: "INT32 切刀交叉實驗（單切 Cut B 勝過多刀）",
          summary: "僅切 Cut B（stages=1）達 1.14 GHz（+48% vs plain）、面積僅 +7%（752.3 µm²）、功耗反省 15%（1,844.9 µW）！",
        }
      : {
          eyebrow: "INT32 IS TREE-BOUND · CUT B ALONE JUMPS +48%",
          chartTitle: "INT32 Pipeline Cut Matrix (1 Cut Beats 2 Cuts)",
          summary: "Cut B only (stages=1) hits 1.14 GHz (+48% vs spatial) with +7% area (752.3 um2) & -15% power (1,844.9 uW)!",
        };

  return (
    <StageCanvas style={{ gap: 14 }}>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <PipelineCutArchitectureDiagram lang={lang} mode="int32_win" />

      <Card borderColor={THEME.emerald} padding="14px 18px">
        <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald, marginBottom: 8 }}>{c.chartTitle}</div>
        <AnimatedBar label="int32_mul (spatial baseline)" valueLabel="0.77 GHz · 4174.6 uW" pct={52} color={THEME.textMuted} triggerSec={1.4} />
        <AnimatedBar label="int32_mul_csa (structured CSA)" valueLabel="1.05 GHz · 704.9 um2" pct={74} color={THEME.cobalt} triggerSec={2.1} />
        <AnimatedBar label="int32_mul_pipe (Cut A+B · stages=2)" valueLabel="1.07 GHz · 953.6 um2 (BLOATED)" pct={76} color={THEME.red} triggerSec={2.8} />
        <AnimatedBar label="int32_mul_pipe (Cut B only · stages=1)" valueLabel="1.14 GHz (+48%) · 752.3 um2" pct={90} color={THEME.emerald} triggerSec={3.5} highlight subLabel="1844.9 uW" />
        <div style={{ fontSize: 16, fontWeight: 800, color: THEME.emerald, marginTop: 8 }}>{c.summary}</div>
      </Card>
    </StageCanvas>
  );
};
