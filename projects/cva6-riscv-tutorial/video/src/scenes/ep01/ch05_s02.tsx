import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

const ROW_Y = 56;
const PITCH = 78;
const RH = 70;
const y = (row: number) => ROW_Y + row * PITCH;
const mid = (row: number) => y(row) + RH / 2;
const COLS = [
  { x: 92, w: 270 },
  { x: 402, w: 160 },
  { x: 574, w: 250 },
  { x: 836, w: 150 },
];
const RIGHT = 986;
const BUS = 382;
const BUS_Y = 706;
const PX = 1080;
const PW = 1808 - PX;
const ISSUE_Y = 376;
const ISSUE_H = 302;

/** One field of an entry. */
const Field: React.FC<{ row: number; col: number; color: string; mono?: boolean; children: string }> = ({ row, col, color, mono, children }) => (
  <g>
    <rect x={COLS[col].x} y={y(row)} width={COLS[col].w} height={RH} rx={8} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={2.5} />
    <T x={COLS[col].x + COLS[col].w / 2} y={mid(row)} size={28} weight={700} color={color} mono={mono} anchor="middle">
      {children}
    </T>
  </g>
);

export const Ch05S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    ready: at("要知道資料", "To know whether data"),
    unfinished: at("每一條還沒結束", "every unfinished instruction"),
    table: at("CVA6 用的是一張", "a table called the scoreboard"),
    round: at("照順序循環使用", "used in order"),
    ld: at("指令一發出", "When an instruction issues"),
    addi: at("記下它要寫", "which records the register"),
    result: at("結果也先存進同一格", "that goes into the same entry"),
    done: at("並且標成完成", "marked done"),
    ldDone: at("等正式提交了", "The entry is freed"),
    free0: at("這一格才空出來", "only when the instruction commits"),
    free1: at("空出來", "commits"),
    next: at("新的指令要發出之前", "Before a new instruction issues"),
    compare: at("拿它的來源暫存器", "compares its source registers"),
    match: at("跟每一格比對", "with every entry"),
    regs: at("已經在暫存器裡", "in the register file"),
    here: at("在這張表裡", "in this table"),
    notYet: at("還沒算好", "not ready yet"),
    full: at("8 格都滿了", "If all eight entries are full"),
  };
  const yes = zh ? "是" : "yes";
  const no = zh ? "否" : "no";
  const ldResult = zh ? "讀到的數" : "number read";
  const addiResult = zh ? "新的 a4" : "new a4";
  const other = zh ? "其他" : "other";
  const head = zh ? ["指令", "寫入", "結果", "完成？"] : ["instruction", "writes (rd)", "result", "done?"];

  const Entry: React.FC<{ row: number; insn: Insn; rd: string }> = ({ row, insn, rd }) => (
    <>
      <Field row={row} col={0} color={INSN[insn]} mono>{insn}</Field>
      <Field row={row} col={1} color={INSN[insn]} mono>{rd}</Field>
    </>
  );
  const State: React.FC<{ row: number; insn: Insn; result?: string; done: boolean }> = ({ row, insn, result, done }) => (
    <>
      <Field row={row} col={2} color={result ? INSN[insn] : THEME.textMuted}>{result ?? "–"}</Field>
      <Field row={row} col={3} color={done ? INSN[insn] : THEME.red}>{done ? yes : no}</Field>
    </>
  );
  const Outcome: React.FC<{ y0: number; color: string; name: string; when: string; reg?: string; example?: string }> = ({ y0, color, name, when, reg, example }) => (
    <g>
      <Box x={PX} y={y0} w={PW} h={RH} color={color} />
      <T x={PX + 24} y={y0 + RH / 2} size={28} weight={700} color={color}>{name}</T>
      <T x={PX + 300} y={y0 + RH / 2} size={24} color={THEME.textSecondary}>{when}</T>
      {reg ? <T x={PX + PW - 24} y={y0 + RH / 2} size={30} weight={700} color={color} mono anchor="end">{reg}</T> : null}
      {example ? <T x={PX + PW - 24} y={y0 + RH / 2} size={24} color={THEME.textMuted} anchor="end">{example}</T> : null}
    </g>
  );
  const Issuing: React.FC<{ code: string; color: string; note?: string }> = ({ code, color, note }) => (
    <>
      <T x={PX + PW / 2} y={ISSUE_Y + 118} size={44} weight={700} color={color} mono anchor="middle">{code}</T>
      {note ? <T x={PX + PW / 2} y={ISSUE_Y + 186} size={28} color={THEME.textSecondary} anchor="middle">{note}</T> : null}
    </>
  );

  return (
    <Stage scene={scene}>
      {/* the question the table answers */}
      <Appear at={t.unfinished} until={t.table}>
        {([[0, "ld", "a5"], [1, "addi", "a4"]] as Array<[number, Insn, string]>).map(([r, insn, rd]) => (
          <g key={insn}>
            <Field row={r} col={0} color={INSN[insn]} mono>{insn}</Field>
            <T x={COLS[1].x} y={mid(r)} size={28} color={THEME.textSecondary}>
              {zh ? "還沒結束，要寫 " : "unfinished, will write "}
              <tspan fontFamily={THEME.fontMono} fontWeight={700} fill={INSN[insn]}>{rd}</tspan>
            </T>
          </g>
        ))}
      </Appear>
      <Appear at={t.table}>
        {head.map((h, i) => (
          <T key={h} x={COLS[i].x + COLS[i].w / 2} y={24} size={26} color={THEME.textMuted} anchor="middle">{h}</T>
        ))}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((r) => (
          <g key={r}>
            <T x={66} y={mid(r)} size={30} color={THEME.textSecondary} mono anchor="middle">{r}</T>
            {COLS.map((c) => (
              <rect key={c.x} x={c.x} y={y(r)} width={c.w} height={RH} rx={8} fill={THEME.bgCardSolid} stroke={THEME.borderSubtle} strokeWidth={2} />
            ))}
          </g>
        ))}
      </Appear>
      <Appear at={t.round}>
        <Arrow points={[[46, mid(7)], [16, mid(7)], [16, mid(0)], [46, mid(0)]]} />
        <T x={8} y={BUS_Y} size={22} color={THEME.textMuted}>{zh ? "用完第 7 格，回到第 0 格" : "after 7, back to 0"}</T>
      </Appear>

      {/* first round: issue, result, commit */}
      <Appear at={t.ld} until={t.free0}><Entry row={0} insn="ld" rd="a5" /></Appear>
      <Appear at={t.ld} until={t.ldDone}><State row={0} insn="ld" done={false} /></Appear>
      <Appear at={t.ldDone} until={t.free0}><State row={0} insn="ld" result={ldResult} done /></Appear>
      <Appear at={t.addi} until={t.free1}><Entry row={1} insn="addi" rd="a4" /></Appear>
      <Appear at={t.addi} until={t.result}><State row={1} insn="addi" done={false} /></Appear>
      <Appear at={t.result} until={t.done}><State row={1} insn="addi" result={addiResult} done={false} /></Appear>
      <Appear at={t.done} until={t.free1}><State row={1} insn="addi" result={addiResult} done /></Appear>

      <Appear at={t.result} until={t.ldDone}>
        <Arrow points={[[PX - 4, mid(1)], [RIGHT + 6, mid(1)]]} color={INSN.addi} />
        <T x={PX + 12} y={mid(1)} size={28} weight={700} color={INSN.addi}>{zh ? "算完：結果存進同一格" : "computed: result goes into its entry"}</T>
      </Appear>
      {([[0, "ld", t.free0], [1, "addi", t.free1]] as Array<[number, Insn, number]>).map(([r, insn, sec]) => (
        <Appear key={insn} at={sec} until={t.next}>
          <Arrow points={[[RIGHT + 6, mid(r)], [PX - 4, mid(r)]]} color={INSN[insn]} />
          <T x={PX + 12} y={mid(r)} size={28} weight={700} color={INSN[insn]}>
            <tspan fontFamily={THEME.fontMono}>{insn}</tspan>
            {zh ? " 提交：這一格空出來" : " commits: its entry is free"}
          </T>
        </Appear>
      ))}

      {/* a later moment: ld and addi are the two newest entries, the other six are older */}
      <Appear at={t.next}>
        <Entry row={0} insn="ld" rd="a5" />
        <State row={0} insn="ld" done={false} />
        <Entry row={1} insn="addi" rd="a4" />
        <State row={1} insn="addi" result={addiResult} done />
        {[2, 3, 4, 5, 6, 7].map((r) => (
          <g key={r}>
            <Field row={r} col={0} color={THEME.textMuted}>{zh ? "更早的指令" : "older instruction"}</Field>
            <Field row={r} col={1} color={THEME.textMuted}>{other}</Field>
            <Field row={r} col={2} color={THEME.textMuted}>…</Field>
            <Field row={r} col={3} color={THEME.textMuted}>…</Field>
          </g>
        ))}
      </Appear>

      {/* the issue stage */}
      <Box x={PX} y={ISSUE_Y} w={PW} h={ISSUE_H} color={THEME.borderGlow} />
      <T x={PX + 24} y={ISSUE_Y + 40} size={30} weight={700}>Issue stage</T>
      <Appear at={t.ready} until={t.round}><Issuing code="add a0,a0,a5" color={INSN.add} note={zh ? "a5 準備好了沒？" : "is a5 ready?"} /></Appear>
      <Appear at={t.ld} until={t.addi - 0.35}><Issuing code="ld a5,0(a4)" color={INSN.ld} note={zh ? "佔第 0 格" : "takes entry 0"} /></Appear>
      <Appear at={t.addi} until={t.result}><Issuing code="addi a4,a4,8" color={INSN.addi} note={zh ? "佔第 1 格" : "takes entry 1"} /></Appear>
      <Appear at={t.next}><Issuing code="add a0,a0,a5" color={INSN.add} /></Appear>
      <Appear at={t.compare}>
        <T x={PX + PW / 2} y={ISSUE_Y + 186} size={28} color={THEME.textSecondary} anchor="middle">
          {zh ? "來源 a0、a5：跟每一格的「寫入」比對" : "sources a0, a5: compare with every rd"}
        </T>
        <polyline points={`${PX + PW / 2},${ISSUE_Y + ISSUE_H} ${PX + PW / 2},${BUS_Y} ${BUS},${BUS_Y} ${BUS},${mid(0)}`} fill="none" stroke={INSN.add} strokeWidth={3} />
      </Appear>
      <Appear at={t.match}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((r) => (
          <Arrow key={r} points={[[BUS, mid(r)], [COLS[1].x - 1, mid(r)]]} color={INSN.add} />
        ))}
        <rect x={COLS[1].x - 1} y={y(0) - 1} width={COLS[1].w + 2} height={RH + 2} rx={9} fill="none" stroke={INSN.add} strokeWidth={6} />
      </Appear>

      {/* where the data is */}
      <Appear at={t.regs}>
        <T x={PX} y={24} size={26} color={THEME.textMuted}>{zh ? "需要的資料在哪裡？" : "Where is the data?"}</T>
        <Outcome y0={y(2) + 26} color={INSN.add} name={zh ? "在暫存器裡" : "in the register file"} when={zh ? "沒有一格要寫它" : "no entry writes it"} reg="a0" />
      </Appear>
      <Appear at={t.here}>
        <Arrow points={[[RIGHT + 6, mid(1)], [PX - 4, mid(1)]]} color={INSN.addi} />
        <Outcome y0={y(1)} color={INSN.addi} name={zh ? "在這張表裡" : "in this table"} when={zh ? "有一格要寫它：已完成" : "an entry writes it: done"} example={zh ? "例如 a4" : "e.g. a4"} />
      </Appear>
      <Appear at={t.notYet}>
        <Arrow points={[[RIGHT + 6, mid(0)], [PX - 4, mid(0)]]} color={THEME.red} />
        <Outcome y0={y(0)} color={THEME.red} name={zh ? "還沒算好" : "not ready yet"} when={zh ? "有一格要寫它：還沒完成" : "an entry writes it: not done"} reg="a5" />
      </Appear>

      <Appear at={t.full}>
        <rect x={COLS[0].x - 8} y={y(0) - 8} width={RIGHT - COLS[0].x + 16} height={y(7) + RH - y(0) + 16} rx={14} fill="none" stroke={THEME.red} strokeWidth={4} />
        <rect x={PX} y={ISSUE_Y} width={PW} height={ISSUE_H} rx={12} fill="none" stroke={THEME.red} strokeWidth={5} />
        <rect x={PX + 24} y={ISSUE_Y + 222} width={PW - 48} height={60} rx={10} fill={THEME.red} fillOpacity={0.2} />
        <T x={PX + PW / 2} y={ISSUE_Y + 252} size={30} weight={700} color={THEME.red} anchor="middle">
          {zh ? "8 格都滿了：先不能發新的指令" : "All 8 entries full: nothing new can issue"}
        </T>
      </Appear>
      <Source>{zh ? "設定 cv64a60ax_nofd：NrScoreboardEntries = 8" : "Configuration cv64a60ax_nofd: NrScoreboardEntries = 8"}</Source>
    </Stage>
  );
};
