import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, Source, Span, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "./ch04_s02";

/* Left: the table. Entry 35 is the one of the bne of the swapped loop: bits 6 to 1 of 0x100000746 (bht.sv:64-67). */
const TX = 104;
const VALID = 176;
const COUNT = 270;
const RY = 212;
const PITCH = 74;
const RH = 66;
const ROWS = ["0", "1", "…", "35", "…", "62", "63"];
const HIT = 3;
const rowMid = (i: number) => RY + i * PITCH + RH / 2;

/* Right: the four values of the counter. */
const R = 56;
const CY = 218;
const cx = (v: number) => 794 + v * 296;
const colour = (v: number) => (v >= 2 ? INSN.bne : THEME.textMuted);

const curve = (a: [number, number], c: [number, number], b: [number, number]): Array<[number, number]> =>
  Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    const f = (k: 0 | 1) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * c[k] + t * t * b[k];
    return [f(0), f(1)];
  });
/** From value v up to v + 1, above the circles; from v down to v - 1, below them. */
const up = (v: number) => curve([cx(v) + 38, CY - 46], [cx(v) + 148, CY - 112], [cx(v + 1) - 38, CY - 46]);
const down = (v: number) => curve([cx(v) - 38, CY + 46], [cx(v) - 148, CY + 112], [cx(v - 1) + 38, CY + 46]);

/* Below: one bit against two bits, at the end of the loop and when it is entered again. */
const GX = 620;
const COL = [876, 1366];
const CW = 442;
const GY = [494, 616];
const GH = 108;

const Value: React.FC<{ x: number; y: number; v: number; on: boolean; r?: number; size?: number }> = ({ x, y, v, on, r = R, size = 48 }) => {
  const c = on ? INSN.bne : THEME.textMuted;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={THEME.bgCardSolid} />
      <circle cx={x} cy={y} r={r} fill={c} fillOpacity={0.2} stroke={c} strokeWidth={3} />
      <T x={x} y={y} size={size} weight={700} mono anchor="middle">
        {v}
      </T>
    </g>
  );
};

