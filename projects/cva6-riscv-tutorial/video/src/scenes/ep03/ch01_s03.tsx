import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, InsnCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { Lang, SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";
import { MISS } from "../ep02/ch01_s03";

/* The map of the system. Later scenes draw it again, whole or in part, so everything on it has one place. */
type Rect = { x: number; y: number; w: number; h: number };
export const MAP = {
  soc: { x: 0, y: 0, w: 1808, h: 728 },
  cc: { x: 28, y: 24, w: 1752, h: 452 },
  core: { x: 60, y: 88, w: 620, h: 164 },
  icache: { x: 84, y: 152, w: 276, h: 78 },
  dcache: { x: 380, y: 152, w: 276, h: 78 },
  xbar: { x: 60, y: 316, w: 620, h: 64 },
  ioXbar: { x: 860, y: 316, w: 888, h: 64 },
  clint: { x: 860, y: 88, w: 280, h: 164 },
  plic: { x: 1164, y: 88, w: 280, h: 164 },
  debug: { x: 1468, y: 88, w: 280, h: 164 },
  memPort: { x: 358, y: 446, w: 320, h: 60 },
  devPort: { x: 1144, y: 446, w: 320, h: 60 },
  sram: { x: 60, y: 584, w: 286, h: 84 },
  dram: { x: 370, y: 584, w: 296, h: 84 },
  rom: { x: 994, y: 584, w: 290, h: 84 },
  uart: { x: 1324, y: 584, w: 290, h: 84 },
} as const satisfies Record<string, Rect>;
export type MapPart = keyof typeof MAP;
const cx = (p: MapPart) => MAP[p].x + MAP[p].w / 2;
const bottom = (p: MapPart) => MAP[p].y + MAP[p].h;

const Clock: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g fill="none" stroke={THEME.textPrimary} strokeWidth={3.5} strokeLinecap="round">
    <circle cx={x} cy={y} r={24} />
    <polyline points={`${x},${y - 14} ${x},${y} ${x + 11},${y + 7}`} />
  </g>
);

