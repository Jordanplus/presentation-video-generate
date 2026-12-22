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

/* ---- Episode 2: iterations 8 to 24 of the first pass, one bar each, its height the cycles it takes (demo-results.md). ---- */
const FIRST = 8;
const LAST = 24;
const BASE = 612;
const PER_CYCLE = 21.6;
const PITCH = (1228 - LEFT + 14) / (LAST - FIRST + 1);
const barX = (n: number) => LEFT + (n - FIRST) * PITCH;
const cyclesOf = (n: number) => (n % 8 === 0 ? 20 : 5);

const EveryEighthPicture: React.FC<{ lang: Lang }> = ({ lang }) => (
  <g>
    {Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i).map((n) => {
      const h = cyclesOf(n) * PER_CYCLE;
      const slow = cyclesOf(n) === 20;
      return (
        <g key={n}>
          <rect x={barX(n)} y={BASE - h} width={PITCH - 14} height={h} rx={10} fill={slow ? THEME.amber : THEME.cyan} />
          {slow ? (
            <Txt x={barX(n) + (PITCH - 14) / 2} y={BASE - 18} size={34} color={THEME.bgDeep} anchor="middle">
              {n}
            </Txt>
          ) : null}
        </g>
      );
    })}
    {[
      { cycles: 20, x: barX(9) + 8, y: 348, size: 234, color: THEME.amber },
      { cycles: 5, x: barX(17) + 8, y: 474, size: 186, color: THEME.cyan },
    ].map(({ cycles, x, y, size, color }) => (
      <text key={cycles} x={x} y={y} fontSize={size} fontWeight={800} fontFamily={FONT} fill={color}>
        {cycles}
        <tspan dx={14} dy={lang === "zh" ? -5 : 0} fontSize={lang === "zh" ? 70 : 48} fontWeight={700}>
          {lang === "zh" ? "週期" : "cycles"}
        </tspan>
      </text>
    ))}
  </g>
);

/* ---- Episode 3: the CPU and the five empty places around it (the five empty boxes of ch01_s01), then the Linux prompt
 * of the boot log (demo/captures/linux_on_qbox.json). ---- */
const CELL = { w: 206, h: 134, gap: 15 };
const cellX = (c: number) => LEFT + c * (CELL.w + CELL.gap);
const cellY = (r: number) => 180 + r * (CELL.h + CELL.gap);
const EMPTY = [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2]];
const TERM = { x: 818, y: 180, w: 410, h: 432, bar: 48 };

const MissingPartsPicture: React.FC<{ lang: Lang }> = () => {
  const cpu = { w: 2 * CELL.w + CELL.gap, h: 2 * CELL.h + CELL.gap };
  return (
    <g>
      <rect x={LEFT} y={180} width={cpu.w} height={cpu.h} rx={10} fill={THEME.cyan} />
      <Txt x={LEFT + cpu.w / 2} y={180 + cpu.h / 2 + 68} size={188} color={THEME.bgDeep} anchor="middle">
        CPU
      </Txt>
      {EMPTY.map(([c, r]) => (
        <g key={`${c}${r}`}>
          <rect x={cellX(c) + 3} y={cellY(r) + 3} width={CELL.w - 6} height={CELL.h - 6} rx={9} fill={THEME.amber} fillOpacity={0.13} stroke={THEME.amber} strokeWidth={6} strokeDasharray="24 13" />
          <Txt x={cellX(c) + CELL.w / 2} y={cellY(r) + CELL.h / 2 + 38} size={106} color={THEME.amber} anchor="middle">
            ?
          </Txt>
        </g>
      ))}
      <path d="M718,376 h28 v-34 l54,54 l-54,54 v-34 h-28 z" fill={THEME.textPrimary} />
      <rect x={TERM.x} y={TERM.y} width={TERM.w} height={TERM.h} rx={16} fill={THEME.emerald} />
      <rect x={TERM.x + 6} y={TERM.y + TERM.bar} width={TERM.w - 12} height={TERM.h - TERM.bar - 6} rx={10} fill={THEME.bgDeep} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={TERM.x + 32 + i * 32} cy={TERM.y + TERM.bar / 2} r={9} fill={THEME.bgDeep} />
      ))}
      {["~", "#"].map((ch, i) => (
        <Txt key={ch} x={TERM.x + 88 + i * 122} y={472} size={164} color={THEME.emerald} font={THEME.fontMono} anchor="middle">
          {ch}
        </Txt>
      ))}
      <rect x={TERM.x + 278} y={344} width={84} height={136} fill={THEME.emerald} />
    </g>
  );
};

/* ---- Episode 4: the program printed PASS, and the label covers half of a bug on the chip. ---- */
const CHIP = { x: LEFT, y: 206, w: 1228 - LEFT, h: 380, pin: 26 };
const PINS = 14;

/* A beetle seen from above, head up, about 400 x 400 around (0, 0), with a dark rim that keeps it off the pins. */
const BeetleShape: React.FC<{ color: string; rim?: number }> = ({ color, rim = 0 }) => (
  <g stroke={color} strokeLinecap="round" strokeLinejoin="round">
    {[1, -1].map((side) => (
      <g key={side} transform={`scale(${side},1)`} fill="none" strokeWidth={24 + rim}>
        <path d="M70,-62 L142,-92 L160,-158" />
        <path d="M90,14 L172,14 L204,58" />
        <path d="M76,86 L142,122 L156,188" />
        <path d="M26,-160 L52,-206 L92,-218" strokeWidth={18 + rim} />
      </g>
    ))}
    <circle cy={-128} r={52} fill={color} strokeWidth={rim} />
    <ellipse cy={28} rx={104} ry={134} fill={color} strokeWidth={rim} />
  </g>
);

