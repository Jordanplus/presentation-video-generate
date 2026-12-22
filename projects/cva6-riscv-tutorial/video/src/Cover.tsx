/* The YouTube cover of an episode, 1280 x 720. The frame (one question on top; episode number, CVA6, RISC-V and
 * logo at the bottom) is the same for the series; each episode brings its question and its own picture, between y = 180
 * and y = 612.
 * The area x > 1070, y > 625 stays empty: YouTube puts the length of the video there. */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { INSN, type Insn } from "./components/kit";
import { THEME } from "./theme";
import type { Lang } from "./types";

const LEFT = 52;
const FONT = `"SF Pro Display", system-ui, ${THEME.fontSans}`;

const Txt: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; color?: string; weight?: number; font?: string; anchor?: "start" | "middle" | "end" }> = ({
  x, y, size, children, color = THEME.textPrimary, weight = 800, font = FONT, anchor = "start",
}) => (
  <text x={x} y={y} fontSize={size} fontWeight={weight} fontFamily={font} fill={color} textAnchor={anchor}>
    {children}
  </text>
);

/* ---- Episode 1: the loop in two orders. The two instructions that change places are solid, the other two outlined. ---- */
const ORIGINAL: Insn[] = ["ld", "add", "addi", "bne"];
const SWAPPED: Insn[] = ["ld", "addi", "add", "bne"];
const TILE = { w: 196, h: 132, gap: 14 };
const ROW = [180, 480];
const tileX = (i: number) => LEFT + i * (TILE.w + TILE.gap);
const moves = (insn: Insn) => ORIGINAL.indexOf(insn) !== SWAPPED.indexOf(insn);

const Band: React.FC<{ insn: Insn }> = ({ insn }) => {
  const [a, b] = [ORIGINAL, SWAPPED].map((order) => tileX(order.indexOf(insn)) + TILE.w / 2);
  const [y1, y2] = [ROW[0] + TILE.h - 4, ROW[1] + 4];
  const mid = (y1 + y2) / 2;
  const d = `M${a},${y1} C${a},${mid + 10} ${b},${mid - 10} ${b},${y2}`;
  return (
    <g fill="none">
      {moves(insn) ? <path d={d} stroke={THEME.bgDeep} strokeWidth={76} /> : null}
      <path d={d} stroke={INSN[insn]} strokeOpacity={moves(insn) ? 1 : 0.28} strokeWidth={52} />
    </g>
  );
};

const SwapPicture: React.FC<{ lang: Lang }> = ({ lang }) => (
  <g>
    {(["ld", "bne", "add", "addi"] as Insn[]).map((insn) => (
      <Band key={insn} insn={insn} />
    ))}
    {[ORIGINAL, SWAPPED].map((order, r) =>
      order.map((insn, i) => (
        <g key={`${r}${insn}`}>
          <rect x={tileX(i)} y={ROW[r]} width={TILE.w} height={TILE.h} rx={10} fill={THEME.bgDeep} />
          <rect x={tileX(i) + 2} y={ROW[r] + 2} width={TILE.w - 4} height={TILE.h - 4} rx={9} fill={INSN[insn]} fillOpacity={moves(insn) ? 1 : 0.2} stroke={INSN[insn]} strokeWidth={4} />
          <Txt x={tileX(i) + TILE.w / 2} y={ROW[r] + TILE.h / 2 + 23} size={68} color={moves(insn) ? THEME.bgDeep : INSN[insn]} font={THEME.fontMono} anchor="middle">
            {insn}
          </Txt>
        </g>
      ))
    )}
    {["5", "4"].map((n, r) => (
      <g key={n}>
        <Txt x={1066} y={ROW[r] + TILE.h} anchor="end" size={r ? 256 : 186} color={r ? THEME.textPrimary : THEME.textMuted}>
          {n}
        </Txt>
        <Txt x={1084} y={ROW[r] + TILE.h - (lang === "zh" ? 5 : 0)} size={lang === "zh" ? 70 : 48} weight={700} color={r ? THEME.textPrimary : THEME.textMuted}>
          {lang === "zh" ? "週期" : "cycles"}
        </Txt>
      </g>
    ))}
  </g>
);

/* ---- The series. A new episode is one entry here and two Stills in Root.tsx. ---- */
interface CoverSpec {
  question: Record<Lang, string>;
  Picture: React.FC<{ lang: Lang }>;
}

const COVERS = {
  ep01: { question: { zh: "對調兩條，為什麼變快？", en: "Swap two. Why faster?" }, Picture: SwapPicture },
} satisfies Record<string, CoverSpec>;

export type CoverProps = { ep: keyof typeof COVERS; lang: Lang };

export const Cover: React.FC<CoverProps> = ({ ep, lang }) => {
  const { question, Picture } = COVERS[ep];
  const n = Number(ep.slice(2));
  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bgDeep }}>
      <svg width={1280} height={720} viewBox="0 0 1280 720">
        <Txt x={LEFT - 4} y={136} size={lang === "zh" ? 108 : 110}>
          {question[lang]}
        </Txt>
        <Picture lang={lang} />
        <Txt x={LEFT} y={686} size={52}>
          {lang === "zh" ? `第 ${n} 集` : `Ep. ${n}`}
          <tspan dx={34} fill={THEME.textSecondary} fontWeight={600}>CVA6</tspan>
          <tspan dx={26} fill={THEME.textSecondary} fontWeight={600}>RISC-V</tspan>
        </Txt>
      </svg>
      <Img src={staticFile("assets/brand/arvinsa-logo-reverse.png")} style={{ position: "absolute", left: 902, top: 648, width: 140 }} />
    </AbsoluteFill>
  );
};
