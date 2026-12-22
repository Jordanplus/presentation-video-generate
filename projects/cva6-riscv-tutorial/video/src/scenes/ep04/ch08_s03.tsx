import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { AndGate } from "../ep01/ch01_s03";
import { Mark } from "../ep01/ch04_s02";
import { ResultCard } from "./ch01_s01";
import { Question, questions } from "./ch01_s03";
import { MISSED } from "./ch05_s01";
import { Gauge } from "./ch05_s02";
import { Space } from "./ch06_s01";

/* The grid of ch01_s02 in miniature: 192 instructions, the 26 the program executes (evidence/insn_kinds.txt). */
const USED = [15, 19, 20, 21, 28, 29, 40, 42, 46, 47, 58, 59, 61, 149, 151, 152, 153, 164, 165, 173, 174, 176, 183, 186, 188, 189];
const CW = W / 32;
const RH = 36;

const BX = 904;
/* The three questions with their answers. */
const QW = 700;
const QH = 86;
const qy = (i: number) => 198 + i * 95;
const AX = 760;
const AW = W - AX;
const EY = 552;

/** The registers between two pipeline stages, as in episode 1. */
const Reg: React.FC<{ x: number; y: number; h: number; color?: string }> = ({ x, y, h, color = THEME.cobalt }) => <rect x={x - 7} y={y} width={14} height={h} rx={3} fill={color} />;

