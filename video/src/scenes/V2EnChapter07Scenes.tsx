import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { EnglishHeader, secToFrame, SubShot } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch07S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Ans = spring({ frame: Math.max(0, frame - secToFrame(10.75)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(14.90)), fps, config: { damping: 16, stiffness: 120 } });
  const s2P1 = spring({ frame: Math.max(0, frame - secToFrame(15.20)), fps, config: { damping: 16, stiffness: 125 } });
  const s2P2 = spring({ frame: Math.max(0, frame - secToFrame(20.65)), fps, config: { damping: 16, stiffness: 125 } });
  const s2P3 = spring({ frame: Math.max(0, frame - secToFrame(29.54)), fps, config: { damping: 16, stiffness: 125 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch07_s01.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 52%, rgba(11,16,32,0.20) 100%)"
      />

      {/* Shot A: Zero IP Leakage Boundary (0.0s - 14.90s) */}
      <SubShot startSec={0} endSec={14.90} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "118px 68px 154px 68px", width: 840, display: "flex", flexDirection: "column", gap: 24 }}>
          <EnglishHeader
            eyebrow="ENTERPRISE SECURITY BOUNDARY"
            eyebrowColor={THEME.amber}
            titleEn="Zero Proprietary IP Leakage"
            subtitleEn="The critical question every VP of Engineering and CISO asks"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Ans, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.92)", border: `2px solid ${THEME.cyan}`, fontSize: 22, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.45 }}>
            ON-PREMISE BOUNDARY: Confidential specs, RTL, and verification assets never touch public clouds!
          </div>
        </div>
      </SubShot>

      {/* Shot B: Three Guardrail Pillars (14.90s - 34.83s) */}
      <SubShot startSec={14.90} endSec={34.83} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, width: "100%", height: "100%", padding: "106px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="ENTERPRISE GUARDRAILS"
            eyebrowColor={THEME.cyan}
            titleEn="Zero Leakage · Tool-Neutral · Full Ownership"
            subtitleEn="On-premise inference without cloud or vendor lock-in"
            opacity={s2Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {[
              { tag: "PILLAR 01", title: "On-Prem Zero Leakage", sub: "AIR-GAPPED INFERENCE", desc: "All inference touching confidential IP runs strictly on-premises inside your perimeter.", s: s2P1, col: THEME.cyan },
              { tag: "PILLAR 02", title: "Tool & Model Neutral", sub: "SYNOPSYS · CADENCE · SIEMENS", desc: "Plugs natively into Synopsys, Cadence, or Siemens flows with zero cloud lock-in.", s: s2P2, col: THEME.cobalt },
              { tag: "PILLAR 03", title: "100% Artifact Ownership", sub: "FULL IP SOVEREIGNTY", desc: "Engineering teams retain complete ownership of all generated VP, RTL, and Netlist artifacts.", s: s2P3, col: THEME.emerald },
            ].map((p) => (
              <div key={p.tag} style={{ opacity: p.s, padding: "24px 22px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.95)", border: `2px solid ${p.col}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: p.col }}>{p.tag}</div>
                <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: THEME.textPrimary }}>{p.title}</div>
                <div style={{ marginTop: 4, fontFamily: THEME.fontMono, fontSize: 13, color: p.col }}>{p.sub}</div>
                <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.45 }}>{p.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>
    </div>
  );
};

export const Ch07S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const s1B1 = spring({ frame: Math.max(0, frame - secToFrame(1.60)), fps, config: { damping: 16, stiffness: 120 } });
  const s1B2 = spring({ frame: Math.max(0, frame - secToFrame(2.90)), fps, config: { damping: 16, stiffness: 120 } });
  const s1B3 = spring({ frame: Math.max(0, frame - secToFrame(4.23)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(10.21)), fps, config: { damping: 16, stiffness: 120 } });

  const steps = [
    { step: "STEP 01", title: "Single IP & SoC Front-End", sub: "FOUNDATIONAL SPINE", cue: 10.21, col: THEME.cyan, h: 160 },
    { step: "STEP 02", title: "Automotive FuSa & Fault Inj.", sub: "SAFETY MODELING", cue: 11.50, col: THEME.cobalt, h: 215 },
    { step: "STEP 03", title: "Chiplet Partitioning & UCIe", sub: "INTERCONNECT ANALYSIS", cue: 14.87, col: THEME.indigo, h: 270 },
    { step: "STEP 04", title: "SDV / HPC Multi-Physics Twin", sub: "HYPERSCALE DIGITAL TWINS", cue: 19.30, col: THEME.emerald, h: 325 },
  ];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: The Architectural Spine (0.0s - 10.21s) */}
      <SubShot startSec={0} endSec={10.21} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "118px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="ARCHITECTURAL SPINE"
            eyebrowColor={THEME.cyan}
            titleEn="Beyond a Single Chip: Scaling the Spine"
            subtitleEn="Once this foundation is in place, leverage scales far beyond one SoC"
            align="center"
            opacity={s1Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
            {[
              { title: "01 AI Pre-RTL Modeling", sub: "SYSTEM-LEVEL VIRTUAL PLATFORM", anim: s1B1 },
              { title: "02 Deterministic Generation", sub: "REPRODUCIBLE RTL BLOCKS", anim: s1B2 },
              { title: "03 Acceptance Harness", sub: "IRONCLAD HARD GATES", anim: s1B3 },
            ].map((b) => (
              <div key={b.title} style={{ opacity: b.anim, padding: "30px 22px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2px solid ${THEME.cyan}`, textAlign: "center" }}>
                <div style={{ fontSize: 27, fontWeight: 800, color: THEME.textPrimary }}>{b.title}</div>
                <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 15, color: THEME.cyan }}>{b.sub}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Ascending 4-Step Scale Staircase (10.21s - 25.90s) */}
      <SubShot startSec={10.21} endSec={25.90} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "104px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="SCALING HORIZONS"
            eyebrowColor={THEME.emerald}
            titleEn="From Single SoC to FuSa, Chiplets & Digital Twins"
            subtitleEn="Extending across safety, chiplets, software-defined vehicles, and hyperscale"
            align="center"
            opacity={s2Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18, alignItems: "end" }}>
            {steps.map((st) => {
              const s = spring({ frame: Math.max(0, frame - secToFrame(st.cue)), fps, config: { damping: 16, stiffness: 120 } });
              return (
                <div
                  key={st.step}
                  style={{
                    opacity: s,
                    height: st.h,
                    padding: "22px 20px",
                    borderRadius: 18,
                    backgroundColor: "rgba(11, 18, 34, 0.94)",
                    border: `2px solid ${st.col}`,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: st.col }}>{st.step}</div>
                    <div style={{ marginTop: 10, fontSize: 24, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.25 }}>{st.title}</div>
                  </div>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: st.col, fontWeight: 700 }}>{st.sub}</div>
                </div>
              );
            })}
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch07S03Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Copilot = spring({ frame: Math.max(0, frame - secToFrame(5.15)), fps, config: { damping: 15, stiffness: 115 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(12.89)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Left = spring({ frame: Math.max(0, frame - secToFrame(13.69)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Right = spring({ frame: Math.max(0, frame - secToFrame(23.10)), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch07_s03.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.80) 52%, rgba(11,16,32,0.20) 100%)"
      />

      {/* Shot A: The Mindset Shift (0.0s - 12.89s) */}
      <SubShot startSec={0} endSec={12.89} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "120px 68px 154px 68px", width: 840, display: "flex", flexDirection: "column", gap: 24 }}>
          <EnglishHeader
            eyebrow="THE HUMAN + AI MINDSET"
            eyebrowColor={THEME.cyan}
            titleEn="AI Is the Co-Pilot — You Are the Architect"
            subtitleEn="Never about replacing engineers; all about amplifying them"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Copilot, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.92)", border: `2.5px solid ${THEME.cyan}`, fontSize: 23, fontWeight: 800, color: THEME.textPrimary }}>
            AI CO-PILOT + HUMAN ARCHITECT — Giving every engineer an extraordinary co-pilot
          </div>
        </div>
      </SubShot>

      {/* Shot B: From Mechanical Grind to System Innovation (12.89s - 34.63s) */}
      <SubShot startSec={12.89} endSec={34.63} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, width: "100%", height: "100%", padding: "106px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="LIBERATING ENGINEERING MINDS"
            eyebrowColor={THEME.emerald}
            titleEn="From Mechanical Grind to System Innovation"
            subtitleEn="AI absorbs repetitive grind under strict verification guardrails"
            opacity={s2Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
            <div style={{ opacity: s2Left, padding: "24px 26px", borderRadius: 18, backgroundColor: "rgba(30, 20, 28, 0.92)", border: `2px solid ${THEME.amber}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>HANDED OVER TO AI CO-PILOT</div>
              <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: "#FDE68A" }}>Mechanical Grind Absorbed</div>
              <div style={{ marginTop: 10, fontSize: 18, color: THEME.textSecondary, lineHeight: 1.5 }}>
                • Chasing weekly spec-churn model rewrites
                <br />• Writing boilerplate testbenches
                <br />• Midnight waveform hunting for silent bugs
              </div>
            </div>
            <div style={{ opacity: s2Right, padding: "24px 26px", borderRadius: 18, backgroundColor: "rgba(6, 78, 59, 0.85)", border: `2.5px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald }}>HUMAN ARCHITECTS UNLOCKED</div>
              <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: "#D1FAE5" }}>Engineers Freed to Innovate</div>
              <div style={{ marginTop: 10, fontSize: 18, color: "#A7F3D0", lineHeight: 1.5 }}>
                Freed from repetitive rework, lean teams can orchestrate vastly larger systems and build bold new silicon applications.
              </div>
            </div>
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>
    </div>
  );
};

