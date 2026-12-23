import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { ClockWave } from "../ep01/ch06_s01";
import { Inverter, Nand } from "./ch02_s01";

const BW = 268;
const BH = 316;
const X = [0, 354, 832, 1186, 1540];
const LINE = 780; // where the project stops
const PIC = 128; // top of the 160 high picture in a box

/** The cells on the die; with `wired`, the metal between them. */
const Die: React.FC<{ x: number; wired?: boolean }> = ({ x, wired = false }) => {
  const rows = [[34, 22, 40, 26], [24, 44, 22, 32], [40, 24, 28, 30], [26, 32, 42, 22]];
  return (
    <g>
      <rect x={x} y={PIC} width={176} height={164} rx={6} fill="#060A14" stroke={THEME.textSecondary} strokeWidth={2.5} />
      {rows.map((r, j) => {
        let cx = x + 12;
        return r.map((w, i) => {
          const rect = <rect key={`${j}${i}`} x={cx} y={PIC + 14 + j * 38} width={w} height={22} rx={3} fill={THEME.cobalt} fillOpacity={0.55} stroke={THEME.textPrimary} strokeWidth={1.5} />;
          cx += w + 9;
          return rect;
        });
      })}
      {wired ? (
        <path
          d={`M${x + 28},${PIC + 25} V${PIC + 44} H${x + 88} V${PIC + 63} M${x + 100},${PIC + 25} V${PIC + 48} H${x + 146} V${PIC + 101} M${x + 24},${PIC + 63} V${PIC + 82} H${x + 74} V${PIC + 101} M${x + 116},${PIC + 101} V${PIC + 120} H${x + 60} V${PIC + 139} M${x + 146},${PIC + 101} V${PIC + 124} H${x + 100} V${PIC + 139}`}
          fill="none" stroke={THEME.amber} strokeWidth={3.5} strokeLinejoin="round"
        />
      ) : null}
    </g>
  );
};

const Wafer: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <circle cx={x} cy={y} r={82} fill="#16213A" stroke={THEME.textSecondary} strokeWidth={3} />
    {Array.from({ length: 36 }, (_, i) => [(i % 6) - 2.5, Math.floor(i / 6) - 2.5]).filter(([a, b]) => (Math.abs(a) + 0.5) ** 2 + (Math.abs(b) + 0.5) ** 2 < 10.5).map(([a, b]) => (
      <rect key={`${a},${b}`} x={x + a * 24 - 10} y={y + b * 24 - 10} width={20} height={20} rx={2} fill={THEME.cobalt} fillOpacity={0.6} stroke={THEME.textPrimary} strokeWidth={1.5} />
    ))}
  </g>
);

const CY = 474;
const CARD = 456;
const CH = 270;
const cardX = (i: number) => i * (CARD + 22);

