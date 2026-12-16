import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { BilingualHeader, secToFrame, SubShot } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch01S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  // Shot 1A springs (0.0s - 25.6s)
  const s1aHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1aProbe = spring({ frame: Math.max(0, frame - secToFrame(7.8)), fps, config: { damping: 16, stiffness: 115 } });
  const s1aCard = spring({ frame: Math.max(0, frame - secToFrame(15.6)), fps, config: { damping: 16, stiffness: 120 } });
  const s1aStep1 = spring({ frame: Math.max(0, frame - secToFrame(15.9)), fps, config: { damping: 16, stiffness: 125 } });
  const s1aStep2 = spring({ frame: Math.max(0, frame - secToFrame(20.3)), fps, config: { damping: 16, stiffness: 125 } });
  const s1aStep3 = spring({ frame: Math.max(0, frame - secToFrame(23.1)), fps, config: { damping: 16, stiffness: 125 } });

  // Shot 1B springs (25.6s - 40.0s)
  const s1bTitle = spring({ frame: Math.max(0, frame - secToFrame(25.7)), fps, config: { damping: 16, stiffness: 120 } });
  const s1bSweep = interpolate(frame, [secToFrame(28.3), secToFrame(31.5)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s1bLayer1 = spring({ frame: Math.max(0, frame - secToFrame(31.5)), fps, config: { damping: 16, stiffness: 125 } });
  const s1bLayer2 = spring({ frame: Math.max(0, frame - secToFrame(33.8)), fps, config: { damping: 16, stiffness: 125 } });
  const s1bLayer3 = spring({ frame: Math.max(0, frame - secToFrame(35.4)), fps, config: { damping: 16, stiffness: 125 } });
  const s1bWarn = spring({ frame: Math.max(0, frame - secToFrame(36.2)), fps, config: { damping: 16, stiffness: 120 } });

  // Shot 1C springs (40.0s - 52.8s)
  const s1cLead = spring({ frame: Math.max(0, frame - secToFrame(40.1)), fps, config: { damping: 16, stiffness: 120 } });
  const s1cHero = spring({ frame: Math.max(0, frame - secToFrame(45.8)), fps, config: { damping: 15, stiffness: 115 } });
  const s1cLines = spring({ frame: Math.max(0, frame - secToFrame(46.8)), fps, config: { damping: 16, stiffness: 115 } });

  const bootSteps = [
    { time: "T+00:15", label: "啟動開機程式 · Bootloader Started", s: s1aStep1, color: THEME.cyan },
    { time: "T+01:40", label: "掛載 Linux 作業系統 · Linux Kernel Mounted", s: s1aStep2, color: THEME.cobalt },
    { time: "T+03:05", label: "跑起 AI 應用程式 · AI App Running", s: s1aStep3, color: THEME.emerald },
  ];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 1A: Fresh Silicon Power-On & Live Boot Terminal */}
      <SubShot startSec={0} endSec={25.6} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch01_s01_shot1.png"
          durationInFrames={secToFrame(26)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.72) 48%, rgba(11,16,32,0.10) 100%)"
        />

        {/* SVG Leader pointing directly to fresh SoC die on right board */}
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none", opacity: s1aProbe }}>
          <polyline points="1115,248 1270,248 1358,470" fill="none" stroke={THEME.emerald} strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="1358" cy="470" r="8" fill={THEME.emerald} />
          <rect x="780" y="198" width="340" height="92" rx="14" fill="rgba(11, 18, 34, 0.94)" stroke={THEME.emerald} strokeWidth="2" />
          <text x="802" y="232" fill={THEME.emerald} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
            DAY 1 · 晶圓廠剛流片回來
          </text>
          <text x="802" y="264" fill={THEME.textPrimary} fontSize="20" fontWeight="800" fontFamily="Segoe UI, sans-serif">
            First Power-On 首次通電測試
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
          <BilingualHeader
            eyebrow="PRE-SILICON FUNDAMENTALS · 矽前基礎課"
            titleEn="Day 1 Silicon Bring-Up"
            titleZh="全新晶片剛通電，幾小時就開機？"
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
                LAB BRING-UP TERMINAL · 實驗室開機進度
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
      <SubShot startSec={25.6} endSec={40.0} sceneDurationInFrames={dur}>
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
                THE DAY-1 MYSTERY · 關鍵疑問
              </div>
              <h1 style={{ margin: 0, fontSize: 48, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.15 }}>
                Wait... How Is That Possible?
              </h1>
              <div style={{ marginTop: 8, fontSize: 32, fontWeight: 800, color: THEME.amber }}>
                實體晶片今天才剛誕生，軟體在哪寫完的？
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
                <span style={{ color: THEME.amber }}>◄── T-12+ MONTHS 過去一年多</span>
                <span style={{ color: THEME.emerald }}>TODAY 實體晶片剛誕生</span>
              </div>
              <div style={{ width: "100%", height: 14, borderRadius: 999, backgroundColor: "rgba(148,163,184,0.18)", display: "flex", justifyContent: "flex-end", overflow: "hidden" }}>
                <div style={{ width: `${s1bSweep * 100}%`, height: "100%", background: `linear-gradient(270deg, ${THEME.emerald}, ${THEME.cyan}, ${THEME.amber})` }} />
              </div>
              <div style={{ marginTop: 14, fontSize: 18, color: THEME.textSecondary }}>
                一整套 <strong style={{ color: THEME.cyan }}>開機碼 · 驅動程式 · 作業系統</strong> 早就寫好並測試完畢！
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
              當時晶圓廠根本還沒流片 ── 沒有任何一顆實體晶片可用！
            </div>
          </div>

          {/* Right Animated Isometric SVG: Floating SW Stack Over Empty Dashed Socket */}
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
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
              <text x="390" y="498" textAnchor="middle" fill="#FDE68A" fontSize="17" fontWeight="800" fontFamily="Segoe UI, sans-serif">
                當時尚無實體晶片
              </text>

              {/* Floating SW Layer 1: Bootloader (31.5s) */}
              <g opacity={s1bLayer1} transform={`translate(0, ${(1 - s1bLayer1) * 18})`}>
                <polygon points="390,260 570,322 390,384 210,322" fill="rgba(34,211,238,0.16)" stroke={THEME.cyan} strokeWidth="2.5" />
                <text x="390" y="317" textAnchor="middle" fill={THEME.textPrimary} fontSize="20" fontWeight="800" fontFamily="Segoe UI, sans-serif">
                  開機碼 · Bootloader
                </text>
                <text x="390" y="343" textAnchor="middle" fill={THEME.cyan} fontSize="13" fontWeight="700" fontFamily="Cascadia Code, monospace">
                  BUILT AT T-12 MO.
                </text>
              </g>

              {/* Floating SW Layer 2: Drivers (33.8s) */}
              <g opacity={s1bLayer2} transform={`translate(0, ${(1 - s1bLayer2) * 18})`}>
                <polygon points="390,158 570,220 390,282 210,220" fill="rgba(59,130,246,0.18)" stroke={THEME.cobalt} strokeWidth="2.5" />
                <text x="390" y="215" textAnchor="middle" fill={THEME.textPrimary} fontSize="20" fontWeight="800" fontFamily="Segoe UI, sans-serif">
                  驅動程式 · Device Drivers
                </text>
                <text x="390" y="241" textAnchor="middle" fill="#93C5FD" fontSize="13" fontWeight="700" fontFamily="Cascadia Code, monospace">
                  BUILT &amp; TESTED EARLY
                </text>
              </g>

              {/* Floating SW Layer 3: OS & AI Apps (35.4s) */}
              <g opacity={s1bLayer3} transform={`translate(0, ${(1 - s1bLayer3) * 18})`}>
                <polygon points="390,56 570,118 390,180 210,118" fill="rgba(16,185,129,0.20)" stroke={THEME.emerald} strokeWidth="2.5" />
                <text x="390" y="113" textAnchor="middle" fill={THEME.textPrimary} fontSize="20" fontWeight="800" fontFamily="Segoe UI, sans-serif">
                  作業系統 · Linux / RTOS
                </text>
                <text x="390" y="139" textAnchor="middle" fill="#6EE7B7" fontSize="13" fontWeight="700" fontFamily="Cascadia Code, monospace">
                  FULL STACK READY PRE-SILICON
                </text>
              </g>
            </svg>
          </div>
        </div>
      </SubShot>

      {/* Shot 1C: The Answer Revealed — Meet the Pre-Silicon Engineer */}
      <SubShot startSec={40.0} endSec={52.8} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch01_s01.png"
          durationInFrames={secToFrame(13)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.78) 46%, rgba(11,16,32,0.12) 100%)"
        />

        {/* Crisp dual SVG leaders linking Hero Card to Virtual Twin Cube & Bring-Up Board */}
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none", opacity: s1cLines }}>
          <polyline points="1090,220 1235,220 1320,275" fill="none" stroke={THEME.cyan} strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="1320" cy="275" r="8" fill={THEME.cyan} />
          <rect x="760" y="168" width="338" height="92" rx="14" fill="rgba(11, 18, 34, 0.94)" stroke={THEME.cyan} strokeWidth="2" />
          <text x="784" y="202" fill={THEME.cyan} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
            VIRTUAL TWIN · 提前 12 個月
          </text>
          <text x="784" y="234" fill={THEME.textPrimary} fontSize="20" fontWeight="800" fontFamily="Segoe UI, sans-serif">
            在替身上寫好所有軟體與開機碼
          </text>

          <polyline points="1095,825 1235,825 1350,695" fill="none" stroke={THEME.emerald} strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="1350" cy="695" r="8" fill={THEME.emerald} />
          <rect x="760" y="772" width="340" height="92" rx="14" fill="rgba(11, 18, 34, 0.94)" stroke={THEME.emerald} strokeWidth="2" />
          <text x="784" y="806" fill={THEME.emerald} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
            DAY 1 SILICON · 實體晶片抵達
          </text>
          <text x="784" y="838" fill={THEME.textPrimary} fontSize="20" fontWeight="800" fontFamily="Segoe UI, sans-serif">
            通電數小時內直接完成開機驗證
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
              THE ANSWER · 半導體關鍵幕後推手
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, color: THEME.textSecondary, lineHeight: 1.35 }}>
              靠的正是業界非常重要、卻常被大眾忽略的角色：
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
            <div style={{ marginTop: 8, fontSize: 48, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.1 }}>
              Pre-Silicon Engineer
            </div>
            <div style={{ marginTop: 10, fontSize: 32, fontWeight: 800, color: THEME.emerald }}>
              矽前平台工程師
            </div>
            <div style={{ marginTop: 14, fontSize: 19, color: THEME.textSecondary, lineHeight: 1.45 }}>
              在實體晶片還沒問世前，打造晶片替身並讓軟硬體提前整合就緒。
            </div>
          </div>
        </div>
      </SubShot>
    </div>
  );
};

