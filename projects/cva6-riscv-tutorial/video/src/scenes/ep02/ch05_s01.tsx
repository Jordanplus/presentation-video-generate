import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { HIT } from "./ch01_s03";
import { LOW, PAGE } from "./ch04_s02";

/* left: the page table; middle: two TLBs; right: the array and the counters */
const PT = { x: 0, w: 330 };
const PT_ROW = 330;
const I = { x: 440, w: 200 };
const D = { x: 742, w: 588 };
const TOP = 46;
const HEAD = 80;
const ROW = 37;
const BODY = TOP + HEAD;
const rowY = (r: number) => BODY + r * ROW;
const COL = [D.x + 132, D.x + 318, D.x + 487];
const R = { x: 1400, w: 408 };

export const Ch05S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const now = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    keep: at("用過的結果留下來", "keep the results"),
    tlb: at("專門存放位址轉換", "The small table that holds"),
    name: at("叫做 TLB", "is called the TLB"),
    two: at("CVA6 有兩個", "CVA6 has two"),
    fetch: at("取指令用一個", "one for fetching"),
    data: at("讀寫資料用一個", "one for loads and stores"),
    n16: at("各有 16 筆", "Each has 16 entries"),
    all: at("16 筆同時比對", "compares all 16 at once"),
    array: at("我們的陣列只有", "Our array is only"),
    page: at("全部在同一個 page", "all inside a single page"),
    loads: at("總共 128 次 ld", "128 loads in total"),
    walk: at("硬體只查了 1 次", "the hardware walked"),
    others: at("其他都直接用", "Every other load used"),
    stale: at("不過副本會過期", "But a copy can go stale"),
    os: at("作業系統改了", "After the operating system"),
    old: at("可能還是舊的內容", "may still hold the old"),
    fence: at("sfence.vma", "sfence.vma"),
    clear: at("把舊的清掉", "clear them out"),
  };
  const filled = t.tlb + 0.8;
  const count = Math.round(interpolate(now, [t.loads, Math.max(t.loads + 1.6, t.walk + 0.6)], [0, 128], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const flash = useAppear(t.all) * (1 - useAppear(t.array));
  const oldOn = useAppear(t.old);
  const live = 1 - useAppear(t.clear);
  const copyColor = oldOn > 0.5 ? THEME.red : PAGE;

  const table = (x: number, w: number, title: string, use: string, color: string) => (
    <g>
      <Box x={x} y={TOP} w={w} h={HEAD + 16 * ROW} color={color} strokeWidth={3} />
      <T x={x + w / 2} y={TOP + 26} size={28} weight={700} anchor="middle">{title}</T>
      {use ? <T x={x + w / 2} y={TOP + 60} size={22} color={THEME.textSecondary} anchor="middle">{use}</T> : null}
      {Array.from({ length: 16 }, (_, r) => <line key={r} x1={x} x2={x + w} y1={rowY(r)} y2={rowY(r)} stroke={color} strokeOpacity={0.45} strokeWidth={1.5} />)}
    </g>
  );

  return (
    <Stage scene={scene}>
      {/* the page table in memory */}
      <T x={0} y={18} size={28} weight={700}>page table</T>
      <T x={PT.w} y={18} size={24} color={THEME.textSecondary} anchor="end">{zh ? "在記憶體裡" : "in memory"}</T>
      <Box x={PT.x} y={TOP} w={PT.w} h={430} color={PAGE} strokeWidth={3} />
      {["root", "l1", "l0"].map((n, i) => (
        <g key={n}>
          <rect x={24} y={TOP + 24 + i * 90} width={PT.w - 48} height={56} rx={8} fill={PAGE} fillOpacity={0.12} stroke={PAGE} strokeWidth={2} />
          <T x={44} y={TOP + 52 + i * 90} size={28} weight={700} mono>{n}</T>
          <T x={PT.w - 44} y={TOP + 52 + i * 90} size={24} color={THEME.textSecondary} anchor="end">{(zh ? ["第一層", "第二層", "第三層"] : ["1st level", "2nd level", "3rd level"])[i]}</T>
          {i < 2 ? <Arrow points={[[PT.w / 2, TOP + 82 + i * 90], [PT.w / 2, TOP + 111 + i * 90]]} color={PAGE} /> : null}
        </g>
      ))}
      <T x={24} y={PT_ROW + 2} size={24} weight={600} color={THEME.textSecondary}>{zh ? "page 0x4_0000 對應到" : "page 0x4_0000 maps to"}</T>
      <Appear at={-1} until={t.os}>
        <T x={PT.w / 2} y={PT_ROW + 56} size={36} weight={700} mono anchor="middle">0x10_0001</T>
      </Appear>
      <Appear at={t.os + 0.35}>
        <rect x={24} y={PT_ROW + 28} width={PT.w - 48} height={56} rx={8} fill={THEME.emerald} fillOpacity={0.2} stroke={THEME.emerald} strokeWidth={3} />
        <T x={PT.w / 2} y={PT_ROW + 56} size={36} weight={700} mono color={THEME.emerald} anchor="middle">0x10_0005</T>
        <T x={PT.w / 2} y={PT_ROW + 114} size={26} weight={700} color={THEME.emerald} anchor="middle">{zh ? "作業系統改了" : "changed by the OS"}</T>
      </Appear>

      {/* before the table has a name */}
      <Appear at={-1} until={t.tlb}>
        <T x={D.x} y={200} size={30} color={THEME.textSecondary}>{zh ? "查三層才得到的結果" : "the result of a three-level walk"}</T>
        <rect x={D.x} y={236} width={D.w} height={80} rx={10} fill={PAGE} fillOpacity={0.18} stroke={PAGE} strokeWidth={3} />
        <T x={D.x + D.w / 2} y={276} size={36} weight={700} mono anchor="middle">{"0x4_0000 → 0x10_0001"}</T>
        <Arrow points={[[PT.w + 8, 276], [D.x - 6, 276]]} color={PAGE} width={4} />
      </Appear>
      <Appear at={t.keep} until={t.tlb}>
        <T x={D.x} y={364} size={34} weight={700}>{zh ? "用過了，留下來" : "looked up once: keep it"}</T>
      </Appear>

      {/* the TLBs */}
      <Appear at={t.tlb + 0.35}>
        {table(D.x, D.w, "", "", LOW)}
        {[zh ? "虛擬 page" : "virtual page", zh ? "實體 page" : "physical page", zh ? "權限" : "permissions"].map((h, i) => (
          <T key={h} x={COL[i]} y={TOP + 60} size={22} color={THEME.textSecondary} anchor="middle">{h}</T>
        ))}
        {Array.from({ length: 16 }, (_, r) => <T key={r} x={D.x + 28} y={rowY(r) + ROW / 2} size={22} mono color={THEME.textMuted} anchor="middle">{r}</T>)}
      </Appear>
      <Appear at={t.name} until={t.data - 0.35}>
        <T x={D.x + D.w / 2} y={TOP + 26} size={30} weight={700} anchor="middle">TLB</T>
      </Appear>
      <Appear at={t.data}>
        <T x={D.x + D.w / 2} y={TOP + 26} size={28} weight={700} anchor="middle">{zh ? "資料 TLB：讀寫資料用" : "data TLB: loads and stores"}</T>
      </Appear>
      <Appear at={t.two}>{table(I.x, I.w, "", "", THEME.textMuted)}</Appear>
      <Appear at={t.fetch}>
        <T x={I.x + I.w / 2} y={TOP + 26} size={zh ? 28 : 24} weight={700} anchor="middle">{zh ? "指令 TLB" : "instruction TLB"}</T>
        <T x={I.x + I.w / 2} y={TOP + 60} size={22} color={THEME.textSecondary} anchor="middle">{zh ? "取指令用" : "for fetching"}</T>
      </Appear>
      <Appear at={t.n16}>
        <rect x={I.x + 22} y={rowY(8) - 24} width={I.w - 44} height={48} fill={THEME.bgCardSolid} />
        <rect x={COL[1] - 90} y={rowY(8) - 24} width={180} height={48} fill={THEME.bgCardSolid} />
        <T x={I.x + I.w / 2} y={rowY(8)} size={28} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "16 筆" : "16 entries"}</T>
        <T x={COL[1]} y={rowY(8)} size={32} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "16 筆" : "16 entries"}</T>
      </Appear>
      <Appear at={filled}>
        {live > 0 ? (
          <g opacity={live}>
            <rect x={D.x + 54} y={rowY(0) + 3} width={D.w - 60} height={ROW - 6} rx={6} fill={copyColor} fillOpacity={0.24} stroke={copyColor} strokeWidth={3} />
            <T x={COL[0]} y={rowY(0) + ROW / 2} size={24} weight={700} mono anchor="middle">0x4_0000</T>
            <T x={COL[1]} y={rowY(0) + ROW / 2} size={24} weight={700} mono anchor="middle">0x10_0001</T>
            <T x={COL[2] + 6} y={rowY(0) + ROW / 2} size={24} weight={700} mono anchor="middle">V R W A D</T>
          </g>
        ) : null}
      </Appear>
      {/* all entries are compared at the same time */}
      {flash > 0 ? (
        <g opacity={flash}>
          {Array.from({ length: 16 }, (_, r) => (
            <g key={r}>
              <circle cx={D.x - 26} cy={rowY(r) + ROW / 2} r={15} fill={THEME.bgDeep} stroke={r ? THEME.textSecondary : HIT} strokeWidth={2.5} />
              <T x={D.x - 26} y={rowY(r) + ROW / 2} size={22} weight={700} color={r ? THEME.textSecondary : HIT} anchor="middle">=</T>
            </g>
          ))}
          <line x1={D.x - 60} x2={D.x - 60} y1={TOP + 22} y2={rowY(15) + ROW / 2} stroke={THEME.textPrimary} strokeWidth={3} />
          {Array.from({ length: 16 }, (_, r) => <line key={r} x1={D.x - 60} x2={D.x - 42} y1={rowY(r) + ROW / 2} y2={rowY(r) + ROW / 2} stroke={THEME.textPrimary} strokeWidth={2} />)}
          <T x={D.x - 14} y={TOP - 26} size={26} weight={700} anchor="end">{zh ? "要查的 page 0x4_0000" : "looking for page 0x4_0000"}</T>
          <line x1={D.x - 60} x2={D.x - 60} y1={TOP - 8} y2={TOP + 24} stroke={THEME.textPrimary} strokeWidth={3} />
          <Lines x={R.x} y={rowY(8)} lines={zh ? ["16 筆同時比對"] : ["all 16 compared", "at once"]} size={34} weight={700} anchor="start" />
        </g>
      ) : null}

      {/* the array and the counters */}
      <Appear at={t.array + 0.35}>
        <rect x={R.x} y={TOP + 44} width={R.w / 8} height={90} fill={INSN.ld} fillOpacity={0.35} stroke={INSN.ld} strokeWidth={3} />
        <T x={R.x} y={TOP + 16} size={26} weight={700} color={INSN.ld}>{zh ? "陣列：512 byte" : "array: 512 bytes"}</T>
      </Appear>
      <Appear at={t.page}>
        <rect x={R.x} y={TOP + 44} width={R.w} height={90} rx={4} fill="none" stroke={PAGE} strokeWidth={3} />
        <T x={R.x + R.w / 8 + (R.w * 7) / 16} y={TOP + 89} size={26} weight={700} color={PAGE} anchor="middle">{zh ? "同一個 page：4 KiB" : "one page: 4 KiB"}</T>
      </Appear>
      <Appear at={t.loads}>
        <Box x={R.x} y={236} w={R.w} h={134} color={INSN.ld} />
        <T x={R.x + 24} y={303} size={28} weight={700}>{zh ? <><Code>ld</Code> 次數</> : "loads"}</T>
        <T x={R.x + R.w - 24} y={303} size={72} weight={700} mono color={INSN.ld} anchor="end">{count}</T>
      </Appear>
      <Appear at={t.walk}>
        <Box x={R.x} y={390} w={R.w} h={134} color={THEME.amber} />
        <Lines x={R.x + 24} y={457} lines={zh ? ["查表次數"] : ["page table", "walks"]} size={28} weight={700} anchor="start" />
        <T x={R.x + R.w - 24} y={457} size={72} weight={700} mono color={THEME.amber} anchor="end">1</T>
      </Appear>
      <Appear at={t.others}>
        <T x={R.x} y={562} size={28} weight={700} color={HIT}>{zh ? "其他：直接用 TLB 的結果" : "all others: from the TLB"}</T>
      </Appear>

      {/* the copy goes stale */}
      <Appear at={t.stale} until={t.clear}>
        <rect x={COL[1] - 190} y={rowY(1) + 8} width={380} height={44} fill={THEME.bgCardSolid} />
        <T x={COL[1]} y={rowY(1) + 30} size={28} weight={700} color={oldOn > 0.5 ? THEME.red : THEME.textPrimary} anchor="middle">{oldOn > 0.5 ? (zh ? "還是舊的內容" : "still the old contents") : (zh ? "這是副本，會過期" : "a copy: it can go stale")}</T>
      </Appear>
      <Appear at={t.fence}>
        <Box x={0} y={560} w={PT.w} h={96} color={THEME.textPrimary} strokeWidth={3} />
        <T x={PT.w / 2} y={608} size={36} weight={700} mono anchor="middle">sfence.vma</T>
      </Appear>
      <Appear at={t.clear}>
        <Arrow points={[[PT.w + 6, 608], [I.x - 4, 608]]} color={THEME.textPrimary} width={4} />
        <Arrow points={[[I.x + I.w + 6, 608], [D.x - 4, 608]]} color={THEME.textPrimary} width={4} />
        <rect x={COL[1] - 190} y={rowY(1) + 8} width={380} height={44} fill={THEME.bgCardSolid} />
        <T x={COL[1]} y={rowY(1) + 30} size={28} weight={700} color={THEME.emerald} anchor="middle">{zh ? "舊的清掉了" : "old entry cleared"}</T>
      </Appear>
      <Source>{zh ? "查表次數：RTL 模擬，加總跑兩遍。改成 0x10_0005 是示意" : "Walk count: RTL simulation, two passes. The change to 0x10_0005 is an example"}</Source>
    </Stage>
  );
};
