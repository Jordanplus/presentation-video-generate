import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Source, Stage, T, useAppear, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/* sum_a, cycles per iteration, iterations 1 to 24 (output/demo/loop_cycles.txt): the charts that closed episode 1. */
const ITER = Array.from({ length: 24 }, (_, i) => i + 1);
const BASE = 568;
const U = 17; // height of one cycle
const X1 = 60;
const P1 = 45;
const X2 = 1236;
const P2 = 23;
const TICKS = [1, 8, 16, 24];
const LOOP: Insn[] = ["ld", "add", "addi", "bne"];

/** The bars of 5 cycles, one after the other from `from` on. */
const Bars: React.FC<{ x: number; pitch: number; from: number; opacity: number }> = ({ x, pitch, from, opacity }) => {
  const sec = useCurrentFrame() / useVideoConfig().fps;
  return (
    <g>
      {ITER.map((n, i) => {
        const h = 5 * U * interpolate(sec, [from + i * 0.07, from + i * 0.07 + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return <rect key={n} x={x + i * pitch + pitch / 10} y={BASE - h} width={pitch * 0.8} height={h} rx={3} fill={INSN.ld} fillOpacity={opacity} />;
      })}
    </g>
  );
};

const Axis: React.FC<{ x: number; pitch: number }> = ({ x, pitch }) => (
  <g>
    <line x1={x - 10} x2={x + 24 * pitch + 10} y1={BASE} y2={BASE} stroke={THEME.textMuted} strokeWidth={2} />
    {TICKS.map((n) => (
      <T key={n} x={x + (n - 0.5) * pitch} y={BASE + 22} size={24} color={THEME.textSecondary} anchor="middle">{String(n)}</T>
    ))}
  </g>
);

export const Ch01S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    array: at("把 64 個數字加起來", "we added up 64 numbers"),
    orig: at("還沒對調的原本版本", "the original version"),
    five: at("正常的一圈", "A normal iteration"),
    first: at("但是第一次跑", "But on the first run"),
    twenty: at("變成 20 個週期", "in every eight takes 20"),
    extra: at("多了 15 個週期", "which is 15 cycles more"),
    again: at("可是同一個迴圈馬上", "run the same loop again"),
    gone: at("這些多出來的週期全部", "those extra cycles are gone"),
    same: at("指令一條都沒改", "Not one instruction"),
    answer: at("答案也一樣", "the answer is the same"),
    ask: at("處理器在做什麼", "what is the processor doing"),
    why: at("為什麼第二遍就不用", "why does the second pass"),
    follow: at("我們跟著那條 ld", "we follow that one load"),
  };
  const grow = interpolate(sec, [t.twenty, t.twenty + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cells = useAppear(t.array);
  const answer = useAppear(t.answer);

  return (
    <Stage scene={scene}>
      {/* the loop and the array of episode 1 */}
      {LOOP.map((insn, i) => (
        <InsnCell key={insn} x={i * 136} y={0} w={124} h={62} insn={insn} />
      ))}
      <Arrow points={[[538, 31], [572, 31], [572, 82], [62, 82], [62, 66]]} color={INSN.bne} width={4} />
      <g opacity={0.35 + 0.65 * cells}>
        {["1", "2", "3", "…", "64"].map((v, i) => (
          <g key={v}>
            <rect x={660 + i * 72} y={0} width={72} height={62} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
            <T x={696 + i * 72} y={v === "…" ? 27 : 31} size={30} weight={700} mono={v !== "…"} anchor="middle">{v}</T>
          </g>
        ))}
        <T x={1044} y={31} size={30} weight={700}>{zh ? "64 個數字：跑 64 圈" : "64 numbers: 64 iterations"}</T>
      </g>

      {/* first pass */}
      <Axis x={X1} pitch={P1} />
      <T x={X1 + 11.5 * P1} y={BASE + 22} size={24} color={THEME.textMuted} anchor="middle">{zh ? "第幾圈" : "iteration"}</T>
      <Appear at={t.orig}>
        <T x={0} y={140} size={30} weight={700}>{zh ? "原本的版本，第一遍：每圈的週期" : "Original version, first pass: cycles per iteration"}</T>
      </Appear>
      <Bars x={X1} pitch={P1} from={t.five} opacity={0.75} />
      <Appear at={t.five}>
        <T x={X1 - 18} y={BASE - 5 * U} size={26} weight={700} anchor="end">5</T>
      </Appear>
      <Appear at={t.first}>
        <rect x={X1 + 2 * P1 + 4.5} y={BASE - 10 * U} width={P1 - 9} height={5 * U - 4} rx={3} fill="none" stroke={THEME.textMuted} strokeWidth={2.5} strokeDasharray="6 5" />
        <T x={X1 + 0.1 * P1} y={BASE - 10 * U - 58} size={24} color={THEME.textMuted}>{zh ? "分支猜錯：+5" : "mispredict: +5"}</T>
        <T x={X1 + 0.1 * P1} y={BASE - 10 * U - 26} size={24} color={THEME.textMuted}>{zh ? "第 1 集講過" : "see Episode 1"}</T>
      </Appear>
      <Appear at={t.twenty}>
        {[8, 16, 24].map((n) => (
          <rect key={n} x={X1 + (n - 1) * P1 + 4.5} y={BASE - 5 * U - 15 * U * grow} width={P1 - 9} height={Math.max(0, 15 * U * grow - 4)} rx={3} fill="url(#empty-slot)" stroke={THEME.red} strokeWidth={2.5} />
        ))}
        <T x={X1 - 18} y={BASE - 20 * U} size={26} weight={700} anchor="end">20</T>
      </Appear>
      <Appear at={t.extra}>
        {[8, 16, 24].map((n) => (
          <T key={n} x={X1 + (n - 0.5) * P1} y={BASE - 20 * U - 24} size={30} weight={700} color={THEME.red} anchor="middle">+15</T>
        ))}
      </Appear>

      {/* second pass */}
      <Appear at={t.again}>
        <T x={X2 - 10} y={140} size={30} weight={700}>{zh ? "第二遍：每圈都是 5" : "Second pass: always 5"}</T>
        <Axis x={X2} pitch={P2} />
      </Appear>
      <Bars x={X2} pitch={P2} from={t.again} opacity={0.75} />
      <Appear at={t.gone}>
        {[8, 16, 24].map((n) => (
          <rect key={n} x={X2 + (n - 1) * P2 + 2} y={BASE - 20 * U} width={P2 - 4} height={15 * U - 4} rx={3} fill="none" stroke={THEME.textMuted} strokeWidth={2} strokeDasharray="6 6" />
        ))}
      </Appear>
      <Appear at={t.same}>
        <T x={X2 - 10} y={182} size={26} color={THEME.textSecondary}>
          {zh ? "指令相同" : "same instructions"}
          <tspan opacity={answer}>{zh ? "，答案相同" : ", same answer"}</tspan>
        </T>
      </Appear>

      <Appear at={t.ask}>
        {(zh ? ["這 15 個週期", "在做什麼？"] : ["What happens in", "these 15 cycles?"]).map((l, i) => (
          <T key={l} x={X1 + 11.5 * P1} y={BASE - 14 * U + i * 46} size={zh ? 36 : 34} weight={700} anchor="middle">{l}</T>
        ))}
      </Appear>
      <Appear at={t.why}>
        {(zh ? ["為什麼", "不用？"] : ["Why", "not here?"]).map((l, i) => (
          <T key={l} x={X2 + 11.5 * P2} y={BASE - 14 * U + i * 42} size={30} weight={700} anchor="middle">{l}</T>
        ))}
      </Appear>
      <Appear at={t.follow}>
        <Box x={0} y={630} w={1808} h={78} color={INSN.ld} strokeWidth={3} />
        <InsnCell x={20} y={642} w={110} h={54} insn="ld" size={30} />
        <Arrow points={[[142, 669], [206, 669]]} color={INSN.ld} width={4} />
        <T x={228} y={669} size={36} weight={700}>{zh ? "這一集　走進記憶體系統，把答案找出來" : "This episode: into the memory system, to find the answer"}</T>
      </Appear>
      <Source>{zh ? "RTL 模擬。這裡只畫前 24 圈" : "RTL simulation; only the first 24 iterations are drawn"}</Source>
    </Stage>
  );
};
