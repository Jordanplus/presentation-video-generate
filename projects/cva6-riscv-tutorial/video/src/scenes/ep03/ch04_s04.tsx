import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, INSN, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Num } from "../ep02/ch04_s03";
import { Bolt, LOOP_W, LoopRow, loopY, Toggle } from "./ch04_s03";

/* the handler */
const HX = 800;
const HW = 1808 - HX;
const PAD = 22;
const STEPS = [
  { y: 56, h: 104 },
  { y: 172, h: 84 },
  { y: 268, h: 196 },
  { y: 476, h: 104 },
  { y: 592, h: 112 },
];
const mid = (i: number) => STEPS[i].y + STEPS[i].h / 2;
const PIC = 1370; // where the small pictures of the steps begin

/** 31 registers as thin stripes, and the memory they are copied to or from. */
const Copy: React.FC<{ y: number; back?: boolean; zh: boolean; t: number }> = ({ y, back = false, zh, t }) => {
  const p = useAppear(t);
  return (
    <g>
      {Array.from({ length: 31 }, (_, i) => (
        <rect key={i} x={PIC + i * 5} y={y - 26} width={3} height={52} fill={THEME.textSecondary} opacity={back ? p : 1} />
      ))}
      <Arrow points={back ? [[PIC + 248, y], [PIC + 168, y]] : [[PIC + 166, y], [PIC + 246, y]]} color={THEME.textPrimary} width={4} />
      <rect x={PIC + 256} y={y - 32} width={138} height={64} rx={8} fill={THEME.cobalt} fillOpacity={0.14 + 0.24 * (back ? 1 : p)} stroke={THEME.textSecondary} strokeWidth={2.5} />
      <T x={PIC + 325} y={y} size={26} weight={700} anchor="middle">{zh ? "記憶體" : "memory"}</T>
    </g>
  );
};

