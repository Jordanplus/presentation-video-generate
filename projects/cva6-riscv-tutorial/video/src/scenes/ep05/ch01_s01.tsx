import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { AndGate } from "../ep01/ch01_s03";
import { ClockWave } from "../ep01/ch06_s01";
import { HIT } from "../ep02/ch01_s03";
import { Inverter, Nand, Or } from "./ch02_s01";

const CW = 340;
const cx = (i: number) => i * (CW + 27);
const CH = 176;
const PIC = 62; // top of the 100 high picture in a card

/* core/load_unit.sv, 672-676: the last multiplexer before a load's result */
const RTL = [
  "  // result mux",
  "  always_comb begin",
  "    unique case (ldbuf_rdata.operation)",
  "      ariane_pkg::LW, ariane_pkg::LWU, ariane_pkg::HLV_W, ariane_pkg::HLV_WU, ariane_pkg::HLVX_WU:",
  "      result_o = {{CVA6Cfg.XLEN - 32{rdata_sign_bit}}, endian_data[31:0]};",
];

/* The path: register A, the logic, register B; C comes between them. As on the last card of episode 4, larger. */
const PY = 262;
const PH = 180;
const AX = 40;
const BX = W - 40;
const CX = W / 2;
const REG = 26;
const Reg: React.FC<{ x: number; color?: string }> = ({ x, color = THEME.cobalt }) => <rect x={x - REG / 2} y={PY - 14} width={REG} height={PH + 28} rx={5} fill={color} />;
export const Piece: React.FC<{ x1: number; x2: number }> = ({ x1, x2 }) => (
  <rect x={x1} y={PY} width={x2 - x1} height={PH} rx={12} fill={INSN.ld} fillOpacity={0.16} stroke={INSN.ld} strokeWidth={3} />
);

/** A row of gates, each feeding the next. */
export const Gates: React.FC = () => {
  const y = PY + PH / 2;
  const kinds = [Nand, Inverter, Or, Nand, Or, Nand, Inverter, Or];
  const slot = (i: number) => (i < 4 ? 112 + i * 196 : CX + 72 + (i - 4) * 196);
  const width = (i: number) => (kinds[i] === Nand ? 114 : kinds[i] === Or ? 104 : 86);
  return (
    <g>
      {kinds.map((G, i) => {
        const x = slot(i);
        const two = G !== Inverter;
        const into = G === Or ? x + 9 : x;
        const next = i < 7 ? slot(i + 1) : BX - REG / 2;
        const drop = i < 7 && kinds[i + 1] !== Inverter ? 20 : 0;
        const end = i < 7 && kinds[i + 1] === Or ? next + 9 : next;
        const mid = x + width(i) + 22;
        return (
          <g key={i}>
            {i === 0 ? <path d={`M${AX + REG / 2},${y - 20} H${into}`} stroke={THEME.textSecondary} strokeWidth={3} /> : null}
            {two ? <path d={`M${into - 30},${y + 20} H${into} M${into - 30},${y + 20} V${y + 66}`} fill="none" stroke={THEME.textSecondary} strokeWidth={3} /> : null}
            <path d={`M${x + width(i)},${y} H${mid} V${y - drop} H${end}`} fill="none" stroke={THEME.textSecondary} strokeWidth={3} />
            <G x={x} y={y} />
          </g>
        );
      })}
    </g>
  );
};

const Unit: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode }> = ({ x, y, w, h, children }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={7} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
    <T x={x + w / 2} y={y + h / 2} size={24} weight={600} anchor="middle">{children}</T>
  </g>
);