const Beetle: React.FC = () => (
  <g>
    <BeetleShape color={THEME.bgDeep} rim={20} />
    <BeetleShape color={THEME.red} />
    <path d="M-80,-58 Q0,-92 80,-58 M0,-74 V162" stroke={THEME.bgDeep} strokeWidth={13} fill="none" />
    <circle cx={-48} cy={6} r={20} fill={THEME.bgDeep} />
    <circle cx={48} cy={6} r={20} fill={THEME.bgDeep} />
  </g>
);

const HiddenBugPicture: React.FC<{ lang: Lang }> = () => (
  <g>
    {Array.from({ length: PINS }, (_, i) => CHIP.x + 44 + (i * (CHIP.w - 88 - 40)) / (PINS - 1)).map((x) => (
      <rect key={x} x={x} y={CHIP.y - CHIP.pin} width={40} height={CHIP.h + 2 * CHIP.pin} rx={6} fill={THEME.cyan} />
    ))}
    <rect x={CHIP.x} y={CHIP.y} width={CHIP.w} height={CHIP.h} rx={16} fill={THEME.bgDeep} />
    <rect x={CHIP.x + 3} y={CHIP.y + 3} width={CHIP.w - 6} height={CHIP.h - 6} rx={14} fill={THEME.cyan} fillOpacity={0.2} stroke={THEME.cyan} strokeWidth={6} />
    <g transform="translate(964,403) rotate(68) scale(0.92)">
      <Beetle />
    </g>
    <g transform="rotate(-4 490 396)">
      <rect x={84} y={250} width={828} height={292} rx={18} fill={THEME.bgDeep} />
      <rect x={96} y={262} width={804} height={268} rx={12} fill={THEME.emerald} />
      <Txt x={498} y={490} size={262} color={THEME.bgDeep} anchor="middle">
        PASS
      </Txt>
    </g>
  </g>
);

/* ---- Episode 5: the load path cut in two by one more pipeline register, and a speed dial that has not decided. ---- */
const HALF = { y: 236, w: 272, h: 320, gap: 28 };
const REG = { x: LEFT + HALF.w + HALF.gap, y: 180, w: 100, h: 432 };
const DIAL = { x: 1012, y: 396, r: 184, band: 64 };

/* A piece of the dial, in degrees clockwise from the top. */
const dialArc = (from: number, to: number) => {
  const [a, b] = [from, to].map((deg) => {
    const t = (deg * Math.PI) / 180;
    return `${DIAL.x + DIAL.r * Math.sin(t)},${DIAL.y - DIAL.r * Math.cos(t)}`;
  });
  return `M${a} A${DIAL.r},${DIAL.r} 0 0 1 ${b}`;
};

const ExtraStagePicture: React.FC<{ lang: Lang }> = () => (
  <g>
    {["lo", "ad"].map((part, i) => (
      <g key={part} transform={`translate(${i ? REG.x + REG.w + HALF.gap : LEFT},${HALF.y})`}>
        {/* round outside, square where it was cut */}
        <path
          d={`M0,0 H${HALF.w - 18} a18,18 0 0 1 18,18 V${HALF.h - 18} a18,18 0 0 1 -18,18 H0 z`}
          transform={i ? undefined : `translate(${HALF.w},0) scale(-1,1)`}
          fill={THEME.cyan}
        />
        <Txt x={HALF.w / 2} y={HALF.h / 2 + 70} size={196} color={THEME.bgDeep} font={THEME.fontMono} anchor="middle">
          {part}
        </Txt>
      </g>
    ))}
    <rect x={REG.x} y={REG.y} width={REG.w} height={REG.h} rx={10} fill={THEME.amber} />
    {/* the clock input of a register */}
    <path d={`M${REG.x},${REG.y + REG.h - 110} l52,38 l-52,38`} stroke={THEME.bgDeep} strokeWidth={13} strokeLinejoin="round" fill="none" />
    <path d={dialArc(-128, -7)} stroke={THEME.red} strokeWidth={DIAL.band} fill="none" />
    <path d={dialArc(7, 128)} stroke={THEME.emerald} strokeWidth={DIAL.band} fill="none" />
    <path d={`M${DIAL.x - 24},${DIAL.y} L${DIAL.x - 5},${DIAL.y - 200} h10 L${DIAL.x + 24},${DIAL.y} z`} fill={THEME.textPrimary} />
    <circle cx={DIAL.x} cy={DIAL.y} r={44} fill={THEME.textPrimary} />
    <circle cx={DIAL.x} cy={DIAL.y} r={15} fill={THEME.bgDeep} />
    <Txt x={DIAL.x} y={612} size={150} anchor="middle">
      ?
    </Txt>
  </g>
);

/* ---- The series. A new episode is one entry here and two Stills in Root.tsx. ---- */
interface CoverSpec {
  question: Record<Lang, string>;
  Picture: React.FC<{ lang: Lang }>;
}

const COVERS = {
  ep01: { question: { zh: "對調兩條，為什麼變快？", en: "Swap two, go faster?" }, Picture: SwapPicture },
  ep02: { question: { zh: "為什麼每 8 圈就卡一次？", en: "Why is every 8th slow?" }, Picture: EveryEighthPicture },
  ep03: { question: { zh: "要開 Linux，還缺什麼？", en: "What does Linux need?" }, Picture: MissingPartsPicture },
  ep04: { question: { zh: "答案對，CPU 就沒錯嗎？", en: "Right answer, no bugs?" }, Picture: HiddenBugPicture },
  ep05: { question: { zh: "多切一級，是快還是慢？", en: "Add a stage: faster?" }, Picture: ExtraStagePicture },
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
