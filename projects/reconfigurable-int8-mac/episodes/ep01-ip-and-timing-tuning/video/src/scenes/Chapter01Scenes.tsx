import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import {
  BulletStack,
  Card,
  MetricBadge,
  StageCanvas,
} from "../components/DiagramPrimitives";
import {
  AiDseLoopDiagram,
  TwoLayerReconfigDiagram,
} from "../components/HardwareDiagrams";
import { cueSec, SceneHeader, secToFrame } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { EditionLang, TimelineScene } from "../types";

interface SceneProps {
  scene: TimelineScene;
  lang: EditionLang;
}

export const Ch01S01Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const shotCStart = cueSec(scene, /實戰案例|共用運算核心|hands-on|walk through/i, 0.58);
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });
  const sBullets = interpolate(
    frame,
    [secToFrame(shotCStart, fps), secToFrame(shotCStart + 0.5, fps)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const eyebrow =
    lang === "zh"
      ? "AI-DRIVEN IP DESIGN & SELECTION · 教學主軸"
      : "AI-DRIVEN IP DESIGN & SELECTION · TUTORIAL";

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src={scene.illustrationFile ?? "assets/illustrations/ch01_s01.png"}
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.96) 0%, rgba(11,16,32,0.88) 62%, rgba(11,16,32,0.45) 100%)"
      />

      <StageCanvas style={{ gap: 16 }}>
        <SceneHeader eyebrow={eyebrow} title={scene.onScreenTitle} opacity={sHeader} />
        <AiDseLoopDiagram lang={lang} startSec={1.3} />
        <div style={{ opacity: sBullets }}>
          <BulletStack bullets={scene.onScreenBullets} baseSec={shotCStart} stepSec={2.0} accent={THEME.cyan} />
        </div>
      </StageCanvas>
    </div>
  );
};

