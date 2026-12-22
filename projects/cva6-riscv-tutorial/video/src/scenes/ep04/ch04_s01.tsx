import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "../ep01/ch06_s01";
import { Model } from "./ch03_s01";
import { Flash } from "./ch03_s03";

/** The program that writes programs. */
export const Generator: React.FC<{ x: number; y: number; w: number; h: number; name: string; ty?: number }> = ({ x, y, w, h, name, ty }) => (
  <g>
    <Box x={x} y={y} w={w} h={h} color={THEME.cobalt} fill="#13244A" strokeWidth={3} />
    <T x={x + w / 2} y={ty ?? y + h / 2} size={34} weight={700} anchor="middle">{name}</T>
  </g>
);

/** A file with a folded corner. */
export const File: React.FC<{ x: number; y: number; w: number; h: number; color?: string; strokeWidth?: number; children?: React.ReactNode }> = ({
  x, y, w, h, color = THEME.textPrimary, strokeWidth = 3, children,
}) => (
  <g>
    <path d={`M${x} ${y} H${x + w - 30} L${x + w} ${y + 30} V${y + h} H${x} Z`} fill={THEME.bgCardSolid} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d={`M${x + w - 30} ${y} V${y + 30} H${x + w}`} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    {children}
  </g>
);

const GW = 360;
const FX = 470;
const FW = 400;
const TOP_H = 300;
const DY = 372;
const DH = 362;
const DW = 584;
const dx = (i: number) => i * (DW + 28);
/* Made-up lines of a random program. */
const PROGRAM = ["mulw  s4,t1,s7", "sltu  t3,s4,a2", "srai  a6,t3,17", "sub   s2,a6,s4"];

