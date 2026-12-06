import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { EnglishHeader, secToFrame, SubShot } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch05S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Run1 = spring({ frame: Math.max(0, frame - secToFrame(9.84)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Run2 = spring({ frame: Math.max(0, frame - secToFrame(13.23)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Card = spring({ frame: Math.max(0, frame - secToFrame(22.39)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch05_s01.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.80) 52%, rgba(11,16,32,0.22) 100%)"
      />

      {/* Shot A: The Lottery-Ticket RTL Trap (0.0s - 22.39s) */}
      <SubShot startSec={0} endSec={22.39} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "108px 68px 154px 68px", width: 880, display: "flex", flexDirection: "column", gap: 20 }}>
          <EnglishHeader
            eyebrow="THE LOTTERY RTL TRAP"
            eyebrowColor={THEME.red}
            titleEn="Probabilistic 'LLM Lottery' RTL"
            subtitleEn="Who would dare tape out lottery-ticket Verilog?"
            opacity={s1Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <div style={{ opacity: s1Run1, padding: "20px 22px", borderRadius: 16, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan }}>DAY 1 · VERIFIED PASS ✓</div>
              <div style={{ marginTop: 8, fontSize: 22, fontWeight: 800, color: THEME.textPrimary }}>Module Passes Verification</div>
              <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 13, color: THEME.textSecondary }}>always_ff @(posedge clk) ...</div>
            </div>

            <div style={{ opacity: s1Run2, padding: "20px 22px", borderRadius: 16, backgroundColor: "rgba(45, 14, 22, 0.94)", border: `2px solid ${THEME.red}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.red }}>DAY 2 · TINY FEATURE TWEAK</div>
              <div style={{ marginTop: 8, fontSize: 22, fontWeight: 800, color: "#FECACA" }}>Regenerated RTL Mutates Wildly!</div>
              <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 13, color: "#FCA5A5" }}>FSM / Pipeline / Ports Mutated</div>
            </div>
          </div>
        </div>
      </SubShot>

      {/* Shot B: Fatal Flaw of Naive Model-Centric AI (22.39s - 32.63s) */}
      <SubShot startSec={22.39} endSec={32.63} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "120px 68px 154px 68px", width: 840, display: "flex", flexDirection: "column", gap: 24 }}>
          <EnglishHeader
            eyebrow="MODEL-CENTRIC DEAD END"
            eyebrowColor={THEME.red}
            titleEn="Zero Regression Stability Without Guardrails"
            subtitleEn="Non-deterministic runs break previously verified micro-architecture"
            opacity={s2Card}
          />
          <div style={{ opacity: s2Card, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(45, 14, 22, 0.94)", border: `2px solid ${THEME.red}`, fontSize: 22, fontWeight: 800, color: "#FECACA", lineHeight: 1.45 }}>
            Silicon sign-off demands 100% reproducible, auditable diffs—not a lucky roll of the dice that shuffles verified blocks on every run.
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch05S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const s1P1 = spring({ frame: Math.max(0, frame - secToFrame(10.50)), fps, config: { damping: 16, stiffness: 120 } });
  const s1P2 = spring({ frame: Math.max(0, frame - secToFrame(12.83)), fps, config: { damping: 16, stiffness: 120 } });
  const s1P3 = spring({ frame: Math.max(0, frame - secToFrame(17.00)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(18.93)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Same = spring({ frame: Math.max(0, frame - secToFrame(24.00)), fps, config: { damping: 16, stiffness: 125 } });
  const s2Diff = spring({ frame: Math.max(0, frame - secToFrame(29.32)), fps, config: { damping: 16, stiffness: 125 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Three Pillars of Deterministic Generation (0.0s - 18.93s) */}
      <SubShot startSec={0} endSec={18.93} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="RE-ARCHITECTING THE PIPELINE"
            eyebrowColor={THEME.cyan}
            titleEn="Deterministic LLM RTL Generation"
            subtitleEn="Three structural pillars replace free-form prompting"
            align="center"
            opacity={s1Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
            {[
              { tag: "PILLAR 01", title: "Hashed Spec Contracts", sub: "DECOMPOSED & TYPED", desc: "Split system specs into hashed, strictly typed structural contract blocks.", col: THEME.cyan, anim: s1P1 },
              { tag: "PILLAR 02", title: "Canonical IR Constraints", sub: "LOCKED MICRO-ARCH", desc: "Enforce canonical intermediate constraints, bus protocols, and FSM rules.", col: THEME.cobalt, anim: s1P2 },
              { tag: "PILLAR 03", title: "Locked Generation Rules", sub: "ZERO RANDOM DRIFT", desc: "Pin generation controls so identical inputs always yield identical RTL.", col: THEME.emerald, anim: s1P3 },
            ].map((p) => (
              <div key={p.tag} style={{ opacity: p.anim, padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${p.col}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: p.col }}>{p.tag}</div>
                <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: THEME.textPrimary }}>{p.title}</div>
                <div style={{ marginTop: 4, fontFamily: THEME.fontMono, fontSize: 13, color: p.col }}>{p.sub}</div>
                <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.45 }}>{p.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Bit-Identical Checksum & Surgical Diff (18.93s - 40.27s) */}
      <SubShot startSec={18.93} endSec={40.27} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="REPRODUCIBLE GIT DIFFS"
            eyebrowColor={THEME.emerald}
            titleEn="Bit-Identical Output & Localized Diffs"
            subtitleEn="Restoring full version control and regression predictability"
            align="center"
            opacity={s2Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
            <div style={{ opacity: s2Same, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(6, 78, 59, 0.72)", border: `2px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald }}>SPEC UNCHANGED · ACROSS EVERY RUN</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800, color: "#D1FAE5" }}>Bit-for-Bit Identical RTL ✓</div>
              <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 10, backgroundColor: "rgba(11,18,34,0.88)", fontFamily: THEME.fontMono, fontSize: 14, color: "#6EE7B7" }}>
                RUN #1 SHA256: 8f4a9c21... == RUN #2 SHA256: 8f4a9c21...
              </div>
            </div>

            <div style={{ opacity: s2Diff, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>LOCAL SPEC UPDATE · SINGLE BLOCK</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>Clean, Diffable RTL Change ✓</div>
              <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 10, backgroundColor: "rgba(11,18,34,0.88)", fontFamily: THEME.fontMono, fontSize: 14, color: THEME.cyan }}>
                Mod A: 0 lines changed | Mod B: 0 changed | Mod C: +4/-2 lines
              </div>
            </div>
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>
    </div>
  );
};

