import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { COVERED, Space } from "./ch06_s01";
import { Result } from "./ch03_s01";

const SY = 48;
const SH = 330;
const SW = 1000;
const REAL = 690; // left of it: inputs the real circuit can get
const STRONG = 330; // where the assumption that was too strong cut
const BUG = { x: 520, y: 200 };
const PX = 1060;
const PW = 748;
const LY = 484;
const LH = 238;

export const Ch06S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const every = at("工具會嘗試所有輸入", "The tool considers every input");
  const never = at("包括真實電路不會出現", "including ones the real circuit");
  const assume = at("要加上假設", "add assumptions");
  const strong = at("寫得太強", "is too strong");
  const hide = at("會把真的錯誤", "it rules out real bugs");
  const here = at("這個專案就遇過", "It happened in this project");
  const one = at("位址轉換的一條假設", "One assumption about");
  const missed = at("漏看了", "overlooked a case");
  const issue = at("對照 CVA6 社群", "an issue reported");
  const fixed = at("把假設改正", "corrected the assumption");
  const found = at("馬上找到錯誤", "The tool found the bug");
  const page = at("不允許執行的 page", "a page that is not marked executable");
  const run = at("居然被執行了", "code was being executed");
  const contra = at("假設如果互相矛盾", "if assumptions contradict");
  const empty = at("就沒有輸入可以檢查", "no inputs are left");
  const pass = at("什麼都會 PASS", "everything passes");
  const real = at("找出一個實際的例子", "ask the tool for a real example");
  const cover = at("叫做 cover", "called a cover");

  const move = (t: number, a: number, b: number) => interpolate(sec, [t, t + 0.7], [a, b], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const edge = sec < strong ? move(assume, SW, REAL) : sec < fixed ? move(strong, REAL, STRONG) : move(fixed, STRONG, REAL);
  const flash = sec > found && sec < found + 2.4 ? 0.5 + 0.5 * Math.sin((sec - found) * 9) : 0;
  const caught = sec >= found;
  const finds = useAppear(found);
  // The upper part stands lower until the two pictures below it appear.
  const down = 130 * (1 - useAppear(contra - 0.35));

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
      {/* the inputs the tool looks at */}
      <T x={0} y={18} size={30} weight={700}>{zh ? "所有輸入" : "All inputs"}</T>
      <Space x={0} y={SY} w={SW} h={SH} shade={1}>
        <Appear at={assume}>
          <rect x={edge} y={SY + 2} width={Math.max(0, SW - edge - 2)} height={SH - 4} rx={10} fill={THEME.bgDeep} />
          <rect x={edge} y={SY + 2} width={Math.max(0, SW - edge - 2)} height={SH - 4} rx={10} fill="url(#empty-slot)" />
          <line x1={edge} x2={edge} y1={SY - 4} y2={SY + SH + 4} stroke={THEME.amber} strokeWidth={6} />
        </Appear>
      </Space>
      <Appear at={every}>
        <T x={24} y={SY + 36} size={28} weight={700}>{zh ? "工具會檢查" : "checked"}</T>
      </Appear>
      <Appear at={assume}>
        <T x={SW - 24} y={SY + 36} size={28} weight={700} color={THEME.textSecondary} anchor="end">{zh ? "不考慮" : "ignored"}</T>
        <T x={edge} y={18} size={30} weight={700} color={THEME.amber} anchor="middle">{zh ? "假設" : "assumption"}</T>
      </Appear>
      <Appear at={strong} until={fixed}>
        <Arrow points={[[REAL - 10, SY + SH - 40], [STRONG + 14, SY + SH - 40]]} color={THEME.amber} width={5} />
        <T x={(REAL + STRONG) / 2} y={SY + SH - 72} size={28} weight={700} color={THEME.amber} anchor="middle">{zh ? "寫得太強" : "too strong"}</T>
      </Appear>
      <Appear at={never}>
        <polyline points={`4,${SY + SH + 12} 4,${SY + SH + 26} ${REAL - 8},${SY + SH + 26} ${REAL - 8},${SY + SH + 12}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
        <T x={REAL / 2} y={SY + SH + 52} size={28} weight={700} anchor="middle">{zh ? "真實電路會出現" : "can happen in the real circuit"}</T>
        <polyline points={`${REAL + 8},${SY + SH + 12} ${REAL + 8},${SY + SH + 26} ${SW - 4},${SY + SH + 26} ${SW - 4},${SY + SH + 12}`} fill="none" stroke={THEME.textMuted} strokeWidth={3} />
        <T x={(REAL + SW) / 2} y={SY + SH + 52} size={28} weight={700} color={THEME.textMuted} anchor="middle">{zh ? "不會出現" : "never happens"}</T>
      </Appear>
      <Appear at={hide}>
        <circle cx={BUG.x} cy={BUG.y} r={15 + 10 * flash} fill="none" stroke={THEME.red} strokeWidth={5} opacity={flash} />
        <circle cx={BUG.x} cy={BUG.y} r={14} fill={THEME.red} fillOpacity={caught ? 1 : 0.45} stroke={caught ? THEME.textPrimary : THEME.red} strokeWidth={3} />
        <T x={BUG.x} y={BUG.y - 40} size={28} weight={700} color={THEME.red} anchor="middle">{zh ? "真的錯誤" : "real bug"}</T>
      </Appear>

      {/* what happened in this project */}
      <Appear at={here}>
        <Box x={PX} y={0} w={PW} h={440} color={THEME.borderGlow} />
        <T x={PX + 28} y={32} size={30} weight={700}>{zh ? "這個專案遇過的例子" : "What happened in this project"}</T>
      </Appear>
      <Appear at={one}>
        <T x={PX + 28} y={78} size={28} weight={700} color={THEME.amber}>{zh ? "位址轉換的一條假設" : "An assumption about address translation"}</T>
      </Appear>
      <Appear at={missed}>
        <T x={PX + 28} y={114} size={28} weight={600}>{zh ? "漏看：load 會暫停等待" : "overlooked: a load can pause and wait"}</T>
      </Appear>
      <Appear at={issue}>
        <T x={PX + 28} y={160} size={28} weight={600} color={THEME.textSecondary}>{zh ? "對照社群回報的問題 #3757" : "checked against community issue #3757"}</T>
      </Appear>
      <Appear at={fixed}>
        <T x={PX + 28} y={196} size={28} weight={700} color={THEME.emerald}>
          {zh ? "→ 假設改正" : "→ corrected"}
          <tspan fillOpacity={finds}>{zh ? "，工具找到錯誤" : ", and the tool finds the bug"}</tspan>
        </T>
      </Appear>
      <Appear at={found + 0.6}>
        <T x={PX + 28} y={242} size={26} weight={600} color={THEME.red}>{zh ? "load 的轉換結果，存進了取指令用的 TLB" : "a load's translation went into the instruction TLB"}</T>
      </Appear>
      <Appear at={Math.min(page, run)}>
        <Box x={PX + 28} y={274} w={300} h={148} color={THEME.textSecondary} strokeWidth={3} />
        <T x={PX + 178} y={302} size={28} weight={700} anchor="middle">page</T>
        <T x={PX + 52} y={346} size={26} weight={600}>{zh ? "可讀" : "read"}</T>
        <Mark x={PX + 276} y={346} ok scale={0.42} />
        <T x={PX + 52} y={390} size={26} weight={600}>{zh ? "可執行" : "execute"}</T>
        <Mark x={PX + 276} y={390} ok={false} scale={0.4} />
      </Appear>
      <Appear at={run}>
        <Arrow points={[[PX + 336, 348], [PX + 412, 348]]} color={THEME.red} width={5} />
        <Box x={PX + 420} y={304} w={300} h={88} color={THEME.red} strokeWidth={4} />
        <T x={PX + 570} y={348} size={28} weight={700} color={THEME.red} anchor="middle">{zh ? "程式還是被執行" : "code ran anyway"}</T>
      </Appear>

      </g>

      {/* nothing left to check */}
      <Appear at={contra}>
        <Box x={0} y={LY} w={880} h={LH} color={THEME.borderGlow} />
        <T x={28} y={LY + 34} size={30} weight={700}>{zh ? "假設互相矛盾" : "Contradicting assumptions"}</T>
        <Space x={28} y={LY + 66} w={300} h={146}>
          <rect x={30} y={LY + 68} width={296} height={142} rx={10} fill="url(#empty-slot)" />
        </Space>
        {[-1, 1].map((d) => (
          <g key={d}>
            <line x1={178 + d * 26} x2={178 + d * 26} y1={LY + 60} y2={LY + 218} stroke={THEME.amber} strokeWidth={6} />
            <Arrow points={[[178 + d * 26, LY + 172], [178 + d * 116, LY + 172]]} color={THEME.amber} width={5} />
            <T x={178 + d * 90} y={LY + 118} size={zh ? 24 : 22} weight={700} color={THEME.amber} anchor="middle">{zh ? "只看這邊" : "only here"}</T>
          </g>
        ))}
      </Appear>
      <Appear at={empty}>
        <Lines x={356} y={LY + 139} lines={zh ? ["沒有輸入", "可以檢查"] : ["no inputs left", "to check"]} size={30} weight={700} anchor="start" />
      </Appear>
      <Appear at={pass}>
        <Arrow points={[[582, LY + 139], [640, LY + 139]]} color={THEME.textPrimary} width={4} />
        <Result x={740} y={LY + 118} ok />
        <T x={740} y={LY + 176} size={28} weight={700} color={THEME.red} anchor="middle">{zh ? "什麼都 PASS" : "no matter what"}</T>
      </Appear>

      {/* cover */}
      <Appear at={real}>
        <Box x={928} y={LY} w={880} h={LH} color={THEME.emerald} strokeWidth={3} />
        <Space x={956} y={LY + 66} w={300} h={146} shade={1}>
          <circle cx={1150} cy={LY + 132} r={14} fill={THEME.emerald} stroke={THEME.textPrimary} strokeWidth={3} />
        </Space>
        <Arrow points={[[1262, LY + 139], [1320, LY + 139]]} color={THEME.textPrimary} width={4} />
        <Lines x={1340} y={LY + 139} lines={zh ? ["找出一個實際的例子：", "要檢查的情況真的會發生"] : ["one real example:", "the situation can happen"]} size={30} weight={700} anchor="start" />
      </Appear>
      <Appear at={cover}>
        <T x={956} y={LY + 34} size={34} weight={700} color={THEME.emerald}>cover</T>
      </Appear>
      <Appear at={issue}>
        <Source>{zh ? "藏住的錯誤：openhwfoundation/cva6 issue #3757，已在本專案修正" : "The hidden bug: openhwfoundation/cva6 issue #3757, fixed in this project"}</Source>
      </Appear>
    </Stage>
  );
};
