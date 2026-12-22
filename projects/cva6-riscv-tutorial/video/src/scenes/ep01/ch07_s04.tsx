import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, InsnCell, Source, Stage, T, useAppear, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/* Each configuration stands at the head of its column of results. */
const COLX = [420, 1130];
const CW = 678;
const CARD_Y = 44;
const RY = 186;
const RH = 72;
const rowY = (i: number) => RY + i * (RH + 10);

/* Issue, scoreboard, commit: what limits the flow. */
const FY = 492;
const FH = 200;
const ISSUE = { x: 0, w: 300 };
const SB = { x: 560, w: 560 };
const COMMIT = { x: 1420, w: 388 };
const PILE: Insn[] = ["add", "addi", "ld"];
const MID = FY + FH / 2;

export const Ch07S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const copy = at("複製一份設定", "We copied the configuration");
  const one = at("從兩個改成一個", "from two to one");
  const four = at("還是 4 個週期", "still takes four cycles");
  const sum = at("從 254 變成 255", "from 254 cycles to 255");
  const same = at("還是 318", "still 318");
  const issue = at("每個週期最多只發出一條", "at most one instruction issues");
  const commit = at("提交也不可能更快", "no more than one per cycle can commit");
  const second = at("第二個 port 只能", "The second port only helps");
  const answer = at("決定速度的是 issue", "issue sets the pace");
  const glow = useAppear(answer);

  const rows: Array<{ label: string; values: [string, string]; t: number }> = [
    { label: zh ? "對調後，每一圈" : "Swapped, 1 iteration", values: ["4", "4"], t: four },
    { label: zh ? "對調後，64 圈合計" : "Swapped, 64 iterations", values: ["254", "255"], t: sum },
    { label: zh ? "原本，64 圈合計" : "Original, 64 iterations", values: ["318", "318"], t: same },
  ];

  return (
    <Stage scene={scene}>
      <T x={COLX[0]} y={18} size={30} weight={700}>
        {zh ? "原本的設定：2 個 commit port" : "As configured: 2 commit ports"}
      </T>
      <CodeCard x={COLX[0]} y={CARD_Y} w={CW} title="cv64a60ax_nofd_config_pkg.sv:41" lines={["   NrCommitPorts: unsigned'(2),"]} size={28} />
      <Appear at={copy}>
        <T x={COLX[1]} y={18} size={30} weight={700}>
          {zh ? "實驗：1 個 commit port" : "Experiment: 1 commit port"}
        </T>
      </Appear>
      <Appear at={copy} until={one}>
        <CodeCard x={COLX[1]} y={CARD_Y} w={CW} title={zh ? "複製的設定" : "the copy"} lines={["   NrCommitPorts: unsigned'(2),"]} size={28} />
      </Appear>
      <Appear at={one}>
        <CodeCard x={COLX[1]} y={CARD_Y} w={CW} title={zh ? "複製的設定，只改這一行" : "the copy, only this line changed"} lines={["   NrCommitPorts: unsigned'(1),"]} size={28} />
        {/* blue: the kit's red highlight stands for a stall */}
        <rect x={COLX[1] + 8} y={CARD_Y + 64} width={CW - 16} height={28 * 1.55} rx={6} fill={THEME.cobalt} fillOpacity={0.26} stroke={THEME.cobalt} strokeWidth={2} />
      </Appear>

      {rows.map((r, i) => (
        <g key={r.label}>
          <T x={0} y={rowY(i) + RH / 2} size={30} weight={600}>
            {r.label}
          </T>
          {COLX.map((cx, c) => (
            <g key={cx}>
              <rect x={cx} y={rowY(i)} width={CW} height={RH} rx={10} fill={THEME.bgCardSolid} stroke={THEME.borderSubtle} strokeWidth={2} />
              <Appear at={r.t + 0.4 * c}>
                <text x={cx + CW / 2} y={rowY(i) + RH / 2} textAnchor="middle" dominantBaseline="central" fontFamily={THEME.fontSans} fontSize={28} fontWeight={500} fill={THEME.textSecondary}>
                  <tspan fontSize={46} fontWeight={700} fill={THEME.textPrimary}>
                    {r.values[c]}
                  </tspan>
                  <tspan dx={14}>{zh ? "週期" : "cycles"}</tspan>
                </text>
              </Appear>
            </g>
          ))}
        </g>
      ))}

      {/* one in per cycle, up to two out */}
      <Box x={ISSUE.x} y={FY} w={ISSUE.w} h={FH} color={glow > 0 ? THEME.textPrimary : THEME.borderGlow} strokeWidth={2 + 5 * glow} />
      <T x={ISSUE.x + ISSUE.w / 2} y={MID - 26 * glow} size={42} weight={700} anchor="middle">
        Issue
      </T>
      <Box x={SB.x} y={FY} w={SB.w} h={FH} color={THEME.borderGlow} />
      <T x={SB.x + 24} y={FY + 34} size={30} weight={700}>
        Scoreboard
      </T>
      <Box x={COMMIT.x} y={FY} w={COMMIT.w} h={FH} color={THEME.borderGlow} />
      <T x={COMMIT.x + COMMIT.w / 2} y={MID} size={42} weight={700} anchor="middle">
        Commit
      </T>
      <Appear at={issue}>
        <Arrow points={[[ISSUE.x + ISSUE.w + 8, MID], [SB.x - 8, MID]]} color={THEME.textPrimary} width={7} />
        <T x={(ISSUE.x + ISSUE.w + SB.x) / 2} y={MID - 36} size={28} weight={700} anchor="middle">
          {zh ? "最多 1 條" : "at most 1"}
        </T>
        <T x={(ISSUE.x + ISSUE.w + SB.x) / 2} y={MID + 36} size={24} color={THEME.textSecondary} anchor="middle">
          {zh ? "每週期" : "per cycle"}
        </T>
      </Appear>
      <Appear at={commit}>
        <Arrow points={[[SB.x + SB.w + 8, MID - 24], [COMMIT.x - 8, MID - 24]]} color={THEME.textPrimary} width={7} />
        <T x={(SB.x + SB.w + COMMIT.x) / 2} y={MID - 58} size={28} weight={700} anchor="middle">
          {zh ? "長期也只有 1 條" : "over time: also 1"}
        </T>
      </Appear>
      <Appear at={second}>
        <Arrow points={[[SB.x + SB.w + 8, MID + 24], [COMMIT.x - 8, MID + 24]]} color={THEME.textMuted} width={7} dashed />
        <T x={(SB.x + SB.w + COMMIT.x) / 2} y={MID + 58} size={26} color={THEME.textSecondary} anchor="middle">
          {zh ? "第二個 port" : "second port"}
        </T>
        {PILE.map((insn, i) => (
          <InsnCell key={insn} x={SB.x + 24 + i * 174} y={FY + 66} w={164} h={64} insn={insn} size={30} />
        ))}
        <T x={SB.x + SB.w / 2} y={FY + 164} size={26} weight={600} color={THEME.textSecondary} anchor="middle">
          {zh ? "指令積在一起時，第二個 port 清得快一點" : "the second port clears a pile-up sooner"}
        </T>
      </Appear>
      <Appear at={answer}>
        <T x={ISSUE.x + ISSUE.w / 2} y={MID + 32} size={30} weight={700} anchor="middle">
          {zh ? "決定速度的是這裡" : "sets the pace"}
        </T>
      </Appear>
      <Source>
        {zh
          ? "RTL 模擬，第二遍（資料已在快取）。只有一個 port 的模型是為了這個實驗做的，不是這個系列用的設定"
          : "RTL simulation, second pass (data already in the cache). The one-port model was built for this experiment; it is not the configuration used in this series"}
      </Source>
    </Stage>
  );
};
