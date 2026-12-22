import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "../ep01/ch06_s01";
import { Mark } from "../ep01/ch04_s02";
import { useRamp } from "./ch03_s01";
import { Scissors } from "./ch03_s03";

/** A register stage in a path, as between the stages of episode 1; an added one is amber. */
export const Stagebar: React.FC<{ x: number; y: number; h: number; added?: boolean }> = ({ x, y, h, added = false }) => (
  <rect x={x - 8} y={y} width={16} height={h} rx={3} fill={added ? THEME.amber : THEME.cobalt} />
);

/* The path, twice: before and after. */
const L = 190;
const R = 1790;
const PRE = { x: 236, w: 190 };
const CONV = { x: 520, w: 900 };
const POST = { x: 1514, w: 230 };
const BH = 124;
const ROW = [98, 404]; // the circuit; its period stands above it
const SCALE = 0.8; // px per ps
const D0 = 566; // the long section inside the converter
const D1 = 1374;

/** A wrench, about 50 wide. */
const Wrench: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(45)`} fill="none" stroke={THEME.textPrimary} strokeWidth={5} strokeLinejoin="round">
    <path d="M-7,30 V-4 A17,17 0 0 1 -9,-32 V-18 H9 V-32 A17,17 0 0 1 7,-4 V30 Z" />
  </g>
);

export const Ch04S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    add: at("在這個電路的前後", "a register before and after"),
    result: at("結果，週期從", "The period went from"),
    slower: at("變成 1,983", "to 1,983"),
    worse: at("反而更慢", "It got slower"),
    hidden: at("最長的延遲藏在", "The longest delay"),
    long: at("那一段自己就", "that section alone"),
    moved: at("只是讓最慢的路徑", "just moved the start"),
    same: at("那一段一點都沒有", "Nothing in there"),
    tool: at("合成之後", "After synthesis"),
    stuck: at("這次也卡在", "but this time it got stuck"),
    middle: at("暫存器要加在長路徑", "So a register helps only"),
    report: at("先看報告", "Read the report first"),
  };
  const slower = useRamp(t.slower, t.slower + 1);
  const hidden = useAppear(t.hidden);
  const middle = useAppear(t.middle);

  const chain = (row: 0 | 1) => {
    const y = ROW[row];
    const m = y + BH / 2;
    const after = row === 1;
    const hot = hidden;
    return (
      <g>
        {[
          [L, PRE.x], [PRE.x + PRE.w, CONV.x], [CONV.x + CONV.w, POST.x], [POST.x + POST.w, R],
        ].map(([a, b]) => (
          <line key={a} x1={a} x2={b} y1={m} y2={m} stroke={THEME.textSecondary} strokeWidth={3} />
        ))}
        <Stagebar x={L} y={y} h={BH} />
        <Stagebar x={R} y={y} h={BH} />
        <Box x={PRE.x} y={y + 14} w={PRE.w} h={BH - 28} color={THEME.textMuted} fill="#16213A" />
        <Lines x={PRE.x + PRE.w / 2} y={m} lines={zh ? ["前面的", "電路"] : ["logic", "before"]} size={26} color={THEME.textSecondary} />
        <Box x={POST.x} y={y + 14} w={POST.w} h={BH - 28} color={THEME.textMuted} fill="#16213A" />
        <Lines x={POST.x + POST.w / 2} y={m} lines={zh ? ["後面的", "電路"] : ["logic", "after"]} size={26} color={THEME.textSecondary} />
        <rect x={CONV.x} y={y - 8} width={CONV.w} height={BH + 16} rx={12} fill={hot > 0 ? "#331722" : "#16213A"} stroke={THEME.red} strokeWidth={4} />
        <T x={CONV.x + 24} y={y + 20} size={28} weight={700}>{zh ? "寬度轉換電路" : "width converter"}</T>
        {hot > 0 ? (
          <g opacity={hot}>
            {/* the slowest path: before, it comes in from outside; after, it starts inside */}
            {after ? null : <line x1={CONV.x + 2} x2={D0} y1={m + 24} y2={m + 24} stroke={THEME.red} strokeWidth={6} />}
            {Array.from({ length: 14 }, (_, i) => {
              const w = (D1 - D0) / 14;
              return <rect key={i} x={D0 + i * w + 2} y={m + 6} width={w - 4} height={36} rx={5} fill={THEME.red} fillOpacity={0.4} stroke={THEME.red} strokeWidth={2} />;
            })}
          </g>
        ) : null}
      </g>
    );
  };
  const periodBar = (row: 0 | 1, ps: number, p: number, color: string) => {
    const y = ROW[row] - 98 - 6 * row;
    return (
      <g>
        <rect x={L} y={y} width={ps * SCALE * p} height={50} rx={6} fill={color} fillOpacity={0.24} stroke={color} strokeWidth={2.5} />
        {p > 0.4 ? <T x={L + 24} y={y + 26} size={32} weight={700}>{`${zh ? "週期" : "clock period"} ${ps.toLocaleString("en-US")} ps`}</T> : null}
      </g>
    );
  };

  return (
    <Stage scene={scene}>
      <T x={0} y={ROW[0] + 14} size={34} weight={700}>{zh ? "修改前" : "Before"}</T>
      {chain(0)}
      {periodBar(0, 1581, 1, THEME.cobalt)}

      <Appear at={t.add}>
        <T x={0} y={ROW[1] + 14} size={34} weight={700}>{zh ? "修改後" : "After"}</T>
        {chain(1)}
        <Stagebar x={(PRE.x + PRE.w + CONV.x) / 2} y={ROW[1] - 8} h={BH + 16} added />
        <Stagebar x={(CONV.x + CONV.w + POST.x) / 2} y={ROW[1] - 8} h={BH + 16} added />
        <T x={(PRE.x + PRE.w + CONV.x) / 2} y={ROW[1] - 34} size={26} weight={700} color={THEME.amber} anchor="middle">{zh ? "加暫存器" : "+ register"}</T>
        <T x={(CONV.x + CONV.w + POST.x) / 2} y={ROW[1] - 34} size={26} weight={700} color={THEME.amber} anchor="middle">{zh ? "加暫存器" : "+ register"}</T>
      </Appear>
      <Appear at={t.slower}>
        {periodBar(1, 1983, slower, THEME.red)}
        <Appear at={t.worse}>
          <T x={L + 1983 * SCALE - 60} y={ROW[1] - 78} size={32} weight={700} color={THEME.red} anchor="end">{zh ? "反而更慢" : "slower"}</T>
          <Mark x={L + 1983 * SCALE - 30} y={ROW[1] - 78} ok={false} scale={0.42} />
        </Appear>
      </Appear>

      {/* where the delay is */}
      <Appear at={t.long}>
        {/* measured with the registers in place, so only there */}
        <T x={D1} y={ROW[1] + 20} size={32} weight={700} color={THEME.red} anchor="end">{zh ? "這一段就超過 1,200 ps" : "over 1,200 ps on its own"}</T>
      </Appear>
      <Appear at={t.moved}>
        <circle cx={D0} cy={ROW[1] + BH / 2 + 24} r={11} fill={THEME.textPrimary} />
        <Appear at={t.moved} until={t.tool}>
          <Arrow points={[[D0, ROW[1] + BH + 70], [D0, ROW[1] + BH / 2 + 40]]} color={THEME.textPrimary} width={4} />
          <T x={D0 - 16} y={ROW[1] + BH + 56} size={28} weight={700} anchor="end">{zh ? "最慢的路徑改從這裡開始" : "the slowest path now starts here"}</T>
        </Appear>
      </Appear>
      <Appear at={t.same} until={t.tool}>
        {ROW.map((y) => (
          <polyline key={y} points={`${D0 + 14},${y + BH + 16} ${D0 + 14},${y + BH + 28} ${D1},${y + BH + 28} ${D1},${y + BH + 16}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
        ))}
        <T x={(D0 + D1) / 2} y={ROW[1] + BH + 56} size={28} weight={700} anchor="middle">{zh ? "一點都沒有變短" : "not any shorter"}</T>
      </Appear>

      {/* what the repair tool does */}
      <Appear at={t.tool + 0.35}>
        <Wrench x={222} y={ROW[1] + BH + 74} />
        <T x={266} y={ROW[1] + BH + 70} size={30} weight={700}>{zh ? "自動修時序：換上比較快的元件" : "timing repair: swap in faster cells"}</T>
        <Appear at={t.stuck}>
          <T x={266} y={ROW[1] + BH + 118} size={30} weight={700} color={THEME.red}>{zh ? "這次卡住，修不動" : "this time it got stuck"}</T>
          <Arrow points={[[zh ? 530 : 606, ROW[1] + BH + 118], [776, ROW[1] + BH + 118], [776, ROW[1] + BH + 12]]} color={THEME.red} width={4} />
        </Appear>
      </Appear>

      {/* where a register would help */}
      <Appear at={t.middle}>
        <line x1={(D0 + D1) / 2} x2={(D0 + D1) / 2} y1={ROW[1] - 26} y2={ROW[1] + BH + 32} stroke={THEME.textPrimary} strokeWidth={5} strokeDasharray="12 8" opacity={middle} />
        <Scissors x={(D0 + D1) / 2} y={ROW[1] + BH + 72} />
        <T x={(D0 + D1) / 2 + 44} y={ROW[1] + BH + 74} size={34} weight={700}>{zh ? "要切在長路徑的中間" : "the cut belongs in the middle"}</T>
      </Appear>
      <Appear at={t.report}>
        <T x={(D0 + D1) / 2 + 44} y={ROW[1] + BH + 130} size={30} weight={600} color={THEME.textSecondary}>{zh ? "先看報告：延遲花在哪裡？" : "read the report first: where is the delay?"}</T>
      </Appear>
      <Source>{zh ? "RTL：v1.0.0-rc3 加上實驗用的修改；tt，pre-layout。週期照比例，電路各段的長度是示意" : "RTL: v1.0.0-rc3 plus the experiment; tt, pre-layout. Periods to scale, the sections of the circuit are not"}</Source>
    </Stage>
  );
};
