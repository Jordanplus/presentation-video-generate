import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { ClockWave } from "../ep01/ch06_s01";

/* The two sides and the wires between them. */
const SIDE = 330;
const RX = 1808 - SIDE;
const MID = 904;
const wireY = [66, 122, 178];

/* The waveform: five cycles, each from one rising edge to the next. */
const X0 = 250;
const CW = 306;
const edge = (i: number) => X0 + i * CW;
const HI = 56;
const VALID = 360;
const DATA = 462;
const READY = 564;
const GO = THEME.amber; // the handshake

/** A signal that is 1 in the cycles from `rise` to `fall` (exclusive), drawn up to `to` cycles. */
const Wave: React.FC<{ y: number; rise: number; fall: number; to: number }> = ({ y, rise, fall, to }) => {
  const end = Math.min(to, 5);
  const pts: Array<[number, number]> = [[0, y + HI]];
  if (end > rise) {
    pts.push([rise, y + HI], [rise, y]);
    if (end > fall) pts.push([fall, y], [fall, y + HI]);
  }
  const level = end > rise && end <= fall ? y : y + HI;
  pts.push([end, level]);
  const p = pts.map(([c, v]) => `${edge(c)},${v}`).join(" ");
  const top = Math.min(end, fall);
  return (
    <g>
      {end > rise ? <rect x={edge(rise)} y={y} width={(top - rise) * CW} height={HI} fill={THEME.cobalt} fillOpacity={0.3} /> : null}
      <polyline points={p} fill="none" stroke={THEME.textPrimary} strokeWidth={4} strokeLinejoin="round" />
      {end > 0.6 ? <T x={edge(0.5)} y={y + HI - 24} size={26} mono color={THEME.textMuted} anchor="middle">0</T> : null}
      {end > rise + 0.6 ? <T x={edge(rise + 0.5)} y={y + HI / 2} size={30} weight={700} mono anchor="middle">1</T> : null}
    </g>
  );
};

