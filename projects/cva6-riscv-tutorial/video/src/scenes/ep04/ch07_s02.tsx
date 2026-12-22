import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { ALU_SV } from "./ch05_s01";

const CY = 148;
const CW = 760;
const SIZE = 24;
const STEP = SIZE * 1.55;
const CHAR = SIZE * 0.6021;
const lineY = (i: number) => CY + 64 + (i + 0.5) * STEP;

/* The bugs per unit. */
const SX = 830;
const SW = 978;
const SY = 148;
const SH = 432;
const BASE = SY + SH - 92;
const PITCH = 106;
const Q = 58;

export const Ch07S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const steps = [
    { label: zh ? "放進一個錯誤" : "plant one bug", t: at("放進一個人工挑選", "You put one") },
    { label: zh ? "重建模擬模型" : "rebuild the model", t: at("重新建一次", "rebuild the simulation model") },
    { label: zh ? "把測試跑一遍" : "run the tests", t: at("把測試跑一遍", "run the tests") },
    { label: zh ? "有測試發現嗎？" : "does any test notice?", t: at("看有沒有任何一支", "see whether any") },
  ];
  const named = at("植入錯誤", "is called bug injection");
  const max = at("例如開頭說的 max", "Take the max bug");
  const cut = at("拿掉一行", "Remove one line");
  const uns = at("就變成無號比較", "becomes an unsigned one");
  const pick = at("拿負 1 和 1 去比", "Compare minus one");
  const wrong = at("就會選到負 1", "it picks minus one");
  const n27 = at("27 個錯誤", "27 bugs");
  const caught = at("全部被抓到", "all 27 were caught");
  const ctrl = at("還有一個對照", "There is also a control");
  const comment = at("只改註解", "changes only a comment");
  const not = at("必須回報沒抓到", "must be reported as not caught");
  const always = at("一個永遠說抓到", "a program that always says");
  const units = [
    { n: 3, l: ["ALU"], t: at("ALU", "the ALU") },
    { n: 4, l: ["decoder"], t: at("decoder", "the decoder") },
    { n: 3, l: zh ? ["中斷"] : ["interrupt"], t: at("中斷", "interrupts") },
    { n: 2, l: ["CSR"], t: 0 },
    { n: 4, l: zh ? ["位址", "轉換"] : ["address", "translation"], t: at("位址轉換", "address translation") },
    { n: 3, l: ["cache"], t: at("cache", "the caches") },
    { n: 4, l: ["LSU"], t: 0 },
    { n: 2, l: ["branch"], t: 0 },
    { n: 2, l: zh ? ["乘除法"] : ["mul/div"], t: 0 },
  ];
  const lastUnit = Math.max(...units.map((u) => u.t));
  // The steps stand in the middle until the example needs the space below them.
  const down = 250 * (1 - useAppear(max));
  const BW = 372;
  const BP = 478;
  const NY = 608;
  const NH = 114;
  const nm = NY + NH / 2;
  let k = 0;

  return (
    <Stage scene={scene}>
      {/* one bug at a time */}
      <g transform={`translate(0 ${down})`}>
      {steps.map((s, i) => (
        <g key={s.label} opacity={0.4}>
          <Box x={i * BP} y={0} w={i === 3 ? 374 : BW} h={76} color={THEME.textMuted} />
          <T x={i * BP + BW / 2} y={38} size={30} weight={700} anchor="middle">{s.label}</T>
        </g>
      ))}
      {steps.map((s, i) => (
        <Appear key={s.label} at={s.t}>
          <Box x={i * BP} y={0} w={i === 3 ? 374 : BW} h={76} color={i === 0 ? THEME.red : THEME.cobalt} strokeWidth={3} />
          <T x={i * BP + BW / 2} y={38} size={30} weight={700} anchor="middle">{s.label}</T>
          {i > 0 ? <Arrow points={[[(i - 1) * BP + BW + 8, 38], [i * BP - 8, 38]]} color={THEME.textPrimary} width={4} /> : null}
        </Appear>
      ))}
      <Appear at={steps[3].t + 0.5}>
        <Arrow points={[[3 * BP + BW / 2, 80], [3 * BP + BW / 2, 110], [BW / 2, 110], [BW / 2, 82]]} color={THEME.textMuted} width={4} />
        <rect x={822} y={94} width={zh ? 190 : 230} height={34} fill={THEME.bgDeep} />
        <T x={zh ? 917 : 937} y={111} size={26} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "換下一個錯誤" : "then the next bug"}</T>
      </Appear>
      </g>

      {/* a bug in the RTL */}
      <Appear at={-1} until={max - 0.35}>
        <Box x={594} y={400} w={620} h={250} color={THEME.cyan} strokeWidth={3} />
        <T x={904} y={436} size={34} weight={700} color={THEME.cyan} anchor="middle">CVA6 RTL</T>
        {[430, 500, 380, 460].map((w, i) => (
          <rect key={i} x={640 + (i % 3 ? 40 : 0)} y={476 + i * 40} width={w} height={22} rx={6} fill={THEME.textMuted} fillOpacity={0.4} />
        ))}
      </Appear>
      <Appear at={named} until={max - 0.35}>
        <T x={zh ? 520 : 540} y={525} size={34} weight={700} color={THEME.red} anchor="end">{zh ? "植入錯誤（bug injection）" : "bug injection"}</T>
      </Appear>
      <Appear at={steps[0].t} until={max - 0.35}>
        <Arrow points={[[zh ? 532 : 552, 525], [668, 525]]} color={THEME.red} width={5} />
        <rect x={680} y={514} width={500} height={24} rx={6} fill={THEME.red} />
      </Appear>

      {/* the max bug */}
      <Appear at={max + 0.35}>
        <CodeCard x={0} y={CY} w={CW} title="core/alu.sv:203–208" lines={ALU_SV} size={SIZE} />
      </Appear>
      <Appear at={max + 0.35} until={cut}>
        <rect x={24 + 36 * CHAR - 3} y={lineY(3) - 16} width={3 * CHAR + 6} height={32} rx={4} fill={THEME.cobalt} fillOpacity={0.3} stroke={THEME.cobalt} strokeWidth={2.5} />
      </Appear>
      <Appear at={max + 0.35} until={cut}>
        <T x={24 + 19 * CHAR} y={lineY(5)} size={26} weight={600} color={THEME.emerald}>{zh ? "← 有號比較" : "← compare as signed"}</T>
      </Appear>
      <Appear at={cut}>
        <rect x={8} y={lineY(3) - STEP / 2} width={CW - 16} height={STEP} rx={6} fill={THEME.red} fillOpacity={0.24} />
        <line x1={24 + 12 * CHAR - 6} x2={24 + 44 * CHAR + 6} y1={lineY(3)} y2={lineY(3)} stroke={THEME.red} strokeWidth={4} />
      </Appear>
      <Appear at={cut + 0.35}>
        <T x={24 + 19 * CHAR} y={lineY(5)} size={zh ? 26 : 24} weight={600} color={THEME.textSecondary}>{zh ? "← 有號比較，max 走不到了" : "← signed compare: skipped for max"}</T>
      </Appear>
      <Appear at={uns}>
        <T x={0} y={486} size={28} weight={700} color={THEME.textSecondary} mono>max(-1, 1)</T>
      </Appear>
      <Appear at={pick}>
        <T x={200} y={486} size={28} weight={700}>{zh ? "有號比較" : "signed"}</T>
        <T x={350} y={486} size={32} weight={700} mono color={THEME.emerald}>1</T>
        <Mark x={412} y={486} ok scale={0.5} />
      </Appear>
      <Appear at={wrong}>
        <T x={200} y={542} size={28} weight={700}>{zh ? "無號比較" : "unsigned"}</T>
        <T x={350} y={542} size={32} weight={700} mono color={THEME.red}>−1</T>
        <Mark x={428} y={542} ok={false} scale={0.45} />
        <T x={470} y={542} size={24} weight={600} color={THEME.textSecondary}>{zh ? "負 1 被當成很大的數" : "−1 is taken as a huge value"}</T>
      </Appear>

      {/* all 27 */}
      <Appear at={n27}>
        <Box x={SX} y={SY} w={SW} h={SH} color={THEME.borderGlow} />
        <T x={SX + 28} y={SY + 38} size={32} weight={700}>{zh ? "27 個錯誤，每格一個" : "27 bugs, one per square"}</T>
        <line x1={SX + 14} x2={SX + SW - 14} y1={BASE + 6} y2={BASE + 6} stroke={THEME.textMuted} strokeWidth={3} />
      </Appear>
      <Appear at={caught}>
        <T x={SX + SW - 28} y={SY + 38} size={32} weight={700} color={THEME.emerald} anchor="end">{zh ? "抓到 27 個" : "27 caught"}</T>
      </Appear>
      {units.map((u, i) => {
        const x = SX + 65 + i * PITCH;
        const t = u.t || lastUnit + 0.5;
        return (
          <Appear key={u.l[0]} at={n27}>
            {Array.from({ length: u.n }, (_, r) => {
              const y = BASE - r * (Q + 8) - Q;
              const order = k++;
              return (
                <g key={r}>
                  <rect x={x - Q / 2} y={y} width={Q} height={Q} rx={8} fill={THEME.red} fillOpacity={0.2} stroke={THEME.red} strokeWidth={2.5} />
                  <Appear at={caught + order * 0.05}>
                    <rect x={x - Q / 2} y={y} width={Q} height={Q} rx={8} fill={THEME.bgCardSolid} />
                    <rect x={x - Q / 2} y={y} width={Q} height={Q} rx={8} fill={THEME.emerald} fillOpacity={0.2} stroke={THEME.emerald} strokeWidth={2.5} />
                    <Mark x={x} y={y + Q / 2} ok scale={0.52} />
                  </Appear>
                </g>
              );
            })}
            <Appear at={t}>
              <Lines x={x} y={BASE + 44} lines={u.l} size={zh ? 26 : 23} weight={700} />
            </Appear>
          </Appear>
        );
      })}

      {/* the control */}
      <Appear at={ctrl}>
        <Box x={0} y={NY} w={1808} h={NH} color={THEME.textMuted} />
        <T x={28} y={nm} size={32} weight={700}>{zh ? "對照" : "Control"}</T>
        <rect x={180} y={nm - Q / 2} width={Q} height={Q} rx={8} fill={THEME.textMuted} fillOpacity={0.2} stroke={THEME.textMuted} strokeWidth={2.5} strokeDasharray="8 7" />
        <T x={180 + Q / 2} y={nm} size={30} weight={700} mono color={THEME.textSecondary} anchor="middle">//</T>
      </Appear>
      <Appear at={comment}>
        <Lines x={270} y={nm} lines={zh ? ["假錯誤：", "只改註解"] : ["fake bug: changes", "only a comment"]} size={28} weight={700} anchor="start" />
      </Appear>
      <Appear at={not}>
        <Arrow points={[[540, nm], [610, nm]]} color={THEME.textPrimary} width={4} />
        <T x={630} y={nm} size={zh ? 32 : 30} weight={700}>{zh ? "必須回報「沒抓到」" : "must report “not caught”"}</T>
        <Mark x={zh ? 960 : 1036} y={nm} ok scale={0.6} />
      </Appear>
      <Appear at={always}>
        <line x1={1100} x2={1100} y1={NY + 16} y2={NY + NH - 16} stroke={THEME.borderSubtle} strokeWidth={3} />
        <Lines x={1130} y={nm} lines={zh ? ["如果這裡也說「抓到」，", "負責檢查的程式就不能信"] : ["If even this one were “caught”,", "the 27 above would prove nothing"]} size={28} weight={700} color={THEME.amber} anchor="start" />
      </Appear>
      <Appear at={max}><Source>{zh ? "去掉的那一行：dv/bug_injection/bugs/03-alu-max-unsigned.patch" : "The removed line: dv/bug_injection/bugs/03-alu-max-unsigned.patch"}</Source></Appear>
    </Stage>
  );
};