export const Ch04S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    gen: at("寫一支產生器", "you write a generator"),
    insn: at("隨機挑選指令", "It picks instructions"),
    reg: at("暫存器和數值", "registers, and values"),
    val: at("數值，組成", "values at random"),
    legal: at("組成合法的程式", "builds legal programs"),
    run: at("再放到 RTL", "Then you run each"),
    cmp: at("逐條比對", "compare them"),
    none: at("這種程式裡沒有寫", "A program like this contains"),
    must: at("所以一定要有", "so a reference model"),
    aimed: at("不過，隨機", "Random does not"),
    values: at("容易出錯的數值", "values that tend"),
    zero: at("像是 0", "zero,"),
    ones: at("每個 bit 都是 1", "all ones"),
    big: at("最大和最小", "the largest"),
    dep: at("也刻意讓下一條", "It also makes the next"),
    loop: at("就像我們的迴圈", "like the add right after"),
    mix: at("再穿插", "Exceptions,"),
    mode: at("模式切換", "mode changes"),
    irq: at("和中斷", "and interrupts"),
  };
  const down = 170 * (1 - useAppear(t.aimed));
  const must = useAppear(t.must);
  // The RTL, the reference and the comparison are known from chapter 3; they light up when the program gets there.
  const run = 0.3 + 0.7 * useAppear(t.run);
  const cmp = 0.3 + 0.7 * useAppear(t.cmp);
  const vals = [
    { t: t.zero, name: "0", hex: "0x0000000000000000" },
    { t: t.ones, name: zh ? "全 1" : "all ones", hex: "0xffffffffffffffff" },
    { t: t.big, name: zh ? "最大" : "largest", hex: "0x7fffffffffffffff" },
    { t: t.big + 0.6, name: zh ? "最小" : "smallest", hex: "0x8000000000000000" },
  ];

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
        {/* what is asked for, before the generator is there */}
        <Appear at={0} until={t.gen - 0.35}>
          <Box x={0} y={0} w={GW} h={TOP_H} color={THEME.textMuted} dashed fill="none" />
          <Lines x={GW / 2} y={TOP_H / 2} lines={zh ? ["電腦來寫？"] : ["Let the computer", "write them?"]} size={36} weight={700} color={THEME.textSecondary} />
        </Appear>
        <Appear at={t.gen}>
          <Generator x={0} y={0} w={GW} h={TOP_H} name={zh ? "產生器" : "generator"} ty={42} />
        </Appear>
        {[
          { t: t.insn, name: zh ? "指令" : "instruction" },
          { t: t.reg, name: zh ? "暫存器" : "register" },
          { t: t.val, name: zh ? "數值" : "value" },
        ].map((c, i) => (
          <Appear key={c.name} at={c.t}>
            <Box x={28} y={80 + i * 70} w={GW - 56} h={58} color={THEME.cyan} />
            <T x={48} y={109 + i * 70} size={29} weight={700}>{c.name}</T>
            <T x={GW - 48} y={109 + i * 70} size={26} color={THEME.cyan} anchor="end">{zh ? "隨機" : "random"}</T>
          </Appear>
        ))}

        {/* the program */}
        <Appear at={0} until={t.legal}>
          <Box x={FX} y={0} w={FW} h={TOP_H} color={THEME.textMuted} dashed fill="none" />
          <T x={FX + FW / 2} y={TOP_H / 2} size={36} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "測試程式" : "test programs"}</T>
        </Appear>
        <Arrow points={[[GW + 10, TOP_H / 2], [FX - 8, TOP_H / 2]]} width={4} />
        <Appear at={t.legal}>
          <File x={FX} y={0} w={FW} h={TOP_H}>
            <T x={FX + 26} y={42} size={32} weight={700}>{zh ? "隨機程式" : "random program"}</T>
          </File>
          {PROGRAM.map((l, i) => (
            <Appear key={l} at={t.legal + 0.2 + i * 0.25}>
              <T x={FX + 26} y={96 + i * 42} size={29} mono color={THEME.textSecondary}>{l}</T>
            </Appear>
          ))}
        </Appear>
        <Appear at={t.none}>
          <line x1={FX + 16} x2={FX + FW - 16} y1={250} y2={250} stroke={THEME.amber} strokeWidth={2} strokeDasharray="8 7" />
          <T x={FX + FW / 2} y={274} size={26} weight={700} color={THEME.amber} anchor="middle">{zh ? "裡面沒有正確答案" : "no expected answers"}</T>
        </Appear>

        {/* the RTL and the reference model */}
        <g opacity={run}>
          <Arrow points={[[FX + FW + 10, 130], [930, 130], [930, 65], [984, 65]]} width={4} />
          <Arrow points={[[FX + FW + 10, 170], [930, 170], [930, 235], [984, 235]]} width={4} />
          <Model x={990} y={0} w={360} h={130} name="CVA6 RTL" rtl />
          <Model x={990} y={170} w={360} h={130} name="Spike" sub={must > 0 ? (zh ? "參考模型：一定要有" : "reference model: a must") : undefined} />
        </g>
        <Appear at={t.must}>
          <rect x={990} y={170} width={360} height={130} rx={12} fill="none" stroke={THEME.amber} strokeWidth={5} />
        </Appear>
        <g opacity={cmp}>
          <Arrow points={[[1364, 65], [1430, 65], [1430, 130], [1486, 130]]} width={4} />
          <Arrow points={[[1364, 235], [1430, 235], [1430, 170], [1486, 170]]} width={4} />
          <circle cx={1610} cy={150} r={118} fill={THEME.bgCardSolid} stroke={THEME.emerald} strokeWidth={4} />
          <Lines x={1610} y={150} lines={zh ? ["逐條比對"] : ["compare", "each", "instruction"]} size={zh ? 38 : 32} weight={700} />
        </g>
      </g>

      {/* what the generator is aimed at */}
      <Appear at={t.aimed + 0.35}>
        <Arrow points={[[dx(2) + DW / 2 + 2, 340], [GW / 2, 340], [GW / 2, TOP_H + 6]]} color={THEME.cobalt} width={4} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <line x1={i === 0 ? GW / 2 : dx(i) + DW / 2} x2={i === 0 ? GW / 2 : dx(i) + DW / 2} y1={338} y2={DY} stroke={THEME.cobalt} strokeWidth={4} />
            <Box x={dx(i)} y={DY} w={DW} h={DH} color={THEME.cobalt} dashed fill="none" />
            <Appear at={[t.values, t.dep, t.mix][i]}>
              <Box x={dx(i)} y={DY} w={DW} h={DH} color={THEME.cobalt} />
            </Appear>
          </g>
        ))}
        <T x={GW / 2 + 24} y={322} size={26} weight={700} color={THEME.textSecondary}>{zh ? "刻意挑容易出錯的" : "aimed at trouble"}</T>
      </Appear>
      <Appear at={t.values}>
        <T x={dx(0) + 28} y={DY + 42} size={34} weight={700}>{zh ? "容易出錯的數值" : "Values that cause trouble"}</T>
      </Appear>
      {vals.map((v, i) => (
        <Appear key={v.name} at={v.t}>
          <T x={dx(0) + 28} y={DY + 108 + i * 66} size={32} weight={700}>{v.name}</T>
          <T x={dx(0) + DW - 28} y={DY + 108 + i * 66} size={32} mono color={THEME.textSecondary} anchor="end">{v.hex}</T>
        </Appear>
      ))}
      <Appear at={t.dep}>
        <T x={dx(1) + 28} y={DY + 42} size={34} weight={700}>{zh ? "下一條馬上用到結果" : "Use the result right away"}</T>
      </Appear>
      <Appear at={t.loop}>
        {(["ld", "add"] as const).map((insn, i) => (
          <g key={insn}>
            <rect x={dx(1) + 28} y={DY + 90 + i * 146} width={DW - 56} height={88} rx={10} fill={INSN[insn]} fillOpacity={0.2} stroke={INSN[insn]} strokeWidth={2.5} />
            <T x={dx(1) + 56} y={DY + 134 + i * 146} size={38} weight={700} color={INSN[insn]} mono>{insn}</T>
            <T x={dx(1) + 180} y={DY + 134 + i * 146} size={38} mono>
              {i === 0 ? <><tspan fill={INSN.ld} fontWeight={700}>a5</tspan>,0(a4)</> : <>a0,a0,<tspan fill={INSN.ld} fontWeight={700}>a5</tspan></>}
            </T>
          </g>
        ))}
        <Arrow points={[[dx(1) + 203, DY + 160], [dx(1) + 203, DY + 207], [dx(1) + 341, DY + 207], [dx(1) + 341, DY + 254]]} color={INSN.ld} width={5} />
        <T x={dx(1) + 372} y={DY + 207} size={28} weight={700} color={INSN.ld}>{zh ? "馬上用到" : "right away"}</T>
      </Appear>
      <Appear at={t.mix}>
        <T x={dx(2) + 28} y={DY + 42} size={34} weight={700}>{zh ? "再穿插" : "Mixed in"}</T>
      </Appear>
      {[
        { t: t.mix + 0.3, name: zh ? "例外" : "exceptions", pic: <T x={dx(2) + 66} y={DY + 118} size={52} weight={700} color={THEME.amber} anchor="middle">!</T> },
        { t: t.mode, name: zh ? "模式切換" : "mode changes", pic: <T x={dx(2) + DW - 28} y={DY + 206} size={28} weight={700} mono color={THEME.textSecondary} anchor="end">M ⇄ S ⇄ U</T> },
        { t: t.irq, name: zh ? "中斷" : "interrupts", pic: <Flash x={dx(2) + 66} y={DY + 294} scale={0.8} /> },
      ].map((m, i) => (
        <Appear key={m.name} at={m.t}>
          {m.pic}
          {i === 1 ? <Lines x={dx(2) + 66} y={DY + 206} lines={["⇄"]} size={44} weight={700} color={THEME.amber} /> : null}
          <T x={dx(2) + 118} y={DY + 118 + i * 88} size={34} weight={700}>{m.name}</T>
        </Appear>
      ))}
      <Appear at={t.legal}>
        <Source>{zh ? "隨機程式的內容是示意；最大、最小：64 位元有號數" : "The random program is only an illustration; largest and smallest: signed 64-bit numbers"}</Source>
      </Appear>
    </Stage>
  );
};
