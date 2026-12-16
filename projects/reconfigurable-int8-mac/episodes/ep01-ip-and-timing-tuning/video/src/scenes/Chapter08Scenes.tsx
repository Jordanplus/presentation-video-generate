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
import { VerificationSignOffDiagram } from "../components/HardwareDiagrams";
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
          eyebrow: "IC VERIFICATION SIGN-OFF · GOLDEN CO-SIM ＋ 故障注入",
          m1: "VERIFIED MODULES",
          v1: "12 / 12 PASS",
          s1: "Golden Reference Model 位元精確協同模擬",
          m2: "LATENCY CHECK",
          v2: "L = 3 + stages",
          s2: "切刀同時嚴格鎖定管線拍數",
          m3: "FAULT INJECTION",
          v3: "0 漏網 (Escapes)",
          s3: "埋錯測試 100% 攔截 ＋ 8-bit 等價性檢查",
        }
      : {
          eyebrow: "IC VERIFICATION SIGN-OFF · GOLDEN CO-SIM + FAULT INJECTION",
          m1: "VERIFIED MODULES",
          v1: "12 / 12 PASS",
          s1: "Bit-exact Golden Reference Model co-simulation",
          m2: "LATENCY INVARIANT",
          v2: "L = 3 + stages",
          s2: "Exact cycle count verified per cut variant",
          m3: "FAULT INJECTION",
          v3: "0 Bug Escapes",
          s3: "100% seeded bugs caught + SymbiYosys 8b",
        };

  return (
    <StageCanvas style={{ gap: 16 }}>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <VerificationSignOffDiagram lang={lang} />

      <div style={{ display: "flex", gap: 18 }}>
        <MetricBadge label={c.m1} value={c.v1} sub={c.s1} color={THEME.emerald} />
        <MetricBadge label={c.m2} value={c.v2} sub={c.s2} color={THEME.cyan} />
        <MetricBadge label={c.m3} value={c.v3} sub={c.s3} color={THEME.amber} />
      </div>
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
          eyebrow: "AI-DRIVEN IP SELECTION · 依系統預算秒挑最佳變體",
          titleFmax: "推薦變體最高頻率 (Fmax / II=1)",
          titleArea: "高吞吐空間陣列 vs. 極致省面積分時架構",
        }
      : {
          eyebrow: "AI-DRIVEN IP SELECTION · PICK THE VARIANT FOR YOUR BUDGET",
          titleFmax: "Peak Frequency Across Recommended Variants (GHz)",
          titleArea: "Area Footprint Tradeoff (um2, ASAP7 7nm)",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
        <Card borderColor={THEME.cyan}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.cyan, marginBottom: 12 }}>{c.titleFmax}</div>
          <AnimatedBar label="reconfig_mul8 (Runtime INT8/2x4)" valueLabel="1.81 GHz" pct={96} color={THEME.cyan} triggerSec={1.2} highlight subLabel="II=1, lat=3" />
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
          eyebrow: "STANDALONE IP DELIVERABLE · 可獨立重建交付套件",
          pkgItems: [
            { name: "SystemVerilog RTL", desc: "int32_mul.sv / recmul8_core 等全系列可合成模組", color: THEME.cyan },
            { name: "SDC + PPA + Verify", desc: "時脈限制、ASAP7 7nm 報告與零漏網驗證證據", color: THEME.emerald },
            { name: "Python + regen.sh", desc: "獨立產生工具鏈與一鍵完全重建驗證腳本", color: THEME.amber },
          ],
          roadmapTitle: "OPEN ROADMAP (BREAKING PAST 1.14 GHz)",
          roadmapBody: "下一步：重切 recmul8_core 內部進位樹、OpenROAD 實體 APR 繞線、與寬陣列動態 INT4 拆解。",
        }
      : {
          eyebrow: "STANDALONE IP DELIVERABLE & OPEN ROADMAP",
          pkgItems: [
            { name: "SystemVerilog RTL", desc: "Synthesizable int32_mul.sv, recmul8_core & all 12 variants", color: THEME.cyan },
            { name: "SDC + PPA + Verify", desc: "Clock constraints, ASAP7 reports & 0-escape sign-off artifacts", color: THEME.emerald },
            { name: "Python + regen.sh", desc: "Standalone generator tools & one-command full regeneration", color: THEME.amber },
          ],
          roadmapTitle: "NEXT ENGINEERING MILESTONES",
          roadmapBody: "Next: Re-cut recmul8_core internal carry chain, OpenROAD physical routing, and wide-array runtime INT4 split.",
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
