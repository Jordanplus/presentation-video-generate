import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "../ep01/ch06_s01";
import { M_COLOR, S_COLOR } from "./ch06_s01";

/* Three lanes; the timer's path in the colour of M mode, the UART's in the colour of S mode, as in ch07_s02. */
const LANE = [
  { y: 0, h: 160 },
  { y: 224, h: 160 },
  { y: 448, h: 142 },
];
const PAD = 22;
const BOX_H = LANE[0].h - 2 * PAD;
/* columns of the timer's path, and the one of the UART */
const A = { x: 350, w: 300 };
const B = { x: 690, w: 300 };
const C = { x: 1030, w: 300 };
const D = { x: 1430, w: 350 };
const mid = (c: { x: number; w: number }) => c.x + c.w / 2;
const T_COLOR = M_COLOR;

const Cell: React.FC<{ c: { x: number; w: number }; lane: number; lines: string[]; color: string; size?: number }> = ({ c, lane, lines, color, size = 28 }) => {
  const y = LANE[lane].y + PAD;
  const h = LANE[lane].h - 2 * PAD;
  return (
    <g>
      <rect x={c.x} y={y} width={c.w} height={h} rx={10} fill={THEME.bgDeep} />
      <rect x={c.x} y={y} width={c.w} height={h} rx={10} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={3} />
      <Lines x={mid(c)} y={y + h / 2} lines={lines} size={size} weight={700} />
    </g>
  );
};