export const Ch08S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    result: at("程式算出正確答案", "The program got the right answer"),
    ask: at("代表 CPU 沒有錯嗎", "Does that mean the CPU"),
    no: at("不代表", "No."),
    paths: at("這支程式走過的路徑", "on the paths this program took"),
    fine: at("沒有出過影響答案的錯", "nothing went wrong"),
    more: at("要更有把握", "To be more confident"),
    answer: at("獨立的標準答案", "an independent answer"),
    measure: at("要量出測過了", "measure which situations"),
    formal: at("要對關鍵的區塊", "prove the critical blocks"),
    checks: at("還要確認檢查", "confirm that the checks"),
    rest: at("就算都做了", "And even after all that"),
    next: at("下一集，我們把 RTL", "Next time, we turn"),
    fast: at("看它能跑多快", "see how fast"),
    split: at("如果把 load", "If we split the load path"),
    ask2: at("會變快", "does it get faster"),
  };
  // Result and question stand lower until the answers need the room.
  const down = interpolate(sec, [t.more - 0.3, t.more + 0.35], [90, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const lit = useAppear(t.paths);
  const on = [useAppear(t.answer), useAppear(t.measure), useAppear(t.checks)];
  const asked = useAppear(t.ask2);
  const SX = 1360; // the load path of the end card
  const SW = 410;

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
        <ResultCard x={0} y={0} zh={zh} />
        <Appear at={t.result}>
          <Arrow points={[[716, 92], [890, 92]]} color={THEME.textPrimary} width={5} />
        </Appear>
        <Box x={BX} y={0} w={W - BX} h={184} color={THEME.textPrimary} strokeWidth={4} />
        <Appear at={-1} until={t.no}>
          <T x={BX + 40} y={92} size={52} weight={700}>{zh ? "這顆 CPU 是對的嗎" : "Is this CPU correct"}</T>
          <T x={W - 90} y={96} size={130} weight={700} color={THEME.amber} anchor="middle">?</T>
        </Appear>
        <Appear at={t.no + 0.35}>
          <T x={BX + 32} y={56} size={44} weight={700} color={THEME.amber}>{zh ? "不代表 CPU 沒有錯" : "No. There may still be bugs."}</T>
        </Appear>
        <Appear at={t.fine}>
          <T x={BX + 32} y={124} size={30} weight={700} color={THEME.emerald}>{zh ? "走過的路徑：沒有出過影響答案的錯" : "On the paths taken, no error changed the result"}</T>
        </Appear>
      </g>

      {/* the paths this program took */}
      <Appear at={-1} until={t.more - 0.4}>
        {Array.from({ length: 192 }, (_, i) => {
          const used = USED.includes(i);
          const x = (i % 32) * CW + 3;
          const y = 350 + Math.floor(i / 32) * RH + 3;
          return (
            <g key={i}>
              <rect x={x} y={y} width={CW - 6} height={RH - 6} rx={5} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeOpacity={0.35} strokeWidth={2} />
              {used ? <rect x={x} y={y} width={CW - 6} height={RH - 6} rx={5} fill={THEME.cobalt} fillOpacity={0.6} stroke={THEME.textPrimary} strokeWidth={2.5} opacity={lit} /> : null}
            </g>
          );
        })}
        <T x={W} y={598} size={28} color={THEME.textSecondary} anchor="end">{zh ? "這顆 CPU 支援的 192 種指令" : "the 192 instructions this CPU supports"}</T>
      </Appear>
      <Appear at={t.paths} until={t.more - 0.4}>
        <rect x={0} y={580} width={52} height={36} rx={6} fill={THEME.cobalt} fillOpacity={0.6} stroke={THEME.textPrimary} strokeWidth={2.5} />
        <T x={68} y={598} size={30} weight={700}>{zh ? "這支程式走過的：26 種" : "used by this program: 26"}</T>
      </Appear>

      {/* the three questions and what answers them */}
      <Appear at={t.more + 0.35}>
        {questions(zh).map((q, i) => (
          <Question key={q} y={qy(i)} n={i + 1} text={q} subOn={0} w={QW} h={QH} />
        ))}
      </Appear>
      {[t.answer, t.measure, t.checks].map((s, i) => (
        <Appear key={i} at={s}>
          <Arrow points={[[QW + 6, qy(i) + QH / 2], [AX - 8, qy(i) + QH / 2]]} color={THEME.textPrimary} width={4} />
          <g opacity={on[i]}><Box x={AX} y={qy(i)} w={AW} h={QH} color={THEME.borderGlow} /></g>
        </Appear>
      ))}
      <Appear at={t.answer}>
        <T x={AX + 28} y={qy(0) + QH / 2} size={32} weight={700}>{zh ? "獨立的參考模型" : "independent reference model"}</T>
        <T x={W - 28} y={qy(0) + QH / 2} size={30} weight={700} anchor="end">
          <tspan fill={THEME.cyan}>CVA6 RTL</tspan>
          <tspan fill={THEME.emerald}>  =  </tspan>
          <tspan>Spike</tspan>
        </T>
      </Appear>
      <Appear at={t.measure}>
        <T x={AX + 28} y={qy(1) + QH / 2} size={32} weight={700}>Coverage</T>
        <Gauge x={AX + 200} y={qy(1) + 27} w={270} h={32} value={82} />
      </Appear>
      <Appear at={t.formal}>
        <T x={AX + 560} y={qy(1) + QH / 2} size={32} weight={700}>Formal</T>
        <Space x={AX + 700} y={qy(1) + 14} w={320} h={58} shade={1}>
          <T x={AX + 860} y={qy(1) + QH / 2} size={26} weight={700} anchor="middle">{zh ? "所有輸入" : "every input"}</T>
        </Space>
      </Appear>
      <Appear at={t.checks}>
        <T x={AX + 28} y={qy(2) + QH / 2} size={32} weight={700}>{zh ? "Negative test、植入錯誤" : "negative tests, bug injection"}</T>
        <T x={W - 100} y={qy(2) + QH / 2} size={32} weight={700} color={THEME.emerald} anchor="end">27 / 27</T>
        <Mark x={W - 54} y={qy(2) + QH / 2} ok scale={0.6} />
      </Appear>
      <Appear at={t.rest}>
        <Box x={0} y={qy(3)} w={W} h={54} color={MISSED} fill="none" dashed strokeWidth={3} />
        <T x={W / 2} y={qy(3) + 27} size={30} weight={700} color={MISSED} anchor="middle">{zh ? "還要說清楚：哪些沒有檢查" : "and say what was not checked"}</T>
      </Appear>

      {/* the next episode */}
      <Appear at={t.next}>
        <Box x={0} y={EY} w={W} h={138} color={INSN.ld} strokeWidth={3} />
        <InsnCell x={24} y={EY + 38} w={110} h={62} insn="ld" size={32} />
        <Arrow points={[[146, EY + 69], [210, EY + 69]]} color={INSN.ld} width={4} />
        <T x={234} y={EY + 40} size={30} weight={700}>{zh ? "下一集　從 RTL 到邏輯閘" : "Next: Episode 5, From RTL to Gates"}</T>
      </Appear>
      <Appear at={t.fast}>
        <T x={zh ? 640 : 780} y={EY + 40} size={28} weight={600} color={THEME.textSecondary}>{zh ? "能跑多快？佔多大面積？" : "how fast? how big?"}</T>
      </Appear>
      <Appear at={t.next} until={t.split}>
        <g transform={`translate(${SX + 60} ${EY + 27})`}>
          <T x={0} y={42} size={36} weight={700} color={THEME.cyan}>RTL</T>
          <Arrow points={[[84, 42], [160, 42]]} color={THEME.textPrimary} width={4} />
          <AndGate x={210} y={0} />
        </g>
      </Appear>
      <Appear at={t.split + 0.35}>
        <T x={SX + SW / 2} y={EY + 26} size={24} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "load 那一段 pipeline" : "the load's part of the pipeline"}</T>
        <rect x={SX + 14} y={EY + 56} width={SW - 28} height={52} rx={8} fill={INSN.ld} fillOpacity={0.2} stroke={INSN.ld} strokeWidth={2.5} />
        <Reg x={SX} y={EY + 46} h={72} />
        <Reg x={SX + SW} y={EY + 46} h={72} />
      </Appear>
      <Appear at={t.split + 1}>
        <rect x={SX + SW / 2 - 14} y={EY + 50} width={28} height={64} fill={THEME.bgCardSolid} />
        <Reg x={SX + SW / 2} y={EY + 46} h={72} color={THEME.amber} />
      </Appear>
      <Appear at={t.split}>
        <T x={234} y={EY + 96} size={38} weight={700} color={INSN.ld}>
          {zh ? "load 那一段多切一級" : "One more stage for the load"}
          <tspan fillOpacity={asked}>{zh ? "：變快，還是變慢？" : ": faster or slower?"}</tspan>
        </T>
      </Appear>
      <Appear at={t.next}>
        <Box x={0} y={702} w={W} h={56} color={THEME.textMuted} />
        <T x={W / 2} y={730} size={zh ? 28 : 26} weight={600} anchor="middle">
          {zh
            ? "CVA6 是 Eclipse Foundation AISBL 的商標；本影片未經 Eclipse Foundation 或 OpenHW 背書"
            : "CVA6 is a trademark of Eclipse Foundation AISBL; this video is not endorsed by the Eclipse Foundation or OpenHW"}
        </T>
      </Appear>
    </Stage>
  );
};
