import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";

/* Hit and miss keep these colours through the episode; waiting itself stays dashed or hatched as in episode 1. */
export const HIT = THEME.cyan;
export const MISS = THEME.amber;

/** The word on a small plate. */
export const Verdict: React.FC<{ x: number; y: number; hit: boolean; size?: number }> = ({ x, y, hit, size = 28 }) => {
  const w = size * 3.4;
  const c = hit ? HIT : MISS;
  return (
    <g>
      <rect x={x - w / 2} y={y - size * 0.85} width={w} height={size * 1.7} rx={size * 0.85} fill={c} fillOpacity={0.2} stroke={c} strokeWidth={2.5} />
      <T x={x} y={y} size={size} weight={700} color={c} anchor="middle">{hit ? "hit" : "miss"}</T>
    </g>
  );
};

const CORE = { x: 0, y: 40, w: 720, h: 390 };
const SLOT = { x: 440, y: 150, w: 200, h: 56 };
const MX = 1470;
const MW = 338;
const MH = 55;
const memY = (i: number) => CORE.y + 2 + i * MH;
const ROWS = ["…", "1", "2", "3", "…", "64", "…"];
const OUT = 360;
const BACK = 398;

/* The cycle axis below: 0 to 16. */
const AX = 380;
const P = 84;
const cx = (c: number) => AX + c * P;
const R1 = 530;
const R2 = 616;
const RH = 68;

const Num: React.FC<{ x: number; y: number; w: number; color: string }> = ({ x, y, w, color }) => (
  <g>
    <rect x={x} y={y} width={w} height={MH} rx={6} fill="#16213A" />
    <rect x={x} y={y} width={w} height={MH} rx={6} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={3} />
    <T x={x + w / 2} y={y + MH / 2} size={32} weight={700} mono anchor="middle">1</T>
  </g>
);

