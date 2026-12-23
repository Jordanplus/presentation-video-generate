import React from "react";
import { Appear, Arrow, cueAt, InsnCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { ClockWave, Lines } from "../ep01/ch06_s01";
import { SETUP, useRamp } from "./ch03_s01";

/** The time at each cell output of the path, from the flip-flop in the CSR file to the one in the scoreboard:
 *  scripts/evidence/ppa_d93e7f3/sta_core_tt_period_1364.txt, lines 42 to 130. The first value is the flip-flop itself. */
const CELLS = [
  38.1, 48.4, 56.6, 69.6, 77.4, 93.1, 101.8, 115.7, 129.4, 139.1, 156.0, 172.2, 187.9, 203.8, 213.8, 236.3, 250.0, 262.5, 271.1, 281.7, 293.1,
  309.8, 330.2, 339.8, 351.2, 362.1, 380.3, 401.4, 418.7, 431.5, 452.1, 472.1, 479.9, 496.8, 504.1, 510.9, 524.3, 533.3, 543.2, 552.1, 567.2,
  577.9, 591.9, 606.9, 618.1, 630.1, 646.5, 662.1, 680.0, 695.6, 710.0, 715.8, 727.3, 750.7, 772.3, 794.8, 811.5, 832.3, 852.5, 869.9, 893.4,
  904.3, 917.3, 939.6, 947.0, 956.7, 972.5, 983.7, 992.0, 1006.2, 1018.2, 1030.1, 1042.0, 1054.2, 1071.8, 1090.4, 1103.2, 1120.7, 1133.4,
  1145.3, 1157.3, 1165.0, 1176.2, 1189.6, 1199.6, 1216.5, 1237.1, 1252.6, 1267.6,
];
const END = 1267.6;
const PERIOD = 1364;
const X0 = 40;
const SCALE = 1260 / 1000;
const px = (ps: number) => X0 + ps * SCALE;
const SY = 236;
const SH = 150;
const GY = 412;
const GH = 46;
const WAVE = 560;

/** Scissors, pointing up, about 40 wide. */
export const Scissors: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" stroke={THEME.textPrimary} strokeWidth={5} strokeLinecap="round">
    <line x1={-11} y1={14} x2={13} y2={-30} />
    <line x1={11} y1={14} x2={-13} y2={-30} />
    <circle cx={-15} cy={23} r={10} />
    <circle cx={15} cy={23} r={10} />
  </g>
);

