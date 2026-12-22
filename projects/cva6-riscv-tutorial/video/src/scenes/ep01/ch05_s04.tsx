import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, INSN, InsnCell, Source, Stage, T, useAppear, W, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/* The way of a result: along the top row to the scoreboard, back along the bottom row through commit. */
const BW = 232;
const BH = 126;
const TOP = 96;
const LOW = 292;
const ISSUE = 0;
const EXEC = 300;
const SB = 694;
const BUS_X = 612;
const FWD_Y = 40;

const CARD_W = 846;
const CARD_X = W - CARD_W;
const CODE = 22;
const lineY = (i: number) => 64 + i * CODE * 1.55;
const RTL = [
  "for (int unsigned i = 0; i < CVA6Cfg.NrWbPorts; i++) begin",
  "  if (fwd_i.wb[i].valid && !fwd_i.wb[i].ex_valid) begin",
  "    fwd_res[fwd_i.wb[i].trans_id] = fwd_i.wb[i].data;",
  "    fwd_res_valid[fwd_i.wb[i].trans_id] = 1'b1;",
  "  end",
  "end",
];

/* The example: two cycles of the original loop. */
const X0 = 330;
const CELL = 470;
const x = (c: number) => X0 + c * CELL;
const ADDI_Y = 502;
const BNE_Y = 640;
const RH = 80;

const Step: React.FC<{ c: number; y: number; insn: Insn; children: string }> = ({ c, y, insn, children }) => (
  <g>
    <rect x={x(c) + 8} y={y} width={CELL - 16} height={RH} rx={10} fill={INSN[insn]} fillOpacity={0.2} stroke={INSN[insn]} strokeWidth={2.5} />
    <T x={x(c) + CELL / 2} y={y + RH / 2} size={30} weight={700} color={INSN[insn]} anchor="middle">
      {children}
    </T>
  </g>
);

const Block: React.FC<{ x: number; y: number; name: string; bright?: number; alone?: boolean }> = ({ x: bx, y, name, bright = 0, alone }) => (
  <g>
    <Box x={bx} y={y} w={BW} h={BH} color={THEME.borderGlow} />
    <Box x={bx} y={y} w={BW} h={BH} color={`rgba(248,250,252,${bright})`} fill="none" strokeWidth={4} />
    <T x={bx + BW / 2} y={y + (alone ? BH / 2 : 34)} size={30} weight={700} anchor="middle">
      {name}
    </T>
  </g>
);

