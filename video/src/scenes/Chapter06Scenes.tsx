import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

const PILLARS = [
  {
    num: "01",
    title: "On-Prem Zero IP Leakage",
    desc: "All inference touching proprietary specs & RTL runs strictly on-premises — zero cloud exposure.",
    color: THEME.emerald,
  },
  {
    num: "02",
    title: "Tool-Neutral Integration",
    desc: "Plugs natively into Synopsys, Cadence & Siemens commercial EDA sign-off flows without lock-in.",
    color: THEME.cyan,
  },
  {
    num: "03",
    title: "Model-Neutral & 100% Ownership",
    desc: "Swappable LLM engine; engineering teams retain full IP ownership of VP, RTL, UVM & netlists.",
    color: THEME.cobalt,
  },
];

export const Ch06S01Scene: React.FC<Props> = ({ scene }) => {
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
          overlayGradient="linear-gradient(180deg, rgba(11,16,32,0.84) 0%, rgba(11,16,32,0.45) 45%, rgba(11,16,32,0.92) 100%)"
        />
      )}

      <div
        style={{
          position: "relative",
          zIndex: 2,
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
          <h1 style={{ margin: 0, fontSize: 50, fontWeight: 800, color: THEME.textPrimary }}>
            {scene.onScreenTitle}
          </h1>
        </div>

        {/* Lower 3 Enterprise Shield Pillar Cards leaving upper center vault visible */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
          {PILLARS.map((p, idx) => {
            const s = spring({
              frame: Math.max(0, frame - Math.round(dur * (0.14 + idx * 0.1))),
              fps,
              config: { damping: 16, stiffness: 120 },
            });
            return (
              <div
                key={p.title}
                style={{
                  opacity: s,
                  transform: `translateY(${(1 - s) * 24}px)`,
                  backgroundColor: "rgba(11, 18, 34, 0.92)",
                  border: `1.5px solid ${p.color}`,
                  borderTop: `5px solid ${p.color}`,
                  borderRadius: 16,
                  padding: "24px 26px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: p.color }}>
                  GUARDRAIL {p.num}
                </div>
                <div style={{ fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>{p.title}</div>
                <div style={{ fontSize: 18, lineHeight: 1.45, color: THEME.textSecondary }}>{p.desc}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const STEPS = [
  { step: "STEP 01", title: "Single IP & SoC Front-End", sub: "Pre-RTL VP + Deterministic RTL + AI DV", color: THEME.cobalt },
  { step: "STEP 02", title: "Automotive FuSa Modeling", sub: "Safety Manager & Automated Fault Injection", color: THEME.cyan },
  { step: "STEP 03", title: "Chiplet Virtual Partitioning", sub: "UCIe / BoW Interconnect & Thermal Screening", color: THEME.indigo },
  { step: "STEP 04", title: "Multi-Physics Digital Twin", sub: "SDV · Hyperscale HPC · Robotics Systems", color: THEME.emerald },
];

export const Ch06S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });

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
        <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 19, color: THEME.cyan }}>
          Same Architectural Spine Scales from One Die to Multi-Domain Systems
        </div>
      </div>

      {/* Ascending 4-Step Staircase */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 20,
          alignItems: "end",
          height: 460,
        }}
      >
        {STEPS.map((st, idx) => {
          const s = spring({
            frame: Math.max(0, frame - Math.round(dur * (0.1 + idx * 0.12))),
            fps,
            config: { damping: 16, stiffness: 120 },
          });
          const cardHeight = 230 + idx * 65;
          return (
            <div
              key={st.step}
              style={{
                opacity: s,
                transform: `translateY(${(1 - s) * 28}px)`,
                height: cardHeight,
                backgroundColor: "rgba(11, 18, 34, 0.92)",
                border: `2px solid ${st.color}`,
                borderRadius: 18,
                padding: "24px 22px",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: st.color, marginBottom: 10 }}>
                  {st.step}
                </div>
                <div style={{ fontSize: 25, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.2 }}>
                  {st.title}
                </div>
              </div>
              <div
                style={{
                  padding: "12px 14px",
                  borderRadius: 10,
                  backgroundColor: "rgba(15, 23, 42, 0.92)",
                  borderLeft: `4px solid ${st.color}`,
                  fontFamily: THEME.fontMono,
                  fontSize: 15,
                  color: THEME.textSecondary,
                  lineHeight: 1.4,
                }}
              >
                {st.sub}
              </div>
            </div>
          );
        })}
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
