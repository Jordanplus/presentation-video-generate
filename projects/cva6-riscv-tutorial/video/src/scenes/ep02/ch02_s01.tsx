import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, CodeCard, cueAt, InsnCell, Source, Stage, T } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { HIT, MISS } from "./ch01_s03";

/** One cache line of the array: 8 numbers from `first` on. `color` gives the colour of a cell, blue without one. */
export const LineCells: React.FC<{ x: number; y: number; cw: number; h: number; first: number; size?: number; color?: (i: number) => string | undefined }> = ({
  x, y, cw, h, first, size = 26, color,
}) => (
  <g>
    <rect x={x} y={y} width={8 * cw} height={h} fill={THEME.bgCardSolid} />
    {Array.from({ length: 8 }, (_, i) => {
      const c = color?.(i);
      return (
        <g key={i}>
          <rect x={x + i * cw} y={y} width={cw} height={h} fill={c ?? THEME.cobalt} fillOpacity={c ? 0.34 : 0.28} stroke={c ?? THEME.textSecondary} strokeWidth={2} />
          <T x={x + (i + 0.5) * cw} y={y + h / 2} size={size} weight={700} mono anchor="middle">{String(first + i)}</T>
        </g>
      );
    })}
  </g>
);

const CELL = 64;
const LH = 52;
const TOP = 62;
const rowY = (i: number) => TOP + i * 66;
const MX = 34; // the array in memory
const CX = 1024; // the same rows in the D-cache
const BOXW = 8 * CELL + 48;
const BOXH = rowY(7) + LH + 18 - 40;
const VX = CX + 8 * CELL + 48;

