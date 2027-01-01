/* YouTube cover template, 1280 x 720.
 * Leave the bottom-right corner (x > 1070, y > 625) free of text: YouTube renders the video duration badge there. */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { THEME } from "./theme";
import type { Lang } from "./types";

const LEFT = 52;
const FONT = `"SF Pro Display", system-ui, ${THEME.fontSans}`;

interface CoverSpec {
  /** Optional path under video/public/, e.g. "assets/covers/ep01.jpg". */
  image?: string;
  /** Last line is highlighted in amber. */
  question: Record<Lang, string[]>;
  fact: Record<Lang, string>;
  factColor?: string;
}

const COVERS = {
  ep01: {
    question: {
      zh: ["範例雙語", "教學影片標題"],
      en: ["Sample Bilingual", "Tutorial Title"],
    },
    fact: {
      zh: "核心亮點",
      en: "Key Highlight",
    },
  },
} satisfies Record<string, CoverSpec>;

export type CoverProps = { ep: keyof typeof COVERS; lang: Lang };

export const Cover: React.FC<CoverProps> = ({ ep, lang }) => {
  const { image, question, fact, factColor = THEME.cyan }: CoverSpec = COVERS[ep];
  const n = Number(ep.slice(2));
  const lines = question[lang];
  const size = lang === "zh" ? 104 : 108;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.bgDeep,
        backgroundImage:
          "radial-gradient(circle at 80% 30%, rgba(34, 211, 238, 0.22), transparent 50%), radial-gradient(circle at 20% 80%, rgba(59, 130, 246, 0.20), transparent 50%)",
        fontFamily: FONT,
        color: THEME.textPrimary,
      }}
    >
      {image ? (
        <Img
          src={staticFile(image)}
          style={{ position: "absolute", width: 1280, height: 720, objectFit: "cover" }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(6,10,22,0.90) 0%, rgba(6,10,22,0.66) 36%, rgba(6,10,22,0.16) 60%, rgba(6,10,22,0) 75%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: LEFT - 4,
          top: 96,
          fontSize: size,
          lineHeight: 1.24,
          fontWeight: 800,
          whiteSpace: "nowrap",
        }}
      >
        {lines.map((line, i, all) => {
          const color = i === all.length - 1 ? THEME.amber : THEME.textPrimary;
          return (
            <div
              key={line}
              style={{
                color,
                filter: "drop-shadow(0 4px 14px rgba(2,6,23,0.9))",
              }}
            >
              {line}
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: LEFT,
          top: 432,
          padding: "10px 30px",
          borderRadius: 14,
          backgroundColor: factColor,
          color: THEME.bgDeep,
          fontSize: 68,
          lineHeight: 1.2,
          fontWeight: 800,
          whiteSpace: "pre",
        }}
      >
        {fact[lang]}
      </div>
      <div
        style={{
          position: "absolute",
          left: LEFT,
          top: 630,
          fontSize: 48,
          lineHeight: 1.25,
          fontWeight: 800,
          whiteSpace: "nowrap",
        }}
      >
        {lang === "zh" ? `第 ${n} 集` : `Ep. ${n}`}
      </div>
    </AbsoluteFill>
  );
};
