import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Generator } from "./ch04_s01";
import { PATTERN_A, ProgramFile, Seed } from "./ch04_s02";

const SIZE = 28;
const CH = SIZE * 0.602; // advance of one monospaced character
const STEP = SIZE * 1.55; // as in CodeCard
const lineMid = (i: number) => 64 + (i + 0.5) * STEP;
const LOG = [
  "PASS     cv64a60ax_nofd_xif/random",
  "PASS     cv64a60ax_nofd_xif/random/trace",
  "FAIL     cv64a60ax_nofd/random/tandem  -- rnd_isa_131: … ['TANDEM-MISMATCH at event 92613: pc differs']",
];
const FAIL = LOG[2];

const MID = 236; // the middle zone
const MH = 250;
const GEN = { x: 330, w: 300 };
const FX = 770;
const FW = 262;
const fx = (i: number) => FX + i * 388;
const CARD_Y = 520;
const C2 = 30;
const cx = (c: number) => 24 + c * C2 * 0.602;
const codeMid = (i: number) => CARD_Y + 64 + (i + 0.5) * C2 * 1.55;

export const Ch04S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    fail: at("隨機測試 FAIL", "the random test failed"),
    p131: at("第 131 號程式", "In program number 131"),
    event: at("第 92,613 個事件", "event 92,613"),
    differ: at("RTL 和 Spike 的指令位址不同", "the RTL and Spike were"),
    normal: at("照理說", "Normally you generate"),
    replay: at("就能重現", "replay the failure"),
    cannot: at("但是這支產生器", "This generator could not"),
    every: at("每次產生的程式都不同", "It produced a different"),
    three: at("seed 1 執行三次", "Seed 1, run three"),
    diff: at("得到三支", "gave three different"),
    cause: at("原因在產生器", "The cause was in"),
    set: at("它從一個 set", "stored in a Python set"),
    names: at("逐一取出暫存器", "It looped over register"),
    order: at("而集合的順序", "the order of a set"),
    fix: at("修正很小", "The fix was small"),
    fixed: at("改成有固定順序", "loop over the names"),
  };
  // The log stands in the middle of the picture until the comparison below it is needed.
  const down = 110 * (1 - useAppear(t.p131));
  const boxes = [
    { t: t.p131, s: "rnd_isa_131" },
    { t: t.event, s: "event 92613" },
    { t: t.differ, s: "pc differs" },
  ];
  const programs = [
    { name: zh ? "程式 A" : "program A", pattern: PATTERN_A, color: THEME.cyan },
    { name: zh ? "程式 B" : "program B", pattern: [0.5, 0.9, 0.35, 0.8], color: "#A78BFA" },
    { name: zh ? "程式 C" : "program C", pattern: [0.95, 0.7, 0.55, 0.3], color: "#2DD4BF" },
  ];
  const lane = (i: number) => MID + 50 + i * 124;
  const EVENTS = ["…", "92,611", "92,612", "92,613"];
  const red = useAppear(t.fail);

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
        <CodeCard x={0} y={0} w={1808} title={zh ? "完整 regression 的紀錄 random-isa.log（節錄）" : "random-isa.log of the full regression (excerpt)"} lines={[LOG[0], LOG[1], ""]} size={SIZE} colors={[THEME.textSecondary, THEME.textSecondary]} />
        <rect x={8} y={64 + 2 * STEP} width={1792} height={STEP} rx={6} fill={THEME.red} fillOpacity={0.2 * red} />
        <Appear at={t.fail}>
          <T x={24} y={lineMid(2)} size={SIZE} mono color={THEME.red}>{FAIL}</T>
        </Appear>
        {boxes.map((b) => (
          <Appear key={b.s} at={b.t}>
            <T x={24 + FAIL.indexOf(b.s) * CH} y={lineMid(2)} size={SIZE} mono>{b.s}</T>
            <rect x={24 + FAIL.indexOf(b.s) * CH} y={lineMid(2) + 15} width={b.s.length * CH} height={4} fill={THEME.textPrimary} />
          </Appear>
        ))}
      </g>

      {/* where the two sides part */}
      <Appear at={t.p131 + 0.35} until={t.normal - 0.35}>
        {["CVA6 RTL", "Spike"].map((n, i) => (
          <g key={n}>
            <T x={0} y={lane(i) + 40} size={34} weight={700} color={i === 0 ? THEME.cyan : THEME.textPrimary}>{n}</T>
            {EVENTS.slice(0, 3).map((e, k) => (
              <g key={e}>
                <Box x={260 + k * 270} y={lane(i)} w={250} h={80} color={THEME.textMuted} />
                <T x={385 + k * 270} y={lane(i) + 40} size={32} mono color={THEME.textSecondary} anchor="middle">{e}</T>
                {i === 0 ? <T x={385 + k * 270} y={lane(0) + 102} size={36} weight={700} color={THEME.emerald} anchor="middle">=</T> : null}
              </g>
            ))}
          </g>
        ))}
        <T x={260} y={MID + 18} size={26} color={THEME.textMuted}>{zh ? "第幾個事件" : "event number"}</T>
      </Appear>
      <Appear at={t.event} until={t.normal - 0.35}>
        {[0, 1].map((i) => (
          <g key={i}>
            <rect x={260 + 3 * 270} y={lane(i)} width={250} height={80} rx={12} fill={THEME.red} fillOpacity={0.18} stroke={THEME.red} strokeWidth={3} />
            <T x={385 + 3 * 270} y={lane(i) + 40} size={32} weight={700} mono color={THEME.red} anchor="middle">{EVENTS[3]}</T>
          </g>
        ))}
      </Appear>
      <Appear at={t.differ} until={t.normal - 0.35}>
        <T x={385 + 3 * 270} y={lane(0) + 102} size={40} weight={700} color={THEME.red} anchor="middle">≠</T>
        <Lines x={1350} y={lane(0) + 102} lines={zh ? ["兩邊的指令位址不同"] : ["the two sides are at", "different instruction addresses"]} size={30} weight={700} color={THEME.red} anchor="start" />
      </Appear>

      {/* the same seed, again */}
      <Appear at={t.normal}>
        <Appear at={0} until={t.three - 0.35}>
          <Seed x={0} y={MID + MH / 2 - 40} w={230} h={80} />
          <T x={115} y={MID + MH / 2 - 66} size={26} color={THEME.textSecondary} anchor="middle">{zh ? "同一個 seed" : "the same seed"}</T>
        </Appear>
        <Arrow points={[[238, MID + MH / 2], [GEN.x - 8, MID + MH / 2]]} color={THEME.amber} width={4} />
        <Generator x={GEN.x} y={MID} w={GEN.w} h={MH} name={zh ? "產生器" : "generator"} />
      </Appear>
      <Appear at={t.normal} until={t.three - 0.35}>
        <Arrow points={[[GEN.x + GEN.w + 8, MID + MH / 2], [fx(0) - 8, MID + MH / 2]]} width={4} />
        <Box x={fx(0)} y={MID + 45} w={400} h={160} color={THEME.textMuted} dashed fill="none" />
        <Lines x={fx(0) + 200} y={MID + 125} lines={zh ? ["照理說：", "同一支程式"] : ["it should be", "the same program"]} size={32} />
      </Appear>
      <Appear at={t.replay} until={t.three - 0.35}>
        <Arrow points={[[fx(0) + 408, MID + MH / 2], [fx(0) + 502, MID + MH / 2]]} width={4} />
        <Box x={fx(0) + 510} y={MID + 45} w={400} h={160} color={THEME.textMuted} dashed fill="none" />
        <Lines x={fx(0) + 710} y={MID + 125} lines={zh ? ["重現同一個錯誤"] : ["replay the failure"]} size={32} />
      </Appear>
      <Appear at={t.cannot} until={t.three - 0.35}>
        <Mark x={fx(0) + 455} y={MID + 125} ok={false} scale={1.1} />
      </Appear>
      <Appear at={t.every} until={t.three - 0.35}>
        <T x={fx(0) + 455} y={MID + 232} size={32} weight={700} color={THEME.red} anchor="middle">{zh ? "每次產生的程式都不同" : "a different program every time"}</T>
      </Appear>
      <Appear at={t.three}>
        <Seed x={0} y={MID + MH / 2 - 40} w={230} h={80} n={1} />
        <T x={115} y={MID + MH / 2 - 66} size={26} color={THEME.textSecondary} anchor="middle">{zh ? "執行 3 次" : "run 3 times"}</T>
      </Appear>
      {programs.map((p, i) => (
        <Appear key={p.name} at={t.three + 0.5 * (i + 1)}>
          <Arrow
            points={i === 0 ? [[GEN.x + GEN.w + 8, MID + MH / 2], [fx(0) - 8, MID + MH / 2]] : [[GEN.x + GEN.w + 8, MID + 44 - i * 20], [fx(i) + FW / 2, MID + 44 - i * 20], [fx(i) + FW / 2, MID + 62]]}
            color={p.color} width={4}
          />
          <ProgramFile x={fx(i)} y={MID + 68} w={FW} h={134} name={p.name} pattern={p.pattern} color={p.color} />
        </Appear>
      ))}
      <Appear at={t.diff}>
        {[0, 1].map((i) => (
          <T key={i} x={(fx(i) + FW + fx(i + 1)) / 2} y={MID + 135} size={52} weight={700} color={THEME.red} anchor="middle">≠</T>
        ))}
        <T x={fx(1) + FW / 2} y={MID + 232} size={30} weight={700} color={THEME.red} anchor="middle">{zh ? "同一個 seed，三支不同的程式" : "one seed, three different programs"}</T>
      </Appear>

      {/* the cause and the fix */}
      <Appear at={t.cause}>
        <CodeCard x={0} y={CARD_Y} w={1808} title={zh ? "dv/random_isa/gen.py，產生器的 Python 程式碼（節錄）" : "dv/random_isa/gen.py, the generator's Python code (excerpt)"} lines={["-                for reg in {a, b}:", ""]} size={C2} colors={[THEME.red]} />
      </Appear>
      <Appear at={t.set}>
        <T x={cx("-                for reg in ".length)} y={codeMid(0)} size={C2} mono>{"{a, b}"}</T>
        <rect x={cx("-                for reg in ".length)} y={codeMid(0) + 16} width={6 * C2 * 0.602} height={4} fill={THEME.textPrimary} />
        <T x={cx(39)} y={codeMid(0)} size={28} weight={700}>{zh ? "set（集合）" : "a set"}</T>
      </Appear>
      <Appear at={t.names}>
        <T x={cx(zh ? 49 : 45)} y={codeMid(0)} size={28} color={THEME.textSecondary}>{zh ? "a、b：暫存器名稱" : "a, b: register names"}</T>
      </Appear>
      <Appear at={t.order}>
        <T x={1784} y={codeMid(0)} size={28} weight={700} color={THEME.red} anchor="end">{zh ? "順序每次可能不同" : "order can change between runs"}</T>
      </Appear>
      <Appear at={t.fix}>
        <rect x={8} y={CARD_Y + 64 + C2 * 1.55} width={1792} height={C2 * 1.55} rx={6} fill={THEME.emerald} fillOpacity={0.16} />
        <T x={24} y={codeMid(1)} size={C2} mono color={THEME.emerald}>{"+                for reg in dict.fromkeys((a, b)):   # in order: …"}</T>
      </Appear>
      <Appear at={t.fixed}>
        <T x={1784} y={codeMid(1)} size={28} weight={700} color={THEME.emerald} anchor="end">{zh ? "固定：先 a，再 b" : "fixed order: a, then b"}</T>
      </Appear>
      <Source>{zh ? "2026-12-13 的 regression；seed 1 執行 3 次的結果引自驗證報告 §4.22" : "Regression of 2026-12-13; the three runs of seed 1: verification report, section 4.22"}</Source>
    </Stage>
  );
};
