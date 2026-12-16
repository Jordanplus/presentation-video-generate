import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { BilingualHeader, secToFrame, SubShot } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch03S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  // Shot A: Traditional Serial Delay (0.0s - 16.2s)
  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Serial = spring({ frame: Math.max(0, frame - secToFrame(7.5)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Blocked = spring({ frame: Math.max(0, frame - secToFrame(11.7)), fps, config: { damping: 16, stiffness: 120 } });

  // Shot B: AI Parallel Launch (16.2s - 37.63s)
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(16.3)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Inputs = spring({ frame: Math.max(0, frame - secToFrame(17.5)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Ignite = spring({ frame: Math.max(0, frame - secToFrame(23.6)), fps, config: { damping: 15, stiffness: 115 } });
  const s2Outputs = spring({ frame: Math.max(0, frame - secToFrame(30.8)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Traditional Serial Relay Bottleneck */}
      <SubShot startSec={0} endSec={16.2} sceneDurationInFrames={dur}>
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
            eyebrow="AI BREAKTHROUGH START · AI 破局起點"
            eyebrowColor={THEME.amber}
            titleEn="Traditional Flow: Serial Waiting Relay"
            titleZh="傳統串行流程：規格未定、RTL 未凍結，軟體只能苦等"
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
              SERIAL WATERFALL TIMELINE · 漫長的硬體前置依賴
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 40px 1fr 40px 1fr 40px 1.2fr", gap: 10, alignItems: "center" }}>
              {[
                { label: "規格持續變更\nSpec Unsettled", c: THEME.amber },
                null,
                { label: "RTL 尚未凍結\nRTL Unfrozen", c: THEME.amber },
                null,
                { label: "等待 FPGA / 晶片\nWait HW Complete", c: THEME.textMuted },
                null,
                { label: "軟體團隊空等 9+ 個月\nSW BLOCKED / IDLE", c: THEME.red, blocked: true },
              ].map((b, i) =>
                b === null ? (
                  <div key={i} style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 24, color: THEME.red, fontWeight: 800 }}>──►</div>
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
            過去在硬體就緒之前，整個軟體與韌體研發幾乎完全被鎖死。
          </div>
        </div>
      </SubShot>

      {/* Shot B: AI-Driven Parallel Launch at Virtual Platform Stage */}
      <SubShot startSec={16.2} endSec={37.63} sceneDurationInFrames={dur}>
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
            eyebrow="AI-DRIVEN PARALLEL LAUNCH · 虛擬平台直接點火"
            eyebrowColor={THEME.cyan}
            titleEn="Start at Pre-Silicon: Parallel Generation"
            titleZh="只要有方塊圖、規格書與記憶體映射表，AI 同步產出四大資產"
            align="center"
            opacity={s2Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "0.95fr 180px 1.25fr", gap: 18, alignItems: "center" }}>
            {/* Left Inputs */}
            <div style={{ opacity: s2Inputs, display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                { en: "Concept Block Diagram", zh: "概念方塊圖" },
                { en: "System Specification", zh: "系統規格書" },
                { en: "Memory & Register Map", zh: "記憶體映射表" },
              ].map((inp) => (
                <div
                  key={inp.en}
                  style={{
                    padding: "18px 22px",
                    borderRadius: 14,
                    backgroundColor: "rgba(15, 23, 42, 0.94)",
                    border: `1.5px solid ${THEME.cyan}`,
                  }}
                >
                  <div style={{ fontSize: 22, fontWeight: 800, color: THEME.textPrimary }}>{inp.zh}</div>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.cyan, marginTop: 2 }}>{inp.en}</div>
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
                <div style={{ marginTop: 6, fontSize: 22, fontWeight: 800, color: THEME.textPrimary }}>虛擬平台點火</div>
                <div style={{ marginTop: 4, fontFamily: THEME.fontMono, fontSize: 13, color: THEME.emerald }}>PARALLEL BRANCH</div>
              </div>
            </div>

            {/* Right 4 Synchronized Assets */}
            <div style={{ opacity: s2Outputs, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {[
                { num: "01", zh: "SystemC 虛擬平台", en: "Executable VP", col: THEME.cyan },
                { num: "02", zh: "黃金參考模型", en: "Golden Ref Model", col: THEME.cobalt },
                { num: "03", zh: "初期韌體與開機碼", en: "FW & Bootloader", col: THEME.indigo },
                { num: "04", zh: "OS 驅動與 HAL", en: "Drivers & HAL", col: THEME.emerald },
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
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: out.col }}>ASSET {out.num}</div>
                  <div style={{ marginTop: 6, fontSize: 22, fontWeight: 800, color: THEME.textPrimary }}>{out.zh}</div>
                  <div style={{ marginTop: 4, fontFamily: THEME.fontMono, fontSize: 13, color: THEME.textSecondary }}>{out.en}</div>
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
            從同一份結構化規格出發 ── 軟體與硬體替身在第一個月同步啟動！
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

  // Shot A (0.0s - 15.2s)
  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Step1 = spring({ frame: Math.max(0, frame - secToFrame(4.9)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Step2 = spring({ frame: Math.max(0, frame - secToFrame(9.2)), fps, config: { damping: 16, stiffness: 120 } });

  // Shot B (15.2s - 46.40s)
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(15.4)), fps, config: { damping: 18, stiffness: 115 } });
  const s2C1 = spring({ frame: Math.max(0, frame - secToFrame(19.8)), fps, config: { damping: 16, stiffness: 125 } });
  const s2C2 = spring({ frame: Math.max(0, frame - secToFrame(24.9)), fps, config: { damping: 16, stiffness: 125 } });
  const s2C3 = spring({ frame: Math.max(0, frame - secToFrame(28.2)), fps, config: { damping: 16, stiffness: 125 } });
  const s2C4 = spring({ frame: Math.max(0, frame - secToFrame(31.1)), fps, config: { damping: 16, stiffness: 125 } });
  const isResynced = nowSec >= 36.4;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Prose Spec -> Machine-Readable Contract (0.0s - 15.2s) */}
      <SubShot startSec={0} endSec={15.2} sceneDurationInFrames={dur}>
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
            eyebrow="TAMING SPEC CHURN · 終結規格變更噩夢的關鍵"
            eyebrowColor={THEME.cyan}
            titleEn="Prose Spec -> Machine-Readable Contract"
            titleZh="先把自然語言規格，轉成機器可讀的結構化契約"
            align="center"
            opacity={s1Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 1.2fr", gap: 18, alignItems: "center" }}>
            <div style={{ opacity: s1Step1, padding: "32px 26px", borderRadius: 18, backgroundColor: "rgba(30, 41, 59, 0.72)", border: `2px solid ${THEME.amber}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>RAW INPUT</div>
              <div style={{ marginTop: 8, fontSize: 30, fontWeight: 800, color: THEME.textPrimary }}>自然語言規格書</div>
              <div style={{ marginTop: 10, fontSize: 18, color: THEME.textSecondary }}>
                Word / PDF / Architecture Docs（人腦閱讀、模糊且容易隨著每週修改與實作脫節）
              </div>
            </div>

            <div style={{ opacity: s1Step1, textAlign: "center", fontFamily: THEME.fontMono, fontSize: 28, fontWeight: 800, color: THEME.cyan }}>
              ──►
            </div>

            <div style={{ opacity: s1Step2, padding: "28px 28px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2.5px solid ${THEME.cyan}`, display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>SINGLE SOURCE OF TRUTH CONTRACT</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>結構化硬體契約 (Machine-Readable)</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 6 }}>
                <div style={{ padding: "12px 14px", borderRadius: 10, backgroundColor: "rgba(11,18,34,0.88)", border: `1px solid ${THEME.cyan}` }}>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.cyan }}>Bus Topology</div>
                  <div style={{ fontSize: 15, color: THEME.textSecondary, marginTop: 4 }}>匯流排拓撲與記憶體映射</div>
                </div>
                <div style={{ padding: "12px 14px", borderRadius: 10, backgroundColor: "rgba(11,18,34,0.88)", border: `1px solid ${THEME.emerald}` }}>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald }}>IP-XACT &amp; SystemRDL</div>
                  <div style={{ fontSize: 15, color: THEME.textSecondary, marginTop: 4 }}>精確暫存器位址與欄位定義</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ opacity: s1Step2, textAlign: "center", fontSize: 20, fontWeight: 700, color: THEME.cyan }}>
            有了單一事實來源（Single Source of Truth），接下來就能一鍵聯動生成！
          </div>
        </div>
      </SubShot>

      {/* Shot B: 1 Contract -> 4 Outputs + Weekly Re-Sync Pulse (15.2s - 46.40s) */}
      <SubShot startSec={15.2} endSec={46.4} sceneDurationInFrames={dur}>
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
            eyebrow="ONE CONTRACT · FOUR SYNCHRONIZED OUTPUTS"
            eyebrowColor={isResynced ? THEME.emerald : THEME.cyan}
            titleEn="One Contract Drives All Four Codebases"
            titleZh={isResynced ? "規格每週微調？更新契約，四套資產一鍵同步對齊！" : "LLM 編排引擎從同一契約，同時產出與更新四套關鍵資產"}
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
            {isResynced ? "SPEC v1.x UPDATED ──► AUTO RE-SYNC TRIGGERED ✓" : "STRUCTURED CONTRACT (SystemRDL / IP-XACT) ──► LLM ORCHESTRATOR"}
          </div>

          {/* 4 Synchronized Module Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {[
              { num: "01", zh: "SystemC / TLM-2.0\n虛擬平台", en: "Executable VP", s: s2C1, col: THEME.cyan },
              { num: "02", zh: "黃金參考模型", en: "Golden Ref Model", s: s2C2, col: THEME.cobalt },
              { num: "03", zh: "初期韌體與開機程式", en: "Firmware / Bootloader", s: s2C3, col: THEME.indigo },
              { num: "04", zh: "OS 驅動程式與 HAL", en: "Linux/RTOS Drivers & HAL", s: s2C4, col: THEME.emerald },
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
                  <div style={{ marginTop: 10, fontSize: 23, fontWeight: 800, color: THEME.textPrimary, whiteSpace: "pre-line", lineHeight: 1.25 }}>
                    {c.zh}
                  </div>
                  <div style={{ marginTop: 6, fontFamily: THEME.fontMono, fontSize: 13, color: THEME.textSecondary }}>{c.en}</div>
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

  // Shot A: Zero RTL + Booting Real RTOS/Linux in Weeks (0.0s - 20.9s)
  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1ZeroRtl = spring({ frame: Math.max(0, frame - secToFrame(3.1)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Term = spring({ frame: Math.max(0, frame - secToFrame(10.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Line1 = spring({ frame: Math.max(0, frame - secToFrame(11.0)), fps, config: { damping: 16, stiffness: 125 } });
  const s1Line2 = spring({ frame: Math.max(0, frame - secToFrame(14.4)), fps, config: { damping: 16, stiffness: 125 } });
  const s1Line3 = spring({ frame: Math.max(0, frame - secToFrame(16.8)), fps, config: { damping: 16, stiffness: 125 } });

  // Shot B: Month-1 Active SW & Algo Development (20.9s - 34.57s)
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(21.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Cards = spring({ frame: Math.max(0, frame - secToFrame(25.0)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch03_s03.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.78) 52%, rgba(11,16,32,0.28) 100%)"
      />

      {/* Shot A */}
      <SubShot startSec={0} endSec={20.9} sceneDurationInFrames={dur}>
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
            <BilingualHeader
              eyebrow="BEFORE FIRST RTL LINE · 寫出第一行 RTL 之前"
              eyebrowColor={THEME.cyan}
              titleEn="Booting Real OS Before RTL Exists"
              titleZh="連一行系統 RTL 都還沒寫，完整作業系統就已經開起來"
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
                僅憑 SystemC / TLM-2.0 虛擬平台即可全速運作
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
              VIRTUAL PLATFORM CONSOLE · 幾週內完成啟動
            </div>

            {[
              { tag: "[WEEK 2]", txt: "啟動真實 RTOS 與 OpenSBI · Real RTOS Booted", s: s1Line1, c: THEME.cyan },
              { tag: "[WEEK 3]", txt: "掛載完整 Linux 作業系統 · Full Linux Mounted", s: s1Line2, c: THEME.cobalt },
              { tag: "[WEEK 4]", txt: "開啟 Shell 執行目標應用真執行檔 · Real App Binary", s: s1Line3, c: THEME.emerald },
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
      <SubShot startSec={20.9} endSec={34.57} sceneDurationInFrames={dur}>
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
          <BilingualHeader
            eyebrow="ZERO IDLE WAIT · 軟體與演算法團隊不再空等半年"
            eyebrowColor={THEME.emerald}
            titleEn="Month 1: Active SW Tuning on Virtual Silicon"
            titleZh="概念剛定案的第一個月，就在虛擬晶片上展開實戰"
            opacity={s2Header}
          />

          <div style={{ opacity: s2Cards, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {[
              { en: "Driver & Firmware Debug", zh: "即時在虛擬晶片除錯", desc: "不用等實體板子，第一個月就解掉中斷、暫存器與開機流程 Bug。", col: THEME.cyan },
              { en: "Performance & Kernel Tuning", zh: "提前調效能與排程", desc: "直接對齊應用程式工作負載，找出記憶體延遲與快取熱點。", col: THEME.cobalt },
              { en: "Real AI / App Workload", zh: "跑真實工作負載", desc: "目標二進位執行檔提前數季跑通，為後續架構數據決策提供依據。", col: THEME.emerald },
            ].map((card) => (
              <div
                key={card.en}
                style={{
                  padding: "24px 22px",
                  borderRadius: 16,
                  backgroundColor: "rgba(11, 18, 34, 0.94)",
                  border: `2px solid ${card.col}`,
                }}
              >
                <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: card.col }}>{card.en.toUpperCase()}</div>
                <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: THEME.textPrimary }}>{card.zh}</div>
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

  // Shot A (0.0s - 19.8s)
  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Guess1 = spring({ frame: Math.max(0, frame - secToFrame(10.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Guess2 = spring({ frame: Math.max(0, frame - secToFrame(15.4)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Strike = interpolate(frame, [secToFrame(18.0), secToFrame(19.3)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Shot B (19.8s - 44.23s)
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(20.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Flow = spring({ frame: Math.max(0, frame - secToFrame(24.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Meters = spring({ frame: Math.max(0, frame - secToFrame(31.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Locked = spring({ frame: Math.max(0, frame - secToFrame(37.4)), fps, config: { damping: 15, stiffness: 120 } });
  const dseFill = interpolate(frame, [secToFrame(31.0), secToFrame(36.5)], [0.25, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: The Iron Rule vs. Whiteboard Guessing (0.0s - 19.8s) */}
      <SubShot startSec={0} endSec={19.8} sceneDurationInFrames={dur}>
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
            eyebrow="THE GOLDEN RULE · 一條核心鐵律"
            eyebrowColor={THEME.cyan}
            titleEn="Real Software Is the Yardstick of Architecture"
            titleZh="真實軟體，就是架構唯一的尺規"
            align="center"
            opacity={s1Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
            <div style={{ opacity: s1Guess1, padding: "28px 28px", borderRadius: 18, backgroundColor: "rgba(30, 20, 28, 0.88)", border: `2px dashed ${THEME.amber}`, position: "relative" }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>WHITEBOARD GUESS #1</div>
              <div style={{ marginTop: 10, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>「給 128 KB SRAM 應該夠吧？」</div>
              <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary }}>缺乏實際作業系統與應用工作負載驗證</div>
              <div style={{ position: "absolute", left: 24, top: "48%", width: `${s1Strike * 88}%`, height: 5, backgroundColor: THEME.red, borderRadius: 3 }} />
            </div>

            <div style={{ opacity: s1Guess2, padding: "28px 28px", borderRadius: 18, backgroundColor: "rgba(30, 20, 28, 0.88)", border: `2px dashed ${THEME.amber}`, position: "relative" }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>WHITEBOARD GUESS #2</div>
              <div style={{ marginTop: 10, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>「匯流排寬度設 64-bit 差不多吧？」</div>
              <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary }}>沒有量化多主控同步存取下的壅塞延遲</div>
              <div style={{ position: "absolute", left: 24, top: "48%", width: `${s1Strike * 88}%`, height: 5, backgroundColor: THEME.red, borderRadius: 3 }} />
            </div>
          </div>

          <div style={{ opacity: s1Guess1, textAlign: "center", fontSize: 20, fontWeight: 700, color: THEME.amber }}>
            靠直覺拍板定案，往往在實片跑真實 AI / OS 工作負載時才曝光瓶頸。
          </div>
        </div>
      </SubShot>

      {/* Shot B: Traffic-Driven Architecture DSE Gauges (19.8s - 44.23s) */}
      <SubShot startSec={19.8} endSec={44.23} sceneDurationInFrames={dur}>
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
            eyebrow="TRAFFIC-DRIVEN DSE · 數據驅動架構設計探索"
            eyebrowColor={THEME.emerald}
            titleEn="Size SRAM, FIFOs & NoC Bandwidth by Data"
            titleZh="把真實記憶體與 DMA 流量灌進虛擬平台，用數據定案硬體參數"
            align="center"
            opacity={s2Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "0.95fr 1.05fr", gap: 32, alignItems: "center" }}>
            <div style={{ opacity: s2Flow, display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ padding: "18px 22px", borderRadius: 14, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `1.5px solid ${THEME.cyan}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan }}>STEP 1 · REAL TRAFFIC</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: THEME.textPrimary, marginTop: 4 }}>真實應用程式記憶體與 DMA 流量</div>
              </div>
              <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 20, fontWeight: 800, color: THEME.cyan }}>▼</div>
              <div style={{ padding: "18px 22px", borderRadius: 14, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2px solid ${THEME.emerald}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.emerald }}>STEP 2 · AI ARCHITECTURE DSE</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: THEME.textPrimary, marginTop: 4 }}>AI 輔助虛擬平台分析壅塞點與頻寬</div>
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
                { label: "哪裡會塞車 · Bus Contention", pct: 74, val: "128-bit AXI Balanced ✓", col: THEME.cyan },
                { label: "Buffer 深度 · FIFO Watermark", pct: 68, val: "Depth 64 -> ZERO DROP ✓", col: THEME.cobalt },
                { label: "NoC 頻寬 · Interconnect BW", pct: 82, val: "51.2 GB/s Target Met ✓", col: THEME.emerald },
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
            ARCHITECTURE LOCKED BEFORE RTL ── 所有關鍵硬體參數在寫 RTL 前用數據定案！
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

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1NoThrow = spring({ frame: Math.max(0, frame - secToFrame(6.2)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(10.5)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Rail = interpolate(frame, [secToFrame(13.5), secToFrame(22.0)], [0.15, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const gates = [
    { nameZh: "虛擬平台", nameEn: "Virtual Platform", cue: 11.0, col: THEME.cyan },
    { nameZh: "RTL 模擬", nameEn: "RTL Simulation", cue: 15.8, col: THEME.cobalt },
    { nameZh: "硬體模擬器", nameEn: "Hardware Emulator", cue: 18.2, col: THEME.indigo },
    { nameZh: "FPGA 平台", nameEn: "FPGA Prototyping", cue: 19.6, col: THEME.emerald },
  ];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Never Throwaway Code (0.0s - 10.5s) */}
      <SubShot startSec={0} endSec={10.5} sceneDurationInFrames={dur}>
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
          <BilingualHeader
            eyebrow="ZERO THROWAWAY ASSETS · 資產絕不用完就丟"
            eyebrowColor={THEME.amber}
            titleEn="Your Golden Yardstick Lives Beyond VP"
            titleZh="在虛擬平台誕生的資產，成為整顆晶片一致的驗收標準"
            align="center"
            opacity={s1Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18 }}>
            {[
              { zh: "黃金參考模型", en: "Golden Ref Model" },
              { zh: "初期韌體", en: "Firmware Stack" },
              { zh: "作業系統驅動", en: "OS Drivers" },
              { zh: "真實軟體測試檔", en: "Real Test Binaries" },
            ].map((item) => (
              <div key={item.en} style={{ padding: "28px 20px", borderRadius: 16, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.cyan}`, textAlign: "center" }}>
                <div style={{ fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>{item.zh}</div>
                <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 14, color: THEME.cyan }}>{item.en}</div>
              </div>
            ))}
          </div>

          <div style={{ opacity: s1NoThrow, padding: "18px 26px", borderRadius: 14, backgroundColor: "rgba(6, 78, 59, 0.60)", border: `2px solid ${THEME.emerald}`, textAlign: "center", fontSize: 24, fontWeight: 800, color: "#D1FAE5" }}>
            NOT THROW-AWAY CODE ── 同一份實測執行檔與判準，直接貫穿所有硬體階段！
          </div>
        </div>
      </SubShot>

      {/* Shot B: 4-Gate Golden Thread Continuity Rail (10.5s - 26.60s) */}
      <SubShot startSec={10.5} endSec={26.6} sceneDurationInFrames={dur}>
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
            eyebrow="SINGLE ACCEPTANCE YARDSTICK · 貫穿四大晶片替身"
            eyebrowColor={THEME.emerald}
            titleEn="One Binary & Ref Model Across All Platforms"
            titleZh="從第一天到流片前夕，毫無規格漂移 (Zero Spec Drift)"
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
                  key={g.nameEn}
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
                  <div style={{ marginTop: 10, fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>{g.nameZh}</div>
                  <div style={{ marginTop: 6, fontFamily: THEME.fontMono, fontSize: 14, color: THEME.textSecondary }}>{g.nameEn}</div>
                </div>
              );
            })}
          </div>
        </div>
      </SubShot>
    </div>
  );
};
