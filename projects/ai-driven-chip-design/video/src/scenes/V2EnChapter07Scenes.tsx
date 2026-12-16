import React from "react";
import { Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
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
  const s1Ans = spring({ frame: Math.max(0, frame - secToFrame(7.21)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(14.60)), fps, config: { damping: 16, stiffness: 120 } });
  const s2P1 = spring({ frame: Math.max(0, frame - secToFrame(14.65)), fps, config: { damping: 16, stiffness: 125 } });
  const s2P2 = spring({ frame: Math.max(0, frame - secToFrame(17.50)), fps, config: { damping: 16, stiffness: 125 } });
  const s2P3 = spring({ frame: Math.max(0, frame - secToFrame(20.10)), fps, config: { damping: 16, stiffness: 125 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch07_s01.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 52%, rgba(11,16,32,0.20) 100%)"
      />

      {/* Shot A: Open-Source AI & Off-Cloud Security (0.0s - 14.60s) */}
      <SubShot startSec={0} endSec={14.60} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "118px 68px 154px 68px", width: 840, display: "flex", flexDirection: "column", gap: 24 }}>
          <EnglishHeader
            eyebrow="OPEN-SOURCE AI & DATA PRIVACY"
            eyebrowColor={THEME.amber}
            titleEn="Local Open-Source LLMs: Keep Core IP Off the Cloud"
            subtitleEn="Confidential architectures and core IP never need to leave your perimeter"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Ans, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.92)", border: `2px solid ${THEME.cyan}`, fontSize: 22, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.45 }}>
            MATURING OPEN-SOURCE MODELS: Reliable local LLMs without relying on external public clouds!
          </div>
        </div>
      </SubShot>

      {/* Shot B: Three Keys for Local LLM Adoption (14.60s - 34.83s) */}
      <SubShot startSec={14.60} endSec={34.84} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, width: "100%", height: "100%", padding: "106px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="LOCAL LLM METHODOLOGY"
            eyebrowColor={THEME.cyan}
            titleEn="Task Decomposition + Acceptance Harness = Zero Cloud Exposure"
            subtitleEn="Three engineering pillars for keeping core secrets strictly on-premises"
            opacity={s2Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {[
              { tag: "KEY 01", title: "Task Decomposition", sub: "SCOPED SUBTASKS", desc: "Break complex chip workflows into well-scoped engineering subtasks for focused local execution.", s: s2P1, col: THEME.cyan },
              { tag: "KEY 02", title: "Experience-Driven Harness", sub: "PROVEN VERIFICATION", desc: "Capture senior engineering judgment into an automated acceptance loop that validates every subtask.", s: s2P2, col: THEME.cobalt },
              { tag: "KEY 03", title: "Local Deployment, Never Cloud", sub: "ZERO CLOUD LEAKAGE", desc: "Run maturing open-source LLMs strictly inside your network — core secrets never touch public clouds.", s: s2P3, col: THEME.emerald },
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
  const s1Left = spring({ frame: Math.max(0, frame - secToFrame(5.25)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Right = spring({ frame: Math.max(0, frame - secToFrame(9.91)), fps, config: { damping: 15, stiffness: 120 } });

  const s2Hero = spring({ frame: Math.max(0, frame - secToFrame(15.12)), fps, config: { damping: 15, stiffness: 115 } });
  const f1 = spring({ frame: Math.max(0, frame - secToFrame(17.20)), fps, config: { damping: 16, stiffness: 125 } });
  const f2 = spring({ frame: Math.max(0, frame - secToFrame(19.57)), fps, config: { damping: 16, stiffness: 125 } });
  const f3 = spring({ frame: Math.max(0, frame - secToFrame(21.10)), fps, config: { damping: 16, stiffness: 125 } });

  const s3Logo = spring({ frame: Math.max(0, frame - secToFrame(23.10)), fps, config: { damping: 16, stiffness: 115 } });
  const s3Card = spring({ frame: Math.max(0, frame - secToFrame(23.60)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: The Paradigm Shift (0.0s - 15.10s) */}
      <SubShot startSec={0} endSec={15.10} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "112px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="THE PARADIGM SHIFT"
            eyebrowColor={THEME.cyan}
            titleEn="AI-Driven Chip Design Transforms the Entire Flow"
            subtitleEn="Far more than a tool upgrade — a fundamental transformation"
            align="center"
            opacity={s1Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, alignItems: "stretch" }}>
            <div style={{ opacity: s1Left, padding: "28px 30px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${THEME.cobalt}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cobalt }}>FOUNDATION · DISCIPLINED AI FRAMEWORKS</div>
              <div style={{ marginTop: 10, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>Modeling & Verification Grind</div>
              <div style={{ marginTop: 10, fontSize: 18, color: THEME.textSecondary, lineHeight: 1.5 }}>
                Task decomposition, deterministic generation, and acceptance harnesses reliably absorb the heavy lifting.
              </div>
            </div>
            <div style={{ opacity: s1Right, padding: "28px 30px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2.5px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan }}>ELEVATION · SYSTEM ARCHITECTS</div>
              <div style={{ marginTop: 10, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>Elevated Human Architects</div>
              <div style={{ marginTop: 10, fontSize: 18, color: "#CFEAF7", lineHeight: 1.5 }}>
                Freed from repetitive rework, engineers focus their minds on high-leverage system architecture decisions.
              </div>
            </div>
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Standing on the Shoulders of AI (15.10s - 23.05s) */}
      <SubShot startSec={15.10} endSec={23.05} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "102px 68px 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 36,
            textAlign: "center",
          }}
        >
          <div style={{ opacity: s2Hero, transform: `scale(${0.95 + s2Hero * 0.05})` }}>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: THEME.cyan, letterSpacing: "0.14em" }}>
              THE NEW HORIZON OF SILICON ENGINEERING
            </div>
            <h1 style={{ margin: "12px 0 0 0", fontSize: 56, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.15 }}>
              Standing on the{" "}
              <span style={{ color: THEME.emerald }}>Shoulders of AI</span>
            </h1>
          </div>

          <div style={{ width: "100%", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22, textAlign: "left" }}>
            {[
              { num: "01", title: "Drive Innovation", sub: "CREATIVE ARCHITECTURE", desc: "Channel human creativity into breakthrough architectures and novel silicon capabilities.", s: f1, col: THEME.cyan },
              { num: "02", title: "Higher Complexity", sub: "LARGER SYSTEM SCALE", desc: "Tackle vastly more complex SoCs, multi-die chiplets, and cross-domain workloads.", s: f2, col: THEME.cobalt },
              { num: "03", title: "Safer System Integration", sub: "END-TO-END SECURITY", desc: "Verify security boundaries and system reliability continuously from day one.", s: f3, col: THEME.emerald },
            ].map((item) => (
              <div key={item.num} style={{ opacity: item.s, padding: "24px 22px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${item.col}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: item.col }}>{item.num}</div>
                <div style={{ marginTop: 6, fontSize: 25, fontWeight: 800, color: THEME.textPrimary }}>{item.title}</div>
                <div style={{ marginTop: 4, fontFamily: THEME.fontMono, fontSize: 13, color: item.col }}>{item.sub}</div>
                <div style={{ marginTop: 8, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.45 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </SubShot>

      {/* Shot C: Centered Brand Closing Card (23.05s - 29.94s) */}
      <SubShot startSec={23.05} endSec={29.94} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "96px 68px 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            textAlign: "center",
          }}
        >
          <div style={{ opacity: s3Logo, transform: `scale(${0.95 + s3Logo * 0.05})` }}>
            <Img
              src={staticFile("assets/brand/arvinsa-logo-reverse.png")}
              style={{ width: 360, height: "auto", display: "block", margin: "0 auto" }}
            />
          </div>

          <div style={{ opacity: s3Logo, fontSize: 30, fontWeight: 800, color: THEME.textPrimary, letterSpacing: "0.02em" }}>
            Thanks for Watching!
          </div>

          <div
            style={{
              opacity: s3Card,
              padding: "26px 48px",
              borderRadius: 20,
              backgroundColor: "rgba(11, 18, 34, 0.94)",
              border: "2px solid rgba(56, 189, 248, 0.50)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 26, fontWeight: 700, color: THEME.cyan }}>
              https://www.arvinsa.ai/en
            </div>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 24, fontWeight: 600, color: THEME.textPrimary }}>
              Contact Info: mcgrady.chen@arvinsa.ai
            </div>
          </div>
        </div>
      </SubShot>
    </div>
  );
};
