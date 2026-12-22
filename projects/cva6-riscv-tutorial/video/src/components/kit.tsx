/* The drawing kit of the series. Every diagram is one SVG of 1808 x 770 units under the scene title; the unit is one
 * pixel of the 1920 x 1080 frame. Text is 22 or larger, 20 only for a source line. */
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme";
import type { Scene } from "../types";

export const W = 1808;
export const H = 770;

/* One colour per instruction of the loop, the same in every episode. */
export const INSN = { ld: THEME.cyan, add: THEME.amber, addi: THEME.emerald, bne: "#A78BFA" } as const;
export type Insn = keyof typeof INSN;

const squash = (s: string) => s.replace(/\s+/g, " ");

/** Second at which the narration reaches `phrase` (its first occurrence): the time of the word spoken there, or, in an
 *  estimated timeline, in proportion to the characters of the sentence. Throws when the narration does not contain the
 *  phrase, so that a changed script cannot leave a picture behind. */
export function cueAt(scene: Scene, phrase: string): number {
  for (const c of scene.cues) {
    const i = squash(c.text).indexOf(squash(phrase));
    if (i < 0) continue;
    const mark = c.marks?.filter(([at]) => at <= i).pop();
    return mark ? mark[1] : c.start + ((c.end - c.start) * i) / squash(c.text).length;
  }
  throw new Error(`${scene.id}: the narration has no "${phrase}"`);
}

/** 0 before `sec`, 1 from 0.35 s after it. */
export function useAppear(sec: number): number {
  const { fps } = useVideoConfig();
  return interpolate(useCurrentFrame() / fps, [sec, sec + 0.35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

export const Appear: React.FC<{ at: number; until?: number; children: React.ReactNode }> = ({ at, until, children }) => {
  const o = useAppear(at) * (1 - useAppear(until ?? 1e9));
  return o > 0 ? <g opacity={o}>{children}</g> : null;
};

/** Scene title and the SVG canvas below it. The bottom 132 px of the frame stay free for subtitles. */
export const Stage: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    <h1 style={{ position: "absolute", left: 56, top: 96, margin: 0, fontSize: 48, fontWeight: 700, lineHeight: 1.2, color: THEME.textPrimary }}>
      {scene.title}
    </h1>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 56, top: 174, overflow: "visible" }}>
      <defs>
        <pattern id="empty-slot" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="14" height="14" fill="rgba(148,163,184,0.10)" />
          <rect width="5" height="14" fill="rgba(148,163,184,0.28)" />
        </pattern>
      </defs>
      {children}
    </svg>
  </>
);

export const T: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  color?: string;
  weight?: number;
  mono?: boolean;
  anchor?: "start" | "middle" | "end";
}> = ({ x, y, children, size = 26, color = THEME.textPrimary, weight = 500, mono = false, anchor = "start" }) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    fontWeight={weight}
    fill={color}
    textAnchor={anchor}
    dominantBaseline="central"
    xmlSpace="preserve"
    style={{ whiteSpace: "pre" }}
    fontFamily={mono ? THEME.fontMono : THEME.fontSans}
  >
    {children}
  </text>
);

export const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
  fill?: string;
  dashed?: boolean;
  strokeWidth?: number;
}> = ({ x, y, w, h, color = THEME.borderSubtle, fill = THEME.bgCardSolid, dashed = false, strokeWidth = 2 }) => (
  <rect x={x} y={y} width={w} height={h} rx={12} fill={fill} stroke={color} strokeWidth={strokeWidth} strokeDasharray={dashed ? "8 7" : undefined} />
);

/** An instruction in a slot: tinted fill, coloured outline, its name in the middle. */
export const InsnCell: React.FC<{ x: number; y: number; w: number; h: number; insn: Insn; label?: string; size?: number }> = ({
  x, y, w, h, insn, label = insn, size = 32,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={10} fill={INSN[insn]} fillOpacity={0.2} stroke={INSN[insn]} strokeWidth={2.5} />
    <T x={x + w / 2} y={y + h / 2} size={size} weight={700} color={INSN[insn]} mono anchor="middle">
      {label}
    </T>
  </g>
);

/** A slot in which nothing happens. */
export const EmptyCell: React.FC<{ x: number; y: number; w: number; h: number; label?: string }> = ({ x, y, w, h, label }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={10} fill="url(#empty-slot)" stroke={THEME.red} strokeWidth={2.5} />
    {label ? (
      <T x={x + w / 2} y={y + h / 2} size={24} weight={700} color={THEME.red} anchor="middle">
        {label}
      </T>
    ) : null}
  </g>
);

/** A line through the points, with an arrow head at the last one unless `head` is false. */
export const Arrow: React.FC<{ points: Array<[number, number]>; color?: string; width?: number; dashed?: boolean; head?: boolean }> = ({
  points, color = THEME.textMuted, width = 3, dashed = false, head = true,
}) => {
  const [x2, y2] = points[points.length - 1];
  const [x1, y1] = points[points.length - 2];
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (d: number, s: number) => `${x2 - d * Math.cos(a) - s * Math.sin(a)},${y2 - d * Math.sin(a) + s * Math.cos(a)}`;
  const end: [number, number] = head ? [x2 - 10 * Math.cos(a), y2 - 10 * Math.sin(a)] : [x2, y2];
  return (
    <g>
      <polyline points={[...points.slice(0, -1), end].map((q) => q.join(",")).join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeDasharray={dashed ? "8 7" : undefined} />
      {head ? <polygon points={`${x2},${y2} ${p(16, 8)} ${p(16, -8)}`} fill={color} /> : null}
    </g>
  );
};

/** A bracket under a span, with its label below. */
export const Span: React.FC<{ x1: number; x2: number; y: number; label: string; color?: string }> = ({ x1, x2, y, label, color = THEME.textPrimary }) => (
  <g>
    <polyline points={`${x1},${y} ${x1},${y + 14} ${x2},${y + 14} ${x2},${y}`} fill="none" stroke={color} strokeWidth={3} />
    <T x={(x1 + x2) / 2} y={y + 42} size={32} weight={700} color={color} anchor="middle">
      {label}
    </T>
  </g>
);

/** A file excerpt or terminal output. Lines are drawn exactly as given; `highlight` is the index of one line. */
export const CodeCard: React.FC<{
  x: number;
  y: number;
  w: number;
  title: string;
  lines: string[];
  size?: number;
  highlight?: number;
  colors?: Array<string | undefined>;
}> = ({ x, y, w, title, lines, size = 24, highlight, colors }) => {
  const step = size * 1.55;
  return (
    <g>
      <Box x={x} y={y} w={w} h={64 + lines.length * step + 14} fill="#060A14" />
      <T x={x + 24} y={y + 28} size={22} color={THEME.textMuted} mono>
        {title}
      </T>
      <line x1={x} x2={x + w} y1={y + 54} y2={y + 54} stroke={THEME.borderSubtle} strokeWidth={2} />
      {highlight !== undefined ? <rect x={x + 8} y={y + 64 + highlight * step} width={w - 16} height={step} rx={6} fill={THEME.red} fillOpacity={0.24} /> : null}
      {lines.map((l, i) => (
        <T key={i} x={x + 24} y={y + 64 + (i + 0.5) * step} size={size} mono color={colors?.[i] ?? THEME.textPrimary}>
          {l}
        </T>
      ))}
    </g>
  );
};

/** Small print in the bottom left corner: where a figure or an excerpt comes from. */
export const Source: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <T x={0} y={H - 14} size={20} color={THEME.textMuted}>
    {children}
  </T>
);
