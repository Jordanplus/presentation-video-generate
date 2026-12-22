import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/** Memory in cyan (the way of our load), everything else in blue; the same in ch03_s02. */
export const MEMORY = THEME.cyan;
export const DEVICE = "#60A5FA";

/* The address map, the highest address on top. Heights are not to scale. */
const MX = 600;
const MW = 420;
const RH = 62;
const GAP = 38;
const HOLE = 84; // the gap in which the last load of the scene lands
type Id = "dram" | "sram" | "uart" | "plic" | "dm" | "clint" | "rom";
const REGIONS: Array<{ id: Id; name: string; base: string; size: string; after: number }> = [
  { id: "dram", name: "DRAM", base: "0x1_0000_0000", size: "256 MiB", after: GAP },
  { id: "sram", name: "SRAM", base: "0x8000_0000", size: "64 KiB", after: HOLE },
  { id: "uart", name: "UART", base: "0x1000_0000", size: "4 KiB", after: 0 },
  { id: "plic", name: "PLIC", base: "0x0C00_0000", size: "64 MiB", after: GAP },
  { id: "dm", name: "Debug Module", base: "0x0300_0000", size: "4 KiB", after: GAP },
  { id: "clint", name: "CLINT", base: "0x0200_0000", size: "768 KiB", after: GAP },
  { id: "rom", name: "boot ROM", base: "0x0000_0000", size: "64 KiB", after: 0 },
];
const TOP = 38;
const top = (id: Id) => {
  let y = TOP;
  for (const r of REGIONS) {
    if (r.id === id) return y;
    y += RH + r.after;
  }
  return y;
};
const mid = (id: Id) => top(id) + RH / 2;
const END = top("rom") + RH;
const HOLE_Y = top("uart") - HOLE / 2;

const CORE = { x: 0, y: 186, w: 270, h: 256 };
const AX = 1044;
const SX = 1386; // sizes end here
const OX = 1440; // what comes of an access

