import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, Source, Span, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { PROG } from "../ep02/ch04_s01";
import { Tile } from "../ep02/ch03_s01";

/* Three ways to spend the core's time, one below the other, on the same lanes. */
const X0 = 372;
const X1 = 1808;
const PITCH = (X1 - X0) / 9;
const TW = PITCH - 14;
const px = (i: number) => X0 + i * PITCH;
const LH = 68;
/* polling */
const P_CORE = 6;
const P_UART = 116;
/* interrupt, timer interrupt: core lane, and the wire below it */
const ROWS = [300, 530];
const RISE = 918;
const TAKEN = 922;
const DONE = 1290;
const FALL = 1200;
const WORK = PROG.a;
const WIRE = THEME.amber;

/** A wire that goes high at `x1` and low again at `x2`. */
const Wire: React.FC<{ y: number; rise: number; fall: number }> = ({ y, rise, fall }) => (
  <g>
    <Appear at={-1} until={rise}>
      <polyline points={`${X0},${y + 44} ${RISE},${y + 44}`} fill="none" stroke={WIRE} strokeWidth={5} />
    </Appear>
    <Appear at={rise}>
      <polyline points={`${X0},${y + 44} ${RISE},${y + 44} ${RISE},${y} ${FALL},${y}`} fill="none" stroke={WIRE} strokeWidth={5} strokeLinejoin="round" />
      <Arrow points={[[RISE, y - 4], [RISE, y - 34]]} color={WIRE} width={5} />
    </Appear>
    <Appear at={fall}>
      <polyline points={`${FALL},${y} ${FALL},${y + 44} ${X1},${y + 44}`} fill="none" stroke={WIRE} strokeWidth={5} strokeLinejoin="round" />
    </Appear>
  </g>
);

