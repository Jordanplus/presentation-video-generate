import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { EnglishHeader, secToFrame, SubShot } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

const DOUBLES_OVERVIEW = [
  { num: "01", shortEn: "Virtual", titleEn: "Virtual Platform", subEn: "Pure Software", cueSec: 1.4, color: THEME.cyan },
  { num: "02", shortEn: "RTL", titleEn: "RTL Simulation", subEn: "Server Execution", cueSec: 2.3, color: THEME.cobalt },
  { num: "03", shortEn: "Emulator", titleEn: "Hardware Emulator", subEn: "Towering Cabinets", cueSec: 3.2, color: THEME.indigo },
  { num: "04", shortEn: "FPGA", titleEn: "FPGA Prototyping", subEn: "High-Speed Boards", cueSec: 4.1, color: THEME.emerald },
];

const StepBar: React.FC<{ activeIdx: number }> = ({ activeIdx }) => (
  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
    {DOUBLES_OVERVIEW.map((d, i) => {
      const isCur = i === activeIdx;
      return (
        <div
          key={d.num}
          style={{
            padding: "7px 14px",
            borderRadius: 999,
            backgroundColor: isCur ? "rgba(15, 23, 42, 0.96)" : "rgba(15, 23, 42, 0.55)",
            border: `1.5px solid ${isCur ? d.color : "rgba(148,163,184,0.22)"}`,
            fontFamily: THEME.fontMono,
            fontSize: 13,
            fontWeight: 800,
            color: isCur ? d.color : THEME.textMuted,
          }}
        >
          {isCur ? `● ${d.num} ${d.titleEn}` : `${d.num} ${d.shortEn}`}
        </div>
      );
    })}
  </div>
);

