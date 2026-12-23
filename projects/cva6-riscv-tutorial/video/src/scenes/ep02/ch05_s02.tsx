import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, INSN, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { HIT, Verdict } from "./ch01_s03";
import { FIELD_COLOR } from "./ch02_s02";
import { Field, LOW, PAGE } from "./ch04_s02";

/* core/load_unit.sv:229-234, character by character */
const RTL = [
  "  assign req_port_o.address_index = (state_q == WAIT_FLUSH_GNT) ? flush_index_q :",
  "                                    lsu_ctrl_i.vaddr[CVA6Cfg.DCACHE_INDEX_WIDTH-1:0];",
  "  // translation from last cycle, again: control is handled in the FSM",
  "  assign req_port_o.address_tag   = paddr_i[CVA6Cfg.DCACHE_TAG_WIDTH     +",
  "                                              CVA6Cfg.DCACHE_INDEX_WIDTH-1 :",
  "                                              CVA6Cfg.DCACHE_INDEX_WIDTH];",
];
const CODE = 22;
const CARD_Y = 462;
const CARD_W = 1184;
const CHAR = CODE * 0.602;
const lineY = (i: number) => CARD_Y + 64 + (i + 0.5) * CODE * 1.55;

const VX = 300;
const LX = 1100; // left edge of the lowest 12 bits
const END = 1808;
const BH = 60;
const BY = 34;
const INDEX = FIELD_COLOR.index;
const TAG = FIELD_COLOR.tag;
const SPLIT = 960; // the clock edge between the two cycles

