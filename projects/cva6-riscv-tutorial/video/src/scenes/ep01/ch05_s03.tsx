import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, cueAt, EmptyCell, INSN, Source, Span, Stage, T, useAppear, W, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

const X0 = 288;
const CELL = (W - X0) / 19;
const x = (cycle: number) => X0 + cycle * CELL;
const CODE: Record<Insn, string> = { ld: "ld a5,0(a4)", addi: "addi a4,a4,8", add: "add a0,a0,a5", bne: "bne a4,a1" };

/* Excerpt of the scoreboard of scene ch05_s02: the same fields. */
const SB_Y = 562;
const SB_RH = 62;
const COLS = [
  { x: 0, w: 220 },
  { x: 232, w: 150 },
  { x: 394, w: 230 },
  { x: 636, w: 150 },
];

/** `ld` inside a sentence: in the sans font its l looks like a capital i. */
const Ld = () => <tspan fontFamily={THEME.fontMono}>ld</tspan>;

const Field: React.FC<{ row: number; col: number; color: string; mono?: boolean; children: string }> = ({ row, col, color, mono, children }) => (
  <g>
    <rect x={COLS[col].x} y={SB_Y + row * (SB_RH + 8)} width={COLS[col].w} height={SB_RH} rx={8} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={2.5} />
    <T x={COLS[col].x + COLS[col].w / 2} y={SB_Y + row * (SB_RH + 8) + SB_RH / 2} size={28} weight={700} color={color} mono={mono} anchor="middle">
      {children}
    </T>
  </g>
);

