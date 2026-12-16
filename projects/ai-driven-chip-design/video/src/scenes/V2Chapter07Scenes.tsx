import React from "react";
import { Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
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

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Ans = spring({ frame: Math.max(0, frame - secToFrame(6.76)), fps, config: { damping: 16, stiffness: 120 } });

  const s2Header = spring({ frame: Math.max(0, frame - secToFrame(13.55)), fps, config: { damping: 16, stiffness: 120 } });
  const s2P1 = spring({ frame: Math.max(0, frame - secToFrame(13.58)), fps, config: { damping: 16, stiffness: 125 } });
  const s2P2 = spring({ frame: Math.max(0, frame - secToFrame(16.78)), fps, config: { damping: 16, stiffness: 125 } });
  const s2P3 = spring({ frame: Math.max(0, frame - secToFrame(20.91)), fps, config: { damping: 16, stiffness: 125 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src="assets/illustrations/ch07_s01.png"
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 52%, rgba(11,16,32,0.20) 100%)"
      />

      {/* Shot A: Open-Source AI & Off-Cloud Security (0.0s - 13.55s) */}
      <SubShot startSec={0} endSec={13.55} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, padding: "118px 68px 154px 68px", width: 840, display: "flex", flexDirection: "column", gap: 24 }}>
          <BilingualHeader
            eyebrow="OPEN-SOURCE AI & DATA PRIVACY · 破解核心機密外洩迷思"
            eyebrowColor={THEME.amber}
            titleEn="Local Open-Source LLMs: Keep Core IP Off the Cloud"
            titleZh="隨開源模型日漸成熟，企業核心機密不必送上公有雲"
            opacity={s1Header}
          />
          <div style={{ opacity: s1Ans, padding: "26px 28px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.92)", border: `2px solid ${THEME.cyan}`, fontSize: 22, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.45 }}>
            MATURING OPEN-SOURCE MODELS ── 搭配嚴謹工程方法論，本地部署 LLM 就能安心落地！
          </div>
        </div>
      </SubShot>

      {/* Shot B: Three Keys for Local LLM Adoption (13.55s - 35.93s) */}
      <SubShot startSec={13.55} endSec={35.94} sceneDurationInFrames={dur}>
        <div style={{ position: "relative", zIndex: 2, width: "100%", height: "100%", padding: "106px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="LOCAL LLM METHODOLOGY · 本地部署 LLM 杜絕外洩三關鍵"
            eyebrowColor={THEME.cyan}
            titleEn="Task Decomposition + Acceptance Harness = Zero Cloud Exposure"
            titleZh="完善任務切分搭配經驗驗收框架，讓核心機密徹底不上雲"
            opacity={s2Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {[
              { tag: "KEY 01", zh: "完善的任務切分規劃", en: "Task Decomposition", desc: "將複雜晶片設計拆解為邊界清晰的工程子任務，讓本地模型精準聚焦。", s: s2P1, col: THEME.cyan },
              { tag: "KEY 02", zh: "經驗積累的驗收框架", en: "Experience-Driven Harness", desc: "將資深工程經驗轉化為自動化檢查閉環，確保每個子任務穩定達標。", s: s2P2, col: THEME.cobalt },
              { tag: "KEY 03", zh: "本地部署、徹底杜絕外洩", en: "Local LLM · Off-Cloud", desc: "結合日漸成熟的開源模型於內網推論，公司核心機密完全不需要上雲。", s: s2P3, col: THEME.emerald },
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

  const s1Header = spring({ frame: Math.max(0, frame - secToFrame(0.65)), fps, config: { damping: 18, stiffness: 115 } });
  const s1Left = spring({ frame: Math.max(0, frame - secToFrame(5.01)), fps, config: { damping: 16, stiffness: 120 } });
  const s1Right = spring({ frame: Math.max(0, frame - secToFrame(9.36)), fps, config: { damping: 15, stiffness: 120 } });

  const s2Hero = spring({ frame: Math.max(0, frame - secToFrame(14.17)), fps, config: { damping: 15, stiffness: 115 } });
  const f1 = spring({ frame: Math.max(0, frame - secToFrame(16.30)), fps, config: { damping: 16, stiffness: 125 } });
  const f2 = spring({ frame: Math.max(0, frame - secToFrame(18.77)), fps, config: { damping: 16, stiffness: 125 } });
  const f3 = spring({ frame: Math.max(0, frame - secToFrame(20.50)), fps, config: { damping: 16, stiffness: 125 } });

  const s3Logo = spring({ frame: Math.max(0, frame - secToFrame(22.95)), fps, config: { damping: 16, stiffness: 115 } });
  const s3Card = spring({ frame: Math.max(0, frame - secToFrame(23.45)), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Shot A: The Paradigm Shift (0.0s - 14.15s) */}
      <SubShot startSec={0} endSec={14.15} sceneDurationInFrames={dur}>
        <div style={{ width: "100%", height: "100%", padding: "112px 68px 154px 68px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <BilingualHeader
            eyebrow="THE PARADIGM SHIFT · 設計流程的徹底改變"
            eyebrowColor={THEME.cyan}
            titleEn="AI-Driven Chip Design Transforms the Entire Flow"
            titleZh="AI 驅動下的晶片設計流程，將徹底改變"
            align="center"
            opacity={s1Header}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, alignItems: "stretch" }}>
            <div style={{ opacity: s1Left, padding: "28px 30px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${THEME.cobalt}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cobalt }}>FOUNDATION · DISCIPLINED AI FRAMEWORKS</div>
              <div style={{ marginTop: 10, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>繁瑣前端建構與驗證</div>
              <div style={{ marginTop: 10, fontSize: 18, color: THEME.textSecondary, lineHeight: 1.5 }}>
                從任務切分、確定式流程到經驗驗收框架，由嚴謹系統下的 AI 穩定承接。
              </div>
            </div>
            <div style={{ opacity: s1Right, padding: "28px 30px", borderRadius: 18, backgroundColor: "rgba(8, 51, 68, 0.90)", border: `2.5px solid ${THEME.cyan}` }}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: THEME.cyan }}>ELEVATION · SYSTEM ARCHITECTS</div>
              <div style={{ marginTop: 10, fontSize: 28, fontWeight: 800, color: THEME.textPrimary }}>人類工程師躍升更高視角</div>
              <div style={{ marginTop: 10, fontSize: 18, color: "#CFEAF7", lineHeight: 1.5 }}>
                不再被重複實作與人工除錯綁住，將智慧全面投入高價值的系統架構決策。
              </div>
            </div>
          </div>
          <div style={{ height: 8 }} />
        </div>
      </SubShot>

      {/* Shot B: Standing on the Shoulders of AI (14.15s - 22.90s) */}
      <SubShot startSec={14.15} endSec={22.90} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "102px 68px 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 36,
            textAlign: "center",
          }}
        >
          <div style={{ opacity: s2Hero, transform: `scale(${0.95 + s2Hero * 0.05})` }}>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: THEME.cyan, letterSpacing: "0.14em" }}>
              STANDING ON THE SHOULDERS OF AI · 站在 AI 的肩膀上
            </div>
            <h1 style={{ margin: "10px 0 0 0", fontSize: 52, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.15 }}>
              Standing on the Shoulders of AI
            </h1>
            <div style={{ marginTop: 8, fontSize: 32, fontWeight: 800, color: THEME.emerald }}>
              我們將站在 AI 的肩膀上，專注三大系統躍升
            </div>
          </div>

          <div style={{ width: "100%", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22, textAlign: "left" }}>
            {[
              { num: "01", zh: "發揮創新", en: "Drive Innovation", desc: "釋放工程創造力，探索前瞻架構與應用", s: f1, col: THEME.cyan },
              { num: "02", zh: "更複雜的系統", en: "Higher Complexity", desc: "駕馭更大規模 SoC 與跨領域系統整合", s: f2, col: THEME.cobalt },
              { num: "03", zh: "更安全的設計整合", en: "Safer System Integration", desc: "從矽前第一天構築端到端高可靠與安全防線", s: f3, col: THEME.emerald },
            ].map((item) => (
              <div key={item.num} style={{ opacity: item.s, padding: "24px 22px", borderRadius: 18, backgroundColor: "rgba(11, 18, 34, 0.94)", border: `2px solid ${item.col}` }}>
                <div style={{ fontFamily: THEME.fontMono, fontSize: 14, fontWeight: 800, color: item.col }}>{item.num}</div>
                <div style={{ marginTop: 6, fontSize: 26, fontWeight: 800, color: THEME.textPrimary }}>{item.zh}</div>
                <div style={{ marginTop: 4, fontFamily: THEME.fontMono, fontSize: 13, color: item.col }}>{item.en}</div>
                <div style={{ marginTop: 8, fontSize: 17, color: THEME.textSecondary, lineHeight: 1.45 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </SubShot>

      {/* Shot C: Centered Brand Closing Card (22.90s - 30.10s) */}
      <SubShot startSec={22.90} endSec={30.10} sceneDurationInFrames={dur}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "96px 68px 154px 68px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            textAlign: "center",
          }}
        >
          <div style={{ opacity: s3Logo, transform: `scale(${0.95 + s3Logo * 0.05})` }}>
            <Img
              src={staticFile("assets/brand/arvinsa-logo-reverse.png")}
              style={{ width: 360, height: "auto", display: "block", margin: "0 auto" }}
            />
          </div>

          <div style={{ opacity: s3Logo, fontSize: 28, fontWeight: 800, color: THEME.textPrimary, letterSpacing: "0.02em" }}>
            感謝收看，我們下次見！ · Thank You for Watching
          </div>

          <div
            style={{
              opacity: s3Card,
              padding: "26px 48px",
              borderRadius: 20,
              backgroundColor: "rgba(11, 18, 34, 0.94)",
              border: "2px solid rgba(56, 189, 248, 0.50)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div style={{ fontFamily: THEME.fontMono, fontSize: 26, fontWeight: 700, color: THEME.cyan }}>
              https://www.arvinsa.ai/en
            </div>
            <div style={{ fontFamily: THEME.fontMono, fontSize: 24, fontWeight: 600, color: THEME.textPrimary }}>
              Contact Info: mcgrady.chen@arvinsa.ai
            </div>
          </div>
        </div>
      </SubShot>
    </div>
  );
};
