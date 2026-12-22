import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, InsnCell, Stage, T, useAppear, W, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { HIT } from "../ep02/ch01_s03";

/** The sheet of the RISC-V specification, as in episode 1. */
export const SpecDoc: React.FC<{ x: number; y: number; w: number; h: number; color?: string; fold?: number }> = ({ x, y, w, h, color = THEME.textSecondary, fold = 40 }) => (
  <g>
    <path d={`M${x},${y} H${x + w - fold} L${x + w},${y + fold} V${y + h} H${x} Z`} fill={THEME.bgCardSolid} stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
    <path d={`M${x + w - fold},${y} V${y + fold} H${x + w}`} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
  </g>
);

const BW = 640;
const RX = W - BW;
const BY = 226;
const BH = 262;
const DX = 554;
const DW = W - 2 * DX;
const DH = 176;
const PX = 744;
const PW = W - 2 * PX;
const PY = 288;
const PH = 138;
const OY = 560;
const OH = 150;
const LOOP: Insn[] = ["ld", "add", "addi", "bne"];

export const Ch02S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const spec = useAppear(at("公開的指令集規格", "public specification"));
  const after = at("寫明每條指令做完之後", "It says what the registers");
  const soft = at("把這份規格寫成一支軟體", "Write that specification");
  const ref = at("就是參考模型", "you have a reference model");
  const cva6 = at("在開源的 CVA6 上", "to the open-source CVA6");
  const spike = at("它用的參考模型叫 Spike", "uses one called Spike");
  const one = at("它一次執行一條", "It executes one instruction");
  const pipe = at("不模擬 pipeline", "models neither the pipeline");
  const cache = at("也不模擬 cache", "nor the cache");
  const fast = at("不能告訴你程式跑多快", "it can't tell you how fast");
  const what = at("只能告訴你每條指令", "only what each instruction");
  const same = at("同一支程式", "Take one program");
  const onSpike = at("在 Spike 上跑一次", "run it on Spike");
  const onRtl = at("在 CVA6 的 RTL 模擬上", "run it again on a simulation");
  const compare = at("再把兩邊拿來比", "and compare the two");

  // The specification stands alone, and larger, until the model comes in.
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const alone = interpolate(sec, [soft - 0.5, soft + 0.3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const zoom = 1 + 0.6 * alone;

  const outputs = (x: number, t: number) => (
    <Appear at={t}>
      <Arrow points={[[x + BW / 2, BY + BH + 6], [x + BW / 2, OY - 6]]} color={THEME.textPrimary} width={4} />
      <T x={x + BW / 2 - 20} y={(BY + BH + OY) / 2 - 2} size={26} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "每條指令的結果" : "result per instruction"}</T>
      <Box x={x} y={OY} w={BW} h={OH} color={THEME.textMuted} fill="#060A14" />
      {LOOP.map((insn, i) => (
        <g key={insn}>
          <InsnCell x={x + 20 + i * 153} y={OY + 20} w={141} h={50} insn={insn} size={28} />
          <T x={x + 90 + i * 153} y={OY + 108} size={28} mono anchor="middle">{["a5 = 1", "a0 = 1", "a4 + 8", "→ ld"][i]}</T>
        </g>
      ))}
    </Appear>
  );

  return (
    <Stage scene={scene}>
      <g transform={`translate(${(W / 2) * (1 - zoom)} ${200 * alone}) scale(${zoom})`}>
      <g opacity={0.55 + 0.45 * spec}>
        <SpecDoc x={DX} y={0} w={DW} h={DH} />
        <T x={DX + 32} y={44} size={36} weight={700}>{zh ? "RISC-V 指令集規格" : "RISC-V specification"}</T>
      </g>
      <Appear at={after}>
        <T x={DX + 32} y={98} size={28} color={THEME.textSecondary}>{zh ? "每條指令做完之後，" : "after each instruction, what must the"}</T>
        <T x={DX + 32} y={138} size={28} color={THEME.textSecondary}>{zh ? "暫存器和記憶體該是什麼樣子" : "registers and memory look like?"}</T>
      </Appear>
      </g>

      {/* the reference model */}
      <Appear at={soft + 0.3}>
        <Arrow points={[[DX - 8, 88], [BW / 2, 88], [BW / 2, BY - 8]]} color={THEME.textPrimary} width={4} />
        <T x={BW / 2 + 20} y={54} size={26} weight={600} color={THEME.textSecondary}>{zh ? "寫成軟體" : "as software"}</T>
        <Box x={0} y={BY} w={BW} h={BH} color={THEME.textPrimary} strokeWidth={3} />
      </Appear>
      <Appear at={spike}>
        <T x={28} y={BY + 42} size={38} weight={700}>Spike</T>
      </Appear>
      <Appear at={ref}>
        <T x={BW - 28} y={BY + 42} size={30} weight={700} color={THEME.textSecondary} anchor="end">{zh ? "參考模型（軟體）" : "reference model (software)"}</T>
      </Appear>
      <Appear at={one}>
        <InsnCell x={28} y={BY + 84} w={130} h={64} insn="ld" size={32} />
        <T x={182} y={BY + 116} size={28} weight={700}>{zh ? "一次執行一條" : "one at a time"}</T>
      </Appear>
      {[pipe, cache].map((t, i) => (
        <Appear key={i} at={t}>
          <Box x={390} y={BY + 74 + i * 64} w={222} h={56} color={THEME.textMuted} fill="none" dashed />
          <T x={412} y={BY + 102 + i * 64} size={28} color={THEME.textMuted}>{["pipeline", "cache"][i]}</T>
          <Mark x={576} y={BY + 102 + i * 64} ok={false} scale={0.5} />
        </Appear>
      ))}
      <Appear at={fast}>
        <T x={28} y={BY + 180} size={26} color={THEME.textMuted}>{zh ? "跑多快：不知道" : "how fast? can't say"}</T>
      </Appear>
      <Appear at={what}>
        <T x={28} y={BY + 230} size={28} weight={700} color={THEME.emerald}>{zh ? "每條指令的結果應該是什麼" : "what each instruction should produce"}</T>
      </Appear>

      {/* the design */}
      <Appear at={cva6}>
        <Arrow points={[[DX + DW + 8, 88], [RX + BW / 2, 88], [RX + BW / 2, BY - 8]]} color={THEME.textPrimary} width={4} />
        <T x={RX + BW / 2 - 20} y={54} size={26} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "做成電路" : "as a circuit"}</T>
        <Box x={RX} y={BY} w={BW} h={BH} color={THEME.cyan} strokeWidth={3} />
        <T x={RX + 28} y={BY + 42} size={38} weight={700} color={THEME.cyan}>CVA6 RTL</T>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x={RX + 28 + i * 58} y={BY + 84} width={48} height={92} rx={6} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
            <T x={RX + 52 + i * 58} y={BY + 130} size={26} mono anchor="middle">{i + 1}</T>
          </g>
        ))}
        <T x={RX + 197} y={BY + 214} size={28} weight={600} anchor="middle">pipeline</T>
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={RX + 408 + (i % 4) * 50} y={BY + 84 + Math.floor(i / 4) * 31} width={50} height={31} fill={HIT} fillOpacity={0.3} stroke={HIT} strokeWidth={2} />
        ))}
        <T x={RX + 508} y={BY + 214} size={28} weight={600} anchor="middle">cache</T>
      </Appear>
      <Appear at={onRtl}>
        <T x={W - 28} y={BY + 42} size={28} weight={700} color={THEME.textSecondary} anchor="end">{zh ? "用 Verilator 模擬" : "simulated with Verilator"}</T>
      </Appear>

      {/* one program, twice */}
      <Appear at={same}>
        <Box x={PX} y={PY} w={PW} h={PH} color={THEME.amber} strokeWidth={3} />
        <T x={W / 2} y={PY + 46} size={32} weight={700} anchor="middle">{zh ? "同一支程式" : "same program"}</T>
        {LOOP.map((insn, i) => (
          <InsnCell key={insn} x={PX + 14 + i * 74} y={PY + 82} w={70} h={38} insn={insn} size={22} />
        ))}
      </Appear>
      <Appear at={onSpike}>
        <Arrow points={[[PX - 6, PY + PH / 2], [BW + 8, PY + PH / 2]]} color={THEME.amber} width={5} />
      </Appear>
      <Appear at={onRtl}>
        <Arrow points={[[PX + PW + 6, PY + PH / 2], [RX - 8, PY + PH / 2]]} color={THEME.amber} width={5} />
      </Appear>
      {outputs(0, onSpike + 0.35)}
      {outputs(RX, onRtl + 0.35)}
      <Appear at={compare}>
        <Arrow points={[[BW + 8, OY + OH / 2], [W / 2 - 98, OY + OH / 2]]} color={THEME.emerald} width={5} />
        <Arrow points={[[RX - 8, OY + OH / 2], [W / 2 + 98, OY + OH / 2]]} color={THEME.emerald} width={5} />
        <circle cx={W / 2} cy={OY + OH / 2} r={90} fill={THEME.bgCardSolid} stroke={THEME.emerald} strokeWidth={4} />
        <T x={W / 2} y={OY + OH / 2 - 22} size={44} weight={700} color={THEME.emerald} anchor="middle">=?</T>
        <T x={W / 2} y={OY + OH / 2 + 30} size={30} weight={700} anchor="middle">{zh ? "比對" : "compare"}</T>
      </Appear>
    </Stage>
  );
};
