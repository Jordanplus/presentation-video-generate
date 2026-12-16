import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { BilingualHeader, secToFrame, SubShot } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

const DOUBLES_OVERVIEW = [
  { num: "01", titleZh: "純軟體虛擬平台", titleEn: "Virtual Platform", cueSec: 1.2, color: THEME.cyan },
  { num: "02", titleZh: "RTL 硬體模擬", titleEn: "RTL Simulation", cueSec: 2.3, color: THEME.cobalt },
  { num: "03", titleZh: "企業級硬體模擬器", titleEn: "Hardware Emulator", cueSec: 3.4, color: THEME.indigo },
  { num: "04", titleZh: "FPGA 原型平台", titleEn: "FPGA Prototyping", cueSec: 4.5, color: THEME.emerald },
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
          {isCur ? `● ${d.num} ${d.titleZh}` : `${d.num} ${d.titleEn.split(" ")[0]}`}
        </div>
      );
    })}
  </div>
);

export const Ch02S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s40Header = spring({ frame: Math.max(0, frame - secToFrame(0.4)), fps, config: { damping: 18, stiffness: 115 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 4.0: Overview of 4 Chip Doubles (0.0s - 8.1s) */}
      <SubShot startSec={0} endSec={8.1} sceneDurationInFrames={dur}>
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
          <BilingualHeader
            eyebrow="TRADITIONAL PRE-SILICON TOOLBOX · 傳統四大晶片替身"
            titleEn="The Four Industry Chip Doubles"
            titleZh="傳統業界用來充當晶片「替身」的四種工具"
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
                    <div style={{ marginTop: 12, fontSize: 30, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.2 }}>{d.titleZh}</div>
                    <div style={{ marginTop: 8, fontSize: 20, fontWeight: 700, color: d.color }}>{d.titleEn}</div>
                  </div>
                  <div style={{ height: 4, width: "45%", backgroundColor: d.color, borderRadius: 2 }} />
                </div>
              );
            })}
          </div>
        </div>
      </SubShot>

      {/* Shot 4.1: Double #1 — Virtual Platform (8.1s - 27.6s) */}
      <SubShot startSec={8.1} endSec={27.6} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch02_s01_vp.png"
          durationInFrames={secToFrame(20)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.72) 50%, rgba(11,16,32,0.06) 100%)"
        />
        <div style={{ position: "relative", zIndex: 2, padding: "104px 68px 154px 68px", width: 860, display: "flex", flexDirection: "column", gap: 14 }}>
          <StepBar activeIdx={0} />
          <BilingualHeader
            eyebrow="DOUBLE 01 · 純軟體搭建"
            eyebrowColor={THEME.cyan}
            titleEn="Virtual Platform (VP)"
            titleZh="純軟體虛擬平台：在工作站照規格書模擬晶片"
          />
          {(() => {
            const sCore = spring({ frame: Math.max(0, frame - secToFrame(12.2)), fps, config: { damping: 16, stiffness: 125 } });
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
                底層標準：SystemC / TLM-2.0（C++ 系統級晶片與匯流排建模）
              </div>
            );
          })()}
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {[
              { name: "QEMU", sub: "開源高速指令集／全系統軟體模擬", cueSec: 14.5 },
              { name: "Synopsys VDK", sub: "企業級 Virtualizer 虛擬開發套件", cueSec: 15.7 },
              { name: "Cadence Helium", sub: "商用虛擬與混合模擬整合平台", cueSec: 17.5 },
              { name: "Siemens PAVE360", sub: "數位分身與系統級軟硬體整合模擬", cueSec: 19.5 },
              { name: "Arm FVP (Fast Models)", sub: "基於 Fast Models 的官方標準虛擬平台", cueSec: 22.2 },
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
          {frame >= secToFrame(25.0) && (
            <div style={{ padding: "10px 16px", borderRadius: 12, backgroundColor: THEME.cyanBg, borderLeft: `4px solid ${THEME.cyan}`, fontSize: 17, fontWeight: 700, color: THEME.textPrimary }}>
              特色：完全不需要硬體實作，直接照著規格書在工作站上模擬晶片行為
            </div>
          )}
        </div>
      </SubShot>

      {/* Shot 4.2: Double #2 — RTL Simulation (27.6s - 32.85s) */}
      <SubShot startSec={27.6} endSec={32.85} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch02_s01_rtl.png"
          durationInFrames={secToFrame(6)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.92) 0%, rgba(11,16,32,0.68) 48%, rgba(11,16,32,0.02) 100%)"
        />
        <div style={{ position: "relative", zIndex: 2, padding: "110px 68px 154px 68px", width: 820, display: "flex", flexDirection: "column", gap: 24 }}>
          <StepBar activeIdx={1} />
          <BilingualHeader
            eyebrow="DOUBLE 02 · 硬體級模擬"
            eyebrowColor={THEME.cobalt}
            titleEn="RTL Simulation"
            titleZh="直接執行實際硬體程式碼 (Verilog / SV)"
          />
          <div style={{ padding: "22px 26px", borderRadius: 16, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${THEME.cobalt}` }}>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: "#93C5FD", marginBottom: 10 }}>
              INDUSTRY RTL SIMULATORS
            </div>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>
              Synopsys VCS · Cadence Xcelium · Verilator
            </div>
            <div style={{ marginTop: 12, fontSize: 19, color: THEME.textSecondary }}>
              在伺服器上逐拍（Cycle-by-Cycle）模擬真實電晶體邏輯閘與訊號波形。
            </div>
          </div>
        </div>
      </SubShot>

      {/* Shot 4.3: Double #3 — Hardware Emulator (32.85s - 45.15s) */}
      <SubShot startSec={32.85} endSec={45.15} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch02_s01_emu.png"
          durationInFrames={secToFrame(13)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.94) 0%, rgba(11,16,32,0.68) 48%, rgba(11,16,32,0.02) 100%)"
        />
        <div style={{ position: "relative", zIndex: 2, padding: "110px 68px 154px 68px", width: 830, display: "flex", flexDirection: "column", gap: 22 }}>
          <StepBar activeIdx={2} />
          <BilingualHeader
            eyebrow="DOUBLE 03 · 企業級發光大機櫃"
            eyebrowColor="#A5B4FC"
            titleEn="Hardware Emulator"
            titleZh="企業級硬體模擬器：三大主力平台"
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { name: "Synopsys ZeBu", desc: "高密度架構，全晶片訊號波形除錯", cueSec: 38.2 },
              { name: "Cadence Palladium", desc: "大型資料中心級硬體加速模擬機櫃", cueSec: 41.0 },
              { name: "Siemens Veloce", desc: "企業級軟硬體協同模擬加速系統", cueSec: 43.3 },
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
                  }}
                >
                  <span style={{ fontFamily: THEME.fontMono, fontSize: 22, fontWeight: 800, color: "#A5B4FC" }}>{item.name}</span>
                  <span style={{ fontSize: 18, color: THEME.textSecondary }}>{item.desc}</span>
                </div>
              );
            })}
          </div>
        </div>
      </SubShot>

      {/* Shot 4.4: Double #4 — FPGA Prototyping (45.15s - 58.27s) */}
      <SubShot startSec={45.15} endSec={58.27} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch02_s01_fpga.png"
          durationInFrames={secToFrame(14)}
          overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.94) 0%, rgba(11,16,32,0.68) 48%, rgba(11,16,32,0.02) 100%)"
        />
        <div style={{ position: "relative", zIndex: 2, padding: "110px 68px 154px 68px", width: 850, display: "flex", flexDirection: "column", gap: 22 }}>
          <StepBar activeIdx={3} />
          <BilingualHeader
            eyebrow="DOUBLE 04 · 高速原型驗證"
            eyebrowColor={THEME.emerald}
            titleEn="FPGA Prototyping"
            titleZh="FPGA 原型平台：業界代表系統"
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { name: "Synopsys ZeBu EP & HAPS", desc: "可擴展多顆 FPGA 模組化原型平台", cueSec: 49.1 },
              { name: "Cadence Protium", desc: "與 Palladium 共享編譯流程之高速原型", cueSec: 52.0 },
              { name: "Siemens Veloce proFPGA", desc: "模組化高速系統軟體與週邊驗證平台", cueSec: 54.0 },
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
                  }}
                >
                  <span style={{ fontFamily: THEME.fontMono, fontSize: 21, fontWeight: 800, color: "#6EE7B7" }}>{item.name}</span>
                  <span style={{ fontSize: 18, color: THEME.textSecondary }}>{item.desc}</span>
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
    nameZh: "虛擬平台",
    speedPct: 95,
    speedTxt: "100+ MIPS (幾分鐘開機跑完整 OS)",
    acc: "無精準時序 (抓不到 RTL 錯)",
    vis: "高軟體可見度",
    cost: "低硬體成本 · 高建模工時",
    color: THEME.cyan,
    start: 5.9,
    end: 16.9,
  },
  {
    nameEn: "RTL Simulation",
    nameZh: "RTL 模擬",
    speedPct: 14,
    speedTxt: "Hz–KHz (全晶片開 OS 需數十萬分鐘)",
    acc: "100% 拍對拍跟真晶片一樣",
    vis: "100% 訊號全可見",
    cost: "太慢，無法跑完整軟體",
    color: THEME.cobalt,
    start: 16.9,
    end: 27.2,
  },
  {
    nameEn: "Hardware Emulator",
    nameZh: "硬體模擬器",
    speedPct: 62,
    speedTxt: "每秒 1–2 百萬拍 (1–5 MHz)",
    acc: "拍對拍硬體模擬",
    vis: "每條訊號都看得到",
    cost: "機櫃極度昂貴 · 資源稀缺",
    color: THEME.indigo,
    start: 27.2,
    end: 34.4,
  },
  {
    nameEn: "FPGA Prototyping",
    nameZh: "FPGA 原型",
    speedPct: 84,
    speedTxt: "10–50+ MHz (接近真實速度)",
    acc: "切分後 RTL 硬體",
    vis: "除錯訊號探測受限",
    cost: "大晶片須改電路切分才能塞入",
    color: THEME.emerald,
    start: 34.4,
    end: 39.4,
  },
];

export const Ch02S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;
  const nowSec = frame / fps;

  const s5aHeader = spring({ frame: Math.max(0, frame - secToFrame(0.5)), fps, config: { damping: 18, stiffness: 115 } });
  const s5bHeader = spring({ frame: Math.max(0, frame - secToFrame(39.5)), fps, config: { damping: 18, stiffness: 115 } });
  const s5bCpu = spring({ frame: Math.max(0, frame - secToFrame(41.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s5bIp = spring({ frame: Math.max(0, frame - secToFrame(44.6)), fps, config: { damping: 16, stiffness: 120 } });
  const s5bWarn = spring({ frame: Math.max(0, frame - secToFrame(48.8)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 5A: Row-by-Row Spotlight Quantitative Matrix (0.0s - 39.4s) */}
      <SubShot startSec={0} endSec={39.4} sceneDurationInFrames={dur}>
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
          <BilingualHeader
            eyebrow="PHYSICAL LIMITS · 四種替身的極限比較"
            titleEn="Speed vs. Accuracy vs. Cost: No Free Lunch"
            titleZh="各自有絕活，卻也各自卡在物理極限上"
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
              <span>平台 PLATFORM</span>
              <span>速度 SPEED (LOG)</span>
              <span>精準度 ACCURACY</span>
              <span>可見度 VISIBILITY</span>
              <span>痛點／成本 TRADEOFF</span>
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
                    <div style={{ fontSize: 22, fontWeight: 800, color: r.color }}>{r.nameZh}</div>
                    <div style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.textSecondary }}>{r.nameEn}</div>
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

      {/* Shot 5B: Dedicated Hybrid Emulation Cutaway (39.4s - 52.93s) */}
      <SubShot startSec={39.4} endSec={52.93} sceneDurationInFrames={dur}>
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
          <BilingualHeader
            eyebrow="INDUSTRY WORKAROUND · 混合模擬加速架構"
            eyebrowColor={THEME.amber}
            titleEn="Hybrid Emulation: 10x+ Faster Co-Simulation"
            titleZh="把成熟 CPU 跑虛擬模型、新 IP 放進 Emulator 加速十幾倍"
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
              <div style={{ marginTop: 8, fontSize: 30, fontWeight: 800, color: THEME.textPrimary }}>成熟 CPU 核心 · Proven CPU</div>
              <div style={{ marginTop: 10, fontSize: 19, color: THEME.textSecondary }}>
                跑在 <strong style={{ color: THEME.cyan }}>Virtual Model 虛擬模型</strong> 上，快速開機並執行作業系統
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
                ◄── CO-SIM ──►
                <div style={{ fontSize: 24, marginTop: 4, color: THEME.amber }}>10x+ 加速</div>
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
              <div style={{ marginTop: 8, fontSize: 30, fontWeight: 800, color: THEME.textPrimary }}>新設計 IP · New IP RTL</div>
              <div style={{ marginTop: 10, fontSize: 19, color: THEME.textSecondary }}>
                放進 <strong style={{ color: "#A5B4FC" }}>Hardware Emulator 模擬器</strong>，保留訊號層級完整可見度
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
            <span style={{ fontSize: 24, fontWeight: 800, color: "#FECACA" }}>
              依然無解的人力枷鎖：背後仍然得靠大量工程師手工搭建、對接與維護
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

  // Shot 6A cues (0.0s - 24.8s)
  const s6aHeader = spring({ frame: Math.max(0, frame - secToFrame(0.5)), fps, config: { damping: 18, stiffness: 115 } });
  const s6aTitle = spring({ frame: Math.max(0, frame - secToFrame(7.2)), fps, config: { damping: 16, stiffness: 120 } });
  const s6aEv1 = spring({ frame: Math.max(0, frame - secToFrame(15.0)), fps, config: { damping: 16, stiffness: 125 } });
  const s6aEv2 = spring({ frame: Math.max(0, frame - secToFrame(17.2)), fps, config: { damping: 16, stiffness: 125 } });
  const s6aEv3 = spring({ frame: Math.max(0, frame - secToFrame(19.5)), fps, config: { damping: 16, stiffness: 125 } });
  const s6aWeekly = spring({ frame: Math.max(0, frame - secToFrame(22.6)), fps, config: { damping: 16, stiffness: 125 } });

  // Shot 6B cues (24.8s - 41.6s)
  const s6bMod1 = spring({ frame: Math.max(0, frame - secToFrame(26.4)), fps, config: { damping: 16, stiffness: 125 } });
  const s6bMod2 = spring({ frame: Math.max(0, frame - secToFrame(29.2)), fps, config: { damping: 16, stiffness: 125 } });
  const s6bMod3 = spring({ frame: Math.max(0, frame - secToFrame(31.0)), fps, config: { damping: 16, stiffness: 125 } });
  const s6bMod4 = spring({ frame: Math.max(0, frame - secToFrame(32.2)), fps, config: { damping: 16, stiffness: 125 } });
  const s6bQuarters = spring({ frame: Math.max(0, frame - secToFrame(33.5)), fps, config: { damping: 16, stiffness: 120 } });
  const isOutOfSync = nowSec >= 37.6;

  // Shot 6C cues (41.6s - 48.47s)
  const s6cPanel = spring({ frame: Math.max(0, frame - secToFrame(41.8)), fps, config: { damping: 16, stiffness: 120 } });

  // Live SoC mutation values in Shot 6A SVG
  const sramBig = nowSec >= 15.0;
  const dmaQuad = nowSec >= 17.2;
  const busWide = nowSec >= 19.5;

  const mods6b = [
    { label: "01 手寫 SystemC 虛擬平台", sub: "Manual VP Model", s: s6bMod1, targetX: 1120, targetY: 270, startY: 326 },
    { label: "02 黃金參考模型", sub: "Golden Ref Model", s: s6bMod2, targetX: 1580, targetY: 280, startY: 422 },
    { label: "03 初期韌體程式", sub: "Early Firmware", s: s6bMod3, targetX: 1110, targetY: 730, startY: 518 },
    { label: "04 OS 驅動程式", sub: "OS Drivers", s: s6bMod4, targetX: 1590, targetY: 720, startY: 614 },
  ];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 6A: Spec Churn Live Mutating Blueprint (0.0s - 24.8s) */}
      <SubShot startSec={0} endSec={24.8} sceneDurationInFrames={dur}>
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
          <BilingualHeader
            eyebrow="THE FATAL BOTTLENECK · 傳統流程更致命的痛點"
            eyebrowColor={THEME.red}
            titleEn="Spec Churn During Early Exploration"
            titleZh="早期架構探索期：規格書本身會持續變更"
            opacity={s6aHeader}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 36, alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ opacity: s6aTitle, fontSize: 21, fontWeight: 700, color: THEME.textSecondary }}>
                團隊還沒凍結 RTL，還在反覆調整以下硬體規格：
              </div>

              {[
                { tag: "SPEC v1.1", text: "反覆權衡記憶體大小 · Memory Sizing", s: s6aEv1 },
                { tag: "SPEC v1.2", text: "增減 DMA 通道數量 · +/- DMA Channels", s: s6aEv2 },
                { tag: "SPEC v1.3", text: "調整匯流排寬度與暫存器位址 · Bus Width & Reg Map", s: s6aEv3 },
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
                結果：規格書幾乎每週都在改！(Weekly Spec Churn)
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

      {/* Shot 6B: 4 Manual Codebases Shatter Out of Sync (24.8s - 41.6s) */}
      <SubShot startSec={24.8} endSec={41.6} sceneDurationInFrames={dur}>
        <AiIllustrationBackdrop
          src="assets/illustrations/ch02_s03.png"
          durationInFrames={secToFrame(18)}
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
          <BilingualHeader
            eyebrow="MANUAL REWORK CASCADE · 手工維護的連鎖災難"
            eyebrowColor={isOutOfSync ? THEME.red : THEME.cyan}
            titleEn="Four Manual Codebases Drift Out of Sync"
            titleZh={isOutOfSync ? "規格一改，這四套手工程式碼立刻對不上號！" : "靠人力手寫這四套程式碼，搭第一版就要好幾季"}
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
                  {isOutOfSync ? "OUT OF SYNC · 全部重工 !" : "MANUAL CODE (好幾季)"}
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
            {isOutOfSync ? "四份手寫程式碼互不相容 ── 每次規格微調都面臨全面重寫！" : "光是從零搭出第一版就得耗費好幾季人力工時…"}
          </div>
        </div>
      </SubShot>

      {/* Shot 6C: Retreat to Whiteboard Guessing (41.6s - 48.47s) */}
      <SubShot startSec={41.6} endSec={48.47} sceneDurationInFrames={dur}>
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
            <BilingualHeader
              eyebrow="THE INDUSTRY RETREAT · 業界無奈的現實"
              eyebrowColor={THEME.red}
              titleEn="Skipping Verification -> Whiteboard Guessing"
              titleZh="最後乾脆跳過驗證，退回會議室白板憑經驗估算"
            />
            <div style={{ padding: "22px 26px", borderRadius: 16, backgroundColor: "rgba(45, 14, 22, 0.92)", border: `2px solid ${THEME.red}`, fontSize: 22, fontWeight: 700, color: "#FECACA", lineHeight: 1.5 }}>
              當規格變更速度遠大於人工建模速度，團隊只能靠經驗直覺拍板 ── 直接把未經系統驗證的風險帶進投片階段。
            </div>
          </div>

          {/* Right Stylized Architectural SVG: Conference Glass Whiteboard vs Skipped Terminal */}
          <div style={{ display: "flex", justifyContent: "center" }}>
            <svg width="780" height="500" viewBox="0 0 780 500">
              <rect x="40" y="30" width="700" height="360" rx="18" fill="rgba(15, 23, 42, 0.92)" stroke="#64748B" strokeWidth="2.5" />
              <text x="72" y="72" fill="#94A3B8" fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
                CONFERENCE ROOM WHITEBOARD · 經驗估算草圖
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
                「照上一代經驗大概夠用吧？」
              </text>
              <text x="390" y="325" textAnchor="middle" fill={THEME.red} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
                HIGH TAPE-OUT RISK · ZERO PRE-SILICON PROOF
              </text>

              {/* Dimmed skipped simulation monitor at bottom right */}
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
  { num: "01", zh: "同步更新虛擬平台", en: "Auto-Synced VP", cueSec: 30.4 },
  { num: "02", zh: "黃金參考模型", en: "Golden Ref Model", cueSec: 31.8 },
  { num: "03", zh: "早期韌體與驅動", en: "SW & Driver Stack", cueSec: 33.4 },
  { num: "04", zh: "確定式硬體 RTL", en: "Deterministic RTL", cueSec: 35.7 },
  { num: "05", zh: "AI 自動追波形除錯", en: "AI Waveform Debug", cueSec: 37.0 },
];

export const Ch02S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  // Shot 7A cues (0.0s - 22.6s)
  const s7aHeader = spring({ frame: Math.max(0, frame - secToFrame(0.5)), fps, config: { damping: 18, stiffness: 115 } });
  const s7aNaive = spring({ frame: Math.max(0, frame - secToFrame(5.2)), fps, config: { damping: 16, stiffness: 120 } });
  const s7aStrike = interpolate(frame, [secToFrame(14.7), secToFrame(17.0)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s7aTilt = interpolate(frame, [secToFrame(15.0), secToFrame(18.5)], [0, 9.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s7aWarn = spring({ frame: Math.max(0, frame - secToFrame(17.5)), fps, config: { damping: 16, stiffness: 120 } });

  // Shot 7B cues (22.6s - 44.37s)
  const s7bHeader = spring({ frame: Math.max(0, frame - secToFrame(22.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s7bEngine = spring({ frame: Math.max(0, frame - secToFrame(27.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s7bGauge = spring({ frame: Math.max(0, frame - secToFrame(38.5)), fps, config: { damping: 16, stiffness: 120 } });
  const weeksPct = interpolate(frame, [secToFrame(39.0), secToFrame(42.5)], [100, 22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot 7A: Wrong Path — Naive LLM Only at RTL Crumbles Under Spec Churn (0.0s - 22.6s) */}
      <SubShot startSec={0} endSec={22.6} sceneDurationInFrames={dur}>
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
          <BilingualHeader
            eyebrow="THE AI TURNING POINT · AI 改寫規則的十字路口"
            eyebrowColor={THEME.amber}
            titleEn="The Naive Trap: Putting AI Only at RTL"
            titleZh="第一反應叫 LLM 直接寫 Verilog？地基沒穩就急著砌磚"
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
                  WRONG PATH · 只把 AI 塞在寫 RTL 那一關
                </div>
                <div style={{ position: "relative", display: "inline-block" }}>
                  <span style={{ fontSize: 34, fontWeight: 800, color: s7aStrike > 0.5 ? "#94A3B8" : THEME.textPrimary }}>
                    Evolving Spec ──► LLM ──► Verilog?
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
                規格地基還沒穩就急著砌 RTL 磚牆 ── 規格一改，照樣全部推倒重來！
              </div>
            </div>

            {/* Right Animated Brick-Wall-on-Unstable-Spec SVG */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <svg width="700" height="470" viewBox="0 0 700 470">
                {/* Shifting Spec Foundation */}
                <g transform={`translate(${s7aTilt * 1.4}, 0)`}>
                  <rect x="55" y="345" width="590" height="72" rx="14" fill="rgba(120, 53, 15, 0.55)" stroke={s7aStrike > 0.3 ? THEME.red : THEME.amber} strokeWidth="3" />
                  <text x="350" y="388" textAnchor="middle" fill="#FDE68A" fontSize="18" fontWeight="800">
                    UNSTABLE SPEC FOUNDATION · 持續變動的規格地基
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

      {/* Shot 7B: Right Path — AI-Driven Pre-RTL Shift-Left & Quarters -> Weeks Compression (22.6s - 44.37s) */}
      <SubShot startSec={22.6} endSec={44.37} sceneDurationInFrames={dur}>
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
          <BilingualHeader
            eyebrow="THE RIGHT PATH · AI-DRIVEN CHIP DESIGN"
            eyebrowColor={THEME.cyan}
            titleEn="Shift-Left: Start Directly at Pre-RTL"
            titleZh="直接從 Pre-RTL 著手：自動把變動規格轉成同步替身與完整軟體"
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
                持續變動規格書 · Evolving Spec
              </div>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 24, fontWeight: 800, color: THEME.cyan }}>──►</div>
              <div style={{ padding: "16px 32px", borderRadius: 16, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2.5px solid ${THEME.cyan}`, fontSize: 24, fontWeight: 800, color: THEME.textPrimary, boxShadow: "0 0 28px rgba(34,211,238,0.22)" }}>
                AI Shift-Left Pre-RTL Engine
              </div>
            </div>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald, letterSpacing: "0.08em" }}>
              ▼ SYNCHRONIZED AUTO-GENERATION ACROSS ALL 5 STAGES ▼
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
                  <div style={{ fontSize: 20, fontWeight: 800, color: THEME.textPrimary }}>{p.zh}</div>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 700, color: THEME.emerald }}>{p.en}</div>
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
                EXPLORATION CYCLE COMPRESSION · 前端探索週期壓縮
              </div>
              <div style={{ marginTop: 4, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>
                將過去以「季」計算的前端探索，壓縮到以「週」完成！
              </div>
            </div>

            <div style={{ width: 420 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, marginBottom: 8 }}>
                <span style={{ color: THEME.textMuted }}>QUARTERS (季)</span>
                <span style={{ color: THEME.emerald }}>──► WEEKS (週)</span>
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
