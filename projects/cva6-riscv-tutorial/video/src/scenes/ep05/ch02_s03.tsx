import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { HIT } from "../ep02/ch01_s03";

const LW = 500; // the two caches
const LH = 344;
const ly = (i: number) => i * (LH + 24);
const MX = 552; // memory compiler and fakeram
const MW = 560;
const RX = 1164; // the 32 macros and the read
const RW = W - RX;

/** One bit in a flip-flop: a small square with the clock notch. */
const Bits: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    {Array.from({ length: 16 * 8 }, (_, i) => {
      const bx = x + (i % 16) * 28.5;
      const by = y + Math.floor(i / 16) * 28;
      return (
        <g key={i}>
          <rect x={bx} y={by} width={24} height={24} rx={3} fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.textSecondary} strokeWidth={2} />
          <polyline points={`${bx},${by + 12} ${bx + 6},${by + 16} ${bx},${by + 20}`} fill="none" stroke={THEME.textSecondary} strokeWidth={2} />
        </g>
      );
    })}
  </g>
);

/** Eight small and eight large macros. */
const Macros: React.FC<{ x: number; y: number; small: string; large: string }> = ({ x, y, small, large }) => (
  <g>
    <T x={x} y={y + 18} size={24} color={THEME.textSecondary}>{small}</T>
    <T x={x} y={y + 90} size={24} color={THEME.textSecondary}>{large}</T>
    {Array.from({ length: 8 }, (_, i) => (
      <g key={i}>
        <rect x={x + 130 + i * 39} y={y} width={33} height={36} rx={4} fill={HIT} fillOpacity={0.3} stroke={HIT} strokeWidth={2.5} />
        <rect x={x + 130 + i * 39} y={y + 48} width={33} height={84} rx={4} fill={HIT} fillOpacity={0.3} stroke={HIT} strokeWidth={2.5} />
      </g>
    ))}
  </g>
);

