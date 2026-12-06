import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

const PIPELINE_STEPS = [
  { label: "Spec", warn: false },
  { label: "RTL", warn: false },
  { label: "Verify", warn: false },
  { label: "Tape-Out", warn: false },
  { label: "Bring-Up", warn: true },
];

export const Ch01S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = scene.durationInFrames;

  const titleSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 110 },
  });

  const timelineProgress = interpolate(
    frame,
    [Math.round(durationInFrames * 0.08), Math.round(durationInFrames * 0.42)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.18);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {scene.illustrationFile && (
        <AiIllustrationBackdrop
          src={scene.illustrationFile}
          durationInFrames={durationInFrames}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 46%, rgba(11,16,32,0.24) 100%)"
          zoomEnd={1.08}
        />
      )}

      {/* Left narrative column strictly inside y:115..920 */}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: 68,
          width: 820,
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        {/* Title Block */}
        <div
          style={{
            opacity: titleSpring,
            transform: `translateY(${(1 - titleSpring) * 24}px)`,
          }}
        >
          <div
            style={{
              fontFamily: THEME.fontMono,
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: "0.14em",
              color: THEME.cyan,
              textTransform: "uppercase",
              marginBottom: 10,
            }}
          >
            The Traditional Waterfall Reality
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 62,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              color: THEME.textPrimary,
            }}
          >
            18 Months to Silicon
          </h1>
          <div
            style={{
              marginTop: 10,
              fontSize: 34,
              fontWeight: 700,
              color: THEME.red,
              letterSpacing: "-0.01em",
            }}
          >
            — And One Fatal Blind Spot
          </div>
        </div>

        {/* Mini Waterfall Alert Bar */}
        <div
          style={{
            backgroundColor: "rgba(11, 18, 34, 0.88)",
            border: `1px solid ${THEME.borderSubtle}`,
            borderRadius: 16,
            padding: "20px 24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "relative",
            }}
          >
            {/* Background track */}
            <div
              style={{
                position: "absolute",
                top: 18,
                left: 36,
                right: 36,
                height: 4,
                backgroundColor: "rgba(148, 163, 184, 0.22)",
                borderRadius: 2,
              }}
            />
            {/* Animated progress track */}
            <div
              style={{
                position: "absolute",
                top: 18,
                left: 36,
                width: `calc((100% - 72px) * ${timelineProgress})`,
                height: 4,
                background: `linear-gradient(90deg, ${THEME.cobalt}, ${THEME.cyan}, ${THEME.red})`,
                borderRadius: 2,
              }}
            />

            {PIPELINE_STEPS.map((step, idx) => {
              const stepThreshold = idx / (PIPELINE_STEPS.length - 1);
              const reached = timelineProgress >= stepThreshold - 0.04;
              const isAlert = step.warn && timelineProgress > 0.92;
              return (
                <div
                  key={step.label}
                  style={{
                    zIndex: 2,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 8,
                    minWidth: 96,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: THEME.fontMono,
                      fontSize: 14,
                      fontWeight: 700,
                      backgroundColor: isAlert
                        ? "rgba(239, 68, 68, 0.28)"
                        : reached
                        ? "rgba(34, 211, 238, 0.2)"
                        : "#0F172A",
                      border: `2px solid ${
                        isAlert
                          ? THEME.red
                          : reached
                          ? THEME.cyan
                          : "rgba(148,163,184,0.35)"
                      }`,
                      color: isAlert
                        ? THEME.red
                        : reached
                        ? THEME.textPrimary
                        : THEME.textMuted,
                      boxShadow: isAlert
                        ? `0 0 ${18 * pulse}px rgba(248, 113, 113, 0.8)`
                        : "none",
                    }}
                  >
                    {isAlert ? "!" : idx + 1}
                  </div>
                  <span
                    style={{
                      fontFamily: THEME.fontMono,
                      fontSize: 14,
                      fontWeight: 600,
                      color: isAlert ? THEME.red : THEME.textSecondary,
                    }}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div
            style={{
              marginTop: 14,
              fontFamily: THEME.fontMono,
              fontSize: 14,
              color: timelineProgress > 0.92 ? THEME.red : THEME.textMuted,
              opacity: timelineProgress > 0.2 ? 1 : 0.4,
            }}
          >
            {timelineProgress > 0.92
              ? "ALERT: Undersized SRAM / Bus Contention Discovered at Silicon Bring-Up"
              : "18+ Month Sequential Pipeline Executing..."}
          </div>
        </div>

        {/* 3 Bullet Glass Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {scene.onScreenBullets.map((bullet, idx) => {
            const delay = Math.round(durationInFrames * (0.14 + idx * 0.12));
            const cardSpring = spring({
              frame: Math.max(0, frame - delay),
              fps,
              config: { damping: 16, stiffness: 120 },
            });
            const isWarning = idx === 1;
            const accent = idx === 2 ? THEME.cyan : isWarning ? THEME.red : THEME.cobalt;

            return (
              <div
                key={bullet}
                style={{
                  opacity: cardSpring,
                  transform: `translateX(${(1 - cardSpring) * -32}px)`,
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "18px 24px",
                  borderRadius: 14,
                  backgroundColor: isWarning ? THEME.redBg : THEME.bgCard,
                  border: `1px solid ${
                    isWarning ? THEME.borderRed : THEME.borderSubtle
                  }`,
                  borderLeft: `5px solid ${accent}`,
                }}
              >
                <div
                  style={{
                    fontFamily: THEME.fontMono,
                    fontSize: 15,
                    fontWeight: 700,
                    color: accent,
                    minWidth: 32,
                  }}
                >
                  0{idx + 1}
                </div>
                <div
                  style={{
                    fontSize: 25,
                    fontWeight: 600,
                    color: THEME.textPrimary,
                    letterSpacing: "-0.01em",
                  }}
                >
                  {bullet}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
