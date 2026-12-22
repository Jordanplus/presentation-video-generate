import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { REG } from "../ep01/ch02_s01";
import { Lines } from "../ep01/ch06_s01";

/* Outside the chip on the left, the core complex on the right. */
const LW = 344;
const PC = { y: 262, h: 306 };
/* the four wires, with room for the frame around them on both sides */
const JTAG = { x: 370, w: 254 };
const CHIP = { x: 640, w: 940, h: 570 };
const DM = { x: 680, y: 64, w: 250, h: 466 };
const CORE = { x: 1270, y: 64, w: 270, h: 246 };
const XBAR = { x: 1270, y: 420, w: 270, h: 110 };
const wireY = (i: number) => 306 + i * 68;
const cmdY = (i: number) => 116 + i * 74;
const LOCK = 606;

/** The debugger on the PC, also used by the next scene. */
export const DEBUGGER = THEME.emerald;

/** A padlock, 76 wide and 92 high; the shackle of an open one stands away from the body. */
const Padlock: React.FC<{ x: number; y: number; open: boolean; color: string }> = ({ x, y, open, color }) => (
  <g>
    <path d={open ? `M${x + 14},${y + 40} V${y + 18} A20,20 0 0 0 ${x - 26},${y + 18} V${y + 30}` : `M${x + 18},${y + 40} V${y + 22} A20,20 0 0 1 ${x + 58},${y + 22} V${y + 40}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
    <rect x={x} y={y + 40} width={76} height={56} rx={8} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={5} />
    <circle cx={x + 38} cy={y + 68} r={7} fill={color} />
  </g>
);

export const Ch05S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = useCurrentFrame() / useVideoConfig().fps;
  const ask = at("你要怎麼知道", "How do you find out");
  const hardware = at("這就要靠除錯", "That's what the debug");
  const outside = at("外面的除錯器", "A debugger on the outside");
  const jtag = at("透過 JTAG", "connects through JTAG");
  const bits = at("一次傳一個位元", "moves one bit at a time");
  const inside = at("它在晶片裡接到", "Inside the chip");
  const own = at("它還有一條自己的路", "It also has its own path");
  const free = at("不必停下核心", "so it can access memory");
  const open = at("不過這個設計", "But there's no authentication");
  const whole = at("就能控制整顆核心", "can control the whole core");
  const product = at("所以做成產品時", "So in a real product");
  const cmds = [
    { t: at("可以叫核心停下", "stop the core"), name: zh ? "停下" : "stop" },
    { t: at("繼續，也可以", "resume it"), name: zh ? "繼續" : "resume" },
    { t: at("也可以讀寫暫存器", "read or write its registers"), name: zh ? "讀寫暫存器" : "read / write registers" },
  ];
  const lit = useAppear(inside);
  const risk = useAppear(whole);

  return (
    <Stage scene={scene}>
      {/* the program is stuck */}
      <Box x={0} y={0} w={LW} h={222} fill="#060A14" />
      <T x={22} y={28} size={24} weight={600} color={THEME.textSecondary}>
        {zh ? "序列埠的輸出" : "serial port output"}
      </T>
      <line x1={0} x2={LW} y1={54} y2={54} stroke={THEME.borderSubtle} strokeWidth={2} />
      {t % 1 < 0.6 ? <rect x={24} y={76} width={16} height={32} fill={THEME.textSecondary} /> : null}
      <T x={LW / 2} y={156} size={28} color={THEME.textMuted} anchor="middle">
        {zh ? "一個字都沒有" : "nothing at all"}
      </T>

      {/* core complex */}
      <Box x={CHIP.x} y={0} w={CHIP.w} h={CHIP.h} color={THEME.cobalt} fill="rgba(15,23,42,0.45)" />
      <T x={CHIP.x + CHIP.w / 2} y={32} size={26} weight={600} color={THEME.textSecondary} anchor="middle">
        core complex
      </T>
      <Box x={CORE.x} y={CORE.y} w={CORE.w} h={CORE.h} color={THEME.borderGlow} strokeWidth={3} />
      <T x={CORE.x + CORE.w / 2} y={CORE.y + 50} size={34} weight={700} anchor="middle">
        {zh ? "CVA6 核心" : "CVA6 core"}
      </T>
      <T x={CORE.x + CORE.w / 2} y={CORE.y + 92} size={26} color={THEME.textMuted} anchor="middle">
        {zh ? "程式卡住了" : "program stuck"}
      </T>
      <Appear at={ask}>
        <rect x={CORE.x + 30} y={CORE.y + 134} width={CORE.w - 60} height={78} rx={10} fill={REG.a0} fillOpacity={0.2} stroke={REG.a0} strokeWidth={3} />
        <T x={CORE.x + CORE.w / 2} y={CORE.y + 173} size={38} weight={700} mono color={REG.a0} anchor="middle">
          a0 = ?
        </T>
      </Appear>
      <Arrow points={[[CORE.x + CORE.w / 2, CORE.y + CORE.h + 4], [CORE.x + CORE.w / 2, XBAR.y - 4]]} />
      <Box x={XBAR.x} y={XBAR.y} w={XBAR.w} h={XBAR.h} color={THEME.textSecondary} />
      <Lines x={XBAR.x + XBAR.w / 2} y={XBAR.y + XBAR.h / 2} lines={zh ? ["匯流排", "主 crossbar"] : ["bus", "main crossbar"]} size={28} />
      {[
        { y: XBAR.y - 66, name: zh ? "記憶體" : "memory" },
        { y: XBAR.y + 58, name: zh ? "其他裝置" : "devices" },
      ].map((m) => (
        <g key={m.name}>
          <Box x={1650} y={m.y} w={158} h={92} color={THEME.textSecondary} />
          <T x={1729} y={m.y + 46} size={28} weight={600} anchor="middle">
            {m.name}
          </T>
          <Arrow points={[[XBAR.x + XBAR.w + 4, XBAR.y + 55], [1610, XBAR.y + 55], [1610, m.y + 46], [1646, m.y + 46]]} />
        </g>
      ))}

      {/* debug hardware */}
      <Appear at={hardware}>
        <Box x={DM.x} y={DM.y} w={DM.w} h={DM.h} color={lit ? THEME.cobalt : THEME.textMuted} fill="none" dashed={!lit} strokeWidth={3} />
        <g opacity={1 - lit}>
          <Lines x={DM.x + DM.w / 2} y={DM.y + DM.h / 2} lines={zh ? ["除錯的硬體"] : ["debug", "hardware"]} size={30} color={THEME.textMuted} />
        </g>
      </Appear>
      <Appear at={inside}>
        <Box x={DM.x} y={DM.y} w={DM.w} h={DM.h} color={THEME.cobalt} fill="rgba(59,130,246,0.2)" strokeWidth={4} />
        <Lines x={DM.x + DM.w / 2} y={DM.y + DM.h / 2} lines={["Debug", "Module"]} size={38} weight={700} />
      </Appear>
      <Appear at={outside}>
        <Box x={0} y={PC.y} w={LW} h={PC.h} color={DEBUGGER} strokeWidth={3} />
        <T x={LW / 2} y={PC.y + PC.h / 2 - 22} size={36} weight={700} color={DEBUGGER} anchor="middle">
          {zh ? "除錯器" : "debugger"}
        </T>
        <T x={LW / 2} y={PC.y + PC.h / 2 + 28} size={28} color={THEME.textSecondary} anchor="middle">
          {zh ? "在 PC 上執行" : "runs on a PC"}
        </T>
      </Appear>
      <Appear at={jtag}>
        <T x={JTAG.x + JTAG.w / 2} y={250} size={38} weight={700} color={DEBUGGER} anchor="middle">
          JTAG
        </T>
        {["TCK", "TMS", "TDI", "TDO"].map((name, i) => {
          const a: [number, number] = [LW + 6, wireY(i) + 16];
          const b: [number, number] = [DM.x - 6, wireY(i) + 16];
          return (
            <g key={name}>
              <Arrow points={i === 3 ? [b, a] : [a, b]} color={THEME.textSecondary} width={3} />
              <T x={JTAG.x + 12} y={wireY(i) - 6} size={24} weight={600} mono color={THEME.textSecondary}>
                {name}
              </T>
            </g>
          );
        })}
      </Appear>
      {/* one bit after the other, in and out */}
      <Appear at={bits}>
        {[2, 3].map((i) => {
          const n = Math.max(0, t - bits) / 1.2;
          const p = n % 1;
          const x = JTAG.x + 88 + (i === 3 ? 1 - p : p) * 144;
          return (
            <g key={i} opacity={Math.min(1, p * 8, (1 - p) * 8)}>
              <rect x={x - 15} y={wireY(i) + 1} width={30} height={30} rx={5} fill={THEME.bgDeep} stroke={DEBUGGER} strokeWidth={3} />
              <T x={x} y={wireY(i) + 16} size={22} weight={700} mono color={DEBUGGER} anchor="middle">
                {"10110010"[(Math.floor(n) + i) % 8]}
              </T>
            </g>
          );
        })}
      </Appear>

      {/* what it can do */}
      {cmds.map((c, i) => (
        <Appear key={c.name} at={c.t}>
          <T x={(DM.x + DM.w + CORE.x) / 2} y={cmdY(i) - 22} size={28} weight={700} anchor="middle">
            {c.name}
          </T>
          <Arrow points={[[DM.x + DM.w + 6, cmdY(i) + 6], [CORE.x - 6, cmdY(i) + 6]]} color={THEME.cobalt} width={5} />
        </Appear>
      ))}
      <Appear at={cmds[2].t}>
        <Arrow points={[[CORE.x - 40, cmdY(2) + 6], [DM.x + DM.w + 6, cmdY(2) + 6]]} color={THEME.cobalt} width={5} />
        <Box x={CORE.x + 30} y={CORE.y + 134} w={CORE.w - 60} h={78} color={THEME.textPrimary} fill="none" strokeWidth={4} />
      </Appear>
      <Appear at={own}>
        <T x={(DM.x + DM.w + XBAR.x) / 2} y={XBAR.y + 26} size={28} weight={700} color={THEME.cyan} anchor="middle">
          {zh ? "自己的路" : "its own path"}
        </T>
        <Arrow points={[[DM.x + DM.w + 6, XBAR.y + 55], [XBAR.x - 6, XBAR.y + 55]]} color={THEME.cyan} width={5} />
        <Arrow points={[[XBAR.x + XBAR.w + 4, XBAR.y + 55], [1610, XBAR.y + 55], [1610, XBAR.y - 20], [1646, XBAR.y - 20]]} color={THEME.cyan} width={5} />
      </Appear>
      <Appear at={free}>
        <T x={(DM.x + DM.w + XBAR.x) / 2} y={XBAR.y + 88} size={26} weight={600} color={THEME.cyan} anchor="middle">
          {zh ? "核心不必停下" : "the core keeps running"}
        </T>
      </Appear>

      {/* no authentication */}
      <Appear at={open}>
        <Padlock x={40} y={LOCK + 10} open color={THEME.amber} />
        <T x={150} y={LOCK + 34} size={34} weight={700} color={THEME.amber}>
          {zh ? "這個設計沒有身分驗證" : "no authentication in this design"}
        </T>
        <Box x={JTAG.x} y={218} w={JTAG.w} h={PC.y + PC.h - 218} color={THEME.amber} fill="none" strokeWidth={4} />
      </Appear>
      <Appear at={whole}>
        <T x={150} y={LOCK + 84} size={28} weight={600}>
          {zh ? "接上 JTAG，就能控制整顆核心" : "anyone with JTAG access controls the core"}
        </T>
      </Appear>
      <g opacity={risk}>
        <Box x={CORE.x} y={CORE.y} w={CORE.w} h={CORE.h} color={THEME.amber} fill="none" strokeWidth={5} />
      </g>
      <Appear at={product}>
        <Arrow points={[[760, LOCK + 58], [860, LOCK + 58]]} color={THEME.textPrimary} width={4} />
        <Padlock x={900} y={LOCK + 10} open={false} color={THEME.emerald} />
        <T x={1010} y={LOCK + 58} size={34} weight={700} color={THEME.emerald}>
          {zh ? "產品：由 SoC 關掉 JTAG，或加上限制" : "product: the SoC disables or restricts JTAG"}
        </T>
      </Appear>
      <Appear at={jtag}>
        <Source>{zh ? "沒有畫出可選的重置腳位 TRST" : "The optional reset pin TRST is not drawn"}</Source>
      </Appear>
    </Stage>
  );
};