export const Ch01S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    far: at("因為遠", "Because it is far away"),
    inside: at("資料如果就在核心裡面", "if the data is already inside"),
    send: at("ld 送出請求", "the load gets it"),
    one: at("下一個週期就拿到", "one cycle after"),
    outside: at("要到外面的記憶體拿", "If the data has to come"),
    wait: at("得等 16 個週期", "the wait is 16"),
    model: at("這裡用的是簡化的", "This is a simplified"),
    other: at("換一種記憶體", "a different memory would"),
    small: at("在核心裡放一塊小而快", "put a small, fast memory"),
    copy: at("把用過的資料留一份副本", "keep a copy of the data"),
    name: at("這塊記憶體就是 cache", "That memory is the cache"),
    hit: at("在 cache 裡找到資料", "Finding the data there"),
    miss: at("找不到，叫做", "not finding it is"),
  };
  // The wait of 16 cycles is counted in about two seconds.
  const count = Math.floor(interpolate(sec, [t.wait, t.wait + 2], [0, 16], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const away = useAppear(t.outside);
  const back = useAppear(t.hit);
  const box = useAppear(t.small);
  const move = interpolate(sec, [t.copy, t.copy + 1.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const copied = sec >= t.copy;
  // The copy travels between the arrow "far" and the two remarks, then down into its slot.
  const copyY = interpolate(move, [0, 0.12, 0.65, 0.9], [memY(1), 116, 116, SLOT.y], { extrapolateRight: "clamp" });
  const cell = (c: number, y: number, label: string, color: string) => (
    <g>
      <rect x={cx(c) + 3} y={y} width={P - 6} height={RH} rx={10} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={2.5} />
      <T x={cx(c + 0.5)} y={y + RH / 2} size={26} weight={700} color={color} anchor="middle">{label}</T>
    </g>
  );
  const sendWord = zh ? "請求" : "send";
  const dataWord = zh ? "資料" : "data";

  return (
    <Stage scene={scene}>
      <T x={0} y={14} size={34} weight={700}>{zh ? "CVA6 核心" : "CVA6 core"}</T>
      <Box x={CORE.x} y={CORE.y} w={CORE.w} h={CORE.h} color={THEME.borderGlow} strokeWidth={3} />
      <Box x={40} y={130} w={210} h={150} color={INSN.ld} strokeWidth={3} />
      <T x={145} y={176} size={40} weight={700} anchor="middle">LSU</T>
      <T x={145} y={232} size={32} weight={700} color={INSN.ld} mono anchor="middle">ld</T>

      <T x={MX} y={14} size={34} weight={700}>{zh ? "記憶體" : "Memory"}</T>
      <rect x={MX} y={CORE.y} width={MW} height={CORE.h} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2.5} />
      {ROWS.map((v, i) => (
        <g key={i}>
          {v === "…" && i !== 4 ? null : <rect x={MX} y={memY(i)} width={MW} height={MH} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />}
          <T x={MX + MW / 2} y={memY(i) + MH / 2 - (v === "…" ? 4 : 0)} size={32} weight={700} mono={v !== "…"} color={v === "…" && i !== 4 ? THEME.textMuted : THEME.textPrimary} anchor="middle">{v}</T>
        </g>
      ))}

      <Appear at={t.far}>
        <Arrow points={[[1040, 90], [CORE.w + 14, 90]]} width={4} />
        <Arrow points={[[1150, 90], [MX - 14, 90]]} width={4} />
        <T x={1095} y={90} size={34} weight={700} anchor="middle">{zh ? "遠" : "far"}</T>
      </Appear>

      {/* the small memory, first without its name */}
      <Appear at={t.small}>
        <Box x={410} y={76} w={260} h={254} color={HIT} strokeWidth={4} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={SLOT.x} y={SLOT.y + 3 + i * 58} width={SLOT.w} height={MH - 6} rx={6} fill="none" stroke={THEME.textMuted} strokeWidth={2} strokeDasharray="8 7" />
        ))}
      </Appear>
      <Appear at={t.small} until={t.name}>
        <T x={540} y={112} size={28} weight={700} anchor="middle">{zh ? "小而快" : "small and fast"}</T>
      </Appear>
      <Appear at={t.name + 0.35}>
        <T x={540} y={112} size={34} weight={700} color={HIT} anchor="middle">{zh ? "cache 快取" : "cache"}</T>
      </Appear>

      {/* inside: one cycle */}
      <Appear at={t.inside}>
        <g opacity={(1 - 0.8 * away) * (1 - box)}><Num x={SLOT.x} y={SLOT.y} w={SLOT.w} color={HIT} /></g>
      </Appear>
      <Appear at={t.one}>
        <g opacity={1 - 0.75 * away * (1 - back)}>
          <Arrow points={[[SLOT.x - 6 - 30 * box, SLOT.y + 28], [258, SLOT.y + 28]]} color={HIT} width={6} />
          <T x={332} y={SLOT.y - 6} size={28} weight={700} color={HIT} anchor="middle">{zh ? "1 週期" : "1 cycle"}</T>
        </g>
      </Appear>

      {/* outside: sixteen */}
      <Appear at={t.outside}>
        <Num x={MX} y={memY(1)} w={MW} color={MISS} />
        <Arrow points={[[90, 286], [90, BACK], [MX - 6, BACK]]} color={MISS} width={5} />
        <T x={1095} y={BACK + 26} size={24} color={MISS} anchor="middle">{zh ? "請求" : "request"}</T>
      </Appear>
      <Appear at={t.wait}>
        <Arrow points={[[MX - 6, OUT], [200, OUT], [200, 286]]} color={MISS} width={5} />
        <T x={1095} y={OUT - 38} size={44} weight={700} color={MISS} anchor="middle">{zh ? `${count} 週期` : `${count} cycle${count === 1 ? "" : "s"}`}</T>
      </Appear>
      <Appear at={t.model}>
        <T x={1095} y={214} size={28} weight={600} anchor="middle">{zh ? "簡化的記憶體模型，不是真實 DRAM" : "a simplified model, not a real DRAM"}</T>
      </Appear>
      <Appear at={t.other}>
        <T x={1095} y={252} size={28} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "換一種記憶體，數字就不同" : "a different memory, a different number"}</T>
      </Appear>
      {copied ? <Num x={MX + (SLOT.x - MX) * move} y={copyY} w={MW + (SLOT.w - MW) * move} color={HIT} /> : null}

      {/* the same two loads on one cycle axis */}
      <Appear at={t.inside}>
        <T x={0} y={498} size={26} color={THEME.textMuted}>{zh ? "週期" : "Cycle"}</T>
        {Array.from({ length: 17 }, (_, c) => (
          <T key={c} x={cx(c + 0.5)} y={498} size={26} color={THEME.textSecondary} mono anchor="middle">{String(c)}</T>
        ))}
        <Lines x={0} y={R1 + RH / 2} lines={zh ? ["資料在核心裡"] : ["data inside", "the core"]} size={26} anchor="start" />
      </Appear>
      <Appear at={t.send}>{cell(0, R1, sendWord, HIT)}</Appear>
      <Appear at={t.one}>{cell(1, R1, dataWord, HIT)}</Appear>
      <Appear at={t.outside}>
        <Lines x={0} y={R2 + RH / 2} lines={zh ? ["資料在外面的", "記憶體"] : ["data in external", "memory"]} size={26} anchor="start" />
        {cell(0, R2, sendWord, MISS)}
      </Appear>
      <Appear at={t.wait}>
        <rect x={cx(1) + 3} y={R2} width={Math.max(0, Math.min(count, 15) * P - 6)} height={RH} rx={10} fill={MISS} fillOpacity={0.08} stroke={MISS} strokeWidth={2.5} strokeDasharray="8 7" />
        {count >= 11 ? <T x={cx(8.5)} y={R2 + RH / 2} size={28} weight={600} color={MISS} anchor="middle">{zh ? "等記憶體" : "waiting for memory"}</T> : null}
      </Appear>
      <Appear at={t.wait + 2}>{cell(16, R2, dataWord, MISS)}</Appear>
      <Appear at={t.hit}>
        <Verdict x={308} y={R1 + RH / 2} hit />
      </Appear>
      <Appear at={t.miss}>
        <Verdict x={308} y={R2 + RH / 2} hit={false} />
      </Appear>
      <Source>{zh ? <>RTL 模擬；第 0 週期：D-cache 收到 <Code>ld</Code> 的請求</> : "RTL simulation; cycle 0: the D-cache takes the load's request"}</Source>
    </Stage>
  );
};
