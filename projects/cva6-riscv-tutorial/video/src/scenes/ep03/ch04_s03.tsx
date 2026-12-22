import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { REG } from "../ep01/ch02_s01";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Num } from "../ep02/ch04_s03";

/* The interrupted loop, on the left of this scene and of ch04_s04. */
export const LOOP_W = 600;
const RH = 84;
export const loopY: Record<Insn, number> = { ld: 44, add: 142, addi: 330, bne: 428 };
const TEXT: Record<Insn, string> = { ld: "a5,0(a4)", add: "a0,a0,a5", addi: "a4,a4,8", bne: "a4,a1,loop" };

export const LoopRow: React.FC<{ insn: Insn; done?: number; pending?: number; pendingUntil?: number; words: { done: string; pending: string } }> = ({
  insn, done = 1e9, pending = 1e9, pendingUntil, words,
}) => {
  const y = loopY[insn];
  const c = INSN[insn];
  const committed = useAppear(done);
  return (
    <g>
      <rect x={0} y={y} width={LOOP_W} height={RH} rx={10} fill={c} fillOpacity={0.1 + 0.16 * committed} stroke={c} strokeWidth={2.5} />
      <T x={24} y={y + RH / 2} size={34} weight={700} color={c} mono>{insn}</T>
      <T x={122} y={y + RH / 2} size={32} mono>{TEXT[insn]}</T>
      <Appear at={done}>
        <Mark x={LOOP_W - 40} y={y + RH / 2} ok scale={0.6} />
        <T x={LOOP_W - 72} y={y + RH / 2} size={26} weight={600} color={THEME.emerald} anchor="end">{words.done}</T>
      </Appear>
      <Appear at={pending} until={pendingUntil}>
        <rect x={-6} y={y - 6} width={LOOP_W + 12} height={RH + 12} rx={14} fill="none" stroke={THEME.textPrimary} strokeWidth={3} strokeDasharray="10 8" />
        <T x={LOOP_W - 22} y={y + RH / 2} size={26} weight={700} anchor="end">{words.pending}</T>
      </Appear>
    </g>
  );
};

/** The timer interrupt that comes in between add and addi. */
export const Bolt: React.FC<{ label: string }> = ({ label }) => (
  <g>
    <polygon points="46,240 18,286 40,286 28,320 66,270 44,270 60,240" fill={THEME.amber} />
    <T x={86} y={280} size={32} weight={700} color={THEME.amber}>{label}</T>
  </g>
);

/** The interrupt enable, as a switch; `p` is 1 when it is on. */
export const Toggle: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => (
  <g>
    <rect x={x} y={y - 24} width={96} height={48} rx={24} fill={THEME.emerald} fillOpacity={0.55 * p} stroke={p > 0.5 ? THEME.emerald : THEME.textMuted} strokeWidth={3} />
    <circle cx={x + 24 + 48 * p} cy={y} r={17} fill={p > 0.5 ? THEME.textPrimary : THEME.textMuted} />
  </g>
);

const CX = 790;
const CW = 740;
const CH = 104;
const cardY = (i: number) => i * (CH + 14);
const HAND = 500;

