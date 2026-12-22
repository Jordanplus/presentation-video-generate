import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Box, cueAt, INSN, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";

/* The 192 instructions in the order of dv/isa_cov/isa.py; the 26 that the quiet program executes (evidence/insn_kinds.txt). */
const USED = [15, 19, 20, 21, 28, 29, 40, 42, 46, 47, 58, 59, 61, 149, 151, 152, 153, 164, 165, 173, 174, 176, 183, 186, 188, 189];
const NAMED: Record<number, { name: string; color: string }> = {
  174: { name: "c.ld", color: INSN.ld },
  165: { name: "c.add", color: INSN.add },
  149: { name: "c.addi", color: INSN.addi },
  42: { name: "bne", color: INSN.bne },
};
const MAX = 116;
const CW = W / 16;
const RH = 36;
const GY = 84;
const cellX = (i: number) => (i % 16) * CW;
const cellY = (i: number) => GY + Math.floor(i / 16) * RH;
const GEND = GY + 12 * RH;
const LOW = GEND + 44;
const LH = 178;

export const Ch01S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const quiet = at("拿掉印字的部分", "Without its printing code");
  const count = at("它總共執行 1,365", "it executes 1,365");
  const kinds = at("只有 26 種", "only 26 different ones");
  const all = at("這顆 CPU 支援的指令有", "This CPU supports 192");
  const never = at("其餘 166 種", "so there are 166");
  const bug = at("假設設計裡有一個錯誤", "Now suppose");
  const max = at("max 指令", "max instruction");
  const wrong = at("把負 1 當成", "treats minus one");
  const noMax = at("我們的程式沒有用到 max", "Our program has no max");
  const still = at("所以照樣算出 2,080", "so it still gets 2,080");
  const took = at("這支程式走過的路徑", "on the paths this program took");
  const took2 = at("沒有出過影響答案的錯", "nothing went wrong");
  const not = at("沒走過的地方", "About the paths it did not take");
  const nothing = at("它什麼都沒有告訴你", "it tells you nothing");
  const lit = USED.map((_, k) => Math.min(1, Math.max(0, (sec - kinds - k * 0.05) / 0.3)));
  const isMax = useAppear(max);
  const unknown = useAppear(not);
  const mx = cellX(MAX);
  const my = cellY(MAX);

  return (
    <Stage scene={scene}>
      <T x={0} y={30} size={32} weight={700}>{zh ? "陣列加總程式" : "The array-sum program"}</T>
      <Appear at={quiet}>
        <T x={zh ? 214 : 376} y={30} size={28} color={THEME.textSecondary}>{zh ? "不印字的版本" : "(quiet version)"}</T>
      </Appear>
      <Appear at={count}>
        <T x={zh ? 430 : 606} y={30} size={32} weight={700}>{zh ? "執行 1,365 條指令" : "1,365 instructions"}</T>
      </Appear>
      <Appear at={kinds}>
        <rect x={zh ? 776 : 940} y={12} width={52} height={36} rx={6} fill={THEME.cobalt} fillOpacity={0.6} stroke={THEME.textPrimary} strokeWidth={2.5} />
        <T x={zh ? 842 : 1006} y={30} size={32} weight={700}>{zh ? "用到 26 種" : "26 different ones"}</T>
      </Appear>
      <Appear at={never}>
        <rect x={zh ? 1068 : 1328} y={12} width={52} height={36} rx={6} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeOpacity={0.6} strokeWidth={2} />
        <T x={zh ? 1134 : 1394} y={30} size={32} weight={700} color={THEME.textMuted}>{zh ? "166 種一次也沒碰到" : "166 never executed"}</T>
      </Appear>

      {Array.from({ length: 192 }, (_, i) => {
        const k = USED.indexOf(i);
        const on = k < 0 ? 0 : lit[k];
        const n = NAMED[i];
        const c = n?.color ?? THEME.cobalt;
        const mxOn = i === MAX ? isMax : 0;
        return (
          <g key={i}>
            <rect x={cellX(i) + 4} y={cellY(i) + 4} width={CW - 8} height={RH - 8} rx={5} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeOpacity={0.35} strokeWidth={2} />
            {on > 0 ? <rect opacity={on} x={cellX(i) + 4} y={cellY(i) + 4} width={CW - 8} height={RH - 8} rx={5} fill={c} fillOpacity={n ? 0.25 : 0.6} stroke={n ? c : THEME.textPrimary} strokeWidth={2.5} /> : null}
            {on > 0 && n ? <g opacity={on}><T x={cellX(i) + CW / 2} y={cellY(i) + RH / 2} size={22} weight={700} mono color={c} anchor="middle">{n.name}</T></g> : null}
            {mxOn > 0 ? (
              <g opacity={mxOn}>
                <rect x={cellX(i) + 4} y={cellY(i) + 4} width={CW - 8} height={RH - 8} rx={5} fill={THEME.red} fillOpacity={0.3} stroke={THEME.red} strokeWidth={3} />
                <T x={cellX(i) + CW / 2} y={cellY(i) + RH / 2} size={22} weight={700} mono color={THEME.red} anchor="middle">max</T>
              </g>
            ) : null}
            {k < 0 && i !== MAX && unknown > 0 ? <g opacity={unknown}><T x={cellX(i) + CW / 2} y={cellY(i) + RH / 2} size={22} weight={700} color={THEME.textSecondary} anchor="middle">?</T></g> : null}
          </g>
        );
      })}
      <Appear at={all}>
        <T x={W} y={GEND + 20} size={26} color={THEME.textSecondary} anchor="end">{zh ? "一格是一種指令：這顆 CPU 支援 192 種" : "one cell per instruction: this CPU supports 192"}</T>
      </Appear>

      {/* a bug in an instruction the program does not use */}
      <Appear at={bug}>
        <Box x={0} y={LOW} w={860} h={LH} color={THEME.red} />
        <T x={28} y={LOW + 34} size={28} weight={700} color={THEME.red}>{zh ? "假設設計裡有一個錯誤" : "Suppose the design has a bug"}</T>
      </Appear>
      <Appear at={max}>
        <polyline points={`${mx},${LOW} ${mx},${my + RH / 2} ${mx + 4},${my + RH / 2}`} fill="none" stroke={THEME.red} strokeWidth={4} />
        <T x={28} y={LOW + 90} size={36} weight={700} mono>max(-1, 1)</T>
        <T x={330} y={LOW + 90} size={30} weight={600}>{zh ? "正確：1" : "correct: 1"}</T>
      </Appear>
      <Appear at={wrong}>
        <T x={zh ? 520 : 560} y={LOW + 90} size={30} weight={700} color={THEME.red}>{zh ? "有錯的設計：-1" : "with the bug: -1"}</T>
        <T x={28} y={LOW + 142} size={26} color={THEME.textSecondary}>{zh ? "把 -1 當成一個很大的正數" : "-1 is treated as a huge positive number"}</T>
      </Appear>

      <Appear at={noMax}>
        <Box x={900} y={LOW} w={W - 900} h={LH} color={THEME.emerald} />
        <T x={928} y={LOW + 34} size={28} weight={700}>{zh ? "我們的程式沒有用到 max" : "Our program never uses max"}</T>
      </Appear>
      <Appear at={still}>
        <T x={928} y={LOW + 90} size={36} weight={700} mono>sum = 2,080</T>
        <Mark x={1236} y={LOW + 90} ok scale={0.7} />
      </Appear>
      <Appear at={took}>
        <T x={928} y={LOW + 142} size={26} weight={600} color={THEME.textPrimary}>{zh ? "走過的路徑：" : "On the paths taken: "}</T>
      </Appear>
      <Appear at={took2}>
        <T x={zh ? 1084 : 1186} y={LOW + 142} size={26} weight={600} color={THEME.emerald}>{zh ? "沒有出過影響答案的錯" : "no error that changed the result"}</T>
      </Appear>
      <Appear at={nothing}>
        <T x={W - 28} y={LOW + 90} size={30} weight={700} color={THEME.amber} anchor="end">{zh ? "沒走過的地方：不知道" : "Paths not taken: unknown"}</T>
      </Appear>
      <Source>{zh ? "指令種類依 dv/isa_cov/isa.py 計算，壓縮指令分開算" : "Counted with dv/isa_cov/isa.py; compressed forms count separately"}</Source>
    </Stage>
  );
};
