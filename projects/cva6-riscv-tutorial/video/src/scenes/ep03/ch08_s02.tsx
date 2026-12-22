import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines, OtherCell } from "../ep01/ch06_s01";

/* The two addresses, 21 units per bit, bit 0 on the right. */
const BIT = 21;
const END = 250 + 56 * BIT;
const left = (bits: number) => END - bits * BIT;
const BH = 62;
const PA_Y = 34;
const AXI_Y = 176;
/* The same with four bits. */
const EX = 1540;
const EB = 66;
/* Three accesses in columns. */
const ADDR = 140;
const CUT = 420;
const SENT = 830;
const DEST = { x: 1300, w: 508 };
const rowY = (i: number) => 294 + i * 88;
const RH = 72;
const SUM = 586;

export const Ch08S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const pa = at("核心算出來的實體位址", "The core computes a 56-bit");
  const axi = at("可是配置裡", "but in the configuration");
  const drop = at("多出來的高位元", "The upper bits were");
  const small = at("用小一點的數字", "Think of smaller");
  const send = at("你送出二進", "You send binary");
  const wires = at("但是線只接", "but only three wires");
  const got = at("對方收到的就是", "so the other side");
  const load = at("所以程式讀一個", "So when a program read");
  const noError = at("沒有得到錯誤", "it didn't get an error");
  const rom = at("反而讀到 boot ROM", "It got the contents");
  const store = at("用 store 就更糟", "A store was even worse");
  const fix = at("修正是把核心", "The fix widens");
  const check = at("先檢查範圍", "checks the range");
  const refuse = at("超出就回報錯誤", "and returns an error if");
  const both = at("這兩個錯誤很像", "In both bugs");
  const pact = at("錯在兩邊的約定", "What was broken was");
  const dropped = useAppear(drop);
  // The two bars stand in the middle until the accesses need the room.
  const down = 190 * (1 - useAppear(load));

  const bits = (y: number, digits: string, t: number) => (
    <Appear at={t}>
      {digits.split("").map((d, i) => {
        const k = 4 - digits.length + i;
        return (
          <g key={k}>
            <rect x={EX + k * EB} y={y} width={EB} height={BH} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
            <T x={EX + (k + 0.5) * EB} y={y + BH / 2} size={34} weight={700} mono anchor="middle">{d}</T>
          </g>
        );
      })}
    </Appear>
  );
  const access = (i: number, name: string, t: number) => (
    <Appear at={t}>
      <OtherCell x={0} y={rowY(i)} w={120} h={RH} label={name} size={30} />
      <T x={ADDR} y={rowY(i) + RH / 2} size={30} weight={700} mono>0x80_0000_0000</T>
    </Appear>
  );
  const wrong = (i: number, t: number, what: string) => (
    <Appear at={t}>
      <Arrow points={[[CUT, rowY(i) + RH / 2], [SENT - 14, rowY(i) + RH / 2]]} color={THEME.red} width={5} />
      <T x={(CUT + SENT - 24) / 2} y={rowY(i) + RH / 2 - 24} size={24} weight={700} color={THEME.red} anchor="middle">{zh ? "高位元被丟掉" : "upper bits dropped"}</T>
      <T x={SENT} y={rowY(i) + RH / 2} size={30} weight={700} mono color={THEME.red}>0x00_0000_0000</T>
      <Arrow points={[[SENT + 270, rowY(i) + RH / 2], [DEST.x - 8, rowY(i) + RH / 2]]} color={THEME.red} width={5} />
      <Box x={DEST.x} y={rowY(i)} w={DEST.w} h={RH} color={THEME.red} strokeWidth={3} />
      <T x={DEST.x + DEST.w / 2} y={rowY(i) + RH / 2} size={28} weight={700} color={THEME.red} anchor="middle">{what}</T>
    </Appear>
  );
  const pair = (x: number, n: string, a: string, b: string) => (
    <g>
      <Box x={x} y={SUM} w={884} h={80} color={THEME.borderGlow} />
      <T x={x + 36} y={SUM + 40} size={40} weight={700} anchor="middle">{n}</T>
      <T x={x + 250} y={SUM + 40} size={28} weight={600} anchor="middle">{a}</T>
      <T x={x + 456} y={SUM + 40} size={44} weight={700} color={THEME.red} anchor="middle">≠</T>
      <T x={x + 670} y={SUM + 40} size={28} weight={600} anchor="middle">{b}</T>
    </g>
  );

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
        {/* 56 bits into 39 */}
        <Lines x={0} y={PA_Y + BH / 2} lines={zh ? ["核心的", "實體位址"] : ["physical address", "in the core"]} size={26} anchor="start" />
        <rect x={left(56)} y={PA_Y} width={56 * BIT} height={BH} rx={10} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
        <Appear at={pa}>
          <T x={left(28)} y={PA_Y - 22} size={30} weight={700} anchor="middle">56 bit{zh ? "" : "s"}</T>
          <T x={left(56)} y={PA_Y - 18} size={22} color={THEME.textMuted} mono>55</T>
          <T x={END} y={PA_Y - 18} size={22} color={THEME.textMuted} mono anchor="end">0</T>
        </Appear>
        <Appear at={axi}>
          <Lines x={0} y={AXI_Y + BH / 2} lines={zh ? ["接到 AXI 的", "位址"] : ["address", "on the AXI bus"]} size={26} anchor="start" />
          <rect x={left(39)} y={AXI_Y} width={39 * BIT} height={BH} rx={10} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
          <T x={left(39) + (39 * BIT) / 2} y={AXI_Y + BH / 2} size={34} weight={700} anchor="middle">39 bit{zh ? "" : "s"}</T>
          {[0.2, 0.5, 0.8].map((f) => (
            <Arrow key={f} points={[[left(39) + 39 * BIT * f, PA_Y + BH + 6], [left(39) + 39 * BIT * f, AXI_Y - 6]]} width={4} />
          ))}
          <line x1={left(39)} x2={left(39)} y1={PA_Y} y2={PA_Y + BH} stroke={THEME.textSecondary} strokeWidth={2.5} />
          <T x={left(39) + 6} y={PA_Y - 18} size={22} color={THEME.textMuted} mono>38</T>
          <T x={left(39) - 6} y={PA_Y - 18} size={22} color={THEME.textMuted} mono anchor="end">39</T>
        </Appear>
        <Appear at={drop}>
          <rect x={left(56)} y={PA_Y} width={17 * BIT} height={BH} rx={10} fill={THEME.red} fillOpacity={0.24} stroke={THEME.red} strokeWidth={4} />
          <T x={left(56) + 8.5 * BIT} y={PA_Y + BH / 2} size={30} weight={700} color={THEME.red} anchor="middle">17 bit{zh ? "" : "s"}</T>
          <T x={left(39) + (39 * BIT) / 2} y={PA_Y + BH / 2} size={34} weight={700} anchor="middle">39 bit{zh ? "" : "s"}</T>
          <g opacity={dropped} transform={`translate(0 ${-40 * (1 - dropped)})`}>
            <Arrow points={[[left(56) + 8.5 * BIT, PA_Y + BH + 6], [left(56) + 8.5 * BIT, AXI_Y - 6]]} color={THEME.red} width={5} />
            <T x={left(56) + 8.5 * BIT} y={AXI_Y + BH / 2} size={30} weight={700} color={THEME.red} anchor="middle">{zh ? "丟掉，也不報錯" : "dropped, no error"}</T>
          </g>
        </Appear>

        {/* the same with four bits */}
        <Appear at={small}>
          <T x={EX + 2 * EB} y={PA_Y - 18} size={24} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "用 4 bit 來看" : "with 4 bits"}</T>
        </Appear>
        {bits(PA_Y, "1000", send)}
        <Appear at={wires}>
          {[1, 2, 3].map((k) => (
            <Arrow key={k} points={[[EX + (k + 0.5) * EB, PA_Y + BH + 6], [EX + (k + 0.5) * EB, AXI_Y - 6]]} width={4} />
          ))}
          <Mark x={EX + 0.5 * EB} y={(PA_Y + BH + AXI_Y) / 2} ok={false} scale={0.6} />
        </Appear>
        {bits(AXI_Y, "000", got)}
      </g>

      {/* an address with nobody behind it */}
      {access(0, "load", load + 0.4)}
      <Appear at={load + 0.9} until={rom}>
        <Box x={DEST.x} y={rowY(0)} w={DEST.w} h={RH} color={THEME.textMuted} dashed />
        <T x={DEST.x + DEST.w / 2} y={rowY(0) + RH / 2} size={30} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "這個位址沒有裝置" : "no device at this address"}</T>
      </Appear>
      <Appear at={noError} until={rom}>
        <T x={(CUT + DEST.x) / 2} y={rowY(0) + RH / 2} size={30} weight={700} color={THEME.red} anchor="middle">{zh ? "應該回報錯誤，卻沒有" : "should be an error, but no error came"}</T>
      </Appear>
      {wrong(0, rom + 0.35, zh ? "讀到 boot ROM 的內容" : "reads the boot ROM")}
      {access(1, "store", store)}
      {wrong(1, store + 0.8, zh ? "寫到 boot ROM 的位址" : "writes to the boot ROM's address")}

      {/* the fix */}
      <Appear at={fix}>
        <line x1={0} x2={1808} y1={rowY(2) - 8} y2={rowY(2) - 8} stroke={THEME.borderSubtle} strokeWidth={2} />
      </Appear>
      {access(2, "load", fix)}
      <Appear at={fix + 0.5}>
        <Arrow points={[[CUT, rowY(2) + RH / 2], [SENT - 14, rowY(2) + RH / 2]]} color={THEME.emerald} width={5} />
        <T x={(CUT + SENT - 24) / 2} y={rowY(2) + RH / 2 - 24} size={24} weight={700} color={THEME.emerald} anchor="middle">{zh ? "修正後：64 bit 都送" : "after the fix: 64 bits"}</T>
      </Appear>
      <Appear at={check}>
        <Box x={SENT} y={rowY(2)} w={340} h={RH} color={THEME.emerald} strokeWidth={3} />
        <T x={SENT + 170} y={rowY(2) + RH / 2} size={28} weight={700} anchor="middle">{zh ? "bit 63～39 都是 0？" : "bits 63–39 all 0?"}</T>
      </Appear>
      <Appear at={refuse}>
        <Arrow points={[[SENT + 348, rowY(2) + RH / 2], [DEST.x - 8, rowY(2) + RH / 2]]} color={THEME.emerald} width={5} />
        <T x={(SENT + 340 + DEST.x) / 2} y={rowY(2) + RH / 2 - 24} size={24} weight={700} color={THEME.emerald} anchor="middle">{zh ? "不是" : "no"}</T>
        <Box x={DEST.x} y={rowY(2)} w={DEST.w} h={RH} color={THEME.emerald} strokeWidth={3} />
        <T x={DEST.x + DEST.w / 2} y={rowY(2) + RH / 2} size={30} weight={700} color={THEME.emerald} anchor="middle">{zh ? "回報錯誤 → access fault" : "error → access fault"}</T>
      </Appear>

      {/* what the two bugs have in common */}
      <Appear at={both}>
        {pair(0, "1", zh ? "RTL：有等待的規則" : "RTL: has the rule", zh ? "配置：範圍的長度是 0" : "configuration: length 0")}
        {pair(924, "2", zh ? "核心：56 bit 位址" : "core: 56-bit address", zh ? "匯流排：39 bit 位址" : "bus: 39-bit address")}
      </Appear>
      <Appear at={pact}>
        <T x={904} y={SUM + 114} size={32} weight={700} anchor="middle">{zh ? "單獨看都沒問題，錯在兩邊的約定沒有對上" : "each side made sense on its own; the agreement between them was broken"}</T>
      </Appear>
      <Source>errata AE0042</Source>
    </Stage>
  );
};
