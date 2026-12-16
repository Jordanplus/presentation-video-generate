import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch04S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {scene.illustrationFile && (
        <AiIllustrationBackdrop
          src={scene.illustrationFile}
          durationInFrames={dur}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 46%, rgba(11,16,32,0.25) 100%)"
        />
      )}

      <div
        style={{
          position: "absolute",
          top: 124,
          left: 68,
          width: 820,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div style={{ opacity: headerSpring, transform: `translateY(${(1 - headerSpring) * 20}px)` }}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 700, color: THEME.red, marginBottom: 10 }}>
            THE FATAL FLAW OF MODEL-CENTRIC AI
          </div>
          <h1 style={{ margin: 0, fontSize: 54, fontWeight: 800, lineHeight: 1.1, color: THEME.textPrimary }}>
            {scene.onScreenTitle}
          </h1>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 10 }}>
          {scene.onScreenBullets.map((b, idx) => {
            const s = spring({
              frame: Math.max(0, frame - Math.round(dur * (0.14 + idx * 0.12))),
              fps,
              config: { damping: 16, stiffness: 120 },
            });
            return (
              <div
                key={b}
                style={{
                  opacity: s,
                  transform: `translateX(${(1 - s) * -28}px)`,
                  padding: "20px 26px",
                  borderRadius: 14,
                  backgroundColor: "rgba(30, 15, 24, 0.88)",
                  border: `1.5px solid ${THEME.borderRed}`,
                  borderLeft: `6px solid ${THEME.red}`,
                  fontSize: 25,
                  fontWeight: 700,
                  color: THEME.textPrimary,
                }}
              >
                <span style={{ fontFamily: THEME.fontMono, color: THEME.red, marginRight: 14 }}>0{idx + 1}</span>
                {b}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const Ch04S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const rightSpring = spring({
    frame: Math.max(0, frame - Math.round(dur * 0.22)),
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        padding: "106px 68px 154px 68px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ opacity: headerSpring, textAlign: "center" }}>
        <h1 style={{ margin: 0, fontSize: 52, fontWeight: 800, color: THEME.textPrimary }}>
          {scene.onScreenTitle}
        </h1>
        <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 19, color: THEME.cyan }}>
          Structured IR + Canonical Constraints + Locked Generation Rules
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.15fr", gap: 28, alignItems: "stretch" }}>
        {/* Left: Naive Prompting */}
        <div
          style={{
            backgroundColor: "rgba(30, 20, 28, 0.88)",
            border: `1.5px solid ${THEME.borderRed}`,
            borderRadius: 18,
            padding: "28px 30px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 18,
          }}
        >
          <div>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 700, color: THEME.red, marginBottom: 8 }}>
              NAIVE FREE-FORM PROMPTING
            </div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>Unpredictable Mutation</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14, fontFamily: THEME.fontMono, fontSize: 17 }}>
            <div style={{ padding: "14px 18px", borderRadius: 10, backgroundColor: "rgba(15, 23, 42, 0.9)", border: `1px solid ${THEME.borderRed}` }}>
              Run 1 (Spec v1) ──► RTL Hash <span style={{ color: THEME.amber }}>0x9A4F...</span>
            </div>
            <div style={{ padding: "14px 18px", borderRadius: 10, backgroundColor: "rgba(15, 23, 42, 0.9)", border: `1px solid ${THEME.borderRed}` }}>
              Run 2 (Tiny Edit) ──► RTL Hash <span style={{ color: THEME.red }}>0x2E7C... (ALL CHANGED!)</span>
            </div>
          </div>

          <div style={{ fontSize: 19, color: "#FECACA", fontWeight: 600 }}>
            Verified sub-modules break across runs — zero regression auditability.
          </div>
        </div>

        {/* Right: Deterministic LLM Pipeline */}
        <div
          style={{
            opacity: rightSpring,
            transform: `translateY(${(1 - rightSpring) * 20}px)`,
            backgroundColor: "rgba(10, 22, 42, 0.92)",
            border: `2px solid ${THEME.borderGlow}`,
            borderRadius: 18,
            padding: "28px 30px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 700, color: THEME.cyan, marginBottom: 8 }}>
              DETERMINISTIC LLM PIPELINE
            </div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>Bit-Identical RTL on Unchanged Spec</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12, fontFamily: THEME.fontMono, fontSize: 17 }}>
            <div style={{ padding: "14px 18px", borderRadius: 10, backgroundColor: "rgba(6, 78, 59, 0.35)", border: `1px solid ${THEME.emerald}` }}>
              Block A (Unchanged) : Run 1 <span style={{ color: THEME.emerald }}>0xA711</span> == Run 2 <span style={{ color: THEME.emerald }}>0xA711 (BIT-IDENTICAL)</span>
            </div>
            <div style={{ padding: "14px 18px", borderRadius: 10, backgroundColor: "rgba(6, 78, 59, 0.35)", border: `1px solid ${THEME.emerald}` }}>
              Block B (Unchanged) : Run 1 <span style={{ color: THEME.emerald }}>0x4C08</span> == Run 2 <span style={{ color: THEME.emerald }}>0x4C08 (BIT-IDENTICAL)</span>
            </div>
            <div style={{ padding: "14px 18px", borderRadius: 10, backgroundColor: THEME.cyanBg, border: `1px solid ${THEME.cyan}` }}>
              Block C (Spec Edited): Clean Localized RTL Diff Only
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
        {scene.onScreenBullets.map((b) => (
          <div
            key={b}
            style={{
              padding: "16px 20px",
              borderRadius: 12,
              backgroundColor: "rgba(15, 23, 42, 0.90)",
              borderLeft: `4px solid ${THEME.cyan}`,
              fontSize: 19,
              fontWeight: 700,
            }}
          >
            {b}
          </div>
        ))}
      </div>
    </div>
  );
};

