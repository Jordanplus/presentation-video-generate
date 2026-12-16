import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

const CAPABILITIES = [
  "Virtual Platform",
  "Golden Ref Model",
  "FW & Driver",
  "Deterministic RTL",
  "AI Debug",
];

export const Ch01S03Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = scene.durationInFrames;

  const headerSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 110 },
  });

  const topCardSpring = spring({
    frame: Math.max(0, frame - Math.round(durationInFrames * 0.08)),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const strikeProgress = interpolate(
    frame,
    [Math.round(durationInFrames * 0.18), Math.round(durationInFrames * 0.28)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const bottomCardSpring = spring({
    frame: Math.max(0, frame - Math.round(durationInFrames * 0.32)),
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  const compressProgress = interpolate(
    frame,
    [Math.round(durationInFrames * 0.48), Math.round(durationInFrames * 0.72)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const weeksWidthPct = interpolate(compressProgress, [0, 1], [100, 24]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {scene.illustrationFile && (
        <AiIllustrationBackdrop
          src={scene.illustrationFile}
          durationInFrames={durationInFrames}
          overlayGradient="linear-gradient(180deg, rgba(11,16,32,0.88) 0%, rgba(11,16,32,0.68) 52%, rgba(11,16,32,0.90) 100%)"
          zoomEnd={1.06}
        />
      )}

      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          height: "100%",
          padding: "108px 84px 152px 84px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Scene Header */}
        <div
          style={{
            opacity: headerSpring,
            transform: `translateY(${(1 - headerSpring) * 18}px)`,
            textAlign: "center",
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: 54,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: THEME.textPrimary,
            }}
          >
            {scene.onScreenTitle}
          </h1>
        </div>

        {/* Top Card: Naive Mistake */}
        <div
          style={{
            opacity: topCardSpring,
            transform: `translateY(${(1 - topCardSpring) * 20}px)`,
            backgroundColor: "rgba(30, 20, 28, 0.88)",
            border: `1.5px solid ${THEME.borderRed}`,
            borderRadius: 20,
            padding: "28px 36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
            position: "relative",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <span
              style={{
                fontFamily: THEME.fontMono,
                fontSize: 14,
                fontWeight: 700,
                color: THEME.red,
                letterSpacing: "0.1em",
              }}
            >
              THE NAIVE TRAP
            </span>
            <div style={{ position: "relative", display: "inline-block" }}>
              <span
                style={{
                  fontSize: 36,
                  fontWeight: 700,
                  color: strikeProgress > 0.5 ? "#94A3B8" : THEME.textPrimary,
                }}
              >
                Spec ──► LLM ──► Verilog?
              </span>
              {/* Animated red strikethrough */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: "52%",
                  width: `${strikeProgress * 100}%`,
                  height: 5,
                  backgroundColor: THEME.red,
                  boxShadow: `0 0 10px ${THEME.red}`,
                  borderRadius: 3,
                }}
              />
            </div>
          </div>

          <div
            style={{
              padding: "14px 22px",
              borderRadius: 12,
              backgroundColor: "rgba(185, 28, 28, 0.35)",
              border: `1px solid ${THEME.borderRed}`,
              fontFamily: THEME.fontMono,
              fontSize: 20,
              fontWeight: 700,
              color: "#FECACA",
            }}
          >
            Crooked Foundation — Still Re-Spins
          </div>
        </div>

        {/* Bottom Card: Pre-RTL AI Co-Design */}
        <div
          style={{
            opacity: bottomCardSpring,
            transform: `translateY(${(1 - bottomCardSpring) * 24}px)`,
            backgroundColor: "rgba(10, 22, 42, 0.90)",
            border: `2px solid ${THEME.borderGlow}`,
            boxShadow: "0 0 36px rgba(34, 211, 238, 0.16)",
            borderRadius: 22,
            padding: "32px 36px",
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 24,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: THEME.fontMono,
                  fontSize: 15,
                  fontWeight: 700,
                  color: THEME.cyan,
                  letterSpacing: "0.1em",
                  marginBottom: 8,
                }}
              >
                ◄── SHIFT-LEFT TO PRE-RTL
              </div>
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 800,
                  color: THEME.textPrimary,
                }}
              >
                Pre-RTL AI Co-Design
              </div>
            </div>

            {/* Quarters -> Weeks Compression Meter */}
            <div
              style={{
                width: 440,
                backgroundColor: "rgba(15, 23, 42, 0.9)",
                border: `1px solid ${THEME.borderSubtle}`,
                borderRadius: 14,
                padding: "16px 22px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: THEME.fontMono,
                  fontSize: 16,
                  fontWeight: 700,
                  marginBottom: 10,
                }}
              >
                <span style={{ color: THEME.textMuted }}>QUARTERS</span>
                <span style={{ color: THEME.cyan }}>──► WEEKS</span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: 14,
                  backgroundColor: "rgba(148, 163, 184, 0.18)",
                  borderRadius: 999,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${weeksWidthPct}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: `linear-gradient(90deg, ${THEME.cobalt}, ${THEME.cyan})`,
                    boxShadow: `0 0 12px ${THEME.cyan}`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* 5 Parallel Capability Pills */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: 14,
            }}
          >
            {CAPABILITIES.map((cap, idx) => {
              const pillSpring = spring({
                frame: Math.max(
                  0,
                  frame - Math.round(durationInFrames * (0.4 + idx * 0.04))
                ),
                fps,
                config: { damping: 16, stiffness: 130 },
              });
              return (
                <div
                  key={cap}
                  style={{
                    opacity: pillSpring,
                    transform: `translateY(${(1 - pillSpring) * 14}px)`,
                    padding: "16px 14px",
                    borderRadius: 12,
                    backgroundColor: THEME.cyanBg,
                    border: `1px solid ${THEME.borderGlow}`,
                    textAlign: "center",
                    fontFamily: THEME.fontMono,
                    fontSize: 17,
                    fontWeight: 700,
                    color: THEME.textPrimary,
                  }}
                >
                  {cap}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
