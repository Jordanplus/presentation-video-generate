import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { HIT } from "../ep02/ch01_s03";
import { PageTable } from "../ep02/ch06_s01";

/** What the program of the series reports: the sum it checks and the last line it prints. 700 x 184. */
export const ResultCard: React.FC<{ x: number; y: number; zh: boolean; sum?: number; pass?: number }> = ({ x, y, zh, sum = 1, pass = 1 }) => (
  <g>
    <Box x={x} y={y} w={700} h={184} fill="#060A14" />
    <T x={x + 24} y={y + 28} size={24} color={THEME.textMuted}>{zh ? "陣列加總程式" : "the array-sum program"}</T>
    <line x1={x} x2={x + 700} y1={y + 54} y2={y + 54} stroke={THEME.borderSubtle} strokeWidth={2} />
    <T x={x + 24} y={y + 90} size={36} mono>1 + 2 + … + 64 =</T>
    <g opacity={sum}>
      <T x={x + 404} y={y + 90} size={40} weight={700} mono>2,080</T>
      <Mark x={x + 610} y={y + 90} ok scale={0.75} />
    </g>
    <g opacity={pass}>
      <T x={x + 24} y={y + 146} size={40} weight={700} mono color={THEME.emerald}>PASS</T>
    </g>
  </g>
);

const TW = 400;
const PITCH = (W - TW) / 3;
const tx = (i: number) => i * PITCH;
const TY = 72;
const TH = 150;
const MY = 262;
const CY = 498;
const CH = 88;
const STEP = [150, 769, 1388];
const SW = 420;

