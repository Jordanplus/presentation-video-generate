import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { EXTRA } from "./ch05_s01";
import { BAR_H, PathChart, type PathId, type PathStyle } from "./ch05_s03";

/* The paths of the previous scene, narrower. */
const X = 312;
const LINE = 640;
const SCALE = 1.2;
const CY = 52;
const PITCH = 62;
const FREE = THEME.textSecondary; // a cut that costs next to nothing

/* One path cut against all of them cut. */
const TX = 1090;
const LW = 206;
const CW = (W - TX - LW) / 2;
const colX = (k: number) => TX + LW + k * CW;
const HEAD = 104;
const RH = 104;
const rowY = (i: number) => HEAD + i * RH;

export const Ch05S05: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    together: at("得一起切", "you'd have to cut all"),
    four: at("load、乘法器", "four places would each"),
    load: at("load、乘法器", "the load, the multiplier"),
    mul: at("乘法器、取指令", "the multiplier, instruction"),
    fetch: at("取指令，還有", "instruction fetch, and"),
    addr: at("load 和 store 的位址計算", "address calculation"),
    free: at("再改幾個", "Add a few changes"),
    period: at("1,000 ps 左右", "the period might reach"),
    cycles: at("估計多 12%", "12 to 21 percent more"),
    gain: at("和做完案例一的版本相比", "roughly 10 to 21"),
    none: at("這些都是估計", "These are estimates"),
    each: at("每一處都要改 RTL", "Every cut also means"),
    verify: at("重新驗證", "verification, so"),
    hold: at("專案決定先不做", "the project is holding off"),
  };
  const cuts: Record<PathId, number> = {
    load: useAppear(t.load),
    mul: useAppear(t.mul),
    fetch: useAppear(t.fetch),
    addr: useAppear(t.addr),
    queue: useAppear(t.load + 0.3),
    div: useAppear(t.free),
    alu: useAppear(t.free + 0.3),
    perf: useAppear(t.free + 0.6),
    csr: useAppear(t.free + 0.9),
  };
  const slow: PathId[] = ["load", "mul", "fetch", "addr", "queue"];
  const p = interpolate(sec, [t.period, t.period + 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const picking = useAppear(t.load) * (1 - useAppear(t.free));
  const style = (id: PathId): PathStyle => ({
    on: slow.includes(id) ? 1 - picking * 0.7 * (1 - cuts[id]) : 1 - picking,
    cut: cuts[id],
    cutColor: slow.includes(id) ? EXTRA : FREE,
    rest: 1 - p,
    estimated: p,
  });
  const none = useAppear(t.none);
  const cell = (k: number, i: number, lines: string[], color: string = THEME.textPrimary, small?: string) => (
    <g>
      <T x={colX(k) + CW / 2} y={rowY(i) + RH / 2 - (small ? 16 : 0)} size={zh ? 32 : 30} weight={700} color={color} anchor="middle">
        {lines[0]}
      </T>
      {small ? (
        <T x={colX(k) + CW / 2} y={rowY(i) + RH / 2 + 24} size={22} color={THEME.textSecondary} anchor="middle">
          {small}
        </T>
      ) : null}
    </g>
  );

  return (
    <Stage scene={scene}>
      {/* the paths */}
      <T x={LINE} y={18} size={26} weight={700} anchor="middle">
        {zh ? "目標 1,000 ps" : "target: 1,000 ps"}
      </T>
      <PathChart zh={zh} x={X} y={CY} line={LINE} scale={SCALE} pitch={PITCH} style={style} slack={0} />
      <line x1={LINE} x2={LINE} y1={38} y2={CY + 8 * PITCH + BAR_H + 10} stroke={THEME.textPrimary} strokeWidth={4} strokeDasharray="10 7" />
      <Appear at={t.together} until={t.period}>
        <polyline points={`1024,${CY} 1038,${CY} 1038,${CY + 8 * PITCH + BAR_H} 1024,${CY + 8 * PITCH + BAR_H}`} fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
      </Appear>
      <Appear at={t.four}>
        <rect x={X} y={632} width={12} height={46} rx={3} fill={EXTRA} />
        <T x={X + 28} y={655} size={26} weight={700} color={EXTRA}>
          {zh ? "4 處多一級，週期數會變多（指令佇列和 load 同一條）" : "4 more stages, more cycles (queue: same path as load)"}
        </T>
      </Appear>
      <Appear at={t.free}>
        <rect x={X} y={688} width={12} height={46} rx={3} fill={FREE} />
        <T x={X + 28} y={711} size={26} weight={700} color={FREE}>
          {zh ? "其他幾處：幾乎不影響週期數" : "elsewhere: next to no extra cycles"}
        </T>
      </Appear>
      <Appear at={t.period + 1.2}>
        <T x={LINE + 26} y={CY + 4 * PITCH + BAR_H / 2} size={30} weight={700}>
          {zh ? "全部縮到約 1,000 ps" : "all down to about 1,000 ps"}
        </T>
        <T x={LINE + 26} y={CY + 4 * PITCH + BAR_H / 2 + 42} size={26} weight={600} color={THEME.textSecondary}>
          {zh ? "估計" : "estimated"}
        </T>
      </Appear>

      {/* the comparison */}
      <Box x={TX} y={0} w={W - TX} h={HEAD + 3 * RH} color={THEME.textMuted} />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={TX} x2={W} y1={rowY(i)} y2={rowY(i)} stroke={THEME.textMuted} strokeOpacity={0.45} strokeWidth={2} />
      ))}
      <line x1={colX(0)} x2={colX(0)} y1={0} y2={rowY(3)} stroke={THEME.textMuted} strokeOpacity={0.45} strokeWidth={2} />
      <line x1={colX(1)} x2={colX(1)} y1={0} y2={rowY(3)} stroke={THEME.textMuted} strokeOpacity={0.45} strokeWidth={2} />
      {(zh ? [["週期長度"], ["CoreMark", "週期數"], ["結果"]] : [["Clock", "period"], ["CoreMark", "cycles"], ["Result"]]).map((l, i) =>
        l.map((s, k) => (
          <T key={s} x={TX + 22} y={rowY(i) + RH / 2 + (k - (l.length - 1) / 2) * 34} size={26} weight={600} color={THEME.textSecondary}>
            {s}
          </T>
        )),
      )}
      <T x={colX(0) + CW / 2} y={36} size={30} weight={700} anchor="middle">
        {zh ? "只切 load" : "Load only"}
      </T>
      <T x={colX(0) + CW / 2} y={74} size={24} color={THEME.textSecondary} anchor="middle">
        {zh ? "實測" : "measured"}
      </T>
      {cell(0, 0, ["1,307 ps"])}
      {cell(0, 1, [zh ? "多 9.0%" : "9.0% more"], EXTRA)}
      {cell(0, 2, [zh ? "變慢" : "slower"], EXTRA)}
      <Appear at={t.together}>
        <T x={colX(1) + CW / 2} y={36} size={30} weight={700} anchor="middle">
          {zh ? "一起切" : "All together"}
        </T>
        <T x={colX(1) + CW / 2} y={74} size={24} color={THEME.textSecondary} anchor="middle">
          {zh ? "估計" : "estimated"}
        </T>
      </Appear>
      <Appear at={t.period}>{cell(1, 0, [zh ? "約 1,000 ps" : "≈ 1,000 ps"])}</Appear>
      <Appear at={t.cycles}>{cell(1, 1, [zh ? "多 12–21%" : "12–21% more"], EXTRA)}</Appear>
      <Appear at={t.gain}>{cell(1, 2, [zh ? "快 10–21%" : "10–21% faster"], THEME.emerald, zh ? "和做完案例一相比" : "vs. the Case 1 design")}</Appear>
      <g opacity={none}>
        <rect x={colX(1) + 4} y={4} width={CW - 8} height={rowY(3) - 8} rx={10} fill="none" stroke={THEME.textPrimary} strokeWidth={4} strokeDasharray="12 9" />
        <T x={colX(1) + CW / 2} y={rowY(3) + 32} size={28} weight={700} anchor="middle">
          {zh ? "沒有做出來" : "not built"}
        </T>
      </g>

      {/* what every cut asks for */}
      <Appear at={t.each}>
        <T x={TX} y={rowY(3) + 88} size={28} weight={700}>
          {zh ? "每一處都要" : "Every cut needs"}
        </T>
        <Box x={TX} y={rowY(3) + 116} w={300} h={76} color={THEME.cobalt} strokeWidth={3} />
        <T x={TX + 150} y={rowY(3) + 154} size={28} weight={700} anchor="middle">
          {zh ? "改 RTL" : "RTL changes"}
        </T>
      </Appear>
      <Appear at={t.verify}>
        <Arrow points={[[TX + 306, rowY(3) + 154], [TX + 372, rowY(3) + 154]]} color={THEME.textPrimary} />
        <Box x={TX + 378} y={rowY(3) + 116} w={W - TX - 378} h={76} color={THEME.cobalt} strokeWidth={3} />
        <T x={(TX + 378 + W) / 2} y={rowY(3) + 154} size={28} weight={700} anchor="middle">
          {zh ? "重新驗證" : "verification again"}
        </T>
      </Appear>
      <Appear at={t.hold}>
        <Box x={TX} y={rowY(3) + 216} w={W - TX} h={88} color={THEME.textPrimary} strokeWidth={4} />
        <T x={(TX + W) / 2} y={rowY(3) + 260} size={38} weight={700} anchor="middle">
          {zh ? "專案的決定：先不做" : "The project: not for now"}
        </T>
      </Appear>
      <Source>
        {zh ? "估計值出自專案的評估報告。再往下的限制：ALU 的 bypass 迴圈約 980 ps" : "Estimates from the project's study. The next limit below that: the ALU bypass loop, about 980 ps"}
      </Source>
    </Stage>
  );
};
