import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, CodeCard, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";

/* evidence/result_print.txt, lines 2, 13 and 15. */
const REPORT = [' "status": "mismatch",', '  "index": 545,', '   "pc 0x100000424 != 0x100000428",'];
/* output/scratch/ep04_evidence/rtl/rvfi.trace:550-552 (address and instruction) */
const RTL: Array<[string, string]> = [["0x100000422", "dfed"], ["0x100000424", "00eb2023"], ["0x100000428", "842a"]];
/* output/scratch/ep04_evidence/spike/console.log, the committed lines 1215, 1217 and 1219; 1217 also in evidence/spike_glued_lines.txt */
const SPIKE = [
  "core   0: 3 0x0000000100000422 (0xdfed)",
  "core   0: 3 0x0000000100000424 (0x00eb2023) mem 0x0000000010000000 0x00000052",
  "core   0: 3 0x0000000100000428 (0x842a) x8  0x0000000100000a08",
];

/** The letter that the program printed into the log, in front of the line. */
export const Stray: React.FC<{ x: number; y: number; on: number; size?: number; opacity?: number }> = ({ x, y, on, size = 22, opacity = 1 }) => (
  <g opacity={opacity}>
    <rect x={x - size * (0.64 + 0.36 * on)} y={y - size * (0.7 + 0.35 * on)} width={size * (0.64 + 0.36 * on)} height={size * (1.4 + 0.7 * on)} rx={5} fill={THEME.amber} fillOpacity={0.35 * on} stroke={THEME.amber} strokeOpacity={on} strokeWidth={2.5} />
    <T x={x - size * (0.32 + 0.18 * on)} y={y} size={size * (1 + 0.35 * on)} weight={on > 0.5 ? 700 : 500} mono color={on > 0.5 ? THEME.amber : THEME.textPrimary} anchor="middle">R</T>
  </g>
);

const PY = 226;
const ROW = 56;
const rowY = (i: number) => PY + 60 + (i + 0.5) * ROW;
const PH = 60 + 3 * ROW + 10;
const LW = 570;
const SX = 676;
const SW = W - SX;
const CORE_X = SX + 52;
const FY = 526;
const FH = 108;
const CELLS = ["0", "1", "2", "…", "543", "544", "545"];

