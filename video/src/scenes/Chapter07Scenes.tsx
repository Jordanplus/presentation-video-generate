import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch07S01Scene: React.FC<Props> = ({ scene }) => {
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
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 46%, rgba(11,16,32,0.22) 100%)"
        />
      )}

      <div
        style={{
          position: "absolute",
          top: 126,
          left: 68,
          width: 820,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div style={{ opacity: headerSpring }}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 700, color: THEME.cyan, marginBottom: 10 }}>
            THE MINDSET SHIFT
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
                  backgroundColor: "rgba(11, 18, 34, 0.90)",
                  border: `1.5px solid ${THEME.borderGlow}`,
                  borderLeft: `6px solid ${idx === 2 ? THEME.emerald : THEME.cyan}`,
                  fontSize: 25,
                  fontWeight: 700,
                }}
              >
                <span style={{ fontFamily: THEME.fontMono, color: THEME.cyan, marginRight: 14 }}>0{idx + 1}</span>
                {b}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const PILLAR_RECAP = [
  {
    num: "01",
    title: "Virtual Platform First",
    sub: "Boot real RTOS / Linux & run app binaries before RTL exists",
    color: THEME.cyan,
  },
  {
    num: "02",
    title: "Deterministic LLM + Acceptance Harness",
    sub: "Bit-identical RTL governed by Run -> QA -> Enhance gates",
    color: THEME.cobalt,
  },
  {
    num: "03",
    title: "AI-Automated DV, X-Tracing & Human Sign-Off",
    sub: "Unified UVM + backward waveform debug under human authority",
    color: THEME.emerald,
  },
];

export const Ch07S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const closingSpring = spring({
    frame: Math.max(0, frame - Math.round(dur * 0.45)),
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
        <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 700, color: THEME.cyan, marginBottom: 8 }}>
          THREE CORE SHIFTS TO REMEMBER
        </div>
        <h1 style={{ margin: 0, fontSize: 54, fontWeight: 800, color: THEME.textPrimary }}>
          {scene.onScreenTitle}
        </h1>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
        {PILLAR_RECAP.map((p, idx) => {
          const s = spring({
            frame: Math.max(0, frame - Math.round(dur * (0.1 + idx * 0.1))),
            fps,
            config: { damping: 16, stiffness: 120 },
          });
          return (
            <div
              key={p.num}
              style={{
                opacity: s,
                transform: `translateY(${(1 - s) * 24}px)`,
                backgroundColor: "rgba(11, 18, 34, 0.92)",
                border: `2px solid ${p.color}`,
                borderRadius: 18,
                padding: "28px 26px",
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 800, color: p.color }}>
                PILLAR {p.num}
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.2 }}>
                {p.title}
              </div>
              <div style={{ fontSize: 19, color: THEME.textSecondary, lineHeight: 1.45 }}>{p.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Closing Headline Card */}
      <div
        style={{
          opacity: closingSpring,
          transform: `scale(${0.95 + 0.05 * closingSpring})`,
          padding: "28px 36px",
          borderRadius: 20,
          backgroundColor: "rgba(10, 22, 42, 0.94)",
          border: `2px solid ${THEME.cyan}`,
          boxShadow: "0 0 36px rgba(34, 211, 238, 0.22)",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 38, fontWeight: 800, color: THEME.textPrimary }}>
          SoC Front-End Design: <span style={{ color: THEME.cyan }}>From Quarters to Weeks</span>
        </div>
        <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 17, color: THEME.textSecondary }}>
          Thanks for Watching · See You in the Next Deep Dive
        </div>
      </div>
    </div>
  );
};
