import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme";
import { secToFrame } from "./SubShotStage";

export const StageCanvas: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <div
    style={{
      position: "absolute",
      top: 90,
      left: 56,
      right: 56,
      bottom: 132, // Strictly leaves bottom 132px SRT safe zone completely clear
      display: "flex",
      flexDirection: "column",
      gap: 20,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Card: React.FC<{
  children: React.ReactNode;
  borderColor?: string;
  bg?: string;
  padding?: string;
  opacity?: number;
  translateY?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  borderColor = THEME.borderSubtle,
  bg = THEME.bgCard,
  padding = "22px 24px",
  opacity = 1,
  translateY = 0,
  style,
}) => (
  <div
    style={{
      backgroundColor: bg,
      border: `1.5px solid ${borderColor}`,
      borderRadius: 16,
      padding,
      opacity,
      transform: translateY ? `translateY(${translateY}px)` : undefined,
      ...style,
    }}
  >
    {children}
  </div>
);

export const MetricBadge: React.FC<{
  label: string;
  value: string;
  sub?: string;
  color?: string;
  opacity?: number;
}> = ({ label, value, sub, color = THEME.cyan, opacity = 1 }) => (
  <div
    style={{
      flex: 1,
      backgroundColor: THEME.bgCard,
      border: `1.5px solid ${color}`,
      borderRadius: 14,
      padding: "16px 20px",
      opacity,
      display: "flex",
      flexDirection: "column",
      gap: 6,
    }}
  >
    <div
      style={{
        fontFamily: THEME.fontMono,
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: "0.08em",
        color: THEME.textMuted,
        textTransform: "uppercase",
      }}
    >
      {label}
    </div>
    <div
      style={{
        fontFamily: THEME.fontMono,
        fontSize: 34,
        fontWeight: 800,
        color,
        lineHeight: 1.05,
      }}
    >
      {value}
    </div>
    {sub ? (
      <div style={{ fontSize: 15, color: THEME.textSecondary, lineHeight: 1.3 }}>
        {sub}
      </div>
    ) : null}
  </div>
);

export const AnimatedBar: React.FC<{
  label: string;
  valueLabel: string;
  pct: number;
  color?: string;
  triggerSec?: number;
  highlight?: boolean;
  subLabel?: string;
}> = ({
  label,
  valueLabel,
  pct,
  color = THEME.cyan,
  triggerSec = 0.6,
  highlight = false,
  subLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grow = spring({
    frame: Math.max(0, frame - secToFrame(triggerSec, fps)),
    fps,
    config: { damping: 16, stiffness: 105 },
  });
  const clamped = Math.max(2, Math.min(100, pct)) * grow;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        padding: highlight ? "10px 14px" : "6px 8px",
        borderRadius: 10,
        backgroundColor: highlight ? "rgba(8, 51, 68, 0.45)" : "transparent",
        border: highlight ? `1px solid ${color}` : "1px solid transparent",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 12,
        }}
      >
        <span
          style={{
            fontSize: 18,
            fontWeight: highlight ? 800 : 600,
            color: THEME.textPrimary,
          }}
        >
          {label}
          {subLabel ? (
            <span
              style={{
                marginLeft: 10,
                fontSize: 14,
                fontWeight: 500,
                color: THEME.textMuted,
              }}
            >
              {subLabel}
            </span>
          ) : null}
        </span>
        <span
          style={{
            fontFamily: THEME.fontMono,
            fontSize: 19,
            fontWeight: 800,
            color,
            whiteSpace: "nowrap",
          }}
        >
          {valueLabel}
        </span>
      </div>
      <div
        style={{
          width: "100%",
          height: 12,
          borderRadius: 999,
          backgroundColor: "rgba(148, 163, 184, 0.16)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${clamped}%`,
            height: "100%",
            borderRadius: 999,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
};

export const BulletStack: React.FC<{
  bullets: string[];
  baseSec?: number;
  stepSec?: number;
  accent?: string;
}> = ({ bullets, baseSec = 0.9, stepSec = 2.5, accent = THEME.cyan }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {bullets.map((b, idx) => {
        const s = spring({
          frame: Math.max(0, frame - secToFrame(baseSec + idx * stepSec, fps)),
          fps,
          config: { damping: 16, stiffness: 120 },
        });
        return (
          <div
            key={idx}
            style={{
              opacity: s,
              transform: `translateX(${(1 - s) * -18}px)`,
              display: "flex",
              alignItems: "flex-start",
              gap: 14,
              padding: "16px 20px",
              borderRadius: 14,
              backgroundColor: THEME.bgCard,
              border: `1.5px solid ${idx === 0 ? accent : THEME.borderSubtle}`,
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: idx === 0 ? accent : "rgba(59,130,246,0.22)",
                color: idx === 0 ? "#04101D" : THEME.cyan,
                fontFamily: THEME.fontMono,
                fontSize: 14,
                fontWeight: 900,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                marginTop: 2,
              }}
            >
              0{idx + 1}
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 600,
                color: THEME.textPrimary,
                lineHeight: 1.4,
              }}
            >
              {b}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const TerminalBlock: React.FC<{
  title: string;
  lines: Array<{ text: string; color?: string }>;
  startSec?: number;
  borderColor?: string;
}> = ({ title, lines, startSec = 0.6, borderColor = THEME.borderGlow }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: Math.max(0, frame - secToFrame(startSec, fps)),
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  return (
    <div
      style={{
        opacity: enter,
        transform: `translateY(${(1 - enter) * 14}px)`,
        backgroundColor: "rgba(6, 10, 20, 0.96)",
        border: `1.5px solid ${borderColor}`,
        borderRadius: 14,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 18px",
          backgroundColor: "rgba(15, 23, 42, 0.95)",
          borderBottom: "1px solid rgba(148, 163, 184, 0.18)",
        }}
      >
        <span
          style={{
            fontFamily: THEME.fontMono,
            fontSize: 14,
            fontWeight: 800,
            color: THEME.cyan,
          }}
        >
          {title}
        </span>
        <div style={{ display: "flex", gap: 6 }}>
          <span style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: THEME.red }} />
          <span style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: THEME.amber }} />
          <span style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: THEME.emerald }} />
        </div>
      </div>
      <div
        style={{
          padding: "16px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          fontFamily: THEME.fontMono,
          fontSize: 17,
          lineHeight: 1.42,
        }}
      >
        {lines.map((ln, idx) => {
          const op = interpolate(
            frame,
            [secToFrame(startSec + idx * 0.45, fps), secToFrame(startSec + idx * 0.45 + 0.35, fps)],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          return (
            <div
              key={idx}
              style={{
                opacity: op,
                color: ln.color ?? THEME.textPrimary,
                whiteSpace: "pre-wrap",
              }}
            >
              {ln.text}
            </div>
          );
        })}
      </div>
    </div>
  );
};