const HARD_GATES = [
  { gate: "G0", title: "Spec Extraction", color: THEME.cobalt },
  { gate: "G1", title: "Spec Formal SVA", color: THEME.cyan },
  { gate: "G2", title: "Unified UVM Cov", color: THEME.cyan },
  { gate: "G3", title: "Formal Equiv", color: THEME.indigo },
  { gate: "G4", title: "Lint / CDC / RDC", color: THEME.amber },
  { gate: "G5", title: "PPA Threshold", color: THEME.emerald },
  { gate: "G6", title: "Human Sign-Off", color: THEME.emerald },
];

export const Ch04S03Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const gateProgress = interpolate(frame, [dur * 0.14, dur * 0.56], [0, HARD_GATES.length], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        padding: "106px 68px 154px 68px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ opacity: headerSpring, textAlign: "center" }}>
        <h1 style={{ margin: 0, fontSize: 52, fontWeight: 800, color: THEME.textPrimary }}>
          {scene.onScreenTitle}
        </h1>
        <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 19, color: THEME.cyan }}>
          De-Correlation Principle: An AI Generator Never Grades Its Own Homework
        </div>
      </div>

      {/* Center Closed Loop Container */}
      <div
        style={{
          backgroundColor: "rgba(11, 18, 34, 0.92)",
          border: `2px solid ${THEME.borderGlow}`,
          borderRadius: 22,
          padding: "28px 34px",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1.4fr", gap: 24, alignItems: "center" }}>
          <div
            style={{
              padding: "24px 22px",
              borderRadius: 16,
              backgroundColor: "rgba(30, 58, 138, 0.35)",
              border: `1.5px solid ${THEME.cobalt}`,
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.cyan, marginBottom: 6 }}>
              SWAPPABLE ENGINE
            </div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>Deterministic LLM</div>
          </div>

          <div style={{ fontFamily: THEME.fontMono, fontSize: 22, fontWeight: 800, color: THEME.cyan, textAlign: "center" }}>
            <div>── RUN ──►</div>
            <div style={{ color: THEME.amber, marginTop: 8 }}>◄── ENHANCE (EDA Logs) ──</div>
          </div>

          <div
            style={{
              padding: "24px 22px",
              borderRadius: 16,
              backgroundColor: THEME.cyanBg,
              border: `2px solid ${THEME.cyan}`,
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.cyan, marginBottom: 6 }}>
              INDEPENDENT CORE SYSTEM
            </div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>QA Acceptance Harness</div>
          </div>
        </div>

        {/* 7 Lexicographic Hard Gates */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 12 }}>
          {HARD_GATES.map((g, idx) => {
            const lit = gateProgress >= idx + 0.3;
            return (
              <div
                key={g.gate}
                style={{
                  padding: "18px 10px",
                  borderRadius: 12,
                  backgroundColor: lit ? "rgba(15, 23, 42, 0.96)" : "rgba(15, 23, 42, 0.45)",
                  border: `1.5px solid ${lit ? g.color : "rgba(148,163,184,0.2)"}`,
                  textAlign: "center",
                  opacity: lit ? 1 : 0.5,
                }}
              >
                <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: g.color, marginBottom: 8 }}>
                  {g.gate}
                </div>
                <div style={{ fontSize: 17, fontWeight: 700, color: THEME.textPrimary, lineHeight: 1.25 }}>
                  {g.title}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
        {scene.onScreenBullets.map((b) => (
          <div
            key={b}
            style={{
              padding: "16px 20px",
              borderRadius: 12,
              backgroundColor: "rgba(15, 23, 42, 0.90)",
              borderLeft: `4px solid ${THEME.cyan}`,
              fontSize: 19,
              fontWeight: 700,
            }}
          >
            {b}
          </div>
        ))}
      </div>
    </div>
  );
};

export const Ch04S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const stage2Spring = spring({
    frame: Math.max(0, frame - Math.round(dur * 0.25)),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        padding: "106px 68px 154px 68px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ opacity: headerSpring, textAlign: "center" }}>
        <h1 style={{ margin: 0, fontSize: 48, fontWeight: 800, color: THEME.textPrimary }}>
          {scene.onScreenTitle}
        </h1>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.1fr auto 1fr", gap: 24, alignItems: "stretch" }}>
        {/* Stage 1: Open EDA Farm */}
        <div
          style={{
            backgroundColor: "rgba(10, 22, 42, 0.92)",
            border: `2px solid ${THEME.cyan}`,
            borderRadius: 18,
            padding: "28px 30px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 18,
          }}
        >
          <div>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 700, color: THEME.cyan, marginBottom: 8 }}>
              STAGE 1 · ZERO SEAT BOTTLENECKS
            </div>
            <div style={{ fontSize: 30, fontWeight: 800 }}>24/7 Open-Source EDA Farm</div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {["Verilator Sim", "Yosys Synthesis", "OpenSTA Timing", "Parallel Lint Pods"].map((t) => (
              <div
                key={t}
                style={{
                  padding: "16px 14px",
                  borderRadius: 10,
                  backgroundColor: THEME.cyanBg,
                  border: `1px solid ${THEME.borderSubtle}`,
                  fontFamily: THEME.fontMono,
                  fontSize: 17,
                  fontWeight: 700,
                  textAlign: "center",
                }}
              >
                {t}
              </div>
            ))}
          </div>

          <div style={{ fontSize: 19, color: THEME.textSecondary }}>
            High-velocity AI Run → QA → Enhance iteration until RTL & QoR converge.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", fontFamily: THEME.fontMono, fontSize: 28, color: THEME.cyan }}>
          ──►
        </div>

        {/* Stage 2: Commercial EDA Sign-Off */}
        <div
          style={{
            opacity: stage2Spring,
            transform: `translateX(${(1 - stage2Spring) * 20}px)`,
            backgroundColor: "rgba(15, 23, 42, 0.92)",
            border: `2px solid ${THEME.emerald}`,
            borderRadius: 18,
            padding: "28px 30px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 18,
          }}
        >
          <div>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 700, color: THEME.emerald, marginBottom: 8 }}>
              STAGE 2 · MIDDLE-END SIGN-OFF
            </div>
            <div style={{ fontSize: 30, fontWeight: 800 }}>Commercial EDA Sign-Off</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {["Synopsys / Cadence Synthesis", "Multi-Corner STA Closure", "Golden Netlist + Sign-Off SDC"].map((t) => (
              <div
                key={t}
                style={{
                  padding: "14px 18px",
                  borderRadius: 10,
                  backgroundColor: "rgba(6, 78, 59, 0.32)",
                  border: `1px solid ${THEME.emerald}`,
                  fontFamily: THEME.fontMono,
                  fontSize: 17,
                  fontWeight: 700,
                }}
              >
                {t}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        style={{
          alignSelf: "center",
          padding: "14px 34px",
          borderRadius: 999,
          backgroundColor: "rgba(16, 185, 129, 0.18)",
          border: `1.5px solid ${THEME.emerald}`,
          fontFamily: THEME.fontMono,
          fontSize: 20,
          fontWeight: 800,
          color: THEME.emerald,
        }}
      >
        ESTIMATED 60%–70% PROJECT COMMERCIAL LICENSE OVERHEAD SAVINGS
      </div>
    </div>
  );
};
