import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear, W, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { REG } from "../ep01/ch02_s01";
import { Lines } from "../ep01/ch06_s01";
import { DEBUGGER } from "./ch05_s01";

const CODE: Array<[Insn, string]> = [["ld", "a5,0(a4)"], ["add", "a0,a0,a5"], ["addi", "a4,a4,8"], ["bne", "a4,a1,loop"]];

/* The program on the left, the Debug Module on the right; the arrow of the PC stands left of an item. */
const RX = 110;
const RW = 410;
const RH = 76;
const rowY = (i: number) => 62 + i * 92;
const DM = { x: 900, w: W - 900, h: 486 };
const ROM = { x: 1010, w: 330 };
const romY = (i: number) => 128 + i * 118;
const ROM_H = 82;
const CMD = { x: 1480, w: 300 };
const CLK = 640;

export const Ch05S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = useCurrentFrame() / useVideoConfig().fps;
  const clock = at("可是核心的時脈", "But the clock keeps running");
  const how = at("要怎麼停？", "But the clock keeps running"); // in English the question itself is too short to be read
  const other = at("而是讓核心改跑", "CVA6 has the core");
  const request = at("收到 halt 的要求", "When a halt request");
  const save = at("核心先把下一條", "the core saves the address");
  const jump = at("跳到 Debug Module", "jumps to a small ROM");
  const debugMode = at("然後進入 Debug Mode", "Then it enters Debug Mode");
  const spin = at("這段程式只會繞圈", "The code there just loops");
  const prepare = at("準備好幾條指令", "prepares a few instructions");
  const run = at("把 a0 的值存到", "and they store a0");
  const resume = at("要繼續的時候", "To resume");
  const back = at("核心跳回 dpc", "the core jumps back");
  const carry = at("原本的程式接著跑", "and the original program");

  // Where the PC stands. It goes round the loop, stops at addi, goes round in the ROM, and returns; a jump from one
  // program to the other is a fade, so that the arrow does not cross the picture.
  const STEP = 0.6;
  const inLoop = (k: number): [number, number] => [RX, rowY(((k % 4) + 4) % 4) + RH / 2];
  const inRom = (k: number): [number, number] => [ROM.x, romY(k % 3) + ROM_H / 2];
  const toRom = jump + 0.6;
  const toCmd = run - 0.4;
  const fromCmd = run + 2.6;
  const toLoop = back + 0.8;
  const go = Math.max(carry + 0.3, toLoop + 0.8);
  // whole rounds of the ROM's loop, and the command is found at its second step
  const found = toCmd - 1.8;
  const steps = 3 * Math.max(0, Math.round(((found - toRom) / 0.9 - 1) / 3)) + 1;
  const pc =
    t < request
      ? inLoop(3 + Math.floor((t - request) / STEP))
      : t < toRom
        ? inLoop(2)
        : t < toCmd
          ? inRom(Math.min(steps, Math.floor(((t - toRom) / (found - toRom)) * steps)))
          : t < fromCmd
            ? ([CMD.x, romY(1) + ROM_H / 2] as [number, number])
            : t < toLoop
              ? inRom(2)
              : inLoop(2 + Math.max(0, Math.floor((t - go) / STEP) + 1));
  const jumping = Math.min(1, ...[toRom, toCmd, fromCmd, toLoop].map((s) => Math.abs(t - s) / 0.2));
  const away = useAppear(jump + 0.6) * (1 - useAppear(back + 0.8));
  const lit = useAppear(jump);
  const shift = -((t * 60) % 120);

  return (
    <Stage scene={scene}>
      <T x={RX} y={24} size={32} weight={700}>
        {zh ? "加總程式" : "summing program"}
      </T>
      {CODE.map(([insn, args], i) => (
        <g key={insn} opacity={1 - 0.45 * away}>
          <rect x={RX} y={rowY(i)} width={RW} height={RH} rx={10} fill={INSN[insn]} fillOpacity={0.2} stroke={INSN[insn]} strokeWidth={2.5} />
          <T x={RX + 28} y={rowY(i) + RH / 2} size={34} weight={700} color={INSN[insn]} mono>
            {insn}
          </T>
          <T x={RX + 138} y={rowY(i) + RH / 2} size={34} mono>
            {args}
          </T>
        </g>
      ))}

      {/* the question */}
      <Appear at={how} until={other - 0.35}>
        <Lines x={(DM.x + W) / 2 - 40} y={240} lines={zh ? ["時脈一直在跑，", "核心怎麼停？"] : ["The clock never stops.", "How do you halt the core?"]} size={52} weight={700} color={THEME.amber} />
      </Appear>
      <Appear at={0} until={how - 0.35}>
        <T x={(DM.x + W) / 2 - 40} y={240} size={76} weight={700} color={THEME.cobalt} anchor="middle">
          halt
        </T>
      </Appear>

      {/* the clock never stops */}
      <Appear at={clock}>
        <T x={0} y={CLK + 24} size={30} weight={700} color={THEME.textSecondary}>
          {zh ? "時脈" : "clock"}
        </T>
        <clipPath id="ch05s02-clock">
          <rect x={RX} y={CLK - 10} width={W - RX} height={70} />
        </clipPath>
        <g clipPath="url(#ch05s02-clock)">
          <polyline
            points={Array.from({ length: 17 }, (_, i) => {
              const x = RX + shift + i * 120;
              return `${x},${CLK + 46} ${x},${CLK} ${x + 60},${CLK} ${x + 60},${CLK + 46}`;
            }).join(" ")}
            fill="none"
            stroke={THEME.textSecondary}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
        </g>
      </Appear>

      {/* the other program */}
      <Appear at={other}>
        <Box x={DM.x} y={0} w={DM.w} h={DM.h} color={THEME.cobalt} fill="rgba(59,130,246,0.12)" strokeWidth={3} />
        <T x={DM.x + 26} y={34} size={32} weight={700}>
          Debug Module
        </T>
        <T x={ROM.x} y={96} size={28} weight={600} color={THEME.textSecondary}>
          {zh ? "ROM 裡的一小段程式" : "small program in ROM"}
        </T>
        {(zh ? ["回報：已經停下", "有新的命令嗎？", "要繼續了嗎？"] : ["report: halted", "a new command?", "time to resume?"]).map((name, i) => (
          <g key={name}>
            <Box x={ROM.x} y={romY(i)} w={ROM.w} h={ROM_H} color={lit ? THEME.textPrimary : THEME.textMuted} />
            <T x={ROM.x + ROM.w / 2} y={romY(i) + ROM_H / 2} size={30} weight={600} anchor="middle">
              {name}
            </T>
            {i < 2 ? <Arrow points={[[ROM.x + ROM.w / 2, romY(i) + ROM_H + 3], [ROM.x + ROM.w / 2, romY(i + 1) - 3]]} /> : null}
          </g>
        ))}
      </Appear>
      <Appear at={spin}>
        <Arrow
          points={[[ROM.x + ROM.w + 4, romY(2) + ROM_H / 2 + 16], [ROM.x + ROM.w + 24, romY(2) + ROM_H / 2 + 16], [ROM.x + ROM.w + 24, romY(0) + ROM_H / 2], [ROM.x + ROM.w + 4, romY(0) + ROM_H / 2]]}
          color={THEME.textPrimary}
          width={4}
        />
      </Appear>

      {/* halt */}
      <Appear at={request} until={spin}>
        <T x={(RX + RW + DM.x) / 2} y={40} size={30} weight={700} color={THEME.cobalt} anchor="middle">
          {zh ? "halt 的要求" : "halt request"}
        </T>
        <Arrow points={[[DM.x - 6, 74], [RX + RW + 8, 74]]} color={THEME.cobalt} width={5} />
      </Appear>
      <Appear at={save}>
        <Box x={584} y={rowY(2) - 6} w={236} h={RH + 12} color={INSN.addi} strokeWidth={3} />
        <Arrow points={[[RX + RW + 4, rowY(2) + RH / 2], [580, rowY(2) + RH / 2]]} color={INSN.addi} width={5} />
        <T x={702} y={rowY(2) - 32} size={34} weight={700} mono anchor="middle">
          dpc
        </T>
        <T x={702} y={rowY(2) + RH / 2} size={zh ? 30 : 28} weight={700} color={INSN.addi} anchor="middle">
          {zh ? "addi 的位址" : "address of addi"}
        </T>
      </Appear>
      <Appear at={debugMode} until={back}>
        <rect x={W - 300} y={10} width={274} height={50} rx={25} fill={THEME.cobalt} />
        <T x={W - 163} y={35} size={28} weight={700} anchor="middle">
          Debug Mode
        </T>
      </Appear>

      {/* reading a0 */}
      <Appear at={prepare}>
        <T x={CMD.x + CMD.w / 2} y={romY(1) - 24} size={26} weight={600} color={THEME.textSecondary} anchor="middle">
          {zh ? "準備好的指令" : "prepared instructions"}
        </T>
        <Box x={CMD.x} y={romY(1)} w={CMD.w} h={ROM_H} color={REG.a0} strokeWidth={3} />
        <T x={CMD.x + CMD.w / 2} y={romY(1) + ROM_H / 2} size={30} weight={700} color={REG.a0} anchor="middle">
          {zh ? "把 a0 存出來" : "store a0"}
        </T>
        <Arrow points={[[ROM.x + ROM.w + 4, romY(1) + ROM_H / 2 - 33], [CMD.x - 4, romY(1) + ROM_H / 2 - 33]]} color={REG.a0} width={4} />
      </Appear>
      <Appear at={run + 0.4}>
        <Arrow points={[[CMD.x + CMD.w / 2, romY(1) + ROM_H + 3], [CMD.x + CMD.w / 2, romY(2) - 3]]} color={REG.a0} width={5} />
        <Box x={CMD.x} y={romY(2)} w={CMD.w} h={ROM_H} color={REG.a0} fill="rgba(245,158,11,0.18)" strokeWidth={3} />
        <T x={CMD.x + CMD.w / 2} y={romY(2) + ROM_H / 2} size={30} weight={700} anchor="middle">
          {zh ? "a0 的值" : "value of a0"}
        </T>
      </Appear>
      <Appear at={run + 1.4}>
        <Arrow points={[[CMD.x + CMD.w / 2, romY(2) + ROM_H + 3], [CMD.x + CMD.w / 2, DM.h + 40]]} color={DEBUGGER} width={5} />
        <Box x={CMD.x - 130} y={DM.h + 44} w={CMD.w + 158} h={72} color={DEBUGGER} strokeWidth={3} />
        <T x={CMD.x + CMD.w / 2 - 51} y={DM.h + 80} size={30} weight={700} color={DEBUGGER} anchor="middle">
          {zh ? "除錯器讀到 a0" : "the debugger reads a0"}
        </T>
      </Appear>
      <Appear at={found} until={toCmd - 0.35}>
        <Box x={ROM.x} y={romY(1)} w={ROM.w} h={ROM_H} color={DEBUGGER} fill="none" strokeWidth={5} />
      </Appear>

      {/* resume */}
      <Appear at={resume} until={toLoop - 0.35}>
        <Box x={ROM.x} y={romY(2)} w={ROM.w} h={ROM_H} color={DEBUGGER} fill="none" strokeWidth={5} />
      </Appear>
      <Appear at={back}>
        <Arrow points={[[ROM.x + ROM.w / 2, romY(2) + ROM_H + 4], [ROM.x + ROM.w / 2, 556], [702, 556], [702, rowY(2) + RH + 12]]} color={INSN.addi} width={5} />
        <T x={880} y={586} size={30} weight={700} color={INSN.addi} anchor="middle">
          {zh ? "跳回 dpc" : "back to dpc"}
        </T>
        <Arrow points={[[580, rowY(2) + RH - 12], [RX + RW + 6, rowY(2) + RH - 12]]} color={INSN.addi} width={5} />
      </Appear>

      {/* the PC, on top of everything */}
      <g transform={`translate(${pc[0]} ${pc[1]})`} opacity={jumping}>
        <polygon points="-6,0 -30,-24 -96,-24 -96,24 -30,24" fill={THEME.textPrimary} />
        <T x={-62} y={1} size={28} weight={700} color={THEME.bgDeep} anchor="middle">
          PC
        </T>
      </g>
      <Appear at={jump}>
        <Source>{zh ? "進入 Debug Mode 的位址：0x0300_0800" : "Entry address of Debug Mode: 0x0300_0800"}</Source>
      </Appear>
    </Stage>
  );
};
