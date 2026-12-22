import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, InsnCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "../ep01/ch06_s01";
import { HIT, MISS } from "./ch01_s03";
import { PAGE } from "./ch04_s02";

const X0 = 330;
const U = 22.6;
const x = (c: number) => X0 + c * U;
const CARD_Y = 426;
const CARD_H = 294;
const CW = 584;
const cardX = (i: number) => i * (CW + 28);

export const Ch08S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    same: at("同一條 ld", "The same load"),
    hit: at("TLB 和 cache 都 hit", "If the TLB and the cache"),
    one: at("1 個週期", "1 cycle"),
    miss: at("cache miss，要從", "On a cache miss"),
    sixteen: at("16 個週期", "16 cycles"),
    more: at("比 hit 多 15", "15 more than a hit"),
    tlb: at("如果連 TLB 都 miss", "If the TLB misses as well"),
    walk: at("還要先查三層", "a three-level walk"),
    total: at("61 個週期", "61 cycles"),
    model: at("這些數字來自", "These numbers come from"),
    rule: at("原則不變", "The principles stay"),
    copies: at("都是把用過的結果", "Caches and TLBs keep"),
    parallel: at("權限檢查和讀資料", "Permission checks run"),
    exc: at("沒通過", "And when a check fails"),
    soft: at("交給軟體處理", "hands the problem to software"),
  };
  // The three bars fill the canvas until the principles need the lower half.
  const tall = 1 - useAppear(t.rule);
  const BH = 70 + 60 * tall;
  const rowY = (i: number) => 56 + i * (108 + 104 * tall);
  const grow = (from: number, to: number, w: number) => w * interpolate(sec, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bar = (a: number, w: number, row: number, color: string) => (
    <rect x={x(a)} y={rowY(row)} width={Math.max(0, w * U)} height={BH} rx={6} fill={color} fillOpacity={0.45} stroke={color} strokeWidth={2.5} />
  );
  const total = (c: number, row: number, text: string) => <T x={x(c) + 18} y={rowY(row) + BH / 2} size={38} weight={700}>{text}</T>;
  const label = (row: number, lines: string[]) => <Lines x={X0 - 24} y={rowY(row) + BH / 2} lines={lines} size={28} anchor="end" />;
  const card = (i: number, from: number, title: string, body: React.ReactNode) => (
    <g>
      <Appear at={t.rule + 0.35}><g opacity={0.35}><Box x={cardX(i)} y={CARD_Y} w={CW} h={CARD_H} color={THEME.textMuted} /></g></Appear>
      <Appear at={from}>
        <Box x={cardX(i)} y={CARD_Y} w={CW} h={CARD_H} color={THEME.borderGlow} />
        <T x={cardX(i) + 28} y={CARD_Y + 42} size={32} weight={700}>{title}</T>
        {body}
      </Appear>
    </g>
  );
  const small = (bx: number, by: number, w: number, h: number, lines: string[], color: string = THEME.textSecondary) => (
    <g>
      <rect x={bx} y={by} width={w} height={h} rx={10} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={2.5} />
      <Lines x={bx + w / 2} y={by + h / 2} lines={lines} size={26} weight={700} />
    </g>
  );
  const P = CARD_Y + 88;

  return (
    <Stage scene={scene}>
      <T x={0} y={18} size={26} color={THEME.textMuted}>{zh ? "第幾週期拿到資料" : "Cycles to get the data"}</T>
      {[0, 10, 20, 30, 40, 50, 60].map((c) => (
        <g key={c}>
          <T x={x(c)} y={18} size={26} color={THEME.textSecondary} mono anchor="middle">{String(c)}</T>
          <line x1={x(c)} x2={x(c)} y1={c === 20 || c >= 50 ? rowY(2) - 4 : 40} y2={rowY(2) + BH + 10} stroke="rgba(148,163,184,0.2)" strokeWidth={2} />
        </g>
      ))}
      <Appear at={t.same} until={t.hit}><InsnCell x={0} y={rowY(0)} w={130} h={BH} insn="ld" /></Appear>
      <Appear at={t.hit + 0.35}>{label(0, zh ? ["TLB 和 cache", "都 hit"] : ["TLB hit,", "cache hit"])}</Appear>
      <Appear at={t.one}>
        {bar(0, 1, 0, HIT)}
        {total(1, 0, zh ? "1 個週期" : "1 cycle")}
      </Appear>
      <Appear at={t.miss}>
        {label(1, ["cache miss"])}
        {bar(0, grow(t.miss, t.sixteen, 16), 1, MISS)}
      </Appear>
      <Appear at={t.sixteen}>{total(16, 1, zh ? "16 個週期" : "16 cycles")}</Appear>
      <Appear at={t.more}>
        <polyline points={`${x(1)},${rowY(1) - 6} ${x(1)},${rowY(1) - 18} ${x(16)},${rowY(1) - 18} ${x(16)},${rowY(1) - 6}`} fill="none" stroke={MISS} strokeWidth={3} />
        <T x={x(16) + 18} y={rowY(1) - 18} size={28} weight={700} color={MISS}>{zh ? "多 15 個" : "15 more"}</T>
      </Appear>
      <Appear at={t.tlb}>{label(2, zh ? ["TLB miss", "＋ cache miss"] : ["TLB miss", "+ cache miss"])}</Appear>
      <Appear at={t.walk}>{bar(0, grow(t.walk, t.total - 0.9, 45), 2, PAGE)}</Appear>
      <Appear at={t.walk + 0.4}>
        <T x={x(22.5)} y={rowY(2) + BH / 2} size={30} weight={700} anchor="middle">{zh ? "查三層 page table" : "three-level page table walk"}</T>
      </Appear>
      <Appear at={t.total - 0.9}>{bar(45, grow(t.total - 0.9, t.total, 16), 2, MISS)}</Appear>
      <Appear at={t.total}>
        <T x={x(53)} y={rowY(2) + BH / 2} size={30} weight={700} anchor="middle">{zh ? "搬一條 line" : "bring in a line"}</T>
        <T x={x(61)} y={rowY(2) - 26} size={38} weight={700} anchor="end">{zh ? "61 個週期" : "61 cycles"}</T>
      </Appear>
      <Appear at={t.model}>
        <T x={1808} y={rowY(0) + BH / 2} size={zh ? 28 : 26} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "換一種記憶體，數字就會變" : "a different memory changes these numbers"}</T>
      </Appear>

      {/* what stays true with any memory */}
      <Appear at={t.rule + 0.35}><T x={0} y={398} size={28} weight={700}>{zh ? "不變的原則" : "What stays the same"}</T></Appear>
      {card(0, t.copies, zh ? "用過的結果留在近處" : "Keep used results nearby", (
        <>
          {small(cardX(0) + 28, P, 210, 72, ["cache"], HIT)}
          {small(cardX(0) + 28, P + 92, 210, 72, ["TLB"], PAGE)}
          <Arrow points={[[cardX(0) + 330, P + 36], [cardX(0) + 246, P + 36]]} />
          <Arrow points={[[cardX(0) + 330, P + 128], [cardX(0) + 246, P + 128]]} />
          {small(cardX(0) + 336, P, 220, 72, zh ? ["記憶體的資料"] : ["data"])}
          {small(cardX(0) + 336, P + 92, 220, 72, zh ? ["位址轉換"] : ["translations"])}
        </>
      ))}
      {card(1, t.parallel, zh ? "同時進行" : "Check while reading", (
        <>
          {small(cardX(1) + 28, P, 380, 72, zh ? ["讀資料"] : ["read the data"], HIT)}
          {small(cardX(1) + 28, P + 92, 380, 72, zh ? ["檢查權限"] : ["check permissions"], THEME.emerald)}
          <line x1={cardX(1) + 432} x2={cardX(1) + 432} y1={P} y2={P + 164} stroke={THEME.textPrimary} strokeWidth={4} />
          <Lines x={cardX(1) + 452} y={P + 82} lines={zh ? ["同一段", "時間"] : ["at the", "same time"]} size={24} anchor="start" color={THEME.textSecondary} />
        </>
      ))}
      {card(2, t.exc, zh ? "沒通過：精確的例外" : "Not allowed: precise exception", (
        <>
          <rect x={cardX(2) + 28} y={P + 46} width={150} height={72} rx={10} fill={THEME.redBg} stroke={THEME.red} strokeWidth={3} />
          <T x={cardX(2) + 103} y={P + 82} size={32} weight={700} color={THEME.red} mono anchor="middle">ld</T>
          <T x={cardX(2) + 103} y={P + 144} size={24} weight={600} color={THEME.red} anchor="middle">{zh ? "不提交" : "no commit"}</T>
          <Appear at={t.soft}>
            <Arrow points={[[cardX(2) + 186, P + 82], [cardX(2) + 290, P + 82]]} color={THEME.red} width={4} />
            {small(cardX(2) + 298, P + 30, 258, 104, zh ? ["軟體處理", "（作業系統）"] : ["software", "handles it"])}
          </Appear>
        </>
      ))}
      <Source>{zh ? "RTL 模擬（cv64a60ax_nofd），簡化的記憶體模型；第 0 週期：送出請求" : "RTL simulation (cv64a60ax_nofd), simplified memory model; cycle 0: the request"}</Source>
    </Stage>
  );
};