const HARD_GATES = [
  { tag: "G1", name: "Spec SVA", sub: "Formal Properties", cue: 17.50 },
  { tag: "G2", name: "Unified UVM", sub: "Coverage & Formal Equiv", cue: 20.36 },
  { tag: "G3", name: "Lint / CDC / RDC", sub: "Clock & Reset Rules", cue: 22.80 },
  { tag: "G4", name: "PPA & Sign-Off", sub: "Thresholds & Human Gate", cue: 25.66 },
];

export const Ch05S03Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Core = spring({ frame: Math.max(0, frame - secToFrame(5.28)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Decorr = spring({ frame: Math.max(0, frame - secToFrame(8.65)), fps, config: { damping: 15, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(15.80)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Loop = spring({ frame: Math.max(0, frame - secToFrame(28.90)), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Swappable Engine vs Core Harness + De-Correlation (0.0s - 15.80s) */}
      <SubShot startSec={0} endSec={15.80} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="SECOND IRON RULE"
            eyebrowColor={THEME.cyan}
            titleEn="LLM Is a Swappable Engine; Harness Is Core"
            subtitleEn="The Acceptance Harness wrapping the model is the true system"
            align="center"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Core, display: "grid", gridTemplateColumns: "1fr 1.25fr", gap: 24, alignItems: "center" }}>
            <div style={{ padding: "28px 24px", borderRadius: 18, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px dashed ${THEME.textMuted}`, textAlign: "center" }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.textMuted }}>SWAPPABLE ENGINE</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>Pluggable LLM Core</div>
            </div>
            <div style={{ padding: "28px 26px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.92)", border: `2.5px solid ${THEME.cyan}`, boxShadow: "0 0 28px rgba(34,211,238,0.22)" }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>THE ACCEPTANCE HARNESS · CORE SYSTEM</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>Independent EDA Verification &amp; Gate Control</div>
            </div>
          </div>
          <div style={{ opacity: s1Decorr, padding: "18px 24px", borderRadius: 14, backgroundColor: "rgba(45, 14, 22, 0.92)", border: `2px solid ${THEME.red}`, textAlign: "center", fontSize: 23, fontWeight: 800, color: "#FECACA" }}>
            DE-CORRELATION IRON RULE: An AI model is never allowed to grade its own homework!
          </div>
        </div>
      </SubShot>

      {/* Shot B: Hard Correctness Gates & Run -> QA -> Enhance Loop (15.80s - 38.10s) */}
      <SubShot startSec={15.80} endSec={38.10} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "104px 64px 154px 64px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="DE-CORRELATED HARD GATES"
            eyebrowColor={THEME.emerald}
            titleEn="Automated Verification Gates & Closed Feedback Loop"
            subtitleEn="Exact EDA diagnostics feed back until every gate turns green"
            align="center"
            opacity={s2Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {HARD_GATES.map((g) => {
              const s = spring({ frame: Math.max(0, frame - secToFrame(g.cue)), fps, config: { damping: 16, stiffness: 125 } });
              return (
                <div key={g.tag} style={{ opacity: s, padding: "22px 18px", borderRadius: 16, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${THEME.cyan}` }}>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan }}>{g.tag} · HARD GATE</div>
                  <div style={{ marginTop: 8, fontSize: 22, fontWeight: 800, color: THEME.textPrimary }}>{g.name}</div>
                  <div style={{ marginTop: 6, fontSize: 17, color: THEME.emerald, fontWeight: 700 }}>{g.sub}</div>
                </div>
              );
            })}
          </div>
          <div style={{ opacity: s2Loop, padding: "20px 28px", borderRadius: 16, backgroundColor: "rgba(6, 78, 59, 0.65)", border: `2px solid ${THEME.emerald}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: THEME.fontMono, fontSize: 24, fontWeight: 800, color: "#D1FAE5" }}>
              Run (Generate) ──► QA (Independent Check) ──► Enhance (Fix via EDA Logs)
            </span>
            <span style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald }}>CLOSED LOOP ✓</span>
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch05S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Open = spring({ frame: Math.max(0, frame - secToFrame(6.70)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Custom = spring({ frame: Math.max(0, frame - secToFrame(16.98)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(26.40)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Stage2 = spring({ frame: Math.max(0, frame - secToFrame(27.91)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Summary = spring({ frame: Math.max(0, frame - secToFrame(33.13)), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Stage 1 Open EDA + AI Specialized Customization (0.0s - 26.40s) */}
      <SubShot startSec={0} endSec={26.40} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="TWO-STAGE HYBRID EDA (STAGE 1)"
            eyebrowColor={THEME.cyan}
            titleEn="Stage 1: Open EDA Parallel Loop & AI Customization"
            subtitleEn="Round-the-clock convergence paired with extensible custom checkers"
            align="center"
            opacity={s1Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26, alignItems: "stretch" }}>
            <div style={{ opacity: s1Open, padding: "26px 26px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.92)", border: `2px solid ${THEME.cyan}`, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>STAGE 1 · MASSIVELY PARALLEL OPEN EDA</div>
                <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>24/7 Lightweight Rapid Convergence</div>
                <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.5 }}>
                  Run parallel lint, regression suites, and early timing checks on open-source EDA tools for sub-second closed-loop feedback.
                </div>
              </div>
              <div style={{ marginTop: 14, fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 700, color: THEME.emerald }}>
                Verilator (Regression) · Yosys (Synthesis) · OpenSTA (Early Timing)
              </div>
            </div>
            <div style={{ opacity: s1Custom, padding: "26px 26px", borderRadius: 18, backgroundColor: "rgba(17, 24, 58, 0.92)", border: `2px solid ${THEME.indigo}`, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.indigo }}>AI × OPEN EDA · SPECIALIZED CUSTOMIZATION</div>
                <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: "#E0E7FF" }}>Custom Capabilities on Extensible Open Tools</div>
                <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.5 }}>
                  Pair AI with extensible open-source EDA architectures to build bespoke analysis and verification engines for your SoC.
                </div>
              </div>
              <div style={{ marginTop: 14, fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 700, color: THEME.cyan }}>
                Architecture Rule Checks · Cross-Module Coverage Analyzers · Custom Protocol Checkers
              </div>
            </div>
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Stage 2 Commercial Sign-Off (26.40s - 37.83s) */}
      <SubShot startSec={26.40} endSec={37.83} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "106px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="TWO-STAGE HYBRID EDA (STAGE 2)"
            eyebrowColor={THEME.emerald}
            titleEn="Stage 2: Seamless Commercial EDA Sign-Off"
            subtitleEn="Once RTL stabilizes, hand off to Synopsys or Cadence flows"
            align="center"
            opacity={s2Header}
          />
          <div style={{ opacity: s2Stage2, display: "grid", gridTemplateColumns: "1fr 120px 1.2fr", gap: 16, alignItems: "center" }}>
            <div style={{ padding: "24px 22px", borderRadius: 16, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.cyan}`, textAlign: "center" }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.cyan, fontWeight: 800 }}>STAGE 1 CONVERGED</div>
              <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>Stabilized, Clean RTL</div>
            </div>
            <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 28, fontWeight: 800, color: THEME.emerald }}>──►</div>
            <div style={{ padding: "24px 26px", borderRadius: 16, backgroundColor: "rgba(6, 78, 59, 0.72)", border: `2px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.emerald, fontWeight: 800 }}>STAGE 2 · COMMERCIAL SIGN-OFF</div>
              <div style={{ marginTop: 6, fontSize: 25, fontWeight: 800, color: "#D1FAE5" }}>Synopsys / Cadence Final Synthesis &amp; Multi-Corner STA</div>
              <div style={{ marginTop: 6, fontFamily: THEME.fontMono, fontSize: 14, color: "#A7F3D0" }}>Deliverable: Golden Sign-Off Netlist + SDC ✓</div>
            </div>
          </div>
          <div style={{ opacity: s2Summary, padding: "20px 28px", borderRadius: 16, backgroundColor: "rgba(10, 22, 42, 0.94)", border: `2px solid ${THEME.cyan}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>Open Agility &amp; AI Customization × Commercial Sign-Off Precision</span>
            <span style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald }}>OPEN EXTENSIBILITY + SIGN-OFF PRECISION</span>
          </div>
        </div>
      </SubShot>
    </div>
  );
};
