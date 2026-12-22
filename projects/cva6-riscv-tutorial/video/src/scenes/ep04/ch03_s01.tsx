import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, CodeCard, cueAt, INSN, InsnCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";
import { Lines, OtherCell } from "../ep01/ch06_s01";

/** What runs a program: the RTL in cyan, a reference model in white, as in episode 3. */
export const Model: React.FC<{ x: number; y: number; w: number; h: number; name: string; sub?: string; rtl?: boolean }> = ({ x, y, w, h, name, sub, rtl = false }) => (
  <g>
    <Box x={x} y={y} w={w} h={h} color={rtl ? THEME.cyan : THEME.textPrimary} strokeWidth={3} />
    <T x={x + w / 2} y={y + h / 2 - (sub ? 18 : 0)} size={34} weight={700} color={rtl ? THEME.cyan : THEME.textPrimary} anchor="middle">{name}</T>
    {sub ? <T x={x + w / 2} y={y + h / 2 + 26} size={26} color={THEME.textSecondary} anchor="middle">{sub}</T> : null}
  </g>
);

/** PASS or FAIL on a small plate. */
export const Result: React.FC<{ x: number; y: number; ok: boolean; size?: number }> = ({ x, y, ok, size = 34 }) => {
  const c = ok ? THEME.emerald : THEME.red;
  return (
    <g>
      <rect x={x - size * 1.9} y={y - size * 0.85} width={size * 3.8} height={size * 1.7} rx={10} fill={c} fillOpacity={0.2} stroke={c} strokeWidth={3} />
      <T x={x} y={y} size={size} weight={700} color={c} anchor="middle">{ok ? "PASS" : "FAIL"}</T>
    </g>
  );
};

const VALUE = "0x00ff00ff00ff00ff";
const VW = 390;
const VX = 520;
const VH = 92;
const LOAD_Y = 156;
const GOOD_Y = 288;
const DIA = { x: 1120, y: (LOAD_Y + GOOD_Y + VH) / 2 };
const OUT_X = 1290;

/* The 32 registers of the example. */
const RC = 31;
const RY = 588;
const regX = (i: number) => 4 + i * RC;

/** A value and where it is. */
const Value: React.FC<{ x: number; y: number; label: string; reg?: string; color: string; shown?: number }> = ({ x, y, label, reg, color, shown = 0 }) => (
  <g>
    <rect x={x} y={y} width={VW} height={VH} rx={12} fill={color} fillOpacity={0.14} stroke={color} strokeWidth={2.5} />
    <T x={x + 20} y={y + 26} size={25} color={THEME.textSecondary}>{label}</T>
    {reg ? <T x={x + VW - 20} y={y + 26} size={25} weight={700} color={color} mono anchor="end">{reg}</T> : null}
    <Appear at={shown}>
      <T x={x + VW / 2} y={y + 64} size={30} weight={700} mono anchor="middle">{VALUE}</T>
    </Appear>
  </g>
);

