import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Stage, T, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Result } from "../ep04/ch03_s01";

const CW = 584;
const cardX = (i: number) => i * (CW + 28);
const TOOL_Y = 262;
const MOD_Y = 446;
const NOTE_Y = 602;

/* Three habits, the tools to go on with, and the trademark notice. */
export const Ch08S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    one: at("第一，執行時間", "First, execution time"),
    count: at("週期數乘上", "the number of cycles"),
    length: at("週期長度", "the length of a cycle"),
    both: at("兩邊都要量", "so measure both"),
    two: at("第二，測試", "Second, when a test"),
    ask: at("先問它抓不抓", "ask whether it"),
    three: at("第三，看到數字", "Third, when you see"),
    process: at("什麼製程", "which process"),
    corner: at("哪個 corner", "which corner"),
    program: at("跑什麼程式", "which program"),
    turn: at("接下來，換你", "Now it's your turn"),
    source: at("CVA6 的原始碼", "The CVA6 source code"),
    sim: at("模擬用的 Verilator", "Verilator for"),
    syn: at("合成用的 Yosys", "Yosys for"),
    sta: at("時序分析用的", "OpenSTA for"),
    start: at("從那條 ld 開始", "Start from that one"),
    pick: at("挑一個 module", "pick a module"),
    note: at("最後說明", "CVA6 is a trademark"),
    endorse: at("這個系列沒有", "and this series is not"),
  };
  // The last condition stays for about 2 s, and the room is free when the first tool is named.
  const move = Math.min(t.source - 0.7, Math.max(t.turn - 0.3, t.program + 2));
  const small = interpolate(sec, [move, move + 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const H1 = 226 + 494 * (1 - small);
  const big = move - 0.15; // the large pictures leave
  const heads: Array<{ on: number; lines: string[] }> = [
    { on: t.one, lines: zh ? ["執行時間＝週期數 × 週期長度，", "兩邊都要量"] : ["Execution time = cycles × period:", "measure both"] },
    { on: t.two, lines: zh ? ["測試通過時，先問：", "它抓不抓得到錯？"] : ["A test passes:", "could it have caught a bug?"] },
    { on: t.three, lines: zh ? ["看到數字，先問條件：", "製程、corner、程式"] : ["A number needs conditions:", "process, corner, program"] },
  ];
  const factor = (y: number, on: number, label: string, value: string, change: string, color: string, strong = false) => (
    <Appear at={on} until={big}>
      <Box x={cardX(0) + 32} y={y} w={CW - 64} h={104} color={color} strokeWidth={strong ? 4 : 2.5} />
      <T x={cardX(0) + 56} y={y + 30} size={26} weight={600} color={THEME.textSecondary}>
        {label}
      </T>
      <T x={cardX(0) + 56} y={y + 70} size={32} weight={700}>
        {value}
      </T>
      <T x={cardX(0) + CW - 56} y={y + 52} size={40} weight={700} color={strong ? color : THEME.textPrimary} anchor="end">
        {change}
      </T>
    </Appear>
  );
  const op = (y: number, on: number, s: string) => (
    <Appear at={on} until={big}>
      <T x={cardX(0) + CW / 2} y={y} size={46} weight={700} anchor="middle">
        {s}
      </T>
    </Appear>
  );
  const trial = (y: number, on: number, bug: boolean) => {
    const x = cardX(1) + 32;
    return (
      <Appear at={on} until={big}>
        <T x={x} y={y} size={28} weight={700} color={bug ? THEME.red : THEME.textSecondary}>
          {bug ? (zh ? "故意放一個錯誤" : "with a planted bug") : zh ? "原本的設計" : "the design as it is"}
        </T>
        <Box x={x} y={y + 30} w={150} h={104} color={bug ? THEME.red : THEME.textPrimary} strokeWidth={3} />
        <T x={x + 75} y={y + 82 - (bug ? 24 : 0)} size={28} weight={700} anchor="middle">
          RTL
        </T>
        {bug ? (
          <g>
            <rect x={x + 26} y={y + 84} width={98} height={38} rx={6} fill={THEME.red} />
            <T x={x + 75} y={y + 103} size={24} weight={700} color={THEME.bgDeep} anchor="middle">
              {zh ? "錯誤" : "bug"}
            </T>
          </g>
        ) : null}
        <Arrow points={[[x + 156, y + 82], [x + 196, y + 82]]} width={4} />
        <Box x={x + 202} y={y + 38} w={120} h={88} color={THEME.textMuted} />
        <T x={x + 262} y={y + 82} size={28} weight={700} anchor="middle">
          {zh ? "測試" : "test"}
        </T>
        <Arrow points={[[x + 328, y + 82], [x + 368, y + 82]]} width={4} />
        <Result x={x + 444} y={y + 82} ok={!bug} />
      </Appear>
    );
  };
  const condition = (y: number, on: number, label: string, value: string) => (
    <>
    <Appear at={t.three + 0.5} until={on}>
      <Box x={cardX(2) + 32} y={y} w={CW - 64} h={92} color={THEME.amber} fill="none" dashed strokeWidth={3} />
      <T x={cardX(2) + CW / 2} y={y + 46} size={50} weight={700} color={THEME.amber} anchor="middle">
        ?
      </T>
    </Appear>
    <Appear at={on} until={big}>
      <Box x={cardX(2) + 32} y={y} w={CW - 64} h={92} color={THEME.cyan} strokeWidth={3} />
      <T x={cardX(2) + 58} y={y + 46} size={28} color={THEME.textSecondary} weight={600}>
        {label}
      </T>
      <T x={cardX(2) + CW - 58} y={y + 46} size={30} weight={700} anchor="end">
        {value}
      </T>
    </Appear>
    </>
  );
  const chip = (x: number, w: number, label: string, color: string = THEME.cobalt) => (
    <g>
      <rect x={x} y={134} width={w} height={62} rx={10} fill={color} fillOpacity={0.26} stroke={color} strokeWidth={2.5} />
      <T x={x + w / 2} y={165} size={26} weight={700} anchor="middle">
        {label}
      </T>
    </g>
  );
  const tools = [
    { on: t.source, name: "CVA6", what: zh ? "原始碼公開" : "public source code" },
    { on: t.sim, name: "Verilator", what: zh ? "模擬" : "simulation" },
    { on: t.syn, name: "Yosys", what: zh ? "合成" : "synthesis" },
    { on: t.sta, name: "OpenSTA", what: zh ? "時序分析" : "timing" },
  ];
  const TW = (W - 3 * 20) / 4;
  const modules = ["load_unit.sv", "cva6_mmu.sv", "pmp.sv", "scoreboard.sv"];

  return (
    <Stage scene={scene}>
      {heads.map((c, i) => (
        <g key={i}>
          <g opacity={0.4}>
            <Box x={cardX(i)} y={0} w={CW} h={H1} color={THEME.textMuted} />
          </g>
          <T x={cardX(i) + 26} y={56} size={44} weight={700} color={THEME.textMuted}>
            {String(i + 1)}
          </T>
          <Appear at={c.on}>
            <Box x={cardX(i)} y={0} w={CW} h={H1} color={THEME.borderGlow} />
            <T x={cardX(i) + 26} y={56} size={44} weight={700}>
              {String(i + 1)}
            </T>
            <Lines x={cardX(i) + 72} y={64} lines={c.lines} size={zh ? 31 : 29} weight={700} anchor="start" />
          </Appear>
        </g>
      ))}

      {[t.one, t.two, t.three].map((on, i) => (
        <Appear key={i} at={-1} until={on}>
          <T x={cardX(i) + CW / 2} y={360} size={60} weight={700} color={THEME.textMuted} anchor="middle">
            {(zh ? ["執行時間", "測試", "數字"] : ["execution time", "tests", "numbers"])[i]}
          </T>
        </Appear>
      ))}

      {/* 1: case 2 of this episode */}
      <Appear at={t.count} until={big}>
        <T x={cardX(0) + 32} y={156} size={26} color={THEME.textSecondary}>
          {zh ? "案例二：load 多切一級（CoreMark）" : "Case 2: one more load stage (CoreMark)"}
        </T>
      </Appear>
      {factor(190, t.count, zh ? "週期數" : "cycles", "718,855 → 783,633", "+9.0%", THEME.textSecondary)}
      {op(324, t.length, "×")}
      {factor(352, t.length, zh ? "週期長度" : "period", "1,323 → 1,307 ps", "−1.2%", THEME.textSecondary)}
      {op(486, t.both, "=")}
      {factor(514, t.both, zh ? "執行時間：變慢" : "time: slower", "951 → 1,024 µs", "+7.7%", THEME.amber, true)}
      <Appear at={t.both} until={big}>
        <T x={cardX(0) + 32} y={664} size={26} color={THEME.textSecondary}>
          {zh ? "只看週期長度，會以為變快" : "by the period alone, it looks faster"}
        </T>
      </Appear>

      {/* 2: would it notice? */}
      {trial(170, t.two + 0.5, false)}
      {trial(382, t.ask, true)}
      <Appear at={t.ask + 1} until={big}>
        <Mark x={cardX(1) + 60} y={612} ok scale={0.7} />
        <T x={cardX(1) + 104} y={612} size={30} weight={700} color={THEME.emerald}>
          {zh ? "該 FAIL 的時候會 FAIL" : "it fails when it should"}
        </T>
      </Appear>

      {/* 3: a figure of this episode and what it depends on */}
      <Appear at={t.three + 0.5} until={big}>
        <T x={cardX(2) + CW / 2} y={204} size={72} weight={700} anchor="middle">
          22.8 mW
        </T>
      </Appear>
      {condition(290, t.process, zh ? "製程" : "process", zh ? "ASAP7（學術用）" : "ASAP7 (academic)")}
      {condition(402, t.corner, "corner", "tt, 0.70 V, 25°C")}
      {condition(514, t.program, zh ? "程式" : "program", "Dhrystone")}
      <Appear at={t.program} until={big}>
        <T x={cardX(2) + 32} y={664} size={26} color={THEME.textSecondary}>
          {zh ? "core complex，pre-layout" : "core complex, pre-layout"}
        </T>
      </Appear>

      {/* the habits in small */}
      <Appear at={move + 0.7}>
        {chip(cardX(0) + 72, 180, zh ? "週期數" : "cycles")}
        <T x={cardX(0) + 282} y={165} size={36} weight={700} anchor="middle">
          ×
        </T>
        {chip(cardX(0) + 312, 200, zh ? "週期長度" : "period")}
        {chip(cardX(1) + 72, 180, zh ? "植入錯誤" : "planted bug", THEME.red)}
        <Arrow points={[[cardX(1) + 262, 165], [cardX(1) + 322, 165]]} width={4} />
        <Result x={cardX(1) + 400} y={165} ok={false} size={30} />
        {(zh ? ["製程？", "corner？", "程式？"] : ["process?", "corner?", "program?"]).map((s, k) => (
          <React.Fragment key={s}>{chip(cardX(2) + 72 + k * 164, 152, s)}</React.Fragment>
        ))}
      </Appear>

      {/* what to go on with */}
      {tools.map((c, i) => (
        <g key={c.name}>
          <Appear at={move + 0.7}>
            <Box x={i * (TW + 20)} y={TOOL_Y} w={TW} h={148} color="rgba(148,163,184,0.4)" fill="none" />
          </Appear>
          <Appear at={c.on}>
            <Box x={i * (TW + 20)} y={TOOL_Y} w={TW} h={148} color={i ? THEME.emerald : THEME.cyan} strokeWidth={3} />
            <T x={i * (TW + 20) + TW / 2} y={TOOL_Y + 54} size={42} weight={700} color={i ? THEME.textPrimary : THEME.cyan} anchor="middle">
              {c.name}
            </T>
            <T x={i * (TW + 20) + TW / 2} y={TOOL_Y + 108} size={28} weight={600} color={THEME.textSecondary} anchor="middle">
              {i ? `${c.what}${zh ? "，開源" : ", open source"}` : c.what}
            </T>
          </Appear>
        </g>
      ))}
      <Appear at={t.start}>
        <InsnCell x={0} y={MOD_Y + 12} w={270} h={84} insn="ld" label="ld a5,0(a4)" size={34} />
        <Arrow points={[[282, MOD_Y + 54], [364, MOD_Y + 54]]} color={INSN.ld} width={5} />
      </Appear>
      {modules.map((m, i) => (
        <Appear key={m} at={t.pick + i * 0.25}>
          <rect x={380 + i * 361} y={MOD_Y + 12} width={345} height={84} rx={10} fill="#060A14" stroke={i ? THEME.textMuted : INSN.ld} strokeWidth={i ? 2 : 4} />
          <T x={380 + i * 361 + 172} y={MOD_Y + 54} size={34} weight={i ? 500 : 700} mono color={i ? THEME.textPrimary : INSN.ld} anchor="middle">
            {m}
          </T>
        </Appear>
      ))}

      {/* the notice */}
      <Appear at={t.note}>
        <Box x={0} y={NOTE_Y} w={W} h={136} color={THEME.textPrimary} strokeWidth={3} />
        <T x={W / 2} y={NOTE_Y + 46} size={34} weight={700} anchor="middle">
          {zh ? "CVA6 是 Eclipse Foundation AISBL 的商標；" : "CVA6 is a trademark of Eclipse Foundation AISBL;"}
        </T>
      </Appear>
      <Appear at={t.endorse}>
        <T x={W / 2} y={NOTE_Y + 90} size={34} weight={700} anchor="middle">
          {zh ? "本影片未經 Eclipse Foundation 或 OpenHW 背書" : "this video is not endorsed by the Eclipse Foundation or OpenHW"}
        </T>
      </Appear>
    </Stage>
  );
};
