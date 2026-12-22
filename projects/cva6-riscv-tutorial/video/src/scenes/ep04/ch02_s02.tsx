import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Source, Stage, T, useAppear, W, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";

/* The first ld of the loop in the two logs, character by character: output/demo/compare/rtl/rvfi.trace:239 and
 * output/demo/compare/spike/console.log:591. */
const RTL_LINE = "R 3 0000000100000700 0000631c 0f 0000000000000001 0000000100001000 ff 00 0000000000000000";
const SPIKE_LINE = "core   0: 3 0x0000000100000700 (0x631c) x15 0x0000000000000001 mem 0x0000000100001000";
/* Which piece of the lines each column of the table is. */
const RTL_PART = ["0000000100000700", "0000631c", "0f", "0000000000000001", "0000000100001000"];
const SPIKE_PART = ["0x0000000100000700", "0x631c", "x15", "0x0000000000000001", "0x0000000100001000"];
const VALUE = ["0x100000700", "0x631c", "x15 = a5", "1", "0x100001000"];

const TAPE: Insn[] = ["ld", "add", "addi", "bne", "ld", "add", "addi", "bne"];
const BAD = 5;
const LOG = { x: 452, size: 24 };
const LOG_W = W - LOG.x;
const S_Y = 142;
const TX = 260;
const COL = [0, 330, 590, 846, 1032].map((d) => TX + d);
const COL_W = [318, 248, 244, 174, W - COL[4]];
const HEAD = 372;
const ROW = [408, 510];
const RH = 80;

/** One line of a log; a part is bright from its moment on. */
const LogLine: React.FC<{ y: number; title: string; line: string; parts: string[]; on: number[]; color: string }> = ({ y, title, line, parts, on, color }) => {
  let rest = line;
  const spans: React.ReactNode[] = [];
  parts.forEach((p, i) => {
    const k = rest.indexOf(p);
    spans.push(<tspan key={`a${i}`} fill={THEME.textMuted}>{rest.slice(0, k)}</tspan>);
    spans.push(<tspan key={`b${i}`} fill={on[i] > 0.5 ? THEME.textPrimary : THEME.textMuted} fontWeight={on[i] > 0.5 ? 700 : 500}>{p}</tspan>);
    rest = rest.slice(k + p.length);
  });
  spans.push(<tspan key="end" fill={THEME.textMuted}>{rest}</tspan>);
  return (
    <g>
      <Box x={LOG.x} y={y} w={LOG_W} h={118} fill="#060A14" />
      <T x={LOG.x + 24} y={y + 28} size={24} weight={700} color={color}>{title}</T>
      <line x1={LOG.x} x2={W} y1={y + 54} y2={y + 54} stroke={THEME.borderSubtle} strokeWidth={2} />
      <T x={LOG.x + 24} y={y + 87} size={LOG.size} mono>{spans}</T>
    </g>
  );
};