export const Ch02S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s40Header = spring({ frame: Math.max(0, frame - secToFrame(0.5)), fps, config: { damping: 18, stiffness: 115 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 4.0: Overview of 4 Chip Doubles (0.0s - 6.5s) */}
      <SubShot startSec={0} endSec={6.5} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "112px 64px 154px 64px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <EnglishHeader
            eyebrow="TRADITIONAL PRE-SILICON TOOLBOX"
            titleEn="The Four Industry Chip Doubles"
            subtitleEn="Four stand-in platforms used in traditional chip houses"
            align="center"
            opacity={s40Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
            {DOUBLES_OVERVIEW.map((d) => {
              const s = spring({ frame: Math.max(0, frame - secToFrame(d.cueSec)), fps, config: { damping: 16, stiffness: 120 } });
              return (
                <div
                  key={d.num}
                  style={{
                    opacity: s,
                    transform: `translateY(${(1 - s) * 20}px)`,
                    padding: "28px 22px",
                    borderRadius: 18,
                    backgroundColor: "rgba(15, 23, 42, 0.92)",
                    border: `2px solid ${d.color}`,
                    minHeight: 280,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: d.color }}>DOUBLE {d.num}</div>
                    <div style={{ marginTop: 12, fontSize: 28, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.2 }}>{d.titleEn}</div>
                    <div style={{ marginTop: 8, fontSize: 18, fontWeight: 700, color: d.color }}>{d.subEn}</div>
                  </div>
                  <div style={{ height: 4, width: "45%", backgroundColor: d.color, borderRadius: 2 }} />
                </div>
              );
            })}
          </div>
        </div>
      </SubShot>

      {/* Shot 4.1: Double #1 — Virtual Platform (6.5s - 19.75s) */}
      <SubShot startSec={6.5} endSec={19.75} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch02_s01_vp.png"
          durationInFrames={secToFrame(14)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.72) 50%, rgba(11,16,32,0.06) 100%)"
        />
        <div style={{ position: "relative", zIndex: 2, padding: "104px 68px 154px 68px", width: 870, display: "flex", flexDirection: "column", gap: 14 }}>
          <StepBar activeIdx={0} />
          <EnglishHeader
            eyebrow="DOUBLE 01 · PURE SOFTWARE"
            eyebrowColor={THEME.cyan}
            titleEn="Virtual Platform (VP)"
            subtitleEn="Mimic chip behavior straight from the architecture spec"
          />
          {(() => {
            const sCore = spring({ frame: Math.max(0, frame - secToFrame(9.0)), fps, config: { damping: 16, stiffness: 125 } });
            return (
              <div
                style={{
                  opacity: sCore,
                  transform: `translateX(${(1 - sCore) * -14}px)`,
                  padding: "9px 16px",
                  borderRadius: 10,
                  backgroundColor: "rgba(15, 23, 42, 0.90)",
                  border: "1px solid rgba(56, 189, 248, 0.45)",
                  fontFamily: THEME.fontMono,
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#BAE6FD",
                }}
              >
                CORE STANDARD: SystemC / TLM-2.0 (C++ System-Level & Bus Modeling)
              </div>
            );
          })()}
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {[
              { name: "QEMU", sub: "Open-source fast ISA & full-system emulator", cueSec: 10.8 },
              { name: "Synopsys VDK", sub: "Enterprise Virtualizer Development Kits", cueSec: 11.9 },
              { name: "Cadence Helium", sub: "Virtual & Hybrid Studio simulation platform", cueSec: 12.9 },
              { name: "Siemens PAVE360", sub: "Pre-silicon digital twin & system simulation", cueSec: 13.9 },
              { name: "Arm FVP (Fast Models)", sub: "Official Fixed Virtual Platforms on Fast Models", cueSec: 15.2 },
            ].map((tool) => {
              const s = spring({ frame: Math.max(0, frame - secToFrame(tool.cueSec)), fps, config: { damping: 16, stiffness: 125 } });
              return (
                <div
                  key={tool.name}
                  style={{
                    opacity: s,
                    transform: `translateX(${(1 - s) * -18}px)`,
                    padding: "11px 18px",
                    borderRadius: 12,
                    backgroundColor: "rgba(11, 18, 34, 0.94)",
                    border: `1.5px solid ${THEME.cyan}`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 16,
                  }}
                >
                  <span style={{ fontFamily: THEME.fontMono, fontSize: 20, fontWeight: 800, color: THEME.cyan, whiteSpace: "nowrap" }}>{tool.name}</span>
                  <span style={{ fontSize: 17, color: THEME.textSecondary, whiteSpace: "nowrap" }}>{tool.sub}</span>
                </div>
              );
            })}
          </div>
          {frame >= secToFrame(17.0) && (
            <div style={{ padding: "10px 16px", borderRadius: 12, backgroundColor: THEME.cyanBg, borderLeft: `4px solid ${THEME.cyan}`, fontSize: 17, fontWeight: 700, color: THEME.textPrimary }}>
              Key Trait: Zero hardware required — simulates chip behavior directly from the spec.
            </div>
          )}
        </div>
      </SubShot>

      {/* Shot 4.2: Double #2 — RTL Simulation (19.75s - 25.2s) */}
      <SubShot startSec={19.75} endSec={25.2} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch02_s01_rtl.png"
          durationInFrames={secToFrame(6)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.92) 0%, rgba(11,16,32,0.68) 48%, rgba(11,16,32,0.02) 100%)"
        />
        <div style={{ position: "relative", zIndex: 2, padding: "110px 68px 154px 68px", width: 830, display: "flex", flexDirection: "column", gap: 24 }}>
          <StepBar activeIdx={1} />
          <EnglishHeader
            eyebrow="DOUBLE 02 · HARDWARE CODE EXECUTION"
            eyebrowColor={THEME.cobalt}
            titleEn="RTL Simulation"
            subtitleEn="Executing actual Verilog / SystemVerilog code on servers"
          />
          <div style={{ padding: "22px 26px", borderRadius: 16, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${THEME.cobalt}` }}>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: "#93C5FD", marginBottom: 10 }}>
              INDUSTRY RTL SIMULATORS
            </div>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 25, fontWeight: 800, color: THEME.textPrimary }}>
              Synopsys VCS · Cadence Xcelium · Verilator
            </div>
            <div style={{ marginTop: 12, fontSize: 19, color: THEME.textSecondary }}>
              Simulates real gate-level logic and signal waveforms cycle-by-cycle across server farms.
            </div>
          </div>
        </div>
      </SubShot>

      {/* Shot 4.3: Double #3 — Hardware Emulator (25.2s - 33.8s) */}
      <SubShot startSec={25.2} endSec={33.8} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch02_s01_emu.png"
          durationInFrames={secToFrame(9)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.94) 0%, rgba(11,16,32,0.68) 48%, rgba(11,16,32,0.02) 100%)"
        />
        <div style={{ position: "relative", zIndex: 2, padding: "110px 68px 154px 68px", width: 840, display: "flex", flexDirection: "column", gap: 22 }}>
          <StepBar activeIdx={2} />
          <EnglishHeader
            eyebrow="DOUBLE 03 · TOWERING DATA-CENTER CABINETS"
            eyebrowColor="#A5B4FC"
            titleEn="Hardware Emulator"
            subtitleEn="Enterprise rack-scale hardware acceleration"
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { name: "Synopsys ZeBu", desc: "High-density emulation & full-chip waveform debug", cueSec: 29.2 },
              { name: "Cadence Palladium", desc: "Data-center enterprise hardware accelerator", cueSec: 31.0 },
              { name: "Siemens Veloce", desc: "Enterprise HW/SW co-simulation platform", cueSec: 32.5 },
            ].map((item) => {
              const s = spring({ frame: Math.max(0, frame - secToFrame(item.cueSec)), fps, config: { damping: 16, stiffness: 125 } });
              return (
                <div
                  key={item.name}
                  style={{
                    opacity: s,
                    transform: `translateX(${(1 - s) * -18}px)`,
                    padding: "16px 22px",
                    borderRadius: 14,
                    backgroundColor: "rgba(11, 18, 34, 0.94)",
                    border: `2px solid ${THEME.indigo}`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 16,
                  }}
                >
                  <span style={{ fontFamily: THEME.fontMono, fontSize: 22, fontWeight: 800, color: "#A5B4FC" }}>{item.name}</span>
                  <span style={{ fontSize: 17, color: THEME.textSecondary }}>{item.desc}</span>
                </div>
              );
            })}
          </div>
        </div>
      </SubShot>

      {/* Shot 4.4: Double #4 — FPGA Prototyping (33.8s - 45.03s) */}
      <SubShot startSec={33.8} endSec={45.03} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch02_s01_fpga.png"
          durationInFrames={secToFrame(12)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.94) 0%, rgba(11,16,32,0.68) 48%, rgba(11,16,32,0.02) 100%)"
        />
        <div style={{ position: "relative", zIndex: 2, padding: "110px 68px 154px 68px", width: 860, display: "flex", flexDirection: "column", gap: 22 }}>
          <StepBar activeIdx={3} />
          <EnglishHeader
            eyebrow="DOUBLE 04 · HIGH-SPEED PROTOTYPING"
            eyebrowColor={THEME.emerald}
            titleEn="FPGA Prototyping"
            subtitleEn="Modular multi-FPGA boards for near-real-time execution"
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { name: "Synopsys ZeBu EP & HAPS", desc: "Scalable multi-FPGA modular prototyping", cueSec: 37.4 },
              { name: "Cadence Protium", desc: "Shared-compile flow with Palladium", cueSec: 40.3 },
              { name: "Siemens Veloce proFPGA", desc: "Modular high-speed system & peripheral validation", cueSec: 41.9 },
            ].map((item) => {
              const s = spring({ frame: Math.max(0, frame - secToFrame(item.cueSec)), fps, config: { damping: 16, stiffness: 125 } });
              return (
                <div
                  key={item.name}
                  style={{
                    opacity: s,
                    transform: `translateX(${(1 - s) * -18}px)`,
                    padding: "16px 22px",
                    borderRadius: 14,
                    backgroundColor: "rgba(11, 18, 34, 0.94)",
                    border: `2px solid ${THEME.emerald}`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 16,
                  }}
                >
                  <span style={{ fontFamily: THEME.fontMono, fontSize: 21, fontWeight: 800, color: "#6EE7B7" }}>{item.name}</span>
                  <span style={{ fontSize: 17, color: THEME.textSecondary }}>{item.desc}</span>
                </div>
              );
            })}
          </div>
        </div>
      </SubShot>
    </div>
  );
};

const COMPARE_ROWS = [
  {
    nameEn: "Virtual Platform",
    subEn: "Software Model",
    speedPct: 95,
    speedTxt: "100+ MIPS (Boot OS in minutes)",
    acc: "No cycle timing (misses RTL bugs)",
    vis: "High SW visibility",
    cost: "Low HW cost · High modeling effort",
    color: THEME.cyan,
    start: 5.9,
    end: 14.1,
  },
  {
    nameEn: "RTL Simulation",
    subEn: "Server Sim",
    speedPct: 14,
    speedTxt: "Hz-KHz (OS boot: 100,000s mins)",
    acc: "100% bit-for-bit silicon match",
    vis: "100% signal visibility",
    cost: "Far too slow for full-OS stacks",
    color: THEME.cobalt,
    start: 14.1,
    end: 22.3,
  },
  {
    nameEn: "Hardware Emulator",
    subEn: "Rack Cabinets",
    speedPct: 62,
    speedTxt: "1-5 MHz (Megahertz speeds)",
    acc: "Cycle-accurate HW execution",
    vis: "Full signal visibility",
    cost: "Multi-million-dollar rack cost",
    color: THEME.indigo,
    start: 22.3,
    end: 28.0,
  },
  {
    nameEn: "FPGA Prototyping",
    subEn: "FPGA Boards",
    speedPct: 84,
    speedTxt: "10-50+ MHz (Even faster)",
    acc: "Partitioned RTL hardware",
    vis: "Limited debug probes",
    cost: "Requires circuit partitioning on big SoCs",
    color: THEME.emerald,
    start: 28.0,
    end: 32.9,
  },
];

export const Ch02S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;
  const nowSec = frame / fps;

  const s5aHeader = spring({ frame: Math.max(0, frame - secToFrame(0.5)), fps, config: { damping: 18, stiffness: 115 } });
  const s5bHeader = spring({ frame: Math.max(0, frame - secToFrame(33.0)), fps, config: { damping: 18, stiffness: 115 } });
  const s5bCpu = spring({ frame: Math.max(0, frame - secToFrame(34.2)), fps, config: { damping: 16, stiffness: 120 } });
  const s5bIp = spring({ frame: Math.max(0, frame - secToFrame(36.3)), fps, config: { damping: 16, stiffness: 120 } });
  const s5bWarn = spring({ frame: Math.max(0, frame - secToFrame(39.8)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 5A: Row-by-Row Spotlight Quantitative Matrix (0.0s - 32.9s) */}
      <SubShot startSec={0} endSec={32.9} sceneDurationInFrames={dur}>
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
            eyebrow="PHYSICAL LIMITS · TRADEOFF MATRIX"
            titleEn="Speed vs. Accuracy vs. Cost: No Free Lunch"
            subtitleEn="Each stand-in excels at one dimension while hitting a hard wall on another"
            align="center"
            opacity={s5aHeader}
          />

          <div
            style={{
              backgroundColor: "rgba(11, 18, 34, 0.94)",
              border: `1.5px solid ${THEME.borderSubtle}`,
              borderRadius: 18,
              padding: "20px 26px",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.15fr 1.65fr 1.15fr 0.95fr 1.25fr",
                gap: 14,
                fontFamily: THEME.fontMono,
                fontSize: 13,
                fontWeight: 800,
                color: THEME.cyan,
                paddingBottom: 10,
                borderBottom: "1px solid rgba(148,163,184,0.22)",
              }}
            >
              <span>PLATFORM</span>
              <span>SPEED (LOG SCALE)</span>
              <span>ACCURACY</span>
              <span>VISIBILITY</span>
              <span>HARD WALL / COST</span>
            </div>

            {COMPARE_ROWS.map((r) => {
              const isActive = nowSec >= r.start && nowSec < r.end;
              const isPast = nowSec >= r.end;
              const rowOpacity = isActive ? 1 : isPast ? 0.50 : 0.20;
              const barGrow = interpolate(frame, [secToFrame(r.start), secToFrame(r.start + 1.8)], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });

              return (
                <div
                  key={r.nameEn}
                  style={{
                    opacity: rowOpacity,
                    transform: isActive ? "scale(1.015)" : "scale(1)",
                    display: "grid",
                    gridTemplateColumns: "1.15fr 1.65fr 1.15fr 0.95fr 1.25fr",
                    gap: 14,
                    alignItems: "center",
                    padding: "16px 14px",
                    borderRadius: 12,
                    backgroundColor: isActive ? "rgba(15, 23, 42, 0.98)" : "transparent",
                    border: `1.5px solid ${isActive ? r.color : "transparent"}`,
                    borderBottom: isActive ? `1.5px solid ${r.color}` : "1px solid rgba(148,163,184,0.1)",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 21, fontWeight: 800, color: r.color }}>{r.nameEn}</div>
                    <div style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.textSecondary }}>{r.subEn}</div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ width: "100%", height: 12, borderRadius: 999, backgroundColor: "rgba(148,163,184,0.18)", overflow: "hidden" }}>
                      <div style={{ width: `${r.speedPct * barGrow}%`, height: "100%", backgroundColor: r.color, borderRadius: 999 }} />
                    </div>
                    <span style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.textPrimary }}>{r.speedTxt}</span>
                  </div>
                  <span style={{ fontSize: 16, fontWeight: 700, color: THEME.textPrimary }}>{r.acc}</span>
                  <span style={{ fontSize: 16, color: THEME.textSecondary }}>{r.vis}</span>
                  <span style={{ fontSize: 16, color: THEME.amber, fontWeight: 700 }}>{r.cost}</span>
                </div>
              );
            })}
          </div>
        </div>
      </SubShot>

      {/* Shot 5B: Dedicated Hybrid Emulation Cutaway (32.9s - 43.57s) */}
      <SubShot startSec={32.9} endSec={43.57} sceneDurationInFrames={dur}>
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
            eyebrow="INDUSTRY WORKAROUND · HYBRID CO-SIMULATION"
            eyebrowColor={THEME.amber}
            titleEn="Hybrid Emulation: 10x+ Faster Co-Simulation"
            subtitleEn="Virtual proven CPUs paired with new IPs inside an emulator"
            align="center"
            opacity={s5bHeader}
          />

          {/* Clean Dual Partition Cutaway Diagram */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 220px 1fr", gap: 22, alignItems: "center" }}>
            <div
              style={{
                opacity: s5bCpu,
                transform: `translateX(${(1 - s5bCpu) * -22}px)`,
                padding: "30px 28px",
                borderRadius: 20,
                backgroundColor: "rgba(8, 51, 68, 0.85)",
                border: `2px solid ${THEME.cyan}`,
              }}
            >
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>FAST VIRTUAL DOMAIN</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>Proven CPU Subsystem</div>
              <div style={{ marginTop: 10, fontSize: 19, color: THEME.textSecondary }}>
                Runs on a <strong style={{ color: THEME.cyan }}>Virtual Model</strong> to boot the OS in minutes
              </div>
            </div>

            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  padding: "16px 14px",
                  borderRadius: 16,
                  backgroundColor: "rgba(245, 158, 11, 0.16)",
                  border: `2px solid ${THEME.amber}`,
                  fontFamily: THEME.fontMono,
                  fontSize: 16,
                  fontWeight: 800,
                  color: "#FDE68A",
                }}
              >
                &lt;-- CO-SIM --&gt;
                <div style={{ fontSize: 22, marginTop: 4, color: THEME.amber }}>10x+ SPEEDUP</div>
              </div>
            </div>

            <div
              style={{
                opacity: s5bIp,
                transform: `translateX(${(1 - s5bIp) * 22}px)`,
                padding: "30px 28px",
                borderRadius: 20,
                backgroundColor: "rgba(30, 27, 75, 0.85)",
                border: `2px solid ${THEME.indigo}`,
              }}
            >
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: "#A5B4FC" }}>CYCLE-ACCURATE DOMAIN</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>New IP RTL Blocks</div>
              <div style={{ marginTop: 10, fontSize: 19, color: THEME.textSecondary }}>
                Mapped to a <strong style={{ color: "#A5B4FC" }}>Hardware Emulator</strong> for full signal visibility
              </div>
            </div>
          </div>

          <div
            style={{
              opacity: s5bWarn,
              padding: "20px 28px",
              borderRadius: 16,
              backgroundColor: "rgba(45, 14, 22, 0.94)",
              border: `2px solid ${THEME.red}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 23, fontWeight: 800, color: "#FECACA" }}>
              Unsolved Bottleneck: Still requires heavy manual integration and upkeep
            </span>
            <span style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.red }}>
              HEAVY MANUAL ENGINEERING
            </span>
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch02S03Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;
  const nowSec = frame / fps;

  // Shot 6A cues (0.0s - 23.6s)
  const s6aHeader = spring({ frame: Math.max(0, frame - secToFrame(0.5)), fps, config: { damping: 18, stiffness: 115 } });
  const s6aTitle = spring({ frame: Math.max(0, frame - secToFrame(6.6)), fps, config: { damping: 16, stiffness: 120 } });
  const s6aEv1 = spring({ frame: Math.max(0, frame - secToFrame(14.0)), fps, config: { damping: 16, stiffness: 125 } });
  const s6aEv2 = spring({ frame: Math.max(0, frame - secToFrame(16.2)), fps, config: { damping: 16, stiffness: 125 } });
  const s6aEv3 = spring({ frame: Math.max(0, frame - secToFrame(18.3)), fps, config: { damping: 16, stiffness: 125 } });
  const s6aWeekly = spring({ frame: Math.max(0, frame - secToFrame(21.1)), fps, config: { damping: 16, stiffness: 125 } });

  // Shot 6B cues (23.6s - 38.0s)
  const s6bMod1 = spring({ frame: Math.max(0, frame - secToFrame(24.5)), fps, config: { damping: 16, stiffness: 125 } });
  const s6bMod2 = spring({ frame: Math.max(0, frame - secToFrame(26.2)), fps, config: { damping: 16, stiffness: 125 } });
  const s6bMod3 = spring({ frame: Math.max(0, frame - secToFrame(27.4)), fps, config: { damping: 16, stiffness: 125 } });
  const s6bMod4 = spring({ frame: Math.max(0, frame - secToFrame(28.3)), fps, config: { damping: 16, stiffness: 125 } });
  const s6bQuarters = spring({ frame: Math.max(0, frame - secToFrame(29.8)), fps, config: { damping: 16, stiffness: 120 } });
  const isOutOfSync = nowSec >= 32.0;

  // Shot 6C cues (38.0s - 44.03s)
  const s6cPanel = spring({ frame: Math.max(0, frame - secToFrame(38.2)), fps, config: { damping: 16, stiffness: 120 } });

  // Live SoC mutation values in Shot 6A SVG
  const sramBig = nowSec >= 14.0;
  const dmaQuad = nowSec >= 16.2;
  const busWide = nowSec >= 18.3;

  const mods6b = [
    { label: "01 SystemC Virtual Platform", sub: "Hand-Written Model", s: s6bMod1, targetX: 1120, targetY: 270, startY: 326 },
    { label: "02 Golden Reference Model", sub: "Manual Verification Ref", s: s6bMod2, targetX: 1580, targetY: 280, startY: 422 },
    { label: "03 Early Firmware", sub: "Hand-Coded Bring-Up FW", s: s6bMod3, targetX: 1110, targetY: 730, startY: 518 },
    { label: "04 OS Device Drivers", sub: "Manual Kernel Drivers", s: s6bMod4, targetX: 1590, targetY: 720, startY: 614 },
  ];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 6A: Spec Churn Live Mutating Blueprint (0.0s - 23.6s) */}
      <SubShot startSec={0} endSec={23.6} sceneDurationInFrames={dur}>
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
            eyebrow="THE DEADLIER BOTTLENECK"
            eyebrowColor={THEME.red}
            titleEn="Spec Churn During Early Exploration"
            subtitleEn="Before RTL freezes, the specification itself keeps shifting"
            opacity={s6aHeader}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 36, alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ opacity: s6aTitle, fontSize: 21, fontWeight: 700, color: THEME.textSecondary }}>
                Architects continuously reshape hardware parameters:
              </div>

              {[
                { tag: "SPEC v1.1", text: "Adjust Memory Sizes & SRAM Budgets", s: s6aEv1 },
                { tag: "SPEC v1.2", text: "Add or Trim DMA Channels", s: s6aEv2 },
                { tag: "SPEC v1.3", text: "Widen Buses & Shift Register Maps", s: s6aEv3 },
              ].map((ev) => (
                <div
                  key={ev.tag}
                  style={{
                    opacity: ev.s,
                    transform: `translateX(${(1 - ev.s) * -18}px)`,
                    padding: "16px 20px",
                    borderRadius: 14,
                    backgroundColor: "rgba(30, 20, 28, 0.92)",
                    border: `1.5px solid ${THEME.amber}`,
                  }}
                >
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.amber }}>{ev.tag}</div>
                  <div style={{ marginTop: 4, fontSize: 21, fontWeight: 800, color: "#FDE68A" }}>{ev.text}</div>
                </div>
              ))}

              <div
                style={{
                  opacity: s6aWeekly,
                  padding: "14px 20px",
                  borderRadius: 12,
                  backgroundColor: "rgba(185, 28, 28, 0.35)",
                  border: `2px solid ${THEME.red}`,
                  fontSize: 22,
                  fontWeight: 800,
                  color: "#FECACA",
                }}
              >
                Reality: Weekly Spec Churn Is the Norm!
              </div>
            </div>

            {/* Right Live-Mutating SoC Spec Blueprint SVG */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <svg width="780" height="500" viewBox="0 0 780 500">
                <rect x="20" y="20" width="740" height="460" rx="22" fill="rgba(11,18,34,0.92)" stroke={THEME.amber} strokeWidth="2" strokeDasharray={busWide ? "10 5" : "none"} />
                <text x="50" y="64" fill={THEME.amber} fontSize="15" fontWeight="800" fontFamily="Cascadia Code, monospace">
                  LIVE SPEC BLUEPRINT {busWide ? "[REV v1.3 · MUTATED]" : dmaQuad ? "[REV v1.2]" : sramBig ? "[REV v1.1]" : "[REV v1.0]"}
                </text>

                {/* CPU fixed */}
                <rect x="65" y="110" width="210" height="120" rx="14" fill="rgba(30,41,59,0.9)" stroke={THEME.cyan} strokeWidth="2" />
                <text x="170" y="176" textAnchor="middle" fill={THEME.textPrimary} fontSize="22" fontWeight="800">CPU Core</text>

                {/* SRAM visibly resizing */}
                <rect
                  x={sramBig ? 340 : 410}
                  y="98"
                  width={sramBig ? 360 : 240}
                  height={sramBig ? 140 : 120}
                  rx="14"
                  fill={sramBig ? "rgba(245,158,11,0.22)" : "rgba(30,41,59,0.9)"}
                  stroke={sramBig ? THEME.amber : THEME.cobalt}
                  strokeWidth={sramBig ? 3 : 2}
                />
                <text x={sramBig ? 520 : 530} y="160" textAnchor="middle" fill={THEME.textPrimary} fontSize="22" fontWeight="800">
                  {sramBig ? "SRAM: 2MB -> 8MB" : "SRAM: 2MB"}
                </text>
                <text x={sramBig ? 520 : 530} y="192" textAnchor="middle" fill={sramBig ? "#FDE68A" : THEME.textSecondary} fontSize="14" fontFamily="Cascadia Code, monospace">
                  {sramBig ? "MEMORY SIZE CHANGED!" : "Initial Memory Spec"}
                </text>

                {/* Shared Bus widening from 64b -> 128b */}
                <rect
                  x="65"
                  y="272"
                  width="640"
                  height={busWide ? 64 : 38}
                  rx="10"
                  fill={busWide ? "rgba(248,113,113,0.25)" : "rgba(30,41,59,0.9)"}
                  stroke={busWide ? THEME.red : THEME.cyan}
                  strokeWidth={busWide ? 3 : 2}
                />
                <text x="385" y={busWide ? 311 : 297} textAnchor="middle" fill={busWide ? "#FECACA" : THEME.textPrimary} fontSize="18" fontWeight="800" fontFamily="Cascadia Code, monospace">
                  {busWide ? "AXI BUS: 64b -> 128-bit · REG BASE: 0x4000 -> 0x4800 !" : "AXI BUS: 64-bit · REG BASE: 0x4000"}
                </text>

                {/* DMA Engine scaling channels */}
                <rect x="65" y="365" width="640" height="84" rx="14" fill={dmaQuad ? "rgba(245,158,11,0.18)" : "rgba(30,41,59,0.9)"} stroke={dmaQuad ? THEME.amber : THEME.cobalt} strokeWidth={dmaQuad ? 3 : 2} />
                <text x="385" y="405" textAnchor="middle" fill={THEME.textPrimary} fontSize="20" fontWeight="800">
                  {dmaQuad ? "DMA Engine: 2 CH -> 4 CHANNELS [CH0 | CH1 | CH2 | CH3]" : "DMA Engine: [CH0 | CH1]"}
                </text>
                <text x="385" y="432" textAnchor="middle" fill={dmaQuad ? "#FDE68A" : THEME.textSecondary} fontSize="13" fontFamily="Cascadia Code, monospace">
                  {dmaQuad ? "CHANNEL TOPOLOGY & IRQ MAP SHIFTED" : "Baseline Channel Spec"}
                </text>
              </svg>
            </div>
          </div>
        </div>
      </SubShot>

      {/* Shot 6B: 4 Manual Codebases Shatter Out of Sync (23.6s - 38.0s) */}
      <SubShot startSec={23.6} endSec={38.0} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch02_s03.png"
          durationInFrames={secToFrame(15)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.96) 0%, rgba(11,16,32,0.82) 48%, rgba(11,16,32,0.14) 100%)"
        />

        {/* SVG Leader Lines connecting Left 4 Codebases to Right 4 Crystal Blocks */}
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none" }}>
          {mods6b.map((m) => {
            const lineCol = isOutOfSync ? THEME.red : THEME.cyan;
            return (
              <g key={m.label} opacity={m.s}>
                <polyline points={`780,${m.startY} 940,${m.startY} ${m.targetX},${m.targetY}`} fill="none" stroke={lineCol} strokeWidth="2.5" strokeDasharray={isOutOfSync ? "8 6" : "none"} />
                <circle cx={m.targetX} cy={m.targetY} r="8" fill={lineCol} />
              </g>
            );
          })}
        </svg>

        <div
          style={{
            position: "relative",
            zIndex: 3,
            width: 780,
            padding: "106px 0 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <EnglishHeader
            eyebrow="MANUAL REWORK CASCADE"
            eyebrowColor={isOutOfSync ? THEME.red : THEME.cyan}
            titleEn="Four Manual Codebases Drift Out of Sync"
            subtitleEn={isOutOfSync ? "Every spec tweak breaks alignment across all four stacks!" : "Building version one by hand already takes quarters"}
          />

          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 18 }}>
            {mods6b.map((m) => (
              <div
                key={m.label}
                style={{
                  opacity: m.s,
                  transform: `translateX(${(1 - m.s) * -18}px)`,
                  padding: "18px 22px",
                  borderRadius: 14,
                  backgroundColor: isOutOfSync ? "rgba(45, 14, 22, 0.94)" : "rgba(11, 18, 34, 0.94)",
                  border: `2px solid ${isOutOfSync ? THEME.red : THEME.cyan}`,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: THEME.textPrimary }}>{m.label}</div>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.textSecondary }}>{m.sub}</div>
                </div>
                <span style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: isOutOfSync ? THEME.red : THEME.cyan }}>
                  {isOutOfSync ? "OUT OF SYNC · REWORK !" : "MANUAL CODE (QUARTERS)"}
                </span>
              </div>
            ))}
          </div>

          <div
            style={{
              opacity: s6bQuarters,
              padding: "14px 20px",
              borderRadius: 12,
              backgroundColor: isOutOfSync ? THEME.redBg : "rgba(15, 23, 42, 0.94)",
              borderLeft: `5px solid ${isOutOfSync ? THEME.red : THEME.amber}`,
              fontSize: 20,
              fontWeight: 800,
              color: isOutOfSync ? "#FECACA" : "#FDE68A",
            }}
          >
            {isOutOfSync ? "Four separate manual codebases break alignment — triggering exhausting rework!" : "Building version one from scratch already costs multiple quarters..."}
          </div>
        </div>
      </SubShot>

      {/* Shot 6C: Retreat to Whiteboard Guessing (38.0s - 44.03s) */}
      <SubShot startSec={38.0} endSec={44.03} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "112px 68px 154px 68px",
            boxSizing: "border-box",
            display: "grid",
            gridTemplateColumns: "0.95fr 1.05fr",
            gap: 44,
            alignItems: "center",
          }}
        >
          <div style={{ opacity: s6cPanel, display: "flex", flexDirection: "column", gap: 22 }}>
            <EnglishHeader
              eyebrow="THE INDUSTRY RETREAT"
              eyebrowColor={THEME.red}
              titleEn="Skipping Modeling -> Whiteboard Intuition"
              subtitleEn="Teams abandon early modeling when rework outpaces the schedule"
            />
            <div style={{ padding: "22px 26px", borderRadius: 16, backgroundColor: "rgba(45, 14, 22, 0.92)", border: `2px solid ${THEME.red}`, fontSize: 21, fontWeight: 700, color: "#FECACA", lineHeight: 1.5 }}>
              When spec churn outruns manual modeling, teams skip early validation and fall back to whiteboard intuition — carrying unverified risk toward tape-out.
            </div>
          </div>

          {/* Right Stylized Architectural SVG: Conference Glass Whiteboard vs Skipped Terminal */}
          <div style={{ display: "flex", justifyContent: "center" }}>
            <svg width="780" height="500" viewBox="0 0 780 500">
              <rect x="40" y="30" width="700" height="360" rx="18" fill="rgba(15, 23, 42, 0.92)" stroke="#64748B" strokeWidth="2.5" />
              <text x="72" y="72" fill="#94A3B8" fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
                CONFERENCE ROOM WHITEBOARD · INTUITION SKETCH
              </text>
              {/* Rough hand-drawn-style dashed block diagram */}
              <rect x="95" y="115" width="170" height="90" rx="8" fill="none" stroke="#CBD5E1" strokeWidth="2.5" strokeDasharray="8 6" />
              <text x="180" y="166" textAnchor="middle" fill="#E2E8F0" fontSize="20" fontWeight="700">CPU ~ ?? MHz</text>

              <line x1="265" y1="160" x2="365" y2="160" stroke="#CBD5E1" strokeWidth="2.5" strokeDasharray="6 6" />
              <text x="315" y="145" textAnchor="middle" fill={THEME.amber} fontSize="22" fontWeight="800">?</text>

              <rect x="365" y="115" width="180" height="90" rx="8" fill="none" stroke="#CBD5E1" strokeWidth="2.5" strokeDasharray="8 6" />
              <text x="455" y="166" textAnchor="middle" fill="#E2E8F0" fontSize="20" fontWeight="700">Bus ~ ?? GB/s</text>

              <rect x="145" y="255" width="490" height="92" rx="12" fill="rgba(127, 29, 29, 0.28)" stroke={THEME.red} strokeWidth="2" strokeDasharray="8 6" />
              <text x="390" y="295" textAnchor="middle" fill="#FECACA" fontSize="20" fontWeight="800">
                &quot;Last-gen margins should hold... right?&quot;
              </text>
              <text x="390" y="325" textAnchor="middle" fill={THEME.red} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
                HIGH TAPE-OUT RISK · ZERO PRE-SILICON PROOF
              </text>

              {/* Dimmed skipped simulation monitor at bottom */}
              <rect x="100" y="412" width="580" height="68" rx="12" fill="rgba(11, 16, 32, 0.95)" stroke={THEME.red} strokeWidth="2" />
              <text x="390" y="453" textAnchor="middle" fill={THEME.red} fontSize="17" fontWeight="800" fontFamily="Cascadia Code, monospace">
                PRE-SILICON SIMULATION: [ SKIPPED / ABANDONED ]
              </text>
            </svg>
          </div>
        </div>
      </SubShot>
    </div>
  );
};

