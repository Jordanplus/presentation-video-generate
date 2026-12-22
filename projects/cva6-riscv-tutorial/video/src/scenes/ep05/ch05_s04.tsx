import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { EXTRA, Reg } from "./ch05_s01";

/* cycles x period = time, one row per design */
const COLS = [
  { x: 330, w: 440, max: 783633 },
  { x: 836, w: 380, max: 1323 },
  { x: 1282, w: 526, max: 1024 },
];
const ROWS = [
  { y: 52, v: [718855, 1323, 951] },
  { y: 176, v: [783633, 1307, 1024] },
];
const RH = 108;
const DY = 324; // the differences
const AY = 402; // answer
const AH = 128;
const DEC = 566; // decision
const DH = 164;

export const Ch05S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    c0: at("CoreMark 原本要", "CoreMark originally took"),
    c1: at("load 多一級之後是", "With the extra load stage"),
    dc: at("多了 9%", "or 9 percent more"),
    p: at("乘上各自的週期長度", "Multiply each by"),
    t0: at("原本大約 951", "about 951"),
    t1: at("後來大約 1,024", "and about 1,024"),
    dt: at("多花 7.7%", "7.7 percent more time"),
    answer: at("變慢", "slower"),
    fast: at("時脈快了 1.2%", "A clock that's 1.2"),
    nine: at("補不回多出來的", "can't make up for"),
    freq: at("不能只看頻率", "Neither frequency"),
    cyc: at("也不能只看週期數", "nor cycle count"),
    prod: at("要看兩個相乘", "The product is what counts"),
    decide: at("專案的結論是不加", "The project decided not"),
    stay: at("參數維持 0", "the parameter stays at 0"),
    measure: at("要量過才知道", "You only find that out"),
  };
  const shown = [
    [t.c0, t.p + 0.3, t.t0],
    [t.c1, t.p + 0.9, t.t1],
  ];
  const grow = (s: number) => interpolate(sec, [s, s + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slower = useAppear(t.answer);
  const weigh = [useAppear(t.nine), useAppear(t.fast), 0];
  const product = useAppear(t.prod);
  const heads = zh ? ["CoreMark 週期數", "一個週期的長度", "執行時間"] : ["CoreMark cycles", "Clock period", "Execution time"];
  const units = ["", " ps", " µs"];

  // The equations stand lower until the decision needs the bottom.
  const low = 100 * (1 - interpolate(sec, [t.decide - 0.4, t.decide + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) }));

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${low})`}>
      {COLS.map((c, k) => (
        <T key={k} x={c.x + c.w / 2} y={22} size={28} weight={700} color={THEME.textSecondary} anchor="middle">
          {heads[k]}
        </T>
      ))}
      {ROWS.map((r, i) => (
        <g key={i}>
          <T x={0} y={r.y + RH / 2} size={zh ? 36 : 32} weight={700} color={i ? EXTRA : THEME.textPrimary}>
            {i ? (zh ? "load 多一級" : "Extra load stage") : zh ? "原本" : "Original"}
          </T>
          {["×", "="].map((s, k) => (
            <T key={s} x={(COLS[k].x + COLS[k].w + COLS[k + 1].x) / 2} y={r.y + RH / 2} size={52} weight={700} anchor="middle">
              {s}
            </T>
          ))}
          {COLS.map((c, k) => (
            <g key={k}>
              <Box x={c.x} y={r.y} w={c.w} h={RH} color={THEME.textMuted} />
              <Appear at={shown[i][k]}>
                {/* the bar in the box is to scale within its column */}
                <rect x={c.x + 4} y={r.y + 4} width={(c.w - 8) * (r.v[k] / c.max) * grow(shown[i][k])} height={RH - 8} rx={9} fill={i ? EXTRA : THEME.cobalt} fillOpacity={i ? 0.42 : 0.55} />
                <T x={c.x + c.w / 2} y={r.y + RH / 2} size={48} weight={700} anchor="middle">
                  {`${k === 2 ? (zh ? "約 " : "≈ ") : ""}${r.v[k].toLocaleString("en-US")}${units[k]}`}
                </T>
              </Appear>
              {k === 2 ? <rect x={c.x} y={r.y} width={c.w} height={RH} rx={12} fill="none" stroke={THEME.textPrimary} strokeWidth={4.5} opacity={product} /> : null}
            </g>
          ))}
        </g>
      ))}

      {/* the differences */}
      {[
        { s: t.dc, l: zh ? "多 9.0%" : "9.0% more", c: EXTRA },
        { s: t.p + 1.5, l: zh ? "短 1.2%" : "1.2% shorter", c: THEME.emerald },
        { s: t.dt, l: zh ? "多 7.7%" : "7.7% more", c: EXTRA },
      ].map((d, k) => (
        <Appear key={k} at={d.s}>
          <rect x={COLS[k].x + COLS[k].w / 2 - 140} y={DY - 29} width={280} height={58} rx={29} fill={d.c} fillOpacity={0.16 + 0.24 * weigh[k]} stroke={d.c} strokeOpacity={0.5 + 0.5 * weigh[k]} strokeWidth={2 + 2.5 * weigh[k]} />
          <T x={COLS[k].x + COLS[k].w / 2} y={DY} size={36} weight={700} color={d.c} anchor="middle">
            {d.l}
          </T>
        </Appear>
      ))}
      <Appear at={t.nine}>
        <T x={(COLS[0].x + COLS[0].w + COLS[1].x) / 2} y={DY} size={48} weight={700} anchor="middle">
          {">"}
        </T>
      </Appear>

      {/* the two answers of the opening scene */}
      {[0, 1].map((k) => (
        <g key={k} opacity={k ? 1 : 1 - 0.65 * slower}>
          <Box x={k * 420} y={AY} w={400} h={AH} color={INSN.ld} strokeWidth={3} />
          {k ? (
            <g opacity={slower}>
              <Box x={420} y={AY} w={400} h={AH} color={THEME.textPrimary} strokeWidth={5} />
              <Mark x={420 + 326} y={AY + AH / 2} ok />
            </g>
          ) : null}
          <T x={k * 420 + 200 - (k ? 40 * slower : 0)} y={AY + AH / 2} size={50} weight={700} anchor="middle">
            {k ? (zh ? "變慢" : "Slower") : zh ? "變快" : "Faster"}
          </T>
        </g>
      ))}

      {/* what to look at */}
      {[
        { s: t.freq, l: zh ? "只看頻率" : "frequency only", ok: false },
        { s: t.cyc, l: zh ? "只看週期數" : "cycles only", ok: false },
        { s: t.prod, l: zh ? "兩個相乘" : "the product", ok: true },
      ].map((d, k) => (
        <Appear key={k} at={d.s}>
          <Box x={870 + k * 316} y={AY} w={306} h={AH} color={d.ok ? THEME.emerald : THEME.textMuted} strokeWidth={d.ok ? 4 : 2} />
          <T x={870 + k * 316 + 153} y={AY + 40} size={30} weight={700} anchor="middle">
            {d.l}
          </T>
          <Mark x={870 + k * 316 + 153} y={AY + 90} ok={d.ok} scale={0.7} />
        </Appear>
      ))}

      </g>

      {/* the decision */}
      <Appear at={t.decide + 0.35}>
        <Box x={0} y={DEC} w={W} h={DH} color={THEME.borderGlow} />
        <T x={32} y={DEC + 48} size={34} weight={700}>
          {zh ? "結論：不加這一級" : "Decision: leave the stage out"}
        </T>
        <rect x={1282} y={DEC + 50} width={464} height={64} rx={8} fill={INSN.ld} fillOpacity={0.2} stroke={INSN.ld} strokeWidth={2.5} />
        <Reg x={1268} y={DEC + 36} h={92} />
        <Reg x={1760} y={DEC + 36} h={92} />
        <T x={1514} y={DEC + 82} size={26} weight={700} anchor="middle">
          {zh ? "load 交回結果的路徑" : "the load's return path"}
        </T>
      </Appear>
      <Appear at={t.stay}>
        <rect x={32} y={DEC + 84} width={zh ? 470 : 470} height={58} rx={8} fill="#060A14" stroke={THEME.cobalt} strokeWidth={2} />
        <T x={56} y={DEC + 113} size={30} weight={700} mono>
          NrLoadPipeRegs = 0
        </T>
      </Appear>
      <Appear at={t.measure}>
        <Arrow points={[[530, DEC + 113], [604, DEC + 113]]} color={THEME.textPrimary} />
        <T x={626} y={DEC + 113} size={34} weight={700} color={THEME.emerald}>
          {zh ? "量過才知道" : "known only by measuring"}
        </T>
      </Appear>
      <Source>
        {zh
          ? "執行時間是換算。在案例一之後的 RTL 上重跑：718,572 → 783,405 個週期，同樣多 9.0%"
          : "Execution times are calculated. Rerun on the RTL after Case 1: 718,572 → 783,405 cycles, again 9.0% more"}
      </Source>
    </Stage>
  );
};
