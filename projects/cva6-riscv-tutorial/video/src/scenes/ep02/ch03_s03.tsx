import React from "react";
import { Appear, Arrow, Box, cueAt, EmptyCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";
import { HIT, MISS } from "./ch03_s01";

const CACHE = { x: 250, w: 930, h: 622 };
const MEM = { x: 1500, w: 308 };
const RH = 54;
const rowY = (i: number) => 104 + i * 64;
const COLS = [
  { x: 330, w: 130 },
  { x: 472, w: 390 },
  { x: 874, w: 280 },
];
const LINES = Array.from({ length: 9 }, (_, i) => `0x1_0000_${(0x1040 + i * 64).toString(16)}`);
const NINTH_Y = 648;

const Load: React.FC<{ y: number; n: number }> = ({ y, n }) => (
  <g>
    <rect x={0} y={y} width={150} height={RH} rx={10} fill={HIT} fillOpacity={0.2} stroke={HIT} strokeWidth={2.5} />
    <T x={75} y={y + RH / 2} size={28} weight={700} color={HIT} mono anchor="middle">{`ld ${n}`}</T>
  </g>
);

export const Ch03S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    next: at("先去要下一條", "can we ask for the next one"),
    know: at("但是 D-cache 必須記得", "but the D-cache has to"),
    table: at("記錄這件事的表", "The table that remembers"),
    name: at("全名是", "short for"),
    fill: at("就填一筆", "fills in one entry"),
    line: at("在等哪一條 line", "which line we are"),
    load: at("交給哪一條 load", "which load should"),
    eight: at("有 8 筆 MSHR", "has 8 MSHRs"),
    many: at("同時記住 8 個", "keep track of up to"),
    full: at("8 筆都用完了", "When all eight"),
    queue: at("新的 miss 就得排隊", "a new miss has to"),
    free: at("等前面有一筆", "until one of them"),
  };
  const enter = t.free + 1.1;
  const freed = useAppear(t.free);
  // Rows 1 and 2 with the count of entries, the rest when the table is said to be full.
  const from = (i: number) => (i === 0 ? t.fill : i < 3 ? t.many + (i - 1) * 0.8 : t.full + (i - 3) * 0.12);
  const field = (row: number, col: number, text: string, color: string, mono = false) => (
    <g>
      <rect x={COLS[col].x} y={rowY(row)} width={COLS[col].w} height={RH} rx={8} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={2.5} />
      <T x={COLS[col].x + COLS[col].w / 2} y={rowY(row) + RH / 2} size={28} weight={700} color={color} mono={mono} anchor="middle">{text}</T>
    </g>
  );
  const yes = zh ? "是" : "yes";
  const request = (i: number) => <Arrow points={[[CACHE.x + CACHE.w + 6, rowY(i) + RH / 2], [MEM.x - 6, rowY(i) + RH / 2]]} color={MISS} width={4} />;

  return (
    <Stage scene={scene}>
      <Box x={CACHE.x} y={0} w={CACHE.w} h={CACHE.h} color={THEME.borderGlow} />
      <T x={CACHE.x + 24} y={34} size={32} weight={700}>D-cache</T>
      <Box x={MEM.x} y={0} w={MEM.w} h={CACHE.h} color={THEME.textSecondary} />
      <T x={MEM.x + 24} y={34} size={32} weight={700}>{zh ? "記憶體" : "Memory"}</T>
      <T x={(CACHE.x + CACHE.w + MEM.x) / 2} y={34} size={26} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "匯流排" : "bus"}</T>

      {/* one miss under way, and the wish for the next line */}
      <g opacity={1 - freed}>
        <Load y={rowY(0)} n={1} />
      </g>
      <Appear at={-1} until={t.fill}>
        <Arrow points={[[156, rowY(0) + RH / 2], [CACHE.x - 6, rowY(0) + RH / 2]]} color={HIT} width={4} />
      </Appear>
      <Appear at={-1} until={t.free}>{request(0)}</Appear>
      <Appear at={-1} until={t.table}>
        <T x={CACHE.x + CACHE.w / 2} y={rowY(0) + RH / 2} size={30} weight={700} color={MISS} anchor="middle">{zh ? "在等一條 line" : "waiting for a line"}</T>
      </Appear>
      <Appear at={t.next} until={t.table}>
        <Load y={rowY(1)} n={2} />
        <Arrow points={[[156, rowY(1) + RH / 2], [CACHE.x - 6, rowY(1) + RH / 2]]} color={HIT} width={4} />
        <T x={CACHE.x + CACHE.w / 2} y={rowY(1) + RH / 2} size={30} weight={700} color={MISS} anchor="middle">{zh ? "先要下一條？" : "ask for the next one now?"}</T>
        <Arrow points={[[CACHE.x + CACHE.w + 6, rowY(1) + RH / 2], [MEM.x - 6, rowY(1) + RH / 2]]} color={MISS} width={4} dashed />
      </Appear>
      <Appear at={t.know} until={t.table}>
        <rect x={CACHE.x + 130} y={300} width={CACHE.w - 260} height={190} rx={12} fill={THEME.bgDeep} stroke={THEME.textPrimary} strokeWidth={3} strokeDasharray="10 8" />
        {(zh ? ["在等什麼？", "資料回來要交給誰？"] : ["What am I waiting for?", "Who gets the data?"]).map((l, i) => (
          <T key={l} x={CACHE.x + CACHE.w / 2} y={364 + i * 62} size={36} weight={700} anchor="middle">{l}</T>
        ))}
      </Appear>

      {/* the table */}
      <Appear at={t.table + 0.35}>
        <T x={COLS[1].x} y={34} size={32} weight={700}>MSHR</T>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <g key={i}>
            <T x={300} y={rowY(i) + RH / 2} size={28} color={THEME.textSecondary} mono anchor="middle">{String(i)}</T>
            {COLS.map((c) => (
              <rect key={c.x} x={c.x} y={rowY(i)} width={c.w} height={RH} rx={8} fill={THEME.bgDeep} stroke="rgba(148,163,184,0.35)" strokeWidth={2} />
            ))}
          </g>
        ))}
        {(zh ? ["使用中？", "在等哪一條 line", "交給哪一條 load"] : ["in use?", "which line", "which load"]).map((h, i) => (
          <T key={h} x={COLS[i].x + COLS[i].w / 2} y={80} size={24} color={THEME.textMuted} anchor="middle">{h}</T>
        ))}
      </Appear>
      <Appear at={t.name}>
        <T x={COLS[1].x + 122} y={36} size={26} color={THEME.textSecondary}>miss status holding register</T>
      </Appear>
      <Appear at={t.eight} until={t.full}>
        <rect x={278} y={rowY(0) - 8} width={44} height={8 * 64 + 6} rx={10} fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
      </Appear>

      {/* the entries */}
      <Appear at={t.fill} until={t.free}>{field(0, 0, yes, MISS)}</Appear>
      <Appear at={t.line} until={t.free}>{field(0, 1, LINES[0], MISS, true)}</Appear>
      <Appear at={t.load} until={t.free}>{field(0, 2, "ld 1", HIT, true)}</Appear>
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <Appear key={i} at={from(i)}>
          <Load y={rowY(i)} n={i + 1} />
          {field(i, 0, yes, MISS)}
          {field(i, 1, LINES[i], MISS, true)}
          {field(i, 2, `ld ${i + 1}`, HIT, true)}
          {request(i)}
        </Appear>
      ))}

      {/* the ninth */}
      <Appear at={t.queue} until={enter}>
        <Load y={NINTH_Y} n={9} />
      </Appear>
      <Appear at={t.queue} until={t.free}>
        <EmptyCell x={CACHE.x} y={NINTH_Y} w={330} h={RH} />
        <rect x={CACHE.x + 20} y={NINTH_Y + 9} width={290} height={RH - 18} rx={8} fill={THEME.bgCardSolid} />
        <T x={CACHE.x + 165} y={NINTH_Y + RH / 2} size={26} weight={700} color={THEME.red} anchor="middle">{zh ? "8 筆都滿了：排隊" : "all 8 taken: wait"}</T>
      </Appear>
      <Appear at={t.free + 0.35}>
        <T x={CACHE.x} y={NINTH_Y + RH / 2} size={28} weight={700}>{zh ? <><Code>ld 1</Code> 完成，空出第 0 筆，輪到 <Code>ld 9</Code></> : <><Code>ld 1</Code> finished: entry 0 is free for <Code>ld 9</Code></>}</T>
      </Appear>
      <Appear at={enter}>
        <Load y={rowY(0)} n={9} />
        {field(0, 0, yes, MISS)}
        {field(0, 1, LINES[8], MISS, true)}
        {field(0, 2, "ld 9", HIT, true)}
        {request(0)}
        <rect x={COLS[0].x - 7} y={rowY(0) - 7} width={COLS[2].x + COLS[2].w - COLS[0].x + 14} height={RH + 14} rx={12} fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
      </Appear>
      <Appear at={t.fill}>
        <Source>{zh ? "位址與 load 的編號是示意；欄位只畫兩項主要內容" : "Addresses and load numbers are an example; only the main fields are drawn"}</Source>
      </Appear>
    </Stage>
  );
};
