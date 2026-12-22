import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { DEVICE, MEMORY } from "./ch03_s01";

/* The table: one row per region, one column per attribute. */
const NW = 366;
const CW = 226;
const colX = (c: number) => NW + 14 + c * (CW + 12);
const HEAD = 78;
const HH = 104;
const ROW = 78;
const rowY = (r: number) => HEAD + HH + 14 + r * (ROW + 8);
const TABLE_END = rowY(5) - 8;
const ROWS = [
  { name: "DRAM", base: "0x1_0000_0000", memory: true, yes: [true, true, true] },
  { name: "boot ROM", base: "0x0000_0000", memory: false, yes: [true, false, true] },
  { name: "UART", base: "0x1000_0000", memory: false, yes: [false, false, false] },
  { name: "CLINT", base: "0x0200_0000", memory: false, yes: [false, false, false] },
  { name: "PLIC", base: "0x0C00_0000", memory: false, yes: [false, false, false] },
];
const UART = 2;

/* The panel on the right: what the current attribute means for the UART, then the two ways out. */
const PX = 1170;
const PW = 1808 - PX;
const SW = { x: 1170, y: 336, w: 210, h: 100 };
const OUT = { x: 1500, w: 308, h: 130 };
const MEM_Y = 128;
const DEV_Y = 514;