export const Ch04S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const committed = at("ld 和 add 都提交", "the loop has committed");
  const add = zh ? at("都提交了", "") : at("", "and the add");
  const turn = at("輪到 addi", "addi's turn");
  const irq = at("計時器中斷到了", "the timer interrupt comes in");
  const wait = at("addi 先不執行", "The addi doesn't execute");
  const four = at("硬體接著做四個動作", "The hardware does four");
  const mepc = at("第一，", "One: it saves");
  const back = at("等一下要從這裡", "so we know where");
  const mcause = at("第二，", "Two: it records");
  const seven = at("計時器是 7 號", "The timer is number 7");
  const mie = at("第三，", "Three: it turns");
  const pc = at("第四，", "Four: it jumps");
  const handler = at("軟體事先把", "where software has placed");
  const trap = at("這整個過程叫 trap", "This is called a trap");
  const same = at("和上一集的例外", "the same mechanism");
  const regs = at("但是 a0", "But general registers");
  const none = at("硬體一個都沒有存", "The hardware doesn't save a");
  const off = useAppear(mie + 0.8);
  // Loop and steps stand lower until the registers need the space below them.
  const down = 60 * (1 - useAppear(regs));
  const words = { done: zh ? "已提交" : "committed", pending: zh ? "還沒執行" : "not executed yet" };

  const cards = [
    { t: mepc, name: "mepc", value: zh ? "addi 的位址" : "address of the addi", note: zh ? "等一下從這裡回來" : "where to come back to", tNote: back },
    { t: mcause, name: "mcause", value: zh ? "中斷，7 號" : "interrupt, number 7", note: zh ? "原因：計時器" : "the reason: the timer", tNote: seven },
    { t: mie, name: "mstatus.MIE", value: "0", note: zh ? "中斷的總開關：關" : "interrupts off", tNote: mie + 0.8 },
    { t: pc, name: "PC", value: "mtvec", note: zh ? "跳到處理程式" : "jump to the handler", tNote: pc + 0.8 },
  ];

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
      <T x={0} y={14} size={26} color={THEME.textSecondary}>{zh ? "被打斷的迴圈" : "the interrupted loop"}</T>
      <LoopRow insn="ld" words={words} done={committed} />
      <LoopRow insn="add" words={words} done={add} />
      <LoopRow insn="addi" words={words} pending={wait} />
      <LoopRow insn="bne" words={words} />
      <Appear at={turn} until={wait}>
        <rect x={-6} y={loopY.addi - 6} width={LOOP_W + 12} height={RH + 12} rx={14} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
        <T x={LOOP_W - 22} y={loopY.addi + RH / 2} size={26} weight={700} anchor="end">{zh ? "輪到它" : "its turn"}</T>
      </Appear>
      <Appear at={irq}>
        <Bolt label={zh ? "計時器中斷" : "timer interrupt"} />
      </Appear>

      {/* what the hardware does */}
      <Appear at={0.35} until={four}>
        <Box x={CX} y={0} w={CW} h={cardY(3) + CH} color={THEME.textMuted} dashed fill="none" />
        <T x={CX + CW / 2} y={(cardY(3) + CH) / 2} size={44} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "硬體會做什麼？" : "What does the hardware do?"}</T>
      </Appear>
      <Appear at={four + 0.35}>
        {cards.map((c, i) => (
          <g key={c.name}>
            <Box x={CX} y={cardY(i)} w={CW} h={CH} color={THEME.textMuted} dashed fill="none" />
            <Num x={CX + 42} y={cardY(i) + CH / 2} n={i + 1} color={THEME.textMuted} />
          </g>
        ))}
      </Appear>
      {cards.map((c, i) => {
        const y = cardY(i);
        return (
          <Appear key={c.name} at={c.t}>
            <Box x={CX} y={y} w={CW} h={CH} color={THEME.textPrimary} strokeWidth={3} />
            <Num x={CX + 42} y={y + CH / 2} n={i + 1} />
            <T x={CX + 84} y={y + 34} size={34} weight={700} mono>{c.name}</T>
            {i === 2 ? <Toggle x={CX + CW - 124} y={y + CH / 2} p={1 - off} /> : null}
            <Appear at={i === 1 ? c.t + 0.6 : c.t + 0.3}>
              <T x={CX + (i === 2 ? 340 : 250)} y={y + 34} size={32} weight={700} color={THEME.amber}>
                {i === 3 ? <tspan fontFamily={THEME.fontMono}>{`= ${c.value}`}</tspan> : `= ${c.value}`}
              </T>
            </Appear>
            <Appear at={c.tNote}>
              <T x={CX + 84} y={y + 76} size={26} color={THEME.textSecondary}>{c.note}</T>
            </Appear>
          </Appear>
        );
      })}
      <Appear at={mepc + 0.5}>
        <Arrow points={[[LOOP_W + 12, loopY.addi + RH / 2], [696, loopY.addi + RH / 2], [696, CH / 2], [CX - 8, CH / 2]]} color={INSN.addi} width={4} />
      </Appear>
      <Appear at={pc + 0.8}>
        <Arrow points={[[CX + CW / 2, cardY(3) + CH + 4], [CX + CW / 2, HAND - 4]]} color={THEME.textPrimary} width={5} />
        <Box x={CX} y={HAND} w={CW} h={84} color={THEME.textMuted} dashed fill="none" />
      </Appear>
      <Appear at={handler}>
        <Box x={CX} y={HAND} w={CW} h={84} color={THEME.cobalt} fill="#13244A" strokeWidth={3} />
        <T x={CX + CW / 2} y={HAND + 42} size={32} weight={700} anchor="middle">{zh ? "軟體的處理程式" : "software handler"}</T>
      </Appear>
      <Appear at={trap}>
        <polyline points={`${CX + CW + 12},2 ${CX + CW + 28},2 ${CX + CW + 28},${cardY(3) + CH - 2} ${CX + CW + 12},${cardY(3) + CH - 2}`} fill="none" stroke={THEME.amber} strokeWidth={4} />
        <T x={CX + CW + 48} y={194} size={46} weight={700} color={THEME.amber}>trap</T>
      </Appear>
      <Appear at={same}>
        <Lines x={CX + CW + 48} y={zh ? 270 : 286} lines={zh ? ["和上一集的例外", "同一套機制"] : ["same mechanism", "as last episode's", "exceptions"]} size={25} color={THEME.textSecondary} anchor="start" />
      </Appear>

      </g>

      {/* the general registers */}
      <Appear at={regs + 0.35}>
        <T x={0} y={658} size={30} weight={700}>{zh ? "一般暫存器" : "General registers"}</T>
        {(["a0", "a1", "a4", "a5"] as const).map((r, i) => (
          <g key={r}>
            <rect x={300 + i * 132} y={626} width={116} height={64} rx={10} fill={REG[r]} fillOpacity={0.2} stroke={REG[r]} strokeWidth={2.5} />
            <T x={358 + i * 132} y={658} size={32} weight={700} color={REG[r]} mono anchor="middle">{r}</T>
          </g>
        ))}
        <T x={846} y={658} size={34} weight={700} color={THEME.textMuted}>…</T>
      </Appear>
      <Appear at={none}>
        <T x={916} y={658} size={34} weight={700} color={THEME.amber}>{zh ? "硬體一個都沒存" : "the hardware saves none of them"}</T>
      </Appear>
      <Source>{zh ? "舉例的情況；圖上是在 M 模式處理中斷" : "Example situation; the interrupt is handled in M-mode here"}</Source>
    </Stage>
  );
};