export const Ch02S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    eight: at("不是一次搬 8 個 byte", "8 bytes at a time"),
    block: at("而是一次搬一整塊", "It moves in a whole block"),
    name: at("這一塊叫做 cache line", "that block is called"),
    size: at("的一條 line 是 64 byte", "a line is 64 bytes"),
    fits: at("剛好放得下 8 個數字", "exactly enough for eight"),
    miss1: at("所以讀第 1 個數字", "the load of the first number"),
    bring: at("硬體會把第 1 到第 8 個", "the hardware brings in"),
    hits: at("接下來的 7 次", "the next seven loads"),
    nine: at("讀到第 9 個", "Number nine"),
    miss2: at("又 miss 一次", "so it misses again"),
    all: at("64 個數字剛好占 8 條", "Sixty-four numbers fill"),
    expect: at("所以應該有 8 次 miss", "so we expect eight"),
    counter: at("裡面有硬體計數器", "has hardware counters"),
    measured: at("實際量到的也是", "they measured eight"),
  };
  const slide = (from: number) => interpolate(sec, [from, from + 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  // When each line starts to move, and when the seven hits after it are counted.
  const moves = [t.bring + 0.3, t.miss2 + 0.7, ...[0, 1, 2, 3, 4, 5].map((i) => t.all + i * 0.45)];
  const ticks = [t.hits, moves[1] + 1.0, ...moves.slice(2).map((m) => m + 1.0)];
  const step = [0.32, 0.12, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03];
  const asks: Array<{ row: number; at: number; until: number }> = [
    { row: 0, at: t.miss1, until: t.bring },
    { row: 1, at: t.nine, until: t.all },
  ];

  return (
    <Stage scene={scene}>
      <T x={0} y={14} size={32} weight={700}>{zh ? "記憶體裡的陣列" : "The array in memory"}</T>
      <Box x={10} y={40} w={BOXW} h={BOXH} color={THEME.textMuted} />
      <T x={CX - 24} y={14} size={32} weight={700}>D-cache</T>
      <Box x={CX - 24} y={40} w={BOXW} h={BOXH} color={HIT} strokeWidth={3} />
      {moves.map((m, r) => (
        <g key={r}>
          <LineCells x={MX} y={rowY(r)} cw={CELL} h={LH} first={r * 8 + 1} />
          <rect x={CX} y={rowY(r)} width={8 * CELL} height={LH} fill="none" stroke={THEME.textMuted} strokeOpacity={0.6} strokeWidth={2} strokeDasharray="8 7" />
          {sec >= m ? (
            <LineCells
              x={MX + (CX - MX) * slide(m)}
              y={rowY(r)}
              cw={CELL}
              h={LH}
              first={r * 8 + 1}
              color={(i) => (i === 0 ? MISS : sec >= ticks[r] + (i - 1) * step[r] ? HIT : undefined)}
            />
          ) : null}
        </g>
      ))}

      {/* the unit of transfer */}
      <Appear at={t.eight} until={t.block}>
        <rect x={MX} y={rowY(0)} width={CELL} height={LH} fill="none" stroke={THEME.textPrimary} strokeWidth={5} />
        <Arrow points={[[BOXW + 24, rowY(0) + LH / 2], [CX - 40, rowY(0) + LH / 2]]} dashed width={4} />
        <Mark x={(BOXW + CX) / 2 - 8} y={rowY(0) + LH / 2} ok={false} scale={0.8} />
        <T x={(BOXW + CX) / 2 - 8} y={rowY(1) + 20} size={30} weight={700} anchor="middle">{zh ? "一次 8 byte" : "8 bytes at a time"}</T>
      </Appear>
      {[{ row: 0, at: t.block, until: t.nine }, { row: 1, at: t.nine, until: t.all }].map((f) => (
        <Appear key={f.row} at={f.at} until={f.until}>
          <rect x={MX - 5} y={rowY(f.row) - 5} width={8 * CELL + 10} height={LH + 10} rx={6} fill="none" stroke={THEME.textPrimary} strokeWidth={5} />
        </Appear>
      ))}
      <Appear at={t.block + 0.35} until={t.miss1 - 0.35}>
        <Arrow points={[[BOXW + 24, rowY(0) + LH / 2], [CX - 40, rowY(0) + LH / 2]]} color={THEME.textPrimary} width={6} />
      </Appear>
      <Appear at={t.name} until={t.all}>
        <T x={BOXW + 40} y={rowY(2) + 26} size={42} weight={700}>cache line</T>
      </Appear>
      <Appear at={t.size} until={t.all}>
        <T x={BOXW + 40} y={rowY(2) + 82} size={34} weight={700}>64 byte{zh ? "" : "s"}</T>
      </Appear>
      <Appear at={t.fits} until={t.all}>
        <T x={BOXW + 40} y={rowY(2) + 130} size={30} color={THEME.textSecondary}>{zh ? "= 8 個數字 × 8 byte" : "= 8 numbers × 8 bytes"}</T>
      </Appear>

      {/* what the loads see */}
      {asks.map((a) => (
        <Appear key={a.row} at={a.at} until={a.until}>
          <InsnCell x={BOXW + 116} y={rowY(0) + 1} w={96} h={50} insn="ld" size={30} />
          <T x={BOXW + 228} y={rowY(0) + LH / 2} size={28} weight={700}>{zh ? `第 ${a.row * 8 + 1} 個` : `no. ${a.row * 8 + 1}`}</T>
        </Appear>
      ))}
      {moves.map((m, r) => (
        <g key={r}>
          <Appear at={r === 0 ? t.miss1 + (zh ? 1.2 : 0.8) : r === 1 ? t.miss2 : m}>
            <T x={VX} y={rowY(r) + LH / 2} size={28} weight={700} color={MISS}>1 miss</T>
          </Appear>
          <Appear at={ticks[r] + 6 * step[r]}>
            <T x={VX + 112} y={rowY(r) + LH / 2} size={28} weight={700} color={HIT}>7 hit{zh ? "" : "s"}</T>
          </Appear>
        </g>
      ))}

      {/* expected and measured */}
      <Appear at={t.all}>
        <T x={10 + BOXW / 2} y={650} size={34} weight={700} anchor="middle">{zh ? "64 個數字 = 8 條 line" : "64 numbers = 8 lines"}</T>
        <T x={10 + BOXW / 2} y={696} size={26} color={THEME.textSecondary} anchor="middle">{zh ? "1 條 line：64 byte，8 個數字" : "1 line: 64 bytes, 8 numbers"}</T>
      </Appear>
      <Appear at={moves[7] + 0.9}>
        <T x={(BOXW + CX) / 2 - 8} y={rowY(3) + 10} size={30} weight={700} anchor="middle">{zh ? "一次一條 line" : "one line at a time"}</T>
        <Arrow points={[[BOXW + 24, rowY(4)], [CX - 40, rowY(4)]]} color={THEME.textPrimary} width={6} />
      </Appear>
      <Appear at={t.expect}>
        <Arrow points={[[BOXW + 24, 668], [BOXW + 84, 668]]} width={4} />
        <Lines x={BOXW + 216} y={668} lines={zh ? ["預期：", "8 次 miss"] : ["expected:", "8 misses"]} size={34} weight={700} color={MISS} />
      </Appear>
      <Appear at={t.counter}>
        <CodeCard x={CX - 24} y={612} w={BOXW} title={zh ? "硬體計數器：D-cache miss" : "hardware counter: D-cache misses"} lines={["RESULT a_pass1_events 8"]} size={28} />
      </Appear>
      <Appear at={t.measured}>
        <Mark x={CX + BOXW + 30} y={690} ok scale={1.1} />
      </Appear>
      <Appear at={t.counter}>
        <Source>{zh ? "RTL 模擬，第一遍；計數器那一行是程式的真實輸出" : "RTL simulation, first pass; the counter line is real program output"}</Source>
      </Appear>
    </Stage>
  );
};