export const Ch01S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    count: at("跑 RTL 模擬就數得出來", "We can count cycles"),
    period: at("要先變成邏輯閘", "we need logic gates first"),
    synth: at("第一步是合成", "First, synthesis"),
    netlist: at("結果叫 netlist", "The result is called a netlist"),
    place: at("接著是 placement", "Next, placement"),
    route: at("然後是繞線", "and routing connects"),
    fab: at("把設計交給晶圓廠", "the design goes to the fab"),
    tape: at("叫 tape-out", "That handoff is called"),
    stops: at("只做到 placement 之前", "stops just before placement"),
    does1: at("合成、時序分析", "it does synthesis"),
    does2: at("時序分析，加上", "timing analysis, and"),
    does3: at("功耗估算", "a power estimate"),
    pre: at("這時候量到的數字", "Numbers taken at this point"),
    three: at("我們會看三件事", "We'll look at three things"),
    ppa: at("合起來就是", "or PPA"),
  };
  const ask = zh ? [at("跑多快", ""), at("耗多少電", ""), at("佔多大面積", "")] : [cueAt(scene, "performance"), cueAt(scene, "power, and area"), cueAt(scene, "area, or PPA")];
  const name = zh ? [at("performance", ""), at("power、area", ""), at("area，合起來", "")] : ask;
  const lit = [1, useAppear(t.period), useAppear(t.place), useAppear(t.route), useAppear(t.fab)];
  const stop = useAppear(t.stops);
  const ppa = useAppear(t.ppa);
  // The flow stands lower until the three cards need the room.
  const low = interpolate(sec, [t.three - 0.5, t.three + 0.25], [150, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const steps = [
    { name: "RTL", sub: zh ? "對硬體的描述" : "a description", pic: null },
    { name: zh ? "合成" : "Synthesis", sub: zh ? "換成邏輯閘和連線" : "a network of gates", pic: null },
    { name: "Placement", sub: zh ? "每個閘放在哪裡" : "where each gate sits", pic: <Die x={X[2] + 46} /> },
    { name: zh ? "繞線" : "Routing", sub: zh ? "用金屬線接起來" : "metal wires", pic: <Die x={X[3] + 46} wired /> },
    { name: "Tape-out", sub: zh ? "交給晶圓廠製造" : "off to the fab", pic: <Wafer x={X[4] + BW / 2} y={PIC + 82} /> },
  ];
  const does: Array<[string, number, number]> = zh
    ? [["合成", 172, 118], ["時序分析", 306, 168], ["功耗估算", 490, 168]]
    : [["synthesis", 200, 140], ["timing analysis", 352, 200], ["power estimate", 564, 200]];
  const cards = [
    { name: "Performance", ask: zh ? "跑多快" : "how fast it runs" },
    { name: "Power", ask: zh ? "耗多少電" : "how much power it uses" },
    { name: "Area", ask: zh ? "佔多大面積" : "how much silicon it takes" },
  ];
  const wire = { fill: "none", stroke: THEME.textSecondary, strokeWidth: 3 };

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${low})`}>
        {/* the part the project covers */}
        <g opacity={stop}>
          <rect x={-14} y={-8} width={LINE + 14} height={440} rx={16} fill={THEME.cobalt} fillOpacity={0.16} />
          <line x1={LINE} x2={LINE} y1={-8} y2={440} stroke={THEME.textPrimary} strokeWidth={4} strokeDasharray="12 9" />
        </g>
        {steps.map((s, i) => {
          const past = i > 1 ? 1 - 0.6 * stop : 1;
          return (
            <g key={s.name} opacity={(0.35 + 0.65 * lit[i]) * past}>
              <Box x={X[i]} y={0} w={BW} h={BH} color={THEME.borderGlow} />
              <T x={X[i] + BW / 2} y={40} size={36} weight={700} anchor="middle">{s.name}</T>
              <g opacity={i ? lit[i] : 1}>
                <T x={X[i] + BW / 2} y={88} size={24} color={THEME.textSecondary} anchor="middle">{s.sub}</T>
                {s.pic}
              </g>
              {i === 0 ? (
                <g>
                  <rect x={12} y={PIC + 14} width={BW - 24} height={136} rx={10} fill="#060A14" stroke={THEME.borderSubtle} strokeWidth={2} />
                  <T x={BW / 2} y={PIC + 82} size={22} mono anchor="middle">assign y = a & b;</T>
                </g>
              ) : null}
              {i === 1 ? (
                <g opacity={lit[1]}>
                  <path d={`M${X[1] + 22},${PIC + 62} H${X[1] + 54} M${X[1] + 22},${PIC + 100} H${X[1] + 54} M${X[1] + 145},${PIC + 81} H${X[1] + 160} M${X[1] + 220},${PIC + 81} H${X[1] + 246}`} {...wire} />
                  <T x={X[1] + 30} y={PIC + 42} size={24} mono anchor="middle">a</T>
                  <T x={X[1] + 30} y={PIC + 122} size={24} mono anchor="middle">b</T>
                  <Nand x={X[1] + 54} y={PIC + 81} scale={0.8} />
                  <Inverter x={X[1] + 160} y={PIC + 81} scale={0.7} />
                  <T x={X[1] + 236} y={PIC + 58} size={24} mono anchor="middle">y</T>
                </g>
              ) : null}
            </g>
          );
        })}
        {[0, 2, 3].map((i) => (
          <g key={i} opacity={i ? 1 - 0.6 * stop : 1}><Arrow points={[[X[i] + BW + 10, BH / 2], [X[i + 1] - 10, BH / 2]]} width={4} /></g>
        ))}
        <Appear at={-1} until={t.stops}><Arrow points={[[X[1] + BW + 10, BH / 2], [X[2] - 10, BH / 2]]} width={4} /></Appear>
        <Appear at={t.stops}><Arrow points={[[X[1] + BW + 10, BH / 2], [LINE - 12, BH / 2]]} width={4} /></Appear>
        {/* where each of the two numbers comes from */}
        {[t.count, t.period].map((on, i) => (
          <Appear key={i} at={on} until={t.stops - 0.35}>
            <T x={X[i] + BW / 2} y={354} size={28} weight={700} color={THEME.amber} anchor="middle">{(zh ? ["數得出週期數", "算得出週期長度"] : ["gives cycle count", "gives cycle length"])[i]}</T>
          </Appear>
        ))}
        <Appear at={t.netlist}>
          <T x={(X[1] + BW + LINE) / 2 - 2} y={BH / 2 - 30} size={28} weight={700} color={THEME.cyan} anchor="middle">netlist</T>
        </Appear>
        <Appear at={t.stops}>
          <T x={0} y={354} size={30} weight={700}>{zh ? "這個專案：" : "This project:"}</T>
          <T x={LINE + 52} y={354} size={30} weight={700} color={THEME.textMuted}>{zh ? "這裡沒有做" : "not done here"}</T>
        </Appear>
        {does.map(([l, px, pw], i) => (
          <Appear key={l} at={[t.does1, t.does2, t.does3][i]}>
            <rect x={px} y={332} width={pw} height={44} rx={22} fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.cobalt} strokeWidth={2} />
            <T x={px + pw / 2} y={354} size={24} weight={700} anchor="middle">{l}</T>
          </Appear>
        ))}
        <Appear at={t.pre}>
          <T x={0} y={404} size={30} weight={700}>
            {zh ? "這時候的數字：" : "Numbers at this point: "}
            <tspan fill={THEME.cyan}>pre-layout</tspan>
          </T>
        </Appear>
      </g>

      {/* the three measures */}
      {cards.map((c, i) => {
        const x = cardX(i);
        return (
          <Appear key={c.name} at={Math.max(ask[i], t.three + 0.6)}>
            <Box x={x} y={CY} w={CARD} h={CH} color={THEME.borderGlow} />
            <T x={x + 28} y={CY + 98} size={28} weight={600} color={THEME.textSecondary}>{c.ask}</T>
            <Appear at={name[i]}>
              <T x={x + 28} y={CY + 46} size={44} weight={700}>
                <tspan fill={ppa > 0 ? THEME.cyan : THEME.textPrimary}>{c.name[0]}</tspan>
                {c.name.slice(1)}
              </T>
            </Appear>
            {i === 0 ? <ClockWave edges={[x + 60, x + 172, x + 284, x + 396]} y={CY + 156} h={70} /> : null}
            {i === 1 ? <path d={`M${x + 240},${CY + 134} L${x + 188},${CY + 200} H${x + 224} L${x + 206},${CY + 250} L${x + 266},${CY + 180} H${x + 230} Z`} fill={THEME.amber} fillOpacity={0.3} stroke={THEME.amber} strokeWidth={3} strokeLinejoin="round" /> : null}
            {i === 2 ? (
              <g>
                <rect x={x + 178} y={CY + 136} width={100} height={100} fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.textPrimary} strokeWidth={3} />
                <path d={`M${x + 178},${CY + 252} H${x + 278} M${x + 162},${CY + 136} V${CY + 236}`} stroke={THEME.textSecondary} strokeWidth={3} />
                <path d={`M${x + 178},${CY + 245} v14 M${x + 278},${CY + 245} v14 M${x + 155},${CY + 136} h14 M${x + 155},${CY + 236} h14`} stroke={THEME.textSecondary} strokeWidth={3} />
              </g>
            ) : null}
          </Appear>
        );
      })}
      <Appear at={t.ppa}>
        <T x={(cardX(2) + CARD + W) / 2} y={CY + CH / 2} size={130} weight={700} color={THEME.cyan} anchor="middle">PPA</T>
      </Appear>
    </Stage>
  );
};
