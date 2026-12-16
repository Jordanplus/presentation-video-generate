import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { BulletStack, Card, StageCanvas } from "../components/DiagramPrimitives";
import { NvdlaFp16AndNpuSpectrumDiagram } from "../components/HardwareDiagrams";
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
  const c2Sec = cueSec(scene, /Gemmini|VTA|predictable|固定/i, 0.65);

  const cards =
    lang === "zh"
      ? [
          {
            title: "NVIDIA NVDLA (CMAC)",
            tag: "工業級 · 16-bit 整數乘法陣列共用",
            modes: "INT8 / INT16 / FP16 (Mantissa)",
            gap: "未向下拆分成 2×INT4",
            sec: 1.4,
            color: THEME.cyan,
          },
          {
            title: "UC Berkeley Gemmini & TVM VTA",
            tag: "生成期固定位寬 · WS/OS 陣列與編譯器排程",
            modes: "固定 INT8 × INT8 → INT32 累加器",
            gap: "單核不支援執行期拆 INT4",
            sec: c2Sec,
            color: THEME.amber,
          },
        ]
      : [
          {
            title: "NVIDIA NVDLA (CMAC)",
            tag: "Industry · Shared 16b Int Multiplier Array",
            modes: "INT8 / INT16 / FP16 (Mantissa)",
            gap: "Does not fracture down into 2xINT4",
            sec: 1.4,
            color: THEME.cyan,
          },
          {
            title: "UC Berkeley Gemmini & TVM VTA",
            tag: "Generation-Time Fixed Width · WS/OS & Compiler",
            modes: "Fixed INT8 x INT8 -> INT32 Accumulator",
            gap: "Single PE lacks runtime INT4 split",
            sec: c2Sec,
            color: THEME.amber,
          },
        ];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src={scene.illustrationFile ?? "assets/illustrations/ch02_s01.png"}
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.96) 0%, rgba(11,16,32,0.88) 65%, rgba(11,16,32,0.38) 100%)"
      />
      <StageCanvas style={{ gap: 16 }}>
        <SceneHeader
          eyebrow={lang === "zh" ? "OPEN-NPU BASELINES · NVDLA FP16 共用機制" : "OPEN-NPU BASELINES · NVDLA MANTISSA SHARING"}
          title={scene.onScreenTitle}
          opacity={sHeader}
        />

        <NvdlaFp16AndNpuSpectrumDiagram lang={lang} variant="nvdla" />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          {cards.map((item) => {
            const s = spring({ frame: Math.max(0, frame - secToFrame(item.sec, fps)), fps, config: { damping: 16, stiffness: 115 } });
            return (
              <Card key={item.title} borderColor={item.color} opacity={s} padding="14px 18px">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
                  <span style={{ fontSize: 21, fontWeight: 900, color: THEME.textPrimary }}>{item.title}</span>
                  <span style={{ fontFamily: THEME.fontMono, fontSize: 12, color: item.color }}>{item.tag}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 16 }}>
                  <span style={{ color: THEME.emerald, fontWeight: 700 }}>{item.modes}</span>
                  <span style={{ color: THEME.red, fontWeight: 700 }}>{item.gap}</span>
                </div>
              </Card>
            );
          })}
        </div>
      </StageCanvas>
    </div>
  );
};

export const Ch02S02Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });
  const rightSec = cueSec(scene, /PULP|XpulpNN|AI-Driven|DSE/i, 0.55);
  const sRight = spring({ frame: Math.max(0, frame - secToFrame(rightSec, fps)), fps, config: { damping: 16, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "WHY NO INT32xINT32 IN NPUS? · PULP vs. AI DSE",
          leftTitle: "ETH PULP / XpulpNN (cv32e40p)",
          leftDown: "✓ 主攻 MCU 內向下切 4×INT8 / 8×INT4 / 16×INT2",
          leftUp: "✕ 無向上組合 INT16 / INT32 乘法器之產生器",
          rightTitle: "本案：單核雙態 ＋ AI DSE 隨需產生",
          rightDown: "✓ 單核 Runtime 動態切換 INT8 ↔ 2×INT4",
          rightUp: "✓ 依系統預算於實例化期產生最佳 INT16 / INT32",
        }
      : {
          eyebrow: "WHY MAINSTREAM NPUS SKIP INT32xINT32 · PULP VS. AI DSE",
          leftTitle: "ETH PULP / XpulpNN (cv32e40p)",
          leftDown: "+ Slices 32b reg down to 4xINT8 / 8xINT4 / 16xINT2",
          leftUp: "- No physical compose-up generator for INT16 / INT32",
          rightTitle: "Our IP: Runtime Dual-Mode + On-Demand DSE",
          rightDown: "+ Standalone cell switches INT8 <-> 2xINT4 on silicon",
          rightUp: "+ AI DSE emits exact INT16 / INT32 RTL for your budget",
        };

  return (
    <StageCanvas style={{ gap: 16 }}>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <NvdlaFp16AndNpuSpectrumDiagram lang={lang} variant="spectrum" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, opacity: sRight }}>
        <Card borderColor={THEME.cobalt} padding="14px 18px">
          <div style={{ fontSize: 22, fontWeight: 900, color: THEME.textPrimary, marginBottom: 10 }}>{c.leftTitle}</div>
          <div style={{ fontSize: 18, color: THEME.emerald, fontWeight: 700, marginBottom: 6 }}>{c.leftDown}</div>
          <div style={{ fontSize: 18, color: THEME.red, fontWeight: 700 }}>{c.leftUp}</div>
        </Card>

        <Card borderColor={THEME.emerald} bg="rgba(6, 78, 59, 0.30)" padding="14px 18px">
          <div style={{ fontSize: 22, fontWeight: 900, color: THEME.textPrimary, marginBottom: 10 }}>{c.rightTitle}</div>
          <div style={{ fontSize: 18, color: THEME.cyan, fontWeight: 700, marginBottom: 6 }}>{c.rightDown}</div>
          <div style={{ fontSize: 18, color: THEME.emerald, fontWeight: 700 }}>{c.rightUp}</div>
        </Card>
      </div>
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
          note: "在部分積點陣（dot-matrix）結構下將子乘積融合或拆開求和，兼具面積與能耗均衡。",
        }
      : {
          eyebrow: "ACADEMIC TAXONOMY · IEEE JETCAS 2019 (CAMUS & VERHELST)",
          rows: [
            { name: "Data-Gated SIMD", tag: "Low control overhead, less tree sharing", active: false },
            { name: "Bit-Serial / Bit-Plane", tag: "Tiny area, multi-cycle latency penalty", active: false },
            { name: "Sub-Word Sum-Together", tag: "Our Choice · Same family as Bit Fusion / DVAFS", active: true },
          ],
          note: "Reuses a shared partial-product dot-matrix engine to fuse or split sub-products with balanced PPA.",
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