export const Ch04S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const save = at("先把 31 個", "by saving all 31");
  const cause = at("接著讀 mcause", "Then it reads mcause");
  const timer = at("知道原因是計時器", "sees that it was");
  const next = at("就把下一次的時間", "and writes the next time");
  const drops = at("中斷線就回到 0", "so the interrupt line drops");
  const restore = at("然後把暫存器還原", "It restores the registers");
  const mret = at("最後執行一條", "and finally executes");
  const jump = at("跳回 mepc", "it jumps back to");
  const enable = at("同時把中斷的總開關", "and it puts the interrupt");
  const addi = at("於是 addi", "So the addi runs");
  const bne = at("加總的結果", "the sum comes out");
  const knows = at("迴圈根本不知道", "and the loop never knows");
  const example = at("專案裡有一支", "The project has");
  const rtl = at("在 RTL 上執行", "It runs on the RTL");
  const on = useAppear(enable + 0.6);
  const words = { done: zh ? "已提交" : "committed", pending: zh ? "還沒執行" : "not executed yet" };
  const starts = [save, cause, next, restore, mret];

  const title = (i: number, text: React.ReactNode, y = mid(i)) => (
    <g>
      <Num x={HX + PAD + 40} y={y} n={i + 1} />
      <T x={HX + PAD + 78} y={y} size={32} weight={700}>{text}</T>
    </g>
  );
  const code = (s: string) => <tspan fontFamily={THEME.fontMono}>{s}</tspan>;

  return (
    <Stage scene={scene}>
      <T x={0} y={14} size={26} color={THEME.textSecondary}>{zh ? "被打斷的迴圈" : "the interrupted loop"}</T>
      <LoopRow insn="ld" words={words} done={-1} />
      <LoopRow insn="add" words={words} done={-1} />
      <LoopRow insn="addi" words={words} pending={-1} pendingUntil={addi} done={addi + 0.35} />
      <LoopRow insn="bne" words={words} done={bne + 0.6} />
      <Bolt label={zh ? "計時器中斷" : "timer interrupt"} />

      <Box x={HX} y={0} w={HW} h={722} color={THEME.cobalt} fill="#13244A" strokeWidth={3} />
      <T x={HX + PAD} y={30} size={28} weight={700}>{zh ? "軟體的處理程式" : "software handler"}</T>
      {STEPS.map((s, i) => (
        <g key={i}>
          <rect x={HX + PAD} y={s.y} width={HW - 2 * PAD} height={s.h} rx={10} fill={THEME.bgDeep} fillOpacity={0.45} stroke={THEME.textMuted} strokeOpacity={0.5} strokeWidth={2} strokeDasharray="8 7" />
          <Appear at={starts[i]}>
            <rect x={HX + PAD} y={s.y} width={HW - 2 * PAD} height={s.h} rx={10} fill={THEME.bgDeep} stroke={THEME.textPrimary} strokeWidth={2.5} />
          </Appear>
        </g>
      ))}

      <Appear at={save}>
        {title(0, zh ? "存 31 個整數暫存器" : "save 31 integer registers")}
        <Copy y={mid(0)} zh={zh} t={save + 0.8} />
      </Appear>
      <Appear at={cause}>
        {title(1, <>{zh ? "讀 " : "read "}{code("mcause")}</>)}
      </Appear>
      <Appear at={timer}>
        <Arrow points={[[1190, mid(1)], [1250, mid(1)]]} width={4} />
        <T x={1270} y={mid(1)} size={30} weight={700} color={THEME.amber}>{zh ? "中斷，7 號：計時器" : "interrupt 7: the timer"}</T>
      </Appear>
      <Appear at={next}>
        {title(2, <>{zh ? "下一次的時間寫進 " : "write the next time to "}{code("mtimecmp")}</>, STEPS[2].y + 42)}
        <T x={HX + PAD + 24} y={STEPS[2].y + 108} size={22} color={THEME.textMuted} mono>sw/examples/03_timer/main.c</T>
        <rect x={HX + PAD + 14} y={STEPS[2].y + 128} width={HW - 2 * PAD - 28} height={52} rx={6} fill="#060A14" />
        <T x={HX + PAD + 24} y={STEPS[2].y + 154} size={28} mono>{"REG64(CLINT_MTIMECMP) = REG64(CLINT_MTIME) + TICKS;"}</T>
      </Appear>
      <Appear at={drops}>
        <polyline points={`1530,${STEPS[2].y + 78} 1620,${STEPS[2].y + 78} 1620,${STEPS[2].y + 112} 1766,${STEPS[2].y + 112}`} fill="none" stroke={THEME.amber} strokeWidth={5} strokeLinejoin="round" />
        <T x={1516} y={STEPS[2].y + 95} size={26} weight={700} color={THEME.amber} anchor="end">{zh ? "中斷線" : "interrupt line drops"}</T>
        <T x={1602} y={STEPS[2].y + 98} size={24} weight={700} color={THEME.amber} mono anchor="end">1</T>
        <T x={1650} y={STEPS[2].y + 92} size={24} weight={700} color={THEME.amber} mono>0</T>
      </Appear>
      <Appear at={restore}>
        {title(3, zh ? "還原 31 個暫存器" : "restore the registers")}
        <Copy y={mid(3)} zh={zh} t={restore + 0.8} back />
      </Appear>
      <Appear at={mret}>
        {title(4, code("mret"))}
      </Appear>
      <Appear at={jump}>
        <T x={1110} y={mid(4) - 27} size={28} weight={600} color={INSN.addi}>{zh ? "跳回 " : "jump to the address in "}{code("mepc")}{zh ? " 記下的位址" : ""}</T>
        <Arrow points={[[HX + PAD - 4, mid(4)], [710, mid(4)], [710, loopY.addi + 42], [LOOP_W + 12, loopY.addi + 42]]} color={INSN.addi} width={5} />
      </Appear>
      <Appear at={enable}>
        <T x={1110} y={mid(4) + 27} size={28} weight={600} color={THEME.emerald}>{zh ? "中斷的總開關恢復原狀" : "interrupt switch back as it was"}</T>
        <Toggle x={1660} y={mid(4) + 18} p={on} />
      </Appear>
      <Appear at={knows}>
        <T x={0} y={540} size={28} weight={700} color={THEME.emerald}>{zh ? "加總不受影響，迴圈不知道被打斷過" : "same sum; the loop never knows"}</T>
      </Appear>

      <Appear at={example}>
        <CodeCard x={0} y={574} w={660} size={22} title={zh ? "sw/examples/03_timer 的輸出" : "sw/examples/03_timer, its output"} lines={["timer: 3 interrupts", "", ""]} colors={[THEME.amber]} />
        <T x={24} y={574 + 64 + 1.5 * 34.1} size={22} color={THEME.textMuted} mono>software interrupt: 1, msip now 0</T>
      </Appear>
      <Appear at={rtl}>
        <T x={24} y={574 + 64 + 2.5 * 34.1} size={22} weight={700} color={THEME.emerald} mono>PASS</T>
        <T x={104} y={574 + 64 + 2.5 * 34.1} size={22} weight={600} color={THEME.emerald}>{zh ? "← 在 RTL 上執行，輸出檢查過" : "← run on the RTL, output checked"}</T>
      </Appear>
      <Appear at={example}>
        <T x={HX} y={756} size={20} color={THEME.textMuted}>{zh ? "範例的第三次中斷不再約下一次，而是關掉計時器中斷" : "At the third interrupt, the example turns the timer interrupt off instead"}</T>
      </Appear>
    </Stage>
  );
};
