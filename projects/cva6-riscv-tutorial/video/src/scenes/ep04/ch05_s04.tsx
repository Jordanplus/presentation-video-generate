import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Model } from "./ch03_s01";
import { MISSED, REACHED } from "./ch05_s01";
import { Gauge } from "./ch05_s02";

const PW = 870;
const PX = [0, W - PW];
const PH = 340;
const CY = 118; // the flow
const CX = 574; // the comparison

const MY = 384; // the middle row
const BY = 584; // the last row

export const Ch05S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    reached: at("它只說這裡走過了", "It tells you a place was reached"),
    right: at("沒有說結果是對的", "not that the result was right"),
    off: at("假設把所有比對都關掉", "Imagine you switch off"),
    through: at("測試照樣走過", "The tests still run"),
    same: at("一點也不會變", "would not change at all"),
    checks: at("一定要搭配可靠的檢查", "it comes with reliable checks"),
    people: at("bin 是人列的", "the list of bins"),
    nobody: at("沒想到的情況", "If nobody thought"),
    level: at("只量到指令這一層", "This project's bins"),
    inside: at("pipeline 和 cache 內部", "combinations of states"),
    low: at("coverage 低", "Low coverage"),
    high: at("coverage 高，卻", "High coverage does not"),
  };
  const checks = useAppear(t.checks);
  // The two runs stand in the middle until the list needs the room.
  const down = 190 * (1 - useAppear(t.people));

  /** Tests, RTL, comparison with Spike: the same run, once with and once without the comparison. */
  const Run: React.FC<{ x: number; compare: boolean }> = ({ x, compare }) => (
    <g transform={`translate(${x} 0)`}>
      <Box x={0} y={0} w={PW} h={PH} color={THEME.borderGlow} />
      <Box x={24} y={CY - 44} w={190} h={88} color={THEME.textSecondary} />
      <T x={119} y={CY} size={28} weight={700} anchor="middle">{zh ? "測試程式" : "tests"}</T>
      <Arrow points={[[218, CY], [262, CY]]} />
      <Model x={266} y={CY - 44} w={200} h={88} name="CVA6 RTL" rtl />
      <g opacity={compare ? 1 : 0.4}>
        <Arrow points={[[470, CY], [CX - 66, CY]]} dashed={!compare} />
        <circle cx={CX} cy={CY} r={62} fill={THEME.bgCardSolid} stroke={compare ? THEME.emerald : THEME.textMuted} strokeWidth={4} strokeDasharray={compare ? undefined : "9 7"} />
        <T x={CX} y={CY} size={24} weight={700} color={compare ? THEME.emerald : THEME.textMuted} anchor="middle">{zh ? "比對" : "compare"}</T>
        <Arrow points={[[CX, 206], [CX, CY + 66]]} dashed={!compare} />
        <Box x={CX - 70} y={208} w={140} h={48} color={compare ? THEME.textSecondary : THEME.textMuted} dashed={!compare} />
        <T x={CX} y={232} size={26} weight={700} anchor="middle">Spike</T>
      </g>
    </g>
  );

  const line = (x: number) => (
    <g transform={`translate(${x} 0)`}>
      <Gauge x={24} y={280} w={560} h={40} value={97.1} />
      <T x={610} y={300} size={32} weight={700} color={REACHED}>line 97.1%</T>
    </g>
  );

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
      <Run x={PX[0]} compare />
      <T x={24} y={34} size={30} weight={700}>{zh ? "有比對" : "With the comparison"}</T>
      <Appear at={t.reached}>
        {line(PX[0])}
        <T x={24} y={254} size={26} weight={600} color={THEME.textSecondary}>{zh ? "coverage：這裡走過了" : "coverage: this place was reached"}</T>
      </Appear>
      <Appear at={t.right}>
        <Arrow points={[[CX + 66, CY], [CX + 98, CY]]} color={THEME.emerald} width={4} />
        <Lines x={CX + 196} y={CY} lines={zh ? ["結果對不對，", "比對才知道"] : ["right or wrong:", "only this tells"]} size={24} weight={700} color={THEME.emerald} />
      </Appear>
      <Appear at={t.checks}>
        <rect x={0} y={0} width={PW} height={PH} rx={12} fill="none" stroke={THEME.emerald} strokeWidth={5} opacity={checks} />
        <Mark x={PW - 40} y={32} ok scale={0.55} />
        <T x={PW - 74} y={34} size={26} weight={700} color={THEME.emerald} anchor="end">{zh ? "搭配可靠的檢查" : "reliable checks"}</T>
      </Appear>

      <Appear at={t.off}>
        <Run x={PX[1]} compare={false} />
        <T x={PX[1] + 24} y={34} size={30} weight={700}>{zh ? "把所有比對都關掉" : "Every comparison switched off"}</T>
        <T x={W - 24} y={34} size={24} color={THEME.textMuted} anchor="end">{zh ? "假想的實驗" : "thought experiment"}</T>
        <Lines x={PX[1] + CX + 170} y={CY} lines={zh ? ["錯了也不會", "有人知道"] : ["errors go", "unnoticed"]} size={28} weight={700} color={THEME.red} />
      </Appear>
      <Appear at={t.through}>
        <T x={PX[1] + 24} y={254} size={26} weight={600} color={THEME.textSecondary}>{zh ? "走過同樣的程式碼" : "the same code is reached"}</T>
      </Appear>
      <Appear at={t.same}>
        {line(PX[1])}
        <T x={W / 2} y={300} size={52} weight={700} anchor="middle">=</T>
      </Appear>
      </g>

      {/* the list has gaps */}
      <Appear at={t.people + 0.35}>
        <T x={0} y={MY} size={30} weight={700}>{zh ? "bin 是人列的" : "The bins are written by people"}</T>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x={i * 84} y={MY + 40} width={70} height={70} rx={8} fill={REACHED} fillOpacity={0.24} stroke={REACHED} strokeWidth={3} />
            <T x={i * 84 + 35} y={MY + 75} size={26} weight={700} color={REACHED} anchor="middle">bin</T>
          </g>
        ))}
      </Appear>
      <Appear at={t.nobody}>
        <rect x={6 * 84 + 8} y={MY + 40} width={70} height={70} rx={8} fill="none" stroke={MISSED} strokeWidth={3} strokeDasharray="9 7" />
        <Lines x={6 * 84 + 98} y={MY + 75} lines={zh ? ["沒想到的情況：", "沒有 bin"] : ["nobody thought", "of it: no bin"]} size={28} weight={700} color={MISSED} anchor="start" />
      </Appear>
      <Appear at={t.level}>
        <T x={PX[1]} y={MY} size={30} weight={700}>{zh ? "這個專案的 bin 量到哪裡" : "What this project's bins cover"}</T>
        <rect x={PX[1]} y={MY + 30} width={PW} height={52} rx={10} fill={REACHED} fillOpacity={0.24} stroke={REACHED} strokeWidth={3} />
        <T x={PX[1] + 24} y={MY + 56} size={28} weight={700} color={REACHED}>{zh ? "指令這一層：量了" : "instruction level: measured"}</T>
      </Appear>
      <Appear at={t.inside}>
        <rect x={PX[1]} y={MY + 94} width={PW} height={52} rx={10} fill="none" stroke={MISSED} strokeWidth={3} strokeDasharray="9 7" />
        <T x={PX[1] + 24} y={MY + 120} size={28} weight={700} color={MISSED}>{zh ? "pipeline、cache 內部的狀態組合：沒有量" : "states inside the pipeline and caches: not measured"}</T>
      </Appear>

      {/* what may be concluded */}
      <Appear at={t.low}>
        <Box x={PX[0]} y={BY} w={PW} h={132} color={THEME.textPrimary} strokeWidth={3} />
        <T x={28} y={BY + 40} size={34} weight={700}>{zh ? "coverage 低" : "Coverage is low"}</T>
        <Gauge x={28} y={BY + 78} w={290} h={32} value={35} />
        <Arrow points={[[350, BY + 66], [420, BY + 66]]} color={THEME.textPrimary} width={4} />
        <T x={446} y={BY + 66} size={36} weight={700}>{zh ? "測試不夠" : "not enough tests"}</T>
      </Appear>
      <Appear at={t.high}>
        <Box x={PX[1]} y={BY} w={PW} h={132} color={THEME.textPrimary} strokeWidth={3} />
        <T x={PX[1] + 28} y={BY + 40} size={34} weight={700}>{zh ? "coverage 高" : "Coverage is high"}</T>
        <Gauge x={PX[1] + 28} y={BY + 78} w={290} h={32} value={95} />
        <Arrow points={[[PX[1] + 350, BY + 66], [PX[1] + 420, BY + 66]]} color={THEME.textPrimary} width={4} />
        <T x={PX[1] + 446} y={BY + 66} size={36} weight={700} color={MISSED}>{zh ? "不能證明設計正確" : "not proof it is correct"}</T>
      </Appear>
      <Appear at={t.low}>
        <Source>{zh ? "最下面兩條長條是示意" : "The two bars at the bottom are examples"}</Source>
      </Appear>
    </Stage>
  );
};
