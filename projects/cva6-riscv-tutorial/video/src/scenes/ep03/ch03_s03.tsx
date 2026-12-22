import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines, OtherCell } from "../ep01/ch06_s01";
import { DEVICE, MEMORY } from "./ch03_s01";

export const TICKET = THEME.amber;

/** A pending interrupt; dashed and red once it is lost. Also in ch08_s01. */
export const Ticket: React.FC<{ x: number; y: number; w: number; h: number; label: string; lost?: boolean; size?: number }> = ({ x, y, w, h, label, lost = false, size = 28 }) => {
  const color = lost ? THEME.red : TICKET;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={THEME.bgCardSolid} />
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={color} fillOpacity={lost ? 0.08 : 0.24} stroke={color} strokeWidth={3} strokeDasharray={lost ? "8 7" : undefined} />
      <T x={x + w / 2} y={y + h / 2} size={size} weight={700} color={color} anchor="middle">{label}</T>
    </g>
  );
};

/* Two columns that do the same: on the left with memory, on the right with claim. */
const CW = 860;
const R = 948;
const UNIT = { x: 560, y: 62, w: 300, h: 286 }; // memory or PLIC, relative to its column
const row = (i: number) => 112 + i * 92;
const VAL = { x: 216, w: 176, h: 64 };
const SLOT_Y = 146;
const MEM_SLOT = 180;
/* The lower half: an older instruction and the load behind it. */
const MIDDLE = 398;
const OLD_Y = 440;
const LOAD_Y = 540;
const CELL_H = 80;
const RESULT = 690;

