import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Result } from "./ch03_s01";
import { File, Generator } from "./ch04_s01";

/** The number a random program is made from. */
export const Seed: React.FC<{ x: number; y: number; w: number; h: number; n?: number }> = ({ x, y, w, h, n }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={THEME.amber} fillOpacity={0.18} stroke={THEME.amber} strokeWidth={3} />
    <T x={x + w / 2} y={y + h / 2} size={34} weight={700} color={THEME.amber} anchor="middle">{n === undefined ? "seed" : `seed ${n}`}</T>
  </g>
);

/** A program as a file: its lines stand for its content, the same pattern for the same program. */
export const ProgramFile: React.FC<{ x: number; y: number; w: number; h: number; name: string; pattern: number[]; color?: string }> = ({ x, y, w, h, name, pattern, color = THEME.cyan }) => (
  <File x={x} y={y} w={w} h={h} color={color}>
    <T x={x + 20} y={y + 30} size={28} weight={700} color={color}>{name}</T>
    {pattern.map((p, i) => (
      <line key={i} x1={x + 20} x2={x + 20 + p * (w - 40)} y1={y + 62 + i * 18} y2={y + 62 + i * 18} stroke={color} strokeOpacity={0.6} strokeWidth={7} strokeLinecap="round" />
    ))}
  </File>
);
export const PATTERN_A = [0.8, 0.45, 0.95, 0.6];

const ROW = [0, 172];
const RH = 134;
const GX = 330;
const GW = 300;
const FX = 740;
const FW = 270;
const NX = 1070;

/* The two bars, to scale. */
const RUNS = [34214401, 123829493];
const BARW = 1180;
const barW = (n: number) => (BARW * n) / RUNS[1];
const BAR_Y = [502, 642];
const BH = 68;
const BUG_X = 1330;