export const Ch02S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const wrong = at("中間錯了", "Something can go wrong");
  const same = useAppear(at("也可能剛好沒影響", "happen not to change"));
  const each = at("所以要逐條比", "So we compare every");
  const tb = at("CVA6 外面包著", "Around CVA6");
  const feeds = at("負責餵程式", "which feeds in the program");
  const sees = at("看結果", "watches what comes out");
  const commits = at("CVA6 每提交一條", "Each time CVA6 commits");
  const line = at("就記下一行", "writes one line");
  const cols = [
    at("這條指令的位址", "the instruction's address"),
    at("指令本身", "the instruction itself"),
    at("寫了哪個暫存器", "which register it wrote"),
    at("寫進什麼值", "the value, and"),
    at("存取哪個記憶體位址", "the memory address it used"),
  ];
  const on = cols.map(useAppear);
  const spike = at("Spike 也記", "Spike logs");
  const spikeOn = useAppear(spike);
  const first = at("以第一圈的 ld", "Take the first ld");
  const start = useAppear(at("都從陣列的開頭讀", "read the start of the array"));
  const one = useAppear(at("都把 1 寫進 a5", "both write 1 into a5"));
  const match = at("這一條就算一致", "That is a match");
  const heads = zh
    ? ["指令位址", "指令", "寫哪個暫存器", "寫入的值", "記憶體位址"]
    : ["instruction address", "instruction", "register written", "value", "memory address"];
  const marked = [0, 0, one, one, start];

  // The testbench is large until the logs need the room.
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const large = interpolate(sec, [commits - 0.4, commits + 0.4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });

  const tape = (y: number, name: string, color: string, bad: boolean) => (
    <g>
      <T x={0} y={y + 40} size={32} weight={700} color={color}>{name}</T>
      {TAPE.map((insn, i) => (
        <InsnCell key={i} x={210 + i * 148} y={y} w={134} h={80} insn={insn} />
      ))}
      <Arrow points={[[1402, y + 40], [1456, y + 40]]} color={THEME.textPrimary} width={4} />
      <Box x={1466} y={y} w={W - 1466} h={80} color={THEME.textPrimary} strokeWidth={3} />
      <T x={(1466 + W) / 2} y={y + 40} size={38} weight={700} mono anchor="middle">2,080</T>
      {bad ? (
        <Appear at={wrong}>
          <rect x={210 + BAD * 148} y={y} width={134} height={80} rx={10} fill="none" stroke={THEME.red} strokeWidth={4} />
          <circle cx={344 + BAD * 148} cy={y} r={17} fill="#3B1A22" stroke={THEME.red} strokeWidth={3} />
          <Mark x={344 + BAD * 148} y={y} ok={false} scale={0.28} />
        </Appear>
      ) : null}
    </g>
  );

  return (
    <Stage scene={scene}>
      {/* only the answer is compared */}
      <Appear at={-1} until={tb - 0.4}>
        {tape(200, "CVA6 RTL", THEME.cyan, true)}
        {tape(420, "Spike", THEME.textPrimary, false)}
        <T x={(1466 + W) / 2} y={350} size={52} weight={700} color={THEME.emerald} anchor="middle">=</T>
        <T x={(1466 + W) / 2} y={160} size={28} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "最後的答案" : "final answer"}</T>
        <Appear at={wrong}>
          <T x={277 + BAD * 148} y={160} size={28} weight={700} color={THEME.red} anchor="middle">
            {zh ? "假如這裡多寫了一個暫存器" : "if this also writes an extra register"}
            <tspan fillOpacity={same}>{zh ? "，答案仍然一樣" : ", the answer still matches"}</tspan>
          </T>
        </Appear>
        {TAPE.map((_, i) => (
          <Appear key={i} at={each + i * 0.08}>
            <T x={277 + i * 148} y={350} size={52} weight={700} color={i === BAD ? THEME.red : THEME.emerald} anchor="middle">{i === BAD ? "≠" : "="}</T>
          </Appear>
        ))}
        <Appear at={each}>
          <T x={795} y={560} size={34} weight={700} anchor="middle">{zh ? "逐條比，才看得到" : "Compare every instruction, and it shows"}</T>
        </Appear>
      </Appear>

      {/* the testbench around the core */}
      <g transform={`translate(${492 * large} ${120 * large}) scale(${1 + 1.1 * large})`}>
      <Appear at={tb}>
        <Box x={0} y={0} w={392} h={260} color={THEME.textPrimary} dashed strokeWidth={3} fill="none" />
        <T x={24} y={32} size={30} weight={700}>testbench</T>
        <rect x={116} y={76} width={160} height={90} rx={12} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.cyan} strokeWidth={3} />
        <T x={196} y={121} size={34} weight={700} color={THEME.cyan} anchor="middle">CVA6</T>
      </Appear>
      <Appear at={feeds}>
        <Arrow points={[[24, 121], [106, 121]]} color={THEME.textPrimary} width={4} />
        <Lines x={66} y={216} lines={zh ? ["餵程式"] : ["feed the", "program"]} size={26} />
      </Appear>
      <Appear at={sees}>
        <Arrow points={[[284, 121], [368, 121]]} color={THEME.textPrimary} width={4} />
        <Lines x={326} y={216} lines={zh ? ["看結果"] : ["watch", "results"]} size={26} />
      </Appear>
      </g>
      <Appear at={line}>
        <Arrow points={[[398, 59], [LOG.x - 6, 59]]} color={THEME.textPrimary} width={4} />
        <LogLine y={0} title={zh ? "CVA6 RTL：testbench 記的一行" : "CVA6 RTL: one line written by the testbench"} line={RTL_LINE} parts={RTL_PART} on={on} color={THEME.cyan} />
      </Appear>
      <Appear at={spike}>
        <LogLine y={S_Y} title={zh ? "Spike 自己記的一行" : "Spike: one line of its own log"} line={SPIKE_LINE} parts={SPIKE_PART} on={on.map((v) => v * spikeOn)} color={THEME.textPrimary} />
      </Appear>

      {/* what is compared */}
      <Appear at={commits + 0.4}>
        <T x={0} y={ROW[0] + RH / 2} size={32} weight={700} color={THEME.cyan}>CVA6 RTL</T>
        <T x={0} y={ROW[1] + RH / 2} size={32} weight={700}>Spike</T>
        {COL.map((x, c) => ROW.map((y) => <Box key={`${c}${y}`} x={x} y={y} w={COL_W[c]} h={RH} />))}
      </Appear>
      {COL.map((x, c) => (
        <g key={c}>
          <Appear at={cols[c]}>
            <T x={x + COL_W[c] / 2} y={HEAD} size={26} weight={600} color={THEME.textSecondary} anchor="middle">{heads[c]}</T>
            <T x={x + COL_W[c] / 2} y={ROW[0] + RH / 2} size={34} weight={700} mono anchor="middle">{VALUE[c]}</T>
          </Appear>
          <Appear at={spike + 0.3 + c * 0.2}>
            <T x={x + COL_W[c] / 2} y={ROW[1] + RH / 2} size={34} weight={700} mono anchor="middle">{VALUE[c]}</T>
          </Appear>
          {marked[c] > 0 ? (
            <g opacity={marked[c]}>
              {ROW.map((y) => <rect key={y} x={x} y={y} width={COL_W[c]} height={RH} rx={12} fill={INSN.ld} fillOpacity={0.16} stroke={INSN.ld} strokeWidth={3} />)}
            </g>
          ) : null}
          <Appear at={match + c * 0.15}>
            <Mark x={x + COL_W[c] / 2} y={634} ok scale={0.8} />
          </Appear>
        </g>
      ))}
      <Appear at={first}>
        <InsnCell x={0} y={300} w={240} h={56} insn="ld" label="ld a5,0(a4)" size={30} />
        <T x={0} y={HEAD + 10} size={22} color={THEME.textMuted}>{zh ? "第一圈" : "first iteration"}</T>
      </Appear>
      <Appear at={match}>
        <T x={0} y={634} size={34} weight={700} color={THEME.emerald}>{zh ? "一致" : "match"}</T>
      </Appear>
      <Appear at={match + 1.4}>
        <T x={TX} y={702} size={30} weight={700} color={THEME.textSecondary}>{zh ? "→ 再比下一條" : "→ on to the next instruction"}</T>
      </Appear>
      <Appear at={spike}>
        <Source>{zh ? "兩行都是真實紀錄；程式是不印字的版本" : "Both lines are real log lines, from the quiet version of the program"}</Source>
      </Appear>
    </Stage>
  );
};
