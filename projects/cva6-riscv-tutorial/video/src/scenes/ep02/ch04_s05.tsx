import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { HIT, MISS } from "./ch01_s03";
import { PAGE } from "./ch04_s02";
import { Num } from "./ch04_s03";

/* Upper half: who reads through the D-cache. */
const MID = 128;
const DC = { x: 960, w: 300 };
const MEM = { x: 1500, w: 308 };

/* Lower half: cycles 0 to 61, one column each. */
const X0 = 274;
const PX = 24.7;
const x = (cycle: number) => X0 + cycle * PX;
const AXIS = 320;
const WY = 374;
const LY = 490;
const NY = 606;
const RH = 84;

export const Ch04S05: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const entries = ["root", "l1", "l0"];
  const now = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    fsm: at("是一個狀態機", "a state machine"),
    one: at("一次讀一筆 PTE", "reads one PTE at a time"),
    dc: at("也經過 D-cache", "go through the D-cache"),
    hit: at("也會 hit 或 miss", "can hit or miss"),
    cost: at("代價有多大", "How expensive is it"),
    va: at("我們把加總的陣列", "We gave our array"),
    req: at("第 1 個 ld 送出請求", "Again, cycle 0"),
    start: at("第 1 週期開始查表", "The walk began in cycle 1"),
    done: at("到第 42 週期才查完", "until cycle 42"),
    why: at("因為三筆 PTE 裡", "because two of the three"),
    data: at("接著讀資料", "Then the data itself missed"),
    end: at("到第 61 週期才拿到", "in cycle 61"),
    normal: at("平常 hit", "A normal hit"),
    every: at("如果每一次 ld", "If every load"),
  };
  const until = (from: number, to: number, a: number, b: number) =>
    interpolate(now, [from, to], [a, b], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const walked = until(t.start, t.done + 0.3, 1, 43);
  const loaded = until(t.data, t.end + 0.3, 45, 62);
  const lower = useAppear(t.cost + 0.35);
  // The block diagram stands in the middle until the measurement needs the lower half.
  const down = 60 * (1 - useAppear(t.cost));
  const calm = 1 - 0.55 * useAppear(t.va);

  /** Cycles a to b, both included; only the part before `to` is drawn. */
  const block = (a: number, b: number, y: number, to: number, color: string, label: string) =>
    to > a ? (
      <g>
        <rect x={x(a) + 2} y={y} width={(Math.min(b + 1, to) - a) * PX - 4} height={RH} rx={8} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={2.5} />
        {to >= b + 0.9 ? <T x={(x(a) + x(b + 1)) / 2} y={y + RH / 2} size={26} weight={700} color={color} anchor="middle">{label}</T> : null}
      </g>
    ) : null;
  const end = (cycle: number, y: number, label: string, color: string) => (
    <g>
      <line x1={x(cycle + 1)} x2={x(cycle + 1)} y1={AXIS + 14} y2={y + RH + 10} stroke={color} strokeWidth={4} />
      <T x={x(cycle + 1)} y={AXIS - 46} size={30} weight={700} color={color} anchor="middle">{label}</T>
    </g>
  );

  return (
    <Stage scene={scene}>
      {/* the walker */}
      <g opacity={calm} transform={`translate(0 ${down})`}>
        <Box x={0} y={10} w={640} h={236} color={THEME.cobalt} strokeWidth={3} />
        <T x={24} y={44} size={32} weight={700}>page table walker</T>
        <Appear at={t.fsm}>
          <T x={616} y={44} size={26} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "狀態機" : "state machine"}</T>
          {(zh ? [["送出讀取"], ["等 PTE 回來"]] : [["send a read"], ["wait for", "the PTE"]]).map((l, i) => (
            <g key={i}>
              <rect x={40 + i * 310} y={92} width={250} height={74} rx={37} fill="#1B2A4A" stroke={THEME.textSecondary} strokeWidth={2.5} />
              <Lines x={165 + i * 310} y={129} lines={l} size={l.length > 1 ? 24 : 28} weight={700} />
            </g>
          ))}
          <Arrow points={[[294, 129], [346, 129]]} color={THEME.textPrimary} />
        </Appear>
        <Appear at={t.one}>
          <Arrow points={[[475, 170], [475, 212], [165, 212], [165, 170]]} color={THEME.textPrimary} />
          <rect x={zh ? 246 : 200} y={194} width={zh ? 148 : 240} height={36} fill={THEME.bgCardSolid} />
          <T x={320} y={212} size={24} weight={700} anchor="middle">{zh ? "一次讀一筆" : "one PTE at a time"}</T>
        </Appear>
        <Box x={DC.x} y={MID - 64} w={DC.w} h={128} color={THEME.textSecondary} />
        <T x={DC.x + DC.w / 2} y={MID} size={36} weight={700} anchor="middle">D-cache</T>
        <Box x={MEM.x} y={MID - 64} w={MEM.w} h={128} color={THEME.textMuted} />
        <T x={MEM.x + MEM.w / 2} y={MID} size={32} weight={700} anchor="middle">{zh ? "記憶體" : "Memory"}</T>
        <Appear at={t.dc}>
          <Arrow points={[[646, MID - 20], [DC.x - 4, MID - 20]]} color={THEME.textPrimary} width={4} />
          <T x={(640 + DC.x) / 2} y={MID - 50} size={26} weight={700} anchor="middle">{zh ? "讀 PTE" : "read a PTE"}</T>
        </Appear>
        <Appear at={t.hit}>
          <Arrow points={[[DC.x - 6, MID + 24], [646, MID + 24]]} color={HIT} width={4} />
          <T x={(640 + DC.x) / 2} y={MID + 54} size={28} weight={700} color={HIT} anchor="middle">hit</T>
          <Arrow points={[[DC.x + DC.w + 6, MID], [MEM.x - 4, MID]]} color={MISS} width={4} />
          <T x={(DC.x + DC.w + MEM.x) / 2} y={MID - 30} size={28} weight={700} color={MISS} anchor="middle">miss</T>
        </Appear>
      </g>

      {/* the three entries of one walk */}
      <Appear at={-1} until={t.cost}>
        <T x={0} y={410} size={28} weight={700}>{zh ? "查一次，要讀三筆 PTE" : "One walk reads three PTEs"}</T>
        {entries.map((n, i) => (
          <g key={n}>
            <Box x={i * 640} y={450} w={528} h={130} color={PAGE} strokeWidth={2} />
            <T x={i * 640 + 90} y={515} size={34} weight={700} mono>{n}</T>
            <T x={i * 640 + 498} y={515} size={28} weight={600} color={THEME.textSecondary} anchor="end">{(zh ? ["第一層的 PTE", "第二層的 PTE", "第三層的 PTE"] : ["1st-level PTE", "2nd-level PTE", "3rd-level PTE"])[i]}</T>
            <Num x={i * 640 + 48} y={515} n={i + 1} />
            {i < 2 ? <Arrow points={[[i * 640 + 534, 515], [i * 640 + 634, 515]]} color={PAGE} width={4} /> : null}
          </g>
        ))}
      </Appear>
      {entries.map((n, i) => (
        <Appear key={n} at={t.one + i * 0.7} until={t.cost}>
          <Box x={i * 640} y={450} w={528} h={130} color={PAGE} fill="none" strokeWidth={6} />
        </Appear>
      ))}

      {/* the measurement */}
      {lower > 0 ? (
        <g opacity={lower}>
          <T x={0} y={AXIS} size={26} color={THEME.textMuted}>{zh ? "週期" : "Cycle"}</T>
          {[0, 10, 20, 30, 40, 50, 60].map((c) => (
            <g key={c}>
              <T x={x(c) + PX / 2} y={AXIS} size={26} color={THEME.textSecondary} mono anchor="middle">{c}</T>
              <line x1={x(c)} x2={x(c)} y1={AXIS + 20} y2={NY + RH + 10} stroke="rgba(148,163,184,0.16)" strokeWidth={2} />
            </g>
          ))}
          <Lines x={0} y={WY + RH / 2} lines={["page table", "walker"]} size={28} weight={700} anchor="start" />
          <T x={0} y={LY + RH / 2 - 14} size={28} weight={700} color={INSN.ld}>{zh ? "第 1 個 " : "the first "}<Code>ld</Code></T>
        </g>
      ) : null}
      <Appear at={t.va}>
        <T x={0} y={LY + RH / 2 + 24} size={22} weight={600} color={THEME.textSecondary}>{zh ? "陣列用虛擬位址" : "array at a virtual address"}</T>
      </Appear>
      <Appear at={t.req}>
        <rect x={x(0) + 2} y={LY} width={PX - 4} height={RH} rx={6} fill={INSN.ld} fillOpacity={0.4} stroke={INSN.ld} strokeWidth={2.5} />
      </Appear>
      <Appear at={t.req} until={t.start}>
        <T x={x(1) + 14} y={LY + RH / 2} size={26} weight={700} color={INSN.ld}>{zh ? "第 0 週期：送出請求" : "cycle 0: request"}</T>
      </Appear>
      {block(1, 4, WY, walked, HIT, "hit")}
      {block(5, 22, WY, walked, MISS, "miss")}
      {block(25, 42, WY, walked, MISS, "miss")}
      <Appear at={t.start}>
        <line x1={x(1) + 6} x2={x(45) - 6} y1={LY + RH / 2} y2={LY + RH / 2} stroke={THEME.textMuted} strokeWidth={3} strokeDasharray="8 7" />
        <rect x={x(23) - 130} y={LY + 20} width={260} height={RH - 40} fill={THEME.bgDeep} />
        <T x={x(23)} y={LY + RH / 2} size={26} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "等查表" : "waits for the walk"}</T>
      </Appear>
      <Appear at={t.done}>{end(42, WY, zh ? "第 42 週期查完" : "walk done: cycle 42", THEME.textPrimary)}</Appear>
      <Appear at={t.why}>
        <Num x={x(1) + 26} y={WY - 4} n={1} color={HIT} />
        <Num x={x(5) + 34} y={WY - 4} n={2} color={MISS} />
        <Num x={x(25) + 34} y={WY - 4} n={3} color={MISS} />
      </Appear>
      {block(45, 61, LY, loaded, MISS, zh ? "讀資料：miss" : "data: miss")}
      <Appear at={t.end}>
        <line x1={x(62)} x2={x(62)} y1={AXIS + 14} y2={LY + RH + 10} stroke={INSN.ld} strokeWidth={4} />
        <T x={1808} y={AXIS - 46} size={30} weight={700} color={INSN.ld} anchor="end">{zh ? "第 61 週期拿到資料" : "data: cycle 61"}</T>
      </Appear>
      <Appear at={t.normal}>
        <T x={0} y={NY + RH / 2} size={28} weight={700} color={INSN.ld}>{zh ? "平常的 " : "a normal "}<Code>ld</Code></T>
        <rect x={x(0) + 2} y={NY} width={2 * PX - 4} height={RH} rx={8} fill={HIT} fillOpacity={0.22} stroke={HIT} strokeWidth={2.5} />
        <T x={x(2) + 18} y={NY + RH / 2} size={28} weight={700} color={HIT}>{zh ? "hit：第 1 週期就有資料" : "hit: data in cycle 1"}</T>
      </Appear>
      <Appear at={t.every}>
        <rect x={x(1) - 6} y={WY - 30} width={42 * PX + 12} height={RH + 42} rx={12} fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
        <T x={1808} y={NY + RH / 2} size={30} weight={700} anchor="end">{zh ? <>每個 <Code>ld</Code> 都這樣查？會慢非常多</> : "a walk on every load: far slower"}</T>
      </Appear>
      <Appear at={t.cost + 0.35}>
        <Source>{zh ? "RTL 模擬：加總迴圈第 1 遍的第 1 個 load，陣列在虛擬位址 0x4000_0000，記憶體是 testbench 的 DRAM 模型" : "RTL simulation: the first load of the summing loop, array at virtual address 0x4000_0000, memory is the testbench's DRAM model"}</Source>
      </Appear>
    </Stage>
  );
};
