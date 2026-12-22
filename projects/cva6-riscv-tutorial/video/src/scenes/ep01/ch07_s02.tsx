import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Source, Stage, T, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "./ch04_s02";

/* Upper half: scoreboard, the two commit ports, register file; right of it, the conditions of port 1. */
const TOP = 48;
const PH = 264;
const ROW_H = 104;
const rowY = (i: number) => TOP + 20 + i * (ROW_H + 16);
const rowMid = (i: number) => rowY(i) + ROW_H / 2;
const SB_W = 330;
const PORT = { x: 424, w: 176 };
const RF = { x: 694, w: 196 };
const LIST = 980;

/* Lower half: the same cycle axis as in ch07_s03. */
const X0 = 330;
const CELL = 236;
const x = (cycle: number) => X0 + cycle * CELL;
const AXIS = 366;
const LINE_Y = 392;
const LINE = 84;
const LH = 72;
const lineY = (i: number) => LINE_Y + i * LINE;
const LOOP: Insn[] = ["ld", "addi", "add", "bne"];
/* Cycle in which each one issues, has its result and commits (issue-timeline.txt, sum_b, pass 2). */
const TIMES = [[0, 2, 3], [1, 2, 3], [2, 3, 4], [3, 4, 5]];

export const Ch07S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const ports = at("兩個 commit port", "two commit ports");
  const rate = at("一個週期最多提交兩條", "at most two instructions");
  const needs = at("第二條要符合", "The second has conditions");
  const swapped = at("對調後的版本", "The swapped loop");
  const results = at("在同一個週期回來", "come back in the same cycle");
  const together = at("兩條就一起提交", "the two commit together");
  const ask = at("是不是因為一次提交兩條", "So is committing two at once");
  const doubt = at("先不要急著下結論", "Let's not jump to conclusions");
  const conditions: Array<[string, number]> = [
    [zh ? "第一條也在這個週期提交" : "the first commits in the same cycle", at("第一條也在", "the first must commit")],
    [zh ? "自己已經做完" : "it is finished", at("它自己已經做完", "must be finished")],
    [zh ? "沒有例外" : "it has no exception", at("沒有例外", "have no exception")],
    [zh ? "不是 store 這類要特別處理的指令" : "it needs no special handling (a store does)", at("不是 store", "not need special handling")],
  ];
  const words = zh ? ["發出", "結果", "提交"] : ["issue", "result", "commit"];
  const shown = [-1, swapped, swapped + 0.7];

  return (
    <Stage scene={scene}>
      <T x={0} y={20} size={32} weight={700}>
        Scoreboard
      </T>
      <Box x={0} y={TOP} w={SB_W} h={PH} />
      {(["ld", "addi"] as const).map((insn, i) => (
        <g key={insn}>
          <InsnCell x={16} y={rowY(i)} w={150} h={ROW_H} insn={insn} />
          <T x={186} y={rowMid(i)} size={26} color={THEME.textSecondary}>
            {(zh ? ["最老", "第二老"] : ["oldest", "2nd oldest"])[i]}
          </T>
        </g>
      ))}
      <T x={RF.x} y={20} size={32} weight={700}>
        {zh ? "暫存器" : "Register file"}
      </T>
      <Box x={RF.x} y={TOP} w={RF.w} h={PH} />
      {["a5", "a4"].map((r, i) => (
        <T key={r} x={RF.x + RF.w / 2} y={rowMid(i)} size={38} weight={700} mono anchor="middle">
          {r}
        </T>
      ))}
      <T x={PORT.x + PORT.w / 2} y={20} size={32} weight={700} anchor="middle">
        Commit
      </T>
      <Appear at={ports}>
        {[0, 1].map((i) => (
          <g key={i}>
            <Box x={PORT.x} y={rowY(i)} w={PORT.w} h={ROW_H} color={THEME.textPrimary} strokeWidth={3} />
            <T x={PORT.x + PORT.w / 2} y={rowMid(i)} size={34} weight={700} anchor="middle">
              {`port ${i}`}
            </T>
          </g>
        ))}
      </Appear>
      <Appear at={rate}>
        {(["ld", "addi"] as const).map((insn, i) => (
          <g key={insn}>
            <Arrow points={[[SB_W + 8, rowMid(i)], [PORT.x - 6, rowMid(i)]]} color={INSN[insn]} width={4} />
            <Arrow points={[[PORT.x + PORT.w + 8, rowMid(i)], [RF.x - 6, rowMid(i)]]} color={INSN[insn]} width={4} />
          </g>
        ))}
      </Appear>

      <Appear at={needs}>
        <Box x={PORT.x} y={rowY(1)} w={PORT.w} h={ROW_H} color={INSN.addi} fill="none" strokeWidth={6} />
        <T x={LIST} y={20} size={32} weight={700}>
          {zh ? "第二條能提交的條件" : "The second commits only if"}
        </T>
      </Appear>
      {conditions.map(([text, t], i) => (
        <Appear key={text} at={t}>
          <Mark x={LIST + 22} y={TOP + 36 + i * 64} ok scale={0.6} />
          <T x={LIST + 62} y={TOP + 36 + i * 64} size={32} weight={600}>
            {text}
          </T>
        </Appear>
      ))}

      {/* one iteration of the swapped loop */}
      <T x={0} y={AXIS} size={26} color={THEME.textMuted}>
        {zh ? "週期（對調後）" : "Cycle (swapped)"}
      </T>
      {[0, 1, 2, 3, 4, 5].map((c) => (
        <g key={c}>
          <T x={x(c) + CELL / 2} y={AXIS} size={30} color={THEME.textSecondary} mono anchor="middle">
            {c}
          </T>
          {/* the last one starts below the closing question */}
          <line x1={x(c)} x2={x(c)} y1={c === 5 ? lineY(2) - 6 : AXIS + 18} y2={lineY(3) + LH} stroke="rgba(148,163,184,0.16)" strokeWidth={2} />
        </g>
      ))}
      {LOOP.map((insn, i) => (
        <g key={insn}>
          <T x={0} y={lineY(i) + LH / 2} size={32} weight={700} color={INSN[insn]} mono>
            {insn}
          </T>
          {TIMES[i].map((c, k) => (
            <Appear key={k} at={shown[k]}>
              <rect x={x(c) + 8} y={lineY(i)} width={CELL - 16} height={LH} rx={10} fill={INSN[insn]} fillOpacity={k === 2 ? 0.36 : 0.14} stroke={INSN[insn]} strokeWidth={k === 2 ? 4 : 2} />
              <T x={x(c) + CELL / 2} y={lineY(i) + LH / 2} size={28} weight={700} color={INSN[insn]} anchor="middle">
                {words[k]}
              </T>
            </Appear>
          ))}
        </g>
      ))}
      {[results, together].map((t, i) => (
        <Appear key={i} at={t}>
          <rect x={x(2 + i) + 4} y={lineY(0) - 6} width={CELL - 8} height={LINE + LH + 12} rx={14} fill="none" stroke={THEME.textPrimary} strokeWidth={5} />
        </Appear>
      ))}

      <Appear at={ask}>
        <T x={x(4) + 24} y={lineY(0) + 26} size={32} weight={700}>
          {zh ? "因為一次提交兩條，" : "Is it faster because"}
        </T>
        <T x={x(4) + 24} y={lineY(0) + 68} size={32} weight={700}>
          {zh ? "才快了一個週期？" : "two commit at once?"}
        </T>
      </Appear>
      <Appear at={doubt}>
        <rect x={x(4) + 24} y={lineY(0) + 96} width={zh ? 130 : 236} height={48} rx={24} fill={THEME.amberBg} stroke={THEME.amber} strokeWidth={2.5} />
        <T x={x(4) + 24 + (zh ? 65 : 118)} y={lineY(0) + 120} size={28} weight={700} color={THEME.amber} anchor="middle">
          {zh ? "待確認" : "to be checked"}
        </T>
      </Appear>
      <Source>
        {zh
          ? "RTL 模擬波形，第二遍（資料已在快取）。條件是節錄：commit_stage.sv:334-344"
          : "RTL simulation waveform, second pass (data already in the cache). Main conditions only: commit_stage.sv:334-344"}
      </Source>
    </Stage>
  );
};
