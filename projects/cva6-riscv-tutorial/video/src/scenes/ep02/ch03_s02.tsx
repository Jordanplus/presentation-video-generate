import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, InsnCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";
import { LineCells } from "./ch02_s01";
import { HIT, MISS, Tile } from "./ch03_s01";

const CACHE = { x: 190, w: 800 };
const SLOT = { x: 726, w: 236 };
const GATE = 684;
const LINE = { x: 226, w: 400 };
const PIPE = { x: 1010, w: 390, h: 92 };
const MEM = { x: 1420, w: 388 };

/* The experiment: what memory does in every cycle of one line, then the numbers. */
const PIC = 316;
const U = 27;
const COL = { miss: 1140, one: 1430, two: 1690 };
const ROW = [494, 626];

export const Ch03S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    bus: at("一次只能傳 16 byte", "carries only 16 bytes"),
    beat: at("叫做一個 beat", "called a beat"),
    four: at("就是 4 個 beat", "makes four beats"),
    all: at("才開始把資料寫進", "before it starts writing"),
    ld: at("同時交給 ld", "handing the data"),
    exp: at("這可以用實驗確認", "We can confirm"),
    slow: at("每個 beat 都多等", "wait 5 extra cycles"),
    from: at("每次 miss 從多 15", "The cost of a miss"),
    to: at("變成多 35 個", "to 35, an increase"),
    why: at("剛好增加 4 乘 5", "an increase of 4 times 5"),
    second: at("那第二遍呢", "And the second pass"),
    still: at("還是 318", "Still 318"),
    cached: at("資料已經在 cache 裡", "The data is already in"),
  };
  // The beats cross the bus one after the other; the fourth is in just before the cache starts writing.
  const start = t.four + 0.5;
  const step = (t.all - 0.3 - start) / 4;
  const lands = (i: number) => start + (i + 1) * step;
  const open = useAppear(t.all);
  // The picture has the whole canvas until the experiment needs the lower half.
  const tall = 1 - useAppear(t.exp);
  const PH = 364 + 336 * tall;
  const BH = 60 + 56 * tall;
  const BY = (i: number) => 74 + i * (70 + 78 * tall); // the four beats, in memory and in the D-cache
  const pipeY = PH / 2 - 26;
  const LD_Y = BY(2) + BH + 5;
  const lineY = 112 + 60 * tall;
  const named = useAppear(t.beat);
  const block = (x: number, y: number, w: number, i: number, h = BH) => (
    <g>
      <g opacity={1 - named}><Tile x={x} y={y} w={w} h={h} lines={[zh ? "16 byte" : "16 bytes"]} color={MISS} size={28} /></g>
      <g opacity={named}><Tile x={x} y={y} w={w} h={h} lines={[`beat ${i + 1}`]} color={MISS} size={28} /></g>
    </g>
  );
  const num = (x: number, y: number, v: string, color: string = THEME.textPrimary) => (
    <T x={x} y={y} size={42} weight={700} color={color} anchor="middle">{v}</T>
  );
  const cells = (row: number, wait: number) =>
    [0, 1, 2, 3].map((i) => {
      const x = PIC + i * (wait + 1) * U;
      return (
        <Appear key={i} at={(row ? t.slow : t.exp) + 0.5 + i * 0.4}>
          {wait ? <rect x={x + 2} y={ROW[row] - 26} width={wait * U - 4} height={52} rx={6} fill="url(#empty-slot)" stroke={THEME.textMuted} strokeWidth={2} /> : null}
          {wait ? <T x={x + (wait * U) / 2} y={ROW[row]} size={28} weight={700} anchor="middle">{String(wait)}</T> : null}
          <rect x={x + wait * U + 2} y={ROW[row] - 26} width={U - 4} height={52} rx={5} fill={MISS} />
        </Appear>
      );
    });

  return (
    <Stage scene={scene}>
      <Box x={CACHE.x} y={0} w={CACHE.w} h={PH} color={THEME.borderGlow} />
      <T x={CACHE.x + 26} y={34} size={32} weight={700}>D-cache</T>
      <InsnCell x={0} y={LD_Y - 34} w={128} h={68} insn="ld" />
      <Box x={MEM.x} y={0} w={MEM.w} h={PH} color={THEME.textSecondary} />
      <T x={MEM.x + 26} y={34} size={32} weight={700}>{zh ? "記憶體" : "Memory"}</T>
      <T x={MEM.x + MEM.w - 24} y={36} size={24} color={THEME.textMuted} anchor="end">{zh ? "一條 line：64 byte" : "one line: 64 bytes"}</T>

      {/* the bus */}
      <rect x={PIPE.x} y={pipeY} width={PIPE.w} height={PIPE.h} rx={10} fill={THEME.cobalt} fillOpacity={0.16} stroke={sec >= t.bus ? THEME.textPrimary : THEME.cobalt} strokeWidth={3} />
      <T x={PIPE.x + PIPE.w / 2} y={pipeY - 30} size={30} weight={700} anchor="middle">{zh ? "匯流排" : "bus"}</T>
      <Appear at={t.bus}>
        <T x={PIPE.x + PIPE.w / 2} y={pipeY + PIPE.h + 32} size={28} weight={700} anchor="middle">{zh ? "一次 16 byte（128 bit）" : "16 bytes (128 bits)"}</T>
        {zh ? null : <T x={PIPE.x + PIPE.w / 2} y={pipeY + PIPE.h + 68} size={28} weight={700} anchor="middle">at a time</T>}
      </Appear>
      <Appear at={t.beat}>
        <T x={PIPE.x + PIPE.w / 2} y={pipeY - 76} size={28} weight={700} color={MISS} anchor="middle">{zh ? "傳一次＝一個 beat" : "one transfer = one beat"}</T>
      </Appear>

      {/* the four slots, and the gate behind them */}
      <T x={SLOT.x + SLOT.w / 2} y={36} size={24} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "等 4 個都到齊" : "wait for all four"}</T>
      {[0, 1, 2, 3].map((i) => {
        const p = interpolate(sec, [lands(i) - step, lands(i)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const left = interpolate(sec, [lands(i) - step, lands(i) - step + 0.3], [1, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <g key={i}>
            <rect x={SLOT.x} y={BY(i)} width={SLOT.w} height={BH} rx={8} fill={THEME.bgDeep} stroke="rgba(148,163,184,0.5)" strokeWidth={2} strokeDasharray="8 7" />
            <g opacity={left}>{block(MEM.x + 60, BY(i), MEM.w - 120, i)}</g>
            {p > 0 && p < 1 ? block(PIPE.x + (PIPE.w - 160) * (1 - p), pipeY + 16, 160, i, 60) : null}
            <Appear at={lands(i) - 0.15}>{block(SLOT.x, BY(i), SLOT.w, i)}</Appear>
          </g>
        );
      })}
      <rect x={GATE - 6} y={BY(0) - 8} width={12} height={(BY(3) + BH - BY(0) + 16) * (1 - open) + 34 * open} rx={3} fill={open > 0 ? THEME.emerald : THEME.textSecondary} />
      <Appear at={t.all}><rect x={GATE - 6} y={BY(3) + BH - 26} width={12} height={34} rx={3} fill={THEME.emerald} /></Appear>

      {/* a line of the cache */}
      <rect x={LINE.x} y={lineY} width={LINE.w} height={70} rx={6} fill="none" stroke="rgba(148,163,184,0.5)" strokeWidth={2} strokeDasharray="8 7" />
      <Appear at={t.all}><LineCells x={LINE.x} y={lineY} cw={LINE.w / 8} h={70} first={9} size={26} color={() => HIT} /></Appear>
      <T x={LINE.x} y={lineY - 26} size={24} color={THEME.textMuted}>{zh ? "cache 裡的一條 line" : "one line in the cache"}</T>
      <Appear at={t.all}><Arrow points={[[718, lineY + 35], [LINE.x + LINE.w + 6, lineY + 35]]} color={THEME.emerald} width={4} /></Appear>
      <Appear at={t.ld}>
        <Arrow points={[[718, LD_Y], [134, LD_Y]]} color={THEME.emerald} width={4} />
        <T x={LINE.x} y={LD_Y + 34} size={26} weight={700} color={THEME.emerald}>{zh ? <>資料交給 <Code>ld</Code></> : "data to the load"}</T>
      </Appear>

      {/* the experiment */}
      <Appear at={t.exp + 0.35}>
        <T x={0} y={412} size={26} weight={700}>{zh ? "每個 beat 多等" : "Wait per beat"}</T>
        <T x={PIC} y={412} size={26} weight={700}>{zh ? "記憶體送出一條 line" : "Memory sends one line"}</T>
        <line x1={0} x2={1808} y1={440} y2={440} stroke={THEME.borderSubtle} strokeWidth={2} />
        <T x={0} y={ROW[0]} size={34} weight={700}>{zh ? "0 週期" : "0 cycles"}</T>
        {cells(0, 0)}
      </Appear>
      <Appear at={t.slow}>
        <T x={0} y={ROW[1]} size={34} weight={700}>{zh ? "5 週期" : "5 cycles"}</T>
        {cells(1, 5)}
      </Appear>
      <Appear at={t.from}>
        <T x={COL.miss} y={412} size={26} weight={700} anchor="middle">{zh ? "每次 miss 多花" : "Extra per miss"}</T>
        {num(COL.miss, ROW[0], "15")}
      </Appear>
      <Appear at={t.to}>{num(COL.miss, ROW[1], "35", MISS)}</Appear>
      <Appear at={t.why}>
        <Arrow points={[[COL.miss, ROW[0] + 30], [COL.miss, ROW[1] - 30]]} color={MISS} width={4} />
        <T x={COL.miss + 20} y={560} size={28} weight={700} color={MISS}>+ 4 × 5</T>
      </Appear>
      <Appear at={t.to}>
        <T x={COL.one} y={412} size={26} weight={700} anchor="middle">{zh ? "第一遍" : "First pass"}</T>
        {num(COL.one, ROW[0], "428")}
        {num(COL.one, ROW[1], "568", MISS)}
      </Appear>
      <Appear at={t.second}>
        <T x={COL.two} y={412} size={26} weight={700} anchor="middle">{zh ? "第二遍" : "Second pass"}</T>
        {num(COL.two, ROW[0], "318")}
      </Appear>
      <Appear at={t.still}>
        {num(COL.two, ROW[1], "318", HIT)}
        <rect x={COL.two - 70} y={ROW[0] - 38} width={140} height={ROW[1] - ROW[0] + 76} rx={14} fill="none" stroke={HIT} strokeWidth={4} />
      </Appear>
      <Appear at={t.cached}>
        <T x={1808} y={700} size={28} weight={700} color={HIT} anchor="end">{zh ? "資料已經在 cache 裡，不用等記憶體" : "already in the cache: no wait for memory"}</T>
      </Appear>
      <Appear at={t.exp}>
        <Source>{zh ? "RTL 模擬，簡化的記憶體模型；單位：週期" : "RTL simulation, simplified memory model; unit: cycles"}</Source>
      </Appear>
    </Stage>
  );
};
