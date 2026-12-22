import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Stage, T, useAppear } from "../../components/kit";
import { Replay, replayHeight, replayWidth } from "../../components/Replay";
import { THEME } from "../../theme";
import type { Lang, SceneProps } from "../../types";
import { HIT } from "../ep02/ch01_s03";
import { PageTable } from "../ep02/ch06_s01";

/** The end of the console log of the RTL run: build/rtl_linux/console.log, lines 303 to 307. Behind the prompt the
 *  simulator has written its own statistics into the same line; they are left out. */
export const RTL_CONSOLE = ["CVA6-MMU: sv39", "CVA6-MEM-KB: 220272", "CVA6-KERNEL: 6.18.63", "CVA6-SOC-BOOT-OK", "~ # "] as const;

const SIZE = 40;
const COLS = 30;
export const TERM_W = replayWidth(COLS, SIZE);
export const TERM_H = replayHeight(RTL_CONSOLE.length, SIZE);

/** The Linux prompt of the RTL run, also at the end of the episode. */
export const LinuxPrompt: React.FC<{ lang: Lang; x: number; y: number }> = ({ lang, x, y }) => (
  <Replay
    lang={lang}
    x={x}
    y={y}
    cols={COLS}
    rows={RTL_CONSOLE.length}
    size={SIZE}
    long="cut"
    cursor
    runs={[
      {
        at: 0,
        title: lang === "zh" ? "Linux 的命令列" : "Linux command prompt",
        capture: RTL_CONSOLE,
        steps: [{ at: -1, lines: RTL_CONSOLE.slice(0, 4) }, { at: -1, line: "~ # ", prompt: "~ # " }],
      },
    ]}
  />
);

/** What a core needs around it before it can boot Linux, in the order in which the end of the episode ticks it off. */
export const needs = (zh: boolean): Array<{ name: string; why: string }> =>
  zh
    ? [
        { name: "通往記憶體的路", why: "程式要有地方放" },
        { name: "位址表", why: "每個裝置在哪個位址" },
        { name: "計時器與中斷", why: "時間到了，要有人提醒" },
        { name: "序列埠", why: "印字的出口" },
        { name: "開機程式", why: "一開機就先執行" },
      ]
    : [
        { name: "path to memory", why: "a place for programs" },
        { name: "address map", why: "which address is what" },
        { name: "timer and interrupts", why: "keep time" },
        { name: "serial port", why: "a way out for text" },
        { name: "boot code", why: "runs first after power-on" },
      ];

export const NEED_H = 70;
/** One line of the list: an empty slot, or, from `known` on, what goes into it. */
export const Need: React.FC<{ x: number; y: number; w: number; name: string; why?: React.ReactNode; known?: number }> = ({ x, y, w, name, why, known = 1 }) => (
  <g>
    <Box x={x} y={y} w={w} h={NEED_H} color={THEME.textMuted} fill="none" dashed={known < 0.5} />
    <rect x={x + 20} y={y + 16} width={38} height={38} rx={6} fill={THEME.bgDeep} stroke={THEME.textSecondary} strokeWidth={3} />
    <g opacity={1 - known}>
      <T x={x + 92} y={y + NEED_H / 2} size={36} weight={700} color={THEME.textMuted} anchor="middle">?</T>
    </g>
    <g opacity={known}>
      <T x={x + 82} y={y + NEED_H / 2} size={32} weight={700}>{name}</T>
      <T x={x + w - 22} y={y + NEED_H / 2} size={26} color={THEME.textSecondary} anchor="end">{why}</T>
    </g>
  </g>
);

const RX = 836;
const RW = 1808 - RX;
const TW = 220;
const tileX = (i: number) => RX + 24 + i * (TW + (RW - 48 - 4 * TW) / 3);
const PY = 68;
const rowY = (i: number) => 346 + i * 82;
const LOW = 486;

