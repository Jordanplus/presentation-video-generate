import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Source, Span, Stage, T, useAppear, W, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";

const BW = 500;
const bx = (i: number) => i * 654;
const mid = (i: number) => bx(i) + BW / 2;
const BH = 204;

/* the loop after the swap, 64 times */
const LOOP: Insn[] = ["ld", "addi", "add", "bne"];
const CHIP = 108;
const SY = 420;
const groups = [60, 620, 1316]; // left edges of iterations 1, 2 and 64

/* cells: one per cycle, as wide as the period */
const CX = 470;
const CELL = 112;
const NARROW = 90;
const RH = 64;
const ry = (i: number) => 334 + i * 92;

const Cells: React.FC<{ y: number; n: number; w: number; from?: number; color?: string }> = ({ y, n, w, from = 0, color = THEME.cobalt }) => (
  <g>
    {Array.from({ length: n - from }, (_, k) => k + from).map((c) => (
      <g key={c}>
        <rect x={CX + c * w + 3} y={y} width={w - 6} height={RH} rx={8} fill={color} fillOpacity={0.28} stroke={color === THEME.cobalt ? THEME.textSecondary : color} strokeWidth={2.5} />
        <T x={CX + (c + 0.5) * w} y={y + RH / 2} size={28} weight={700} mono anchor="middle">{c + 1}</T>
      </g>
    ))}
  </g>
);

