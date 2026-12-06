import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { EnglishHeader, secToFrame, SubShot } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch06S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Waste = spring({ frame: Math.max(0, frame - secToFrame(7.94)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(15.05)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Core = spring({ frame: Math.max(0, frame - secToFrame(16.50)), fps, config: { damping: 16, stiffness: 120 } });
  const s2AI = spring({ frame: Math.max(0, frame - secToFrame(30.54)), fps, config: { damping: 15, stiffness: 120 } });
  const covPct = interpolate(frame, [secToFrame(30.54), secToFrame(36.00)], [68, 99.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: DV >60% Effort & Redundant Testbenches (0.0s - 15.05s) */}
      <SubShot startSec={0} endSec={15.05} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="DESIGN VERIFICATION BOTTLENECK"
            eyebrowColor={THEME.amber}
            titleEn="Verification Eats >60% of SoC Schedule"
            subtitleEn="Traditional teams rebuild separate test environments at every stage"
            align="center"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Waste, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {[
              { tag: "STAGE 1", title: "Ad-Hoc System Model Tests", desc: "Written only for VP / C++, discarded once RTL arrives" },
              { tag: "STAGE 2", title: "Rebuilt RTL UVM Bench", desc: "Rewrite sequences and scoreboards from scratch" },
              { tag: "STAGE 3", title: "Separate Hardware Scripts", desc: "Maintain yet another harness for Emulator / FPGA" },
            ].map((w) => (
              <div key={w.tag} style={{ padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(30, 20, 28, 0.90)", border: `2px solid ${THEME.red}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.red }}>{w.tag} · WASTED EFFORT</div>
                <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: "#FECACA" }}>{w.title}</div>
                <div style={{ marginTop: 8, fontSize: 17, color: "#FCA5A5" }}>{w.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Unified UVM & AI Coverage Closure (15.05s - 38.27s) */}
      <SubShot startSec={15.05} endSec={38.27} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "104px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="UNIFIED UVM ARCHITECTURE"
            eyebrowColor={THEME.cyan}
            titleEn="Unified UVM + AI Coverage Closure"
            subtitleEn="Swap only a thin adapter layer from SystemC VP through FPGA"
            align="center"
            opacity={s2Header}
          />

          <div style={{ opacity: s2Core, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ padding: "20px 26px", borderRadius: 16, backgroundColor: "rgba(8, 51, 68, 0.92)", border: `2px solid ${THEME.cyan}`, textAlign: "center" }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>UNIFIED UVM CORE (REUSED 100%)</div>
              <div style={{ marginTop: 4, fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>Sequences · Scoreboards · Golden DPI-C Comparators · Coverage DB</div>
            </div>
            <div style={{ textAlign: "center", padding: "8px", borderRadius: 10, backgroundColor: "rgba(15, 23, 42, 0.9)", border: `1px dashed ${THEME.amber}`, fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: "#FDE68A" }}>
              THIN SWAPPABLE ADAPTER LAYER · CONTINUOUS EXECUTION ACROSS ALL PLATFORMS
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
              {["Pre-RTL SystemC VP", "RTL Simulation", "Emulator / FPGA"].map((t) => (
                <div key={t} style={{ padding: "16px", borderRadius: 12, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `1.5px solid ${THEME.cobalt}`, textAlign: "center", fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 800, color: THEME.textPrimary }}>
                  {t}
                </div>
              ))}
            </div>
          </div>

          <div style={{ opacity: s2AI, padding: "16px 24px", borderRadius: 14, backgroundColor: "rgba(6, 78, 59, 0.65)", border: `2px solid ${THEME.emerald}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 21, fontWeight: 800, color: "#D1FAE5" }}>AI agents triage regressions &amp; synthesize stimuli to close coverage holes</span>
            <span style={{ fontFamily: THEME.fontMono, fontSize: 20, fontWeight: 800, color: THEME.emerald }}>COVERAGE: 68% ──► {covPct.toFixed(1)}% ✓</span>
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch06S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Sub = spring({ frame: Math.max(0, frame - secToFrame(3.84)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Card = spring({ frame: Math.max(0, frame - secToFrame(8.99)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Pair = spring({ frame: Math.max(0, frame - secToFrame(16.55)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch06_s02.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.94) 0%, rgba(11,16,32,0.72) 52%, rgba(11,16,32,0.22) 100%)"
      />

      {/* Shot A: Rare 1-in-2000 Failure (0.0s - 8.99s) */}
      <SubShot startSec={0} endSec={8.99} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "120px 68px 154px 68px", width: 840, display: "flex", flexDirection: "column", gap: 22 }}>
          <EnglishHeader
            eyebrow="THE WAVEFORM NIGHTMARE"
            eyebrowColor={THEME.amber}
            titleEn="Silent Spec Violations in a Million Signals"
            subtitleEn="Rare 1-in-2000 failures rarely announce themselves with an 'X'"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Sub, padding: "22px 26px", borderRadius: 16, backgroundColor: "rgba(30, 20, 28, 0.90)", border: `1.5px solid ${THEME.amber}`, fontSize: 21, fontWeight: 700, color: "#FDE68A" }}>
            Waveform viewers catch obvious unknown states, but miss clean 0/1 transitions that silently violate protocol rules buried in the spec...
          </div>
        </div>
      </SubShot>

      {/* Shot B: Clean 0/1 Signals Violating Spec (8.99s - 23.97s) */}
      <SubShot startSec={8.99} endSec={23.97} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "120px 68px 154px 68px", width: 860, display: "flex", flexDirection: "column", gap: 22 }}>
          <EnglishHeader
            eyebrow="NEEDLE IN A MILLION SIGNALS"
            eyebrowColor={THEME.red}
            titleEn="Clean 0/1 Signals, Yet Violating the Spec"
            subtitleEn="Protocol rules and boundary conditions silently broken"
            opacity={s2Card}
          />
          <div style={{ opacity: s2Pair, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ padding: "20px 22px", borderRadius: 14, backgroundColor: "rgba(45, 14, 22, 0.94)", border: `2px solid ${THEME.red}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.red }}>NO OBVIOUS &apos;X&apos; STATE</div>
              <div style={{ marginTop: 6, fontSize: 22, fontWeight: 800, color: "#FECACA" }}>Clean 0/1 Waveforms, Silent Fault</div>
            </div>
            <div style={{ padding: "20px 22px", borderRadius: 14, backgroundColor: "rgba(45, 14, 22, 0.94)", border: `2px solid ${THEME.amber}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>MANUAL SPEC CROSS-CHECK</div>
              <div style={{ marginTop: 6, fontSize: 22, fontWeight: 800, color: "#FDE68A" }}>Days Comparing 100s of Spec Pages</div>
            </div>
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch06S03Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Cards = spring({ frame: Math.max(0, frame - secToFrame(2.50)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(7.80)), fps, config: { damping: 16, stiffness: 120 } });
  const scan2Progress = interpolate(frame, [secToFrame(9.00), secToFrame(13.20)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scan2X = interpolate(scan2Progress, [0, 1], [270, 650]);
  const caught2 = frame >= secToFrame(13.20);

  const s3Header = spring({ frame: Math.max(0, frame - secToFrame(16.43)), fps, config: { damping: 16, stiffness: 120 } });
  const scan3Progress = interpolate(frame, [secToFrame(17.50), secToFrame(22.26)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scan3X = interpolate(scan3Progress, [0, 1], [270, 1025]);
  const caught3 = frame >= secToFrame(22.26);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Extract Executable Rules Directly from Specs (0.0s - 7.80s) */}
      <SubShot startSec={0} endSec={7.80} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="SPEC-DRIVEN AI DEBUG"
            eyebrowColor={THEME.cyan}
            titleEn="Extract Executable Rules Directly from Specs"
            subtitleEn="Catch silent protocol violations without manual waveform hunting"
            align="center"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Cards, display: "grid", gridTemplateColumns: "1fr 110px 1fr 110px 1fr", gap: 14, alignItems: "center" }}>
            <div style={{ padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan }}>INPUT · SPEC DOCS</div>
              <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>Protocol &amp; Timing Specs</div>
              <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 14, color: THEME.textSecondary }}>
                AMBA AXI4 · RISC-V PLIC 1.0.0
              </div>
            </div>
            <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 28, fontWeight: 800, color: THEME.cyan }}>──►</div>
            <div style={{ padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(17, 24, 58, 0.92)", border: `2px solid ${THEME.indigo}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.indigo }}>AI SPEC EXTRACTOR</div>
              <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: "#E0E7FF" }}>Executable Rule Checkers</div>
              <div style={{ marginTop: 8, fontSize: 16, color: THEME.textSecondary }}>
                Zero manual translation of 500-page PDFs
              </div>
            </div>
            <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 28, fontWeight: 800, color: THEME.emerald }}>──►</div>
            <div style={{ padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.emerald }}>WAVEFORM SCANNER</div>
              <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: "#D1FAE5" }}>Flag Silent Faults in Seconds</div>
              <div style={{ marginTop: 8, fontSize: 16, color: "#A7F3D0" }}>
                Pinpoints the exact offending RTL line
              </div>
            </div>
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Real Case 1 — AMBA AXI4 A3.2.1 Reset Drops ARVALID Before ARREADY (7.80s - 16.43s) */}
      <SubShot startSec={7.80} endSec={16.43} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "102px 64px 154px 64px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="CASE 01 · AMBA AXI4 SPEC A3.2.1 VIOLATION (ZERO 'X' STATES)"
            eyebrowColor={caught2 ? THEME.red : THEME.cyan}
            titleEn="Reset Drops Active ARVALID Before ARREADY"
            subtitleEn={caught2 ? "AI flags AXI4 violation: reset drops active read before handshake finishes!" : "Active read collides with reset—clean 0/1 signals, yet deadlocks the bus"}
            align="center"
            opacity={s2Header}
          />

          <div style={{ backgroundColor: "rgba(11, 18, 34, 0.95)", border: `2px solid ${caught2 ? THEME.red : THEME.cyan}`, borderRadius: 18, padding: "14px 24px" }}>
            <svg width="1660" height="340" viewBox="0 0 1660 340">
              {/* Cycle Rulers */}
              {[1, 2, 3, 4].map((cyc, idx) => {
                const cx = 270 + idx * 190;
                return (
                  <g key={cyc}>
                    <line x1={cx} y1="15" x2={cx} y2="288" stroke="rgba(148,163,184,0.18)" strokeDasharray="4 4" />
                    <text x={cx + 85} y="24" textAnchor="middle" fill={THEME.textMuted} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
                      CYCLE T{cyc}
                    </text>
                  </g>
                );
              })}

              {/* Highlight Violation Window at T3 */}
              {caught2 && (
                <rect x="650" y="34" width="190" height="254" rx="8" fill="rgba(239, 68, 68, 0.14)" stroke={THEME.red} strokeWidth="2" strokeDasharray="6 4" />
              )}

              {/* Lane 1: ndmreset (0, 0, 1, 0) */}
              <text x="18" y="84" fill={THEME.amber} fontSize="18" fontWeight="800" fontFamily="Cascadia Code, monospace">
                ndmreset
              </text>
              <polyline
                points="270,92 650,92 650,54 840,54 840,92 1030,92"
                fill="none"
                stroke={THEME.amber}
                strokeWidth="3.5"
              />
              <text x="745" y="79" textAnchor="middle" fill="#FDE68A" fontSize="13" fontWeight="800" fontFamily="Cascadia Code, monospace">
                RESET PULSE
              </text>

              {/* Lane 2: ARVALID (1, 1, 0 [ILLEGAL DROP], 0) */}
              <text x="18" y="148" fill={THEME.red} fontSize="18" fontWeight="800" fontFamily="Cascadia Code, monospace">
                ARVALID
              </text>
              <polyline
                points="270,118 650,118 650,156 1030,156"
                fill="none"
                stroke={caught2 ? THEME.red : THEME.cyan}
                strokeWidth="3.5"
              />
              <text x="460" y="142" textAnchor="middle" fill={THEME.cyan} fontSize="13" fontWeight="800" fontFamily="Cascadia Code, monospace">
                VALID=1 (WAIT)
              </text>
              <text x="745" y="146" textAnchor="middle" fill="#FECACA" fontSize="13" fontWeight="800" fontFamily="Cascadia Code, monospace">
                DROPPED! (0)
              </text>

              {/* Lane 3: ARREADY (0, 0, 0, 0) */}
              <text x="18" y="212" fill={THEME.textSecondary} fontSize="18" fontWeight="800" fontFamily="Cascadia Code, monospace">
                ARREADY
              </text>
              <line x1="270" y1="220" x2="1030" y2="220" stroke={THEME.textMuted} strokeWidth="3.5" />
              <text x="460" y="210" textAnchor="middle" fill={THEME.textMuted} fontSize="13" fontWeight="800" fontFamily="Cascadia Code, monospace">
                STALLED = 0 (NO HANDSHAKE YET)
              </text>

              {/* Lane 4: RVALID (0, 0, 0, 1 [ORPHAN R BEAT HANG]) */}
              <text x="18" y="274" fill={THEME.cobalt} fontSize="18" fontWeight="800" fontFamily="Cascadia Code, monospace">
                RVALID
              </text>
              <polyline
                points="270,282 840,282 840,244 1030,244"
                fill="none"
                stroke={THEME.red}
                strokeWidth="3.5"
              />
              <text x="935" y="270" textAnchor="middle" fill="#FECACA" fontSize="13" fontWeight="800" fontFamily="Cascadia Code, monospace">
                LATE R BEAT HANG!
              </text>

              {/* AI Spec Scanner Cursor */}
              <line x1={scan2X} y1="32" x2={scan2X} y2="294" stroke={caught2 ? THEME.red : THEME.cyan} strokeWidth="4" />
              <rect x={scan2X - 115} y="298" width="230" height="28" rx="6" fill={caught2 ? THEME.red : THEME.cyan} />
              <text x={scan2X} y="317" textAnchor="middle" fill="#0B1020" fontSize="13" fontWeight="800" fontFamily="Cascadia Code, monospace">
                {caught2 ? "✗ AXI4 A3.2.1 VIOLATION" : "SCANNING AXI4 SPEC ►"}
              </text>

              {/* Right Result Panel (x=1075..1630, zero overlap) */}
              <rect x="1075" y="42" width="555" height="248" rx="16" fill={caught2 ? "rgba(69, 10, 10, 0.55)" : "rgba(15, 23, 42, 0.90)"} stroke={caught2 ? THEME.red : THEME.borderSubtle} strokeWidth="2.5" />
              <text x="1108" y="84" fill={caught2 ? "#FCA5A5" : THEME.cyan} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
                {caught2 ? "✗ SPEC VIOLATION DETECTED (ZERO 'X')" : "CHECKING EXTRACTED AXI4 RULE..."}
              </text>
              <text x="1108" y="124" fill={THEME.textPrimary} fontSize="21" fontWeight="800">
                Extracted Rule: AMBA AXI4 §A3.2.1
              </text>
              <text x="1108" y="160" fill={THEME.textSecondary} fontSize="17" fontWeight="700">
                Once ARVALID asserts, hold until ARREADY
              </text>
              <text x="1108" y="200" fill="#FECACA" fontSize="16" fontWeight="800" fontFamily="Cascadia Code, monospace">
                Fault: reset_ctrl.sv drops active transfer
              </text>
              <text x="1108" y="246" fill={THEME.emerald} fontSize="15" fontWeight="800" fontFamily="Cascadia Code, monospace">
                FIX: ISOLATE PORT &amp; DRAIN BEFORE RESET ✓
              </text>
            </svg>
          </div>
        </div>
      </SubShot>

      {/* Shot C: Real Case 2 — RISC-V PLIC 1.0.0 Threshold Overflow (16.43s - 28.77s) */}
      <SubShot startSec={16.43} endSec={28.77} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "102px 64px 154px 64px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="CASE 02 · RISC-V PLIC SPEC 1.0.0 THRESHOLD OVERFLOW (ZERO 'X' STATES)"
            eyebrowColor={caught3 ? THEME.emerald : THEME.amber}
            titleEn="3-Bit Threshold Overflow Leaks Masked Interrupts"
            subtitleEn={caught3 ? "Flagged in seconds and pinpointed to the exact offending RTL line!" : "Setting threshold to max 7 wraps to 0, letting masked interrupts fire"}
            align="center"
            opacity={s3Header}
          />

          <div style={{ backgroundColor: "rgba(11, 18, 34, 0.95)", border: `2px solid ${caught3 ? THEME.emerald : THEME.amber}`, borderRadius: 18, padding: "14px 24px" }}>
            <svg width="1660" height="340" viewBox="0 0 1660 340">
              {/* Cycle Rulers */}
              {[1, 2, 3, 4].map((cyc, idx) => {
                const cx = 270 + idx * 190;
                return (
                  <g key={cyc}>
                    <line x1={cx} y1="15" x2={cx} y2="288" stroke="rgba(148,163,184,0.18)" strokeDasharray="4 4" />
                    <text x={cx + 85} y="24" textAnchor="middle" fill={THEME.textMuted} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
                      CYCLE T{cyc}
                    </text>
                  </g>
                );
              })}

              {/* Highlight Violation Window at T4 */}
              {caught3 && (
                <rect x="840" y="34" width="190" height="254" rx="8" fill="rgba(239, 68, 68, 0.16)" stroke={THEME.red} strokeWidth="2.5" strokeDasharray="6 4" />
              )}

              {/* Lane 1: threshold[2:0] */}
              <text x="18" y="84" fill={THEME.cyan} fontSize="18" fontWeight="800" fontFamily="Cascadia Code, monospace">
                threshold[2:0]
              </text>
              <rect x="275" y="54" width="365" height="40" rx="8" fill="rgba(8,51,68,0.6)" stroke={THEME.cyan} strokeWidth="2" />
              <text x="457" y="80" textAnchor="middle" fill={THEME.textPrimary} fontSize="16" fontWeight="800" fontFamily="Cascadia Code, monospace">
                3&apos;d6 (MASK &lt;= 6)
              </text>
              <rect x="655" y="54" width="370" height="40" rx="8" fill="rgba(120,53,15,0.65)" stroke={THEME.amber} strokeWidth="2.5" />
              <text x="840" y="80" textAnchor="middle" fill="#FDE68A" fontSize="16" fontWeight="800" fontFamily="Cascadia Code, monospace">
                3&apos;d7 (MAX: MASK ALL IRQs)
              </text>

              {/* Lane 2: max_prio = threshold + 1 (3-bit wraps 7+1 -> 0!) */}
              <text x="18" y="148" fill={THEME.amber} fontSize="18" fontWeight="800" fontFamily="Cascadia Code, monospace">
                max_prio (3b)
              </text>
              <rect x="275" y="118" width="365" height="40" rx="8" fill="rgba(8,51,68,0.45)" stroke={THEME.cobalt} strokeWidth="2" />
              <text x="457" y="144" textAnchor="middle" fill={THEME.textSecondary} fontSize="16" fontWeight="800" fontFamily="Cascadia Code, monospace">
                6 + 1 = 3&apos;d7 (OK)
              </text>
              <rect x="655" y="118" width="370" height="40" rx="8" fill="rgba(127,29,29,0.65)" stroke={THEME.red} strokeWidth="2.5" />
              <text x="840" y="144" textAnchor="middle" fill="#FECACA" fontSize="16" fontWeight="800" fontFamily="Cascadia Code, monospace">
                7 + 1 = 3&apos;d0 (OVERFLOW!)
              </text>

              {/* Lane 3: src_prio[2:0] */}
              <text x="18" y="212" fill={THEME.textSecondary} fontSize="18" fontWeight="800" fontFamily="Cascadia Code, monospace">
                src_prio[2:0]
              </text>
              <rect x="275" y="182" width="750" height="40" rx="8" fill="rgba(15,23,42,0.85)" stroke={THEME.borderSubtle} strokeWidth="2" />
              <text x="650" y="208" textAnchor="middle" fill={THEME.textSecondary} fontSize="16" fontWeight="800" fontFamily="Cascadia Code, monospace">
                3&apos;d0 (SPEC: PRIORITY 0 MUST NEVER INTERRUPT)
              </text>

              {/* Lane 4: irq_o (0, 0, 0, 1 [ILLEGAL!]) */}
              <text x="18" y="274" fill={THEME.red} fontSize="18" fontWeight="800" fontFamily="Cascadia Code, monospace">
                irq_o (MEIP)
              </text>
              <polyline
                points="270,282 840,282 840,244 1030,244"
                fill="none"
                stroke={caught3 ? THEME.red : THEME.cyan}
                strokeWidth="3.5"
              />
              <text x="555" y="270" textAnchor="middle" fill={THEME.emerald} fontSize="13" fontWeight="800" fontFamily="Cascadia Code, monospace">
                irq_o = 0 (MASKED)
              </text>
              <text x="935" y="270" textAnchor="middle" fill="#FECACA" fontSize="13" fontWeight="800" fontFamily="Cascadia Code, monospace">
                irq_o = 1 LEAKED!
              </text>

              {/* AI Spec Scanner Cursor */}
              <line x1={scan3X} y1="32" x2={scan3X} y2="294" stroke={caught3 ? THEME.emerald : THEME.cyan} strokeWidth="4" />
              <rect x={scan3X - 115} y="298" width="230" height="28" rx="6" fill={caught3 ? THEME.emerald : THEME.cyan} />
              <text x={scan3X} y="317" textAnchor="middle" fill="#0B1020" fontSize="13" fontWeight="800" fontFamily="Cascadia Code, monospace">
                {caught3 ? "✓ RTL LINE PINPOINTED" : "CHECKING PLIC SPEC ►"}
              </text>

              {/* Right Result Panel (x=1075..1630, zero overlap) */}
              <rect x="1075" y="42" width="555" height="248" rx="16" fill={caught3 ? "rgba(6, 78, 59, 0.52)" : "rgba(15, 23, 42, 0.90)"} stroke={caught3 ? THEME.emerald : THEME.borderSubtle} strokeWidth="2.5" />
              <text x="1108" y="84" fill={THEME.emerald} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
                {caught3 ? "✓ SPEC VIOLATION CAUGHT (ZERO 'X')" : "SCANNING AGAINST PLIC 1.0.0..."}
              </text>
              <text x="1108" y="124" fill={THEME.textPrimary} fontSize="20" fontWeight="800" fontFamily="Cascadia Code, monospace">
                Offending RTL: rv_plic_target.sv : Line 84
              </text>
              <text x="1108" y="162" fill="#A7F3D0" fontSize="17" fontWeight="700">
                PLIC 1.0.0: mask all IRQs with prio &lt;= threshold
              </text>
              <text x="1108" y="198" fill="#FDE68A" fontSize="16" fontWeight="700" fontFamily="Cascadia Code, monospace">
                Bug: max_prio = threshold + 1 wraps 7 -&gt; 0
              </text>
              <text x="1108" y="246" fill={THEME.cyan} fontSize="15" fontWeight="800" fontFamily="Cascadia Code, monospace">
                SPEC-EXTRACTED CHECKER CAUGHT IN SECONDS ✓
              </text>
            </svg>
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch06S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Prob = spring({ frame: Math.max(0, frame - secToFrame(6.76)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(11.36)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Pin = spring({ frame: Math.max(0, frame - secToFrame(19.54)), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Driver Write Misses Interrupt (0.0s - 11.36s) */}
      <SubShot startSec={0} endSec={11.36} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "110px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="VP HARDWARE-SOFTWARE CO-DEBUG"
            eyebrowColor={THEME.cyan}
            titleEn="Driver Wrote Register, Never Got Interrupt"
            subtitleEn="Is the missing interrupt a software driver bug or a hardware drop?"
            align="center"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Prob, display: "grid", gridTemplateColumns: "1fr 120px 1fr", gap: 20, alignItems: "center" }}>
            <div style={{ padding: "28px 24px", borderRadius: 18, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.cyan}`, textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>SW Driver Bug?</div>
              <div style={{ marginTop: 8, fontSize: 18, color: THEME.textSecondary }}>Forgot to clear status bit or wrote wrong mask?</div>
            </div>
            <div style={{ textAlign: "center", fontSize: 34, fontWeight: 800, color: THEME.amber }}>VS</div>
            <div style={{ padding: "28px 24px", borderRadius: 18, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.indigo}`, textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>HW Handshake Drop?</div>
              <div style={{ marginTop: 8, fontSize: 18, color: THEME.textSecondary }}>Hardware FSM dropped a cycle or IRQ stayed low?</div>
            </div>
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Unified SW + IRQ + Bus Co-Debug Timeline (11.36s - 28.63s) */}
      <SubShot startSec={11.36} endSec={28.63} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "104px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="ONE UNIFIED TIMELINE"
            eyebrowColor={THEME.emerald}
            titleEn="Correlate C Code, Interrupts & Bus Transactions"
            subtitleEn="VP Debug Platform aligns software and hardware causality"
            align="center"
            opacity={s2Header}
          />
          <div style={{ backgroundColor: "rgba(11, 18, 34, 0.95)", border: `2px solid ${THEME.cyan}`, borderRadius: 18, padding: "22px 26px", display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { tag: "SW C CODE", text: "driver_irq_enable() ──► write32(CTRL_REG, 0x01) [MASK MISSING!]", col: THEME.amber, fault: true },
              { tag: "AXI / TLM BUS", text: "AXI AWADDR=0x4000_1004 WDATA=0x0000_0001 BRESP=OKAY", col: THEME.cyan, fault: false },
              { tag: "IRQ CONTROLLER", text: "irq_line_out[3] = 0 (Masked because bit[4] was never cleared)", col: THEME.cobalt, fault: false },
            ].map((lane) => (
              <div
                key={lane.tag}
                style={{
                  padding: "16px 20px",
                  borderRadius: 12,
                  backgroundColor: lane.fault ? "rgba(120, 53, 15, 0.45)" : "rgba(15, 23, 42, 0.92)",
                  border: `1.5px solid ${lane.col}`,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: lane.col, width: 170 }}>{lane.tag}</span>
                <span style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 700, color: THEME.textPrimary, flex: 1 }}>{lane.text}</span>
              </div>
            ))}
          </div>
          <div style={{ opacity: s2Pin, padding: "16px 24px", borderRadius: 14, backgroundColor: "rgba(6, 78, 59, 0.65)", border: `2px solid ${THEME.emerald}`, textAlign: "center", fontSize: 22, fontWeight: 800, color: "#D1FAE5" }}>
            ✓ ROOT CAUSE ISOLATED IN SECONDS — Emerges immediately instead of taking days!
          </div>
        </div>
      </SubShot>
    </div>
  );
};
