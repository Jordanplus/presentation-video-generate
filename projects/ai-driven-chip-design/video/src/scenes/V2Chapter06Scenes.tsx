import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { BilingualHeader, secToFrame, SubShot } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch06S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Waste = spring({ frame: Math.max(0, frame - secToFrame(6.3)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(13.7)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Core = spring({ frame: Math.max(0, frame - secToFrame(16.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s2AI = spring({ frame: Math.max(0, frame - secToFrame(28.6)), fps, config: { damping: 15, stiffness: 120 } });
  const covPct = interpolate(frame, [secToFrame(28.6), secToFrame(34.5)], [68, 99.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: DV >60% Effort & Redundant Testbenches (0.0s - 13.7s) */}
      <SubShot startSec={0} endSec={13.7} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="DESIGN VERIFICATION BOTTLENECK · 驗證開發佔比"
            eyebrowColor={THEME.amber}
            titleEn="Verification Eats >60% of SoC Schedule"
            titleZh="設計驗證 DV 吞掉超過六成時間，傳統卻每階段重寫測試"
            align="center"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Waste, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {[
              { tag: "STAGE 1", title: "系統模型寫一套測試", desc: "僅供 VP / C++ 使用，換到 RTL 就作廢" },
              { tag: "STAGE 2", title: "RTL 階段重寫 UVM", desc: "從頭再建一組 sequences 與 scoreboard" },
              { tag: "STAGE 3", title: "硬體平台再寫一套", desc: "Emulator / FPGA 又得獨立維護檢查腳本" },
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

      {/* Shot B: Unified UVM & AI Coverage Closure (13.7s - 38.27s) */}
      <SubShot startSec={13.7} endSec={38.27} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "104px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="UNIFIED UVM ARCHITECTURE · 一套測試環境沿用到底"
            eyebrowColor={THEME.cyan}
            titleEn="Unified UVM + AI Coverage Closure"
            titleZh="底層只換薄轉接器，序列、Scoreboard 與覆蓋率模型全部沿用"
            align="center"
            opacity={s2Header}
          />

          <div style={{ opacity: s2Core, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ padding: "20px 26px", borderRadius: 16, backgroundColor: "rgba(8, 51, 68, 0.92)", border: `2px solid ${THEME.cyan}`, textAlign: "center" }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>UNIFIED UVM CORE (REUSED 100%)</div>
              <div style={{ marginTop: 4, fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>Sequences · Scoreboard · DPI-C Reference · Coverage Model</div>
            </div>
            <div style={{ textAlign: "center", padding: "8px", borderRadius: 10, backgroundColor: "rgba(15, 23, 42, 0.9)", border: `1px dashed ${THEME.amber}`, fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: "#FDE68A" }}>
              THIN SWAPPABLE ADAPTER LAYER · 底層僅抽換一層薄轉接器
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
            <span style={{ fontSize: 21, fontWeight: 800, color: "#D1FAE5" }}>AI 自動分類失敗案例並自動補齊覆蓋率缺口</span>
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

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Sub = spring({ frame: Math.max(0, frame - secToFrame(4.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Card = spring({ frame: Math.max(0, frame - secToFrame(9.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Pair = spring({ frame: Math.max(0, frame - secToFrame(12.8)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch06_s02.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.94) 0%, rgba(11,16,32,0.72) 52%, rgba(11,16,32,0.22) 100%)"
      />

      {/* Shot A (0.0s - 9.0s) */}
      <SubShot startSec={0} endSec={9.0} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "120px 68px 154px 68px", width: 840, display: "flex", flexDirection: "column", gap: 22 }}>
          <BilingualHeader
            eyebrow="THE WAVEFORM NIGHTMARE · 最折磨工程師的日常"
            eyebrowColor={THEME.amber}
            titleEn="Silent Spec Violations in a Million Signals"
            titleZh="兩千次才撞到一次的罕見問題 ── 往往不是明顯的不定態"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Sub, padding: "22px 26px", borderRadius: 16, backgroundColor: "rgba(30, 20, 28, 0.90)", border: `1.5px solid ${THEME.amber}`, fontSize: 21, fontWeight: 700, color: "#FDE68A" }}>
            傳統波形工具抓得出明顯的 X，卻看不懂「訊號全為 0 與 1、卻悄悄違反規格書」的隱晦錯誤…
          </div>
        </div>
      </SubShot>

      {/* Shot B (9.0s - 25.90s) */}
      <SubShot startSec={9.0} endSec={25.9} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "120px 68px 154px 68px", width: 860, display: "flex", flexDirection: "column", gap: 22 }}>
          <BilingualHeader
            eyebrow="NEEDLE IN A MILLION SIGNALS · 幾十萬條訊號裡大海撈針"
            eyebrowColor={THEME.red}
            titleEn="Clean 0/1 Signals, Yet Violating the Spec"
            titleZh="訊號全是正常 0 與 1，卻隱晦違反規格協定或邊界條件"
            opacity={s2Card}
          />
          <div style={{ opacity: s2Pair, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ padding: "20px 22px", borderRadius: 14, backgroundColor: "rgba(45, 14, 22, 0.94)", border: `2px solid ${THEME.red}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.red }}>NO OBVIOUS &apos;X&apos; STATE</div>
              <div style={{ marginTop: 6, fontSize: 22, fontWeight: 800, color: "#FECACA" }}>無明顯 X、系統也未當機</div>
            </div>
            <div style={{ padding: "20px 22px", borderRadius: 14, backgroundColor: "rgba(45, 14, 22, 0.94)", border: `2px solid ${THEME.amber}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>MANUAL SPEC CROSS-CHECK</div>
              <div style={{ marginTop: 6, fontSize: 22, fontWeight: 800, color: "#FDE68A" }}>翻幾百頁規格書比對好幾天</div>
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

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Cards = spring({ frame: Math.max(0, frame - secToFrame(4.0)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(8.9)), fps, config: { damping: 16, stiffness: 120 } });
  const scan2Progress = interpolate(frame, [secToFrame(11.2), secToFrame(15.2)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scan2X = interpolate(scan2Progress, [0, 1], [270, 650]);
  const caught2 = frame >= secToFrame(15.2);

  const s3Header = spring({ frame: Math.max(0, frame - secToFrame(19.8)), fps, config: { damping: 16, stiffness: 120 } });
  const scan3Progress = interpolate(frame, [secToFrame(21.0), secToFrame(26.3)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scan3X = interpolate(scan3Progress, [0, 1], [270, 1025]);
  const caught3 = frame >= secToFrame(26.3);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Extract Executable Rules Directly from Specs (0.0s - 8.9s) */}
      <SubShot startSec={0} endSec={8.9} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="SPEC-DRIVEN AI DEBUG · 從規格書萃取規則主動抓錯"
            eyebrowColor={THEME.cyan}
            titleEn="Extract Executable Rules Directly from Specs"
            titleZh="AI 直接從規格書萃取檢查規則，精準抓出違反 Spec 的時刻"
            align="center"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Cards, display: "grid", gridTemplateColumns: "1fr 110px 1fr 110px 1fr", gap: 14, alignItems: "center" }}>
            <div style={{ padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan }}>INPUT · SPEC DOCS</div>
              <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>公開協定與時序規格</div>
              <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 14, color: THEME.textSecondary }}>
                AMBA AXI4 · RISC-V PLIC 1.0.0
              </div>
            </div>
            <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 28, fontWeight: 800, color: THEME.cyan }}>──►</div>
            <div style={{ padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(17, 24, 58, 0.92)", border: `2px solid ${THEME.indigo}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.indigo }}>AI SPEC EXTRACTOR</div>
              <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: "#E0E7FF" }}>自動萃取可執行檢查器</div>
              <div style={{ marginTop: 8, fontSize: 16, color: THEME.textSecondary }}>
                不需人工翻譯幾百頁條文
              </div>
            </div>
            <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 28, fontWeight: 800, color: THEME.emerald }}>──►</div>
            <div style={{ padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.emerald }}>WAVEFORM SCANNER</div>
              <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: "#D1FAE5" }}>一秒標紅無 X 違規波形</div>
              <div style={{ marginTop: 8, fontSize: 16, color: "#A7F3D0" }}>
                直接鎖定問題 RTL 行號
              </div>
            </div>
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Real Case 1 — AMBA AXI4 A3.2.1 Reset Drops ARVALID Before ARREADY (8.9s - 19.8s) */}
      <SubShot startSec={8.9} endSec={19.8} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "102px 64px 154px 64px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="CASE 01 · AMBA AXI4 SPEC A3.2.1 握手違規（波形全 0/1 無 X）"
            eyebrowColor={caught2 ? THEME.red : THEME.cyan}
            titleEn="Reset Drops Active ARVALID Before ARREADY"
            titleZh={caught2 ? "AI 標紅 AXI4 違規：重置沒等握手完成就撤回讀取請求！" : "系統重置撞上讀取請求 ── 波形沒有 X，卻違反 AXI4 規範"}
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
              <rect x={scan2X - 108} y="298" width="216" height="28" rx="6" fill={caught2 ? THEME.red : THEME.cyan} />
              <text x={scan2X} y="317" textAnchor="middle" fill="#0B1020" fontSize="13" fontWeight="800" fontFamily="Cascadia Code, monospace">
                {caught2 ? "✗ AXI4 A3.2.1 VIOLATION" : "SCANNING AXI4 SPEC ►"}
              </text>

              {/* Right Result Panel (x=1075..1630, zero overlap) */}
              <rect x="1075" y="42" width="555" height="248" rx="16" fill={caught2 ? "rgba(69, 10, 10, 0.55)" : "rgba(15, 23, 42, 0.90)"} stroke={caught2 ? THEME.red : THEME.borderSubtle} strokeWidth="2.5" />
              <text x="1108" y="84" fill={caught2 ? "#FCA5A5" : THEME.cyan} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
                {caught2 ? "✗ SPEC VIOLATION DETECTED (ZERO 'X')" : "CHECKING EXTRACTED AXI4 RULE..."}
              </text>
              <text x="1108" y="124" fill={THEME.textPrimary} fontSize="22" fontWeight="800">
                萃取規則：AMBA AXI4 §A3.2.1
              </text>
              <text x="1108" y="160" fill={THEME.textSecondary} fontSize="17" fontWeight="700">
                ARVALID 拉高後，握手完成前禁止撤回請求
              </text>
              <text x="1108" y="200" fill="#FECACA" fontSize="18" fontWeight="800" fontFamily="Cascadia Code, monospace">
                問題點：reset_ctrl.sv 未先隔離在途交易
              </text>
              <text x="1108" y="246" fill={THEME.emerald} fontSize="15" fontWeight="800" fontFamily="Cascadia Code, monospace">
                FIX: ISOLATE PORT &amp; DRAIN BEFORE RESET ✓
              </text>
            </svg>
          </div>
        </div>
      </SubShot>

      {/* Shot C: Real Case 2 — RISC-V PLIC 1.0.0 Threshold Overflow (19.8s - 33.87s) */}
      <SubShot startSec={19.8} endSec={33.87} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "102px 64px 154px 64px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="CASE 02 · RISC-V PLIC SPEC 1.0.0 門檻溢位違規（波形全 0/1 無 X）"
            eyebrowColor={caught3 ? THEME.emerald : THEME.amber}
            titleEn="3-Bit Threshold Overflow Leaks Masked Interrupts"
            titleZh={caught3 ? "一秒標紅溢位歸零並直接鎖定問題 RTL 行號！" : "中斷門檻設到最高值 7 卻溢位歸零，讓該遮罩的中斷照樣闖關"}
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
              <rect x={scan3X - 108} y="298" width="216" height="28" rx="6" fill={caught3 ? THEME.emerald : THEME.cyan} />
              <text x={scan3X} y="317" textAnchor="middle" fill="#0B1020" fontSize="13" fontWeight="800" fontFamily="Cascadia Code, monospace">
                {caught3 ? "✓ RTL LINE PINPOINTED" : "CHECKING PLIC SPEC ►"}
              </text>

              {/* Right Result Panel (x=1075..1630, zero overlap) */}
              <rect x="1075" y="42" width="555" height="248" rx="16" fill={caught3 ? "rgba(6, 78, 59, 0.52)" : "rgba(15, 23, 42, 0.90)"} stroke={caught3 ? THEME.emerald : THEME.borderSubtle} strokeWidth="2.5" />
              <text x="1108" y="84" fill={THEME.emerald} fontSize="14" fontWeight="800" fontFamily="Cascadia Code, monospace">
                {caught3 ? "✓ SPEC VIOLATION CAUGHT (ZERO 'X')" : "SCANNING AGAINST PLIC 1.0.0..."}
              </text>
              <text x="1108" y="124" fill={THEME.textPrimary} fontSize="22" fontWeight="800">
                問題檔案：rv_plic_target.sv : 第 84 行
              </text>
              <text x="1108" y="162" fill="#A7F3D0" fontSize="17" fontWeight="700">
                PLIC 1.0.0 要求 prio &lt;= threshold 一律遮罩
              </text>
              <text x="1108" y="198" fill="#FDE68A" fontSize="17" fontWeight="700" fontFamily="Cascadia Code, monospace">
                Bug: max_prio = threshold + 1 溢位歸 0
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

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Prob = spring({ frame: Math.max(0, frame - secToFrame(7.2)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(10.9)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Pin = spring({ frame: Math.max(0, frame - secToFrame(18.0)), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A (0.0s - 10.9s) */}
      <SubShot startSec={0} endSec={10.9} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "110px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="VP HW/SW CO-DEBUG · 虛擬平台軟硬體協同除錯"
            eyebrowColor={THEME.cyan}
            titleEn="Driver Wrote Register, Never Got Interrupt"
            titleZh="驅動程式寫了暫存器卻沒收到中斷：到底是誰漏拍？"
            align="center"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Prob, display: "grid", gridTemplateColumns: "1fr 120px 1fr", gap: 20, alignItems: "center" }}>
            <div style={{ padding: "28px 24px", borderRadius: 18, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.cyan}`, textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>軟體問題？ (SW Driver Bug)</div>
              <div style={{ marginTop: 8, fontSize: 18, color: THEME.textSecondary }}>漏寫遮罩位元或錯誤位址寫入？</div>
            </div>
            <div style={{ textAlign: "center", fontSize: 34, fontWeight: 800, color: THEME.amber }}>VS</div>
            <div style={{ padding: "28px 24px", borderRadius: 18, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.indigo}`, textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>硬體問題？ (HW Handshake Drop)</div>
              <div style={{ marginTop: 8, fontSize: 18, color: THEME.textSecondary }}>硬體 FSM 漏拍或 IRQ 線路未拉起？</div>
            </div>
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Unified SW + IRQ + Bus Co-Debug Timeline (10.9s - 28.63s) */}
      <SubShot startSec={10.9} endSec={28.63} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "104px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="ONE UNIFIED TIMELINE · 跨軟硬體時間軸精準對齊"
            eyebrowColor={THEME.emerald}
            titleEn="Correlate C Code, Interrupts & Bus Transactions"
            titleZh="在同一條時間軸上看穿因果，幾秒內釐清真兇"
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
            ✓ ROOT CAUSE ISOLATED IN SECONDS ── 軟體漏寫清除遮罩位元，無須重跑整套波形！
          </div>
        </div>
      </SubShot>
    </div>
  );
};
