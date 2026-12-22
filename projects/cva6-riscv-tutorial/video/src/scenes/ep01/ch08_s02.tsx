import React from "react";
import { Appear, Arrow, Box, cueAt, EmptyCell, INSN, InsnCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "./ch06_s01";

const ICON_X = 90;
const NAME_X = 290;
const FIND_X = 1090;
const EX_Y = 548;

/* The pictures of the episode, each about 160 x 88 around y = 0. */
const Table: React.FC = () => (
  <g>
    {([INSN.ld, INSN.addi, THEME.textMuted] as const).map((c, r) =>
      [[0, 70], [76, 38], [120, 40]].map(([dx, w], k) => (
        <rect key={`${r}-${k}`} x={ICON_X + dx} y={-42 + r * 29} width={w} height={25} rx={4} fill={c} fillOpacity={0.24} stroke={c} strokeWidth={2.5} />
      )),
    )}
  </g>
);
const Gates: React.FC = () => (
  <g>
    {([INSN.ld, INSN.addi] as const).map((c, r) => {
      const y = -23 + r * 46;
      return (
        <g key={c}>
          <Arrow points={[[ICON_X, y], [ICON_X + 58, y]]} color={c} width={4} />
          <rect x={ICON_X + 62} y={y - 19} width={36} height={38} rx={6} fill={THEME.bgDeep} stroke={THEME.textPrimary} strokeWidth={2.5} />
          <Arrow points={[[ICON_X + 102, y], [ICON_X + 160, y]]} color={c} width={4} />
        </g>
      );
    })}
  </g>
);
const States: React.FC = () => (
  <g>
    <Arrow points={[[ICON_X + 42, -10], [ICON_X + 116, -10]]} color={THEME.textSecondary} />
    <Arrow points={[[ICON_X + 126, 12], [ICON_X + 98, 28]]} color={THEME.textSecondary} />
    <Arrow points={[[ICON_X + 62, 28], [ICON_X + 34, 10]]} color={THEME.textSecondary} />
    {[[22, -10], [138, -10], [80, 30]].map(([dx, y]) => (
      <circle key={dx} cx={ICON_X + dx} cy={y} r={18} fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.textPrimary} strokeWidth={2.5} />
    ))}
  </g>
);

