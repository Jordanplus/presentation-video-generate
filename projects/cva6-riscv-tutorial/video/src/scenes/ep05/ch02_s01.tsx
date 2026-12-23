import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, CodeCard, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

const GATE = { fill: THEME.cobalt, fillOpacity: 0.35, stroke: THEME.textPrimary, strokeWidth: 3 };

/* Gates without their wires, 84 high like the AND gate of episode 1, middle at y. */
/** 86 wide with its bubble. */
export const Inverter: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0,-36 L68,0 L0,36 Z" strokeLinejoin="round" {...GATE} />
    <circle cx={77} cy={0} r={9} {...GATE} />
  </g>
);
/** 96 wide, 114 with the bubble. */
export const Nand: React.FC<{ x: number; y: number; scale?: number; bubble?: boolean }> = ({ x, y, scale = 1, bubble = true }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0,-42 H54 A42,42 0 0 1 54,42 H0 Z" {...GATE} />
    {bubble ? <circle cx={105} cy={0} r={9} {...GATE} /> : null}
  </g>
);
/** 104 wide; its inputs meet the curved side 11 inside x. */
export const Or: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0,-42 H30 Q78,-38 104,0 Q78,38 30,42 H0 Q22,0 0,-42 Z" strokeLinejoin="round" {...GATE} />
  </g>
);

/* hpdcache_mux.sv, 75-81, without the common indentation */
const RTL = [
  "always_comb",
  "begin : data_out_mux_comb",
  "    data_o = '0;",
  "    for (int unsigned i = 0; i < NINPUT; i++) begin",
  "        data_o |= (i == uint32'(sel_i)) ? data_i[i] : '0;",
  "    end",
  "end",
];

/** The multiplexer with one of its two choices drawn through. */
const Mux: React.FC<{ x: number; y: number; sel: 0 | 1; on: number }> = ({ x, y, sel, on }) => {
  const iy = [y + 62, y + 146];
  const oy = y + 104;
  return (
    <g>
      {[0, 1].map((i) => (
        <g key={i} opacity={i === sel ? 1 : 1 - 0.6 * on}>
          <T x={x} y={iy[i]} size={24} mono>{`data_i[${i}]`}</T>
          <path d={`M${x + 136},${iy[i]} H${x + 182}`} stroke={THEME.textSecondary} strokeWidth={3} />
        </g>
      ))}
      <path d={`M${x + 268},${oy} H${x + 300} M${x + 225},${y + 178} V${y + 214}`} stroke={THEME.textSecondary} strokeWidth={3} />
      <path d={`M${x + 182},${y + 10} L${x + 268},${y + 48} V${y + 160} L${x + 182},${y + 198} Z`} strokeLinejoin="round" {...GATE} />
      <T x={x + 308} y={oy} size={24} mono>data_o</T>
      <T x={x + 225} y={y + 234} size={24} mono anchor="middle">sel_i</T>
      <g opacity={on}>
        <path d={`M${x + 136},${iy[sel]} H${x + 194} L${x + 256},${oy} H${x + 300}`} fill="none" stroke={THEME.cyan} strokeWidth={6} strokeLinejoin="round" />
        <T x={x + 272} y={y + 234} size={26} weight={700} color={THEME.cyan} mono>{`= ${sel}`}</T>
      </g>
    </g>
  );
};

const RX = 960;
const CELLS = ["INVx1", "NAND2xp33", "NOR2xp33", "AOI21xp33", "OAI21xp33", "XOR2xp5"];
const CELL_W = 136;
const cellX = (i: number) => RX + i * (CELL_W + 6.4);
const COLS = 77;
const ROWS = 15;