export const Ch03S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    load: at("就是一條 load", "It's a load"),
    csr: at("訊號從控制暫存器", "The signal starts"),
    mmu: at("負責位址轉換的 MMU", "goes through the MMU"),
    pmp: at("再由 PMP", "then the PMP"),
    alone: at("光是 PMP 檢查", "That check alone"),
    lsu: at("接著，load unit", "Next, the load unit"),
    issue: at("把結果交給 issue", "the result goes to"),
    sb: at("最後記進", "it's recorded"),
    ep2: at("第 2 集說過", "In Episode 2"),
    both: at("最後的檢查和交回結果", "the last of them and the return"),
    cycle: at("全部擠在同一個", "share a single cycle"),
    gates: at("一路要穿過 88", "through 88 gates"),
    cut: at("所以在這裡切一刀", "So cutting it"),
  };
  const big = useAppear(t.alone);
  const cycle = useAppear(t.cycle);
  const gates = useRamp(t.gates, t.gates + 1.6);
  const segments: Array<{ from: number; to: number; name: string; ps: number; t: number; role?: string }> = [
    { from: 0, to: 48.4, name: "CSR", ps: 48, t: t.csr },
    { from: 48.4, to: 203.8, name: "MMU", ps: 155, t: t.mmu, role: zh ? "位址轉換" : "translate" },
    { from: 203.8, to: 418.7, name: "PMP", ps: 215, t: t.pmp, role: zh ? "這個位址能不能讀" : "may it be read?" },
    { from: 418.7, to: 452.1, name: "", ps: 33, t: t.lsu },
    { from: 452.1, to: 577.9, name: "D-cache", ps: 126, t: t.lsu },
    { from: 577.9, to: 727.3, name: "load unit", ps: 149, t: t.lsu },
    { from: 727.3, to: 947.0, name: "issue", ps: 220, t: t.issue, role: zh ? "接到結果" : "gets the result" },
    { from: 947.0, to: END, name: "scoreboard", ps: 321, t: t.sb, role: zh ? "記下結果" : "records it" },
  ];

  return (
    <Stage scene={scene}>
      {/* what the path is for */}
      <T x={0} y={26} size={30} weight={700}>{zh ? "這條路徑" : "This path"}</T>
      <Appear at={t.load}>
        <Arrow points={[[zh ? 140 : 152, 26], [zh ? 200 : 212, 26]]} width={4} />
        <InsnCell x={zh ? 218 : 230} y={0} w={270} h={52} insn="ld" label="ld a5,0(a4)" size={30} />
        <T x={zh ? 508 : 520} y={26} size={30} weight={700}>{zh ? "把結果交回去" : "handing back its result"}</T>
      </Appear>

      {/* the path, to scale, between two flip-flops */}
      <rect x={px(0) - 16} y={SY - 14} width={14} height={SH + 28} rx={3} fill={THEME.cobalt} />
      <rect x={px(END) + 2} y={SY - 14} width={14} height={SH + 28} rx={3} fill={THEME.cobalt} />
      <rect x={px(0)} y={SY} width={px(END) - px(0)} height={SH} fill="#16213A" stroke={THEME.textMuted} strokeWidth={2} />
      <Appear at={-1} until={t.csr}>
        <T x={px(END / 2)} y={SY + SH / 2} size={44} weight={700} anchor="middle">1,267.6 ps</T>
      </Appear>
      {segments.map((s, i) => {
        const x = px(s.from);
        const w = px(s.to) - x;
        const pmp = s.name === "PMP";
        const c = pmp ? "#60A5FA" : THEME.cobalt;
        const m = x + w / 2;
        const swell = pmp ? big : 0;
        return (
          <Appear key={i} at={s.t}>
            <rect x={x + 2} y={SY + 2 - 12 * swell} width={w - 4} height={SH - 4 + 24 * swell} rx={6} fill={c} fillOpacity={pmp ? 0.3 : i % 2 ? 0.44 : 0.28} stroke={pmp ? THEME.textPrimary : THEME.textSecondary} strokeWidth={pmp ? 4 : 2} />
            {s.name ? <T x={m} y={SY + 48 - 6 * swell} size={s.name === "CSR" ? 24 : 30} weight={700} anchor="middle">{s.name}</T> : null}
            <T x={m} y={SY + 100 + 6 * swell} size={(w < 70 ? 24 : 28) + 14 * swell} weight={pmp ? 700 : 500} color={pmp ? THEME.textPrimary : THEME.textSecondary} anchor="middle">
              {s.ps}
              {w < 70 ? null : " ps"}
            </T>
            {s.role ? <Lines x={m} y={SY - 36} lines={[s.role]} size={26} color={THEME.textSecondary} /> : null}
          </Appear>
        );
      })}
      <Appear at={t.lsu}>
        <T x={px((418.7 + 727.3) / 2) - (zh ? 12 : 0)} y={SY - 36} size={26} weight={600} color={THEME.textSecondary} anchor="middle">
          {zh ? "load unit、D-cache 互相確認" : "confirm the access"}
        </T>
      </Appear>
      <Appear at={t.ep2}>
        <polyline points={`${px(48.4)},${SY - 66} ${px(48.4)},${SY - 80} ${px(418.7) - 6},${SY - 80} ${px(418.7) - 6},${SY - 66}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
        <T x={px(233)} y={SY - 108} size={28} weight={700} anchor="middle">{zh ? "第 2 集的檢查" : "checks from Episode 2"}</T>
      </Appear>
      <Appear at={t.both}>
        <polyline points={`${px(418.7) + 6},${SY - 66} ${px(418.7) + 6},${SY - 80} ${px(END)},${SY - 80} ${px(END)},${SY - 66}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
        <T x={px((418.7 + END) / 2)} y={SY - 108} size={28} weight={700} anchor="middle">{zh ? "交回結果" : "returning the result"}</T>
      </Appear>

      {/* its 88 gates, each as wide as its delay */}
      <Appear at={t.gates}>
        {CELLS.slice(1).map((c, i) =>
          i / 88 <= gates ? <rect key={i} x={px(CELLS[i]) + 1} y={GY} width={(c - CELLS[i]) * SCALE - 2} height={GH} rx={2} fill={THEME.cobalt} fillOpacity={0.55} stroke={THEME.textSecondary} strokeWidth={1.5} /> : null,
        )}
        <T x={px(38.1)} y={GY + GH + 30} size={30} weight={700}>
          {zh ? "88 個閘" : "88 gates"}
          <tspan dx={16} fontSize={26} fontWeight={500} fill={THEME.textSecondary}>{zh ? "寬度＝各自的延遲" : "each as wide as its delay"}</tspan>
        </T>
      </Appear>

      {/* all of it in one clock period */}
      <g opacity={0.45 + 0.55 * cycle}>
        <ClockWave edges={[px(0), px(PERIOD)]} y={WAVE} h={60} />
        <T x={px(PERIOD * 0.25)} y={WAVE + 34} size={30} weight={700} anchor="middle">{zh ? "同一個週期：1,364 ps" : "one cycle: 1,364 ps"}</T>
      </g>
      <Appear at={t.cycle}>
        <rect x={px(END) + 20} y={SY} width={px(PERIOD) - px(END) - 20} height={SH} fill={SETUP} fillOpacity={0.24} stroke={SETUP} strokeWidth={2} />
        <Lines x={(px(END) + 20 + px(PERIOD)) / 2} y={SY + SH / 2} lines={zh ? ["時脈", "誤差", "+ setup"] : ["clock", "margin", "+ setup"]} size={24} color={SETUP} />
        <line x1={px(PERIOD)} x2={px(PERIOD)} y1={SY - 14} y2={WAVE} stroke={THEME.textMuted} strokeWidth={2.5} strokeDasharray="4 7" />
      </Appear>

      {/* the obvious idea */}
      <Appear at={t.cut}>
        <line x1={px(727.3)} x2={px(727.3)} y1={SY - 60} y2={WAVE + 104} stroke={THEME.textPrimary} strokeWidth={5} strokeDasharray="14 9" />
        <Scissors x={px(727.3)} y={WAVE + 146} />
        <T x={px(727.3) + 48} y={WAVE + 148} size={34} weight={700}>{zh ? "在這裡加一級暫存器？" : "Add a register here?"}</T>
      </Appear>
      <Source>{zh ? "CVA6 核心，tt，pre-layout，STA 報告 period_1364.txt；照比例" : "CVA6 core, tt, pre-layout, STA report period_1364.txt; to scale"}</Source>
    </Stage>
  );
};
