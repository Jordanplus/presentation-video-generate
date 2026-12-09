import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import {
  BulletStack,
  Card,
  StageCanvas,
  TerminalBlock,
} from "../components/DiagramPrimitives";
import { SceneHeader, secToFrame } from "../components/SubShotStage";
import { THEME } from "../theme";
import type { EditionLang, TimelineScene } from "../types";

interface SceneProps {
  scene: TimelineScene;
  lang: EditionLang;
}

export const Ch04S01Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = scene.durationInFrames;

  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const c =
    lang === "zh"
      ? {
          eyebrow: "BYTE-GRID COMPOSE-UP · 實體樂高組合",
          termTitle: "INT16 HAND-VERIFIED BYTE DECOMPOSITION",
          lines: [
            { text: "A = -12345 (0xCFC7) -> Ah = -49 (signed),  Al = 199 (unsigned)", color: THEME.cyan },
            { text: "B =   6789 (0x1A85) -> Bh =  26 (signed),  Bl = 133 (unsigned)", color: THEME.cyan },
            { text: "(-49)(26)*2^16 + [(-49)(133)+(199)(26)]*2^8 + (199)(133)", color: THEME.amber },
            { text: "= -83,492,864 - 343,808 + 26,467 = -83,810,205  [EXACT MATCH]", color: THEME.emerald },
          ],
          scaleTag: "INT32 = 4×4 BYTE GRID (16 × recmul8_core)",
        }
      : {
          eyebrow: "PHYSICAL COMPOSITION · BYTE-GRID COMPOSE-UP",
          termTitle: "INT16 HAND-VERIFIED BYTE EXPANSION",
          lines: [
            { text: "A = -12345 (0xCFC7) -> Ah = -49 (signed),  Al = 199 (unsigned)", color: THEME.cyan },
            { text: "B =   6789 (0x1A85) -> Bh =  26 (signed),  Bl = 133 (unsigned)", color: THEME.cyan },
            { text: "(-49)(26)*2^16 + [(-49)(133)+(199)(26)]*2^8 + (199)(133)", color: THEME.amber },
            { text: "= -83,492,864 - 343,808 + 26,467 = -83,810,205  [EXACT MATCH]", color: THEME.emerald },
          ],
          scaleTag: "INT32 = 4x4 BYTE GRID (16 x recmul8_core)",
        };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AiIllustrationBackdrop
        src={scene.illustrationFile ?? "assets/illustrations/ch04_s01.png"}
        durationInFrames={dur}
        overlayGradient="linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.82) 55%, rgba(11,16,32,0.22) 100%)"
      />
      <StageCanvas>
        <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

        <div style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 22, flex: 1, alignItems: "center" }}>
          <TerminalBlock title={c.termTitle} lines={c.lines} startSec={1.5} borderColor={THEME.cyan} />

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card borderColor={THEME.amber}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 900, color: THEME.amber }}>{c.scaleTag}</div>
            </Card>
            <BulletStack bullets={scene.onScreenBullets} baseSec={2.4} stepSec={2.8} accent={THEME.cyan} />
          </div>
        </div>
      </StageCanvas>
    </div>
  );
};