export const Ch02S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    mux: at("有一個二選一", "has a two-to-one"),
    zero: at("選擇訊號是 0", "When the select signal is 0"),
    one: at("是 1，就輸出", "when it's 1"),
    only: at("RTL 只寫了", "The RTL states only"),
    which: at("沒有說要用哪些閘", "not which gates"),
    yosys: at("Yosys", "Yosys"),
    list: at("一份現成的元件清單", "a ready-made list"),
    inv: at("一個反相器", "an inverter"),
    nand: at("一個 NAND", "a NAND gate"),
    oai: at("還有一個把 OR", "one gate that combines"),
    all: at("對整個 core complex", "Do that for the entire"),
    parts: at("也就是核心加上", "the core plus its bus"),
    count: at("35 萬 8 千個", "about 358,000"),
  };
  const picked = [useAppear(t.inv), useAppear(t.nand), 0, 0, useAppear(t.oai), 0];
  const zero = useAppear(t.zero);
  const one = useAppear(t.one);
  // The three gates stand in the middle until the whole core complex needs the room below them.
  const low = interpolate(sec, [t.all - 0.4, t.all + 0.35], [120, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const wire = { fill: "none", stroke: THEME.textSecondary, strokeWidth: 3, strokeLinejoin: "round" as const };
  const GY = 158;

  return (
    <Stage scene={scene}>
      {/* what the RTL says */}
      <Appear at={t.mux}>
        <Mux x={0} y={34} sel={0} on={zero} />
        <Mux x={436} y={34} sel={1} on={one} />
        <T x={0} y={14} size={28} weight={700}>{zh ? "二選一多工器：要做到的功能" : "A 2-to-1 mux: the behavior we want"}</T>
      </Appear>
      <CodeCard x={0} y={312} w={840} title="hpdcache_mux.sv:75-81" lines={RTL} size={23} />
      <Appear at={t.only}>
        <rect x={8} y={312 + 64 + 4 * 35.65} width={824} height={35.65} rx={6} fill={THEME.cobalt} fillOpacity={0.24} stroke={THEME.cobalt} strokeWidth={2} />
      </Appear>
      <Appear at={t.only}>
        <T x={0} y={698} size={28} weight={700}>{zh ? "RTL：只寫功能" : "The RTL: behavior only"}</T>
      </Appear>

      {/* the tool */}
      <Arrow points={[[852, 492], [946, 492]]} color={THEME.textPrimary} width={5} />
      <T x={900} y={458} size={22} weight={700} anchor="middle">{zh ? "合成" : "synthesis"}</T>
      <Appear at={t.yosys}>
        <T x={900} y={526} size={26} weight={700} color={THEME.cyan} anchor="middle">Yosys</T>
      </Appear>
      <Appear at={-1} until={t.list}>
        <Box x={RX} y={GY + 120} w={W - RX} h={330} color={THEME.textMuted} dashed fill="none" />
        <T x={(RX + W) / 2} y={GY + 250} size={110} weight={700} color={THEME.amber} anchor="middle">?</T>
      </Appear>
      <Appear at={t.which} until={t.list}>
        <T x={(RX + W) / 2} y={GY + 370} size={32} weight={700} color={THEME.amber} anchor="middle">{zh ? "要用哪些閘？RTL 沒有說" : "Which gates? The RTL doesn't say"}</T>
      </Appear>

      {/* the list of parts */}
      <Appear at={t.list}>
        <T x={RX} y={14} size={28} weight={700}>{zh ? "現成的元件清單（節錄）" : "The ready-made list (excerpt)"}</T>
        {CELLS.map((c, i) => (
          <g key={c}>
            <Box x={cellX(i)} y={42} w={CELL_W} h={54} color={THEME.textMuted} />
            <g opacity={picked[i]}><Box x={cellX(i)} y={42} w={CELL_W} h={54} color={THEME.cyan} fill="#0F2A3A" strokeWidth={4} /></g>
            <T x={cellX(i) + CELL_W / 2} y={69} size={22} weight={700} mono anchor="middle" color={picked[i] > 0 ? THEME.cyan : THEME.textSecondary}>{c}</T>
          </g>
        ))}
      </Appear>

      {/* the three gates of the netlist */}
      <g transform={`translate(0 ${low})`}>
        <Appear at={t.inv}>
          <T x={RX} y={GY + 40} size={24} mono>data_i[0]</T>
          <path d={`M${RX + 136},${GY + 40} H${RX + 186} M${RX + 254},${GY + 40} H${RX + 440}`} {...wire} />
          <Inverter x={RX + 186} y={GY + 40} scale={0.8} />
          <T x={RX + 218} y={GY - 6} size={24} weight={700} anchor="middle">{zh ? "反相器" : "inverter"}</T>
        </Appear>
        <Appear at={t.nand}>
          <T x={RX} y={GY + 120} size={24} mono>sel_i</T>
          <T x={RX} y={GY + 220} size={24} mono>data_i[1]</T>
          <path d={`M${RX + 80},${GY + 120} H${RX + 150} V${GY + 184} H${RX + 200} M${RX + 136},${GY + 220} H${RX + 200} M${RX + 291},${GY + 202} H${RX + 412}`} {...wire} />
          <Nand x={RX + 200} y={GY + 202} scale={0.8} />
          <T x={RX + 246} y={GY + 262} size={24} weight={700} anchor="middle">NAND</T>
        </Appear>
        <Appear at={t.oai}>
          <path d={`M${RX + 150},${GY + 120} H${RX + 380} V${GY + 80} H${RX + 482} M${RX + 412},${GY + 202} V${GY + 126} H${RX + 600} M${RX + 440},${GY + 40} H${RX + 482} M${RX + 555},${GY + 60} H${RX + 580} V${GY + 92} H${RX + 600} M${RX + 691},${GY + 109} H${RX + 750}`} {...wire} />
          <circle cx={RX + 150} cy={GY + 120} r={6} fill={THEME.textSecondary} />
          <rect x={RX + 454} y={GY + 6} width={256} height={160} rx={12} fill="none" stroke={THEME.textPrimary} strokeWidth={2.5} strokeDasharray="8 7" />
          <Or x={RX + 474} y={GY + 60} scale={0.8} />
          <Nand x={RX + 600} y={GY + 109} scale={0.8} />
          <T x={RX + 582} y={GY + 196} size={24} weight={700} anchor="middle">{zh ? "一個元件：OR、AND、反相" : "one cell: OR, AND, invert"}</T>
          <T x={W} y={GY + 109} size={24} mono anchor="end">data_o</T>
        </Appear>
        <Appear at={t.oai + 0.8}>
          <T x={W} y={GY + 262} size={28} weight={700} color={THEME.cyan} anchor="end">{zh ? "netlist：3 個元件" : "the netlist: 3 cells"}</T>
        </Appear>
      </g>

      {/* the whole design */}
      <Appear at={t.all + 0.35}>
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const c = i % COLS;
          const r = Math.floor(i / COLS);
          return <rect key={i} x={RX + c * 11.02} y={506 + r * 11} width={8.5} height={8.5} rx={1.5} fill={THEME.cobalt} fillOpacity={0.3 + 0.12 * ((c * 7 + r * 5 + ((c * r) % 11)) % 5)} />;
        })}
        <rect x={RX + 40 * 11.02 - 4} y={506 + 5 * 11 - 4} width={3 * 11.02 + 5} height={16.5} rx={3} fill={THEME.cyan} />
        <path d={`M${RX + 40 * 11.02 + 14},${506 + 5 * 11 - 8} V${GY + 262} H${RX + 598}`} fill="none" stroke={THEME.cyan} strokeWidth={2.5} strokeDasharray="8 7" />
        <T x={RX} y={474} size={30} weight={700}>Core complex</T>
      </Appear>
      <Appear at={t.parts}>
        <T x={W} y={474} size={26} color={THEME.textSecondary} anchor="end">{zh ? "核心＋匯流排＋周邊" : "core + bus + peripherals"}</T>
      </Appear>
      <Appear at={t.count}>
        <T x={W} y={708} size={44} weight={700} anchor="end">{zh ? "357,845 個元件" : "357,845 cells"}</T>
      </Appear>
      <Appear at={t.list} until={t.all}><Source>{zh ? "netlist 的元件名稱省略字尾 _ASAP7_75t_R" : "Cell names without their suffix _ASAP7_75t_R"}</Source></Appear>
      <Appear at={t.all + 0.35}><Source>{zh ? "netlist 的元件名稱省略字尾 _ASAP7_75t_R；格點是示意，不是一格一個元件" : "Cell names without their suffix _ASAP7_75t_R; the grid is a sketch, not one square per cell"}</Source></Appear>
    </Stage>
  );
};
