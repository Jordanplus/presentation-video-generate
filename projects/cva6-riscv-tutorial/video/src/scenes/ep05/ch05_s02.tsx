import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, CodeCard, cueAt, EmptyCell, INSN, InsnCell, Source, Stage, T, W, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { EXTRA } from "./ch05_s01";

/* Commit cycles of one iteration of the second pass, 0 to the next ld. */
const X0 = 436;
const CELL = 160;
const x = (cycle: number) => X0 + cycle * CELL;
const RH = 66;
interface Row {
  y: number;
  regs: 0 | 1;
  commits: Array<[Insn, number]>;
  next: number;
}
const A: [Row, Row] = [
  { y: 46, regs: 0, commits: [["ld", 0], ["add", 1], ["addi", 2], ["bne", 3]], next: 5 },
  { y: 118, regs: 1, commits: [["ld", 0], ["add", 1], ["addi", 2], ["bne", 3]], next: 6 },
];
const B: [Row, Row] = [
  { y: 222, regs: 0, commits: [["ld", 0], ["addi", 0], ["add", 1], ["bne", 2]], next: 4 },
  { y: 294, regs: 1, commits: [["ld", 0], ["addi", 0], ["add", 1], ["bne", 2]], next: 5 },
];

const CommitRow: React.FC<{ row: Row; zh: boolean; extraAt: number }> = ({ row, zh, extraAt }) => {
  const mid = row.y + RH / 2;
  const pair = (c: number) => row.commits.filter(([, k]) => k === c);
  return (
    <g>
      <T x={X0 - 24} y={mid} size={26} weight={700} mono anchor="end" color={row.regs ? EXTRA : THEME.textPrimary}>
        {`NrLoadPipeRegs ${row.regs}`}
      </T>
      {Array.from({ length: 7 }, (_, c) => (
        <rect key={c} x={x(c) + 3} y={row.y} width={CELL - 6} height={RH} rx={8} fill={THEME.textMuted} fillOpacity={c < row.next ? 0.08 : 0.02} />
      ))}
      {row.commits.map(([insn, c]) => {
        const p = pair(c);
        const k = p.findIndex(([n]) => n === insn);
        const w = (CELL - 6) / p.length;
        return <InsnCell key={insn} x={x(c) + 3 + k * w} y={row.y} w={p.length > 1 ? w - 3 : w} h={RH} insn={insn} size={p.length > 1 ? 25 : 28} />;
      })}
      <Appear at={extraAt}>
        {row.regs ? (
          <g>
            <rect x={x(row.next - 1) + 4} y={row.y + 1} width={CELL - 8} height={RH - 2} rx={8} fill={THEME.textPrimary} fillOpacity={0.12} stroke={THEME.textPrimary} strokeWidth={3} strokeDasharray="9 7" />
            <T x={x(row.next - 0.5)} y={mid} size={28} weight={700} anchor="middle">
              {zh ? "多 1 週期" : "+1 cycle"}
            </T>
          </g>
        ) : null}
        <InsnCell x={x(row.next) + 3} y={row.y} w={CELL - 6} h={RH} insn="ld" size={28} />
        <T x={W} y={mid} size={30} weight={700} anchor="end" color={row.regs ? EXTRA : THEME.textPrimary}>
          {zh ? `一圈 ${row.next} 週期` : `${row.next} cycles`}
        </T>
      </Appear>
    </g>
  );
};

/* Why: issue cycles, drawn as in the answer of episode 1. */
const IX = 700;
const IC = 200;
const IY = [470, 610];
const IH = 74;

/* The whole second pass. */
const BARS = [
  { v: 318, regs: 0, y: 438 },
  { v: 381, regs: 1, y: 488 },
  { v: 254, regs: 0, y: 582 },
  { v: 317, regs: 1, y: 632 },
];
const BX = 436;
const SCALE = 1.95;

