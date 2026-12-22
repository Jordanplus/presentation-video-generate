import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Box, cueAt, INSN, InsnCell, Source, Span, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";

/* Cycle 0 is the commit of the first ld. Per load: request, data, commit of the ld, commit of its add
 * (request and data: output/scratch/ep02_measure/overlap/mon/sim.log; commits: measurements.txt, part C). */
type Run = Array<[number, number, number, number]>;
const CHAIN: Run = Array.from({ length: 8 }, (_, i) => [20 * i - 17, 20 * i - 1, 20 * i, 20 * i + 1]);
const REQ = [-17, -14, -11, -8, -5, 23, 26, 29];
const COMMIT = [0, 5, 10, 15, 20, 40, 45, 50];
const ADD = [50, 51, 51, 52, 52, 53, 53, 54];
const BATCH: Run = REQ.map((r, i) => [r, COMMIT[i] - 1, COMMIT[i], ADD[i]]);

const X0 = 262;
const U = (1796 - X0) / 159;
const x = (c: number) => X0 + (c + 17) * U;
const PITCH = 32;
const BH = 28;
const TOP = { a: 44, b: 414 };

export const Ch03S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    two: at("我們寫了兩段程式", "We wrote two short"),
    lines: at("都讀 8 條", "each read eight lines"),
    a: at("第一種寫法", "In the first"),
    wait: at("add 得等資料", "The add has to wait"),
    stuck: at("後面的 ld 只好", "the next load is stuck"),
    one: at("miss 一次只能處理一個", "Only one miss is handled"),
    aEnd: at("141 個週期", "141 cycles"),
    b: at("第二種寫法", "The second does"),
    over: at("miss 可以重疊", "the misses can overlap"),
    bEnd: at("54 個週期", "just 54 cycles"),
    same: at("指令的數量一樣", "Same number of"),
    loop: at("我們的加總迴圈", "Our summing loop"),
    unused: at("用不到這 8 筆", "gets no benefit"),
  };
  const run = (from: number, to: number, end: number) => interpolate(sec, [from, to], [-17, end + 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const nowA = run(t.wait, t.aEnd, 141);
  const nowB = run(t.b + 1.2, t.bEnd, 54);
  const litA = useAppear(t.a);
  const litB = useAppear(t.b);

  const program = (top: number, order: (load: number, add: boolean) => number, lit: number) =>
    CHAIN.map((_, i) => (
      <g key={i} opacity={0.4 + 0.6 * lit}>
        {(["ld", "add"] as const).map((insn, k) => (
          <g key={insn}>
            <rect x={k * 118} y={top + i * PITCH} width={110} height={BH} rx={6} fill={INSN[insn]} fillOpacity={0.2} stroke={INSN[insn]} strokeWidth={2} />
            <T x={k * 118 + 34} y={top + i * PITCH + BH / 2} size={22} color={THEME.textSecondary} mono anchor="end">{String(order(i, k === 1))}</T>
            <T x={k * 118 + 48} y={top + i * PITCH + BH / 2} size={22} weight={700} color={INSN[insn]} mono>{insn}</T>
          </g>
        ))}
      </g>
    ));
  const bars = (top: number, r: Run, now: number) =>
    r.map(([req, data, ld, add], i) => {
      const y = top + i * PITCH;
      const w = Math.min(now, data) - req;
      return (
        <g key={i}>
          {w > 0.5 ? (
            <>
              <rect x={x(req)} y={y} width={w * U} height={BH} rx={5} fill={THEME.bgCardSolid} />
              <rect x={x(req)} y={y} width={w * U} height={BH} rx={5} fill={INSN.ld} fillOpacity={0.24} stroke={INSN.ld} strokeWidth={2} />
              {w > 8 ? <T x={x(req) + 14} y={y + BH / 2} size={22} weight={700} color={INSN.ld}>{`miss ${i + 1}`}</T> : null}
            </>
          ) : null}
          {now > ld ? <rect x={x(ld)} y={y} width={U} height={BH} fill={INSN.ld} /> : null}
          {now > add ? <rect x={x(add)} y={y} width={U} height={BH} fill={INSN.add} /> : null}
        </g>
      );
    });
  /* The grid lines end where a remark stands. */
  const axis = (y: number, range: (c: number) => [number, number]) =>
    [0, 20, 40, 60, 80, 100, 120, 140].map((c) => (
      <g key={c}>
        <T x={x(c)} y={y} size={24} color={THEME.textSecondary} mono anchor="middle">{String(c)}</T>
        <line x1={x(c)} x2={x(c)} y1={range(c)[0]} y2={range(c)[1]} stroke="rgba(148,163,184,0.2)" strokeWidth={2} />
      </g>
    ));
  const bottom = (top: number) => top + 8 * PITCH - 4;

  return (
    <Stage scene={scene}>
      {axis(16, (c) => [c > 100 ? TOP.a + 146 : 34, c < 60 ? TOP.a + 5 * PITCH + 4 : bottom(TOP.a)])}
      {axis(386, (c) => [404, c > 54 ? 412 : bottom(TOP.b)])}
      {[16, 386].map((y) => (
        <T key={y} x={x(-17) - 2} y={y} size={24} color={THEME.textMuted}>{zh ? "週期" : "cycle"}</T>
      ))}
      <T x={0} y={16} size={26} weight={700}>{zh ? <><Code>ld</Code>、<Code>add</Code> 交錯</> : <><Code>ld</Code>, <Code>add</Code> in turn</>}</T>
      <T x={0} y={386} size={26} weight={700}>{zh ? <>先做 8 個 <Code>ld</Code></> : <>8 <Code>ld</Code> first</>}</T>
      <Appear at={t.two}>
        {program(TOP.a, (i, add) => 2 * i + (add ? 2 : 1), litA)}
        {program(TOP.b, (i, add) => i + (add ? 9 : 1), litB)}
      </Appear>
      <Appear at={t.lines} until={t.a}>
        {[TOP.a, TOP.b].map((y) => (
          <g key={y}>
            <Box x={x(4) - 24} y={y + 94} w={zh ? 470 : 720} h={68} color={INSN.ld} />
            <T x={x(4) - 24 + (zh ? 235 : 360)} y={y + 128} size={32} weight={700} color={INSN.ld} anchor="middle">{zh ? "讀 8 條不在 cache 裡的 line" : "8 loads, 8 lines, none of them in the cache"}</T>
          </g>
        ))}
      </Appear>

      {/* ld and add in turn */}
      {bars(TOP.a, CHAIN, nowA)}
      <Appear at={t.stuck}>
        {(zh ? [<><Code>add</Code> 等資料，</>, <>後面的 <Code>ld</Code> 跟著等</>] : [<><Code>add</Code> waits for its data;</>, <>the next <Code>ld</Code> is stuck</>]).map((l, i) => (
          <T key={i} x={x(-17)} y={TOP.a + 5 * PITCH + 34 + i * 38} size={28} weight={700} color={THEME.textSecondary}>{l}</T>
        ))}
      </Appear>
      <Appear at={t.one}>
        <T x={1796} y={TOP.a + 24} size={32} weight={700} anchor="end">{zh ? "一次只處理一個 miss" : "one miss at a time"}</T>
      </Appear>
      <Appear at={t.aEnd}>
        <Span x1={x(0)} x2={x(141)} y={bottom(TOP.a) + 6} label={zh ? "141 個週期" : "141 cycles"} />
      </Appear>
      <Appear at={t.loop}>
        <T x={1796} y={TOP.a + 70} size={26} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "加總迴圈也是這一種" : "our summing loop is this kind"}</T>
        {(["ld", "add", "addi", "bne"] as const).map((insn, i) => (
          <InsnCell key={insn} x={1424 + i * 94} y={TOP.a + 92} w={90} h={38} insn={insn} size={24} />
        ))}
      </Appear>

      {/* the loads first */}
      {bars(TOP.b, BATCH, nowB)}
      <Appear at={t.over}>
        <T x={x(62)} y={TOP.b + 40} size={32} weight={700}>{zh ? "miss 重疊：不用等前一個回來，就送出下一個" : "misses overlap: no waiting for the one before"}</T>
      </Appear>
      <Appear at={t.bEnd}>
        <Span x1={x(0)} x2={x(54)} y={bottom(TOP.b) + 6} label={zh ? "54 個週期" : "54 cycles"} />
      </Appear>
      <Appear at={t.same}>
        <T x={x(62)} y={TOP.b + 100} size={28} weight={600} color={THEME.textSecondary}>{zh ? <>一樣是 8 個 <Code>ld</Code>、8 個 <Code>add</Code>，只換順序</> : <>still 8 <Code>ld</Code> and 8 <Code>add</Code>, only the order differs</>}</T>
      </Appear>
      <Appear at={t.unused}>
        <T x={x(62)} y={TOP.b + 150} size={28} weight={600} color={THEME.textSecondary}>{zh ? "加總迴圈用不到這 8 筆 MSHR" : "our summing loop gets no benefit from 8 MSHRs"}</T>
      </Appear>
      <Appear at={t.a}>
        <rect x={x(62)} y={TOP.b + 200} width={14} height={BH} fill={INSN.ld} />
        <T x={x(62) + 26} y={TOP.b + 214} size={24} color={THEME.textSecondary}>{zh ? <><Code>ld</Code> 提交</> : <><Code>ld</Code> commits</>}</T>
        <rect x={x(62) + 180} y={TOP.b + 200} width={14} height={BH} fill={INSN.add} />
        <T x={x(62) + 206} y={TOP.b + 214} size={24} color={THEME.textSecondary}>{zh ? <><Code>add</Code> 提交</> : <><Code>add</Code> commits</>}</T>
      </Appear>
      <Source>{zh ? "RTL 模擬；從第 1 個 load 提交算到最後一個 add 提交。長條：從送出請求到拿到資料" : "RTL simulation; counted from the commit of the first load to that of the last add. A bar runs from request to data"}</Source>
    </Stage>
  );
};
