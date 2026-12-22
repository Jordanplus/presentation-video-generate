import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Model, Result } from "./ch03_s01";
import { Flash } from "./ch03_s03";
import { File } from "./ch04_s01";

const PW = 620; // the program on the left
const RH = 88;
const WRITE_Y = 172;
const BOLT_Y = 306;
const BACK_Y = 352;
const MX = 760; // the two models
const MW = 260;
const HX = 1060;
const HW = 420;
const AX = 1560;
const AW = 1808 - AX;
const ROW = [172, 330];
const MH = 110;
const LOW = 566;

/** One instruction of the test. */
const Csrw: React.FC<{ y: number; value: string; color: string; pending?: string; tPending?: number }> = ({ y, value, color, pending, tPending = 1e9 }) => (
  <g>
    <rect x={0} y={y} width={PW} height={RH} rx={10} fill={THEME.bgCardSolid} stroke={THEME.textSecondary} strokeWidth={2.5} />
    <T x={26} y={y + RH / 2} size={33} mono weight={700}>csrw mtvec,</T>
    <T x={258} y={y + RH / 2} size={32} weight={700} color={color}>{value}</T>
    {pending ? (
      <Appear at={tPending}>
        <rect x={-6} y={y - 6} width={PW + 12} height={RH + 12} rx={14} fill="none" stroke={THEME.textPrimary} strokeWidth={3} strokeDasharray="10 8" />
        <T x={PW - 20} y={y + RH / 2} size={25} weight={700} anchor="end">{pending}</T>
      </Appear>
    ) : null}
  </g>
);

