import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { REG, RegTag, type Reg } from "./ch02_s01";

const RX = 64;
const RW = 806;
const RH = 80;
const rowY = (i: number) => i * 94;
const ROWS: Array<[Insn, string]> = [["ld", "a5,0(a4)"], ["add", "a0,a0,a5"], ["addi", "a4,a4,8"], ["bne", "a4,a1,loop"]];

const AX = 940;
const CELL = 128;
const CY = 96;
const cellX = (i: number) => AX + i * CELL;
const CELLS = ["1", "2", "3", "4", "…", "64"];
const END = cellX(CELLS.length);

const CW = 394;
const CH = 128;
const COL = [AX, 1808 - CW];
const ROW = [316, 486];

export const Ch02S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const { fps } = useVideoConfig();
  const sec = useCurrentFrame() / fps;
  const ramp = (t: number, d = 0.8) => interpolate(sec, [t, t + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ld = at("第一條 ld", "First, ld");
  const address = at("用 a4 的值當位址", "use a4 as an address");
  const bytes = at("從記憶體讀 8 個 byte", "read eight bytes");
  const intoA5 = at("放進 a5", "put them in a5");
  const add = at("第二條 add", "Second, add");
  const intoA0 = at("把 a5 加進總和", "add a5 to the total");
  const addi = at("第三條 addi", "Third, addi");
  const plus8 = at("把 a4 加上 8", "add eight to a4");
  const next = at("就指到下一個元素", "so that points at the next one");
  const bne = at("第四條 bne", "Fourth, bne");
  const differs = at("a4 還不等於 a1", "while a4 differs");
  const again = at("就跳回第一條", "jump back to the first");
  const leave = at("相等了就往下走", "Once they match");
  const inC = at("這四條合起來", "Together, that's");
  const turns = at("所以會跑 64 圈", "so it runs sixty-four");
  const shown = [ld, add, addi, bne].map((t) => useAppear(t));
  const gloss = zh
    ? ["a5 = 位址 a4 的 8 byte", "a0 = a0 + a5", "a4 = a4 + 8", "a4 ≠ a1 就跳"]
    : ["a5 = 8 bytes at a4", "a0 = a0 + a5", "a4 = a4 + 8", "a4 ≠ a1: jump"];
  const fly = ramp(intoA5);
  const move = ramp(next);

  /* the registers: when they are touched, and their value before and after */
  const cards: Array<{ reg: Reg; x: number; y: number; role: string; before: string; after?: string; t: number; busy: Array<[number, number]> }> = [
    { reg: "a5", x: COL[0], y: ROW[0], role: zh ? "剛讀進來的數" : "number just read", before: "–", after: "1", t: intoA5 + 0.6, busy: [[intoA5, addi]] },
    { reg: "a0", x: COL[1], y: ROW[0], role: zh ? "目前的總和" : "running total", before: "0", after: "1", t: intoA0 + 0.8, busy: [[intoA0, addi]] },
    { reg: "a4", x: COL[0], y: ROW[1], role: zh ? "下一個元素的位址" : "address of the next element", before: zh ? "第 1 個" : "element 1", after: zh ? "第 2 個" : "element 2", t: next, busy: [[address, intoA5], [plus8, bne], [differs, inC]] },
    { reg: "a1", x: COL[1], y: ROW[1], role: zh ? "陣列結尾的位址" : "address of the array end", before: zh ? "結尾" : "the end", t: 0, busy: [[differs, inC]] },
  ];

  return (
    <Stage scene={scene}>
      {/* the four instructions */}
      {ROWS.map(([insn, code], i) => (
        <g key={insn} opacity={0.35 + 0.65 * shown[i]}>
          <rect x={RX} y={rowY(i)} width={RW} height={RH} rx={10} fill={THEME.bgCardSolid} />
          <rect x={RX} y={rowY(i)} width={RW} height={RH} rx={10} fill={INSN[insn]} fillOpacity={0.2} stroke={INSN[insn]} strokeWidth={2.5} />
          <T x={RX + 32} y={rowY(i) + RH / 2} size={38} weight={700} color={INSN[insn]} mono>
            {insn}
          </T>
          <T x={RX + 156} y={rowY(i) + RH / 2} size={38} mono>
            {code}
          </T>
          <g opacity={shown[i]}>
            <T x={RX + RW - 28} y={rowY(i) + RH / 2} size={30} color={THEME.textSecondary} anchor="end">
              {gloss[i]}
            </T>
          </g>
        </g>
      ))}
      <Appear at={again}>
        <Arrow points={[[190, rowY(3) + RH + 4], [190, 406], [22, 406], [22, RH / 2], [RX - 6, RH / 2]]} color={INSN.bne} width={5} />
        <T x={208} y={406} size={28} weight={700} color={INSN.bne}>
          {zh ? "不相等：再跑一圈" : "not equal: go again"}
        </T>
      </Appear>
      <Appear at={leave}>
        <Arrow points={[[570, rowY(3) + RH + 4], [570, 436]]} color={THEME.textMuted} width={4} />
        <T x={592} y={406} size={28} weight={700} color={THEME.textMuted}>
          {zh ? "相等：離開迴圈" : "equal: leave the loop"}
        </T>
      </Appear>

      {/* the same in C, each part in the colour of its instruction */}
      <g opacity={0.35 + 0.65 * useAppear(inC)}>
        <Box x={0} y={478} w={870} h={190} fill="#060A14" />
        <T x={24} y={506} size={24} color={THEME.textMuted}>
          {zh ? "寫成 C 語言" : "The same loop in C"}
        </T>
        <line x1={0} x2={870} y1={532} y2={532} stroke={THEME.borderSubtle} strokeWidth={2} />
        <T x={24} y={570} size={38} mono>
          for (p = a; <tspan fill={INSN.bne}>p != a + 64</tspan>; <tspan fill={INSN.addi}>p++</tspan>)
        </T>
        <T x={24} y={628} size={38} mono>
          {"  "}
          <tspan fill={INSN.add}>sum +=</tspan> <tspan fill={INSN.ld}>*p</tspan>;
        </T>
      </g>

      {/* the array in memory */}
      {CELLS.map((v, i) => (
        <g key={v}>
          <rect x={cellX(i)} y={CY} width={CELL} height={80} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
          <T x={cellX(i) + CELL / 2} y={CY + 40} size={36} weight={700} mono={v !== "…"} anchor="middle">
            {v}
          </T>
        </g>
      ))}
      <T x={END} y={CY + 108} size={26} color={THEME.textSecondary} anchor="end">
        {zh ? "記憶體裡的陣列" : "the array in memory"}
      </T>
      <Appear at={next}>
        <RegTag x={cellX(0) + CELL / 2} y={30} reg="a4" ghost />
        <T x={cellX(1)} y={30} size={28} weight={700} color={REG.a4} mono anchor="middle">
          +8
        </T>
      </Appear>
      <g>
        <RegTag x={cellX(move) + CELL / 2} y={30} reg="a4" />
        <Arrow points={[[cellX(move) + CELL / 2, 56], [cellX(move) + CELL / 2, CY - 4]]} color={REG.a4} width={4} />
        <RegTag x={END} y={30} reg="a1" />
        <Arrow points={[[END, 56], [END, CY - 4]]} color={REG.a1} width={4} />
      </g>
      <Appear at={bytes}>
        <polyline points={`${cellX(0) + 4},${CY + 88} ${cellX(0) + 4},${CY + 102} ${cellX(1) - 4},${CY + 102} ${cellX(1) - 4},${CY + 88}`} fill="none" stroke={INSN.ld} strokeWidth={3} />
        <T x={cellX(1) + 10} y={CY + 102} size={28} weight={700} color={INSN.ld}>
          8 byte{zh ? "" : "s"}
        </T>
      </Appear>
      <Appear at={intoA5}>
        <Arrow points={[[cellX(0) + CELL / 2, CY + 104], [cellX(0) + CELL / 2, ROW[0] - 6]]} color={INSN.ld} width={5} />
        {fly < 1 ? (
          <g>
            <rect x={cellX(0) + CELL / 2 - 30} y={CY + 10 + fly * 180} width={60} height={60} rx={10} fill="#0F2A3A" stroke={INSN.ld} strokeWidth={3} />
            <T x={cellX(0) + CELL / 2} y={CY + 40 + fly * 180} size={34} weight={700} color={INSN.ld} mono anchor="middle">
              1
            </T>
          </g>
        ) : null}
      </Appear>

      {/* the registers */}
      {cards.map((c) => {
        const busy = c.busy.some(([a, b]) => sec >= a && sec < b);
        return (
          <g key={c.reg}>
            <Box x={c.x} y={c.y} w={CW} h={CH} color={REG[c.reg]} strokeWidth={busy ? 6 : 2.5} />
            <T x={c.x + 24} y={c.y + 44} size={38} weight={700} color={REG[c.reg]} mono>
              {c.reg}
            </T>
            <T x={c.x + CW - 24} y={c.y + 44} size={38} weight={700} anchor="end">
              {c.after && sec >= c.t ? c.after : c.before}
            </T>
            <T x={c.x + 24} y={c.y + 96} size={26} color={THEME.textMuted}>
              {c.role}
            </T>
          </g>
        );
      })}
      <Appear at={intoA0}>
        <Arrow points={[[COL[0] + CW + 6, ROW[0] + CH / 2], [COL[1] - 6, ROW[0] + CH / 2]]} color={INSN.add} width={5} />
        <T x={(COL[0] + CW + COL[1]) / 2} y={ROW[0] + CH / 2 - 34} size={40} weight={700} color={INSN.add} mono anchor="middle">
          +
        </T>
      </Appear>
      <Appear at={differs}>
        <T x={(COL[0] + CW + COL[1]) / 2} y={ROW[1] + CH / 2} size={56} weight={700} color={INSN.bne} anchor="middle">
          ≠
        </T>
      </Appear>
      <Appear at={turns}>
        <T x={(AX + 1808) / 2} y={676} size={44} weight={700} anchor="middle">
          {zh ? "64 個元素：跑 64 圈" : "64 elements: 64 iterations"}
        </T>
      </Appear>
      <Source>{zh ? "圖中的數值是第 1 圈。範例用 inline assembly 固定指令順序" : "Values shown: iteration 1. The example fixes the order of the instructions with inline assembly"}</Source>
    </Stage>
  );
};
