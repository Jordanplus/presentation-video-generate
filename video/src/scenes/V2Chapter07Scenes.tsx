import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import { BilingualHeader, secToFrame, SubShot } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface Props {
  scene: TimelineScene;
}

export const Ch07S01Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Ans = spring({ frame: Math.max(0, frame - secToFrame(9.6)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(14.8)), fps, config: { damping: 16, stiffness: 120 } });
  const s2P1 = spring({ frame: Math.max(0, frame - secToFrame(14.9)), fps, config: { damping: 16, stiffness: 125 } });
  const s2P2 = spring({ frame: Math.max(0, frame - secToFrame(18.9)), fps, config: { damping: 16, stiffness: 125 } });
  const s2P3 = spring({ frame: Math.max(0, frame - secToFrame(26.1)), fps, config: { damping: 16, stiffness: 125 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch07_s01.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 52%, rgba(11,16,32,0.20) 100%)"
      />

      {/* Shot A: Zero IP Leakage Bottom Line (0.0s - 14.8s) */}
      <SubShot startSec={0} endSec={14.8} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "118px 68px 154px 68px", width: 840, display: "flex", flexDirection: "column", gap: 24 }}>
          <BilingualHeader
            eyebrow="ENTERPRISE SECURITY BOUNDARY · 資安長最關心的底線"
            eyebrowColor={THEME.amber}
            titleEn="Zero Proprietary IP Leakage"
            titleZh="所有機密架構與 RTL 推論，全部跑在地端算力"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Ans, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.92)", border: `2px solid ${THEME.cyan}`, fontSize: 22, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.45 }}>
            ON-PREMISE INFERENCE ── 機密規格書、RTL 與測試程式碼絕不離開公司內網！
          </div>
        </div>
      </SubShot>

      {/* Shot B: Three Guardrail Pillars (14.8s - 34.83s) */}
      <SubShot startSec={14.8} endSec={34.83} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, width: "100%", height: "100%", padding: "106px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="ENTERPRISE GUARDRAILS · 三大企業採用防線"
            eyebrowColor={THEME.cyan}
            titleEn="Zero Leakage · Tool-Neutral · Full Ownership"
            titleZh="地端部署、工具與模型中立，百分之百掌控所有產出資產"
            opacity={s2Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {[
              { tag: "PILLAR 01", zh: "地端零 IP 外洩", en: "On-Prem Zero Leakage", desc: "所有推論封閉於企業地端環境，不綁定外部公有雲。", s: s2P1, col: THEME.cyan },
              { tag: "PILLAR 02", zh: "商用 EDA 工具中立", en: "Synopsys · Cadence · Siemens", desc: "無縫銜接既有三大家簽核與硬體模擬流程。", s: s2P2, col: THEME.cobalt },
              { tag: "PILLAR 03", zh: "模型中立與完整產權", en: "100% Ownership of All IP", desc: "底層模型可替換，團隊完全擁有產出之 VP、RTL 與 Netlist。", s: s2P3, col: THEME.emerald },
            ].map((p) => (
              <div key={p.tag} style={{ opacity: p.s, padding: "24px 22px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.95)", border: `2px solid ${p.col}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: p.col }}>{p.tag}</div>
                <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: THEME.textPrimary }}>{p.zh}</div>
                <div style={{ marginTop: 4, fontFamily: THEME.fontMono, fontSize: 13, color: p.col }}>{p.en}</div>
                <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.45 }}>{p.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>
    </div>
  );
};

export const Ch07S02Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(10.2)), fps, config: { damping: 16, stiffness: 120 } });

  const steps = [
    { step: "STEP 01", zh: "單一晶片前端", en: "Single IP & SoC Front-End", cue: 10.3, col: THEME.cyan, h: 160 },
    { step: "STEP 02", zh: "車用功能安全與注錯", en: "Automotive FuSa & Fault Inj.", cue: 11.2, col: THEME.cobalt, h: 215 },
    { step: "STEP 03", zh: "多晶粒 Chiplet 與 UCIe", en: "Chiplet Partitioning & UCIe", cue: 16.5, col: THEME.indigo, h: 270 },
    { step: "STEP 04", zh: "整車與多物理數位孿生", en: "SDV / HPC Multi-Physics Twin", cue: 23.3, col: THEME.emerald, h: 325 },
  ];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A (0.0s - 10.2s) */}
      <SubShot startSec={0} endSec={10.2} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "118px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="ARCHITECTURAL SPINE · 核心系統脊椎"
            eyebrowColor={THEME.cyan}
            titleEn="Beyond a Single Chip: Scaling the Spine"
            titleZh="只要這根脊椎立起來，威力就不會只停留在單一顆晶片"
            align="center"
            opacity={s1Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
            {[
              { zh: "01 AI 同步虛擬建模", en: "AI Pre-RTL Modeling" },
              { zh: "02 確定式 RTL 生成", en: "Deterministic Generation" },
              { zh: "03 獨立驗收框架", en: "Acceptance Harness" },
            ].map((b) => (
              <div key={b.en} style={{ padding: "30px 22px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2px solid ${THEME.cyan}`, textAlign: "center" }}>
                <div style={{ fontSize: 27, fontWeight: 800, color: THEME.textPrimary }}>{b.zh}</div>
                <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 15, color: THEME.cyan }}>{b.en}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Ascending 4-Step Scale Staircase (10.2s - 29.77s) */}
      <SubShot startSec={10.2} endSec={29.77} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "104px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="SCALING HORIZONS · 橫向擴展與向上延伸"
            eyebrowColor={THEME.emerald}
            titleEn="From Single SoC to FuSa, Chiplets & Digital Twins"
            titleZh="從車用安全、多晶粒互連，一路延伸到整車數位孿生"
            align="center"
            opacity={s2Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18, alignItems: "end" }}>
            {steps.map((st) => {
              const s = spring({ frame: Math.max(0, frame - secToFrame(st.cue)), fps, config: { damping: 16, stiffness: 120 } });
              return (
                <div
                  key={st.step}
                  style={{
                    opacity: s,
                    height: st.h,
                    padding: "22px 20px",
                    borderRadius: 18,
                    backgroundColor: "rgba(11, 18, 34, 0.94)",
                    border: `2px solid ${st.col}`,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: st.col }}>{st.step}</div>
                    <div style={{ marginTop: 10, fontSize: 25, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.25 }}>{st.zh}</div>
                  </div>
                  <div style={{ fontFamily: THEME.fontMono, fontSize: 14, color: st.col, fontWeight: 700 }}>{st.en}</div>
                </div>
              );
            })}
          </div>
        </div>
      </SubShot>
    </div>
  );
};

