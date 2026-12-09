import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { BulletStack, Card, StageCanvas } from "../components/DiagramPrimitives";
import { cueSec, SceneHeader, secToFrame } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { EditionLang, TimelineScene } from "../types";

interface SceneProps {
  scene: TimelineScene;
  lang: EditionLang;
}

export const Ch02S01Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });
  const c2Sec = cueSec(scene, /Gemmini|Chisel/i, 0.35);
  const c3Sec = cueSec(scene, /VTA|TensorGemm/i, 0.68);

  const cards =
    lang === "zh"
      ? [
          {
            title: "NVIDIA NVDLA (CMAC)",
            tag: "工業級 · DesignWare + Wallace + Retiming",
            modes: "支援 INT8 / INT16 / FP16",
            gap: "未向下拆分成 2×INT4",
            sec: 1.5,
            color: THEME.cyan,
          },
          {
            title: "UC Berkeley Gemmini",
            tag: "學研脈動陣列 · Chisel 生成",
            modes: "Weight / Output Stationary PE",
            gap: "單顆 PE 位寬於編譯期寫死",
            sec: c2Sec,
            color: THEME.cobalt,
          },
          {
            title: "Apache TVM VTA",
            tag: "教學系統基準 · TensorGemm",
            modes: "固定 INT8 × INT8 → INT32",
            gap: "鎖死單一精度以簡化排程",
            sec: c3Sec,
            color: THEME.amber,
          },
        ]
      : [
          {
            title: "NVIDIA NVDLA (CMAC)",
            tag: "Industry · DesignWare + Wallace + Retiming",
            modes: "Supports INT8 / INT16 / FP16",
            gap: "Does not fracture down into 2xINT4",
            sec: 1.5,
            color: THEME.cyan,
          },
          {
            title: "UC Berkeley Gemmini",
            tag: "Systolic Array Generator · Chisel",
            modes: "Weight / Output Stationary PE",
            gap: "Per-PE bitwidth fixed at compile time",
            sec: c2Sec,
            color: THEME.cobalt,
          },
          {
            title: "Apache TVM VTA",
            tag: "Compiler Baseline · TensorGemm",
            modes: "Fixed INT8 x INT8 -> INT32",
            gap: "Single fixed precision for clean scheduling",
            sec: c3Sec,
            color: THEME.amber,
          },
        ];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src={scene.illustrationFile ?? "assets/illustrations/ch02_s01.png"}
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 56%, rgba(11,16,32,0.28) 100%)"
      />
      <StageCanvas>
        <SceneHeader
          eyebrow={lang === "zh" ? "INDUSTRY & SYSTOLIC BASELINES · 開源基準" : "INDUSTRY & SYSTOLIC BASELINES"}
          title={scene.onScreenTitle}
          opacity={sHeader}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 24, flex: 1, alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {cards.map((item) => {
              const s = spring({ frame: Math.max(0, frame - secToFrame(item.sec, fps)), fps, config: { damping: 16, stiffness: 115 } });
              return (
                <Card key={item.title} borderColor={item.color} opacity={s} padding="16px 20px">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                    <span style={{ fontSize: 24, fontWeight: 900, color: THEME.textPrimary }}>{item.title}</span>
                    <span style={{ fontFamily: THEME.fontMono, fontSize: 13, color: item.color }}>{item.tag}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 17 }}>
                    <span style={{ color: THEME.emerald, fontWeight: 700 }}>{item.modes}</span>
                    <span style={{ color: THEME.red, fontWeight: 700 }}>{item.gap}</span>
                  </div>
                </Card>
              );
            })}
          </div>

          <BulletStack bullets={scene.onScreenBullets} baseSec={2.2} stepSec={3.0} accent={THEME.cyan} />
        </div>
      </StageCanvas>
    </div>
  );
};