export const Ch01S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    chip: at("不是一顆晶片", "It isn't running on a chip"),
    rtl: at("而是 CVA6 的 RTL", "It's running on the CVA6 RTL"),
    sim: at("跑在模擬器裡", "inside a simulator"),
    core: at("前兩集我們看完了核心", "So far we've covered"),
    alone: at("但是光有核心", "But a core alone"),
    place: at("程式要有地方放", "Programs need a place"),
    time: at("時間到了", "Something has to keep time"),
    incoming: at("外面有資料進來", "something has to report"),
    text: at("印字也要有出口", "text needs a way out"),
    question: at("所以這一集的問題是", "So here's our question"),
    which: at("要加上哪些東西", "what do you have to add"),
    back: at("最後再回到", "then come back to this"),
  };
  const known = [useAppear(t.place), useAppear(t.which), useAppear(t.time), useAppear(t.text), useAppear(t.which + 0.8)];
  const incoming = useAppear(t.incoming);
  const list = needs(zh);
  // The prompt and what executes it stand in the middle until the core needs the right half.
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const shift = interpolate(sec, [t.core - 0.5, t.core + 0.4], [(1808 - TERM_W) / 2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const tiles: Array<{ t: number; name: string; pic: React.ReactNode }> = [
    {
      t: at("pipeline、", "the pipeline"),
      name: "pipeline",
      pic: [0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={tileX(0) + 17 + i * 32} y={PY + 28} width={26} height={62} rx={5} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
      )),
    },
    {
      t: at("cache、", "the caches"),
      name: "cache",
      pic: Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={tileX(1) + 30 + (i % 4) * 40} y={PY + 20 + Math.floor(i / 4) * 27} width={40} height={27} fill={HIT} fillOpacity={0.3} stroke={HIT} strokeWidth={2} />
      )),
    },
    {
      t: at("虛擬記憶體，", "virtual memory"),
      name: zh ? "虛擬記憶體" : "virtual memory",
      pic: [0, 1, 2].map((i) => <PageTable key={i} x={tileX(2) + 22 + i * 62} y={PY + 18} w={50} h={84} />),
    },
    {
      t: at("還有特權模式", "privilege modes"),
      name: zh ? "特權模式" : "privilege modes",
      pic: ["U", "S", "M"].map((m, i) => (
        <g key={m}>
          <rect x={tileX(3) + 40} y={PY + 12 + i * 34} width={140} height={29} rx={6} fill={THEME.bgDeep} stroke={HIT} strokeWidth={2} />
          <T x={tileX(3) + 110} y={PY + 27 + i * 34} size={24} weight={700} anchor="middle">{m}</T>
        </g>
      )),
    },
  ];
  const whyTimer = zh ? <>時間到了<tspan fillOpacity={incoming}>、資料來了</tspan>，要有人提醒</> : <>keep time<tspan fillOpacity={incoming}>, report incoming data</tspan></>;

  return (
    <Stage scene={scene}>
      <g transform={`translate(${shift} 0)`}>
      <LinuxPrompt lang={lang} x={0} y={0} />
      <Appear at={t.back}>
        <Box x={0} y={0} w={TERM_W} h={TERM_H} color={THEME.textPrimary} fill="none" strokeWidth={5} />
        {/* from the whole list back to the prompt */}
        <polyline points={`${RX - 8},${rowY(0) + 4} ${RX - 26},${rowY(0) + 4} ${RX - 26},${rowY(4) + NEED_H - 4} ${RX - 8},${rowY(4) + NEED_H - 4}`} fill="none" stroke={THEME.textPrimary} strokeWidth={4} strokeLinejoin="round" />
        <Arrow points={[[RX - 26, rowY(0) + 4], [RX - 26, TERM_H / 2], [TERM_W + 8, TERM_H / 2]]} color={THEME.textPrimary} width={4} />
      </Appear>

      {/* what executes it */}
      <Appear at={t.chip}>
        <g opacity={0.8}>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${57 + i * 28},${LOW + 34} v-16 M${57 + i * 28},${LOW + 162} v16 M36,${LOW + 56 + i * 28} h-16 M162,${LOW + 56 + i * 28} h16`} stroke={THEME.textMuted} strokeWidth={5} />
          ))}
          <rect x={36} y={LOW + 34} width={126} height={128} rx={10} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={3} />
          <line x1={10} x2={188} y1={LOW + 186} y2={LOW + 10} stroke={THEME.textPrimary} strokeWidth={6} />
        </g>
        <T x={99} y={LOW + 224} size={30} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "不是晶片" : "not a chip"}</T>
      </Appear>
      <Appear at={t.rtl}>
        <rect x={300} y={LOW + 78} width={430} height={140} rx={12} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textPrimary} strokeWidth={3} />
        <T x={515} y={LOW + 148} size={40} weight={700} anchor="middle">{zh ? "CVA6 的 RTL" : "CVA6 RTL"}</T>
        <Arrow points={[[515, LOW - 6], [515, TERM_H + 6]]} color={THEME.textPrimary} width={5} />
      </Appear>
      <Appear at={t.sim}>
        <Box x={260} y={LOW} w={TERM_W - 260} h={258} color={THEME.textSecondary} fill="none" dashed strokeWidth={3} />
        <T x={300} y={LOW + 40} size={30} weight={700} color={THEME.textSecondary}>{zh ? "模擬器（Verilator）" : "simulator (Verilator)"}</T>
      </Appear>
      </g>

      {/* the core of episodes 1 and 2 */}
      <Appear at={t.core + 0.4}>
        <Box x={RX} y={0} w={RW} h={262} color={THEME.borderGlow} strokeWidth={3} />
        <T x={RX + 24} y={34} size={32} weight={700}>{zh ? "CVA6 核心" : "CVA6 core"}</T>
      </Appear>
      <Appear at={t.alone}>
        <T x={RX + RW - 24} y={34} size={28} weight={700} color={THEME.amber} anchor="end">{zh ? "只有核心，還開不了 Linux" : "alone, it can't boot Linux"}</T>
      </Appear>
      {tiles.map((p, i) => (
        <Appear key={p.name} at={p.t}>
          <rect x={tileX(i)} y={PY} width={TW} height={172} rx={10} fill="#16213A" stroke={THEME.borderSubtle} strokeWidth={2} />
          {p.pic}
          <T x={tileX(i) + TW / 2} y={PY + 144} size={26} weight={600} anchor="middle">{p.name}</T>
        </Appear>
      ))}

      {/* what is missing */}
      <Appear at={t.question}>
        <T x={RX} y={306} size={36} weight={700}>{zh ? "要補上什麼？" : "What must be added?"}</T>
      </Appear>
      <Appear at={t.alone + 0.35}>
        {list.map((n, i) => (
          <Need key={n.name} x={RX} y={rowY(i)} w={RW} name={n.name} why={i === 2 ? whyTimer : n.why} known={known[i]} />
        ))}
      </Appear>
    </Stage>
  );
};
