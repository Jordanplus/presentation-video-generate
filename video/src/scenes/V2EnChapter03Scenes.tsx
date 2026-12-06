import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { EnglishHeader, secToFrame, SubShot } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch03S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  // Shot A: Traditional Serial Bottleneck (0.0s - 13.75s)
  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Serial = spring({ frame: Math.max(0, frame - secToFrame(7.2)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Blocked = spring({ frame: Math.max(0, frame - secToFrame(9.2)), fps, config: { damping: 16, stiffness: 120 } });

  // Shot B: AI-Driven Parallel Launch at Virtual Platform Stage (13.75s - 28.30s)
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(13.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Inputs = spring({ frame: Math.max(0, frame - secToFrame(14.5)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Ignite = spring({ frame: Math.max(0, frame - secToFrame(18.5)), fps, config: { damping: 15, stiffness: 115 } });
  const s2Outputs = spring({ frame: Math.max(0, frame - secToFrame(22.1)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Traditional Serial Relay Bottleneck */}
      <SubShot startSec={0} endSec={13.75} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "108px 68px 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <EnglishHeader
            eyebrow="AI BREAKTHROUGH START"
            eyebrowColor={THEME.amber}
            titleEn="Traditional Flow: Serial Waiting Relay"
            subtitleEn="Shifting specs and unfrozen RTL keep software teams blocked"
            align="center"
            opacity={s1Header}
          />

          <div
            style={{
              opacity: s1Serial,
              backgroundColor: "rgba(30, 20, 28, 0.90)",
              border: `2px solid ${THEME.borderRed}`,
              borderRadius: 20,
              padding: "30px 34px",
              display: "flex",
              flexDirection: "column",
              gap: 22,
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.red }}>
              SERIAL WATERFALL TIMELINE · LONG HARDWARE DEPENDENCIES
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 40px 1fr 40px 1fr 40px 1.2fr", gap: 10, alignItems: "center" }}>
              {[
                { label: "Specs Keep Shifting\nUnsettled Spec", c: THEME.amber },
                null,
                { label: "RTL Still Unfrozen\nDesign In Flux", c: THEME.amber },
                null,
                { label: "Wait for FPGA / Chip\nHW Not Ready", c: THEME.textMuted },
                null,
                { label: "9+ Months Idle\nSW BLOCKED", c: THEME.red, blocked: true },
              ].map((b, i) =>
                b === null ? (
                  <div key={i} style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 22, color: THEME.red, fontWeight: 800 }}>
                    --&gt;
                  </div>
                ) : (
                  <div
                    key={b.label}
                    style={{
                      opacity: b.blocked ? s1Blocked : 1,
                      padding: "22px 16px",
                      borderRadius: 14,
                      backgroundColor: b.blocked ? "rgba(127, 29, 29, 0.55)" : "rgba(15, 23, 42, 0.92)",
                      border: `2px solid ${b.c}`,
                      textAlign: "center",
                      whiteSpace: "pre-line",
                      fontSize: 20,
                      fontWeight: 800,
                      color: b.blocked ? "#FECACA" : THEME.textPrimary,
                      lineHeight: 1.4,
                    }}
                  >
                    {b.label}
                  </div>
                )
              )}
            </div>
          </div>

          <div style={{ opacity: s1Blocked, textAlign: "center", fontSize: 22, fontWeight: 700, color: THEME.textSecondary }}>
            Until physical hardware or frozen RTL arrives, software and firmware development stay locked out.
          </div>
        </div>
      </SubShot>

      {/* Shot B: AI-Driven Parallel Launch at Virtual Platform Stage */}
      <SubShot startSec={13.75} endSec={28.3} sceneDurationInFrames={dur}>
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
            eyebrow="AI-DRIVEN PARALLEL LAUNCH · VIRTUAL PLATFORM IGNITION"
            eyebrowColor={THEME.cyan}
            titleEn="Start at Pre-Silicon: Parallel Generation"
            subtitleEn="One structured specification ignites four foundational artifacts simultaneously"
            align="center"
            opacity={s2Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "0.95fr 180px 1.25fr", gap: 18, alignItems: "center" }}>
            {/* Left Inputs */}
            <div style={{ opacity: s2Inputs, display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                { title: "Concept Block Diagram", tag: "ARCHITECTURE BLOCKS" },
                { title: "System Specification", tag: "FUNCTIONAL SPEC" },
                { title: "Memory & Register Map", tag: "ADDRESS & CSR MAP" },
              ].map((inp) => (
                <div
                  key={inp.title}
                  style={{
                    padding: "18px 22px",
                    borderRadius: 14,
                    backgroundColor: "rgba(15, 23, 42, 0.94)",
                    border: `1.5px solid ${THEME.cyan}`,
                  }}
                >
                  <div style={{ fontSize: 22, fontWeight: 800, color: THEME.textPrimary }}>{inp.title}</div>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.cyan, marginTop: 3 }}>{inp.tag}</div>
                </div>
              ))}
            </div>

            {/* Center Ignition Engine */}
            <div style={{ opacity: s2Ignite, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  padding: "24px 16px",
                  borderRadius: 18,
                  backgroundColor: "rgba(8, 51, 68, 0.92)",
                  border: `2.5px solid ${THEME.cyan}`,
                  boxShadow: "0 0 28px rgba(34,211,238,0.28)",
                }}
              >
                <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan }}>LLM + VP ENGINE</div>
                <div style={{ marginTop: 6, fontSize: 22, fontWeight: 800, color: THEME.textPrimary }}>VP Ignition</div>
                <div style={{ marginTop: 4, fontFamily: THEME.fontMono, fontSize: 13, color: THEME.emerald }}>PARALLEL BRANCH</div>
              </div>
            </div>

            {/* Right 4 Synchronized Artifacts */}
            <div style={{ opacity: s2Outputs, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {[
                { num: "01", title: "SystemC Virtual Platform", sub: "Executable VP", col: THEME.cyan },
                { num: "02", title: "Golden Reference Model", sub: "Golden Ref Model", col: THEME.cobalt },
                { num: "03", title: "Firmware & Bootloader", sub: "Early Bare-Metal FW", col: THEME.indigo },
                { num: "04", title: "OS Drivers & HAL", sub: "Linux / RTOS HAL", col: THEME.emerald },
              ].map((out) => (
                <div
                  key={out.num}
                  style={{
                    padding: "20px 18px",
                    borderRadius: 14,
                    backgroundColor: "rgba(11, 18, 34, 0.94)",
                    border: `2px solid ${out.col}`,
                  }}
                >
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: out.col }}>ARTIFACT {out.num}</div>
                  <div style={{ marginTop: 6, fontSize: 21, fontWeight: 800, color: THEME.textPrimary }}>{out.title}</div>
                  <div style={{ marginTop: 4, fontFamily: THEME.fontMono, fontSize: 13, color: THEME.textSecondary }}>{out.sub}</div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              opacity: s2Outputs,
              padding: "14px 24px",
              borderRadius: 14,
              backgroundColor: "rgba(6, 78, 59, 0.45)",
              border: `1.5px solid ${THEME.emerald}`,
              textAlign: "center",
              fontSize: 20,
              fontWeight: 800,
              color: "#D1FAE5",
            }}
          >
            From one structured specification — software and virtual silicon launch together in Month 1!
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch03S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;
  const nowSec = frame / fps;

  // Shot A: Prose Spec -> Machine-Readable Contract (0.0s - 14.05s)
  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Step1 = spring({ frame: Math.max(0, frame - secToFrame(4.2)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Step2 = spring({ frame: Math.max(0, frame - secToFrame(9.1)), fps, config: { damping: 16, stiffness: 120 } });

  // Shot B: 1 Contract -> 4 Outputs + Weekly Re-Sync Pulse (14.05s - 38.83s)
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(14.2)), fps, config: { damping: 18, stiffness: 115 } });
  const s2C1 = spring({ frame: Math.max(0, frame - secToFrame(22.1)), fps, config: { damping: 16, stiffness: 125 } });
  const s2C2 = spring({ frame: Math.max(0, frame - secToFrame(24.8)), fps, config: { damping: 16, stiffness: 125 } });
  const s2C3 = spring({ frame: Math.max(0, frame - secToFrame(27.1)), fps, config: { damping: 16, stiffness: 125 } });
  const s2C4 = spring({ frame: Math.max(0, frame - secToFrame(29.3)), fps, config: { damping: 16, stiffness: 125 } });
  const isResynced = nowSec >= 33.3;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Prose Spec -> Machine-Readable Contract (0.0s - 14.05s) */}
      <SubShot startSec={0} endSec={14.05} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "108px 68px 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <EnglishHeader
            eyebrow="TAMING SPEC CHURN · CURING SPECIFICATION DRIFT"
            eyebrowColor={THEME.cyan}
            titleEn="Prose Spec -> Machine-Readable Contract"
            subtitleEn="Convert ambiguous human prose into an executable hardware contract"
            align="center"
            opacity={s1Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 1.2fr", gap: 18, alignItems: "center" }}>
            <div style={{ opacity: s1Step1, padding: "32px 26px", borderRadius: 18, backgroundColor: "rgba(30, 41, 59, 0.72)", border: `2px solid ${THEME.amber}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>RAW INPUT</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>Prose Specifications</div>
              <div style={{ marginTop: 10, fontSize: 18, color: THEME.textSecondary, lineHeight: 1.45 }}>
                Word / PDF / Architecture Docs — human-readable prose that drifts out of sync as specs evolve weekly.
              </div>
            </div>

            <div style={{ opacity: s1Step1, textAlign: "center", fontFamily: THEME.fontMono, fontSize: 28, fontWeight: 800, color: THEME.cyan }}>
              --&gt;
            </div>

            <div style={{ opacity: s1Step2, padding: "28px 28px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2.5px solid ${THEME.cyan}`, display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>SINGLE SOURCE OF TRUTH CONTRACT</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>Machine-Readable Contract</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 6 }}>
                <div style={{ padding: "12px 14px", borderRadius: 10, backgroundColor: "rgba(11,18,34,0.88)", border: `1px solid ${THEME.cyan}` }}>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.cyan }}>Bus Topology</div>
                  <div style={{ fontSize: 15, color: THEME.textSecondary, marginTop: 4 }}>Interconnect &amp; memory map layout</div>
                </div>
                <div style={{ padding: "12px 14px", borderRadius: 10, backgroundColor: "rgba(11,18,34,0.88)", border: `1px solid ${THEME.emerald}` }}>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald }}>IP-XACT &amp; SystemRDL</div>
                  <div style={{ fontSize: 15, color: THEME.textSecondary, marginTop: 4 }}>Exact register offsets &amp; bitfields</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ opacity: s1Step2, textAlign: "center", fontSize: 20, fontWeight: 700, color: THEME.cyan }}>
            With a Single Source of Truth in place, one update drives every downstream target.
          </div>
        </div>
      </SubShot>

      {/* Shot B: 1 Contract -> 4 Outputs + Weekly Re-Sync Pulse (14.05s - 38.83s) */}
      <SubShot startSec={14.05} endSec={38.83} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "104px 64px 154px 64px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <EnglishHeader
            eyebrow="ONE CONTRACT · FOUR SYNCHRONIZED OUTPUTS"
            eyebrowColor={isResynced ? THEME.emerald : THEME.cyan}
            titleEn="One Contract Drives All Four Codebases"
            subtitleEn={
              isResynced
                ? "Even when specs evolve weekly, updating the contract keeps all four codebases locked in sync"
                : "LLM orchestration generates and updates four synchronized outputs together"
            }
            align="center"
            opacity={s2Header}
          />

          {/* Top Contract Hub */}
          <div
            style={{
              alignSelf: "center",
              padding: "14px 36px",
              borderRadius: 999,
              backgroundColor: isResynced ? "rgba(6, 78, 59, 0.72)" : "rgba(8, 51, 68, 0.90)",
              border: `2px solid ${isResynced ? THEME.emerald : THEME.cyan}`,
              fontFamily: THEME.fontMono,
              fontSize: 17,
              fontWeight: 800,
              color: isResynced ? "#D1FAE5" : THEME.cyan,
            }}
          >
            {isResynced ? "SPEC v1.x UPDATED --> AUTO RE-SYNC TRIGGERED ✓" : "STRUCTURED CONTRACT (SystemRDL / IP-XACT) --> LLM ORCHESTRATOR"}
          </div>

          {/* 4 Synchronized Module Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {[
              { num: "01", title: "SystemC / TLM-2.0\nVirtual Platform", sub: "Executable VP", s: s2C1, col: THEME.cyan },
              { num: "02", title: "Golden Reference\nModel", sub: "Golden Ref Model", s: s2C2, col: THEME.cobalt },
              { num: "03", title: "Bare-Metal Firmware\n& Bootloader", sub: "Early FW & Boot", s: s2C3, col: THEME.indigo },
              { num: "04", title: "OS Drivers\n& HAL", sub: "Linux / RTOS Drivers", s: s2C4, col: THEME.emerald },
            ].map((c) => (
              <div
                key={c.num}
                style={{
                  opacity: c.s,
                  transform: `translateY(${(1 - c.s) * 18}px)`,
                  padding: "22px 18px",
                  borderRadius: 16,
                  backgroundColor: "rgba(11, 18, 34, 0.94)",
                  border: `2px solid ${isResynced ? THEME.emerald : c.col}`,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  minHeight: 220,
                }}
              >
                <div>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: isResynced ? THEME.emerald : c.col }}>
                    OUTPUT {c.num}
                  </div>
                  <div style={{ marginTop: 10, fontSize: 22, fontWeight: 800, color: THEME.textPrimary, whiteSpace: "pre-line", lineHeight: 1.25 }}>
                    {c.title}
                  </div>
                  <div style={{ marginTop: 6, fontFamily: THEME.fontMono, fontSize: 13, color: THEME.textSecondary }}>{c.sub}</div>
                </div>
                <div
                  style={{
                    padding: "8px 10px",
                    borderRadius: 8,
                    backgroundColor: isResynced ? "rgba(16,185,129,0.18)" : "rgba(30,41,59,0.7)",
                    fontFamily: THEME.fontMono,
                    fontSize: 13,
                    fontWeight: 800,
                    color: isResynced ? THEME.emerald : c.col,
                  }}
                >
                  {isResynced ? "IN SYNC WITH SPEC ✓" : "AUTO-GENERATED"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch03S03Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  // Shot A: Zero RTL + Booting Real RTOS/Linux in Weeks (0.0s - 16.8s)
  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1ZeroRtl = spring({ frame: Math.max(0, frame - secToFrame(4.2)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Term = spring({ frame: Math.max(0, frame - secToFrame(7.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Line1 = spring({ frame: Math.max(0, frame - secToFrame(7.4)), fps, config: { damping: 16, stiffness: 125 } });
  const s1Line2 = spring({ frame: Math.max(0, frame - secToFrame(10.5)), fps, config: { damping: 16, stiffness: 125 } });
  const s1Line3 = spring({ frame: Math.max(0, frame - secToFrame(14.0)), fps, config: { damping: 16, stiffness: 125 } });

  // Shot B: Month-1 Active SW & Algo Development (16.8s - 31.50s)
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(16.9)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Cards = spring({ frame: Math.max(0, frame - secToFrame(21.3)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch03_s03.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.78) 52%, rgba(11,16,32,0.28) 100%)"
      />

      {/* Shot A */}
      <SubShot startSec={0} endSec={16.8} sceneDurationInFrames={dur}>
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            height: "100%",
            padding: "108px 68px 154px 68px",
            boxSizing: "border-box",
            display: "grid",
            gridTemplateColumns: "0.95fr 1.05fr",
            gap: 36,
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <EnglishHeader
              eyebrow="BEFORE FIRST RTL LINE"
              eyebrowColor={THEME.cyan}
              titleEn="Booting Real OS Before RTL Exists"
              subtitleEn="Real RTOS and full Linux boot to a shell in just weeks"
              opacity={s1Header}
            />

            <div
              style={{
                opacity: s1ZeroRtl,
                padding: "20px 24px",
                borderRadius: 16,
                backgroundColor: "rgba(15, 23, 42, 0.94)",
                border: `2px solid ${THEME.amber}`,
              }}
            >
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>HARDWARE RTL REPOSITORY</div>
              <div style={{ marginTop: 6, fontFamily: THEME.fontMono, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>
                0 Lines of SoC RTL Written Yet
              </div>
              <div style={{ marginTop: 6, fontSize: 17, color: THEME.textSecondary }}>
                Running full-speed on the AI-constructed SystemC / TLM-2.0 virtual platform
              </div>
            </div>
          </div>

          <div
            style={{
              opacity: s1Term,
              backgroundColor: "rgba(6, 12, 24, 0.95)",
              border: `2px solid ${THEME.emerald}`,
              borderRadius: 18,
              padding: "24px 26px",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald, borderBottom: "1px solid rgba(148,163,184,0.2)", paddingBottom: 10 }}>
              VIRTUAL PLATFORM CONSOLE · BOOT IN WEEKS
            </div>

            {[
              { tag: "[WEEK 2]", txt: "Real RTOS & OpenSBI Booted", s: s1Line1, c: THEME.cyan },
              { tag: "[WEEK 3]", txt: "Full Linux Kernel -> Interactive Shell", s: s1Line2, c: THEME.cobalt },
              { tag: "[WEEK 4]", txt: "Executing Exact Target App Binaries", s: s1Line3, c: THEME.emerald },
            ].map((l) => (
              <div
                key={l.tag}
                style={{
                  opacity: l.s,
                  padding: "14px 16px",
                  borderRadius: 10,
                  backgroundColor: "rgba(15, 23, 42, 0.92)",
                  borderLeft: `4px solid ${l.c}`,
                }}
              >
                <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: l.c }}>{l.tag}</div>
                <div style={{ marginTop: 4, fontSize: 20, fontWeight: 800, color: THEME.textPrimary }}>{l.txt}</div>
              </div>
            ))}
          </div>
        </div>
      </SubShot>

      {/* Shot B: Month-1 Active SW Development */}
      <SubShot startSec={16.8} endSec={31.5} sceneDurationInFrames={dur}>
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            height: "100%",
            padding: "110px 68px 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <EnglishHeader
            eyebrow="ZERO IDLE WAIT · NO 6-MONTH DELAY"
            eyebrowColor={THEME.emerald}
            titleEn="Month 1: Active SW Tuning on Virtual Silicon"
            subtitleEn="Software and algorithm engineers exercise the full stack from Month 1"
            opacity={s2Header}
          />

          <div style={{ opacity: s2Cards, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {[
              {
                tag: "DRIVER & FIRMWARE DEBUG",
                title: "Debug on Virtual Silicon",
                desc: "Fix interrupt, register, and boot sequence issues without waiting half a year for physical boards.",
                col: THEME.cyan,
              },
              {
                tag: "WORKLOAD & KERNEL TUNING",
                title: "Tune Workloads Early",
                desc: "Profile real application scheduling to uncover memory latency and cache hotspots in Month 1.",
                col: THEME.cobalt,
              },
              {
                tag: "FULL-STACK EXECUTION",
                title: "Living Virtual Chip",
                desc: "Run target application binaries quarters ahead of silicon to drive empirical architecture decisions.",
                col: THEME.emerald,
              },
            ].map((card) => (
              <div
                key={card.tag}
                style={{
                  padding: "24px 22px",
                  borderRadius: 16,
                  backgroundColor: "rgba(11, 18, 34, 0.94)",
                  border: `2px solid ${card.col}`,
                }}
              >
                <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: card.col }}>{card.tag}</div>
                <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>{card.title}</div>
                <div style={{ marginTop: 10, fontSize: 17, lineHeight: 1.45, color: THEME.textSecondary }}>{card.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch03S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  // Shot A: Iron Rule vs Whiteboard Guessing (0.0s - 16.7s)
  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Guess1 = spring({ frame: Math.max(0, frame - secToFrame(8.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Guess2 = spring({ frame: Math.max(0, frame - secToFrame(14.1)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Strike = interpolate(frame, [secToFrame(15.2), secToFrame(16.4)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Shot B: Traffic-Driven Architecture DSE Gauges (16.7s - 37.80s)
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(16.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Flow = spring({ frame: Math.max(0, frame - secToFrame(18.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Meters = spring({ frame: Math.max(0, frame - secToFrame(26.4)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Locked = spring({ frame: Math.max(0, frame - secToFrame(32.3)), fps, config: { damping: 15, stiffness: 120 } });
  const dseFill = interpolate(frame, [secToFrame(26.5), secToFrame(31.8)], [0.25, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: The Iron Rule vs. Whiteboard Guessing (0.0s - 16.7s) */}
      <SubShot startSec={0} endSec={16.7} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "108px 68px 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <EnglishHeader
            eyebrow="THE IRON RULE"
            eyebrowColor={THEME.cyan}
            titleEn="Real Software Is the Sole Yardstick"
            subtitleEn="Replace whiteboard guesswork with empirical workload measurement"
            align="center"
            opacity={s1Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
            <div style={{ opacity: s1Guess1, padding: "28px 28px", borderRadius: 18, backgroundColor: "rgba(30, 20, 28, 0.88)", border: `2px dashed ${THEME.amber}`, position: "relative" }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>WHITEBOARD GUESS #1</div>
              <div style={{ marginTop: 10, fontSize: 27, fontWeight: 800, color: THEME.textPrimary }}>
                &ldquo;Maybe 128 KB of SRAM is enough?&rdquo;
              </div>
              <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary }}>Unverified against real OS and application burst footprints</div>
              <div style={{ position: "absolute", left: 24, top: "48%", width: `${s1Strike * 88}%`, height: 5, backgroundColor: THEME.red, borderRadius: 3 }} />
            </div>

            <div style={{ opacity: s1Guess2, padding: "28px 28px", borderRadius: 18, backgroundColor: "rgba(30, 20, 28, 0.88)", border: `2px dashed ${THEME.amber}`, position: "relative" }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>WHITEBOARD GUESS #2</div>
              <div style={{ marginTop: 10, fontSize: 27, fontWeight: 800, color: THEME.textPrimary }}>
                &ldquo;Maybe a 64-bit bus will hold up?&rdquo;
              </div>
              <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary }}>No quantification of multi-master contention or tail latency</div>
              <div style={{ position: "absolute", left: 24, top: "48%", width: `${s1Strike * 88}%`, height: 5, backgroundColor: THEME.red, borderRadius: 3 }} />
            </div>
          </div>

          <div style={{ opacity: s1Guess1, textAlign: "center", fontSize: 20, fontWeight: 700, color: THEME.amber }}>
            Whiteboard intuition hides severe bottlenecks until real OS and AI workloads hit silicon.
          </div>
        </div>
      </SubShot>

      {/* Shot B: Traffic-Driven Architecture DSE Gauges (16.7s - 37.80s) */}
      <SubShot startSec={16.7} endSec={37.8} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "104px 68px 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <EnglishHeader
            eyebrow="TRAFFIC-DRIVEN ARCHITECTURE DSE"
            eyebrowColor={THEME.emerald}
            titleEn="Size SRAM, Buffers & DDR Bandwidth by Data"
            subtitleEn="Feed real application memory traces and DMA traffic into the virtual platform"
            align="center"
            opacity={s2Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "0.95fr 1.05fr", gap: 32, alignItems: "center" }}>
            <div style={{ opacity: s2Flow, display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ padding: "18px 22px", borderRadius: 14, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `1.5px solid ${THEME.cyan}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan }}>STEP 1 · REAL TRAFFIC</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: THEME.textPrimary, marginTop: 4 }}>App Memory Traces &amp; DMA Traffic</div>
              </div>
              <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 20, fontWeight: 800, color: THEME.cyan }}>▼</div>
              <div style={{ padding: "18px 22px", borderRadius: 14, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2px solid ${THEME.emerald}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.emerald }}>STEP 2 · AI ARCHITECTURE DSE</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: THEME.textPrimary, marginTop: 4 }}>AI-Driven Design Space Exploration</div>
              </div>
            </div>

            <div
              style={{
                opacity: s2Meters,
                backgroundColor: "rgba(11, 18, 34, 0.94)",
                border: `2px solid ${THEME.cyan}`,
                borderRadius: 18,
                padding: "22px 26px",
                display: "flex",
                flexDirection: "column",
                gap: 16,
              }}
            >
              {[
                { label: "Interconnect Contention", pct: 74, val: "128-bit AXI Balanced ✓", col: THEME.cyan },
                { label: "Buffer Watermark", pct: 68, val: "Depth 64 -> ZERO DROP ✓", col: THEME.cobalt },
                { label: "DDR Bandwidth Bottleneck", pct: 82, val: "51.2 GB/s Target Met ✓", col: THEME.emerald },
              ].map((m) => (
                <div key={m.label}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 800, marginBottom: 6 }}>
                    <span style={{ color: THEME.textPrimary }}>{m.label}</span>
                    <span style={{ fontFamily: THEME.fontMono, color: m.col }}>{m.val}</span>
                  </div>
                  <div style={{ width: "100%", height: 12, borderRadius: 999, backgroundColor: "rgba(148,163,184,0.18)", overflow: "hidden" }}>
                    <div style={{ width: `${m.pct * dseFill}%`, height: "100%", backgroundColor: m.col, borderRadius: 999 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              opacity: s2Locked,
              padding: "16px 24px",
              borderRadius: 14,
              backgroundColor: "rgba(6, 78, 59, 0.65)",
              border: `2px solid ${THEME.emerald}`,
              textAlign: "center",
              fontSize: 22,
              fontWeight: 800,
              color: "#D1FAE5",
            }}
          >
            ARCHITECTURE LOCKED BEFORE RTL — Hardware parameters finalized with empirical data!
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch03S05Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;
  const nowSec = frame / fps;

  // Shot A: Never Throwaway Code (0.0s - 9.5s)
  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1NoThrow = spring({ frame: Math.max(0, frame - secToFrame(4.3)), fps, config: { damping: 16, stiffness: 120 } });

  // Shot B: 4-Gate Golden Thread Continuity Rail (9.5s - 22.97s)
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(9.7)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Rail = interpolate(frame, [secToFrame(10.5), secToFrame(20.0)], [0.15, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const gates = [
    { name: "Virtual Platform", sub: "STAGE 01 · SYSTEMC TLM", cue: 10.2, col: THEME.cyan },
    { name: "RTL Simulation", sub: "STAGE 02 · CYCLE-ACCURATE", cue: 14.8, col: THEME.cobalt },
    { name: "Hardware Emulator", sub: "STAGE 03 · HIGH-SPEED EMU", cue: 16.9, col: THEME.indigo },
    { name: "FPGA Prototype", sub: "STAGE 04 · BOARD BRING-UP", cue: 18.6, col: THEME.emerald },
  ];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Never Throwaway Code (0.0s - 9.5s) */}
      <SubShot startSec={0} endSec={9.5} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "112px 68px 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <EnglishHeader
            eyebrow="ZERO THROWAWAY ASSETS"
            eyebrowColor={THEME.amber}
            titleEn="Your Golden Yardstick Lives Beyond VP"
            subtitleEn="Artifacts forged at the virtual platform stage endure through every milestone"
            align="center"
            opacity={s1Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18 }}>
            {[
              { title: "Golden Reference Model", tag: "GOLDEN REF MODEL" },
              { title: "Firmware Stack", tag: "EARLY BOOT & FW" },
              { title: "OS Driver Stack", tag: "DRIVERS & HAL" },
              { title: "Target App Binary", tag: "REAL WORKLOAD" },
            ].map((item) => (
              <div key={item.tag} style={{ padding: "28px 20px", borderRadius: 16, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.cyan}`, textAlign: "center" }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>{item.title}</div>
                <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 14, color: THEME.cyan }}>{item.tag}</div>
              </div>
            ))}
          </div>

          <div style={{ opacity: s1NoThrow, padding: "18px 26px", borderRadius: 14, backgroundColor: "rgba(6, 78, 59, 0.60)", border: `2px solid ${THEME.emerald}`, textAlign: "center", fontSize: 23, fontWeight: 800, color: "#D1FAE5" }}>
            NEVER THROWAWAY CODE — The same binaries and yardstick carry across every hardware stage!
          </div>
        </div>
      </SubShot>

      {/* Shot B: 4-Gate Golden Thread Continuity Rail (9.5s - 22.97s) */}
      <SubShot startSec={9.5} endSec={22.97} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "108px 68px 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <EnglishHeader
            eyebrow="SINGLE ACCEPTANCE YARDSTICK · ALL CHIP STAND-INS"
            eyebrowColor={THEME.emerald}
            titleEn="One Binary & Ref Model Across All Platforms"
            subtitleEn="Continuous verification from Day 1 to FPGA with zero specification drift"
            align="center"
            opacity={s2Header}
          />

          {/* Glowing Golden Continuity Rail */}
          <div style={{ backgroundColor: "rgba(11, 18, 34, 0.92)", border: `1.5px solid ${THEME.amber}`, borderRadius: 16, padding: "16px 26px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: "#FDE68A", marginBottom: 10 }}>
              <span>IDENTICAL REAL SOFTWARE BINARY + GOLDEN REF MODEL</span>
              <span>ZERO SPEC DRIFT</span>
            </div>
            <div style={{ width: "100%", height: 12, borderRadius: 999, backgroundColor: "rgba(148,163,184,0.18)", overflow: "hidden" }}>
              <div style={{ width: `${s2Rail * 100}%`, height: "100%", background: `linear-gradient(90deg, ${THEME.cyan}, ${THEME.amber}, ${THEME.emerald})` }} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18 }}>
            {gates.map((g) => {
              const lit = nowSec >= g.cue;
              return (
                <div
                  key={g.name}
                  style={{
                    opacity: lit ? 1 : 0.35,
                    transform: lit ? "scale(1.02)" : "scale(1)",
                    padding: "26px 18px",
                    borderRadius: 16,
                    backgroundColor: "rgba(15, 23, 42, 0.94)",
                    border: `2px solid ${lit ? g.col : THEME.borderSubtle}`,
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: g.col }}>
                    {lit ? "VERIFIED PASS ✓" : "PENDING"}
                  </div>
                  <div style={{ marginTop: 10, fontSize: 25, fontWeight: 800, color: THEME.textPrimary }}>{g.name}</div>
                  <div style={{ marginTop: 6, fontFamily: THEME.fontMono, fontSize: 13, color: THEME.textSecondary }}>{g.sub}</div>
                </div>
              );
            })}
          </div>
        </div>
      </SubShot>
    </div>
  );
};