export const Ch04S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const poll = at("最簡單的方法", "The simplest way");
  const name = at("叫輪詢", "That's polling");
  const demo = at("我們的示範程式", "Our demo program");
  const reads = at("它一直讀 UART", "it reads the UART's");
  const yes = at("可以再收一個字元", "until the UART can take");
  const waste = at("這段時間", "Meanwhile");
  const turn = at("另一個方法", "The other way");
  const work = at("核心先做自己的事", "The core does its own");
  const raise = at("拉起一條線", "it drives a wire high");
  const irq = at("這叫中斷", "That's an interrupt");
  const pause = at("核心停下手上", "The core pauses");
  const resume = at("處理完再接著做", "picks up where");
  const os = at("作業系統特別需要", "An operating system");
  const hog = at("如果某個程式", "If some program");
  const time = at("時間到了", "the timer gives");
  const control = at("讓作業系統拿回", "control back to");
  const next = at("控制權", "to the operating system") + (zh ? 0.3 : 0.8);
  // The first two questions while the method is introduced, the others while the narration describes the loop.
  const ask = [poll + 0.4, poll + 1.6, ...[0, 1, 2, 3, 4].map((i) => reads + ((yes - reads) * (i + 0.2)) / 5), yes];

  const label = (y: number, core: string, wire: string, wy: number) => (
    <g>
      <T x={X0 - 22} y={y + LH / 2} size={28} weight={600} anchor="end">{core}</T>
      <T x={X0 - 22} y={wy} size={28} weight={600} anchor="end">{wire}</T>
    </g>
  );
  const heading = (y: number, big: string, small: string, color: string = THEME.textPrimary) => (
    <g>
      <T x={0} y={y} size={34} weight={700} color={color}>{big}</T>
      {small ? <T x={0} y={y + 42} size={26} color={THEME.textSecondary}>{small}</T> : null}
    </g>
  );
  const core = zh ? "核心" : "core";
  // Polling stands in the middle until the code needs the space below it.
  const down = 230 * (1 - useAppear(demo));

  return (
    <Stage scene={scene}>
      {/* the question */}
      <Appear at={-1} until={poll}>
        <Box x={250} y={250} w={420} h={190} color={THEME.textPrimary} strokeWidth={3} />
        <T x={460} y={345} size={44} weight={700} anchor="middle">{core}</T>
        <Box x={1140} y={250} w={420} h={190} color={WIRE} strokeWidth={3} />
        <T x={1350} y={322} size={44} weight={700} anchor="middle">UART</T>
        <T x={1350} y={376} size={30} color={WIRE} weight={600} anchor="middle">{zh ? "有事要告訴核心" : "needs the core's attention"}</T>
        <Arrow points={[[1130, 345], [680, 345]]} color={WIRE} width={5} dashed />
        <T x={905} y={296} size={64} weight={700} color={WIRE} anchor="middle">?</T>
      </Appear>

      {/* polling */}
      <g transform={`translate(0 ${down})`}>
      <Appear at={poll + 0.35}>
        {label(P_CORE, core, "UART", P_UART + LH / 2)}
      </Appear>
      <Appear at={name}>{heading(P_CORE + LH / 2, zh ? "輪詢" : "Polling", zh ? "polling" : "")}</Appear>
      {ask.map((a, i) => {
        const last = i === ask.length - 1;
        return (
          <Appear key={i} at={a}>
            <Tile x={px(i)} y={P_CORE} w={TW} h={LH} lines={[zh ? "好了嗎？" : "ready?"]} color={THEME.textSecondary} size={28} />
            <Arrow points={[[px(i) + TW / 2, P_CORE + LH + 4], [px(i) + TW / 2, P_UART - 4]]} color={THEME.textMuted} />
            <Tile x={px(i)} y={P_UART} w={TW} h={LH} lines={[last ? (zh ? "可以了" : "yes") : zh ? "還沒" : "not yet"]} color={last ? THEME.emerald : THEME.textMuted} size={28} />
          </Appear>
        );
      })}
      <Appear at={yes + 1.2}>
        <Tile x={px(8)} y={P_CORE} w={TW + 14} h={LH} lines={[zh ? "送出字元" : "send"]} color={THEME.emerald} size={28} strong />
        <Arrow points={[[px(8) + TW / 2, P_CORE + LH + 4], [px(8) + TW / 2, P_UART - 4]]} color={THEME.emerald} width={4} />
        <Tile x={px(8)} y={P_UART} w={TW + 14} h={LH} lines={[zh ? "收下" : "takes it"]} color={THEME.emerald} size={28} />
      </Appear>
      <Appear at={waste}>
        <Span x1={px(0)} x2={px(7) + TW} y={P_UART + LH + 8} label={zh ? "核心沒做任何正事" : "the core gets nothing useful done"} color={THEME.red} />
      </Appear>
      </g>
      <Appear at={demo + 0.35} until={turn}>
        <CodeCard x={0} y={360} w={1808} size={30} title={zh ? "sw/examples/bsp/bsp.c：示範程式印一個字元" : "sw/examples/bsp/bsp.c: how the demo program prints one character"} lines={["", "  ;", "REG32(UART_THR) = (uint8_t)c;"]} />
        <T x={24} y={360 + 64 + 23.25} size={30} mono>
          {"while (!(REG32(UART_LSR) & UART_LSR_THRE))"}
          <tspan fill={THEME.textMuted}>{" /* 32-bit accesses: the UART's register width */"}</tspan>
        </T>
      </Appear>
      <Appear at={reads} until={turn}>
        <rect x={8} y={360 + 64} width={1792} height={93} rx={6} fill={THEME.cobalt} fillOpacity={0.24} />
        <T x={620} y={360 + 64 + 69.75} size={28} weight={700} color="#93C5FD">{zh ? "一直讀狀態，直到可以再收" : "keep reading the status until it can take another"}</T>
      </Appear>
      <Appear at={yes + 1.2} until={turn}>
        <T x={620} y={360 + 64 + 116.25} size={28} weight={700} color={THEME.emerald}>{zh ? "送出字元" : "send the character"}</T>
      </Appear>

      {/* interrupt */}
      <Appear at={turn + 0.35}>
        <line x1={0} x2={X1} y1={ROWS[0] - 24} y2={ROWS[0] - 24} stroke={THEME.borderSubtle} strokeWidth={2} />
        {label(ROWS[0], core, zh ? "裝置的線" : "device's wire", ROWS[0] + LH + 60)}
        <Wire y={ROWS[0] + LH + 38} rise={raise} fall={pause + 1.6} />
      </Appear>
      <Appear at={irq}>{heading(ROWS[0] + LH / 2, zh ? "中斷" : "Interrupt", zh ? "interrupt" : "", WIRE)}</Appear>
      <Appear at={work}>
        <Tile x={X0} y={ROWS[0]} w={TAKEN - X0 - 8} h={LH} lines={[zh ? "做自己的事" : "its own work"]} color={WORK} size={30} />
      </Appear>
      <Appear at={pause}>
        <Tile x={TAKEN} y={ROWS[0]} w={DONE - TAKEN - 8} h={LH} lines={[zh ? "處理裝置的事" : "handle the device"]} color={WIRE} size={30} strong />
      </Appear>
      <Appear at={resume}>
        <Tile x={DONE} y={ROWS[0]} w={X1 - DONE} h={LH} lines={[zh ? "接著做" : "carry on"]} color={WORK} size={30} />
      </Appear>

      {/* timer interrupt */}
      <Appear at={os}>
        <line x1={0} x2={X1} y1={ROWS[1] - 24} y2={ROWS[1] - 24} stroke={THEME.borderSubtle} strokeWidth={2} />
        {heading(ROWS[1] + LH / 2, zh ? "計時器中斷" : "Timer", zh ? "timer interrupt" : "interrupt", WIRE)}
        {label(ROWS[1], core, zh ? "計時器的線" : "timer's wire", ROWS[1] + LH + 60)}
        <Wire y={ROWS[1] + LH + 38} rise={time} fall={control + 1.2} />
      </Appear>
      <Appear at={hog}>
        <Tile x={X0} y={ROWS[1]} w={TAKEN - X0 - 8} h={LH} lines={[zh ? "程式 A 一直佔住核心" : "program A hogs the core"]} color={PROG.a} size={30} />
      </Appear>
      <Appear at={control}>
        <Tile x={TAKEN} y={ROWS[1]} w={DONE - TAKEN - 8} h={LH} lines={[zh ? "作業系統" : "operating system"]} color={WIRE} size={30} strong />
      </Appear>
      <Appear at={next}>
        <Tile x={DONE} y={ROWS[1]} w={X1 - DONE} h={LH} lines={[zh ? "可以換程式 B 執行" : "can switch to program B"]} color={PROG.b} size={30} />
      </Appear>
      <Source>{zh ? "示意圖，時間不按比例" : "Illustration, time not to scale"}</Source>
    </Stage>
  );
};