export const Ch05S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const { fps } = useVideoConfig();
  const sec = useCurrentFrame() / fps;
  const order = at("一定照程式的順序發出", "always issue in program order");
  const ld = at("例如對調後的版本", "the first time the swapped version");
  const miss = at("資料不在快取裡", "the data isn't in the cache");
  const got = at("17 個週期才拿到", "seventeen cycles after");
  const addi = at("緊跟在後面的 addi", "The addi behind it");
  const addiIssue = at("隔一個週期就發出", "It issues one cycle later");
  const addiDone = at("再過一個週期就算完", "and finishes one cycle after that");
  const early = at("早了 15 個週期", "fifteen cycles ahead");
  const first = at("結果先回來的", "Whichever result comes back first");
  const entry = at("先寫進自己在", "goes into its own");
  const ooo = at("這叫亂序寫回", "That's out-of-order write-back");
  const add = at("至於 add", "The add, though");
  const stay = at("只能停在 issue stage", "so it waits in the issue stage");
  const inOrder = at("發出要照順序", "since issue is in order");
  const behind = at("後面的也跟著停", "everything behind it waits");
  const grow = (from: number, to: number) => interpolate(sec, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const waited = grow(miss, got);
  const issue = zh ? "發出" : "issue";
  const result = zh ? "結果" : "result";
  const stall = grow(add + 0.4, stay);
  // The timeline has the canvas for itself until the scoreboard needs the lower part.
  const tall = 1 - useAppear(first);
  const noted = useAppear(behind);
  const RH = 66 + 24 * tall;
  const ROW: Record<Insn, number> = { ld: 44, addi: 186 + 44 * tall, add: 332 + 88 * tall, bne: 410 + 124 * tall };
  const mid = (insn: Insn) => ROW[insn] + RH / 2;

  /** What an instruction does in one cycle. */
  const Step: React.FC<{ insn: Insn; a: number; children: string }> = ({ insn, a, children }) => (
    <g>
      <rect x={x(a) + 3} y={ROW[insn]} width={CELL - 6} height={RH} rx={8} fill={INSN[insn]} fillOpacity={0.2} stroke={INSN[insn]} strokeWidth={2.5} />
      <T x={x(a) + CELL / 2} y={mid(insn)} size={24} weight={700} color={INSN[insn]} anchor="middle">
        {children}
      </T>
    </g>
  );

  return (
    <Stage scene={scene}>
      <T x={X0 - 26} y={16} size={24} color={THEME.textMuted} anchor="end">
        {zh ? "週期" : "Cycle"}
      </T>
      {Array.from({ length: 19 }, (_, c) => (
        <g key={c}>
          <T x={x(c) + CELL / 2} y={16} size={24} color={THEME.textSecondary} mono anchor="middle">
            {c}
          </T>
          {[[38, ROW.ld + RH], [ROW.addi, ROW.addi + RH], [ROW.add, ROW.add + RH]].map(([y1, y2], k) => (
            <line key={k} x1={x(c)} x2={x(c)} y1={y1} y2={y2} stroke="rgba(148,163,184,0.16)" strokeWidth={2} />
          ))}
          {/* gives way to the remark in the row of bne */}
          <line x1={x(c)} x2={x(c)} y1={ROW.add + RH} y2={ROW.bne + RH} stroke="rgba(148,163,184,0.16)" strokeWidth={2} opacity={c > 3 && c < 18 ? 1 - noted : 1} />
        </g>
      ))}
      {(["ld", "addi", "add", "bne"] as const).map((insn) => (
        <T key={insn} x={34} y={mid(insn)} size={28} weight={700} color={INSN[insn]} mono>
          {CODE[insn]}
        </T>
      ))}
      <Appear at={order}>
        <Arrow points={[[10, ROW.ld + 6], [10, ROW.bne + RH - 4]]} color={THEME.textPrimary} />
      </Appear>
      <Appear at={order} until={first}>
        <T x={0} y={ROW.bne + RH + 32} size={26} color={THEME.textSecondary}>
          {zh ? "由上往下是程式的順序，也是發出的順序" : "Top to bottom: program order, which is also the order of issue"}
        </T>
      </Appear>

      {/* ld */}
      <Appear at={ld}>
        <Step insn="ld" a={0}>{issue}</Step>
      </Appear>
      <Appear at={miss}>
        <rect x={x(1) + 3} y={ROW.ld} width={Math.max(0, waited * 16 * CELL - 6)} height={RH} rx={8} fill={THEME.bgCardSolid} />
        <rect x={x(1) + 3} y={ROW.ld} width={Math.max(0, waited * 16 * CELL - 6)} height={RH} rx={8} fill={INSN.ld} fillOpacity={0.07} stroke={INSN.ld} strokeWidth={2.5} strokeDasharray="8 7" />
        <T x={x(1) + 28} y={mid("ld")} size={28} weight={700} color={INSN.ld}>
          {zh ? "資料不在快取裡：等記憶體" : "not in the cache: waiting for memory"}
        </T>
      </Appear>
      <Appear at={got}>
        <Step insn="ld" a={17}>{result}</Step>
        <Span x1={x(0) + 3} x2={x(17) - 3} y={ROW.ld + RH + 6} label={zh ? "17 個週期" : "17 cycles"} color={INSN.ld} />
      </Appear>

      {/* addi */}
      <Appear at={addi} until={addiIssue}>
        <T x={x(1) + 16} y={mid("addi")} size={28} color={INSN.addi}>
          {zh ? "不需要 " : "doesn't need "}<Ld />{zh ? " 的資料" : "'s data"}
        </T>
      </Appear>
      <Appear at={addiIssue}>
        <Step insn="addi" a={1}>{issue}</Step>
      </Appear>
      <Appear at={addiDone}>
        <Step insn="addi" a={2}>{result}</Step>
      </Appear>
      <Appear at={early}>
        <Span x1={x(2) + 3} x2={x(17) - 3} y={ROW.addi + RH + 6} label={zh ? "早 15 個週期" : "15 cycles earlier"} color={INSN.addi} />
      </Appear>

      {/* the two results go into the table in the order in which they come */}
      <Appear at={first + 0.35}>
        <T x={0} y={SB_Y - 26} size={26} weight={700}>
          {zh ? "Scoreboard：" : "Scoreboard while "}<Ld />{zh ? " 還在等的時候" : " waits"}
        </T>
        <T x={COLS[2].x + COLS[2].w / 2} y={SB_Y - 26} size={24} color={THEME.textMuted} anchor="middle">
          {result}
        </T>
        <T x={COLS[3].x + COLS[3].w / 2} y={SB_Y - 26} size={24} color={THEME.textMuted} anchor="middle">
          {zh ? "完成？" : "done?"}
        </T>
        <Field row={0} col={0} color={INSN.ld} mono>ld</Field>
        <Field row={0} col={1} color={INSN.ld} mono>a5</Field>
        <Field row={0} col={2} color={THEME.textMuted}>–</Field>
        <Field row={0} col={3} color={THEME.red}>{zh ? "否" : "no"}</Field>
        <Field row={1} col={0} color={INSN.addi} mono>addi</Field>
        <Field row={1} col={1} color={INSN.addi} mono>a4</Field>
      </Appear>
      <Appear at={first + 0.35} until={entry}>
        <Field row={1} col={2} color={THEME.textMuted}>–</Field>
        <Field row={1} col={3} color={THEME.red}>{zh ? "否" : "no"}</Field>
      </Appear>
      <Appear at={entry}>
        <Field row={1} col={2} color={INSN.addi}>{zh ? "新的 a4" : "new a4"}</Field>
        <Field row={1} col={3} color={INSN.addi}>{zh ? "是" : "yes"}</Field>
      </Appear>
      <Appear at={ooo}>
        <T x={838} y={SB_Y + 28} size={36} weight={700}>
          {zh ? "亂序寫回" : "Out-of-order write-back"}
        </T>
        <T x={838} y={SB_Y + 80} size={28} color={THEME.textSecondary}>
          {zh ? "addi 比較晚發出，結果卻先寫進" : "addi issued later, yet its result is"}
        </T>
        <T x={838} y={SB_Y + 120} size={28} color={THEME.textSecondary}>
          {zh ? "它在 scoreboard 的那一格" : "written into its scoreboard entry first"}
        </T>
      </Appear>

      {/* add, and behind it bne */}
      <Appear at={add}>
        <EmptyCell x={x(2) + 3} y={ROW.add} w={Math.max(CELL - 6, stall * 15 * CELL - 6)} h={RH} />
      </Appear>
      <Appear at={stay}>
        <rect x={x(9.5) - 210} y={ROW.add + 12} width={420} height={RH - 24} rx={8} fill={THEME.bgCardSolid} />
        <T x={x(9.5)} y={mid("add")} size={26} weight={700} color={THEME.red} anchor="middle">
          {zh ? "等 a5：停在 issue stage" : "waits for a5 in the issue stage"}
        </T>
        <Step insn="add" a={17}>{issue}</Step>
        <Arrow points={[[x(17.5), ROW.ld + RH + 4], [x(17.5), ROW.add - 4]]} color={INSN.ld} width={4} />
        <T x={x(17.5) + 14} y={ROW.addi + RH + 34} size={28} weight={700} color={INSN.ld} mono>
          a5
        </T>
      </Appear>
      <Appear at={inOrder}>
        <Step insn="bne" a={18}>{issue}</Step>
      </Appear>
      <Appear at={behind}>
        <T x={x(17) - 12} y={mid("bne")} size={26} weight={700} color={INSN.bne} anchor="end">
          {zh ? "排在 add 後面：add 沒發出，它也不能發出" : "behind add: it can't issue until add has issued"}
        </T>
        <Arrow points={[[x(17), mid("bne")], [x(18) - 4, mid("bne")]]} color={INSN.bne} />
      </Appear>
      <Source>{zh ? "RTL 模擬波形，對調版第一遍的第一圈" : "RTL simulation waveform, swapped version, first iteration of the first pass"}</Source>
    </Stage>
  );
};
