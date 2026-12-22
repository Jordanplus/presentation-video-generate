import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, CodeCard, cueAt, INSN, Source, Span, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";
import { HIT } from "./ch01_s03";

/* sum_a pass by pass, in cycles from the commit of the first ld to that of the last bne (research/demo-results.md):
 * iterations of 5 cycles, 10 for iteration 3, 20 for iterations 8, 16 ... 56, and 3 cycles of iteration 64. */
const S = 3.5;
const X0 = 256;
const x = (c: number) => X0 + c * S;
const PASS1 = 428;
const PASS2 = 318;
type Seg = { from: number; len: number; kind: "work" | "miss" | "mispredict" };
const SEGS: Seg[] = [];
let clock = 0;
const push = (len: number, kind: Seg["kind"]) => {
  const last = SEGS[SEGS.length - 1];
  if (last?.kind === "work" && kind === "work") last.len += len;
  else SEGS.push({ from: clock, len, kind });
  clock += len;
};
for (let i = 1; i <= 64; i++) {
  push(i === 64 ? 3 : 5, "work");
  if (i === 3) push(5, "mispredict");
  if (i % 8 === 0 && i < 64) push(15, "miss");
}
const MISSES = SEGS.filter((s) => s.kind === "miss");
const WRONG = SEGS.filter((s) => s.kind === "mispredict")[0];

const Y1 = 306;
const Y2 = 452;
const BH = 72;

