import React from "react";
import { Appear, Arrow, Box, cueAt, EmptyCell, INSN, InsnCell, Source, Stage, T, useAppear, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/** Combinational logic. */
export const Cloud: React.FC<{ x: number; y: number; w: number; h: number; color?: string }> = ({ x, y, w, h, color = THEME.textSecondary }) => {
  const p = (a: number, b: number) => `${x + a * w},${y + b * h}`;
  return (
    <path
      d={`M${p(0.18, 1)} C${p(-0.03, 1)} ${p(-0.03, 0.5)} ${p(0.12, 0.45)} C${p(0.09, 0.1)} ${p(0.32, -0.04)} ${p(0.42, 0.12)} C${p(0.5, -0.06)} ${p(0.74, -0.04)} ${p(0.77, 0.18)} C${p(0.96, 0.13)} ${p(1.02, 0.45)} ${p(0.93, 0.56)} C${p(1.03, 0.78)} ${p(0.95, 1)} ${p(0.82, 1)} Z`}
      fill="#16213A"
      stroke={color}
      strokeWidth={2.5}
    />
  );
};

/** A block of text, centred on y. */
export const Lines: React.FC<{
  x: number;
  y: number;
  lines: string[];
  size?: number;
  color?: string;
  weight?: number;
  anchor?: "start" | "middle" | "end";
}> = ({ x, y, lines, size = 26, color, weight = 600, anchor = "middle" }) => (
  <>
    {lines.map((l, i) => (
      <T key={l} x={x} y={y + (i - (lines.length - 1) / 2) * size * 1.35} size={size} weight={weight} color={color} anchor={anchor}>
        {l}
      </T>
    ))}
  </>
);

/** An instruction that is not one of the four of the loop. */
export const OtherCell: React.FC<{ x: number; y: number; w: number; h: number; label: string; size?: number; color?: string }> = ({
  x, y, w, h, label, size = 30, color = THEME.textSecondary,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={10} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={2.5} />
    <T x={x + w / 2} y={y + h / 2} size={size} weight={700} color={color} mono anchor="middle">
      {label}
    </T>
  </g>
);

/** Clock wave over the given rising edges. */
export const ClockWave: React.FC<{ edges: number[]; y: number; h: number }> = ({ edges, y, h }) => {
  const pts = [`${edges[0] - 16},${y + h}`];
  edges.forEach((e, i) => {
    const next = edges[i + 1];
    pts.push(`${e},${y + h}`, `${e},${y}`);
    if (next === undefined) pts.push(`${e + 16},${y}`);
    else pts.push(`${(e + next) / 2},${y}`, `${(e + next) / 2},${y + h}`);
  });
  return (
    <g>
      <polyline points={pts.join(" ")} fill="none" stroke={THEME.textMuted} strokeWidth={3} strokeLinejoin="round" />
      {edges.map((e) => (
        <polygon key={e} points={`${e},${y + 6} ${e - 8},${y + 22} ${e + 8},${y + 22}`} fill={THEME.textPrimary} />
      ))}
    </g>
  );
};

const Tag: React.FC<{ x: number; y: number; w: number; children: string }> = ({ x, y, w, children }) => (
  <g>
    <rect x={x} y={y - 21} width={w} height={42} rx={21} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.cobalt} strokeWidth={2} />
    <T x={x + w / 2} y={y} size={24} weight={700} anchor="middle">
      {children}
    </T>
  </g>
);

const TOP = 36;
const ALU = { x: 316, y: 92, w: 830, h: 320 };
const BR = { x: 316, y: 440, w: 1124, h: 262 };
const WIRE = 248;

export const Ch06S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    alu: at("先看最快的 ALU", "Let's start with the fastest"),
    comb: at("純粹的組合邏輯", "purely combinational"),
    inputs: at("輸入送進去", "inputs go in"),
    result: at("同一個週期就有結果", "the result comes out"),
    next: at("相依的下一條不用多等", "so a dependent instruction"),
    branch: at("Branch unit 也是", "The branch unit also"),
    compare: at("ALU 的比較結果", "the ALU's comparison"),
    guess: at("前端當初猜的方向", "the front end's guess"),
    differ: at("不一樣", "if they disagree"),
    wrong: at("就發出猜錯的訊號", "it signals a misprediction"),
    loop: at("迴圈裡的 add 和 addi", "In our loop"),
    both: at("bne 則是兩個都用到", "bne uses both"),
    one: at("整顆核心只有一個 ALU", "There's only one ALU"),
    rate: at("每個週期最多發出", "at one instruction per cycle"),
  };
  const alu = useAppear(t.alu);
  const branch = useAppear(t.branch);
  const does: Array<[string, number]> = [
    [zh ? "加減" : "add, sub", at("加減", "addition")],
    [zh ? "移位" : "shift", at("移位", "shifts")],
    [zh ? "邏輯" : "logic", at("邏輯運算", "logic")],
    [zh ? "比較" : "compare", at("比較大小", "comparisons")],
  ];
  const cap = (x: number, y: number, insn: Insn) => <InsnCell x={x} y={y} w={104} h={46} insn={insn} size={26} />;

  return (
    <Stage scene={scene}>
      {/* issue */}
      <Box x={0} y={TOP} w={220} h={376} color={THEME.borderGlow} />
      <T x={110} y={TOP + 34} size={32} weight={700} anchor="middle">Issue</T>
      <Appear at={-1} until={t.alu}>
        <EmptyCell x={18} y={150} w={184} h={110} label={zh ? "單元在忙" : "unit busy"} />
      </Appear>
      <Appear at={t.alu}>
        {(["ld", "add", "addi", "bne"] as const).map((insn, i) => (
          <InsnCell key={insn} x={40} y={104 + i * 56} w={140} h={48} insn={insn} size={28} />
        ))}
      </Appear>
      <Appear at={t.rate}>
        <Lines x={110} y={370} lines={zh ? ["每週期最多", "發出 1 條"] : ["at most 1", "per cycle"]} size={26} weight={700} />
      </Appear>
      <Arrow points={[[224, WIRE], [286, WIRE]]} />

      {/* execute */}
      <Box x={290} y={TOP} w={1518} h={688} color={THEME.borderGlow} fill="#0B1222" />
      <T x={318} y={TOP + 29} size={32} weight={700}>Execute</T>
      {(
        [
          [92, 320, zh ? ["乘法器", "除法器"] : ["Multiplier", "Divider"]],
          [440, 262, ["LSU"]],
        ] as Array<[number, number, string[]]>
      ).map(([y, h, lines]) => (
        <g key={y} opacity={0.45}>
          <Box x={1480} y={y} w={304} h={h} color={THEME.textMuted} />
          <Lines x={1632} y={y + h / 2} lines={lines} size={36} weight={700} />
        </g>
      ))}

      {/* ALU */}
      <Box {...ALU} color={THEME.textMuted} />
      <g opacity={alu}><Box {...ALU} color={THEME.cobalt} strokeWidth={3.5} /></g>
      <Appear at={t.one}>
        <rect x={ALU.x} y={ALU.y} width={ALU.w} height={ALU.h} rx={12} fill="none" stroke={THEME.textPrimary} strokeWidth={5} />
        <T x={ALU.x + ALU.w} y={TOP + 29} size={28} weight={700} anchor="end">
          {zh ? "只有 1 個 ALU（NrALUs = 1）" : "only one ALU (NrALUs = 1)"}
        </T>
      </Appear>
      <T x={344} y={128} size={40} weight={700}>ALU</T>
      <g opacity={0.35 + 0.65 * alu}>
        <Cloud x={520} y={172} w={420} h={152} />
      </g>
      {does.map(([l, s], i) => (
        <Appear key={l} at={s}>
          <T x={i % 2 ? 806 : 652} y={i < 2 ? 228 : 284} size={26} weight={600} anchor="middle">{l}</T>
        </Appear>
      ))}
      <Appear at={t.comb}><Tag x={450} y={128} w={zh ? 140 : 210}>{zh ? "組合邏輯" : "combinational"}</Tag></Appear>
      <Appear at={t.inputs}>
        <T x={388} y={220} size={34} weight={700} mono anchor="middle">a</T>
        <T x={388} y={290} size={34} weight={700} mono anchor="middle">b</T>
        <Arrow points={[[414, 220], [560, 220]]} color={THEME.textPrimary} />
        <Arrow points={[[414, 290], [522, 290]]} color={THEME.textPrimary} />
      </Appear>
      <Appear at={t.result}>
        <Arrow points={[[944, WIRE], [1016, WIRE]]} color={THEME.textPrimary} />
        <T x={1070} y={WIRE} size={30} weight={700} anchor="middle">{zh ? "結果" : "result"}</T>
        <ClockWave edges={[388, 1112]} y={350} h={42} />
        <T x={569} y={375} size={26} weight={700} anchor="middle">{zh ? "1 個週期" : "1 cycle"}</T>
      </Appear>
      <Appear at={t.next}>
        <Arrow points={[[1124, WIRE], [1190, WIRE]]} color={THEME.textPrimary} />
        <Box x={1194} y={178} w={246} h={140} color={THEME.textSecondary} dashed />
        <Lines x={1317} y={WIRE} lines={zh ? ["相依的下一條", "不用多等"] : ["a dependent", "instruction:", "no extra wait"]} size={26} />
      </Appear>

      {/* branch unit */}
      <Box {...BR} color={THEME.textMuted} />
      <g opacity={branch}><Box {...BR} color={THEME.cobalt} strokeWidth={3.5} /></g>
      <T x={344} y={476} size={40} weight={700}>Branch unit</T>
      <Appear at={t.branch}><Tag x={590} y={476} w={zh ? 140 : 130}>{zh ? "1 個週期" : "1 cycle"}</Tag></Appear>
      <Box x={0} y={BR.y} w={220} h={BR.h} color={THEME.borderGlow} />
      <T x={110} y={476} size={32} weight={700} anchor="middle">{zh ? "前端" : "Front end"}</T>
      <Appear at={t.compare}>
        <Arrow points={[[800, 416], [800, 512]]} color={THEME.textPrimary} />
        <Box x={356} y={516} w={490} h={54} color={INSN.bne} />
        <T x={380} y={543} size={26} weight={600}>{zh ? "ALU 的比較結果" : "ALU comparison"}</T>
        <T x={822} y={543} size={28} weight={700} mono color={INSN.bne} anchor="end">a4 ≠ a1 ?</T>
      </Appear>
      <Appear at={t.guess}>
        <Lines x={110} y={564} lines={zh ? ["猜會跳", "或不跳"] : ["guessed taken", "or not taken"]} size={24} color={THEME.textSecondary} />
        <Arrow points={[[224, 611], [352, 611]]} color={INSN.bne} />
        <Box x={356} y={584} w={490} h={54} color={INSN.bne} />
        <T x={380} y={611} size={26} weight={600}>{zh ? "前端當初的猜測" : "the front end's guess"}</T>
        <Arrow points={[[850, 543], [900, 543], [900, 562], [946, 562]]} color={INSN.bne} />
        <Arrow points={[[850, 611], [900, 611], [900, 592], [946, 592]]} color={INSN.bne} />
        <Box x={950} y={540} w={190} h={74} color={THEME.textPrimary} />
        <T x={1045} y={577} size={28} weight={700} anchor="middle">{zh ? "一樣嗎？" : "same?"}</T>
      </Appear>
      <Appear at={t.differ}>
        <T x={1164} y={577} size={28} weight={700} color={THEME.red}>{zh ? "不一樣：猜錯了" : "no: mispredicted"}</T>
      </Appear>
      <Appear at={t.wrong}>
        <Arrow points={[[1045, 618], [1045, 672], [224, 672]]} color={THEME.red} width={4} />
        <T x={110} y={672} size={28} weight={700} color={THEME.red} anchor="middle">{zh ? "猜錯了" : "mispredict"}</T>
      </Appear>

      {/* who uses what */}
      <Appear at={t.loop}>
        {cap(794, 105, "add")}
        {cap(908, 105, "addi")}
      </Appear>
      <Appear at={t.both}>
        {cap(1022, 105, "bne")}
        {cap(1316, 453, "bne")}
      </Appear>
      <Source>RTL: ex_stage.sv:329, 354; branch_unit.sv:100</Source>
    </Stage>
  );
};