export const Ch03S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const { fps } = useVideoConfig();
  const sec = useCurrentFrame() / fps;
  const t = {
    set: at("riscv-tests 是一組", "riscv-tests is a public"),
    kinds: at("多半一支", "most of them aimed"),
    ld: at("以 ld 為例", "Take ld"),
    known: at("先在記憶體", "puts a known value"),
    load: at("用 ld 讀出來", "loads it with ld"),
    good: at("再和寫在程式裡", "compares it with the expected"),
    fail: at("不一樣就跳到", "If they differ"),
    self: at("這叫自我檢查", "That is called a self-checking"),
    n256: at("跑 256 支", "256 programs"),
    own: at("包含自己補寫", "including some"),
    spike: at("還要和 Spike", "also compared with Spike"),
    suppose: at("假如某條", "Suppose an instruction"),
    extra: at("多寫了一個", "also writes a register"),
    unseen: at("而程式沒有去看它", "If the test never looks"),
    pass: at("自我檢查看不出來", "the program cannot see that"),
    found: at("逐條比對就看得到", "The comparison can"),
  };
  const open = t.ld - 0.35;
  const files = ["ld.S", "add.S", "addi.S", "bne.S", "mul.S"];
  // The two checks stand in the middle until the example needs the left half.
  const checkX = interpolate(sec, [t.suppose, t.suppose + 0.4], [500, 1040], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const CW = 1808 - 1040;
  // The ld test stands lower until the checks need the space below it.
  const down = 120 * (1 - useAppear(t.self - 0.35));
  const passed = useAppear(t.pass);
  const failed = useAppear(t.found);

  return (
    <Stage scene={scene}>
      {/* the question left over from chapter 2: which programs? */}
      <Appear at={0} until={open}>
        <Appear at={0} until={t.set}>
          <Box x={0} y={140} w={780} h={420} color={THEME.textMuted} dashed fill="none" />
          <T x={390} y={350} size={44} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "要跑哪些程式？" : "Which programs do we run?"}</T>
        </Appear>
        <Appear at={t.set}>
          <Box x={0} y={140} w={780} h={420} color={THEME.textPrimary} strokeWidth={3} />
          <T x={36} y={196} size={42} weight={700}>riscv-tests</T>
          <T x={744} y={196} size={28} color={THEME.textSecondary} anchor="end">{zh ? "公開的測試" : "public test programs"}</T>
        </Appear>
        {files.map((f, i) => (
          <Appear key={f} at={t.kinds + 0.25 * i}>
            <OtherCell x={36 + (i % 3) * 240} y={250 + Math.floor(i / 3) * 140} w={228} h={116} label={f} size={36} color={[INSN.ld, INSN.add, INSN.addi, INSN.bne][i]} />
          </Appear>
        ))}
        <Appear at={t.kinds + 1.25}>
          <T x={36 + 480 + 114} y={250 + 140 + 58} size={44} weight={700} color={THEME.textMuted} anchor="middle">…</T>
        </Appear>
        <Arrow points={[[790, 330], [850, 330], [850, 215], [914, 215]]} />
        <Arrow points={[[790, 370], [850, 370], [850, 485], [914, 485]]} />
        <Model x={920} y={150} w={360} h={130} name="CVA6 RTL" rtl />
        <Model x={920} y={420} w={360} h={130} name="Spike" sub={zh ? "標準答案" : "the reference"} />
        <Arrow points={[[1290, 215], [1390, 215], [1390, 330], [1454, 330]]} />
        <Arrow points={[[1290, 485], [1390, 485], [1390, 370], [1454, 370]]} />
        <circle cx={1578} cy={350} r={118} fill={THEME.bgCardSolid} stroke={THEME.emerald} strokeWidth={4} />
        <Lines x={1578} y={350} lines={zh ? ["逐條比對"] : ["compare", "each", "instruction"]} size={zh ? 38 : 32} weight={700} />
      </Appear>

      {/* the ld test */}
      <g transform={`translate(0 ${down})`}>
      <Appear at={t.ld}>
        <CodeCard x={0} y={0} w={870} title="riscv-tests/isa/rv64ui/ld.S" lines={["TEST_LD_OP( 2, ld, 0x00ff00ff00ff00ff, 0,  tdat );"]} size={27} />
      </Appear>
      <Appear at={t.known}>
        <Value x={0} y={LOAD_Y} label={zh ? "記憶體 tdat：先放好" : "memory: tdat"} color={THEME.textSecondary} />
      </Appear>
      <Appear at={t.load}>
        <Arrow points={[[VW + 8, LOAD_Y + 62], [VX - 8, LOAD_Y + 62]]} color={INSN.ld} width={5} />
        <T x={(VW + VX) / 2 - 4} y={LOAD_Y + 28} size={34} weight={700} color={INSN.ld} mono anchor="middle">ld</T>
        <Value x={VX} y={LOAD_Y} label={zh ? "讀出來的值" : "loaded"} reg="testreg (x14)" color={INSN.ld} shown={t.load + 0.5} />
      </Appear>
      <Appear at={t.good}>
        <Value x={VX} y={GOOD_Y} label={zh ? "程式裡寫好的正確值" : "expected"} reg="x7" color={THEME.emerald} />
        <Arrow points={[[VX + VW + 6, LOAD_Y + VH / 2], [950, LOAD_Y + VH / 2], [950, DIA.y]]} head={false} />
        <Arrow points={[[VX + VW + 6, GOOD_Y + VH / 2], [950, GOOD_Y + VH / 2], [950, DIA.y]]} head={false} />
        <Arrow points={[[949, DIA.y], [DIA.x - 128, DIA.y]]} />
        <polygon points={`${DIA.x - 124},${DIA.y} ${DIA.x},${DIA.y - 62} ${DIA.x + 124},${DIA.y} ${DIA.x},${DIA.y + 62}`} fill={THEME.bgCardSolid} stroke={THEME.textPrimary} strokeWidth={3} />
        <T x={DIA.x} y={DIA.y} size={32} weight={700} anchor="middle">{zh ? "相同？" : "equal?"}</T>
        <Arrow points={[[DIA.x + 128, DIA.y - 6], [OUT_X - 34, DIA.y - 6], [OUT_X - 34, LOAD_Y + VH / 2], [OUT_X - 4, LOAD_Y + VH / 2]]} color={THEME.emerald} width={4} />
        <Box x={OUT_X} y={LOAD_Y} w={1808 - OUT_X} h={VH} color={THEME.emerald} strokeWidth={3} />
        <T x={OUT_X + 28} y={LOAD_Y + VH / 2} size={32} weight={700} color={THEME.emerald}>{zh ? "是：下一題" : "yes: next test"}</T>
      </Appear>
      <Appear at={t.fail}>
        <Arrow points={[[DIA.x + 128, DIA.y + 6], [OUT_X - 34, DIA.y + 6], [OUT_X - 34, GOOD_Y + VH / 2], [OUT_X - 4, GOOD_Y + VH / 2]]} color={THEME.red} width={4} />
        <Box x={OUT_X} y={GOOD_Y} w={1808 - OUT_X} h={VH} color={THEME.red} strokeWidth={3} />
        <T x={OUT_X + 28} y={GOOD_Y + 28} size={30} weight={700} color={THEME.red}>{zh ? "不是：跳到 fail" : "no: jump to fail"}</T>
        <T x={OUT_X + 28} y={GOOD_Y + 66} size={27} mono>bne testreg, x7, fail;</T>
      </Appear>
      </g>
      <Appear at={t.n256}>
        <Box x={910} y={0} w={898} h={120} color={THEME.borderGlow} />
        <T x={944} y={62} size={72} weight={700} color={THEME.cyan} mono>256</T>
        <T x={1096} y={62} size={32} weight={700}>{zh ? "支測試程式" : "programs"}</T>
      </Appear>
      <Appear at={t.own}>
        <T x={1780} y={62} size={28} color={THEME.textSecondary} anchor="end">{zh ? "riscv-tests ＋ 專案自己寫的" : "riscv-tests + the project's own"}</T>
      </Appear>

      {/* every program is checked twice */}
      <Appear at={t.self}>
        <Box x={checkX} y={436} w={CW} h={134} color={passed > 0 ? THEME.emerald : THEME.borderGlow} strokeWidth={passed > 0 ? 3 : 2} />
        <T x={checkX + 30} y={436 + 44} size={34} weight={700}>{zh ? "自我檢查" : "Self-check"}</T>
        <Appear at={t.self} until={t.pass}>
          <T x={checkX + 30} y={436 + 94} size={27} color={THEME.textSecondary}>{zh ? "程式自己比對答案" : "the program checks its own answer"}</T>
        </Appear>
        <Appear at={t.pass + 0.35}>
          <T x={checkX + 30} y={436 + 94} size={27} color={THEME.textSecondary}>{zh ? "x14 的值正確，其他暫存器沒有檢查" : "x14 is right; it looked at nothing else"}</T>
        </Appear>
      </Appear>
      <Appear at={t.pass}>
        <Result x={checkX + CW - 100} y={436 + 44} ok />
      </Appear>
      <Appear at={t.spike}>
        <Box x={checkX} y={590} w={CW} h={134} color={failed > 0 ? THEME.red : THEME.borderGlow} strokeWidth={failed > 0 ? 3 : 2} />
        <T x={checkX + 30} y={590 + 44} size={34} weight={700}>{zh ? "和 Spike 逐條比對" : "Comparison with Spike"}</T>
        <Appear at={t.spike} until={t.found}>
          <T x={checkX + 30} y={590 + 94} size={27} color={THEME.textSecondary}>{zh ? "每一條指令做了什麼，都要一樣" : "every instruction must do the same thing"}</T>
        </Appear>
        <Appear at={t.found + (zh ? 0.35 : 0.15)}>
          <T x={checkX + 30} y={590 + 94} size={27} color={THEME.textSecondary}>
            {zh ? "RTL 寫了 x14 和 x9，Spike 只寫 x14" : "RTL wrote x14 and x9; Spike, only x14"}
          </T>
        </Appear>
      </Appear>
      <Appear at={t.found}>
        <Result x={checkX + CW - 100} y={590 + 44} ok={false} />
      </Appear>

      {/* the example of a register written by mistake */}
      <Appear at={t.suppose + 0.4}>
        <T x={0} y={452} size={30} weight={700}>{zh ? "假如 " : "Suppose "}<Code>ld</Code>{zh ? " 有這樣的錯誤" : " had this bug"}</T>
        <rect x={764} y={432} width={236} height={42} rx={21} fill="none" stroke={THEME.amber} strokeWidth={2.5} />
        <T x={882} y={453} size={24} weight={600} color={THEME.amber} anchor="middle">{zh ? "說明用的例子" : "made-up example"}</T>
        {Array.from({ length: 32 }, (_, i) => (
          <rect key={i} x={regX(i)} y={RY} width={RC - 3} height={54} rx={4} fill={THEME.bgCardSolid} stroke={THEME.borderSubtle} strokeWidth={2} />
        ))}
        {[0, 31].map((i) => (
          <T key={i} x={regX(i) + RC / 2} y={RY + 78} size={24} mono color={THEME.textMuted} anchor="middle">{`x${i}`}</T>
        ))}
        <InsnCell x={regX(14) + RC / 2 - 60} y={484} w={120} h={54} insn="ld" />
        <Arrow points={[[regX(14) + RC / 2, 542], [regX(14) + RC / 2, RY - 4]]} color={INSN.ld} width={4} />
        <rect x={regX(14)} y={RY} width={RC - 3} height={54} rx={4} fill={INSN.ld} fillOpacity={0.5} stroke={INSN.ld} strokeWidth={3} />
        <T x={regX(14) + RC / 2} y={RY + 78} size={26} weight={700} mono color={INSN.ld} anchor="middle">x14</T>
      </Appear>
      <Appear at={t.extra}>
        <Arrow points={[[regX(14) + RC / 2 - 64, 511], [regX(9) + RC / 2, 511], [regX(9) + RC / 2, RY - 4]]} color={THEME.amber} width={4} />
        <rect x={regX(9)} y={RY} width={RC - 3} height={54} rx={4} fill={THEME.amber} fillOpacity={0.5} stroke={THEME.amber} strokeWidth={3} />
        <T x={regX(9) + RC / 2} y={RY + 78} size={26} weight={700} mono color={THEME.amber} anchor="middle">x9</T>
        <T x={regX(9) - 14} y={530} size={27} weight={600} color={THEME.amber} anchor="end">{zh ? "不該寫，也寫了" : "written by mistake"}</T>
      </Appear>
      <Appear at={t.unseen}>
        <T x={regX(9) + RC / 2 + (zh ? 22 : 58)} y={RY + 118} size={27} weight={600} anchor="end">{zh ? "測試沒有檢查 x9" : "the test never looks at x9"}</T>
        <T x={regX(14) + RC / 2 - (zh ? 24 : 40)} y={RY + 118} size={27} weight={600} color={INSN.ld}>{zh ? "程式只看 x14" : "it only looks at x14"}</T>
      </Appear>
      <Appear at={t.fail}>
        <Source>{zh ? "bne 這一行：riscv-tests/isa/macros/scalar/test_macros.h" : "The bne line: riscv-tests/isa/macros/scalar/test_macros.h"}</Source>
      </Appear>
    </Stage>
  );
};
