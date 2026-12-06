import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { EnglishHeader, secToFrame, SubShot } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch04S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;
  const nowSec = frame / fps;

  // Shot A: SRAM Overflow Pre-RTL (0.0s - 27.4s)
  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Card = spring({ frame: Math.max(0, frame - secToFrame(13.5)), fps, config: { damping: 16, stiffness: 120 } });
  const sramPct = Math.round(
    interpolate(frame, [secToFrame(15.0), secToFrame(23.5)], [58, 104], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const isOverflow = nowSec >= 20.1;

  // Shot B: Multi-Million Respin vs Days to Fix (27.4s - 35.83s)
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(27.5)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Bad = spring({ frame: Math.max(0, frame - secToFrame(27.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Good = spring({ frame: Math.max(0, frame - secToFrame(31.2)), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch04_s01.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 52%, rgba(11,16,32,0.20) 100%)"
      />

      {/* Shot A */}
      <SubShot startSec={0} endSec={27.4} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "110px 68px 154px 68px", width: 880, display: "flex", flexDirection: "column", gap: 22 }}>
          <EnglishHeader
            eyebrow="EXAMPLE #1 · PRE-RTL RESCUE"
            eyebrowColor={isOverflow ? THEME.red : THEME.cyan}
            titleEn="Pre-RTL Rescue: On-Chip SRAM Shortfall"
            subtitleEn="Live traffic profiling exposes undersized SRAM before RTL exists"
            opacity={s1Header}
          />

          <div
            style={{
              opacity: s1Card,
              padding: "24px 28px",
              borderRadius: 18,
              backgroundColor: isOverflow ? "rgba(45, 14, 22, 0.94)" : "rgba(11, 18, 34, 0.94)",
              border: `2px solid ${isOverflow ? THEME.red : THEME.cyan}`,
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: isOverflow ? THEME.red : THEME.cyan }}>
                REAL RTOS + APP WORKLOAD ON VP
              </span>
              <span style={{ fontFamily: THEME.fontMono, fontSize: 22, fontWeight: 800, color: isOverflow ? "#FECACA" : THEME.textPrimary }}>
                SRAM: {sramPct}% {isOverflow ? "OVERFLOW !" : ""}
              </span>
            </div>

            <div style={{ width: "100%", height: 22, borderRadius: 999, backgroundColor: "rgba(148,163,184,0.18)", overflow: "hidden" }}>
              <div
                style={{
                  width: `${Math.min(100, sramPct)}%`,
                  height: "100%",
                  background: isOverflow ? `linear-gradient(90deg, ${THEME.amber}, ${THEME.red})` : THEME.cyan,
                }}
              />
            </div>

            <div style={{ fontSize: 20, fontWeight: 700, color: isOverflow ? "#FECACA" : THEME.textSecondary, lineHeight: 1.4 }}>
              {isOverflow
                ? "ALARM TRIPPED: Planned on-chip SRAM is too small for real-world execution bursts!"
                : "Booting real RTOS and target application stack on the AI-constructed virtual platform..."}
            </div>
          </div>
        </div>
      </SubShot>

      {/* Shot B: Days vs Multi-Million Respin */}
      <SubShot startSec={27.4} endSec={35.83} sceneDurationInFrames={dur}>
        <div
          style={{
            position: "relative",
            zIndex: 2,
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
            eyebrow="PRE-RTL SAVINGS · ENGINEERING IMPACT"
            eyebrowColor={THEME.emerald}
            titleEn="Caught in Days vs. Multi-Million Respin"
            subtitleEn="Rebalancing memory early eliminates catastrophic post-silicon mask respins"
            opacity={s2Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
            <div style={{ opacity: s2Bad, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(45, 14, 22, 0.94)", border: `2px solid ${THEME.red}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.red }}>IF CAUGHT POST-SILICON</div>
              <div style={{ marginTop: 8, fontSize: 29, fontWeight: 800, color: "#FECACA" }}>Multi-Million-Dollar Respin</div>
              <div style={{ marginTop: 10, fontSize: 18, color: "#FCA5A5", lineHeight: 1.45 }}>
                Physical SRAM area is already frozen in silicon, forcing an expensive mask respin at the fab.
              </div>
            </div>

            <div style={{ opacity: s2Good, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(6, 78, 59, 0.90)", border: `2.5px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald }}>CAUGHT ON PRE-RTL VP</div>
              <div style={{ marginTop: 8, fontSize: 29, fontWeight: 800, color: "#D1FAE5" }}>Fixed in Just Days ✓</div>
              <div style={{ marginTop: 10, fontSize: 18, color: "#A7F3D0", lineHeight: 1.45 }}>
                Expand SRAM capacity and rebalance bus widths early — peak occupancy drops safely to 72%.
              </div>
            </div>
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch04S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  // Shot A: Evolving 64-bit RISC-V CVA6 Core (0.0s - 21.05s)
  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Cpu = spring({ frame: Math.max(0, frame - secToFrame(5.3)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Trad = spring({ frame: Math.max(0, frame - secToFrame(14.8)), fps, config: { damping: 16, stiffness: 120 } });

  // Shot B: Dual-Platform TrustZone & Secure Boot Hardening (21.05s - 34.17s)
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(21.1)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Blocks = spring({ frame: Math.max(0, frame - secToFrame(23.6)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Evolving 64-bit RISC-V CVA6 Core (0.0s - 21.05s) */}
      <SubShot startSec={0} endSec={21.05} sceneDurationInFrames={dur}>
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
            eyebrow="EXAMPLE #2 · SHIFT-LEFT SECURITY"
            eyebrowColor={THEME.cyan}
            titleEn="Hardening an Evolving 64-bit RISC-V CPU"
            subtitleEn="Build system security architecture while the processor core is still evolving"
            align="center"
            opacity={s1Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
            <div style={{ opacity: s1Cpu, padding: "28px 26px", borderRadius: 18, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>EVOLVING CORE COMPLEX</div>
              <div style={{ marginTop: 8, fontSize: 29, fontWeight: 800, color: THEME.textPrimary }}>64-bit RISC-V CVA6 Core</div>
              <div style={{ marginTop: 10, fontSize: 18, color: THEME.textSecondary, lineHeight: 1.45 }}>
                Open or custom cores are still evolving and being hardened throughout early SoC integration.
              </div>
            </div>

            <div style={{ opacity: s1Trad, padding: "28px 26px", borderRadius: 18, backgroundColor: "rgba(30, 20, 28, 0.90)", border: `2px solid ${THEME.red}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.red }}>TRADITIONAL DELAY</div>
              <div style={{ marginTop: 8, fontSize: 29, fontWeight: 800, color: "#FECACA" }}>Wait Until CPU Freezes</div>
              <div style={{ marginTop: 10, fontSize: 18, color: "#FCA5A5", lineHeight: 1.45 }}>
                Bolting on secure boot and memory isolation late leaves little room to fix core interface flaws.
              </div>
            </div>
          </div>
        </div>
      </SubShot>

      {/* Shot B: Dual-Platform TrustZone & Secure Boot Hardening (21.05s - 34.17s) */}
      <SubShot startSec={21.05} endSec={34.17} sceneDurationInFrames={dur}>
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
            eyebrow="SHIFT-LEFT SECURITY ARCHITECTURE"
            eyebrowColor={THEME.emerald}
            titleEn="TrustZone-Grade Isolation & Secure Boot Early"
            subtitleEn="Harden the evolving CPU with real security workloads before RTL freeze"
            align="center"
            opacity={s2Header}
          />

          <div style={{ opacity: s2Blocks, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
            {[
              { tag: "UNIT 01", title: "TrustZone-Grade Isolation", sub: "Hardware Memory Isolation (PMP)", col: THEME.cyan },
              { tag: "UNIT 02", title: "Secure Boot Root of Trust", sub: "OTP + Immutable Boot ROM + Ed25519", col: THEME.cobalt },
              { tag: "UNIT 03", title: "Dual-Platform Lockstep", sub: "Golden VP <--> Verilator RTL", col: THEME.emerald },
            ].map((b) => (
              <div key={b.tag} style={{ padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${b.col}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: b.col }}>{b.tag}</div>
                <div style={{ marginTop: 10, fontSize: 25, fontWeight: 800, color: THEME.textPrimary }}>{b.title}</div>
                <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 14, color: THEME.textSecondary }}>{b.sub}</div>
              </div>
            ))}
          </div>

          <div style={{ opacity: s2Blocks, padding: "16px 24px", borderRadius: 14, backgroundColor: "rgba(6, 78, 59, 0.55)", border: `1.5px solid ${THEME.emerald}`, textAlign: "center", fontSize: 20, fontWeight: 800, color: "#D1FAE5" }}>
            Use real security workloads to harden the evolving CPU and catch privilege bugs before tape-out!
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch04S03Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Card = spring({ frame: Math.max(0, frame - secToFrame(7.7)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Card = spring({ frame: Math.max(0, frame - secToFrame(20.5)), fps, config: { damping: 16, stiffness: 120 } });
  const s3Card = spring({ frame: Math.max(0, frame - secToFrame(30.4)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Stage 1 OTP Controller (0.0s - 20.2s) */}
      <SubShot startSec={0} endSec={20.2} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="ROOT OF TRUST CHAIN (STAGE 1 OF 3) · HARDWARE-TO-FIRMWARE"
            eyebrowColor={THEME.amber}
            titleEn="Stage 1: Write-Once OTP Controller"
            subtitleEn="Irreversible 0-to-1 hardware fuse base — a real root of trust, not a toy demo"
            align="center"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Card, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {[
              { tag: "0 -> 1 ONLY FUSE", title: "Write-Once Permanent Burn", desc: "Bits transition only from 0 to 1 and cannot be erased or rolled back." },
              { tag: "NON-IDEMPOTENT SPACE", title: "Blocks Speculative Reads", desc: "Mapped in a non-idempotent region so speculative CPU reads cannot leak secrets." },
              { tag: "SB_EN + PK_HASH + LOCK", title: "Latched Hardware LOCK", desc: "Stores enable fuse and public-key hash before latching a hardware LOCK register." },
            ].map((item) => (
              <div key={item.tag} style={{ padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${THEME.amber}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>{item.tag}</div>
                <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>{item.title}</div>
                <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.45 }}>{item.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: THEME.cyan }}>
            OTP HARDWARE BASE SEALED --&gt; HANDING CONTROL TO IMMUTABLE BOOT ROM
          </div>
        </div>
      </SubShot>

      {/* Shot B: Stage 2 Boot ROM + Ed25519 (20.2s - 30.3s) */}
      <SubShot startSec={20.2} endSec={30.3} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="ROOT OF TRUST CHAIN (STAGE 2 OF 3) · CRYPTOGRAPHIC VERIFICATION"
            eyebrowColor={THEME.cyan}
            titleEn="Stage 2: Immutable Boot ROM Verification"
            subtitleEn="Constant-time key-hash checks and full Ed25519 verification before touching payload"
            align="center"
          />
          <div style={{ opacity: s2Card, display: "grid", gridTemplateColumns: "1fr 80px 1fr", gap: 16, alignItems: "center" }}>
            <div style={{ padding: "30px 26px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>STEP 2A · CONSTANT-TIME</div>
              <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>Public-Key Hash Check (PK_HASH)</div>
              <div style={{ marginTop: 8, fontSize: 17, color: THEME.textSecondary }}>
                Constant-time comparison verifies the image key matches the OTP root fingerprint.
              </div>
            </div>
            <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 26, fontWeight: 800, color: THEME.emerald }}>--&gt;</div>
            <div style={{ padding: "30px 26px", borderRadius: 18, backgroundColor: "rgba(6, 78, 59, 0.72)", border: `2px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald }}>STEP 2B · SIGNATURE VERIFY</div>
              <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: "#D1FAE5" }}>Ed25519 Signature Verification</div>
              <div style={{ marginTop: 8, fontSize: 17, color: "#A7F3D0" }}>
                Full cryptographic verification of header and payload before any execution begins.
              </div>
            </div>
          </div>
          <div style={{ height: 10 }} />
        </div>
      </SubShot>

      {/* Shot C: Stage 3 Hardware PMP L-bit Lock (30.3s - 45.83s) */}
      <SubShot startSec={30.3} endSec={45.83} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="ROOT OF TRUST CHAIN (STAGE 3 OF 3) · HARDWARE PRIVILEGE LOCK"
            eyebrowColor={THEME.emerald}
            titleEn="Stage 3: Hardware PMP Lock & TrustZone Boundary"
            subtitleEn="Lock Boot ROM to R/X-only and seal OTP completely, even against Machine Mode"
            align="center"
          />
          <div style={{ opacity: s3Card, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
            <div style={{ padding: "26px 26px", borderRadius: 18, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>PMP L-BIT = 1 (ENFORCED)</div>
              <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>Lock Boot ROM (R/X) &amp; Seal OTP</div>
              <div style={{ marginTop: 8, fontSize: 18, color: THEME.textSecondary, lineHeight: 1.45 }}>
                TrustZone-style isolation boundary prevents tampering or OTP leakage once locked.
              </div>
            </div>
            <div style={{ padding: "26px 26px", borderRadius: 18, backgroundColor: "rgba(45, 14, 22, 0.92)", border: `2px solid ${THEME.red}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.red }}>ZERO PRIVILEGE ESCALATION</div>
              <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: "#FECACA" }}>Enforced Even Against M-Mode ✓</div>
              <div style={{ marginTop: 8, fontSize: 18, color: "#FCA5A5", lineHeight: 1.45 }}>
                Rules bind Machine Mode before handing control to unprivileged user workloads.
              </div>
            </div>
          </div>
          <div style={{ textAlign: "center", padding: "14px 24px", borderRadius: 12, backgroundColor: "rgba(6,78,59,0.5)", border: `1.5px solid ${THEME.emerald}`, fontSize: 20, fontWeight: 800, color: "#D1FAE5" }}>
            OTP Fuse --&gt; Ed25519 Boot ROM --&gt; PMP Lock --&gt; Safe User-Mode Execution
          </div>
        </div>
      </SubShot>
    </div>
  );
};

const SCENARIOS = [
  { id: "01 · PROVISION", title: "Blank Provisioning", sub: "OTP Fused & Locked", status: "PASS ✓", cue: 4.3, col: THEME.cyan },
  { id: "02 · VALID BOOT", title: "Valid Signed Boot", sub: "Ed25519 Verified", status: "PASS ✓", cue: 5.8, col: THEME.emerald },
  { id: "03 · WRONG KEY", title: "Wrong Signing Key", sub: "PK_HASH Mismatch", status: "REJECT 0x11 ✓", cue: 7.2, col: THEME.amber },
  { id: "04 · UNSIGNED", title: "Unsigned Image", sub: "Missing Signature", status: "REJECT 0x10 ✓", cue: 8.3, col: THEME.amber },
  { id: "05 · TAMPERED", title: "1-Byte Tampered", sub: "Single Flipped Byte", status: "0 PAYLOAD INSNS ✓", cue: 9.4, col: THEME.red },
];

export const Ch04S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(12.4)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Lockstep = spring({ frame: Math.max(0, frame - secToFrame(13.2)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Zero = spring({ frame: Math.max(0, frame - secToFrame(18.0)), fps, config: { damping: 15, stiffness: 120 } });
  const s2Neg = spring({ frame: Math.max(0, frame - secToFrame(23.3)), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: 5-Scenario Attack Matrix (0.0s - 12.3s) */}
      <SubShot startSec={0} endSec={12.3} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "106px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="EXTREME SECURITY VERIFICATION · STRESS MATRIX"
            eyebrowColor={THEME.cyan}
            titleEn="Five Attack Scenarios Under Stress Test"
            subtitleEn="From blank provisioning to a tampered image with a single flipped byte"
            align="center"
            opacity={s1Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14 }}>
            {SCENARIOS.map((sc) => {
              const s = spring({ frame: Math.max(0, frame - secToFrame(sc.cue)), fps, config: { damping: 16, stiffness: 125 } });
              return (
                <div
                  key={sc.id}
                  style={{
                    opacity: s,
                    transform: `translateY(${(1 - s) * 18}px)`,
                    padding: "22px 14px",
                    borderRadius: 16,
                    backgroundColor: "rgba(11, 18, 34, 0.94)",
                    border: `2px solid ${sc.col}`,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    minHeight: 230,
                  }}
                >
                  <div>
                    <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: sc.col }}>{sc.id}</div>
                    <div style={{ marginTop: 10, fontSize: 22, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.25 }}>{sc.title}</div>
                    <div style={{ marginTop: 6, fontFamily: THEME.fontMono, fontSize: 13, color: THEME.textSecondary }}>{sc.sub}</div>
                  </div>
                  <div style={{ padding: "8px 6px", borderRadius: 8, backgroundColor: "rgba(30,41,59,0.8)", textAlign: "center", fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: sc.col }}>
                    {sc.status}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ height: 10 }} />
        </div>
      </SubShot>

      {/* Shot B: Tandem Lockstep & Negative Bug-Injection Shield (12.3s - 35.70s) */}
      <SubShot startSec={12.3} endSec={35.7} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "106px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <EnglishHeader
            eyebrow="TANDEM LOCKSTEP & NEGATIVE TESTING"
            eyebrowColor={THEME.emerald}
            titleEn="Golden VP vs. RTL Instruction Lockstep"
            subtitleEn="Zero payload execution on tampering & 100% negative bug-injection detection"
            align="center"
            opacity={s2Header}
          />

          <div style={{ opacity: s2Lockstep, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            <div style={{ padding: "24px 26px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>TANDEM COMPARATOR (VP === RTL)</div>
              <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>Instruction-by-Instruction Lockstep</div>
              <div style={{ opacity: s2Zero, marginTop: 12, padding: "12px 16px", borderRadius: 10, backgroundColor: "rgba(45, 14, 22, 0.92)", border: `1.5px solid ${THEME.red}`, fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: "#FECACA" }}>
                1-BYTE TAMPERED --&gt; REJECTED · 0 PAYLOAD INSNS RETIRED ✓
              </div>
            </div>

            <div style={{ opacity: s2Neg, padding: "24px 26px", borderRadius: 18, backgroundColor: "rgba(6, 78, 59, 0.78)", border: `2px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald }}>NEGATIVE TEST · BUG-INJECTION PROOF</div>
              <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: "#D1FAE5" }}>Deliberately Drop PMP Lock Bit</div>
              <div style={{ marginTop: 12, padding: "12px 16px", borderRadius: 10, backgroundColor: "rgba(11, 18, 34, 0.92)", border: `1.5px solid ${THEME.emerald}`, fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald }}>
                100% REGRESSION CAUGHT — CHECKER PROVEN TRUSTWORTHY ✓
              </div>
            </div>
          </div>

          <div style={{ height: 10 }} />
        </div>
      </SubShot>
    </div>
  );
};