export const Ch01S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const stops = [at("pipeline、", "the pipeline"), at("cache、", "the cache"), at("位址轉換", "address translation"), at("和匯流排", "and the bus")];
  const lit = stops.map(useAppear);
  const pos = stops.slice(1).reduce((p, s) => p + interpolate(sec, [s - 0.25, s + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0);
  const px = TW / 2 + pos * PITCH;
  const program = at("那支把 1 加到 64", "Our little program");
  // The recap stands in the middle until the program needs the room.
  const low = interpolate(sec, [program - 0.4, program + 0.35], [220, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const sum = useAppear(at("正確答案 2,080", "gets 2,080 every time"));
  const passed = at("也印出 PASS", "prints PASS");
  const pass = useAppear(passed);
  const ask = at("所以這顆 CPU 是對的嗎", "So is this CPU correct");
  const here = at("這一集要回答的", "That is the question");
  const verify = at("做晶片的人", "Chip designers");
  /* the English word, which only the Chinese narration introduces */
  const term = useAppear(zh ? cueAt(scene, "英文是 verification") : 1e9);
  const find = at("找出設計裡的錯誤", "finding the errors");
  const soft = at("軟體有錯", "You can patch");
  const chip = at("晶片做好之後", "If a finished chip");
  const redo = at("通常得改設計", "you usually have to fix");
  const all = at("所以要在製造之前", "So the errors need");

  const pics = [
    [0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={tx(0) + 86 + i * 39} y={TY + 18} width={32} height={70} rx={6} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
    )),
    Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={tx(1) + 112 + (i % 4) * 44} y={TY + 16 + Math.floor(i / 4) * 25} width={44} height={25} fill={HIT} fillOpacity={0.3} stroke={HIT} strokeWidth={2} />
    )),
    [0, 1, 2].map((i) => <PageTable key={i} x={tx(2) + 104 + i * 68} y={TY + 14} w={56} h={78} />),
    <g key="bus">
      <rect x={tx(3) + 40} y={TY + 49} width={320} height={8} rx={4} fill={THEME.textSecondary} />
      {[80, 172, 264].map((dx, i) => (
        <g key={dx}>
          <path d={`M${tx(3) + dx + 28},${TY + (i === 1 ? 57 : 41)} v${i === 1 ? 12 : 10}`} stroke={THEME.textSecondary} strokeWidth={3} />
          <rect x={tx(3) + dx} y={TY + (i === 1 ? 66 : 14)} width={56} height={27} rx={5} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
        </g>
      ))}
    </g>,
  ];
  const names = zh ? ["pipeline", "cache", "位址轉換", "匯流排"] : ["pipeline", "cache", "address translation", "bus"];
  const steps = zh ? ["RTL 設計", "驗證", "製造晶片"] : ["RTL design", "Verification", "Fabrication"];
  const found = useAppear(find);
  const done = useAppear(all);

  return (
    <Stage scene={scene}>
      {/* the way of the load through episodes 1 to 3 */}
      <g transform={`translate(0 ${low})`}>
      <line x1={TW / 2} x2={tx(3) + TW / 2} y1={30} y2={30} stroke={THEME.textMuted} strokeOpacity={0.45} strokeWidth={6} />
      <line x1={TW / 2} x2={px} y1={30} y2={30} stroke={INSN.ld} strokeWidth={6} />
      {names.map((n, i) => (
        <g key={n} opacity={0.35 + 0.65 * lit[i]}>
          <Box x={tx(i)} y={TY} w={TW} h={TH} color={THEME.borderGlow} />
          {pics[i]}
          <T x={tx(i) + TW / 2} y={TY + 122} size={28} weight={700} anchor="middle">{n}</T>
        </g>
      ))}
      <rect x={px - 130} y={1} width={260} height={58} rx={29} fill="#0F2A3A" stroke={INSN.ld} strokeWidth={2.5} />
      <T x={px} y={30} size={30} weight={700} color={INSN.ld} mono anchor="middle">ld a5,0(a4)</T>
      </g>

      <Appear at={program + 0.35}>
        <ResultCard x={0} y={MY} zh={zh} sum={sum} pass={pass} />
      </Appear>
      <Appear at={ask}>
        <Arrow points={[[716, MY + 92], [890, MY + 92]]} color={THEME.textPrimary} width={5} />
        <Box x={904} y={MY} w={W - 904} h={184} color={THEME.textPrimary} strokeWidth={4} />
        <T x={944} y={MY + 92} size={52} weight={700}>{zh ? "這顆 CPU 是對的嗎" : "Is this CPU correct"}</T>
        <T x={W - 90} y={MY + 96} size={130} weight={700} color={THEME.amber} anchor="middle">?</T>
      </Appear>
      <Appear at={here}>
        <rect x={944} y={MY - 22} width={zh ? 200 : 370} height={44} rx={22} fill={THEME.textPrimary} />
        <T x={944 + (zh ? 100 : 185)} y={MY} size={24} weight={700} color={THEME.bgDeep} anchor="middle">{zh ? "這一集的問題" : "the question for this episode"}</T>
      </Appear>

      {/* where verification stands */}
      <Appear at={verify}>
        <T x={0} y={CY + CH / 2} size={zh ? 32 : 28} weight={700}>{zh ? "晶片" : "Chip"}</T>
        {[0, 1].map((i) => (
          <Arrow key={i} points={[[STEP[i] + SW + 8, CY + CH / 2], [STEP[i + 1] - 8, CY + CH / 2]]} color={THEME.textPrimary} width={4} />
        ))}
        {steps.map((s, i) => (
          <g key={s}>
            <Box x={STEP[i]} y={CY} w={SW} h={CH} color={i === 1 ? INSN.ld : THEME.textMuted} fill={i === 1 ? "#0F2A3A" : THEME.bgCardSolid} strokeWidth={i === 1 ? 4 + 2 * done : 2} />
            <T x={STEP[i] + SW / 2 - (i === 1 ? 93 * term : 0)} y={CY + CH / 2 - (i === 1 ? 18 * found : 0)} size={36} weight={700} color={i === 1 ? INSN.ld : THEME.textPrimary} anchor="middle">{s}</T>
          </g>
        ))}
        <g opacity={term}>
          <T x={STEP[1] + SW / 2 - 41} y={CY + CH / 2 - 18 * found} size={30} weight={700} color={INSN.ld}>verification</T>
        </g>
      </Appear>
      <Appear at={find}>
        <T x={STEP[1] + SW / 2} y={CY + 66} size={26} weight={600} anchor="middle">{zh ? "製造之前，找出設計裡的錯誤" : "find errors before fabrication"}</T>
      </Appear>
      <Appear at={chip}>
        <Arrow points={[[STEP[2] + SW / 2, CY + CH + 6], [STEP[2] + SW / 2, CY + CH + 34], [STEP[0] + SW / 2, CY + CH + 34], [STEP[0] + SW / 2, CY + CH + 6]]} color={THEME.red} width={4} />
      </Appear>
      <Appear at={redo}>
        <T x={STEP[1] + SW / 2} y={CY + CH + 62} size={28} weight={700} color={THEME.red} anchor="middle">
          {zh ? "做好才發現電路錯了：通常得改設計、重做一批" : "a bug in a finished chip: usually fix the design and build new silicon"}
        </T>
      </Appear>
      <Appear at={soft}>
        <T x={0} y={700} size={zh ? 32 : 28} weight={700}>{zh ? "軟體" : "Software"}</T>
        {(zh ? ["程式有錯", "更新"] : ["bug found", "update"]).map((s, i) => (
          <g key={s}>
            <Box x={150 + i * 330} y={672} w={250} h={56} color={i ? THEME.emerald : THEME.textMuted} />
            <T x={275 + i * 330} y={700} size={28} weight={700} color={i ? THEME.emerald : THEME.textPrimary} anchor="middle">{s}</T>
          </g>
        ))}
        <Arrow points={[[408, 700], [472, 700]]} color={THEME.textPrimary} width={4} />
      </Appear>
      <Appear at={all}>
        <T x={STEP[1] + SW / 2} y={CY - 24} size={28} weight={700} color={INSN.ld} anchor="middle">{zh ? "在這裡，盡量把錯誤找完" : "find them here"}</T>
      </Appear>
      <Appear at={passed}>
        <Source>{zh ? "RTL 模擬。程式自己檢查這個和，但不印出來；它印的最後一行是 PASS" : "RTL simulation. The program checks the sum but does not print it; the last line it prints is PASS"}</Source>
      </Appear>
    </Stage>
  );
};