export const Ch05S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    one: at("只把這個參數改成 1", "changed only this parameter to 1"),
    rerun: at("重跑第 1 集的兩個迴圈", "reran the two loops"),
    pass: at("看資料都在 cache 裡", "Look at the second pass"),
    orig: at("原本的版本", "In the original version"),
    six: at("變成 6 個", "from 5 cycles to 6"),
    swap: at("對調後的版本，中間", "In the swapped version"),
    five: at("從 4 個變成 5 個", "went from 4 to 5"),
    why: at("原因是", "The load's result comes back"),
    wait: at("要用它的 add 就得", "so the add that needs it"),
    whole: at("整遍算下來", "Over the whole pass"),
    more: at("變成 317 個", "to 317"),
    pct: at("多了將近 25%", "almost 25 percent more"),
    typical: at("不過這個迴圈", "This loop does little"),
  };
  const grow = (s: number) => interpolate(sec, [s, s + 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const group = (rows: [Row, Row], name: string, first: number, second: number) => (
    <g>
      <Appear at={-1}>
        <T x={0} y={rows[0].y + RH / 2} size={zh ? 34 : 31} weight={700}>
          {name}
        </T>
        <CommitRow row={rows[0]} zh={zh} extraAt={-1} />
      </Appear>
      {/* its slot is there from the moment the loops are run again */}
      <Appear at={t.rerun} until={first}>
        <CommitRow row={{ ...rows[1], commits: [] }} zh={zh} extraAt={1e9} />
      </Appear>
      <Appear at={first}>
        <CommitRow row={rows[1]} zh={zh} extraAt={second} />
      </Appear>
    </g>
  );
  const issue = (y: number, regs: number, cells: Array<[Insn | "empty", number]>, arrive: number, s: number) => (
    <Appear at={s}>
      <T x={IX - 30} y={y + IH / 2} size={26} weight={700} mono anchor="end" color={regs ? EXTRA : THEME.textPrimary}>
        {`NrLoadPipeRegs ${regs}`}
      </T>
      {cells.map(([insn, c]) =>
        insn === "empty" ? (
          <EmptyCell key={c} x={IX + c * IC + 5} y={y} w={IC - 10} h={IH} label={zh ? "a5 還沒好" : "a5 not ready"} />
        ) : insn === "add" ? (
          <Appear key={c} at={regs ? t.wait : s}>
            <InsnCell x={IX + c * IC + 5} y={y} w={IC - 10} h={IH} insn={insn} />
          </Appear>
        ) : (
          <InsnCell key={c} x={IX + c * IC + 5} y={y} w={IC - 10} h={IH} insn={insn} />
        ),
      )}
      <Arrow points={[[IX + (arrive + 0.5) * IC, y + IH + 34], [IX + (arrive + 0.5) * IC, y + IH + 6]]} color={INSN.ld} />
      <T x={IX + (arrive + 0.5) * IC + 22} y={y + IH + 26} size={24} weight={600} color={INSN.ld}>
        {zh ? "a5 到了" : "a5 arrives"}
      </T>
    </Appear>
  );

  return (
    <Stage scene={scene}>
      <Appear at={-1}>
        <T x={X0 - 24} y={18} size={24} color={THEME.textMuted} anchor="end">
          {zh ? "提交的週期" : "Commit cycle"}
        </T>
        {Array.from({ length: 7 }, (_, c) => (
          <T key={c} x={x(c) + CELL / 2} y={18} size={26} color={THEME.textSecondary} mono anchor="middle">
            {c}
          </T>
        ))}
      </Appear>
      {group(A, zh ? "原本" : "Original", t.orig, t.six)}
      {group(B, zh ? "對調" : "Swapped", t.swap, t.five)}

      {/* the one line that changes */}
      <Appear at={-1} until={t.why - 0.1}>
        <T x={0} y={432} size={30} weight={700}>
          {zh ? "原本的設定" : "As configured"}
        </T>
        <CodeCard x={0} y={458} w={870} title="cv64a60ax_nofd_config_pkg.sv:139" lines={["   NrLoadPipeRegs: int'(0),"]} size={32} />
      </Appear>
      <Appear at={t.one} until={t.why - 0.1}>
        <Arrow points={[[880, 540], [926, 540]]} color={THEME.textPrimary} width={5} />
        <T x={938} y={432} size={30} weight={700}>
          {zh ? "實驗：只改這一行" : "Experiment: only this line changed"}
        </T>
        <CodeCard x={938} y={458} w={870} title={zh ? "複製一份設定檔" : "a copy of the file"} lines={["   NrLoadPipeRegs: int'(1),"]} size={32} />
        <rect x={946} y={522} width={854} height={32 * 1.55} rx={6} fill={THEME.cobalt} fillOpacity={0.26} stroke={THEME.cobalt} strokeWidth={2} />
      </Appear>
      <Appear at={t.pass} until={t.why - 0.1}>
        <T x={W / 2} y={664} size={32} weight={700} anchor="middle" color={THEME.textSecondary}>
          {zh ? "第 2 遍：64 個數都已經在 cache 裡" : "Second pass: all 64 numbers are already in the cache"}
        </T>
      </Appear>

      {/* why */}
      <Appear at={t.why + 0.25} until={t.whole - 0.1}>
        <T x={0} y={470} size={32} weight={700}>
          {zh ? "為什麼？看原本的版本" : "Why? Take the original"}
        </T>
        <T x={IX - 30} y={432} size={24} color={THEME.textMuted} anchor="end">
          {zh ? "發出的週期" : "Issue cycle"}
        </T>
        {[0, 1, 2, 3].map((c) => (
          <T key={c} x={IX + (c + 0.5) * IC} y={432} size={28} color={THEME.textSecondary} mono anchor="middle">
            {c}
          </T>
        ))}
      </Appear>
      <Appear at={-1} until={t.whole - 0.1}>
        {issue(IY[0], 0, [["ld", 0], ["empty", 1], ["add", 2]], 2, t.why + 0.25)}
        {issue(IY[1], 1, [["ld", 0], ["empty", 1], ["empty", 2], ["add", 3]], 3, t.why + 1.2)}
        <Appear at={t.wait + 0.3}>
          <T x={IX + 4 * IC + 24} y={IY[1] + IH / 2} size={28} weight={700}>
            {zh ? "add 多等 1 週期" : "add: 1 more cycle"}
          </T>
        </Appear>
      </Appear>

      {/* the whole pass */}
      <Appear at={t.whole + 0.25}>
        <T x={0} y={408} size={30} weight={700}>
          {zh ? "整個第 2 遍，64 圈的週期數" : "Cycles for the whole second pass, 64 iterations"}
        </T>
        <T x={0} y={BARS[0].y + 47} size={34} weight={700} color={THEME.textMuted}>
          {zh ? "原本" : "Original"}
        </T>
        <T x={0} y={BARS[2].y + 47} size={34} weight={700}>
          {zh ? "對調" : "Swapped"}
        </T>
      </Appear>
      {BARS.map((b) => {
        const s = b.v === 381 ? t.whole + 0.8 : b.v === 317 ? t.more : t.whole + 0.25;
        const w = b.v * SCALE * grow(s);
        const strong = b.v < 318;
        return (
          <Appear key={b.v} at={s}>
            <g opacity={strong ? 1 : 0.6}>
              <T x={BX - 24} y={b.y + 22} size={26} weight={700} mono anchor="end" color={b.regs ? EXTRA : THEME.textPrimary}>
                {b.regs}
              </T>
              <rect x={BX} y={b.y} width={w} height={44} rx={6} fill={b.regs ? EXTRA : THEME.cobalt} fillOpacity={b.regs ? 0.75 : 0.85} />
              <T x={BX + w + 18} y={b.y + 22} size={34} weight={700}>
                {`${b.v}`}
              </T>
            </g>
          </Appear>
        );
      })}
      <Appear at={t.pct}>
        <T x={BX + 317 * SCALE + 110} y={BARS[3].y + 22} size={34} weight={700} color={EXTRA}>
          {zh ? "多了將近 25%" : "almost 25% more"}
        </T>
      </Appear>
      <Appear at={t.typical}>
        <g>
          <InsnCell x={1420} y={428} w={180} h={62} insn="ld" size={30} />
          <InsnCell x={1612} y={428} w={196} h={62} insn="add" size={30} />
          {(zh ? ["這個迴圈幾乎只做這些", "一般程式增加得比較少"] : ["This loop does little else", "Typical programs lose less"]).map((l, i) => (
            <T key={l} x={1614} y={530 + i * 44} size={28} weight={i ? 700 : 500} anchor="middle" color={i ? THEME.textPrimary : THEME.textSecondary}>
              {l}
            </T>
          ))}
        </g>
      </Appear>
      <Source>
        {zh ? "RTL 模擬實測，第 2 遍。上圖是提交（commit）的週期，不是停頓發生的位置" : "Measured in RTL simulation, second pass. The upper chart shows when instructions commit, not where they stall"}
      </Source>
    </Stage>
  );
};