export const Ch08S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const question = at("先帶著一個問題", "Bring a question");
  const signal = at("再去找回答它的訊號", "then find the signal");
  const exercise = at("也動手試試", "And try this");
  const files: Array<{ icon: React.ReactNode; name: string; lines: string; ask: string; find: string; where: string; t: number; tAsk: number; tFind: number; tWhere: number }> = [
    {
      icon: <Table />, name: "core/scoreboard.sv", lines: "356",
      ask: zh ? "一格裡存了什麼？" : "What does one entry store?",
      find: "sb_mem_t", where: zh ? "一格的定義：第 94 行起" : "definition of an entry: from line 94",
      t: at("先看 scoreboard", "Start with the scoreboard"), tAsk: at("弄懂一格裡", "and learn what one entry"), tFind: at("弄懂一格裡", "and learn what one entry"), tWhere: at("存了什麼", "one entry stores"),
    },
    {
      icon: <EmptyCell x={ICON_X} y={-38} w={160} h={76} />, name: "core/issue_read_operands.sv", lines: "1,117",
      ask: zh ? "什麼時候拉高？" : "When does it go high?",
      find: "stall_raw", where: zh ? "add 等 a5 的那一格：第 599 行" : "add waiting for a5: line 599",
      t: at("再看 issue_read_operands", "Next, issue_read_operands"), tAsk: at("看它什麼時候拉高", "and see when it goes high"), tFind: at("先只追一個訊號", "follow just one signal"), tWhere: at("今天那個空格", "That's the source"),
    },
    {
      icon: <Gates />, name: "core/commit_stage.sv", lines: "489",
      ask: zh ? "什麼時候能一次提交兩條？" : "When can two commit at once?",
      find: "Commit Port 2", where: zh ? "第二個 port 的條件：第 330 行起" : "conditions for the second port: from line 330",
      t: at("接著看 commit_stage", "Then the two commit ports"), tAsk: at("兩個 commit port", "commit ports in commit_stage"), tFind: at("兩個 commit port", "commit ports in commit_stage"), tWhere: at("兩個 commit port", "in commit_stage"),
    },
    {
      icon: <States />, name: "core/load_unit.sv", lines: "732",
      ask: zh ? "快取沒有馬上回應怎麼辦？" : "What if the cache can't answer yet?",
      find: "state_q", where: zh ? "狀態機的 11 個狀態：第 91 行起" : "the 11 states: from line 91",
      t: at("最後再看 load_unit", "Finally, load_unit"), tAsk: at("處理快取沒有馬上回應", "for all the cases"), tFind: at("它是一個狀態機", "a state machine"), tWhere: at("它是一個狀態機", "a state machine"),
    },
  ];
  // The cards use the whole height until the exercise needs the bottom.
  const tall = 1 - useAppear(exercise);
  const top = 40;
  const pitch = 124 + 52 * tall;
  const h = pitch - 14;
  const ask = useAppear(question);
  const find = useAppear(signal);
  const seq = zh ? "你加的指令" : "your instruction";

  return (
    <Stage scene={scene}>
      <T x={NAME_X} y={14} size={26} color={THEME.textMuted}>{zh ? "檔案，和讀的時候要問的問題" : "File, and the question to ask"}</T>
      <T x={FIND_X} y={14} size={26} color={THEME.textMuted}>{zh ? "搜尋這個字" : "Search for"}</T>
      {files.map((f, i) => {
        const y = top + i * pitch + h / 2;
        return (
          <g key={f.name}>
            <g opacity={0.3}><Box x={0} y={y - h / 2} w={1808} h={h} color={THEME.textMuted} /></g>
            <T x={40} y={y} size={40} weight={700} color={THEME.textMuted} anchor="middle">{String(i + 1)}</T>
            <Appear at={f.t}>
              <Box x={0} y={y - h / 2} w={1808} h={h} color={THEME.borderGlow} />
              <T x={40} y={y} size={40} weight={700} anchor="middle">{String(i + 1)}</T>
              <g transform={`translate(0 ${y})`}>{f.icon}</g>
              <T x={NAME_X} y={y - 24} size={32} weight={700} mono>{f.name}</T>
              <T x={FIND_X - 40} y={y - 24} size={26} color={THEME.textMuted} anchor="end">{zh ? `${f.lines} 行` : `${f.lines} lines`}</T>
            </Appear>
            <Appear at={f.tAsk}>
              <text x={NAME_X} y={y + 24} dominantBaseline="central" fontFamily={THEME.fontSans} fontSize={30} fontWeight={600} fill={ask > 0.5 ? THEME.amber : THEME.textSecondary}>{f.ask}</text>
            </Appear>
            <Appear at={f.tFind}>
              <T x={FIND_X} y={y - 24} size={34} weight={700} mono color={find > 0.5 ? THEME.emerald : THEME.textPrimary}>{f.find}</T>
            </Appear>
            <Appear at={f.tWhere}>
              <T x={FIND_X} y={y + 24} size={26} color={THEME.textSecondary}>{f.where}</T>
            </Appear>
            <Appear at={signal}>
              <Arrow points={[[FIND_X - 160, y + 24], [FIND_X - 24, y + 24]]} color={THEME.amber} width={4} />
            </Appear>
          </g>
        );
      })}

      <Appear at={exercise + 0.35}>
        <Box x={0} y={EX_Y} w={1808} h={184} color={THEME.textPrimary} strokeWidth={3} />
        <Lines x={28} y={EX_Y + 92} lines={zh ? ["動手", "試試"] : ["Try", "this"]} size={36} weight={700} anchor="start" />
      </Appear>
      <Appear at={at("在 ld 和 add 之間", "put another unrelated")}>
        <InsnCell x={150} y={EX_Y + 52} w={120} h={80} insn="ld" />
        <InsnCell x={282} y={EX_Y + 52} w={120} h={80} insn="addi" />
        <rect x={414} y={EX_Y + 52} width={260} height={80} rx={10} fill={THEME.bgDeep} stroke={THEME.textPrimary} strokeWidth={3} strokeDasharray="9 7" />
        <T x={544} y={EX_Y + 92} size={28} weight={700} anchor="middle">{seq}</T>
        <InsnCell x={686} y={EX_Y + 52} w={120} h={80} insn="add" />
        <InsnCell x={818} y={EX_Y + 52} w={120} h={80} insn="bne" />
      </Appear>
      <Appear at={at("先預測一圈幾個週期", "predict the cycles")}>
        <T x={990} y={EX_Y + 66} size={34} weight={700}>{zh ? "一圈幾個週期？先預測，" : "Cycles per iteration? Predict first,"}</T>
      </Appear>
      <Appear at={at("再用模擬確認", "then simulate")}>
        <T x={990} y={EX_Y + 120} size={34} weight={700}>{zh ? "再用模擬確認" : "then simulate."}</T>
      </Appear>
      <Source>{zh ? "行號以本片使用的 RTL 版本為準" : "Line numbers: the RTL version used in this video"}</Source>
    </Stage>
  );
};
