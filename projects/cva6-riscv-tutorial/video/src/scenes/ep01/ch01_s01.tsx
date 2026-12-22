import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, cueAt, INSN, Source, Stage, T, useAppear, W, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

const CW = 810; // width of one version
const XB = W - CW; // left edge of the swapped version
const MID = W / 2;
const rowY = (i: number) => 66 + i * 96;
const RH = 82;
const CELL = CW / 5;
const BAR = 494;
const CLK = 606;

const CODE: Record<Insn, string> = { ld: "a5,0(a4)", add: "a0,a0,a5", addi: "a4,a4,8", bne: "a4,a1,loop" };
const ORDER: Insn[] = ["ld", "add", "addi", "bne"];

/** One instruction of the loop; `shown` brings in its meaning and its full brightness. */
const Row: React.FC<{ x: number; y: number; insn: Insn; gloss: string; shown?: number }> = ({ x, y, insn, gloss, shown = 1 }) => (
  <g opacity={0.35 + 0.65 * shown}>
    <rect x={x} y={y} width={CW} height={RH} rx={10} fill={THEME.bgCardSolid} />
    <rect x={x} y={y} width={CW} height={RH} rx={10} fill={INSN[insn]} fillOpacity={0.2} stroke={INSN[insn]} strokeWidth={2.5} />
    <T x={x + 32} y={y + RH / 2} size={38} weight={700} color={INSN[insn]} mono>
      {insn}
    </T>
    <T x={x + 156} y={y + RH / 2} size={38} mono>
      {CODE[insn]}
    </T>
    <g opacity={shown}>
      <T x={x + CW - 32} y={y + RH / 2} size={32} color={THEME.textSecondary} anchor="end">
        {gloss}
      </T>
    </g>
  </g>
);

const Heading: React.FC<{ x: number; name: string; sub: string }> = ({ x, name, sub }) => (
  <text x={x} y={26} dominantBaseline="central" fontFamily={THEME.fontSans} fontSize={44} fontWeight={700} fill={THEME.textPrimary}>
    {name}
    <tspan dx={20} fontFamily={THEME.fontMono} fontSize={26} fontWeight={500} fill={THEME.textMuted}>
      {sub}
    </tspan>
  </text>
);

/** One cell per clock cycle. */
const Cells: React.FC<{ x: number; n: number }> = ({ x, n }) => (
  <g>
    {Array.from({ length: n }, (_, c) => (
      <g key={c}>
        <rect x={x + c * CELL + 5} y={BAR} width={CELL - 10} height={92} rx={10} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
        <T x={x + (c + 0.5) * CELL} y={BAR + 46} size={38} weight={700} mono anchor="middle">
          {c + 1}
        </T>
      </g>
    ))}
  </g>
);

/** The clock under the cells: every cell runs from one rising edge to the next. */
const Clock: React.FC<{ x: number; n: number }> = ({ x, n }) => {
  const lo = CLK + 38;
  const pts: string[] = [];
  for (let c = 0; c < n; c++) {
    const a = x + c * CELL;
    pts.push(`${a},${lo}`, `${a},${CLK}`, `${a + CELL / 2},${CLK}`, `${a + CELL / 2},${lo}`);
  }
  const end = x + n * CELL;
  pts.push(`${end},${lo}`, `${end},${CLK}`, `${end + 14},${CLK}`);
  return (
    <g>
      <polyline points={pts.join(" ")} fill="none" stroke={THEME.textMuted} strokeWidth={3} strokeLinejoin="round" />
      {Array.from({ length: n + 1 }, (_, c) => (
        <polygon key={c} points={`${x + c * CELL},${CLK + 9} ${x + c * CELL - 8},${CLK + 25} ${x + c * CELL + 8},${CLK + 25}`} fill={THEME.textPrimary} />
      ))}
    </g>
  );
};

/** From the right edge of a row on the left to the left edge of a row on the right. */
const Cross: React.FC<{ from: number; to: number; color: string }> = ({ from, to, color }) => {
  const x1 = CW + 8;
  const x2 = XB - 8;
  const y1 = rowY(from) + RH / 2;
  const y2 = rowY(to) + RH / 2;
  return (
    <g>
      <path d={`M${x1},${y1} C${x1 + 90},${y1} ${x2 - 100},${y2} ${x2 - 12},${y2}`} fill="none" stroke={color} strokeWidth={5} />
      <polygon points={`${x2},${y2} ${x2 - 20},${y2 - 11} ${x2 - 20},${y2 + 11}`} fill={color} />
    </g>
  );
};

