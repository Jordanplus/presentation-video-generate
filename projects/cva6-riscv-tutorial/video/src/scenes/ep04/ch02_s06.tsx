import React from "react";
import { Appear, Arrow, Box, cueAt, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { SpecDoc } from "./ch02_s01";
import { Stray } from "./ch02_s04";

const CW = 434;
const x = (i: number) => i * ((W - CW) / 3);
const mid = (i: number) => x(i) + CW / 2;
const CY = 158;
const CH = 366;
const BUS = 124;
const SPEC_BUS = 556;
const DY = 592;

export const Ch02S06: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const four = at("有四種可能", "four possible causes");
  const t = [
    at("RTL 錯了", "the RTL is wrong"),
    at("參考模型錯了", "the reference model is wrong"),
    at("測試環境或工具錯了", "the testbench or a tool"),
    at("兩邊都對", "both sides are right"),
  ];
  const on = t.map(useAppear);
  const want = at("這是我們想抓的", "which is what we are hunting");
  const all = at("記了 26 個問題", "logged 26 problems");
  const model = useAppear(at("其中 13 個是模型本身", "13 were errors in the model"));
  const fixed = useAppear(at("修好 10 個", "It fixed ten"));
  const avoid = at("剩下 3 個", "writes its tests to avoid");
  const letter = at("像剛才黏在一起", "like the letter stuck");
  const allow = at("只是規格允許不同", "because the specification allows");
  const speed = at("裝置的快慢不同", "a device runs at a different");
  const spec = at("要回到規格", "you go back to the specification");
  const find = at("先找原因", "find the cause first");
  const rush = at("不要急著改 RTL", "Don't rush to change");
  const hunted = useAppear(want);
  const names = zh
    ? ["RTL 錯了", "參考模型錯了", "測試環境或工具錯了", "兩邊都對"]
    : ["RTL is wrong", "Reference model is wrong", "Testbench or tool is wrong", "Both are right"];

  return (
    <Stage scene={scene}>
      <Box x={604} y={0} w={600} h={88} color={THEME.red} fill="#3B1A22" strokeWidth={4} />
      <T x={W / 2} y={44} size={40} weight={700} anchor="middle">{zh ? "FAIL：兩邊不一致" : "FAIL: the two sides differ"}</T>

      <Appear at={four}>
        <line x1={W / 2} x2={W / 2} y1={90} y2={BUS} stroke={THEME.textPrimary} strokeWidth={4} />
        <line x1={mid(0) - 2} x2={mid(3) + 2} y1={BUS} y2={BUS} stroke={THEME.textPrimary} strokeWidth={4} />
        {names.map((_, i) => (
          <g key={i}>
            <Arrow points={[[mid(i), BUS], [mid(i), CY - 6]]} color={THEME.textPrimary} width={4} />
            <g opacity={1 - on[i]}>
              <Box x={x(i)} y={CY} w={CW} h={CH} color={THEME.textMuted} fill="none" dashed />
              <T x={mid(i)} y={CY + CH / 2} size={80} weight={700} color={THEME.textMuted} anchor="middle">?</T>
            </g>
          </g>
        ))}
      </Appear>
      {names.map((n, i) => (
        <Appear key={n} at={t[i]}>
          <Box x={x(i)} y={CY} w={CW} h={CH} color={i === 0 && hunted > 0 ? THEME.red : THEME.textMuted} strokeWidth={i === 0 ? 2 + 3 * hunted : 2} />
          <T x={x(i) + 24} y={CY + 42} size={zh ? 34 : 26} weight={700}>
            {`${i + 1}  ${n}`}
          </T>
        </Appear>
      ))}

      {/* 1: the design */}
      <Appear at={t[0]}>
        <rect x={mid(0) - 130} y={CY + 104} width={260} height={120} rx={10} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.cyan} strokeWidth={3} />
        <T x={mid(0) - 50} y={CY + 164} size={36} weight={700} color={THEME.cyan} anchor="middle">RTL</T>
        <Mark x={mid(0) + 70} y={CY + 164} ok={false} />
      </Appear>
      <Appear at={want}>
        <T x={mid(0)} y={CY + 296} size={zh ? 34 : 30} weight={700} color={THEME.red} anchor="middle">{zh ? "我們想抓的" : "what we are hunting for"}</T>
      </Appear>

      {/* 2: the model, one square per logged problem */}
      <Appear at={all}>
        <T x={x(1) + 24} y={CY + 94} size={26} color={THEME.textSecondary}>{zh ? "替 Spike 記下的 26 個問題" : "26 problems logged with Spike"}</T>
        {Array.from({ length: 26 }, (_, k) => {
          const first = k < 13;
          const cx = x(1) + 24 + (k % 13) * 30;
          const cy = CY + (first ? 120 : 288);
          const col = first && k < 10 && fixed > 0.5 ? THEME.emerald : THEME.amber;
          return (
            <g key={k}>
              <rect x={cx} y={cy} width={26} height={30} rx={4} fill={THEME.textMuted} fillOpacity={0.25} stroke={THEME.textMuted} strokeWidth={2} />
              {first ? <rect opacity={model} x={cx} y={cy} width={26} height={30} rx={4} fill={col} fillOpacity={0.45} stroke={col} strokeWidth={2.5} /> : null}
            </g>
          );
        })}
      </Appear>
      <g opacity={model}>
        <T x={x(1) + 24} y={CY + 180} size={26} weight={700}>{zh ? "13 個是模型本身的錯誤" : "13 errors in the model itself"}</T>
        <T x={x(1) + 24} y={CY + 340} size={22} color={THEME.textMuted}>{zh ? "另外 13 個：建置、執行環境、平台" : "other 13: build, run setup, platform"}</T>
      </g>
      <g opacity={fixed}>
        <T x={x(1) + 24} y={CY + 222} size={28} weight={700} color={THEME.emerald}>{zh ? "修好 10 個" : "10 fixed"}</T>
      </g>
      <Appear at={avoid}>
        <T x={x(1) + CW - 24} y={CY + 222} size={28} weight={700} color={THEME.amber} anchor="end">{zh ? "避開 3 個" : "3 avoided by tests"}</T>
      </Appear>

      {/* 3: the way the log was collected */}
      <Appear at={letter}>
        <rect x={x(2) + 24} y={CY + 124} width={CW - 48} height={80} rx={10} fill="#060A14" stroke={THEME.borderSubtle} strokeWidth={2} />
        <Stray x={x(2) + 92} y={CY + 164} on={1} size={32} />
        <T x={x(2) + 96} y={CY + 164} size={32} mono>core   0: 3 …</T>
        <T x={mid(2)} y={CY + 296} size={30} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "第 545 個事件" : "event 545"}</T>
      </Appear>

      {/* 4: two right answers */}
      <Appear at={t[3]}>
        {["CVA6 RTL", "Spike"].map((n, i) => (
          <g key={n}>
            <rect x={x(3) + 24 + i * 200} y={CY + 84} width={186} height={76} rx={10} fill={THEME.bgDeep} stroke={i ? THEME.textPrimary : THEME.cyan} strokeWidth={2.5} />
            <T x={x(3) + 38 + i * 200} y={CY + 122} size={24} weight={700} color={i ? THEME.textPrimary : THEME.cyan}>{n}</T>
            <Mark x={x(3) + 184 + i * 200} y={CY + 122} ok scale={0.42} />
          </g>
        ))}
      </Appear>
      <Appear at={allow}>
        <T x={mid(3)} y={CY + 204} size={zh ? 28 : 26} weight={700} anchor="middle">{zh ? "規格允許不同的結果" : "the spec allows both results"}</T>
      </Appear>
      <Appear at={speed}>
        <T x={mid(3)} y={CY + 250} size={zh ? 28 : 26} weight={700} anchor="middle">{zh ? "或是裝置的快慢不同" : "or the device speed differs"}</T>
        <T x={mid(3)} y={CY + 296} size={30} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "第 551 個事件" : "event 551"}</T>
      </Appear>

      {/* which one: the specification decides */}
      <Appear at={spec}>
        <line x1={mid(0) - 2} x2={mid(3) + 2} y1={SPEC_BUS} y2={SPEC_BUS} stroke={THEME.emerald} strokeWidth={4} />
        <line x1={390} x2={390} y1={DY} y2={SPEC_BUS} stroke={THEME.emerald} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => (
          <Arrow key={i} points={[[mid(i), SPEC_BUS], [mid(i), CY + CH + 6]]} color={THEME.emerald} width={4} />
        ))}
        <SpecDoc x={0} y={DY} w={780} h={140} color={THEME.emerald} />
        <T x={32} y={DY + 46} size={36} weight={700}>{zh ? "RISC-V 指令集規格" : "RISC-V specification"}</T>
        <T x={32} y={DY + 98} size={28} color={THEME.textSecondary}>{zh ? "看它怎麼寫，才能判斷是哪一種" : "read what it says to tell which one it is"}</T>
      </Appear>
      <Appear at={find}>
        <Arrow points={[[792, DY + 70], [872, DY + 70]]} color={THEME.textPrimary} width={5} />
        <Box x={884} y={DY} w={400} h={140} color={THEME.textPrimary} strokeWidth={4} />
        <T x={1084} y={DY + 70} size={40} weight={700} anchor="middle">{zh ? "先找出原因" : "find the cause"}</T>
      </Appear>
      <Appear at={rush}>
        <Arrow points={[[1296, DY + 70], [1376, DY + 70]]} color={THEME.textPrimary} width={5} />
        <Box x={1388} y={DY} w={W - 1388} h={140} color={THEME.textMuted} />
        <Lines x={(1388 + W) / 2} y={DY + 70} lines={zh ? ["再決定改什麼", "（不一定是 RTL）"] : ["then decide what to fix", "(maybe not the RTL)"]} size={30} weight={700} />
      </Appear>
    </Stage>
  );
};