export const Ch01S02Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });
  const gateSec = cueSec(scene, /黃金參考|故障注入|Golden Reference|fault injection/i, 0.62);
  const sGate = spring({ frame: Math.max(0, frame - secToFrame(gateSec, fps)), fps, config: { damping: 16, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "BOUNDARY CONTRACT · 嚴格區分 Runtime 與實例化期",
          m1: "單核共用積木",
          v1: "recmul8_core",
          s1: "57.8 µm² · 實體實例化複用",
          m2: "黃金參考協同模擬",
          v2: "Bit-Exact PASS",
          s2: "12 / 12 模組位元級完全等價",
          m3: "故障注入驗收",
          v3: "0 漏網 (Escapes)",
          s3: "故意埋錯測試 100% 抓出",
        }
      : {
          eyebrow: "DESIGN CONTRACT · RUNTIME VS. INSTANTIATION-TIME",
          m1: "SHARED ATOMIC CELL",
          v1: "recmul8_core",
          s1: "57.8 um2 · Physical instance reuse",
          m2: "GOLDEN REFERENCE CO-SIM",
          v2: "Bit-Exact PASS",
          s2: "12 / 12 RTL variants verified",
          m3: "FAULT INJECTION GATE",
          v3: "0 Bug Escapes",
          s3: "100% seeded RTL bugs caught",
        };

  return (
    <StageCanvas style={{ gap: 16 }}>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />
      <TwoLayerReconfigDiagram lang={lang} startSec={1.2} />
      <div style={{ display: "flex", gap: 18, opacity: sGate }}>
        <MetricBadge label={c.m1} value={c.v1} sub={c.s1} color={THEME.cyan} />
        <MetricBadge label={c.m2} value={c.v2} sub={c.s2} color={THEME.emerald} />
        <MetricBadge label={c.m3} value={c.v3} sub={c.s3} color={THEME.amber} />
      </div>
    </StageCanvas>
  );
};

export const Ch01S03Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });
  const ep2Sec = cueSec(scene, /下集|ASAP7 7|Episode 2|showdown/i, 0.72);
  const sEp2 = spring({ frame: Math.max(0, frame - secToFrame(ep2Sec, fps)), fps, config: { damping: 16, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "SERIES ROADMAP · 上下雙集實戰藍圖",
          ep1Tag: "EPISODE 01（本集重點 · ~85% 篇幅）",
          ep1Title: "共用核心設計 ＋ AI DSE 選型 ＋ STA 切刀調校",
          ep1Sub: "開源座標定位 → INT4/INT8 原子核 → Dot-Matrix → AI DSE 權衡 → OpenSTA 切刀鑑識",
          ep2Tag: "EPISODE 02（下集預告 · 同製程基準測試）",
          ep2Title: "四大開源 NPU MAC 同製程 ASAP7 實測",
          ep2Sub: "NVDLA CMAC / Gemmini / TVM VTA / PULP XpulpNN 抽出重合成頭對頭 PPA",
          refs: [
            { name: "NVIDIA NVDLA", tag: "INT8 / INT16 / FP16" },
            { name: "UCB Gemmini", tag: "Systolic PE" },
            { name: "Apache TVM VTA", tag: "INT8×INT8→INT32" },
            { name: "ETH PULP XpulpNN", tag: "Sub-word SIMD" },
          ],
        }
      : {
          eyebrow: "TWO-EPISODE ROADMAP · SERIES ARCHITECTURE",
          ep1Tag: "EPISODE 01 (THIS VIDEO · ~85% FOCUS)",
          ep1Title: "Shared-Cell Build, AI DSE & STA Timing Tuning",
          ep1Sub: "Open-NPU Map -> INT4/INT8 Core -> Dot-Matrix -> AI DSE Tradeoffs -> OpenSTA Cuts",
          ep2Tag: "EPISODE 02 (NEXT EPISODE · BENCHMARK)",
          ep2Title: "Same-Process ASAP7 Open-NPU Head-to-Head",
          ep2Sub: "Extract NVDLA, Gemmini, VTA & PULP MAC RTL into unified Yosys + OpenSTA",
          refs: [
            { name: "NVIDIA NVDLA", tag: "INT8 / INT16 / FP16" },
            { name: "UCB Gemmini", tag: "Systolic PE" },
            { name: "Apache TVM VTA", tag: "INT8xINT8->INT32" },
            { name: "ETH PULP XpulpNN", tag: "Sub-word SIMD" },
          ],
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        {c.refs.map((r, idx) => {
          const s = spring({ frame: Math.max(0, frame - secToFrame(1.5 + idx * 1.1, fps)), fps, config: { damping: 16, stiffness: 115 } });
          return (
            <Card key={r.name} borderColor={THEME.borderSubtle} padding="14px 16px" opacity={s}>
              <div style={{ fontSize: 19, fontWeight: 800, color: THEME.textPrimary }}>{r.name}</div>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.cyan, marginTop: 4 }}>{r.tag}</div>
            </Card>
          );
        })}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.18fr 0.82fr", gap: 22, flex: 1 }}>
        <Card borderColor={THEME.cyan} bg="rgba(8, 51, 68, 0.36)">
          <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.cyan }}>{c.ep1Tag}</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: THEME.textPrimary, margin: "10px 0" }}>{c.ep1Title}</div>
          <div style={{ fontSize: 18, color: THEME.textSecondary, lineHeight: 1.45, marginBottom: 16 }}>{c.ep1Sub}</div>
          <BulletStack bullets={scene.onScreenBullets} baseSec={3.2} stepSec={2.4} accent={THEME.cyan} />
        </Card>

        <Card borderColor={THEME.amber} bg="rgba(120, 53, 15, 0.25)" opacity={sEp2}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.amber }}>{c.ep2Tag}</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: THEME.textPrimary, margin: "10px 0" }}>{c.ep2Title}</div>
          <div style={{ fontSize: 19, color: THEME.textSecondary, lineHeight: 1.45 }}>{c.ep2Sub}</div>
        </Card>
      </div>
    </StageCanvas>
  );
};
