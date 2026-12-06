import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { BilingualHeader, secToFrame, SubShot } from "../components/SubShotStage";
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

  // Shot A: SRAM Overflow Pre-RTL (0.0s - 28.7s)
  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Card = spring({ frame: Math.max(0, frame - secToFrame(10.4)), fps, config: { damping: 16, stiffness: 120 } });
  const sramPct = Math.round(
    interpolate(frame, [secToFrame(14.7), secToFrame(23.8)], [58, 104], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const isOverflow = nowSec >= 21.5;

  // Shot B: Economic Split Rescue (28.7s - 42.40s)
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(28.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Bad = spring({ frame: Math.max(0, frame - secToFrame(30.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Good = spring({ frame: Math.max(0, frame - secToFrame(34.7)), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch04_s01.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 52%, rgba(11,16,32,0.20) 100%)"
      />

      {/* Shot A */}
      <SubShot startSec={0} endSec={28.7} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "110px 68px 154px 68px", width: 860, display: "flex", flexDirection: "column", gap: 22 }}>
          <BilingualHeader
            eyebrow="CASE EXAMPLE #1 · 超早期實戰排雷"
            eyebrowColor={isOverflow ? THEME.red : THEME.cyan}
            titleEn="Pre-RTL Rescue: On-Chip SRAM Shortfall"
            titleZh="一行 RTL 都還沒寫，就揪出內建 SRAM 容量不夠用"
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

            <div style={{ fontSize: 20, fontWeight: 700, color: isOverflow ? "#FECACA" : THEME.textSecondary }}>
              {isOverflow
                ? "流量監測立刻亮紅燈：原定架構規格書的內建 SRAM 容納不下真實執行爆發量！"
                : "將真實 RTOS 與目標應用放上 AI 輔助虛擬平台即時跑測中…"}
            </div>
          </div>
        </div>
      </SubShot>

      {/* Shot B: Days vs Multi-Million Respin */}
      <SubShot startSec={28.7} endSec={42.4} sceneDurationInFrames={dur}>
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
          <BilingualHeader
            eyebrow="PRE-RTL SAVINGS · 實戰經濟效益"
            eyebrowColor={THEME.emerald}
            titleEn="Caught in Days vs. Multi-Million Mask Respin"
            titleZh="流片前抓到問題，幾天調配就排雷成功"
            opacity={s2Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
            <div style={{ opacity: s2Bad, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(45, 14, 22, 0.94)", border: `2px solid ${THEME.red}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.red }}>IF CAUGHT POST-SILICON</div>
              <div style={{ marginTop: 8, fontSize: 30, fontWeight: 800, color: "#FECACA" }}>災難性數千萬美元光罩重開</div>
              <div style={{ marginTop: 10, fontSize: 18, color: "#FCA5A5" }}>SRAM 實體面積已寫死在矽片上，只能退回晶圓廠重新投片。</div>
            </div>

            <div style={{ opacity: s2Good, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(6, 78, 59, 0.90)", border: `2.5px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald }}>CAUGHT ON PRE-RTL VP</div>
              <div style={{ marginTop: 8, fontSize: 30, fontWeight: 800, color: "#D1FAE5" }}>只花幾天調整記憶體配置 ✓</div>
              <div style={{ marginTop: 10, fontSize: 18, color: "#A7F3D0" }}>擴大容量並重新對齊匯流排，SRAM 峰值安全降至 72%，徹底排雷。</div>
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

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Cpu = spring({ frame: Math.max(0, frame - secToFrame(7.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Trad = spring({ frame: Math.max(0, frame - secToFrame(15.2)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(20.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Blocks = spring({ frame: Math.max(0, frame - secToFrame(28.0)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Evolving 64-bit RISC-V CVA6 Core (0.0s - 19.9s) */}
      <SubShot startSec={0} endSec={19.9} sceneDurationInFrames={dur}>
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
            eyebrow="CASE EXAMPLE #2 · 系統安全大幅左移"
            eyebrowColor={THEME.cyan}
            titleEn="Hardening an Evolving 64-bit RISC-V CPU"
            titleZh="連處理器核心本身都還在演化中，安全設計怎麼辦？"
            align="center"
            opacity={s1Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
            <div style={{ opacity: s1Cpu, padding: "28px 26px", borderRadius: 18, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>EVOLVING CORE COMPLEX</div>
              <div style={{ marginTop: 8, fontSize: 30, fontWeight: 800, color: THEME.textPrimary }}>64-bit RISC-V CVA6 核心</div>
              <div style={{ marginTop: 10, fontSize: 18, color: THEME.textSecondary }}>
                開源或客製化處理器在早期整合階段持續演化，微架構與管線仍在強化加固中。
              </div>
            </div>

            <div style={{ opacity: s1Trad, padding: "28px 26px", borderRadius: 18, backgroundColor: "rgba(30, 20, 28, 0.90)", border: `2px solid ${THEME.red}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.red }}>TRADITIONAL DELAY</div>
              <div style={{ marginTop: 8, fontSize: 30, fontWeight: 800, color: "#FECACA" }}>得等 CPU 穩定才加安全啟動</div>
              <div style={{ marginTop: 10, fontSize: 18, color: "#FCA5A5" }}>
                等到晶片快定案才補上信任鏈與記憶體隔離，往往太晚且難以修改核心介面。
              </div>
            </div>
          </div>
        </div>
      </SubShot>

      {/* Shot B: Dual-Platform TrustZone & Secure Boot Hardening (19.9s - 38.70s) */}
      <SubShot startSec={19.9} endSec={38.7} sceneDurationInFrames={dur}>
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
            eyebrow="SHIFT-LEFT SECURITY ARCHITECTURE · 邊演化邊體檢"
            eyebrowColor={THEME.emerald}
            titleEn="TrustZone & Secure Boot + Dual-Platform Lockstep"
            titleZh="超早期建出 TrustZone 等級隔離與 Secure Boot 信任鏈"
            align="center"
            opacity={s2Header}
          />

          <div style={{ opacity: s2Blocks, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
            {[
              { tag: "UNIT 01", zh: "TrustZone 等級硬體隔離", en: "Hardware Memory Isolation (PMP)", col: THEME.cyan },
              { tag: "UNIT 02", zh: "Secure Boot 信任鏈", en: "OTP + Immutable Boot ROM + Ed25519", col: THEME.cobalt },
              { tag: "UNIT 03", zh: "雙平台協同實戰體檢", en: "Golden VP ◄──► Verilator RTL", col: THEME.emerald },
            ].map((b) => (
              <div key={b.tag} style={{ padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${b.col}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: b.col }}>{b.tag}</div>
                <div style={{ marginTop: 10, fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>{b.zh}</div>
                <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 14, color: THEME.textSecondary }}>{b.en}</div>
              </div>
            ))}
          </div>

          <div style={{ opacity: s2Blocks, padding: "16px 24px", borderRadius: 14, backgroundColor: "rgba(6, 78, 59, 0.55)", border: `1.5px solid ${THEME.emerald}`, textAlign: "center", fontSize: 21, fontWeight: 800, color: "#D1FAE5" }}>
            直接用真實安全攻防實戰幫演化中的 CPU 體檢，流片前就抓出特權漏洞！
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

  const s1Card = spring({ frame: Math.max(0, frame - secToFrame(8.6)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Card = spring({ frame: Math.max(0, frame - secToFrame(21.2)), fps, config: { damping: 16, stiffness: 120 } });
  const s3Card = spring({ frame: Math.max(0, frame - secToFrame(29.8)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Stage 1 OTP Controller (0.0s - 21.1s) */}
      <SubShot startSec={0} endSec={21.1} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="ROOT OF TRUST CHAIN (STAGE 1 OF 3) · 完整硬體到韌體防線"
            eyebrowColor={THEME.amber}
            titleEn="Stage 1: Write-Once OTP Controller"
            titleZh="底層防線：只能「由 0 燒成 1」的不可逆 OTP 控制器"
            align="center"
          />
          <div style={{ opacity: s1Card, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {[
              { tag: "0 -> 1 ONLY FUSE", zh: "單向永久燒錄", desc: "只能從 0 燒成 1，寫入後無法抹除回退。" },
              { tag: "NON-IDEMPOTENT SPACE", zh: "禁止推測讀取區間", desc: "防止 CPU 推測執行（Speculative Read）偷讀秘密位元。" },
              { tag: "SB_EN + PK_HASH + LOCK", zh: "開機後立刻寫入 LOCK", desc: "存放啟用旗標與公鑰雜湊，啟動鎖死暫存器。" },
            ].map((item) => (
              <div key={item.tag} style={{ padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${THEME.amber}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>{item.tag}</div>
                <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: THEME.textPrimary }}>{item.zh}</div>
                <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.45 }}>{item.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: THEME.cyan }}>
            OTP HARDWARE BASE SEALED ──► HANDING CONTROL TO IMMUTABLE BOOT ROM
          </div>
        </div>
      </SubShot>

      {/* Shot B: Stage 2 Boot ROM + Ed25519 (21.1s - 29.6s) */}
      <SubShot startSec={21.1} endSec={29.6} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="ROOT OF TRUST CHAIN (STAGE 2 OF 3) · 密碼學驗證"
            eyebrowColor={THEME.cyan}
            titleEn="Stage 2: Immutable Boot ROM Verification"
            titleZh="不可竄改 Boot ROM：逐位元比對雜湊與 Ed25519 數位簽章"
            align="center"
          />
          <div style={{ opacity: s2Card, display: "grid", gridTemplateColumns: "1fr 80px 1fr", gap: 16, alignItems: "center" }}>
            <div style={{ padding: "30px 26px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>STEP 2A · CONSTANT-TIME</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>逐位元比對公鑰雜湊 (PK_HASH)</div>
              <div style={{ marginTop: 8, fontSize: 17, color: THEME.textSecondary }}>確認映像公鑰完全匹配 OTP 燒錄的信任根指紋</div>
            </div>
            <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 28, fontWeight: 800, color: THEME.emerald }}>──►</div>
            <div style={{ padding: "30px 26px", borderRadius: 18, backgroundColor: "rgba(6, 78, 59, 0.72)", border: `2px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald }}>STEP 2B · SIGNATURE VERIFY</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800, color: "#D1FAE5" }}>驗證 Ed25519 數位簽章</div>
              <div style={{ marginTop: 8, fontSize: 17, color: "#A7F3D0" }}>驗證 Header + Payload 完整性後才允許執行</div>
            </div>
          </div>
          <div style={{ height: 10 }} />
        </div>
      </SubShot>

      {/* Shot C: Stage 3 Hardware PMP L-bit Lock (29.6s - 47.70s) */}
      <SubShot startSec={29.6} endSec={47.7} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="ROOT OF TRUST CHAIN (STAGE 3 OF 3) · 硬體特權封鎖"
            eyebrowColor={THEME.emerald}
            titleEn="Stage 3: Hardware PMP L-Bit & TrustZone Lock"
            titleZh="鎖定 Boot ROM 為唯讀可執行並封鎖 OTP，連 M-Mode 都無法偷讀"
            align="center"
          />
          <div style={{ opacity: s3Card, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
            <div style={{ padding: "26px 26px", borderRadius: 18, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>PMP L-BIT = 1 (ENFORCED)</div>
              <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>鎖死 Boot ROM (R/X-Only) 與 OTP</div>
              <div style={{ marginTop: 8, fontSize: 18, color: THEME.textSecondary }}>等效 TrustZone 硬體隔離邊界，一旦鎖定不可再修改</div>
            </div>
            <div style={{ padding: "26px 26px", borderRadius: 18, backgroundColor: "rgba(45, 14, 22, 0.92)", border: `2px solid ${THEME.red}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.red }}>ZERO PRIVILEGE ESCALATION</div>
              <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: "#FECACA" }}>最高特權 M-Mode 也無法篡改 ✓</div>
              <div style={{ marginTop: 8, fontSize: 18, color: "#FCA5A5" }}>完成隔離後才降至非特權 U-Mode 安全交棒給應用層</div>
            </div>
          </div>
          <div style={{ textAlign: "center", padding: "14px 24px", borderRadius: 12, backgroundColor: "rgba(6,78,59,0.5)", border: `1.5px solid ${THEME.emerald}`, fontSize: 20, fontWeight: 800, color: "#D1FAE5" }}>
            OTP Fuse ──► Ed25519 Boot ROM ──► PMP Lock ──► Safe Payload Execution
          </div>
        </div>
      </SubShot>
    </div>
  );
};

const SCENARIOS = [
  { id: "provision", zh: "01 空白燒錄", en: "OTP Fused & Locked", status: "PASS ✓", cue: 3.0, col: THEME.cyan },
  { id: "good", zh: "02 合法放行", en: "Valid Signed Boot", status: "PASS ✓", cue: 6.3, col: THEME.emerald },
  { id: "wrong_key", zh: "03 金鑰不符", en: "Wrong Signing Key", status: "REJECT 0x11 ✓", cue: 7.6, col: THEME.amber },
  { id: "unsigned", zh: "04 未簽章映像", en: "Unsigned Image", status: "REJECT 0x10 ✓", cue: 8.6, col: THEME.amber },
  { id: "tampered", zh: "05 偷改 1 Byte", en: "Tampered Payload", status: "0 PAYLOAD INSNS ✓", cue: 9.5, col: THEME.red },
];

export const Ch04S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(13.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Lockstep = spring({ frame: Math.max(0, frame - secToFrame(15.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Zero = spring({ frame: Math.max(0, frame - secToFrame(20.5)), fps, config: { damping: 15, stiffness: 120 } });
  const s2Neg = spring({ frame: Math.max(0, frame - secToFrame(25.1)), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: 5-Scenario Attack Matrix (0.0s - 13.7s) */}
      <SubShot startSec={0} endSec={13.7} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "106px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="EXTREME SECURITY VERIFICATION · 五種真實攻防情境"
            eyebrowColor={THEME.cyan}
            titleEn="Five Attack Scenarios Under Stress Test"
            titleZh="從空白燒錄到「偷改 1 Byte」惡意竄改全面實測"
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
                    <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: sc.col }}>{sc.id.toUpperCase()}</div>
                    <div style={{ marginTop: 10, fontSize: 22, fontWeight: 800, color: THEME.textPrimary }}>{sc.zh}</div>
                    <div style={{ marginTop: 6, fontFamily: THEME.fontMono, fontSize: 13, color: THEME.textSecondary }}>{sc.en}</div>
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

      {/* Shot B: Tandem Lockstep & Negative Bug-Injection Shield (13.7s - 35.70s) */}
      <SubShot startSec={13.7} endSec={35.7} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "106px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="TANDEM LOCKSTEP & NEGATIVE TESTING · 逐條指令鎖步比對"
            eyebrowColor={THEME.emerald}
            titleEn="Golden VP vs. RTL Instruction Lockstep"
            titleZh="竄改 1 Byte 確保 Payload 零指令執行，負向注錯測試 100% 攔截"
            align="center"
            opacity={s2Header}
          />

          <div style={{ opacity: s2Lockstep, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            <div style={{ padding: "24px 26px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>TANDEM COMPARATOR (VP === RTL)</div>
              <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>逐條指令退休鎖步同步比對</div>
              <div style={{ opacity: s2Zero, marginTop: 12, padding: "12px 16px", borderRadius: 10, backgroundColor: "rgba(45, 14, 22, 0.92)", border: `1.5px solid ${THEME.red}`, fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: "#FECACA" }}>
                1-BYTE TAMPERED ──► REJECTED · 0 PAYLOAD INSNS RETIRED ✓
              </div>
            </div>

            <div style={{ opacity: s2Neg, padding: "24px 26px", borderRadius: 18, backgroundColor: "rgba(6, 78, 59, 0.78)", border: `2px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald }}>NEGATIVE TEST · BUG-INJECTION PROOF</div>
              <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: "#D1FAE5" }}>故意拿掉 PMP 鎖定檢查測試</div>
              <div style={{ marginTop: 12, padding: "12px 16px", borderRadius: 10, backgroundColor: "rgba(11, 18, 34, 0.92)", border: `1.5px solid ${THEME.emerald}`, fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald }}>
                100% REGRESSION CAUGHT ── PROVING CHECKER TRUSTWORTHY ✓
              </div>
            </div>
          </div>

          <div style={{ height: 10 }} />
        </div>
      </SubShot>
    </div>
  );
};
