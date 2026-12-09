import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import {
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

export const Ch01S01Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const shotBStart = cueSec(scene, /但一旦|同一顆|on the flip|one shared/i, 0.45);
  const shotCStart = cueSec(scene, /更關鍵|向下|向上|Today we|build this/i, 0.70);

  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });
  const sLeft = spring({ frame: Math.max(0, frame - secToFrame(1.4, fps)), fps, config: { damping: 16, stiffness: 115 } });
  const sRight = spring({ frame: Math.max(0, frame - secToFrame(shotBStart, fps)), fps, config: { damping: 16, stiffness: 115 } });
  const sBullets = interpolate(
    frame,
    [secToFrame(shotCStart, fps), secToFrame(shotCStart + 0.5, fps)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const c =
    lang === "zh"
      ? {
          eyebrow: "AI ACCELERATOR DILEMMA · 精度兩難",
          lowTitle: "高吞吐量化層",
          lowBadge: "INT4 / INT8",
          lowDesc: "極致算力密度與低功耗權重推論",
          highTitle: "高動態範圍層",
          highBadge: "INT16 / INT32",
          highDesc: "殘差融合、長累加器與前後處理",
          bridgeTag: "核心架構命題",
          bridgeVal: "1 顆共用核心 ＝ 4 種精度",
          bridgeSub: "向下 2×INT4 內積 · 向上實體組合 INT16 / INT32",
        }
      : {
          eyebrow: "EDGE AI DILEMMA · PRECISION GAP",
          lowTitle: "Throughput Layers",
          lowBadge: "INT4 / INT8",
          lowDesc: "Maximum compute density for quantized weights",
          highTitle: "High-Dynamic Layers",
          highBadge: "INT16 / INT32",
          highDesc: "Residuals, deep accumulation & pre/post-proc",
          bridgeTag: "ARCHITECTURAL QUESTION",
          bridgeVal: "1 Shared Core = 4 Precisions",
          bridgeSub: "Fracture down to 2xINT4 · Compose up to INT16 / INT32",
        };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src={scene.illustrationFile ?? "assets/illustrations/ch01_s01.png"}
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.78) 54%, rgba(11,16,32,0.22) 100%)"
      />

      <StageCanvas>
        <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

        <div style={{ display: "grid", gridTemplateColumns: "1.12fr 0.88fr", gap: 28, flex: 1, alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, opacity: sLeft }}>
              <Card borderColor={THEME.cyan} bg={THEME.bgCard}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan }}>{c.lowTitle}</div>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 32, fontWeight: 900, color: THEME.textPrimary, margin: "6px 0" }}>{c.lowBadge}</div>
                <div style={{ fontSize: 17, color: THEME.textSecondary, lineHeight: 1.38 }}>{c.lowDesc}</div>
              </Card>

              <Card borderColor={THEME.amber} bg={THEME.bgCard}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.amber }}>{c.highTitle}</div>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 32, fontWeight: 900, color: THEME.textPrimary, margin: "6px 0" }}>{c.highBadge}</div>
                <div style={{ fontSize: 17, color: THEME.textSecondary, lineHeight: 1.38 }}>{c.highDesc}</div>
              </Card>
            </div>

            <Card borderColor={THEME.emerald} bg="rgba(6, 78, 59, 0.42)" opacity={sRight} translateY={(1 - sRight) * 14}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.emerald, letterSpacing: "0.08em" }}>{c.bridgeTag}</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: THEME.textPrimary, margin: "6px 0" }}>{c.bridgeVal}</div>
              <div style={{ fontSize: 18, color: THEME.textSecondary }}>{c.bridgeSub}</div>
            </Card>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14, opacity: sBullets }}>
            <BulletStack bullets={scene.onScreenBullets} baseSec={shotCStart} stepSec={2.0} accent={THEME.cyan} />
          </div>
        </div>
      </StageCanvas>
    </div>
  );
};

