import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

const TRAD_STAGES = [
  { label: "Spec", w: 14, color: THEME.cobalt },
  { label: "RTL Freeze", w: 28, color: THEME.cobalt },
  { label: "FPGA", w: 20, color: THEME.indigo },
  { label: "Silicon Back", w: 20, color: THEME.amber },
  { label: "SW Bring-Up", w: 18, color: THEME.red },
];

const PARALLEL_LANES = [
  { label: "SystemC / TLM-2.0 VP", tag: "WEEKS 1-4" },
  { label: "Golden Reference Model", tag: "WEEKS 1-4" },
  { label: "Bare-Metal Firmware", tag: "WEEKS 1-4" },
  { label: "OS Drivers & HAL", tag: "WEEKS 1-4" },
];

export const Ch02S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const tradProgress = interpolate(frame, [dur * 0.08, dur * 0.34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const aiProgress = interpolate(frame, [dur * 0.32, dur * 0.56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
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
      <div style={{ opacity: headerSpring, transform: `translateY(${(1 - headerSpring) * 16}px)`, textAlign: "center" }}>
        <h1 style={{ margin: 0, fontSize: 52, fontWeight: 800, color: THEME.textPrimary }}>
          {scene.onScreenTitle}
        </h1>
        <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 19, color: THEME.textSecondary }}>
          From Sequential Bottleneck to Parallel AI Orchestration
        </div>
      </div>

      {/* Top Track: Traditional Serial */}
      <div
        style={{
          backgroundColor: "rgba(30, 20, 28, 0.85)",
          border: `1.5px solid ${THEME.borderRed}`,
          borderRadius: 18,
          padding: "24px 32px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 700, color: THEME.red }}>
            TRADITIONAL SERIAL RELAY (18+ MONTHS)
          </span>
          <span style={{ fontFamily: THEME.fontMono, fontSize: 16, color: "#FCA5A5" }}>
            SW Team Waits 9+ Months Idle
          </span>
        </div>
        <div style={{ display: "flex", gap: 8, height: 56 }}>
          {TRAD_STAGES.map((st, idx) => {
            const thresh = idx / TRAD_STAGES.length;
            const active = tradProgress >= thresh;
            return (
              <div
                key={st.label}
                style={{
                  flex: st.w,
                  borderRadius: 10,
                  backgroundColor: active ? "rgba(15, 23, 42, 0.9)" : "rgba(15, 23, 42, 0.35)",
                  border: `1.5px solid ${active ? st.color : "rgba(148,163,184,0.2)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: THEME.fontMono,
                  fontSize: 16,
                  fontWeight: 700,
                  color: active ? THEME.textPrimary : THEME.textMuted,
                  opacity: active ? 1 : 0.45,
                }}
              >
                {st.label}
              </div>
            );
          })}
        </div>
        <div
          style={{
            width: "80%",
            padding: "8px 16px",
            borderRadius: 8,
            border: `1px dashed ${THEME.borderRed}`,
            backgroundColor: "rgba(127, 29, 29, 0.28)",
            fontFamily: THEME.fontMono,
            fontSize: 15,
            color: "#FECACA",
          }}
        >
          SW BLOCKED: Waiting on RTL Freeze / FPGA Bitstream / Silicon Bring-Up
        </div>
      </div>

      {/* Bottom Track: AI-Driven Parallel */}
      <div
        style={{
          backgroundColor: "rgba(10, 22, 42, 0.90)",
          border: `2px solid ${THEME.borderGlow}`,
          borderRadius: 20,
          padding: "26px 32px",
          display: "flex",
          flexDirection: "column",
          gap: 18,
          boxShadow: "0 0 30px rgba(34, 211, 238, 0.14)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 700, color: THEME.cyan }}>
            AI-DRIVEN PARALLEL LAUNCH (PRE-RTL)
          </span>
          <span style={{ fontFamily: THEME.fontMono, fontSize: 16, color: THEME.emerald, fontWeight: 700 }}>
            4 Foundational Assets Generated Together
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 250,
              padding: "22px 18px",
              borderRadius: 14,
              backgroundColor: "rgba(30, 58, 138, 0.35)",
              border: `1.5px solid ${THEME.cobalt}`,
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.cyan, marginBottom: 6 }}>INPUT</div>
            <div style={{ fontSize: 21, fontWeight: 700 }}>Spec + Block Diagram</div>
          </div>

          <div style={{ fontFamily: THEME.fontMono, fontSize: 26, color: THEME.cyan }}>──►</div>

          <div
            style={{
              width: 240,
              padding: "22px 18px",
              borderRadius: 14,
              backgroundColor: THEME.cyanBg,
              border: `2px solid ${THEME.cyan}`,
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.cyan, marginBottom: 6 }}>ENGINE</div>
            <div style={{ fontSize: 22, fontWeight: 800 }}>LLM Orchestrator</div>
          </div>

          <div style={{ fontFamily: THEME.fontMono, fontSize: 26, color: THEME.cyan }}>──►</div>

          <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {PARALLEL_LANES.map((lane, idx) => {
              const s = spring({
                frame: Math.max(0, frame - Math.round(dur * (0.34 + idx * 0.04))),
                fps,
                config: { damping: 16, stiffness: 120 },
              });
              return (
                <div
                  key={lane.label}
                  style={{
                    opacity: s,
                    transform: `scale(${0.92 + 0.08 * s})`,
                    padding: "14px 16px",
                    borderRadius: 12,
                    backgroundColor: "rgba(15, 23, 42, 0.92)",
                    border: `1px solid ${THEME.borderGlow}`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 18, fontWeight: 700, color: THEME.textPrimary }}>{lane.label}</span>
                  <span style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.emerald, fontWeight: 700 }}>
                    {lane.tag}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const ARTIFACTS = [
  { num: "01", title: "SystemC / TLM-2.0 Virtual Platform", sub: "CPU + Bus + Peripherals (Executable)", color: THEME.cyan },
  { num: "02", title: "Golden Reference Model", sub: "Bit / Instruction-Accurate Spec Oracle", color: THEME.cobalt },
  { num: "03", title: "Bare-Metal Firmware & Bootloader", sub: "OpenSBI / Early Bring-Up Code", color: THEME.indigo },
  { num: "04", title: "OS Drivers & HAL", sub: "Linux / RTOS Synchronized Stack", color: THEME.emerald },
];

export const Ch02S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const centerSpring = spring({
    frame: Math.max(0, frame - Math.round(dur * 0.08)),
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
        <h1 style={{ margin: 0, fontSize: 52, fontWeight: 800, color: THEME.textPrimary }}>
          {scene.onScreenTitle}
        </h1>
        <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 19, color: THEME.cyan }}>
          Single Source of Truth Prevents Hardware-Software Register Mismatch
        </div>
      </div>

      {/* Central Machine-Readable Contract */}
      <div
        style={{
          opacity: centerSpring,
          transform: `scale(${0.95 + 0.05 * centerSpring})`,
          alignSelf: "center",
          width: 960,
          padding: "24px 36px",
          borderRadius: 18,
          backgroundColor: "rgba(11, 28, 52, 0.92)",
          border: `2px solid ${THEME.cyan}`,
          boxShadow: "0 0 32px rgba(34, 211, 238, 0.2)",
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.cyan, letterSpacing: "0.1em", marginBottom: 8 }}>
          MACHINE-READABLE CONTRACT
        </div>
        <div style={{ fontSize: 32, fontWeight: 800, color: THEME.textPrimary }}>
          Structured Spec + SystemRDL / IP-XACT Memory Map
        </div>
      </div>

      {/* Radiating 4 Output Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 22 }}>
        {ARTIFACTS.map((item, idx) => {
          const cardSpring = spring({
            frame: Math.max(0, frame - Math.round(dur * (0.2 + idx * 0.08))),
            fps,
            config: { damping: 16, stiffness: 120 },
          });
          return (
            <div
              key={item.num}
              style={{
                opacity: cardSpring,
                transform: `translateY(${(1 - cardSpring) * 20}px)`,
                backgroundColor: "rgba(15, 23, 42, 0.90)",
                border: `1.5px solid ${THEME.borderSubtle}`,
                borderLeft: `6px solid ${item.color}`,
                borderRadius: 16,
                padding: "24px 28px",
                display: "flex",
                alignItems: "center",
                gap: 20,
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 12,
                  backgroundColor: "rgba(34, 211, 238, 0.12)",
                  border: `1px solid ${item.color}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: THEME.fontMono,
                  fontSize: 22,
                  fontWeight: 800,
                  color: item.color,
                  flexShrink: 0,
                }}
              >
                {item.num}
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: THEME.textPrimary }}>{item.title}</div>
                <div style={{ marginTop: 6, fontFamily: THEME.fontMono, fontSize: 16, color: THEME.textSecondary }}>
                  {item.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          alignSelf: "center",
          padding: "10px 26px",
          borderRadius: 999,
          backgroundColor: "rgba(16, 185, 129, 0.14)",
          border: "1px solid rgba(16, 185, 129, 0.45)",
          fontFamily: THEME.fontMono,
          fontSize: 17,
          fontWeight: 700,
          color: THEME.emerald,
        }}
      >
        SHARED REGISTER OFFSETS ──► HW MODELS & SW DRIVERS ALIGNED FROM DAY ONE
      </div>
    </div>
  );
};

const BOOT_LOGS = [
  "[0.00s] SystemC / TLM-2.0 Virtual Platform Ready",
  "[0.18s] OpenSBI v1.4: RISC-V Hart0 Online",
  "[0.62s] Linux 6.x Kernel: Mounting RootFS...",
  "[1.14s] Drivers & HAL Probed (Zero Register Drift)",
  "[1.48s] BusyBox /bin/sh # ./target_app.elf",
  "[1.82s] STATUS: REAL APPLICATION BINARY RUNNING",
];

export const Ch02S03Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const visibleLogs = Math.min(
    BOOT_LOGS.length,
    Math.floor(interpolate(frame, [dur * 0.15, dur * 0.52], [1, BOOT_LOGS.length + 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))
  );

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {scene.illustrationFile && (
        <AiIllustrationBackdrop
          src={scene.illustrationFile}
          durationInFrames={dur}
          overlayGradient="linear-gradient(180deg, rgba(11,16,32,0.88) 0%, rgba(11,16,32,0.68) 50%, rgba(11,16,32,0.90) 100%)"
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
        <div style={{ opacity: headerSpring, textAlign: "center" }}>
          <h1 style={{ margin: 0, fontSize: 52, fontWeight: 800, color: THEME.textPrimary }}>
            {scene.onScreenTitle}
          </h1>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "0.95fr 1.25fr", gap: 28, alignItems: "stretch" }}>
          {/* Left: 0 Lines of RTL Panel */}
          <div
            style={{
              backgroundColor: "rgba(11, 18, 34, 0.90)",
              border: `1.5px solid ${THEME.borderSubtle}`,
              borderRadius: 18,
              padding: "28px 30px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 15, color: THEME.amber, fontWeight: 700, marginBottom: 12 }}>
                RTL WORKSPACE STATUS
              </div>
              <div
                style={{
                  padding: "22px 24px",
                  borderRadius: 12,
                  backgroundColor: "rgba(15, 23, 42, 0.95)",
                  border: `1px dashed ${THEME.amber}`,
                  fontFamily: THEME.fontMono,
                  fontSize: 24,
                  fontWeight: 800,
                  color: THEME.amber,
                  textAlign: "center",
                }}
              >
                0 Lines of SoC RTL Written Yet
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 22 }}>
              {scene.onScreenBullets.map((b, i) => (
                <div
                  key={b}
                  style={{
                    padding: "14px 18px",
                    borderRadius: 12,
                    backgroundColor: "rgba(15, 23, 42, 0.88)",
                    borderLeft: `4px solid ${THEME.cyan}`,
                    fontSize: 21,
                    fontWeight: 600,
                    color: THEME.textPrimary,
                  }}
                >
                  <span style={{ fontFamily: THEME.fontMono, color: THEME.cyan, marginRight: 10 }}>0{i + 1}</span>
                  {b}
                </div>
              ))}
            </div>
          </div>

          {/* Right: Live Terminal Boot Sequence */}
          <div
            style={{
              backgroundColor: "rgba(6, 12, 24, 0.94)",
              border: `2px solid ${THEME.borderGlow}`,
              borderRadius: 18,
              padding: "24px 28px",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              boxShadow: "0 0 32px rgba(34, 211, 238, 0.16)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(148,163,184,0.2)", paddingBottom: 12 }}>
              <span style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 700, color: THEME.cyan }}>
                SYSTEMC VP INTERACTIVE CONSOLE
              </span>
              <span style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.emerald, fontWeight: 700 }}>
                ● BOOTING REAL OS
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, fontFamily: THEME.fontMono, fontSize: 19 }}>
              {BOOT_LOGS.slice(0, visibleLogs).map((line, idx) => {
                const isLast = idx === BOOT_LOGS.length - 1;
                return (
                  <div
                    key={line}
                    style={{
                      color: isLast ? THEME.emerald : idx === 4 ? THEME.cyan : THEME.textSecondary,
                      fontWeight: isLast ? 800 : 500,
                      padding: isLast ? "10px 14px" : "2px 0",
                      backgroundColor: isLast ? "rgba(16, 185, 129, 0.15)" : "transparent",
                      borderRadius: 8,
                    }}
                  >
                    {line}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const GAUGES = [
  { label: "SRAM Buffer Watermark", before: 96, after: 68, unit: "% Peak" },
  { label: "AXI / NoC Latency", before: 88, after: 34, unit: "ns Avg" },
  { label: "DDR Memory Bandwidth", before: 82, after: 56, unit: "% Load" },
];

export const Ch02S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const optProgress = interpolate(frame, [dur * 0.25, dur * 0.58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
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
        <h1 style={{ margin: 0, fontSize: 50, fontWeight: 800, color: THEME.textPrimary }}>
          {scene.onScreenTitle}
        </h1>
        <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 19, color: THEME.cyan }}>
          Data-Driven Architecture DSE Replaces Whiteboard Guessing
        </div>
      </div>

      {/* Flow Ribbon */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr auto 1.2fr",
          gap: 16,
          alignItems: "center",
        }}
      >
        {[
          { tag: "TRACE INPUT", title: "Real App Binary" },
          null,
          { tag: "TRAFFIC", title: "AXI & DMA Traces" },
          null,
          { tag: "VIRTUAL PLATFORM", title: "CPU · NPU · NoC · SRAM · DDR" },
        ].map((box, i) =>
          box === null ? (
            <div key={i} style={{ fontFamily: THEME.fontMono, fontSize: 26, color: THEME.cyan }}>──►</div>
          ) : (
            <div
              key={box.title}
              style={{
                backgroundColor: "rgba(15, 23, 42, 0.90)",
                border: `1.5px solid ${THEME.borderSubtle}`,
                borderRadius: 14,
                padding: "18px 22px",
                textAlign: "center",
              }}
            >
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.cyan, marginBottom: 6 }}>{box.tag}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: THEME.textPrimary }}>{box.title}</div>
            </div>
          )
        )}
      </div>

      {/* Live DSE Gauges */}
      <div
        style={{
          backgroundColor: "rgba(11, 18, 34, 0.92)",
          border: `1.5px solid ${THEME.borderGlow}`,
          borderRadius: 18,
          padding: "26px 32px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: THEME.fontMono, fontSize: 17, fontWeight: 700, color: THEME.cyan }}>
            AI ARCHITECTURE DSE CONVERGENCE
          </span>
          <span
            style={{
              fontFamily: THEME.fontMono,
              fontSize: 16,
              fontWeight: 800,
              padding: "6px 16px",
              borderRadius: 999,
              backgroundColor: optProgress > 0.85 ? "rgba(16, 185, 129, 0.2)" : "rgba(245, 158, 11, 0.2)",
              color: optProgress > 0.85 ? THEME.emerald : THEME.amber,
              border: `1px solid ${optProgress > 0.85 ? THEME.emerald : THEME.amber}`,
            }}
          >
            {optProgress > 0.85 ? "ARCHITECTURE LOCKED BEFORE RTL" : "TUNING SRAM, FIFOs & NoC WIDTH..."}
          </span>
        </div>

        {GAUGES.map((g) => {
          const val = Math.round(interpolate(optProgress, [0, 1], [g.before, g.after]));
          const barColor = val > 85 ? THEME.red : val > 72 ? THEME.amber : THEME.emerald;
          return (
            <div key={g.label} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 600 }}>
                <span>{g.label}</span>
                <span style={{ fontFamily: THEME.fontMono, color: barColor, fontWeight: 800 }}>
                  {val} {g.unit}
                </span>
              </div>
              <div style={{ width: "100%", height: 16, borderRadius: 999, backgroundColor: "rgba(148,163,184,0.18)", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${val}%`,
                    height: "100%",
                    borderRadius: 999,
                    backgroundColor: barColor,
                    boxShadow: `0 0 12px ${barColor}`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CONTINUITY_GATES = [
  { step: "PHASE 01", title: "Virtual Platform", sub: "Pre-RTL SystemC" },
  { step: "PHASE 02", title: "Synthesizable RTL", sub: "Cycle-Accurate Sim" },
  { step: "PHASE 03", title: "FPGA / Emulation", sub: "Hardware Acceleration" },
  { step: "PHASE 04", title: "Silicon Back", sub: "Lab Bring-Up" },
];

export const Ch02S05Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const headerSpring = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const railProgress = interpolate(frame, [dur * 0.14, dur * 0.55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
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
        <h1 style={{ margin: 0, fontSize: 52, fontWeight: 800, color: THEME.textPrimary }}>
          {scene.onScreenTitle}
        </h1>
        <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 19, color: THEME.amber }}>
          Never Throwaway Code — Continuous Acceptance Yardstick
        </div>
      </div>

      {/* Golden Thread Banner */}
      <div
        style={{
          backgroundColor: "rgba(120, 53, 15, 0.25)",
          border: "2px solid rgba(245, 158, 11, 0.65)",
          borderRadius: 18,
          padding: "24px 36px",
          textAlign: "center",
          boxShadow: "0 0 30px rgba(245, 158, 11, 0.15)",
        }}
      >
        <div style={{ fontFamily: THEME.fontMono, fontSize: 15, color: THEME.amber, letterSpacing: "0.1em", marginBottom: 8 }}>
          CONTINUOUS GOLDEN THREAD
        </div>
        <div style={{ fontSize: 30, fontWeight: 800, color: THEME.textPrimary }}>
          Real Software Binary + Firmware + Drivers + Golden Reference Model
        </div>
      </div>

      {/* 4 Phase Gates along the Golden Rail */}
      <div style={{ position: "relative", padding: "20px 0" }}>
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: 80,
            right: 80,
            height: 6,
            backgroundColor: "rgba(148,163,184,0.2)",
            borderRadius: 3,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: 80,
            width: `calc((100% - 160px) * ${railProgress})`,
            height: 6,
            background: `linear-gradient(90deg, ${THEME.amber}, ${THEME.cyan}, ${THEME.emerald})`,
            borderRadius: 3,
            boxShadow: `0 0 14px ${THEME.amber}`,
          }}
        />
        <div style={{ position: "relative", zIndex: 2, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 22 }}>
          {CONTINUITY_GATES.map((g, idx) => {
            const reached = railProgress >= idx / 3 - 0.05;
            return (
              <div
                key={g.step}
                style={{
                  backgroundColor: "rgba(15, 23, 42, 0.94)",
                  border: `2px solid ${reached ? THEME.amber : THEME.borderSubtle}`,
                  borderRadius: 16,
                  padding: "28px 22px",
                  textAlign: "center",
                  opacity: reached ? 1 : 0.45,
                }}
              >
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 700, color: THEME.amber, marginBottom: 10 }}>
                  {g.step}
                </div>
                <div style={{ fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>{g.title}</div>
                <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 16, color: THEME.textSecondary }}>
                  {g.sub}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
        {scene.onScreenBullets.map((b) => (
          <div
            key={b}
            style={{
              padding: "16px 20px",
              borderRadius: 12,
              backgroundColor: "rgba(15, 23, 42, 0.88)",
              border: `1px solid ${THEME.borderSubtle}`,
              textAlign: "center",
              fontFamily: THEME.fontMono,
              fontSize: 17,
              fontWeight: 700,
              color: THEME.cyan,
            }}
          >
            {b}
          </div>
        ))}
      </div>
    </div>
  );
};
