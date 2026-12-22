import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, CodeCard, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "../ep01/ch06_s01";

const TIME = THEME.cyan;
const CMP = "#A78BFA";
const IRQ = THEME.amber;

/* the CLINT */
const RX = 262;
const RW = 340;
const RH = 104;
const R1 = 54;
const R2 = 226;
const CX = 700;
const CY = (R1 + R2 + RH) / 2;
const CODE = 1130;

/* counts 100 to 108 */
const X0 = 214;
const CELL = (1808 - X0) / 9;
const nx = (n: number) => X0 + (n - 100) * CELL;
const FLAG = 456;
const AXIS = 520;
const AH = 62;
const HI = 622;
const LO = 684;

export const Ch04S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = useCurrentFrame() / useVideoConfig().fps;
  const mtime = at("第一個叫 mtime", "The first, mtime");
  const rate = at("在這個參考 SoC", "32,768 times");
  const cmp = at("第二個叫 mtimecmp", "The second, mtimecmp");
  const until = at("代表下一次中斷", "holds the time");
  const rule = at("只要 mtime", "Whenever mtime");
  const line = at("中斷線就是 1", "the interrupt line is 1");
  const rtl = at("看 RTL", "Look at the RTL");
  const example = at("舉例來說", "Say the count");
  const write = at("軟體寫入 104", "software writes 104");
  const four = at("再數 4 下", "Four ticks later");
  const high = at("中斷線就拉起來", "the line goes high");
  const holds = at("條件成立的期間", "It stays at 1");
  const later = at("更晚的時間", "a later time");

  // When the counter reaches 100, 101, ...
  const ticks = [example, four - 0.1, four + (high - four) * 0.3, four + (high - four) * 0.65, high, holds + 0.4, holds + (zh ? 2.6 : 3), later + 1.4];
  const count = ticks.filter((s) => t >= s).length - 1;
  const live = count >= 0;
  const target = t >= later ? 108 : 104;
  const irq = live && t >= write && 100 + count >= target;
  // The upper part stands in the middle until the example needs the lower half.
  const down = 150 * (1 - useAppear(example));
  // Until the RTL comes in, it is larger and has the width to itself.
  const alone = 1 - useAppear(rtl);
  const scale = 1 + 0.35 * alone;
  const flagX = nx(104) + (nx(108) - nx(104)) * interpolate(t, [later, later + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // The wire up to the current moment; it falls within the count during which software writes.
  const end = live ? nx(100 + count) + CELL : 0;
  const drop = nx(106) + CELL * 0.6;
  const beat = 1 - Math.min(1, ((t * 2) % 1) * 2);

  const reg = (y: number, name: string, color: string, value: string) => (
    <g>
      <Box x={RX} y={y} w={RW} h={RH} color={color} strokeWidth={3} />
      <T x={RX + 22} y={y + (value ? 34 : RH / 2)} size={34} weight={700} color={color} mono>{name}</T>
      {value ? <T x={RX + RW - 22} y={y + 72} size={40} weight={700} mono anchor="end">{value}</T> : null}
      <T x={value ? RX + 22 : RX + RW - 22} y={y + (value ? 76 : RH / 2)} size={24} color={THEME.textSecondary} anchor={value ? "start" : "end"}>{zh ? "64 位元" : "64 bits"}</T>
    </g>
  );

  return (
    <Stage scene={scene}>
      <g transform={`translate(${188 * alone} ${down - 40 * alone}) scale(${scale})`}>
        <Box x={RX - 26} y={0} w={616} h={376} color={THEME.textMuted} fill="rgba(15,23,42,0.45)" />
        <T x={RX} y={28} size={28} weight={700} color={THEME.textSecondary}>CLINT</T>
        {[R1, R2].map((y) => (
          <Box key={y} x={RX} y={y} w={RW} h={RH} color={THEME.textMuted} dashed />
        ))}
        <Appear at={-1} until={cmp}>
          <T x={RX + RW / 2} y={R2 + RH / 2} size={26} color={THEME.textMuted} anchor="middle">{zh ? "64 位元暫存器" : "64-bit register"}</T>
        </Appear>
        <Appear at={-1} until={mtime}>
          <T x={RX + RW / 2} y={R1 + RH / 2} size={26} color={THEME.textMuted} anchor="middle">{zh ? "64 位元暫存器" : "64-bit register"}</T>
        </Appear>

        <Appear at={mtime + 0.2}>
          {reg(R1, "mtime", TIME, live ? String(100 + count) : "")}
          <Arrow points={[[150, R1 + RH / 2], [RX - 6, R1 + RH / 2]]} color={TIME} width={4 + 3 * beat} />
          <T x={140} y={R1 + RH / 2} size={38} weight={700} color={TIME} anchor="end">+1</T>
        </Appear>
        <Appear at={rate}>
          <Lines x={0} y={R1 + RH / 2 + 74} lines={zh ? ["每秒 32,768 下"] : ["32,768 per second"]} size={24} color={THEME.textSecondary} anchor="start" />
        </Appear>
        <Appear at={cmp + 0.2}>
          {reg(R2, "mtimecmp", CMP, live && t >= write ? String(target) : "")}
          <Arrow points={[[130, R2 + RH / 2], [RX - 6, R2 + RH / 2]]} color={CMP} width={4} />
          <Lines x={0} y={R2 + RH / 2} lines={zh ? ["軟體寫入"] : ["software", "writes"]} size={28} color={CMP} weight={700} anchor="start" />
        </Appear>
        <Appear at={until}>
          <T x={RX + RW / 2} y={R2 + RH + 22} size={22} color={THEME.textSecondary} anchor="middle">{zh ? "下一次中斷的時間" : "time of the next interrupt"}</T>
        </Appear>

        <Appear at={rule}>
          <Arrow points={[[RX + RW + 4, R1 + RH / 2], [CX + 48, R1 + RH / 2], [CX + 48, CY - 50]]} color={TIME} width={4} />
          <Arrow points={[[RX + RW + 4, R2 + RH / 2], [CX + 48, R2 + RH / 2], [CX + 48, CY + 50]]} color={CMP} width={4} />
          <rect x={CX} y={CY - 46} width={96} height={92} rx={12} fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.textPrimary} strokeWidth={3} />
          <T x={CX + 48} y={CY} size={46} weight={700} anchor="middle">≥</T>
        </Appear>
        <Appear at={line}>
          <Arrow points={[[CX + 102, CY], [940, CY]]} color={!live || irq ? IRQ : THEME.textMuted} width={5} />
          <Box x={948} y={CY - 46} w={112} h={92} color={THEME.textPrimary} />
          <T x={1004} y={CY} size={28} weight={700} anchor="middle">{zh ? "核心" : "core"}</T>
          <Lines x={960} y={CY - 78} lines={zh ? ["計時器中斷"] : ["timer interrupt"]} size={26} color={IRQ} anchor="middle" />
          <T x={894} y={CY - 28} size={32} weight={700} color={!live || irq ? IRQ : THEME.textMuted} mono anchor="middle">{!live || irq ? "1" : "0"}</T>
        </Appear>

        <Appear at={rtl + 0.35}>
          <CodeCard x={CODE} y={40} w={1808 - CODE} size={29} title="corev_apu/clint/clint.sv" lines={["", "", "", "", ""]} />
          <rect x={CODE + 8} y={104} width={1808 - CODE - 16} height={45} rx={6} fill={THEME.cobalt} fillOpacity={0.35} />
          {["if (mtime_q >= mtimecmp_q[i]) begin", "    timer_irq_o[i] = 1'b1;", "end else begin", "    timer_irq_o[i] = 1'b0;", "end"].map((l, i) => (
            <T key={i} x={CODE + 24} y={104 + (i + 0.5) * 29 * 1.55} size={29} mono>{l}</T>
          ))}
        </Appear>
      </g>

      {/* the example */}
      <Appear at={example + 0.35}>
        <T x={0} y={AXIS + AH / 2} size={30} weight={700} color={TIME} mono>mtime</T>
        <T x={0} y={(HI + LO) / 2} size={26} weight={700} color={IRQ}>{zh ? "中斷線" : "interrupt line"}</T>
        {Array.from({ length: 9 }, (_, i) => {
          const seen = i <= count;
          return (
            <g key={i}>
              <rect x={nx(100 + i) + 2} y={AXIS} width={CELL - 4} height={AH} rx={6} fill={TIME} fillOpacity={i === count ? 0.4 : seen ? 0.16 : 0.03} stroke={TIME} strokeOpacity={seen ? 1 : 0.35} strokeWidth={i === count ? 4 : 2} />
              <T x={nx(100 + i) + CELL / 2} y={AXIS + AH / 2} size={34} weight={700} color={seen ? THEME.textPrimary : THEME.textMuted} mono anchor="middle">{100 + i}</T>
            </g>
          );
        })}
        {live ? (
          <polyline
            points={[
              `${X0},${LO}`,
              ...(count < 4 ? [`${end},${LO}`] : [`${nx(104)},${LO}`, `${nx(104)},${HI}`, ...(t >= later + 0.6 ? [`${drop},${HI}`, `${drop},${LO}`, `${end},${LO}`] : [`${count === 6 ? drop : end},${HI}`])]),
            ].join(" ")}
            fill="none" stroke={IRQ} strokeWidth={5} strokeLinejoin="round"
          />
        ) : null}
        <T x={X0 - 14} y={HI} size={24} color={THEME.textMuted} mono anchor="end">1</T>
        <T x={X0 - 14} y={LO} size={24} color={THEME.textMuted} mono anchor="end">0</T>
      </Appear>
      <Appear at={write}>
        <line x1={flagX} x2={flagX} y1={FLAG - 26} y2={AXIS + AH + 8} stroke={CMP} strokeWidth={5} />
        <path d={`M${flagX},${FLAG - 26} h${CELL} v46 h${-CELL} Z`} fill={CMP} fillOpacity={0.28} stroke={CMP} strokeWidth={3} />
        <T x={flagX + CELL / 2} y={FLAG - 3} size={29} weight={700} color="#DDD6FE" mono anchor="middle">mtimecmp</T>
      </Appear>
      <Appear at={high}>
        <T x={nx(104) + 16} y={(HI + LO) / 2} size={28} weight={700} color={IRQ} mono>{"mtime ≥ mtimecmp"}</T>
      </Appear>
      <Appear at={later + 0.8}>
        <T x={drop + 18} y={(HI + LO) / 2 - 8} size={26} weight={700} color={CMP}>{zh ? "改寫成 108，中斷線回到 0" : "108 written: the line drops"}</T>
      </Appear>
      <Appear at={example + 0.35}>
        <Source>{zh ? "100 到 108 是舉例的數字；[i] 是第幾個核心，這裡只有一個" : "The values 100 to 108 are an example; [i] selects the core, and there is only one here"}</Source>
      </Appear>
    </Stage>
  );
};
