import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

const STAGES = [
  { id: 1, title: "PRD", sub: "Product Spec", gap: false },
  { id: 2, title: "System Arch", sub: "Whiteboard", gap: true },
  { id: 3, title: "Virtual Platform", sub: "Often Skipped", gap: true },
  { id: 4, title: "RTL Integration", sub: "Code Freeze", gap: false },
  { id: 5, title: "UVM Verify", sub: "Sim & Debug", gap: false },
  { id: 6, title: "STA / Netlist", sub: "Timing Closure", gap: false },
  { id: 7, title: "Physical P&R", sub: "GDSII Sign-Off", gap: false },
];

const STAKEHOLDERS = [
  {
    title: "EDA Vendors",
    tag: "Tools & Simulators Only",
    desc: "Sell simulation & synthesis licenses — not your custom system models.",
    delayFrac: 0.34,
  },
  {
    title: "IP Suppliers",
    tag: "Standalone Blocks Only",
    desc: "Deliver isolated IP cores — not full-chip interconnect & NoC arbitration.",
    delayFrac: 0.44,
  },
  {
    title: "Design Services",
    tag: "Post-RTL Freeze Only",
    desc: "Require spec & RTL freeze first before engaging at the physical back end.",
    delayFrac: 0.54,
  },
];

export const Ch01S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = scene.durationInFrames;

  const headerSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 110 },
  });

  const gapSpring = spring({
    frame: Math.max(0, frame - Math.round(durationInFrames * 0.22)),
    fps,
    config: { damping: 15, stiffness: 110 },
  });

  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.16);
  const flowPhase = (frame * 3.5) % 100;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        padding: "106px 68px 150px 68px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Header */}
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
        <div
          style={{
            marginTop: 10,
            fontFamily: THEME.fontMono,
            fontSize: 20,
            color: THEME.textSecondary,
          }}
        >
          Concept Block Diagram ──► Synthesizable RTL:{" "}
          <span style={{ color: THEME.red, fontWeight: 700 }}>
            Nobody Owns System Convergence
          </span>
        </div>
      </div>

      {/* 7-Stage Pipeline + Pulsing Accountability Gap */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: 330,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* SVG animated flow line behind nodes */}
        <svg
          width="1784"
          height="330"
          viewBox="0 0 1784 330"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <defs>
            <linearGradient id="pipeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={THEME.cobalt} />
              <stop offset="28%" stopColor={THEME.red} />
              <stop offset="55%" stopColor={THEME.cyan} />
              <stop offset="100%" stopColor={THEME.cobalt} />
            </linearGradient>
          </defs>
          <line
            x1="120"
            y1="190"
            x2="1664"
            y2="190"
            stroke="rgba(148,163,184,0.25)"
            strokeWidth="4"
          />
          <line
            x1="120"
            y1="190"
            x2="1664"
            y2="190"
            stroke="url(#pipeGrad)"
            strokeWidth="4"
            strokeDasharray="18 14"
            strokeDashoffset={-flowPhase}
          />
        </svg>

        {/* Red Dashed Accountability Gap Box spanning Stages 2 & 3 */}
        <div
          style={{
            position: "absolute",
            left: 247,
            top: 18,
            width: 519,
            height: 274,
            borderRadius: 20,
            border: `2.5px dashed rgba(248, 113, 113, ${0.45 + 0.45 * pulse})`,
            backgroundColor: `rgba(127, 29, 29, ${0.16 * gapSpring})`,
            boxShadow: `0 0 ${28 * pulse}px rgba(248, 113, 113, 0.22)`,
            opacity: gapSpring,
            transform: `scale(${interpolate(gapSpring, [0, 1], [0.95, 1])})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingTop: 14,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              padding: "6px 16px",
              borderRadius: 999,
              backgroundColor: "rgba(185, 28, 28, 0.9)",
              color: "#FEF2F2",
              fontFamily: THEME.fontMono,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.05em",
            }}
          >
            ACCOUNTABILITY GAP: ARCHITECTURE BY WHITEBOARD
          </div>
        </div>

        {/* 7 Stage Cards */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: 16,
            marginTop: 48,
          }}
        >
          {STAGES.map((st, idx) => {
            const stSpring = spring({
              frame: Math.max(0, frame - idx * 5),
              fps,
              config: { damping: 16, stiffness: 130 },
            });
            return (
              <div
                key={st.id}
                style={{
                  opacity: stSpring,
                  transform: `translateY(${(1 - stSpring) * 20}px)`,
                  height: 154,
                  borderRadius: 16,
                  padding: "16px 12px",
                  boxSizing: "border-box",
                  backgroundColor: st.gap
                    ? "rgba(69, 10, 10, 0.72)"
                    : "rgba(15, 23, 42, 0.9)",
                  border: `1.5px solid ${
                    st.gap ? THEME.borderRed : THEME.borderSubtle
                  }`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  gap: 8,
                }}
              >
                <div
                  style={{
                    fontFamily: THEME.fontMono,
                    fontSize: 13,
                    fontWeight: 700,
                    padding: "3px 10px",
                    borderRadius: 999,
                    backgroundColor: st.gap
                      ? "rgba(248, 113, 113, 0.2)"
                      : "rgba(34, 211, 238, 0.14)",
                    color: st.gap ? THEME.red : THEME.cyan,
                  }}
                >
                  STAGE 0{st.id}
                </div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    color: THEME.textPrimary,
                    lineHeight: 1.15,
                  }}
                >
                  {st.title}
                </div>
                <div
                  style={{
                    fontFamily: THEME.fontMono,
                    fontSize: 14,
                    color: st.gap ? "#FCA5A5" : THEME.textMuted,
                  }}
                >
                  {st.sub}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom 3 Ecosystem Stakeholder Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 24,
        }}
      >
        {STAKEHOLDERS.map((item) => {
          const cardSpring = spring({
            frame: Math.max(
              0,
              frame - Math.round(durationInFrames * item.delayFrac)
            ),
            fps,
            config: { damping: 16, stiffness: 120 },
          });
          return (
            <div
              key={item.title}
              style={{
                opacity: cardSpring,
                transform: `translateY(${(1 - cardSpring) * 24}px)`,
                backgroundColor: THEME.bgCard,
                border: `1px solid ${THEME.borderSubtle}`,
                borderTop: `4px solid ${THEME.cobalt}`,
                borderRadius: 16,
                padding: "22px 26px",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <span
                  style={{
                    fontSize: 26,
                    fontWeight: 700,
                    color: THEME.textPrimary,
                  }}
                >
                  {item.title}
                </span>
                <span
                  style={{
                    fontFamily: THEME.fontMono,
                    fontSize: 13,
                    fontWeight: 700,
                    color: THEME.amber,
                    backgroundColor: "rgba(245, 158, 11, 0.14)",
                    border: "1px solid rgba(245, 158, 11, 0.35)",
                    padding: "4px 10px",
                    borderRadius: 8,
                  }}
                >
                  {item.tag}
                </span>
              </div>
              <div
                style={{
                  fontSize: 19,
                  lineHeight: 1.4,
                  color: THEME.textSecondary,
                }}
              >
                {item.desc}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
