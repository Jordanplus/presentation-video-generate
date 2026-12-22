import React from "react";
import { Appear, Arrow, cueAt, EmptyCell, INSN, InsnCell, Source, Span, Stage, T, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

const X0 = 330;
const CELL = 236;
const x = (cycle: number) => X0 + cycle * CELL;

export const Ch07S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  /* `turns`: an instruction is next in line, before the narration says whether it can issue. `a5`: when the narration names its arrival. */
  const rows: Array<{ y: number; name: string; sub: string; turns: Array<[Insn, number, number]>; a5: number; cells: Array<[Insn | "empty", number]> }> = [
    {
      y: 90,
      name: zh ? "原本" : "Original",
      sub: "ld · add · addi · bne",
      turns: [["add", 1, at("第 1 週期輪到 add", "add is up in cycle one")]],
      a5: at("可是 a5 要到", "but a5 doesn't arrive"),
      cells: [
        ["ld", at("把 ld 發出的週期", "ld issues in cycle zero")],
        ["empty", at("所以第 1 週期空著", "so cycle one stays empty")],
        ["add", at("add 在第 2", "add goes in cycle two")],
        ["addi", at("addi 在第 3", "addi in three")],
        ["bne", at("bne 在第 4", "bne in four")],
        ["ld", at("下一圈的 ld 在第 5", "and the next ld in five")],
      ],
    },
    {
      y: 420,
      name: zh ? "對調" : "Swapped",
      sub: "ld · addi · add · bne",
      turns: [["addi", 1, at("第 1 週期輪到 addi", "addi is up in cycle one")], ["add", 2, at("第 2 週期輪到 add", "In cycle two it's")]],
      a5: at("a5 剛好到了", "a5 has just arrived"),
      cells: [
        ["ld", at("對調之後", "After the swap")],
        ["addi", at("它不需要 a5", "so it issues right away")],
        ["add", at("a5 剛好到了", "a5 has just arrived")],
        ["bne", at("bne 在第 3", "bne goes in three")],
        ["ld", at("下一圈的 ld 在第 4", "and the next ld in four")],
      ],
    },
  ];
  const last = at("拿去做了有用的事", "now that cycle does useful work");

  return (
    <Stage scene={scene}>
      <T x={X0 - 30} y={34} size={26} color={THEME.textMuted} anchor="end">
        {zh ? "發出的週期" : "Issue cycle"}
      </T>
      {[0, 1, 2, 3, 4, 5].map((c) => (
        <g key={c}>
          <T x={x(c) + CELL / 2} y={34} size={30} color={THEME.textSecondary} mono anchor="middle">
            {c}
          </T>
          {/* interrupted where the labels between the two rows stand */}
          {[[64, 296], [408, 626]].map(([y1, y2]) => (
            <line key={y1} x1={x(c)} x2={x(c)} y1={y1} y2={y2} stroke="rgba(148,163,184,0.16)" strokeWidth={2} />
          ))}
        </g>
      ))}
      {rows.map((r) => (
        <g key={r.y}>
          <T x={0} y={r.y + 42} size={36} weight={700}>
            {r.name}
          </T>
          <T x={0} y={r.y + 84} size={22} mono color={THEME.textMuted}>
            {r.sub}
          </T>
          {r.turns.map(([insn, c, t]) => (
            <Appear key={insn} at={t} until={r.cells[c][1]}>
              <rect x={x(c) + 8} y={r.y} width={CELL - 16} height={110} rx={10} fill="none" stroke={INSN[insn]} strokeWidth={2.5} strokeDasharray="8 7" />
              <T x={x(c) + CELL / 2} y={r.y + 55} size={32} weight={700} color={INSN[insn]} mono anchor="middle">
                {`${insn} ?`}
              </T>
            </Appear>
          ))}
          {r.cells.map(([insn, t], c) => (
            <Appear key={c} at={t}>
              {insn === "empty" ? (
                <EmptyCell x={x(c) + 8} y={r.y} w={CELL - 16} h={110} label={zh ? "a5 還沒好" : "a5 not ready"} />
              ) : (
                <InsnCell x={x(c) + 8} y={r.y} w={CELL - 16} h={110} insn={insn} />
              )}
            </Appear>
          ))}
          <Appear at={r.a5}>
            <Arrow points={[[x(2) + CELL / 2, r.y + 172], [x(2) + CELL / 2, r.y + 118]]} color={INSN.ld} />
            <T x={x(2) + CELL / 2} y={r.y + 192} size={24} color={INSN.ld} anchor="middle">
              {zh ? "a5 到了" : "a5 arrives"}
            </T>
          </Appear>
          <Appear at={r.cells[r.cells.length - 1][1]}>
            <Span x1={x(0) + 8} x2={x(r.cells.length - 1) - 8} y={r.y + 212} label={zh ? `一圈 ${r.cells.length - 1} 週期` : `${r.cells.length - 1} cycles per iteration`} />
          </Appear>
        </g>
      ))}
      <Appear at={last}>
        <Arrow points={[[x(1) + CELL / 2, 208], [x(1) + CELL / 2, 412]]} color={INSN.addi} width={4} dashed />
        <T x={x(1) + CELL / 2 - 16} y={372} size={24} weight={700} color={INSN.addi} anchor="end">
          {zh ? "同一格，拿來做事" : "same slot, now used"}
        </T>
      </Appear>
      <Source>{zh ? "RTL 模擬波形，第二遍（資料已在快取）" : "RTL simulation waveform, second pass (data already in the cache)"}</Source>
    </Stage>
  );
};
