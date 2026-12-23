import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { ClockWave, Lines } from "../ep01/ch06_s01";
import { Mark } from "../ep01/ch04_s02";
import { MISS } from "../ep02/ch01_s03";
import { LoadPath, MAP, SocMap, type MapPart } from "../ep03/ch01_s03";

/* The converter stands on the way from the main crossbar to the I/O crossbar. */
const CONV = { x: 698, y: 274, w: 144, h: 146 };
const OLD = { x: 800, y: 74, w: 450, h: 192 };
const NEW = { x: 1330, y: 74, w: 450, h: 192 };

export const Ch04S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    report: at("剛才那份報告只看了核心", "That report covered only"),
    whole: at("整個設計最慢的路徑", "Is the slowest path in the whole"),
    fixed: at("都是時序修過之後量的", "after a round of timing fixes"),
    before: at("想知道原本慢在哪裡", "To see where the delay was"),
    old: at("在這個專案較早", "In an earlier version"),
    core: at("最短週期是 1,323", "had a minimum period of"),
    later: at("剛才報告裡的", "The 1,364 in the report"),
    why: at("變長的原因還沒有", "exactly why it grew"),
    back: at("回到較早的這一版", "In this earlier version"),
    bus: at("把匯流排和周邊", "which adds the bus"),
    cc: at("要 1,581 ps", "needed 1,581"),
    notCpu: at("限制頻率的不是 CPU", "So the CPU wasn't"),
    conv: at("最慢的路徑在核心外面", "The slowest path was outside"),
    wide: at("核心這邊的資料是 128", "128 bits on the core side"),
    narrow: at("UART 這類 I/O 那邊", "64 bits on the side"),
    array: at("我們的陣列在主記憶體", "Our array is in main memory"),
    clock: at("整個 core complex 共用", "the whole core complex shares"),
    all: at("它慢，大家", "If the converter is slow"),
  };
  // The core alone first; the rest of the map comes when the comparison of the two versions has gone.
  const map = useAppear(t.back + 0.35);
  const asked = useAppear(t.whole) * (1 - useAppear(t.old - 0.35));
  const outside = useAppear(t.bus);
  const load = useAppear(t.array);
  const ok = useAppear(t.notCpu);
  const clock = useAppear(t.clock);
  const show: Partial<Record<MapPart, number>> = {};
  for (const p of Object.keys(MAP) as MapPart[]) show[p] = p === "core" || p === "icache" || p === "dcache" ? 1 : p === "cc" ? Math.max(map, asked) : outside;
  const conv = useAppear(t.conv);
  const lit: Partial<Record<MapPart, string>> = {};
  if (load > 0.5) for (const p of ["dcache", "memPort", "dram"] as const) lit[p] = MISS;
  const clocked: Array<[number, number]> = (["core", "xbar", "ioXbar", "clint", "plic", "debug"] as const).map((p) => [MAP[p].x, MAP[p].y + (MAP[p].w === MAP.clint.w ? 44 : MAP[p].h - 24)]);
  clocked.push([CONV.x, CONV.y + 88]);

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${200 * (1 - useAppear(t.back))})`}>
      <SocMap lang={lang} show={show} lit={lit} />

      {/* the question: the report saw the core only; which numbers, and why go back */}
      <Appear at={t.report} until={t.old - 0.35}>
        <T x={zh ? 262 : 268} y={121} size={34} weight={700}>1,364 ps</T>
        <T x={zh ? 424 : 430} y={122} size={24} color={THEME.textSecondary}>{zh ? "剛才的報告" : "from the report"}</T>
      </Appear>
      <Appear at={t.whole} until={t.old - 0.35}>
        <T x={1230} y={138} size={120} weight={700} color={THEME.amber} anchor="middle">?</T>
        <T x={1230} y={236} size={34} weight={700} anchor="middle">{zh ? "最慢的路徑，在核心裡還是外面？" : "slowest path: inside the core, or out here?"}</T>
      </Appear>
      <Appear at={t.fixed} until={t.old - 0.35}>
        <Box x={1330} y={318} w={390} h={96} color={THEME.textMuted} />
        <Lines x={1525} y={366} lines={zh ? ["時序修過之後", "剛才的數字"] : ["after the timing fixes:", "the numbers so far"]} size={26} color={THEME.textSecondary} />
      </Appear>
      <Appear at={t.before} until={t.old - 0.35}>
        <Box x={740} y={318} w={390} h={96} color={THEME.amber} strokeWidth={4} />
        <Lines x={935} y={366} lines={zh ? ["修之前", "原本慢在哪裡？"] : ["before the fixes:", "where was the delay?"]} size={26} weight={700} />
        <Arrow points={[[1138, 366], [1322, 366]]} width={4} />
      </Appear>

      {/* the core on its own: two versions of the RTL */}
      <Appear at={t.core}>
        <T x={zh ? 262 : 268} y={121} size={34} weight={700}>1,323 ps</T>
      </Appear>
      <Appear at={t.old} until={t.back}>
        <Box {...OLD} color={THEME.textSecondary} />
        <Lines x={OLD.x + OLD.w / 2} y={OLD.y + 50} lines={[zh ? "較早的 RTL" : "earlier RTL"]} size={30} color={THEME.textSecondary} />
        <Appear at={t.core}><T x={OLD.x + OLD.w / 2} y={OLD.y + 128} size={60} weight={700} anchor="middle">1,323 ps</T></Appear>
      </Appear>
      <Appear at={t.later} until={t.back}>
        <Arrow points={[[OLD.x + OLD.w + 8, 170], [NEW.x - 8, 170]]} width={4} />
        <Box {...NEW} color={THEME.textMuted} />
        <Lines x={NEW.x + NEW.w / 2} y={NEW.y + 50} lines={[zh ? "剛才的報告：後來的 RTL" : "the report: later RTL"]} size={30} color={THEME.textSecondary} />
        <T x={NEW.x + NEW.w / 2} y={NEW.y + 128} size={60} weight={700} color={THEME.textSecondary} anchor="middle">1,364 ps</T>
      </Appear>
      <Appear at={t.why} until={t.back}>
        <T x={(OLD.x + NEW.x + NEW.w) / 2} y={320} size={32} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "變長的原因還沒有查清楚" : "exactly why it grew is unknown"}</T>
      </Appear>

      </g>

      {/* the whole core complex */}
      <Appear at={t.cc}>
        <T x={272} y={57} size={34} weight={700} color={ok > 0.5 ? THEME.red : THEME.textPrimary}>1,581 ps</T>
      </Appear>
      <Appear at={t.notCpu} until={t.array}>
        <T x={450} y={121} size={26} weight={700} color={THEME.emerald}>{zh ? "不是這裡" : "not here"}</T>
        <Mark x={zh ? 592 : 590} y={121} ok scale={0.5} />
      </Appear>
      <Appear at={t.conv}>
        <rect {...{ x: CONV.x, y: CONV.y, width: CONV.w, height: CONV.h }} rx={12} fill="#331722" stroke={THEME.red} strokeWidth={5} />
        <Lines x={CONV.x + CONV.w / 2} y={CONV.y + 40} lines={zh ? ["寬度轉換"] : ["width", "converter"]} size={zh ? 30 : 26} weight={700} />
        <T x={CONV.x + CONV.w / 2} y={CONV.y - 26} size={26} weight={700} color={THEME.red} anchor="middle">{zh ? "最慢的路徑" : "slowest path"}</T>
        <g opacity={useAppear(t.wide)}>
          <T x={CONV.x + CONV.w / 2 - 10} y={CONV.y + 116} size={26} weight={700} mono anchor="end">128</T>
        </g>
        <g opacity={useAppear(t.narrow)}>
          <Arrow points={[[CONV.x + CONV.w / 2 - 6, CONV.y + 116], [CONV.x + CONV.w / 2 + 24, CONV.y + 116]]} color={THEME.textPrimary} />
          <T x={CONV.x + CONV.w / 2 + 30} y={CONV.y + 116} size={26} weight={700} mono>64</T>
        </g>
      </Appear>
      <Appear at={t.wide}>
        {/* above its box in English, where the name of the crossbar leaves no room */}
        <T x={MAP.xbar.x + MAP.xbar.w - (zh ? 14 : 2)} y={MAP.xbar.y + (zh ? 32 : -18)} size={22} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "128 bit" : "128-bit"}</T>
      </Appear>
      <Appear at={t.narrow}>
        <T x={MAP.ioXbar.x + 34} y={MAP.ioXbar.y + 32} size={22} weight={600} color={THEME.textSecondary}>{zh ? "64 bit" : "64-bit"}</T>
      </Appear>

      {/* our load takes the other way */}
      {load > 0 ? <g opacity={load}><LoadPath /></g> : null}
      <Appear at={t.array}>
        <T x={684} y={626} size={28} weight={700} color={MISS}>{zh ? "我們的 ld 走這裡" : "our loads go here"}</T>
      </Appear>

      {/* one clock for all of them */}
      <Appear at={t.clock}>
        <T x={860} y={57} size={28} weight={700}>
          clk
        </T>
        <ClockWave edges={[950, 1110, 1270]} y={40} h={34} />
        <T x={1310} y={57} size={28} weight={700} color={useAppear(t.all) > 0.5 ? THEME.red : THEME.textPrimary}>{zh ? "大家共用：週期 1,581 ps" : "shared: 1,581 ps for all"}</T>
      </Appear>
      {clocked.map(([x, y]) => (
        <polyline key={`${x},${y}`} opacity={clock} points={`${x},${y - 13} ${x + 20},${y} ${x},${y + 13}`} fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
      ))}
      <Appear at={t.old}>
        <Source>{zh ? "較早的 RTL：v1.0.0-rc3（2026-12-09）；tt，pre-layout" : "Earlier RTL: v1.0.0-rc3 (2026-12-09); tt, pre-layout"}</Source>
      </Appear>
    </Stage>
  );
};