export const Ch04S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const entries = at("有 64 格", "sixty-four entries");
  const select = at("用分支指令的位址", "the branch's address selects");
  const counter = at("2 位元的計數器", "a two-bit counter");
  const plus = at("跳了一次就加 1", "Each time the branch is taken");
  const minus = at("沒跳就減 1", "Each time it isn't");
  const stop = at("到頂或到底就停住", "It stops at either end");
  const yes = at("值是 2 或 3", "Two or three means");
  const no = at("0 或 1，就猜不跳", "zero or one means");
  const why = at("為什麼不只用一個位元", "Why not a single bit");
  const last = at("因為迴圈的最後一圈", "Because the last iteration");
  const flips = at("馬上就改變主意", "A single bit would change its mind");
  const next = at("下次再進迴圈", "guess wrong the next time");
  const two = at("有兩個位元", "With two bits");
  const three = at("計到 3 之後", "once the counter reaches three");
  const twice = at("要連續兩次沒跳", "it takes two not-takens");
  const hit = useAppear(select);
  const marker = useAppear(three);

  const taken = zh ? "猜會跳" : "guess: taken";
  const notTaken = zh ? "猜不跳" : "guess: not taken";
  const Guess: React.FC<{ col: number; row: number; v: number; go: boolean; ok: boolean }> = ({ col, row, v, go, ok }) => (
    <g>
      <Box x={COL[col]} y={GY[row]} w={CW} h={GH} color={ok ? THEME.borderEmerald : THEME.red} fill={ok ? THEME.bgCardSolid : "#2A1420"} strokeWidth={2.5} />
      <Value x={COL[col] + 58} y={GY[row] + GH / 2} v={v} on={go} r={34} size={34} />
      <T x={COL[col] + 112} y={GY[row] + GH / 2} size={zh ? 30 : 28} weight={700} color={go ? INSN.bne : THEME.textMuted}>
        {go ? taken : notTaken}
      </T>
      <Mark x={COL[col] + CW - 46} y={GY[row] + GH / 2} ok={ok} scale={0.8} />
    </g>
  );

  return (
    <Stage scene={scene}>
      {/* the address picks an entry */}
      <T x={40} y={16} size={26} color={THEME.textMuted}>
        {zh ? "bne 的位址" : "address of bne"}
      </T>
      <T x={40} y={60} size={38} weight={700} mono color={INSN.bne}>
        0x100000746
      </T>
      <Appear at={select}>
        <T x={40} y={108} size={26} color={THEME.textSecondary}>
          {zh ? "取 bit 6 到 bit 1：100011 = 35" : "bits 6 to 1: 100011 = 35"}
        </T>
        <Arrow points={[[34, 60], [12, 60], [12, rowMid(HIT)], [48, rowMid(HIT)]]} color={INSN.bne} width={4} />
      </Appear>

      <T x={TX + VALID / 2} y={184} size={24} color={THEME.textMuted} anchor="middle">
        {zh ? "有紀錄？" : "has history?"}
      </T>
      <T x={TX + VALID + 10 + COUNT / 2} y={184} size={24} color={THEME.textMuted} anchor="middle">
        {zh ? "計數器" : "counter"}
      </T>
      {ROWS.map((r, i) => (
        <g key={i}>
          {r === "…" ? null : (
            <T x={74} y={rowMid(i)} size={30} weight={i === HIT ? 700 : 500} mono color={i === HIT && hit > 0 ? INSN.bne : THEME.textSecondary} anchor="middle">
              {r}
            </T>
          )}
          {[
            [TX, VALID],
            [TX + VALID + 10, COUNT],
          ].map(([x, w]) => (
            <g key={x}>
              {r === "…" ? (
                // the lower gap takes the number of entries once it is named
                <Appear at={-1} until={i === 4 ? entries : undefined}>
                  <T x={x + w / 2} y={rowMid(i)} size={36} weight={700} color={THEME.textMuted} anchor="middle">
                    …
                  </T>
                </Appear>
              ) : (
                <rect x={x} y={RY + i * PITCH} width={w} height={RH} rx={8} fill={THEME.bgCardSolid} stroke={THEME.borderSubtle} strokeWidth={2} />
              )}
              {i === HIT ? <rect x={x} y={RY + i * PITCH} width={w} height={RH} rx={8} fill={INSN.bne} fillOpacity={0.2 * hit} stroke={INSN.bne} strokeOpacity={hit} strokeWidth={3} /> : null}
            </g>
          ))}
        </g>
      ))}
      <Appear at={entries}>
        <T x={TX + (VALID + 10 + COUNT) / 2} y={rowMid(4)} size={32} weight={700} anchor="middle">
          {zh ? "共 64 格" : "64 entries"}
        </T>
      </Appear>
      <Appear at={three}>
        <T x={TX + VALID / 2} y={rowMid(HIT)} size={30} weight={700} color={INSN.bne} anchor="middle">
          {zh ? "有" : "yes"}
        </T>
      </Appear>
      <Appear at={counter} until={three - 0.35}>
        <T x={TX + VALID + 10 + COUNT / 2} y={rowMid(HIT)} size={30} weight={700} color={INSN.bne} anchor="middle">
          {zh ? "2 位元：0 到 3" : "2 bits: 0 to 3"}
        </T>
      </Appear>
      <Appear at={three}>
        <T x={TX + VALID + 10 + COUNT / 2} y={rowMid(HIT)} size={38} weight={700} color={INSN.bne} mono anchor="middle">
          3
        </T>
      </Appear>

      {/* the counter */}
      <T x={GX} y={24} size={36} weight={700}>
        {zh ? "Branch History Table，分支歷史表" : "Branch History Table"}
      </T>
      <Appear at={counter}>
        <T x={GX} y={66} size={26} color={THEME.textSecondary}>
          {zh ? "每一格裡有一個 2 位元計數器" : "a two-bit counter in each entry"}
        </T>
        {[0, 1, 2, 3].map((v) => (
          <Value key={v} x={cx(v)} y={CY} v={v} on={false} />
        ))}
      </Appear>
      <Appear at={plus}>
        {[0, 1, 2].map((v) => (
          <g key={v}>
            <Arrow points={up(v)} color={THEME.textSecondary} width={4} />
            <T x={cx(v) + 148} y={CY - 106} size={26} weight={600} color={THEME.textSecondary} anchor="middle">
              {zh ? "有跳 +1" : "taken +1"}
            </T>
          </g>
        ))}
      </Appear>
      <Appear at={minus}>
        {[1, 2, 3].map((v) => (
          <Arrow key={v} points={down(v)} color={THEME.textSecondary} width={4} />
        ))}
        <T x={cx(0) + 148} y={CY + 106} size={26} weight={600} color={THEME.textSecondary} anchor="middle">
          {zh ? "沒跳 −1" : "not taken −1"}
        </T>
      </Appear>
      <Appear at={minus} until={twice - 0.35}>
        {[2, 3].map((v) => (
          <T key={v} x={cx(v) - 148} y={CY + 106} size={26} weight={600} color={THEME.textSecondary} anchor="middle">
            {zh ? "沒跳 −1" : "not taken −1"}
          </T>
        ))}
      </Appear>
      <Appear at={stop}>
        <Arrow points={[...curve([cx(0) - 40, CY + 42], [cx(0) - 122, CY + 50], [cx(0) - 114, CY]), ...curve([cx(0) - 114, CY], [cx(0) - 122, CY - 50], [cx(0) - 42, CY - 40])]} color={THEME.textSecondary} width={4} />
        <Arrow points={[...curve([cx(3) + 40, CY - 42], [cx(3) + 122, CY - 50], [cx(3) + 114, CY]), ...curve([cx(3) + 114, CY], [cx(3) + 122, CY + 50], [cx(3) + 42, CY + 40])]} color={THEME.textSecondary} width={4} />
      </Appear>
      <Appear at={yes}>
        {[2, 3].map((v) => (
          <Value key={v} x={cx(v)} y={CY} v={v} on />
        ))}
        <Span x1={cx(2) - R} x2={cx(3) + R} y={CY + 136} label={zh ? "猜會跳" : "predict taken"} color={colour(2)} />
      </Appear>
      <Appear at={no}>
        <Span x1={cx(0) - R} x2={cx(1) + R} y={CY + 136} label={zh ? "猜不跳" : "predict not taken"} color={colour(0)} />
      </Appear>
      <Appear at={twice}>
        {[3, 2].map((v, i) => (
          <g key={v}>
            <Arrow points={down(v)} color={THEME.textPrimary} width={7} />
            <T x={cx(v) - 148} y={CY + 106} size={26} weight={700} anchor="middle">
              {zh ? `第 ${i + 1} 次沒跳` : i === 0 ? "1st not taken" : "2nd not taken"}
            </T>
          </g>
        ))}
      </Appear>
      <circle cx={cx(3)} cy={CY} r={R} fill="none" stroke={THEME.textPrimary} strokeWidth={6} opacity={marker} />

      {/* why two bits */}
      {(zh ? ["迴圈最後一圈：沒跳", "再進迴圈，第 1 圈：有跳"] : ["last iteration: not taken", "loop entered again: taken"]).map((h, i) => (
        <Appear key={h} at={i ? flips : last}>
          <T x={COL[i] + CW / 2} y={466} size={26} weight={600} color={THEME.textSecondary} anchor="middle">
            {h}
          </T>
        </Appear>
      ))}
      <Appear at={why}>
        <T x={GX} y={GY[0] + GH / 2} size={30} weight={700}>
          {zh ? "只有 1 位元" : "a single bit"}
        </T>
      </Appear>
      <Appear at={last + 0.6}>
        <Guess col={0} row={0} v={1} go ok={false} />
      </Appear>
      <Appear at={flips}>
        <Arrow points={[[COL[0] + CW - 4, GY[0] + GH / 2], [COL[1] - 2, GY[0] + GH / 2]]} />
        <Value x={COL[1] + 58} y={GY[0] + GH / 2} v={0} on={false} r={34} size={34} />
      </Appear>
      <Appear at={next}>
        <Guess col={1} row={0} v={0} go={false} ok={false} />
      </Appear>
      <Appear at={two}>
        <T x={GX} y={GY[1] + GH / 2} size={30} weight={700} color={INSN.bne}>
          {zh ? "2 位元" : "two bits"}
        </T>
      </Appear>
      <Appear at={three}>
        <Guess col={0} row={1} v={3} go ok={false} />
      </Appear>
      <Appear at={twice}>
        <Arrow points={[[COL[0] + CW - 4, GY[1] + GH / 2], [COL[1] - 2, GY[1] + GH / 2]]} />
        <Guess col={1} row={1} v={2} go ok />
      </Appear>
      <Source>{zh ? "bht.sv:64-100；位址取自對調後的迴圈" : "bht.sv:64-100; the address is that of the swapped loop"}</Source>
    </Stage>
  );
};
