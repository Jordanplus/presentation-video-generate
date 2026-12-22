import React from "react";
import { Appear, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { useRamp } from "./ch03_s01";

/** A chip: a square with pins. */
const Chip: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g>
    {[0.25, 0.5, 0.75].map((p) => (
      <path key={p} d={`M${x + p * s},${y - 9} V${y} M${x + p * s},${y + s} V${y + s + 9} M${x - 9},${y + p * s} H${x} M${x + s},${y + p * s} H${x + s + 9}`} stroke={THEME.textSecondary} strokeWidth={4} />
    ))}
    <rect x={x} y={y} width={s} height={s} rx={6} fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.textPrimary} strokeWidth={3} />
  </g>
);

const CX = 250;
const CW = 506;
const col = (i: number) => CX + i * (CW + 20);
const SCALE = 0.6; // px per ps
const barY = (i: number) => 452 + i * 88;
const BH = 66;
const MHZ = 1560;

export const Ch03S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    speed: at("快慢都不太一樣", "comes out slightly"),
    volt: at("電壓和溫度也會變", "and voltage and temperature change"),
    sta: at("所以 STA 要在", "So STA runs"),
    corner: at("每一種條件叫一個", "each called a corner"),
    cc: at("整個 core complex", "For the whole core complex"),
    mhz: at("換算成 723", "or 723"),
    ask: at("所以看到一個頻率", "So whenever you see"),
    tt: at("這一集沒有特別說明", "In this episode it's tt"),
  };
  const corners = [
    { name: "tt", ps: 1383, mhz: "723 MHz", v: "0.70 V", c: "25°C", t: at("tt 是典型", "tt means"), bar: at("在 tt 最短", "the minimum period at tt"), hz: t.mhz, tv: 0, tc: 0, words: zh ? ["典型", "", ""] : ["typical", "", ""] },
    { name: "ss", ps: 2022, mhz: "495 MHz", v: "0.63 V", c: "100°C", t: at("ss 是慢", "ss means"), bar: at("ss 只有", "At ss it's only"), hz: at("ss 只有", "At ss it's only"), tv: at("電壓偏低", "low voltage"), tc: at("溫度高", "high temperature"), words: zh ? ["慢", "偏低", "高"] : ["slow", "low", "high"] },
    { name: "ff", ps: 1100, mhz: "909 MHz", v: "0.77 V", c: "0°C", t: at("ff 是快", "ff means"), bar: at("ff 可以到", "at ff it reaches"), hz: at("ff 可以到", "at ff it reaches"), tv: at("電壓偏高", "higher voltage"), tc: at("溫度低", "low temperature"), words: zh ? ["快", "偏高", "低"] : ["fast", "higher", "low"] },
  ];
  const rows = [
    { name: zh ? "電晶體" : "Transistors", t: t.speed },
    { name: zh ? "電壓" : "Voltage", t: t.volt },
    { name: zh ? "溫度" : "Temperature", t: at("和溫度也會變", "temperature change") },
  ];
  const ask = useAppear(t.ask) * (1 - useAppear(t.tt));
  const def = useAppear(t.tt);
  // The table has the height for itself until the bars need the lower half.
  const tall = 1 - useAppear(t.cc);
  const HEAD = 130 + 70 * tall;
  const RH = 76 + 66 * tall;
  const rowY = (i: number) => HEAD + i * RH + RH / 2;
  const BOTTOM = HEAD + 3 * RH + 10;
  const HY = 52 + 40 * tall;

  return (
    <Stage scene={scene}>
      {/* one design, three sets of conditions */}
      <Appear at={-1} until={t.corner}>
        <T x={0} y={HY} size={28} weight={700}>{zh ? "同一個設計" : "One design"}</T>
      </Appear>
      <Appear at={t.corner + 0.35}>
        <T x={0} y={HY} size={34} weight={700}>corner</T>
      </Appear>
      {corners.map((c, i) => {
        const frame = i === 0 ? def : 0;
        return (
          <g key={c.name}>
            <Box x={col(i)} y={0} w={CW} h={BOTTOM} color={frame ? THEME.textPrimary : THEME.borderGlow} strokeWidth={2.5 + 3 * frame} />
            <Chip x={col(i) + 34} y={HY - 32} s={64} />
            <Appear at={c.t}>
              <T x={col(i) + 134} y={HY + 2} size={48} weight={700} mono>{c.name}</T>
            </Appear>
            {rows.map((r, k) => (
              <Appear key={k} at={i === 0 ? r.t : r.t + 0.12 * i}>
                <line x1={col(i) + 24} x2={col(i) + CW - 24} y1={rowY(k) - RH / 2} y2={rowY(k) - RH / 2} stroke="rgba(148,163,184,0.25)" strokeWidth={2} />
                <Appear at={-1} until={c.t}>
                  <T x={col(i) + CW / 2} y={rowY(k)} size={34} weight={700} color={THEME.textMuted} anchor="middle">?</T>
                </Appear>
              </Appear>
            ))}
            <Appear at={c.t + 0.35}>
              <T x={col(i) + 36} y={rowY(0)} size={34} weight={700}>{c.words[0]}</T>
            </Appear>
            <Appear at={Math.max(c.tv, c.t + 0.35)}>
              <T x={col(i) + 36} y={rowY(1)} size={34} weight={700}>{c.v}</T>
              <T x={col(i) + 260} y={rowY(1)} size={30} color={THEME.textSecondary}>{c.words[1]}</T>
            </Appear>
            <Appear at={Math.max(c.tc, c.t + 0.35)}>
              <T x={col(i) + 36} y={rowY(2)} size={34} weight={700}>{c.c}</T>
              <T x={col(i) + 260} y={rowY(2)} size={30} color={THEME.textSecondary}>{c.words[2]}</T>
            </Appear>
          </g>
        );
      })}
      {rows.map((r, k) => (
        <Appear key={r.name} at={r.t}>
          <T x={0} y={rowY(k)} size={28} weight={600} color={THEME.textSecondary}>{r.name}</T>
        </Appear>
      ))}
      <Appear at={t.tt}>
        <rect x={col(0) + CW - 296} y={29} width={274} height={46} rx={23} fill={THEME.textPrimary} />
        <T x={col(0) + CW - 159} y={53} size={26} weight={700} color="#0B1020" anchor="middle">{zh ? "這一集的預設" : "the default here"}</T>
      </Appear>

      {/* the clock period each of them allows, to one scale */}
      <Appear at={t.cc + 0.35}>
        <T x={0} y={412} size={30} weight={700}>
          {zh ? "整個 core complex 的最短週期" : "Minimum clock period of the whole core complex"}
        </T>
      </Appear>
      {corners.map((c, i) => (
        <Bar key={c.name} i={i} at={c.bar} hz={c.hz} name={c.name} ps={c.ps} mhz={c.mhz} ask={ask} def={i === 0 ? def : 0} />
      ))}
      <Appear at={t.cc}>
        <Source>{zh ? "ASAP7，pre-layout" : "ASAP7, pre-layout"}</Source>
      </Appear>
    </Stage>
  );
};

