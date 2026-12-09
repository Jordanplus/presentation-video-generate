import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import {
  AnimatedBar,
  BulletStack,
  Card,
  MetricBadge,
  StageCanvas,
} from "../components/DiagramPrimitives";
import { cueSec, SceneHeader, secToFrame } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { EditionLang, TimelineScene } from "../types";

interface SceneProps {
  scene: TimelineScene;
  lang: EditionLang;
}

export const Ch08S01Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "SIGN-OFF GATE · 100% 算術與管線等價",
          m1: "VERIFIED MODULES",
          v1: "12 / 12 PASS",
          s1: "全數與 pure-Python Oracle bit-exact",
          m2: "LATENCY CHECK",
          v2: "L = 3 + stages",
          s2: "切刀同時嚴格鎖定管線拍數",
          m3: "MUTANT ESCAPE",
          v3: "0 (ZERO)",
          s3: "width=8 另附 SymbiYosys 窮舉證明",
        }
      : {
          eyebrow: "DUAL-LAYER SIGN-OFF · ZERO-ESCAPE VERIFICATION",
          m1: "VERIFIED MODULES",
          v1: "12 / 12 PASS",
          s1: "Bit-exact vs pure-Python constructive oracle",
          m2: "LATENCY INVARIANT",
          v2: "L = 3 + stages",
          s2: "Exact cycle count verified per cut variant",
          m3: "MUTANT ESCAPES",
          v3: "0 (ZERO)",
          s3: "Plus SymbiYosys exhaustive proof at width=8",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "flex", gap: 18 }}>
        <MetricBadge label={c.m1} value={c.v1} sub={c.s1} color={THEME.emerald} />
        <MetricBadge label={c.m2} value={c.v2} sub={c.s2} color={THEME.cyan} />
        <MetricBadge label={c.m3} value={c.v3} sub={c.s3} color={THEME.amber} />
      </div>

      <BulletStack bullets={scene.onScreenBullets} baseSec={1.8} stepSec={2.4} accent={THEME.emerald} />
    </StageCanvas>
  );
};

export const Ch08S02Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "VARIANT SELECTION GUIDE · ASAP7 完整 PPA 實測指南",
          titleFmax: "推薦變體最高頻率 (Fmax / II=1)",
          titleArea: "空間極致吞吐 vs. 時間極致面積",
        }
      : {
          eyebrow: "COMPLETE ASAP7 PPA GUIDE · VARIANT SELECTION",
          titleFmax: "Peak Frequency Across Recommended Variants (GHz)",
          titleArea: "Area Footprint Tradeoff (um2, ASAP7 7nm)",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
        <Card borderColor={THEME.cyan}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.cyan, marginBottom: 12 }}>{c.titleFmax}</div>
          <AnimatedBar label="reconfig_mul8 (INT8 / 2xINT4)" valueLabel="1.81 GHz" pct={96} color={THEME.cyan} triggerSec={1.2} highlight subLabel="II=1, lat=3" />
          <AnimatedBar label="int16_mul_pipe (Cut A+B)" valueLabel="1.76 GHz" pct={92} color={THEME.emerald} triggerSec={1.8} highlight subLabel="II=1, lat=5" />
          <AnimatedBar label="int32_mul_pipe (Cut B)" valueLabel="1.14 GHz" pct={63} color={THEME.amber} triggerSec={2.4} highlight subLabel="II=1, lat=4" />
        </Card>

        <Card borderColor={THEME.amber}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.amber, marginBottom: 12 }}>{c.titleArea}</div>
          <AnimatedBar label="int16_mul_t (temporal)" valueLabel="114.0 um2" pct={16} color={THEME.emerald} triggerSec={1.5} subLabel="0.71 GHz, II=6" />
          <AnimatedBar label="int32_mul_t (temporal)" valueLabel="189.6 um2" pct={26} color={THEME.cyan} triggerSec={2.1} subLabel="0.47 GHz, II=18" />
          <AnimatedBar label="int16_mul_pipe (spatial_pipe)" valueLabel="263.2 um2" pct={36} color={THEME.cobalt} triggerSec={2.7} subLabel="557.8 uW" />
          <AnimatedBar label="int32_mul_pipe (spatial_pipe)" valueLabel="752.3 um2" pct={96} color={THEME.amber} triggerSec={3.3} subLabel="1844.9 uW" />
        </Card>
      </div>

      <BulletStack bullets={scene.onScreenBullets} baseSec={3.8} stepSec={2.4} accent={THEME.cyan} />
    </StageCanvas>
  );
};

