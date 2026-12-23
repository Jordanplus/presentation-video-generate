import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Box, cueAt, INSN, Stage, T, useAppear, W } from "../../components/kit";
import { LANE, PARTS, SeriesMap, STOP } from "../../components/SeriesMap";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { AndGate, FlipFlop } from "./ch01_s03";

const NEED = 626;
const START: [number, number] = [48, 34];
const MOVE = 0.8; // seconds the load takes from one part to the next

/** The point at share `m` of the length of a path. */
const along = (path: Array<[number, number]>, m: number): [number, number] => {
  const len = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1]));
  let left = m * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) {
    if (left <= len[i]) {
      const f = left / len[i];
      return [path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f];
    }
    left -= len[i];
  }
  return path[path.length - 1];
};

/* The agenda of the series, on the map that the first scene uncovered. */
export const Ch01S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const { fps } = useVideoConfig();
  const sec = useCurrentFrame() / fps;
  const stops: Array<[number, string, string]> = [
    [at("第一集看 pipeline", "Episode one is about"), "Pipeline", zh ? "怎麼讓好幾條指令同時進行？" : "How does it run several instructions at once?"],
    [at("第二集看資料", "Episode two asks"), zh ? "快取與虛擬記憶體" : "Caches & virtual memory", zh ? "資料放在哪裡？" : "Where does the data live?"],
    [at("第三集離開核心", "Episode three leaves"), zh ? "從匯流排到 Linux" : "From the bus to Linux", zh ? "開 Linux 還缺什麼？" : "What else does Linux need?"],
    [at("第四集要問", "Episode four asks"), zh ? "驗證" : "Verification", zh ? "怎麼知道它沒有做錯？" : "How do we know it is right?"],
    [at("第五集把 RTL", "Episode five turns"), zh ? "從 RTL 到邏輯閘" : "From RTL to gates", zh ? "多快、多大、多耗電？" : "Speed, area, power?"],
  ];
  const lit = stops.map(([t]) => useAppear(t));
  const need = at("你只需要懂數位邏輯", "All you need is basic");
  const now = at("現在進入第一集", "Now for episode one");

  /* the load goes from part to part, and back to the first for this episode */
  const lane = (a: [number, number], b: [number, number]): Array<[number, number]> => [a, [a[0], LANE], [b[0], LANE], b];
  const way: Array<[number, Array<[number, number]>]> = [
    [stops[0][0], [START, STOP[0]]],
    [stops[1][0], [STOP[0], STOP[1]]],
    [stops[2][0], [STOP[1], STOP[2]]],
    [stops[3][0], lane(STOP[2], STOP[3])],
    [stops[4][0], lane(STOP[3], STOP[4])],
    [now, lane(STOP[4], STOP[0])],
  ];
  const [from, path] = way.filter(([t]) => sec >= t).pop() ?? [0, [START]];
  const m = interpolate(sec, [from, from + MOVE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const spot = path.length > 1 ? along(path, m * m * (3 - 2 * m)) : START;

  return (
    <Stage scene={scene}>
      <SeriesMap zh={zh} flow={-6} parts={stops.map(([t, title, ask], i) => ({ at: t + MOVE - 0.15, lit: lit[i], title, ask }))} />

      {/* the last topic of part 5, beside its question */}
      <Appear at={at("最後看安全開機", "It ends with secure boot")}>
        <rect x={PARTS[4].x + (zh ? 304 : 290)} y={PARTS[4].y + 82} width={zh ? 128 : 162} height={44} rx={10} fill={THEME.bgDeep} stroke={THEME.emerald} strokeWidth={3} />
        <T x={PARTS[4].x + (zh ? 368 : 371)} y={PARTS[4].y + 104} size={24} weight={700} anchor="middle">
          {zh ? "安全開機" : "secure boot"}
        </T>
      </Appear>

      <Appear at={-1} until={stops[0][0] - 0.4}>
        <T x={116} y={34} size={30} weight={600} color={THEME.textSecondary}>
          {zh ? "load：從記憶體讀資料" : "load: read data from memory"}
        </T>
      </Appear>
      <g opacity={0.35 + 0.65 * useAppear(at("都跟著同一條指令走", "each one follows the same instruction"))}>
        <rect x={spot[0] - 48} y={spot[1] - 24} width={96} height={48} rx={24} fill="#0F2A3A" stroke={INSN.ld} strokeWidth={3} />
        <T x={spot[0]} y={spot[1]} size={30} weight={700} color={INSN.ld} mono anchor="middle">
          ld
        </T>
      </g>
      <Appear at={now}>
        <rect x={PARTS[0].x} y={PARTS[0].y} width={PARTS[0].w} height={PARTS[0].h} rx={12} fill="none" stroke={THEME.textPrimary} strokeWidth={5} />
        <rect x={STOP[0][0] - 234} y={STOP[0][1] - 21} width={170} height={42} rx={21} fill={THEME.textPrimary} />
        <T x={STOP[0][0] - 149} y={STOP[0][1]} size={24} weight={700} color={THEME.bgDeep} anchor="middle">
          {zh ? "本集" : "this episode"}
        </T>
      </Appear>

      <Appear at={need}>
        <Box x={0} y={NEED} w={W} h={136} color={THEME.textMuted} />
        <T x={36} y={NEED + 68} size={32} weight={700}>
          {zh ? "需要的基礎" : "What you need"}
        </T>
      </Appear>
      <Appear at={at("知道正反器", "flip-flops")}>
        <FlipFlop x={350} y={NEED + 16} />
        <T x={486} y={NEED + 68} size={28} color={THEME.textSecondary}>
          {zh ? "正反器" : "flip-flops"}
        </T>
      </Appear>
      <Appear at={at("和組合邏輯", "combinational logic")}>
        <AndGate x={742} y={NEED + 26} />
        <T x={880} y={NEED + 68} size={28} color={THEME.textSecondary}>
          {zh ? "組合邏輯" : "combinational logic"}
        </T>
      </Appear>
      <Appear at={at("看得懂簡單的 Verilog", "a little Verilog")}>
        <rect x={1192} y={NEED + 34} width={346} height={68} rx={10} fill="#060A14" stroke={THEME.borderSubtle} strokeWidth={2} />
        <T x={1365} y={NEED + 68} size={30} mono anchor="middle">
          {"assign y = a & b;"}
        </T>
        <T x={1560} y={NEED + 68} size={28} color={THEME.textSecondary}>
          {zh ? "簡單的 Verilog" : "a little Verilog"}
        </T>
      </Appear>
    </Stage>
  );
};
