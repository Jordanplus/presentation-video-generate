import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { MISSED, REACHED } from "./ch05_s01";

/* The two gauges, 0 to 100 %. */
const GX = 210;
const GW = 1240;
const GH = 54;

/** A coverage bar from 0 to 100 %, `value` of it filled. Also in ch05_s04. */
export const Gauge: React.FC<{ x: number; y: number; w: number; h: number; value: number }> = ({ x, y, w, h, value }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={8} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2} />
    <rect x={x + 3} y={y + 3} width={Math.max(0, ((w - 6) * value) / 100)} height={h - 6} rx={6} fill={REACHED} fillOpacity={0.5} />
  </g>
);

/* The points of line coverage, to scale: 16,699 over the whole width. */
const TOTAL = 16699;
const BAR = { y: 498, h: 62 };
const px = (points: number) => (points / TOTAL) * W;
const PARTS = [
  { n: 2720, color: THEME.textMuted },
  { n: 2240, color: THEME.textMuted },
  { n: 420, color: THEME.textMuted },
  { n: 1129, color: THEME.textPrimary },
];
const COUNTED = 10190;
const partX = (i: number) => px(COUNTED + PARTS.slice(0, i).reduce((s, p) => s + p.n, 0));

export const Ch05S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    line: at("line 97.1%", "Line coverage is"),
    lineTarget: at("超過專案訂的門檻", "above the project's target"),
    toggle: at("toggle coverage 是", "Toggle coverage is"),
    toggleTarget: at("沒有達到 85%", "short of its target"),
    full: at("line 本來是 100%", "used to be 100"),
    added: at("後來加了新電路", "Then new circuits"),
    drop: at("數字就掉下來", "the number dropped"),
    again: at("所以設計一改", "So whenever the design"),
    denominator: at("分母不是直接拿", "look at the denominator"),
    never: at("不可能執行到", "can never run"),
    counted: at("就要排除", "so it is excluded"),
    waiver: at("人工排除的每一項", "Each item that a person"),
    reason: at("都要寫明理由", "a written reason"),
    evidence: at("和證據", "and evidence"),
  };
  const fill = (from: number, to: number) => interpolate(sec, [from, from + 1], [0, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cut = useAppear(t.never);
  // The gauges fill the canvas until the first lesson needs the room.
  const big = 1 - useAppear(t.full - 0.4);
  const gh = GH + 50 * big;
  const gauges = [
    { y: 36 + 150 * big, name: "line", v: 97.1, target: 95, at: t.line, judged: t.lineTarget, met: true },
    { y: 140 + 280 * big, name: "toggle", v: 82.22, target: 85, at: t.toggle, judged: t.toggleTarget, met: false },
  ];
  const DY = 252;
  const S = 108; // the design as a block, 6 S wide
  const piece = 0.029 * 620;

  return (
    <Stage scene={scene}>
      {gauges.map((g) => (
        <g key={g.name}>
          <T x={0} y={g.y + gh / 2} size={42 + 10 * big} weight={700}>{g.name}</T>
          <Gauge x={GX} y={g.y} w={GW} h={gh} value={fill(g.at, g.v)} />
          <Appear at={g.at + 0.6}>
            <T x={GX + GW + 34} y={g.y + gh / 2} size={48 + 2 * big} weight={700} color={REACHED}>{`${g.v}%`}</T>
          </Appear>
          <Appear at={g.judged}>
            <line x1={GX + (GW * g.target) / 100} x2={GX + (GW * g.target) / 100} y1={g.y - 6} y2={g.y + gh + 6} stroke={THEME.textPrimary} strokeWidth={5} />
            <T x={GX + (GW * g.target) / 100} y={g.y - 22} size={26} weight={700} anchor="middle">{zh ? `門檻 ${g.target}%` : `target ${g.target}%`}</T>
            {g.met ? <Mark x={GX + GW + 300} y={g.y + gh / 2} ok scale={0.8} /> : (
              <polyline transform={`translate(${GX + GW + 300} ${g.y + gh / 2}) scale(0.8)`} points="-25,-25 25,25 0,0 25,-25 -25,25" fill="none" stroke={MISSED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            )}
          </Appear>
        </g>
      ))}

      {/* the design grew, the tests did not */}
      <Appear at={t.full}>
        <T x={0} y={DY + S / 2} size={36} weight={700}>line</T>
        <rect x={GX} y={DY} width={620} height={S} rx={10} fill={REACHED} fillOpacity={0.24} stroke={REACHED} strokeWidth={3} />
        <T x={GX + 310} y={DY + 36} size={44} weight={700} color={REACHED} anchor="middle">100%</T>
        <T x={GX + 310} y={DY + 80} size={26} color={THEME.textSecondary} anchor="middle">{zh ? "12 月 9 日的設計，全部走過" : "the design of Dec 9: all reached"}</T>
      </Appear>
      <Appear at={t.added}>
        <Arrow points={[[GX + 640, DY + S / 2], [GX + 726, DY + S / 2]]} width={4} color={THEME.textPrimary} />
        <rect x={GX + 746} y={DY} width={620} height={S} rx={10} fill={REACHED} fillOpacity={0.24} stroke={REACHED} strokeWidth={3} />
        <rect x={GX + 1370} y={DY} width={piece} height={S} rx={4} fill={MISSED} fillOpacity={0.35} stroke={MISSED} strokeWidth={3} />
        <Lines x={GX + 1406} y={DY + S / 2} lines={zh ? ["新電路：", "測試沒補齊"] : ["new circuits,", "tests missing"]} size={26} weight={700} color={MISSED} anchor="start" />
      </Appear>
      <Appear at={t.drop}>
        <T x={GX + 746 + 310} y={DY + 36} size={44} weight={700} color={REACHED} anchor="middle">97.1%</T>
        <T x={GX + 746 + 310} y={DY + 80} size={26} color={THEME.textSecondary} anchor="middle">{zh ? "12 月 14 日的設計" : "the design of Dec 14"}</T>
      </Appear>
      <Appear at={t.again}>
        <T x={GX + 683} y={DY + S + 34} size={30} weight={700} anchor="middle">{zh ? "設計一改，就要重新量" : "design changed: measure again"}</T>
      </Appear>

      {/* the denominator */}
      <Appear at={t.denominator}>
        <T x={0} y={BAR.y - 32} size={30} weight={700}>
          {zh ? "line 的分母" : "The denominator of line coverage"}
          <tspan dx={18} fontSize={26} fontWeight={500} fill={THEME.textSecondary}>{zh ? "模擬器在程式碼裡登記了 16,699 個點" : "the simulator registers 16,699 points in the code"}</tspan>
        </T>
        <rect x={0} y={BAR.y} width={px(COUNTED) - 4} height={BAR.h} rx={8} fill={REACHED} fillOpacity={0.24} stroke={REACHED} strokeWidth={3} />
        {PARTS.map((p, i) => (
          <g key={p.n}>
            <rect x={partX(i)} y={BAR.y} width={px(p.n) - 4} height={BAR.h} rx={6} fill={REACHED} fillOpacity={0.24 * (1 - cut)} stroke={REACHED} strokeOpacity={1 - cut} strokeWidth={3} />
            <rect x={partX(i)} y={BAR.y} width={px(p.n) - 4} height={BAR.h} rx={6} fill="url(#empty-slot)" stroke={THEME.textMuted} strokeWidth={2.5} opacity={cut} />
          </g>
        ))}
      </Appear>
      <Appear at={t.never}>
        {PARTS.map((p, i) => (
          <T key={p.n} x={partX(i) + px(p.n) / 2 - 2} y={BAR.y + BAR.h + 24} size={24} weight={600} color={THEME.textSecondary} anchor="middle">{p.n.toLocaleString("en-US")}</T>
        ))}
        <polyline points={`${partX(0)},${BAR.y - 6} ${partX(0)},${BAR.y - 14} ${W - 4},${BAR.y - 14} ${W - 4},${BAR.y - 6}`} fill="none" stroke={THEME.textSecondary} strokeWidth={3} />
        <T x={(partX(0) + W) / 2} y={BAR.y - 36} size={28} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "排除" : "excluded"}</T>
      </Appear>
      <Appear at={t.counted}>
        <rect x={0} y={BAR.y} width={px(9894)} height={BAR.h} rx={8} fill={REACHED} fillOpacity={0.35} />
        <T x={px(COUNTED) / 2} y={BAR.y + BAR.h / 2} size={30} weight={700} anchor="middle">{zh ? "走過 9,894 ÷ 計入 10,190 = 97.1%" : "reached 9,894 ÷ counted 10,190 = 97.1%"}</T>
      </Appear>

      <Appear at={t.waiver}>
        <rect x={partX(3)} y={BAR.y} width={px(1129) - 4} height={BAR.h} rx={6} fill="none" stroke={THEME.textPrimary} strokeWidth={5} />
        <Arrow points={[[partX(3) + px(1129) / 2 - 2, 650], [partX(3) + px(1129) / 2 - 2, BAR.y + BAR.h + 46]]} color={THEME.textPrimary} width={4} />
        <Box x={0} y={618} w={W - 160} h={112} color={THEME.textPrimary} strokeWidth={3} />
        <T x={28} y={654} size={36} weight={700}>waiver</T>
        <T x={28} y={698} size={24} color={THEME.textSecondary}>{zh ? "其中一項" : "one of them"}</T>
        <line x1={W - 160} x2={partX(3) + px(1129) / 2 - 2} y1={650} y2={650} stroke={THEME.textPrimary} strokeWidth={4} />
      </Appear>
      <Appear at={t.reason}>
        <T x={210} y={654} size={26}>
          <tspan fontWeight={700} fill={THEME.emerald}>{zh ? "理由" : "reason"}</tspan>
          <tspan dx={18}>{zh ? "write-back 的程式碼走不到：這個設計的 cache 只用 write-through" : "write-back code never runs: this design's cache is write-through only"}</tspan>
        </T>
      </Appear>
      <Appear at={t.evidence}>
        <T x={210} y={698} size={26}>
          <tspan fontWeight={700} fill={THEME.emerald}>{zh ? "證據" : "evidence"}</tspan>
          <tspan dx={18} fontFamily={THEME.fontMono} fontSize={22}>cv64a60ax_nofd_config_pkg.sv:121  DCacheType: config_pkg::HPDCACHE_WT,</tspan>
        </T>
      </Appear>
      <Source>{zh ? "2026-12-14 量測；配置 cv64a60ax_nofd。長條依比例" : "Measured on 2026-12-14; configuration cv64a60ax_nofd. Bars to scale"}</Source>
    </Stage>
  );
};
