import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, Stage, T, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/* Three panels of the same height: scoreboard, commit, register file. */
const TOP = 48;
const BOTTOM = 524;
const SB = { x: 180, w: 830 };
const GATE = { x: 1072, w: 180 };
const RF = { x: 1314, w: 494 };
const ROW_H = 104;
const rowY = (i: number) => 100 + i * (ROW_H + 11);
const rowMid = (i: number) => rowY(i) + ROW_H / 2;
/* Below the two entries in use: the free ones, then the instructions that have not been issued. */
const FREE_Y = rowY(2);
const SB_BOTTOM = FREE_Y + 38 + 14;
const WAIT_Y = 440;
const JUMP_X = (GATE.x + GATE.w + RF.x) / 2;
const RESULT_X = SB.x + 290;
const STATUS_X = SB.x + SB.w - 40;
const REG_H = 138;
const regY = (i: number) => TOP + 16 + i * (REG_H + 15);
const HANDLER_Y = 634;

const Lines: React.FC<{ x: number; y: number; lines: string[]; color: string; size?: number }> = ({ x, y, lines, color, size = 26 }) => (
  <>
    {lines.map((l, i) => (
      <T key={l} x={x} y={y + (i - (lines.length - 1) / 2) * size * 1.35} size={size} weight={600} color={color} anchor="middle">
        {l}
      </T>
    ))}
  </>
);

const Ld = () => <tspan fontFamily={THEME.fontMono}>ld</tspan>;

/* A faulting ld never delivers a5 (scoreboard.sv:292, issue_read_operands.sv:535), so add and the bne behind it are
 * still waiting to be issued: only ld and addi hold a scoreboard entry. */
