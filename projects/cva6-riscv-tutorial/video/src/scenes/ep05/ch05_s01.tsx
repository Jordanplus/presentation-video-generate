import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, CodeCard, cueAt, INSN, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Gates, Piece } from "./ch01_s01";

/** The one more register stage of this experiment, the same colour in the whole chapter. */
export const EXTRA = THEME.amber;

/** The registers between two stages, as in episode 1. */
export const Reg: React.FC<{ x: number; y: number; h: number; color?: string }> = ({ x, y, h, color = THEME.cobalt }) => (
  <rect x={x - 7} y={y} width={14} height={h} rx={3} fill={color} />
);

const FILE = "core/load_store_unit.sv:652-660";
const RTL = [
  "shift_reg #(",
  "    .dtype(logic [$bits(ld_valid) + $bits(ld_trans_id) + $bits(ld_result) + $bits(ld_ex) - 1:0]),",
  "    .Depth(CVA6Cfg.NrLoadPipeRegs)",
  ") i_pipe_reg_load (",
  "    .clk_i,",
  "    .rst_ni,",
  "    .d_i({ld_valid, ld_trans_id, ld_result, ld_ex}),",
  "    .d_o({load_valid_o, load_trans_id_o, load_result_o, load_exception_o})",
  ");",
];
const SIZE = 23;
const lineY = (i: number) => 64 + i * SIZE * 1.55;

/* The path of the opening scene, at the same place. */
const PY = 262;
const PH = 180;

/* The load return path with 0 and with 1 stage. */
const RY = [448, 542];
const RH = 80;
const LSU = { x: 330, w: 250 };
const SB = { x: 1010, w: 230 };
const REGX = (LSU.x + LSU.w + SB.x) / 2;
const CX = [1300, 1558]; // this cycle, next cycle
const CW = 250;

const A5: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <rect x={x - 38} y={y - 23} width={76} height={46} rx={23} fill="#0D3A4A" stroke={INSN.ld} strokeWidth={2.5} />
    <T x={x} y={y} size={28} weight={700} color={INSN.ld} mono anchor="middle">
      a5
    </T>
  </g>
);