export const Ch01S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    cycles: at("它等於週期數", "the number of cycles times"),
    period: at("乘上一個週期", "times the length"),
    loop: at("用第 1 集的迴圈", "Take the loop"),
    cache: at("資料都在 cache", "With all the data"),
    ld: at("從第一個 ld", "from its first load"),
    n254: at("要 254 個週期", "needs 254 cycles"),
    p1383: at("1,383 ps", "1,383 picoseconds"),
    ps: at("ps 是皮秒", "trillionths of a second"),
    ns: at("整段大約是", "that's about 351"),
    ep1: at("第 1 集我們對調", "In Episode 1 we"),
    fewer: at("減少的是週期數", "cut the number of cycles"),
    ep5: at("這一集要縮短", "This time we want"),
    both: at("兩個數字會互相影響", "the two affect each other"),
    same: at("同一個修改", "The same change"),
    shorter: at("可能讓週期變短", "can shorten the period"),
    more: at("卻讓週期數變多", "and add cycles"),
    measure: at("所以兩邊都要量", "so we have to measure"),
  };
  const lit = [useAppear(t.fewer), useAppear(t.ep5)];
  const measured = useAppear(t.measure);
  const chips = 0.4 + 0.6 * useAppear(t.loop);

  const factor = (i: number, name: string, value: string, sub: React.ReactNode, tv: number, ts: number, on = 0) => (
    <g>
      <Box x={bx(i)} y={0} w={BW} h={BH} color={on > 0 ? THEME.textPrimary : THEME.borderGlow} strokeWidth={2 + 3 * on} />
      <T x={mid(i)} y={42} size={36} weight={700} anchor="middle">{name}</T>
      <Appear at={tv}><T x={mid(i)} y={104} size={54} weight={700} color={i === 0 ? THEME.cyan : THEME.textPrimary} anchor="middle">{value}</T></Appear>
      <Appear at={ts}><T x={mid(i)} y={157} size={24} color={THEME.textSecondary} anchor="middle">{sub}</T></Appear>
    </g>
  );
  const pill = (i: number, label: string) => (
    <g>
      <rect x={mid(i) - 96} y={BH - 20} width={192} height={40} rx={20} fill={THEME.textPrimary} />
      <T x={mid(i)} y={BH} size={24} weight={700} color={THEME.bgDeep} anchor="middle">{label}</T>
    </g>
  );
  const row = (i: number, a: string, b: string) => (
    <>
      <T x={0} y={ry(i) + 17} size={28} weight={700}>{a}</T>
      <T x={0} y={ry(i) + 51} size={24} color={THEME.textSecondary}>{b}</T>
    </>
  );

  return (
    <Stage scene={scene}>
      {/* the formula */}
      {factor(0, zh ? "執行時間" : "Execution time", "≈ 351 ns", zh ? "換算：254 × 1,383 ps" : "calculated: 254 × 1,383 ps", t.ns, t.ns + 0.6)}
      <Appear at={t.cycles}>
        <T x={577} y={100} size={64} weight={700} anchor="middle">=</T>
        {factor(1, zh ? "週期數" : "Cycles", "254", zh ? <>第一個 <Code>ld</Code> 到最後一個 <Code>bne</Code></> : <>first <Code>ld</Code> to last <Code>bne</Code></>, t.n254, t.n254, Math.max(lit[0] * (1 - lit[1]), measured))}
      </Appear>
      <Appear at={t.period}>
        <T x={1231} y={100} size={64} weight={700} anchor="middle">×</T>
        {factor(2, zh ? "一個週期的長度" : "Clock period", "1,383 ps", zh ? "1 ps（皮秒）＝一兆分之一秒" : "1 ps = one trillionth of a second", t.p1383, t.ps, Math.max(lit[1], measured))}
      </Appear>
      <Appear at={t.fewer}>{pill(1, zh ? "第 1 集" : "Episode 1")}</Appear>
      <Appear at={t.ep5}>{pill(2, zh ? "這一集" : "this episode")}</Appear>
      <Appear at={t.both}>
        <Arrow points={[[1231, 262], [mid(1), 262], [mid(1), 228]]} color={THEME.amber} width={4} />
        <Arrow points={[[1231, 262], [mid(2), 262], [mid(2), 228]]} color={THEME.amber} width={4} />
      </Appear>
      <Appear at={t.both} until={t.measure}>
        <T x={1231} y={236} size={28} weight={700} color={THEME.amber} anchor="middle">{zh ? "互相影響" : "each affects the other"}</T>
      </Appear>
      <Appear at={t.measure + 0.35}>
        <T x={1231} y={236} size={28} weight={700} color={THEME.amber} anchor="middle">{zh ? "兩邊都要量" : "measure both"}</T>
      </Appear>

      {/* the loop of episode 1 */}
      <Appear at={-1} until={t.ep1 - 0.35}>
        <g opacity={chips}>
          {groups.map((gx, g) => (
            <g key={gx}>
              {LOOP.map((n, i) => <InsnCell key={n} x={gx + i * CHIP} y={SY} w={CHIP - 8} h={76} insn={n} size={30} />)}
              <T x={gx + 2 * CHIP - 4} y={SY - 30} size={26} color={THEME.textSecondary} anchor="middle">{zh ? `第 ${[1, 2, 64][g]} 圈` : `iteration ${[1, 2, 64][g]}`}</T>
            </g>
          ))}
          <T x={1184} y={SY + 38} size={48} weight={700} color={THEME.textMuted} anchor="middle">…</T>
        </g>
      </Appear>
      <Appear at={t.loop} until={t.ep1 - 0.35}>
        <T x={60} y={326} size={32} weight={700}>{zh ? "陣列加總：對調後的版本" : "The array sum: the swapped version"}</T>
      </Appear>
      <Appear at={t.cache} until={t.ep1 - 0.35}>
        <T x={W - 60} y={326} size={28} color={INSN.ld} weight={600} anchor="end">{zh ? "第 2 遍：資料都在 cache 裡" : "second pass: all the data is in the cache"}</T>
      </Appear>
      <Appear at={t.ld} until={t.ep1 - 0.35}>
        <Span x1={60} x2={W - 60 - 8} y={SY + 92} label="" />
      </Appear>
      <Appear at={Math.max(t.ld, t.n254)} until={t.ep1 - 0.35}>
        <T x={W / 2 - 4} y={SY + 134} size={32} weight={700} anchor="middle">{zh ? "254 個週期" : "254 cycles"}</T>
      </Appear>
      <Appear at={t.ns} until={t.ep1 - 0.35}>
        <T x={W / 2} y={SY + 200} size={36} weight={700} color={THEME.cyan} anchor="middle">{zh ? "254 × 1,383 ps ≈ 351 奈秒" : "254 × 1,383 ps ≈ 351 nanoseconds"}</T>
      </Appear>

      {/* two ways to be faster, and the catch */}
      <Appear at={t.ep1}>
        {row(0, zh ? "原本" : "Original", zh ? "兩圈" : "two iterations")}
        <Cells y={ry(0)} n={10} w={CELL} />
      </Appear>
      <Appear at={t.fewer}>
        {row(1, zh ? "第 1 集：對調" : "Episode 1: swapped", zh ? "週期數變少" : "fewer cycles")}
        <Cells y={ry(1)} n={8} w={CELL} />
      </Appear>
      <Appear at={t.ep5 + 0.6}>
        {row(2, zh ? "這一集想要的" : "This episode's goal", zh ? "週期變短" : "a shorter period")}
        <Cells y={ry(2)} n={8} w={NARROW} />
      </Appear>
      <Appear at={t.same}>
        {row(3, zh ? "可能的結果" : "What may happen", zh ? "週期變短，週期數變多" : "shorter period, more cycles")}
        <Appear at={t.shorter}><Cells y={ry(3)} n={8} w={NARROW} /></Appear>
      </Appear>
      <Appear at={t.more}>
        <Cells y={ry(3)} n={10} from={8} w={NARROW} color={THEME.amber} />
        <T x={CX + 10 * NARROW + 30} y={ry(3) + RH / 2} size={30} weight={700} color={THEME.amber}>{zh ? "變快，還是變慢？" : "faster or slower?"}</T>
      </Appear>
      <Appear at={t.ep1}>
        <T x={0} y={710} size={24} color={THEME.textMuted}>{zh ? "一格＝一個週期，格子的寬度＝週期的長度" : "one cell = one cycle; its width = the clock period"}</T>
      </Appear>
      <Appear at={t.ep5 + 0.6}>
        <T x={W} y={710} size={24} color={THEME.textMuted} anchor="end">{zh ? "格子較窄的列是示意" : "the narrower cells are a sketch"}</T>
      </Appear>
      <Appear at={t.n254}><Source>{zh ? "254：RTL 模擬，兩條指令 commit 相隔的週期。1,383 ps：core complex，典型條件（tt），合成後的估計" : "254: RTL simulation, cycles between the two commits. 1,383 ps: core complex, typical corner (tt), estimated after synthesis"}</Source></Appear>
    </Stage>
  );
};