export const Ch02S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const event = at("一行紀錄算一個事件", "Each log line is one event");
  const stop = at("比對停在第 545 個事件", "the comparison stops at event 545");
  const pcs = at("兩邊的指令位址不同", "the two instruction addresses differ");
  const jump = at("是 CPU 跳錯地方了嗎", "Did the CPU jump");
  const look = at("先看紀錄", "Look at the log first");
  const store = at("把字母 R 寫進 UART", "writes the letter R");
  const uart = at("也就是把文字一個一個", "the serial port that sends");
  const also = at("Spike 其實也執行了", "Spike did execute");
  const prints = at("只是 Spike 把程式要印", "But Spike also prints");
  const stuck = at("黏在那一行的最前面", "stuck to the front of that line");
  const unknown = at("比對程式認不得", "The comparison tool didn't");
  const drop = at("就漏掉了", "dropped it");
  const notCpu = at("錯的不是 CPU", "was not the CPU's fault");
  const notSpike = at("也不是 Spike", "not Spike's either");
  const way = at("而是我們收集紀錄", "It was the way we");
  const on = useAppear(stuck);
  const dropped = useAppear(drop);
  const storeOn = useAppear(store);
  const reach = CELLS.map((_, i) => interpolate(sec, [event + (i * (stop - event)) / 6, event + (i * (stop - event)) / 6 + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  // The tape stands in the middle until the report needs the room.
  const shift = interpolate(sec, [stop + 0.6, stop + 1.3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });

  return (
    <Stage scene={scene}>
      {/* how far the comparison gets */}
      <g transform={`translate(${-395 * shift} ${240 * shift})`}>
      <T x={866} y={26} size={30} weight={700}>{zh ? "陣列加總程式，會印字的版本" : "The array-sum program, printing version"}</T>
      {CELLS.map((c, i) => {
        const bad = i === 6;
        const col = bad ? THEME.red : THEME.emerald;
        return (
          <g key={c}>
            <rect x={866 + i * 136} y={58} width={126} height={62} rx={8} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeOpacity={0.5} strokeWidth={2} />
            <g opacity={reach[i]}>
              <rect x={866 + i * 136} y={58} width={126} height={62} rx={8} fill={col} fillOpacity={0.2} stroke={col} strokeWidth={bad ? 4 : 2.5} />
              <T x={866 + i * 136 + (c === "…" ? 63 : 42)} y={89} size={28} weight={700} mono anchor="middle">{c}</T>
              {c === "…" ? null : <T x={866 + i * 136 + 100} y={89} size={32} weight={700} color={col} anchor="middle">{bad ? "≠" : "="}</T>}
            </g>
          </g>
        );
      })}
      </g>
      <Appear at={stop + 1.3}>
        <CodeCard x={0} y={0} w={800} title={zh ? "比對程式的輸出，節錄" : "output of the comparison tool, excerpt"} lines={REPORT} size={26} colors={[undefined, undefined, undefined]} />
      </Appear>
      <Appear at={Math.max(pcs, stop + 1.6)}>
        <rect x={8} y={64 + 2 * 40.3} width={784} height={40.3} rx={6} fill={THEME.red} fillOpacity={0.24} stroke={THEME.red} strokeWidth={2} />
      </Appear>
      <Appear at={jump}>
        <T x={866} y={166} size={36} weight={700} color={THEME.red}>{zh ? "是 CPU 跳錯地方了嗎？" : "Did the CPU jump to the wrong place?"}</T>
      </Appear>

      {/* the two logs */}
      <Appear at={look}>
        <Box x={0} y={PY} w={LW} h={PH} fill="#060A14" />
        <T x={24} y={PY + 30} size={26} weight={700} color={THEME.cyan}>{zh ? "CVA6 RTL 的紀錄" : "CVA6 RTL log"}</T>
        <line x1={0} x2={LW} y1={PY + 56} y2={PY + 56} stroke={THEME.borderSubtle} strokeWidth={2} />
      </Appear>
      <Appear at={store}>
        <rect x={8} y={rowY(1) - 24} width={LW - 16} height={48} rx={6} fill={THEME.cobalt} fillOpacity={0.26} stroke={THEME.cobalt} strokeWidth={2} />
        <T x={LW - 24} y={rowY(1)} size={26} weight={700} anchor="end">R → UART</T>
      </Appear>
      <Appear at={look}>
        {RTL.map(([pc, insn], i) => (
          <g key={pc}>
            <T x={24} y={rowY(i)} size={26} mono>{pc}</T>
            <T x={224} y={rowY(i)} size={26} mono color={THEME.textMuted}>{insn}</T>
          </g>
        ))}
      </Appear>
      <Appear at={also}>
        <Box x={SX} y={PY} w={SW} h={PH} fill="#060A14" />
        <T x={SX + 24} y={PY + 30} size={26} weight={700}>{zh ? "Spike 的紀錄" : "Spike log"}</T>
        <line x1={SX} x2={W} y1={PY + 56} y2={PY + 56} stroke={THEME.borderSubtle} strokeWidth={2} />
        {SPIKE.map((l, i) => (
          <T key={l} x={CORE_X} y={rowY(i)} size={22} mono color={i === 1 && dropped > 0.5 ? THEME.textMuted : THEME.textPrimary}>{l}</T>
        ))}
        <Stray x={CORE_X} y={rowY(1)} on={on} />
        <g opacity={1 - dropped}>
          <Arrow points={[[LW + 4, rowY(1)], [SX - 4, rowY(1)]]} color={THEME.emerald} width={4} />
          <T x={(LW + SX) / 2} y={rowY(1) - 28} size={34} weight={700} color={THEME.emerald} anchor="middle">=</T>
        </g>
      </Appear>
      <Appear at={drop}>
        <line x1={CORE_X + 2} x2={W - 32} y1={rowY(1)} y2={rowY(1)} stroke={THEME.red} strokeWidth={4} />
        <Arrow points={[[LW + 4, rowY(1)], [SX - 4, rowY(2)]]} color={THEME.red} width={5} />
        <T x={(LW + SX) / 2 + 18} y={rowY(1) - 10} size={38} weight={700} color={THEME.red} anchor="middle">≠</T>
      </Appear>

      {/* where the printed text goes */}
      <Appear at={uart}>
        <Box x={296} y={FY} w={LW - 296} h={FH} color={THEME.textMuted} />
        <Lines x={(296 + LW) / 2} y={FY + 34} lines={[zh ? "UART：一次一個字元" : "UART: one at a time"]} size={24} />
        <T x={(296 + LW) / 2} y={FY + 76} size={28} weight={700} mono color={THEME.amber} anchor="middle">R E S U L …</T>
      </Appear>
      <Appear at={prints}>
        <Arrow points={[[136, FY - 6], [136, PY + PH + 6]]} color={THEME.textPrimary} width={4} />
        <Box x={0} y={FY} w={272} h={FH} color={THEME.cyan} />
        <Lines x={136} y={FY + FH / 2} lines={zh ? ["執行紀錄", "單獨一個檔案"] : ["execution log", "in its own file"]} size={26} />
        <Arrow points={[[SX + 136, FY - 6], [SX + 136, PY + PH + 6]]} color={THEME.textPrimary} width={4} />
        <Box x={SX} y={FY} w={272} h={FH} color={THEME.textPrimary} />
        <Lines x={SX + 136} y={FY + FH / 2} lines={zh ? ["執行紀錄"] : ["execution log"]} size={26} />
        <Arrow points={[[SX + 456, FY - 6], [SX + 456, PY + PH + 6]]} color={THEME.amber} width={4} />
        <Box x={SX + 296} y={FY} w={320} h={FH} color={THEME.amber} />
        <Lines x={SX + 456} y={FY + 34} lines={[zh ? "程式要印的字" : "the program's output"]} size={26} />
        <T x={SX + 456} y={FY + 76} size={28} weight={700} mono color={THEME.amber} anchor="middle">R E S U L …</T>
        <T x={SX + 296} y={PY + PH + 31} size={24} weight={700} color={THEME.amber} anchor="middle">{zh ? "同一份檔案" : "same file"}</T>
      </Appear>
      <Appear at={unknown}>
        <Box x={SX + 640} y={FY} w={SW - 640} h={FH} color={THEME.red} />
        <Lines x={SX + 640 + (SW - 640) / 2} y={FY + FH / 2} lines={zh ? ["比對程式只認得 core", "開頭的行：這行漏掉了"] : ["The tool only reads lines that", "start with core: this one is lost"]} size={26} />
      </Appear>

      {/* whose fault */}
      {[
        { t: notCpu, x: 0, w: 570, label: zh ? "CVA6 沒有錯" : "CVA6: not at fault", ok: true },
        { t: notSpike, x: 594, w: 570, label: zh ? "Spike 沒有錯" : "Spike: not at fault", ok: true },
        { t: way, x: 1188, w: 620, label: zh ? "錯在收集紀錄的方式" : "How we collected the log", ok: false },
      ].map((c) => (
        <Appear key={c.x} at={c.t}>
          <rect x={c.x} y={664} width={c.w} height={64} rx={32} fill={c.ok ? THEME.emerald : THEME.red} fillOpacity={0.16} stroke={c.ok ? THEME.emerald : THEME.red} strokeWidth={3} />
          <T x={c.x + 36} y={696} size={32} weight={700}>{c.label}</T>
          <Mark x={c.x + c.w - 56} y={696} ok={c.ok} scale={0.6} />
        </Appear>
      ))}
      <Appear at={look}>
        <Source>{zh ? "事件從 0 開始數。RTL 的紀錄只列位址與指令；Spike 的紀錄只列提交的行" : "Events are counted from 0. RTL log: address and instruction only; Spike log: committed lines only"}</Source>
      </Appear>
    </Stage>
  );
};
