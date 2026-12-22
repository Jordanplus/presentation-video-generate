import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, EmptyCell, INSN, InsnCell, Stage, T, useAppear, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "./ch06_s01";

const CW = 584;
const cardX = (i: number) => i * (CW + 28);
/* sum_a, cycles per iteration, iterations 4 to 24 (output/demo/loop_cycles.txt). */
const ITER = Array.from({ length: 21 }, (_, i) => i + 4);
const BASE = 584; // baseline of the charts
const U = 13; // height of one cycle
const X1 = 60;
const P1 = 48;
const X2 = 1240;
const P2 = 26;

/** The bars of ch03_s01, 540 x 330. The text of a miniature fades (`names`) before it shrinks. */
const Overlap: React.FC<{ names: number }> = ({ names }) => (
  <g>
    {[0, 1, 2, 3].map((r) =>
      [0, 1, 2, 3, 4, 5].map((c) => (
        <g key={`${r}-${c}`}>
          <rect x={(r + c) * 60 + 2} y={r * 84 + 6} width={56} height={70} rx={8} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
          <g opacity={names}><T x={(r + c) * 60 + 30} y={r * 84 + 41} size={30} weight={700} mono anchor="middle">{String(c + 1)}</T></g>
        </g>
      )),
    )}
  </g>
);