const PIPELINE_STAGES = [
  { num: "01", titleZh: "架構師定規格", titleEn: "System Architect", out: "Block Spec", start: 12.8, end: 15.1 },
  { num: "02", titleZh: "RTL 硬體設計", titleEn: "RTL Designer", out: "Verilog / SV", start: 15.1, end: 17.2 },
  { num: "03", titleZh: "DV 功能驗證", titleEn: "DV Engineer", out: "Sign-Off Cov", start: 17.2, end: 19.1 },
  { num: "04", titleZh: "後端佈局與流片", titleEn: "Physical & Foundry", out: "GDSII ──► Wafer", start: 19.1, end: 22.3 },
  { num: "05", titleZh: "矽後通電測試", titleEn: "Post-Silicon Lab", out: "Bring-Up & Mass", start: 22.3, end: 26.8 },
];

const MISSIONS = [
  {
    num: "01",
    titleZh: "替設計中晶片打造「替身」",
    titleEn: "Build Working Chip Doubles",
    desc: "在實體晶片誕生前，先搭建虛擬平台、模擬器與 FPGA 原型代表未來晶片。",
    cueSec: 27.0,
    color: THEME.cyan,
  },
  {
    num: "02",
    titleZh: "軟體與韌體提前一年開發",
    titleEn: "Unblock SW 1 Year Early",
    desc: "讓韌體、驅動程式與 Linux / RTOS 團隊不用乾等硬體完工，提前寫程式除錯。",
    cueSec: 36.5,
    color: THEME.cobalt,
  },
  {
    num: "03",
    titleZh: "投片前全系統壓力體檢",
    titleEn: "Pre-Tape-Out System Stress Test",
    desc: "在送去晶圓廠流片前，搶先驗證記憶體頻寬、匯流排互動與跨軟硬體瓶頸。",
    cueSec: 43.0,
    color: THEME.emerald,
  },
];