export const Ch02S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    size: at("整個陣列只有 512 byte", "The whole array is only"),
    stay: at("第一遍跑完", "when the first pass ends"),
    none: at("所以第二遍一次 miss", "the second pass never misses"),
    from: at("從第 1 個 ld 提交", "Counting from the commit"),
    p1: at("第一遍花 428", "pass one takes 428"),
    p2: at("第二遍 318 個", "pass two takes 318"),
    diff: at("相差 110", "a difference of 110"),
    seven: at("這段時間裡有 7 次", "That window contains seven"),
    each: at("每次多 15 個週期", "at 15 extra cycles each"),
    sum: at("一共 105", "which makes 105"),
    plus: at("再加上上一集", "Add the 5 cycles"),
    five: at("多 5 個週期", "Add the 5 cycles"),
    exact: at("剛好就是 110", "we get exactly 110"),
    first: at("那第 1 個 ld", "What about the first load"),
    before: at("它發生在開始計時之前", "It happened before"),
  };
  const ease = (from: number, d: number) => interpolate(sec, [from, from + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  // From pass 1 down into the gap between the bars, along it, then down into the difference: no number is crossed.
  const fly = (from: number, x1: number, x2: number) => {
    const [a, b, c] = [ease(from, 0.3), ease(from + 0.3, 0.8), ease(from + 1.1, 0.3)];
    return a > 0 ? { x: x1 + (x2 - x1) * b, y: Y1 + (BH + 1) * a + (Y2 - Y1 - BH - 1) * c } : null;
  };
  const g1 = ease(t.p1, 1.2) * PASS1;
  const g2 = ease(t.p2, 1.0) * PASS2;
  const marked = useAppear(t.seven);
  const wrongAt = t.five;
  const wrong = useAppear(wrongAt);

  const extra = (px: number, py: number, w: number, miss: boolean, opacity = 1) => (
    <g opacity={opacity}>
      <rect x={px + 1.5} y={py} width={w - 3} height={BH} rx={3} fill={THEME.bgDeep} />
      <rect x={px + 1.5} y={py} width={w - 3} height={BH} rx={3} fill={miss ? "url(#empty-slot)" : THEME.textMuted} fillOpacity={miss ? 1 : 0.5} stroke={miss ? THEME.red : THEME.textSecondary} strokeWidth={2.5} />
    </g>
  );

  return (
    <Stage scene={scene}>
      {/* what the first pass leaves behind */}
      <T x={0} y={18} size={30} weight={700}>{zh ? "D-cache 裡的陣列" : "The array in the D-cache"}</T>
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <rect x={i * 136} y={52} width={124} height={66} rx={8} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2} strokeDasharray="8 7" />
          <Appear at={t.size + i * 0.12}>
            <rect x={i * 136} y={52} width={124} height={66} rx={8} fill={THEME.bgCardSolid} />
            <rect x={i * 136} y={52} width={124} height={66} rx={8} fill={HIT} fillOpacity={0.26} stroke={HIT} strokeWidth={2.5} />
            <T x={i * 136 + 62} y={85} size={26} weight={700} mono anchor="middle">{`${i * 8 + 1}–${i * 8 + 8}`}</T>
          </Appear>
        </g>
      ))}
      <Appear at={t.size}>
        <T x={1076} y={18} size={28} weight={700} color={THEME.textSecondary} anchor="end">{zh ? "8 條 line = 512 byte" : "8 lines = 512 bytes"}</T>
      </Appear>
      <Appear at={t.stay}>
        <T x={0} y={150} size={28} weight={700} color={HIT}>{zh ? "第一遍跑完，8 條都還在" : "after pass 1, all eight are still there"}</T>
      </Appear>
      <Appear at={t.none}>
        <CodeCard x={1148} y={16} w={660} title={zh ? "硬體計數器：第二遍的 D-cache miss" : "hardware counter: D-cache misses, pass 2"} lines={["RESULT a_pass2_events 0"]} size={28} />
      </Appear>

      {/* the two passes on one scale */}
      {[{ y: Y1, n: 1 }, { y: Y2, n: 2 }].map(({ y, n }) => (
        <g key={n}>
          <T x={0} y={y + BH / 2} size={32} weight={700}>{zh ? `第${n === 1 ? "一" : "二"}遍` : `Pass ${n}`}</T>
          <line x1={X0} x2={x(PASS1)} y1={y + BH / 2} y2={y + BH / 2} stroke={THEME.textMuted} strokeOpacity={0.4} strokeWidth={2} strokeDasharray="4 8" />
        </g>
      ))}
      <line x1={X0} x2={X0} y1={Y1 - 24} y2={Y2 + BH + 14} stroke={THEME.textMuted} strokeWidth={3} />
      <Appear at={t.from}>
        <T x={0} y={Y1 - 44} size={24} weight={600} color={THEME.textSecondary}>{zh ? <>第 1 個 <Code>ld</Code> 提交：開始計時</> : <>first <Code>ld</Code> commits: start</>}</T>
      </Appear>
      <clipPath id="ep02-pass1"><rect x={X0} y={Y1 - 4} width={g1 * S} height={BH + 8} /></clipPath>
      <g clipPath="url(#ep02-pass1)">
        <rect x={X0} y={Y1} width={PASS1 * S} height={BH} fill={INSN.ld} fillOpacity={0.62} />
        {MISSES.map((s) => <g key={s.from}>{extra(x(s.from), Y1, 15 * S, true, marked)}</g>)}
        {extra(x(WRONG.from), Y1, 5 * S, false, wrong)}
      </g>
      <rect x={X0} y={Y2} width={g2 * S} height={BH} fill={INSN.ld} fillOpacity={0.62} />
      <Appear at={t.p1 + 1.1}>
        <T x={x(PASS1) - 14} y={Y1 + BH / 2} size={40} weight={700} anchor="end">428</T>
      </Appear>
      <Appear at={t.p2 + 0.95}>
        <T x={x(PASS2) - 14} y={Y2 + BH / 2} size={40} weight={700} anchor="end">318</T>
      </Appear>
      <Appear at={t.diff}>
        <Span x1={x(PASS2) + 2} x2={x(PASS1)} y={Y2 + BH + 12} label={zh ? "相差 110 週期" : "110 fewer cycles"} />
      </Appear>
      <Appear at={t.each}>
        {MISSES.map((s) => (
          <T key={s.from} x={x(s.from + 7.5)} y={Y1 - 22} size={26} weight={700} color={THEME.red} anchor="middle">+15</T>
        ))}
      </Appear>
      <Appear at={t.five}>
        <T x={x(WRONG.from + 2.5)} y={Y1 - 22} size={26} weight={700} color={THEME.textSecondary} anchor="middle">+5</T>
      </Appear>

      {/* the extra cycles of pass 1 fill the difference */}
      {MISSES.map((s, i) => {
        const at = fly(t.each + 0.4 + (MISSES.length - 1 - i) * 0.12, x(s.from), x(PASS2 + i * 15));
        return at ? <g key={s.from}>{extra(at.x, at.y, 15 * S, true)}</g> : null;
      })}
      {(() => {
        const at = fly(t.five + 0.5, x(WRONG.from), x(PASS2 + 105));
        return at ? extra(at.x, at.y, 5 * S, false) : null;
      })()}

      <Appear at={t.sum}>
        <T x={X0} y={668} size={40} weight={700}>7 × 15 = 105</T>
        <T x={X0} y={716} size={26} color={THEME.textSecondary} weight={600}>{zh ? "7 次 miss" : "7 misses"}</T>
      </Appear>
      <Appear at={t.plus + (zh ? 0 : 0.3)}>
        <T x={X0 + 330} y={668} size={40} weight={700}>+ 5</T>
        <T x={X0 + 330} y={716} size={26} color={THEME.textSecondary} weight={600}>{zh ? "1 次分支預測錯誤" : "1 branch mispredict"}</T>
      </Appear>
      <Appear at={t.exact}>
        <T x={X0 + 640} y={668} size={56} weight={700}>= 110</T>
      </Appear>

      {/* the miss that is not in the count */}
      <Appear at={t.first}>
        <g opacity={0.6}>{extra(X0 - 15 * S - 3, Y1, 15 * S, true)}</g>
      </Appear>
      <Appear at={t.before}>
        <Arrow points={[[X0 - 28, Y1 + BH + 50], [X0 - 28, Y1 + BH + 8]]} color={THEME.textSecondary} />
        <T x={X0 - 46} y={Y1 + BH + 24} size={24} weight={600} color={THEME.textSecondary} anchor="end">{zh ? <>第 1 個 <Code>ld</Code> 的 miss</> : <>first <Code>ld</Code>’s miss</>}</T>
        <T x={X0 - 46} y={Y1 + BH + 56} size={24} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "在計時之前" : "before the start"}</T>
      </Appear>
      <Source>{zh ? "RTL 模擬，原本的版本；長度依週期比例" : "RTL simulation, original version; lengths to scale"}</Source>
    </Stage>
  );
};
