import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Stage, T, useAppear, W, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";

export const Q_W = 700;
export const Q_H = 236;
export const qY = (i: number) => i * 262;

/** The three questions, in the order of the episode. */
export const questions = (zh: boolean): string[] =>
  zh ? ["什麼才算對？", "測過了哪些情況？", "錯了，檢查抓得到嗎？"] : ["What counts as correct?", "What has been tested?", "Would our checks notice?"];

/** One of the three questions; `on` brings in the words, `big` (0 to 1) enlarges them. */
export const Question: React.FC<{ y: number; n: number; text: string; sub?: string; on?: number; subOn?: number; w?: number; h?: number; big?: number }> = ({
  y, n, text, sub, on = 1, subOn = 1, w = Q_W, h = Q_H, big = 0,
}) => (
  <g>
    <Box x={0} y={y} w={w} h={h} color={on > 0.5 ? THEME.textPrimary : THEME.textMuted} strokeWidth={3} dashed={on <= 0.5} />
    <circle cx={64} cy={y + h / 2} r={34} fill={THEME.bgDeep} stroke={INSN.ld} strokeWidth={4} />
    <T x={64} y={y + h / 2} size={36} weight={700} anchor="middle">{n}</T>
    <g opacity={on}>
      <T x={126} y={y + h / 2 - (26 + 6 * big) * subOn} size={42 + 14 * big} weight={700}>{text}</T>
    </g>
    {sub ? (
      <g opacity={subOn}>
        <T x={126} y={y + h / 2 + 36 + 6 * big} size={28 + 8 * big} color={THEME.textSecondary}>{sub}</T>
      </g>
    ) : null}
  </g>
);

const RX = 760;
const RW = W - RX;
const TILE = 250;
const tileX = (i: number) => RX + i * ((RW - TILE) / 3);
const LOOP: Insn[] = ["ld", "add", "addi", "bne", "ld", "add"];
const RANDOM: Insn[] = ["bne", "ld", "ld", "addi", "add", "bne"];
/* a dozen squares of a map of the design; the filled ones have been reached */
const REACHED = [0, 1, 2, 4, 5, 7, 8, 10, 13, 14, 16];

const Badge: React.FC<{ x: number; y: number; zh: boolean; ch: number }> = ({ x, y, zh, ch }) => (
  <T x={x} y={y} size={24} color={THEME.textMuted} anchor="middle">{zh ? `第 ${ch} 章` : `Chapter ${ch}`}</T>
);

