import React from "react";
import { Appear, Arrow, Box, cueAt, EmptyCell, INSN, InsnCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "./ch04_s02";

const X0 = 198;
const CELL = 161;
const x = (cycle: number) => X0 + cycle * CELL;
const mid = (cycle: number) => x(cycle) + CELL / 2;
const GHOST_Y = 54;
const ISSUE_Y = 150;
const IH = 96;
const STAIR_Y = 280;
const PITCH = 88;
const SH = 76;
const stairY = (i: number) => STAIR_Y + i * PITCH;

export const Ch04S05: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const nine = at("第 3 圈花了 9 個週期", "iteration three takes nine cycles");
  const extra = at("比平常多 5 個", "five more than usual");
  const lands = at("正確的 ld 才能發出", "can the correct ld issue");
  const refill = at("前半段要重新填滿", "The front half of the pipeline has to refill");
  const deeper = at("前段切得越多級", "so more stages up front");
  const glow = useAppear(refill);
  const steps: Array<{ stage: string; text: React.ReactNode; t: number }> = [
    {
      stage: "Execute",
      text: zh ? <><Code>bne</Code> 算完：猜錯了，後面取錯的全部作廢</> : <><Code>bne</Code> resolves: wrong guess, discard what follows</>,
      t: at("第一格", "One: bne finishes"),
    },
    { stage: "PC Gen", text: zh ? "改用正確的位址" : "switch to the correct address", t: at("第二格", "Two: the front end") },
    { stage: "Fetch", text: zh ? "指令快取送出資料" : "the instruction cache delivers the data", t: at("第三格", "Three: the instruction cache") },
    { stage: "Fetch", text: zh ? "整理指令，放進佇列" : "line up the instruction, queue it", t: at("第四格", "Four: the front end") },
    { stage: "Decode", text: zh ? "解碼" : "work out what the instruction is", t: at("第五格", "Five: decode") },
  ];

  return (
    <Stage scene={scene}>
      <T x={0} y={20} size={26} color={THEME.textMuted}>
        {zh ? "週期" : "Cycle"}
      </T>
      {Array.from({ length: 10 }, (_, c) => (
        <g key={c}>
          <T x={mid(c)} y={20} size={30} color={THEME.textSecondary} mono anchor="middle">
            {c}
          </T>
          {/* interrupted where "5 cycles late" stands */}
          <line x1={x(c)} x2={x(c)} y1={c === 7 ? ISSUE_Y - 6 : 42} y2={ISSUE_Y + IH + 8} stroke="rgba(148,163,184,0.16)" strokeWidth={2} />
        </g>
      ))}

      {/* the issue stage */}
      <T x={0} y={ISSUE_Y + IH / 2 - 18} size={30} weight={700}>
        {zh ? "第 3 圈" : "Iteration 3"}
      </T>
      <T x={0} y={ISSUE_Y + IH / 2 + 20} size={24} color={THEME.textMuted}>
        {zh ? "發出的指令" : "issued"}
      </T>
      {(["ld", "addi", "add", "bne"] as const).map((insn, c) => (
        <InsnCell key={insn} x={x(c) + 5} y={ISSUE_Y} w={CELL - 10} h={IH} insn={insn} />
      ))}
      <Appear at={nine}>
        {[4, 5, 6, 7, 8].map((c) => (
          <EmptyCell key={c} x={x(c) + 5} y={ISSUE_Y} w={CELL - 10} h={IH} />
        ))}
        <InsnCell x={x(9) + 5} y={ISSUE_Y} w={CELL - 10} h={IH} insn="ld" />
      </Appear>

      {/* where the ld would have been */}
      <Appear at={extra}>
        <T x={0} y={GHOST_Y + 36} size={30} weight={700}>
          {zh ? "猜對的話" : "Right guess"}
        </T>
        <rect x={x(4) + 5} y={GHOST_Y} width={CELL - 10} height={72} rx={10} fill="none" stroke={INSN.ld} strokeWidth={2.5} strokeDasharray="8 7" />
        <T x={mid(4)} y={GHOST_Y + 36} size={32} weight={700} color={INSN.ld} mono anchor="middle">
          ld
        </T>
        <line x1={x(5) + 4} x2={x(7) - 134} y1={GHOST_Y + 36} y2={GHOST_Y + 36} stroke={INSN.ld} strokeWidth={4} />
        <Arrow points={[[x(7) + 134, GHOST_Y + 36], [mid(9), GHOST_Y + 36], [mid(9), ISSUE_Y - 6]]} color={INSN.ld} width={4} />
        <T x={x(7)} y={GHOST_Y + 36} size={36} weight={700} color={INSN.ld} anchor="middle">
          {zh ? "晚 5 週期" : "5 cycles late"}
        </T>
      </Appear>

      {/* what happens in each empty slot */}
      {steps.map((s, i) => {
        const c = 4 + i;
        return (
          <Appear key={i} at={s.t}>
            <rect x={x(c) + 5} y={ISSUE_Y} width={CELL - 10} height={IH} rx={10} fill={THEME.red} fillOpacity={0.16} />
            <T x={mid(c)} y={ISSUE_Y + IH / 2} size={40} weight={700} color={THEME.red} mono anchor="middle">
              {i + 1}
            </T>
            <line x1={mid(c)} x2={mid(c)} y1={ISSUE_Y + IH + 4} y2={stairY(i) - 2} stroke={THEME.red} strokeWidth={3} />
            <Box x={x(c) + 5} y={stairY(i)} w={CELL - 10} h={SH} color={i > 0 && glow > 0 ? THEME.textPrimary : THEME.borderGlow} strokeWidth={i > 0 ? 2 + 3 * glow : 2} />
            <T x={mid(c)} y={stairY(i) + SH / 2} size={32} weight={700} anchor="middle">
              {s.stage}
            </T>
            <T x={x(c) - 14} y={stairY(i) + SH / 2} size={28} weight={600} color={THEME.textSecondary} anchor="end">
              {s.text}
            </T>
          </Appear>
        );
      })}
      <Appear at={lands}>
        <rect x={x(9)} y={ISSUE_Y - 5} width={CELL} height={IH + 10} rx={14} fill="none" stroke={INSN.ld} strokeWidth={5} />
        <T x={mid(9)} y={stairY(0) + 16} size={28} weight={700} color={INSN.ld} anchor="middle">
          {zh ? "正確的 " : "correct "}<Code>ld</Code>
        </T>
        <T x={mid(9)} y={stairY(0) + 54} size={28} weight={700} color={INSN.ld} anchor="middle">
          {zh ? "發出" : "issues"}
        </T>
      </Appear>

      <Appear at={refill}>
        <T x={0} y={stairY(3) + SH / 2} size={34} weight={700}>
          {zh ? "Pipeline 前半段重新填滿一次" : "The front half of the pipeline refills"}
        </T>
      </Appear>
      <Appear at={deeper}>
        <T x={0} y={stairY(4) + SH / 2} size={34} weight={700} color={THEME.red}>
          {zh ? "前段切得越多級，猜錯的代價越大" : "More stages up front: a wrong guess costs more"}
        </T>
      </Appear>
      <Source>
        {zh
          ? "RTL 模擬波形，對調版第一遍。另一個量測程式（08_perf）：每次猜錯 5.00 週期"
          : "RTL simulation waveform, swapped version, first pass. A separate benchmark (08_perf): 5.00 cycles per misprediction"}
      </Source>
    </Stage>
  );
};