export const Ch02S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    busy: at("忙的時間不一樣", "are busy at different"),
    when: at("怎樣才算真的傳到", "when does a transfer"),
    axi: at("叫 AXI4", "called AXI4"),
    arm: at("是 Arm 定義", "defined by Arm"),
    rule: at("最基本的規則", "The basic rule"),
    sender: at("送的一方有東西", "When the sender has"),
    valid: at("就把 valid 拉高", "it raises valid"),
    receiver: at("收的一方可以收", "When the receiver can"),
    ready: at("就把 ready 拉高", "it raises ready"),
    edge: at("時脈上升緣的時候", "If both are high"),
    done: at("這一筆才算傳完", "the transfer is done"),
    name: at("這叫交握", "That's a handshake"),
    two: at("例如 valid 從第 2", "Say valid goes high"),
    four: at("ready 到第 4", "but ready only in"),
    here: at("那就在第 4", "The transfer happens"),
    hold: at("等待的時候", "While it waits"),
    noData: at("不能改內容", "can't change the data"),
    noValid: at("也不能把 valid", "or drop valid"),
  };
  const ramp = (from: number, len: number) => interpolate(sec, [from, from + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const vTo = 3 * ramp(t.valid, 0.8) + ramp(t.ready, 0.8) + ramp(t.edge, 0.4);
  const rTo = 4 * ramp(t.ready, 0.8) + ramp(t.edge, 0.4);
  const met = useAppear(t.done);
  const now = sec >= t.hold ? 0 : sec >= t.here ? 4 : sec >= t.four ? 4 : sec >= t.two ? 2 : 0;
  const lit = [useAppear(t.valid), useAppear(t.sender), useAppear(t.ready)];

  const wire = (i: number, name: string, right: boolean, from: number) => {
    const c = met > 0.5 && i !== 1 ? GO : lit[i] > 0.5 ? THEME.textPrimary : THEME.textMuted;
    const a: [number, number] = [SIDE + 10, wireY[i]];
    const b: [number, number] = [RX - 10, wireY[i]];
    return (
      <Appear at={from}>
        <Arrow points={right ? [a, b] : [b, a]} color={c} width={i === 1 ? 7 : 5} />
        <rect x={MID - 80} y={wireY[i] - 22} width={160} height={44} rx={22} fill={THEME.bgDeep} stroke={c} strokeWidth={2.5} />
        <T x={MID} y={wireY[i]} size={28} weight={700} mono={i !== 1} anchor="middle">{name}</T>
      </Appear>
    );
  };
  const side = (x: number, who: string, role: [string, number], from: number) => (
    <g>
      <Box x={x} y={24} w={SIDE} h={194} color={THEME.textSecondary} strokeWidth={3} />
      <T x={x + SIDE / 2} y={121 - 29 * role[1]} size={34} weight={700} anchor="middle">{who}</T>
      <Appear at={from}>
        <T x={x + SIDE / 2} y={150} size={30} weight={600} color={THEME.textSecondary} anchor="middle">{role[0]}</T>
      </Appear>
    </g>
  );
  /** Busy and free stretches of one side, in units of the strip's length. */
  const strip = (y: number, who: string, busy: Array<[number, number]>) => (
    <g>
      <T x={0} y={y + 34} size={30} weight={600} color={THEME.textSecondary}>{who}</T>
      <rect x={X0} y={y} width={1558} height={68} rx={10} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2} />
      {busy.map(([a, b]) => (
        <g key={a}>
          <rect x={X0 + a * 1558} y={y} width={(b - a) * 1558} height={68} rx={10} fill={THEME.cobalt} fillOpacity={0.45} stroke={THEME.textSecondary} strokeWidth={2.5} />
          <T x={X0 + ((a + b) / 2) * 1558} y={y + 34} size={28} weight={600} anchor="middle">{zh ? "忙" : "busy"}</T>
        </g>
      ))}
    </g>
  );
  const sends = useAppear(t.sender);
  const takes = useAppear(t.receiver);
  const core = zh ? "核心這邊" : "core side";
  const mem = zh ? "記憶體那邊" : "memory side";

  return (
    <Stage scene={scene}>
      {side(0, core, [zh ? "送的一方" : "the sender", sends], t.sender)}
      {side(RX, mem, [zh ? "收的一方" : "the receiver", takes], t.receiver)}
      <Appear at={t.axi}>
        <T x={MID} y={14} size={34} weight={700} anchor="middle">
          AXI4
          <tspan dx={16} fontSize={28} fontWeight={600} fill={THEME.textSecondary} fillOpacity={useAppear(t.arm)}>{zh ? "Arm 定義的匯流排協定" : "a bus protocol defined by Arm"}</tspan>
        </T>
      </Appear>
      {wire(0, "valid", true, t.rule)}
      {wire(1, zh ? "內容" : "data", true, t.sender)}
      {wire(2, "ready", false, t.rule + 0.5)}

      {/* the question */}
      <Appear at={t.busy} until={t.rule}>
        <T x={X0} y={306} size={24} color={THEME.textMuted}>{zh ? "時間 →" : "time →"}</T>
        <Source>{zh ? "示意圖，不是實測" : "Illustration, not a measurement"}</Source>
        {strip(330, core, [[0.08, 0.3], [0.5, 0.62], [0.84, 0.94]])}
        {strip(430, mem, [[0, 0.16], [0.38, 0.74]])}
      </Appear>
      <Appear at={t.when} until={t.rule}>
        <T x={MID} y={600} size={44} weight={700} anchor="middle">{zh ? "怎樣才算真的傳到？" : "When does a transfer really count?"}</T>
      </Appear>

      {/* the waveform */}
      <Appear at={t.rule + 0.35}>
        <T x={0} y={256} size={26} color={THEME.textMuted}>{zh ? "週期" : "Cycle"}</T>
        {[1, 2, 3, 4, 5].map((c) => (
          <T key={c} x={edge(c - 0.5)} y={256} size={30} weight={c === now ? 700 : 500} color={c === now ? THEME.textPrimary : THEME.textSecondary} mono anchor="middle">{String(c)}</T>
        ))}
        <ClockWave edges={[0, 1, 2, 3, 4, 5].map(edge)} y={282} h={40} />
        <T x={0} y={302} size={30} weight={700} mono>clk</T>
        <T x={0} y={VALID + HI / 2} size={30} weight={700} mono>valid</T>
        <T x={0} y={DATA + HI / 2} size={30} weight={700}>{zh ? "內容" : "data"}</T>
        <T x={0} y={READY + HI / 2} size={30} weight={700} mono>ready</T>
      </Appear>
      {now ? <rect x={edge(now - 1)} y={238} width={CW} height={398} fill={THEME.cobalt} fillOpacity={0.24} /> : null}
      <Appear at={t.done}>
        <rect x={edge(3)} y={VALID - 10} width={CW} height={READY + HI + 20 - VALID} fill={GO} fillOpacity={0.12} />
      </Appear>
      {vTo > 0 ? <Wave y={VALID} rise={1} fall={4} to={vTo} /> : null}
      {vTo > 0 ? (
        <g>
          <rect x={edge(0)} y={DATA} width={Math.min(1, vTo) * CW} height={HI} fill="url(#empty-slot)" />
          {vTo > 1 ? <path d={`M${edge(1) + 14},${DATA} H${edge(Math.min(vTo, 4)) - 14} l14,${HI / 2} l-14,${HI / 2} H${edge(1) + 14} l-14,-${HI / 2} Z`} fill={THEME.cobalt} fillOpacity={0.3} stroke={THEME.textPrimary} strokeWidth={4} strokeLinejoin="round" /> : null}
          {vTo > 2.9 ? <T x={edge(2.5)} y={DATA + HI / 2} size={32} weight={700} mono anchor="middle">A</T> : null}
          {vTo > 4 ? <rect x={edge(4)} y={DATA} width={(vTo - 4) * CW} height={HI} fill="url(#empty-slot)" /> : null}
        </g>
      ) : null}
      {rTo > 0 ? <Wave y={READY} rise={3} fall={4} to={rTo} /> : null}

      {/* the rising edge at which it counts */}
      <Appear at={t.edge}>
        <line x1={edge(4)} x2={edge(4)} y1={240} y2={654} stroke={GO} strokeWidth={6} />
      </Appear>
      <Appear at={t.done}>
        <T x={edge(4) - 20} y={680} size={32} weight={700} color={GO} anchor="middle">
          {zh ? "傳完" : "transfer"}
          <tspan fillOpacity={useAppear(t.name)}>{zh ? "：交握" : ": a handshake"}</tspan>
        </T>
      </Appear>
      <Appear at={t.hold}>
        <rect x={edge(1) - 9} y={VALID - 14} width={3 * CW + 18} height={DATA + HI + 28 - VALID} rx={10} fill="none" stroke={THEME.textPrimary} strokeWidth={4} strokeDasharray="12 8" />
        <rect x={X0} y={662} width={46} height={36} rx={6} fill="none" stroke={THEME.textPrimary} strokeWidth={4} strokeDasharray="8 6" />
        <T x={X0 + 66} y={680} size={30} weight={700}>
          {zh ? "傳完之前：" : "until then: "}
          <tspan fillOpacity={useAppear(t.noData)}>{zh ? "內容不能改" : "data must not change"}</tspan>
          <tspan fillOpacity={useAppear(t.noValid)}>{zh ? "，valid 不能收回" : ", valid must stay 1"}</tspan>
        </T>
      </Appear>
      <Appear at={t.valid}>
        <Source>{zh ? "示意波形，不是實測；斜線：這時的內容沒有意義" : "Illustrative waveform, not a measurement; hatched: the data has no meaning here"}</Source>
      </Appear>
    </Stage>
  );
};