export const Ch06S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const only = at("CLINT 的計時器中斷只能", "The CLINT's timer interrupt");
  const first = at("所以先接到的是", "so OpenSBI gets it first");
  const needs = at("但是真正需要它的", "But Linux is the one");
  const sets = at("於是 OpenSBI 去設定", "So OpenSBI sets a bit");
  const means = at("意思是：", "which means:");
  const back = at("回到 S 模式", "Back in S mode");
  const picks = at("決定接下來換", "decides which program");
  const ecall = at("再用 ecall", "and uses ecall");
  const next = at("約好下一次", "to set the next timer interrupt");
  const uart = at("UART 的中斷就比較", "The UART's interrupt is");
  const line = at("PLIC 有一條線", "The PLIC has a separate");
  const skips = at("不必經過 OpenSBI", "so it skips OpenSBI");
  const boot = at("從重置到出現命令列", "From reset to the command");
  const count = { t: at("5,825", "5,825"), x: zh ? 1000 : 960 };

  return (
    <Stage scene={scene}>
      {[
        { letter: "S", name: "Linux", sub: "kernel", color: S_COLOR },
        { letter: "M", name: "OpenSBI", sub: "", color: M_COLOR },
        { letter: "", name: zh ? "硬體" : "hardware", sub: "", color: THEME.textSecondary },
      ].map((l, i) => (
        <g key={l.name}>
          <Box x={0} y={LANE[i].y} w={W} h={LANE[i].h} color={l.color} fill="rgba(15,23,42,0.55)" strokeWidth={2} />
          {l.letter ? (
            <T x={52} y={LANE[i].y + LANE[i].h / 2} size={64} weight={700} color={l.color} anchor="middle">
              {l.letter}
            </T>
          ) : null}
          <Lines x={l.letter ? 104 : 30} y={LANE[i].y + LANE[i].h / 2} lines={l.sub ? [l.name, l.sub] : [l.name]} size={34} weight={700} anchor="start" />
        </g>
      ))}
      <Cell c={{ x: A.x, w: C.x + C.w - A.x }} lane={2} lines={[""]} color={THEME.textMuted} />
      <T x={A.x + 28} y={LANE[2].y + LANE[2].h / 2} size={34} weight={700}>
        CLINT
      </T>
      <Cell c={D} lane={2} lines={["PLIC"]} color={THEME.textMuted} size={34} />

      {/* the timer */}
      <Appear at={-1} until={only}>
        <Lines x={mid(B)} y={(LANE[0].y + LANE[1].y + LANE[1].h) / 2} lines={zh ? ["計時器中斷怎麼走到 Linux？"] : ["How does the timer interrupt reach Linux?"]} size={40} weight={700} color={T_COLOR} />
      </Appear>
      <Appear at={only}>
        <Box x={A.x} y={LANE[2].y + PAD} w={C.x + C.w - A.x} h={LANE[2].h - 2 * PAD} color={T_COLOR} fill="none" strokeWidth={4} />
        <T x={A.x + 170} y={LANE[2].y + LANE[2].h / 2} size={30} weight={600} mono>
          mtime ≥ mtimecmp
        </T>
      </Appear>
      <Appear at={only + 0.6}>
        <Arrow points={[[A.x + 60, LANE[2].y + PAD - 5], [A.x + 60, LANE[1].y + LANE[1].h - PAD + 6]]} color={T_COLOR} width={5} />
        <T x={A.x + 80} y={(LANE[1].y + LANE[1].h + LANE[2].y) / 2} size={28} weight={700} color={T_COLOR}>
          {zh ? "只能到 M 模式" : "only to M mode"}
        </T>
      </Appear>
      <Appear at={first}>
        <Cell c={A} lane={1} lines={zh ? ["M 模式的", "計時器中斷（7 號）"] : ["M-mode timer", "interrupt (7)"]} color={T_COLOR} />
      </Appear>
      <Appear at={needs} until={sets}>
        <rect x={B.x} y={LANE[0].y + PAD} width={B.w} height={BOX_H} rx={10} fill="none" stroke={T_COLOR} strokeWidth={3} strokeDasharray="8 7" />
        <T x={mid(B)} y={LANE[0].y + LANE[0].h / 2} size={30} weight={700} color={T_COLOR} anchor="middle">
          {zh ? "Linux 需要它" : "Linux needs it"}
        </T>
      </Appear>
      <Appear at={sets}>
        <Arrow points={[[A.x + A.w + 4, LANE[1].y + LANE[1].h / 2], [B.x - 5, LANE[1].y + LANE[1].h / 2]]} color={T_COLOR} width={5} />
        <Cell c={B} lane={1} lines={[zh ? "設定 STIP = 1" : "sets STIP = 1"]} color={T_COLOR} size={32} />
      </Appear>
      <Appear at={means}>
        <Arrow points={[[B.x + 60, LANE[1].y + PAD - 5], [B.x + 60, LANE[0].y + LANE[0].h - PAD + 6]]} color={T_COLOR} width={5} />
        <Cell c={B} lane={0} lines={zh ? ["S 模式的", "計時器中斷（5 號）"] : ["S-mode timer", "interrupt (5)"]} color={T_COLOR} />
      </Appear>
      <Appear at={back} until={picks}>
        <Box x={B.x} y={LANE[0].y + PAD} w={B.w} h={BOX_H} color={THEME.textPrimary} fill="none" strokeWidth={5} />
      </Appear>
      <Appear at={picks}>
        <Arrow points={[[B.x + B.w + 4, LANE[0].y + LANE[0].h / 2], [C.x - 5, LANE[0].y + LANE[0].h / 2]]} color={T_COLOR} width={5} />
        <Cell c={C} lane={0} lines={zh ? ["接下來", "換哪個程式執行？"] : ["which program", "runs next?"]} color={S_COLOR} />
      </Appear>
      <Appear at={ecall}>
        <Arrow points={[[C.x + 60, LANE[0].y + LANE[0].h - PAD + 5], [C.x + 60, LANE[1].y + PAD - 6]]} color={THEME.textPrimary} width={5} />
        <T x={C.x + 80} y={(LANE[0].y + LANE[0].h + LANE[1].y) / 2} size={30} weight={700} mono>
          ecall
        </T>
      </Appear>
      <Appear at={next}>
        <Cell c={C} lane={1} lines={zh ? ["設定", "下一次的時間"] : ["sets the next", "timer interrupt"]} color={T_COLOR} />
        <Arrow points={[[C.x + 60, LANE[1].y + LANE[1].h - PAD + 5], [C.x + 60, LANE[2].y + PAD - 6]]} color={T_COLOR} width={5} />
        <T x={C.x + 80} y={(LANE[1].y + LANE[1].h + LANE[2].y) / 2} size={26} weight={600} mono color={T_COLOR}>
          mtimecmp
        </T>
      </Appear>

      {/* the UART */}
      <Appear at={uart}>
        <Box x={D.x} y={LANE[2].y + PAD} w={D.w} h={LANE[2].h - 2 * PAD} color={S_COLOR} fill={THEME.bgDeep} strokeWidth={4} />
        <Lines x={mid(D)} y={LANE[2].y + LANE[2].h / 2} lines={zh ? ["PLIC", "UART：1 號"] : ["PLIC", "UART: source 1"]} size={30} weight={700} />
      </Appear>
      <Appear at={line}>
        <Arrow points={[[D.x + 60, LANE[2].y + PAD - 5], [D.x + 60, LANE[0].y + LANE[0].h - PAD + 6]]} color={S_COLOR} width={6} />
        <Cell c={D} lane={0} lines={zh ? ["S 模式的", "外部中斷（9 號）"] : ["S-mode external", "interrupt (9)"]} color={S_COLOR} />
      </Appear>
      <Appear at={skips}>
        <Lines x={D.x + 86} y={LANE[1].y + LANE[1].h / 2} lines={zh ? ["不經過", "OpenSBI"] : ["skips", "OpenSBI"]} size={34} weight={700} color={S_COLOR} anchor="start" />
      </Appear>

      {/* how many in one boot */}
      <Appear at={boot}>
        <Box x={0} y={622} w={W} h={104} color={THEME.textPrimary} strokeWidth={2.5} />
        <T x={count.x - 28} y={675} size={34} weight={600} anchor="end">
          {zh ? "RTL 從重置到命令列，一共處理" : "RTL, from reset to the command prompt"}
        </T>
      </Appear>
      <Appear at={count.t}>
        <T x={count.x} y={673} size={64} weight={700}>
          5,825
        </T>
        <T x={count.x + 196} y={675} size={34} weight={600}>
          {zh ? "次中斷" : "interrupts taken"}
        </T>
      </Appear>
      <Appear at={sets}>
        <Source>STIP: supervisor timer interrupt pending</Source>
      </Appear>
    </Stage>
  );
};
