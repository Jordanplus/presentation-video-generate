import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, CodeCard, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { OtherCell } from "../ep01/ch06_s01";
import { Padlock } from "./ch07_s01";

/* The critical path of ch03_s03: where each segment ends, in ps (period_1364.txt). */
const SEGMENTS: Array<{ to: number; name: string; ps: number }> = [
  { to: 48.4, name: "", ps: 48 },
  { to: 203.8, name: "MMU", ps: 155 },
  { to: 418.6, name: "PMP", ps: 215 },
  { to: 452.1, name: "", ps: 34 },
  { to: 577.9, name: "D-cache", ps: 126 },
  { to: 727.3, name: "load unit", ps: 149 },
  { to: 947.0, name: "issue", ps: 220 },
  { to: 1267.8, name: "scoreboard", ps: 321 },
];

/** The critical path in miniature, to scale; `pmp` (0 to 1) lifts the PMP segment. Also in ch08_s02, without names. */
export const PathBar: React.FC<{ x: number; y: number; w: number; h: number; pmp?: number; names?: boolean }> = ({ x, y, w, h, pmp = 0, names = true }) => {
  const k = w / 1267.8;
  return (
    <g>
      <rect x={x - 10} y={y - 6} width={10} height={h + 12} rx={3} fill={THEME.cobalt} />
      <rect x={x + w} y={y - 6} width={10} height={h + 12} rx={3} fill={THEME.cobalt} />
      {SEGMENTS.map((s, i) => {
        const a = i ? SEGMENTS[i - 1].to : 0;
        const x0 = x + a * k;
        const sw = (s.to - a) * k;
        const on = s.name === "PMP" ? pmp : 0;
        return (
          <g key={i}>
            <rect x={x0 + 1.5} y={y - 8 * on} width={sw - 3} height={h + 16 * on} rx={5} fill={on > 0.5 ? "#60A5FA" : THEME.cobalt} fillOpacity={i % 2 ? 0.44 : 0.28 + 0.06 * on} stroke={on > 0.5 ? THEME.textPrimary : THEME.textSecondary} strokeWidth={2 + 2 * on} />
            {names && s.name ? (
              <T x={x0 + sw / 2} y={y + h / 2 - 18 * on} size={24 + 2 * on} weight={700} anchor="middle" color={on > 0.5 ? THEME.textPrimary : THEME.textSecondary}>
                {s.name}
              </T>
            ) : null}
            {on ? (
              <g opacity={on}>
                <T x={x0 + sw / 2} y={y + h / 2 + 18} size={32} weight={700} anchor="middle">
                  {`${s.ps} ps`}
                </T>
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

const PW = 860;
const COL = { entry: 46, range: 100, L: 500, R: 620, W: 700, X: 780 };
const MX = 910;
const MW = 196;
const RULE = { x: 1170, w: 270 };
/* core/pmp/src/pmp.sv:61 */
const RTL = "if (priv_lvl_i == riscv::PRIV_LVL_M && !conf_i[i].locked) allow_o = 1'b1;";
const PART = "!conf_i[i].locked";
const ADV = 0.602;
const PATH = { x: 250, w: 1160, y: 608, h: 78 };
const OTP = { x: 1530, y: 590, w: W - 1530, h: 146 };

/* The two rules that the ROM leaves behind, and whom a locked rule binds. */
export const Ch07S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    lock: at("還要上鎖", "the ROM sets two locks"),
    pmp: at("用的是第 2 集", "using the PMP"),
    top: at("平常 M 模式", "M mode has the highest"),
    free: at("沒上鎖的 PMP", "so an unlocked PMP"),
    set: at("但 L 位元設成 1", "But once a rule's L bit"),
    obey: at("連 M 模式都要遵守", "even M mode has to obey"),
    until: at("而且到下次重置", "and it can't be changed"),
    rom: at("boot ROM 鎖了", "The ROM's own region"),
    rx: at("只能讀和執行", "can only be read"),
    otp: at("OTP 完全不能碰", "and the OTP can't"),
    load: at("之後誰想用", "From then on"),
    stop: at("擋下它的就是", "is that 215-picosecond"),
  };
  // Table and rules use the whole height until the load needs the bottom.
  const tall = 1 - interpolate(sec, [t.load - 0.3, t.load + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const stopped = useAppear(t.stop);
  const SH = 72 + 28 * tall;
  const BY = 136 + 40 * tall;
  const RH = 80 + 30 * tall;
  const RM = 56 + 34 * tall;
  const BH = 44 + 2 * RH + RM;
  const CODE = BY + BH + 22 + 10 * tall;
  const rowMid = (i: number) => BY + 44 + (i + 0.5) * RH;
  const lane = [BY + BH * 0.25, BY + BH * 0.75];
  const steps = [
    { x: 0, w: 500, label: zh ? "三項檢查" : "three checks" },
    { x: 570, w: 600, label: zh ? "上鎖" : "lock" },
    { x: 1240, w: W - 1240, label: zh ? "跳到程式" : "jump to the program" },
  ];
  const bit = (x: number, y: number, name: string, on: boolean, color: string = THEME.emerald) => (
    <g>
      <rect x={x - 29} y={y - 27} width={58} height={54} rx={8} fill={on ? color : "none"} fillOpacity={0.22} stroke={on ? color : THEME.textMuted} strokeWidth={2.5} />
      <T x={x} y={y} size={30} weight={700} mono color={on ? color : THEME.textMuted} anchor="middle">
        {name}
      </T>
    </g>
  );
  const row = (i: number, name: string, rule: string, r: boolean, w: boolean, x: boolean, bits: number) => (
    <>
      <T x={COL.range} y={rowMid(i) - 18} size={30} weight={700}>
        {name}
      </T>
      <Appear at={bits}>
        <T x={COL.range} y={rowMid(i) + 20} size={26} weight={600} color={THEME.textSecondary}>
          {rule}
        </T>
        {bit(COL.R, rowMid(i), r ? "R" : "–", r)}
        {bit(COL.W, rowMid(i), w ? "W" : "–", w)}
        {bit(COL.X, rowMid(i), x ? "X" : "–", x)}
      </Appear>
      {bit(COL.L, rowMid(i), "1", true, THEME.amber)}
      <Padlock x={COL.L - 70} y={rowMid(i) - 19} scale={1.2} />
    </>
  );
  const rule = (i: number, on: boolean) => {
    const c = on ? THEME.amber : THEME.textSecondary;
    return (
      <g>
        <Arrow points={[[MX + MW + 6, lane[i]], [RULE.x - 6, lane[i]]]} color={THEME.textPrimary} width={4} />
        <Box x={RULE.x} y={lane[i] - 44} w={RULE.w} h={88} color={c} strokeWidth={3} dashed={!on} />
        <T x={RULE.x + 26} y={lane[i]} size={36} weight={700} mono color={c}>
          {on ? "L = 1" : "L = 0"}
        </T>
        {on ? <Padlock x={RULE.x + 192} y={lane[i] - 24} scale={1.55} /> : null}
      </g>
    );
  };

  return (
    <Stage scene={scene}>
      {/* where this step stands in the boot */}
      {steps.map((s, i) => (
        <g key={i}>
          <Box x={s.x} y={0} w={s.w} h={SH} color={i === 0 ? THEME.emerald : THEME.textMuted} strokeWidth={i === 0 ? 3 : 2} fill={i === 0 ? THEME.emeraldBg : THEME.bgCardSolid} />
          {i === 1 ? (
            <Appear at={t.lock}>
              <Box x={s.x} y={0} w={s.w} h={SH} color={THEME.amber} fill="#2A1D0C" strokeWidth={4} />
              <Padlock x={s.x + 380} y={SH / 2 - 24} scale={1.55} />
            </Appear>
          ) : null}
          <T x={s.x + s.w / 2 - (i === 0 ? 24 : 0)} y={SH / 2} size={32} weight={700} color={i === 2 ? THEME.textSecondary : THEME.textPrimary} anchor="middle">
            {s.label}
          </T>
          {i === 0 ? <Mark x={s.w - 110} y={SH / 2} ok scale={0.55} /> : null}
          {i < 2 ? <Arrow points={[[s.x + s.w + 6, SH / 2], [steps[i + 1].x - 6, SH / 2]]} width={4} /> : null}
        </g>
      ))}

      {/* the PMP and its two locked rules */}
      <T x={0} y={BY - 24} size={32} weight={700}>
        PMP
      </T>
      <Appear at={t.pmp}>
        <T x={84} y={BY - 23} size={26} color={THEME.textSecondary}>
          {zh ? "第 2 集：這個位址能不能讀、寫、執行" : "Episode 2: may this address be read, written, executed?"}
        </T>
        <Box x={0} y={BY} w={PW} h={BH} color={THEME.cobalt} strokeWidth={4} />
      </Appear>
      <Appear at={-1} until={t.pmp}>
        <Box x={0} y={BY} w={PW} h={BH} color={THEME.cobalt} strokeWidth={2} />
      </Appear>
      {([["entry", zh ? "編號" : "entry", "middle"], ["range", zh ? "位址範圍" : "address range", "start"], ["L", "L", "middle"], ["R", zh ? "讀" : "read", "middle"], ["W", zh ? "寫" : "write", "middle"], ["X", zh ? "執行" : "exec", "middle"]] as const).map(([c, label, a]) => (
        <T key={c} x={COL[c]} y={BY + 24} size={24} color={THEME.textMuted} anchor={a}>
          {label}
        </T>
      ))}
      {[0, 1].map((i) => (
        <g key={i}>
          <line x1={0} x2={PW} y1={BY + 44 + i * RH} y2={BY + 44 + i * RH} stroke={THEME.borderSubtle} strokeWidth={2} />
          <T x={COL.entry} y={rowMid(i)} size={30} weight={700} mono anchor="middle">
            {String(i)}
          </T>
          <Appear at={-1} until={[t.rom, t.otp][i]}>
            <T x={COL.range} y={rowMid(i)} size={26} color={THEME.textMuted}>
              {zh ? "還沒有規則" : "no rule yet"}
            </T>
          </Appear>
        </g>
      ))}
      <line x1={0} x2={PW} y1={BY + 44 + 2 * RH} y2={BY + 44 + 2 * RH} stroke={THEME.borderSubtle} strokeWidth={2} />
      <T x={COL.entry} y={BY + BH - RM / 2} size={26} weight={700} mono color={THEME.textMuted} anchor="middle">
        {zh ? "2～7" : "2–7"}
      </T>
      <T x={COL.range} y={BY + BH - RM / 2} size={26} color={THEME.textMuted}>
        {zh ? "留給程式自己設定" : "left for the program to set"}
      </T>
      <Appear at={t.rom}>{row(0, "boot ROM", zh ? "只能讀和執行" : "read and execute only", true, false, true, t.rx)}</Appear>
      <Appear at={t.otp}>{row(1, "OTP", zh ? "完全不能碰" : "no access at all", false, false, false, t.otp + 0.4)}</Appear>

      {/* M mode meets an unlocked and a locked rule */}
      <Box x={MX} y={BY} w={MW} h={BH} color={THEME.textMuted} strokeWidth={2} />
      <Appear at={t.top}>
        <Box x={MX} y={BY} w={MW} h={BH} color={THEME.textPrimary} strokeWidth={4} />
        <T x={MX + MW / 2} y={BY + BH / 2 + 42} size={zh ? 25 : 22} color={THEME.textSecondary} anchor="middle">
          {zh ? "權限最高" : "highest privilege"}
        </T>
      </Appear>
      <T x={MX + MW / 2} y={BY + BH / 2 - 8} size={40} weight={700} anchor="middle">
        {zh ? "M 模式" : "M mode"}
      </T>
      <Appear at={t.free}>
        {rule(0, false)}
        <Arrow points={[[RULE.x + RULE.w + 6, lane[0]], [RULE.x + RULE.w + 70, lane[0]]]} color={THEME.emerald} width={4} />
        <T x={RULE.x + RULE.w + 86} y={lane[0]} size={32} weight={700} color={THEME.emerald}>
          {zh ? "直接通過" : "goes through"}
        </T>
      </Appear>
      <Appear at={t.set}>{rule(1, true)}</Appear>
      <Appear at={t.obey}>
        <Arrow points={[[RULE.x + RULE.w + 6, lane[1]], [RULE.x + RULE.w + 70, lane[1]]]} color={THEME.amber} width={4} />
        <T x={RULE.x + RULE.w + 86} y={lane[1] - 20} size={32} weight={700} color={THEME.amber}>
          {zh ? "也要遵守" : "has to obey"}
        </T>
      </Appear>
      <Appear at={t.until}>
        <T x={RULE.x + RULE.w + 86} y={lane[1] + 24} size={26} weight={600} color={THEME.textSecondary}>
          {zh ? "重置之前改不了" : "fixed until reset"}
        </T>
      </Appear>

      {/* the line of RTL that makes the difference */}
      <Appear at={t.free + 0.6}>
        <CodeCard x={0} y={CODE} w={W} title="pmp.sv" lines={[RTL]} size={28} />
        <rect x={24 + (RTL.indexOf(PART) - 0.25) * 28 * ADV} y={CODE + 66} width={(PART.length + 0.5) * 28 * ADV} height={40} rx={6} fill={THEME.cobalt} fillOpacity={0.45} />
        <T x={24} y={CODE + 64 + 21.7} size={28} mono>
          {RTL}
        </T>
        <T x={W - 24} y={CODE + 28} size={24} weight={600} color={THEME.textSecondary} anchor="end">
          {zh ? "M 模式，而且沒上鎖：放行" : "M mode and not locked: allow"}
        </T>
      </Appear>

      {/* a load from the OTP afterwards */}
      <Appear at={t.load + 0.35}>
        <OtherCell x={0} y={PATH.y + 4} w={180} h={70} label="load" size={34} color={THEME.textPrimary} />
        <T x={90} y={PATH.y + 104} size={26} weight={600} color={THEME.textSecondary} anchor="middle">
          {zh ? "想讀 OTP" : "from the OTP"}
        </T>
        <Arrow points={[[186, PATH.y + PATH.h / 2], [PATH.x - 16, PATH.y + PATH.h / 2]]} color={THEME.textPrimary} width={4} />
        <PathBar {...PATH} pmp={stopped} />
        <Box {...OTP} color={THEME.amber} strokeWidth={3} />
        <T x={OTP.x + 110} y={OTP.y + OTP.h / 2} size={40} weight={700} anchor="middle">
          OTP
        </T>
        <Padlock x={OTP.x + 186} y={OTP.y + OTP.h / 2 - 28} scale={1.8} />
      </Appear>
      <Appear at={t.stop}>
        <Arrow points={[[PATH.x + 311 * (PATH.w / 1267.8), PATH.y + PATH.h + 10], [PATH.x + 311 * (PATH.w / 1267.8), 722], [OTP.x - 6, 722]]} color={THEME.red} width={4} dashed />
        <Mark x={960} y={722} ok={false} scale={0.75} />
      </Appear>
      <Appear at={t.load + 0.35}>
        <Source>{zh ? "長條：核心的關鍵路徑（tt，pre-layout），照比例" : "Bar: the core's critical path (tt, pre-layout), to scale"}</Source>
      </Appear>
    </Stage>
  );
};
