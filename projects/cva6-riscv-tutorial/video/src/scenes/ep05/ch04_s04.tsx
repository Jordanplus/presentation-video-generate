import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "../ep01/ch06_s01";
import { Mark } from "../ep01/ch04_s02";
import { useRamp } from "./ch03_s01";
import { Stagebar } from "./ch04_s02";

const COL = 212;
const BW = 160;
const RX = 1130;
const RW = 1808 - RX;

const Column: React.FC<{ BASE: number; SCALE: number; i: number; ps: number; at: number; color: string; name: string[]; size: number; mhz?: string; mhzAt?: number; note?: string }> = ({ BASE, SCALE, i, ps, at, color, name, size, mhz, mhzAt, note }) => {
  const grow = useRamp(at, at + 0.6);
  const x = i * COL + 6;
  const h = ps * SCALE * grow;
  return (
    <Appear at={at}>
      <rect x={x} y={BASE - h} width={BW} height={h} rx={6} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={3} />
      <T x={x + BW / 2} y={BASE - ps * SCALE - 26} size={32} weight={700} anchor="middle">{ps.toLocaleString("en-US")}</T>
      {note ? <T x={x + BW / 2} y={BASE - 34} size={28} weight={700} color={color} anchor="middle">{note}</T> : null}
      <Lines x={x + BW / 2} y={BASE + 54} lines={name} size={size} color={THEME.textSecondary} />
      {mhz && mhzAt !== undefined ? (
        <Appear at={mhzAt}><T x={x + BW / 2} y={BASE - ps * SCALE - 72} size={36} weight={700} color={color === THEME.emerald ? color : THEME.textPrimary} anchor="middle">{mhz}</T></Appear>
      ) : null}
    </Appear>
  );
};

