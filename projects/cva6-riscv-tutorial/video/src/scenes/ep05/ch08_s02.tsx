import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { AndGate } from "../ep01/ch01_s03";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { MISS } from "../ep02/ch01_s03";
import { LineCells } from "../ep02/ch02_s01";
import { PathBar } from "./ch07_s04";

/* The road map of episode 1 (ch01_s03), now with what each episode found. */
const CW = 340;
const GAP = 27;
const x = (i: number) => i * (CW + GAP);
const mid = (i: number) => x(i) + CW / 2;
const LINE = 128;
const CARD = 184;
const BAND = 636;

export const Ch08S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    one: at("第 1 集", "In Episode 1"),
    stages: at("它走過 6 級", "six pipeline stages"),
    moved: at("把 add 往後挪", "moving the add"),
    cycles: at("一圈從 5 個週期", "took each iteration"),
    two: at("第 2 集", "In Episode 2"),
    line: at("每 8 圈換一條", "a new cache line every"),
    extra: at("多花 15 個", "cost 15 extra"),
    checks: at("也認識了 TLB", "we met the TLB"),
    three: at("第 3 集", "In Episode 3"),
    axi: at("經過 AXI", "went out over AXI"),
    beats: at("用 4 個 beat", "in 4 beats"),
    four: at("第 4 集", "In Episode 4"),
    compared: at("它和參考模型", "we compared the run"),
    match: at("1,365 條全部", "all 1,365"),
    five: at("這一集", "In this episode"),
    slow: at("它交回結果", "its return path"),
    cut: at("硬把它切開", "cutting it in two"),
    slower: at("程式反而變慢", "made the program slower"),
    all: at("同一條指令", "We've followed one"),
    from: at("從 C 程式", "from C code"),
    gates: at("一路追到邏輯閘", "down to logic gates"),
  };
  const starts = [t.one, t.two, t.three, t.four, t.five];
  const lit = starts.map((s) => useAppear(s));
  const ease = (a: number) => interpolate(sec, [a, a + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  // The cards use the whole height until the last sentence needs the bottom.
  const tall = 1 - ease(t.all - 0.4);
  const pos = starts.slice(1).reduce((a, s) => a + ease(s), 0);
  const cx = mid(0) + (mid(1) - mid(0)) * pos;
  const CH = 436 + 114 * tall;
  const PIC = CARD + 104 + 34 * tall; // top of the picture
  const NUM = CARD + 254 + 72 * tall; // the figure
  const SUB = CARD + 336 + 96 * tall; // and what it means
  const titles = zh
    ? [["Pipeline"], ["cache、虛擬記憶體", "與權限"], ["SoC 與 Linux"], ["驗證"], ["從 RTL 到邏輯閘"]]
    : [["Pipeline"], ["Caches, virtual", "memory, and protection"], ["SoC and Linux"], ["Verification"], ["RTL to gates"]];
  const figure = (i: number, on: number, text: string, sub: string[], subOn: number, color: string = THEME.textPrimary, size = 56) => (
    <>
      <Appear at={on}>
        <T x={mid(i)} y={NUM} size={size} weight={700} color={color} anchor="middle">
          {text}
        </T>
      </Appear>
      <Appear at={subOn}>
        <Lines x={mid(i)} y={SUB} lines={sub} size={zh ? 27 : 25} color={THEME.textSecondary} />
      </Appear>
    </>
  );
  const plate = (px: number, y: number, w: number, label: string, color: string = THEME.textPrimary) => (
    <g>
      <rect x={px} y={y} width={w} height={56} rx={8} fill={THEME.cobalt} fillOpacity={0.28} stroke={color} strokeWidth={2.5} />
      <T x={px + w / 2} y={y + 28} size={26} weight={700} color={color} anchor="middle">
        {label}
      </T>
    </g>
  );

  return (
    <Stage scene={scene}>
      <line x1={mid(0)} x2={mid(4)} y1={LINE} y2={LINE} stroke={THEME.textMuted} strokeWidth={6} strokeOpacity={0.45} />
      <line x1={mid(0)} x2={cx} y1={LINE} y2={LINE} stroke={INSN.ld} strokeWidth={6} />
      {starts.map((_, i) => (
        <circle key={i} cx={mid(i)} cy={LINE} r={28} fill={THEME.bgDeep} />
      ))}
      {starts.map((_, i) => (
        <g key={i} opacity={0.4 + 0.6 * lit[i]}>
          <line x1={mid(i)} x2={mid(i)} y1={LINE + 28} y2={CARD} stroke={THEME.textMuted} strokeWidth={3} />
          <circle cx={mid(i)} cy={LINE} r={28} fill={THEME.bgDeep} stroke={lit[i] > 0 ? INSN.ld : THEME.textMuted} strokeWidth={4} />
          <T x={mid(i)} y={LINE} size={32} weight={700} anchor="middle">
            {String(i + 1)}
          </T>
          <Box x={x(i)} y={CARD} w={CW} h={CH} color={lit[i] > 0 ? THEME.borderGlow : THEME.textMuted} strokeWidth={2.5} />
          <Lines x={mid(i)} y={CARD + 50} lines={titles[i]} size={i === 1 && !zh ? 26 : 30} weight={700} />
        </g>
      ))}
      <Appear at={t.all}>
        {starts.map((_, i) => (
          <rect key={i} x={x(i)} y={CARD} width={CW} height={CH} rx={12} fill="none" stroke={INSN.ld} strokeWidth={5} />
        ))}
      </Appear>

      {/* the load, from stop to stop */}
      <rect x={cx - 130} y={14} width={260} height={62} rx={31} fill="#0F2A3A" stroke={INSN.ld} strokeWidth={2.5} />
      <T x={cx} y={45} size={30} weight={700} color={INSN.ld} mono anchor="middle">
        ld a5,0(a4)
      </T>

      {/* 1: six stages, 5 to 4 */}
      <Appear at={t.stages}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x={x(0) + 26 + i * 49} y={PIC + 6} width={36} height={64} rx={6} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
            <T x={x(0) + 44 + i * 49} y={PIC + 38} size={24} mono anchor="middle">
              {String(i + 1)}
            </T>
            {i < 5 ? <rect x={x(0) + 26 + i * 49 + 40} y={PIC + 6} width={5} height={64} rx={2} fill={THEME.cobalt} /> : null}
          </g>
        ))}
      </Appear>
      {figure(0, t.cycles, "5 → 4", zh ? ["一圈的週期數，", "add 往後挪一條之後"] : ["cycles per iteration,", "add moved one slot"], t.cycles + 0.4)}

      {/* 2: a line of eight, 15 more cycles */}
      <Appear at={t.line}>
        <LineCells x={x(1) + 26} y={PIC + 10} cw={36} h={56} first={1} size={24} />
      </Appear>
      {figure(1, t.extra, "+15", zh ? ["週期，第一次讀陣列時", "每 8 圈一次"] : ["cycles every 8 iterations,", "first pass"], t.extra + 0.4, MISS)}
      <Appear at={t.checks}>
        {["TLB", "PMP"].map((s, k) => (
          <g key={s}>
            <rect x={x(1) + 60 + k * 116} y={SUB + 44 + 8 * tall} width={104} height={40} rx={20} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.cobalt} strokeWidth={2.5} />
            <T x={x(1) + 112 + k * 116} y={SUB + 64 + 8 * tall} size={24} weight={700} anchor="middle">
              {s}
            </T>
          </g>
        ))}
      </Appear>

      {/* 3: one request, four beats */}
      <Appear at={t.axi}>
        <T x={mid(2)} y={PIC - 8} size={24} weight={700} color={THEME.textSecondary} anchor="middle">
          AXI
        </T>
        <Arrow points={[[x(2) + 26, PIC + 14], [x(2) + CW - 26, PIC + 14]]} color={MISS} width={4} />
      </Appear>
      {[0, 1, 2, 3].map((k) => (
        <Appear key={k} at={t.beats + (3 - k) * 0.2}>
          <rect x={x(2) + 27 + k * 73} y={PIC + 32} width={66} height={44} rx={6} fill={MISS} fillOpacity={0.3} stroke={MISS} strokeWidth={2.5} />
          <T x={x(2) + 60 + k * 73} y={PIC + 54} size={26} weight={700} mono anchor="middle">
            {String(k + 1)}
          </T>
        </Appear>
      ))}
      {figure(2, t.beats + 0.4, zh ? "4 個 beat" : "4 beats", zh ? ["各 16 byte，", "搬回一條 64 byte 的 line"] : ["of 16 bytes each:", "one 64-byte line"], t.beats + 0.8, MISS, 48)}

      {/* 4: the RTL and the model */}
      <Appear at={t.compared}>
        {plate(x(3) + 26, PIC + 10, 112, "RTL", THEME.cyan)}
        <T x={mid(3)} y={PIC + 38} size={36} weight={700} color={THEME.emerald} anchor="middle">
          =
        </T>
        {plate(x(3) + CW - 138, PIC + 10, 112, "Spike")}
      </Appear>
      {figure(3, t.match, "1,365", zh ? ["條指令，全部一致"] : ["instructions, all match"], t.match + 0.4, THEME.emerald)}
      <Appear at={t.match + 0.4}>
        <Mark x={mid(3)} y={SUB + 52 + 8 * tall} ok scale={0.55} />
      </Appear>

      {/* 5: the slowest path */}
      <Appear at={t.slow}>
        <PathBar x={x(4) + 34} y={PIC + 14} w={CW - 68} h={48} names={false} />
      </Appear>
      {figure(4, t.slow + 0.6, "1,364 ps", zh ? ["由最慢的路徑決定"] : ["set by the slowest path"], t.slow + 0.6, THEME.textPrimary, 46)}
      <Appear at={t.cut}>
        <line x1={x(4) + 34 + (727.3 / 1267.8) * (CW - 68)} x2={x(4) + 34 + (727.3 / 1267.8) * (CW - 68)} y1={PIC - 8} y2={PIC + 84} stroke={THEME.amber} strokeWidth={6} />
      </Appear>
      <Appear at={t.slower}>
        <T x={mid(4)} y={SUB + 52 + 8 * tall} size={27} weight={700} color={THEME.amber} anchor="middle">
          {zh ? "切成兩段：程式變慢" : "cut in two: slower"}
        </T>
      </Appear>

      {/* from the C program to the gates */}
      <Appear at={t.all + 0.4}>
        <Box x={0} y={BAND} w={W} h={108} color={INSN.ld} strokeWidth={3} />
      </Appear>
      <Appear at={Math.max(t.from, t.all + 0.4)}>
        <T x={36} y={BAND + 34} size={24} color={THEME.textSecondary}>
          {zh ? "C 程式" : "C code"}
        </T>
        <T x={36} y={BAND + 74} size={32} weight={700} mono>
          sum += <tspan fill={INSN.ld}>*p</tspan>;
        </T>
      </Appear>
      <Appear at={Math.max(t.from, t.all + 0.4) + 0.4}>
        <Arrow points={[[322, BAND + 54], [396, BAND + 54]]} color={INSN.ld} width={4} />
        <T x={424} y={BAND + 34} size={24} color={THEME.textSecondary}>
          {zh ? "指令" : "instruction"}
        </T>
        <T x={424} y={BAND + 74} size={32} weight={700} mono color={INSN.ld}>
          ld a5,0(a4)
        </T>
      </Appear>
      <Appear at={Math.max(t.from, t.all + 0.4) + 0.8}>
        <Arrow points={[[690, BAND + 54], [764, BAND + 54]]} color={INSN.ld} width={4} />
        <T x={792} y={BAND + 34} size={24} color={THEME.textSecondary}>
          RTL
        </T>
        <T x={792} y={BAND + 74} size={32} weight={700} mono>
          load_unit.sv
        </T>
      </Appear>
      <Appear at={Math.max(t.gates, t.from + 1.2)}>
        <Arrow points={[[1072, BAND + 54], [1146, BAND + 54]]} color={INSN.ld} width={4} />
        <T x={1174} y={BAND + 54} size={30} weight={700}>
          {zh ? "邏輯閘" : "logic gates"}
        </T>
        <AndGate x={1410} y={BAND + 14} />
        <AndGate x={1580} y={BAND + 14} />
      </Appear>
    </Stage>
  );
};
