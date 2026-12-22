import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, InsnCell, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";

/* output/demo/compare/result.txt, lines 2, 3, 8 and 11. */
const RESULT = [' "status": "match",', ' "compared": 1365,', ' "value_skips": 16,', ' "csr_writes_unchecked": 4,'];
const CARD_W = 600;
const RY = [84, 186, 288, 566];
const RH = 76;
const RX = 690;
const RW = W - RX;
const HI = [THEME.emerald, THEME.emerald, THEME.amber, THEME.amber];

/* The counters after the first run of the loop, one read each (rvfi.trace and console.log at 0x1000007a8 and 0x1000007ac):
 * mcycle 0x372 and 0x1ea, mhpmcounter3 8 and 0. */
const READS = { cycles: ["882", "490"], misses: ["8", "0"] };

export const Ch02S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const result = at("結果是", "The result: all");
  const all = at("1,365 條全部一致", "all 1,365 instructions match");
  const skip = at("不過有 16 個值", "But 16 values");
  const two = at("程式會讀兩個計數器", "The program reads two");
  const cyc = at("時脈週期", "clock cycles");
  const miss = at("還有 D-cache miss", "and D-cache misses");
  const rtl = at("RTL 數的是", "the RTL counts");
  const spike = at("Spike 沒有 pipeline", "while Spike has no");
  const differ = at("所以兩邊的數字對不上", "So the numbers do not agree");
  const nobody = at("誰都沒有錯", "neither side is wrong");
  const tool = at("比對程式跳過這種值", "The comparison tool skips");
  const csr = at("寫進控制暫存器的值", "Values written to control");
  const how = at("要問比了多少", "ask how much was compared");
  const which = at("也要問哪些沒有比", "also ask what was not");
  const lit = [useAppear(all + 0.5), useAppear(all), useAppear(skip), useAppear(csr)];
  const n = Math.round(interpolate(sec, [result, all + 1.2], [0, 1365], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const TX = RX + 210;
  const cw = (W - TX - 20) / 2;
  const T0 = RY[2] - 4;

  const row = (i: number) => (
    <g>
      <rect x={14} y={RY[i]} width={CARD_W - 28} height={RH} rx={8} fill={HI[i]} fillOpacity={0.2 * lit[i]} stroke={HI[i]} strokeOpacity={lit[i]} strokeWidth={2.5} />
      <T x={24} y={RY[i] + RH / 2} size={32} mono weight={lit[i] > 0.5 ? 700 : 500} color={lit[i] > 0.5 ? THEME.textPrimary : THEME.textSecondary}>{RESULT[i]}</T>
    </g>
  );
  const link = (i: number, t: number, y = RY[i] + RH / 2) => (
    <Appear at={t}>
      <Arrow points={[[CARD_W + 8, y], [RX - 10, y]]} color={HI[i]} width={4} />
    </Appear>
  );

  return (
    <Stage scene={scene}>
      <Box x={0} y={0} w={CARD_W} h={664} fill="#060A14" />
      <T x={24} y={30} size={24} color={THEME.textMuted} mono>result.txt</T>
      <T x={CARD_W - 24} y={30} size={24} color={THEME.textMuted} anchor="end">{zh ? "比對程式的輸出，節錄" : "tool output, excerpt"}</T>
      <line x1={0} x2={CARD_W} y1={58} y2={58} stroke={THEME.borderSubtle} strokeWidth={2} />
      <Appear at={result}>{row(0)}{row(1)}</Appear>
      <Appear at={skip}>{row(2)}</Appear>
      <Appear at={csr}>{row(3)}</Appear>

      {/* the two runs, until the result is there */}
      <Appear at={-1} until={result - 0.35}>
        {["CVA6 RTL", "Spike"].map((n, r) => (
          <g key={n}>
            <T x={RX} y={174 + r * 190} size={34} weight={700} color={r ? THEME.textPrimary : THEME.cyan}>{n}</T>
            {(["ld", "add", "addi", "bne", "ld"] as const).map((insn, i) => (
              <InsnCell key={i} x={RX + 210 + i * 160} y={134 + r * 190} w={146} h={80} insn={insn} />
            ))}
            <T x={W} y={168 + r * 190} size={44} weight={700} color={THEME.textMuted} anchor="end">…</T>
          </g>
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <T key={i} x={RX + 283 + i * 160} y={269} size={44} weight={700} color={THEME.textSecondary} anchor="middle">=?</T>
        ))}
      </Appear>

      {link(1, result, 173)}
      <Appear at={result}>
        <Box x={RX} y={84} w={RW} h={178} color={THEME.emerald} strokeWidth={3} />
        <T x={RX + 40} y={173} size={88} weight={700} mono color={THEME.emerald}>{n.toLocaleString("en-US")}</T>
      </Appear>
      <Appear at={all}>
        <T x={RX + 350} y={173} size={38} weight={700}>{zh ? "條指令，全部一致" : "instructions, all match"}</T>
        <Mark x={W - 80} y={173} ok scale={1.1} />
      </Appear>
      <T x={RX} y={34} size={30} weight={700}>{zh ? "陣列加總程式，不印字的版本" : "The array-sum program, quiet version"}</T>

      {/* the counters */}
      {link(2, two)}
      <Appear at={two}>
        <Box x={RX} y={T0} w={RW} h={260} color={THEME.amber} />
        <T x={RX + 24} y={T0 + 34} size={26} weight={700}>{zh ? "讀計數器" : "Counters"}</T>
        <T x={RX + 24} y={T0 + 100} size={28} weight={700} color={THEME.cyan}>CVA6 RTL</T>
        <T x={RX + 24} y={T0 + 180} size={28} weight={700}>Spike</T>
      </Appear>
      {[
        { t: cyc, head: zh ? "時脈週期（讀 8 次）" : "clock cycles (8 reads)", v: READS.cycles },
        { t: miss, head: zh ? "D-cache miss（讀 8 次）" : "D-cache misses (8 reads)", v: READS.misses },
      ].map((c, k) => (
        <Appear key={c.head} at={c.t}>
          <T x={TX + (k + 0.5) * cw} y={T0 + 34} size={26} weight={700} anchor="middle">{c.head}</T>
          <rect x={TX + k * cw + 6} y={T0 + 66} width={cw - 12} height={68} rx={8} fill={THEME.bgDeep} stroke={THEME.textMuted} strokeOpacity={0.5} strokeWidth={2} />
          <rect x={TX + k * cw + 6} y={T0 + 146} width={cw - 12} height={68} rx={8} fill={THEME.bgDeep} stroke={THEME.textMuted} strokeOpacity={0.5} strokeWidth={2} />
          <Appear at={rtl}>
            <T x={TX + (k + 0.5) * cw} y={T0 + 100} size={38} weight={700} mono color={THEME.cyan} anchor="middle">{c.v[0]}</T>
          </Appear>
          <Appear at={spike}>
            <T x={TX + (k + 0.5) * cw} y={T0 + 180} size={38} weight={700} mono anchor="middle">{c.v[1]}</T>
          </Appear>
          <Appear at={differ}>
            <rect x={TX + (k + 1) * cw - 92} y={T0 + 118} width={52} height={44} rx={22} fill={THEME.bgCardSolid} stroke={THEME.amber} strokeWidth={2.5} />
            <T x={TX + (k + 1) * cw - 66} y={T0 + 139} size={34} weight={700} color={THEME.amber} anchor="middle">≠</T>
          </Appear>
        </Appear>
      ))}
      <Appear at={spike}>
        <T x={RX + 24} y={T0 + 237} size={24} color={THEME.textSecondary}>{zh ? "Spike 沒有 pipeline、cache 可以數：490 不是真的週期數" : "no pipeline or cache to count from: 490 is not a real cycle count"}</T>
      </Appear>
      <Appear at={nobody}>
        <T x={W - 24} y={T0 + 237} size={24} weight={700} color={THEME.emerald} anchor="end">{zh ? "兩邊都沒有錯" : "neither is wrong"}</T>
      </Appear>
      <Appear at={tool}>
        <Lines x={CARD_W / 2} y={466} lines={zh ? ["這種值跳過不比，", "但記下跳過了幾個"] : ["not compared,", "but the skips are counted"]} size={30} color={THEME.amber} />
        <Arrow points={[[CARD_W / 2, 426], [CARD_W / 2, RY[2] + RH + 8]]} color={THEME.amber} width={4} />
      </Appear>

      {/* what the log does not hold */}
      {link(3, csr)}
      <Appear at={csr}>
        <Box x={RX} y={RY[3] - 4} w={RW} h={84} color={THEME.amber} />
        <T x={RX + 24} y={RY[3] + 38} size={28} weight={700}>{zh ? "寫進控制暫存器的值：4 次" : "4 writes to control registers"}</T>
        <T x={W - 24} y={RY[3] + 38} size={28} color={THEME.textSecondary} anchor="end">{zh ? "testbench 沒有記這個值" : "values not in the testbench's log"}</T>
      </Appear>

      {/* the two questions to ask */}
      <Appear at={how}>
        <rect x={0} y={680} width={CARD_W} height={56} rx={28} fill={THEME.emerald} fillOpacity={0.2} stroke={THEME.emerald} strokeWidth={3} />
        <T x={CARD_W / 2} y={708} size={32} weight={700} anchor="middle">{zh ? "比了多少？" : "How much was compared?"}</T>
      </Appear>
      <Appear at={which}>
        <rect x={RX} y={680} width={RW} height={56} rx={28} fill={THEME.amber} fillOpacity={0.2} stroke={THEME.amber} strokeWidth={3} />
        <T x={RX + RW / 2} y={708} size={32} weight={700} anchor="middle">{zh ? "哪些沒有比？" : "What was not compared?"}</T>
      </Appear>
      <Appear at={two}>
        <Source>{zh ? "計數器的數字：第一遍跑完原本的版本之後，讀到的值" : "Counter values: as read after the first run of the original loop"}</Source>
      </Appear>
    </Stage>
  );
};
