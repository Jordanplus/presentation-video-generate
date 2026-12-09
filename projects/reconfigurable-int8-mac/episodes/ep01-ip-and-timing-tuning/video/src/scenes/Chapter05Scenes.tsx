import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AnimatedBar,
  BulletStack,
  Card,
  StageCanvas,
} from "../components/DiagramPrimitives";
import { SceneHeader, secToFrame } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { EditionLang, TimelineScene } from "../types";

interface SceneProps {
  scene: TimelineScene;
  lang: EditionLang;
}

export const Ch05S01Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "BUDGET-DRIVEN DSE · 空間換時間 vs 時間換面積",
          spTitle: "SPATIAL 變體（高吞吐 II = 1）",
          spDesc: "放滿 4 顆 / 16 顆 cell · 每拍吐出一筆乘積",
          spStat: "INT32 spatial_csa：704.9 µm² · 1.05 GHz · II=1",
          tpTitle: "TEMPORAL 變體（極致省面積）",
          tpDesc: "只放 1 顆 cell 分時多工（INT16 6 拍 / INT32 18 拍）",
          tpStat: "INT16: 114.0 µm² · INT32: 189.6 µm²（比 spatial_csa 省 73%）",
        }
      : {
          eyebrow: "BUDGET-DRIVEN DSE KNOBS · SPATIAL VS. TEMPORAL",
          spTitle: "SPATIAL VARIANTS (II = 1 THROUGHPUT)",
          spDesc: "Full 4x or 16x cell arrays · 1 product every clock cycle",
          spStat: "INT32 spatial_csa: 704.9 um2 · 1.05 GHz · II=1",
          tpTitle: "TEMPORAL VARIANTS (MINIMUM SILICON AREA)",
          tpDesc: "1 shared cell time-multiplexed (INT16 II=6 / INT32 II=18)",
          tpStat: "INT16: 114.0 um2 · INT32: 189.6 um2 (-73% vs spatial_csa)",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
        <Card borderColor={THEME.cyan} bg="rgba(8, 51, 68, 0.34)">
          <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.cyan }}>{c.spTitle}</div>
          <div style={{ fontSize: 21, fontWeight: 700, color: THEME.textPrimary, margin: "10px 0" }}>{c.spDesc}</div>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 17, fontWeight: 800, color: THEME.emerald }}>{c.spStat}</div>
        </Card>

        <Card borderColor={THEME.amber} bg="rgba(120, 53, 15, 0.30)">
          <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.amber }}>{c.tpTitle}</div>
          <div style={{ fontSize: 21, fontWeight: 700, color: THEME.textPrimary, margin: "10px 0" }}>{c.tpDesc}</div>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 17, fontWeight: 800, color: THEME.amber }}>{c.tpStat}</div>
        </Card>
      </div>

      <BulletStack bullets={scene.onScreenBullets} baseSec={2.2} stepSec={2.6} accent={THEME.cyan} />
    </StageCanvas>
  );
};

export const Ch05S02Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "TEMPORAL RECOVERY · Carry-Save 累加器提速",
          chartTitle: "Temporal vs. Temporal_CS 實測頻率對照 (ASAP7 7nm)",
          note: "在迴圈內只存 sum 與 carry 兩條向量、延後至末拍再跑總進位，僅增約兩成面積即救回高頻。",
        }
      : {
          eyebrow: "CARRY-SAVE ACCUMULATOR · TEMPORAL FMAX RESCUE",
          chartTitle: "Temporal vs. Temporal_CS Clock Frequency (ASAP7 7nm)",
          note: "Storing redundant sum + carry vectors inside the loop defers long CPA until the final cycle (~+20% area).",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <Card borderColor={THEME.emerald}>
        <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald, marginBottom: 14 }}>
          {c.chartTitle}
        </div>
        <AnimatedBar label="INT16 temporal (CPA/cycle)" valueLabel="0.71 GHz" pct={55} color={THEME.textMuted} triggerSec={1.4} subLabel="114.0 um2" />
        <AnimatedBar label="INT16 temporal_cs (Carry-Save)" valueLabel="0.91 GHz (+28%)" pct={72} color={THEME.cyan} triggerSec={2.2} highlight subLabel="135.9 um2" />
        <div style={{ height: 10 }} />
        <AnimatedBar label="INT32 temporal (CPA/cycle)" valueLabel="0.47 GHz" pct={38} color={THEME.textMuted} triggerSec={3.0} subLabel="189.6 um2" />
        <AnimatedBar label="INT32 temporal_cs (Carry-Save)" valueLabel="0.66 GHz (+40%)" pct={54} color={THEME.emerald} triggerSec={3.8} highlight subLabel="230.4 um2" />
      </Card>

      <Card borderColor={THEME.borderSubtle} bg={THEME.bgCardAlt}>
        <div style={{ fontSize: 21, fontWeight: 600, color: THEME.textPrimary, lineHeight: 1.45 }}>{c.note}</div>
      </Card>
    </StageCanvas>
  );
};

export const Ch05S03Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "STRUCTURED CSA REDUCTION · 結構化縮減樹首戰告捷",
          titleFmax: "INT32 Spatial Fmax 比較",
          titlePower: "INT32 Spatial Power & Area（功耗幾近腰斬）",
        }
      : {
          eyebrow: "STRUCTURED CSA REDUCTION · SPATIAL INT32 BREAKTHROUGH",
          titleFmax: "INT32 Spatial Fmax Comparison",
          titlePower: "INT32 Spatial Power & Area (Nearly Half Power)",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
        <Card borderColor={THEME.cyan}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.cyan, marginBottom: 14 }}>{c.titleFmax}</div>
          <AnimatedBar label="int32_mul (spatial baseline)" valueLabel="0.77 GHz" pct={52} color={THEME.red} triggerSec={1.4} subLabel="II=1" />
          <AnimatedBar label="int32_mul_csa (structured CSA)" valueLabel="1.05 GHz (+36%)" pct={82} color={THEME.cyan} triggerSec={2.4} highlight subLabel="II=1" />
        </Card>

        <Card borderColor={THEME.emerald}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald, marginBottom: 14 }}>{c.titlePower}</div>
          <AnimatedBar label="int32_mul power" valueLabel="4174.6 uW" pct={94} color={THEME.red} triggerSec={1.8} subLabel="730.8 um2" />
          <AnimatedBar label="int32_mul_csa power" valueLabel="2169.4 uW (-48%)" pct={49} color={THEME.emerald} triggerSec={2.8} highlight subLabel="704.9 um2" />
        </Card>
      </div>

      <BulletStack bullets={scene.onScreenBullets} baseSec={3.4} stepSec={2.5} accent={THEME.emerald} />
    </StageCanvas>
  );
};
