import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AiIllustrationBackdrop } from "../components/AiIllustrationBackdrop";
import {
  BulletStack,
  Card,
  StageCanvas,
  TerminalBlock,
} from "../components/DiagramPrimitives";
import { DotMatrixCompressionDiagram } from "../components/HardwareDiagrams";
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
            { text: "A = -12345 (0xCFC7) -> AH = -49 (signed),  AL = 199 (unsigned)", color: THEME.cyan },
            { text: "B =   6789 (0x1A85) -> BH =  26 (signed),  BL = 133 (unsigned)", color: THEME.cyan },
            { text: "(-49)(26)*2^16 + [(-49)(133)+(199)(26)]*2^8 + (199)(133)", color: THEME.amber },
            { text: "= -83,492,864 - 343,808 + 26,467 = -83,810,205  [EXACT MATCH]", color: THEME.emerald },
          ],
          scaleTag: "INT32 = 4×4 BYTE GRID (16 × recmul8_core)",
        }
      : {
          eyebrow: "PHYSICAL COMPOSITION · BYTE-GRID COMPOSE-UP",
          termTitle: "INT16 HAND-VERIFIED BYTE EXPANSION",
          lines: [
            { text: "A = -12345 (0xCFC7) -> AH = -49 (signed),  AL = 199 (unsigned)", color: THEME.cyan },
            { text: "B =   6789 (0x1A85) -> BH =  26 (signed),  BL = 133 (unsigned)", color: THEME.cyan },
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
          eyebrow: "MIXED-SIGN & DOT-MATRIX · 5-BIT 符號擴充 ＋ 點陣排列",
          gridTitle: "16 顆子積的 4 種有號組合分布",
          solTitle: "最終定案 RTL 解法（recmul8_core + Dot-Matrix）",
          solLine1: "• recmul8_core 直接做 5-bit 符號擴充，源頭解決混合帶號（無須額外常數）",
          solLine2: "• Dot-Matrix：把部分積按 2ⁿ 權重排成點陣欄位，交給壓縮樹加總",
        }
      : {
          eyebrow: "MIXED-SIGN & DOT-MATRIX · 5-BIT EXTENSION + BIT PYRAMID",
          gridTitle: "Signedness Distribution Across 16 Byte Tiles",
          solTitle: "Final RTL Solution (5-Bit Extension + Dot-Matrix)",
          solLine1: "- recmul8_core uses 5-bit sign/zero nibble extension per sign pin (no extra constants)",
          solLine2: "- Dot-Matrix aligns every partial-product bit by 2^n weight for fast reduction",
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
            <div style={{ fontSize: 18, color: THEME.textPrimary, lineHeight: 1.48 }}>{c.solLine1}</div>
            <div style={{ fontSize: 18, color: THEME.textPrimary, lineHeight: 1.48, marginTop: 6 }}>{c.solLine2}</div>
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

  return (
    <StageCanvas style={{ gap: 16 }}>
      <SceneHeader
        eyebrow={lang === "zh" ? "DOT-MATRIX VISUALIZED · 部分積點陣壓縮到 KOGGE-STONE" : "DOT-MATRIX VISUALIZED · DADDA / CSA TO KOGGE-STONE"}
        title={scene.onScreenTitle}
        opacity={sHeader}
      />

      <DotMatrixCompressionDiagram lang={lang} />

      <BulletStack bullets={scene.onScreenBullets} baseSec={3.6} stepSec={2.2} accent={THEME.emerald} />
    </StageCanvas>
  );
};
