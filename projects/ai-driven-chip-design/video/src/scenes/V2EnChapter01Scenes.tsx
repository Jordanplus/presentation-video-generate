import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { EnglishHeader, secToFrame, SubShot } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch01S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  // Shot 1A springs (0.0s - 22.3s)
  const s1aHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1aProbe = spring({ frame: Math.max(0, frame - secToFrame(7.5)), fps, config: { damping: 16, stiffness: 115 } });
  const s1aCard = spring({ frame: Math.max(0, frame - secToFrame(15.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s1aStep1 = spring({ frame: Math.max(0, frame - secToFrame(15.3)), fps, config: { damping: 16, stiffness: 125 } });
  const s1aStep2 = spring({ frame: Math.max(0, frame - secToFrame(17.8)), fps, config: { damping: 16, stiffness: 125 } });
  const s1aStep3 = spring({ frame: Math.max(0, frame - secToFrame(20.0)), fps, config: { damping: 16, stiffness: 125 } });

  // Shot 1B springs (22.3s - 33.6s)
  const s1bTitle = spring({ frame: Math.max(0, frame - secToFrame(22.4)), fps, config: { damping: 16, stiffness: 120 } });
  const s1bSweep = interpolate(frame, [secToFrame(24.6), secToFrame(27.2)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s1bWarn = spring({ frame: Math.max(0, frame - secToFrame(25.2)), fps, config: { damping: 16, stiffness: 120 } });
  const s1bLayer1 = spring({ frame: Math.max(0, frame - secToFrame(27.3)), fps, config: { damping: 16, stiffness: 125 } });
  const s1bLayer2 = spring({ frame: Math.max(0, frame - secToFrame(29.5)), fps, config: { damping: 16, stiffness: 125 } });
  const s1bLayer3 = spring({ frame: Math.max(0, frame - secToFrame(31.4)), fps, config: { damping: 16, stiffness: 125 } });

  // Shot 1C springs (33.6s - 43.57s)
  const s1cLead = spring({ frame: Math.max(0, frame - secToFrame(33.7)), fps, config: { damping: 16, stiffness: 120 } });
  const s1cHero = spring({ frame: Math.max(0, frame - secToFrame(39.8)), fps, config: { damping: 15, stiffness: 115 } });
  const s1cLines = spring({ frame: Math.max(0, frame - secToFrame(40.5)), fps, config: { damping: 16, stiffness: 115 } });

  const bootSteps = [
    { time: "T+00:15", label: "Firmware & Bootloader Started", s: s1aStep1, color: THEME.cyan },
    { time: "T+01:40", label: "Full Linux Kernel Mounted", s: s1aStep2, color: THEME.cobalt },
    { time: "T+03:05", label: "Real AI Applications Running", s: s1aStep3, color: THEME.emerald },
  ];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 1A: Fresh Silicon Power-On & Live Boot Terminal */}
      <SubShot startSec={0} endSec={22.3} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch01_s01_shot1.png"
          durationInFrames={secToFrame(22.5)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.72) 48%, rgba(11,16,32,0.10) 100%)"
        />

        {/* SVG Leader pointing directly to fresh SoC die on right board */}
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none", opacity: s1aProbe }}>
          <polyline points="1120,248 1270,248 1358,470" fill="none" stroke={THEME.emerald} strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="1358" cy="470" r="8" fill={THEME.emerald} />
          <rect x="780" y="198" width="340" height="92" rx="14" fill="rgba(11, 18, 34, 0.94)" stroke={THEME.emerald} strokeWidth="2" />
          <text x="802" y="232" fill={THEME.emerald} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
            DAY 1 · FRESH FROM FOUNDRY
          </text>
          <text x="802" y="264" fill={THEME.textPrimary} fontSize="20" fontWeight="800" fontFamily="Segoe UI, sans-serif">
            First Power-On Test
          </text>
        </svg>

        <div
          style={{
            position: "absolute",
            top: 118,
            left: 68,
            width: 675,
            zIndex: 3,
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <EnglishHeader
            eyebrow="PRE-SILICON FUNDAMENTALS"
            titleEn="Day 1 Silicon Bring-Up"
            subtitleEn="Brand-new SoC boots a full OS within hours"
            opacity={s1aHeader}
          />

          <div
            style={{
              opacity: s1aCard,
              transform: `translateY(${(1 - s1aCard) * 18}px)`,
              backgroundColor: "rgba(11, 18, 34, 0.94)",
              border: `1.5px solid ${THEME.cyan}`,
              borderRadius: 18,
              padding: "22px 24px",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(148,163,184,0.2)", paddingBottom: 10 }}>
              <span style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.cyan }}>
                LAB BRING-UP TERMINAL
              </span>
              <span style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.emerald }}>
                HOURS AFTER ARRIVAL
              </span>
            </div>

            {bootSteps.map((st) => (
              <div
                key={st.time}
                style={{
                  opacity: st.s,
                  transform: `translateX(${(1 - st.s) * -18}px)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "14px 16px",
                  borderRadius: 12,
                  backgroundColor: "rgba(15, 23, 42, 0.96)",
                  borderLeft: `5px solid ${st.color}`,
                }}
              >
                <div>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: st.color }}>{st.time}</div>
                  <div style={{ fontSize: 21, fontWeight: 800, color: THEME.textPrimary, marginTop: 2 }}>{st.label}</div>
                </div>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 800, color: THEME.emerald }}>OK ✓</div>
              </div>
            ))}
          </div>
        </div>
      </SubShot>

      {/* Shot 1B: The Mystery Rewind — Where Was the Software Built for 12+ Months? */}
      <SubShot startSec={22.3} endSec={33.6} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "112px 68px 154px 68px",
            boxSizing: "border-box",
            display: "grid",
            gridTemplateColumns: "1.05fr 0.95fr",
            gap: 44,
            alignItems: "center",
          }}
        >
          {/* Left Question & Reverse Timeline */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ opacity: s1bTitle }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: THEME.amber, marginBottom: 8 }}>
                THE DAY-1 MYSTERY
              </div>
              <h1 style={{ margin: 0, fontSize: 48, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.15 }}>
                Wait... How Is That Possible?
              </h1>
              <div style={{ marginTop: 8, fontSize: 26, fontWeight: 700, color: THEME.amber }}>
                Where was the software written before silicon existed?
              </div>
            </div>

            {/* Reverse Time Travel Bar */}
            <div
              style={{
                backgroundColor: "rgba(15, 23, 42, 0.92)",
                border: `1.5px solid ${THEME.borderSubtle}`,
                borderRadius: 16,
                padding: "20px 24px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, marginBottom: 12 }}>
                <span style={{ color: THEME.amber }}>&lt;-- T-12+ MONTHS AGO</span>
                <span style={{ color: THEME.emerald }}>TODAY · SILICON BORN</span>
              </div>
              <div style={{ width: "100%", height: 14, borderRadius: 999, backgroundColor: "rgba(148,163,184,0.18)", display: "flex", justifyContent: "flex-end", overflow: "hidden" }}>
                <div style={{ width: `${s1bSweep * 100}%`, height: "100%", background: `linear-gradient(270deg, ${THEME.emerald}, ${THEME.cyan}, ${THEME.amber})` }} />
              </div>
              <div style={{ marginTop: 14, fontSize: 18, color: THEME.textSecondary }}>
                An entire stack of <strong style={{ color: THEME.cyan }}>bootloaders, OS drivers &amp; middleware</strong> was already built and tested!
              </div>
            </div>

            <div
              style={{
                opacity: s1bWarn,
                padding: "16px 22px",
                borderRadius: 14,
                backgroundColor: "rgba(127, 29, 29, 0.32)",
                border: `1.5px solid ${THEME.red}`,
                fontSize: 20,
                fontWeight: 800,
                color: "#FECACA",
              }}
            >
              No physical chip existed yet — zero real silicon on the bench!
            </div>
          </div>

          {/* Right Animated Isometric SVG: Floating SW Stack Over Empty Dashed Socket */}
          <div style={{ display: "flex", justifyContent: "center" }}>
            <svg width="780" height="620" viewBox="0 0 780 620">
              <defs>
                <radialGradient id="socketGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(245, 158, 11, 0.25)" />
                  <stop offset="100%" stopColor="rgba(245, 158, 11, 0)" />
                </radialGradient>
              </defs>
              <ellipse cx="390" cy="485" rx="280" ry="95" fill="url(#socketGlow)" />

              {/* Dark PCB base */}
              <polygon points="390,375 680,475 390,575 100,475" fill="#0F172A" stroke="#334155" strokeWidth="2.5" />
              {/* Empty dashed chip socket */}
              <polygon points="390,415 545,475 390,535 235,475" fill="rgba(245,158,11,0.08)" stroke={THEME.amber} strokeWidth="3" strokeDasharray="10 7" />
              <text x="390" y="472" textAnchor="middle" fill={THEME.amber} fontSize="16" fontWeight="800" fontFamily="Cascadia Code, monospace">
                EMPTY CHIP SOCKET
              </text>
              <text x="390" y="498" textAnchor="middle" fill="#FDE68A" fontSize="15" fontWeight="800" fontFamily="Segoe UI, sans-serif">
                No Physical Silicon Yet
              </text>

              {/* Floating SW Layer 1: Bootloaders */}
              <g opacity={s1bLayer1} transform={`translate(0, ${(1 - s1bLayer1) * 18})`}>
                <polygon points="390,260 570,322 390,384 210,322" fill="rgba(34,211,238,0.16)" stroke={THEME.cyan} strokeWidth="2.5" />
                <text x="390" y="317" textAnchor="middle" fill={THEME.textPrimary} fontSize="20" fontWeight="800" fontFamily="Segoe UI, sans-serif">
                  Bootloaders
                </text>
                <text x="390" y="343" textAnchor="middle" fill={THEME.cyan} fontSize="13" fontWeight="700" fontFamily="Cascadia Code, monospace">
                  BUILT AT T-12 MO.
                </text>
              </g>

              {/* Floating SW Layer 2: OS Drivers */}
              <g opacity={s1bLayer2} transform={`translate(0, ${(1 - s1bLayer2) * 18})`}>
                <polygon points="390,158 570,220 390,282 210,220" fill="rgba(59,130,246,0.18)" stroke={THEME.cobalt} strokeWidth="2.5" />
                <text x="390" y="215" textAnchor="middle" fill={THEME.textPrimary} fontSize="20" fontWeight="800" fontFamily="Segoe UI, sans-serif">
                  OS Device Drivers
                </text>
                <text x="390" y="241" textAnchor="middle" fill="#93C5FD" fontSize="13" fontWeight="700" fontFamily="Cascadia Code, monospace">
                  TESTED EARLY
                </text>
              </g>

              {/* Floating SW Layer 3: Middleware & Linux */}
              <g opacity={s1bLayer3} transform={`translate(0, ${(1 - s1bLayer3) * 18})`}>
                <polygon points="390,56 570,118 390,180 210,118" fill="rgba(16,185,129,0.20)" stroke={THEME.emerald} strokeWidth="2.5" />
                <text x="390" y="113" textAnchor="middle" fill={THEME.textPrimary} fontSize="20" fontWeight="800" fontFamily="Segoe UI, sans-serif">
                  Middleware &amp; Linux
                </text>
                <text x="390" y="139" textAnchor="middle" fill="#6EE7B7" fontSize="13" fontWeight="700" fontFamily="Cascadia Code, monospace">
                  FULL STACK READY PRE-SILICON
                </text>
              </g>
            </svg>
          </div>
        </div>
      </SubShot>

      {/* Shot 1C: The Answer Revealed — Meet the Pre-Silicon Platform Engineer */}
      <SubShot startSec={33.6} endSec={43.57} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch01_s01.png"
          durationInFrames={secToFrame(10.5)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.78) 46%, rgba(11,16,32,0.12) 100%)"
        />

        {/* Crisp dual SVG leaders linking Hero Card to Virtual Twin Cube & Bring-Up Board */}
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none", opacity: s1cLines }}>
          <polyline points="1100,220 1235,220 1320,275" fill="none" stroke={THEME.cyan} strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="1320" cy="275" r="8" fill={THEME.cyan} />
          <rect x="745" y="168" width="355" height="92" rx="14" fill="rgba(11, 18, 34, 0.94)" stroke={THEME.cyan} strokeWidth="2" />
          <text x="768" y="202" fill={THEME.cyan} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
            VIRTUAL TWIN · T-12 MONTHS
          </text>
          <text x="768" y="234" fill={THEME.textPrimary} fontSize="19" fontWeight="800" fontFamily="Segoe UI, sans-serif">
            Full SW Stack Built &amp; Tested
          </text>

          <polyline points="1100,825 1235,825 1350,695" fill="none" stroke={THEME.emerald} strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="1350" cy="695" r="8" fill={THEME.emerald} />
          <rect x="745" y="772" width="355" height="92" rx="14" fill="rgba(11, 18, 34, 0.94)" stroke={THEME.emerald} strokeWidth="2" />
          <text x="768" y="806" fill={THEME.emerald} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
            DAY 1 SILICON · LAB ARRIVAL
          </text>
          <text x="768" y="838" fill={THEME.textPrimary} fontSize="19" fontWeight="800" fontFamily="Segoe UI, sans-serif">
            OS &amp; AI Apps Boot in Hours
          </text>
        </svg>

        <div
          style={{
            position: "absolute",
            top: 150,
            left: 68,
            width: 650,
            zIndex: 3,
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div style={{ opacity: s1cLead }}>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: THEME.cyan, marginBottom: 8 }}>
              THE ANSWER · SEMICONDUCTOR UNSUNG HERO
            </div>
            <div style={{ fontSize: 30, fontWeight: 700, color: THEME.textSecondary, lineHeight: 1.35 }}>
              Behind that Day-1 bring-up magic sits one of the most vital yet under-recognized roles:
            </div>
          </div>

          <div
            style={{
              opacity: s1cHero,
              transform: `scale(${0.94 + s1cHero * 0.06})`,
              backgroundColor: "rgba(8, 51, 68, 0.90)",
              border: `2.5px solid ${THEME.cyan}`,
              borderRadius: 22,
              padding: "30px 32px",
              boxShadow: "0 0 36px rgba(34, 211, 238, 0.25)",
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.cyan, letterSpacing: "0.12em" }}>
              MEET THE ROLE
            </div>
            <div style={{ marginTop: 8, fontSize: 44, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.1 }}>
              Pre-Silicon Platform Engineer
            </div>
            <div style={{ marginTop: 10, fontSize: 24, fontWeight: 700, color: THEME.emerald }}>
              Architects of Virtual Chip Doubles
            </div>
            <div style={{ marginTop: 14, fontSize: 19, color: THEME.textSecondary, lineHeight: 1.45 }}>
              Builds working pre-silicon platforms so software and hardware teams integrate a year before tape-out.
            </div>
          </div>
        </div>
      </SubShot>
    </div>
  );
};

const PIPELINE_STAGES = [
  { num: "01", titleEn: "System Architect", roleSub: "Architecture Spec", out: "Block Spec", start: 10.1, end: 13.0 },
  { num: "02", titleEn: "RTL Designer", roleSub: "Hardware Coding", out: "Verilog / SV", start: 13.0, end: 14.8 },
  { num: "03", titleEn: "DV Engineer", roleSub: "Design Verification", out: "Sign-Off Cov", start: 14.8, end: 16.6 },
  { num: "04", titleEn: "Physical & Foundry", roleSub: "Layout & Fabrication", out: "GDSII -> Wafer", start: 16.6, end: 18.5 },
  { num: "05", titleEn: "Post-Silicon Lab", roleSub: "Silicon Bring-Up", out: "Bring-Up & Prod", start: 18.5, end: 20.6 },
];

const MISSIONS = [
  {
    num: "01",
    titleEn: "Build Chip Doubles",
    subtitle: "Working Stand-Ins",
    desc: "Create virtual platforms, emulators, and FPGA prototypes standing in for an SoC still in progress.",
    cueSec: 23.3,
    color: THEME.cyan,
  },
  {
    num: "02",
    titleEn: "Unblock SW Early",
    subtitle: "1 Year Ahead",
    desc: "Enable firmware, driver, and OS teams to write and debug full-stack code a year before physical silicon.",
    cueSec: 29.1,
    color: THEME.cobalt,
  },
  {
    num: "03",
    titleEn: "Pre-Tape-Out Stress Test",
    subtitle: "Full-System Validation",
    desc: "Stress-test memory bandwidth, bus interactions, and HW/SW bottlenecks before foundry tape-out.",
    cueSec: 33.5,
    color: THEME.emerald,
  },
];

export const Ch01S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;
  const nowSec = frame / fps;

  const s2aHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s2aBracket = spring({ frame: Math.max(0, frame - secToFrame(5.1)), fps, config: { damping: 16, stiffness: 115 } });
  const s2bParallel = spring({ frame: Math.max(0, frame - secToFrame(20.7)), fps, config: { damping: 16, stiffness: 115 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 2A: End-to-End 5-Stage Sequential Chip Pipeline (0.0s - 20.6s) */}
      <SubShot startSec={0} endSec={20.6} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "106px 64px 154px 64px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <EnglishHeader
            eyebrow="END-TO-END SILICON LIFECYCLE"
            titleEn="Inside Chip Development: Where Do We Fit?"
            subtitleEn="From architecture spec to foundry wafer and bring-up"
            align="center"
            opacity={s2aHeader}
          />

          {/* Top Question Bracket spanning Pre-Tape-Out stages */}
          <div
            style={{
              opacity: s2aBracket,
              margin: "0 20px",
              padding: "14px 24px",
              borderRadius: 14,
              border: `2px dashed ${THEME.cyan}`,
              backgroundColor: "rgba(8, 51, 68, 0.42)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: THEME.cyan }}>
              BEFORE SILICON EXISTS
            </span>
            <span style={{ fontSize: 22, fontWeight: 800, color: THEME.textPrimary }}>
              Where does the Pre-Silicon Engineer fit in the chip lifecycle?
            </span>
          </div>

          {/* 5 Sequential Stage Cards + Tape-Out Barrier */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 34px 1fr", gap: 14, alignItems: "stretch" }}>
            {PIPELINE_STAGES.map((st, idx) => {
              const introMode = nowSec < 10.1;
              const isRtlIntroHighlight = introMode && nowSec >= 0.8 && nowSec < 2.8 && idx === 1;
              const isFoundryIntroHighlight = introMode && nowSec >= 2.8 && nowSec < 5.1 && idx === 3;
              const isActive = isRtlIntroHighlight || isFoundryIntroHighlight || (nowSec >= st.start && nowSec < st.end);
              const isDone = nowSec >= st.end;

              const cardOpacity = isActive ? 1 : isDone ? 0.72 : introMode ? 0.56 : 0.30;
              const borderColor = isActive ? THEME.cyan : isDone ? THEME.cobalt : THEME.borderSubtle;

              const cardEl = (
                <div
                  key={st.num}
                  style={{
                    opacity: cardOpacity,
                    transform: isActive ? "scale(1.035)" : "scale(1)",
                    padding: "22px 16px",
                    borderRadius: 16,
                    backgroundColor: isActive ? "rgba(8, 51, 68, 0.92)" : "rgba(15, 23, 42, 0.92)",
                    border: `2px solid ${borderColor}`,
                    boxShadow: isActive ? "0 0 28px rgba(34, 211, 238, 0.28)" : "none",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    minHeight: 245,
                  }}
                >
                  <div>
                    <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: isActive ? THEME.cyan : THEME.textMuted }}>
                      STAGE {st.num}
                    </div>
                    <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>{st.titleEn}</div>
                    <div style={{ marginTop: 4, fontSize: 16, fontWeight: 700, color: isActive ? THEME.cyan : THEME.textSecondary }}>{st.roleSub}</div>
                  </div>
                  <div
                    style={{
                      padding: "8px 10px",
                      borderRadius: 8,
                      backgroundColor: isActive ? "rgba(34,211,238,0.18)" : "rgba(11,16,32,0.7)",
                      fontFamily: THEME.fontMono,
                      fontSize: 13,
                      fontWeight: 700,
                      color: isActive ? THEME.cyan : THEME.textSecondary,
                    }}
                  >
                    OUT: {st.out}
                  </div>
                </div>
              );

              if (idx === 3) {
                return (
                  <React.Fragment key={st.num}>
                    {cardEl}
                    {/* Vertical Glowing Tape-Out Wall */}
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ width: 3, flex: 1, backgroundColor: THEME.amber, borderRadius: 2 }} />
                      <div
                        style={{
                          margin: "8px 0",
                          padding: "6px 4px",
                          borderRadius: 6,
                          backgroundColor: "rgba(245,158,11,0.22)",
                          border: `1px solid ${THEME.amber}`,
                          fontFamily: THEME.fontMono,
                          fontSize: 11,
                          fontWeight: 800,
                          color: "#FDE68A",
                          writingMode: "vertical-rl",
                          letterSpacing: "0.08em",
                        }}
                      >
                        TAPE-OUT
                      </div>
                      <div style={{ width: 3, flex: 1, backgroundColor: THEME.amber, borderRadius: 2 }} />
                    </div>
                  </React.Fragment>
                );
              }
              return cardEl;
            })}
          </div>
        </div>
      </SubShot>

      {/* Shot 2B: Pre-Silicon Engineer Parallel Bridge Track + 3 Missions (20.6s - 37.83s) */}
      <SubShot startSec={20.6} endSec={37.83} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch01_s02_shot2.png"
          durationInFrames={secToFrame(18)}
          overlayGradient="linear-gradient(180deg, rgba(11,16,32,0.92) 0%, rgba(11,16,32,0.52) 48%, rgba(11,16,32,0.94) 100%)"
          zoomEnd={1.04}
        />

        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            height: "100%",
            padding: "102px 64px 154px 64px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Parallel Track Banner showing Pre-Silicon running alongside Spec->Tape-Out */}
          <div
            style={{
              opacity: s2bParallel,
              backgroundColor: "rgba(8, 51, 68, 0.90)",
              border: `2px solid ${THEME.cyan}`,
              borderRadius: 18,
              padding: "16px 26px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>
                PARALLEL PRE-TAPE-OUT TRACK · RIGHT BEFORE PHYSICAL SILICON
              </div>
              <div style={{ marginTop: 4, fontSize: 30, fontWeight: 800, color: THEME.textPrimary }}>
                Pre-Silicon Engineer — Three Core Missions
              </div>
            </div>
            <div
              style={{
                padding: "10px 18px",
                borderRadius: 10,
                backgroundColor: "rgba(16, 185, 129, 0.18)",
                border: `1.5px solid ${THEME.emerald}`,
                fontFamily: THEME.fontMono,
                fontSize: 15,
                fontWeight: 800,
                color: THEME.emerald,
              }}
            >
              HW Blueprint &lt;-- Twin --&gt; SW Stack
            </div>
          </div>

          {/* 3 Mission Cards popping in & spotlighted one by one on exact cues */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {MISSIONS.map((m, idx) => {
              const s = spring({ frame: Math.max(0, frame - secToFrame(m.cueSec)), fps, config: { damping: 16, stiffness: 120 } });
              const nextCue = MISSIONS[idx + 1]?.cueSec ?? 40;
              const isSpotlight = nowSec >= m.cueSec && nowSec < nextCue;

              return (
                <div
                  key={m.num}
                  style={{
                    opacity: s * (isSpotlight ? 1 : 0.78),
                    transform: `translateY(${(1 - s) * 20}px) scale(${isSpotlight ? 1.02 : 1})`,
                    padding: "20px 22px",
                    borderRadius: 16,
                    backgroundColor: "rgba(11, 18, 34, 0.95)",
                    border: `2px solid ${isSpotlight ? m.color : THEME.borderSubtle}`,
                    boxShadow: isSpotlight ? "0 0 26px rgba(34, 211, 238, 0.22)" : "none",
                  }}
                >
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: m.color }}>
                    MISSION {m.num} · {m.subtitle.toUpperCase()}
                  </div>
                  <div style={{ marginTop: 6, fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>{m.titleEn}</div>
                  <div style={{ marginTop: 8, fontSize: 16, lineHeight: 1.45, color: THEME.textSecondary }}>{m.desc}</div>
                </div>
              );
            })}
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch01S03Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;
  const nowSec = frame / fps;

  // Shot 3A cues (0.0s - 24.1s)
  const s3aHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s3aBadge = spring({ frame: Math.max(0, frame - secToFrame(9.4)), fps, config: { damping: 16, stiffness: 120 } });
  const s3aBug1 = spring({ frame: Math.max(0, frame - secToFrame(13.9)), fps, config: { damping: 16, stiffness: 125 } });
  const s3aBug2 = spring({ frame: Math.max(0, frame - secToFrame(15.2)), fps, config: { damping: 16, stiffness: 125 } });
  const s3aBug3 = spring({ frame: Math.max(0, frame - secToFrame(16.4)), fps, config: { damping: 16, stiffness: 125 } });
  const s3aFix = spring({ frame: Math.max(0, frame - secToFrame(20.6)), fps, config: { damping: 15, stiffness: 120 } });

  const isPatched = nowSec >= 20.6;
  const bootCounter = Math.min(2000, Math.floor(interpolate(frame, [secToFrame(16.4), secToFrame(19.5)], [1992, 2000], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  })));

  // Shot 3B cues (24.1s - 34.93s)
  const s3bBadge = spring({ frame: Math.max(0, frame - secToFrame(24.2)), fps, config: { damping: 16, stiffness: 120 } });
  const s3bCost = spring({ frame: Math.max(0, frame - secToFrame(27.5)), fps, config: { damping: 16, stiffness: 120 } });
  const s3bDelay = spring({ frame: Math.max(0, frame - secToFrame(31.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s3bRuler = interpolate(frame, [secToFrame(27.5), secToFrame(33.5)], [0.18, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 3A: Pre-Tape-Out Bug Catch + Live Animated SoC Fault-Interception SVG (0.0s - 24.1s) */}
      <SubShot startSec={0} endSec={24.1} sceneDurationInFrames={dur}>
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
          <EnglishHeader
            eyebrow="SEMICONDUCTOR ECONOMICS"
            eyebrowColor={THEME.cyan}
            titleEn="Pre-Tape-Out Fix: Days & Dollars"
            subtitleEn="Catch HW/SW defects early and re-verify in days"
            opacity={s3aHeader}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1.02fr 0.98fr", gap: 36, alignItems: "center" }}>
            {/* Left Bug Pills & Resolution Card */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div
                style={{
                  opacity: s3aBadge,
                  display: "inline-block",
                  alignSelf: "flex-start",
                  padding: "8px 16px",
                  borderRadius: 999,
                  backgroundColor: THEME.cyanBg,
                  border: `1.5px solid ${THEME.cyan}`,
                  fontFamily: THEME.fontMono,
                  fontSize: 14,
                  fontWeight: 800,
                  color: THEME.cyan,
                }}
              >
                BEFORE TAPE-OUT · INTERCEPTED PRE-SILICON
              </div>

              {[
                { label: "Memory Overflow", s: s3aBug1, col: THEME.amber },
                { label: "Bus Deadlock", s: s3aBug2, col: THEME.red },
                { label: "1-in-2,000 Power-Cycle Black Screen", s: s3aBug3, col: THEME.red },
              ].map((bug) => (
                <div
                  key={bug.label}
                  style={{
                    opacity: bug.s,
                    transform: `translateX(${(1 - bug.s) * -18}px)`,
                    padding: "14px 18px",
                    borderRadius: 12,
                    backgroundColor: isPatched ? "rgba(6, 78, 59, 0.45)" : "rgba(38, 12, 18, 0.88)",
                    border: `1.5px solid ${isPatched ? THEME.emerald : bug.col}`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 20, fontWeight: 800, color: THEME.textPrimary }}>{bug.label}</span>
                  <span style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: isPatched ? THEME.emerald : bug.col }}>
                    {isPatched ? "FIXED ✓" : "CAUGHT !"}
                  </span>
                </div>
              ))}

              <div
                style={{
                  opacity: s3aFix,
                  transform: `translateY(${(1 - s3aFix) * 14}px)`,
                  padding: "18px 22px",
                  borderRadius: 14,
                  backgroundColor: "rgba(6, 78, 59, 0.72)",
                  border: `2px solid ${THEME.emerald}`,
                  fontSize: 21,
                  fontWeight: 800,
                  color: "#D1FAE5",
                }}
              >
                Resolution Cost: Fix a few lines of code &amp; re-verify in days ($)
              </div>
            </div>

            {/* Right Live-Animated SoC Interconnect Block Diagram SVG */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <svg width="780" height="520" viewBox="0 0 780 520">
                <rect x="20" y="20" width="740" height="480" rx="22" fill="rgba(11,18,34,0.92)" stroke={isPatched ? THEME.emerald : THEME.borderSubtle} strokeWidth="2" />
                <text x="52" y="64" fill={THEME.cyan} fontSize="15" fontWeight="800" fontFamily="Cascadia Code, monospace">
                  PRE-SILICON VIRTUAL SOC DIAGNOSTIC VIEW
                </text>

                {/* CPU Core */}
                <rect x="65" y="105" width="210" height="105" rx="14" fill="rgba(30,41,59,0.9)" stroke={THEME.cyan} strokeWidth="2" />
                <text x="170" y="152" textAnchor="middle" fill={THEME.textPrimary} fontSize="22" fontWeight="800">CPU Cluster</text>
                <text x="170" y="180" textAnchor="middle" fill={THEME.textSecondary} fontSize="14">Firmware &amp; OS</text>

                {/* Memory Controller (Fault 1: 13.9s) */}
                {(() => {
                  const active1 = nowSec >= 13.9;
                  const c = isPatched ? THEME.emerald : active1 ? THEME.amber : THEME.cobalt;
                  return (
                    <g>
                      <rect x="495" y="105" width="220" height="105" rx="14" fill={active1 && !isPatched ? "rgba(120,53,15,0.6)" : "rgba(30,41,59,0.9)"} stroke={c} strokeWidth={active1 ? 3 : 2} />
                      <text x="605" y="148" textAnchor="middle" fill={THEME.textPrimary} fontSize="21" fontWeight="800">Memory Ctrl</text>
                      <text x="605" y="180" textAnchor="middle" fill={c} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
                        {isPatched ? "✓ PATCHED (DAYS)" : active1 ? "! OVERFLOW CAUGHT" : "SRAM / DRAM"}
                      </text>
                    </g>
                  );
                })()}

                {/* Shared AXI Bus Interconnect (Fault 2: 15.2s) */}
                {(() => {
                  const active2 = nowSec >= 15.2;
                  const c = isPatched ? THEME.emerald : active2 ? THEME.red : THEME.cyan;
                  return (
                    <g>
                      <line x1="170" y1="210" x2="170" y2="258" stroke={c} strokeWidth="3" />
                      <line x1="605" y1="210" x2="605" y2="258" stroke={c} strokeWidth="3" />
                      <rect x="65" y="258" width="650" height="68" rx="12" fill={active2 && !isPatched ? "rgba(127,29,29,0.6)" : "rgba(15,23,42,0.96)"} stroke={c} strokeWidth={active2 ? 3 : 2} />
                      <text x="390" y="298" textAnchor="middle" fill={active2 && !isPatched ? "#FECACA" : THEME.textPrimary} fontSize="19" fontWeight="800" fontFamily="Cascadia Code, monospace">
                        {isPatched ? "AXI BUS INTERCONNECT -- ✓ DEADLOCK RESOLVED" : active2 ? "AXI BUS INTERCONNECT -- ! BUS DEADLOCK DETECTED" : "SHARED AXI BUS INTERCONNECT"}
                      </text>
                    </g>
                  );
                })()}

                {/* Power-Cycle & Display Block (Fault 3: 16.4s) */}
                {(() => {
                  const active3 = nowSec >= 16.4;
                  const c = isPatched ? THEME.emerald : active3 ? THEME.red : THEME.cobalt;
                  return (
                    <g>
                      <line x1="390" y1="326" x2="390" y2="365" stroke={c} strokeWidth="3" />
                      <rect x="130" y="365" width="520" height="105" rx="14" fill={active3 && !isPatched ? "rgba(127,29,29,0.6)" : "rgba(30,41,59,0.9)"} stroke={c} strokeWidth={active3 ? 3 : 2} />
                      <text x="390" y="408" textAnchor="middle" fill={THEME.textPrimary} fontSize="21" fontWeight="800">
                        Power-Cycle &amp; Display Controller
                      </text>
                      <text x="390" y="440" textAnchor="middle" fill={c} fontSize="15" fontWeight="800" fontFamily="Cascadia Code, monospace">
                        {isPatched
                          ? "CYCLE #2000 -- ✓ PASS (GLITCH FIXED PRE-TAPE-OUT)"
                          : active3
                          ? `REBOOT CYCLE #${bootCounter} / 2000 -- ! RARE BLACK SCREEN`
                          : "STRESS TEST IDLE"}
                      </text>
                    </g>
                  );
                })()}
              </svg>
            </div>
          </div>
        </div>
      </SubShot>

      {/* Shot 3B: Post-Silicon Mask Respin Disaster (24.1s - 34.93s) */}
      <SubShot startSec={24.1} endSec={34.93} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch01_s03.png"
          durationInFrames={secToFrame(11.5)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.96) 0%, rgba(11,16,32,0.88) 50%, rgba(11,16,32,0.12) 100%)"
        />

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
          <div style={{ width: 820, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ opacity: s3bBadge }}>
              <div style={{ display: "inline-block", padding: "8px 16px", borderRadius: 999, backgroundColor: THEME.redBg, border: `1.5px solid ${THEME.red}`, fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: "#FECACA", marginBottom: 10 }}>
                AFTER SILICON RETURNS · POST-TAPE-OUT DEFECT
              </div>
              <h1 style={{ margin: 0, fontSize: 48, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.15 }}>
                Post-Silicon Mask Respin
              </h1>
              <div style={{ marginTop: 6, fontSize: 28, fontWeight: 700, color: THEME.red }}>
                Tens of millions burned and launch delayed by months
              </div>
            </div>

            <div
              style={{
                opacity: s3bCost,
                transform: `translateX(${(1 - s3bCost) * -20}px)`,
                backgroundColor: "rgba(45, 14, 22, 0.94)",
                border: `2px solid ${THEME.red}`,
                borderRadius: 16,
                padding: "20px 24px",
              }}
            >
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.red }}>ADVANCED-NODE MASK SET</div>
              <div style={{ marginTop: 4, fontSize: 30, fontWeight: 800, color: "#FECACA" }}>
                $10M+ USD Single Mask Respin Cost
              </div>
            </div>

            <div
              style={{
                opacity: s3bDelay,
                transform: `translateX(${(1 - s3bDelay) * -20}px)`,
                backgroundColor: "rgba(45, 14, 22, 0.94)",
                border: `2px solid ${THEME.amber}`,
                borderRadius: 16,
                padding: "20px 24px",
              }}
            >
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>TIME TO MARKET IMPACT</div>
              <div style={{ marginTop: 4, fontSize: 28, fontWeight: 800, color: "#FDE68A" }}>
                3-6 Months Launch Delay &amp; Missed Market Window
              </div>
            </div>
          </div>

          {/* Bottom Cost Escalation Bar */}
          <div
            style={{
              backgroundColor: "rgba(11, 18, 34, 0.94)",
              border: `1.5px solid ${THEME.borderSubtle}`,
              borderRadius: 14,
              padding: "14px 24px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, marginBottom: 10 }}>
              <span style={{ color: THEME.emerald }}>PRE-SILICON FIX: DAYS ($)</span>
              <span style={{ color: THEME.cyan }}>EMULATION VERIFY: WEEKS ($$)</span>
              <span style={{ color: THEME.red }}>POST-SILICON RESPIN: MONTHS + $10M+ ($$$$$)</span>
            </div>
            <div style={{ width: "100%", height: 14, borderRadius: 999, backgroundColor: "rgba(148,163,184,0.18)", overflow: "hidden" }}>
              <div
                style={{
                  width: `${s3bRuler * 100}%`,
                  height: "100%",
                  background: `linear-gradient(90deg, ${THEME.emerald}, ${THEME.cyan}, ${THEME.amber}, ${THEME.red})`,
                }}
              />
            </div>
          </div>
        </div>
      </SubShot>
    </div>
  );
};
