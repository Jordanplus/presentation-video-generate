import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import {
  BulletStack,
  Card,
  MetricBadge,
  StageCanvas,
  TerminalBlock,
} from "../components/DiagramPrimitives";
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
          eyebrow: "FLATTENED NETLIST FORENSICS · OpenSTA 連通性反推",
          termTitle: "OPENSTA CONNECTIVITY FORENSICS LOG",
          lines: [
            { text: "# Step 1: Isolate 64 product regs directly driving p_o[63:0]", color: THEME.cyan },
            { text: "=> Measured max CPA segment delay = 803.5 ps (NOT #1 bottleneck!)", color: THEME.amber },
            { text: "# Step 2: Trace worst endpoint _20872_ (851.0 ps) via all_fanin", color: THEME.cyan },
            { text: "=> Startpoint _20594_ fed from input operand ports (NOT CSA!)", color: THEME.emerald },
          ],
        }
      : {
          eyebrow: "FLATTENED NETLIST FORENSICS · all_fanin TRACE",
          termTitle: "OPENSTA CONNECTIVITY TRACE (INT32 STAGES=1)",
          lines: [
            { text: "# Step 1: Measure 64 product regs directly driving p_o[63:0]", color: THEME.cyan },
            { text: "=> CPA worst delay = 803.5 ps (Runner-up, NOT bottleneck #1)", color: THEME.amber },
            { text: "# Step 2: Trace 851.0 ps endpoint _20872_ with all_fanin", color: THEME.cyan },
            { text: "=> Startpoint _20594_ fed by operand inputs (inside cell!)", color: THEME.emerald },
          ],
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />
      <TerminalBlock title={c.termTitle} lines={c.lines} startSec={1.4} borderColor={THEME.cyan} />
      <BulletStack bullets={scene.onScreenBullets} baseSec={3.2} stepSec={2.4} accent={THEME.cyan} />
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
          eyebrow: "THE TRUE CULPRIT · 851 ps 真兇現形",
          m1: "真・第一關鍵路徑",
          v1: "851 ps",
          s1: "Operand Reg (_20594_) → recmul8_core → _20872_",
          m2: "CELL 內部深度",
          v2: "22 級 OAI / AOI",
          s2: "Compound Gate 進位鏈 · 佔滿 stage 0",
          m3: "為什麼 Cut A 救不了 INT32",
          v3: "壅塞反噬",
          s3: "Cut A 在 16 顆陣列上爆開 DFF 與繞線負擔",
        }
      : {
          eyebrow: "TRUE CULPRIT UNMASKED · 22-LEVEL CARRY CHAIN",
          m1: "CRITICAL PATH #1",
          v1: "851 ps",
          s1: "Operand Reg (_20594_) -> recmul8_core -> _20872_",
          m2: "INTRA-CELL DEPTH",
          v2: "22 OAI / AOI Levels",
          s2: "Compound carry chain inside recmul8_core",
          m3: "WHY CUT A HURTS INT32",
          v3: "Routing / Flop Cost",
          s3: "16x Cut A flops overwhelm 1.14 GHz tree gain",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />
      <div style={{ display: "flex", gap: 18 }}>
        <MetricBadge label={c.m1} value={c.v1} sub={c.s1} color={THEME.red} />
        <MetricBadge label={c.m2} value={c.v2} sub={c.s2} color={THEME.amber} />
        <MetricBadge label={c.m3} value={c.v3} sub={c.s3} color={THEME.cyan} />
      </div>
      <BulletStack bullets={scene.onScreenBullets} baseSec={1.8} stepSec={2.4} accent={THEME.amber} />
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
          eyebrow: "THE 1.14 GHz CEILING · 三段均衡地板與 STA-FIRST 鐵律",
          segs: [
            { name: "Stage 0: recmul8_core 內部進位鏈", delay: "851.0 ps", color: THEME.red },
            { name: "Stage 1: 64-bit Kogge-Stone CPA", delay: "803.5 ps", color: THEME.amber },
            { name: "CSA Reduction Tree（16 項縮減）", delay: "< 800 ps", color: THEME.cyan },
          ],
          ruleTitle: "寫入 arvinsa-rtl-designer/SKILL.md 的鐵律",
          ruleBody: "STA-First 動刀原則：先用 OpenSTA 量出關鍵路徑歸屬再切刀；改完必再實測確認瓶頸是否真的移動。",
        }
      : {
          eyebrow: "851 ps BALANCED FLOOR (1.14 GHz CEILING) & STA-FIRST RULE",
          segs: [
            { name: "Stage 0: recmul8_core carry chain", delay: "851.0 ps", color: THEME.red },
            { name: "Stage 1: 64-bit Kogge-Stone CPA", delay: "803.5 ps", color: THEME.amber },
            { name: "CSA Reduction Tree", delay: "< 800 ps", color: THEME.cyan },
          ],
          ruleTitle: "Codified into arvinsa-rtl-designer/SKILL.md",
          ruleBody: "STA-First Rule: Measure exact path attribution before cutting; re-measure after every cut to prove bottleneck shift.",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
        {c.segs.map((sg) => (
          <Card key={sg.name} borderColor={sg.color}>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 32, fontWeight: 900, color: sg.color }}>{sg.delay}</div>
            <div style={{ fontSize: 19, fontWeight: 700, color: THEME.textPrimary, marginTop: 8 }}>{sg.name}</div>
          </Card>
        ))}
      </div>

      <Card borderColor={THEME.emerald} bg="rgba(6, 78, 59, 0.34)">
        <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald }}>{c.ruleTitle}</div>
        <div style={{ fontSize: 24, fontWeight: 800, color: THEME.textPrimary, marginTop: 8, lineHeight: 1.4 }}>{c.ruleBody}</div>
      </Card>

      <BulletStack bullets={scene.onScreenBullets.slice(0, 2)} baseSec={3.0} stepSec={2.4} accent={THEME.emerald} />
    </StageCanvas>
  );
};