export const Ch05S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sb = at("結果存進 scoreboard", "Putting a result in the scoreboard");
  const notYet = at("還不算寫進暫存器", "isn't the same as writing");
  const commit = at("要等提交才算", "only at commit");
  const slow = at("就太慢了", "would be slow");
  const fwd = at("forwarding", "forwarding");
  const port = at("運算單元送出結果的出口", "Each unit sends its results");
  const seen = at("結果一出現", "As soon as one appears");
  const pick = at("在同一個週期就把它接過來", "the issue stage picks it up");
  const input = at("當成下一條指令的輸入", "as an input for the next");
  const rtl = at("畫面上這段 RTL", "This RTL does exactly");
  const every = at("檢查每一個", "it checks every");
  const valid = at("只要有結果", "if a result is there");
  const value = at("就記下它的值", "records the value");
  const mark = at("並且標成可以用", "marks it available");
  const addi = at("例如 addi", "while addi computes");
  const bne = at("bne 在同一個週期", "bne can issue");
  const same = at("在同一個週期，就可以", "in that very same cycle");
  const none = at("中間沒有空格", "with no bubble");
  const bright = useAppear(input);
  const path = useAppear(fwd);
  const lines: Array<[number, number, number | undefined]> = [
    [0, every, valid],
    [1, valid, value],
    [2, value, undefined],
    [3, mark, undefined],
  ];
  const wire = TOP + BH / 2;
  // The circuit fills the canvas until the excerpt takes its half.
  const big = 1 - useAppear(rtl);

  return (
    <Stage scene={scene}>
      <g transform={`translate(${108 * big},${8 * big}) scale(${1 + 0.72 * big})`}>
      {/* the way through the scoreboard */}
      <Block x={ISSUE} y={TOP} name="Issue" bright={bright} />
      <Block x={EXEC} y={TOP} name="Execute" />
      <Arrow points={[[ISSUE + BW + 4, wire], [EXEC - 4, wire]]} />
      <Block x={SB} y={TOP} name="Scoreboard" />
      <Arrow points={[[EXEC + BW + 4, wire], [SB - 4, wire]]} color={THEME.textMuted} />
      <Appear at={sb}>
        <Arrow points={[[EXEC + BW + 4, wire], [SB - 4, wire]]} color={THEME.textPrimary} width={4} />
        <T x={SB + BW / 2} y={TOP + 86} size={26} color={THEME.textSecondary} anchor="middle">
          {zh ? "結果先放這裡" : "result kept here"}
        </T>
      </Appear>
      <Appear at={notYet}>
        <Block x={ISSUE} y={LOW} name={zh ? "暫存器" : "Register file"} />
        <Arrow points={[[ISSUE + BW / 2, LOW - 4], [ISSUE + BW / 2, TOP + BH + 4]]} />
      </Appear>
      <Appear at={notYet} until={commit}>
        <T x={ISSUE + BW / 2} y={LOW + 86} size={26} color={THEME.red} weight={700} anchor="middle">
          {zh ? "還沒寫" : "not written yet"}
        </T>
      </Appear>
      <Appear at={commit}>
        <Block x={SB} y={LOW} name="Commit" alone />
        <Arrow points={[[SB + BW / 2, TOP + BH + 4], [SB + BW / 2, LOW - 4]]} />
        <Arrow points={[[SB - 4, LOW + BH / 2], [ISSUE + BW + 4, LOW + BH / 2]]} />
        <T x={ISSUE + BW / 2} y={LOW + 86} size={25} color={THEME.textSecondary} anchor="middle">
          {zh ? "提交才寫入" : "written at commit"}
        </T>
      </Appear>
      <Appear at={slow}>
        <T x={(ISSUE + BW + SB) / 2} y={LOW + BH / 2 - 28} size={28} weight={700} color={THEME.textMuted} anchor="middle">
          {zh ? "等提交：太慢" : "waiting for commit: slow"}
        </T>
      </Appear>

      {/* the short way */}
      <g opacity={path}>
        <Arrow points={[[BUS_X, wire], [BUS_X, FWD_Y], [ISSUE + BW / 2, FWD_Y], [ISSUE + BW / 2, TOP - 4]]} color={THEME.textPrimary} width={7} />
        <circle cx={BUS_X} cy={wire} r={9} fill={THEME.textPrimary} />
        <T x={(ISSUE + BW / 2 + BUS_X) / 2} y={FWD_Y - 28} size={34} weight={700} anchor="middle">
          Forwarding
        </T>
      </g>
      <Appear at={port}>
        <T x={BUS_X} y={wire + 40} size={26} weight={700} anchor="middle">
          {zh ? "寫回 port" : "write-back"}
        </T>
        {zh ? null : (
          <T x={BUS_X} y={wire + 72} size={26} weight={700} anchor="middle">
            port
          </T>
        )}
      </Appear>
      <Appear at={seen} until={addi}>
        <rect x={BUS_X - 58} y={TOP - 26} width={116} height={46} rx={23} fill={THEME.bgCardSolid} stroke={THEME.textPrimary} strokeWidth={2.5} />
        <T x={BUS_X} y={TOP - 3} size={26} weight={700} anchor="middle">
          {zh ? "結果" : "result"}
        </T>
      </Appear>
      <Appear at={pick} until={addi}>
        <T x={(ISSUE + BW / 2 + BUS_X) / 2} y={FWD_Y + 28} size={26} color={THEME.textSecondary} anchor="middle">
          {zh ? "同一個週期" : "in the same cycle"}
        </T>
      </Appear>
      <Appear at={input} until={bne}>
        <T x={ISSUE + BW / 2} y={TOP + 86} size={26} color={THEME.textSecondary} anchor="middle">
          {zh ? "下一條的輸入" : "next one's input"}
        </T>
      </Appear>
      <Appear at={addi}>
        <InsnCell x={EXEC + 30} y={TOP + 60} w={BW - 60} h={52} insn="addi" size={30} />
        <rect x={BUS_X - 66} y={TOP - 26} width={132} height={46} rx={23} fill={THEME.bgCardSolid} stroke={INSN.addi} strokeWidth={2.5} />
        <T x={BUS_X} y={TOP - 3} size={26} weight={700} color={INSN.addi} anchor="middle">
          {zh ? "新的 a4" : "new a4"}
        </T>
      </Appear>
      <Appear at={bne}>
        <InsnCell x={ISSUE + 30} y={TOP + 60} w={BW - 60} h={52} insn="bne" size={30} />
      </Appear>

      </g>

      {/* the excerpt */}
      <Appear at={rtl + 0.35}>
        <CodeCard x={CARD_X} y={0} w={CARD_W} title="core/issue_read_operands.sv:537-542" lines={RTL} size={CODE} />
      </Appear>
      {lines.map(([i, from, until]) => (
        <Appear key={i} at={from} until={until}>
          <rect x={CARD_X + 8} y={lineY(i)} width={CARD_W - 16} height={CODE * 1.55} rx={6} fill={THEME.cobalt} fillOpacity={0.26} stroke={THEME.cobalt} strokeWidth={2} />
        </Appear>
      ))}
      {(
        [
          [value, "fwd_res", zh ? "記下它的值" : "records the value", 0],
          [mark, "fwd_res_valid", zh ? "標成可以用" : "marks it available", 1],
        ] as const
      ).map(([t, name, text, k]) => (
        <Appear key={name} at={t}>
          <T x={CARD_X + 24} y={328 + k * 46} size={26} weight={700} mono>
            {name}
          </T>
          <T x={CARD_X + 260} y={328 + k * 46} size={28} color={THEME.textSecondary}>
            {text}
          </T>
        </Appear>
      ))}

      {/* the example */}
      <Appear at={addi}>
        <T x={X0 - 30} y={470} size={26} color={THEME.textMuted} anchor="end">
          {zh ? "週期（原本）" : "Cycle (original)"}
        </T>
        {[3, 4].map((c, i) => (
          <T key={c} x={x(i) + CELL / 2} y={470} size={30} color={THEME.textSecondary} mono anchor="middle">
            {c}
          </T>
        ))}
        {[0, 1, 2].map((c) => (
          <line key={c} x1={x(c)} x2={x(c)} y1={490} y2={BNE_Y + RH} stroke="rgba(148,163,184,0.16)" strokeWidth={2} />
        ))}
        <T x={0} y={ADDI_Y + RH / 2} size={30} weight={700} color={INSN.addi} mono>
          addi a4,a4,8
        </T>
        <T x={0} y={BNE_Y + RH / 2} size={30} weight={700} color={INSN.bne} mono>
          bne a4,a1
        </T>
        <Step c={0} y={ADDI_Y} insn="addi">{zh ? "發出" : "issue"}</Step>
        <Step c={1} y={ADDI_Y} insn="addi">{zh ? "ALU 算出新的 a4" : "ALU computes the new a4"}</Step>
      </Appear>
      <Appear at={bne}>
        <Step c={1} y={BNE_Y} insn="bne">{zh ? "發出" : "issue"}</Step>
      </Appear>
      <Appear at={same}>
        <Arrow points={[[x(1) + CELL / 2, ADDI_Y + RH + 4], [x(1) + CELL / 2, BNE_Y - 4]]} color={INSN.addi} width={5} />
        <T x={x(1) + CELL / 2 + 24} y={(ADDI_Y + RH + BNE_Y) / 2} size={26} weight={700} color={INSN.addi}>
          {zh ? "新的 a4" : "the new a4"}
        </T>
      </Appear>
      <Appear at={none}>
        <T x={x(2) + 40} y={ADDI_Y + RH + 10} size={36} weight={700}>
          {zh ? "同一個週期" : "Same cycle"}
        </T>
        <T x={x(2) + 40} y={ADDI_Y + RH + 60} size={36} weight={700} color={THEME.emerald}>
          {zh ? "中間沒有空格" : "no bubble in between"}
        </T>
      </Appear>
      <Appear at={addi}>
        <Source>{zh ? "例子的時序：RTL 模擬波形，第二遍" : "Timing of the example: RTL simulation waveform, second pass"}</Source>
      </Appear>
    </Stage>
  );
};