export const Ch01S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;
  const nowSec = frame / fps;

  const s2aHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s2aBracket = spring({ frame: Math.max(0, frame - secToFrame(6.0)), fps, config: { damping: 16, stiffness: 115 } });
  const s2bParallel = spring({ frame: Math.max(0, frame - secToFrame(26.9)), fps, config: { damping: 16, stiffness: 115 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 2A: End-to-End 5-Stage Sequential Chip Pipeline (0.0s - 26.8s) */}
      <SubShot startSec={0} endSec={26.8} sceneDurationInFrames={dur}>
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
          <BilingualHeader
            eyebrow="END-TO-END SILICON LIFECYCLE · 晶片生產線分工"
            titleEn="Inside Chip Development: Where Do We Fit?"
            titleZh="從規格書到實體晶片：各路工程師的接力賽"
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
              BEFORE SILICON EXISTS (實體晶片誕生前)
            </span>
            <span style={{ fontSize: 22, fontWeight: 800, color: THEME.textPrimary }}>
              Pre-Silicon Engineer 站在這條接力賽的哪個位置？
            </span>
          </div>

          {/* 5 Sequential Stage Cards + Tape-Out Barrier */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 34px 1fr", gap: 14, alignItems: "stretch" }}>
            {PIPELINE_STAGES.map((st, idx) => {
              const introMode = nowSec < 12.8;
              const isRtlIntroHighlight = introMode && nowSec >= 0.8 && nowSec < 3.4 && idx === 1;
              const isFoundryIntroHighlight = introMode && nowSec >= 3.4 && nowSec < 5.6 && idx === 3;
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
                    <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>{st.titleZh}</div>
                    <div style={{ marginTop: 4, fontSize: 16, fontWeight: 700, color: isActive ? THEME.cyan : THEME.textSecondary }}>{st.titleEn}</div>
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

      {/* Shot 2B: Pre-Silicon Engineer Parallel Bridge Track + 3 Missions (26.8s - 47.73s) */}
      <SubShot startSec={26.8} endSec={47.73} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch01_s02_shot2.png"
          durationInFrames={secToFrame(22)}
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
                PARALLEL PRE-TAPE-OUT TRACK · 站在實體晶片誕生之前平行切入
              </div>
              <div style={{ marginTop: 4, fontSize: 30, fontWeight: 800, color: THEME.textPrimary }}>
                Pre-Silicon Engineer ── 矽前平台工程師三大任務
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
              HW Blueprint ◄── Twin ──► SW Stack
            </div>
          </div>

          {/* 3 Mission Cards popping in & spotlighted one by one on exact cues */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {MISSIONS.map((m, idx) => {
              const s = spring({ frame: Math.max(0, frame - secToFrame(m.cueSec)), fps, config: { damping: 16, stiffness: 120 } });
              const nextCue = MISSIONS[idx + 1]?.cueSec ?? 48;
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
                    MISSION {m.num} · {m.titleEn.toUpperCase()}
                  </div>
                  <div style={{ marginTop: 6, fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>{m.titleZh}</div>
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

  // Shot 3A cues (0.0s - 31.6s)
  const s3aHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s3aBadge = spring({ frame: Math.max(0, frame - secToFrame(10.2)), fps, config: { damping: 16, stiffness: 120 } });
  const s3aBug1 = spring({ frame: Math.max(0, frame - secToFrame(20.8)), fps, config: { damping: 16, stiffness: 125 } });
  const s3aBug2 = spring({ frame: Math.max(0, frame - secToFrame(22.2)), fps, config: { damping: 16, stiffness: 125 } });
  const s3aBug3 = spring({ frame: Math.max(0, frame - secToFrame(23.5)), fps, config: { damping: 16, stiffness: 125 } });
  const s3aFix = spring({ frame: Math.max(0, frame - secToFrame(27.0)), fps, config: { damping: 15, stiffness: 120 } });

  const isPatched = nowSec >= 27.0;
  const bootCounter = Math.min(2000, Math.floor(interpolate(frame, [secToFrame(23.2), secToFrame(25.2)], [1992, 2000], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  })));

  // Shot 3B cues (31.6s - 45.43s)
  const s3bBadge = spring({ frame: Math.max(0, frame - secToFrame(31.7)), fps, config: { damping: 16, stiffness: 120 } });
  const s3bCost = spring({ frame: Math.max(0, frame - secToFrame(36.5)), fps, config: { damping: 16, stiffness: 120 } });
  const s3bDelay = spring({ frame: Math.max(0, frame - secToFrame(40.9)), fps, config: { damping: 16, stiffness: 120 } });
  const s3bRuler = interpolate(frame, [secToFrame(36.5), secToFrame(43.2)], [0.18, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 3A: Pre-Tape-Out Bug Catch + Live Animated SoC Fault-Interception SVG (0.0s - 31.6s) */}
      <SubShot startSec={0} endSec={31.6} sceneDurationInFrames={dur}>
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
          <BilingualHeader
            eyebrow="SEMICONDUCTOR ECONOMICS · 殘酷的半導體經濟帳"
            eyebrowColor={THEME.cyan}
            titleEn="Pre-Tape-Out Fix: Days & Dollars"
            titleZh="投片前抓到軟硬體問題：改幾行程式就能解"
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
                BEFORE TAPE-OUT · 尚未送晶圓廠流片前攔截
              </div>

              {[
                { label: "記憶體溢位 · Memory Overflow", s: s3aBug1, col: THEME.amber },
                { label: "匯流排死鎖 · Bus Deadlock", s: s3aBug2, col: THEME.red },
                { label: "兩千次開關機罕見黑畫面 · 1-in-2,000 Black Screen", s: s3aBug3, col: THEME.red },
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
                  fontSize: 22,
                  fontWeight: 800,
                  color: "#D1FAE5",
                }}
              >
                修正成本：只須修改幾行程式碼 ＋ 幾天重新驗證即可解決 ($)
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

                {/* Memory Controller (Fault 1: 20.8s) */}
                {(() => {
                  const active1 = nowSec >= 20.8;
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

                {/* Shared AXI Bus Interconnect (Fault 2: 22.2s) */}
                {(() => {
                  const active2 = nowSec >= 22.2;
                  const c = isPatched ? THEME.emerald : active2 ? THEME.red : THEME.cyan;
                  return (
                    <g>
                      <line x1="170" y1="210" x2="170" y2="258" stroke={c} strokeWidth="3" />
                      <line x1="605" y1="210" x2="605" y2="258" stroke={c} strokeWidth="3" />
                      <rect x="65" y="258" width="650" height="68" rx="12" fill={active2 && !isPatched ? "rgba(127,29,29,0.6)" : "rgba(15,23,42,0.96)"} stroke={c} strokeWidth={active2 ? 3 : 2} />
                      <text x="390" y="298" textAnchor="middle" fill={active2 && !isPatched ? "#FECACA" : THEME.textPrimary} fontSize="20" fontWeight="800" fontFamily="Cascadia Code, monospace">
                        {isPatched ? "AXI BUS INTERCONNECT ── ✓ DEADLOCK RESOLVED" : active2 ? "AXI BUS INTERCONNECT ── ! BUS DEADLOCK DETECTED" : "SHARED AXI BUS INTERCONNECT"}
                      </text>
                    </g>
                  );
                })()}

                {/* Power-Cycle & Display Block (Fault 3: 23.5s) */}
                {(() => {
                  const active3 = nowSec >= 23.5;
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
                          ? "CYCLE #2000 ── ✓ PASS (GLITCH FIXED BEFORE TAPE-OUT)"
                          : active3
                          ? `REBOOT CYCLE #${bootCounter} / 2000 ── ! RARE BLACK SCREEN`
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

      {/* Shot 3B: Post-Silicon Mask Respin Disaster (31.6s - 45.43s) */}
      <SubShot startSec={31.6} endSec={45.43} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch01_s03.png"
          durationInFrames={secToFrame(15)}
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
                AFTER TAPE-OUT · 等到實體晶片做出來才發現缺陷
              </div>
              <h1 style={{ margin: 0, fontSize: 48, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.15 }}>
                Post-Silicon Mask Respin
              </h1>
              <div style={{ marginTop: 6, fontSize: 30, fontWeight: 800, color: THEME.red }}>
                代價是數千萬美元光罩重開，與好幾個月的延誤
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
                數千萬美元 · $10M+ USD 光罩重開成本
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
                產品上市直接延誤 3～6 個月，錯失市場窗口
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
              <span style={{ color: THEME.emerald }}>矽前修正 PRE-SILICON：幾天 ($)</span>
              <span style={{ color: THEME.cyan }}>模擬驗證 EMULATION：數週 ($$)</span>
              <span style={{ color: THEME.red }}>矽後光罩重開 MASK RESPIN：數月 ＋ $10M+ ($$$$$)</span>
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
