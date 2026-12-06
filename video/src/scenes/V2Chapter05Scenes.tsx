import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { BilingualHeader, secToFrame, SubShot } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch05S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Run1 = spring({ frame: Math.max(0, frame - secToFrame(8.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Run2 = spring({ frame: Math.max(0, frame - secToFrame(14.5)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Card = spring({ frame: Math.max(0, frame - secToFrame(21.8)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch05_s01.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.80) 52%, rgba(11,16,32,0.22) 100%)"
      />

      {/* Shot A (0.0s - 21.8s) */}
      <SubShot startSec={0} endSec={21.8} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "108px 68px 154px 68px", width: 880, display: "flex", flexDirection: "column", gap: 20 }}>
          <BilingualHeader
            eyebrow="THE LOTTERY RTL TRAP · 非確定性生成陷阱"
            eyebrowColor={THEME.red}
            titleEn="Probabilistic 'LLM Lottery' RTL"
            titleZh="誰敢拿像抽獎一樣隨機生成的 Verilog 投片？"
            opacity={s1Header}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <div style={{ opacity: s1Run1, padding: "20px 22px", borderRadius: 16, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan }}>DAY 1 · VERIFIED PASS ✓</div>
              <div style={{ marginTop: 8, fontSize: 22, fontWeight: 800, color: THEME.textPrimary }}>今天驗證通過的 RTL</div>
              <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 13, color: THEME.textSecondary }}>always_ff @(posedge clk) ...</div>
            </div>

            <div style={{ opacity: s1Run2, padding: "20px 22px", borderRadius: 16, backgroundColor: "rgba(45, 14, 22, 0.94)", border: `2px solid ${THEME.red}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.red }}>DAY 2 · TINY PROMPT TWEAK</div>
              <div style={{ marginTop: 8, fontSize: 22, fontWeight: 800, color: "#FECACA" }}>改個小需求重跑，面目全非 !</div>
              <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 13, color: "#FCA5A5" }}>FSM / Pipeline / Ports Mutated</div>
            </div>
          </div>
        </div>
      </SubShot>

      {/* Shot B (21.8s - 32.63s) */}
      <SubShot startSec={21.8} endSec={32.63} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "120px 68px 154px 68px", width: 840, display: "flex", flexDirection: "column", gap: 24 }}>
          <BilingualHeader
            eyebrow="MODEL-CENTRIC DEAD END · 純模型路線的死穴"
            eyebrowColor={THEME.red}
            titleEn="Zero Regression Stability Without Guardrails"
            titleZh="非確定性生成會破壞原本已驗證通過的微架構"
            opacity={s2Card}
          />
          <div style={{ opacity: s2Card, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(45, 14, 22, 0.94)", border: `2px solid ${THEME.red}`, fontSize: 22, fontWeight: 800, color: "#FECACA", lineHeight: 1.45 }}>
            晶片簽核要求的是 100% 可重現、可稽核的差異比較（Diff）；不能接受「這次碰運氣寫對、下次全部洗牌」。
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch05S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Stack = spring({ frame: Math.max(0, frame - secToFrame(11.4)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(21.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Same = spring({ frame: Math.max(0, frame - secToFrame(23.0)), fps, config: { damping: 16, stiffness: 125 } });
  const s2Diff = spring({ frame: Math.max(0, frame - secToFrame(30.2)), fps, config: { damping: 16, stiffness: 125 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A (0.0s - 21.8s) */}
      <SubShot startSec={0} endSec={21.8} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="RE-ARCHITECTING GENERATION · 從根源改造生成管線"
            eyebrowColor={THEME.cyan}
            titleEn="Deterministic LLM RTL Generation"
            titleZh="實現「確定式 LLM RTL 生成」的三大核心支柱"
            align="center"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Stack, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
            {[
              { tag: "PILLAR 01", zh: "嚴格結構化契約單元", en: "Hashed Spec Blocks", desc: "把大型系統規格切成獨立雜湊追蹤的結構化契約模組。", col: THEME.cyan },
              { tag: "PILLAR 02", zh: "規範化中間表示與約束", en: "Canonical IR & Micro-Arch", desc: "固定介面協議、狀態機編碼與微架構風格限制。", col: THEME.cobalt },
              { tag: "PILLAR 03", zh: "鎖定生成控制流程", en: "Locked Determinism", desc: "消除隨機飄移，確保同一個輸入永遠產生同一個位元組輸出。", col: THEME.emerald },
            ].map((p) => (
              <div key={p.tag} style={{ padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${p.col}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: p.col }}>{p.tag}</div>
                <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: THEME.textPrimary }}>{p.zh}</div>
                <div style={{ marginTop: 4, fontFamily: THEME.fontMono, fontSize: 13, color: p.col }}>{p.en}</div>
                <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.45 }}>{p.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Bit-Identical Checksum & Surgical Diff (21.8s - 40.27s) */}
      <SubShot startSec={21.8} endSec={40.27} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="REPRODUCIBLE GIT DIFFS · 版本比對與回歸徹底可控"
            eyebrowColor={THEME.emerald}
            titleEn="Bit-Identical Output & Localized Diffs"
            titleZh="規格沒改就一字不差，局部修改只改動對應區塊"
            align="center"
            opacity={s2Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
            <div style={{ opacity: s2Same, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(6, 78, 59, 0.72)", border: `2px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald }}>SPEC UNCHANGED · 無論重跑幾次</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800, color: "#D1FAE5" }}>產出 RTL 一字不差完全一致 ✓</div>
              <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 10, backgroundColor: "rgba(11,18,34,0.88)", fontFamily: THEME.fontMono, fontSize: 14, color: "#6EE7B7" }}>
                RUN #1 SHA256: 8f4a9c21... == RUN #2 SHA256: 8f4a9c21...
              </div>
            </div>

            <div style={{ opacity: s2Diff, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>LOCAL SPEC UPDATE · 局部修改規格</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>只產生精準局部差異 (Git Diff) ✓</div>
              <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 10, backgroundColor: "rgba(11,18,34,0.88)", fontFamily: THEME.fontMono, fontSize: 14, color: THEME.cyan }}>
                Mod A: 0 lines changed | Mod B: 0 changed | Mod C: +4/-2 lines
              </div>
            </div>
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>
    </div>
  );
};