export const Ch05S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    need: at("找 cache 要用位址", "The cache needs an address"),
    after: at("要先查 TLB 才知道", "after the TLB lookup"),
    slow: at("每個 ld 都會變慢", "would slow down every load"),
    both: at("CVA6 讓兩件事同時做", "CVA6 does both at once"),
    low: at("位址最低的 12 個 bit", "translation does not change"),
    same: at("轉換前後一樣", "the lowest 12 bits of an address"),
    parts: at("而 cache 的 offset", "in this cache the offset"),
    exact: at("剛好也是 12 個 bit", "is exactly 12 bits"),
    c0: at("所以在第 0 週期", "So in cycle 0"),
    set: at("決定要看 cache 裡的哪一組", "to select the set"),
    tlb: at("同時去查 TLB", "while the TLB lookup"),
    c1: at("到第 1 週期", "By cycle 1"),
    pa: at("實體位址出來了", "the physical address is ready"),
    cmp: at("去比對 tag", "compared with the stored tags"),
    vi: at("index 用虛擬位址", "Virtual index"),
    pt: at("tag 用實體位址", "physical tag"),
    vipt: at("這種做法叫 VIPT", "this scheme is called VIPT"),
  };
  // The two lanes fill the canvas until the excerpt needs the lower part.
  const tall = 1 - useAppear(t.c0);
  const RH = 84 + 40 * tall;
  const TY = 232 + 60 * tall;
  const CY = 340 + 180 * tall;
  const HEAD = 206 + 30 * tall;
  const midT = TY + RH / 2;
  const midC = CY + RH / 2;
  const midM = (midT + midC) / 2;
  const compact = t.c0 + 0.35;
  const mark = (line: number, from: number, n: number, color: string) => (
    <rect x={24 + from * CHAR - 1} y={lineY(line) - 16} width={n * CHAR + 2} height={32} rx={4} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={2.5} />
  );

  return (
    <Stage scene={scene}>
      {/* the virtual address */}
      <T x={0} y={BY + BH / 2} size={30} weight={700}>{zh ? "虛擬位址" : "Virtual address"}</T>
      <Appear at={-1} until={t.low}>
        <Field x={VX} y={BY} w={END - VX} h={BH} color={PAGE} label={zh ? "39 bit" : "39 bits"} />
      </Appear>
      <Appear at={t.low}>
        <Field x={VX} y={BY} w={LX - VX} h={BH} color={PAGE} label={zh ? "page 編號（38–12）" : "page number (38–12)"} />
        <Field x={LX} y={BY} w={END - LX} h={BH} color={LOW} label={zh ? "最低 12 bit（11–0）" : "lowest 12 bits (11–0)"} />
      </Appear>
      <Appear at={t.same}>
        <T x={(LX + END) / 2} y={BY - 22} size={24} weight={700} color={LOW} anchor="middle">{zh ? "轉換前後一樣" : "translation leaves these alone"}</T>
        <T x={(VX + LX) / 2} y={BY - 22} size={24} weight={700} color={PAGE} anchor="middle">{zh ? "要查 TLB 才知道" : "the TLB replaces these"}</T>
      </Appear>
      <Appear at={t.parts}>
        <Field x={LX} y={BY + BH + 12} w={(END - LX) / 2} h={BH} color={INDEX} label="index 6" />
        <Field x={(LX + END) / 2} y={BY + BH + 12} w={(END - LX) / 2} h={BH} color={FIELD_COLOR.offset} label="offset 6" />
      </Appear>
      <Appear at={t.exact}>
        <T x={LX - 24} y={BY + BH * 1.5 + 12} size={28} weight={700} color={LOW} anchor="end">6 + 6 = 12</T>
      </Appear>

      {/* one after the other */}
      <Appear at={-1} until={t.both}>
        <T x={0} y={410} size={36} weight={700} color={INSN.ld} mono>ld</T>
        <Arrow points={[[56, 410], [146, 410]]} color={THEME.textPrimary} width={4} />
        <Box x={1040} y={330} w={400} h={160} color={INDEX} strokeWidth={3} />
        <T x={1240} y={410} size={40} weight={700} anchor="middle">D-cache</T>
        <Arrow points={[[1444, 410], [1546, 410]]} color={THEME.textPrimary} width={4} />
        <T x={1566} y={410} size={32} weight={700}>{zh ? "資料" : "data"}</T>
        <Box x={150} y={330} w={400} h={160} color={PAGE} strokeWidth={3} />
        <T x={350} y={410} size={40} weight={700} anchor="middle">TLB</T>
      </Appear>
      <Appear at={t.need} until={t.both}>
        <T x={1240} y={530} size={28} weight={700} color={INDEX} anchor="middle">{zh ? "要用位址來找" : "needs an address"}</T>
      </Appear>
      <Appear at={t.after} until={t.both}>
        <Arrow points={[[554, 410], [1036, 410]]} color={THEME.textPrimary} width={4} />
        <T x={795} y={374} size={28} weight={700} anchor="middle">{zh ? "真正的位址" : "the real address"}</T>
      </Appear>
      <Appear at={t.slow} until={t.both}>
        <polyline points="150,570 150,588 1440,588 1440,570" fill="none" stroke={THEME.amber} strokeWidth={3} />
        <T x={795} y={626} size={32} weight={700} color={THEME.amber} anchor="middle">{zh ? <>先 TLB、再 cache：每個 <Code>ld</Code> 都變慢</> : "TLB first, cache second: every load is slower"}</T>
      </Appear>

      {/* at the same time */}
      <Appear at={t.both + 0.35}>
        <Box x={330} y={TY} w={270} h={RH} color={PAGE} strokeWidth={3} />
        <T x={465} y={midT} size={36} weight={700} anchor="middle">TLB</T>
        <Box x={330} y={CY} w={270} h={RH} color={INDEX} strokeWidth={3} />
        <T x={465} y={midC} size={36} weight={700} anchor="middle">D-cache</T>
        <T x={0} y={midT} size={28} weight={700} color={PAGE}>{zh ? "page 編號" : "page number"}</T>
        <Arrow points={[[210, midT], [326, midT]]} color={PAGE} width={4} />
        <Arrow points={[[210, midC], [326, midC]]} color={INDEX} width={4} />
      </Appear>
      <Appear at={t.both + 0.35} until={t.parts}>
        <T x={0} y={midC} size={28} weight={700} color={INDEX}>{zh ? "位址" : "address"}</T>
      </Appear>
      <Appear at={t.parts + 0.35}>
        <T x={0} y={midC} size={28} weight={700} color={INDEX}>index</T>
      </Appear>
      <Appear at={t.both + 0.35} until={t.c0}>
        <T x={640} y={midM} size={34} weight={700}>{zh ? "同時開始" : "start together"}</T>
      </Appear>
      <Appear at={t.both + 0.35} until={t.c0}>
        <T x={990} y={250} size={28} weight={700} color={THEME.textSecondary}>{zh ? "一前一後" : "one after the other"}</T>
        {([[990, 276, PAGE, "TLB"], [1390, 276, INDEX, "D-cache"], [990, 446, PAGE, "TLB"], [990, 524, INDEX, "D-cache"]] as const).map(([bx, by, c, l], i) => (
          <g key={i} opacity={i < 2 ? 0.6 : 1}>
            <Field x={bx} y={by} w={396} h={70} color={c} label={l} />
          </g>
        ))}
        <T x={990} y={420} size={28} weight={700}>{zh ? "同時" : "at the same time"}</T>
        <Arrow points={[[990, 630], [1786, 630]]} color={THEME.textMuted} />
        <T x={1786} y={660} size={24} color={THEME.textMuted} anchor="end">{zh ? "時間" : "time"}</T>
      </Appear>
      <Appear at={compact}>
        <T x={465} y={HEAD} size={26} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "第 0 週期" : "cycle 0"}</T>
        <line x1={SPLIT} x2={SPLIT} y1={HEAD - 14} y2={CY + RH + 4} stroke={THEME.textMuted} strokeWidth={3} strokeDasharray="8 7" />
      </Appear>
      <Appear at={t.set}>
        <T x={624} y={midC} size={28} weight={700} color={INDEX}>{zh ? "選出 set：8 個 tag" : "picks the set: 8 tags"}</T>
        <rect x={330} y={CY} width={270} height={RH} rx={12} fill={INDEX} fillOpacity={0.22} />
      </Appear>
      <Appear at={t.tlb}>
        <T x={624} y={midT} size={28} weight={700} color={PAGE}>{zh ? "查實體 page 編號" : "physical page number"}</T>
        <rect x={330} y={TY} width={270} height={RH} rx={12} fill={PAGE} fillOpacity={0.22} />
      </Appear>
      <Appear at={t.c1}>
        <T x={1290} y={HEAD} size={26} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "第 1 週期" : "cycle 1"}</T>
      </Appear>
      <Appear at={t.pa}>
        <Field x={1000} y={TY + 8} w={330} h={RH - 16} color={PAGE} label={zh ? "實體位址的高位" : "upper physical bits"} />
      </Appear>
      <Appear at={t.cmp}>
        <Field x={1000} y={CY + 8} w={330} h={RH - 16} color={TAG} label={zh ? "存著的 8 個 tag" : "8 stored tags"} />
        <Arrow points={[[1334, midT], [1450, midT], [1450, midM - 31]]} color={PAGE} width={4} />
        <Arrow points={[[1334, midC], [1450, midC], [1450, midM + 31]]} color={TAG} width={4} />
        <circle cx={1450} cy={midM} r={28} fill={THEME.bgDeep} stroke={THEME.textPrimary} strokeWidth={4} />
        <T x={1450} y={midM} size={36} weight={700} anchor="middle">=</T>
        <Arrow points={[[1482, midM], [1560, midM]]} color={HIT} width={4} />
        <Verdict x={1620} y={midM} hit />
      </Appear>

      {/* the RTL */}
      <Appear at={compact}>
        <CodeCard x={0} y={CARD_Y} w={CARD_W} title="core/load_unit.sv:229-234" lines={RTL} size={CODE} />
      </Appear>
      <Appear at={t.set}>{mark(1, 47, 5, INDEX)}</Appear>
      <Appear at={t.pa}>{mark(3, 36, 7, TAG)}</Appear>
      <Appear at={t.vi}>
        <T x={1222} y={CARD_Y + 60} size={30} weight={700} color={INDEX}>{zh ? "index：虛擬位址" : "index: virtual address"}</T>
      </Appear>
      <Appear at={t.pt}>
        <T x={1222} y={CARD_Y + 110} size={30} weight={700} color={TAG}>{zh ? "tag：實體位址" : "tag: physical address"}</T>
      </Appear>
      <Appear at={t.vipt}>
        <T x={1222} y={CARD_Y + 180} size={48} weight={700}>VIPT</T>
        <Lines x={1222} y={CARD_Y + 244} lines={["virtually indexed,", "physically tagged"]} size={30} color={THEME.textSecondary} anchor="start" />
      </Appear>
    </Stage>
  );
};
