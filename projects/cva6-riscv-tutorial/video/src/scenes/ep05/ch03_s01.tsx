import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, cueAt, Source, Span, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { FlipFlop } from "../ep01/ch01_s03";
import { Mark } from "../ep01/ch04_s02";
import { ClockWave, Cloud, Lines } from "../ep01/ch06_s01";

/** The time before the clock edge that the data may not use. */
export const SETUP = THEME.amber;

/** 0 at `from`, 1 at `to`, linear between them. */
export const useRamp = (from: number, to: number) => {
  const { fps } = useVideoConfig();
  return interpolate(useCurrentFrame() / fps, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

/* One clock period to scale; the two flip-flops stand over its two edges. */
const X0 = 170;
const X1 = 1590;
const px = (ps: number) => X0 + ((X1 - X0) * ps) / 1000;
const FF = 1.25; // scale of the flip-flops
const FY = 18;
const WIRE = FY + 30 * FF;
const CLK = 200;
const ROW = [400, 502];
const RH = 80;
const AXIS = 606;

export const Ch03S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    edge: at("時脈邊緣一到", "On a clock edge"),
    leave: at("資料從前一個", "data leaves the first one"),
    comb: at("穿過中間的組合邏輯", "passes through combinational"),
    before: at("必須在下一個邊緣", "has to reach the second"),
    arrive: at("到達後一個", "before the next edge"),
    late: at("不能剛好壓線", "It can't arrive at the last instant"),
    setup: at("要提前一小段時間", "It has to be stable"),
    period: at("週期 1,000 ps", "the period is 1,000"),
    thirty: at("setup 是 30 ps", "setup is 30"),
    latest: at("資料最晚要在", "The data has to arrive by"),
    early: at("如果 900 ps", "If it gets there at 900"),
    slack: at("還剩 70 ps", "the 70 to spare"),
    negative: at("slack 是負的", "Negative slack"),
    wrong: at("後面的 flip-flop 可能", "the second flip-flop may"),
  };
  const go = useRamp(t.leave, t.arrive);
  const second = useRamp(t.negative, t.negative + 0.9);
  const lit = useAppear(t.edge);
  const dot = px(0) + 30 + (px(1000) - px(0) - 60) * go;
  // Without the figures of the example the picture is shorter: it stands lower.
  const down = 70 * (1 - useAppear(t.period));
  const lane = (i: number, ps: number, p: number, color: string, label: React.ReactNode) => (
    <g>
      <rect x={X0} y={ROW[i]} width={Math.max(0, (px(ps) - X0) * p)} height={RH} rx={8} fill={color} fillOpacity={0.24} stroke={color} strokeWidth={2.5} />
      {p > 0.35 ? (
        <T x={X0 + 30} y={ROW[i] + RH / 2} size={30} weight={700}>{label}</T>
      ) : null}
    </g>
  );

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
      {/* two flip-flops and the logic between them */}
      <line x1={X0} x2={X1} y1={WIRE} y2={WIRE} stroke={THEME.textSecondary} strokeWidth={3} />
      <Cloud x={600} y={0} w={560} h={150} color={go > 0.25 && go < 0.75 ? THEME.textPrimary : THEME.textSecondary} />
      <Lines x={880} y={112} lines={[zh ? "組合邏輯" : "combinational logic"]} size={32} weight={700} />
      <g transform={`translate(${X0 - 116 * FF} ${FY}) scale(${FF})`}><FlipFlop x={0} y={0} /></g>
      <g transform={`translate(${X1 + 24 * FF} ${FY}) scale(${FF})`}><FlipFlop x={0} y={0} /></g>
      <Appear at={t.wrong}>
        <rect x={X1 + 24 * FF} y={FY} width={92 * FF} height={104 * FF} rx={5} fill="none" stroke={THEME.red} strokeWidth={6} />
      </Appear>
      <Appear at={t.leave}>
        <rect x={dot - 48} y={WIRE - 23} width={96} height={46} rx={23} fill="#13294B" stroke={THEME.textPrimary} strokeWidth={3} />
        <T x={dot} y={WIRE} size={26} weight={700} anchor="middle">{zh ? "資料" : "data"}</T>
      </Appear>

      {/* one clock for both */}
      <path
        d={`M${X0 - 140 * FF},${FY + 78 * FF} V${CLK} H${X1} V${FY + 78 * FF}`}
        fill="none" stroke={THEME.textMuted} strokeWidth={3} strokeLinejoin="round"
      />
      <T x={X0 + 24} y={CLK + 32} size={26} color={THEME.textMuted} mono>clk</T>
      <ClockWave edges={[X0, X1]} y={264} h={62} />
      <g opacity={lit}>
        {[X0, X1].map((x, i) => (
          <g key={x} opacity={i ? useAppear(t.before) : 1}>
            <line x1={x} x2={x} y1={250} y2={AXIS} stroke={THEME.textPrimary} strokeWidth={3} strokeDasharray="4 7" />
          </g>
        ))}
      </g>

      {/* the time the data takes */}
      {lane(0, 900, go, THEME.cobalt, useAppear(t.early) > 0.5 ? (zh ? "900 ps 到" : "arrives at 900 ps") : zh ? "資料在路上" : "data on its way")}
      <Appear at={t.late} until={t.setup}>
        <T x={X1 - 24} y={ROW[1] + RH / 2} size={28} weight={700} color={SETUP} anchor="end">{zh ? "剛好壓線：不行" : "right at the edge: too late"}</T>
      </Appear>
      <Appear at={t.setup}>
        <rect x={px(970)} y={ROW[0] - 24} width={px(1000) - px(970)} height={AXIS - ROW[0] + 24} fill={SETUP} fillOpacity={0.34} stroke={SETUP} strokeWidth={2.5} />
        <Appear at={-1} until={t.thirty}>
          <T x={px(970) - 14} y={ROW[0] - 40} size={30} weight={700} color={SETUP} anchor="end">setup time</T>
        </Appear>
        <Appear at={t.thirty + 0.35}>
          <T x={px(970) - 14} y={ROW[0] - 40} size={30} weight={700} color={SETUP} anchor="end">setup time 30 ps</T>
        </Appear>
        <Arrow points={[[px(970) - 8, ROW[0] - 40], [px(985), ROW[0] - 40], [px(985), ROW[0] - 24]]} color={SETUP} head={false} />
        <Appear at={t.setup + 0.35} until={t.period}>
          <T x={px(970) - 24} y={ROW[1] + RH / 2} size={28} weight={600} color={THEME.textSecondary} anchor="end">
            {zh ? "這段時間裡，資料要已經穩定" : "during this time the data must already be stable"}
          </T>
        </Appear>
      </Appear>
      <Appear at={t.slack}>
        <rect x={px(900) + 3} y={ROW[0]} width={px(970) - px(900) - 6} height={RH} rx={6} fill={THEME.emerald} fillOpacity={0.3} stroke={THEME.emerald} strokeWidth={2.5} />
        <T x={px(935)} y={ROW[0] + RH / 2} size={28} weight={700} color={THEME.emerald} anchor="middle">70</T>
        <T x={X1 + 26} y={ROW[0] + 22} size={28} weight={700} color={THEME.emerald}>slack</T>
        <T x={X1 + 26} y={ROW[0] + 60} size={32} weight={700} color={THEME.emerald}>+70 ps</T>
        <Mark x={X1 + 184} y={ROW[0] + 40} ok scale={0.62} />
      </Appear>
      <Appear at={t.negative}>
        {lane(1, 990, second, THEME.red, zh ? "990 ps 才到" : "arrives at 990 ps")}
      </Appear>
      <Appear at={t.negative + 0.9}>
        <T x={X1 + 26} y={ROW[1] + 22} size={28} weight={700} color={THEME.red}>slack</T>
        <T x={X1 + 26} y={ROW[1] + 60} size={32} weight={700} color={THEME.red}>−20 ps</T>
        <Mark x={X1 + 184} y={ROW[1] + 40} ok={false} scale={0.62} />
      </Appear>
      <Appear at={t.wrong}>
        <T x={px(960)} y={ROW[1] + RH / 2} size={28} weight={700} color={THEME.red} anchor="end">
          {zh ? "後面的 flip-flop 可能存到錯的值" : "the second flip-flop may capture the wrong value"}
        </T>
      </Appear>

      {/* the figures of the example */}
      <line x1={X0} x2={X1} y1={AXIS} y2={AXIS} stroke={THEME.textMuted} strokeWidth={3} opacity={lit} />
      <Appear at={t.period + 0.35}>
        <T x={X0} y={AXIS + 28} size={28} mono anchor="middle">0</T>
        <T x={X1 + 8} y={AXIS + 28} size={28} mono>1,000 ps</T>
        <Span x1={X0} x2={X1} y={AXIS + 56} label={zh ? "週期 1,000 ps" : "clock period 1,000 ps"} />
      </Appear>
      <Appear at={t.latest}>
        <line x1={px(970)} x2={px(970)} y1={ROW[0] - 24} y2={AXIS + 12} stroke={SETUP} strokeWidth={4} />
        <T x={px(970) + 6} y={AXIS + 28} size={28} weight={700} color={SETUP} anchor="end">
          {zh ? "最晚 " : "latest "}
          <tspan fontFamily={THEME.fontMono}>970</tspan>
        </T>
      </Appear>
      </g>
      <Appear at={t.period + 0.35}>
        <Source>{zh ? "舉例用的數字，不是 CVA6 的；圖上的時間照比例" : "Figures for the example, not CVA6's; times are drawn to scale"}</Source>
      </Appear>
    </Stage>
  );
};
