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
import { cueSec, SceneHeader, secToFrame } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { EditionLang, TimelineScene } from "../types";

interface SceneProps {
  scene: TimelineScene;
  lang: EditionLang;
}

export const Ch03S01Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });
  const hSec = cueSec(scene, /階層|64 個|INT32 = 16/i, 0.62);
  const sHier = spring({ frame: Math.max(0, frame - secToFrame(hSec, fps)), fps, config: { damping: 16, stiffness: 115 } });

  const cells = [
    { id: "P00 = A0·B0", diag: true, sub: "Ah·Bh × 2⁸" },
    { id: "P01 = A0·B1", diag: false, sub: "Cross-Term (Gate = 0)" },
    { id: "P10 = A1·B0", diag: false, sub: "Cross-Term (Gate = 0)" },
    { id: "P11 = A1·B1", diag: true, sub: "Al·Bl × 2⁰" },
  ];

  const c =
    lang === "zh"
      ? {
          eyebrow: "ATOMIC INSIGHT · 頭牌 INT8、骨子 INT4",
          gridTitle: "INT8 內部必然是 2×2 個 INT4 原子子積",
          hierTitle: "四層實體粒度階層",
          hierText: "INT4（原子） → INT8 (4×INT4) → INT16 (16×INT4) → INT32 (64×INT4)",
        }
      : {
          eyebrow: "ATOMIC TRUTH · HEADLINE INT8, INT4-TILED INSIDE",
          gridTitle: "Why Headline INT8 Splits Cleanly Into 2x2 INT4 Tiles",
          hierTitle: "4-Tier Physical Granularity Hierarchy",
          hierText: "INT4 (Atom) -> INT8 (4xINT4) -> INT16 (16xINT4) -> INT32 (64xINT4)",
        };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src={scene.illustrationFile ?? "assets/illustrations/ch03_s01.png"}
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 55%, rgba(11,16,32,0.22) 100%)"
      />

      <StageCanvas>
        <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, flex: 1, alignItems: "center" }}>
          <Card borderColor={THEME.cyan}>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.cyan, marginBottom: 14 }}>
              {c.gridTitle}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {cells.map((cell) => (
                <div
                  key={cell.id}
                  style={{
                    padding: "16px 16px",
                    borderRadius: 12,
                    backgroundColor: cell.diag ? "rgba(6, 78, 59, 0.45)" : "rgba(127, 29, 29, 0.30)",
                    border: `1.5px solid ${cell.diag ? THEME.emerald : THEME.red}`,
                  }}
                >
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 20, fontWeight: 900, color: THEME.textPrimary }}>{cell.id}</div>
                  <div style={{ fontSize: 15, color: cell.diag ? THEME.emerald : THEME.red, marginTop: 6, fontWeight: 700 }}>{cell.sub}</div>
                </div>
              ))}
            </div>
          </Card>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card borderColor={THEME.amber} opacity={sHier}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.amber, fontWeight: 800 }}>{c.hierTitle}</div>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 20, fontWeight: 800, color: THEME.textPrimary, marginTop: 8 }}>{c.hierText}</div>
            </Card>
            <BulletStack bullets={scene.onScreenBullets} baseSec={2.4} stepSec={2.5} accent={THEME.emerald} />
          </div>
        </div>
      </StageCanvas>
    </div>
  );
};

export const Ch03S02Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "HAND-VERIFIED FRACTURE · 2×INT4 內積實算",
          termTitle: "2×INT4 FRACTURE HAND PROOF (frac_i = 1)",
          lines: [
            { text: "Lane 0: a1 =  3, b1 = -2  =>  p0 = -6", color: THEME.cyan },
            { text: "Lane 1: a2 = -4, b2 =  5  =>  p1 = -20", color: THEME.cyan },
            { text: "Cross-terms (3×5=15, -4×-2=8) => GATED TO 0", color: THEME.red },
            { text: "Shift collapsed -> (-6) + (-20) = -26  [PASS]", color: THEME.emerald },
          ],
          simdTitle: "FPGA DSP-Packing vs. SIMD Guard-Bit Option",
          simdBody: "當需要連續累積不溢位時，可選配 Guard Bits 維持獨立通道輸出。",
        }
      : {
          eyebrow: "HAND-VERIFIED 2xINT4 FRACTURE PROOF",
          termTitle: "2xINT4 FRACTURE TRACE (frac_i = 1)",
          lines: [
            { text: "Lane 0: a1 =  3, b1 = -2  =>  p0 = -6", color: THEME.cyan },
            { text: "Lane 1: a2 = -4, b2 =  5  =>  p1 = -20", color: THEME.cyan },
            { text: "Cross-terms (15, 8)       =>  GATED TO 0", color: THEME.red },
            { text: "Shift collapsed -> (-6) + (-20) = -26  [PASS]", color: THEME.emerald },
          ],
          simdTitle: "FPGA DSP-Packing & Optional Guard-Bit SIMD",
          simdBody: "Optional guard bits preserve independent SIMD lanes without overflow across deep loops.",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 22, flex: 1 }}>
        <TerminalBlock title={c.termTitle} lines={c.lines} startSec={1.2} borderColor={THEME.emerald} />

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Card borderColor={THEME.amber}>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.amber }}>{c.simdTitle}</div>
            <div style={{ fontSize: 20, color: THEME.textSecondary, marginTop: 8, lineHeight: 1.4 }}>{c.simdBody}</div>
          </Card>
          <BulletStack bullets={scene.onScreenBullets} baseSec={2.4} stepSec={2.4} accent={THEME.cyan} />
        </div>
      </div>
    </StageCanvas>
  );
};