export const Ch07S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const addiDone = at("亂序做完", "finish out of order");
  const oldest = at("最老的指令開始看", "starts from the oldest");
  const check = at("它做完了", "Only when that one is done");
  const write = at("才把結果寫進", "is its result written");
  const fault = at("位址不合法", "illegal address");
  const jump = at("跳去執行", "jumps to a handler");
  const only = at("可是還沒提交", "but it hasn't committed");
  const clear = at("把整張表清掉", "clearing the scoreboard");
  const before = at("剛好停在", "look exactly as they did");
  const precise = at("精確例外", "precise exception");

  const running = zh ? "執行中" : "executing";
  const cleared = zh ? "已清掉" : "cleared";
  const rows: Array<{ insn: Insn; code: string }> = [
    { insn: "ld", code: "ld a5,0(a4)" },
    { insn: "addi", code: "addi a4,a4,8" },
  ];
  const waiting: Array<{ insn: Insn; code: string; note: string }> = [
    { insn: "add", code: "add a0,a0,a5", note: zh ? "等 a5" : "needs a5" },
    { insn: "bne", code: "bne a4,a1", note: zh ? "排在 add 後面" : "behind add" },
  ];
  const status = (y: number, text: string, color: string) => (
    <T x={STATUS_X} y={y} size={28} weight={700} color={color} anchor="end">
      {text}
    </T>
  );
  const row = (i: number, color: string, live: boolean) => (
    <g>
      <rect x={SB.x + 16} y={rowY(i)} width={SB.w - 32} height={ROW_H} rx={10} fill={live ? color : "none"} fillOpacity={0.16} stroke={color} strokeWidth={2.5} strokeDasharray={live ? undefined : "8 7"} />
      <T x={SB.x + 40} y={rowMid(i)} size={30} weight={700} mono color={color}>
        {rows[i].code}
      </T>
    </g>
  );
  const newA4 = (color: string, y: number) => (
    <T x={RESULT_X} y={y} size={28} weight={700} color={color}>
      {zh ? "新的 a4 = 舊值 + 8" : "new a4 = old + 8"}
    </T>
  );

  return (
    <Stage scene={scene}>
      {/* scoreboard */}
      <T x={SB.x} y={20} size={32} weight={700}>
        Scoreboard
      </T>
      <Box x={SB.x} y={TOP} w={SB.w} h={SB_BOTTOM - TOP} />
      <T x={SB.x + 40} y={75} size={22} color={THEME.textMuted}>
        {zh ? "指令" : "instruction"}
      </T>
      <T x={RESULT_X} y={75} size={22} color={THEME.textMuted}>
        {zh ? "結果" : "result"}
      </T>
      <T x={STATUS_X} y={75} size={22} color={THEME.textMuted} anchor="end">
        {zh ? "狀態" : "status"}
      </T>

      <Appear at={-1} until={fault}>
        {row(0, INSN.ld, true)}
        {status(rowMid(0), running, THEME.textMuted)}
      </Appear>
      <Appear at={fault} until={clear}>
        {row(0, THEME.red, true)}
      </Appear>
      <Appear at={clear}>{row(0, THEME.red, false)}</Appear>
      <Appear at={fault}>
        <T x={RESULT_X} y={rowMid(0)} size={28} weight={700} color={THEME.red}>
          {zh ? "位址不合法" : "illegal address"}
        </T>
        {status(rowMid(0), zh ? "例外" : "exception", THEME.red)}
      </Appear>

      <Appear at={-1} until={clear}>{row(1, INSN.addi, true)}</Appear>
      <Appear at={-1} until={addiDone}>{status(rowMid(1), running, THEME.textMuted)}</Appear>
      <Appear at={clear}>
        {row(1, THEME.textMuted, false)}
        {status(rowMid(1), cleared, THEME.textMuted)}
      </Appear>
      <Appear at={addiDone} until={clear}>
        {status(rowMid(1), zh ? "完成" : "done", INSN.addi)}
      </Appear>
      <Appear at={addiDone} until={only}>{newA4(INSN.addi, rowMid(1))}</Appear>
      <Appear at={only} until={clear}>{newA4(INSN.addi, rowMid(1) - 17)}</Appear>
      <Appear at={clear}>{newA4(THEME.textMuted, rowMid(1) - 17)}</Appear>
      {(
        [
          [only, clear, zh ? "只存在這張表裡" : "only in this table"],
          [clear, undefined, zh ? "原本只存在這張表裡" : "was only in this table"],
        ] as const
      ).map(([from, until, text]) => (
        <Appear key={text} at={from} until={until}>
          <T x={RESULT_X} y={rowMid(1) + 20} size={24} weight={600}>
            {text}
          </T>
        </Appear>
      ))}

      <Appear at={-1} until={clear}>
        <T x={SB.x + 40} y={FREE_Y + 19} size={24} color={THEME.textMuted}>
          {zh ? "其餘 6 格空著" : "the other 6 entries are free"}
        </T>
      </Appear>
      <Appear at={clear}>
        <T x={SB.x + 40} y={FREE_Y + 19} size={24} weight={600}>
          {zh ? "整張表都清掉了" : "the whole table is cleared"}
        </T>
      </Appear>

      {/* not issued yet */}
      <T x={SB.x} y={WAIT_Y - 24} size={26} weight={700}>
        {zh ? "還沒發出" : "Not issued yet"}
      </T>
      {waiting.map((q, i) => {
        const w = (SB.w - 16) / 2;
        const x = SB.x + i * (w + 16);
        const cell = (color: string, live: boolean, note: string) => (
          <g>
            <rect x={x} y={WAIT_Y} width={w} height={BOTTOM - WAIT_Y} rx={10} fill={live ? color : "none"} fillOpacity={0.16} stroke={color} strokeWidth={2.5} strokeDasharray={live ? undefined : "8 7"} />
            <T x={x + 22} y={(WAIT_Y + BOTTOM) / 2} size={28} weight={700} mono color={color}>
              {q.code}
            </T>
            <T x={x + w - 22} y={(WAIT_Y + BOTTOM) / 2} size={26} weight={600} color={THEME.textMuted} anchor="end">
              {note}
            </T>
          </g>
        );
        return (
          <g key={q.insn}>
            <Appear at={-1} until={clear}>
              {cell(INSN[q.insn], true, q.note)}
            </Appear>
            <Appear at={clear}>{cell(THEME.textMuted, false, cleared)}</Appear>
          </g>
        );
      })}

      {/* age */}
      <T x={0} y={(WAIT_Y + BOTTOM) / 2} size={26} color={THEME.textMuted}>
        {zh ? "較新" : "younger"}
      </T>
      <Arrow points={[[48, rowMid(0) + 34], [48, (WAIT_Y + BOTTOM) / 2 - 28]]} />
      <Appear at={oldest}>
        <T x={0} y={rowMid(0)} size={30} weight={700}>
          {zh ? "最老" : "oldest"}
        </T>
        <Arrow points={[[108, rowMid(0)], [SB.x - 6, rowMid(0)]]} color={THEME.textPrimary} width={4} />
      </Appear>

      {/* commit: only the oldest row has a way through */}
      <T x={GATE.x + GATE.w / 2} y={20} size={32} weight={700} anchor="middle">
        Commit
      </T>
      <Appear at={-1} until={fault}>
        <Box x={GATE.x} y={rowY(0)} w={GATE.w} h={ROW_H} color={THEME.textPrimary} />
      </Appear>
      <Appear at={oldest} until={fault}>
        <Arrow points={[[SB.x + SB.w + 6, rowMid(0)], [GATE.x - 6, rowMid(0)]]} color={INSN.ld} width={4} />
      </Appear>
      <Appear at={check} until={fault}>
        <Lines x={GATE.x + GATE.w / 2} y={rowMid(0)} lines={zh ? ["做完了？", "沒出錯？"] : ["done?", "no error?"]} color={THEME.textPrimary} />
      </Appear>
      <Appear at={write} until={fault}>
        <Arrow points={[[GATE.x + GATE.w + 6, rowMid(0)], [RF.x - 6, rowMid(0)]]} color={INSN.ld} width={4} dashed />
      </Appear>
      <Appear at={fault}>
        <Box x={GATE.x} y={rowY(0)} w={GATE.w} h={ROW_H} color={THEME.red} fill={THEME.redBg} strokeWidth={4} />
        <Lines x={GATE.x + GATE.w / 2} y={rowMid(0)} lines={zh ? ["出錯：", "不提交"] : ["error:", "no commit"]} color={THEME.red} />
        <line x1={SB.x + SB.w + 6} x2={GATE.x - 12} y1={rowMid(0)} y2={rowMid(0)} stroke={THEME.red} strokeWidth={4} />
        <line x1={GATE.x - 12} x2={GATE.x - 12} y1={rowMid(0) - 22} y2={rowMid(0) + 22} stroke={THEME.red} strokeWidth={6} />
      </Appear>
      <Box x={GATE.x} y={rowY(1)} w={GATE.w} h={ROW_H} color={THEME.textMuted} />
      <line x1={SB.x + SB.w + 6} x2={GATE.x - 12} y1={rowMid(1)} y2={rowMid(1)} stroke={THEME.textMuted} strokeWidth={3} />
      <line x1={GATE.x - 12} x2={GATE.x - 12} y1={rowMid(1) - 22} y2={rowMid(1) + 22} stroke={THEME.textMuted} strokeWidth={6} />
      <Appear at={oldest} until={clear}>
        <Lines x={GATE.x + GATE.w / 2} y={rowMid(1)} lines={zh ? ["還沒輪到"] : ["not its", "turn yet"]} color={THEME.textSecondary} />
      </Appear>
      <Appear at={clear}>
        <Lines x={GATE.x + GATE.w / 2} y={rowMid(1)} lines={zh ? ["從來沒有", "提交過"] : ["never", "committed"]} color={THEME.textSecondary} />
      </Appear>

      {/* register file */}
      <T x={RF.x} y={20} size={32} weight={700}>
        {zh ? "暫存器" : "Register file"}
      </T>
      <Box x={RF.x} y={TOP} w={RF.w} h={BOTTOM - TOP} />
      {(
        [
          ["a0", zh ? "目前的總和" : "running total"],
          ["a4", zh ? "下一個元素的位址" : "address of the next element"],
          ["a5", zh ? <><Ld /> 讀到的數寫進這裡</> : <>where <Ld /> writes its number</>],
        ] as const
      ).map(([name, role], i) => (
        <g key={name}>
          <Box x={RF.x + 16} y={regY(i)} w={RF.w - 32} h={REG_H} color="rgba(148,163,184,0.4)" fill="#0B1222" />
          <T x={RF.x + 42} y={regY(i) + 50} size={38} weight={700} mono>
            {name}
          </T>
          <T x={RF.x + RF.w - 42} y={regY(i) + 50} size={32} weight={700} anchor="end">
            {zh ? "舊值" : "old value"}
          </T>
          <T x={RF.x + 42} y={regY(i) + 102} size={24} color={THEME.textMuted}>
            {role}
          </T>
        </g>
      ))}
      <Appear at={before}>
        <Box x={RF.x} y={TOP} w={RF.w} h={BOTTOM - TOP} color={THEME.emerald} fill="none" strokeWidth={6} />
        <Arrow points={[[RF.x + 34, BOTTOM + 6], [RF.x + 34, HANDLER_Y - 6]]} color={THEME.emerald} width={4} />
        <T x={RF.x + 58} y={(BOTTOM + HANDLER_Y) / 2} size={28} weight={700} color={THEME.emerald}>
          {zh ? "看到 " : "sees the state right before "}<Ld />{zh ? " 之前的狀態" : ""}
        </T>
      </Appear>

      {/* handler */}
      <Appear at={jump}>
        <Arrow points={[[GATE.x + GATE.w + 6, rowMid(0)], [JUMP_X, rowMid(0)], [JUMP_X, HANDLER_Y - 6]]} color={THEME.red} width={4} />
        <T x={JUMP_X - 20} y={(BOTTOM + HANDLER_Y) / 2} size={28} weight={700} color={THEME.red} anchor="end">
          {zh ? "跳過去" : "jump"}
        </T>
        <Box x={GATE.x} y={HANDLER_Y} w={RF.x + RF.w - GATE.x} h={106} color={THEME.textPrimary} />
        <T x={(GATE.x + RF.x + RF.w) / 2} y={HANDLER_Y + 53} size={34} weight={700} anchor="middle">
          {zh ? "作業系統的處理程式" : "Operating system handler"}
        </T>
      </Appear>

      <Appear at={precise}>
        <T x={SB.x} y={594} size={44} weight={700} color={THEME.emerald}>
          {zh ? "精確例外" : "Precise exception"}
        </T>
        <T x={SB.x} y={660} size={30}>
          {zh ? "" : "Before "}<Ld />{zh ? " 之前的指令：全部生效" : ": every instruction took effect"}
        </T>
        <T x={SB.x} y={712} size={30}>
          <Ld />{zh ? " 和它後面的指令：都沒有改到暫存器" : " and everything after it: no register changed"}
        </T>
      </Appear>
    </Stage>
  );
};
