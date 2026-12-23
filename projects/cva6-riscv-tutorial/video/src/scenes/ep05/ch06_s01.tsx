import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Box, cueAt, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/* The core complex as one square, every block to scale: scripts/evidence/ppa_d93e7f3/p6_synth.json, cc.units (um2 after mapping). */
const TOTAL = 62458;
const AFTER = 68420;
const SIDE = 670;
const GROWN = SIDE * Math.sqrt(AFTER / TOTAL);
const SX = 4;
const SY = 34;
const D = { area: 16881, sram: 10136 };
const I = { area: 13101, sram: 12398 };
const CW = (SIDE * (D.area + I.area)) / TOTAL;
const DH = (SIDE * D.area) / (D.area + I.area);
interface Block {
  zh: string[];
  en: string[];
  area: number;
  execute?: boolean;
}
const ROWS: Block[][] = [
  [{ zh: ["Issue"], en: ["Issue"], area: 5680 }, { zh: ["執行", "單元"], en: ["Execute"], area: 3358, execute: true }],
  [{ zh: ["記憶體端", "atomic"], en: ["Memory", "atomics"], area: 3486 }, { zh: ["MMU"], en: ["MMU"], area: 3451 }],
  [{ zh: ["主", "crossbar"], en: ["Main", "crossbar"], area: 2778 }, { zh: ["LSU"], en: ["LSU"], area: 2746 }],
  [{ zh: ["取指令"], en: ["Fetch"], area: 2383 }, { zh: ["I/O", "路徑"], en: ["I/O", "path"], area: 1696 }, { zh: ["PLIC"], en: ["PLIC"], area: 1485 }],
  [{ zh: ["其他"], en: ["Others"], area: 5413 }],
];

const Tile: React.FC<{ x: number; y: number; w: number; h: number; lines: string[]; color?: string; fill?: number; size?: number }> = ({ x, y, w, h, lines, color = THEME.textMuted, fill = 0.16, size = 24 }) => (
  <g>
    <rect x={x + 2} y={y + 2} width={w - 4} height={h - 4} rx={5} fill={color} fillOpacity={fill} stroke={color} strokeWidth={2} />
    {lines.map((l, i) => (
      <T key={l} x={x + w / 2} y={y + h / 2 + (i - (lines.length - 1) / 2) * 30} size={size} weight={600} anchor="middle">
        {l}
      </T>
    ))}
  </g>
);

const PX = 800; // the notes
const PW = W - PX;
const BAR = PW - 8;
const CACHE = THEME.cyan;
const EXEC = THEME.amber;