export const Ch07S03Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Copilot = spring({ frame: Math.max(0, frame - secToFrame(4.3)), fps, config: { damping: 15, stiffness: 115 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(13.0)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Left = spring({ frame: Math.max(0, frame - secToFrame(13.2)), fps, config: { damping: 16, stiffness: 120 } });
  const s2Right = spring({ frame: Math.max(0, frame - secToFrame(24.7)), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch07_s03.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.80) 52%, rgba(11,16,32,0.20) 100%)"
      />

      {/* Shot A (0.0s - 13.0s) */}
      <SubShot startSec={0} endSec={13.0} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "120px 68px 154px 68px", width: 840, display: "flex", flexDirection: "column", gap: 24 }}>
          <BilingualHeader
            eyebrow="THE HUMAN + AI MINDSET · 本課程最重要的一個觀念"
            eyebrowColor={THEME.cyan}
            titleEn="AI Is the Co-Pilot — You Are the Architect"
            titleZh="AI 絕不是取代晶片工程師，而是成為最強大的副駕駛"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Copilot, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.92)", border: `2.5px solid ${THEME.cyan}`, fontSize: 23, fontWeight: 800, color: THEME.textPrimary }}>
            AI CO-PILOT + HUMAN ARCHITECT ── 人機協作的全新工程標準
          </div>
        </div>
      </SubShot>

      {/* Shot B (13.0s - 36.60s) */}
      <SubShot startSec={13.0} endSec={36.6} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, width: "100%", height: "100%", padding: "106px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="LIBERATING ENGINEERING MINDS · 解放頂尖工程腦力"
            eyebrowColor={THEME.emerald}
            titleEn="From Mechanical Grind to System Innovation"
            titleZh="把重複性機械工程交給 AI，讓人專注系統架構與創新應用"
            opacity={s2Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
            <div style={{ opacity: s2Left, padding: "24px 26px", borderRadius: 18, backgroundColor: "rgba(30, 20, 28, 0.92)", border: `2px solid ${THEME.amber}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.amber }}>HANDED OVER TO AI CO-PILOT</div>
              <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: "#FDE68A" }}>AI 接手的高重複性苦工</div>
              <div style={{ marginTop: 10, fontSize: 18, color: THEME.textSecondary, lineHeight: 1.5 }}>
                • 追著規格變更重改虛擬模型
                <br />• 手寫繁瑣的 Testbench 樣板
                <br />• 半夜翻規格書盯波形找隱晦違規
              </div>
            </div>
            <div style={{ opacity: s2Right, padding: "24px 26px", borderRadius: 18, backgroundColor: "rgba(6, 78, 59, 0.85)", border: `2.5px solid ${THEME.emerald}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: THEME.emerald }}>HUMAN ARCHITECTS UNLOCKED</div>
              <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: "#D1FAE5" }}>人類工程師徹底解放</div>
              <div style={{ marginTop: 10, fontSize: 18, color: "#A7F3D0", lineHeight: 1.5 }}>
                從底層手工作業抽身，精簡團隊就能駕馭更龐大的多晶粒系統與前瞻架構創新！
              </div>
            </div>
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>
    </div>
  );
};