export const Ch04S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const { fps } = useVideoConfig();
  const sec = useCurrentFrame() / fps;
  const t = {
    num: at("都由一個數字決定", "comes from a single number"),
    seed: at("叫做 seed", "called the seed"),
    again: at("同一個 seed", "The same seed"),
    same: at("應該產生同一支程式", "always produce the same"),
    bug: at("這樣發現錯誤", "so when something fails"),
    redo: at("才能再產生一次", "you can generate it again"),
    change: at("設計改過之後", "After a design change"),
    rerun: at("要把所有測試", "you rerun all"),
    name: at("這叫 regression", "called a regression"),
    n200: at("200 個 seed", "200 seeds"),
    m34: at("約 3,400 萬", "about 34 million"),
    n700: at("700 個 seed", "700 seeds"),
    m124: at("約 1 億 2,400", "about 124 million"),
    zero: at("全部一致", "without a single mismatch"),
    none: at("這組測試沒有找到", "This set has not found"),
    mmu: at("另一組專門", "A separate random test"),
    one: at("找到過一個", "did find one"),
  };
  // The two runs stand lower until the lower half is needed.
  const down = 180 * (1 - useAppear(t.change));
  const grow = (from: number) => interpolate(sec, [from, from + 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bars = [
    { title: zh ? "regression 裡的隨機測試" : "random test in the regression", seeds: 200, t: t.n200, tNum: t.m34 },
    { title: zh ? "一次長跑" : "one long run", seeds: 700, t: t.n700, tNum: t.m124 },
  ];

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
        {/* one seed, one program */}
        <Appear at={0} until={t.seed}>
          <rect x={0} y={ROW[0] + 27} width={230} height={80} rx={40} fill="none" stroke={THEME.amber} strokeWidth={3} strokeDasharray="8 7" />
          <Appear at={0} until={t.num}>
            <T x={115} y={ROW[0] + 67} size={38} weight={700} color={THEME.amber} anchor="middle">?</T>
          </Appear>
          <Appear at={t.num + 0.2}>
            <T x={115} y={ROW[0] + 67} size={34} weight={700} color={THEME.amber} anchor="middle">{zh ? "一個數字" : "a number"}</T>
          </Appear>
        </Appear>
        <Appear at={t.seed}>
          <Seed x={0} y={ROW[0] + 27} w={230} h={80} n={7} />
        </Appear>
        <Generator x={GX} y={ROW[0]} w={GW} h={ROW[1] + RH} name={zh ? "產生器" : "generator"} />
        <Arrow points={[[238, 67], [GX - 8, 67]]} color={THEME.amber} width={4} />
        <Arrow points={[[GX + GW + 8, 67], [FX - 8, 67]]} width={4} />
        <ProgramFile x={FX} y={ROW[0]} w={FW} h={RH} name={zh ? "程式 A" : "program A"} pattern={PATTERN_A} />
        <Appear at={t.again}>
          <Seed x={0} y={ROW[1] + 27} w={230} h={80} n={7} />
          <Arrow points={[[238, ROW[1] + 67], [GX - 8, ROW[1] + 67]]} color={THEME.amber} width={4} />
        </Appear>
        <Appear at={t.same}>
          <Arrow points={[[GX + GW + 8, ROW[1] + 67], [FX - 8, ROW[1] + 67]]} width={4} />
          <ProgramFile x={FX} y={ROW[1]} w={FW} h={RH} name={zh ? "程式 A" : "program A"} pattern={PATTERN_A} />
          <polyline points={`${FX + FW + 14},67 ${FX + FW + 34},67 ${FX + FW + 34},${ROW[1] + 67} ${FX + FW + 14},${ROW[1] + 67}`} fill="none" stroke={THEME.emerald} strokeWidth={4} />
          <T x={NX} y={(ROW[1] + RH) / 2} size={34} weight={700} color={THEME.emerald}>{zh ? "＝ 同一支程式" : "= the same program"}</T>
        </Appear>
        <Appear at={t.bug}>
          <Result x={NX + 65} y={56} ok={false} />
          <T x={NX + 150} y={56} size={32} weight={600}>{zh ? "發現錯誤" : "suppose this one fails"}</T>
        </Appear>
        <Appear at={t.redo}>
          <T x={NX} y={ROW[1] + 78} size={32} weight={600}>{zh ? "再產生一次，找出原因" : "generate it again, look for the cause"}</T>
        </Appear>
      </g>

      {/* the regression and the long run */}
      <Appear at={t.change + 0.35}>
        <Box x={0} y={344} w={zh ? 250 : 290} h={70} color={THEME.cobalt} fill="#13244A" />
        <T x={(zh ? 250 : 290) / 2} y={379} size={30} weight={700} anchor="middle">{zh ? "設計改過" : "design changed"}</T>
      </Appear>
      <Appear at={t.rerun + (zh ? 0.2 : 0)}>
        <Arrow points={[[zh ? 258 : 298, 379], [zh ? 322 : 362, 379]]} width={4} />
        <Box x={zh ? 330 : 370} y={344} w={zh ? 320 : 280} h={70} color={THEME.textPrimary} />
        <T x={zh ? 490 : 510} y={379} size={30} weight={700} anchor="middle">{zh ? "所有測試重跑一遍" : "rerun every test"}</T>
      </Appear>
      <Appear at={t.name}>
        <T x={690} y={379} size={40} weight={700} color={THEME.cyan}>
          <tspan fill={THEME.textMuted}>= </tspan>regression
        </T>
      </Appear>
      {bars.map((b, i) => (
        <g key={b.title}>
          <Appear at={b.t}>
            <T x={0} y={BAR_Y[i] - 32} size={30} weight={700}>
              {b.title}
              <tspan dx={24} fill={THEME.amber}>{zh ? `${b.seeds} 個 seed` : `${b.seeds} seeds`}</tspan>
            </T>
            <rect x={0} y={BAR_Y[i]} width={barW(RUNS[i])} height={BH} rx={8} fill="none" stroke={THEME.cyan} strokeWidth={2} strokeDasharray="8 7" />
          </Appear>
          <rect x={0} y={BAR_Y[i]} width={barW(RUNS[i]) * grow(b.tNum)} height={BH} rx={8} fill={THEME.cyan} fillOpacity={0.35} stroke={THEME.cyan} strokeWidth={grow(b.tNum) > 0 ? 2.5 : 0} />
          <Appear at={b.tNum + 0.4}>
            <T x={24} y={BAR_Y[i] + BH / 2} size={36} weight={700} mono>{RUNS[i].toLocaleString("en-US")}</T>
            {i === 0 ? (
              <T x={barW(RUNS[0]) + 20} y={BAR_Y[0] + BH / 2} size={28} color={THEME.textSecondary}>{zh ? "條指令" : "instructions"}</T>
            ) : (
              <T x={276} y={BAR_Y[1] + BH / 2} size={28} color={THEME.textSecondary}>{zh ? "條指令" : "instructions"}</T>
            )}
          </Appear>
          <Appear at={t.zero + 0.3 * (1 - i)}>
            <Mark x={i === 0 ? 560 : 850} y={BAR_Y[i] + BH / 2} ok scale={0.6} />
            <T x={i === 0 ? 596 : 886} y={BAR_Y[i] + BH / 2} size={30} weight={700} color={i === 0 ? THEME.emerald : THEME.textPrimary}>{zh ? "全部一致" : "0 mismatches"}</T>
          </Appear>
        </g>
      ))}

      {/* what they found */}
      <Appear at={t.none}>
        <T x={BUG_X} y={379} size={30} weight={700}>{zh ? "找到幾個新的 RTL 錯誤？" : "New RTL bugs found"}</T>
        <Box x={BUG_X} y={424} w={1808 - BUG_X} h={136} color={THEME.borderGlow} />
        <T x={BUG_X + 62} y={492} size={72} weight={700} mono anchor="middle">0</T>
        <Lines x={BUG_X + 126} y={492} lines={zh ? ["這組隨機測試"] : ["this random test"]} size={30} anchor="start" />
      </Appear>
      <Appear at={t.mmu}>
        <Box x={BUG_X} y={576} w={1808 - BUG_X} h={136} color={THEME.amber} strokeWidth={3} />
        <Lines x={BUG_X + 126} y={644} lines={zh ? ["另一組隨機測試：", "專門測位址轉換"] : ["another one, aimed at", "address translation"]} size={30} anchor="start" />
      </Appear>
      <Appear at={t.one}>
        <T x={BUG_X + 62} y={644} size={72} weight={700} mono color={THEME.amber} anchor="middle">1</T>
      </Appear>
      <Appear at={t.seed}>
        <Source>
          {zh ? "seed 7 是舉例" : "Seed 7 is just an example"}
          <Later at={t.m34}>{zh ? "；條數是沒有協同處理器介面的配置，另一種配置相近（2026-12-14）；找到的錯誤編號 AE0031" : "; counts: the configuration without the coprocessor interface, the other one is similar (2026-12-14); the bug found: AE0031"}</Later>
        </Source>
      </Appear>
    </Stage>
  );
};

const Later: React.FC<{ at: number; children: string }> = ({ at, children }) => <tspan fillOpacity={useAppear(at)}>{children}</tspan>;