export const Ch05S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    split: at("切成兩段", "splitting the path"),
    code: at("CVA6 的 RTL 早就", "CVA6's RTL already"),
    leave: at("load 的結果離開", "Before a load result"),
    regs: at("會經過一組暫存器", "it goes through a set of registers"),
    depth: at("級數由一個參數決定", "whose depth is a parameter"),
    zero: at("這個專案設成 0", "This project sets it to 0"),
    pass: at("代表直接通過", "so the result passes straight through"),
    one: at("改成 1", "Set it to 1"),
    held: at("結果就先存起來", "the result is held"),
    next: at("下一個週期才送出去", "and sent out one cycle later"),
    same: at("結果不能變", "That must not change"),
    match: at("1,365 條指令全部一致", "all 1,365 instructions matched"),
    cycles: at("週期數多了多少", "How many cycles does it add"),
    period: at("週期短了多少", "how much shorter does the period get"),
  };
  const go = (from: number, d: number) => interpolate(sec, [from, from + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const start = LSU.x + LSU.w + 48;
  const end = SB.x - 60;
  const depth = useAppear(t.depth);
  const row = [useAppear(t.zero), useAppear(t.one)];
  const token = [start + (end - start) * go(t.pass, 0.8), start + (REGX - start) * go(t.held, 0.7) + (end - REGX) * go(t.next, 0.7)];

  return (
    <Stage scene={scene}>
      {/* the question of the opening scene, drawn as there */}
      <Appear at={-1} until={t.code - 0.4}>
        <T x={W / 2} y={200} size={36} weight={700} color={INSN.ld} anchor="middle">
          {zh ? "load 交回結果的電路" : "the path that returns a load's result"}
        </T>
        <Appear at={-1} until={t.split}><Piece x1={63} x2={W - 63} /></Appear>
        <Appear at={t.split}>
          <Piece x1={63} x2={W / 2 - 23} />
          <Piece x1={W / 2 + 23} x2={W - 63} />
        </Appear>
        <Gates />
        {[40, W - 40].map((x) => (
          <rect key={x} x={x - 13} y={PY - 14} width={26} height={PH + 28} rx={5} fill={THEME.cobalt} />
        ))}
        <Appear at={t.split}>
          <rect x={W / 2 - 13} y={PY - 14} width={26} height={PH + 28} rx={5} fill={EXTRA} />
          <T x={W / 2} y={PY + PH + 56} size={34} weight={700} color={EXTRA} anchor="middle">
            {zh ? "多一級暫存器" : "one more register stage"}
          </T>
        </Appear>
      </Appear>

      <Appear at={t.code}>
        <CodeCard x={0} y={0} w={W} title={FILE} lines={RTL} size={SIZE} />
        <g opacity={depth}>
          <rect x={8} y={lineY(2)} width={W - 16} height={SIZE * 1.55} rx={6} fill={THEME.cobalt} fillOpacity={0.3} stroke={THEME.cobalt} strokeWidth={2} />
          <T x={24} y={lineY(2.5)} size={SIZE} mono>
            {RTL[2]}
          </T>
          <T x={700} y={lineY(2.5)} size={26} weight={700} color="#93C5FD">
            {zh ? "← 級數由這個參數決定" : "← this parameter sets the depth"}
          </T>
        </g>
      </Appear>

      {/* 0 and 1 stage */}
      {RY.map((y, i) => {
        const c = y + RH / 2;
        return (
          <g key={y}>
            <Appear at={t.leave + 0.4 * i}>
              <g opacity={0.45 + 0.55 * row[i]}>
                <Box x={LSU.x} y={y} w={LSU.w} h={RH} color={INSN.ld} />
                <T x={LSU.x + LSU.w / 2} y={c} size={30} weight={700} anchor="middle">
                  Load unit
                </T>
                <Arrow points={[[LSU.x + LSU.w + 4, c], [SB.x - 6, c]]} color={THEME.textSecondary} width={4} />
                <Box x={SB.x} y={y} w={SB.w} h={RH} color={THEME.borderGlow} />
                <T x={SB.x + SB.w / 2} y={c} size={30} weight={700} anchor="middle">
                  Scoreboard
                </T>
              </g>
            </Appear>
            <Appear at={t.regs + 0.4 * i} until={i ? t.one : t.zero}>
              <rect x={REGX - 26} y={y} width={52} height={RH} rx={6} fill={THEME.bgCardSolid} stroke={EXTRA} strokeWidth={2.5} strokeDasharray="7 6" />
              <T x={REGX} y={c} size={32} weight={700} color={EXTRA} anchor="middle">
                ?
              </T>
            </Appear>
            <Appear at={i ? t.one : t.zero}>
              <T x={0} y={c} size={26} weight={700} mono>
                NrLoadPipeRegs
              </T>
              <T x={248} y={c} size={40} weight={700} mono color={i ? EXTRA : THEME.textPrimary}>
                {i}
              </T>
              {i ? <Reg x={REGX} y={y - 2} h={RH + 4} color={EXTRA} /> : null}
              <A5 x={token[i]} y={c} />
            </Appear>
          </g>
        );
      })}

      {/* when the result arrives */}
      <Appear at={t.pass}>
        {[zh ? "這個週期" : "this cycle", zh ? "下一個週期" : "next cycle"].map((l, k) => (
          <T key={l} x={CX[k] + CW / 2} y={RY[0] - 26} size={26} weight={600} color={THEME.textSecondary} anchor="middle">
            {l}
          </T>
        ))}
        {RY.map((y, i) =>
          CX.map((x, k) => <rect key={`${i}${k}`} x={x + 5} y={y} width={CW - 10} height={RH} rx={10} fill={THEME.cobalt} fillOpacity={0.12} stroke={THEME.textMuted} strokeOpacity={0.5} strokeWidth={2} />),
        )}
      </Appear>
      {[t.pass + 0.8, t.next + 0.7].map((s, i) => (
        <Appear key={i} at={s}>
          <rect x={CX[i] + 5} y={RY[i]} width={CW - 10} height={RH} rx={10} fill={INSN.ld} fillOpacity={0.2} stroke={INSN.ld} strokeWidth={2.5} />
          <T x={CX[i] + CW / 2} y={RY[i] + RH / 2} size={28} weight={700} color={INSN.ld} anchor="middle">
            {zh ? "a5 送到" : "a5 arrives"}
          </T>
        </Appear>
      ))}
      <Appear at={t.held + 0.7}>
        <T x={CX[0] + CW / 2} y={RY[1] + RH / 2} size={26} weight={700} color={EXTRA} anchor="middle">
          {zh ? "先存起來" : "held"}
        </T>
      </Appear>

      {/* what stays, what has to be measured */}
      <Appear at={t.same}>
        <Box x={0} y={650} w={zh ? 800 : 830} h={82} color={THEME.textMuted} />
        <T x={24} y={691} size={28} weight={700}>
          {zh ? "程式的結果：不能變" : "Program results: must stay the same"}
        </T>
      </Appear>
      <Appear at={t.match}>
        <rect x={4} y={654} width={(zh ? 800 : 830) - 8} height={74} rx={10} fill={THEME.bgCardSolid} />
        <Box x={0} y={650} w={zh ? 800 : 830} h={82} color={THEME.emerald} strokeWidth={3} />
        <Mark x={48} y={691} ok scale={0.7} />
        <T x={92} y={691} size={28} weight={700}>
          {zh ? "結果不變：1,365 條指令與 Spike 一致" : "Same results: 1,365 instructions match Spike"}
        </T>
      </Appear>
      {([[t.cycles, zh ? "週期數多了多少？" : "How many more cycles?"], [t.period, zh ? "週期短了多少？" : "How much shorter is the period?"]] as Array<[number, string]>).map(([s, l], i) => {
        const x0 = zh ? 840 : 860;
        const w = zh ? (W - x0 - 20) / 2 : i ? 508 : 420; // the second question is longer in English
        const x = i ? W - w : x0;
        return (
          <Appear key={l} at={s}>
            <Box x={x} y={650} w={w} h={82} color={THEME.textPrimary} strokeWidth={4} />
            <T x={x + w / 2} y={691} size={zh ? 36 : 28} weight={700} anchor="middle">
              {l}
            </T>
          </Appear>
        );
      })}
      <Appear at={t.match}>
        <Source>{zh ? "比對：第 1 集的示範程式，參數改成 1 的 RTL 模擬" : "Comparison: the demo program from Episode 1, RTL simulation with the parameter set to 1"}</Source>
      </Appear>
    </Stage>
  );
};
