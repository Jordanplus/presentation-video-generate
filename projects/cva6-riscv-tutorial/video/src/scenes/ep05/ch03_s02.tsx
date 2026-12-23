import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";

/* Paths of a design, each a row of cell delays. The lengths are only an illustration; index 3 is the longest. */
const PATHS = [
  [70, 110, 90, 120, 60],
  [120, 60, 150, 90, 130, 80, 100],
  [90, 140, 70],
  [100, 80, 150, 110, 70, 160, 90, 130, 110, 100],
  [60, 90, 120, 100, 140, 70],
  [130, 100, 90, 160, 80, 120, 110, 90],
  [80, 70, 110, 60],
];
const CRIT = 3;
const len = (p: number[]) => p.reduce((a, b) => a + b, 0);
const PY = 76;
const PITCH = 84;
const BAR = 52;

/* scripts/evidence/ppa_d93e7f3/sta_core_tt_period_1364.txt, lines 134, 136, 139, 140, 143, 145: the columns Delay and Time. */
const REPORT = [
  " 1364.0 1364.0   clock core_clk (rise edge)",
  "  -68.2 1295.8   clock uncertainty",
  "  -27.6 1268.2   library setup time",
  "        1268.2   data required time",
  "        -1267.6   data arrival time",
  "           0.6   slack (MET)",
];
const HEADER = "  Delay   Time   Description";
const CARD = { x: 628, w: 760 };
const SIZE = 26;
const STEP = 47;
const lineY = (i: number) => 66 + (i + 0.5) * STEP;