export const Ch04S02Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  // 4x4 byte sign grid for INT32
  const rows = [0, 1, 2, 3];
  const cols = [0, 1, 2, 3];

  const getCellMeta = (r: number, col: number) => {
    if (r === 0 && col === 0) return { label: "S × S", color: THEME.red, bg: "rgba(127, 29, 29, 0.45)" };
    if (r === 0) return { label: "S × U", color: THEME.amber, bg: "rgba(120, 53, 15, 0.40)" };
    if (col === 0) return { label: "U × S", color: THEME.amber, bg: "rgba(120, 53, 15, 0.40)" };
    return { label: "U × U", color: THEME.cyan, bg: "rgba(8, 51, 68, 0.45)" };
  };

  const c =
    lang === "zh"
      ? {
          eyebrow: "THE ARITHMETIC TRAP · 4×4 混合有號格子",
          gridTitle: "16 顆子積的 4 種有號組合分布",
          solTitle: "bitmatrix.py 加權 Dot-Matrix 解法",
          solLine1: "• 僅最高 byte 帶負號權重，其餘 9 顆全為 U×U",
          solLine2: "• 搭配模式切換補償常數 cst_sign_ext（Baugh-Wooley）",
        }
      : {
          eyebrow: "THE ARITHMETIC TRAP · 4x4 MIXED-SIGN MATRIX",
          gridTitle: "Signedness Distribution Across 16 Byte Tiles",
          solTitle: "bitmatrix.py Weighted Dot-Matrix Solution",
          solLine1: "- Top-left SxS, edge SxU/UxS, remaining 9 tiles UxU",
          solLine2: "- Mode-dependent Baugh-Wooley cst_sign_ext constant table",
        };

  return (
    <StageCanvas>
      <SceneHeader eyebrow={c.eyebrow} title={scene.onScreenTitle} opacity={sHeader} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, flex: 1, alignItems: "center" }}>
        <Card borderColor={THEME.amber}>
          <div style={{ fontFamily: THEME.fontMono, fontSize: 15, fontWeight: 800, color: THEME.amber, marginBottom: 14 }}>
            {c.gridTitle}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
            {rows.flatMap((r) =>
              cols.map((col) => {
                const m = getCellMeta(r, col);
                return (
                  <div
                    key={`${r}-${col}`}
                    style={{
                      padding: "16px 8px",
                      borderRadius: 10,
                      backgroundColor: m.bg,
                      border: `1.5px solid ${m.color}`,
                      textAlign: "center",
                      fontFamily: THEME.fontMono,
                      fontSize: 19,
                      fontWeight: 900,
                      color: THEME.textPrimary,
                    }}
                  >
                    {m.label}
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Card borderColor={THEME.emerald} bg="rgba(6, 78, 59, 0.28)">
            <div style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 800, color: THEME.emerald, marginBottom: 8 }}>{c.solTitle}</div>
            <div style={{ fontSize: 19, color: THEME.textPrimary, lineHeight: 1.5 }}>{c.solLine1}</div>
            <div style={{ fontSize: 19, color: THEME.textPrimary, lineHeight: 1.5, marginTop: 4 }}>{c.solLine2}</div>
          </Card>
          <BulletStack bullets={scene.onScreenBullets} baseSec={2.4} stepSec={2.4} accent={THEME.amber} />
        </div>
      </div>
    </StageCanvas>
  );
};

export const Ch04S03Scene: React.FC<SceneProps> = ({ scene, lang }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sHeader = spring({ frame: Math.max(0, frame - secToFrame(0.6, fps)), fps, config: { damping: 18, stiffness: 115 } });

  const stages =
    lang === "zh"
      ? [
          { step: "STAGE 1", title: "recmul8_core Tiles", desc: "產生不同位元權重的 byte 子積", color: THEME.cyan },
          { step: "STAGE 2", title: "Dadda / Wallace / CSA", desc: "複用 bitmatrix.py 縮減樹＋cst_sign_ext", color: THEME.amber },
          { step: "STAGE 3", title: "Kogge-Stone CPA", desc: "平行前綴快速加法器收尾輸出", color: THEME.emerald },
        ]
      : [
          { step: "STAGE 1", title: "recmul8_core Tiles", desc: "Aligned byte partial products by bit-weight", color: THEME.cyan },
          { step: "STAGE 2", title: "Dadda / Wallace / CSA", desc: "Verified bitmatrix.py tree + cst_sign_ext LUT", color: THEME.amber },
          { step: "STAGE 3", title: "Kogge-Stone CPA", desc: "Fast parallel-prefix final adder merge", color: THEME.emerald },
        ];

  return (
    <StageCanvas>
      <SceneHeader
        eyebrow={lang === "zh" ? "SILICON GENERATOR SYNERGY · bitmatrix.py" : "FROM BIT-MATRIX TO SILICON · VERIFIED ENGINE"}
        title={scene.onScreenTitle}
        opacity={sHeader}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
        {stages.map((st, idx) => {
          const s = spring({ frame: Math.max(0, frame - secToFrame(1.4 + idx * 1.4, fps)), fps, config: { damping: 16, stiffness: 115 } });
          return (
            <Card key={st.step} borderColor={st.color} opacity={s}>
              <div style={{ fontFamily: THEME.fontMono, fontSize: 13, fontWeight: 800, color: st.color }}>{st.step}</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: THEME.textPrimary, margin: "8px 0" }}>{st.title}</div>
              <div style={{ fontSize: 18, color: THEME.textSecondary, lineHeight: 1.4 }}>{st.desc}</div>
            </Card>
          );
        })}
      </div>

      <BulletStack bullets={scene.onScreenBullets} baseSec={3.6} stepSec={2.4} accent={THEME.emerald} />
    </StageCanvas>
  );
};