export const Ch02S02Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });
  const rightSec = cueSec(scene, /切入點|Our Niche|bidirectional/i, 0.55);
  const sRight = spring({ frame: Math.max(0, frame - secToFrame(rightSec, fps)), fps, config: { damping: 16, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "PEER COMPARISON · 同業血緣與雙向切入點",
          leftTitle: "ETH PULP / XpulpNN (cv32e40p)",
          leftMode: "32-bit SW SIMD Sub-word Split",
          leftDown: "✓ 單週期切 4×INT8 / 8×INT4 / 16×INT2 內積",
          leftUp: "✕ 沒有把同一顆 cell 實體向上組回 INT16 / INT32",
          rightTitle: "本專案 NPU_INT8_16_32",
          rightMode: "Bidirectional Shared Cell",
          rightDown: "✓ 向下拆成 2×INT4 內積（frac_i = 1）",
          rightUp: "✓ 向上實體組合成 INT16 (2×2) 與 INT32 (4×4)",
        }
      : {
          eyebrow: "SUB-WORD PEER · OUR BIDIRECTIONAL NICHE",
          leftTitle: "ETH PULP / XpulpNN (cv32e40p)",
          leftMode: "32-bit Sub-word SIMD Split",
          leftDown: "+ Fractures into 4xINT8 / 8xINT4 / 16xINT2",
          leftUp: "- Does not compose the shared cell up to INT16 / INT32",
          rightTitle: "Our IP: NPU_INT8_16_32",
          rightMode: "Bidirectional Shared-Cell Fabric",
          rightDown: "+ Fractures down to 2xINT4 (frac_i = 1)",
          rightUp: "+ Physically composes up to INT16 (2x2) & INT32 (4x4)",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <Card borderColor={THEME.cobalt}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.cobalt, fontWeight: 800 }}>{c.leftMode}</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: THEME.textPrimary, margin: "8px 0 14px" }}>{c.leftTitle}</div>
          <div style={{ fontSize: 20, color: THEME.emerald, fontWeight: 700, marginBottom: 10 }}>{c.leftDown}</div>
          <div style={{ fontSize: 20, color: THEME.red, fontWeight: 700 }}>{c.leftUp}</div>
        </Card>

        <Card borderColor={THEME.emerald} bg="rgba(6, 78, 59, 0.30)" opacity={sRight}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.emerald, fontWeight: 800 }}>{c.rightMode}</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: THEME.textPrimary, margin: "8px 0 14px" }}>{c.rightTitle}</div>
          <div style={{ fontSize: 20, color: THEME.cyan, fontWeight: 700, marginBottom: 10 }}>{c.rightDown}</div>
          <div style={{ fontSize: 20, color: THEME.emerald, fontWeight: 700 }}>{c.rightUp}</div>
        </Card>
      </div>

      <BulletStack bullets={scene.onScreenBullets} baseSec={3.0} stepSec={2.8} accent={THEME.emerald} />
    </StageCanvas>
  );
};

export const Ch02S03Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });
  const c =
    lang === "zh"
      ? {
          eyebrow: "ACADEMIC TAXONOMY · IEEE JETCAS 2019 (CAMUS & VERHELST)",
          rows: [
            { name: "Data-Gated SIMD", tag: "低開銷、不共用乘法樹", active: false },
            { name: "Bit-Serial / Bit-Plane", tag: "極致省面積、高延遲", active: false },
            { name: "Sub-Word Sum-Together", tag: "本設計路線 · Bit Fusion / DVAFS 同族 · 面積功耗均衡", active: true },
          ],
          note: "在位元級結構上以可調動態權重直接加總（dot-matrix），同時支援雙向精度重構。",
        }
      : {
          eyebrow: "ACADEMIC TAXONOMY · IEEE JETCAS 2019 (CAMUS & VERHELST)",
          rows: [
            { name: "Data-Gated SIMD", tag: "Low control overhead, less tree sharing", active: false },
            { name: "Bit-Serial / Bit-Plane", tag: "Tiny area, multi-cycle latency penalty", active: false },
            { name: "Sub-Word Sum-Together", tag: "Our Choice · Same family as Bit Fusion / DVAFS", active: true },
          ],
          note: "Sums sub-word partial products with mode-dependent weights directly inside a shared dot-matrix.",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {c.rows.map((r, idx) => {
          const s = spring({ frame: Math.max(0, frame - secToFrame(1.4 + idx * 1.4, fps)), fps, config: { damping: 16, stiffness: 115 } });
          return (
            <Card
              key={r.name}
              borderColor={r.active ? THEME.cyan : THEME.borderSubtle}
              bg={r.active ? "rgba(8, 51, 68, 0.45)" : THEME.bgCard}
              opacity={s}
              padding="16px 22px"
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 25, fontWeight: 900, color: r.active ? THEME.cyan : THEME.textPrimary }}>{r.name}</span>
                <span style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 700, color: r.active ? THEME.emerald : THEME.textMuted }}>{r.tag}</span>
              </div>
            </Card>
          );
        })}
      </div>

      <Card borderColor={THEME.borderGlow} bg={THEME.bgCardAlt}>
        <div style={{ fontSize: 21, fontWeight: 600, color: THEME.textSecondary, marginBottom: 14 }}>{c.note}</div>
        <BulletStack bullets={scene.onScreenBullets} baseSec={5.0} stepSec={2.4} accent={THEME.cyan} />
      </Card>
    </StageCanvas>
  );
};