export const Ch01S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const stops = [at("ld 怎麼走過", "how a load moves"), at("怎麼查 cache", "looks up its data"), at("請求怎麼走出", "sends its request"), at("又怎麼驗證", "how we verify"), at("這一集，我們", "In this episode")];
  const lit = stops.map(useAppear);
  const pos = stops.slice(1).reduce((p, s) => p + interpolate(sec, [s - 0.25, s + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0);
  const t = {
    only: at("但 RTL 只是", "But RTL is only"),
    not: at("還不是電路", "not a circuit"),
    gates: at("把它變成邏輯閘", "turn it into logic gates"),
    fast: at("看它能跑多快", "see how fast"),
    ask: at("先給你一個問題", "First, a question"),
    tool: at("假設分析工具", "Suppose an analysis"),
    path: at("load 交回結果的那段", "the path that returns"),
    slow: at("拖慢了時脈", "holding back the clock"),
    add: at("中間加一級暫存器", "add a register in the middle"),
    split: at("切成兩段", "split it in two"),
    faster: at("程式會變快", "Does the program get faster"),
    slower: at("還是變慢", "or slower"),
    pick: at("先選一個答案", "Pick an answer"),
    check: at("後面用實測", "We'll check it"),
  };
  const said = [useAppear(t.path), useAppear(t.slow)];
  const names = zh ? ["Pipeline", "cache、虛擬記憶體與權限", "SoC 與 Linux", "驗證", "從 RTL 到邏輯閘"] : ["Pipeline", "Caches, virtual memory, and protection", "SoC and Linux", "Verification", "RTL to gates"];
  const two = zh ? ["cache、虛擬記憶體", "與權限"] : ["Caches, virtual", "memory, and protection"]; // the title of episode 2, clear of the ld
  const pics = [
    [0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={54 + i * 39} y={PIC + 14} width={32} height={70} rx={6} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />),
    Array.from({ length: 12 }, (_, i) => <rect key={i} x={cx(1) + 82 + (i % 4) * 44} y={PIC + 16 + Math.floor(i / 4) * 25} width={44} height={25} fill={HIT} fillOpacity={0.3} stroke={HIT} strokeWidth={2} />),
    <g key="s">
      <Unit x={cx(2) + 110} y={PIC} w={120} h={36}>{zh ? "核心" : "core"}</Unit>
      <path d={`M${cx(2) + 170},${PIC + 36} V${PIC + 50} M${cx(2) + 96},${PIC + 50} V${PIC + 64} M${cx(2) + 244},${PIC + 50} V${PIC + 64}`} stroke={THEME.textSecondary} strokeWidth={3} />
      <rect x={cx(2) + 24} y={PIC + 47} width={CW - 48} height={7} rx={3} fill={THEME.textSecondary} />
      <Unit x={cx(2) + 34} y={PIC + 64} w={124} h={36}>{zh ? "記憶體" : "memory"}</Unit>
      <Unit x={cx(2) + 182} y={PIC + 64} w={124} h={36}>{zh ? "周邊" : "devices"}</Unit>
    </g>,
    <g key="v">
      <Unit x={cx(3) + 24} y={PIC + 20} w={106} h={58}>RTL</Unit>
      <T x={cx(3) + 170} y={PIC + 49} size={42} weight={700} anchor="middle">=?</T>
      <Unit x={cx(3) + 210} y={PIC + 20} w={106} h={58}>{zh ? "規格" : "spec"}</Unit>
    </g>,
    <g key="g" transform="translate(0 -7)">
      <Unit x={cx(4) + 24} y={PIC + 20} w={86} h={58}>RTL</Unit>
      <Arrow points={[[cx(4) + 116, PIC + 49], [cx(4) + 162, PIC + 49]]} />
      <AndGate x={cx(4) + 196} y={PIC + 7} />
    </g>,
  ];

  return (
    <Stage scene={scene}>
      {/* where the series is */}
      {names.map((n, i) => (
        <g key={n} opacity={0.35 + 0.65 * lit[i]}>
          <Box x={cx(i)} y={0} w={CW} h={CH} color={i === 4 && lit[4] > 0 ? THEME.textPrimary : THEME.borderGlow} strokeWidth={i === 4 ? 2 + 2 * lit[4] : 2} />
          <circle cx={cx(i) + 32} cy={30} r={19} fill={THEME.bgDeep} stroke={lit[i] > 0 ? INSN.ld : THEME.textMuted} strokeWidth={3} />
          <T x={cx(i) + 32} y={30} size={24} weight={700} anchor="middle">{i + 1}</T>
          {i === 1 ? two.map((l, k) => <T key={l} x={cx(i) + 62} y={[28, 57][k]} size={22} weight={700}>{l}</T>) : <T x={cx(i) + 62} y={30} size={26} weight={700}>{n}</T>}
          {pics[i]}
        </g>
      ))}
      <InsnCell x={cx(pos) + CW - 70} y={12} w={58} h={36} insn="ld" size={24} />
      <Appear at={stops[4]}>
        <rect x={cx(4) + CW / 2 - 90} y={CH - 20} width={180} height={40} rx={20} fill={THEME.textPrimary} />
        <T x={cx(4) + CW / 2} y={CH} size={24} weight={700} color={THEME.bgDeep} anchor="middle">{zh ? "本集" : "this episode"}</T>
      </Appear>

      {/* RTL: text */}
      <Appear at={-1} until={t.gates}>
        <Box x={AX} y={PY - 14} w={W - 2 * AX} h={332} fill="#060A14" color={THEME.textSecondary} dashed />
        <T x={AX + 24} y={PY + 16} size={24} color={THEME.textMuted} mono>core/load_unit.sv:672-676</T>
        {RTL.map((l, i) => <T key={l} x={AX + 24} y={PY + 74 + i * 50} size={27} mono>{l}</T>)}
      </Appear>
      <Appear at={t.only} until={t.gates}>
        <T x={AX} y={PY + 368} size={40} weight={700}>{zh ? "RTL：對硬體的描述" : "RTL: a description of the hardware"}</T>
      </Appear>
      <Appear at={t.not} until={t.gates}>
        <T x={BX} y={PY + 368} size={40} weight={700} color={THEME.amber} anchor="end">{zh ? "還不是電路" : "not a circuit yet"}</T>
      </Appear>

      {/* gates */}
      <Appear at={t.gates + 0.35} until={t.add}>
        <Piece x1={AX + REG / 2 + 10} x2={BX - REG / 2 - 10} />
      </Appear>
      <Appear at={t.add}>
        <Piece x1={AX + REG / 2 + 10} x2={CX - REG / 2 - 10} />
        <Piece x1={CX + REG / 2 + 10} x2={BX - REG / 2 - 10} />
      </Appear>
      <Appear at={t.gates + 0.35}><Gates /></Appear>
      <Appear at={t.fast} until={t.path}>
        <T x={W / 2} y={PY + PH + 60} size={36} weight={700} anchor="middle">{zh ? "邏輯閘：能跑多快？" : "Logic gates: how fast can they run?"}</T>
      </Appear>
      <Appear at={t.path}>
        <Reg x={AX} />
        <Reg x={BX} />
        <T x={AX + REG / 2 + 10} y={PY - 28} size={28} weight={700} color={INSN.ld}>{zh ? "load 交回結果的電路" : "the path that returns a load's result"}</T>
      </Appear>
      <Appear at={t.path} until={t.slow}>
        <T x={AX - REG / 2} y={PY + PH + 46} size={28} weight={700}>{zh ? "暫存器" : "register"}</T>
        <T x={BX + REG / 2} y={PY + PH + 46} size={28} weight={700} anchor="end">{zh ? "暫存器" : "register"}</T>
      </Appear>
      <Appear at={t.slow + 0.35} until={t.add}>
        <ClockWave edges={[AX, BX]} y={PY + PH + 34} h={46} />
        <T x={AX + (BX - AX) / 4} y={PY + PH + 60} size={28} weight={700} anchor="middle">{zh ? "一個週期要走完整段" : "one cycle must cover the whole path"}</T>
      </Appear>
      <Appear at={t.add + 0.35}><Reg x={CX} color={THEME.amber} /></Appear>
      <Appear at={t.add + 0.35}><ClockWave edges={[AX, CX, BX]} y={PY + PH + 34} h={46} /></Appear>
      <Appear at={t.split}>
        <T x={AX + (CX - AX) / 4} y={PY + PH + 60} size={28} weight={700} anchor="middle">{zh ? "一個週期走一段" : "one cycle per half"}</T>
      </Appear>

      {/* the question */}
      <Appear at={t.ask}>
        <Box x={0} y={570} w={W} h={152} color={THEME.textPrimary} strokeWidth={4} />
        <rect x={36} y={550} width={zh ? 220 : 332} height={40} rx={20} fill={THEME.textPrimary} />
        <T x={36 + (zh ? 110 : 166)} y={570} size={24} weight={700} color={THEME.bgDeep} anchor="middle">{zh ? "這一集的問題" : "this episode's question"}</T>
      </Appear>
      <Appear at={t.tool} until={t.add}>
        <T x={40} y={648} size={36} weight={700}>
          {zh ? "假設分析工具說：" : "Suppose an analysis tool says: "}
          <tspan fillOpacity={said[0]}>{zh ? "這段電路太長，" : "this path is too long"}</tspan>
          <tspan fillOpacity={said[1]}>{zh ? "拖慢了時脈" : " and holds back the clock"}</tspan>
        </T>
      </Appear>
      <Appear at={t.add + 0.35}>
        <T x={40} y={634} size={40} weight={700}>{zh ? "多加一級暫存器，程式會⋯" : "One more register: the program gets…"}</T>
      </Appear>
      <Appear at={t.check}>
        <T x={40} y={688} size={28} color={THEME.textSecondary}>{zh ? "答案：第 5 章用實測來對" : "The answer: measured, in chapter 5"}</T>
      </Appear>
      <Appear at={t.faster}>
        <Box x={1010} y={602} w={360} h={92} color={INSN.ld} strokeWidth={3} />
        <T x={1190} y={648} size={42} weight={700} anchor="middle">{zh ? "變快" : "faster"}</T>
      </Appear>
      <Appear at={t.slower}>
        <Box x={1408} y={602} w={360} h={92} color={INSN.ld} strokeWidth={3} />
        <T x={1588} y={648} size={42} weight={700} anchor="middle">{zh ? "變慢" : "slower"}</T>
      </Appear>
      <Appear at={t.gates + 0.35}>
        <Source>{zh ? "電路是示意圖，不是實際的邏輯閘" : "The circuit is a sketch, not the actual gates"}</Source>
      </Appear>
    </Stage>
  );
};
