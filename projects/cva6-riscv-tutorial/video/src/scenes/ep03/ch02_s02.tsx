import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { MISS } from "../ep02/ch01_s03";
import { Tile } from "../ep02/ch03_s01";

/* The two sides of a port; the next scene uses the same places. */
export const SIDE_W = 250;
export const MEM_X = 1808 - SIDE_W;
export const LANE = { x: SIDE_W + 14, w: MEM_X - SIDE_W - 28, h: 62 };
const ARROW = [LANE.x + 560, LANE.x + LANE.w - 16] as const;

/** A channel: its name, what it carries, and the direction. `on` brightens it. */
export const Lane: React.FC<{ y: number; name: string; what?: string; right: boolean; on?: number; h?: number; from?: number; color?: string }> = ({
  y, name, what, right, on = 1, h = LANE.h, from = ARROW[0], color = THEME.textPrimary,
}) => {
  const m = y + h / 2;
  const c = on > 0.5 ? color : THEME.textMuted;
  return (
    <g>
      <rect x={LANE.x} y={y} width={LANE.w} height={h} rx={10} fill={THEME.cobalt} fillOpacity={0.08 + 0.14 * on} stroke={on > 0.5 ? THEME.textSecondary : THEME.borderSubtle} strokeWidth={2.5} />
      <g opacity={on}>
        <T x={LANE.x + 22} y={m} size={34} weight={700} mono>{name}</T>
        {what ? <T x={LANE.x + 92} y={m} size={28} weight={600} color={THEME.textSecondary}>{what}</T> : null}
      </g>
      <Arrow points={right ? [[from, m], [ARROW[1], m]] : [[ARROW[1], m], [from, m]]} color={c} width={5} />
    </g>
  );
};

const RD = [38, 108];
const WR = [226, 296, 366];
const BOX_H = 428;

/* Reads in time: one after the other, and overlapping. Not to scale. */
const X0 = 330;
const P = 64;
const TH = 56;
const ROW = [492, 588, 652];
const LAT = 9; // from the address to its data, in units of the picture

