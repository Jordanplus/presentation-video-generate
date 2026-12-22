import React from "react";
import { Appear, Arrow, Box, cueAt, EmptyCell, INSN, InsnCell, Source, Stage, T, useAppear, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/** A check or a cross, as in ch04_s04; about 60 units wide at scale 1. */
export const Mark: React.FC<{ x: number; y: number; ok: boolean; scale?: number }> = ({ x, y, ok, scale = 1 }) => (
  <polyline
    transform={`translate(${x} ${y}) scale(${scale})`}
    points={ok ? "-30,2 -8,24 32,-24" : "-25,-25 25,25 0,0 25,-25 -25,25"}
    fill="none"
    stroke={ok ? THEME.emerald : THEME.red}
    strokeWidth={10}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

/** Code inside a sentence: in the sans font the l of `ld` looks like a capital i. */
export const Code: React.FC<{ children: string }> = ({ children }) => <tspan fontFamily={THEME.fontMono}>{children}</tspan>;

/* The six stages, as in ch03_s02 but lower. */
const BW = 252;
const PITCH = 311;
const SY = 58;
const SH = 100;
const x = (i: number) => i * PITCH;
const mid = (i: number) => x(i) + BW / 2;
const LOOP_Y = 192;

/* Three ways to deal with a branch. */
const CX = 890;
const CELL = 132;
const cx = (i: number) => CX + i * CELL;
const RH = 70;
const rowY = (i: number) => 268 + i * 88;

const TY = 548;
const TH = 180;
const TW = 584;

export const Ch04S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const stage5 = at("得等到第五級", "until stage five");
  const compare = at("比較完 a4 和 a1", "compares a4 with a1");
  const now = at("可是前端馬上就要決定", "but the front end has to pick");
  const wait = at("停下來等的話", "Waiting would add");
  const guess = at("所以前端就先猜", "So it guesses");
  const name = at("這叫分支預測", "That's branch prediction");
  const right = at("猜對了", "guess right");
  const wrong = at("猜錯了", "Guess wrong");
  const drop = at("丟掉", "are thrown away");
  const again = at("重新來過", "are thrown away") + (zh ? 0 : 0.6);
  const tables = at("三個小表格", "Three small tables");
  const ours = at("這個迴圈靠的是", "Our loop relies");
  const lit = useAppear(guess);
  const mine = useAppear(ours);

  const cards = [
    { name: "BHT", full: "branch history table", size: zh ? "64 格" : "64 entries", asks: zh ? "這條分支會不會跳？" : "Will this branch be taken?", t: at("BHT 記錄一條分支", "The BHT records") },
    { name: "BTB", full: "branch target buffer", size: zh ? "16 格" : "16 entries", asks: zh ? "位址在暫存器裡：跳去哪？" : "Target in a register: where to?", t: at("BTB 記錄", "The BTB remembers") },
    { name: "RAS", full: "return address stack", size: zh ? "2 格" : "2 entries", asks: zh ? "函式結束：回到哪裡？" : "Function ends: back to where?", t: at("RAS 記錄", "The RAS remembers") },
  ];
  const label = (row: number, a: string, b: string, color: string) => (
    <>
      <T x={660} y={rowY(row) + 18} size={30} weight={700} color={color}>{a}</T>
      <T x={660} y={rowY(row) + 53} size={24} color={THEME.textSecondary}>{b}</T>
    </>
  );
  const insn = (row: number, i: number, name: Insn) => <InsnCell key={i} x={cx(i) + 4} y={rowY(row)} w={CELL - 8} h={RH} insn={name} size={30} />;

  return (
    <Stage scene={scene}>
      {["PC Gen", "Fetch", "Decode", "Issue", "Execute", "Commit"].map((s, i) => (
        <g key={s}>
          <Box x={x(i)} y={SY} w={BW} h={SH} color={THEME.borderGlow} />
          <T x={mid(i)} y={SY + 24} size={24} color={THEME.textMuted} mono anchor="middle">{i + 1}</T>
          <T x={mid(i)} y={SY + 64} size={36} weight={700} anchor="middle">{s}</T>
          {i < 5 ? (
            <>
              <Arrow points={[[x(i) + BW + 4, SY + SH / 2], [x(i + 1) - 4, SY + SH / 2]]} />
              <rect x={x(i) + BW + 21} y={SY + 14} width={12} height={SH - 28} rx={3} fill={THEME.cobalt} />
            </>
          ) : null}
        </g>
      ))}
      <rect x={mid(1) - 60} y={-4} width={120} height={50} rx={25} fill={INSN.bne} fillOpacity={0.2} stroke={INSN.bne} strokeWidth={2.5} />
      <T x={mid(1)} y={21} size={30} weight={700} color={INSN.bne} mono anchor="middle">bne</T>

      {/* the answer comes late, the question is due now */}
      <Appear at={stage5}>
        <Box x={x(4)} y={SY} w={BW} h={SH} color={INSN.bne} fill="none" strokeWidth={6} />
      </Appear>
      <Appear at={compare}>
        <T x={mid(4)} y={24} size={30} weight={700} mono color={INSN.bne} anchor="middle">a4 ≠ a1 ?</T>
      </Appear>
      <Appear at={now}>
        <Box x={x(0)} y={SY} w={BW} h={SH} color={THEME.textPrimary} fill="none" strokeWidth={6} />
        <T x={mid(0)} y={24} size={26} weight={700} anchor="middle">{zh ? "下一次取哪裡？" : "where to fetch next?"}</T>
        <Arrow points={[[mid(4), SY + SH + 6], [mid(4), LOOP_Y], [mid(0), LOOP_Y], [mid(0), SY + SH + 6]]} color={INSN.bne} width={4} dashed />
        <T x={(mid(0) + mid(4)) / 2} y={LOOP_Y + 26} size={26} weight={600} color={INSN.bne} anchor="middle">
          {zh ? "要不要跳，到第 5 級才知道；第 1 級現在就要用" : "taken or not: known in stage 5, needed in stage 1 now"}
        </T>
        <InsnCell x={0} y={rowY(1)} w={130} h={RH} insn="bne" />
        <T x={82} y={rowY(1) - 34} size={44} weight={700} anchor="middle">?</T>
        <Arrow points={[[134, rowY(1) + RH / 2], [183, rowY(1) + RH / 2], [183, rowY(0) + RH / 2], [230, rowY(0) + RH / 2]]} color={INSN.bne} width={4} />
        <Arrow points={[[134, rowY(1) + RH / 2], [183, rowY(1) + RH / 2], [183, rowY(2) + RH / 2], [230, rowY(2) + RH / 2]]} color={THEME.textMuted} width={4} />
        <Box x={236} y={rowY(0)} w={390} h={RH} color={THEME.textMuted} />
        <Box x={236} y={rowY(2)} w={390} h={RH} color={THEME.textMuted} />
        <g opacity={lit}>
          <Box x={236} y={rowY(0)} w={390} h={RH} color={INSN.bne} fill="#251F45" strokeWidth={5} />
        </g>
        <T x={260} y={rowY(0) + RH / 2} size={30} weight={700}>{zh ? "跳回 " : "back to "}<Code>ld</Code></T>
        <T x={260} y={rowY(2) + RH / 2} size={30} weight={700} color={THEME.textMuted}>{zh ? "不跳，往下走" : "not taken: fall through"}</T>
      </Appear>
      <Appear at={guess}>
        <T x={602} y={rowY(0) + RH / 2} size={28} weight={700} color={INSN.bne} anchor="end">{zh ? "先猜這邊" : "the guess"}</T>
      </Appear>
      <Appear at={name}>
        <T x={431} y={rowY(1) + RH / 2} size={zh ? 38 : 34} weight={700} color={INSN.bne} anchor="middle">{zh ? "分支預測" : "branch prediction"}</T>
      </Appear>

      {/* wait, guess right, guess wrong */}
      <Appear at={wait}>
        {label(0, zh ? "停下來等" : "Wait", zh ? "每一圈都變慢" : "costs every time", THEME.textPrimary)}
        {insn(0, 0, "bne")}
        <EmptyCell x={cx(1) + 4} y={rowY(0)} w={4 * CELL - 8} h={RH} label={zh ? "好幾個空格" : "several bubbles"} />
        {insn(0, 5, "ld")}
      </Appear>
      <Appear at={right}>
        {label(1, zh ? "猜對" : "Right guess", zh ? "一個週期都不浪費" : "no cycle lost", THEME.emerald)}
        {(["bne", "ld", "addi", "add", "bne", "ld"] as const).map((n, i) => insn(1, i, n))}
        <Mark x={1748} y={rowY(1) + RH / 2} ok />
      </Appear>
      <Appear at={wrong}>
        {label(2, zh ? "猜錯" : "Wrong guess", zh ? "丟掉，重新來過" : "discard, refetch", THEME.red)}
        {insn(2, 0, "bne")}
        <Box x={cx(1) + 4} y={rowY(2)} w={2 * CELL - 8} h={RH} color={THEME.red} dashed />
        <Mark x={1748} y={rowY(2) + RH / 2} ok={false} />
      </Appear>
      <Appear at={wrong} until={drop - 0.35}>
        <T x={cx(2)} y={rowY(2) + RH / 2} size={26} weight={600} color={THEME.textMuted} anchor="middle">{zh ? "取錯的指令" : "wrong path"}</T>
      </Appear>
      <Appear at={drop}>
        <T x={cx(2)} y={rowY(2) + RH / 2} size={26} weight={700} color={THEME.red} anchor="middle">{zh ? "取錯的：丟掉" : "wrong: discarded"}</T>
      </Appear>
      <Appear at={again}>
        <EmptyCell x={cx(3) + 4} y={rowY(2)} w={2 * CELL - 8} h={RH} label={zh ? "重新取" : "fetch again"} />
        <Box x={cx(5) + 4} y={rowY(2)} w={CELL - 8} h={RH} color={THEME.textPrimary} />
        <T x={cx(5) + CELL / 2} y={rowY(2) + RH / 2} size={24} weight={700} anchor="middle">{zh ? "對的指令" : "right one"}</T>
      </Appear>

      {/* the three tables */}
      {cards.map((c, i) => {
        const cardX = i * (TW + 28);
        const on = i === 0 ? mine : 0;
        return (
          <g key={c.name}>
            <Appear at={tables}>
              <Box x={cardX} y={TY} w={TW} h={TH} color={on > 0 ? INSN.bne : THEME.borderGlow} strokeWidth={2 + 4 * on} />
              <T x={cardX + 26} y={TY + 44} size={42} weight={700} color={on > 0 ? INSN.bne : THEME.textPrimary}>{c.name}</T>
            </Appear>
            <Appear at={c.t}>
              <T x={cardX + 136} y={TY + 47} size={24} color={THEME.textMuted}>{c.full}</T>
              <T x={cardX + TW - 26} y={TY + 47} size={26} weight={600} color={THEME.textSecondary} anchor="end">{c.size}</T>
              <T x={cardX + 26} y={TY + 100} size={30} weight={600}>{c.asks}</T>
            </Appear>
          </g>
        );
      })}
      <Appear at={ours}>
        <T x={26} y={TY + 148} size={28} weight={700} color={INSN.bne}>{zh ? "我們的迴圈靠這個" : "our loop relies on this one"}</T>
      </Appear>
      <Source>{zh ? "設定 cv64a60ax_nofd：BHTEntries = 64、BTBEntries = 16、RASDepth = 2" : "Configuration cv64a60ax_nofd: BHTEntries = 64, BTBEntries = 16, RASDepth = 2"}</Source>
    </Stage>
  );
};