export const Ch07S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const c1 = spring({ frame: Math.max(0, frame - secToFrame(2.74)), fps, config: { damping: 16, stiffness: 120 } });
  const c2 = spring({ frame: Math.max(0, frame - secToFrame(9.01)), fps, config: { damping: 16, stiffness: 120 } });
  const c3 = spring({ frame: Math.max(0, frame - secToFrame(14.67)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Hero = spring({ frame: Math.max(0, frame - secToFrame(20.34)), fps, config: { damping: 15, stiffness: 115 } });
  const s2Thanks = spring({ frame: Math.max(0, frame - secToFrame(24.23)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: 3 Key Shifts Recap (0.0s - 20.34s) */}
      <SubShot startSec={0} endSec={20.34} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="KEY TAKEAWAYS"
            eyebrowColor={THEME.cyan}
            titleEn="Three Core Shifts in AI-Driven Chip Design"
            subtitleEn="A new architectural blueprint for SoC front-end engineering"
            align="center"
            opacity={s1Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
            {[
              {
                num: "SHIFT 01",
                title: "AI Virtual Platform First",
                sub: "PRE-SILICON ANCHOR",
                desc: "Start at a Pre-Silicon virtual platform so real software boots before RTL without breaking under spec churn.",
                s: c1,
                col: THEME.cyan,
              },
              {
                num: "SHIFT 02",
                title: "Deterministic + Harness",
                sub: "GOVERNANCE OVER LUCK",
                desc: "Govern AI with deterministic generation and an independent acceptance harness instead of luck.",
                s: c2,
                col: THEME.cobalt,
              },
              {
                num: "SHIFT 03",
                title: "Unified DV + Spec Debug",
                sub: "HUMAN SIGN-OFF AUTHORITY",
                desc: "Let Unified UVM and AI spec-driven debug handle the grind while humans hold ultimate sign-off authority.",
                s: c3,
                col: THEME.emerald,
              },
            ].map((item) => (
              <div key={item.num} style={{ opacity: item.s, padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${item.col}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: item.col }}>{item.num}</div>
                <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: THEME.textPrimary }}>{item.title}</div>
                <div style={{ marginTop: 4, fontFamily: THEME.fontMono, fontSize: 13, color: item.col }}>{item.sub}</div>
                <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.45 }}>{item.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Finale Compression Headline & Closing Sign-Off (20.34s - 26.93s) */}
      <SubShot startSec={20.34} endSec={26.93} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "112px 68px 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            textAlign: "center",
          }}
        >
          <div style={{ opacity: s2Hero, transform: `scale(${0.94 + s2Hero * 0.06})` }}>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 800, color: THEME.cyan, letterSpacing: "0.14em" }}>
              THE NEW ERA OF SILICON ENGINEERING
            </div>
            <h1 style={{ margin: "14px 0 0 0", fontSize: 60, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.15 }}>
              SoC Front-End Design:
              <br />
              <span style={{ color: THEME.emerald }}>From Quarters to Weeks</span>
            </h1>
          </div>

          <div
            style={{
              opacity: s2Thanks,
              padding: "16px 36px",
              borderRadius: 999,
              backgroundColor: "rgba(8, 51, 68, 0.90)",
              border: `2px solid ${THEME.cyan}`,
              fontSize: 24,
              fontWeight: 800,
              color: THEME.textPrimary,
            }}
          >
            Thanks for Watching!
          </div>
        </div>
      </SubShot>
    </div>
  );
};
