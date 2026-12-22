import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, EmptyCell, INSN, InsnCell, Source, Stage, T, useAppear, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/* The five lines of the trace, as in issue-timeline.txt (the DASM(...) at the end of each line is left out). */
const TRACE: Array<[string, Insn]> = [
  ["1873 0x100000740 M (0x0000631c)", "ld"],
  ["1873 0x100000742 M (0x00000721)", "addi"],
  ["1874 0x100000744 M (0x0000953e)", "add"],
  ["1875 0x100000746 M (0xfeb71de3)", "bne"],
  ["1877 0x100000740 M (0x0000631c)", "ld"],
];
const CARD = { x: 230, w: 870 };
const SIZE = 44;
const STEP = SIZE * 1.55; // as in CodeCard
const CARD_BOTTOM = 64 + TRACE.length * STEP + 14;
const CH = SIZE * 0.602; // advance of one monospaced character
const colX = (c: number) => CARD.x + 24 + c * CH;
const lineMid = (i: number) => 64 + (i + 0.5) * STEP;
const SIDE = 1130;

/* sum_a, second pass: what is in the issue stage in cycles 0 to 4, and stall_raw. */
const CELL = CARD.w / 5;
const cx = (c: number) => CARD.x + c * CELL;
const HIGH = 648;
const LOW = 700;