export const Ch02S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    not: at("不適合用標準元件拼", "One thing you don't build"),
    two: at("CVA6 有兩個", "CVA6 has two"),
    ff: at("如果每個位元都用", "Storing every bit"),
    big: at("面積會大很多", "would take far more area"),
    sram: at("所以晶片上用的是", "so chips use SRAM"),
    comp: at("memory compiler 這種工具", "a tool called a memory compiler"),
    none: at("但 ASAP7 沒有公開", "but ASAP7 has no public"),
    fake: at("叫 fakeram", "a stand-in called fakeram"),
    black: at("它是黑盒子", "it's a black box"),
    size: at("只有尺寸", "only a size"),
    pins: at("接腳和時序", "pins, and timing"),
    timing: at("和時序，數字", "timing, and the numbers"),
    thesis: at("數字從一篇", "the numbers are estimated"),
    n32: at("整個核心用了 32 塊", "The core uses 32"),
    ld: at("我們那條 ld 讀", "When our load reads"),
    sta: at("時序分析用的就是", "timing analysis relies"),
    edge: at("時脈邊緣之後", "data comes out"),
    ps: at("154.5 ps", "154.5 picoseconds"),
  };
  const caches = [
    { name: "I-cache", small: "tag", large: "data" },
    { name: "D-cache", small: "directory", large: "data" },
  ];
  const macros: Array<[string, string]> = [["I-cache tag", "64 × 45"], ["I-cache data", "64 × 512"], ["D-cache directory", "64 × 48"], ["D-cache data", "256 × 128"]];
  const dRead = useAppear(t.ld);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  // The two caches fill the canvas until the memory compiler needs the room beside them: they shrink, then the second
  // one slides under the first.
  const leave = (a: number, b: number) => interpolate(sec, [t.comp + a, t.comp + b], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const big = leave(-1.6, -1.1);
  const right = leave(-1.1, -0.65);
  /* the box and what the synthesis tool sees of it */
  const BX = MX + 150;
  const BY = 346;
  const BW = 270;
  const BH = 200;
  const pins = ["clk", "ce", "we", "addr", "wd"];
  /* the read */
  const EX = RX + 176; // clock edge
  const DX = EX + 200; // data valid
  const CK = 482;
  const RD = 582;

  return (
    <Stage scene={scene}>
      {/* the caches */}
      {caches.map((c, i) => (
        <g key={c.name} transform={`translate(${i * 924 * right} ${(50 - i * (LH + 24) * 1.768) * big}) scale(${1 + 0.768 * big})`}>
          <Box x={0} y={ly(i)} w={LW} h={LH} color={i === 1 && dRead > 0 ? INSN.ld : THEME.borderGlow} strokeWidth={i === 1 ? 2 + 2 * dRead : 2} />
          <T x={24} y={ly(i) + 36} size={34} weight={700}>{c.name}</T>
          <Appear at={t.two}>
            <T x={LW - 24} y={ly(i) + 37} size={28} weight={700} color={THEME.textSecondary} anchor="end">32 KiB</T>
          </Appear>
          <Appear at={-1} until={t.ff}>
            {Array.from({ length: 32 }, (_, k) => (
              <rect key={k} x={24 + (k % 8) * 56.5} y={ly(i) + 76 + Math.floor(k / 8) * 46} width={56.5} height={46} fill={HIT} fillOpacity={0.2} stroke={HIT} strokeWidth={2} />
            ))}
          </Appear>
          <Appear at={t.not + 0.5} until={t.ff}>
            <T x={24} y={ly(i) + 300} size={28} weight={700} color={THEME.amber}>{zh ? "陣列：不用標準元件拼" : "the array: not standard cells"}</T>
          </Appear>
          <Appear at={t.ff + 0.35} until={t.sram}>
            <Bits x={24} y={ly(i) + 72} />
          </Appear>
          <Appear at={Math.min(t.big, t.sram - 1.8)} until={t.sram}>
            <T x={24} y={ly(i) + 316} size={28} weight={700} color={THEME.amber}>{zh ? "每個位元一個 flip-flop：太大" : "a flip-flop per bit: too large"}</T>
          </Appear>
          <Appear at={t.sram + 0.35}>
            <Macros x={24} y={ly(i) + 96} small={c.small} large={c.large} />
            <T x={24} y={ly(i) + 290} size={28} weight={700} color={HIT}>{zh ? "陣列用 SRAM" : "the arrays are SRAM"}</T>
          </Appear>
        </g>
      ))}

      {/* where SRAM comes from */}
      <Appear at={t.comp - 0.3}>
        <T x={MX} y={28} size={28} weight={700}>{zh ? "真實製程" : "a real process"}</T>
        <Box x={MX} y={56} w={300} h={72} color={THEME.textPrimary} />
        <T x={MX + 150} y={92} size={28} weight={700} anchor="middle">memory compiler</T>
        <Arrow points={[[MX + 308, 92], [MX + 382, 92]]} color={THEME.textPrimary} width={4} />
        <rect x={MX + 390} y={56} width={MW - 390} height={72} rx={8} fill={HIT} fillOpacity={0.3} stroke={HIT} strokeWidth={2.5} />
        <T x={MX + 475} y={92} size={30} weight={700} anchor="middle">SRAM</T>
      </Appear>
      <Appear at={t.none}>
        <T x={MX} y={184} size={28} weight={700}>ASAP7</T>
        <Box x={MX} y={208} w={300} h={72} color={THEME.amber} fill="none" dashed strokeWidth={3} />
        <T x={MX + 150} y={244} size={28} weight={700} color={THEME.textMuted} anchor="middle">memory compiler</T>
        <T x={MX + 322} y={244} size={28} weight={700} color={THEME.amber}>{zh ? "沒有公開的" : "no public one"}</T>
      </Appear>
      <Appear at={t.fake}>
        <Box x={MX} y={300} w={MW} h={412} color={THEME.borderGlow} fill="#0B1222" />
        <rect x={BX} y={BY + 34} width={BW} height={BH} rx={8} fill="#000000" stroke={THEME.textPrimary} strokeWidth={4} />
        <T x={BX + BW / 2} y={BY + 80} size={36} weight={700} mono anchor="middle">fakeram</T>
      </Appear>
      <Appear at={t.black}>
        <T x={BX + BW / 2} y={BY + 164} size={84} weight={700} color={THEME.textMuted} anchor="middle">?</T>
      </Appear>
      <Appear at={t.size}>
        <path d={`M${BX},${BY + 14} H${BX + BW} M${BX},${BY + 4} v20 M${BX + BW},${BY + 4} v20`} stroke={THEME.cyan} strokeWidth={3} />
        <rect x={BX + BW / 2 - (zh ? 40 : 34)} y={BY - 6} width={zh ? 80 : 68} height={34} fill="#0B1222" />
        <T x={BX + BW / 2} y={BY + 12} size={28} weight={700} color={THEME.cyan} anchor="middle">{zh ? "尺寸" : "size"}</T>
      </Appear>
      <Appear at={t.pins}>
        {pins.map((p, i) => (
          <g key={p}>
            <path d={`M${BX - 36},${BY + 62 + i * 36} H${BX}`} stroke={THEME.cyan} strokeWidth={3} />
            <T x={BX - 44} y={BY + 62 + i * 36} size={24} mono anchor="end">{p}</T>
          </g>
        ))}
        <path d={`M${BX + BW},${BY + 134} H${BX + BW + 36}`} stroke={THEME.cyan} strokeWidth={3} />
        <T x={BX + BW + 44} y={BY + 134} size={24} mono>rd</T>
        <T x={MX + 24} y={BY + 18} size={28} weight={700} color={THEME.cyan}>{zh ? "接腳" : "pins"}</T>
      </Appear>
      <Appear at={t.timing}>
        <path d={`M${BX - 18},${BY + 250} H${BX + BW + 18}`} stroke={THEME.cyan} strokeWidth={3} />
        <polygon points={`${BX + BW + 24},${BY + 250} ${BX + BW + 8},${BY + 242} ${BX + BW + 8},${BY + 258}`} fill={THEME.cyan} />
        <T x={BX + BW / 2} y={BY + 280} size={28} weight={700} color={THEME.cyan} anchor="middle">{zh ? "時序：clk → rd" : "timing: clk → rd"}</T>
      </Appear>
      <Appear at={t.thesis}>
        <T x={MX + MW / 2} y={BY + 332} size={28} weight={700} color={THEME.amber} anchor="middle">{zh ? "數字從一篇博士論文推算" : "numbers estimated from a PhD thesis"}</T>
      </Appear>

      {/* the 32 of them */}
      <Appear at={t.n32}>
        <T x={RX} y={28} size={34} weight={700}>{zh ? "核心裡的 fakeram：32 塊" : "fakeram in the core: 32 macros"}</T>
        <T x={W - 144} y={74} size={24} color={THEME.textMuted} anchor="end">{zh ? "深度 × 寬度" : "depth × width"}</T>
      </Appear>
      {macros.map(([n, d], i) => {
        const used = i === 3 ? dRead : 0;
        return (
          <Appear key={n} at={t.n32 + 0.3 + i * 0.3}>
            <Box x={RX} y={98 + i * 62} w={RW} h={54} color={used > 0 ? INSN.ld : THEME.borderSubtle} fill={used > 0 ? "#0F2A3A" : THEME.bgCardSolid} strokeWidth={2 + 2 * used} />
            <T x={RX + 22} y={125 + i * 62} size={28} weight={600}>{n}</T>
            <T x={W - 144} y={125 + i * 62} size={28} mono anchor="end">{d}</T>
            <T x={W - 24} y={125 + i * 62} size={28} weight={700} color={HIT} mono anchor="end">× 8</T>
          </Appear>
        );
      })}

      {/* the load reads it */}
      <Appear at={t.ld}>
        <InsnCell x={RX} y={380} w={92} h={52} insn="ld" size={30} />
        <T x={RX + 112} y={406} size={30} weight={700} color={INSN.ld}>{zh ? "讀 D-cache" : "reads the D-cache"}</T>
        <T x={RX} y={CK + 26} size={28} mono>clk</T>
        <polyline points={`${RX + 90},${CK + 52} ${EX},${CK + 52} ${EX},${CK} ${W},${CK}`} fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
        <polygon points={`${EX},${CK + 14} ${EX - 10},${CK + 34} ${EX + 10},${CK + 34}`} fill={THEME.textPrimary} />
        <T x={RX} y={RD + 28} size={28} mono>rd</T>
        <path d={`M${RX + 90},${RD} H${DX - 12} M${RX + 90},${RD + 56} H${DX - 12}`} fill="none" stroke={THEME.textMuted} strokeWidth={3} />
        <rect x={RX + 90} y={RD} width={DX - RX - 102} height={56} fill="rgba(148,163,184,0.14)" />
      </Appear>
      <Appear at={t.ld} until={t.edge}>
        <path d={`M${DX - 12},${RD} H${W} M${DX - 12},${RD + 56} H${W}`} stroke={THEME.textMuted} strokeWidth={3} />
        <rect x={DX - 12} y={RD} width={W - DX + 12} height={56} fill="rgba(148,163,184,0.14)" />
      </Appear>
      <Appear at={t.edge}>
        <path d={`M${DX - 12},${RD} L${DX},${RD + 28} L${DX - 12},${RD + 56}`} fill="none" stroke={THEME.textMuted} strokeWidth={3} />
        <path d={`M${W},${RD} H${DX + 12} L${DX},${RD + 28} L${DX + 12},${RD + 56} H${W}`} fill={INSN.ld} fillOpacity={0.24} stroke={INSN.ld} strokeWidth={4} strokeLinejoin="round" />
        <T x={(DX + W) / 2 + 6} y={RD + 28} size={30} weight={700} color={INSN.ld} anchor="middle">{zh ? "資料" : "data"}</T>
        <path d={`M${EX},${CK + 52} V${RD + 82} M${DX},${RD + 56} V${RD + 82}`} stroke={THEME.textSecondary} strokeWidth={2.5} strokeDasharray="7 6" />
      </Appear>
      <Appear at={t.ps}>
        <Arrow points={[[(EX + DX) / 2, RD + 80], [EX + 2, RD + 80]]} color={THEME.amber} width={4} />
        <Arrow points={[[(EX + DX) / 2, RD + 80], [DX - 2, RD + 80]]} color={THEME.amber} width={4} />
        <T x={(EX + DX) / 2} y={RD + 112} size={36} weight={700} color={THEME.amber} anchor="middle">154.5 ps</T>
        <T x={DX + 24} y={RD + 113} size={28} weight={700} color={THEME.amber}>{zh ? "估計值" : "estimated"}</T>
      </Appear>
      <Appear at={t.sta}>
        <rect x={BX - 12} y={BY + 259} width={BW + 24} height={42} rx={8} fill="none" stroke={THEME.amber} strokeWidth={4} />
      </Appear>
      <Appear at={t.fake}>
        <Source>{zh ? "154.5 ps：典型條件（tt）；數字來源：V. Vashishtha 的博士論文，Arizona State University，2019" : "154.5 ps: typical corner (tt). Source of the numbers: V. Vashishtha, PhD dissertation, Arizona State University, 2019"}</Source>
      </Appear>
    </Stage>
  );
};
