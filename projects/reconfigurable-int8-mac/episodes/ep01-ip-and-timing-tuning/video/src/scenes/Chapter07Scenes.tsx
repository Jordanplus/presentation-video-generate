import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import {
  BulletStack,
  Card,
  MetricBadge,
  StageCanvas,
} from "../components/DiagramPrimitives";
import { AiIpTradeoffDiagram, PipelineCutArchitectureDiagram } from "../components/HardwareDiagrams";
import { SceneHeader, secToFrame } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { EditionLang, TimelineScene } from "../types";

interface SceneProps {
  scene: TimelineScene;
  lang: EditionLang;
}

export const Ch07S01Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "PLOT TWIST · 兩次直覺猜錯瓶頸",
          g1Title: "錯誤猜想 1：切深 CSA（stages=3）",
          g1Body: "實作 two-group deep reduction，結果關鍵路徑反惡化成 917 ps（掉回 1.09 GHz）！",
          g2Title: "錯誤猜想 2：疑心 64-bit Kogge-Stone CPA",
          g2Body: "正準備動手切 CPA 時被一句靈魂拷問點醒：「STA 真的這樣說嗎？」",
        }
      : {
          eyebrow: "PLOT TWIST · TWO INTUITION-BASED MISSES",
          g1Title: "Wrong Guess 1: Deep CSA Pipe (stages=3)",
          g1Body: "Built 2-group deep reduction; critical path worsened to 917 ps (dropped to 1.09 GHz)!",
          g2Title: "Wrong Guess 2: Blaming 64-bit Kogge-Stone CPA",
          g2Body: "Just before splitting CPA, one question stopped us: 'Does OpenSTA actually say that?'",
        };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src={scene.illustrationFile ?? "assets/illustrations/ch07_s01.png"}
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 55%, rgba(11,16,32,0.22) 100%)"
      />
      <StageCanvas>
        <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          <Card borderColor={THEME.red} bg={THEME.redBg}>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 17, fontWeight: 900, color: THEME.red }}>{c.g1Title}</div>
            <div style={{ fontSize: 21, color: THEME.textPrimary, marginTop: 10, lineHeight: 1.45 }}>{c.g1Body}</div>
          </Card>

          <Card borderColor={THEME.amber} bg="rgba(120, 53, 15, 0.34)">
            <div style={{ fontFamily: THEME.fontMono, fontSize: 17, fontWeight: 900, color: THEME.amber }}>{c.g2Title}</div>
            <div style={{ fontSize: 21, color: THEME.textPrimary, marginTop: 10, lineHeight: 1.45 }}>{c.g2Body}</div>
          </Card>
        </div>

        <BulletStack bullets={scene.onScreenBullets} baseSec={2.4} stepSec={2.8} accent={THEME.amber} />
      </StageCanvas>
    </div>
  );
};

export const Ch07S02Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "HOLISTIC CO-DESIGN · AI 帶來的五大綜合考量",
          takeaway: "AI 讓設計團隊把精度邊界、II 面積比、Fmax／延遲／功耗、DRY 維護與自動驗證攤在同一個平面量化決策。",
        }
      : {
          eyebrow: "HOLISTIC CO-DESIGN · FIVE-PILLAR AI-DRIVEN IP TRADEOFFS",
          takeaway: "AI lets architects evaluate precision scope, II vs. area, Fmax/latency/power, DRY, and STA/verification on one quantitative plane.",
        };

  return (
    <StageCanvas style={{ gap: 14 }}>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />
      <AiIpTradeoffDiagram lang={lang} />
      <Card borderColor={THEME.emerald} bg="rgba(6, 78, 59, 0.30)" padding="14px 18px">
        <div style={{ fontSize: 19, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.38 }}>{c.takeaway}</div>
      </Card>
    </StageCanvas>
  );
};

export const Ch07S03Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "THE TRUE CULPRIT · 從 DATAPATH 看懂 851 ps 真兇",
          m1: "真・第一關鍵路徑",
          v1: "851 ps",
          s1: "Operand Reg → recmul8_core → Sub-Product Reg",
          m2: "CELL 內部深度",
          v2: "22 級 OAI / AOI",
          s2: "Compound Gate 進位鏈 · 佔滿 Stage 0",
          m3: "為何前兩刀全打偏",
          v3: "都在右半段",
          s3: "CSA 與 CPA 沒碰左邊 Cell · 原 Cut A 偏 Nibble 端",
        }
      : {
          eyebrow: "TRUE CULPRIT UNMASKED · 22-LEVEL CARRY CHAIN ON DATAPATH",
          m1: "CRITICAL PATH #1",
          v1: "851 ps",
          s1: "Operand Reg -> recmul8_core -> Sub-Product Reg",
          m2: "INTRA-CELL DEPTH",
          v2: "22 OAI / AOI Levels",
          s2: "Compound carry chain inside recmul8_core",
          m3: "WHY EARLIER CUTS MISSED",
          v3: "Wrong Half",
          s3: "CSA/CPA cuts hit right half; Cut A was too early",
        };

  return (
    <StageCanvas style={{ gap: 16 }}>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />
      <PipelineCutArchitectureDiagram lang={lang} mode="forensics" />
      <div style={{ display: "flex", gap: 18 }}>
        <MetricBadge label={c.m1} value={c.v1} sub={c.s1} color={THEME.red} />
        <MetricBadge label={c.m2} value={c.v2} sub={c.s2} color={THEME.amber} />
        <MetricBadge label={c.m3} value={c.v3} sub={c.s3} color={THEME.cyan} />
      </div>
    </StageCanvas>
  );
};

export const Ch07S04Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "THE 1.14 GHz CEILING · 三段均衡底線與 AI STA-FIRST 鐵律",
          ruleTitle: "將工程踩雷固化進 AI Agent SKILL.md",
          ruleBody: "STA-First 動刀原則：切管線前先跑 OpenSTA 確認路徑歸屬；改完必再實測確認瓶頸移動，不靠直覺猜測。",
        }
      : {
          eyebrow: "851 ps BALANCED FLOOR (1.14 GHz CEILING) & AI STA-FIRST RULE",
          ruleTitle: "Codified Into AI Agent SKILL.md Workflow",
          ruleBody: "STA-First Rule: Measure exact path attribution in OpenSTA before cutting; re-measure after to prove bottleneck shift.",
        };

  return (
    <StageCanvas style={{ gap: 16 }}>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <PipelineCutArchitectureDiagram lang={lang} mode="forensics" />

      <Card borderColor={THEME.emerald} bg="rgba(6, 78, 59, 0.34)" padding="16px 20px">
        <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald }}>{c.ruleTitle}</div>
        <div style={{ fontSize: 22, fontWeight: 800, color: THEME.textPrimary, marginTop: 6, lineHeight: 1.4 }}>{c.ruleBody}</div>
      </Card>
    </StageCanvas>
  );
};
