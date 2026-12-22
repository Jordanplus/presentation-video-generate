import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

const BW = 252;
const GAP = 59;
const Y = 190;
const BH = 250;
const x = (i: number) => i * (BW + GAP);

export const Ch03S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const stages: Array<{ name: string; does: string[]; t: number }> = [
    { name: "PC Gen", does: zh ? ["下一次從哪個", "位址取指令"] : ["which address", "to fetch next"], t: at("第一級", "One, PC Generation") },
    { name: "Fetch", does: zh ? ["從指令快取", "把指令拿進來"] : ["get it from the", "instruction cache"], t: at("第二級", "Two, Fetch") },
    { name: "Decode", does: zh ? ["是什麼指令、", "用哪些暫存器"] : ["what is it?", "which registers?"], t: at("第三級", "Three, Decode") },
    { name: "Issue", does: zh ? ["資料都準備", "好了嗎？"] : ["are the operands", "ready?"], t: at("第四級", "Four, Issue") },
    { name: "Execute", does: zh ? ["運算，或是", "讀寫記憶體"] : ["compute, or", "access memory"], t: at("第五級", "Five, Execute") },
    { name: "Commit", does: zh ? ["結果正式生效，", "寫進暫存器"] : ["result is official:", "write the register"], t: at("第六級", "Six, Commit") },
  ];
  const answer = at("今天的答案", "Today's answer");
  const glow = useAppear(answer);
  const steps = stages.map((s) => useAppear(s.t));
  const pos = steps.reduce((sum, o) => sum + o, 0) - 1;

  return (
    <Stage scene={scene}>
      {stages.map((s, i) => (
        <g key={s.name}>
          <g opacity={0.35 + 0.65 * steps[i]}>
            <Box x={x(i)} y={Y} w={BW} h={BH} color={i === 3 && glow > 0 ? THEME.textPrimary : THEME.borderGlow} strokeWidth={i === 3 ? 2 + 4 * glow : 2} />
            <T x={x(i) + BW / 2} y={Y + 44} size={26} color={THEME.textMuted} mono anchor="middle">
              {i + 1}
            </T>
            <T x={x(i) + BW / 2} y={Y + 96} size={40} weight={700} anchor="middle">
              {s.name}
            </T>
          </g>
          <Appear at={s.t}>
            {s.does.map((l, k) => (
              <T key={k} x={x(i) + BW / 2} y={Y + 162 + k * 38} size={26} color={THEME.textSecondary} anchor="middle">
                {l}
              </T>
            ))}
          </Appear>
          {i < 5 ? (
            <>
              <Arrow points={[[x(i) + BW + 4, Y + BH / 2], [x(i + 1) - 4, Y + BH / 2]]} />
              <rect x={x(i) + BW + GAP / 2 - 8} y={Y + 30} width={12} height={BH - 60} rx={3} fill={THEME.cobalt} />
            </>
          ) : null}
        </g>
      ))}
      {pos >= 0 ? (
        <g>
          <rect x={x(pos) + BW / 2 - 60} y={Y - 92} width={120} height={60} rx={30} fill={INSN.ld} fillOpacity={0.2} stroke={INSN.ld} strokeWidth={2.5} />
          <T x={x(pos) + BW / 2} y={Y - 62} size={32} weight={700} color={INSN.ld} mono anchor="middle">
            ld
          </T>
        </g>
      ) : null}
      <rect x={0} y={Y + BH + 68} width={12} height={44} rx={3} fill={THEME.cobalt} />
      <T x={30} y={Y + BH + 90} size={26} color={THEME.textSecondary}>
        {zh ? "一排正反器：每個時脈上緣，把工作交給下一級" : "Flip-flops: on every rising clock edge, hand the work to the next stage"}
      </T>
      <Appear at={answer}>
        <Arrow points={[[x(3) + BW / 2, Y + BH + 178], [x(3) + BW / 2, Y + BH + 12]]} color={THEME.textPrimary} width={4} />
        <T x={x(3) + BW / 2} y={Y + BH + 206} size={34} weight={700} color={THEME.textPrimary} anchor="middle">
          {zh ? "答案在這裡" : "The answer is here"}
        </T>
      </Appear>
    </Stage>
  );
};
