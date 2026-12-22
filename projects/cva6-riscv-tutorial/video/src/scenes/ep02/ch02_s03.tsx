import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, cueAt, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { FIELD_COLOR } from "./ch02_s02";

/** The two arrays keep these colours: a is the one the loop reads. */
export const ARRAY_COLOR = { a: THEME.cyan, b: THEME.cobalt } as const;
const TAG = { a: "0x100001", b: "0x100002" } as const;
type Arr = keyof typeof TAG;

/* The grid: rows are sets, columns are ways. */
const CW = 118;
const RH = 46;
const GX = 860;
const GY = 74;
const colX = (w: number) => GX + w * CW;
const rowY = (i: number) => GY + i * RH;
const ROWS = ["set 0", "set 1", "set 2", "set 3", "set 4", "set 5", "set 6", "set 7", "…", "set 63"];

/* The two addresses, not to scale. */
const FX = { tag: 0, index: 338, offset: 496 };
const FW = { tag: 330, index: 150, offset: 144 };
const FH = 64;
const AY = { a: 50, b: 208 };

const FULL = 634;
const VICTIM = 5;

export const Ch02S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    same: at("不同的位址會落在", "different addresses land"),
    arrays: at("我們的程式就有兩個陣列", "It has two arrays"),
    apart: at("起點剛好相差 4096", "are exactly 4096 bytes"),
    index: at("index 那 6 個 bit", "so their 6 index bits"),
    eight: at("所以兩個陣列用到", "and both arrays use the same"),
    one: at("如果一個 set 只能放", "If a set could hold just one"),
    push: at("它們就會一直把", "they would keep pushing"),
    ways: at("每個 set 有 8 個位置", "has eight places"),
    name: at("每個位置叫一個 way", "called ways"),
    both: at("兩個陣列可以同時", "Both arrays can stay"),
    tag: at("用 tag 來分辨", "the tag tells them apart"),
    s64: at("64 個 set，乘", "64 sets, times"),
    w8: at("乘 8 個 way", "times 8 ways"),
    b64: at("乘 64 byte", "times 64 bytes"),
    kib: at("就是 D-cache 的容量", "gives the size"),
    full: at("如果 8 個 way 都滿了", "When all eight ways"),
    pick: at("選一個換掉", "picks one to replace"),
    random: at("接近隨機的方式", "more or less at random"),
  };
  const lit = useAppear(t.arrays);
  const rest = useAppear(t.ways);
  const compare = useAppear(t.tag);
  const times8 = useAppear(t.w8);
  const times64 = useAppear(t.b64);

  /* One line per set: every 0.9 s the other array takes the place, as often as it fits before the ways appear. */
  const turns = Math.floor((t.ways - 1.0 - t.push) / 0.9);
  const phase = (sec - t.push) / 0.9;
  const turn = Math.min(turns, Math.max(0, Math.floor(phase)));
  // The old line is out before the new one comes in.
  const leave = phase < 0 ? 1 : interpolate(phase - turn, [0, 0.25], [0, 1], { extrapolateRight: "clamp" });
  const swap = phase < 0 ? 1 : interpolate(phase - turn, [0.25, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const now: Arr = phase < 0 ? "a" : turn % 2 ? "a" : "b";
  const old: Arr = now === "a" ? "b" : "a";

  /* The choice wanders over the ways, then stays. */
  const start = Math.min(t.pick, t.random);
  const walk = [2, 7, 0, 4, 1, 6, VICTIM];
  const choice = sec < start ? undefined : walk[Math.min(walk.length - 1, Math.floor((sec - start) / 0.3))];
  const settled = sec >= start + (walk.length - 1) * 0.3;

  const lineAt = (x: number, y: number, a: Arr) => (
    <g>
      <rect x={x + 3} y={y + 3} width={CW - 6} height={RH - 6} rx={6} fill="#101A30" />
      <rect x={x + 3} y={y + 3} width={CW - 6} height={RH - 6} rx={6} fill={ARRAY_COLOR[a]} fillOpacity={0.34} stroke={ARRAY_COLOR[a]} strokeWidth={2.5} />
      <T x={x + CW / 2} y={y + RH / 2} size={22} weight={700} mono anchor="middle">{TAG[a]}</T>
    </g>
  );
  const slot = (x: number, y: number) => <rect x={x + 3} y={y + 3} width={CW - 6} height={RH - 6} rx={6} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeOpacity={0.6} strokeWidth={2} />;

  return (
    <Stage scene={scene}>
      {/* two addresses */}
      {(["a", "b"] as const).map((a) => (
        <g key={a}>
          <g opacity={0.35 + 0.65 * lit}>
            <T x={0} y={AY[a] - 28} size={28} weight={700} color={a === "a" ? ARRAY_COLOR.a : "#7FB0FF"} mono>{`array_${a}`}</T>
          </g>
          <Appear at={t.arrays}>
            <T x={129} y={AY[a] - 28} size={24} weight={700} mono>{`0x1_0000_${a === "a" ? "1000" : "2000"}`}</T>
          </Appear>
          {(["tag", "index", "offset"] as const).map((f) => (
            <g key={f}>
              <rect x={FX[f]} y={AY[a]} width={FW[f]} height={FH} rx={8} fill={FIELD_COLOR[f]} fillOpacity={0.05 + 0.13 * lit} stroke={FIELD_COLOR[f]} strokeWidth={2.5} />
              <T x={FX[f] + 14} y={AY[a] + FH / 2} size={24} weight={700} color={FIELD_COLOR[f]}>{f}</T>
              <Appear at={t.arrays}>
                <T x={FX[f] + FW[f] - 14} y={AY[a] + FH / 2} size={30} weight={700} mono anchor="end">{f === "tag" ? TAG[a] : "0"}</T>
              </Appear>
            </g>
          ))}
        </g>
      ))}
      <Appear at={t.apart}>
        <T x={0} y={142} size={26} weight={600}>{zh ? "起點相差 4096 byte" : "start 4096 bytes apart"}</T>
      </Appear>
      <Appear at={t.index}>
        <rect x={FX.index - 7} y={AY.a - 7} width={FW.index + 14} height={AY.b + FH - AY.a + 14} rx={12} fill="none" stroke={FIELD_COLOR.index} strokeWidth={5} />
        <T x={FX.index + FW.index / 2} y={308} size={28} weight={700} color={FIELD_COLOR.index} anchor="middle">{zh ? "index 完全一樣" : "same index"}</T>
      </Appear>
      <Appear at={t.tag}>
        <rect x={FX.tag - 5} y={AY.a - 5} width={FW.tag + 8} height={FH + 10} rx={10} fill="none" stroke={FIELD_COLOR.tag} strokeWidth={5} opacity={compare} />
        <rect x={FX.tag - 5} y={AY.b - 5} width={FW.tag + 8} height={FH + 10} rx={10} fill="none" stroke={FIELD_COLOR.tag} strokeWidth={5} opacity={compare} />
        <T x={FX.tag + FW.tag / 2 - 20} y={308} size={28} weight={700} color={FIELD_COLOR.tag} anchor="middle">{zh ? "tag 不一樣" : "different tags"}</T>
      </Appear>
      <Appear at={t.same}>
        <Arrow points={[[646, 89], [742, 89]]} color={ARRAY_COLOR.a} width={4} />
        <Arrow points={[[646, AY.b + FH / 2], [694, AY.b + FH / 2], [694, 107], [742, 107]]} color="#7FB0FF" width={4} />
      </Appear>

      {/* sets and ways */}
      {ROWS.map((s, i) => (
        <g key={s}>
          <T x={GX - 14} y={rowY(i) + RH / 2 - (s === "…" ? 6 : 0)} size={26} weight={700} mono={s !== "…"} color={THEME.textSecondary} anchor="end">{s}</T>
          {s === "…" ? null : (
            <>
              {slot(colX(0), rowY(i))}
              {rest > 0 ? <g opacity={rest}>{[1, 2, 3, 4, 5, 6, 7].map((w) => <g key={w}>{slot(colX(w), rowY(i))}</g>)}</g> : null}
            </>
          )}
        </g>
      ))}
      <Appear at={t.eight}>
        <rect x={GX - 112} y={rowY(0) - 3} width={CW + 116} height={8 * RH + 6} rx={10} fill="none" stroke={FIELD_COLOR.index} strokeWidth={4} opacity={1 - rest} />
      </Appear>
      <Appear at={t.eight} until={t.ways - 0.35}>
        <T x={colX(1) + 180} y={rowY(6) + RH / 2} size={30} weight={700} color={FIELD_COLOR.index}>{zh ? "兩個陣列都用這 8 個 set" : "both arrays use these 8 sets"}</T>
      </Appear>
      <Appear at={t.one} until={t.ways - 0.35}>
        <T x={colX(1) + 180} y={rowY(0) + RH / 2} size={30} weight={700}>{zh ? "假設：一個 set 只放一條 line" : "suppose: one line per set"}</T>
      </Appear>
      <Appear at={t.one} until={t.ways}>
        {ROWS.slice(0, 8).map((s, i) => (
          <g key={s}>
            {leave < 1 ? <g opacity={1 - leave}>{lineAt(colX(0) + leave * 150, rowY(i), old)}</g> : null}
            <g opacity={swap}>{lineAt(colX(0), rowY(i), now)}</g>
          </g>
        ))}
      </Appear>
      <Appear at={t.push + 0.5} until={t.ways - 0.35}>
        <T x={colX(1) + 180} y={rowY(3) + RH / 2} size={30} weight={700}>{zh ? "舊的被擠出去" : "the old one is pushed out"}</T>
      </Appear>
      <Appear at={t.name}>
        {Array.from({ length: 8 }, (_, w) => (
          <T key={w} x={colX(w) + CW / 2} y={GY - 20} size={24} weight={700} mono color={THEME.textSecondary} anchor="middle">{`way ${w}`}</T>
        ))}
      </Appear>
      {(["a", "b"] as const).map((a, w) => (
        <Appear key={a} at={t.both + w * 0.5}>
          {ROWS.slice(0, 8).map((s, i) => <g key={s}>{lineAt(colX(w), rowY(i), a)}</g>)}
        </Appear>
      ))}
      <Appear at={t.both + 0.5}>
        <T x={colX(2) + 24} y={rowY(8) + RH / 2} size={22} color={THEME.textMuted}>{zh ? "放在哪個 way 只是示意" : "which way holds which line is only an example"}</T>
      </Appear>

      {/* the size */}
      <Appear at={t.s64}>
        <T x={0} y={400} size={38} weight={700}>
          {zh ? "64 set" : "64 sets"}
          <tspan opacity={times8}>{zh ? " × 8 way" : " × 8 ways"}</tspan>
          <tspan opacity={times64}>{zh ? " × 64 byte" : " × 64 bytes"}</tspan>
        </T>
      </Appear>
      <Appear at={t.kib}>
        <T x={0} y={474} size={60} weight={700} color={THEME.cyan}>= 32 KiB</T>
        <T x={300} y={480} size={26} color={THEME.textSecondary}>{zh ? "D-cache 的容量" : "size of the D-cache"}</T>
      </Appear>

      {/* a full set */}
      <Appear at={t.full}>
        <line x1={0} x2={1808} y1={566} y2={566} stroke={THEME.borderSubtle} strokeWidth={2} />
        <T x={GX - 14} y={FULL + 30} size={30} weight={700} anchor="end">{zh ? "8 個 way 都滿了" : "all 8 ways full"}</T>
        {Array.from({ length: 8 }, (_, w) => {
          const on = choice === w;
          return (
            <g key={w}>
              <rect x={colX(w) + 3} y={FULL} width={CW - 6} height={60} rx={6} fill={THEME.textMuted} fillOpacity={on ? 0.1 : 0.3} stroke={on ? THEME.textPrimary : THEME.textMuted} strokeWidth={on ? 5 : 2} />
              <T x={colX(w) + CW / 2} y={FULL + 30} size={24} weight={700} color={THEME.textSecondary} anchor="middle">line</T>
            </g>
          );
        })}
      </Appear>
      <Appear at={start}>
        <T x={GX - 14} y={FULL + 104} size={30} weight={700} anchor="end">{zh ? "接近隨機，選一個換掉" : "pick one, more or less at random"}</T>
      </Appear>
      {settled ? (
        <Appear at={start + (walk.length - 1) * 0.3}>
          <Arrow points={[[colX(VICTIM) + CW / 2, FULL + 92], [colX(VICTIM) + CW / 2, FULL + 66]]} color={THEME.textPrimary} width={4} />
          <T x={colX(VICTIM) + CW / 2} y={FULL + 110} size={26} weight={700} anchor="middle">{zh ? "新的 line" : "new line"}</T>
        </Appear>
      ) : null}
    </Stage>
  );
};
