import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch05S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const covPct = Math.round(
    interpolate(frame, [dur * 0.2, dur * 0.56], [68, 99.4], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) * 10
  ) / 10;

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
          DV Consumes 60%+ of Effort — Stop Rewriting Testbenches per Stage
        </div>
      </div>

      {/* Unified UVM Architectural Stack */}
      <div style={{ display: "grid", gridTemplateColumns: "1.45fr 1fr", gap: 26, alignItems: "stretch" }}>
        <div
          style={{
            backgroundColor: "rgba(11, 18, 34, 0.92)",
            border: `1.5px solid ${THEME.borderGlow}`,
            borderRadius: 18,
            padding: "24px 28px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          {/* Top Unified Core */}
          <div
            style={{
              padding: "22px 24px",
              borderRadius: 14,
              backgroundColor: THEME.cyanBg,
              border: `2px solid ${THEME.cyan}`,
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.cyan, fontWeight: 700, marginBottom: 6 }}>
              REUSED 100% ACROSS ALL PHASES
            </div>
            <div style={{ fontSize: 26, fontWeight: 800 }}>
              Unified UVM Core (Sequences · Scoreboard · DPI-C Ref · Coverage DB)
            </div>
          </div>

          {/* Thin Swappable Adapter */}
          <div
            style={{
              padding: "12px 20px",
              borderRadius: 10,
              backgroundColor: "rgba(245, 158, 11, 0.16)",
              border: `1.5px dashed ${THEME.amber}`,
              textAlign: "center",
              fontFamily: THEME.fontMono,
              fontSize: 17,
              fontWeight: 700,
              color: THEME.amber,
            }}
          >
            Thin Swappable Driver / Adapter Layer Only
          </div>

          {/* 3 Targets */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
            {["SystemC VP", "Synthesizable RTL", "FPGA / Emulation"].map((t) => (
              <div
                key={t}
                style={{
                  padding: "18px 12px",
                  borderRadius: 12,
                  backgroundColor: "rgba(15, 23, 42, 0.94)",
                  border: `1.5px solid ${THEME.cobalt}`,
                  textAlign: "center",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                {t}
              </div>
            ))}
          </div>
        </div>

        {/* Right: AI Coverage Agent */}
        <div
          style={{
            backgroundColor: "rgba(11, 18, 34, 0.92)",
            border: `1.5px solid ${THEME.emerald}`,
            borderRadius: 18,
            padding: "28px 30px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 700, color: THEME.emerald, marginBottom: 8 }}>
              AI COVERAGE CLOSURE AGENT
            </div>
            <div style={{ fontSize: 26, fontWeight: 800 }}>Failure Triage & Stimulus Synthesis</div>
          </div>

          <div style={{ textAlign: "center", padding: "18px 0" }}>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 64, fontWeight: 800, color: THEME.emerald }}>
              {covPct.toFixed(1)}%
            </div>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 16, color: THEME.textSecondary, marginTop: 6 }}>
              FUNCTIONAL COVERAGE CONVERGENCE
            </div>
          </div>

          <div style={{ width: "100%", height: 18, borderRadius: 999, backgroundColor: "rgba(148,163,184,0.18)", overflow: "hidden" }}>
            <div
              style={{
                width: `${covPct}%`,
                height: "100%",
                background: `linear-gradient(90deg, ${THEME.cobalt}, ${THEME.emerald})`,
                borderRadius: 999,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const Ch05S02Scene: React.FC<Props> = ({ scene }) => {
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
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 46%, rgba(11,16,32,0.22) 100%)"
        />
      )}

      <div
        style={{
          position: "absolute",
          top: 124,
          left: 68,
          width: 820,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div style={{ opacity: headerSpring }}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 700, color: THEME.red, marginBottom: 10 }}>
            THE REAL VERIFICATION BOTTLENECK
          </div>
          <h1 style={{ margin: 0, fontSize: 52, fontWeight: 800, lineHeight: 1.1, color: THEME.textPrimary }}>
            {scene.onScreenTitle}
          </h1>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 10 }}>
          {scene.onScreenBullets.map((b, idx) => {
            const s = spring({
              frame: Math.max(0, frame - Math.round(dur * (0.14 + idx * 0.12))),
              fps,
              config: { damping: 16, stiffness: 120 },
            });
            return (
              <div
                key={b}
                style={{
                  opacity: s,
                  transform: `translateX(${(1 - s) * -28}px)`,
                  padding: "20px 26px",
                  borderRadius: 14,
                  backgroundColor: "rgba(15, 23, 42, 0.90)",
                  border: `1.5px solid ${idx === 1 ? THEME.borderRed : THEME.borderSubtle}`,
                  borderLeft: `6px solid ${idx === 1 ? THEME.red : THEME.amber}`,
                  fontSize: 24,
                  fontWeight: 700,
                }}
              >
                <span style={{ fontFamily: THEME.fontMono, color: idx === 1 ? THEME.red : THEME.amber, marginRight: 14 }}>
                  0{idx + 1}
                </span>
                {b}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const Ch05S03Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const traceProgress = interpolate(frame, [dur * 0.18, dur * 0.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cursorX = interpolate(traceProgress, [0, 1], [1480, 390]);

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
        <h1 style={{ margin: 0, fontSize: 50, fontWeight: 800, color: THEME.textPrimary }}>
          {scene.onScreenTitle}
        </h1>
        <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 19, color: THEME.cyan }}>
          Spec Timing Checkpoints ──► Backward Dependency X-Tracing ──► Exact RTL Line
        </div>
      </div>

      {/* Main SVG Digital Waveform Canvas */}
      <div
        style={{
          backgroundColor: "rgba(6, 12, 24, 0.95)",
          border: `2px solid ${THEME.borderGlow}`,
          borderRadius: 18,
          padding: "24px 28px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 700, color: THEME.cyan }}>
            AI RTL DEBUGGER · STRUCTURAL X-TRACING
          </span>
          <span
            style={{
              fontFamily: THEME.fontMono,
              fontSize: 16,
              fontWeight: 800,
              color: traceProgress > 0.9 ? THEME.emerald : THEME.amber,
            }}
          >
            {traceProgress > 0.9
              ? "ROOT CAUSE FOUND: fifo_ctrl.sv:142 (uninitialized wr_ptr_r)"
              : "TRACING 'X' PROPAGATION BACKWARD ACROSS CYCLES..."}
          </span>
        </div>

        <svg width="100%" height="340" viewBox="0 0 1720 340">
          {/* Clock Grid */}
          {[260, 440, 620, 800, 980, 1160, 1340, 1520].map((x) => (
            <line key={x} x1={x} y1="20" x2={x} y2="300" stroke="rgba(148,163,184,0.14)" strokeDasharray="6 6" />
          ))}

          {/* Signal Labels */}
          <text x="20" y="65" fill={THEME.textSecondary} fontSize="20" fontFamily="Cascadia Code, monospace">clk</text>
          <text x="20" y="135" fill={THEME.cyan} fontSize="20" fontFamily="Cascadia Code, monospace">wr_ptr_r[3:0]</text>
          <text x="20" y="205" fill={THEME.amber} fontSize="20" fontFamily="Cascadia Code, monospace">pipe_stage1</text>
          <text x="20" y="275" fill={THEME.red} fontSize="20" fontFamily="Cascadia Code, monospace">axi_rdata_out</text>

          {/* clk square wave */}
          <path
            d="M 240 75 L 260 40 L 350 40 L 350 75 L 440 75 L 440 40 L 530 40 L 530 75 L 620 75 L 620 40 L 710 40 L 710 75 L 800 75 L 800 40 L 890 40 L 890 75 L 980 75 L 980 40 L 1070 40 L 1070 75 L 1160 75 L 1160 40 L 1250 40 L 1250 75 L 1340 75 L 1340 40 L 1430 40 L 1430 75 L 1520 75 L 1520 40 L 1640 40"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3"
          />

          {/* wr_ptr_r[3:0] - origin of X at x=390 */}
          <rect x="240" y="108" width="150" height="38" rx="6" fill="rgba(16,185,129,0.22)" stroke={THEME.emerald} strokeWidth="2" />
          <text x="315" y="133" fill={THEME.emerald} fontSize="16" fontFamily="Cascadia Code, monospace" textAnchor="middle">4'h0</text>
          <rect x="390" y="108" width="1250" height="38" rx="6" fill="rgba(239,68,68,0.28)" stroke={THEME.red} strokeWidth="2.5" />
          <text x="520" y="133" fill="#FCA5A5" fontSize="17" fontWeight="700" fontFamily="Cascadia Code, monospace">ORIGIN X (Reset Missed!)</text>

          {/* pipe_stage1 - X propagates at x=780 */}
          <rect x="240" y="178" width="540" height="38" rx="6" fill="rgba(16,185,129,0.22)" stroke={THEME.emerald} strokeWidth="2" />
          <text x="510" y="203" fill={THEME.emerald} fontSize="16" fontFamily="Cascadia Code, monospace" textAnchor="middle">VALID DATA</text>
          <rect x="780" y="178" width="860" height="38" rx="6" fill="rgba(239,68,68,0.28)" stroke={THEME.red} strokeWidth="2" />
          <text x="1280" y="203" fill="#FCA5A5" fontSize="17" fontFamily="Cascadia Code, monospace">4'hX Propagated</text>

          {/* axi_rdata_out - failure at x=1420 */}
          <rect x="240" y="248" width="1180" height="38" rx="6" fill="rgba(16,185,129,0.22)" stroke={THEME.emerald} strokeWidth="2" />
          <text x="830" y="273" fill={THEME.emerald} fontSize="16" fontFamily="Cascadia Code, monospace" textAnchor="middle">0x0000_A410 (OK)</text>
          <rect x="1420" y="248" width="220" height="38" rx="6" fill="rgba(239,68,68,0.45)" stroke={THEME.red} strokeWidth="3" />
          <text x="1530" y="273" fill="#FEF2F2" fontSize="18" fontWeight="800" fontFamily="Cascadia Code, monospace" textAnchor="middle">FAIL: 0xXXXX</text>

          {/* Backward AI Debug Trace Hops */}
          {traceProgress > 0.1 && (
            <path
              d="M 1480 248 L 1140 216 L 780 178 L 430 146"
              fill="none"
              stroke={THEME.cyan}
              strokeWidth="4"
              strokeDasharray="10 6"
            />
          )}
          <line x1={cursorX} y1="20" x2={cursorX} y2="305" stroke={THEME.cyan} strokeWidth="3" />
          <circle cx={cursorX} cy="127" r="10" fill={THEME.cyan} />
        </svg>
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

export const Ch05S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const markerSpring = spring({
    frame: Math.max(0, frame - Math.round(dur * 0.28)),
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
        <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 19, color: THEME.cyan }}>
          Unified Timeline Correlates C Code, Interrupts & Bus Transactions
        </div>
      </div>

      <div
        style={{
          backgroundColor: "rgba(11, 18, 34, 0.92)",
          border: `1.5px solid ${THEME.borderGlow}`,
          borderRadius: 18,
          padding: "28px 32px",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {/* Top Track: Software C / Assembly Trace */}
        <div>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 700, color: THEME.cyan, marginBottom: 10 }}>
            SOFTWARE EXECUTION TRACE (C DRIVER & ISR)
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {[
              { txt: "drv_init()", ok: true },
              { txt: "writel(CTRL_REG, 0x1)", ok: true },
              { txt: "poll(STAT_REG) [TIMEOUT]", ok: false },
              { txt: "ISR Never Entered", ok: false },
            ].map((ev) => (
              <div
                key={ev.txt}
                style={{
                  padding: "18px 16px",
                  borderRadius: 12,
                  backgroundColor: ev.ok ? "rgba(15, 23, 42, 0.94)" : "rgba(120, 53, 15, 0.4)",
                  border: `1.5px solid ${ev.ok ? THEME.cyan : THEME.amber}`,
                  fontFamily: THEME.fontMono,
                  fontSize: 17,
                  fontWeight: 700,
                  textAlign: "center",
                  color: ev.ok ? THEME.textPrimary : "#FDE68A",
                }}
              >
                {ev.txt}
              </div>
            ))}
          </div>
        </div>

        {/* Vertical Correlation Alignment Bridge */}
        <div
          style={{
            opacity: markerSpring,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "10px 24px",
            borderRadius: 12,
            backgroundColor: "rgba(245, 158, 11, 0.16)",
            border: `1.5px dashed ${THEME.amber}`,
            fontFamily: THEME.fontMono,
            fontSize: 18,
            fontWeight: 800,
            color: THEME.amber,
          }}
        >
          ▲▼ SYNCHRONIZED ALIGNMENT MARKER: SW Polling Mask Mismatch vs. IRQ_PENDING Pin ▲▼
        </div>

        {/* Bottom Track: Hardware TLM / AXI & IRQ */}
        <div>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 700, color: THEME.emerald, marginBottom: 10 }}>
            HARDWARE VP TRACE (AXI / TLM BUS & IRQ PINS)
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {[
              { txt: "AXI Reset Clean", ok: true },
              { txt: "AWADDR=0x4000_0010", ok: true },
              { txt: "IRQ_LINE = HIGH (Fired!)", ok: true },
              { txt: "SW Polled Wrong Bit", ok: false },
            ].map((ev) => (
              <div
                key={ev.txt}
                style={{
                  padding: "18px 16px",
                  borderRadius: 12,
                  backgroundColor: ev.ok ? "rgba(6, 78, 59, 0.35)" : "rgba(127, 29, 29, 0.42)",
                  border: `1.5px solid ${ev.ok ? THEME.emerald : THEME.red}`,
                  fontFamily: THEME.fontMono,
                  fontSize: 17,
                  fontWeight: 700,
                  textAlign: "center",
                  color: ev.ok ? "#A7F3D0" : "#FECACA",
                }}
              >
                {ev.txt}
              </div>
            ))}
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