const Bar: React.FC<{ i: number; at: number; hz: number; name: string; ps: number; mhz: string; ask: number; def: number }> = ({ i, at, hz, name, ps, mhz, ask, def }) => {
  const grow = useRamp(at, at + 0.8);
  const y = barY(i);
  return (
    <Appear at={at}>
      <T x={CX - 28} y={y + BH / 2} size={40} weight={700} mono anchor="end">{name}</T>
      <rect x={CX} y={y} width={ps * SCALE * grow} height={BH} rx={8} fill={THEME.cobalt} fillOpacity={0.3 + 0.2 * def} stroke={def ? THEME.textPrimary : THEME.cobalt} strokeWidth={3 + def} />
      <T x={CX + 28} y={y + BH / 2} size={34} weight={700}>{`${ps.toLocaleString("en-US")} ps`}</T>
      <Appear at={hz}>
        <T x={MHZ} y={y + BH / 2} size={42} weight={700}>{mhz}</T>
      </Appear>
      {ask > 0 ? (
        <g opacity={ask}>
          <rect x={CX - 100} y={y - 4} width={88} height={BH + 8} rx={12} fill="none" stroke={THEME.cyan} strokeWidth={5} />
          <rect x={MHZ - 20} y={y - 4} width={236} height={BH + 8} rx={12} fill="none" stroke={THEME.cyan} strokeWidth={5} />
        </g>
      ) : null}
    </Appear>
  );
};