export const Ch04S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    mtvec: at("程式正在測一個", "The program was testing"),
    holds: at("它存放中斷", "which holds the address"),
    ones: at("測試先把它寫成", "The test first writes"),
    back: at("下一條指令再還原", "restores it with the next"),
    irq: at("偏偏中斷", "The interrupt happened"),
    between: at("就在這兩條之間", "between those two instructions"),
    odd: at("CPU 只好", "so the CPU had to"),
    ways: at("RTL 和 Spike 修正", "The RTL and Spike turn"),
    places: at("於是跳到不同的地方", "so they jumped to different"),
    both: at("而規格兩種都允許", "The specification allows both"),
    fine: at("所以設計沒有錯", "The design was fine"),
    spot: at("是測試走進了", "The test had wandered"),
    fix: at("修正後", "After the fix"),
    pass: at("重跑全部 PASS", "in the rerun everything passed"),
  };
  const changed = useAppear(t.ones + 0.4);
  const legal = useAppear(t.both);
  // Everything stands lower until the conclusions need the bottom of the picture.
  const down = 100 * (1 - useAppear(t.fine - 0.35));
  const models = [
    { name: "CVA6 RTL", rtl: true, how: zh ? ["把入口對齊到", "256 byte 的邊界"] : ["aligns the base", "to 256 bytes"], to: zh ? "位址 A" : "address A" },
    { name: "Spike", rtl: false, how: zh ? ["照寫入的值"] : ["keeps the value", "as written"], to: zh ? "位址 B" : "address B" },
  ];

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
      {/* the register */}
      <Appear at={0} until={t.mtvec}>
        <Box x={0} y={0} w={1808} h={120} color={THEME.textMuted} dashed fill="none" />
        <T x={904} y={60} size={36} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "程式 131，第 92,613 個事件：發生了什麼？" : "Program 131, event 92,613: what happened?"}</T>
      </Appear>
      <Appear at={t.mtvec}>
        <Box x={0} y={0} w={1808} h={120} color={THEME.cobalt} fill="#13244A" strokeWidth={3} />
        <T x={32} y={60} size={46} weight={700} mono>mtvec</T>
        <T x={208} y={60} size={28} color={THEME.textSecondary}>{zh ? "控制暫存器" : "control register"}</T>
        <rect x={1060} y={22} width={724} height={76} rx={8} fill={THEME.bgDeep} stroke={changed > 0 ? THEME.amber : THEME.textMuted} strokeWidth={3} />
      </Appear>
      <Appear at={t.holds}>
        <T x={zh ? 390 : 440} y={60} size={30} weight={700}>{zh ? "存放中斷處理程式的入口位址" : "holds the trap handler's address"}</T>
        <Appear at={0} until={t.ones + 0.05}>
          <T x={1422} y={60} size={32} weight={600} anchor="middle">{zh ? "處理程式的位址" : "address of the handler"}</T>
        </Appear>
      </Appear>
      <Appear at={t.ones + 0.4}>
        <T x={1084} y={60} size={34} weight={700} mono color={THEME.amber}>0xffffffffffffffff</T>
        <T x={1764} y={60} size={27} weight={700} color={THEME.amber} anchor="end">{zh ? "寫入：每個 bit 都是 1" : "written: all ones"}</T>
      </Appear>

      {/* the program */}
      <Appear at={0} until={t.ones}>
        {[WRITE_Y, BACK_Y].map((y) => (
          <Box key={y} x={0} y={y} w={PW} h={RH} color={THEME.textMuted} dashed fill="none" />
        ))}
        <T x={PW / 2} y={BOLT_Y} size={34} weight={700} color={THEME.textMuted} anchor="middle">?</T>
      </Appear>
      <Appear at={t.ones}>
        <Csrw y={WRITE_Y} value={zh ? "全 1" : "all ones"} color={THEME.amber} />
      </Appear>
      <Appear at={t.back}>
        <Csrw y={BACK_Y} value={zh ? "原來的值" : "original value"} color={THEME.textPrimary} pending={zh ? "還沒執行" : "not yet"} tPending={t.between} />
      </Appear>
      <Appear at={t.irq}>
        <Flash x={56} y={BOLT_Y} scale={0.95} />
        <T x={100} y={BOLT_Y} size={34} weight={700} color={THEME.amber}>{zh ? "中斷" : "interrupt"}</T>
      </Appear>
      <Appear at={t.odd}>
        <T x={PW - 20} y={BOLT_Y} size={27} weight={600} anchor="end">{zh ? "拿全 1 去算入口" : "jumps using this value"}</T>
      </Appear>

      {/* two ways to make the value legal */}
      <Appear at={0} until={t.ways}>
        {ROW.map((y, i) => (
          <g key={y}>
            <Box x={MX} y={y} w={MW} h={MH} color={i === 0 ? THEME.cyan : THEME.textPrimary} dashed fill="none" />
            <T x={MX + MW / 2} y={y + MH / 2} size={34} weight={700} color={i === 0 ? THEME.cyan : THEME.textPrimary} anchor="middle">{models[i].name}</T>
          </g>
        ))}
      </Appear>
      {models.map((m, i) => {
        const mid = ROW[i] + MH / 2;
        return (
          <g key={m.name}>
            <Appear at={t.ways}>
              <Arrow points={[[PW + 14, BOLT_Y], [690, BOLT_Y], [690, mid], [MX - 6, mid]]} color={THEME.amber} width={4} />
              <Model x={MX} y={ROW[i]} w={MW} h={MH} name={m.name} rtl={m.rtl} />
            </Appear>
            <Appear at={t.ways + 0.7 + i * 0.7}>
              <Box x={HX} y={ROW[i]} w={HW} h={MH} color={THEME.textMuted} />
              <Lines x={HX + HW / 2} y={mid} lines={m.how} size={30} weight={700} />
            </Appear>
            <Appear at={t.places + 0.3 * i}>
              <Arrow points={[[HX + HW + 8, mid], [AX - 8, mid]]} width={4} />
              <Box x={AX} y={ROW[i]} w={AW} h={MH} color={legal > 0 ? THEME.emerald : THEME.textPrimary} strokeWidth={3} />
              <T x={AX + AW / 2 - 24 * legal} y={mid} size={34} weight={700} anchor="middle">{m.to}</T>
            </Appear>
            <Appear at={t.both + 0.2 * (i + 1)}>
              <Mark x={AX + AW - 32} y={mid} ok scale={0.5} />
            </Appear>
          </g>
        );
      })}
      <Appear at={t.places + 0.4}>
        <T x={AX + AW / 2} y={(ROW[0] + MH + ROW[1]) / 2} size={46} weight={700} color={THEME.red} anchor="middle">≠</T>
      </Appear>
      <Appear at={t.both}>
        <File x={HX} y={464} w={1808 - HX} h={76} color={THEME.emerald} strokeWidth={3}>
          <T x={HX + 28} y={502} size={32} weight={700} color={THEME.emerald}>{zh ? "RISC-V 規格：兩種都可以" : "RISC-V specification: both are allowed"}</T>
        </File>
      </Appear>

      </g>

      {/* what it means */}
      <Appear at={t.fine}>
        <Box x={0} y={LOW} w={420} h={164} color={THEME.emerald} strokeWidth={3} />
        <Mark x={62} y={LOW + 82} ok scale={0.9} />
        <Lines x={118} y={LOW + 82} lines={zh ? ["不是設計的錯"] : ["Design:", "not at fault"]} size={36} weight={700} anchor="start" />
      </Appear>
      <Appear at={t.spot}>
        <Box x={448} y={LOW} w={580} h={164} color={THEME.amber} strokeWidth={3} />
        <Lines x={738} y={LOW + 82} lines={zh ? ["測試走進了", "沒有唯一答案的地方"] : ["The test hit a spot with", "no single right answer"]} size={34} weight={700} />
      </Appear>
      <Appear at={t.fix}>
        <Arrow points={[[1036, LOW + 82], [1090, LOW + 82]]} width={5} />
        <Box x={1098} y={LOW} w={710} h={164} color={THEME.cobalt} fill="#13244A" strokeWidth={3} />
        <T x={1126} y={LOW + 38} size={32} weight={700}>{zh ? "修正產生器" : "Generator fixed"}</T>
        <Lines x={1126} y={LOW + 104} lines={zh ? ["會進中斷的程式", "不再把 mtvec 寫成全 1"] : ["programs that take interrupts", "no longer write all ones"]} size={28} color={THEME.textSecondary} anchor="start" />
      </Appear>
      <Appear at={t.pass}>
        <T x={1706} y={LOW + 48} size={28} weight={700} color={THEME.emerald} anchor="middle">{zh ? "重跑" : "rerun"}</T>
        <Result x={1706} y={LOW + 104} ok size={38} />
      </Appear>
      <Appear at={t.ones}>
        <Source>{zh ? "csrw：把值寫進控制暫存器的指令；位址 A、B 是代號。出處：驗證報告 §4.22" : "csrw: the instruction that writes a control register; A and B are placeholders. Verification report, section 4.22"}</Source>
      </Appear>
    </Stage>
  );
};
