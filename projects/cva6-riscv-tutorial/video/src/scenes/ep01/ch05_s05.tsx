import React from "react";
import { Appear, Arrow, CodeCard, cueAt, EmptyCell, INSN, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

const X0 = 330;
const CELL = 369;
const x = (cycle: number) => X0 + cycle * CELL;
const cx = (cycle: number) => x(cycle) + CELL / 2;

const CARD_Y = 392;
const CARD_W = 930;
const CODE = 24;
const lineY = (i: number) => CARD_Y + 64 + (i + 0.5) * CODE * 1.55;
const RTL = [
  "if (rs2_has_raw[i]) begin",
  "  if (rs2_valid[i]) begin",
  "    forward_rs2[i] = 1'b1;",
  "  end else begin  // the operand is not available -> stall",
  "    stall_raw[i] = 1'b1;",
  "    stall_rs2[i] = 1'b1;",
  "  end",
];

/** What an instruction does in one cycle. */
const Step: React.FC<{ cycle: number; y: number; h: number; color: string; children: string }> = ({ cycle, y, h, color, children }) => (
  <g>
    <rect x={x(cycle) + 8} y={y} width={CELL - 16} height={h} rx={10} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={2.5} />
    <T x={cx(cycle)} y={y + h / 2} size={30} weight={700} color={color} anchor="middle">
      {children}
    </T>
  </g>
);

/** `ld` inside a sentence: in the sans font its l looks like a capital i. */
const Ld = () => <tspan fontFamily={THEME.fontMono}>ld</tspan>;

/** A remark on one line of the excerpt. */
const Remark: React.FC<{ line: number; color: string; children: React.ReactNode }> = ({ line, color, children }) => (
  <g>
    <line x1={CARD_W + 6} x2={CARD_W + 50} y1={lineY(line)} y2={lineY(line)} stroke={color} strokeWidth={3} />
    <T x={CARD_W + 64} y={lineY(line)} size={28} weight={700} color={color}>
      {children}
    </T>
  </g>
);

export const Ch05S05: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const issue = zh ? "發出" : "issue";
  const rtl = at("畫面上這段 RTL", "This RTL decides");
  const alu = at("如果是做加法", "The ALU, which");
  const add = at("所以緊跟在後面的 add", "So when the add");
  // The timeline fills the canvas until the excerpt needs the lower half.
  const tall = 1 - useAppear(rtl);
  const HEAD_Y = 20 + 30 * tall;
  const RH = 80 + 50 * tall;
  const ALU_Y = 50 + 60 * tall;
  const LD_Y = 156 + 134 * tall;
  const ADD_Y = 284 + 236 * tall;

  return (
    <Stage scene={scene}>
      <g>
        <T x={X0 - 30} y={HEAD_Y} size={26} color={THEME.textMuted} anchor="end">
          {zh ? "週期" : "Cycle"}
        </T>
        {[0, 1, 2].map((c) => (
          <g key={c}>
            <T x={cx(c)} y={HEAD_Y} size={30} color={THEME.textSecondary} mono anchor="middle">
              {c}
            </T>
            <line x1={x(c)} x2={x(c)} y1={HEAD_Y + 20} y2={ADD_Y + RH} stroke="rgba(148,163,184,0.16)" strokeWidth={2} />
          </g>
        ))}

        <Appear at={at("把 ld 發出的週期", "Call the cycle when ld issues")}>
          <T x={0} y={LD_Y + RH / 2} size={30} weight={700} color={INSN.ld} mono>
            ld a5,0(a4)
          </T>
          <Step cycle={0} y={LD_Y} h={RH} color={INSN.ld}>{issue}</Step>
        </Appear>
        <Appear at={at("第 1 週期，LSU", "In cycle one, the LSU")}>
          <Step cycle={1} y={LD_Y} h={RH} color={INSN.ld}>{zh ? "算位址、問快取" : "address → D-cache"}</Step>
        </Appear>
        <Appear at={at("第 2 週期，資料", "In cycle two")}>
          <Step cycle={2} y={LD_Y} h={RH} color={INSN.ld}>{zh ? "資料回來" : "data comes back"}</Step>
        </Appear>
        <Appear at={at("這還是資料已經在快取裡", "And that's the best case")}>
          <T x={x(3) + 24} y={LD_Y + RH / 2 - 18} size={26} color={THEME.textSecondary}>
            {zh ? "這是最快的情況：" : "this is the best case:"}
          </T>
          <T x={x(3) + 24} y={LD_Y + RH / 2 + 18} size={26} color={THEME.textSecondary}>
            {zh ? "資料已經在快取裡" : "data already in the cache"}
          </T>
        </Appear>

        <Appear at={alu}>
          <T x={0} y={ALU_Y + RH / 2} size={26} color={THEME.textMuted}>
            {zh ? "如果是 ALU 指令" : "an ALU instruction"}
          </T>
          <Step cycle={0} y={ALU_Y} h={RH} color={THEME.textMuted}>{issue}</Step>
        </Appear>
        <Appear at={at("第 1 週期就有結果", "has its result in cycle one")}>
          <Step cycle={1} y={ALU_Y} h={RH} color={THEME.textMuted}>{zh ? "結果" : "result"}</Step>
        </Appear>
        <Appear at={at("load 晚了", "A load is one cycle later")}>
          <Arrow points={[[x(2), ALU_Y + RH / 2], [cx(2), ALU_Y + RH / 2], [cx(2), LD_Y - 4]]} color={INSN.ld} />
          <T x={cx(2) + 24} y={ALU_Y + RH / 2} size={28} weight={700} color={INSN.ld}>
            {zh ? "load 晚一個週期" : "a load is one cycle later"}
          </T>
        </Appear>

        <Appear at={add}>
          <T x={0} y={ADD_Y + RH / 2} size={30} weight={700} color={INSN.add} mono>
            add a0,a0,a5
          </T>
        </Appear>
        <Appear at={at("發現 a5 還沒好", "it isn't ready")}>
          <EmptyCell x={x(1) + 8} y={ADD_Y} w={CELL - 16} h={RH} label={zh ? "a5 還沒好：停" : "a5 not ready: stall"} />
        </Appear>
        <Appear at={at("只能停一個週期", "add has to wait")}>
          <Arrow points={[[cx(2), LD_Y + RH + 4], [cx(2), ADD_Y - 4]]} color={INSN.ld} />
          <T x={cx(2) + 24} y={(LD_Y + RH + ADD_Y) / 2} size={24} weight={700} color={INSN.ld}>
            {zh ? "a5，同一個週期" : "a5, in the same cycle"}
          </T>
          <Step cycle={2} y={ADD_Y} h={RH} color={INSN.add}>{issue}</Step>
        </Appear>
        <Appear at={at("這個空格", "That bubble")}>
          <T x={x(0) + 20} y={ADD_Y + RH / 2} size={32} weight={700} color={THEME.red}>
            {zh ? "load-use 延遲" : "load-use delay"}
          </T>
          <Arrow points={[[x(0) + 270, ADD_Y + RH / 2], [x(1) + 2, ADD_Y + RH / 2]]} color={THEME.red} width={4} />
        </Appear>
      </g>

      <Appear at={rtl + 0.35}>
        <CodeCard x={0} y={CARD_Y} w={CARD_W} title="core/issue_read_operands.sv:595-601" lines={RTL} size={CODE} />
        <T x={CARD_W + 64} y={CARD_Y + 28} size={28} weight={700} color={INSN.add}>
          {zh ? "add 的 rs2 就是 a5" : "rs2 of add = a5"}
        </T>
      </Appear>
      <Appear at={at("有相依", "if there's a dependence")}>
        <Remark line={0} color={INSN.ld}>{zh ? <>有相依：前面的 <Ld /> 要寫 a5</> : <>a dependence: the <Ld /> ahead writes a5</>}</Remark>
      </Appear>
      <Appear at={at("結果又還不能用", "no result yet")}>
        <Remark line={1} color={THEME.textPrimary}>{zh ? "a5 能用了嗎？第 1 週期：還不能" : "can a5 be used? in cycle 1: not yet"}</Remark>
      </Appear>
      <Appear at={at("就拉高 stall", "assert stall")}>
        <rect x={8} y={lineY(4) - CODE * 0.775} width={CARD_W - 16} height={CODE * 1.55} rx={6} fill={THEME.red} fillOpacity={0.24} />
        <Remark line={4} color={THEME.red}>{zh ? "拉高 stall：add 停在 issue stage" : "assert stall: add stays in the issue stage"}</Remark>
      </Appear>
      <Source>{zh ? "時序：RTL 模擬波形，第二遍" : "Timing: RTL simulation waveform, second pass"}</Source>
    </Stage>
  );
};
