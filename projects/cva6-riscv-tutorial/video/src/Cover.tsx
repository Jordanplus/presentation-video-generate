/* The YouTube cover of an episode, 1280 x 720: words over a photograph. The photograph (scripts/cover_art.py) has no letters, so
 * both languages share it; the words are set here: the question of the episode (episode 1: the title of the series), one fact from it, and the series line.
 * The area x > 1070, y > 625 stays free of words: YouTube puts the length of the video there. */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { THEME } from "./theme";
import type { Lang } from "./types";

const LEFT = 52;
const FONT = `"SF Pro Display", system-ui, ${THEME.fontSans}`;

interface CoverSpec {
  /* the last line is amber */
  question: Record<Lang, string[]>;
  fact: Record<Lang, string>;
  factColor?: string;
  /* a shell prompt: fixed-width letters and a cursor */
  prompt?: boolean;
  /* moves the photograph to the right, in pixels, when its subject reaches under the words */
  shift?: number;
}

const COVERS = {
  /* the first episode carries the title of the series */
  ep01: { question: { zh: ["深入了解", "RISC-V CPU", "的設計與運作"], en: ["RISC-V CPU", "design and", "how it works"] }, fact: { zh: "5 集完整教學", en: "5-part deep dive" }, shift: 130 },
  ep02: { question: { zh: ["為什麼每 8 圈", "就卡一次？"], en: ["Why is every", "8th loop slow?"] }, fact: { zh: "5 → 20 週期", en: "5 → 20 cycles" }, shift: 160 },
  ep03: { question: { zh: ["要開 Linux，", "還缺什麼？"], en: ["What does", "Linux need?"] }, fact: { zh: "~ #", en: "~ #" }, factColor: THEME.emerald, prompt: true, shift: 110 },
  ep04: { question: { zh: ["答案對，CPU", "就沒錯嗎？"], en: ["Right answer,", "no bugs?"] }, fact: { zh: "PASS", en: "PASS" }, factColor: THEME.emerald },
  ep05: { question: { zh: ["多切一級，", "是快還是慢？"], en: ["Add a stage:", "faster?"] }, fact: { zh: "時序 + Secure Boot", en: "Timing + Secure Boot" }, shift: 300 },
} satisfies Record<string, CoverSpec>;

export type CoverProps = { ep: keyof typeof COVERS; lang: Lang };

export const Cover: React.FC<CoverProps> = ({ ep, lang }) => {
  const { question, fact, factColor = THEME.cyan, prompt, shift = 0 }: CoverSpec = COVERS[ep];
  const n = Number(ep.slice(2));
  const three = question[lang].length === 3;
  const size = (lang === "zh" ? 112 : 116) - (three ? 13 : 0);
  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bgDeep, fontFamily: FONT, color: THEME.textPrimary }}>
      <Img src={staticFile(`assets/covers/${ep}.jpg`)} style={{ position: "absolute", left: shift, width: 1280, height: 720, objectFit: "cover", maskImage: shift ? "linear-gradient(90deg, transparent 0, black 200px)" : undefined }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(6,10,22,0.90) 0%, rgba(6,10,22,0.66) 34%, rgba(6,10,22,0.16) 50%, rgba(6,10,22,0) 60%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(6,10,22,0.92) 0%, rgba(6,10,22,0.72) 11%, rgba(6,10,22,0) 19%)" }} />
      <div style={{ position: "absolute", left: LEFT - 4, top: three ? 44 : 92, fontSize: size, lineHeight: 1.28, fontWeight: 800, whiteSpace: "nowrap" }}>
        {question[lang].map((line, i, all) => {
          const color = i === all.length - 1 ? THEME.amber : THEME.textPrimary;
          return (
            <div key={line} style={{ color, WebkitTextStroke: lang === "zh" ? `3px ${color}` : undefined, filter: "drop-shadow(0 4px 14px rgba(2,6,23,0.9))" }}>
              {line}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: LEFT, top: three ? 484 : 432, padding: "10px 30px", borderRadius: 14, backgroundColor: factColor, color: THEME.bgDeep, fontSize: 76, lineHeight: 1.2, fontWeight: 800, whiteSpace: "pre", fontFamily: prompt ? THEME.fontMono : FONT }}>
        {fact[lang]}
        {prompt ? <span style={{ display: "inline-block", width: 42, height: 70, marginLeft: 36, verticalAlign: -10, backgroundColor: THEME.bgDeep }} /> : null}
      </div>
      <div style={{ position: "absolute", left: LEFT, top: 630, fontSize: 52, lineHeight: 1.25, fontWeight: 800, whiteSpace: "nowrap" }}>
        {lang === "zh" ? `第 ${n} 集` : `Ep. ${n}`}
        <span style={{ marginLeft: 34, color: THEME.textSecondary, fontWeight: 600 }}>CVA6</span>
        <span style={{ marginLeft: 26, color: THEME.textSecondary, fontWeight: 600 }}>RISC-V</span>
      </div>
      <Img src={staticFile("assets/brand/arvinsa-logo-reverse.png")} style={{ position: "absolute", left: 902, top: 648, width: 140 }} />
    </AbsoluteFill>
  );
};