export const Ch01S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const on = [
    useAppear(at("什麼才算對", "what counts as correct")),
    useAppear(at("測過了哪些情況", "which situations have been tested")),
    useAppear(at("如果設計真的錯了", "if the design really is wrong")),
  ];
  const subOn = [useAppear(at("要有一份獨立", "We need an independent")), useAppear(at("要量得出來", "We have to measure")), 0];
  const subs = zh ? ["要有一份獨立的標準答案可以比", "要量得出來，才知道還缺什麼"] : ["compare with an independent answer", "measure it, to see what is missing"];
  const order = at("這一集就照這個順序", "We will take them");
  // The questions fill the canvas until the way to answer them comes in.
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const big = interpolate(sec, [order - 0.3, order + 0.5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const model = at("先和一個參考模型", "comparing against a reference");
  const each = at("逐條比對", "one instruction at a time");
  const tiles = [
    { t: at("再看現成的測試", "Next come ready-made"), name: zh ? "現成的測試" : "Ready-made tests" },
    { t: at("和隨機測試", "and random tests"), name: zh ? "隨機測試" : "Random tests" },
    { t: at("接著談 coverage", "Then coverage"), name: "Coverage" },
    { t: at("然後是 formal", "and formal"), name: "Formal" },
  ];
  const broken = at("我們故意把設計改壞", "we break the design");
  const check = at("看檢查會不會報錯", "see whether the checks");
  const px = (i: number) => tileX(i) + TILE / 2;
  const py = qY(1) + 22;
  const pics = [
    /* questions with a tick each */
    <g key="r">
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={px(0) - 80} y={py + 6 + i * 42} width={118} height={30} rx={6} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
          <Mark x={px(0) + 68} y={py + 22 + i * 42} ok scale={0.42} />
        </g>
      ))}
    </g>,
    <g key="s">
      {RANDOM.map((insn, i) => (
        <InsnCell key={i} x={px(1) - 98 + (i % 2) * 100} y={py + 4 + Math.floor(i / 2) * 43} w={94} h={37} insn={insn} size={24} />
      ))}
    </g>,
    <g key="c">
      {Array.from({ length: 18 }, (_, i) => (
        <rect key={i} x={px(2) - 93 + (i % 6) * 32} y={py + 14 + Math.floor(i / 6) * 34} width={26} height={28} rx={4} fill={REACHED.includes(i) ? THEME.cobalt : THEME.bgDeep} fillOpacity={0.6} stroke={REACHED.includes(i) ? THEME.textPrimary : THEME.textMuted} strokeWidth={2} />
      ))}
    </g>,
    <g key="f">
      <rect x={px(3) - 96} y={py + 12} width={192} height={104} rx={8} fill={THEME.emerald} fillOpacity={0.25} stroke={THEME.emerald} strokeWidth={3} />
      <T x={px(3)} y={py + 64} size={26} weight={700} color={THEME.emerald} anchor="middle">{zh ? "所有輸入" : "every input"}</T>
    </g>,
  ];
  const ry = qY(0);
  const by = qY(2);

  return (
    <Stage scene={scene}>
      {questions(zh).map((q, i) => (
        <Question key={q} y={qY(i)} n={i + 1} text={q} sub={subs[i]} on={on[i]} subOn={subOn[i]} w={Q_W + (W - Q_W) * big} big={big} />
      ))}
      <Appear at={order + 0.5}>
        {[0, 1, 2].map((i) => (
          <Arrow key={i} points={[[Q_W + 6, qY(i) + Q_H / 2], [RX - 8, qY(i) + Q_H / 2]]} color={THEME.textPrimary} width={4} />
        ))}
      </Appear>
      {[model, tiles[0].t, broken].map((until, i) => (
        <Appear key={i} at={order + 0.5} until={until}>
          <Box x={RX} y={qY(i)} w={RW} h={Q_H} color={THEME.textMuted} fill="none" dashed />
        </Appear>
      ))}

      <Appear at={model}>
        <Box x={RX} y={ry} w={RW} h={Q_H} color={THEME.borderGlow} />
        <T x={RX + 28} y={ry + 40} size={30} weight={700}>{zh ? "和參考模型比對" : "Compare with a reference model"}</T>
        <T x={W - 28} y={ry + 40} size={24} color={THEME.textMuted} anchor="end">{zh ? "第 2 章" : "Chapter 2"}</T>
        <T x={RX + 28} y={ry + 102} size={26} weight={700} color={THEME.cyan}>CVA6 RTL</T>
        <T x={RX + 28} y={ry + 192} size={26} weight={700}>{zh ? "參考模型" : "Reference model"}</T>
        {LOOP.map((insn, i) => (
          <g key={i}>
            <InsnCell x={RX + 252 + i * 130} y={ry + 78} w={118} h={48} insn={insn} size={28} />
            <InsnCell x={RX + 252 + i * 130} y={ry + 168} w={118} h={48} insn={insn} size={28} />
          </g>
        ))}
      </Appear>
      {LOOP.map((_, i) => (
        <Appear key={i} at={each + i * 0.12}>
          <T x={RX + 311 + i * 130} y={ry + 147} size={34} weight={700} color={THEME.emerald} anchor="middle">=</T>
        </Appear>
      ))}

      {tiles.map((p, i) => (
        <Appear key={p.name} at={p.t}>
          <Box x={tileX(i)} y={qY(1)} w={TILE} h={Q_H} color={THEME.borderGlow} />
          {pics[i]}
          <T x={px(i)} y={qY(1) + 172} size={zh ? 26 : 24} weight={700} anchor="middle">{p.name}</T>
          <Badge x={px(i)} y={qY(1) + 208} zh={zh} ch={i + 3} />
        </Appear>
      ))}

      <Appear at={broken}>
        <Box x={RX} y={by} w={RW} h={Q_H} color={THEME.borderGlow} />
        <T x={RX + 28} y={by + 40} size={30} weight={700}>{zh ? "故意把設計改壞" : "Break the design on purpose"}</T>
        <T x={W - 28} y={by + 40} size={24} color={THEME.textMuted} anchor="end">{zh ? "第 7 章" : "Chapter 7"}</T>
        <rect x={RX + 28} y={by + 90} width={280} height={110} rx={10} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.red} strokeWidth={3} />
        <T x={RX + 120} y={by + 145} size={32} weight={700} anchor="middle">RTL</T>
        <Mark x={RX + 240} y={by + 145} ok={false} scale={0.8} />
      </Appear>
      <Appear at={check}>
        <Arrow points={[[RX + 316, by + 145], [RX + 392, by + 145]]} color={THEME.textPrimary} width={4} />
        <Box x={RX + 400} y={by + 90} w={240} h={110} color={THEME.textPrimary} />
        <T x={RX + 520} y={by + 145} size={32} weight={700} anchor="middle">{zh ? "檢查" : "checks"}</T>
        <Arrow points={[[RX + 648, by + 145], [RX + 724, by + 145]]} color={THEME.textPrimary} width={4} />
        <Box x={RX + 732} y={by + 90} w={288} h={110} color={THEME.red} dashed fill="none" strokeWidth={3} />
        <T x={RX + 876} y={by + 145} size={36} weight={700} color={THEME.red} anchor="middle">{zh ? "FAIL ？" : "FAIL?"}</T>
      </Appear>
    </Stage>
  );
};