export const Ch01S02Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });
  const gateSec = cueSec(scene, /pure-Python|mutant|Oracle|zero-escape/i, 0.55);
  const sGate = spring({ frame: Math.max(0, frame - secToFrame(gateSec, fps)), fps, config: { damping: 16, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "SPEC CONTRACT · 不可違背的設計契約",
          m1: "原子共用單元",
          v1: "recmul8_core",
          s1: "57.8 µm² · 無行為寫法替代",
          m2: "四大精度模式",
          v2: "2×INT4 / INT8 / INT16 / INT32",
          s2: "實體重構而非獨立複製 RTL",
          m3: "驗證把關紅線",
          v3: "0 Mutant 逃逸",
          s3: "Pure-Python Oracle 位元等價",
          gateTitle: "硬性工程紀律：寫第一行 RTL 前先鎖死底線",
          gateItems: [
            "禁止分寫四份 8×8 乘法器（守住 DRY 原則）",
            "向上 INT16 / INT32 必須共用同一顆實體 cell",
            "全部 12 顆 IP 變體須 100% 通過 Oracle + Mutant 簽核",
          ],
        }
      : {
          eyebrow: "SPEC CONTRACT · DESIGN INVARIANTS",
          m1: "SHARED ATOMIC CELL",
          v1: "recmul8_core",
          s1: "57.8 um2 · Physical reuse",
          m2: "FOUR HARDWARE MODES",
          v2: "2xINT4 / INT8 / INT16 / INT32",
          s2: "Reconfigured in hardware, never behavioral",
          m3: "SIGN-OFF GATE",
          v3: "0 Mutant Escapes",
          s3: "Bit-exact vs. Pure-Python Oracle",
          gateTitle: "Hard Engineering Contract Before Writing Line 1 of RTL",
          gateItems: [
            "No duplicate 8x8 multipliers (strictly enforce DRY)",
            "INT16 / INT32 compose-up must physically instantiate shared cell",
            "All 12 module variants must pass Oracle + Mutant Sign-Off",
          ],
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "flex", gap: 18 }}>
        <MetricBadge label={c.m1} value={c.v1} sub={c.s1} color={THEME.cyan} />
        <MetricBadge label={c.m2} value={c.v2} sub={c.s2} color={THEME.amber} />
        <MetricBadge label={c.m3} value={c.v3} sub={c.s3} color={THEME.emerald} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, flex: 1 }}>
        <BulletStack bullets={scene.onScreenBullets} baseSec={1.4} stepSec={2.4} accent={THEME.cyan} />

        <Card borderColor={THEME.emerald} bg="rgba(6, 78, 59, 0.28)" opacity={sGate}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald, marginBottom: 14 }}>
            {c.gateTitle}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {c.gateItems.map((it, idx) => {
              const stepIn = interpolate(
                frame,
                [secToFrame(gateSec + idx * 1.1, fps), secToFrame(gateSec + idx * 1.1 + 0.5, fps)],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              return (
                <div
                  key={it}
                  style={{
                    opacity: stepIn,
                    padding: "12px 16px",
                    borderRadius: 10,
                    backgroundColor: THEME.bgCard,
                    border: `1px solid ${THEME.borderEmerald}`,
                    fontSize: 19,
                    fontWeight: 600,
                    color: THEME.textPrimary,
                  }}
                >
                  ✓ {it}
                </div>
              );
            })}
          </div>
        </Card>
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
          ep1Title: "從零打造 IP ＋ Timing Tuning 全流程",
          ep1Sub: "開源座標定位 → INT4/INT8 原子核 → Compose-Up → OpenSTA 調校 → 零逃逸驗證",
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
          ep1Title: "From-Scratch IP Build & Timing Tuning",
          ep1Sub: "Open-NPU Map -> INT4/INT8 Core -> Compose-Up -> OpenSTA Forensics -> Sign-Off",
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
          <div style={{ fontSize: 30, fontWeight: 900, color: THEME.textPrimary, margin: "10px 0" }}>{c.ep1Title}</div>
          <div style={{ fontSize: 19, color: THEME.textSecondary, lineHeight: 1.45, marginBottom: 18 }}>{c.ep1Sub}</div>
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
