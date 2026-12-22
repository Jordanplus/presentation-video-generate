import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

const CW = 340;
const GAP = 27;
const x = (i: number) => i * (CW + GAP);
const mid = (i: number) => x(i) + CW / 2;
const LINE = 128;
const CARD = 184;
const CH = 384;
const PIC = CARD + 104; // top of the 140 high picture in a card
const NEED = 626;

/** A D flip-flop, 92 x 104, with its clock input. */
export const FlipFlop: React.FC<{ x: number; y: number }> = ({ x: fx, y }) => (
  <g>
    <path d={`M${fx - 24},${y + 30} H${fx} M${fx + 92},${y + 30} H${fx + 116} M${fx - 24},${y + 78} H${fx}`} stroke={THEME.textSecondary} strokeWidth={3} />
    <rect x={fx} y={y} width={92} height={104} rx={4} fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.textPrimary} strokeWidth={3} />
    <polyline points={`${fx},${y + 66} ${fx + 18},${y + 78} ${fx},${y + 90}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
    <T x={fx + 12} y={y + 30} size={26} weight={700}>
      D
    </T>
    <T x={fx + 80} y={y + 30} size={26} weight={700} anchor="end">
      Q
    </T>
  </g>
);

/** An AND gate, 96 x 84. */
export const AndGate: React.FC<{ x: number; y: number }> = ({ x: gx, y }) => (
  <g>
    <path d={`M${gx - 24},${y + 22} H${gx} M${gx - 24},${y + 62} H${gx} M${gx + 96},${y + 42} H${gx + 120}`} stroke={THEME.textSecondary} strokeWidth={3} />
    <path d={`M${gx},${y} H${gx + 54} A42,42 0 0 1 ${gx + 54},${y + 84} H${gx} Z`} fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.textPrimary} strokeWidth={3} />
  </g>
);

const Block: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode }> = ({ x: bx, y, w, h, children }) => (
  <g>
    <rect x={bx} y={y} width={w} height={h} rx={8} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
    <T x={bx + w / 2} y={y + h / 2} size={24} weight={600} anchor="middle">
      {children}
    </T>
  </g>
);

export const Ch01S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const { fps } = useVideoConfig();
  const sec = useCurrentFrame() / fps;
  const follow = at("都跟著同一條指令走", "each one follows the same instruction");
  const reads = at("從記憶體讀資料", "which reads data from memory");
  const ready = at("就可以開始", "We'll explain the rest");
  const need = at("你只需要懂數位邏輯", "All you need is basic");
  const stops: Array<{ t: number; title: string[]; ask: string[] }> = [
    { t: at("這一集看它", "This episode takes"), title: ["Pipeline"], ask: zh ? ["為什麼 5 週期", "變成 4 週期？"] : ["Why do 5 cycles", "become 4?"] },
    { t: at("第二集看資料", "Episode two asks"), title: zh ? ["快取與虛擬記憶體"] : ["Caches and", "virtual memory"], ask: zh ? ["資料在哪裡？"] : ["Where is the data?"] },
    { t: at("第三集離開核心", "Episode three leaves"), title: zh ? ["SoC 與 Linux"] : ["SoC and Linux"], ask: zh ? ["開 Linux", "還缺什麼？"] : ["What else does", "Linux need?"] },
    { t: at("第四集要問", "Episode four asks"), title: zh ? ["驗證"] : ["Verification"], ask: zh ? ["怎麼知道", "它沒有做錯？"] : ["How do we know", "it is right?"] },
    { t: at("第五集把 RTL", "Episode five turns"), title: zh ? ["從 RTL 到邏輯閘"] : ["RTL to gates"], ask: zh ? ["多快、多大、", "多耗電？"] : ["How fast, how big,", "how much power?"] },
  ];
  const lit = stops.map((s) => useAppear(s.t));
  const home = interpolate(sec, [ready, ready + 0.8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const moves = stops.slice(1).map((s) => interpolate(sec, [s.t, s.t + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const pos = moves.reduce((a, b) => a + b, 0);
  const cx = mid(0) + (mid(1) - mid(0)) * pos * home;

  const pictures = [
    /* the six stages */
    <g key="p">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x={x(0) + 26 + i * 49} y={PIC + 38} width={36} height={64} rx={6} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
          <T x={x(0) + 44 + i * 49} y={PIC + 70} size={24} mono anchor="middle">
            {i + 1}
          </T>
          {i < 5 ? <rect x={x(0) + 26 + i * 49 + 40} y={PIC + 38} width={5} height={64} rx={2} fill={THEME.cobalt} /> : null}
        </g>
      ))}
    </g>,
    /* near and small, far and large */
    <g key="c">
      <Block x={x(1) + 28} y={PIC + 42} w={92} h={56}>
        {zh ? "快取" : "cache"}
      </Block>
      <Arrow points={[[x(1) + 176, PIC + 70], [x(1) + 124, PIC + 70]]} />
      <Block x={x(1) + 180} y={PIC} w={132} h={140}>
        {zh ? "記憶體" : "memory"}
      </Block>
    </g>,
    /* the core, the bus, and what hangs on it */
    <g key="s">
      <Block x={x(2) + 110} y={PIC} w={120} h={46}>
        {zh ? "核心" : "core"}
      </Block>
      <path d={`M${mid(2)},${PIC + 46} V${PIC + 70} M${x(2) + 90},${PIC + 70} V${PIC + 94} M${x(2) + 250},${PIC + 70} V${PIC + 94}`} stroke={THEME.textSecondary} strokeWidth={3} />
      <rect x={x(2) + 24} y={PIC + 66} width={CW - 48} height={8} rx={4} fill={THEME.textSecondary} />
      <Block x={x(2) + 28} y={PIC + 94} w={124} h={46}>
        {zh ? "記憶體" : "memory"}
      </Block>
      <Block x={x(2) + 188} y={PIC + 94} w={124} h={46}>
        {zh ? "周邊" : "devices"}
      </Block>
    </g>,
    /* the RTL against a reference */
    <g key="v">
      <Block x={x(3) + 24} y={PIC + 40} w={106} h={60}>
        RTL
      </Block>
      <T x={mid(3)} y={PIC + 70} size={44} weight={700} anchor="middle">
        =?
      </T>
      <Block x={x(3) + 210} y={PIC + 40} w={106} h={60}>
        {zh ? "規格" : "spec"}
      </Block>
    </g>,
    /* code becomes gates */
    <g key="g">
      <Block x={x(4) + 24} y={PIC + 40} w={86} h={60}>
        RTL
      </Block>
      <Arrow points={[[x(4) + 116, PIC + 70], [x(4) + 162, PIC + 70]]} />
      <AndGate x={x(4) + 196} y={PIC + 28} />
    </g>,
  ];

  return (
    <Stage scene={scene}>
      <line x1={mid(0)} x2={mid(4)} y1={LINE} y2={LINE} stroke={THEME.textMuted} strokeWidth={6} strokeOpacity={0.45} />
      <line x1={mid(0)} x2={mid(0) + (mid(1) - mid(0)) * pos} y1={LINE} y2={LINE} stroke={INSN.ld} strokeWidth={6} />
      {stops.map((_, i) => (
        <circle key={i} cx={mid(i)} cy={LINE} r={28} fill={THEME.bgDeep} />
      ))}
      {stops.map((s, i) => (
        <g key={i} opacity={0.35 + 0.65 * lit[i]}>
          <line x1={mid(i)} x2={mid(i)} y1={LINE + 28} y2={CARD} stroke={THEME.textMuted} strokeWidth={3} />
          <circle cx={mid(i)} cy={LINE} r={28} fill={THEME.bgDeep} stroke={lit[i] > 0 ? INSN.ld : THEME.textMuted} strokeWidth={4} />
          <T x={mid(i)} y={LINE} size={32} weight={700} anchor="middle">
            {i + 1}
          </T>
          <Box x={x(i)} y={CARD} w={CW} h={CH} color={i === 0 && lit[0] > 0 ? THEME.textPrimary : THEME.borderGlow} strokeWidth={i === 0 ? 2 + 3 * lit[0] : 2} />
          {s.title.map((l, k) => (
            <T key={l} x={mid(i)} y={CARD + 52 + (k - (s.title.length - 1) / 2) * 38} size={32} weight={700} anchor="middle">
              {l}
            </T>
          ))}
          {pictures[i]}
          <Appear at={s.t}>
            {s.ask.map((l, k) => (
              <T key={l} x={mid(i)} y={CARD + 304 + (k - (s.ask.length - 1) / 2) * 38} size={28} color={THEME.textSecondary} anchor="middle">
                {l}
              </T>
            ))}
          </Appear>
        </g>
      ))}
      <Appear at={stops[0].t}>
        <rect x={mid(0) - 86} y={CARD + CH - 22} width={172} height={44} rx={22} fill={THEME.textPrimary} />
        <T x={mid(0)} y={CARD + CH} size={24} weight={700} color={THEME.bgDeep} anchor="middle">
          {zh ? "本集" : "this episode"}
        </T>
      </Appear>

      <g opacity={0.35 + 0.65 * useAppear(follow)}>
        <rect x={cx - 130} y={14} width={260} height={62} rx={31} fill="#0F2A3A" stroke={INSN.ld} strokeWidth={2.5} />
        <T x={cx} y={45} size={30} weight={700} color={INSN.ld} mono anchor="middle">
          ld a5,0(a4)
        </T>
      </g>
      <Appear at={reads} until={stops[1].t - 0.4}>
        <T x={mid(0) + 152} y={45} size={28} color={THEME.textSecondary}>
          {zh ? "load：從記憶體讀資料" : "load: read data from memory"}
        </T>
      </Appear>

      <Appear at={need}>
        <Box x={0} y={NEED} w={W} h={136} color={THEME.textMuted} />
        <T x={36} y={NEED + 68} size={32} weight={700}>
          {zh ? "需要的基礎" : "What you need"}
        </T>
      </Appear>
      <Appear at={at("知道正反器", "flip-flops")}>
        <FlipFlop x={350} y={NEED + 16} />
        <T x={486} y={NEED + 68} size={28} color={THEME.textSecondary}>
          {zh ? "正反器" : "flip-flops"}
        </T>
      </Appear>
      <Appear at={at("和組合邏輯", "combinational logic")}>
        <AndGate x={742} y={NEED + 26} />
        <T x={880} y={NEED + 68} size={28} color={THEME.textSecondary}>
          {zh ? "組合邏輯" : "combinational logic"}
        </T>
      </Appear>
      <Appear at={at("看得懂簡單的 Verilog", "a little Verilog")}>
        <rect x={1192} y={NEED + 34} width={346} height={68} rx={10} fill="#060A14" stroke={THEME.borderSubtle} strokeWidth={2} />
        <T x={1365} y={NEED + 68} size={30} mono anchor="middle">
          {"assign y = a & b;"}
        </T>
        <T x={1560} y={NEED + 68} size={28} color={THEME.textSecondary}>
          {zh ? "簡單的 Verilog" : "a little Verilog"}
        </T>
      </Appear>
    </Stage>
  );
};
