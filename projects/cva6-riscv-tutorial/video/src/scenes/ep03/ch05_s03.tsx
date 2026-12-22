import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";

const LW = 1010;
/* dcsr and what one step does, later replaced by the test results */
const BIT = 128;
const FLOW = 196;
/* the test script */
const CARD = 352;
const SIZE = 24;
const STEP = 44;
const lineY = (row: number) => CARD + 66 + (row + 0.5) * STEP;
/* dv/debug/tests/dbg_step.jtag, lines 8 to 11, then 16 and 17 */
const SCRIPT: Array<{ row: number; text: string }> = [
  { row: 0, text: "reg_write dcsr 0x40000007            # step, prv 3" },
  { row: 1, text: "reg_write dpc @step_seq" },
  { row: 2, text: "resume_to_halt" },
  { row: 3, text: "reg_read dpc @step_seq+4" },
  { row: 4.7, text: "resume_to_halt" },
  { row: 5.7, text: "reg_read dpc @step_tgt+2             # after the 16-bit c.addi" },
];

/* The stepped code of dbg_step.S: 31 units of height for one byte. */
const CX = 1236;
const CW = 360;
const U = 31;
const byteY = (b: number) => 78 + b * U + (b >= 12 ? 76 : 0);
const CODE = [
  { b: 0, n: 4, op: "addi", args: "a1, a1, 1", color: INSN.addi as string },
  { b: 4, n: 4, op: "j", args: "step_tgt", color: THEME.textSecondary as string },
  { b: 8, n: 4, op: "addi", args: "a1, a1, 100", color: THEME.textMuted as string },
  { b: 12, n: 2, op: "c.addi", args: "a1, 2", color: INSN.addi as string },
];

