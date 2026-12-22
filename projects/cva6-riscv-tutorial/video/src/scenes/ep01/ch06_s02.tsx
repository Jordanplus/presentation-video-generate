import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, EmptyCell, InsnCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { ClockWave, Cloud, Lines, OtherCell } from "./ch06_s01";

const PH = 336; // height of the two upper panels
const DX = 800; // left edge of the divider panel
const BITS = "1010000000"; // 1920 / 3 = 640: the 11-bit dividend of the measurement, once it stays the same
const BIT_X = 1290;
const BX = 330; // left edge of the bars
const rowY = (i: number) => 418 + i * 78;
const LX = 1050; // left edge of the panel about the blocked instructions

const Lock: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <path d={`M${x - 8},${y - 2} v-7 a8,8 0 0 1 16,0 v7`} fill="none" stroke={THEME.red} strokeWidth={4} />
    <rect x={x - 13} y={y - 3} width={26} height={19} rx={4} fill={THEME.red} />
  </g>
);

export const Ch06S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    flop: at("中間放了一級正反器", "has a row of flip-flops"),
    two: at("要兩個週期", "takes two cycles"),
    chain: at("用一長串相依的乘法", "Measured with a long chain"),
    mul: at("平均 2.24", "it averages 2.24"),
    extra: at("零頭是量測程式", "the extra fraction"),
    div: at("除法更慢", "Division is slower"),
    loop: at("反覆使用同一套電路", "reuses the same circuit"),
    bit: at("一步只算出", "producing one bit"),
    size: at("還要看數字的大小", "the number of steps depends"),
    three: at("同樣是除以 3", "Dividing by three"),
    long: at("要 65 個週期", "takes 65 cycles"),
    short: at("只有 11 個位元時", "but only 14"),
    block: at("除法還沒做完之前", "And until it finishes"),
    names: at("ALU、分支和乘法", "no ALU, branch"),
    any: at("就算跟這個除法", "even if it's unrelated"),
    bubble: at("這就是單元在忙", "That's a bubble"),
  };
  // The chart spans the canvas until the panel on its right needs the room.
  const k = 8.6 + 11 * (1 - useAppear(t.block));
  const grow = (from: number) => interpolate(sec, [from, from + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const steps = Math.max(0, Math.min(BITS.length, Math.floor((sec - t.bit) / 0.45) + 1));
  const bars: Array<{ label: string; sub?: string; v: number; at: number; note?: string; tNote?: number }> = [
    { label: "ALU", v: 1, at: -1 },
    { label: zh ? "乘法" : "multiply", v: 2.24, at: t.mul, note: zh ? "零頭：量測程式的開銷" : "the extra 0.24: test-program overhead", tNote: t.extra },
    { label: zh ? "除以 3，加一條 ori" : "divide by 3, plus ori", sub: zh ? "被除數 62 位元" : "62-bit number", v: 65, at: t.long },
    { label: zh ? "除以 3，加一條 ori" : "divide by 3, plus ori", sub: zh ? "被除數 11 位元" : "11-bit number", v: 14, at: t.short },
  ];

  return (
    <Stage scene={scene}>
      {/* multiplier */}
      <Box x={0} y={0} w={760} h={PH} color={THEME.cobalt} />
      <T x={28} y={38} size={36} weight={700}>{zh ? "乘法器" : "Multiplier"}</T>
      <T x={48} y={118} size={30} weight={700} mono anchor="middle">a</T>
      <T x={48} y={164} size={30} weight={700} mono anchor="middle">b</T>
      <Arrow points={[[68, 118], [128, 118]]} />
      <Arrow points={[[68, 164], [104, 164]]} />
      <Cloud x={106} y={80} w={234} h={112} />
      <T x={222} y={144} size={28} weight={600} anchor="middle">{zh ? "相乘" : "multiply"}</T>
      <Appear at={t.flop}>
        <Arrow points={[[342, 138], [388, 138]]} />
        <rect x={392} y={76} width={16} height={120} rx={3} fill={THEME.cobalt} />
        <T x={400} y={50} size={24} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "一級正反器" : "flip-flops"}</T>
        <Arrow points={[[412, 138], [540, 138]]} />
        <T x={556} y={138} size={30} weight={700}>{zh ? "結果" : "result"}</T>
      </Appear>
      <Appear at={t.two}>
        <ClockWave edges={[70, 400, 730]} y={214} h={42} />
        {[145, 485].map((x, i) => (
          <T key={x} x={x} y={239} size={24} weight={700} anchor="middle">{zh ? `週期 ${i + 1}` : `cycle ${i + 1}`}</T>
        ))}
      </Appear>
      <Appear at={t.chain}>
        <T x={28} y={300} size={26} weight={700} mono color={THEME.textSecondary}>mul → mul → mul → …</T>
      </Appear>
      <Appear at={t.mul}>
        <T x={732} y={300} size={30} weight={700} anchor="end">{zh ? "平均 2.24 週期" : "2.24 cycles each"}</T>
      </Appear>

      {/* divider */}
      <g opacity={0.35 + 0.65 * useAppear(t.div)}>
        <Box x={DX} y={0} w={1008} h={PH} color={THEME.cobalt} />
        <T x={DX + 28} y={38} size={36} weight={700}>{zh ? "除法器" : "Divider"}</T>
        <Box x={852} y={100} w={284} h={96} color={THEME.textSecondary} fill="#16213A" />
        <Lines x={994} y={148} lines={zh ? ["比大小、相減"] : ["compare,", "subtract"]} size={28} />
      </g>
      <Appear at={t.loop}>
        <Arrow points={[[1140, 148], [1172, 148]]} />
        <rect x={1176} y={96} width={16} height={104} rx={3} fill={THEME.cobalt} />
        <Arrow points={[[1194, 148], [1222, 148], [1222, 232], [824, 232], [824, 148], [848, 148]]} color={THEME.textPrimary} width={4} />
        <T x={1023} y={262} size={24} weight={600} color={THEME.textSecondary} anchor="middle">
          {zh ? "每一步都用同一套電路" : "every step uses the same circuit"}
        </T>
      </Appear>
      <Appear at={t.bit}>
        <T x={BIT_X + 245} y={62} size={34} weight={700} mono anchor="middle">1920 ÷ 3 = 640</T>
        {BITS.split("").map((b, i) => (
          <g key={i}>
            <rect x={BIT_X + i * 49 + 2} y={104} width={45} height={64} rx={6} fill={i < steps ? THEME.cobalt : THEME.bgDeep} fillOpacity={i < steps ? 0.34 : 1} stroke={i < steps ? THEME.textSecondary : THEME.borderSubtle} strokeWidth={2.5} />
            {i < steps ? <T x={BIT_X + i * 49 + 24.5} y={136} size={34} weight={700} mono anchor="middle">{b}</T> : null}
          </g>
        ))}
        <T x={BIT_X + 245} y={200} size={24} weight={600} anchor="middle">
          {zh ? `答案（二進位），一步 1 個位元：第 ${steps} 步` : `answer in binary, 1 bit per step: step ${steps}`}
        </T>
      </Appear>
      <Appear at={t.size}>
        <T x={BIT_X + 245} y={262} size={26} weight={700} color={THEME.amber} anchor="middle">
          {zh ? "被除數越大，要走越多步" : "bigger number, more steps"}
        </T>
      </Appear>

      {/* cycles */}
      <T x={0} y={384} size={28} weight={700}>{zh ? "相依的下一條要等幾個週期" : "Cycles until a dependent instruction can go"}</T>
      <line x1={BX} x2={BX} y1={rowY(0) - 6} y2={rowY(3) + 60} stroke={THEME.textMuted} strokeWidth={2} />
      {bars.map((b, i) => (
        <Appear key={i} at={i > 1 ? t.three : b.at}>
          <Lines x={BX - 20} y={rowY(i) + 27} lines={b.sub ? [b.label, b.sub] : [b.label]} size={b.sub ? 24 : 28} anchor="end" color={THEME.textSecondary} />
          <Appear at={b.at}>
            <rect x={BX} y={rowY(i) + 4} width={b.v * k * (i ? grow(b.at) : 1)} height={46} rx={4} fill={i > 1 ? THEME.amber : THEME.cobalt} />
            <T x={BX + b.v * k + 16} y={rowY(i) + 27} size={34} weight={700}>{String(b.v)}</T>
          </Appear>
          {b.note ? (
            <Appear at={b.tNote ?? b.at}>
              <T x={BX + b.v * k + 108} y={rowY(i) + 28} size={24} color={THEME.textMuted}>{b.note}</T>
            </Appear>
          ) : null}
        </Appear>
      ))}

      {/* what a running divide blocks */}
      <Appear at={t.block}>
        <Box x={LX} y={368} w={758} h={356} color={THEME.red} />
        <T x={LX + 24} y={400} size={28} weight={700}>{zh ? "除法還沒做完，下一條如果是…" : "Divide still running. If the next one is…"}</T>
      </Appear>
      <Appear at={t.names}>
        <InsnCell x={LX + 24} y={430} w={122} h={62} insn="add" size={30} />
        <InsnCell x={LX + 156} y={430} w={122} h={62} insn="bne" size={30} />
        <OtherCell x={LX + 288} y={430} w={122} h={62} label="mul" />
        <Lock x={LX + 40} y={522} />
        <T x={LX + 66} y={524} size={26} weight={700} color={THEME.red}>{zh ? "不能發出" : "cannot issue"}</T>
        <InsnCell x={LX + 480} y={430} w={122} h={62} insn="ld" size={30} />
        <OtherCell x={LX + 612} y={430} w={122} h={62} label="sd" />
        <T x={LX + 480} y={524} size={26} weight={700} color={THEME.emerald}>{zh ? "可以發出" : "can issue"}</T>
      </Appear>
      <Appear at={t.any}>
        <T x={LX + 24} y={564} size={26} weight={600} color={THEME.textSecondary}>{zh ? "就算跟這個除法無關" : "even if unrelated to the divide"}</T>
      </Appear>
      <Appear at={t.bubble}>
        <OtherCell x={LX + 24} y={600} w={110} h={62} label="div" />
        {[0, 1, 2, 3].map((i) => (
          <EmptyCell key={i} x={LX + 142 + i * 108} y={600} w={100} h={62} />
        ))}
        <T x={LX + 598} y={631} size={34} weight={700} color={THEME.red} anchor="middle">…</T>
        <InsnCell x={LX + 624} y={600} w={110} h={62} insn="add" size={30} />
        <T x={LX + 354} y={693} size={28} weight={700} color={THEME.red} anchor="middle">{zh ? "空格：單元在忙" : "bubbles: the unit is busy"}</T>
      </Appear>
      <Source>{zh ? "RTL 模擬（08_perf）；ALU：波形" : "RTL simulation (08_perf); ALU: waveform"}</Source>
    </Stage>
  );
};