export const Ch03S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const others = at("那其他裝置呢", "What about the other devices");
  const same = at("用的還是 load", "The core talks to them");
  const differ = at("差別只在位址", "Only the address is");
  const map = at("SoC 會先排好", "The SoC lays out");
  const lit: Partial<Record<Id, number>> = {
    dram: at("這一段是 DRAM", "this range is DRAM"),
    rom: at("這一段是開機的 ROM", "this one is the boot ROM"),
    uart: at("這一段是 UART", "this one is the UART"),
  };
  const toDram = at("把一個字元 store 到", "Store a character");
  const kept = at("它就存起來", "and it's kept");
  const toUart = at("同一個字元 store", "Store it to a particular");
  const sent = at("就會從序列埠", "and it goes out");
  const mmio = at("這種做法叫", "That's memory-mapped");
  const place = at("意思是裝置的暫存器", "device registers get a place");
  const hole = at("如果讀了一個", "Load from an address");
  const error = at("匯流排會回報錯誤", "and the bus returns");
  const fault = at("核心就產生", "so the core raises");
  const all = useAppear(mmio);
  const colorOf = (id: Id) => (id === "dram" || id === "sram" ? MEMORY : DEVICE);

  return (
    <Stage scene={scene}>
      <Box {...CORE} color={THEME.borderGlow} strokeWidth={3} />
      <T x={CORE.x + CORE.w / 2} y={CORE.y + 126} size={36} weight={700} anchor="middle">
        {zh ? "核心" : "Core"}
      </T>

      {/* the map */}
      <Appear at={0} until={map}>
        <rect x={MX} y={mid("dram") - RH / 2} width={MW} height={RH} rx={6} fill={MEMORY} fillOpacity={0.2} stroke={MEMORY} strokeWidth={3} />
        <T x={MX + MW / 2} y={mid("dram")} size={30} weight={700} anchor="middle">DRAM</T>
        <Appear at={others}>
          <rect x={MX} y={top("uart")} width={MW} height={END - top("uart")} rx={6} fill={DEVICE} fillOpacity={0.1} stroke={DEVICE} strokeWidth={3} strokeDasharray="8 7" />
          <T x={MX + MW / 2} y={(top("uart") + END) / 2} size={36} weight={700} color={DEVICE} anchor="middle">
            {zh ? "其他裝置？" : "other devices?"}
          </T>
        </Appear>
      </Appear>
      <Appear at={map}>
        <T x={MX + MW / 2} y={14} size={26} weight={700} anchor="middle">{zh ? "SoC 的位址表" : "address map of the SoC"}</T>
        <T x={SX} y={14} size={24} color={THEME.textMuted} anchor="end">{zh ? "大小" : "size"}</T>
        <rect x={MX} y={TOP} width={MW} height={END - TOP} fill="rgba(148,163,184,0.06)" stroke={THEME.textMuted} strokeWidth={2} strokeDasharray="4 6" />
        {REGIONS.map((r) => (
          <g key={r.id}>
            <rect x={MX} y={top(r.id)} width={MW} height={RH} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2} />
            <T x={MX + MW / 2} y={mid(r.id)} size={28} weight={600} color={THEME.textSecondary} anchor="middle">{r.name}</T>
            {r.after === GAP ? <T x={MX + MW / 2} y={top(r.id) + RH + GAP / 2 - 5} size={26} color={THEME.textMuted} anchor="middle">…</T> : null}
            <T x={SX} y={mid(r.id)} size={24} color={THEME.textSecondary} anchor="end">{r.size}</T>
          </g>
        ))}
      </Appear>
      <Appear at={map} until={hole}>
        <T x={MX + MW / 2} y={HOLE_Y - 5} size={26} color={THEME.textMuted} anchor="middle">…</T>
      </Appear>
      <Appear at={differ}>
        <T x={AX} y={14} size={24} color={THEME.textMuted}>{zh ? "從哪個位址開始" : "starts at"}</T>
      </Appear>
      {REGIONS.map((r) => (
        <Appear key={r.id} at={r.id === "dram" || r.id === "uart" ? differ : map}>
          <T x={AX} y={mid(r.id)} size={24} weight={600} mono>{r.base}</T>
        </Appear>
      ))}
      {REGIONS.map((r) => {
        const t = lit[r.id];
        const region = (
          <>
            <rect x={MX} y={top(r.id)} width={MW} height={RH} rx={6} fill={THEME.bgCardSolid} />
            <rect x={MX} y={top(r.id)} width={MW} height={RH} rx={6} fill={colorOf(r.id)} fillOpacity={0.22} stroke={colorOf(r.id)} strokeWidth={3} />
            <T x={MX + MW / 2} y={mid(r.id)} size={30} weight={700} anchor="middle">{r.name}</T>
          </>
        );
        if (t !== undefined) return <Appear key={r.id} at={t}>{region}</Appear>;
        return <g key={r.id} opacity={all}>{region}</g>;
      })}

      {/* the way to memory, and the same instructions to a device */}
      <Arrow points={[[135, CORE.y - 6], [135, mid("dram")], [MX - 6, mid("dram")]]} color={MEMORY} width={5} />
      <Appear at={same}>
        <Arrow points={[[CORE.w + 6, mid("uart")], [MX - 6, mid("uart")]]} color={DEVICE} width={5} />
      </Appear>
      <Appear at={same} until={toDram}>
        {[mid("dram"), mid("uart")].map((y) => (
          <T key={y} x={(CORE.w + MX) / 2} y={y - 28} size={28} weight={700} mono anchor="middle">load / store</T>
        ))}
      </Appear>
      <Appear at={toDram + 0.35}>
        <T x={(CORE.w + MX) / 2} y={mid("dram") - 28} size={28} weight={700} mono anchor="middle">store 'A'</T>
      </Appear>
      <Appear at={toUart}>
        <T x={(CORE.w + MX) / 2} y={mid("uart") - 28} size={28} weight={700} mono anchor="middle">store 'A'</T>
      </Appear>
      <Appear at={kept}>
        <Arrow points={[[SX + 12, mid("dram")], [OX - 6, mid("dram")]]} color={MEMORY} width={4} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={OX + i * 62} y={mid("dram") - 30} width={62} height={60} fill={MEMORY} fillOpacity={i === 1 ? 0.35 : 0.08} stroke={MEMORY} strokeWidth={2} />
            {i === 1 ? <T x={OX + 93} y={mid("dram")} size={34} weight={700} mono anchor="middle">A</T> : null}
          </g>
        ))}
        <T x={OX} y={mid("dram") + 58} size={28} weight={700} color={MEMORY}>{zh ? "存在記憶體裡" : "kept in memory"}</T>
      </Appear>
      <Appear at={sent}>
        <Arrow points={[[SX + 12, mid("uart")], [OX - 6, mid("uart")]]} color={DEVICE} width={4} />
        <Box x={OX} y={mid("uart") - 30} w={248} h={130} color={DEVICE} fill="#060A14" strokeWidth={3} />
        <T x={OX + 24} y={mid("uart") + 4} size={34} weight={700} mono>A</T>
        <rect x={OX + 50} y={mid("uart") - 14} width={18} height={34} fill={THEME.textSecondary} />
        <T x={OX} y={mid("uart") + 130} size={28} weight={700} color={DEVICE}>{zh ? "從序列埠送出去" : "sent out the serial port"}</T>
      </Appear>

      <Appear at={mmio}>
        <T x={0} y={552} size={44} weight={700} color={DEVICE}>memory-mapped I/O</T>
      </Appear>
      <Appear at={place}>
        <T x={0} y={608} size={28} weight={600}>{zh ? "裝置的暫存器也排進位址表，" : "device registers get addresses too:"}</T>
        <T x={0} y={650} size={28} weight={600}>{zh ? "用 load 和 store 就能存取" : "loads and stores reach them"}</T>
      </Appear>

      {/* nobody at this address */}
      <Appear at={hole}>
        <Arrow points={[[CORE.w + 6, HOLE_Y - 14], [MX - 6, HOLE_Y - 14]]} color={THEME.textPrimary} width={4} />
        <T x={(CORE.w + MX) / 2} y={HOLE_Y - 40} size={28} weight={700} mono anchor="middle">load</T>
        <T x={MX + MW / 2} y={HOLE_Y} size={28} weight={700} color={THEME.textPrimary} anchor="middle">{zh ? "沒有裝置" : "no device"}</T>
        <T x={AX} y={HOLE_Y} size={24} weight={600} mono>0x2000_0000</T>
      </Appear>
      <Appear at={error}>
        <Arrow points={[[MX - 6, HOLE_Y + 14], [CORE.w + 6, HOLE_Y + 14]]} color={THEME.red} width={5} />
        <T x={AX + 192} y={HOLE_Y} size={28} weight={700} color={THEME.red}>{zh ? "匯流排回報錯誤（DECERR）" : "the bus returns an error (DECERR)"}</T>
      </Appear>
      <Appear at={fault}>
        <Box {...CORE} color={THEME.red} fill="none" strokeWidth={4} />
        <T x={CORE.x + CORE.w / 2} y={CORE.y + 200} size={32} weight={700} color={THEME.red} anchor="middle">access fault</T>
      </Appear>

      <Appear at={map}>
        <Source>
          {zh ? "參考 SoC 的位址表，未按比例；0x0400_0000 的錯誤記錄單元沒有畫出來" : "Address map of the reference SoC, not to scale; the bus error unit at 0x0400_0000 is not drawn"}
        </Source>
      </Appear>
    </Stage>
  );
};
