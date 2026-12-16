import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch03S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const phase = interpolate(frame, [dur * 0.12, dur * 0.55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rises to 104% overflow in first half, then DSE resizes down to 72%
  const sramPct =
    phase < 0.5
      ? Math.round(interpolate(phase, [0, 0.5], [64, 104]))
      : Math.round(interpolate(phase, [0.5, 1], [104, 72]));
  const isOverflow = phase >= 0.35 && phase < 0.65;
  const isFixed = phase >= 0.65;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {scene.illustrationFile && (
        <AiIllustrationBackdrop
          src={scene.illustrationFile}
          durationInFrames={dur}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 52%, rgba(11,16,32,0.45) 100%)"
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
        <div style={{ opacity: headerSpring }}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 16, color: THEME.cyan, fontWeight: 700, marginBottom: 6 }}>
            ILLUSTRATIVE PRE-RTL RESCUE EXAMPLE #1
          </div>
          <h1 style={{ margin: 0, fontSize: 48, fontWeight: 800, color: THEME.textPrimary }}>
            {scene.onScreenTitle}
          </h1>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 28, alignItems: "stretch" }}>
          {/* Left: Live SRAM Gauge */}
          <div
            style={{
              backgroundColor: "rgba(11, 18, 34, 0.92)",
              border: `2px solid ${isOverflow ? THEME.red : isFixed ? THEME.emerald : THEME.borderSubtle}`,
              borderRadius: 18,
              padding: "28px 32px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 20,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 26, fontWeight: 800 }}>On-Chip SRAM Utilization</span>
              <span
                style={{
                  fontFamily: THEME.fontMono,
                  fontSize: 28,
                  fontWeight: 800,
                  color: isOverflow ? THEME.red : isFixed ? THEME.emerald : THEME.cyan,
                }}
              >
                {sramPct}%
              </span>
            </div>

            <div style={{ width: "100%", height: 34, borderRadius: 999, backgroundColor: "rgba(148,163,184,0.18)", overflow: "hidden", position: "relative" }}>
              <div
                style={{
                  width: `${Math.min(100, sramPct)}%`,
                  height: "100%",
                  backgroundColor: isOverflow ? THEME.red : isFixed ? THEME.emerald : THEME.cyan,
                  borderRadius: 999,
                }}
              />
            </div>

            <div
              style={{
                padding: "16px 20px",
                borderRadius: 12,
                backgroundColor: isOverflow ? "rgba(127, 29, 29, 0.45)" : isFixed ? "rgba(6, 78, 59, 0.45)" : "rgba(15, 23, 42, 0.85)",
                border: `1px solid ${isOverflow ? THEME.red : isFixed ? THEME.emerald : THEME.borderSubtle}`,
                fontFamily: THEME.fontMono,
                fontSize: 18,
                fontWeight: 700,
                color: isOverflow ? "#FECACA" : isFixed ? "#A7F3D0" : THEME.textSecondary,
              }}
            >
              {isOverflow
                ? "ALARM: Real RTOS + App Burst Exceeded Planned SRAM!"
                : isFixed
                ? "FIXED IN DAYS: DSE Resized SRAM Pre-RTL -> Safe 72%"
                : "Running Target RTOS + Application Traffic on VP..."}
            </div>
          </div>

          {/* Right: Exponential Cost of Fix SVG */}
          <div
            style={{
              backgroundColor: "rgba(11, 18, 34, 0.92)",
              border: `1.5px solid ${THEME.borderSubtle}`,
              borderRadius: 18,
              padding: "26px 30px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 700, color: THEME.amber }}>
              EXPONENTIAL COST OF LATE DISCOVERY
            </div>
            <svg width="100%" height="230" viewBox="0 0 680 230">
              <line x1="50" y1="190" x2="640" y2="190" stroke="rgba(148,163,184,0.3)" strokeWidth="2" />
              <path
                d="M 80 182 Q 340 176 590 28"
                fill="none"
                stroke={THEME.red}
                strokeWidth="5"
                strokeLinecap="round"
              />
              <circle cx="120" cy="180" r="10" fill={THEME.emerald} />
              <text x="120" y="216" fill={THEME.emerald} fontSize="16" fontWeight="700" textAnchor="middle" fontFamily="Cascadia Code, monospace">
                VP: Days
              </text>
              <circle cx="355" cy="145" r="10" fill={THEME.amber} />
              <text x="355" y="216" fill={THEME.amber} fontSize="16" fontWeight="700" textAnchor="middle" fontFamily="Cascadia Code, monospace">
                RTL: Months
              </text>
              <circle cx="585" cy="34" r="12" fill={THEME.red} />
              <text x="565" y="216" fill={THEME.red} fontSize="16" fontWeight="700" textAnchor="middle" fontFamily="Cascadia Code, monospace">
                Silicon: Respin
              </text>
            </svg>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
          {scene.onScreenBullets.map((b) => (
            <div
              key={b}
              style={{
                padding: "16px 20px",
                borderRadius: 12,
                backgroundColor: "rgba(15, 23, 42, 0.9)",
                borderLeft: `4px solid ${THEME.cyan}`,
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {b}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const Ch03S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const pulse = 0.6 + 0.4 * Math.sin(frame * 0.16);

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
          Hardening an Evolving 64-bit RISC-V CPU Before Architecture Freeze
        </div>
      </div>

      {/* Main SoC Security Spotlight */}
      <div
        style={{
          backgroundColor: "rgba(11, 18, 34, 0.92)",
          border: `1.5px solid ${THEME.borderSubtle}`,
          borderRadius: 20,
          padding: "28px 34px",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {/* Top Core Complex + Attached Security Units */}
        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1.6fr", gap: 26, alignItems: "center" }}>
          <div
            style={{
              padding: "28px 24px",
              borderRadius: 16,
              backgroundColor: "rgba(30, 58, 138, 0.3)",
              border: `2px solid rgba(34, 211, 238, ${0.45 + 0.4 * pulse})`,
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.amber, fontWeight: 700, marginBottom: 8 }}>
              ACTIVELY EVOLVING CORE
            </div>
            <div style={{ fontSize: 30, fontWeight: 800 }}>64-bit RISC-V CPU</div>
            <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 17, color: THEME.cyan }}>
              CVA6-Class Core Complex
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            {[
              { title: "OTP Root-of-Trust", sub: "Non-Idempotent Space", color: THEME.amber },
              { title: "Immutable Boot ROM", sub: "Cryptographic Verify", color: THEME.cyan },
              { title: "Hardware PMP / TZ", sub: "Strict Mode Isolation", color: THEME.emerald },
            ].map((u) => (
              <div
                key={u.title}
                style={{
                  padding: "22px 16px",
                  borderRadius: 14,
                  backgroundColor: "rgba(15, 23, 42, 0.94)",
                  border: `1.5px solid ${u.color}`,
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 21, fontWeight: 800, color: THEME.textPrimary }}>{u.title}</div>
                <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 14, color: u.color }}>{u.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Dual-Platform Tandem Bridge */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            gap: 20,
            alignItems: "center",
            paddingTop: 18,
            borderTop: "1px solid rgba(148,163,184,0.22)",
          }}
        >
          <div
            style={{
              padding: "18px 24px",
              borderRadius: 14,
              backgroundColor: THEME.cyanBg,
              border: `1.5px solid ${THEME.cyan}`,
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.cyan }}>GOLDEN MODEL</div>
            <div style={{ fontSize: 24, fontWeight: 800 }}>Spike / SystemC VP</div>
          </div>

          <div
            style={{
              padding: "12px 22px",
              borderRadius: 999,
              backgroundColor: "rgba(16, 185, 129, 0.16)",
              border: `1px solid ${THEME.emerald}`,
              fontFamily: THEME.fontMono,
              fontSize: 16,
              fontWeight: 800,
              color: THEME.emerald,
            }}
          >
            ◄── TANDEM CO-VERIFICATION ──►
          </div>

          <div
            style={{
              padding: "18px 24px",
              borderRadius: 14,
              backgroundColor: "rgba(30, 58, 138, 0.35)",
              border: `1.5px solid ${THEME.cobalt}`,
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.cobalt }}>RTL DUT</div>
            <div style={{ fontSize: 24, fontWeight: 800 }}>Verilator RTL Simulation</div>
          </div>
        </div>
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

const BOOT_CHAIN = [
  {
    stage: "STAGE 01 · HARDWARE FUSE",
    title: "OTP Controller",
    color: THEME.amber,
    items: [
      "Write-once 0 → 1 fuse array only",
      "Non-idempotent region (blocks speculation)",
      "Stores SB_EN + PK_HASH",
      "Latches hardware LOCK post-boot",
    ],
  },
  {
    stage: "STAGE 02 · IMMUTABLE CODE",
    title: "Boot ROM Verify",
    color: THEME.cyan,
    items: [
      "Constant-time PK_HASH comparison",
      "Validates Header + SHA-512 Digest",
      "Full Ed25519 signature verification",
      "Zero payload execution before pass",
    ],
  },
  {
    stage: "STAGE 03 · SILICON BOUNDARY",
    title: "PMP L-bit / TrustZone",
    color: THEME.emerald,
    items: [
      "Latches Boot ROM to R/X-only",
      "Seals OTP completely off bus",
      "Enforced even against Machine Mode",
      "Drops privilege to U-Mode payload",
    ],
  },
];

export const Ch03S03Scene: React.FC<Props> = ({ scene }) => {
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
          Real Hardware-to-Firmware Root of Trust — Not a Toy Demo
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, alignItems: "stretch" }}>
        {BOOT_CHAIN.map((col, idx) => {
          const s = spring({
            frame: Math.max(0, frame - Math.round(dur * (0.1 + idx * 0.14))),
            fps,
            config: { damping: 16, stiffness: 120 },
          });
          return (
            <div
              key={col.title}
              style={{
                opacity: s,
                transform: `translateY(${(1 - s) * 24}px)`,
                backgroundColor: "rgba(11, 18, 34, 0.92)",
                border: `2px solid ${col.color}`,
                borderRadius: 18,
                padding: "26px 24px",
                display: "flex",
                flexDirection: "column",
                gap: 18,
              }}
            >
              <div>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 700, color: col.color, marginBottom: 6 }}>
                  {col.stage}
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>{col.title}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {col.items.map((it) => (
                  <div
                    key={it}
                    style={{
                      padding: "12px 14px",
                      borderRadius: 10,
                      backgroundColor: "rgba(15, 23, 42, 0.92)",
                      borderLeft: `4px solid ${col.color}`,
                      fontSize: 18,
                      fontWeight: 600,
                      color: THEME.textSecondary,
                    }}
                  >
                    {it}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          alignSelf: "center",
          padding: "12px 28px",
          borderRadius: 999,
          backgroundColor: "rgba(16, 185, 129, 0.16)",
          border: `1.5px solid ${THEME.emerald}`,
          fontFamily: THEME.fontMono,
          fontSize: 18,
          fontWeight: 800,
          color: THEME.emerald,
        }}
      >
        HARDWARE LOCK ENFORCED: M-MODE CANNOT BYPASS SEALED OTP OR BOOT ROM
      </div>
    </div>
  );
};

const SCENARIOS = [
  { name: "provision", detail: "Blank Fuse Programming -> OTP Fused & Locked", badge: "PASS", color: THEME.emerald },
  { name: "good", detail: "Valid Signed Image -> 6 Expected PMP/Priv Traps Verified", badge: "PASS", color: THEME.emerald },
  { name: "tampered (1-byte flip)", detail: "Malicious Flip -> Rejected 0x12 · ZERO Payload Insns Retired", badge: "BLOCKED / PASS", color: THEME.cyan },
  { name: "wrong_key", detail: "Mismatched PubKey -> Rejected 0x11 · Halted in Boot ROM", badge: "BLOCKED / PASS", color: THEME.cyan },
  { name: "unsigned", detail: "No Signature Header -> Rejected 0x10 · Zero Execution", badge: "BLOCKED / PASS", color: THEME.cyan },
];

export const Ch03S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const negSpring = spring({
    frame: Math.max(0, frame - Math.round(dur * 0.48)),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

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
      </div>

      {/* 5-Row Security Matrix */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {SCENARIOS.map((sc, idx) => {
          const s = spring({
            frame: Math.max(0, frame - Math.round(dur * (0.08 + idx * 0.06))),
            fps,
            config: { damping: 16, stiffness: 125 },
          });
          return (
            <div
              key={sc.name}
              style={{
                opacity: s,
                transform: `translateX(${(1 - s) * -20}px)`,
                backgroundColor: "rgba(11, 18, 34, 0.92)",
                border: `1px solid ${THEME.borderSubtle}`,
                borderLeft: `5px solid ${sc.color}`,
                borderRadius: 12,
                padding: "14px 24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <span
                  style={{
                    fontFamily: THEME.fontMono,
                    fontSize: 18,
                    fontWeight: 800,
                    color: THEME.textPrimary,
                    minWidth: 270,
                  }}
                >
                  {sc.name}
                </span>
                <span style={{ fontSize: 20, color: THEME.textSecondary }}>{sc.detail}</span>
              </div>
              <span
                style={{
                  fontFamily: THEME.fontMono,
                  fontSize: 15,
                  fontWeight: 800,
                  padding: "6px 14px",
                  borderRadius: 8,
                  backgroundColor: "rgba(16, 185, 129, 0.16)",
                  border: `1px solid ${sc.color}`,
                  color: sc.color,
                  whiteSpace: "nowrap",
                }}
              >
                {sc.badge}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bottom Tandem Lockstep + Negative Bug Injection */}
      <div style={{ opacity: negSpring, display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 20 }}>
        <div
          style={{
            padding: "18px 24px",
            borderRadius: 14,
            backgroundColor: THEME.cyanBg,
            border: `1.5px solid ${THEME.cyan}`,
            fontFamily: THEME.fontMono,
            fontSize: 18,
            fontWeight: 700,
            color: THEME.textPrimary,
            textAlign: "center",
          }}
        >
          GOLDEN VP ◄── INSTRUCTION-BY-INSTRUCTION TANDEM LOCKSTEP ──► RTL
        </div>
        <div
          style={{
            padding: "18px 24px",
            borderRadius: 14,
            backgroundColor: "rgba(127, 29, 29, 0.35)",
            border: `1.5px solid ${THEME.red}`,
            fontFamily: THEME.fontMono,
            fontSize: 17,
            fontWeight: 700,
            color: "#FECACA",
            textAlign: "center",
          }}
        >
          NEGATIVE TEST: Drop PMP Lock-Bit ──► Instant Checker FAIL
        </div>
      </div>
    </div>
  );
};
