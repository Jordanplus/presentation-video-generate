import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Source, Span, Stage, T, useAppear, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";
import { HIT, MISS, Verdict } from "../ep02/ch01_s03";
import { LineCells } from "../ep02/ch02_s01";

const LOOP: Insn[] = ["ld", "add", "addi", "bne"];

/* Commit of load 7 to commit of load 10: 5, 20 and 5 cycles. */
const X0 = 128;
const P = 53;
const cx = (c: number) => X0 + c * P;
const BAR = 188;
const BH = 56;

/* The core with its D-cache, and the way to memory. */
const CORE = { x: 0, y: 366, w: 870, h: 376 };
const DC = { x: 24, y: 418, w: 822, h: 206 };
const CW = 88;
const LX = DC.x + 94;
const L1 = DC.y + 48;
const L2 = DC.y + 128;
const LH = 60;
const ROAD = { x: 980, w: 420 };
const MEM = { x: 1510, w: 298 };
const BACK = L2 + LH / 2;
const SMALL = 44; // cell of the line on its way

export const Ch01S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    loop: at("我們的迴圈", "Our loop adds up"),
    four: at("一圈四條指令", "four instructions per"),
    orig: at("用原本還沒對調", "In the original version"),
    five: at("平常是 5 個週期", "normally takes 5 cycles"),
    line: at("一條 cache line", "One cache line"),
    eight: at("剛好放 8 個整數", "exactly eight integers"),
    nine: at("讀到第 9 個整數", "Integer number 9"),
    miss: at("這叫 cache miss", "That's a cache miss"),
    twenty: at("這條 ld 隔了 20", "that load commits 20"),
    extra: at("比平常多 15 個", "15 more than usual"),
    last: at("上一集看的是", "Last time, we looked"),
    now: at("這一集，我們", "This time, we follow"),
    out: at("走出核心", "we follow the request out"),
    memory: at("看它怎麼到記憶體", "out to memory"),
    back: at("又怎麼把整條 line", "watch it bring"),
  };
  const ramp = (from: number, len: number) => interpolate(sec, [from, from + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const grow = Math.ceil(ramp(t.twenty, 1.4) * 20);
  const req = ramp(t.out, Math.max(0.6, t.memory - t.out));
  const home = ramp(t.back + 0.2, 1.6);
  const four = useAppear(t.four);
  const past = useAppear(t.now);
  const wanted = useAppear(t.memory);
  const cell = (c: number, stall = false) => (
    <rect key={c} x={cx(c) + 2} y={BAR} width={P - 4} height={BH} rx={5} fill={stall ? "url(#empty-slot)" : THEME.cobalt} fillOpacity={stall ? 1 : 0.28} stroke={stall ? THEME.red : THEME.textSecondary} strokeWidth={2.5} />
  );
  const load = (n: number, c: number) => (
    <g>
      <line x1={cx(c)} x2={cx(c)} y1={BAR - 14} y2={BAR + BH + 10} stroke={INSN.ld} strokeWidth={4} />
      <rect x={cx(c) - 46} y={BAR - 56} width={92} height={42} rx={8} fill={INSN.ld} fillOpacity={0.2} stroke={INSN.ld} strokeWidth={2.5} />
      <T x={cx(c)} y={BAR - 35} size={26} weight={700} color={INSN.ld} mono anchor="middle">{`ld ${n}`}</T>
    </g>
  );
  const cycles = (n: number) => (zh ? `${n} 週期` : `${n} cycles`);

  return (
    <Stage scene={scene}>
      {/* the loop and the array, as at the start of episode 2 */}
      {LOOP.map((insn, i) => (
        <InsnCell key={insn} x={i * 136} y={0} w={124} h={62} insn={insn} />
      ))}
      <Arrow points={[[538, 31], [572, 31], [572, 82], [62, 82], [62, 66]]} color={INSN.bne} width={4} />
      <g opacity={0.35 + 0.65 * four}>
        <T x={606} y={31} size={28} weight={600}>{zh ? "一圈 4 條指令" : "4 instructions per iteration"}</T>
      </g>
      <Appear at={t.loop}>
        {["1", "2", "3", "…", "64"].map((v, i) => (
          <g key={v}>
            <rect x={1080 + i * 72} y={0} width={72} height={62} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
            <T x={1116 + i * 72} y={v === "…" ? 27 : 31} size={30} weight={700} mono={v !== "…"} anchor="middle">{v}</T>
          </g>
        ))}
        <T x={1464} y={31} size={28} weight={600}>{zh ? "64 個整數" : "64 integers"}</T>
      </Appear>

      {/* from commit to commit */}
      <Appear at={t.orig}>
        <T x={0} y={BAR + BH / 2 - 16} size={26} weight={600}>{zh ? "提交" : "commit"}</T>
        <T x={0} y={BAR + BH / 2 + 18} size={22} color={THEME.textMuted}>{zh ? "原本的版本" : "original"}</T>
        {load(7, 0)}
      </Appear>
      <Appear at={t.five}>
        {[0, 1, 2, 3, 4].map((c) => cell(c))}
        {load(8, 5)}
        <Span x1={cx(0) + 5} x2={cx(5) - 5} y={BAR + BH + 8} label={cycles(5)} />
      </Appear>
      <Appear at={t.twenty}>
        {Array.from({ length: grow }, (_, k) => cell(5 + k, k >= 5))}
      </Appear>
      <Appear at={t.twenty + 1.3}>
        {load(9, 25)}
        <Span x1={cx(5) + 5} x2={cx(25) - 5} y={BAR + BH + 8} label={cycles(20)} />
      </Appear>
      <Appear at={t.extra}>
        <rect x={cx(17.5) - 100} y={BAR + 8} width={200} height={BH - 16} rx={8} fill={THEME.bgCardSolid} />
        <T x={cx(17.5)} y={BAR + BH / 2} size={30} weight={700} color={THEME.red} anchor="middle">{zh ? "多 15 週期" : "15 extra"}</T>
      </Appear>
      <Appear at={t.last}>
        {[25, 26, 27, 28, 29].map((c) => cell(c))}
        {load(10, 30)}
        <Span x1={cx(25) + 5} x2={cx(30) - 5} y={BAR + BH + 8} label={cycles(5)} />
      </Appear>

      {/* inside the core: last episode */}
      <Box {...CORE} color={THEME.borderGlow} strokeWidth={3} />
      <T x={24} y={393} size={30} weight={700}>{zh ? "CVA6 核心" : "CVA6 core"}</T>
      <Appear at={t.last}>
        <T x={CORE.w - 24} y={393} size={28} weight={700} color={THEME.textSecondary} anchor="end">{zh ? "上一集：核心裡面" : "last episode: inside the core"}</T>
      </Appear>
      <Box {...DC} color={HIT} />
      <T x={DC.x + 22} y={DC.y + 25} size={28} weight={700} color={HIT}>D-cache</T>
      {[L1, L2].map((y, i) => (
        <g key={y}>
          <rect x={LX} y={y} width={8 * CW} height={LH} rx={6} fill={THEME.bgDeep} stroke={THEME.textMuted} strokeWidth={2} strokeDasharray="8 7" />
          <T x={DC.x + 22} y={y + LH / 2} size={24} color={THEME.textSecondary}>{`line ${i + 1}`}</T>
        </g>
      ))}
      <Appear at={t.line}>
        <LineCells x={LX} y={L1} cw={CW} h={LH} first={1} size={30} color={() => HIT} />
        <T x={LX + 8 * CW} y={DC.y + 25} size={26} weight={700} anchor="end">
          64 byte{zh ? "" : "s"}
          <tspan fillOpacity={useAppear(t.eight)}>{zh ? " ＝ 8 個整數，各 8 byte" : " = 8 integers of 8 bytes"}</tspan>
        </T>
      </Appear>
      <Appear at={t.nine}>
        <InsnCell x={LX} y={656} w={124} h={62} insn="ld" label="ld 9" size={30} />
        <Arrow points={[[LX + CW / 2, 652], [LX + CW / 2, L2 + LH + 6]]} color={INSN.ld} width={5} />
      </Appear>
      <Appear at={t.nine} until={t.back + 1.7}>
        <T x={LX + 8 * CW - 16} y={L2 + LH / 2} size={28} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "整數 9 到 16 不在這裡" : "integers 9 to 16 are not here"}</T>
      </Appear>
      <Appear at={t.miss}>
        <Verdict x={LX + 212} y={687} hit={false} size={34} />
      </Appear>

      {/* the whole array in memory */}
      <Appear at={t.loop}>
        <Box x={MEM.x} y={CORE.y} w={MEM.w} h={CORE.h} color={THEME.textSecondary} strokeWidth={3} />
        <T x={MEM.x + 24} y={393} size={30} weight={700}>{zh ? "記憶體" : "Memory"}</T>
        {["1–8", "9–16", "17–24", "…", "57–64"].map((l, i) => {
          const c = i === 1 && wanted > 0 ? MISS : undefined;
          const y = DC.y + 6 + i * 62;
          return (
            <g key={l}>
              {l === "…" ? null : <rect x={MEM.x + 24} y={y} width={MEM.w - 48} height={54} rx={8} fill={c ?? THEME.cobalt} fillOpacity={0.28} stroke={c ?? THEME.textSecondary} strokeWidth={c ? 4 : 2.5} />}
              <T x={MEM.x + MEM.w / 2} y={y + (l === "…" ? 22 : 27)} size={28} weight={700} mono={l !== "…"} anchor="middle">{l}</T>
            </g>
          );
        })}
      </Appear>

      {/* outside: this episode */}
      <Appear at={t.now}>
        <rect x={ROAD.x} y={CORE.y} width={ROAD.w} height={CORE.h} rx={12} fill={THEME.cobalt} fillOpacity={0.08} stroke={THEME.textPrimary} strokeWidth={3} strokeDasharray="10 8" opacity={past} />
        <T x={ROAD.x + ROAD.w / 2} y={393} size={28} weight={700} anchor="middle">{zh ? "這一集：核心外面" : "this episode: outside"}</T>
        <T x={ROAD.x + ROAD.w / 2} y={L2 + 112} size={84} weight={700} anchor="middle">?</T>
      </Appear>
      {req > 0.05 ? (
        <g>
          <Arrow points={[[CORE.w + 8, L1 + LH / 2], [CORE.w + 8 + (MEM.x - CORE.w - 16) * req, L1 + LH / 2]]} color={MISS} width={6} />
          <T x={ROAD.x + ROAD.w / 2} y={L1 + 4} size={28} weight={700} color={MISS} anchor="middle">{zh ? "讀取的請求" : "read request"}</T>
        </g>
      ) : null}
      <Appear at={t.back}>
        <Arrow points={[[MEM.x - 8, BACK], [CORE.w + 8, BACK]]} color={MISS} width={6} />
      </Appear>
      <Appear at={t.back} until={t.back + 1.8}>
        <LineCells x={MEM.x - 60 + (LX + 8 * CW - 8 * SMALL - MEM.x + 60) * home} y={BACK - 24} cw={SMALL} h={48} first={9} size={24} color={() => MISS} />
      </Appear>
      <Appear at={t.back + 1.8}>
        <LineCells x={LX} y={L2} cw={CW} h={LH} first={9} size={30} color={() => HIT} />
        <T x={ROAD.x + ROAD.w / 2} y={BACK - 26} size={28} weight={700} color={MISS} anchor="middle">{zh ? "整條 line，64 byte" : "the whole line, 64 bytes"}</T>
      </Appear>
      <Source>{zh ? <>RTL 模擬，第一遍；<Code>ld 7</Code>：讀第 7 個整數的 load</> : "RTL simulation, first pass; ld 7: the load of integer 7"}</Source>
    </Stage>
  );
};
