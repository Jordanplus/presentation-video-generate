import React from "react";
import { Appear, Arrow, Box, cueAt, EmptyCell, InsnCell, Span, Stage, T, useAppear, W, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/* The same columns as in the answer scene ch07_s03. */
const X0 = 330;
const CELL = 236;
const x = (cycle: number) => X0 + cycle * CELL;
const LOOSE_X = x(4) + 84;

const CARD_Y = 448;
const CARD_H = 300;
const CARD_GAP = 26;
const CARD_W = (W - 2 * CARD_GAP) / 3;
const PIC_Y = CARD_Y + 116;
const PIC_H = 104;
const PIC_W = 196;

/** Something that has to reach the issue slot, or the slot's way out, is missing. */
const Blocked: React.FC<{ x1: number; x2: number }> = ({ x1, x2 }) => {
  const y = PIC_Y + PIC_H / 2;
  const m = (x1 + x2) / 2 - 4;
  return (
    <g>
      <Arrow points={[[x1, y], [x2, y]]} color={THEME.red} width={4} dashed />
      <circle cx={m} cy={y} r={24} fill={THEME.bgCardSolid} />
      <polyline points={`${m - 15},${y - 15} ${m + 15},${y + 15} ${m},${y} ${m + 15},${y - 15} ${m - 15},${y + 15}`} fill="none" stroke={THEME.red} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

export const Ch03S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const one = at("每個週期最多發出一條", "at most one instruction per cycle");
  const loop = at("迴圈一圈接著一圈", "The iterations overlap too");
  const four = at("每一圈都要發出四條", "but each has four instructions");
  const least = at("最少要四個週期", "at least four cycles");
  const swapped = at("對調後的版本", "The swapped version");
  const limit = at("已經到了下限", "already at the limit");
  const orig = at("是原本的版本", "the original loop");
  const waste = at("都浪費了一個週期", "wastes one cycle");
  const bubble = at("叫做 bubble", "called a bubble");
  const next = at("接下來就一種一種看", "Let's take them");
  const quiet = useAppear(swapped + 0.35);
  const order: Insn[] = ["ld", "addi", "add", "bne"];
  const step = (least - four) / 4;

  const cards: Array<{ title: string; from: string; to?: string; ch: number; t: number }> = [
    { title: zh ? "下一條指令還沒取進來" : "Next instruction not fetched yet", from: "Fetch", ch: 4, t: at("下一條指令還沒取進來", "the next instruction hasn't") },
    { title: zh ? "要用的資料還沒算好" : "The data it needs isn't ready", from: zh ? "資料" : "data", ch: 5, t: at("要用的資料還沒算好", "the data it needs") },
    { title: zh ? "運算單元正在忙" : "The unit it needs is busy", from: "", to: zh ? "運算單元" : "unit", ch: 6, t: at("運算單元正在忙", "or the unit it needs") },
  ];

  // One row, then two, then two rows and the cards: each time they share the height of the canvas.
  const lone = 1 - useAppear(orig);
  const pair = 1 - useAppear(cards[0].t);
  const RH = 96 + 30 * pair + 20 * lone;
  const SWAP_Y = 46 + 60 * pair + 120 * lone;
  const ORIG_Y = 252 + 170 * pair;

  return (
    <Stage scene={scene}>
      <T x={X0 - 30} y={SWAP_Y - 28} size={26} color={THEME.textMuted} anchor="end">
        {zh ? "發出的週期" : "Issue cycle"}
      </T>
      {[0, 1, 2, 3, 4, 5].map((c) => (
        <g key={c}>
          <T x={x(c) + CELL / 2} y={SWAP_Y - 28} size={30} color={THEME.textSecondary} mono anchor="middle">
            {c}
          </T>
          <rect x={x(c) + 8} y={SWAP_Y} width={CELL - 16} height={RH} rx={10} fill="none" stroke="rgba(148,163,184,0.35)" strokeWidth={2} strokeDasharray="8 7" />
        </g>
      ))}

      <Appear at={one} until={swapped}>
        <T x={0} y={SWAP_Y + RH / 2 - 20} size={34} weight={700}>
          Single-issue
        </T>
        <T x={0} y={SWAP_Y + RH / 2 + 24} size={26} color={THEME.textSecondary}>
          {zh ? "一個週期最多 1 條" : "at most 1 per cycle"}
        </T>
      </Appear>
      <Appear at={one} until={four - 0.35}>
        {[0, 1, 2, 3, 4, 5].map((c) => (
          <T key={c} x={x(c) + CELL / 2} y={SWAP_Y + RH / 2} size={26} color={THEME.textMuted} anchor="middle">
            {zh ? "最多 1 條" : "at most 1"}
          </T>
        ))}
      </Appear>
      <Appear at={loop} until={four}>
        <Span x1={x(0) + 8} x2={x(3) + CELL - 8} y={SWAP_Y + RH + 10} label={zh ? "這一圈" : "this iteration"} color={THEME.textSecondary} />
        <Span x1={x(4) + 8} x2={x(5) + CELL - 8} y={SWAP_Y + RH + 10} label={zh ? "下一圈 …" : "the next one …"} color={THEME.textSecondary} />
      </Appear>

      <g opacity={quiet}>
        <T x={0} y={SWAP_Y + RH / 2 - 20} size={36} weight={700}>
          {zh ? "對調" : "Swapped"}
        </T>
        <T x={0} y={SWAP_Y + RH / 2 + 22} size={22} mono color={THEME.textMuted}>
          ld · addi · add · bne
        </T>
      </g>
      {order.map((insn, c) => (
        <Appear key={insn} at={four + c * step}>
          <InsnCell x={x(c) + 8} y={SWAP_Y} w={CELL - 16} h={RH} insn={insn} />
        </Appear>
      ))}
      <Appear at={least}>
        <g opacity={0.5}>
          <InsnCell x={x(4) + 8} y={SWAP_Y} w={CELL - 16} h={RH} insn="ld" />
        </g>
      </Appear>
      <Appear at={least} until={limit}>
        <Span x1={x(0) + 8} x2={x(4) - 8} y={SWAP_Y + RH + 10} label={zh ? "4 條指令：最少 4 週期" : "4 instructions: at least 4 cycles"} />
      </Appear>
      <Appear at={limit}>
        <Span x1={x(0) + 8} x2={x(4) - 8} y={SWAP_Y + RH + 10} label={zh ? "一圈 4 週期：已經是下限" : "4 cycles per iteration: already the minimum"} />
      </Appear>

      {/* The original loop as a sum, not on the cycle axis: where its empty slot stands is found out later. */}
      <Appear at={orig + 0.35}>
        <T x={0} y={ORIG_Y + RH / 2 - 20} size={36} weight={700}>
          {zh ? "原本" : "Original"}
        </T>
        <T x={0} y={ORIG_Y + RH / 2 + 22} size={22} mono color={THEME.textMuted}>
          ld · add · addi · bne
        </T>
        {(["ld", "add", "addi", "bne"] as const).map((insn, c) => (
          <InsnCell key={insn} x={x(c) + 8} y={ORIG_Y} w={CELL - 16} h={RH} insn={insn} />
        ))}
      </Appear>
      <Appear at={waste}>
        <T x={(x(4) - 8 + LOOSE_X) / 2} y={ORIG_Y + RH / 2 - 2} size={56} weight={700} anchor="middle">
          +
        </T>
        <EmptyCell x={LOOSE_X} y={ORIG_Y} w={CELL - 16} h={RH} />
        <T x={LOOSE_X + CELL + 18} y={ORIG_Y + RH / 2} size={64} weight={700} color={THEME.red} anchor="middle">
          ?
        </T>
        <Span x1={x(0) + 8} x2={LOOSE_X + CELL - 16} y={ORIG_Y + RH + 10} label={zh ? "一圈 5 週期：4 條指令，加 1 個空格" : "5 cycles per iteration: 4 instructions + 1 empty slot"} />
      </Appear>
      <Appear at={bubble}>
        <T x={LOOSE_X + (CELL - 16) / 2} y={ORIG_Y + RH / 2} size={36} weight={700} color={THEME.red} anchor="middle">
          bubble
        </T>
      </Appear>

      {cards.map((c, i) => {
        const cx = i * (CARD_W + CARD_GAP);
        const left = cx + 28;
        const right = cx + CARD_W - 28 - PIC_W;
        const slot = c.to ? left : right;
        const other = c.to ? right : left;
        return (
          <Appear key={c.ch} at={c.t + 0.35}>
            <Box x={cx} y={CARD_Y} w={CARD_W} h={CARD_H} color={THEME.borderGlow} />
            <T x={cx + 28} y={CARD_Y + 42} size={zh ? 34 : 32} weight={700}>
              {c.title}
            </T>
            <T x={slot + PIC_W / 2} y={PIC_Y - 20} size={24} color={THEME.textMuted} anchor="middle">
              Issue
            </T>
            <EmptyCell x={slot} y={PIC_Y} w={PIC_W} h={PIC_H} label="bubble" />
            <Box x={other} y={PIC_Y} w={PIC_W} h={PIC_H} color={THEME.textMuted} fill="#0B1222" />
            <T x={other + PIC_W / 2} y={PIC_Y + PIC_H / 2 - (c.to ? 20 : 0)} size={30} weight={700} anchor="middle">
              {c.to ?? c.from}
            </T>
            {c.to ? (
              <T x={other + PIC_W / 2} y={PIC_Y + PIC_H / 2 + 24} size={26} weight={700} color={THEME.red} anchor="middle">
                {zh ? "忙碌中" : "busy"}
              </T>
            ) : null}
            <Blocked x1={left + PIC_W + 8} x2={right - 8} />
          </Appear>
        );
      })}
      <Appear at={next}>
        {cards.map((c, i) => (
          <T key={c.ch} x={i * (CARD_W + CARD_GAP) + CARD_W / 2} y={CARD_Y + 264} size={30} weight={700} anchor="middle">
            {zh ? `→ 第 ${c.ch} 章` : `→ Chapter ${c.ch}`}
          </T>
        ))}
      </Appear>
    </Stage>
  );
};
