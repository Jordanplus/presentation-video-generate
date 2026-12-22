import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Question, questions } from "./ch01_s03";
import { Result } from "./ch03_s01";

/* Rows: two designs. Columns: a checker that works and one that is broken. */
const DW = 300;
const C1 = 380;
const C2 = 790;
const CW = 330;
const HY = 134;
const HH = 78;
const R1 = 250;
const R2 = 430;
const RH = 104;

/* The 74 items of the regression. */
const GX = 1220;
const G = 58;
const GCOLS = 10;
const GY = 190;

export const Ch07S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const three = [
    { label: zh ? "比對" : "comparison", t: at("比對、測試", "The comparisons") },
    { label: zh ? "測試" : "tests", t: at("測試、證明", "the tests") },
    { label: zh ? "證明" : "proof", t: at("證明，全部", "the proofs") },
  ];
  const allPass = at("全部 PASS", "all pass");
  const checker = at("可是負責檢查的程式", "the program that does the checking");
  const broken = at("如果本身寫壞了", "could be broken");
  const always = at("不管設計對不對", "Suppose it prints PASS");
  const cannot = at("光看結果是看不出來", "Not from the results alone");
  const reverse = at("所以要反過來試", "So you try the opposite");
  const remove = at("故意拿掉一個修正", "You remove a fix");
  const damage = at("或是把設計改壞", "or damage the design");
  const must = at("檢查必須 FAIL", "has to FAIL");
  const neg = at("這種測試叫", "That is called a negative");
  const n74 = at("74 項", "74 items");
  const n38 = at("38 項", "38 of them");
  const each = at("例如每一個修正", "every fix has a case");
  const out = at("都要試著把它拿掉", "where it is taken out");
  const fails = at("對應的測試會 FAIL", "If the matching test then fails");
  const proves = at("才證明它抓得到", "we know that the test");
  const amber = useAppear(n38);
  // The question stands in the middle until the table below needs the space.
  const down = 250 * (1 - useAppear(checker));

  const design = (y: number, lines: string[], color: string) => (
    <>
      <Box x={0} y={y} w={DW} h={RH} color={color} strokeWidth={3} />
      <Lines x={DW / 2} y={y + RH / 2} lines={lines} size={30} weight={700} color={color === THEME.textPrimary ? undefined : color} />
    </>
  );
  const FY = 634;
  const chain = (x: number, w: number, label: string, color: string) => (
    <>
      <Box x={x} y={FY} w={w} h={84} color={color} strokeWidth={3} />
      <T x={x + w / 2} y={FY + 42} size={28} weight={700} color={color === THEME.textPrimary ? undefined : color} anchor="middle">{label}</T>
    </>
  );

  return (
    <Stage scene={scene}>
      {/* the third question */}
      <g transform={`translate(0 ${down})`}>
      <Question y={0} n={3} text={questions(zh)[2]} subOn={0} w={760} h={84} />
      {three.map((c, i) => (
        <Appear key={c.label} at={c.t}>
          <T x={zh ? 820 + i * 336 : [820, 1230, 1548][i]} y={42} size={30} weight={700}>{c.label}</T>
        </Appear>
      ))}
      <Appear at={allPass}>
        {three.map((c, i) => (
          <Result key={c.label} x={zh ? 970 + i * 336 : [1068, 1386, 1706][i]} y={42} ok size={30} />
        ))}
      </Appear>
      </g>

      {/* a checker that works, and a broken one */}
      <Appear at={checker + 0.35}>
        <Box x={C1} y={HY} w={CW} h={HH} color={THEME.cobalt} strokeWidth={3} />
        <T x={C1 + CW / 2} y={HY + HH / 2} size={30} weight={700} anchor="middle">{zh ? "正常的 checker" : "working checker"}</T>
        {design(R1, zh ? ["正確的設計"] : ["correct design"], THEME.textPrimary)}
        <Arrow points={[[DW + 8, R1 + RH / 2], [C1 - 8, R1 + RH / 2]]} color={THEME.textPrimary} width={4} />
        <Box x={C1} y={R1} w={CW} h={RH} />
        <Result x={C1 + CW / 2} y={R1 + RH / 2} ok />
      </Appear>
      <Appear at={broken}>
        <Box x={C2} y={HY} w={CW} h={HH} color={THEME.red} dashed strokeWidth={3} />
        <T x={C2 + CW / 2} y={HY + HH / 2} size={30} weight={700} color={THEME.red} anchor="middle">{zh ? "寫壞的 checker" : "broken checker"}</T>
      </Appear>
      <Appear at={always}>
        <Box x={C2} y={R1} w={CW} h={RH} />
        <Result x={C2 + CW / 2} y={R1 + RH / 2} ok />
      </Appear>
      <Appear at={cannot}>
        <T x={(C1 + C2 + CW) / 2} y={R1 + RH + 38} size={28} weight={700} color={THEME.amber} anchor="middle">{zh ? "結果一樣，看不出哪一個壞了" : "same result: you can't tell which is broken"}</T>
      </Appear>
      <Appear at={reverse} until={remove}>
        <Box x={0} y={R2} w={DW} h={RH} color={THEME.amber} strokeWidth={3} dashed />
      </Appear>
      <Appear at={remove}>
        {design(R2, zh ? ["拿掉一個修正", "的設計"] : ["design with", "one fix removed"], THEME.amber)}
        <Arrow points={[[DW + 8, R2 + RH / 2], [C1 - 8, R2 + RH / 2]]} color={THEME.textPrimary} width={4} />
      </Appear>
      <Appear at={damage}>
        <T x={DW / 2} y={R2 + RH + 32} size={26} weight={600} color={THEME.amber} anchor="middle">{zh ? "或故意改壞的設計" : "or damaged on purpose"}</T>
      </Appear>
      <Appear at={must}>
        <Box x={C1} y={R2} w={CW} h={RH} color={THEME.emerald} strokeWidth={4} />
        <Result x={C1 + CW / 2 - 40} y={R2 + RH / 2} ok={false} />
        <Mark x={C1 + CW - 62} y={R2 + RH / 2} ok scale={0.7} />
        <T x={C1 + CW / 2} y={R2 + RH + 32} size={28} weight={700} color={THEME.emerald} anchor="middle">{zh ? "檢查有效" : "the check works"}</T>
      </Appear>
      <Appear at={must + 0.8}>
        <Box x={C2} y={R2} w={CW} h={RH} color={THEME.red} strokeWidth={4} />
        <Result x={C2 + CW / 2 - 40} y={R2 + RH / 2} ok />
        <Mark x={C2 + CW - 62} y={R2 + RH / 2} ok={false} scale={0.7} />
        <T x={C2 + CW / 2} y={R2 + RH + 32} size={28} weight={700} color={THEME.red} anchor="middle">{zh ? "檢查抓不到錯誤" : "the check misses the error"}</T>
      </Appear>

      {/* the regression */}
      <Appear at={n74}>
        <T x={GX} y={HY + 20} size={32} weight={700}>{zh ? "regression：74 項" : "Regression: 74 items"}</T>
        {Array.from({ length: 74 }, (_, i) => (
          <g key={i}>
            <rect x={GX + (i % GCOLS) * G} y={GY + Math.floor(i / GCOLS) * 42} width={50} height={34} rx={6} fill={THEME.textSecondary} fillOpacity={0.35} stroke={THEME.textSecondary} strokeWidth={2} />
            {i < 38 ? <rect x={GX + (i % GCOLS) * G} y={GY + Math.floor(i / GCOLS) * 42} width={50} height={34} rx={6} fill={THEME.amber} stroke={THEME.amber} strokeWidth={2} opacity={amber} /> : null}
          </g>
        ))}
      </Appear>
      <Appear at={n38}>
        <T x={GX} y={R2 + RH + 32} size={30} weight={700} color={THEME.amber}>{zh ? "38 項是 negative test" : "38 are negative tests"}</T>
      </Appear>
      <Appear at={neg} until={each}>
        <T x={0} y={FY + 42} size={40} weight={700} color={THEME.amber}>{zh ? "negative test：故意弄壞，檢查必須 FAIL" : "Negative test: break it on purpose, and the check must FAIL"}</T>
      </Appear>

      {/* every fix */}
      <Appear at={each + 0.35}>{chain(0, 300, zh ? "每一個修正" : "every fix", THEME.textPrimary)}</Appear>
      <Appear at={Math.max(out, each + 0.7)}>
        <Arrow points={[[308, FY + 42], [C1 - 8, FY + 42]]} color={THEME.textPrimary} width={4} />
        {chain(C1, CW, zh ? "把它拿掉" : "take it out", THEME.amber)}
      </Appear>
      <Appear at={fails}>
        <Arrow points={[[C1 + CW + 8, FY + 42], [C2 - 8, FY + 42]]} color={THEME.textPrimary} width={4} />
        <Box x={C2} y={FY} w={CW} h={84} color={THEME.textPrimary} strokeWidth={3} />
        <T x={C2 + 24} y={FY + 42} size={28} weight={700}>{zh ? "對應的測試" : "its test"}</T>
        <Result x={C2 + CW - 82} y={FY + 42} ok={false} size={30} />
      </Appear>
      <Appear at={proves}>
        <Arrow points={[[C2 + CW + 8, FY + 42], [GX - 8, FY + 42]]} color={THEME.textPrimary} width={4} />
        {chain(GX, 588, zh ? "證明它抓得到原來的錯誤" : "it really catches the original bug", THEME.emerald)}
      </Appear>
      <Appear at={n74}>
        <Source>{zh ? "出處：2026-12-14 的驗證報告 §4.11" : "Verification report of 2026-12-14, section 4.11"}</Source>
      </Appear>
    </Stage>
  );
};
