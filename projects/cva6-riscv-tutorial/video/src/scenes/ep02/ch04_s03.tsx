import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Field, LOW, PAGE } from "./ch04_s02";

/* The virtual address across the canvas; each field stands above the table that it selects from. */
const FX = [0, 417, 834, 1251];
const FW = [417, 417, 417, 557];
const FY = 54;
const FH = 84;
const CW = 334;
const cx = (i: number) => FX[i] + FW[i] / 2;
const x = (i: number) => cx(i) - CW / 2;
const Y = 212;
const TH = 330;
const ROW = 50;
const rowY = (r: number) => Y + 104 + r * ROW;

/** The number of a memory read. */
export const Num: React.FC<{ x: number; y: number; n: number; color?: string }> = ({ x: nx, y, n, color = THEME.textPrimary }) => (
  <g>
    <circle cx={nx} cy={y} r={19} fill={THEME.bgDeep} stroke={color} strokeWidth={3} />
    <T x={nx} y={y} size={24} weight={700} color={color} anchor="middle">{n}</T>
  </g>
);

export const Ch04S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    prog: at("這是一支打開 Sv39", "This example program"),
    rtl: at("在 RTL 模擬上執行", "runs on the RTL simulation"),
    va: at("要存取畫面上", "accesses the virtual address"),
    satp: at("叫 satp 的控制暫存器", "a control register called satp"),
    root: at("裡面寫著第一層表", "which says where the root"),
    f2: at("位址的第一段", "The first 9-bit field"),
    r1: at("讀第一層編號 1", "reads entry 1 of the root table"),
    l1: at("得到第二層表的位置", "which points to the second-level"),
    f1: at("第二段是 0", "The second field is 0"),
    r2: at("讀第二層編號 0", "reads entry 0 there"),
    l0: at("得到第三層表的位置", "which points to the third-level"),
    f0: at("第三段也是 0", "The third field is also 0"),
    r3: at("讀第三層編號 0", "entry 0 of that table"),
    pg: at("裡面寫的就是資料所在", "names the page that holds"),
    sum: at("把 page 的起點", "Add the lowest 12 bits"),
    pa: at("就是實體位址", "you have the physical address"),
    walk: at("查一次要多讀三次", "That is three extra memory reads"),
    name: at("這個過程叫", "the procedure is called"),
  };
  const levels = [
    { f: t.f2, seen: t.root, read: t.r1, name: "root", level: zh ? "第一層" : "1st level", base: "0x1_0000_8000", idx: 1, value: "0x4000_1c01", ra: "0x1_0000_8008" },
    { f: t.f1, seen: t.l1, read: t.r2, name: "l1", level: zh ? "第二層" : "2nd level", base: "0x1_0000_7000", idx: 0, value: "0x4000_1801", ra: "0x1_0000_7000" },
    { f: t.f0, seen: t.l0, read: t.r3, name: "l0", level: zh ? "第三層" : "3rd level", base: "0x1_0000_6000", idx: 0, value: "0x4000_14c7", ra: "0x1_0000_6000" },
  ];
  const next = [t.l1, t.l0, t.pg];
  const lit = [useAppear(t.f2), useAppear(t.f1), useAppear(t.f0), useAppear(t.sum)];
  const seen = [useAppear(t.root), useAppear(t.l1), useAppear(t.l0), useAppear(t.pg)];
  const values = ["1", "0", "0", "0x000"];

  return (
    <Stage scene={scene}>
      {/* the virtual address */}
      <T x={0} y={18} size={28} weight={700}>{zh ? "虛擬位址" : "Virtual address"}</T>
      <T x={zh ? 130 : 232} y={18} size={32} weight={700} mono>0x4000_0000</T>
      <Appear at={t.va}>
        <rect x={zh ? 118 : 220} y={-6} width={236} height={48} rx={10} fill="none" stroke={THEME.cobalt} strokeWidth={4} />
      </Appear>
      <Appear at={t.prog}>
        <T x={1808} y={18} size={26} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "範例程式：打開 Sv39" : "example program: Sv39 on"}</T>
      </Appear>
      <Appear at={t.rtl}>
        <T x={zh ? 1532 : 1462} y={18} size={26} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "RTL 模擬 ·" : "RTL simulation ·"}</T>
      </Appear>
      {["VPN[2]", "VPN[1]", "VPN[0]", zh ? "最低 12 bit" : "lowest 12 bits"].map((l, i) => {
        const c = i < 3 ? PAGE : LOW;
        return (
          <g key={l}>
            <Field x={FX[i]} y={FY} w={FW[i]} h={FH} color={c} label="" />
            {lit[i] > 0 ? <rect x={FX[i]} y={FY} width={FW[i]} height={FH} rx={8} fill={c} fillOpacity={0.25 * lit[i]} stroke={c} strokeWidth={5} strokeOpacity={lit[i]} /> : null}
            <T x={FX[i] + 24} y={FY + FH / 2} size={26} weight={600} mono={i < 3} color={THEME.textSecondary}>{l}</T>
            <T x={FX[i] + FW[i] - 30} y={FY + FH / 2} size={38} weight={700} mono anchor="end">{values[i]}</T>
          </g>
        );
      })}

      {/* the three tables */}
      {levels.map((l, i) => (
        <g key={l.name}>
          <g opacity={0.35 + 0.65 * seen[i]}>
            <Box x={x(i)} y={Y} w={CW} h={TH} color={PAGE} strokeWidth={3} />
            <T x={x(i) + 20} y={Y + 32} size={34} weight={700} mono>{l.name}</T>
            <T x={x(i) + CW - 20} y={Y + 32} size={24} weight={600} color={THEME.textSecondary} anchor="end">{l.level}</T>
            <line x1={x(i)} x2={x(i) + CW} y1={rowY(0)} y2={rowY(0)} stroke={PAGE} strokeWidth={2} />
            {[0, 1, 2].map((r) => (
              <g key={r}>
                <T x={x(i) + 46} y={rowY(r) + ROW / 2} size={26} mono color={THEME.textSecondary} anchor="middle">{r < 2 ? r : "⋮"}</T>
                {r !== l.idx ? <T x={x(i) + 104} y={rowY(r) + ROW / 2} size={26} color={THEME.textMuted}>…</T> : null}
                <line x1={x(i)} x2={x(i) + CW} y1={rowY(r + 1)} y2={rowY(r + 1)} stroke={PAGE} strokeOpacity={0.5} strokeWidth={1.5} />
              </g>
            ))}
            <line x1={x(i) + 84} x2={x(i) + 84} y1={rowY(0)} y2={rowY(3)} stroke={PAGE} strokeOpacity={0.5} strokeWidth={1.5} />
          </g>
          <Appear at={l.seen}>
            <T x={x(i) + 20} y={Y + 76} size={26} weight={600} mono color={PAGE}>{l.base}</T>
          </Appear>
          <Appear at={l.f}>
            <Arrow points={[[cx(i), FY + FH + 4], [cx(i), Y - 4]]} color={PAGE} width={4} />
            <T x={cx(i) + 20} y={(FY + FH + Y) / 2} size={24} weight={700} color={PAGE}>{zh ? `第 ${l.idx} 筆` : `entry ${l.idx}`}</T>
          </Appear>
          <Appear at={l.read}>
            <rect x={x(i) + 4} y={rowY(l.idx) + 3} width={CW - 8} height={ROW - 6} rx={6} fill={PAGE} fillOpacity={0.3} stroke={PAGE} strokeWidth={3} />
            <T x={x(i) + 46} y={rowY(l.idx) + ROW / 2} size={26} weight={700} mono anchor="middle">{l.idx}</T>
            <T x={x(i) + 104} y={rowY(l.idx) + ROW / 2} size={28} weight={700} mono>{l.value}</T>
            <Num x={x(i) + 32} y={Y + TH - 38} n={i + 1} />
            <T x={x(i) + 62} y={Y + TH - 38} size={26} weight={600}>{zh ? "讀" : "read"}</T>
            <T x={x(i) + (zh ? 98 : 126)} y={Y + TH - 38} size={zh ? 26 : 24} weight={600} mono>{l.ra}</T>
          </Appear>
          <Appear at={next[i]}>
            <Arrow
              points={[[x(i) + CW + 2, rowY(l.idx) + ROW / 2], [x(i) + CW + 32, rowY(l.idx) + ROW / 2], [x(i) + CW + 32, Y + 76], [x(i + 1) - 4, Y + 76]]}
              color={THEME.textPrimary}
              width={4}
            />
          </Appear>
        </g>
      ))}

      {/* the page */}
      <g opacity={0.35 + 0.65 * seen[3]}>
        <Box x={x(3)} y={Y} w={CW} h={TH} color={LOW} strokeWidth={3} />
        <T x={x(3) + 20} y={Y + 32} size={34} weight={700} mono>page_a</T>
        <T x={x(3) + CW - 20} y={Y + 32} size={24} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "資料" : "data"}</T>
        <line x1={x(3)} x2={x(3) + CW} y1={rowY(0)} y2={rowY(0)} stroke={LOW} strokeWidth={2} />
      </g>
      <Appear at={t.pg}>
        <T x={x(3) + 20} y={Y + 76} size={26} weight={600} mono color={LOW}>0x1_0000_5000</T>
      </Appear>
      <Appear at={t.sum}>
        <Arrow points={[[cx(3), FY + FH + 4], [cx(3), Y - 4]]} color={LOW} width={4} />
        <T x={cx(3) + 20} y={(FY + FH + Y) / 2} size={24} weight={700} color={LOW}>+ 0x000</T>
        <rect x={x(3) + 4} y={rowY(0) + 3} width={CW - 8} height={ROW - 6} rx={6} fill={LOW} fillOpacity={0.3} stroke={LOW} strokeWidth={3} />
        <T x={x(3) + 24} y={rowY(0) + ROW / 2} size={26} weight={700} mono>0x000</T>
        <T x={x(3) + CW - 24} y={rowY(0) + ROW / 2} size={26} weight={700} anchor="end">{zh ? "從這裡開始" : "starts here"}</T>
      </Appear>
      <Appear at={t.pa}>
        <T x={1251} y={600} size={28} weight={700}>{zh ? "實體位址" : "Physical address"}</T>
        <T x={1251} y={646} size={28} weight={600} mono color={LOW}>0x1_0000_5000 + 0x000</T>
        <T x={1251} y={692} size={34} weight={700} mono>= 0x1_0000_5000</T>
      </Appear>

      {/* satp */}
      <g opacity={0.35 + 0.65 * useAppear(t.satp)}>
        <Box x={x(0)} y={654} w={CW} h={62} color={THEME.textPrimary} strokeWidth={3} />
        <T x={x(0) + 20} y={685} size={32} weight={700} mono>satp</T>
        <T x={x(0) + CW - 20} y={685} size={24} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "控制暫存器" : "control register"}</T>
      </g>
      <Appear at={t.root}>
        <Arrow points={[[x(0) - 2, 685], [12, 685], [12, Y + 76], [x(0) - 4, Y + 76]]} color={THEME.textPrimary} width={4} />
      </Appear>
      <Appear at={t.l1}>
        <T x={x(1)} y={685} size={26} weight={600} color={THEME.textSecondary}>{zh ? "下一張表 = (值 >> 10) × 4096" : "next table = (value >> 10) × 4096"}</T>
      </Appear>
      <Appear at={t.walk}>
        <polyline points={`${x(0)},${Y + TH + 14} ${x(0)},${Y + TH + 28} ${x(2) + CW},${Y + TH + 28} ${x(2) + CW},${Y + TH + 14}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
      </Appear>
      <Appear at={t.walk} until={t.name - 0.35}>
        <T x={cx(1)} y={Y + TH + 58} size={32} weight={700} anchor="middle">{zh ? "多讀 3 次記憶體" : "3 extra memory reads"}</T>
      </Appear>
      <Appear at={t.name}>
        <T x={cx(1)} y={Y + TH + 58} size={32} weight={700} anchor="middle">{zh ? "page table walk：多讀 3 次記憶體" : "page table walk: 3 extra memory reads"}</T>
      </Appear>
      <Source>{zh ? "RTL 模擬；程式：sw/examples/06_sv39" : "RTL simulation; program: sw/examples/06_sv39"}</Source>
    </Stage>
  );
};
