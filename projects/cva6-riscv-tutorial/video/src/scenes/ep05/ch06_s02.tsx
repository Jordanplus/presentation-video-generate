import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { HIT } from "../ep02/ch01_s03";
import { Inverter, Nand, Or } from "./ch02_s01";

const BEFORE = THEME.textMuted; // before Case 1
const AFTER = THEME.emerald; // after it, as in the last scene of chapter 4

/* From the netlist to power. */
const FH = 226;
const P = [
  { x: 0, w: 540 },
  { x: 612, w: 640 },
  { x: 1324, w: 484 },
];
const EDGES = [40, 110, 236, 292, 404, 512, 566]; // where the example wire switches, within its box
const WY = 78;
const WH = 62;

/* Two pairs of columns, each to scale from zero. */
const BASE = 612;
const TALL = 250;
const BW = 170;
const PAIRS = [
  { x: 20, max: 22.8 },
  { x: 620, max: 31.5 },
];

const PARTS = [
  { v: 50.7, c: HIT, zh: "SRAM", en: "SRAM" },
  { v: 30.5, c: THEME.cobalt, zh: "組合邏輯", en: "combinational" },
  { v: 18.8, c: "#A78BFA", zh: "循序邏輯", en: "sequential" },
];
const CX = 1346;
const CY = 446;
const arc = (from: number, to: number) => {
  const p = (r: number, f: number) => `${CX + r * Math.sin(2 * Math.PI * f)},${CY - r * Math.cos(2 * Math.PI * f)}`;
  const big = to - from > 0.5 ? 1 : 0;
  return `M${p(118, from)} A118,118 0 ${big} 1 ${p(118, to)} L${p(64, to)} A64,64 0 ${big} 0 ${p(64, from)} Z`;
};

