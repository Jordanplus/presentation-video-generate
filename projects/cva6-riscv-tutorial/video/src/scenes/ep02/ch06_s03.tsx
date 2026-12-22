import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code, Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { HIT } from "./ch01_s03";

/* The checks: the ld on the left passes them from top to bottom. */
const LX = 170;
const RX = 200;
const TEXT = 286;
const PIC = 774;
const OK = 1236;
const FAIL = 1296;

/* Two cycles: the cache access and the checks side by side. */
const AXIS = 424;
const C0 = 300;
const CW = 560;
const cx = (c: number) => C0 + c * (CW + 16);
const laneY = (i: number) => 456 + i * 138;
const LH = 118;

export const Ch06S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const parallel = at("不會，因為這些檢查", "No, because the checks");
  const again = at("我們打開位址轉換", "We turned address translation on");
  const hit = at("只要 TLB 和 cache 都 hit", "As long as the TLB");
  const data = at("還是在下一個週期", "in the very next cycle");
  // The checks use the whole height until the two cycles need the lower half.
  const tall = 1 - useAppear(parallel);
  const low = parallel + 0.35;
  const pitch = 92 + 88 * tall;
  const h = pitch - 12;
  const y = (i: number) => 4 + i * pitch + h / 2;

  const bit = (x: number, yy: number, c: string, on = true) => (
    <g key={c}>
      <rect x={x} y={yy - 28} width={60} height={56} rx={8} fill={on ? THEME.emerald : "none"} fillOpacity={0.2} stroke={on ? THEME.emerald : THEME.textMuted} strokeWidth={2.5} />
      <T x={x + 30} y={yy} size={30} weight={700} mono color={on ? THEME.emerald : THEME.textMuted} anchor="middle">
        {c}
      </T>
    </g>
  );
  const checks: Array<{ text: string; pic: (yy: number) => React.ReactNode; fail: string; t: number; tPic: number }> = [
    {
      text: zh ? "位址對齊：8 的倍數" : "aligned: a multiple of 8",
      pic: (yy) => (
        <>
          <T x={PIC} y={yy} size={26} mono weight={600}>0x4000_0008</T>
          <Mark x={PIC + 194} y={yy} ok scale={0.4} />
          <T x={PIC + 224} y={yy} size={26} mono color={THEME.textMuted}>0x4000_000c</T>
          <Mark x={PIC + 418} y={yy} ok={false} scale={0.4} />
        </>
      ),
      fail: "load address misaligned (4)",
      t: at("第一，位址要對齊", "First, alignment"), tPic: at("位址就要是 8 的倍數", "the address must be a multiple"),
    },
    {
      text: zh ? "有這個 page，而且允許讀" : "page mapped, may be read",
      pic: (yy) => <>{["V", "R", "U", "A"].map((c, i) => bit(PIC + i * 72, yy, c))}</>,
      fail: "load page fault (13)",
      t: at("第二，TLB 或", "Second, the page"), tPic: at("而且權限允許讀", "with permission to read"),
    },
    {
      text: zh ? "PMP 允許這個實體位址" : "PMP allows the address",
      pic: (yy) => <>{["R", "W", "X"].map((c, i) => bit(PIC + i * 72, yy, c, c === "R"))}</>,
      fail: "load access fault (5)",
      t: at("第三，PMP", "Third, PMP"), tPic: at("第三，PMP", "allow the physical address"),
    },
    {
      text: zh ? "記憶體沒有回報錯誤" : "memory reports no error",
      pic: (yy) => <T x={PIC} y={yy} size={28} color={THEME.textSecondary}>{zh ? "資料不在 cache 時才需要" : "only if the cache misses"}</T>,
      fail: "load access fault (5)",
      t: at("第四，資料", "Fourth, if"), tPic: at("記憶體不能回報", "memory must not report"),
    },
  ];
  const block = (x: number, i: number, w: number, lines: string[], t: number, color: string = THEME.borderGlow) => (
    <Appear at={t}>
      <Box x={x} y={laneY(i)} w={w} h={LH} color={color} strokeWidth={2.5} />
      <Lines x={x + w / 2} y={laneY(i) + LH / 2} lines={lines} size={30} weight={700} />
    </Appear>
  );
  const badge = (x: number, i: number, t: number) => (
    <Appear at={t}>
      <rect x={x} y={laneY(i) - 17} width={76} height={38} rx={19} fill={THEME.bgDeep} stroke={HIT} strokeWidth={2.5} />
      <T x={x + 38} y={laneY(i) + 2} size={24} weight={700} color={HIT} anchor="middle">hit</T>
    </Appear>
  );

  return (
    <Stage scene={scene}>
      <InsnCell x={0} y={4} w={LX} h={4 * pitch - 12} insn="ld" label="" />
      <T x={LX / 2} y={2 * pitch - 48} size={44} weight={700} mono color={INSN.ld} anchor="middle">ld</T>
      <Lines x={LX / 2} y={2 * pitch + 28} lines={zh ? ["作業系統上", "的一支程式"] : ["a program", "under an OS"]} size={zh ? 26 : 23} color={THEME.textSecondary} />
      {checks.map((c, i) => (
        <g key={i}>
          <Box x={RX} y={y(i) - h / 2} w={1808 - RX} h={h} color={THEME.borderSubtle} />
          <T x={RX + 42} y={y(i)} size={40} weight={700} color={THEME.textMuted} anchor="middle">{String(i + 1)}</T>
          <Appear at={c.t}>
            <Box x={RX} y={y(i) - h / 2} w={1808 - RX} h={h} color={THEME.borderGlow} />
            <T x={RX + 42} y={y(i)} size={40} weight={700} anchor="middle">{String(i + 1)}</T>
            <T x={TEXT} y={y(i)} size={34} weight={700}>{c.text}</T>
          </Appear>
          <Appear at={c.tPic}>{c.pic(y(i))}</Appear>
          <Appear at={c.tPic + 0.6}>
            <Arrow points={[[OK - 8, y(i)], [FAIL - 8, y(i)]]} color={THEME.red} />
            <T x={FAIL + 6} y={y(i) - 16} size={24} color={THEME.textMuted}>{zh ? "不通過就是" : "if not"}</T>
            <T x={FAIL + 6} y={y(i) + 17} size={28} weight={600} color={THEME.red}>{c.fail}</T>
          </Appear>
        </g>
      ))}

      <Appear at={at("硬體要做哪些檢查", "What does the hardware check")} until={checks[0].t - 0.35}>
        <T x={TEXT} y={y(0)} size={36} weight={700} color={THEME.amber}>{zh ? "硬體要檢查什麼？" : "What does the hardware check?"}</T>
      </Appear>

      {/* side by side */}
      <Appear at={low}>
        <T x={0} y={AXIS} size={26} color={THEME.textMuted}>{zh ? "週期" : "Cycle"}</T>
        {[0, 1].map((c) => (
          <T key={c} x={cx(c) + CW / 2} y={AXIS} size={30} mono color={THEME.textSecondary} anchor="middle">{c}</T>
        ))}
        <line x1={cx(1) - 8} x2={cx(1) - 8} y1={AXIS - 14} y2={laneY(1) + LH} stroke="rgba(148,163,184,0.4)" strokeWidth={2} />
        {(zh ? ["讀 cache", "檢查"] : ["Cache read", "Checks"]).map((l, i) => (
          <T key={l} x={0} y={laneY(i) + LH / 2} size={34} weight={700}>{l}</T>
        ))}
        <polyline points={`${C0 - 24},${laneY(0) + 10} ${C0 - 40},${laneY(0) + 10} ${C0 - 40},${laneY(1) + LH - 10} ${C0 - 24},${laneY(1) + LH - 10}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
        <T x={C0 - 56} y={laneY(1) - 10} size={28} weight={700} color={THEME.emerald} anchor="end">{zh ? "同時進行" : "at the same time"}</T>
      </Appear>
      {block(cx(0), 0, CW, [zh ? "用 index 選出一個 set" : "the index selects a set"], low + 0.4)}
      {block(cx(0), 1, CW, [zh ? "查 TLB" : "look up the TLB"], low + 0.4)}
      {block(cx(1), 0, 272, [zh ? "比對 tag" : "compare tags"], low + 1.2)}
      {block(cx(1) + 288, 0, 272, [zh ? "資料" : "data"], low + 1.2, INSN.ld)}
      {block(cx(1), 1, 272, zh ? ["page 權限"] : ["page", "permissions"], low + 1.2)}
      {block(cx(1) + 288, 1, 272, ["PMP"], low + 1.2)}
      <Appear at={again}>
        <Lines x={1480} y={laneY(1) + LH / 2} lines={zh ? ["量測：", "位址轉換已打開"] : ["measured with", "translation on"]} size={28} color={THEME.textSecondary} anchor="start" />
      </Appear>
      {badge(cx(0) + CW - 90, 1, hit)}
      {badge(cx(1) + 186, 0, hit)}
      <Appear at={data}>
        <rect x={cx(1) + 288} y={laneY(0)} width={272} height={LH} rx={12} fill={INSN.ld} fillOpacity={0.2} stroke={INSN.ld} strokeWidth={5} />
        <Arrow points={[[cx(1) + CW + 8, laneY(0) + LH / 2], [1488, laneY(0) + LH / 2]]} color={INSN.ld} width={5} />
        <T x={1504} y={laneY(0) + LH / 2 - 20} size={32} weight={700} color={INSN.ld}><Code>ld</Code>{zh ? " 拿到資料" : " has its data"}</T>
        <T x={1504} y={laneY(0) + LH / 2 + 22} size={28} weight={600} color={INSN.ld}>{zh ? "第 1 週期" : "in cycle 1"}</T>
      </Appear>
      <Source>{zh ? "括號裡是例外的編號" : "In parentheses: the exception's cause number"}</Source>
      <Appear at={again}>
        <T x={1808} y={756} size={20} color={THEME.textMuted} anchor="end">{zh ? "量測：RTL 模擬，Sv39" : "Measured: RTL simulation, Sv39"}</T>
      </Appear>
    </Stage>
  );
};