export const Ch02S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    five: at("分給五個 channel", "across five channels"),
    group: at("是一組訊號", "is a group of signals"),
    vr: at("各有自己的 valid", "its own valid and ready"),
    read: at("讀取用兩個", "A read uses two"),
    ar: at("AR 送出", "AR sends"),
    r: at("R 把資料", "and R brings"),
    write: at("寫入用三個", "A write uses three"),
    aw: at("AW 送位址", "AW sends"),
    w: at("W 送資料", "W sends the data"),
    b: at("B 回報", "and B reports"),
    why: at("為什麼要拆開", "Why split them up"),
    sent: at("因為位址送出去", "Because the data"),
    late: at("資料要過一陣子", "takes a while to come"),
    split: at("拆開以後", "With separate channels"),
    next: at("下一個位址就可以", "the next address can go out"),
    eight: at("最多可以有 8 筆", "can have up to 8"),
  };
  const ramp = (from: number, len: number) => interpolate(sec, [from, from + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lanes = [
    { y: RD[0], name: "AR", what: zh ? "讀取的位址" : "read address", right: true, on: useAppear(t.ar) },
    { y: RD[1], name: "R", what: zh ? "讀回的資料" : "read data", right: false, on: useAppear(t.r) },
    { y: WR[0], name: "AW", what: zh ? "寫入的位址" : "write address", right: true, on: useAppear(t.aw) },
    { y: WR[1], name: "W", what: zh ? "寫入的資料" : "write data", right: true, on: useAppear(t.w) },
    { y: WR[2], name: "B", what: zh ? "寫入有沒有成功" : "write succeeded?", right: false, on: useAppear(t.b) },
  ];
  // The channels stand in the middle until the reads in time need the lower part.
  const down = 150 * (1 - ramp(t.why - 0.6, 0.8));
  /** An address or a data token on its way along a lane. */
  const token = (y: number, label: string, from: number, len: number, right: boolean) => {
    const p = ramp(from, len);
    if (p <= 0 || p >= 1) return null;
    const x = right ? ARROW[0] + (ARROW[1] - ARROW[0] - 80) * p : ARROW[1] - 80 - (ARROW[1] - ARROW[0] - 80) * p;
    return <Tile x={x} y={y + 7} w={80} h={LANE.h - 14} lines={[label]} color={MISS} size={28} strong />;
  };
  const cell = (c: number, row: number, label: string, strong = false) => (
    <Tile x={X0 + c * P + 3} y={ROW[row]} w={P - 6} h={TH} lines={[label]} color={MISS} size={26} strong={strong} />
  );
  const wait = (c: number, len: number) => (
    <Tile x={X0 + c * P + 3} y={ROW[0]} w={len * P - 6} h={TH} lines={[]} color={MISS} dashed />
  );
  const more = (i: number) => (i === 0 ? t.split + 0.35 : i < 3 ? t.next + (i - 1) * 0.5 : t.eight + (i - 3) * 0.15);

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
      <Box x={0} y={0} w={SIDE_W} h={BOX_H} color={THEME.cobalt} strokeWidth={3} />
      {["core", "complex"].map((l, i) => <T key={l} x={SIDE_W / 2} y={BOX_H / 2 - 21 + i * 42} size={34} weight={700} anchor="middle">{l}</T>)}
      <Box x={MEM_X} y={0} w={SIDE_W} h={BOX_H} color={THEME.textSecondary} strokeWidth={3} />
      <T x={MEM_X + SIDE_W / 2} y={BOX_H / 2} size={34} weight={700} anchor="middle">{zh ? "記憶體" : "memory"}</T>

      {lanes.map((l, i) => (
        <Appear key={l.name} at={Math.max(0.1, t.five - 0.8) + i * 0.25}>
          <Lane {...l} />
        </Appear>
      ))}
      {lanes.map((l, i) => (
        <Appear key={l.name} at={t.vr + i * 0.2}>
          {["valid", "ready"].map((s, k) => (
            <g key={s}>
              <rect x={LANE.x + 370 + k * 94} y={l.y + 13} width={86} height={36} rx={18} fill={THEME.bgDeep} stroke={THEME.textSecondary} strokeWidth={2} />
              <T x={LANE.x + 413 + k * 94} y={l.y + 31} size={22} weight={600} mono anchor="middle">{s}</T>
            </g>
          ))}
        </Appear>
      ))}
      <Appear at={t.read}><T x={LANE.x + 4} y={16} size={28} weight={700}>{zh ? "讀取：2 個 channel" : "read: 2 channels"}</T></Appear>
      <Appear at={t.write}><T x={LANE.x + 4} y={204} size={28} weight={700}>{zh ? "寫入：3 個 channel" : "write: 3 channels"}</T></Appear>

      {token(RD[0], "A1", t.sent, 1.2, true)}
      {token(RD[1], "D1", t.late + 1.2, 1.2, false)}
      {token(RD[0], "A1", more(0), 1.4, true)}
      {token(RD[0], "A2", more(1), 1.4, true)}
      {token(RD[0], "A3", more(2), 1.4, true)}
      {token(RD[1], "D1", more(2) + 1.4, 1.4, false)}

      </g>

      {/* the same reads in time */}
      <Appear at={t.why + 0.35}>
        <T x={0} y={ROW[0] + TH / 2} size={26} weight={700}>{zh ? "一筆做完才做下一筆" : "one read at a time"}</T>
        <T x={0} y={(ROW[1] + ROW[2] + TH) / 2} size={26} weight={700}>{zh ? "位址和資料分開走" : "separate channels"}</T>
        <T x={X0 - 14} y={ROW[1] + TH / 2} size={26} weight={700} mono anchor="end">AR</T>
        <T x={X0 - 14} y={ROW[2] + TH / 2} size={26} weight={700} mono anchor="end">R</T>
        {[0, 1, 2].map((r) => <line key={r} x1={r === 2 ? X0 + 8 * P + 10 : X0} x2={1808} y1={ROW[r] + TH / 2} y2={ROW[r] + TH / 2} stroke="rgba(148,163,184,0.22)" strokeWidth={2} />)}
        <T x={X0} y={ROW[0] - 24} size={24} color={THEME.textMuted}>{zh ? "時間 →" : "time →"}</T>
      </Appear>
      <Appear at={t.sent}>{cell(0, 0, "A1")}</Appear>
      <Appear at={t.late}>
        {wait(1, LAT - 1)}
        <T x={X0 + (1 + (LAT - 1) / 2) * P} y={ROW[0] + TH / 2} size={26} weight={600} color={MISS} anchor="middle">{zh ? "資料在路上" : "data on its way"}</T>
      </Appear>
      <Appear at={t.late + 1.2}>{cell(LAT, 0, "D1", true)}</Appear>
      <Appear at={t.late + 1.7}>
        {cell(LAT + 1, 0, "A2")}
        {wait(LAT + 2, LAT - 1)}
      </Appear>
      <Appear at={t.late + 2.2}>{cell(2 * LAT + 1, 0, "D2", true)}</Appear>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i}>
          <Appear at={more(i)}>{cell(i, 1, `A${i + 1}`)}</Appear>
          <Appear at={i < 3 ? more(2) + 0.6 + i * 0.4 : t.eight + 1.2 + (i - 3) * 0.15}>{cell(i + LAT, 2, `D${i + 1}`, true)}</Appear>
        </g>
      ))}
      <Appear at={t.eight + 0.8}>
        <polyline points={`${X0 + 4},${ROW[2] + 8} ${X0 + 4},${ROW[2] + 22} ${X0 + 8 * P - 4},${ROW[2] + 22} ${X0 + 8 * P - 4},${ROW[2] + 8}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
        <T x={X0 + 4 * P} y={ROW[2] + 48} size={30} weight={700} anchor="middle">{zh ? "同時在路上：最多 8 筆" : "in flight at once: up to 8"}</T>
      </Appear>
      <Appear at={t.why}>
        <Source>{zh ? "下半部是示意，長度不照比例。A：位址，D：資料" : "Lower half: illustration, not to scale. A: address, D: data"}</Source>
      </Appear>
    </Stage>
  );
};