export const Ch03S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const mem = at("一般的記憶體，讀", "Ordinary memory gives");
  const hundred = at("內容都一樣", "if you read it a hundred");
  const reg = at("有些裝置的暫存器", "Some device registers");
  const plic = at("管中斷的 PLIC", "The PLIC, which manages");
  const claim = at("叫 claim", "called claim");
  const read = at("讀它的意思是", "Reading it means");
  const give = at("把現在最優先的", "hand me the most");
  const taken = at("讀完，這個中斷", "After that, the interrupt");
  const zero = at("再讀一次只會", "the next read returns 0");
  const pipe = at("這對 pipeline", "That's a problem for");
  const cancel = at("因為指令在提交之前", "because any instruction");
  const early = at("一般的 load 提早", "If an ordinary load goes");
  const cancelled = at("再被取消，頂多", "and gets cancelled");
  const harmless = at("頂多白讀一次", "no harm done");
  const bad = at("可是讀 claim 的", "If a load from claim");
  const gone = at("中斷就不見了", "the interrupt is gone");
  const badCancelled = zh ? at("再被取消，中斷", "") : bad + (gone - bad) * 0.55;
  // The interrupt moves from the PLIC to the read that takes it.
  const go = interpolate(sec, [taken, taken + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const word = zh ? "中斷 2" : "interrupt 2";
  const tx = R + UNIT.x + 40 + go * (VAL.x - 12 - UNIT.x - 40);
  const ty = SLOT_Y + go * (row(0) - VAL.h / 2 - SLOT_Y);
  const lit = useAppear(reg);
  // The reads stand in the middle until the pipeline needs the lower half.
  const down = 170 * (1 - useAppear(pipe));

  const unit = (x: number, color: string, name: string) => (
    <g>
      <Box x={x + UNIT.x} y={UNIT.y} w={UNIT.w} h={UNIT.h} color={color} strokeWidth={3} />
      <T x={x + UNIT.x + UNIT.w / 2} y={UNIT.y + 40} size={32} weight={700} anchor="middle">{name}</T>
    </g>
  );
  const value = (x: number, i: number, v: string, color: string) => (
    <g>
      <Arrow points={[[x + UNIT.x - 6, row(i)], [x + VAL.x + VAL.w + 8, row(i)]]} color={color} width={4} />
      <rect x={x + VAL.x} y={row(i) - VAL.h / 2} width={VAL.w} height={VAL.h} rx={10} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={2.5} />
      <T x={x + VAL.x + VAL.w / 2} y={row(i)} size={38} weight={700} mono anchor="middle">{v}</T>
    </g>
  );
  const nth = (x: number, i: number, n: number) => (
    <T x={x} y={row(i)} size={28} weight={600} color={THEME.textSecondary}>{zh ? `第 ${n} 次讀` : `read ${n}`}</T>
  );
  const strip = (x: number, color: string, load: string, sent: number, off: number) => (
    <g>
      <Appear at={cancel}>
        <Box x={x} y={OLD_Y} w={320} h={CELL_H} color={THEME.textSecondary} />
      </Appear>
      <Appear at={cancel} until={off - 0.3}>
        <T x={x + 160} y={OLD_Y + CELL_H / 2} size={28} weight={600} anchor="middle">{zh ? "前面的指令" : "an earlier instruction"}</T>
        <OtherCell x={x} y={LOAD_Y} w={320} h={CELL_H} label={load} size={28} />
      </Appear>
      <Appear at={sent}>
        <Arrow points={[[x + 328, LOAD_Y + CELL_H / 2], [x + UNIT.x - 8, LOAD_Y + CELL_H / 2]]} color={color} width={5} />
        <T x={x + (328 + UNIT.x - 8) / 2} y={LOAD_Y + CELL_H / 2 - 28} size={26} weight={700} color={color} anchor="middle">{zh ? "已經送出" : "already sent"}</T>
      </Appear>
      <Appear at={off}>
        <Box x={x} y={OLD_Y} w={320} h={CELL_H} color={THEME.red} strokeWidth={4} />
        <T x={x + 160} y={OLD_Y + CELL_H / 2} size={28} weight={700} color={THEME.red} anchor="middle">{zh ? "前面的指令：例外" : "earlier one: exception"}</T>
        <rect x={x} y={LOAD_Y} width={320} height={CELL_H} rx={10} fill={THEME.bgCardSolid} stroke={THEME.red} strokeWidth={3} strokeDasharray="8 7" />
        <T x={x + 160} y={LOAD_Y + CELL_H / 2} size={28} weight={700} color={THEME.red} anchor="middle">
          <tspan style={{ fontFamily: THEME.fontMono }}>{load}</tspan>{zh ? "：取消" : ": canceled"}
        </T>
      </Appear>
    </g>
  );

  return (
    <Stage scene={scene}>
      <line x1={904} x2={904} y1={0} y2={724} stroke={THEME.borderSubtle} strokeWidth={2} />
      <g transform={`translate(0 ${down})`}>
      <T x={0} y={18} size={34} weight={700} color={MEMORY}>{zh ? "一般的記憶體" : "Ordinary memory"}</T>
      {unit(0, MEMORY, zh ? "記憶體" : "memory")}
      <rect x={UNIT.x + 40} y={MEM_SLOT} width={UNIT.w - 80} height={VAL.h} rx={10} fill={MEMORY} fillOpacity={0.2} stroke={MEMORY} strokeWidth={2.5} />
      <T x={UNIT.x + UNIT.w / 2} y={MEM_SLOT + VAL.h / 2} size={38} weight={700} mono anchor="middle">7</T>
      <Appear at={mem}>{nth(0, 0, 1)}{value(0, 0, "7", MEMORY)}</Appear>
      <Appear at={(mem + hundred) / 2}>{nth(0, 1, 2)}{value(0, 1, "7", MEMORY)}</Appear>
      <Appear at={hundred}>{nth(0, 2, 100)}{value(0, 2, "7", MEMORY)}</Appear>

      <g opacity={0.35 + 0.65 * lit}>
        {unit(R, DEVICE, "")}
      </g>
      <Appear at={reg} until={plic}>
        <T x={R + UNIT.x + UNIT.w / 2} y={UNIT.y + 40} size={32} weight={700} anchor="middle">{zh ? "裝置" : "device"}</T>
        <T x={R} y={18} size={34} weight={700} color={DEVICE}>{zh ? "裝置的暫存器" : "A device register"}</T>
        <Lines x={R + UNIT.x / 2 - 10} y={UNIT.y + UNIT.h / 2} lines={zh ? ["一讀，", "狀態就變了"] : ["one read,", "and it changes"]} size={36} weight={700} color={DEVICE} />
      </Appear>
      <Appear at={plic}>
        <T x={R + UNIT.x + UNIT.w / 2} y={UNIT.y + 40} size={32} weight={700} anchor="middle">PLIC</T>
      </Appear>
      <Appear at={plic + 0.35}>
        <T x={R} y={18} size={34} weight={700} color={DEVICE}>{zh ? "管中斷的裝置" : "The device that manages interrupts"}</T>
        <rect x={R + UNIT.x + 34} y={SLOT_Y - 6} width={UNIT.w - 68} height={VAL.h + 12} rx={38} fill="none" stroke={THEME.textMuted} strokeWidth={2.5} strokeDasharray="8 7" />
      </Appear>
      <Appear at={taken + 0.8}>
        <T x={R + UNIT.x + UNIT.w / 2} y={SLOT_Y + VAL.h / 2} size={26} color={THEME.textMuted} anchor="middle">{zh ? "沒有中斷在等" : "none pending"}</T>
      </Appear>
      <Appear at={claim}>
        <rect x={R + UNIT.x + 40} y={252} width={UNIT.w - 80} height={72} rx={10} fill={DEVICE} fillOpacity={0.22} stroke={DEVICE} strokeWidth={3} />
        <T x={R + UNIT.x + UNIT.w / 2} y={288} size={34} weight={700} mono anchor="middle">claim</T>
      </Appear>
      <Appear at={read}>{nth(R, 0, 1)}</Appear>
      <Appear at={taken}>
        <Arrow points={[[R + UNIT.x - 6, row(0)], [R + VAL.x + VAL.w + 42, row(0)]]} color={DEVICE} width={4} />
      </Appear>
      <Appear at={give} until={taken}>
        <Lines x={R + 180} y={row(1) + 40} lines={zh ? ["把最優先的中斷", "交給我"] : ["hand me the most", "important interrupt"]} size={30} weight={700} color={DEVICE} />
      </Appear>
      <Appear at={plic + 0.6}>
        <Ticket x={tx} y={ty} w={220} h={VAL.h} label={word} />
      </Appear>
      <Appear at={zero}>{nth(R, 1, 2)}{value(R, 1, "0", DEVICE)}</Appear>
      <Appear at={zero + 0.6}>
        <T x={R} y={row(2)} size={28} weight={700} color={DEVICE}>{zh ? "讀第 1 次，就把中斷領走了" : "the first read took the interrupt"}</T>
      </Appear>

      </g>

      <Appear at={pipe + 0.35}>
        <T x={0} y={MIDDLE} size={34} weight={700}>{zh ? "如果這條 load 提早送出，又被取消？" : "What if the load goes out early, then gets canceled?"}</T>
      </Appear>
      {strip(0, MEMORY, "ld", early, cancelled)}
      {strip(R, DEVICE, "lw claim", bad, badCancelled)}
      <Appear at={cancel}>
        <Box x={UNIT.x} y={OLD_Y} w={UNIT.w} h={LOAD_Y + CELL_H - OLD_Y} color={MEMORY} strokeWidth={3} />
        <T x={UNIT.x + UNIT.w / 2} y={OLD_Y + 40} size={30} weight={700} anchor="middle">{zh ? "記憶體" : "memory"}</T>
        <rect x={UNIT.x + 40} y={OLD_Y + 88} width={UNIT.w - 80} height={VAL.h} rx={10} fill={MEMORY} fillOpacity={0.2} stroke={MEMORY} strokeWidth={2.5} />
        <T x={UNIT.x + UNIT.w / 2} y={OLD_Y + 88 + VAL.h / 2} size={38} weight={700} mono anchor="middle">7</T>
      </Appear>
      <Appear at={harmless}>
        <Mark x={30} y={RESULT} ok scale={0.8} />
        <T x={76} y={RESULT} size={32} weight={700} color={THEME.emerald}>{zh ? "白讀一次而已：再讀，還是 7" : "no harm done: read again, still 7"}</T>
      </Appear>
      <Appear at={cancel}>
        <Box x={R + UNIT.x} y={OLD_Y} w={UNIT.w} h={LOAD_Y + CELL_H - OLD_Y} color={DEVICE} strokeWidth={3} />
        <T x={R + UNIT.x + UNIT.w / 2} y={OLD_Y + 40} size={30} weight={700} anchor="middle">PLIC</T>
      </Appear>
      <Appear at={cancel} until={gone}>
        <Ticket x={R + UNIT.x + 40} y={OLD_Y + 88} w={UNIT.w - 80} h={VAL.h} label={word} />
      </Appear>
      <Appear at={gone}>
        <Ticket x={R + UNIT.x + 40} y={OLD_Y + 88} w={UNIT.w - 80} h={VAL.h} label={zh ? "中斷 2 不見了" : "interrupt 2 lost"} size={26} lost />
        <Mark x={R + 28} y={RESULT} ok={false} scale={0.8} />
        <T x={R + 72} y={RESULT} size={32} weight={700} color={THEME.red}>{zh ? "中斷不見了：再讀，只拿到 0" : "interrupt lost: read again, get 0"}</T>
      </Appear>
    </Stage>
  );
};