export const Ch03S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const config = at("CVA6 有一份參數設定", "CVA6 has a set of parameters");
  const each = at("裡面替每一段", "and it gives each range");
  const pma = at("叫它 PMA", "RISC-V calls these");
  const three = at("這裡看三個", "Here are three");
  const cols = [
    {
      t: at("第一，能不能執行", "First, is it executable"),
      title: zh ? ["可執行"] : ["executable"],
      sub: zh ? "能不能抓指令" : "fetch from here?",
    },
    {
      t: at("第二，能不能快取", "Second, is it cacheable"),
      title: zh ? ["可快取"] : ["cacheable"],
      sub: zh ? "能不能放進 cache" : "keep in the cache?",
    },
    {
      t: at("第三，讀取會不會", "Third, does reading"),
      title: zh ? ["讀取沒有副作用"] : ["idempotent"],
      sub: zh ? "idempotent" : "no side effects?",
    },
  ];
  const fetch = at("從 UART 抓指令", "Fetching instructions from the UART");
  const blocked = at("直接擋下來", "so it gets blocked");
  const changes = at("UART 的狀態隨時", "The UART's status keeps");
  const cached = at("如果存進 cache", "Put it in the cache");
  const old = at("就會繼續讀到舊的", "and you'd keep reading");
  const next = at("下一段專門講", "We'll get to that next");
  const route = at("Core complex 還用", "The core complex also uses");
  const toMem = at("可以快取的位址，走", "Cacheable addresses go");
  const toDev = at("其他的，走裝置", "and the rest go");
  const one = at("兩件事用同一組規則", "One set of rules");
  const col2 = useAppear(route);
  const word = (column: number, yes: boolean) => (zh ? (column === 2 ? (yes ? "是" : "否") : yes ? "可以" : "不行") : yes ? "yes" : "no");

  return (
    <Stage scene={scene}>
      {/* the regions of the last scene */}
      {ROWS.map((r, i) => {
        const color = r.memory ? MEMORY : DEVICE;
        return (
          <g key={r.name}>
            <rect x={0} y={rowY(i)} width={NW} height={ROW} rx={10} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={2.5} />
            <T x={20} y={rowY(i) + ROW / 2} size={30} weight={700}>{r.name}</T>
            <T x={NW - 16} y={rowY(i) + ROW / 2} size={22} color={THEME.textSecondary} mono anchor="end">{r.base}</T>
          </g>
        );
      })}
      <T x={0} y={HEAD + HH / 2} size={28} weight={700} color={THEME.textSecondary}>{zh ? "位址範圍" : "address range"}</T>

      <Appear at={config}>
        <T x={0} y={24} size={34} weight={700}>{zh ? "配置" : "configuration"}</T>
        <T x={zh ? 90 : 240} y={26} size={22} color={THEME.textMuted} mono>cv64a60ax_nofd_config_pkg.sv</T>
      </Appear>
      <Appear at={each}>
        {[0, 1, 2].map((c) => (
          <g key={c}>
            <Box x={colX(c)} y={HEAD} w={CW} h={HH} color={THEME.textMuted} />
            {ROWS.map((r, i) => <Box key={r.name} x={colX(c)} y={rowY(i)} w={CW} h={ROW} color={THEME.borderSubtle} />)}
          </g>
        ))}
      </Appear>
      <Appear at={three} until={cols[0].t}>
        {[0, 1, 2].map((c) => <T key={c} x={colX(c) + CW / 2} y={HEAD + HH / 2} size={48} weight={700} color={THEME.textSecondary} anchor="middle">{String(c + 1)}</T>)}
      </Appear>
      <Appear at={pma}>
        <rect x={PX} y={0} width={zh ? 330 : 496} height={48} rx={24} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.cobalt} strokeWidth={2.5} />
        <T x={PX + 28} y={25} size={30} weight={700}>PMA</T>
        <T x={PX + 116} y={26} size={26}>{zh ? "實體記憶體屬性" : "physical memory attributes"}</T>
      </Appear>

      {cols.map((c, k) => (
        <Appear key={k} at={c.t}>
          <Box x={colX(k)} y={HEAD} w={CW} h={HH} color={THEME.textPrimary} strokeWidth={3} />
          <T x={colX(k) + CW / 2} y={HEAD + 36} size={28} weight={700} anchor="middle">{c.title[0]}</T>
          <T x={colX(k) + CW / 2} y={HEAD + 76} size={22} color={THEME.textSecondary} anchor="middle">{c.sub}</T>
          {ROWS.map((r, i) => (
            <g key={r.name}>
              <rect x={colX(k)} y={rowY(i)} width={CW} height={ROW} rx={12} fill={r.yes[k] ? THEME.emerald : THEME.textMuted} fillOpacity={r.yes[k] ? 0.22 : 0.1} stroke={r.yes[k] ? THEME.emerald : THEME.textMuted} strokeWidth={2.5} />
              <T x={colX(k) + CW / 2} y={rowY(i) + ROW / 2} size={32} weight={700} color={r.yes[k] ? THEME.emerald : THEME.textSecondary} anchor="middle">
                {word(k, r.yes[k])}
              </T>
            </g>
          ))}
        </Appear>
      ))}

      {/* 1: fetching from the UART */}
      <Appear at={fetch} until={cols[1].t}>
        <Box x={colX(0)} y={rowY(UART)} w={CW} h={ROW} color={THEME.textPrimary} fill="none" strokeWidth={4} />
        <Box x={PX} y={rowY(1)} w={250} h={ROW * 3 + 16} color={THEME.borderGlow} strokeWidth={3} />
        <Lines x={PX + 125} y={rowY(UART) + ROW / 2} lines={zh ? ["核心", "抓指令"] : ["core", "fetches"]} size={32} weight={700} />
        <Arrow points={[[PX + 256, rowY(UART) + ROW / 2], [PX + 384, rowY(UART) + ROW / 2]]} width={5} color={THEME.textPrimary} />
        <Box x={PX + 392} y={rowY(1)} w={PW - 392} h={ROW * 3 + 16} color={DEVICE} strokeWidth={3} />
        <T x={PX + 392 + (PW - 392) / 2} y={rowY(UART) + ROW / 2} size={32} weight={700} anchor="middle">UART</T>
      </Appear>
      <Appear at={blocked} until={cols[1].t}>
        <Mark x={PX + 314} y={rowY(UART) + ROW / 2} ok={false} />
        <T x={PX + PW / 2} y={rowY(4) + ROW / 2} size={32} weight={700} color={THEME.red} anchor="middle">instruction access fault</T>
      </Appear>
      {/* 2: a cached status */}
      <Appear at={changes} until={cols[2].t}>
        <Box x={colX(1)} y={rowY(UART)} w={CW} h={ROW} color={THEME.textPrimary} fill="none" strokeWidth={4} />
      </Appear>
      <Appear at={changes} until={cols[2].t}>
        <Box x={PX + 372} y={rowY(1)} w={PW - 372} h={ROW * 3 + 16} color={DEVICE} strokeWidth={3} />
        <T x={PX + 505} y={rowY(1) + 44} size={32} weight={700} anchor="middle">UART</T>
        <Lines x={PX + 505} y={rowY(3) - 4} lines={zh ? ["狀態：", "一直在變"] : ["status:", "keeps changing"]} size={30} weight={700} color={DEVICE} />
      </Appear>
      <Appear at={cached} until={cols[2].t}>
        <Box x={PX} y={rowY(1)} w={250} h={ROW * 3 + 16} color={THEME.borderGlow} strokeWidth={3} />
        <T x={PX + 125} y={rowY(1) + 44} size={32} weight={700} anchor="middle">D-cache</T>
        <Lines x={PX + 125} y={rowY(3) - 4} lines={zh ? ["存下來的", "狀態"] : ["the saved", "status"]} size={30} weight={700} color={THEME.textSecondary} />
        <Arrow points={[[PX + 364, rowY(UART) + ROW / 2], [PX + 258, rowY(UART) + ROW / 2]]} width={5} color={THEME.textMuted} dashed />
      </Appear>
      <Appear at={old} until={cols[2].t}>
        <Arrow points={[[PX + 125, rowY(4) - 2], [PX + 125, rowY(4) + 44]]} width={5} color={THEME.red} />
        <T x={PX} y={rowY(4) + 72} size={32} weight={700} color={THEME.red}>{zh ? "每次都讀到舊的狀態" : "every read gets the old status"}</T>
      </Appear>
      {/* 3: next scene */}
      <Appear at={cols[2].t + 0.35} until={route}>
        <Box x={colX(2)} y={rowY(UART)} w={CW} h={ROW} color={THEME.textPrimary} fill="none" strokeWidth={4} />
        <T x={PX + PW / 2} y={rowY(1) + 60} size={40} weight={700} anchor="middle">{zh ? "讀完以後，" : "Does a read leave"}</T>
        <T x={PX + PW / 2} y={rowY(1) + 116} size={40} weight={700} anchor="middle">{zh ? "裝置還是原樣嗎？" : "the device unchanged?"}</T>
      </Appear>
      <Appear at={next} until={route}>
        <T x={PX + PW / 2} y={rowY(1) + 190} size={32} weight={700} color={DEVICE} anchor="middle">{zh ? "下一段" : "coming up next"}</T>
      </Appear>

      {/* the second attribute also picks the port */}
      <Appear at={route + 0.35}>
        <rect x={colX(1) - 6} y={HEAD - 6} width={CW + 12} height={TABLE_END - HEAD + 12} rx={14} fill="none" stroke={THEME.cobalt} strokeWidth={5} opacity={col2} />
        <Arrow points={[[colX(1) + CW / 2, TABLE_END + 8], [colX(1) + CW / 2, 674], [SW.x + SW.w / 2, 674], [SW.x + SW.w / 2, SW.y + SW.h + 8]]} color={THEME.cobalt} width={5} />
        <Box {...SW} color={THEME.cobalt} strokeWidth={4} />
        <T x={SW.x + SW.w / 2} y={SW.y + SW.h / 2} size={32} weight={700} anchor="middle">{zh ? "可快取？" : "cacheable?"}</T>
      </Appear>
      <Appear at={toMem}>
        <Arrow points={[[SW.x + SW.w + 6, SW.y + 32], [1440, SW.y + 32], [1440, MEM_Y + OUT.h / 2], [OUT.x - 8, MEM_Y + OUT.h / 2]]} color={MEMORY} width={5} />
        <T x={1424} y={SW.y - 34} size={28} weight={700} color={MEMORY} anchor="end">{zh ? "可以" : "yes"}</T>
        <Box x={OUT.x} y={MEM_Y} w={OUT.w} h={OUT.h} color={MEMORY} strokeWidth={4} />
        <T x={OUT.x + OUT.w / 2} y={MEM_Y + 42} size={32} weight={700} anchor="middle">{zh ? "記憶體 port" : "memory port"}</T>
        <InsnCell x={OUT.x + 46} y={MEM_Y + 74} w={216} h={42} insn="ld" label="ld a5,0(a4)" size={24} />
        <rect x={0} y={rowY(0)} width={NW} height={ROW} rx={10} fill="none" stroke={INSN.ld} strokeWidth={5} />
      </Appear>
      <Appear at={toDev}>
        <Arrow points={[[SW.x + SW.w + 6, SW.y + SW.h - 32], [1440, SW.y + SW.h - 32], [1440, DEV_Y + OUT.h / 2], [OUT.x - 8, DEV_Y + OUT.h / 2]]} color={DEVICE} width={5} />
        <T x={1424} y={SW.y + SW.h + 34} size={28} weight={700} color={DEVICE} anchor="end">{zh ? "不行" : "no"}</T>
        <Box x={OUT.x} y={DEV_Y} w={OUT.w} h={OUT.h} color={DEVICE} strokeWidth={4} />
        <T x={OUT.x + OUT.w / 2} y={DEV_Y + 42} size={32} weight={700} anchor="middle">{zh ? "裝置那一邊" : "device side"}</T>
        <T x={OUT.x + OUT.w / 2} y={DEV_Y + 90} size={24} color={THEME.textSecondary} anchor="middle">{zh ? "boot ROM、UART…" : "boot ROM, UART, …"}</T>
      </Appear>
      <Appear at={one}>
        <T x={1808} y={704} size={30} weight={700} anchor="end">{zh ? "快取和分路用同一組規則：不會互相矛盾" : "caching and routing share one set of rules: they can't disagree"}</T>
      </Appear>
      <Appear at={cols[0].t}>
        <Source>{zh ? "參考 SoC 的位址與配置的規則" : "Addresses of the reference SoC, rules of the configuration"}</Source>
      </Appear>
    </Stage>
  );
};