export const Ch08S03Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "STANDALONE IP DELIVERABLE · 可獨立重生交付套件",
          pkgItems: [
            { name: "SystemVerilog RTL", desc: "int32_mul.sv / recmul8_core 等全系列可合成模組", color: THEME.cyan },
            { name: "SDC + PPA + Equiv", desc: "時脈限制、ASAP7 7nm 報告與零逃逸驗證證據", color: THEME.emerald },
            { name: "Python + regen.sh", desc: "獨立生成工具鏈與一鍵完全重生驗證腳本", color: THEME.amber },
          ],
          roadmapTitle: "OPEN ROADMAP (BREAKING PAST 1.14 GHz)",
          roadmapBody: "下一步：重切 recmul8_core 內部進位樹、OpenROAD 實體 APR 繞線、與寬陣列 SIMD 獨立讀取模式。",
        }
      : {
          eyebrow: "STANDALONE IP DELIVERABLE & OPEN ROADMAP",
          pkgItems: [
            { name: "SystemVerilog RTL", desc: "Synthesizable int32_mul.sv, recmul8_core & all 12 variants", color: THEME.cyan },
            { name: "SDC + PPA + Equiv", desc: "Clock constraints, ASAP7 reports & 0-escape sign-off artifacts", color: THEME.emerald },
            { name: "Python + regen.sh", desc: "Standalone generator tools & one-command full regeneration", color: THEME.amber },
          ],
          roadmapTitle: "NEXT ENGINEERING MILESTONES",
          roadmapBody: "Next: Re-cut recmul8_core internal carry chain, OpenROAD physical routing, and wide-array independent SIMD reads.",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
        {c.pkgItems.map((pk) => (
          <Card key={pk.name} borderColor={pk.color}>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 900, color: pk.color }}>{pk.name}</div>
            <div style={{ fontSize: 18, color: THEME.textPrimary, marginTop: 10, lineHeight: 1.4 }}>{pk.desc}</div>
          </Card>
        ))}
      </div>

      <Card borderColor={THEME.cyan} bg="rgba(8, 51, 68, 0.36)">
        <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>{c.roadmapTitle}</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: THEME.textPrimary, marginTop: 8 }}>{c.roadmapBody}</div>
      </Card>

      <BulletStack bullets={scene.onScreenBullets.slice(0, 2)} baseSec={2.4} stepSec={2.4} accent={THEME.cyan} />
    </StageCanvas>
  );
};

export const Ch08S04Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });
  const endLockSec = cueSec(scene, /下集|記得|Subscribe|Episode 2/i, 0.72);
  const sEnd = interpolate(
    frame,
    [secToFrame(endLockSec, fps), secToFrame(endLockSec + 0.8, fps)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const c =
    lang === "zh"
      ? {
          eyebrow: "EPISODE 02 TEASER · 下集硬派同製程對決",
          targets: ["NVIDIA NVDLA", "UCB Gemmini", "Apache TVM VTA", "ETH PULP XpulpNN"],
          ctaTitle: "EPISODE 02 COMING SOON · 同製程 ASAP7 7nm 實測對決",
          ctaSub: "對齊 Registered Boundary · 同用 Yosys + OpenSTA 揭曉面積、Fmax 與功耗勝負",
        }
      : {
          eyebrow: "EPISODE 02 PREVIEW · SAME-PROCESS OPEN-NPU SHOWDOWN",
          targets: ["NVIDIA NVDLA", "UCB Gemmini", "Apache TVM VTA", "ETH PULP XpulpNN"],
          ctaTitle: "NEXT IN EPISODE 02 · SAME-PROCESS ASAP7 BENCHMARK",
          ctaSub: "Aligned registered I/O boundaries · Unified Yosys + OpenSTA PPA head-to-head",
        };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src={scene.illustrationFile ?? "assets/illustrations/ch08_s04.png"}
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 55%, rgba(11,16,32,0.22) 100%)"
      />
      <StageCanvas>
        <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
          {c.targets.map((t) => (
            <Card key={t} borderColor={THEME.cyan} padding="14px 16px">
              <div style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 900, color: THEME.textPrimary, textAlign: "center" }}>{t}</div>
            </Card>
          ))}
        </div>

        <BulletStack bullets={scene.onScreenBullets} baseSec={2.0} stepSec={2.4} accent={THEME.amber} />

        <Card borderColor={THEME.amber} bg="rgba(120, 53, 15, 0.45)" opacity={sEnd}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 900, color: THEME.amber }}>{c.ctaTitle}</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: THEME.textPrimary, marginTop: 6 }}>{c.ctaSub}</div>
        </Card>
      </StageCanvas>
    </div>
  );
};