const HARD_GATES = [
  { tag: "G1", name: "Spec SVA", zh: "獨立規格屬性", cue: 17.9 },
  { tag: "G2", name: "Unified UVM", zh: "覆蓋率與形式等價", cue: 20.7 },
  { tag: "G3", name: "Lint / CDC / RDC", zh: "跨時脈與重置檢查", cue: 24.4 },
  { tag: "G4", name: "PPA & Sign-Off", zh: "效能面積與人工簽核", cue: 27.5 },
];

export const Ch05S03Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Core = spring({ frame: Math.max(0, frame - secToFrame(5.1)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Decorr = spring({ frame: Math.max(0, frame - secToFrame(12.6)), fps, config: { damping: 15, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(16.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Loop = spring({ frame: Math.max(0, frame - secToFrame(30.5)), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Swappable Engine vs Core Harness + De-Correlation (0.0s - 15.9s) */}
      <SubShot startSec={0} endSec={15.9} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="KEY ENGINEERING PRINCIPLE #2 · 第二條核心工程原則"
            eyebrowColor={THEME.cyan}
            titleEn="LLM Is a Swappable Engine; Harness Is Core"
            titleZh="模型只是可替換引擎，外圍驗收框架 (Acceptance Harness) 才是核心"
            align="center"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Core, display: "grid", gridTemplateColumns: "1fr 1.25fr", gap: 24, alignItems: "center" }}>
            <div style={{ padding: "28px 24px", borderRadius: 18, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px dashed ${THEME.textMuted}`, textAlign: "center" }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.textMuted }}>SWAPPABLE ENGINE</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>LLM 模型核心（可隨時替換升級）</div>
            </div>
            <div style={{ padding: "28px 26px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.92)", border: `2.5px solid ${THEME.cyan}`, boxShadow: "0 0 28px rgba(34,211,238,0.22)" }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>THE IRONCORE HARNESS · 才是護城河</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>獨立客觀的 EDA 驗收與閘門控制系統</div>
            </div>
          </div>
          <div style={{ opacity: s1Decorr, padding: "18px 24px", borderRadius: 14, backgroundColor: "rgba(45, 14, 22, 0.92)", border: `2px solid ${THEME.red}`, textAlign: "center", fontSize: 23, fontWeight: 800, color: "#FECACA" }}>
            DE-CORRELATION IRON RULE：絕對不能讓 LLM 自己驗收自己的程式碼！
          </div>
        </div>
      </SubShot>

      {/* Shot B: Lexicographic Hard Gates & Run -> QA -> Enhance Loop (15.9s - 39.03s) */}
      <SubShot startSec={15.9} endSec={39.03} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "104px 64px 154px 64px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="DE-CORRELATED HARD GATES · 嚴格獨立把關閘門"
            eyebrowColor={THEME.emerald}
            titleEn="Automated Verification Gates & Closed Feedback Loop"
            titleZh="沒過關就自動把 EDA 錯誤訊息送回閉環修正"
            align="center"
            opacity={s2Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {HARD_GATES.map((g) => {
              const s = spring({ frame: Math.max(0, frame - secToFrame(g.cue)), fps, config: { damping: 16, stiffness: 125 } });
              return (
                <div key={g.tag} style={{ opacity: s, padding: "22px 18px", borderRadius: 16, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${THEME.cyan}` }}>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan }}>{g.tag} · HARD GATE</div>
                  <div style={{ marginTop: 8, fontSize: 22, fontWeight: 800, color: THEME.textPrimary }}>{g.name}</div>
                  <div style={{ marginTop: 6, fontSize: 17, color: THEME.emerald, fontWeight: 700 }}>{g.zh}</div>
                </div>
              );
            })}
          </div>
          <div style={{ opacity: s2Loop, padding: "20px 28px", borderRadius: 16, backgroundColor: "rgba(6, 78, 59, 0.65)", border: `2px solid ${THEME.emerald}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: THEME.fontMono, fontSize: 26, fontWeight: 800, color: "#D1FAE5" }}>
              Run (生成) ──► QA (獨立驗證) ──► Enhance (依 EDA Log 自動修正)
            </span>
            <span style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald }}>CLOSED LOOP ✓</span>
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch05S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Open = spring({ frame: Math.max(0, frame - secToFrame(8.5)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Custom = spring({ frame: Math.max(0, frame - secToFrame(19.2)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(29.05)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Stage2 = spring({ frame: Math.max(0, frame - secToFrame(30.6)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Summary = spring({ frame: Math.max(0, frame - secToFrame(36.0)), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: Stage 1 Open EDA + AI Specialized EDA Customization (0.0s - 29.05s) */}
      <SubShot startSec={0} endSec={29.05} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="TWO-STAGE HYBRID EDA (STAGE 1) · 兩段式混搭 EDA"
            eyebrowColor={THEME.cyan}
            titleEn="Stage 1: Open EDA Parallel Loop & AI Customization"
            titleZh="開源工具鏈高速試錯收斂，更能結合 AI 客製化特化 EDA 功能"
            align="center"
            opacity={s1Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26, alignItems: "stretch" }}>
            <div style={{ opacity: s1Open, padding: "26px 26px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.92)", border: `2px solid ${THEME.cyan}`, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.cyan }}>STAGE 1 · MASSIVELY PARALLEL OPEN EDA</div>
                <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>輕量高並行 24/7 AI 試錯收斂</div>
                <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.5 }}>
                  把大量平行回歸測試、Lint 與早期時序估算跑在開源工具鏈上，提供 AI 閉環秒級快速回饋。
                </div>
              </div>
              <div style={{ marginTop: 14, fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 700, color: THEME.emerald }}>
                Verilator (回歸) · Yosys (早期合成) · OpenSTA (早期時序)
              </div>
            </div>
            <div style={{ opacity: s1Custom, padding: "26px 26px", borderRadius: 18, backgroundColor: "rgba(17, 24, 58, 0.92)", border: `2px solid ${THEME.indigo}`, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.indigo }}>AI × OPEN EDA · SPECIALIZED CUSTOMIZATION</div>
                <div style={{ marginTop: 8, fontSize: 26, fontWeight: 800, color: "#E0E7FF" }}>結合開放架構客製化特化 EDA 功能</div>
                <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.5 }}>
                  善用 Open EDA 開放原始碼特性，由 AI 針對專案需求打造專屬分析與檢查引擎。
                </div>
              </div>
              <div style={{ marginTop: 14, fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 700, color: THEME.cyan }}>
                專屬架構規則檢查 · 跨模組常數/死分支覆蓋率 · 客製協定檢查器
              </div>
            </div>
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Stage 2 Commercial Sign-Off (29.05s - 43.37s) */}
      <SubShot startSec={29.05} endSec={43.37} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "106px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="TWO-STAGE HYBRID EDA (STAGE 2) · 無縫銜接商用簽核"
            eyebrowColor={THEME.emerald}
            titleEn="Stage 2: Seamless Commercial EDA Sign-Off"
            titleZh="RTL 品質穩定後，無縫切入 Synopsys / Cadence 完成最終簽核"
            align="center"
            opacity={s2Header}
          />
          <div style={{ opacity: s2Stage2, display: "grid", gridTemplateColumns: "1fr 120px 1.2fr", gap: 16, alignItems: "center" }}>
            <div style={{ padding: "24px 22px", borderRadius: 16, backgroundColor: "rgba(15, 23, 42, 0.94)", border: `2px solid ${THEME.cyan}`, textAlign: "center" }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.cyan, fontWeight: 800 }}>STAGE 1 CONVERGED</div>
              <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: THEME.textPrimary }}>已收斂與特化驗證的乾淨 RTL</div>
            </div>
            <div style={{ textAlign: "center", fontFamily: THEME.fontMono, fontSize: 28, fontWeight: 800, color: THEME.emerald }}>──►</div>
            <div style={{ padding: "24px 26px", borderRadius: 16, backgroundColor: "rgba(6, 78, 59, 0.72)", border: `2px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.emerald, fontWeight: 800 }}>STAGE 2 · COMMERCIAL SIGN-OFF</div>
              <div style={{ marginTop: 6, fontSize: 25, fontWeight: 800, color: "#D1FAE5" }}>Synopsys / Cadence 最終合成與 Multi-Corner STA</div>
              <div style={{ marginTop: 6, fontFamily: THEME.fontMono, fontSize: 14, color: "#A7F3D0" }}>Deliverable: Golden Sign-Off Netlist + SDC ✓</div>
            </div>
          </div>
          <div style={{ opacity: s2Summary, padding: "20px 28px", borderRadius: 16, backgroundColor: "rgba(10, 22, 42, 0.94)", border: `2px solid ${THEME.cyan}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 25, fontWeight: 800, color: THEME.textPrimary }}>開源彈性與 AI 客製化 × 商用工具簽核精度 ── 各司其職的前端流程</span>
            <span style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.emerald }}>OPEN EXTENSIBILITY + SIGN-OFF PRECISION</span>
          </div>
        </div>
      </SubShot>
    </div>
  );
};