export const Ch04S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    second: at("原本第二慢的", "the second slowest"),
    next: at("接下來是記憶體", "Next was the memory-side"),
    read: at("atomic 是讀出", "which read"),
    modify: at("修改、寫回", "modify"),
    write: at("寫回，中間", "write back"),
    whole: at("中間不能被打斷", "without being interrupted"),
    spot: at("這次長路徑的中間", "This time there was"),
    cut: at("加一級暫存器", "One register stage there"),
    r1381: at("就降到 1,381", "brought it to 1,381"),
    r1383: at("最後是 1,383", "it was 1,383"),
    mhz: at("頻率從 633", "the frequency went from"),
    trip: at("這級暫存器讓", "That register adds"),
    mark: at("但常用的效能測試", "but CoreMark"),
    cycles: at("總週期數幾乎", "takes almost the same"),
    time: at("執行時間短了", "Its execution time"),
    core: at("都沒有動到 CPU", "neither timing fix"),
  };
  const cut = useAppear(t.cut);
  const trip = useAppear(t.trip);
  // The chart is taller until the lower part shows what a program sees.
  const tall = 1 - trip;
  const BASE = 432 + 140 * tall;
  const SCALE = 0.165 + 0.07 * tall; // px per ps, from zero
  const size = zh ? 26 : 24; // of the names under the columns
  const steps: Array<[string, number]> = [
    [zh ? "讀出" : "read", t.read],
    [zh ? "修改" : "modify", t.modify],
    [zh ? "寫回" : "write back", t.write],
  ];

  return (
    <Stage scene={scene}>
      {/* the period after each step, from zero */}
      <T x={0} y={20} size={28} weight={700}>{zh ? "最短週期（ps）" : "Minimum period (ps)"}</T>
      <line x1={0} x2={5 * COL - 30} y1={BASE} y2={BASE} stroke={THEME.textMuted} strokeWidth={3} />
      <Column {...{ BASE, SCALE, size }} i={0} at={-2} ps={1581} color={THEME.cobalt} name={zh ? ["原本"] : ["original"]} mhz="633 MHz" mhzAt={t.mhz} />
      <Column {...{ BASE, SCALE, size }} i={1} at={-2} ps={1983} color={THEME.red} name={zh ? ["前後加", "暫存器"] : ["registers", "around it"]} note={zh ? "不採用" : "rejected"} />
      <Column {...{ BASE, SCALE, size }} i={2} at={-2} ps={1504} color={THEME.cobalt} name={zh ? ["換成", "多工器"] : ["replaced by", "a multiplexer"]} />
      <Column {...{ BASE, SCALE, size }} i={3} at={t.r1381} ps={1381} color={THEME.cobalt} name={zh ? ["atomic 加一級", "多修一輪時序"] : ["cut in atomics,", "2nd timing repair"]} />
      <Column {...{ BASE, SCALE, size }} i={4} at={t.r1383} ps={1383} color={THEME.emerald} name={zh ? ["併入其他修正", "重跑全部測試"] : ["other fixes,", "all tests rerun"]} mhz="723 MHz" mhzAt={t.mhz} />

      {/* which path is the slowest now */}
      <T x={RX} y={20} size={28} weight={700}>{zh ? "最慢的路徑" : "Slowest path"}</T>
      <g opacity={0.6}>
        <T x={RX + 70} y={70} size={30} weight={600}>{zh ? "I/O 端的寬度轉換" : "width converter, I/O side"}</T>
      </g>
      <Mark x={RX + 30} y={70} ok scale={0.5} />
      <Appear at={t.second}>
        <Appear at={-1} until={t.r1381}><Arrow points={[[RX + 6, 126], [RX + 50, 126]]} color={THEME.red} width={5} /></Appear>
        <Appear at={t.r1381}><Mark x={RX + 30} y={126} ok scale={0.5} /></Appear>
        <Appear at={t.second} until={t.next}>
          <T x={RX + 70} y={126} size={30} weight={700}>{zh ? "原本第二慢的" : "was second"}</T>
        </Appear>
        <Appear at={t.next + 0.35}>
          <T x={RX + 70} y={126} size={30} weight={700}>{zh ? "記憶體端的 atomic 電路" : "atomics circuit, memory side"}</T>
        </Appear>
      </Appear>
      <g transform={`translate(0 ${50 * tall})`}>
      <Appear at={t.next + 0.35}>
        <Box x={RX} y={164} w={RW} h={224} color={cut > 0.5 ? THEME.emerald : THEME.red} strokeWidth={4} />
        {/* the long path through this circuit */}
        <line x1={RX + 26} x2={RX + RW - 26} y1={338} y2={338} stroke={THEME.textSecondary} strokeWidth={3} />
        {Array.from({ length: 14 }, (_, i) => {
          const w = (RW - 96) / 14;
          const c = cut > 0.5 ? THEME.cobalt : THEME.red;
          return <rect key={i} x={RX + 48 + i * w + 2} y={320} width={w - 4} height={36} rx={5} fill="#16213A" stroke={c} strokeWidth={2.5} />;
        })}
      </Appear>
      {steps.map(([name, when], i) => {
        const x = RX + 42 + i * 212;
        return (
          <Appear key={name} at={Math.max(when, t.next + 0.35)}>
            <Box x={x} y={222} w={170} h={64} color={THEME.textSecondary} fill="#16213A" />
            <T x={x + 85} y={254} size={30} weight={700} anchor="middle">{name}</T>
            {i < 2 ? <Arrow points={[[x + 174, 254], [x + 208, 254]]} /> : null}
          </Appear>
        );
      })}
      <Appear at={t.whole}>
        <T x={RX + RW / 2} y={190} size={26} weight={700} anchor="middle">{zh ? "中間不能被打斷" : "nothing may interrupt it"}</T>
        <rect x={RX + 28} y={212} width={RW - 56} height={84} rx={14} fill="none" stroke={THEME.textPrimary} strokeWidth={3} strokeDasharray="9 7" />
      </Appear>
      <Appear at={t.spot}>
        <Arrow points={[[RX + RW / 2, 424], [RX + RW / 2, 384]]} color={THEME.amber} width={4} />
        <T x={RX + RW / 2} y={444} size={28} weight={700} color={THEME.amber} anchor="middle">
          {zh ? "切在長路徑的中間" : "the middle of the long path"}
          <tspan fillOpacity={cut}>{zh ? "：加一級暫存器" : ": one register stage"}</tspan>
        </T>
      </Appear>
      <Appear at={t.cut}>
        <Stagebar x={RX + RW / 2} y={306} h={64} added />
      </Appear>
      </g>
      <Appear at={t.trip + 0.35}>
        <T x={RX + RW / 2} y={492} size={28} weight={600} anchor="middle">{zh ? "離開核心的記憶體存取：去、回各多 1 週期" : "accesses that leave the core: +1 cycle each way"}</T>
      </Appear>

      {/* what a program sees */}
      <Appear at={t.mark}>
        <T x={0} y={580} size={34} weight={700}>CoreMark</T>
      </Appear>
      <Appear at={t.cycles}>
        <T x={230} y={580} size={30} weight={600} color={THEME.textSecondary}>{zh ? "週期數" : "cycles"}</T>
        <T x={440} y={580} size={34} weight={700}>718,855</T>
        <Arrow points={[[596, 580], [666, 580]]} width={4} />
        <T x={690} y={580} size={34} weight={700}>718,572</T>
        <T x={858} y={580} size={30} weight={600} color={THEME.textSecondary}>{zh ? "幾乎沒變" : "almost the same"}</T>
      </Appear>
      <Appear at={t.time}>
        <T x={230} y={652} size={zh ? 30 : 26} weight={600} color={THEME.textSecondary}>{zh ? "執行時間" : "execution time"}</T>
        <rect x={440} y={626} width={520} height={22} rx={4} fill={THEME.textMuted} fillOpacity={0.5} />
        <rect x={440} y={656} width={520 * 0.874} height={22} rx={4} fill={THEME.emerald} />
        <T x={984} y={654} size={40} weight={700} color={THEME.emerald}>{zh ? "短 12.6%" : "12.6% shorter"}</T>
      </Appear>
      <Appear at={t.core}>
        <Box x={1350} y={552} w={458} h={128} color={THEME.emerald} strokeWidth={3} />
        <Lines x={1579} y={616} lines={zh ? ["兩處時序修改", "都沒有動到 CPU 的 pipeline"] : ["neither timing fix", "touched the CPU's pipeline"]} size={30} weight={700} />
      </Appear>
      <Appear at={-1} until={t.r1381}><Source>{zh ? "tt，pre-layout" : "tt, pre-layout"}</Source></Appear>
      <Appear at={t.r1381 + 0.35}><Source>{zh ? "tt，pre-layout；最後兩格另含不是為了時序做的 patch（0060～0069、0060～0077）；執行時間由週期數 × 週期換算" : "tt, pre-layout; the last two columns also contain patches not made for timing (0060–0069, 0060–0077); time = cycles × period"}</Source></Appear>
    </Stage>
  );
};