export const Ch07S04Scene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.6)), fps, config: { damping: 18, stiffness: 115 } });
  const c1 = spring({ frame: Math.max(0, frame - secToFrame(3.1)), fps, config: { damping: 16, stiffness: 120 } });
  const c2 = spring({ frame: Math.max(0, frame - secToFrame(13.4)), fps, config: { damping: 16, stiffness: 120 } });
  const c3 = spring({ frame: Math.max(0, frame - secToFrame(19.0)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Hero = spring({ frame: Math.max(0, frame - secToFrame(27.7)), fps, config: { damping: 15, stiffness: 115 } });
  const s2Thanks = spring({ frame: Math.max(0, frame - secToFrame(33.9)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: 3 Key Shifts Recap (0.0s - 27.6s) */}
      <SubShot startSec={0} endSec={27.6} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "108px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="KEY TAKEAWAYS · 記住這三個關鍵轉折"
            eyebrowColor={THEME.cyan}
            titleEn="Three Core Shifts in AI-Driven Chip Design"
            titleZh="重塑晶片前端設計流程的三根支柱"
            align="center"
            opacity={s1Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
            {[
              {
                num: "SHIFT 01",
                zh: "從 Pre-Silicon 虛擬平台起跑",
                en: "AI Virtual Platform First",
                desc: "寫 RTL 前就讓真實軟體開機跑通，徹底擺脫規格持續變更的重工。",
                s: c1,
                col: THEME.cyan,
              },
              {
                num: "SHIFT 02",
                zh: "確定式生成＋獨立驗收框架",
                en: "Deterministic + Harness",
                desc: "嚴格結構契約與去相關驗證閉環駕馭 AI，絕不靠運氣投片。",
                s: c2,
                col: THEME.cobalt,
              },
              {
                num: "SHIFT 03",
                zh: "Unified UVM ＋ AI 規格除錯",
                en: "Unified DV + Spec-Driven Debug",
                desc: "接管繁瑣除錯苦工，把最終架構與簽核主導權牢牢留在工程師手中。",
                s: c3,
                col: THEME.emerald,
              },
            ].map((item) => (
              <div key={item.num} style={{ opacity: item.s, padding: "26px 22px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${item.col}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: item.col }}>{item.num}</div>
                <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: THEME.textPrimary }}>{item.zh}</div>
                <div style={{ marginTop: 4, fontFamily: THEME.fontMono, fontSize: 13, color: item.col }}>{item.en}</div>
                <div style={{ marginTop: 10, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.45 }}>{item.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Finale Compression Headline & Closing Sign-Off (27.6s - 38.13s) */}
      <SubShot startSec={27.6} endSec={38.13} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "112px 68px 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            textAlign: "center",
          }}
        >
          <div style={{ opacity: s2Hero, transform: `scale(${0.94 + s2Hero * 0.06})` }}>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 800, color: THEME.cyan, letterSpacing: "0.14em" }}>
              THE NEW ERA OF SILICON ENGINEERING
            </div>
            <h1 style={{ margin: "14px 0 0 0", fontSize: 58, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.15 }}>
              SoC Front-End Design:
              <br />
              <span style={{ color: THEME.emerald }}>From Quarters to Weeks</span>
            </h1>
            <div style={{ marginTop: 16, fontSize: 36, fontWeight: 800, color: THEME.cyan }}>
              晶片前端設計，從「以季計算」走向「以週完成」
            </div>
          </div>

          <div
            style={{
              opacity: s2Thanks,
              padding: "16px 36px",
              borderRadius: 999,
              backgroundColor: "rgba(8, 51, 68, 0.90)",
              border: `2px solid ${THEME.cyan}`,
              fontSize: 24,
              fontWeight: 800,
              color: THEME.textPrimary,
            }}
          >
            感謝收看，我們下次見！ · Thank You for Watching
          </div>
        </div>
      </SubShot>
    </div>
  );
};