export const Ch06S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    total: at("62,458 平方微米", "62,458 square microns"),
    side: at("換成正方形", "As a square"),
    caches: at("兩個 cache 加上", "The two caches with"),
    half: at("合起來將近一半", "take up almost half"),
    sram: at("光是 SRAM", "the SRAM alone"),
    exec: at("執行單元，也就是", "The execution units"),
    five: at("只佔 5% 左右", "take only about 5 percent"),
    most: at("也就是說", "In other words"),
    buffer: at("合成之後還要加上", "After synthesis you still"),
    faster: at("再把一些元件換成", "swap in some faster"),
    more: at("面積會再多", "That adds roughly"),
    end: at("到 68,420", "for a total of"),
  };
  const tiles = useAppear(t.caches);
  const caches = useAppear(t.half);
  const exec = useAppear(t.exec);
  const g = interpolate(sec, [t.more, t.more + 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const side = SIDE + (GROWN - SIDE) * g;
  const RX = SX + CW;
  const RW = SIDE - CW;
  let y = SY;
  const rest = ROWS.map((row) => {
    const sum = row.reduce((s, b) => s + b.area, 0);
    const h = (sum / (TOTAL - D.area - I.area)) * SIDE;
    let x = RX;
    const cells = row.map((b) => {
      const w = (b.area / sum) * RW;
      const cell = { b, x, y, w, h };
      x += w;
      return cell;
    });
    y += h;
    return cells;
  });
  const cache = (cy: number, h: number, name: string, share: number, sh: number) => (
    <g>
      <Tile x={SX} y={cy} w={CW} h={h} lines={[]} color={CACHE} fill={0.12 + 0.16 * caches} />
      <T x={SX + 20} y={cy + 28} size={28} weight={700}>
        {name}
      </T>
      <Appear at={t.sram}>
        <rect x={SX + 10} y={cy + h - 10 - sh} width={CW - 20} height={sh} rx={4} fill="url(#sram)" stroke={CACHE} strokeWidth={2} />
        <rect x={SX + CW / 2 - 56} y={cy + h - 10 - sh / 2 - 22} width={112} height={44} rx={8} fill={THEME.bgCardSolid} />
        <T x={SX + CW / 2} y={cy + h - 10 - sh / 2} size={28} weight={700} color={CACHE} anchor="middle">
          SRAM
        </T>
      </Appear>
    </g>
  );
  /** One share of the whole, as a bar over the full width. */
  const share = (yy: number, s: number, part: number, color: string, label: string, value: string, hatch = false) => (
    <Appear at={s}>
      <T x={PX} y={yy} size={29} weight={700}>
        {label}
      </T>
      <T x={W} y={yy} size={38} weight={700} color={color} anchor="end">
        {value}
      </T>
      <rect x={PX} y={yy + 26} width={BAR} height={34} rx={5} fill={THEME.textMuted} fillOpacity={0.14} />
      <rect x={PX} y={yy + 26} width={BAR * part} height={34} rx={5} fill={hatch ? "url(#sram)" : color} fillOpacity={hatch ? 1 : 0.75} stroke={color} strokeWidth={2} />
    </Appear>
  );
  // the hatched rectangle in a cache has the share of the SRAM of the whole tile
  const sramH = (c: { area: number; sram: number }, h: number) => Math.min(h - 56, ((c.sram / c.area) * h * CW) / (CW - 20));

  return (
    <Stage scene={scene}>
      <defs>
        <pattern id="sram" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="12" height="12" fill={CACHE} fillOpacity="0.16" />
          <rect width="4" height="12" fill={CACHE} fillOpacity="0.42" />
        </pattern>
      </defs>

      {/* the square */}
      <rect x={SX} y={SY} width={SIDE} height={SIDE} rx={6} fill={THEME.bgCardSolid} stroke={THEME.textPrimary} strokeWidth={3} />
      <Appear at={-1} until={t.caches}>
        <T x={SX + SIDE / 2} y={SY + SIDE / 2} size={44} weight={700} anchor="middle">
          core complex
        </T>
      </Appear>
      <Appear at={t.side}>
        <path d={`M${SX},${6} V${26} M${SX + SIDE},${6} V${26} M${SX},16 H${SX + SIDE / 2 - 100} M${SX + SIDE / 2 + 100},16 H${SX + SIDE}`} stroke={THEME.textSecondary} strokeWidth={3} fill="none" />
        <T x={SX + SIDE / 2} y={16} size={28} weight={700} anchor="middle">
          {zh ? "約 0.25 mm" : "≈ 0.25 mm"}
        </T>
      </Appear>
      <g opacity={tiles}>
        {cache(SY, DH, "D-cache", D.area, sramH(D, DH))}
        {cache(SY + DH, SIDE - DH, "I-cache", I.area, sramH(I, SIDE - DH))}
        {rest.flat().map(({ b, x, y: by, w, h }) => (
          <Tile key={b.en.join()} x={x} y={by} w={w} h={h} lines={zh ? b.zh : b.en} color={b.execute && exec > 0 ? EXEC : THEME.textMuted} fill={b.execute ? 0.16 + 0.35 * exec : 0.16} />
        ))}
      </g>
      {/* what buffers and faster cells add, to scale */}
      <Appear at={t.more}>
        <path
          d={`M${SX + SIDE},${SY} H${SX + side} V${SY + side} H${SX} V${SY + SIDE} H${SX + SIDE} Z`}
          fill={THEME.emerald}
          fillOpacity={0.45}
          stroke={THEME.emerald}
          strokeWidth={2.5}
        />
      </Appear>

      {/* the figures */}
      <T x={PX} y={26} size={30} weight={700} color={THEME.textSecondary}>
        {zh ? "core complex，合成之後" : "Core complex after synthesis"}
      </T>
      <Appear at={t.total}>
        <T x={PX} y={82} size={58} weight={700}>
          62,458 µm²
        </T>
      </Appear>
      {share(156, t.half, (D.area + I.area) / TOTAL, CACHE, zh ? "兩個 cache，含控制電路" : "Two caches, with control logic", zh ? "約 48%" : "about 48%")}
      {share(256, t.sram, (D.sram + I.sram) / TOTAL, CACHE, zh ? "其中的 SRAM" : "SRAM alone", "36%", true)}
      {share(356, t.five, 3358 / TOTAL, EXEC, zh ? "執行單元：加、乘、除" : "Execution units: add, multiply, divide", zh ? "約 5%" : "about 5%")}
      <Appear at={t.most}>
        <T x={PX} y={464} size={32} weight={700}>
          {zh ? "大部分的面積：準備指令和資料，不是計算" : "Mostly for supplying instructions and data"}
        </T>
      </Appear>
      <Appear at={t.buffer}>
        <Box x={PX} y={506} w={PW} h={226} color={THEME.emerald} />
        <path d={`M${PX + 34},572 H${PX + 60} M${PX + 60},544 L${PX + 112},572 L${PX + 60},600 Z M${PX + 112},572 H${PX + 148}`} fill={THEME.emerald} fillOpacity={0.35} stroke={THEME.emerald} strokeWidth={3} />
        {[-38, 0, 38].map((d) => (
          <g key={d}>
            <path d={`M${PX + 148},572 V${572 + d} H${PX + 174}`} fill="none" stroke={THEME.emerald} strokeWidth={3} />
            <rect x={PX + 174} y={572 + d - 13} width={26} height={26} rx={4} fill={THEME.cobalt} fillOpacity={0.4} stroke={THEME.textSecondary} strokeWidth={2} />
          </g>
        ))}
        <T x={PX + 226} y={556} size={27} weight={700}>
          {zh ? "加上 buffer" : "add buffers"}
        </T>
        <T x={PX + 226} y={592} size={24} color={THEME.textSecondary}>
          {zh ? "推動遠處或很多個負載" : "long wires, many gates"}
        </T>
      </Appear>
      <Appear at={t.faster}>
        <T x={PX + 540} y={574} size={34} weight={700} color={THEME.emerald}>
          +
        </T>
        <T x={PX + 584} y={556} size={27} weight={700}>
          {zh ? "一部分元件" : "faster versions"}
        </T>
        <T x={PX + 584} y={592} size={27} weight={700}>
          {zh ? "換成比較快的版本" : "of some cells"}
        </T>
      </Appear>
      <Appear at={t.more}>
        <T x={PX + 32} y={676} size={36} weight={700} color={THEME.emerald}>
          {zh ? "多 9.5%" : "9.5% more"}
        </T>
      </Appear>
      <Appear at={t.end}>
        <T x={W - 32} y={676} size={52} weight={700} anchor="end">
          68,420 µm²
        </T>
      </Appear>
      <T x={W} y={756} size={20} color={THEME.textMuted} anchor="end">
        {zh ? "方塊大小依面積比例。ASAP7，pre-layout，SRAM 面積是估計值" : "Blocks drawn to scale by area. ASAP7, pre-layout; SRAM area is an estimate"}
      </T>
    </Stage>
  );
};