export const Ch06S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    run: at("模擬執行一個程式", "You simulate a program"),
    count: at("記下每條線翻轉了幾次", "record how often each wire"),
    each: at("因為訊號每翻轉一次", "because every transition"),
    convert: at("再換算成功率", "Then you convert"),
    dhry: at("執行測試程式 Dhrystone", "Running the Dhrystone"),
    result: at("結果是 22.8", "the result is 22.8"),
    careful: at("比較功耗的時候", "Be careful when"),
    old: at("案例一修改之前是", "Before the Case 1"),
    clock: at("主要是時脈變快", "just the faster clock"),
    more: at("每秒做的事變多", "doing more work"),
    per: at("換算成每個週期", "Per cycle, it was"),
    p0: at("修改前是 31.3", "31.3 picojoules"),
    p1: at("修改後是 31.5", "31.5 after"),
    same: at("幾乎一樣", "practically the same"),
    parts: at("看組成", "SRAM accounts for"),
    ways: at("其中一個原因是", "One reason is"),
  };
  const go = (from: number, d: number) => interpolate(sec, [from, from + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const down = 200 * (1 - go(t.careful - 0.2, 0.7));
  const pen = 20 + 590 * interpolate(sec, [t.count, t.convert - 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const passed = EDGES.filter((e) => e <= pen);
  const spark = useAppear(t.each);
  const wave = () => {
    let level = 0;
    const pts = [`20,${WY + WH}`];
    for (const e of passed) {
      pts.push(`${e},${WY + (level ? 0 : WH)}`);
      level = 1 - level;
      pts.push(`${e},${WY + (level ? 0 : WH)}`);
    }
    pts.push(`${pen},${WY + (level ? 0 : WH)}`);
    return pts.join(" ");
  };
  const column = (pair: number, i: number, value: number, s: number) => {
    const { x, max } = PAIRS[pair];
    const bx = x + i * (BW + 60);
    const h = TALL * (value / max) * go(s, 0.7);
    return (
      <Appear at={s}>
        <rect x={bx} y={BASE - h} width={BW} height={h} rx={5} fill={i ? AFTER : BEFORE} fillOpacity={0.65} />
        <T x={bx + BW / 2} y={BASE - h - 26} size={36} weight={700} anchor="middle">
          {value.toFixed(1)}
        </T>
        <T x={bx + BW / 2} y={BASE + 24} size={25} weight={600} color={THEME.textSecondary} anchor="middle">
          {i ? (zh ? "案例一之後" : "after Case 1") : zh ? "案例一之前" : "before Case 1"}
        </T>
      </Appear>
    );
  };
  let from = 0;
  const sum = PARTS.reduce((a, p) => a + p.v, 0);
  const slices = PARTS.map((p) => {
    const r = { ...p, from, to: from + p.v / sum };
    from = r.to;
    return r;
  });

  return (
    <Stage scene={scene}>
      {/* how the figure comes about */}
      <g transform={`translate(0 ${down})`}>
        {P.map((p, i) => (
          <Box key={i} x={p.x} y={0} w={p.w} h={FH} color={THEME.borderGlow} />
        ))}
        {[0, 1].map((i) => (
          <Arrow key={i} points={[[P[i].x + P[i].w + 8, FH / 2], [P[i + 1].x - 8, FH / 2]]} color={THEME.textPrimary} width={5} />
        ))}
        <T x={24} y={34} size={28} weight={700}>
          {zh ? "合成出來的 netlist" : "The synthesized netlist"}
        </T>
        <path d="M24,112 H62 M153,112 H196 M265,112 H317 M391,112 H422 M490,112 H516" stroke={THEME.textSecondary} strokeWidth={3} />
        <Nand x={62} y={112} scale={0.8} />
        <Inverter x={196} y={112} scale={0.8} />
        <Or x={308} y={112} scale={0.8} />
        <Nand x={422} y={112} scale={0.6} />
        <Appear at={t.run} until={t.dhry}>
          <T x={24} y={192} size={26} weight={600} color={HIT}>
            {zh ? "模擬：執行一個程式" : "simulation: run a program"}
          </T>
        </Appear>
        <Appear at={t.dhry + 0.35}>
          <T x={24} y={192} size={26} weight={700} color={HIT}>
            {zh ? "模擬：執行 Dhrystone" : "simulation: run Dhrystone"}
          </T>
        </Appear>

        <T x={P[1].x + 24} y={34} size={28} weight={700}>
          {zh ? "每條線翻轉幾次" : "How often each wire switches"}
        </T>
        <Appear at={t.count}>
          <g transform={`translate(${P[1].x} 0)`}>
            <polyline points={wave()} fill="none" stroke={THEME.textPrimary} strokeWidth={4} strokeLinejoin="round" />
            {passed.map((e) => (
              <circle key={e} cx={e} cy={WY + WH / 2} r={10} fill={THEME.amber} opacity={spark} />
            ))}
            <T x={24} y={192} size={26} weight={700}>
              {zh ? `這條線：${passed.length} 次` : `this wire: ${passed.length} ${passed.length === 1 ? "time" : "times"}`}
            </T>
          </g>
        </Appear>
        <Appear at={t.each}>
          <T x={P[1].x + P[1].w - 24} y={192} size={26} weight={700} color={THEME.amber} anchor="end">
            {zh ? "每次都花一次能量" : "each one costs energy"}
          </T>
        </Appear>

        <T x={P[2].x + 24} y={34} size={28} weight={700}>
          {zh ? "功率" : "Power"}
        </T>
        <Appear at={t.convert} until={t.result}>
          <T x={P[2].x + P[2].w / 2} y={124} size={30} weight={600} color={THEME.textSecondary} anchor="middle">
            {zh ? "翻轉次數 → 能量 → 功率" : "switching → energy → power"}
          </T>
        </Appear>
        <Appear at={t.result + 0.35}>
          <T x={P[2].x + P[2].w / 2} y={112} size={68} weight={700} color={AFTER} anchor="middle">
            22.8 mW
          </T>
          <T x={P[2].x + P[2].w / 2} y={186} size={26} color={THEME.textSecondary} anchor="middle">
            {zh ? "723 MHz，典型條件（tt）" : "at 723 MHz, typical corner (tt)"}
          </T>
        </Appear>
      </g>

      {/* power against energy per cycle */}
      <Appear at={t.careful + 0.6}>
        <T x={PAIRS[0].x} y={274} size={30} weight={700}>
          {zh ? "功率（mW）" : "Power (mW)"}
        </T>
        <line x1={0} x2={PAIRS[0].x + 2 * BW + 80} y1={BASE} y2={BASE} stroke={THEME.textMuted} strokeWidth={3} />
      </Appear>
      {column(0, 1, 22.8, t.careful + 0.6)}
      {column(0, 0, 19.8, t.old)}
      <Appear at={t.clock}>
        {[633, 723].map((f, i) => (
          <T key={f} x={PAIRS[0].x + i * (BW + 60) + BW / 2} y={BASE + 60} size={28} weight={700} anchor="middle">
            {`${f} MHz`}
          </T>
        ))}
      </Appear>
      <Appear at={t.more}>
        <T x={PAIRS[0].x + BW + 30} y={BASE + 100} size={25} weight={700} color={THEME.textSecondary} anchor="middle">
          {zh ? "時脈變快，每秒做的事變多" : "faster clock, more work per second"}
        </T>
      </Appear>
      <Appear at={t.per}>
        <T x={PAIRS[1].x} y={274} size={30} weight={700}>
          {zh ? "每個週期的能量（pJ）" : "Energy per cycle (pJ)"}
        </T>
        <line x1={PAIRS[1].x - 20} x2={PAIRS[1].x + 2 * BW + 80} y1={BASE} y2={BASE} stroke={THEME.textMuted} strokeWidth={3} />
      </Appear>
      {column(1, 0, 31.3, t.p0)}
      {column(1, 1, 31.5, t.p1)}
      <Appear at={t.same}>
        <T x={PAIRS[1].x + BW + 30} y={BASE + 76} size={34} weight={700} color={AFTER} anchor="middle">
          {zh ? "幾乎一樣" : "practically the same"}
        </T>
      </Appear>

      {/* where it goes */}
      <Appear at={t.parts}>
        <T x={CX - 118} y={274} size={30} weight={700}>
          {zh ? "22.8 mW 的組成" : "Where the 22.8 mW goes"}
        </T>
        {slices.map((p, i) => (
          <g key={p.en}>
            <path d={arc(p.from, p.to)} fill={p.c} fillOpacity={0.75} stroke={THEME.bgDeep} strokeWidth={4} />
            <T x={1494} y={384 + i * 62} size={zh ? 28 : 25} weight={700} color={p.c === THEME.cobalt ? "#60A5FA" : p.c}>
              {zh ? p.zh : p.en}
            </T>
            <T x={W} y={384 + i * 62} size={28} weight={700} anchor="end">
              {`${p.v}%`}
            </T>
          </g>
        ))}
      </Appear>
      <Appear at={t.ways}>
        <T x={CX - 118} y={612} size={26} weight={700}>
          {zh ? "I-cache：每次取指令都讀 8 個 way" : "I-cache: every fetch reads all 8 ways"}
        </T>
        <T x={CX - 118} y={676} size={24} color={THEME.textSecondary}>
          {zh ? "取指令" : "fetch"}
        </T>
        <Arrow points={[[CX - 118 + (zh ? 84 : 66), 676], [CX + 14, 676]]} color={HIT} width={4} />
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={CX + 24 + i * 55} y={644} width={47} height={64} rx={5} fill={HIT} fillOpacity={0.35} stroke={HIT} strokeWidth={2.5} />
        ))}
      </Appear>
      <Appear at={t.count}>
        <Source>
          {zh ? "ASAP7，pre-layout。不含時脈樹、繞線與 glitch；波形是示意，SRAM 的能量是估計值" : "ASAP7, pre-layout. Clock tree, wires and glitches not included; the waveform is an example, SRAM energy is an estimate"}
        </Source>
      </Appear>
    </Stage>
  );
};
