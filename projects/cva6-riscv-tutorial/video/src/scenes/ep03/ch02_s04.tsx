import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, CodeCard, cueAt, INSN, InsnCell, Source, Stage, T, useAppear, W, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { HIT, MISS } from "../ep02/ch01_s03";
import { Tile } from "../ep02/ch03_s01";

/* Cycle 0 to 20, from the commit of load 8 to the commit of load 9. */
const X0 = 180;
const CELL = (W - X0) / 21;
const cx = (c: number) => X0 + c * CELL;
const mid = (c: number) => cx(c) + CELL / 2;
const RH = 80;
const COMMIT = 86;
const EXTRA = 182;
const CACHE = 266;
const MEM = 566;

const LOOP: Insn[] = ["ld", "add", "addi", "bne"];

/* episodes/ep03/scripts/refill_trace/axi_log.sv, lines 18 and 19, without their indentation */
const PROBE = [
  'if (core_ar_v && core_ar_r) $display("AXI %0d core AR addr=%h", cyc, core_ar_addr);',
  'if (core_r_v && core_r_r) $display("AXI %0d core R last=%0d", cyc, core_r_last);',
];

export const Ch02S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    probe: at("加了一小段程式", "We attached a small probe"),
    prints: at("只負責印出", "only prints every handshake"),
    loop: at("再跑同一個迴圈", "ran the same loop"),
    zero: at("把第 8 條 ld", "Call the commit"),
    ep2: at("上一集是從", "Last episode we counted"),
    three: at("這裡的數字比上一集多 3", "so the same event is"),
    c6: at("第 6 個週期", "In cycle 6"),
    c9: at("第 9 個週期", "In cycle 9"),
    c10: at("第 10 到 13", "In cycles 10"),
    two: at("每個帶兩個整數", "two integers in each"),
    c14: at("第 14 到 17", "In cycles 14"),
    c20: at("第 20 個週期", "In cycle 20"),
    normal: at("平常它在第 5", "Normally that would"),
    extra: at("多出來的 15", "The 15 extra cycles"),
    model: at("這裡的記憶體是", "Keep in mind"),
    next: at("下一個週期就回應", "answers in the very next"),
    dram: at("不能當成真正", "It's not a real DRAM"),
  };
  const ramp = (from: number, to: number) => interpolate(sec, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const steps: Array<[number, number]> = [[t.zero, 0], [t.ep2, 3], [t.c6, 6], [t.c9, 9], [t.c10, 10], [t.c10 + 0.7, 11], [t.c10 + 1.4, 12], [t.c10 + 2.1, 13], [t.c14, 14], [t.c14 + 0.7, 15], [t.c14 + 1.4, 16], [t.c14 + 2.1, 17], [t.c20, 20], [t.normal, 5]];
  const now = sec >= t.extra ? undefined : steps.filter(([s]) => s <= sec).pop()?.[1];
  const tile = (c: number, y: number, lines: string[], color: string, strong = false) => (
    <Tile x={cx(c) + 3} y={y} w={CELL - 6} h={RH} lines={lines} color={color} size={lines.length > 1 ? 24 : 26} strong={strong} />
  );
  /** An instruction in the cycle it commits; `now`: the one the scene is about, `usual`: where it would be without the miss. */
  const insn = (c: number, y: number, name: Insn, label: string, kind?: "now" | "usual") => (
    <g>
      {kind === "usual" ? (
        <g>
          <rect x={cx(c) + 3} y={y} width={CELL - 6} height={RH} rx={8} fill={THEME.bgDeep} stroke={INSN[name]} strokeWidth={2.5} strokeDasharray="8 7" />
          <T x={mid(c)} y={y + RH / 2} size={24} weight={700} color={INSN[name]} mono anchor="middle">{label}</T>
        </g>
      ) : (
        <InsnCell x={cx(c) + 3} y={y} w={CELL - 6} h={RH} insn={name} label={label} size={24} />
      )}
      {kind === "now" ? <rect x={cx(c) + 3} y={y} width={CELL - 6} height={RH} rx={10} fill={INSN[name]} fillOpacity={0.2} stroke={INSN[name]} strokeWidth={5} /> : null}
    </g>
  );
  const out = ramp(t.c6 + 0.6, t.c9);
  const grow = ramp(t.extra, t.extra + 1);
  const chart = t.zero + 0.4; // the loop in the core stays readable
  const top = CACHE + RH + 4;
  const drop = MEM - 4 - top;

  return (
    <Stage scene={scene}>
      {/* the probe */}
      <Appear at={-1} until={chart - 0.35}>
        <Box x={0} y={70} w={1080} h={270} color={THEME.cobalt} fill="rgba(59,130,246,0.07)" strokeWidth={3} />
        <T x={28} y={104} size={30} weight={700}>core complex</T>
        <Box x={40} y={146} w={440} h={160} color={THEME.borderGlow} strokeWidth={3} />
        <T x={64} y={180} size={30} weight={700}>{zh ? "CVA6 核心" : "CVA6 core"}</T>
        <rect x={250} y={206} width={210} height={78} rx={10} fill="#16213A" stroke={THEME.textSecondary} strokeWidth={2.5} />
        <T x={355} y={245} size={28} weight={700} anchor="middle">D-cache</T>
        <rect x={720} y={206} width={200} height={78} rx={10} fill="#16213A" stroke={THEME.textSecondary} strokeWidth={2.5} />
        <T x={820} y={245} size={26} weight={700} anchor="middle">{zh ? "主 crossbar" : "main crossbar"}</T>
        <Arrow points={[[466, 245], [714, 245]]} width={5} />
        <Arrow points={[[926, 245], [1000, 245]]} width={5} />
        <rect x={1004} y={210} width={152} height={70} rx={35} fill="#13294B" stroke={THEME.textPrimary} strokeWidth={3} />
        <Lines x={1080} y={245} lines={zh ? ["記憶體", "port"] : ["memory", "port"]} size={24} weight={700} />
        <Arrow points={[[1162, 245], [1494, 245]]} width={5} />
        <Box x={1500} y={70} w={308} h={270} color={THEME.textSecondary} strokeWidth={3} />
        <T x={1654} y={205} size={34} weight={700} anchor="middle">{zh ? "記憶體" : "memory"}</T>
        <Appear at={t.probe}>
          {[590, 1328].map((x) => (
            <g key={x}>
              <line x1={x} x2={x} y1={268} y2={424} stroke={THEME.textPrimary} strokeWidth={4} strokeDasharray="8 7" />
              <circle cx={x} cy={245} r={24} fill="none" stroke={THEME.textPrimary} strokeWidth={5} />
            </g>
          ))}
        </Appear>
        <Appear at={t.prints}>
          <CodeCard x={0} y={428} w={1500} title={zh ? "axi_log.sv，節錄" : "axi_log.sv, excerpt"} lines={PROBE} size={26} />
          <T x={0} y={626} size={30} weight={700}>
            {zh ? <><Code>valid</Code> 和 <Code>ready</Code> 都是 1：印一行，記下週期</> : <><Code>valid</Code> and <Code>ready</Code> both 1: print a line with the cycle</>}
          </T>
        </Appear>
        <Appear at={t.loop}>
          {LOOP.map((name, i) => <InsnCell key={name} x={54 + (i % 2) * 94} y={206 + Math.floor(i / 2) * 46} w={86} h={40} insn={name} size={24} />)}
        </Appear>
      </Appear>

      {/* the measurement */}
      <Appear at={chart}>
        {now === undefined ? null : <rect x={cx(now)} y={0} width={CELL} height={MEM + RH + 6} fill={THEME.cobalt} fillOpacity={0.24} />}
        <T x={0} y={18} size={26} color={THEME.textMuted}>{zh ? "週期" : "Cycle"}</T>
        {Array.from({ length: 21 }, (_, c) => (
          <T key={c} x={mid(c)} y={18} size={28} weight={c === now ? 700 : 500} color={c === now ? THEME.textPrimary : THEME.textSecondary} mono anchor="middle">{String(c)}</T>
        ))}
        {/* the lanes, only where no text stands on them */}
        {([[COMMIT, cx(sec >= t.normal ? 10 : 4), cx(20)], [CACHE, cx(sec >= t.three && sec < t.c6 + 0.35 ? 15 : 4), W], [MEM, cx(0), sec >= t.model ? cx(9) : W]] as const).map(([y, a, b]) => (
          <line key={y} x1={a} x2={b} y1={y + RH / 2} y2={y + RH / 2} stroke="rgba(148,163,184,0.22)" strokeWidth={2} />
        ))}
        <T x={0} y={COMMIT + RH / 2} size={28} weight={600}>{zh ? "提交" : "commit"}</T>
        <T x={0} y={CACHE + RH / 2} size={28} weight={600}>D-cache</T>
        <Lines x={0} y={MEM + RH / 2} lines={zh ? ["記憶體 port"] : ["memory", "port"]} size={28} anchor="start" />
        {insn(0, COMMIT, "ld", "ld 8", now === 0 ? "now" : undefined)}
        {LOOP.slice(1).map((name, i) => <React.Fragment key={name}>{insn(i + 1, COMMIT, name, name)}</React.Fragment>)}
      </Appear>
      <Appear at={t.ep2}>
        <T x={0} y={56} size={22} color={THEME.textMuted}>{zh ? "第 2 集的週期" : "Episode 2 cycle"}</T>
        {Array.from({ length: 18 }, (_, c) => (
          <T key={c} x={mid(c + 3)} y={56} size={22} color={THEME.textMuted} mono anchor="middle">{String(c)}</T>
        ))}
        {insn(3, CACHE, "ld", "ld 9")}
        <T x={cx(3) - 10} y={CACHE + RH / 2} size={24} weight={600} color={HIT} anchor="end">{zh ? <><Code>ld 9</Code> 送出請求</> : "load 9 asks"}</T>
      </Appear>
      <Appear at={t.three} until={t.c6}>
        <T x={cx(4) + 16} y={CACHE + RH / 2} size={34} weight={700}>{zh ? "同一件事：這裡的數字 ＝ 第 2 集 ＋ 3" : "same event: Episode 2 cycle + 3"}</T>
      </Appear>

      <Appear at={t.c6 + 0.35}>{tile(6, CACHE, ["AR"], MISS)}</Appear>
      {out > 0.12 ? <Arrow points={[[mid(6), top], [mid(6) + 3 * CELL * out, top + drop * out]]} color={MISS} width={4} /> : null}
      <Appear at={t.c9}>
        {tile(9, MEM, ["AR"], MISS)}
        <T x={cx(6) + 4} y={top + 104} size={32} weight={700} color={MISS} anchor="end">{zh ? "去程 3 週期" : "out: 3 cycles"}</T>
        <T x={cx(6) + 4} y={top + 144} size={24} color={THEME.textSecondary} anchor="end">{zh ? "路上有三級暫存器（第 5 集再談）" : "three register stages (see Episode 5)"}</T>
      </Appear>
      {[0, 1, 2, 3].map((i) => {
        const back = ramp(t.c14 + i * 0.7 - 1.2, t.c14 + i * 0.7);
        return (
          <g key={i}>
            <Appear at={t.c10 + i * 0.7}>{tile(10 + i, MEM, [`${9 + 2 * i}`, `${10 + 2 * i}`], MISS)}</Appear>
            {back > 0.12 ? <Arrow points={[[mid(10 + i), MEM - 4], [mid(10 + i) + 4 * CELL * back, MEM - 4 - drop * back]]} color={MISS} width={4} /> : null}
            <Appear at={t.c14 + i * 0.7}>{tile(14 + i, CACHE, [`${9 + 2 * i}`, `${10 + 2 * i}`], MISS, i === 3)}</Appear>
          </g>
        );
      })}
      <Appear at={t.two}>
        <polyline points={`${cx(10) + 4},${MEM + RH + 6} ${cx(10) + 4},${MEM + RH + 18} ${cx(14) - 4},${MEM + RH + 18} ${cx(14) - 4},${MEM + RH + 6}`} fill="none" stroke={MISS} strokeWidth={3} />
        <T x={cx(12)} y={MEM + RH + 46} size={30} weight={700} color={MISS} anchor="middle">{zh ? "4 個 beat，各 2 個整數" : "4 beats, 2 integers each"}</T>
      </Appear>
      <Appear at={t.c14 + 2.4}>
        <T x={cx(16.4)} y={top + 124} size={32} weight={700} color={MISS}>{zh ? "回程 4 週期" : "back: 4 cycles"}</T>
      </Appear>
      <Appear at={t.c20}>{insn(20, COMMIT, "ld", "ld 9", "now")}</Appear>

      {/* where it would have committed */}
      <Appear at={t.normal}>
        {insn(5, COMMIT, "ld", "ld 9", "usual")}
        <T x={cx(6) + 12} y={COMMIT + RH / 2} size={28} weight={600} color={THEME.textSecondary}>{zh ? "平常在這裡提交" : "usually commits here"}</T>
      </Appear>
      <Appear at={t.extra}>
        <rect x={cx(5)} y={EXTRA} width={15 * CELL * grow} height={52} rx={8} fill="url(#empty-slot)" stroke={THEME.red} strokeWidth={2.5} />
      </Appear>
      <Appear at={t.extra + 1}>
        <rect x={cx(12.5) - 260} y={EXTRA + 6} width={520} height={40} rx={8} fill={THEME.bgCardSolid} />
        <T x={cx(12.5)} y={EXTRA + 26} size={30} weight={700} color={THEME.red} anchor="middle">{zh ? "多 15 週期：等這一趟來回" : "15 extra: waiting for the round trip"}</T>
      </Appear>
      <Appear at={t.model}>
        <T x={cx(14) + 24} y={MEM + 16} size={28} weight={700}>
          {zh ? "模擬用的記憶體" : "simulation model"}
          <tspan fillOpacity={useAppear(t.next)}>{zh ? "，下個週期就回應" : ": answers next cycle"}</tspan>
        </T>
      </Appear>
      <Appear at={t.dram}>
        <T x={cx(14) + 24} y={MEM + 64} size={28} weight={700} color={THEME.amber}>{zh ? "不是真正 DRAM 的數字" : "not a real DRAM number"}</T>
      </Appear>
      <Appear at={chart}>
        <Source>{zh ? <>RTL 模擬，原本的版本第一遍；7 次換 line 的週期都相同。<Code>ld 8</Code>：讀第 8 個整數的 load</> : "RTL simulation, original version, first pass; all 7 line crossings show the same cycles. ld 8: the load of integer 8"}</Source>
      </Appear>
    </Stage>
  );
};
