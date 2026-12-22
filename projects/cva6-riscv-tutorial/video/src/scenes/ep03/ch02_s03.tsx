import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, InsnCell, Source, Span, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { HIT, MISS } from "../ep02/ch01_s03";
import { LineCells } from "../ep02/ch02_s01";
import { Tile } from "../ep02/ch03_s01";
import { Lane, LANE, MEM_X, SIDE_W } from "./ch02_s02";

/* The line and its four beats. */
const CW = 156;
const LX = 254;
const LY = 40;
const LH = 72;

/* The port. */
const PY = 236;
const PH = 214;
const AR = PY + 12;
const R = PY + 94;
const RH = 108;
const BW = 190;
const FIRST = LANE.x + 100;

/* The request, field by field. */
const FY = 536;
const FH = 74;
const FIELDS = [
  { name: "addr", value: "0x1_0000_1040", x: 0, w: 560 },
  { name: "len", value: "3", x: 584, w: 340 },
  { name: "size", value: "4", x: 948, w: 380 },
  { name: "burst", value: "INCR", x: 1352, w: 456 },
];

export const Ch02S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    need: at("我們的 ld 只要", "Our load only needs"),
    whole: at("cache 卻要拿回整條", "but the cache brings back"),
    port: at("記憶體 port 的寬度", "The memory port is 128"),
    sixteen: at("一次能送 16 個", "it moves 16 bytes"),
    beat: at("叫做一個 beat", "Each transfer is called"),
    four: at("要送 4 個 beat", "a full line takes"),
    once: at("位址不用送 4 遍", "You don't send the address"),
    addr: at("只寫起始位址", "the starting address"),
    len: at("要幾個 beat", "how many beats"),
    size: at("每個 beat 多大", "how big each one"),
    back: at("記憶體就會依序", "memory sends them back"),
    name: at("這種一次請求", "That's called a burst"),
    burst: at("叫 burst", "called a burst"),
    careful: at("看欄位的時候", "Watch out for one"),
    minus: at("長度寫的是", "The length is the number"),
    three: at("所以畫面上的 3", "so the 3 on the screen"),
  };
  const ramp = (from: number, len: number) => interpolate(sec, [from, from + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const whole = useAppear(t.whole);
  const from = [t.addr, t.len, t.size, t.burst];
  const notes = zh
    ? ["從哪裡開始：第 9 個整數", "", "每個 beat：2⁴ = 16 byte", "位址依序往上加"]
    : ["where to start: integer 9", "", "each beat: 2⁴ = 16 bytes", "addresses count up"];
  const step = Math.min(0.7, (t.name - t.back) / 4);
  // Line and port stand in the middle until the fields of the request need the lower part.
  const down = 120 * (1 - ramp(t.once - 0.5, 0.8));
  const pulse = sec >= t.three && sec < t.three + 1.6 ? 4 * Math.sin(((sec - t.three) / 0.8) * Math.PI) ** 2 : 0;
  const picked = useAppear(t.careful);

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
      {/* what the load wants, and what the cache fetches */}
      <InsnCell x={0} y={LY + 5} w={124} h={62} insn="ld" />
      <Arrow points={[[132, LY + LH / 2], [LX - 8, LY + LH / 2]]} color={HIT} width={5} />
      <g opacity={0.3 + 0.7 * whole}>
        <LineCells x={LX} y={LY} cw={CW} h={LH} first={9} size={34} color={(i) => (i === 0 ? HIT : whole > 0.5 ? MISS : undefined)} />
      </g>
      <Wanted x={LX} y={LY} />
      <Appear at={t.need}>
        <T x={LX + CW / 2} y={16} size={28} weight={700} color={HIT} anchor="middle">{zh ? "要 8 byte" : "8 bytes"}</T>
      </Appear>
      <Appear at={t.whole}>
        <T x={LX + 8 * CW} y={16} size={28} weight={700} color={MISS} anchor="end">{zh ? "拿回整條 line：64 byte" : "fetched: the whole line, 64 bytes"}</T>
      </Appear>
      {[0, 1, 2, 3].map((i) => (
        <Appear key={i} at={i === 0 ? t.beat : t.four + i * 0.25}>
          <Span x1={LX + i * 2 * CW + 6} x2={LX + (i + 1) * 2 * CW - 6} y={LY + LH + 8} label={`beat ${i + 1}`} color={MISS} />
        </Appear>
      ))}
      <Appear at={t.four + 1}>
        <T x={1808} y={LY + LH / 2} size={34} weight={700} anchor="end">4 × 16 = 64</T>
        <T x={1808} y={LY + LH + 50} size={28} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "各 16 byte" : "16 bytes each"}</T>
      </Appear>

      {/* the port */}
      <Box x={0} y={PY} w={SIDE_W} h={PH} color={THEME.cobalt} strokeWidth={3} />
      {["core", "complex"].map((l, i) => <T key={l} x={SIDE_W / 2} y={PY + PH / 2 - 21 + i * 42} size={34} weight={700} anchor="middle">{l}</T>)}
      <Box x={MEM_X} y={PY} w={SIDE_W} h={PH} color={THEME.textSecondary} strokeWidth={3} />
      <T x={MEM_X + SIDE_W / 2} y={PY + PH / 2} size={34} weight={700} anchor="middle">{zh ? "記憶體" : "memory"}</T>
      <Lane y={AR} name="AR" right on={useAppear(t.once)} color={MISS} from={LANE.x + 100} />
      <Lane y={R} name="R" right={false} on={useAppear(t.port)} h={RH} color={MISS} from={FIRST} />
      <Appear at={t.port} until={t.back}>
        <rect x={LANE.x + 300} y={R + 28} width={680} height={52} rx={26} fill={THEME.bgDeep} stroke={THEME.textPrimary} strokeWidth={2.5} />
        <T x={LANE.x + 640} y={R + 54} size={30} weight={700} anchor="middle">
          {zh ? "寬 128 bit" : "128 bits wide"}
          <tspan fillOpacity={useAppear(t.sixteen)}>{zh ? "：一次 16 byte" : ": 16 bytes at a time"}</tspan>
        </T>
      </Appear>
      <Appear at={t.once}>
        <rect x={LANE.x + 440} y={AR + 8} width={400} height={46} rx={23} fill={THEME.bgDeep} stroke={MISS} strokeWidth={2.5} />
        <T x={LANE.x + 640} y={AR + 31} size={28} weight={700} color={MISS} anchor="middle">{zh ? "位址只送一次" : "address sent once"}</T>
      </Appear>
      {[0, 1, 2, 3].map((i) => {
        const p = ramp(t.back + 0.35 + i * step, step + 0.3);
        const end = FIRST + 50 + i * (BW + 62);
        return p > 0 ? <Tile key={i} x={MEM_X - 20 - BW + (end - MEM_X + 20 + BW) * p} y={R + 16} w={BW} h={RH - 32} lines={[`beat ${i + 1}`, `${9 + 2 * i}, ${10 + 2 * i}`]} color={MISS} size={26} strong /> : null;
      })}
      <Appear at={t.name}>
        <T x={904} y={PY + PH + 32} size={32} weight={700} anchor="middle">
          {zh ? "一次請求，連續 4 筆資料" : "one request, four beats in a row"}
          <tspan fill={MISS} fillOpacity={useAppear(t.burst)}>{zh ? "：burst" : ": a burst"}</tspan>
        </T>
      </Appear>

      </g>

      {/* the fields of the request */}
      <Appear at={t.once + 0.6}>
        <T x={0} y={FY - 54} size={28} weight={700} color={THEME.textSecondary}>{zh ? "AR 裡寫什麼" : "The fields of AR"}</T>
      </Appear>
      {FIELDS.map((f, i) => {
        const hot = f.name === "len" ? picked : 0;
        return (
          <Appear key={f.name} at={from[i]}>
            <Box x={f.x} y={FY} w={f.w} h={FH} color={hot > 0.5 ? THEME.textPrimary : MISS} strokeWidth={2.5 + 2.5 * hot + pulse * hot} />
            <T x={f.x + 24} y={FY + FH / 2} size={34} weight={700} mono>
              <tspan fill={THEME.textMuted}>{f.name} = </tspan>
              {f.value}
            </T>
            <T x={f.x + 4} y={FY + FH + 34} size={28} weight={600} color={THEME.textSecondary}>{notes[i]}</T>
          </Appear>
        );
      })}
      <Appear at={t.len} until={t.minus}>
        <T x={FIELDS[1].x + 4} y={FY + FH + 34} size={28} weight={600} color={THEME.textSecondary}>{zh ? "幾個 beat" : "how many beats"}</T>
      </Appear>
      <Appear at={t.minus + 0.35}>
        <T x={FIELDS[1].x + 4} y={FY + FH + 34} size={28} weight={700}>{zh ? "beat 的數目減 1" : "number of beats − 1"}</T>
      </Appear>
      <Appear at={t.three}>
        <T x={FIELDS[1].x + 4} y={FY + FH + 78} size={34} weight={700}>{zh ? "3 + 1 = 4 個 beat" : "3 + 1 = 4 beats"}</T>
      </Appear>
      <Appear at={t.addr}>
        <Source>{zh ? "欄位的值取自 RTL 模擬的紀錄；INCR 在紀錄裡是 burst=1" : "Field values from the RTL simulation log; the log prints INCR as burst=1"}</Source>
      </Appear>
    </Stage>
  );
};

/** Integer 9, which the load wants, at full brightness from the start. */
const Wanted: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <rect x={x} y={y} width={CW} height={LH} fill={THEME.bgCardSolid} />
    <rect x={x} y={y} width={CW} height={LH} fill={HIT} fillOpacity={0.34} stroke={HIT} strokeWidth={4} />
    <T x={x + CW / 2} y={y + LH / 2} size={34} weight={700} mono anchor="middle">9</T>
  </g>
);
