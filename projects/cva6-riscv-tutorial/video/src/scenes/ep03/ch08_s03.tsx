import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { LinuxPrompt, Need, NEED_H, needs, TERM_H } from "./ch01_s01";

/* The prompt and the list of ch01_s01, now with everything ticked. */
const RX = 836;
const RW = 1808 - RX;
const rowY = (i: number) => 48 + i * 82;
const LIST_END = rowY(5) + NEED_H;

export const Ch08S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const parts = [
    { t: at("一條通往記憶體", "A bus to memory"), what: "AXI4" },
    { t: at("一張寫清楚", "An address map with"), what: zh ? "PMA：每段位址的屬性" : "PMA: attributes per range" },
    { t: at("計時器和中斷控制器", "A timer and an"), what: zh ? "CLINT、PLIC" : "CLINT, PLIC" },
    { t: at("一個序列埠", "A serial port"), what: "UART" },
    { t: at("還有從 boot ROM", "And a chain of boot"), what: "boot ROM → OpenSBI → kernel" },
    { t: at("另外還要留", "You also want a debug"), what: zh ? "JTAG、Debug Module" : "JTAG, Debug Module" },
  ];
  const seen = parts.map((p) => useAppear(p.t));
  const list = [...needs(zh).map((n) => n.name), zh ? "除錯的路" : "debug path"];
  const agree = at("這些東西之間的約定", "And all these pieces");
  const next = at("下一集換", "Next time: Linux");
  const correct = at("這樣就能說", "Does that mean the CPU");
  // Prompt and list stand in the middle until the next episode needs the room.
  const down = 90 * (1 - useAppear(next));
  const mark = at("CVA6 是 Eclipse", "CVA6 is a trademark");

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
      <LinuxPrompt lang={lang} x={0} y={0} />
      <T x={RX} y={14} size={32} weight={700}>{zh ? "要補上什麼，才開得了 Linux？" : "What had to be added to boot Linux?"}</T>
      {list.map((name, i) => {
        const row = (
          <>
            <Need x={RX} y={rowY(i)} w={RW} name={name} why={<tspan fillOpacity={seen[i]}>{parts[i].what}</tspan>} />
            <Appear at={parts[i].t}>
              <Mark x={RX + 39} y={rowY(i) + NEED_H / 2 - 2} ok scale={0.62} />
            </Appear>
          </>
        );
        return i < 5 ? <g key={name}>{row}</g> : <Appear key={name} at={parts[i].t}>{row}</Appear>;
      })}
      <Appear at={agree}>
        <rect x={RX - 10} y={rowY(0) - 10} width={RW + 18} height={LIST_END - rowY(0) + 20} rx={16} fill="none" stroke={THEME.emerald} strokeWidth={4} />
        <Arrow points={[[zh ? 270 : 420, (TERM_H + LIST_END) / 2 + 12], [RX - 16, (TERM_H + LIST_END) / 2 + 12]]} color={THEME.emerald} width={5} />
        <Lines x={0} y={(TERM_H + LIST_END) / 2 + 12} lines={zh ? ["它們之間的約定", "也要對得上"] : ["these pieces have to", "agree with each other"]} size={34} weight={700} color={THEME.emerald} anchor="start" />
      </Appear>

      </g>

      <Appear at={next + 0.35}>
        <Box x={0} y={560} w={1808} h={122} color={INSN.ld} strokeWidth={3} />
        <InsnCell x={24} y={590} w={110} h={62} insn="ld" size={32} />
        <Arrow points={[[146, 621], [210, 621]]} color={INSN.ld} width={4} />
        <T x={234} y={594} size={28} weight={600} color={THEME.textSecondary}>{zh ? "下一集　Linux 開起來了，程式的答案也對" : "Next: Episode 4. Linux boots, and the program gets the right answer."}</T>
      </Appear>
      <Appear at={correct}>
        <T x={234} y={646} size={42} weight={700} color={INSN.ld}>{zh ? "這樣就能說 CPU 沒有錯嗎？" : "Does that mean the CPU is correct?"}</T>
      </Appear>
      <Appear at={mark}>
        <Box x={0} y={700} w={1808} h={58} color={THEME.textMuted} />
        <T x={904} y={729} size={zh ? 28 : 26} weight={600} anchor="middle">
          {zh
            ? "CVA6 是 Eclipse Foundation AISBL 的商標；本影片未經 Eclipse Foundation 或 OpenHW 背書"
            : "CVA6 is a trademark of Eclipse Foundation AISBL; this video is not endorsed by the Eclipse Foundation or OpenHW"}
        </T>
      </Appear>
    </Stage>
  );
};