export const Ch08S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const columns: Array<{ from: number; to: number; label: string; t: number }> = [
    { from: 0, to: 4, label: zh ? "週期" : "cycle", t: at("提交的週期", "the commit cycle") },
    { from: 5, to: 16, label: zh ? "位址" : "address", t: at("指令的位址、", "the address,") },
    { from: 17, to: 18, label: zh ? "特權模式" : "mode", t: at("當時的特權模式", "the privilege mode") },
    { from: 19, to: 31, label: zh ? "機器碼" : "machine code", t: at("和機器碼", "and the machine code") },
  ];
  const tool = at("CVA6 用開源的模擬工具", "CVA6 runs in Verilator");
  const file = at("會留下一個文字檔", "it leaves behind a text file");
  const line = at("每提交一條指令", "one line per committed");
  // The lines light up one after another when the narration says how they come about.
  const lit = TRACE.map((_, i) => 0.35 + 0.65 * useAppear(line + i * 0.5));
  const first = at("找出迴圈第一條", "Find the first instruction");
  const minus = at("相減", "subtract the cycle numbers");
  const four = at("剛好相差 4", "it's exactly four");
  const same = at("前兩行的週期一樣", "The first two lines share");
  const when = at("只說何時提交", "only says when");
  const why = at("為什麼停住", "why something stalled");

  return (
    <Stage scene={scene}>
      <CodeCard x={CARD.x} y={0} w={CARD.w} title="trace_hart_0.dasm" lines={TRACE.map(([l]) => l)} size={SIZE} colors={lit.map((o) => `rgba(248,250,252,${o})`)} />
      {TRACE.map(([, insn], i) => (
        <g key={i} opacity={lit[i]}>
          <InsnCell x={SIDE} y={lineMid(i) - 27} w={150} h={54} insn={insn} size={30} />
        </g>
      ))}

      {/* where the file comes from */}
      <Appear at={tool} until={why - 0.35}>
        <Box x={CARD.x} y={556} w={300} h={120} color={THEME.borderGlow} />
        <T x={CARD.x + 150} y={616} size={32} weight={700} anchor="middle">
          {zh ? "CVA6 的 RTL" : "CVA6 RTL"}
        </T>
        <Arrow points={[[CARD.x + 306, 616], [CARD.x + 384, 616]]} />
        <Box x={CARD.x + 390} y={556} w={360} h={120} color={THEME.borderGlow} />
        <T x={CARD.x + 570} y={594} size={32} weight={700} anchor="middle">
          Verilator
        </T>
        <T x={CARD.x + 570} y={640} size={26} color={THEME.textSecondary} anchor="middle">
          {zh ? "開源的模擬工具" : "open-source simulator"}
        </T>
      </Appear>
      <Appear at={file} until={why - 0.35}>
        <Arrow points={[[CARD.x + 756, 616], [CARD.x + 834, 616]]} />
        <Box x={CARD.x + 840} y={556} w={520} h={120} color={THEME.textPrimary} />
        <T x={CARD.x + 1100} y={594} size={32} weight={700} anchor="middle">
          commit trace
        </T>
      </Appear>
      <Appear at={line} until={why - 0.35}>
        <T x={CARD.x + 1100} y={640} size={26} color={THEME.textSecondary} anchor="middle">
          {zh ? "每提交一條指令，寫一行" : "one line per committed instruction"}
        </T>
      </Appear>

      {columns.map((c) => (
        <Appear key={c.label} at={c.t}>
          <polyline
            points={`${colX(c.from)},${CARD_BOTTOM + 8} ${colX(c.from)},${CARD_BOTTOM + 20} ${colX(c.to)},${CARD_BOTTOM + 20} ${colX(c.to)},${CARD_BOTTOM + 8}`}
            fill="none"
            stroke={THEME.textSecondary}
            strokeWidth={3}
          />
          <T x={(colX(c.from) + colX(c.to)) / 2} y={CARD_BOTTOM + 44} size={26} weight={600} color={THEME.textSecondary} anchor="middle">
            {c.label}
          </T>
        </Appear>
      ))}

      <Appear at={first}>
        {[0, 4].map((i) => (
          <rect key={i} x={colX(5) - 8} y={lineMid(i) - 29} width={11 * CH + 16} height={58} rx={8} fill={INSN.ld} fillOpacity={0.2} />
        ))}
      </Appear>
      <Appear at={minus}>
        <polyline points={`${SIDE + 160},${lineMid(0)} ${SIDE + 186},${lineMid(0)} ${SIDE + 186},${lineMid(4)} ${SIDE + 160},${lineMid(4)}`} fill="none" stroke={INSN.ld} strokeWidth={4} />
        <T x={SIDE + 212} y={lineMid(2) - 26} size={42} weight={700} mono color={INSN.ld}>
          1877 - 1873 = 4
        </T>
      </Appear>
      <Appear at={four}>
        <T x={SIDE + 212} y={lineMid(2) + 30} size={30} weight={600}>
          {zh ? "對調後，一圈 4 週期" : "swapped: 4 cycles per iteration"}
        </T>
      </Appear>
      <Appear at={same}>
        <rect x={colX(0) - 10} y={lineMid(0) - 30} width={4 * CH + 20} height={STEP + 60} rx={14} fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
        {(zh ? ["同一個週期", "一起提交"] : ["same cycle:", "committed", "together"]).map((l, i, a) => (
          <T key={l} x={0} y={(lineMid(0) + lineMid(1)) / 2 + (i - (a.length - 1) / 2) * 36} size={26} weight={700}>
            {l}
          </T>
        ))}
        <Arrow points={[[156, (lineMid(0) + lineMid(1)) / 2], [CARD.x - 6, (lineMid(0) + lineMid(1)) / 2]]} color={THEME.textPrimary} />
      </Appear>
      <Appear at={when}>
        <T x={SIDE} y={28} size={32} weight={700}>
          {zh ? "Trace：何時提交" : "Trace: when it committed"}
        </T>
      </Appear>

      <Appear at={why}>
        <T x={0} y={534} size={24} color={THEME.textMuted}>
          {zh ? "週期" : "cycle"}
        </T>
        <T x={0} y={584} size={26} weight={600}>
          issue stage
        </T>
        <T x={0} y={(HIGH + LOW) / 2} size={28} weight={700} mono color={THEME.red}>
          stall_raw
        </T>
        {(["ld", null, "add", "addi", "bne"] as const).map((insn, c) => (
          <g key={c}>
            <T x={cx(c) + CELL / 2} y={534} size={24} color={THEME.textMuted} mono anchor="middle">
              {c}
            </T>
            {insn ? (
              <InsnCell x={cx(c) + 4} y={556} w={CELL - 8} h={56} insn={insn} size={30} />
            ) : (
              <EmptyCell x={cx(c) + 4} y={556} w={CELL - 8} h={56} label={zh ? "add 在等" : "add waits"} />
            )}
          </g>
        ))}
        <polyline points={`${cx(0)},${LOW} ${cx(1)},${LOW} ${cx(1)},${HIGH} ${cx(2)},${HIGH} ${cx(2)},${LOW} ${cx(5)},${LOW}`} fill="none" stroke={THEME.red} strokeWidth={4} />
        <T x={cx(1) + CELL / 2} y={(HIGH + LOW) / 2 + 4} size={28} weight={700} mono color={THEME.red} anchor="middle">
          1
        </T>
        <T x={SIDE} y={584} size={32} weight={700}>
          {zh ? "波形：為什麼停住" : "Waveform: why it stalled"}
        </T>
        <T x={SIDE} y={(HIGH + LOW) / 2 - 20} size={28} color={THEME.textSecondary}>
          {zh ? "這是原本的順序：" : "This is the original order:"}
        </T>
        <T x={SIDE} y={(HIGH + LOW) / 2 + 20} size={28} color={THEME.textSecondary}>
          {zh ? "第 1 週期 a5 還沒好，add 停住" : "in cycle 1, a5 is not ready: add stalls"}
        </T>
      </Appear>
      <Source>{zh ? "RTL 模擬，第二遍（資料已在快取）；trace 每行後段省略" : "RTL simulation, second pass (data already in the cache); the rest of each trace line is left out"}</Source>
    </Stage>
  );
};
