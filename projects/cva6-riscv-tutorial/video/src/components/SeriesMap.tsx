/* One picture for the five episodes: the core with its pipeline, the caches beside it, the system around it, and below them the two views of
 * the whole design, checked against a reference and turned into gates. The opening of episode 1 uncovers it; the agenda lights it part by part. */
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, InsnCell, INSN, T, type Insn } from "./kit";
import { AndGate, FlipFlop } from "../scenes/ep01/ch01_s03";
import { THEME } from "../theme";

export const MAP_TOP = 76;
export const MAP_BOTTOM = 610;
export const PARTS = [
  { x: 24, y: 120, w: 672, h: 292 },
  { x: 720, y: 120, w: 460, h: 292 },
  { x: 1240, y: 120, w: 568, h: 292 },
  { x: 0, y: 458, w: 892, h: 152 },
  { x: 916, y: 458, w: 892, h: 152 },
];
/** Where the load stands in each part: in its title row; in part 2, whose title is long, in the row of the question. */
export const STOP: Array<[number, number]> = [[PARTS[0].x + 612, 156], [PARTS[1].x + 404, 378], [PARTS[2].x + 508, 156], [PARTS[3].x + 396, 494], [PARTS[4].x + 405, 494]];
/** Height of the free strip between the two rows, where the load can travel without covering text. */
export const LANE = 435;

const FLOW: Insn[] = ["ld", "addi", "add", "bne"];
const STEP = 0.9; // seconds per slot
const PY = 206; // top of the pictures in the upper row
const PH = 130;

const Block: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode }> = ({ x, y, w, h, children }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={8} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
    <T x={x + w / 2} y={y + h / 2} size={24} weight={600} anchor="middle">
      {children}
    </T>
  </g>
);

export interface Part {
  at: number; // second at which its title and question appear
  lit: number; // 0 dim, 1 bright
  title: string;
  ask: string;
}

/** `flow`: second from which instructions move through the pipeline. Without `parts` the map is unnamed and evenly bright. */
export const SeriesMap: React.FC<{ zh: boolean; flow: number; parts?: Part[] }> = ({ zh, flow, parts }) => {
  const { fps } = useVideoConfig();
  const sec = useCurrentFrame() / fps;
  const [p, c, s, v, g] = PARTS;
  const SW = (p.w - 48 - 50) / 6;
  const entered = Math.floor((sec - flow) / STEP); // number of the newest instruction in the pipeline
  const slot = (i: number) => p.x + 24 + i * (SW + 10);
  const pictures = [
    <g key="p">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={slot(i)} y={PY} width={SW} height={PH} rx={8} fill="#0B1222" stroke={THEME.textMuted} strokeWidth={2} />
      ))}
      {sec >= flow
        ? [5, 4, 3, 2, 1, 0].map((back) => {
            const k = entered - back;
            const q = (sec - flow) / STEP - k;
            if (k < 0 || q >= 6) return null;
            const n = Math.floor(q);
            const into = Math.min(1, (q - n) / 0.35);
            return (
              <g key={k} opacity={n ? 1 : Math.min(1, Math.max(0, (q - 0.3) / 0.3))}>
                <InsnCell x={slot(n) - (n ? (1 - into) * (SW + 10) : 0) + 6} y={PY + 33} w={SW - 12} h={64} insn={FLOW[k % 4]} size={26} />
              </g>
            );
          })
        : null}
    </g>,
    <g key="c">
      <Box x={c.x + 28} y={PY} w={186} h={PH} color={THEME.textSecondary} />
      <T x={c.x + 121} y={PY + 28} size={24} weight={600} anchor="middle">
        {zh ? "快取" : "cache"}
      </T>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={c.x + 46} y={PY + 52 + i * 24} width={150} height={16} rx={4} fill={i === 1 ? INSN.ld : THEME.cobalt} fillOpacity={i === 1 ? 0.75 : 0.45} />
      ))}
      <Block x={c.x + 246} y={PY} w={186} h={PH}>
        {zh ? "位址轉換" : "translation"}
      </Block>
    </g>,
    <g key="s">
      <rect x={s.x + 28} y={PY} width={10} height={PH} rx={5} fill={THEME.textSecondary} />
      {[29, 101].map((y) => (
        <line key={y} x1={s.x + 38} x2={s.x + 64} y1={PY + y} y2={PY + y} stroke={THEME.textSecondary} strokeWidth={3} />
      ))}
      <Block x={s.x + 64} y={PY} w={176} h={58}>
        {zh ? "記憶體" : "memory"}
      </Block>
      <Block x={s.x + 64} y={PY + 72} w={176} h={58}>
        {zh ? "周邊" : "devices"}
      </Block>
      <rect x={s.x + 268} y={PY} width={272} height={PH} rx={8} fill="#060A14" stroke={THEME.textSecondary} strokeWidth={2} />
      <T x={s.x + 290} y={PY + 40} size={28} weight={700} mono color={THEME.emerald}>
        Linux
      </T>
      <T x={s.x + 290} y={PY + 88} size={28} mono>
        / # _
      </T>
    </g>,
    <g key="v">
      <Block x={v.x + 456} y={v.y + 44} w={140} h={64}>
        CVA6
      </Block>
      <T x={v.x + 640} y={v.y + 76} size={42} weight={700} anchor="middle">
        =?
      </T>
      <Block x={v.x + 684} y={v.y + 44} w={180} h={64}>
        {zh ? "標準答案" : "reference"}
      </Block>
    </g>,
    <g key="g">
      <Block x={g.x + 470} y={g.y + 44} w={84} h={64}>
        RTL
      </Block>
      <Arrow points={[[g.x + 560, g.y + 76], [g.x + 586, g.y + 76]]} />
      <AndGate x={g.x + 612} y={g.y + 34} />
      <FlipFlop x={g.x + 760} y={g.y + 24} />
    </g>,
  ];

  return (
    <g>
      <Box x={0} y={MAP_TOP} w={1204} h={360} color={THEME.borderGlow} strokeWidth={4} fill="rgba(11,18,34,0.6)" />
      <T x={24} y={MAP_TOP + 23} size={24} weight={700} color={THEME.textSecondary}>
        {zh ? "核心" : "core"}
      </T>
      <Arrow points={[[1206, 271], [1236, 271]]} color={THEME.textSecondary} width={4} />
      {PARTS.map((r, i) => {
        const part = parts?.[i];
        const lit = part ? part.lit : 1;
        return (
          <g key={i} opacity={0.35 + 0.65 * lit}>
            <Box x={r.x} y={r.y} w={r.w} h={r.h} color={part && lit > 0 ? THEME.textSecondary : THEME.borderSubtle} />
            {pictures[i]}
            {part ? (
              <Appear at={part.at}>
                <circle cx={r.x + 38} cy={r.y + 36} r={20} fill={THEME.bgDeep} stroke={INSN.ld} strokeWidth={3.5} />
                <T x={r.x + 38} y={r.y + 36} size={26} weight={700} anchor="middle">
                  {i + 1}
                </T>
                <T x={r.x + 72} y={r.y + 36} size={30} weight={700}>
                  {part.title}
                </T>
                <T x={i < 3 ? r.x + 24 : r.x + 24} y={i < 3 ? r.y + r.h - 34 : r.y + 104} size={26} weight={500} color={THEME.textSecondary}>
                  {part.ask}
                </T>
              </Appear>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};
