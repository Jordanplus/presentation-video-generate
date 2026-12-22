import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "../ep01/ch06_s01";

const CYCLES = 671239117;
const INSNS = 471517122;
const EVENTS = 471563393;
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/* bars: 6,932 s is the whole width, 13.4 s one 516th of it */
const BX = 330;
const BW = 1808 - BX;
/* tapes */
const TX = 190;
const PITCH = 144;
const TW = PITCH - 14;
const RTL_Y = 446;
const SPIKE_Y = 572;
const TH = 70;

type Kind = "ld" | "add" | "addi" | "bne" | "exception" | "interrupt";
const TAPE: Kind[] = ["ld", "add", "addi", "bne", "exception", "ld", "add", "interrupt"];

export const Ch07S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = useCurrentFrame() / useVideoConfig().fps;
  const ran = at("它模擬了大約", "The simulation ran");
  const insns = at("提交 4 億", "and committed about");
  const mhz = at("照參考 SoC", "The reference SoC is");
  const real = at("同樣的週期數", "the same number of cycles");
  const slow = at("模擬慢了大約", "so the simulation is roughly");
  const worth = at("慢，但有價值", "But it buys us");
  const every = at("每條提交的指令", "Every committed");
  const exc = at("每次例外", "every exception");
  const irq = zh ? exc + 0.9 : at("", "and every interrupt");
  const compared = at("都當場和 Spike", "was compared with Spike");
  const reset = at("從重置到命令列", "from reset to the prompt");
  const all = at("全部一致", "and all of them matched");
  const next = at("比了什麼", "What gets compared");
  const sim = at("這是模擬", "Just remember");
  const fpga = at("還沒有在 FPGA", "The design hasn't been");
  const roll = (from: number, to: number, n: number) => fmt(n * interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  // The counters stand in the middle, and larger, until the conversion comes in.
  const up = useAppear(mhz);
  const big = 1 - up;
  // Both stand lower until the comparison needs the lower half.
  const low = 1 - useAppear(worth);

  const kindAt = (k: Kind) => (k === "exception" ? exc : k === "interrupt" ? irq : every);
  const color = (k: Kind) => (k === "exception" ? THEME.red : k === "interrupt" ? THEME.amber : INSN[k]);
  const label = (k: Kind) => (k === "exception" ? (zh ? "例外" : "exception") : k === "interrupt" ? (zh ? "中斷" : "interrupt") : k);
  const cell = (k: Kind, i: number, y: number) => (
    <g>
      <rect x={TX + i * PITCH} y={y} width={TW} height={TH} rx={8} fill={color(k)} fillOpacity={0.2} stroke={color(k)} strokeWidth={2.5} />
      <T x={TX + i * PITCH + TW / 2} y={y + TH / 2} size={k in INSN ? 28 : zh ? 28 : 22} weight={700} color={color(k)} mono={k in INSN} anchor="middle">{label(k)}</T>
    </g>
  );
  const equalsAt = (i: number) => compared + 0.15 + i * 0.22;

  return (
    <Stage scene={scene}>
      {/* counters */}
      {[
        { x: 0, from: ran, to: Math.min(insns - 0.1, ran + 3), n: CYCLES, unit: zh ? "個週期" : "cycles", c: THEME.textPrimary },
        { x: 930, from: insns, to: insns + 2, n: INSNS, unit: zh ? "條指令" : "instructions", c: THEME.cyan },
      ].map((c) => (
        <g key={c.unit} transform={`translate(0 ${190 * big + 90 * up * low})`}>
          <Box x={c.x} y={0} w={878} h={116 + 100 * big} color={THEME.borderGlow} strokeWidth={3} />
          <T x={c.x + 560} y={58 + 50 * big} size={62} weight={700} color={c.c} mono anchor="end">{t < c.from ? "?" : roll(c.from, c.to, c.n)}</T>
          <T x={c.x + 590} y={62 + 50 * big} size={36} weight={600} color={THEME.textSecondary}>{c.unit}</T>
        </g>
      ))}
      <Appear at={-1} until={mhz - 0.35}>
        <T x={904} y={110} size={42} weight={700} color={THEME.amber} anchor="middle">{zh ? "RTL 模擬：1.9 小時" : "RTL simulation: 1.9 hours"}</T>
      </Appear>

      {/* how long the same cycles take */}
      <g transform={`translate(0 ${150 * low})`}>
      <Appear at={mhz + 0.35}>
        <T x={0} y={164} size={28} weight={700}>{zh ? "以 50 MHz 執行" : "At 50 MHz"}</T>
        <T x={0} y={236} size={28} weight={700}>{zh ? "在電腦上模擬" : "Simulated"}</T>
        <rect x={BX} y={212} width={BW} height={48} rx={4} fill={THEME.amber} fillOpacity={0.55} />
        <T x={BX + 24} y={236} size={30} weight={700}>{zh ? "整次執行 6,932 秒，約 1.9 小時" : "6,932 s for the whole run, about 1.9 hours"}</T>
      </Appear>
      <Appear at={real}>
        <rect x={BX} y={140} width={BW / 516} height={48} fill={THEME.emerald} />
        <T x={BX + 24} y={164} size={30} weight={700} color={THEME.emerald}>{zh ? "13.4 秒" : "13.4 s"}</T>
        <T x={BX + 170} y={164} size={28} color={THEME.textSecondary} mono>{zh ? "= 671,239,117 ÷ 50,000,000" : "= 671,239,117 / 50,000,000"}</T>
      </Appear>
      <Appear at={slow}>
        <T x={1808} y={164} size={38} weight={700} color={THEME.amber} anchor="end">{zh ? "慢大約五百倍" : "roughly 500 times slower"}</T>
      </Appear>

      </g>

      {/* side by side with Spike */}
      <Appear at={worth + 0.35}>
        <line x1={0} x2={1808} y1={292} y2={292} stroke={THEME.borderSubtle} strokeWidth={2} />
        <T x={0} y={334} size={34} weight={700}>{zh ? "換來的：每一步都和 Spike 比對" : "What it buys: every step compared with Spike"}</T>
        <T x={0} y={RTL_Y + TH / 2} size={30} weight={700} color={THEME.cyan}>CVA6 RTL</T>
        <T x={0} y={SPIKE_Y + TH / 2} size={30} weight={700}>Spike</T>
        {[RTL_Y, SPIKE_Y].map((y) => (
          <rect key={y} x={TX - 10} y={y - 10} width={TAPE.length * PITCH + 6} height={TH + 20} rx={12} fill="none" stroke={THEME.textMuted} strokeWidth={2} />
        ))}
      </Appear>
      {TAPE.map((k, i) => (
        <g key={i}>
          <Appear at={kindAt(k) + i * 0.1}>
            {cell(k, i, RTL_Y)}
            {cell(k, i, SPIKE_Y)}
          </Appear>
          <Appear at={equalsAt(i)}>
            <T x={TX + i * PITCH + TW / 2} y={(RTL_Y + TH + SPIKE_Y) / 2} size={38} weight={700} color={THEME.emerald} anchor="middle">=</T>
          </Appear>
        </g>
      ))}
      <Appear at={reset}>
        <Arrow points={[[TX + (zh ? 72 : 80), 404], [TX + TAPE.length * PITCH - 14, 404]]} color={THEME.textSecondary} width={4} />
        <T x={TX} y={404} size={28} weight={600}>{zh ? "重置" : "reset"}</T>
        <T x={TX + TAPE.length * PITCH} y={404} size={28} weight={600}>{zh ? "命令列" : "prompt"}</T>
      </Appear>
      <Appear at={all}>
        <Box x={1384} y={RTL_Y - 10} w={424} h={SPIKE_Y + TH + 20 - RTL_Y} color={THEME.emerald} strokeWidth={3} />
        <T x={1596} y={RTL_Y + 42} size={52} weight={700} color={THEME.emerald} mono anchor="middle">{fmt(EVENTS)}</T>
        <Lines x={1596} y={RTL_Y + 132} lines={zh ? ["個事件，全部一致"] : ["events, all equal"]} size={32} weight={700} />
      </Appear>
      <Appear at={next}>
        <rect x={1400} y={312} width={408} height={48} rx={24} fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.cobalt} strokeWidth={2.5} />
        <T x={1604} y={336} size={26} weight={700} anchor="middle">{zh ? "比什麼、比不到什麼：第 4 集" : "what is compared: Episode 4"}</T>
      </Appear>
      <Appear at={sim}>
        <T x={0} y={696} size={30} weight={700}>{zh ? "以上都是模擬" : "All of this is simulation"}</T>
      </Appear>
      <Appear at={fpga}>
        <Box x={430} y={668} w={620} h={56} color={THEME.textMuted} dashed fill="none" />
        <T x={740} y={696} size={30} weight={700} color={THEME.textMuted} anchor="middle">{zh ? "在 FPGA 上開機：還沒有" : "Boot on an FPGA: not done yet"}</T>
      </Appear>
      <Appear at={real}>
        <Source>
          {zh
            ? "週期數用的是 testbench 的記憶體模型，不是真的 DRAM；讀裝置和計數器得到的值由 RTL 交給 Spike，不比對"
            : "Cycles with the testbench's memory model, not a real DRAM; values read from devices and counters are handed from the RTL to Spike, not compared"}
        </Source>
      </Appear>
    </Stage>
  );
};