export const Ch01S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const { fps } = useVideoConfig();
  const sec = useCurrentFrame() / fps;
  const gloss: Record<Insn, string> = zh
    ? { ld: "讀一個數", add: "加進總和", addi: "下一個位址", bne: "再跑一圈？" }
    : { ld: "read a number", add: "add to the total", addi: "next address", bne: "loop again?" };
  const shown: Record<Insn, number> = {
    ld: useAppear(at("從記憶體讀一個數", "read a number from memory")),
    add: useAppear(at("把它加進總和", "add it to the total")),
    addi: useAppear(at("把位址移到下一格", "move the address")),
    bne: useAppear(at("再判斷要不要跑下一圈", "and decide whether")),
  };
  const trip = at("每一圈只有四條指令", "Each iteration, or trip");
  const copy = at("現在只做一個改動", "Now make one change");
  const swap = at("把中間兩條指令對調", "swap the two in the middle");
  const moved = interpolate(sec, [swap + 0.2, swap + 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const same = at("加總的答案完全相同", "The answer is identical");
  const five = at("從 5 個週期", "from five cycles");
  const four = at("變成 4 個週期", "to four, a fifth less");
  const less = at("少了五分之一", "a fifth less");
  const clock = at("就是時脈從這個上緣", "the time from one rising clock edge");
  const ask = at("時間是從哪裡省下來的", "where did that time come from");

  return (
    <Stage scene={scene}>
      <Heading x={0} name={zh ? "原本" : "Original"} sub="sum_a" />
      {ORDER.map((insn, i) => (
        <Row key={insn} x={0} y={rowY(i)} insn={insn} gloss={gloss[insn]} shown={shown[insn]} />
      ))}

      {/* one trip around the loop, until the second version needs the room */}
      <Appear at={trip} until={copy}>
        <Arrow points={[[CW + 6, rowY(3) + RH / 2], [CW + 60, rowY(3) + RH / 2], [CW + 60, rowY(0) + RH / 2], [CW + 6, rowY(0) + RH / 2]]} color={INSN.bne} width={5} />
        <T x={CW + 88} y={(rowY(0) + rowY(3) + RH) / 2} size={36} weight={700}>
          {zh ? "一圈：4 條指令" : "one iteration: 4 instructions"}
        </T>
      </Appear>

      <Appear at={copy}>
        <Heading x={XB} name={zh ? "對調" : "Swapped"} sub="sum_b" />
        {ORDER.map((insn, i) => (
          <Row key={insn} x={XB} y={rowY(i + (insn === "add" ? moved : insn === "addi" ? -moved : 0))} insn={insn} gloss={gloss[insn]} />
        ))}
      </Appear>
      <Appear at={swap}>
        <Cross from={1} to={2} color={INSN.add} />
        <Cross from={2} to={1} color={INSN.addi} />
      </Appear>
      <Appear at={same}>
        {(zh ? ["答案", "相同"] : ["same", "answer"]).map((l, k) => (
          <T key={l} x={MID} y={rowY(3) + RH / 2 - 18 + k * 36} size={30} weight={700} anchor="middle">
            {l}
          </T>
        ))}
      </Appear>

      <Appear at={five}>
        <Cells x={0} n={5} />
        <T x={CW / 2} y={694} size={44} weight={700} anchor="middle">
          {zh ? "一圈 5 週期" : "5 cycles per iteration"}
        </T>
      </Appear>
      <Appear at={four}>
        <Cells x={XB} n={4} />
        <T x={XB + 2 * CELL} y={694} size={44} weight={700} anchor="middle">
          {zh ? "一圈 4 週期" : "4 cycles per iteration"}
        </T>
      </Appear>
      <Appear at={less}>
        <rect x={XB + 4 * CELL + 5} y={BAR} width={CELL - 10} height={92} rx={10} fill="none" stroke={THEME.textPrimary} strokeWidth={3} strokeDasharray="10 8" />
      </Appear>
      <Appear at={ask}>
        <T x={XB + 4.5 * CELL} y={BAR + 48} size={76} weight={700} anchor="middle">
          ?
        </T>
      </Appear>
      <Appear at={clock}>
        <Clock x={0} n={5} />
        <Clock x={XB} n={4} />
        <T x={MID} y={CLK + 19} size={26} color={THEME.textMuted} anchor="middle">
          {zh ? "時脈" : "clock"}
        </T>
      </Appear>
      <Appear at={five}>
        <Source>{zh ? "RTL 模擬，資料已在快取" : "RTL simulation, data already in the cache"}</Source>
      </Appear>
    </Stage>
  );
};
