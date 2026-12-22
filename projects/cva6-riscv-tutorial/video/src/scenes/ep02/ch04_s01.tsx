import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";

/** The two programs of chapter 4. */
export const PROG = { a: "#2DD4BF", b: "#60A5FA" } as const;

const PW = 330; // a program
const PH = 190;
const AY = 96;
const BY = 444;
const mid = (y: number) => y + PH / 2;
const MAP = { x: 640, w: 520 };
const MEM = { x: 1450, w: 358, y: 56, h: 660 };
const OTHER_Y = AY + 160;

/** Data of a program in memory. */
const Data: React.FC<{ y: number; h: number; color: string; children: string }> = ({ y, h, color, children }) => (
  <g>
    <rect x={MEM.x + 14} y={y} width={MEM.w - 28} height={h} rx={10} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={2.5} />
    <T x={MEM.x + MEM.w / 2} y={y + h / 2} size={30} weight={700} color={color} anchor="middle">{children}</T>
  </g>
);

export const Ch04S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    ask: at("這支程式可不可以讀", "is this program allowed"),
    real: at("直接使用記憶體真正的位址", "uses real memory addresses"),
    alone: at("整台機器只有它", "as the only program"),
    os: at("作業系統要同時執行", "An operating system"),
    each: at("如果都用真正的位址", "If they all used"),
    clash: at("互相讀寫對方的資料", "read and overwrite each other"),
    vm: at("虛擬記憶體", "virtual memory"),
    virt: at("程式使用的位址", "The address a program uses"),
    turn: at("硬體每次存取", "on every access"),
    phys: at("叫做實體位址", "called the physical address"),
    own: at("每支程式有自己的", "Each program has its own mapping"),
    same: at("同一個虛擬位址", "the same virtual address"),
    diff: at("可以對應到不同的地方", "reach different places"),
    outside: at("對照表裡沒有的地方", "anything outside the mapping"),
    never: at("就碰不到", "out of reach"),
  };
  const program = (y: number, color: string, name: string) => (
    <g>
      <Box x={0} y={y} w={PW} h={PH} color={color} strokeWidth={3} />
      <T x={PW / 2} y={y + PH / 2} size={36} weight={700} color={color} anchor="middle">{name}</T>
    </g>
  );
  const nameA = zh ? "程式 A" : "Program A";
  const nameB = zh ? "程式 B" : "Program B";
  const table = (y: number, color: string, name: string, pa: string) => (
    <g>
      <Box x={MAP.x + 20} y={y - 20} w={MAP.w - 40} h={PH + 40} color={color} strokeWidth={3} />
      <T x={MAP.x + MAP.w / 2} y={y + 8} size={28} weight={700} color={color} anchor="middle">{name}</T>
      <T x={MAP.x + 138} y={y + 46} size={22} color={THEME.textMuted} anchor="middle">{zh ? "虛擬" : "virtual"}</T>
      <T x={MAP.x + 386} y={y + 46} size={22} color={THEME.textMuted} anchor="middle">{zh ? "實體" : "physical"}</T>
      <rect x={MAP.x + 34} y={mid(y) - 27} width={MAP.w - 68} height={54} rx={8} fill={color} fillOpacity={0.14} />
      <T x={MAP.x + 138} y={mid(y)} size={24} weight={600} mono anchor="middle">0x4000_0000</T>
      <Arrow points={[[MAP.x + 234, mid(y)], [MAP.x + 270, mid(y)]]} color={color} />
      <T x={MAP.x + 382} y={mid(y)} size={24} weight={600} mono anchor="middle">{pa}</T>
      <T x={MAP.x + 138} y={y + 160} size={24} color={THEME.textMuted} anchor="middle">{zh ? "其他位址" : "anything else"}</T>
      <T x={MAP.x + 386} y={y + 160} size={24} color={THEME.textMuted} anchor="middle">{zh ? "沒有" : "no entry"}</T>
    </g>
  );

  return (
    <Stage scene={scene}>
      {/* memory */}
      <T x={MEM.x + MEM.w / 2} y={24} size={30} weight={700} anchor="middle">{zh ? "實體記憶體" : "Physical memory"}</T>
      <Box x={MEM.x} y={MEM.y} w={MEM.w} h={MEM.h} color={THEME.textMuted} fill="#0B1222" />

      {/* one program alone */}
      <Appear at={-1} until={t.os}>
        <g>
          <Box x={0} y={AY} w={PW} h={PH} color={PROG.a} strokeWidth={3} />
          <T x={PW / 2} y={AY + 56} size={32} weight={700} color={PROG.a} anchor="middle">{zh ? "加總程式" : "Summing program"}</T>
          <T x={PW / 2} y={AY + 124} size={32} weight={700} color={INSN.ld} mono anchor="middle">ld a5,0(a4)</T>
          <Data y={AY} h={PH} color={PROG.a}>{zh ? "陣列" : "array"}</Data>
          <Arrow points={[[PW + 8, mid(AY)], [MEM.x - 4, mid(AY)]]} color={PROG.a} width={4} />
        </g>
      </Appear>
      <Appear at={t.ask} until={t.real - 0.35}>
        <circle cx={zh ? 682 : 560} cy={mid(AY) - 40} r={24} fill={THEME.bgDeep} stroke={THEME.textPrimary} strokeWidth={3} />
        <T x={zh ? 682 : 560} y={mid(AY) - 40} size={28} weight={700} anchor="middle">2</T>
        <T x={890} y={mid(AY) - 40} size={34} weight={700} anchor="middle">{zh ? "可不可以讀這個位址？" : "Is it allowed to read this address?"}</T>
      </Appear>
      <Appear at={t.real} until={t.os}>
        <T x={890} y={mid(AY) - 72} size={34} weight={600} mono anchor="middle">0x1_0000_1000</T>
        <T x={890} y={mid(AY) - 30} size={28} color={THEME.textSecondary} anchor="middle">{zh ? "記憶體真正的位址" : "a real memory address"}</T>
      </Appear>
      <Appear at={t.alone} until={t.os}>
        <Mark x={700} y={mid(AY) + 70} ok scale={0.8} />
        <T x={746} y={mid(AY) + 70} size={30} weight={700} color={THEME.emerald}>{zh ? "只有它一支程式，沒有問題" : "the only program: no problem"}</T>
      </Appear>

      {/* two programs with real addresses */}
      <Appear at={t.os + 0.35}>
        {program(AY, PROG.a, nameA)}
        {program(BY, PROG.b, nameB)}
        <Data y={AY} h={PH} color={PROG.a}>{zh ? "A 的資料" : "A's data"}</Data>
        <Data y={BY} h={PH} color={PROG.b}>{zh ? "B 的資料" : "B's data"}</Data>
      </Appear>
      <Appear at={t.each} until={t.vm}>
        <Arrow points={[[PW + 8, mid(AY) - 40], [MEM.x - 4, mid(AY) - 40]]} color={PROG.a} width={4} />
        <Arrow points={[[PW + 8, mid(BY) + 40], [MEM.x - 4, mid(BY) + 40]]} color={PROG.b} width={4} />
        <T x={890} y={mid(AY) - 72} size={28} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "真正的位址" : "real addresses"}</T>
        <T x={890} y={mid(BY) + 72} size={28} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "真正的位址" : "real addresses"}</T>
      </Appear>
      <Appear at={t.clash} until={t.vm}>
        <Arrow points={[[PW + 8, mid(AY) + 40], [MEM.x - 4, mid(BY) - 40]]} color={THEME.red} width={5} />
        <Arrow points={[[PW + 8, mid(BY) - 40], [MEM.x - 4, mid(AY) + 40]]} color={THEME.red} width={5} />
        <rect x={690} y={338} width={400} height={54} rx={10} fill={THEME.bgDeep} stroke={THEME.red} strokeWidth={2.5} />
        <T x={890} y={365} size={28} weight={700} color={THEME.red} anchor="middle">{zh ? "讀寫到對方的資料" : "reaches the other's data"}</T>
      </Appear>

      {/* virtual memory */}
      <Appear at={t.vm + 0.35}>
        <Box x={MAP.x} y={0} w={MAP.w} h={716} color={THEME.textPrimary} fill="#0B1222" strokeWidth={3} />
        <T x={MAP.x + MAP.w / 2} y={34} size={34} weight={700} anchor="middle">{zh ? "虛擬記憶體" : "Virtual memory"}</T>
        {([[AY, PROG.a], [BY, PROG.b]] as const).map(([y, c]) => (
          <g key={y}>
            <Arrow points={[[PW + 8, mid(y)], [MAP.x + 16, mid(y)]]} color={c} width={4} />
          </g>
        ))}
      </Appear>
      <Appear at={t.virt}>
        <T x={(PW + MAP.x) / 2} y={365} size={30} weight={700} anchor="middle">{zh ? "虛擬位址" : "virtual"}</T>
        {zh ? null : <T x={(PW + MAP.x) / 2} y={401} size={30} weight={700} anchor="middle">address</T>}
      </Appear>
      <Appear at={t.turn} until={t.own - 0.35}>
        {[AY, BY].map((y) => (
          <Lines key={y} x={MAP.x + MAP.w / 2} y={mid(y)} lines={zh ? ["硬體：每次存取", "都換成真正的位址"] : ["the hardware turns it", "into the real address", "on every access"]} size={30} />
        ))}
      </Appear>
      <Appear at={t.phys}>
        <T x={(MAP.x + MAP.w + MEM.x) / 2} y={365} size={30} weight={700} anchor="middle">{zh ? "實體位址" : "physical"}</T>
        {zh ? null : <T x={(MAP.x + MAP.w + MEM.x) / 2} y={401} size={30} weight={700} anchor="middle">address</T>}
      </Appear>
      <Appear at={t.phys} until={t.own}>
        <Arrow points={[[MAP.x + MAP.w - 16, mid(AY)], [MEM.x - 4, mid(AY)]]} color={PROG.a} width={4} />
        <Arrow points={[[MAP.x + MAP.w - 16, mid(BY)], [MEM.x - 4, mid(BY)]]} color={PROG.b} width={4} />
      </Appear>
      <Appear at={t.own}>
        {table(AY, PROG.a, zh ? "對照表 A" : "mapping A", "0x1_0000_5000")}
        {table(BY, PROG.b, zh ? "對照表 B" : "mapping B", "0x1_0000_9000")}
      </Appear>
      <Appear at={t.same}>
        <T x={(PW + MAP.x) / 2} y={mid(AY) - 30} size={28} weight={700} color={PROG.a} mono anchor="middle">0x4000_0000</T>
        <T x={(PW + MAP.x) / 2} y={mid(BY) - 30} size={28} weight={700} color={PROG.b} mono anchor="middle">0x4000_0000</T>
      </Appear>
      <Appear at={t.diff}>
        <Arrow points={[[MAP.x + MAP.w - 14, mid(AY)], [MEM.x + 10, mid(AY)]]} color={PROG.a} width={5} />
        <Arrow points={[[MAP.x + MAP.w - 14, mid(BY)], [MEM.x + 10, mid(BY)]]} color={PROG.b} width={5} />
        <T x={(MAP.x + MAP.w + MEM.x) / 2} y={mid(AY) - 30} size={26} weight={700} color={PROG.a} mono anchor="middle">0x1_0000_5000</T>
        <T x={(MAP.x + MAP.w + MEM.x) / 2} y={mid(BY) - 30} size={26} weight={700} color={PROG.b} mono anchor="middle">0x1_0000_9000</T>
      </Appear>
      <Appear at={t.outside}>
        <Arrow points={[[PW + 8, OTHER_Y], [MAP.x + 16, OTHER_Y]]} color={THEME.red} width={4} />
        <T x={(PW + MAP.x) / 2} y={OTHER_Y + 28} size={24} weight={700} color={THEME.red} anchor="middle">{zh ? "其他位址" : "another address"}</T>
        <rect x={MAP.x + 34} y={OTHER_Y - 23} width={MAP.w - 68} height={46} rx={8} fill="none" stroke={THEME.red} strokeWidth={3} />
      </Appear>
      <Appear at={t.never}>
        <Mark x={(MAP.x + MAP.w + MEM.x) / 2 - 70} y={OTHER_Y} ok={false} scale={0.7} />
        <T x={(MAP.x + MAP.w + MEM.x) / 2 - 36} y={OTHER_Y} size={28} weight={700} color={THEME.red}>{zh ? "碰不到" : "out of reach"}</T>
      </Appear>
      <Appear at={t.own}>
        <Source>{zh ? "對照表裡的位址僅為示意" : "The addresses in the mappings are only examples"}</Source>
      </Appear>
    </Stage>
  );
};
