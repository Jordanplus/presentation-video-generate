import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { OtherCell } from "../ep01/ch06_s01";

/* Program, page table entry, physical memory; below them the handler. */
const PW = 440;
const PH = 62;
const progY = (i: number) => 46 + i * 74;
const SD = progY(1) + PH / 2;
const PTE = { x: 700, w: 430, y: SD - 50, h: 100 };
const MEM = { x: 1400, w: 408 };
const CARD = 330;
const lineY = (i: number) => CARD + 64 + (i + 0.5) * 24 * 1.55;
const CARD_W = 1390;
const RETRY = 486;

const Num: React.FC<{ x: number; y: number; n: number; color: string }> = ({ x, y, n, color }) => (
  <g>
    <circle cx={x} cy={y} r={17} fill={THEME.bgDeep} stroke={color} strokeWidth={3} />
    <T x={x} y={y} size={22} weight={700} color={color} anchor="middle">
      {String(n)}
    </T>
  </g>
);

export const Ch07S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const planned = at("其實 page fault", "In fact, page faults");
  const nothing = at("先不替一個 page", "without any memory");
  const touch = at("等程式第一次用到它", "When the program touches");
  const fault = at("自然會產生", "a page fault occurs");
  const handler = at("這時候處理程式", "Only then does the handler");
  const find = at("才找一塊記憶體", "find some memory");
  const fill = at("把 PTE 填好", "fill in the PTE");
  const fence = at("執行 sfence.vma", "execute sfence.vma");
  const back = at("然後回到原來那條", "go back to the original");
  const works = at("這次就成功了", "This time it works");
  const name = at("這種做法叫", "This technique is called");
  const restart = at("可以從同一條指令", "execution can restart");
  // The picture stands in the middle until the handler needs the lower half.
  const down = 150 * (1 - useAppear(handler));
  const steps = [
    { n: 3, i: 1, text: zh ? "填好 PTE" : "fill in the PTE", t: fill },
    { n: 4, i: 2, text: zh ? "清掉 TLB 的舊內容" : "clear the old TLB entry", t: fence },
    { n: 5, i: 3, text: zh ? "回到原來那條指令" : "back to the instruction", t: back },
  ];

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
      <T x={0} y={18} size={30} weight={700}>
        {zh ? "程式" : "Program"}
      </T>
      {[0, 1, 2].map((i) => (
        <Box key={i} x={0} y={progY(i)} w={PW} h={PH} color={i === 1 ? THEME.textPrimary : THEME.textMuted} />
      ))}
      <T x={20} y={progY(0) + PH / 2} size={26} color={THEME.textMuted}>
        {zh ? "前面的指令" : "earlier instructions"}
      </T>
      <T x={20} y={progY(2) + PH / 2} size={26} color={THEME.textMuted}>
        {zh ? "後面的指令" : "later instructions"}
      </T>
      <OtherCell x={8} y={progY(1) + 7} w={96} h={PH - 14} label="sd" />
      <Appear at={0} until={planned - 0.35}>
        <T x={PTE.x} y={SD} size={40} weight={700} color={THEME.amber}>
          {zh ? "page fault：程式寫錯了嗎？" : "page fault: a bug in the program?"}
        </T>
      </Appear>

      {/* the page has no memory yet */}
      <Appear at={planned}>
        <T x={PTE.x} y={18} size={30} weight={700}>
          {zh ? "page table 的一筆（PTE）" : "Page table entry (PTE)"}
        </T>
        <Box x={PTE.x} y={PTE.y} w={PTE.w} h={PTE.h} color={THEME.textSecondary} strokeWidth={3} />
        <T x={MEM.x} y={18} size={30} weight={700}>
          {zh ? "實體記憶體" : "Physical memory"}
        </T>
        <Appear at={planned} until={find}>
          <rect x={MEM.x} y={116} width={MEM.w} height={70} fill="none" stroke={THEME.textMuted} strokeWidth={2.5} strokeDasharray="8 7" />
        </Appear>
        {[0, 2].map((i) => (
          <rect key={i} x={MEM.x} y={46 + i * 70} width={MEM.w} height={70} fill={THEME.textMuted} fillOpacity={0.16} stroke={THEME.textMuted} strokeWidth={2.5} />
        ))}
        {[0, 2].map((i) => (
          <T key={i} x={MEM.x + MEM.w / 2} y={46 + i * 70 + 35} size={26} color={THEME.textMuted} anchor="middle">
            {zh ? "其他資料" : "other data"}
          </T>
        ))}
      </Appear>
      <Appear at={nothing} until={fill}>
        <T x={PTE.x + PTE.w / 2} y={SD - 20} size={32} weight={700} mono anchor="middle">
          V = 0
        </T>
        <T x={PTE.x + PTE.w / 2} y={SD + 22} size={28} color={THEME.textSecondary} anchor="middle">
          {zh ? "還沒有對應的記憶體" : "no memory behind it yet"}
        </T>
      </Appear>
      <Appear at={touch}>
        <Num x={134} y={SD} n={1} color={THEME.textPrimary} />
        <T x={164} y={SD} size={zh ? 26 : 23} weight={600}>
          {zh ? "第一次寫這個 page" : "first write to this page"}
        </T>
      </Appear>
      <Appear at={touch} until={works}>
        <Arrow points={[[PW + 6, SD - 14], [PTE.x - 6, SD - 14]]} color={THEME.red} width={5} />
      </Appear>
      <Appear at={fault}>
        <Arrow points={[[PTE.x + PTE.w / 2, PTE.y + PTE.h + 6], [PTE.x + PTE.w / 2, CARD - 6]]} color={THEME.red} width={5} />
        <Num x={PTE.x + PTE.w / 2 + 40} y={264} n={2} color={THEME.red} />
        <T x={PTE.x + PTE.w / 2 + 70} y={264} size={32} weight={700} color={THEME.red}>
          page fault
        </T>
      </Appear>

      {/* the handler of the example */}
      <Appear at={handler + 0.35}>
        <CodeCard
          x={0} y={CARD} w={CARD_W} size={24}
          title={zh ? "處理程式，節錄：sw/examples/06_sv39/main.c" : "the handler, excerpt: sw/examples/06_sv39/main.c"}
          lines={[
            "  if (!(l0[idx] & PTE_V)) {                      /* not mapped: map it now */",
            "    l0[idx] = PTE(page_c, PTE_V | PTE_R | PTE_W | PTE_A | PTE_D);",
            '  __asm__ volatile("sfence.vma" ::: "memory");   /* the TLB may hold the old PTE */',
            "  return 1;                                      /* mepc unchanged: the access runs again */",
          ]}
        />
      </Appear>
      <Appear at={find}>
        <rect x={MEM.x} y={116} width={MEM.w} height={70} fill={THEME.emerald} fillOpacity={0.2} stroke={THEME.emerald} strokeWidth={3} />
        <T x={MEM.x + MEM.w / 2} y={151} size={30} weight={700} color={THEME.emerald} mono anchor="middle">
          page_c
        </T>
      </Appear>
      {steps.map((s) => (
        <Appear key={s.n} at={s.t}>
          <rect x={8} y={lineY(s.i) - 18} width={CARD_W - 16} height={36} rx={6} fill={THEME.cobalt} fillOpacity={0.26} />
          <Num x={CARD_W + 32} y={lineY(s.i)} n={s.n} color={THEME.emerald} />
          <T x={CARD_W + 64} y={lineY(s.i)} size={28} weight={700}>
            {s.text}
          </T>
        </Appear>
      ))}
      <Appear at={fill + 0.35}>
        <Box x={PTE.x} y={PTE.y} w={PTE.w} h={PTE.h} color={THEME.emerald} fill="none" strokeWidth={4} />
        <T x={PTE.x + PTE.w / 2} y={SD - 20} size={32} weight={700} mono color={THEME.emerald} anchor="middle">
          V R W A D
        </T>
        <T x={PTE.x + PTE.w / 2} y={SD + 22} size={28} color={THEME.textSecondary} anchor="middle">
          {zh ? "指到 page_c" : "points to page_c"}
        </T>
        <Arrow points={[[PTE.x + PTE.w + 6, SD], [MEM.x - 6, SD]]} color={THEME.emerald} width={5} />
      </Appear>
      <Appear at={at("讓它重做一次", "so it can run again")}>
        <Arrow points={[[RETRY, CARD - 4], [RETRY, SD + 16], [PW + 6, SD + 16]]} color={THEME.emerald} width={5} />
        <T x={RETRY + 16} y={264} size={30} weight={700} color={THEME.emerald}>
          {zh ? "重做" : "run again"}
        </T>
      </Appear>
      <Appear at={works}>
        <Arrow points={[[PW + 6, SD - 14], [PTE.x - 6, SD - 14]]} color={THEME.emerald} width={5} />
        <Mark x={MEM.x + MEM.w - 50} y={151} ok scale={0.7} />
      </Appear>

      <Appear at={name}>
        <T x={0} y={632} size={42} weight={700} color={THEME.emerald}>
          demand paging
        </T>
        <T x={0} y={684} size={28} weight={600}>
          {zh ? "第一次用到，才準備記憶體" : "memory only when a page is first used"}
        </T>
      </Appear>
      <Appear at={name + 0.8}>
        <CodeCard x={640} y={594} w={1168} size={22} title={zh ? "在 RTL 上執行的輸出" : "output on the RTL"} lines={[""]} />
        <T x={664} y={594 + 64 + 17} size={22} mono>
          {"S-mode sum 12649472; page faults: 1 load (A), 1 store (D), "}
          <tspan fill={THEME.emerald} fontWeight={700}>1 mapped on demand</tspan>
        </T>
      </Appear>

      {/* what makes it possible: the precise exception of episode 1 */}
      <Appear at={at("出錯的指令沒有提交", "The faulting instruction has not")}>
        <Box x={0} y={progY(1)} w={PW} h={PH} color={THEME.red} strokeWidth={4} />
        <OtherCell x={8} y={progY(1) + 7} w={96} h={PH - 14} label="sd" />
        <Num x={134} y={SD} n={1} color={THEME.textPrimary} />
        <Appear at={0} until={restart}>
          <T x={164} y={SD} size={28} weight={700} color={THEME.red}>
            {zh ? "出錯時沒有提交" : "had not committed"}
          </T>
        </Appear>
      </Appear>
      <Appear at={at("它前面的都做完了", "everything before it is finished")}>
        <Box x={0} y={progY(0)} w={PW} h={PH} color={THEME.emerald} strokeWidth={3} />
        <T x={20} y={progY(0) + PH / 2} size={26} weight={600}>
          {zh ? "前面的指令：都做完了" : "earlier instructions: done"}
        </T>
        <Mark x={PW - 34} y={progY(0) + PH / 2} ok scale={0.5} />
      </Appear>
      <Appear at={restart}>
        <Box x={0} y={progY(1)} w={PW} h={PH} color={THEME.emerald} fill="none" strokeWidth={5} />
      </Appear>
      <Appear at={restart + 0.35}>
        <T x={164} y={SD} size={28} weight={700} color={THEME.emerald}>
          {zh ? "從這裡重新開始" : "restart from here"}
        </T>
      </Appear>
      </g>
      <Source>{zh ? "sd：把 8 byte 寫進記憶體" : "sd: store 8 bytes to memory"}</Source>
    </Stage>
  );
};