export const Ch08S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    one: at("第一，pipeline", "First, a pipeline"),
    rate: at("每個週期最多發出一條", "issues at most one"),
    two: at("第二，load", "Second, a load's"),
    empty: at("就會空一格", "Use it immediately"),
    fill: at("移一條不相干", "move an unrelated"),
    three: at("第三，指令", "Third, instructions"),
    inOrder: at("依序發出", "issue in order"),
    out: at("可以亂序做完", "may finish out of order"),
    commit: at("再依序提交", "and commit in order"),
    table: at("靠 scoreboard", "with the scoreboard"),
    ask: at("最後留一個問題", "Now, a question"),
    first: at("第一次跑這個陣列", "The first time"),
    extra: at("多花了 15 個週期", "takes fifteen extra"),
    second: at("第二次再跑", "The second time"),
    what: at("ld 到底在等什麼", "What is ld waiting"),
    next: at("下一集", "Next episode"),
  };
  const small = useAppear(t.ask);
  const big = 1 - small;
  const cardH = 204 + 486 * big;
  const heads: Array<{ at: number; lines: string[] }> = [
    { at: t.one, lines: zh ? ["指令重疊執行，", "每週期最多發出 1 條"] : ["Instructions overlap;", "at most 1 issue per cycle"] },
    { at: t.two, lines: zh ? ["Load 的結果晚 1 個週期：", "空格可以填滿"] : ["A load's result is 1 cycle later:", "the bubble can be filled"] },
    { at: t.three, lines: zh ? ["依序發出，可亂序做完，", "依序提交"] : ["Issue in order, finish out of", "order, commit in order"] },
  ];
  // A miniature is drawn 540 wide with its top at y = 0; it shrinks into the lower part of its card.
  const mini = (i: number) => {
    const s = 0.29 + 0.71 * big;
    return `translate(${cardX(i) + CW / 2 - 270 * s} ${100 + 70 * big}) scale(${s})`;
  };
  const names = interpolate(big, [0.6, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const grow = (from: number, i: number) => interpolate(sec, [from + i * 0.09, from + i * 0.09 + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slots = (row: Array<Insn | "empty">, y: number) =>
    row.map((c, k) => (
      <g key={k}>
        {c === "empty" ? <EmptyCell x={k * 138} y={y} w={126} h={100} /> : (
          <>
            <rect x={k * 138} y={y} width={126} height={100} rx={10} fill={INSN[c]} fillOpacity={0.2} stroke={INSN[c]} strokeWidth={3} />
            <g opacity={names}><T x={k * 138 + 63} y={y + 50} size={32} weight={700} mono color={INSN[c]} anchor="middle">{c}</T></g>
          </>
        )}
      </g>
    ));
  const ranks: Array<{ x: number; at: number; label: string; rank: [string, string] }> = [
    { x: 150, at: t.inOrder, label: zh ? "發出" : "issue", rank: ["1", "2"] },
    { x: 284, at: t.out, label: zh ? "做完" : "finish", rank: ["2", "1"] },
    { x: 418, at: t.commit, label: zh ? "提交" : "commit", rank: ["1", "2"] },
  ];

  return (
    <Stage scene={scene}>
      {heads.map((c, i) => (
        <g key={i}>
          <g opacity={0.35}><Box x={cardX(i)} y={0} w={CW} h={cardH} color={THEME.textMuted} /></g>
          <T x={cardX(i) + 26} y={44} size={44} weight={700} color={THEME.textMuted}>{String(i + 1)}</T>
          <Appear at={c.at}>
            <Box x={cardX(i)} y={0} w={CW} h={cardH} color={THEME.borderGlow} />
            <T x={cardX(i) + 26} y={44} size={44} weight={700}>{String(i + 1)}</T>
            <Lines x={cardX(i) + 72} y={52} lines={c.lines} size={30} weight={700} anchor="start" />
          </Appear>
        </g>
      ))}

      {/* 1: overlapped bars */}
      <Appear at={t.one}>
        <g transform={mini(0)}><Overlap names={names} /></g>
      </Appear>
      <Appear at={t.rate} until={t.ask}>
        <T x={cardX(0) + CW / 2} y={548} size={28} weight={700} anchor="middle">{zh ? "每個週期最多開始一條" : "one more starts each cycle"}</T>
        <Arrow points={[[cardX(0) + 60, 590], [cardX(0) + CW - 60, 590]]} />
        <T x={cardX(0) + CW / 2} y={624} size={26} color={THEME.textMuted} anchor="middle">{zh ? "時間" : "time"}</T>
      </Appear>

      {/* 2: the empty slot, and the same slot filled */}
      <Appear at={t.empty}>
        <g transform={mini(1)}>{slots(["ld", "empty", "add", "addi"], 20)}</g>
      </Appear>
      <Appear at={t.two} until={t.empty}>
        <g transform={mini(1)}>{slots(["ld"], 20)}</g>
      </Appear>
      <Appear at={t.fill}>
        <g transform={mini(1)}>
          <Arrow points={[[201, 128], [201, 212]]} color={INSN.addi} width={6} />
          {slots(["ld", "addi", "add"], 220)}
        </g>
      </Appear>
      <Appear at={t.empty} until={t.ask}>
        <T x={cardX(1) + CW / 2} y={548} size={28} weight={700} color={THEME.red} anchor="middle">{zh ? "馬上要用：空一格" : "used at once: a bubble"}</T>
      </Appear>
      <Appear at={t.fill} until={t.ask}>
        <T x={cardX(1) + CW / 2} y={600} size={28} weight={700} color={INSN.addi} anchor="middle">{zh ? "移一條不相干的過來：填滿" : "move an unrelated one in: filled"}</T>
      </Appear>

      {/* 3: ld and addi in the scoreboard */}
      <Appear at={t.three}>
        <g transform={mini(2)}>
          {(["ld", "addi"] as const).map((insn, r) => (
            <g key={insn}>
              <rect x={6} y={76 + r * 116} width={128} height={100} rx={10} fill={INSN[insn]} fillOpacity={0.2} stroke={INSN[insn]} strokeWidth={3} />
              <g opacity={names}><T x={70} y={126 + r * 116} size={32} weight={700} mono color={INSN[insn]} anchor="middle">{insn}</T></g>
            </g>
          ))}
          {ranks.map((c) => (
            <Appear key={c.x} at={c.at}>
              <g opacity={names}><T x={c.x + 58} y={36} size={28} weight={700} color={THEME.textSecondary} anchor="middle">{c.label}</T></g>
              {c.rank.map((n, r) => (
                <g key={r}>
                  <rect x={c.x} y={76 + r * 116} width={116} height={100} rx={10} fill={INSN[r ? "addi" : "ld"]} fillOpacity={0.12} stroke={INSN[r ? "addi" : "ld"]} strokeWidth={3} />
                  <g opacity={names}><T x={c.x + 58} y={126 + r * 116} size={44} weight={700} anchor="middle">{n}</T></g>
                </g>
              ))}
            </Appear>
          ))}
          <Appear at={t.table}>
            <rect x={-8} y={62} width={556} height={244} rx={14} fill="none" stroke={THEME.textPrimary} strokeWidth={5} />
          </Appear>
        </g>
      </Appear>
      <Appear at={t.three} until={t.ask}>
        <T x={cardX(2) + CW / 2} y={600} size={28} weight={700} anchor="middle">{zh ? "數字：發生的先後順序" : "1 = first, 2 = second"}</T>
      </Appear>
      <Appear at={t.table} until={t.ask}>
        <T x={cardX(2) + CW / 2} y={548} size={28} weight={700} anchor="middle">{zh ? "scoreboard 記住每一條的狀態" : "the scoreboard tracks each one"}</T>
      </Appear>

      {/* the question */}
      <Appear at={t.ask + 0.35}>
        <T x={0} y={240} size={28} weight={700}>{zh ? "原本的版本，第一遍：每圈的週期" : "Original version, first pass: cycles per iteration"}</T>
        <line x1={X1 - 10} x2={X1 + ITER.length * P1 + 10} y1={BASE} y2={BASE} stroke={THEME.textMuted} strokeWidth={2} />
        <T x={X1 + ITER.length * P1 + 22} y={BASE + 22} size={24} color={THEME.textMuted}>{zh ? "第幾圈" : "iteration"}</T>
      </Appear>
      <Appear at={t.first}>
        {ITER.map((n, i) => {
          const miss = n % 8 === 0;
          const g = grow(t.first, i);
          const x = X1 + i * P1;
          return (
            <g key={n}>
              <rect x={x + 5} y={BASE - 5 * U * g} width={P1 - 10} height={5 * U * g} rx={3} fill={INSN.ld} fillOpacity={0.75} />
              {miss ? (
                <Appear at={t.extra}>
                  <rect x={x + 5} y={BASE - 20 * U} width={P1 - 10} height={15 * U - 4} rx={3} fill="url(#empty-slot)" stroke={THEME.red} strokeWidth={2.5} />
                  <T x={x + P1 / 2} y={BASE - 20 * U - 22} size={30} weight={700} color={THEME.red} anchor="middle">+15</T>
                </Appear>
              ) : null}
              {miss || n === 4 ? <T x={x + P1 / 2} y={BASE + 22} size={24} color={THEME.textSecondary} anchor="middle">{String(n)}</T> : null}
            </g>
          );
        })}
        <T x={X1 - 18} y={BASE - 5 * U} size={26} weight={700} anchor="end">5</T>
        <Appear at={t.extra}><T x={X1 - 18} y={BASE - 20 * U} size={26} weight={700} anchor="end">20</T></Appear>
      </Appear>
      <Appear at={t.second}>
        <T x={X2} y={240} size={28} weight={700}>{zh ? "第二遍：每圈都是 5" : "Second pass: always 5"}</T>
        <line x1={X2 - 10} x2={X2 + ITER.length * P2 + 10} y1={BASE} y2={BASE} stroke={THEME.textMuted} strokeWidth={2} />
        {ITER.map((n, i) => (
          <rect key={n} x={X2 + i * P2 + 3} y={BASE - 5 * U * grow(t.second, i)} width={P2 - 6} height={5 * U * grow(t.second, i)} rx={3} fill={INSN.ld} fillOpacity={0.4} />
        ))}
        {[0, 4, 12, 20].map((i) => (
          <T key={i} x={X2 + (i + 0.5) * P2} y={BASE + 22} size={24} color={THEME.textSecondary} anchor="middle">{String(ITER[i])}</T>
        ))}
      </Appear>
      <Appear at={t.what}>
        {(zh ? [["", "ld"], ["到底在等什麼？", ""]] : [["What is ", "ld"], ["waiting for?", ""]]).map(([text, insn], i) => (
          <text key={i} x={X1 + 8.5 * P1} y={BASE - 14 * U + i * 46} dominantBaseline="central" textAnchor="middle" xmlSpace="preserve" fontFamily={THEME.fontSans} fontSize={34} fontWeight={700} fill={THEME.textPrimary}>
            {text}
            <tspan fontFamily={THEME.fontMono} fill={INSN.ld}>{insn}</tspan>
          </text>
        ))}
      </Appear>
      <Appear at={t.next}>
        <Box x={0} y={632} w={1808} h={78} color={INSN.ld} strokeWidth={3} />
        <InsnCell x={20} y={644} w={110} h={54} insn="ld" size={30} />
        <Arrow points={[[142, 671], [206, 671]]} color={INSN.ld} width={4} />
        <T x={228} y={671} size={36} weight={700}>{zh ? "下一集　快取、虛擬記憶體與權限" : "Next: Episode 2, Caches, Virtual Memory, and Protection"}</T>
      </Appear>
      <T x={0} y={748} size={22} color={THEME.textSecondary}>
        {zh
          ? "CVA6 是 Eclipse Foundation AISBL 的商標；本影片未經 Eclipse Foundation 或 OpenHW 背書。數據：RTL 模擬"
          : "CVA6 is a trademark of Eclipse Foundation AISBL; this video is not endorsed by the Eclipse Foundation or OpenHW. Data: RTL simulation"}
      </T>
    </Stage>
  );
};