const RIGHT_PATH_PILLARS = [
  { num: "01", en: "Auto-Synced VP", sub: "Chip Doubles", cueSec: 24.5 },
  { num: "02", en: "Golden Ref Model", sub: "Spec-Locked", cueSec: 25.8 },
  { num: "03", en: "SW & Driver Stack", sub: "Continuous Sync", cueSec: 27.2 },
  { num: "04", en: "Deterministic RTL", sub: "Verified Output", cueSec: 28.8 },
  { num: "05", en: "AI Waveform Debug", sub: "Automated Root Cause", cueSec: 30.2 },
];

export const Ch02S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  // Shot 7A cues (0.0s - 19.0s)
  const s7aHeader = spring({ frame: Math.max(0, frame - secToFrame(0.5)), fps, config: { damping: 18, stiffness: 115 } });
  const s7aNaive = spring({ frame: Math.max(0, frame - secToFrame(5.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s7aStrike = interpolate(frame, [secToFrame(11.2), secToFrame(13.5)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s7aTilt = interpolate(frame, [secToFrame(13.0), secToFrame(16.5)], [0, 9.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s7aWarn = spring({ frame: Math.max(0, frame - secToFrame(15.5)), fps, config: { damping: 16, stiffness: 120 } });

  // Shot 7B cues (19.0s - 36.87s)
  const s7bHeader = spring({ frame: Math.max(0, frame - secToFrame(19.1)), fps, config: { damping: 16, stiffness: 120 } });
  const s7bEngine = spring({ frame: Math.max(0, frame - secToFrame(23.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s7bGauge = spring({ frame: Math.max(0, frame - secToFrame(32.1)), fps, config: { damping: 16, stiffness: 120 } });
  const weeksPct = interpolate(frame, [secToFrame(32.5), secToFrame(35.5)], [100, 22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 7A: Wrong Path — Naive LLM Only at RTL Crumbles Under Spec Churn (0.0s - 19.0s) */}
      <SubShot startSec={0} endSec={19.0} sceneDurationInFrames={dur}>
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
            eyebrow="THE AI TURNING POINT"
            eyebrowColor={THEME.amber}
            titleEn="The Naive Trap: Putting AI Only at RTL"
            subtitleEn="Laying Verilog bricks on a shifting spec foundation"
            opacity={s7aHeader}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 40, alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <div
                style={{
                  opacity: s7aNaive,
                  padding: "28px 30px",
                  borderRadius: 18,
                  backgroundColor: "rgba(30, 20, 28, 0.92)",
                  border: `2px solid ${s7aStrike > 0.3 ? THEME.red : THEME.amber}`,
                }}
              >
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: s7aStrike > 0.3 ? THEME.red : THEME.amber, marginBottom: 10 }}>
                  WRONG PATH · DROPPING AI ONLY AT RTL
                </div>
                <div style={{ position: "relative", display: "inline-block" }}>
                  <span style={{ fontSize: 33, fontWeight: 800, color: s7aStrike > 0.5 ? "#94A3B8" : THEME.textPrimary }}>
                    &quot;Let an LLM Write Verilog!&quot;
                  </span>
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: "52%",
                      width: `${s7aStrike * 100}%`,
                      height: 6,
                      backgroundColor: THEME.red,
                      borderRadius: 3,
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  opacity: s7aWarn,
                  transform: `translateY(${(1 - s7aWarn) * 14}px)`,
                  padding: "20px 24px",
                  borderRadius: 14,
                  backgroundColor: "rgba(45, 14, 22, 0.94)",
                  borderLeft: `6px solid ${THEME.red}`,
                  fontSize: 22,
                  fontWeight: 800,
                  color: "#FECACA",
                  lineHeight: 1.45,
                }}
              >
                Like laying bricks on a shifting foundation — the moment the spec changes, everything cracks!
              </div>
            </div>

            {/* Right Animated Brick-Wall-on-Unstable-Spec SVG */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <svg width="700" height="470" viewBox="0 0 700 470">
                {/* Shifting Spec Foundation */}
                <g transform={`translate(${s7aTilt * 1.4}, 0)`}>
                  <rect x="55" y="345" width="590" height="72" rx="14" fill="rgba(120, 53, 15, 0.55)" stroke={s7aStrike > 0.3 ? THEME.red : THEME.amber} strokeWidth="3" />
                  <text x="350" y="388" textAnchor="middle" fill="#FDE68A" fontSize="18" fontWeight="800">
                    SHIFTING SPEC FOUNDATION
                  </text>
                </g>

                {/* Tilting Brick Tower representing Naive RTL Bricks */}
                <g transform={`rotate(${s7aTilt} 350 340)`}>
                  {[
                    { y: 265, label: "RTL Module Block A" },
                    { y: 190, label: "RTL Bus Interface B" },
                    { y: 115, label: "Top-Level Verilog?" },
                  ].map((b) => (
                    <g key={b.label}>
                      <rect
                        x="175"
                        y={b.y}
                        width="350"
                        height="62"
                        rx="10"
                        fill={s7aStrike > 0.3 ? "rgba(127, 29, 29, 0.52)" : "rgba(30, 58, 138, 0.65)"}
                        stroke={s7aStrike > 0.3 ? THEME.red : THEME.cobalt}
                        strokeWidth="2.5"
                      />
                      <text x="350" y={b.y + 38} textAnchor="middle" fill={THEME.textPrimary} fontSize="20" fontWeight="800" fontFamily="Cascadia Code, monospace">
                        {b.label}
                      </text>
                    </g>
                  ))}
                </g>
              </svg>
            </div>
          </div>
        </div>
      </SubShot>

      {/* Shot 7B: Right Path — AI-Driven Pre-RTL Shift-Left & Quarters -> Weeks Compression (19.0s - 36.87s) */}
      <SubShot startSec={19.0} endSec={36.87} sceneDurationInFrames={dur}>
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
            eyebrow="THE RIGHT PATH · AI-DRIVEN CHIP DESIGN"
            eyebrowColor={THEME.cyan}
            titleEn="Shift-Left: Start Directly at Pre-RTL"
            subtitleEn="Turn evolving specs into synchronized chip doubles and software stacks"
            align="center"
            opacity={s7bHeader}
          />

          {/* Top Source -> AI Engine feeding the 5 synchronized stages below */}
          <div
            style={{
              opacity: s7bEngine,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
              <div style={{ padding: "14px 24px", borderRadius: 14, backgroundColor: "rgba(120, 53, 15, 0.45)", border: `2px solid ${THEME.amber}`, fontSize: 20, fontWeight: 800, color: "#FDE68A" }}>
                Evolving Spec
              </div>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 24, fontWeight: 800, color: THEME.cyan }}>--&gt;</div>
              <div style={{ padding: "16px 32px", borderRadius: 16, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2.5px solid ${THEME.cyan}`, fontSize: 24, fontWeight: 800, color: THEME.textPrimary, boxShadow: "0 0 28px rgba(34,211,238,0.22)" }}>
                AI Shift-Left Pre-RTL Engine
              </div>
            </div>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald, letterSpacing: "0.08em" }}>
              ▼ CONTINUOUSLY SYNCHRONIZED GENERATION ▼
            </div>
          </div>

          {/* 5 Synchronized Pillars lighting up on exact cues */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14 }}>
            {RIGHT_PATH_PILLARS.map((p) => {
              const s = spring({ frame: Math.max(0, frame - secToFrame(p.cueSec)), fps, config: { damping: 16, stiffness: 125 } });
              return (
                <div
                  key={p.num}
                  style={{
                    opacity: s,
                    transform: `translateY(${(1 - s) * 18}px)`,
                    padding: "20px 14px",
                    borderRadius: 16,
                    backgroundColor: "rgba(11, 18, 34, 0.94)",
                    border: `2px solid ${THEME.cyan}`,
                    textAlign: "center",
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan }}>STAGE {p.num}</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: THEME.textPrimary }}>{p.en}</div>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 700, color: THEME.emerald }}>{p.sub}</div>
                </div>
              );
            })}
          </div>

          {/* Bottom Compression Gauge: Quarters -> Weeks */}
          <div
            style={{
              opacity: s7bGauge,
              backgroundColor: "rgba(10, 22, 42, 0.94)",
              border: `2px solid ${THEME.emerald}`,
              borderRadius: 18,
              padding: "18px 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 32,
            }}
          >
            <div>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald }}>
                EXPLORATION CYCLE COMPRESSION
              </div>
              <div style={{ marginTop: 4, fontSize: 27, fontWeight: 800, color: THEME.textPrimary }}>
                Compressing front-end exploration from quarters to weeks!
              </div>
            </div>

            <div style={{ width: 420 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, marginBottom: 8 }}>
                <span style={{ color: THEME.textMuted }}>QUARTERS</span>
                <span style={{ color: THEME.emerald }}>--&gt; WEEKS</span>
              </div>
              <div style={{ width: "100%", height: 16, borderRadius: 999, backgroundColor: "rgba(148,163,184,0.18)", overflow: "hidden" }}>
                <div style={{ width: `${weeksPct}%`, height: "100%", background: `linear-gradient(90deg, ${THEME.cyan}, ${THEME.emerald})`, borderRadius: 999 }} />
              </div>
            </div>
          </div>
        </div>
      </SubShot>
    </div>
  );
};