export const Ch03S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    still: at("靜態的意思", "Static means"),
    add: at("工具把每一條", "The tool adds up"),
    compare: at("跟週期比", "compares them"),
    one: at("只要有一條", "If even one path"),
    crit: at("最慢的那條叫", "the slowest one"),
    report: at("看一份真的報告", "Here's a real report"),
    period: at("週期設成", "at 1,364"),
    five: at("先扣掉 5%", "Take off 5 percent"),
    setup: at("再扣掉 setup", "then the setup time"),
    required: at("資料最晚要在", "data has to arrive by"),
    arrival: at("實際到達是", "It arrives at"),
    slack: at("slack 不到 1 ps", "so the slack is under"),
    shorter: at("週期再縮短 1 ps", "Shorten the period"),
    fails: at("資料就來不及了", "and it fails"),
  };
  const ramp = (a: number, b: number) => interpolate(sec, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // The paths have the whole width until the report needs most of it.
  const small = ramp(t.report, t.report + 0.35);
  const k = 1.42 - 0.94 * small;
  const X0 = 14;
  const added = ramp(t.add, t.compare); // the delays are added one after the other
  const period = 905;
  const long = len(PATHS[CRIT]);
  const crit = useAppear(t.crit);
  const late = useAppear(t.one);
  const lineAt = X0 + (period + (long - period) * crit) * k; // the period has to be as long as the slowest path

  const steps = [t.period, t.five, t.setup, t.required, t.arrival, t.slack];
  const now = steps.filter((s) => sec >= s).length - 1;
  const notes: Array<React.ReactNode> = zh
    ? ["週期", "扣 5%：時脈本身的誤差", "再扣 setup time", "最晚要到的時間", "實際到達的時間", "餘裕不到 1 ps"]
    : ["the clock period", "minus 5% for the clock", "minus the setup time", "the latest it may arrive", "when it does arrive", "less than 1 ps to spare"];
  const tries: Array<{ y: number; when: number; ps: string; slack: string; ok: boolean; mark: number }> = [
    { y: 462, when: t.slack, ps: "1,364 ps", slack: "+0.6 ps", ok: true, mark: t.slack },
    { y: 582, when: t.shorter, ps: "1,363 ps", slack: "−0.4 ps", ok: false, mark: t.fails },
  ];

  return (
    <Stage scene={scene}>
      {/* every path, its delays added up */}
      <T x={0} y={22} size={30} weight={700}>
        {zh ? "設計裡的每一條路徑" : "Every path in the design"}
        <tspan dx={18} fontSize={26} fontWeight={500} fill={THEME.textSecondary} fillOpacity={useAppear(t.still) * (1 - small)}>
          {zh ? "只看電路，不執行程式" : "only the circuit is examined; no program runs"}
        </tspan>
      </T>
      {PATHS.map((p, i) => {
        const y = PY + i * PITCH;
        const hot = i === CRIT ? Math.max(late, crit) : 0;
        const c = i === CRIT && late > 0 ? (crit > 0.5 ? THEME.amber : THEME.red) : THEME.cobalt;
        let x = X0;
        return (
          <g key={i}>
            <rect x={X0 - 14} y={y - 4} width={12} height={BAR + 8} rx={3} fill={THEME.cobalt} />
            {p.map((d, j) => {
              const x1 = x;
              x += d * k;
              const o = Math.max(0.28, Math.min(1, added * p.length * 1.0001 - j));
              return <rect key={j} x={x1 + 1} y={y} width={d * k - 2} height={BAR} rx={5} fill={c} fillOpacity={0.12 + 0.24 * o + 0.1 * hot} stroke={c} strokeOpacity={0.4 + 0.6 * o} strokeWidth={2} />;
            })}
            <rect x={x + 2} y={y - 4} width={12} height={BAR + 8} rx={3} fill={THEME.cobalt} />
            {i === 0 ? (
              <Appear at={t.add} until={t.report}>
                <T x={x + 34} y={y + BAR / 2} size={26} color={THEME.textSecondary}>{zh ? "每一格是一個元件的延遲，全部加起來" : "each box is the delay of one cell; add them up"}</T>
              </Appear>
            ) : null}
          </g>
        );
      })}
      <Appear at={t.compare}>
        <line x1={lineAt} x2={lineAt} y1={58} y2={PY + 7 * PITCH - 14} stroke={THEME.textPrimary} strokeWidth={4} strokeDasharray="10 7" />
        <T x={lineAt} y={PY + 7 * PITCH + 8} size={28} weight={700} anchor={small > 0 ? "end" : "middle"}>{zh ? "週期" : "clock period"}</T>
      </Appear>
      <Appear at={t.one} until={t.crit}>
        <T x={X0 + long * k + 34} y={PY + CRIT * PITCH + BAR / 2} size={28} weight={700} color={THEME.red}>{zh ? "來不及" : "too late"}</T>
      </Appear>
      <Appear at={t.crit} until={t.report}>
        <T x={X0 + long * k + 34} y={PY + CRIT * PITCH + BAR / 2} size={30} weight={700} color={THEME.amber}>{zh ? "關鍵路徑" : "critical path"}</T>
      </Appear>
      <Appear at={t.report + 0.35}>
        <rect x={0} y={PY + 7 * PITCH - 5} width={26} height={26} rx={5} fill={THEME.amber} fillOpacity={0.5} stroke={THEME.amber} strokeWidth={2.5} />
        <T x={38} y={PY + 7 * PITCH + 8} size={28} weight={700} color={THEME.amber}>{zh ? "關鍵路徑" : "critical path"}</T>
      </Appear>

      {/* the report on the critical path of the core */}
      <Appear at={t.report + 0.35}>
        <Box x={CARD.x} y={0} w={CARD.w} h={66 + REPORT.length * STEP + 14} fill="#060A14" />
        <T x={CARD.x + 24} y={30} size={SIZE} color={THEME.textMuted} mono>{HEADER}</T>
        <line x1={CARD.x} x2={CARD.x + CARD.w} y1={58} y2={58} stroke={THEME.borderSubtle} strokeWidth={2} />
        {now >= 0 ? <rect x={CARD.x + 8} y={lineY(now) - STEP / 2} width={CARD.w - 16} height={STEP} rx={6} fill={THEME.cobalt} fillOpacity={0.4} /> : null}
        {REPORT.map((l, i) => (
          <T key={l} x={CARD.x + 24} y={lineY(i)} size={SIZE} mono color={i <= now ? THEME.textPrimary : THEME.textMuted}>{l}</T>
        ))}
        <Source>
          {zh
            ? "CVA6 核心，ASAP7，tt，pre-layout；報告 period_1364.txt 節錄（Delay、Time 兩欄），數字各自取到 0.1 ps；左邊的長條是示意"
            : "CVA6 core, ASAP7, tt, pre-layout; excerpt of the report period_1364.txt (Delay, Time), figures rounded to 0.1 ps; bars on the left: illustration"}
        </Source>
      </Appear>
      {notes.map((n, i) => (
        <Appear key={i} at={steps[i]}>
          <Arrow points={[[CARD.x + CARD.w + 42, lineY(i)], [CARD.x + CARD.w + 8, lineY(i)]]} color={i === now ? THEME.textPrimary : THEME.textMuted} />
          <T x={CARD.x + CARD.w + 54} y={lineY(i)} size={28} weight={i === now ? 700 : 500} color={i === now ? THEME.textPrimary : THEME.textSecondary}>{n}</T>
        </Appear>
      ))}

      {/* one picosecond decides */}
      {tries.map((r) => {
        const c = r.ok ? THEME.emerald : THEME.red;
        return (
          <Appear key={r.ps} at={r.when}>
            <Box x={CARD.x} y={r.y} w={1180} h={100} color={c} strokeWidth={3} />
            <T x={CARD.x + 34} y={r.y + 50} size={30} weight={600} color={THEME.textSecondary}>{zh ? "週期" : "clock period"}</T>
            <T x={CARD.x + (zh ? 120 : 240)} y={r.y + 50} size={40} weight={700}>{r.ps}</T>
            <Arrow points={[[CARD.x + 470, r.y + 50], [CARD.x + 570, r.y + 50]]} width={4} />
            <Appear at={r.mark}>
              <T x={CARD.x + 610} y={r.y + 50} size={30} weight={600} color={THEME.textSecondary}>slack</T>
              <T x={CARD.x + 710} y={r.y + 50} size={40} weight={700} color={c}>{r.slack}</T>
              <Mark x={CARD.x + 940} y={r.y + 50} ok={r.ok} scale={0.8} />
              <T x={CARD.x + 1000} y={r.y + 50} size={30} weight={700} color={c}>{r.ok ? (zh ? "來得及" : "in time") : zh ? "來不及" : "too late"}</T>
            </Appear>
          </Appear>
        );
      })}
    </Stage>
  );
};