export const Ch05S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = useCurrentFrame() / useVideoConfig().fps;
  const reg = at("有一個暫存器叫 dcsr", "A register called dcsr");
  const bit = at("裡面有一個位元叫", "has a bit called step");
  const set = at("先把它設成 1", "sets that bit to 1");
  const resume = at("再叫核心繼續", "resumes the core");
  const one = at("只提交一條指令", "commits exactly one");
  const again = at("馬上又停下來", "and halts again");
  const script = at("畫面上是專案真正", "On the screen is one");
  const after = at("走一步以後", "After one step");
  const read = at("再讀 dpc", "dpc must have moved");
  const four = at("剛好前進 4 個 byte", "exactly 4 bytes");
  const length = at("也就是一條指令的長度", "the length of one instruction");
  const comp = at("如果走的是壓縮指令", "For a compressed");
  const two = at("就只前進 2 個", "it moves by only 2");
  const tests = at("這類透過 JTAG", "There are 51 tests");
  const pass = at("全部通過", "and they all pass");
  const driver = at("不過這些測試用的", "But they use the project's own");
  const gdb = at("工程師平常用的 GDB", "GDB, the debugger");
  const no = at("還沒有在這顆設計", "hasn't been verified");

  const go = (from: number) => interpolate(t, [from, from + 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y0 = byteY(0) + 4 * U * go(one);
  const y1 = byteY(12) + 2 * U * go(two);
  const second = useAppear(comp + 0.35);
  const first = 1 - useAppear(comp);
  const pointer = (y: number, o: number) => (
    <g opacity={o}>
      <polygon points={`${CX - 6},${y} ${CX - 30},${y - 24} ${CX - 104},${y - 24} ${CX - 104},${y + 24} ${CX - 30},${y + 24}`} fill={THEME.textPrimary} />
      <T x={CX - 66} y={y + 1} size={28} weight={700} mono color={THEME.bgDeep} anchor="middle">
        dpc
      </T>
    </g>
  );
  const marks = [
    { row: 0, from: script + 0.3, to: script + 1.8 },
    { row: 1, from: script + 1.8, to: after },
    { row: 2, from: after, to: four },
    { row: 3, from: read, to: comp },
    { row: 5.7, from: comp, to: tests },
  ];
  const FW = 270;
  const flow = [
    { x: 0, t: 0, lines: zh ? ["Debug Mode", "核心停著"] : ["Debug Mode", "core halted"], color: THEME.cobalt as string },
    { x: 370, t: resume, lines: zh ? ["執行程式", "只提交 1 條"] : ["runs the code", "commits just 1"], color: INSN.addi as string },
    { x: 740, t: again, lines: zh ? ["Debug Mode", "又停下來"] : ["Debug Mode", "halted again"], color: THEME.cobalt as string },
  ];

  return (
    <Stage scene={scene}>
      {/* dcsr and one step */}
      <Appear at={0} until={tests}>
        <Appear at={reg}>
          <T x={0} y={BIT - 44} size={38} weight={700} mono>
            dcsr
          </T>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={150 + (i === 0 ? 0 : 470 + (i - 1) * 130)} y={BIT - 88} width={i === 0 ? 470 : 130} height={88} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2.5} />
          ))}
          <T x={385} y={BIT - 44} size={30} color={THEME.textMuted} anchor="middle">
            …
          </T>
          {["2", "1", "0"].map((b, i) => (
            <T key={b} x={685 + i * 130} y={BIT - 110} size={22} mono color={THEME.textMuted} anchor="middle">
              {b}
            </T>
          ))}
        </Appear>
        <Appear at={bit}>
          <rect x={620} y={BIT - 88} width={130} height={88} fill={THEME.cobalt} fillOpacity={0.3} stroke={THEME.cobalt} strokeWidth={4} />
          <T x={685} y={BIT + 24} size={28} weight={700} mono color={THEME.cobalt} anchor="middle">
            step
          </T>
        </Appear>
        <Appear at={bit} until={set}>
          <T x={685} y={BIT - 44} size={40} weight={700} mono anchor="middle">
            0
          </T>
        </Appear>
        <Appear at={set + 0.2}>
          <T x={685} y={BIT - 44} size={44} weight={700} mono anchor="middle">
            1
          </T>
        </Appear>
        {flow.map((f) => (
          <Appear key={f.x} at={f.t}>
            <Box x={f.x} y={FLOW} w={FW} h={112} color={f.color} strokeWidth={3} />
            <T x={f.x + FW / 2} y={FLOW + 38} size={30} weight={700} anchor="middle">
              {f.lines[0]}
            </T>
            <T x={f.x + FW / 2} y={FLOW + 78} size={28} weight={600} color={f.x === 370 ? f.color : THEME.textSecondary} anchor="middle">
              {f.lines[1]}
            </T>
          </Appear>
        ))}
        <Appear at={resume}>
          <Arrow points={[[FW + 6, FLOW + 56], [364, FLOW + 56]]} color={THEME.textPrimary} width={5} />
        </Appear>
        <Appear at={again}>
          <Arrow points={[[646, FLOW + 56], [734, FLOW + 56]]} color={THEME.textPrimary} width={5} />
        </Appear>
      </Appear>

      {/* the real script */}
      <Appear at={script}>
        <Box x={0} y={CARD} w={LW} h={66 + 6.7 * STEP + 8} fill="#060A14" />
        <T x={24} y={CARD + 28} size={22} color={THEME.textMuted} mono>
          {zh ? "dv/debug/tests/dbg_step.jtag，節錄" : "dv/debug/tests/dbg_step.jtag, excerpt"}
        </T>
        <line x1={0} x2={LW} y1={CARD + 54} y2={CARD + 54} stroke={THEME.borderSubtle} strokeWidth={2} />
        {marks.map((m) => (
          <Appear key={m.row} at={m.from} until={m.to}>
            <rect x={8} y={lineY(m.row) - 20} width={LW - 16} height={40} rx={6} fill={THEME.cobalt} fillOpacity={0.36} stroke={THEME.cobalt} strokeWidth={2} />
          </Appear>
        ))}
        {SCRIPT.map((l) => (
          <T key={l.row} x={24} y={lineY(l.row)} size={SIZE} mono>
            {l.text}
          </T>
        ))}
        <line x1={24} x2={110} y1={lineY(3.85)} y2={lineY(3.85)} stroke={THEME.textMuted} strokeOpacity={0.7} strokeWidth={2} strokeDasharray="8 7" />
      </Appear>

      {/* the program it steps through */}
      <T x={CX} y={48} size={28} weight={700} mono color={THEME.textSecondary}>
        step_seq:
      </T>
      <T x={CX} y={byteY(12) - 30} size={28} weight={700} mono color={THEME.textSecondary}>
        step_tgt:
      </T>
      {CODE.map((c) => (
        <g key={c.b}>
          <rect x={CX} y={byteY(c.b) + 2} width={CW} height={c.n * U - 4} rx={8} fill={c.color} fillOpacity={0.18} stroke={c.color} strokeWidth={2.5} />
          <T x={CX + 24} y={byteY(c.b) + (c.n * U) / 2} size={30} weight={700} mono color={c.color}>
            {c.op}
          </T>
          <T x={CX + 146} y={byteY(c.b) + (c.n * U) / 2} size={30} mono color={c.b === 8 ? THEME.textMuted : THEME.textPrimary}>
            {c.args}
          </T>
        </g>
      ))}
      {pointer(y0, first)}
      {pointer(y1, second)}
      <Appear at={four}>
        <polyline points={`${CX + CW + 12},${byteY(0) + 4} ${CX + CW + 26},${byteY(0) + 4} ${CX + CW + 26},${byteY(4) - 4} ${CX + CW + 12},${byteY(4) - 4}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
        <T x={CX + CW + 40} y={byteY(2) - 2} size={28} weight={700}>
          {"+4 byte" + (zh ? "" : "s")}
        </T>
      </Appear>
      <Appear at={length}>
        <Box x={CX} y={byteY(0) + 2} w={CW} h={4 * U - 4} color={INSN.addi} fill="none" strokeWidth={5} />
      </Appear>
      <Appear at={two}>
        <polyline points={`${CX + CW + 12},${byteY(12) + 4} ${CX + CW + 26},${byteY(12) + 4} ${CX + CW + 26},${byteY(14) - 4} ${CX + CW + 12},${byteY(14) - 4}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
        <T x={CX + CW + 40} y={byteY(13)} size={28} weight={700}>
          {"+2 byte" + (zh ? "" : "s")}
        </T>
      </Appear>
      <Appear at={after}>
        <T x={CX} y={byteY(14) + 54} size={28} weight={600} color={THEME.textSecondary}>
          {zh ? "高度＝指令的長度" : "height = instruction length"}
        </T>
      </Appear>

      {/* how far this has been tested */}
      <Appear at={tests + 0.35}>
        <Box x={0} y={20} w={490} h={290} color={THEME.emerald} strokeWidth={3} />
        <T x={28} y={82} size={34} weight={700}>
          {zh ? "透過 JTAG 的測試" : "tests through JTAG"}
        </T>
        <T x={28} y={160} size={64} weight={700} color={THEME.emerald}>
          {zh ? "51 支" : "51"}
        </T>
      </Appear>
      <Appear at={Math.max(pass, tests + 1)}>
        <Mark x={zh ? 266 : 160} y={160} ok scale={0.9} />
        <T x={zh ? 312 : 208} y={160} size={34} weight={700} color={THEME.emerald}>
          {zh ? "全部通過" : "all pass"}
        </T>
      </Appear>
      <Appear at={driver}>
        <T x={28} y={250} size={28} weight={600} color={THEME.textSecondary}>
          {zh ? "用專案自己寫的 JTAG 驅動程式" : "using the project's own driver"}
        </T>
      </Appear>
      <Appear at={gdb}>
        <Box x={520} y={20} w={490} h={290} color={THEME.amber} dashed strokeWidth={3} />
        <T x={548} y={82} size={34} weight={700}>
          OpenOCD / GDB
        </T>
      </Appear>
      <Appear at={no}>
        <T x={548} y={160} size={40} weight={700} color={THEME.amber}>
          {zh ? "還沒有驗證" : "not verified yet"}
        </T>
        <Lines x={548} y={250} lines={[zh ? "移到 FPGA 階段再做" : "moved to the FPGA phase"]} size={28} color={THEME.textSecondary} anchor="start" />
      </Appear>
      <Source>{zh ? "被單步的程式節錄自 dv/debug/tests/dbg_step.S" : "Stepped program: excerpt of dv/debug/tests/dbg_step.S"}</Source>
      <line x1={LW + 48} x2={LW + 48} y1={20} y2={706} stroke={THEME.borderSubtle} strokeWidth={2} />
    </Stage>
  );
};