/** The system, part by part. `show` is the opacity of each part (1 when absent), `lit` draws its outline in another colour. */
export const SocMap: React.FC<{ lang: Lang; show?: Partial<Record<MapPart, number>>; lit?: Partial<Record<MapPart, string>>; reference?: number }> = ({
  lang, show = {}, lit = {}, reference = 1,
}) => {
  const zh = lang === "zh";
  const o = (p: MapPart) => show[p] ?? 1;
  const link = (p: MapPart, points: Array<[number, number]>) => (o(p) > 0 ? <g opacity={o(p)}><Arrow points={points} color={lit[p] ?? THEME.textMuted} /></g> : null);
  const box = (p: MapPart, lines: Array<[string, number, string?]>, color: string = THEME.borderGlow, fill?: string) => {
    const r = MAP[p];
    return o(p) > 0 ? (
      <g opacity={o(p)}>
        <Box {...r} color={lit[p] ?? color} fill={fill} strokeWidth={lit[p] ? 4 : 2.5} />
        {lines.map(([l, size, c], i) => (
          <T key={l} x={cx(p)} y={r.y + r.h / 2 + (i - (lines.length - 1) / 2) * 34} size={size} weight={i ? 500 : 700} color={c} anchor="middle">{l}</T>
        ))}
      </g>
    ) : null;
  };
  const helper = (p: "clint" | "plic" | "debug", name: string, role: string, icon: React.ReactNode) => {
    const r = MAP[p];
    return o(p) > 0 ? (
      <g opacity={o(p)}>
        <Box {...r} color={lit[p] ?? THEME.borderGlow} strokeWidth={lit[p] ? 4 : 2.5} />
        {icon}
        <T x={cx(p)} y={r.y + 96} size={30} weight={700} anchor="middle">{name}</T>
        <T x={cx(p)} y={r.y + 134} size={26} color={THEME.textSecondary} anchor="middle">{role}</T>
      </g>
    ) : null;
  };
  const port = (p: "memPort" | "devPort", name: string, bits: string) => {
    const r = MAP[p];
    return o(p) > 0 ? (
      <g opacity={o(p)}>
        <rect {...{ x: r.x, y: r.y, width: r.w, height: r.h }} rx={30} fill="#13294B" stroke={lit[p] ?? THEME.textPrimary} strokeWidth={lit[p] ? 4 : 3} />
        <T x={cx(p)} y={r.y + r.h / 2} size={28} weight={700} anchor="middle">
          {name}
          <tspan dx={14} fontSize={24} fontWeight={500} fill={THEME.textSecondary}>{bits}</tspan>
        </T>
      </g>
    ) : null;
  };
  const io = (p: MapPart) => link(p, [[cx(p), MAP.ioXbar.y - 4], [cx(p), bottom(p) + 4]]);
  const bar = "#16213A";
  const PLX = cx("plic");

  return (
    <g>
      {o("soc") > 0 ? (
        <g opacity={o("soc")}>
          <Box {...MAP.soc} color={THEME.textSecondary} fill="none" dashed strokeWidth={3} />
          <T x={28} y={700} size={30} weight={700}>
            SoC
            <tspan dx={18} fontSize={26} fontWeight={600} fill={THEME.textSecondary} fillOpacity={reference}>{zh ? "專案附的範例：參考 SoC" : "the project's example: the reference SoC"}</tspan>
          </T>
        </g>
      ) : null}
      {o("cc") > 0 ? (
        <g opacity={o("cc")}>
          <Box {...MAP.cc} color={lit.cc ?? THEME.cobalt} fill="rgba(59,130,246,0.07)" strokeWidth={lit.cc ? 5 : 3} />
          <T x={60} y={57} size={30} weight={700}>core complex</T>
        </g>
      ) : null}
      {o("core") > 0 ? (
        <g opacity={o("core")}>
          <Box {...MAP.core} color={lit.core ?? THEME.borderGlow} strokeWidth={lit.core ? 4 : 3} />
          <T x={84} y={121} size={32} weight={700}>{zh ? "CVA6 核心" : "CVA6 core"}</T>
        </g>
      ) : null}
      {box("icache", [["I-cache", 28], ["32 KiB", 24, THEME.textSecondary]], THEME.textSecondary, "#16213A")}
      {box("dcache", [["D-cache", 28], ["32 KiB", 24, THEME.textSecondary]], THEME.textSecondary, "#16213A")}

      {link("xbar", [[cx("icache"), bottom("core") + 4], [cx("icache"), MAP.xbar.y - 4]])}
      {link("xbar", [[cx("dcache"), bottom("core") + 4], [cx("dcache"), MAP.xbar.y - 4]])}
      {box("xbar", [[zh ? "主 crossbar：依位址分路" : "main crossbar: routes by address", 26]], THEME.textSecondary, bar)}
      {link("ioXbar", [[MAP.xbar.x + MAP.xbar.w + 4, MAP.xbar.y + 32], [MAP.ioXbar.x - 4, MAP.xbar.y + 32]])}
      {box("ioXbar", [["I/O crossbar", 26]], THEME.textSecondary, bar)}
      {o("ioXbar") > 0 ? <g opacity={o("ioXbar")}>{io("clint")}{io("plic")}{io("debug")}</g> : null}

      {helper("clint", "CLINT", zh ? "管時間" : "keeps time", <Clock x={cx("clint")} y={MAP.clint.y + 44} />)}
      {helper("plic", "PLIC", zh ? "管中斷" : "manages interrupts", (
        <g>
          {[-18, 0, 18].map((d) => (
            <polyline key={d} points={`${PLX - 52},${MAP.plic.y + 44 + d} ${PLX - 26},${MAP.plic.y + 44 + d} ${PLX - 6},${MAP.plic.y + 44}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3.5} strokeLinejoin="round" />
          ))}
          <Arrow points={[[PLX - 6, MAP.plic.y + 44], [PLX + 52, MAP.plic.y + 44]]} color={THEME.textPrimary} width={3.5} />
        </g>
      ))}
      {helper("debug", "Debug Module", zh ? "給除錯器用" : "serves the debugger", (
        <g>
          <circle cx={cx("debug")} cy={MAP.debug.y + 44} r={24} fill="none" stroke={THEME.textPrimary} strokeWidth={3.5} />
          {[-10, 3].map((d) => <rect key={d} x={cx("debug") + d} y={MAP.debug.y + 33} width={7} height={22} fill={THEME.textPrimary} />)}
        </g>
      ))}

      {link("memPort", [[cx("memPort"), bottom("xbar") + 4], [cx("memPort"), MAP.memPort.y - 4]])}
      {port("memPort", zh ? "記憶體 port" : "memory port", zh ? "128 bit" : "128-bit")}
      {link("devPort", [[cx("devPort"), bottom("ioXbar") + 4], [cx("devPort"), MAP.devPort.y - 4]])}
      {port("devPort", zh ? "裝置 port" : "device port", zh ? "64 bit" : "64-bit")}

      {link("sram", [[cx("memPort"), 545], [cx("sram"), 545], [cx("sram"), MAP.sram.y - 4]])}
      {link("dram", [[cx("dram"), bottom("memPort") + 4], [cx("dram"), MAP.dram.y - 4]])}
      {box("sram", [["SRAM", 30]], THEME.textSecondary)}
      {box("dram", [["DRAM", 30]], THEME.textSecondary)}
      {link("rom", [[cx("devPort"), bottom("devPort") + 4], [cx("devPort"), 545], [cx("rom"), 545], [cx("rom"), MAP.rom.y - 4]])}
      {link("uart", [[cx("devPort"), bottom("devPort") + 4], [cx("devPort"), 545], [cx("uart"), 545], [cx("uart"), MAP.uart.y - 4]])}
      {box("rom", [["boot ROM", 30], [zh ? "開機用" : "for booting", 24, THEME.textSecondary]], THEME.textSecondary)}
      {box("uart", [["UART", 30], [zh ? "序列埠：收送文字" : "serial port: text", 24, THEME.textSecondary]], THEME.textSecondary)}
    </g>
  );
};

/** The way of our ld from the D-cache to DRAM, on the map. */
export const LoadPath: React.FC = () => {
  const c = cx("dcache");
  return (
    <g>
      {([[bottom("core") + 4, MAP.xbar.y - 4], [bottom("xbar") + 4, MAP.memPort.y - 4], [bottom("memPort") + 4, MAP.dram.y - 4]] as const).map(([a, b]) => (
        <Arrow key={a} points={[[c, a], [c, b]]} color={MISS} width={7} />
      ))}
      <InsnCell x={c - 50} y={99} w={100} h={44} insn="ld" size={28} />
    </g>
  );
};

/** The wires of a bus, seen between a port and what is behind it. */
const Wires: React.FC<{ x: number }> = ({ x }) => (
  <g>
    {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => (
      <line key={i} x1={x + i * 20} x2={x + i * 20} y1={510} y2={690} stroke={THEME.textSecondary} strokeWidth={3} />
    ))}
  </g>
);

export const Ch01S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    cc: at("叫 core complex", "called the core complex"),
    open: at("在開源的 CVA6", "to the open-source CVA6"),
    fixes: at("修正錯誤", "adds bug fixes"),
    checked: at("再加上驗證", "and verification"),
    unit: at("交付的就是", "this is the unit"),
    inside: at("裡面有核心", "It holds the core"),
    caches: at("兩個 cache", "its two caches"),
    clint: at("CLINT 管時間", "The CLINT keeps"),
    plic: at("PLIC 管中斷", "the PLIC manages"),
    debug: at("Debug Module 給", "the Debug Module serves"),
    ports: at("Core complex 對外", "The core complex has two"),
    mem: at("一個接記憶體", "one for memory"),
    dev: at("一個接其他", "one for other"),
    bus: at("匯流排，就是", "A bus is"),
    rules: at("共同約定", "agreed rules"),
    outside: at("再往外", "Add memory"),
    memory: at("加上記憶體", "Add memory"),
    rom: at("開機用的 ROM", "a boot ROM"),
    uart: at("還有收送文字", "and a UART"),
    soc: at("就成了一個完整", "and you have a complete"),
    reference: at("接好的範例", "The project includes"),
    ours: at("後面都用它", "we use it from"),
  };
  const xbar = useAppear(t.ports);
  const unit = useAppear(t.unit) * (1 - useAppear(t.inside));
  const show: Partial<Record<MapPart, number>> = {
    cc: useAppear(t.cc),
    icache: useAppear(t.caches),
    dcache: useAppear(t.caches),
    clint: useAppear(t.clint),
    plic: useAppear(t.plic),
    debug: useAppear(t.debug),
    xbar,
    ioXbar: xbar,
    memPort: useAppear(t.mem),
    devPort: useAppear(t.dev),
    sram: useAppear(t.memory + 0.35),
    dram: useAppear(t.memory + 0.35),
    rom: useAppear(t.rom + 0.2),
    uart: useAppear(t.uart),
    soc: useAppear(t.soc),
  };
  const lit = useAppear(t.ours) > 0 ? { dcache: MISS, memPort: MISS, dram: MISS } : {};
  // The core complex stands in the middle until its ports need the lower part.
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const down = 126 * (1 - interpolate(sec, [t.ports - 0.8, t.ports], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) }));
  // The unit that is delivered, spelled out where the three helpers will stand.
  const parts: Array<[number, string, number]> = [
    [t.open, zh ? "開源的 CVA6" : "open-source CVA6", MAP.clint.x],
    [t.fixes, zh ? "修正錯誤" : "bug fixes", MAP.plic.x],
    [t.checked, zh ? "驗證" : "verification", MAP.debug.x],
  ];

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
      <SocMap lang={lang} show={show} lit={{ ...lit, ...(unit > 0 ? { cc: THEME.textPrimary } : {}) }} reference={useAppear(t.reference)} />

      {parts.map(([when, label, x]) => (
        <Appear key={label} at={when} until={t.inside}>
          <rect x={x} y={130} width={280} height={80} rx={12} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
          <T x={x + 140} y={170} size={28} weight={700} anchor="middle">{label}</T>
        </Appear>
      ))}
      {[1, 2].map((i) => (
        <Appear key={i} at={Math.max(parts[i - 1][0], parts[i][0])} until={t.inside}>
          <T x={parts[i][2] - 12} y={170} size={30} weight={700} anchor="middle">+</T>
        </Appear>
      ))}
      <Appear at={t.unit} until={t.inside}>
        <Arrow points={[[1304, 216], [1304, 284]]} color={THEME.textPrimary} width={4} />
        <T x={1304} y={318} size={34} weight={700} anchor="middle">{zh ? "專案交付的，是這一整塊" : "what the project delivers: this whole block"}</T>
      </Appear>
      </g>

      <Appear at={t.bus} until={t.outside}>
        <Wires x={cx("memPort")} />
        <Wires x={cx("devPort")} />
        <T x={911} y={590} size={34} weight={700} anchor="middle">{zh ? "匯流排：一組連線" : "bus: a set of wires"}</T>
        <Arrow points={[[770, 610], [638, 610]]} color={THEME.textSecondary} />
        <Arrow points={[[1052, 610], [1184, 610]]} color={THEME.textSecondary} />
      </Appear>
      <Appear at={t.rules} until={t.outside}>
        <T x={911} y={634} size={30} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "照共同的約定傳資料" : "+ agreed rules"}</T>
      </Appear>

      <Appear at={t.ours}>
        <LoadPath />
        <T x={700} y={626} size={28} weight={700} color={MISS}>{zh ? <>我們的 <Code>ld</Code> 走這條路</> : "the path of our load"}</T>
      </Appear>
      <Appear at={t.soc}>
        <Source>{zh ? "沒有畫出：匯流排錯誤記錄單元、JTAG 接腳、路上的暫存器" : "Not drawn: the bus error unit, the JTAG pins, the register stages on the way"}</Source>
      </Appear>
    </Stage>
  );
};
