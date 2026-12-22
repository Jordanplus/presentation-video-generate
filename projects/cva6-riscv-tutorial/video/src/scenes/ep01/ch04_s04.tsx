import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

const X0 = 230;
const STEP = 255;
const CARD = 235;
/* Left edge of the cards of iterations 1 to 5 and of the last one, which follows an ellipsis. */
const x = (i: number) => X0 + i * STEP + (i === 5 ? 60 : 0);
const mid = (i: number) => x(i) + CARD / 2;
const LANE = 104;
const LH = 96;
const RULE = 248;
const RUH = 60;
const CY = 356;
const CH = 344;

const Mark: React.FC<{ x: number; y: number; ok: boolean }> = ({ x: cx, y, ok }) => (
  <polyline
    points={ok ? `${cx - 30},${y + 2} ${cx - 8},${y + 24} ${cx + 32},${y - 24}` : `${cx - 25},${y - 25} ${cx + 25},${y + 25} ${cx},${y} ${cx + 25},${y - 25} ${cx - 25},${y + 25}`}
    fill="none"
    stroke={ok ? THEME.emerald : THEME.red}
    strokeWidth={10}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

export const Ch04S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const taken = zh ? "會跳" : "taken";
  const notTaken = zh ? "不跳" : "not taken";
  const empty = at("格子還是空的", "the entry for this bne is empty");
  const rule = at("一條固定的規則", "a fixed rule");
  const first = at("從 0 加到 1", "the entry goes from zero to one");
  const table = at("從這時候起，前端改看表格", "Now the front end trusts the table");
  const second = at("變成 2", "One more update makes it two");
  const rest = at("之後就一路猜對", "every guess is right");
  const end = at("直到迴圈結束那一次", "until the loop ends");
  const learning = at("是預測器還在累積紀錄", "still building up history");
  const right1 = at("所以第 1 圈猜對", "iteration one is guessed correctly");
  const right2 = at("也猜對", "So is iteration two");
  const wrong3 = at("所以第 3 圈就猜錯了", "so iteration three is guessed wrong");
  const cards: Array<{ n: number; guess: boolean; went: boolean; t: number; tGuess: number; note?: string; tNote?: number }> = [
    { n: 1, guess: true, went: true, tGuess: rule, t: right1 },
    { n: 2, guess: true, went: true, tGuess: at("用同一條規則", "So is iteration two"), t: right2 },
    { n: 3, guess: false, went: true, tGuess: at("而 1 代表猜不跳", "one means not taken"), t: wrong3, note: zh ? "紀錄還不夠" : "too little history", tNote: learning },
    { n: 4, guess: true, went: true, tGuess: rest, t: rest },
    { n: 5, guess: true, went: true, tGuess: rest, t: rest },
    { n: 64, guess: true, went: false, tGuess: end, t: end, note: zh ? "迴圈結束" : "loop ends", tNote: end },
  ];
  const lit = [useAppear(right1), useAppear(right2), useAppear(wrong3), useAppear(rest), useAppear(rest), useAppear(end)];
  const states: Array<{ a: number; b: number; t: number; text: string; value?: string }> = [
    { a: 0, b: 1, t: empty, text: zh ? "空的" : "empty" },
    { a: 2, b: 2, t: first, text: zh ? "計數器" : "counter", value: "1" },
    { a: 3, b: 5, t: second, text: zh ? "計數器" : "counter", value: zh ? "2 以上" : "2 or more" },
  ];
  const updates: Array<{ i: number; t: number; lines: string[] }> = [
    { i: 2, t: first, lines: zh ? ["第 1 圈的 bne 算完", "0 → 1"] : ["bne of iteration 1", "resolved: 0 → 1"] },
    { i: 3, t: second, lines: zh ? ["第 2 圈的 bne 算完", "1 → 2"] : ["bne of iteration 2", "resolved: 1 → 2"] },
  ];
  const labels: Array<[number, string[]]> = [
    [LANE + LH / 2, zh ? ["這條 bne 在", "BHT 的格子"] : ["BHT entry", "of this bne"]],
    [RULE + RUH / 2, zh ? ["前端採用"] : ["Front end uses"]],
    [CY + 112, zh ? ["猜"] : ["Guess"]],
    [CY + 176, zh ? ["實際"] : ["Actual"]],
  ];

  return (
    <Stage scene={scene}>
      {labels.map(([y, lines]) =>
        lines.map((l, k) => (
          <T key={l} x={0} y={y + (k - (lines.length - 1) / 2) * 36} size={28} color={THEME.textSecondary}>
            {l}
          </T>
        )),
      )}

      <Appear at={-1} until={second}>
        <Box x={x(0)} y={LANE} w={x(5) + CARD - x(0)} h={LH} color={THEME.borderSubtle} />
      </Appear>
      {states.map((s) => {
        const c = (mid(s.a) + mid(s.b)) / 2;
        return (
          <Appear key={s.t} at={s.t}>
            <Box x={x(s.a)} y={LANE} w={x(s.b) + CARD - x(s.a)} h={LH} color={s.value ? INSN.bne : THEME.textMuted} dashed={!s.value} strokeWidth={2.5} />
            {s.value ? (
              <text x={c} y={LANE + LH / 2} textAnchor="middle" dominantBaseline="central" fontFamily={THEME.fontSans} fontSize={26} fontWeight={500} fill={THEME.textSecondary}>
                {s.text}
                <tspan dx={14} fontSize={44} fontWeight={700} fill={INSN.bne}>
                  {s.value}
                </tspan>
              </text>
            ) : (
              <T x={c} y={LANE + LH / 2} size={36} weight={700} color={THEME.textMuted} anchor="middle">
                {s.text}
              </T>
            )}
          </Appear>
        );
      })}
      {updates.map((u) => {
        const c = x(u.i) - (STEP - CARD) / 2;
        return (
          <Appear key={u.i} at={u.t}>
            <T x={c} y={12} size={24} color={THEME.textSecondary} anchor="middle">
              {u.lines[0]}
            </T>
            <T x={c} y={48} size={zh ? 32 : 28} weight={700} color={INSN.bne} anchor="middle">
              {u.lines[1]}
            </T>
            <Arrow points={[[c, 70], [c, LANE + 4]]} color={INSN.bne} width={4} />
          </Appear>
        );
      })}

      <Appear at={rule}>
        <Box x={x(0)} y={RULE} w={x(1) + CARD - x(0)} h={RUH} color={THEME.textMuted} />
        <T x={(mid(0) + mid(1)) / 2} y={RULE + RUH / 2} size={28} weight={700} anchor="middle">
          {zh ? "固定規則：往回跳＝猜會跳" : "fixed rule: backward = taken"}
        </T>
        <Arrow points={[[(mid(0) + mid(1)) / 2, LANE + LH + 6], [(mid(0) + mid(1)) / 2, RULE - 4]]} />
      </Appear>
      <Appear at={table}>
        <Box x={x(2)} y={RULE} w={x(5) + CARD - x(2)} h={RUH} color={INSN.bne} />
        <T x={(mid(2) + mid(5)) / 2} y={RULE + RUH / 2} size={28} weight={700} anchor="middle">
          {zh ? "表格：0、1 猜不跳；2、3 猜會跳" : "the table: 0, 1 = not taken; 2, 3 = taken"}
        </T>
        <Arrow points={[[mid(2), LANE + LH + 6], [mid(2), RULE - 4]]} color={INSN.bne} />
      </Appear>
      <Appear at={second}>
        <Arrow points={[[(mid(3) + mid(5)) / 2, LANE + LH + 6], [(mid(3) + mid(5)) / 2, RULE - 4]]} color={INSN.bne} />
      </Appear>

      {cards.map((c, i) => {
        const ok = c.guess === c.went;
        return (
          <g key={c.n}>
            <Box x={x(i)} y={CY} w={CARD} h={CH} color={THEME.borderSubtle} />
            <g opacity={lit[i]}>
              <Box x={x(i)} y={CY} w={CARD} h={CH} color={ok ? THEME.borderEmerald : THEME.red} fill={ok ? THEME.bgCardSolid : "#2A1420"} strokeWidth={ok ? 2.5 : 5} />
            </g>
            <T x={mid(i)} y={CY + 42} size={32} weight={700} anchor="middle">
              {zh ? `第 ${c.n} 圈` : `Iteration ${c.n}`}
            </T>
            <line x1={x(i) + 20} x2={x(i) + CARD - 20} y1={CY + 76} y2={CY + 76} stroke={THEME.borderSubtle} strokeWidth={2} />
            <Appear at={c.tGuess}>
              <Arrow points={[[mid(i), RULE + RUH + 6], [mid(i), CY - 4]]} color={i < 2 ? THEME.textMuted : INSN.bne} />
              <T x={mid(i)} y={CY + 112} size={34} weight={700} color={c.guess ? INSN.bne : THEME.textMuted} anchor="middle">
                {c.guess ? taken : notTaken}
              </T>
            </Appear>
            <Appear at={c.t}>
              <T x={mid(i)} y={CY + 176} size={34} weight={700} color={c.went ? INSN.bne : THEME.textMuted} anchor="middle">
                {c.went ? (zh ? "有跳" : "taken") : zh ? "沒跳" : "not taken"}
              </T>
              <Mark x={mid(i)} y={CY + (c.note ? 246 : 262)} ok={ok} />
            </Appear>
            {c.note ? (
              <Appear at={c.tNote ?? c.t}>
                <T x={mid(i)} y={CY + 308} size={26} weight={700} color={THEME.red} anchor="middle">
                  {c.note}
                </T>
              </Appear>
            ) : null}
          </g>
        );
      })}
      <T x={(x(4) + CARD + x(5)) / 2} y={CY + CH / 2 - 8} size={48} weight={700} color={THEME.textMuted} anchor="middle">
        …
      </T>
      <Source>
        {zh
          ? "RTL 模擬波形，對調版第一遍：第 2 圈的 bne 在第一次更新之前就取進來了。規則：frontend.sv:289-298"
          : "RTL simulation waveform, swapped version, first pass: iteration 2's bne was fetched before the first update. Rule: frontend.sv:289-298"}
      </Source>
    </Stage>
  );
};
