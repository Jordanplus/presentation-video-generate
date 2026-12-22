import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { EXTRA } from "./ch05_s01";

/* The worst paths of the core at a 1,000 ps target, grouped by circuit, worst first: 2026-12-10-pipeline-depth.md, section 2. */
export type PathId = "fetch" | "load" | "div" | "alu" | "perf" | "queue" | "addr" | "csr" | "mul";
export const paths = (zh: boolean): Array<{ id: PathId; name: string; late: number }> => [
  { id: "fetch", name: zh ? "取指令" : "Instruction fetch", late: 305.9 },
  { id: "load", name: zh ? "load 的結果" : "Load result", late: 305.8 },
  { id: "div", name: zh ? "除法器" : "Divider", late: 305.5 },
  { id: "alu", name: "ALU", late: 305.5 },
  { id: "perf", name: zh ? "效能計數器" : "Performance counters", late: 304.7 },
  { id: "queue", name: zh ? "指令佇列" : "Instruction queue", late: 301.3 },
  { id: "addr", name: zh ? "load／store 位址" : "Load/store address", late: 299.6 },
  { id: "csr", name: "CSR", late: 298.8 },
  { id: "mul", name: zh ? "乘法器" : "Multiplier", late: 296.8 },
];
export const PITCH = 51;
export const BAR_H = 38;

export interface PathStyle {
  /** brightness of the row */
  on?: number;
  /** 0 to 1: a register stage appears in the middle */
  cut?: number;
  cutColor?: string;
  /** what is left of the part beyond the line */
  rest?: number;
  /** drawn as an estimate */
  estimated?: number;
  color?: string;
  /** replaces the slack at the end of the bar */
  note?: string;
}

/** One bar per path: up to the line the data is in time, the part beyond the line is too late. To scale beyond the line only. */
export const PathChart: React.FC<{ zh: boolean; x: number; y: number; line: number; scale: number; count?: number; style: (id: PathId) => PathStyle; slack?: number; pitch?: number }> = ({
  zh, x, y, line, scale, count = 9, style, slack = 1, pitch = PITCH,
}) => (
  <g>
    {paths(zh).map((p, i) => {
      const o = Math.max(0, Math.min(1, count - i));
      const { on = 1, cut = 0, cutColor = EXTRA, rest = 1, estimated = 0, color = p.id === "load" ? INSN.ld : THEME.cobalt, note } = style(p.id);
      const top = y + i * pitch;
      const mid = top + BAR_H / 2;
      const end = line + p.late * scale * rest;
      const c = x + (line - x) / 2;
      return o > 0 ? (
        <g key={p.id} opacity={o * (0.3 + 0.7 * on)}>
          <T x={x - 22} y={mid} size={27} weight={700} anchor="end" color={p.id === "load" ? INSN.ld : THEME.textPrimary}>
            {p.name}
          </T>
          <rect x={x} y={top} width={line - x} height={BAR_H} fill={color} fillOpacity={0.34 * (1 - estimated)} />
          <rect x={line} y={top} width={Math.max(0, end - line)} height={BAR_H} fill={color} fillOpacity={0.8} />
          {estimated ? <rect x={x} y={top} width={end - x} height={BAR_H} fill={color} fillOpacity={0.16 * estimated} stroke={color} strokeOpacity={estimated} strokeWidth={2.5} strokeDasharray="8 7" /> : null}
          {cut ? (
            <g opacity={cut}>
              <rect x={c - 14} y={top - 2} width={28} height={BAR_H + 4} fill={THEME.bgCardSolid} />
              <rect x={c - 6} y={top - 5} width={12} height={BAR_H + 10} rx={3} fill={cutColor} />
            </g>
          ) : null}
          {slack ? (
            <g opacity={slack}>
              <T x={end + 16} y={mid} size={25} weight={600} mono={!note} color={note ? THEME.textSecondary : THEME.textPrimary}>
                {note ?? `−${p.late.toFixed(1)}`}
              </T>
            </g>
          ) : null}
        </g>
      ) : null;
    })}
  </g>
);

const X = 330;
const LINE = 800;
const SCALE = 2;
const CY = 252;

/* The two measured periods: large first, then at the top to make room for the paths. */
const PERIODS = [1323, 1307];
const FULL = 1000 / 1323;

