import React from "react";
import { Appear, Arrow, Box, cueAt, EmptyCell, INSN, InsnCell, Source, Span, Stage, T, useAppear, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/* The strip of memory: 12 bytes from 0x100000700, three fetches of 4 bytes. */
const X0 = 230;
const BYTE = 128;
const bx = (byte: number) => X0 + byte * BYTE;
const SY = 48;
const SH = 104;
const INSNS: Array<{ insn: Insn; from: number }> = [
  { insn: "ld", from: 0 },
  { insn: "add", from: 2 },
  { insn: "addi", from: 4 },
];

/* The realign circuit, centred under the boundary that bne crosses. */
const RA = { x: 780, y: 290, w: 948, h: 168 };
const HY = RA.y + 66;
const HH = 82;

/* The queue: slot 0, on the right, is the next one to leave. */
const SLOTS = 8;
const QW = 124;
const QY = 546;
const QH = 104;
const slotX = (k: number) => X0 + (SLOTS - 1 - k) * QW;
const DEC = { x: 1348, w: 252 };

export const Ch04S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const fetch1 = at("每次從指令快取拿 4 個 byte", "fetches four bytes at a time");
  const regular = at("一條一般指令", "one regular instruction");
  const compressed = at("兩條壓縮指令", "two compressed ones");
  const edge = at("不一定對齊", "don't always line up");
  const half1 = at("前半段在這一次", "its first half");
  const half2 = at("後半段要等下一次", "its second half");
  const realign = at("realign", "A circuit called realign");
  const join = at("把兩半接回", "joins the halves");
  const queue = at("先放進一個小佇列", "in a small queue");
  const pause = at("後面偶爾停一下", "even when the later stages pause");
  const ahead = at("前端還是可以先往前取", "keep fetching ahead");

  const step2 = useAppear(half1);
  const step3 = useAppear(half2);
  const heavy = useAppear(edge);
  const joined = useAppear(join);
  const gap = 28 * (1 - joined);
  const firstHalf = zh ? "前半" : "1st half";
  const secondHalf = zh ? "後半" : "2nd half";
  const queued: Array<{ insn: Insn; t: number }> = [
    { insn: "ld", t: queue },
    { insn: "add", t: queue + 0.35 },
    { insn: "addi", t: queue + 0.7 },
    { insn: "bne", t: queue + 1.05 },
    { insn: "ld", t: ahead },
    { insn: "add", t: ahead + 0.7 },
  ];

  return (
    <Stage scene={scene}>
      {/* memory */}
      {(zh ? ["記憶體裡", "的指令"] : ["Instructions", "in memory"]).map((l, i) => (
        <T key={l} x={0} y={SY + SH / 2 - 18 + i * 36} size={28} color={THEME.textSecondary}>
          {l}
        </T>
      ))}
      {INSNS.map(({ insn, from }) => (
        <InsnCell key={insn} x={bx(from) + 4} y={SY} w={2 * BYTE - 8} h={SH} insn={insn} />
      ))}
      <Appear at={-1} until={half1}>
        {/* the name stands in the first half: the boundary runs through the middle */}
        <InsnCell x={bx(6) + 4} y={SY} w={4 * BYTE - 8} h={SH} insn="bne" label="" />
        <T x={bx(7)} y={SY + SH / 2} size={32} weight={700} color={INSN.bne} mono anchor="middle">
          bne
        </T>
      </Appear>
      <Appear at={half1}>
        <InsnCell x={bx(6) + 4} y={SY} w={2 * BYTE - 8} h={SH} insn="bne" label={`bne ${firstHalf}`} size={28} />
        <InsnCell x={bx(8) + 4} y={SY} w={2 * BYTE - 8} h={SH} insn="bne" label={`bne ${secondHalf}`} size={28} />
      </Appear>
      <Box x={bx(10) + 4} y={SY} w={2 * BYTE - 8} h={SH} dashed color={THEME.textMuted} />
      <T x={bx(11)} y={SY + SH / 2} size={24} color={THEME.textMuted} anchor="middle">
        {zh ? "迴圈後面的指令" : "after the loop"}
      </T>
      {[0, 4, 8, 12].map((b) => (
        <g key={b}>
          <line x1={bx(b)} x2={bx(b)} y1={SY - 10} y2={SY + SH + 12} stroke={THEME.textPrimary} strokeWidth={3 + 4 * heavy} />
          {b < 12 ? (
            <T x={bx(b)} y={16} size={24} mono color={THEME.textSecondary} anchor="middle">
              {`0x10000070${b}`}
            </T>
          ) : null}
        </g>
      ))}

      <Appear at={-1} until={fetch1}>
        <EmptyCell x={bx(0) + 4} y={334} w={4 * BYTE - 8} h={104} label={zh ? "空格：指令還沒取進來" : "bubble: instruction not here yet"} />
      </Appear>

      {/* three fetches */}
      <Appear at={fetch1}>
        <rect x={bx(0) + 4 * BYTE * (step2 + step3) - 6} y={SY - 8} width={4 * BYTE + 12} height={SH + 16} rx={14} fill="none" stroke={THEME.cobalt} strokeWidth={7} />
        <Span x1={bx(0) + 8} x2={bx(4) - 8} y={176} label={zh ? "第 1 次取指令" : "fetch 1"} />
      </Appear>
      <Appear at={half1}>
        <Span x1={bx(4) + 8} x2={bx(8) - 8} y={176} label={zh ? "第 2 次取指令" : "fetch 2"} />
      </Appear>
      <Appear at={half2}>
        <Span x1={bx(8) + 8} x2={bx(12) - 8} y={176} label={zh ? "第 3 次取指令" : "fetch 3"} />
      </Appear>

      {/* what 4 bytes can hold */}
      <Appear at={fetch1} until={realign}>
        <T x={bx(0)} y={302} size={28} weight={700}>
          {zh ? "4 byte 裡可能是" : "4 bytes can hold"}
        </T>
      </Appear>
      <Appear at={regular} until={realign}>
        <Box x={bx(0) + 4} y={334} w={4 * BYTE - 8} h={76} color={THEME.textSecondary} />
        <T x={bx(2)} y={372} size={28} weight={600} anchor="middle">
          {zh ? "一條一般指令" : "one regular instruction"}
        </T>
      </Appear>
      <Appear at={compressed} until={realign}>
        {[0, 2].map((b) => (
          <g key={b}>
            <Box x={bx(b) + 4} y={426} w={2 * BYTE - 8} h={76} color={THEME.textSecondary} />
            <T x={bx(b + 1)} y={464} size={28} weight={600} anchor="middle">
              {zh ? "壓縮指令" : "compressed"}
            </T>
          </g>
        ))}
      </Appear>

      {/* realign */}
      <Appear at={realign}>
        <Box x={RA.x} y={RA.y} w={RA.w} h={RA.h} color={THEME.borderGlow} />
        <T x={RA.x + 24} y={RA.y + 34} size={28} weight={700} mono>
          instr_realign
        </T>
        <Arrow points={[[bx(7), 198], [bx(7), HY - 6]]} color={INSN.bne} width={4} />
        <Arrow points={[[bx(9), 198], [bx(9), HY - 6]]} color={INSN.bne} width={4} />
      </Appear>
      <Appear at={realign} until={join}>
        <InsnCell x={bx(6) + 4 - gap} y={HY} w={2 * BYTE - 4} h={HH} insn="bne" label={firstHalf} size={28} />
        <InsnCell x={bx(8) + gap} y={HY} w={2 * BYTE - 4} h={HH} insn="bne" label={secondHalf} size={28} />
      </Appear>
      <Appear at={join}>
        <InsnCell x={bx(6) + 4} y={HY} w={4 * BYTE - 8} h={HH} insn="bne" label={zh ? "bne 完整的一條" : "bne, complete"} />
      </Appear>

      {/* queue and decode */}
      <Appear at={queue}>
        <Arrow points={[[RA.x - 6, HY + HH / 2], [150, HY + HH / 2], [150, QY + QH / 2], [X0 - 8, QY + QH / 2]]} width={4} />
        <T x={X0} y={HY + HH / 2 - 28} size={26} color={THEME.textSecondary}>
          {zh ? "整理好的指令" : "finished instructions"}
        </T>
        <T x={X0} y={QY - 28} size={30} weight={700}>
          {zh ? "指令佇列" : "Instruction queue"}
        </T>
        {Array.from({ length: SLOTS }, (_, k) => (
          <rect key={k} x={slotX(k) + 4} y={QY} width={QW - 8} height={QH} rx={10} fill={THEME.bgCardSolid} stroke={THEME.borderSubtle} strokeWidth={2} />
        ))}
        <Arrow points={[[X0 + SLOTS * QW + 6, QY + QH / 2], [DEC.x - 6, QY + QH / 2]]} width={4} />
        <Box x={DEC.x} y={QY - 10} w={DEC.w} h={QH + 20} color={THEME.borderGlow} />
      </Appear>
      <Appear at={queue} until={pause}>
        <T x={DEC.x + DEC.w / 2} y={QY + QH / 2} size={40} weight={700} anchor="middle">
          Decode
        </T>
      </Appear>
      <Appear at={pause}>
        <Box x={DEC.x} y={QY - 10} w={DEC.w} h={QH + 20} color={THEME.red} strokeWidth={5} />
        <T x={DEC.x + DEC.w / 2} y={QY + QH / 2 - 22} size={40} weight={700} anchor="middle">
          Decode
        </T>
        <T x={DEC.x + DEC.w / 2} y={QY + QH / 2 + 26} size={28} weight={700} color={THEME.red} anchor="middle">
          {zh ? "停一下" : "paused"}
        </T>
      </Appear>
      {queued.map((q, k) => (
        <Appear key={k} at={q.t}>
          <InsnCell x={slotX(k) + 4} y={QY} w={QW - 8} h={QH} insn={q.insn} size={30} />
        </Appear>
      ))}
      <Appear at={ahead}>
        <Span x1={slotX(5) + 8} x2={slotX(4) + QW - 8} y={QY + QH + 10} label={zh ? "先取進來的" : "fetched ahead"} />
      </Appear>
      <Appear at={-1} until={queue}>
        <Source>{zh ? "位址取自原本的迴圈" : "Addresses: the original loop"}</Source>
      </Appear>
      <Appear at={queue}>
        <Source>
          {zh
            ? "位址取自原本的迴圈。佇列在 RTL 裡是兩個 4 格的 FIFO 輪流用，這裡畫成一排 8 格：instr_queue.sv:471-477"
            : "Addresses: the original loop. In the RTL the queue is two 4-entry FIFOs used in turn, drawn here as one row of 8: instr_queue.sv:471-477"}
        </Source>
      </Appear>
    </Stage>
  );
};