export const Ch03S03Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "SHARED HARDWARE ENGINE · recmul8_core",
          m1: "核心面積",
          v1: "57.8 µm²",
          s1: "PIPELINE=0 共用組合原子核",
          m2: "功耗 (ASAP7 TT)",
          v2: "119.1 µW",
          s2: "524,288 向量 · 0/9 mutant 逃逸",
          m3: "一核三用角色",
          v3: "INT8 / 2×INT4 / Sub-Cell",
          s3: "同一份 RTL 切換 PIPELINE=0/1",
        }
      : {
          eyebrow: "SHARED ATOMIC ENGINE · recmul8_core",
          m1: "CELL AREA (ASAP7)",
          v1: "57.8 um2",
          s1: "PIPELINE=0 shared combinational core",
          m2: "POWER (ASAP7 TT)",
          v2: "119.1 uW",
          s2: "524,288 vectors · 0/9 mutant escapes",
          m3: "THREE HARDWARE ROLES",
          v3: "INT8 / 2xINT4 / Tile",
          s3: "Parameterized PIPELINE=0/1 from single RTL",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "flex", gap: 18 }}>
        <MetricBadge label={c.m1} value={c.v1} sub={c.s1} color={THEME.cyan} />
        <MetricBadge label={c.m2} value={c.v2} sub={c.s2} color={THEME.emerald} />
        <MetricBadge label={c.m3} value={c.v3} sub={c.s3} color={THEME.amber} />
      </div>

      <BulletStack bullets={scene.onScreenBullets} baseSec={1.6} stepSec={2.4} accent={THEME.cyan} />
    </StageCanvas>
  );
};

export const Ch03S04Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "RUNTIME SIGN CONTROL · sgn_a_i × sgn_b_i",
          badTitle: "✕ 傳統複製貼上寫法",
          badDesc: "寫 4 份獨立 8×8 乘法器（SS / SU / US / UU），維護成本 4 倍、違反 DRY",
          goodTitle: "✓ 單一 RTL 動態有號腳位",
          goodDesc: "僅用 sgn_a_i 與 sgn_b_i 兩根腳位動態切換，同一份算術核心包辦 4 種有號組合",
          m1: "窮舉向量掃描",
          v1: "524,288",
          s1: "4 帶號 × byte × fracture 全覆蓋",
          m2: "Mutant 獵殺率",
          v2: "9 / 9 (100%)",
          s2: "零逃逸後再交付 Compose-Up",
        }
      : {
          eyebrow: "RUNTIME MIXED-SIGN CONTROL · sgn_a_i x sgn_b_i",
          badTitle: "- Naive Copy-Paste RTL",
          badDesc: "4 separate 8x8 multipliers (SS/SU/US/UU) break DRY and inflate verification 4x",
          goodTitle: "+ Single Dynamic-Sign Core",
          goodDesc: "sgn_a_i & sgn_b_i pins switch all 4 signedness modes inside one shared core",
          m1: "EXHAUSTIVE VECTORS",
          v1: "524,288",
          s1: "All sign x byte x fracture states",
          m2: "MUTANT KILL RATE",
          v2: "9 / 9 (100%)",
          s2: "Zero escapes before Compose-Up",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
        <Card borderColor={THEME.red} bg={THEME.redBg}>
          <div style={{ fontSize: 23, fontWeight: 900, color: THEME.red }}>{c.badTitle}</div>
          <div style={{ fontSize: 19, color: THEME.textPrimary, marginTop: 10, lineHeight: 1.45 }}>{c.badDesc}</div>
        </Card>
        <Card borderColor={THEME.emerald} bg={THEME.emeraldBg}>
          <div style={{ fontSize: 23, fontWeight: 900, color: THEME.emerald }}>{c.goodTitle}</div>
          <div style={{ fontSize: 19, color: THEME.textPrimary, marginTop: 10, lineHeight: 1.45 }}>{c.goodDesc}</div>
        </Card>
      </div>

      <div style={{ display: "flex", gap: 18 }}>
        <MetricBadge label={c.m1} value={c.v1} sub={c.s1} color={THEME.cyan} />
        <MetricBadge label={c.m2} value={c.v2} sub={c.s2} color={THEME.emerald} />
      </div>

      <BulletStack bullets={scene.onScreenBullets.slice(0, 2)} baseSec={2.4} stepSec={2.4} accent={THEME.cyan} />
    </StageCanvas>
  );
};