export const Ch05S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    before: at("案例一修改之前", "from before the Case 1"),
    core: at("當時核心單獨", "when the core on its own"),
    cut: at("load 多切一級", "With the extra load stage"),
    after: at("得到 1,307", "it came to 1,307"),
    pct: at("只縮短 1.2%", "just 1.2 percent shorter"),
    why: at("為什麼這麼少", "Why so little"),
    many: at("因為 load 只是", "Because the load is only"),
    target: at("把目標週期設成", "Set the target to"),
    group: at("再把來不及的路徑", "group the failing paths"),
    ten: at("最差的 10 組", "the ten worst groups"),
    within: at("相差不到 10 ps", "within 10 picoseconds"),
    fetch: at("取指令、ALU", "Instruction fetch"),
    alu: at("ALU、除法器", "the ALU, the divider"),
    div: at("除法器、乘法器", "the divider, and"),
    mul: at("乘法器，全都", "and the multiplier are"),
    shorten: at("切短了 load", "Shorten the load path"),
    rest: at("其他幾條還是一樣長", "the rest are as long as ever"),
    barely: at("所以週期幾乎沒有動", "so the period barely moves"),
  };
  const go = (from: number, d: number) => interpolate(sec, [from, from + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const up = go(t.why, 0.7);
  const mix = (a: number, b: number) => a + (b - a) * up;
  const bar = { h: mix(108, 48), y: [mix(150, 36), mix(400, 92)], x: X };
  const length = go(t.cut + 0.5, Math.max(0.5, t.after - t.cut - 0.5));
  const widths = [PERIODS[0] * FULL, PERIODS[0] * FULL + (PERIODS[1] - PERIODS[0]) * FULL * length];
  const target = useAppear(t.target);
  const cut = useAppear(t.shorten);
  const rest = useAppear(t.rest);
  const named: Partial<Record<PathId, number>> = { fetch: useAppear(t.fetch), alu: useAppear(t.alu), div: useAppear(t.div), mul: useAppear(t.mul) };
  const naming = useAppear(t.fetch) * (1 - useAppear(t.shorten - 0.2));
  const shrink = 1 - 0.55 * go(t.shorten + 0.2, 0.8);
  // the report names these five as unchanged after the cut
  const unchanged: PathId[] = ["fetch", "div", "alu", "perf", "mul"];
  const style = (id: PathId): PathStyle => {
    if (id === "load" || id === "queue")
      return { on: id === "load" ? 1 : 1 - naming, cut, rest: shrink, note: cut > 0.5 ? (id === "load" ? (zh ? "切成兩段" : "cut in two") : zh ? "和 load 同一條" : "same path") : undefined };
    const steady = unchanged.includes(id) ? 1 : 1 - rest;
    return { on: Math.min(1 - naming * (1 - (named[id] ?? 0)), steady) };
  };

  return (
    <Stage scene={scene}>
      {/* the two periods */}
      <T x={X} y={mix(110, 14)} size={mix(34, 26)} weight={700}>
        {zh ? "核心單獨的最短週期" : "Shortest clock period of the core on its own"}
      </T>
      {(zh ? ["原本", "load 多一級"] : ["Original", "Extra load stage"]).map((l, i) => {
        const c = bar.y[i] + bar.h / 2;
        const s = i ? t.cut : -1;
        return (
          <Appear key={l} at={s}>
            <T x={X - 22} y={c} size={zh ? 34 : 32} weight={700} anchor="end" color={i ? EXTRA : THEME.textPrimary}>
              {l}
            </T>
            <rect x={X} y={bar.y[i]} width={widths[i]} height={bar.h} rx={6} fill={i ? EXTRA : THEME.cobalt} fillOpacity={0.7} />
            <Appear at={i ? t.after : t.core}>
              <T x={X + widths[i] + 24} y={c} size={mix(54, 38)} weight={700}>
                {i ? "1,307 ps" : "1,323 ps"}
              </T>
            </Appear>
          </Appear>
        );
      })}
      <Appear at={t.before} until={t.why}>
        <T x={X} y={292} size={28} color={THEME.textSecondary}>
          {zh ? "案例一修改之前的 RTL" : "RTL from before the Case 1 changes"}
        </T>
      </Appear>
      <Appear at={t.cut} until={t.why}>
        {(zh ? ["RTL：參數改成 1", "重新合成", "重新分析時序"] : ["RTL: parameter = 1", "synthesize again", "analyze timing again"]).map((l, i) => (
          <g key={l}>
            <Box x={X + i * 370} y={552} w={320} h={70} color={THEME.textMuted} />
            <T x={X + i * 370 + 160} y={587} size={28} weight={600} anchor="middle">
              {l}
            </T>
            {i ? <Arrow points={[[X + i * 370 - 46, 587], [X + i * 370 - 6, 587]]} color={THEME.textPrimary} /> : null}
          </g>
        ))}
      </Appear>
      <Appear at={t.pct}>
        <T x={W} y={mix(587, 116)} size={mix(50, 38)} weight={700} anchor="end" color={EXTRA}>
          {zh ? "只短 1.2%" : "1.2% shorter"}
        </T>
      </Appear>

      {/* the paths */}
      <Appear at={t.many}>
        <PathChart zh={zh} x={X} y={CY} line={LINE} scale={SCALE} count={sec < t.many ? 0 : 1 + (sec - t.many) * 5} style={style} slack={useAppear(t.group)} />
      </Appear>
      <Appear at={t.many} until={t.target}>
        <T x={X} y={214} size={30} weight={700}>
          {zh ? "核心裡的慢路徑" : "Slow paths in the core"}
        </T>
      </Appear>
      <Appear at={t.target + 0.2}>
        <T x={0} y={186} size={27} weight={700}>
          {zh ? "目標週期 1,000 ps" : "Target period: 1,000 ps"}
        </T>
        <line x1={LINE} x2={LINE} y1={206} y2={CY + 9 * PITCH} stroke={THEME.textPrimary} strokeWidth={4} strokeDasharray="10 7" opacity={target} />
        <T x={LINE - 18} y={222} size={26} weight={700} anchor="end">
          {zh ? "趕得上" : "in time"}
        </T>
        <T x={LINE + 18} y={222} size={26} weight={700} color={THEME.textPrimary}>
          {zh ? "來不及的部分：slack（ps）" : "too late: slack (ps)"}
        </T>
      </Appear>
      <Appear at={t.ten} until={t.shorten - 0.2}>
        <polyline points={`1560,${CY} 1574,${CY} 1574,${CY + 8 * PITCH + BAR_H} 1560,${CY + 8 * PITCH + BAR_H}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
      </Appear>
      <Appear at={t.within} until={t.shorten - 0.2}>
        {(zh ? ["最差的 10 組", "相差不到", "10 ps"] : ["10 worst groups:", "less than", "10 ps apart"]).map((l, i) => (
          <T key={l} x={1594} y={CY + 170 + i * 44} size={zh ? 32 : 25} weight={700}>
            {l}
          </T>
        ))}
      </Appear>
      <Appear at={t.rest}>
        <line x1={LINE + 296.8 * SCALE} x2={LINE + 296.8 * SCALE} y1={CY - 14} y2={CY + 9 * PITCH} stroke={EXTRA} strokeWidth={4} strokeDasharray="10 7" />
      </Appear>
      <Appear at={t.rest}>
        {(zh ? ["這幾條", "沒有變短"] : ["these are", "still as long"]).map((l, i) => (
          <T key={l} x={1594} y={CY + 146 + i * 42} size={30} weight={700}>
            {l}
          </T>
        ))}
      </Appear>
      <Appear at={t.barely}>
        {(zh ? ["週期幾乎", "沒有動"] : ["the period", "barely moves"]).map((l, i) => (
          <T key={l} x={1594} y={CY + 262 + i * 42} size={30} weight={700} color={EXTRA}>
            {l}
          </T>
        ))}
      </Appear>
      <T x={0} y={728} size={20} color={THEME.textMuted}>
        {zh
          ? "v1.0.0-rc3 的 RTL，pre-layout，tt。目前的 RTL 核心單獨是 1,364 ps，變慢的原因沒有逐條分析"
          : "RTL v1.0.0-rc3, pre-layout, tt. The core of the current RTL alone needs 1,364 ps; why it got slower has not been traced path by path"}
      </T>
      <Appear at={t.many}>
        <Source>
          {zh
            ? "報告的表列出 9 組。各組這麼接近，有一部分是時序修復工具把來不及的路徑都修到同一個目標。只有「來不及」的部分照比例，切開之後的長度是示意"
            : "The report's table lists 9 groups. They are this close partly because timing repair works every late path toward one target. Only the late part is to scale; cut length illustrative"}
        </Source>
      </Appear>
    </Stage>
  );
};
