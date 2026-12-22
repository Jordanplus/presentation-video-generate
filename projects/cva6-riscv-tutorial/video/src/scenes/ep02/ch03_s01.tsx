import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, cueAt, Source, Span, Stage, T, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { HIT, MISS } from "./ch01_s03";

/* The load and its hits in cyan, everything a miss causes in amber. */
export { HIT, MISS };

/* The cycle axis of the miss, also drawn in ch08_s02. */
const X0 = 176;
export const CELL = (W - X0) / 17;
export const cx = (cycle: number) => X0 + cycle * CELL;
export const mid = (cycle: number) => cx(cycle) + CELL / 2;

export const CycleAxis: React.FC<{ y: number; label: string; now?: number }> = ({ y, label, now }) => (
  <g>
    <T x={0} y={y} size={26} color={THEME.textMuted}>{label}</T>
    {Array.from({ length: 17 }, (_, c) => (
      <T key={c} x={mid(c)} y={y} size={28} weight={c === now ? 700 : 500} color={c === now ? THEME.textPrimary : THEME.textSecondary} mono anchor="middle">{c}</T>
    ))}
  </g>
);

/** What happens in one cycle, or in a span of cycles. */
export const Tile: React.FC<{ x: number; y: number; w: number; h: number; lines: string[]; color: string; size?: number; dashed?: boolean; strong?: boolean }> = ({
  x, y, w, h, lines, color, size = 24, dashed = false, strong = false,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={8} fill={THEME.bgCardSolid} />
    <rect x={x} y={y} width={w} height={h} rx={8} fill={color} fillOpacity={dashed ? 0.07 : strong ? 0.4 : 0.2} stroke={color} strokeWidth={strong ? 4 : 2.5} strokeDasharray={dashed ? "8 7" : undefined} />
    {lines.map((l, i) => (
      <T key={i} x={x + w / 2} y={y + h / 2 + (i - (lines.length - 1) / 2) * size * 1.25} size={size} weight={700} color={strong ? THEME.textPrimary : color} anchor="middle">{l}</T>
    ))}
  </g>
);

const LH = 74;
const HIT_Y = 44;
const LOAD_Y = 236;
const CACHE_Y = 336;
const MEM_Y = 590;

export const Ch03S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    print: at("以下是 RTL 模擬", "These are times printed"),
    zero: at("ld 把請求送進", "cycle zero is when"),
    hit: at("如果是 hit", "On a hit"),
    hitData: at("就拿到資料", "the data is there"),
    miss: at("這次是 miss", "This one is a miss"),
    c1: at("比對 tag", "In cycle 1, the tags"),
    c3: at("第 3 週期", "In cycle 3"),
    c6: at("第 6 週期", "In cycle 6"),
    c7: at("第 7 到第 10 週期", "From cycle 7"),
    c14: at("第 14 週期", "In cycle 14"),
    c16: at("第 16 週期", "In cycle 16"),
    diff: at("剛好是 15", "is exactly 15"),
    answer: at("這就是答案", "There is the answer"),
  };
  // The cycle the narration is at.
  const beat = Math.min(0.9, (t.c14 - t.c7 - 1.2) / 4);
  const steps: Array<[number, number]> = [
    [t.zero, 0], [t.hitData, 1], [t.miss, 0], [t.c1, 1], [t.c3, 3], [t.c6, 6],
    [t.c7, 7], [t.c7 + beat, 8], [t.c7 + 2 * beat, 9], [t.c7 + 3 * beat, 10], [t.c14, 14], [t.c16, 16],
  ];
  const now = steps.filter(([s]) => s <= sec).pop()?.[1];
  const ramp = (from: number, to: number) => interpolate(sec, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const waited = interpolate(sec, [t.c1, t.c3, t.c6, t.c7, t.c14, t.c16], [2, 4, 7, 8, 15, 16], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const out = ramp(t.c3 + 0.5, t.c6);
  const cell = (c: number, y: number, lines: string[], color: string, strong = false) => (
    <Tile x={cx(c) + 3} y={y} w={CELL - 6} h={LH} lines={lines} color={color} size={lines[0] === "request" || lines.length > 1 ? 22 : 24} strong={strong} />
  );
  const request = zh ? "請求" : "request";
  const data = zh ? "資料" : "data";
  const lanes: Array<[number, string]> = [
    [LOAD_Y, "load unit"], [CACHE_Y, "D-cache"], [463, zh ? "匯流排" : "bus"], [MEM_Y, zh ? "記憶體" : "memory"],
  ];

  return (
    <Stage scene={scene}>
      {now === undefined ? null : <rect x={cx(now)} y={0} width={CELL} height={MEM_Y + LH + 6} fill={THEME.cobalt} fillOpacity={0.24} />}
      <Appear at={t.print}><CycleAxis y={18} label={zh ? "週期" : "Cycle"} now={now} /></Appear>
      <T x={0} y={HIT_Y + 22} size={30} weight={700} color={HIT}>hit</T>
      <T x={0} y={HIT_Y + 56} size={22} color={THEME.textMuted}>{zh ? "第 8 個數字" : "number 8"}</T>
      <T x={0} y={194} size={30} weight={700} color={MISS}>miss</T>
      <T x={78} y={196} size={22} color={THEME.textMuted}>{zh ? "第 9 個" : "number 9"}</T>
      <line x1={cx(0)} x2={W} y1={HIT_Y + LH / 2} y2={HIT_Y + LH / 2} stroke="rgba(148,163,184,0.22)" strokeWidth={2} />
      {lanes.map(([y, name]) => (
        <g key={name}>
          <T x={0} y={y + LH / 2} size={26} weight={600} color={THEME.textSecondary}>{name}</T>
          {y === 463 ? null : <line x1={cx(0)} x2={W} y1={y + LH / 2} y2={y + LH / 2} stroke="rgba(148,163,184,0.22)" strokeWidth={2} />}
        </g>
      ))}
      {/* the bus: the way between the D-cache and memory */}
      <rect x={cx(0)} y={444} width={W - cx(0)} height={112} rx={10} fill={THEME.cobalt} fillOpacity={0.1} stroke={THEME.borderSubtle} strokeWidth={2} />

      <Appear at={t.zero}>
        {cell(0, HIT_Y, [request], HIT)}
        {cell(0, LOAD_Y, [request], HIT)}
      </Appear>
      <Appear at={t.hitData}>{cell(1, HIT_Y, [data], HIT, true)}</Appear>

      {/* the load waits all the while */}
      <Appear at={t.c1}>
        <Tile x={cx(1) + 3} y={LOAD_Y} w={(waited - 1) * CELL - 6} h={LH} lines={[]} color={HIT} dashed />
        <T x={cx(1) + 26} y={LOAD_Y + LH / 2} size={26} weight={700} color={HIT}>{zh ? "等資料" : "waits"}</T>
        {cell(1, CACHE_Y, zh ? ["tag", "不符"] : ["no tag", "match"], MISS)}
      </Appear>
      <Appear at={t.c3}>{cell(3, CACHE_Y, zh ? ["送出", "請求"] : ["read", "request"], MISS)}</Appear>
      {out > 0.12 ? (
        <Arrow points={[[mid(3), CACHE_Y + LH + 4], [mid(3) + (mid(6) - mid(3)) * out, CACHE_Y + LH + 4 + (MEM_Y - CACHE_Y - LH - 10) * out]]} color={MISS} width={4} />
      ) : null}
      <Appear at={t.c6}>{cell(6, MEM_Y, zh ? ["請求", "到達"] : ["request", "arrives"], MISS)}</Appear>
      {[0, 1, 2, 3].map((i) => {
        const back = ramp(t.c7 + i * beat + 0.3, t.c14 - (3 - i) * 0.5);
        return (
          <g key={i}>
            {back > 0.12 ? (
              <Arrow points={[[mid(7 + i), MEM_Y - 4], [mid(7 + i) + 4 * CELL * back, MEM_Y - 4 - (MEM_Y - CACHE_Y - LH - 10) * back]]} color={MISS} width={4} />
            ) : null}
            <Appear at={t.c7 + i * beat}>{cell(7 + i, MEM_Y, ["16 B"], MISS)}</Appear>
            <Appear at={t.c14 - (3 - i) * 0.5}>{cell(11 + i, CACHE_Y, ["16 B"], MISS, i === 3)}</Appear>
          </g>
        );
      })}
      <Appear at={t.c7 + 3 * beat}>
        <Span x1={cx(7) + 4} x2={cx(11) - 4} y={MEM_Y + LH + 6} label={zh ? "4 次，共 64 byte" : "4 pieces, 64 bytes"} color={MISS} />
      </Appear>
      <Appear at={t.c16}>{cell(16, LOAD_Y, [data], HIT, true)}</Appear>

      {/* from the data of the hit to the data of the miss */}
      <Appear at={t.diff}>
        <polyline points={`${mid(1)},${HIT_Y + LH + 4} ${mid(1)},140 ${mid(16)},140 ${mid(16)},${LOAD_Y - 4}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
      </Appear>
      <Appear at={t.diff} until={t.answer}>
        <T x={mid(8.5)} y={178} size={36} weight={700} anchor="middle">16 − 1 = 15</T>
      </Appear>
      <Appear at={t.answer + 0.35}>
        <T x={mid(8.5)} y={178} size={36} weight={700} anchor="middle">
          {zh ? "多 15 個週期：從記憶體搬一條 line 進來" : "15 extra cycles: bringing in one line from memory"}
        </T>
      </Appear>
      <Appear at={t.print}>
        <Source>{zh ? "RTL 模擬，第一遍；簡化的記憶體模型" : "RTL simulation, first pass; simplified memory model"}</Source>
      </Appear>
    </Stage>
  );
};
