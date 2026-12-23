import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, Source, Stage, T, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Num } from "../ep02/ch04_s03";
import { Lines } from "../ep01/ch06_s01";
import { BootChain, M_COLOR, S_COLOR } from "./ch06_s01";

/* Who runs on top of whom; between the kernel and OpenSBI there is room for the arrows. */
const LX = 330;
const LW = 690;
const LR = LX + LW;
const U = { y: 0, h: 84 };
const S = { y: 108, h: 130 };
const M = { y: 376, h: 130 };
const HW = { y: 600, h: 100 };
const CLINT = { x: LX + 330, w: LW - 330 };
/* console and the four steps */
const RX = 1050;
const RW = W - RX;
const stepY = (i: number) => 342 + i * 104;

export const Ch06S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sbi = at("OpenSBI", "OpenSBI");
  const mMode = at("在權限最高的 M", "firmware that runs in M mode");
  const stays = at("開完機以後也不會", "stays there after boot");
  const kernel = at("Linux 的主程式", "The main program of Linux");
  const sMode = at("在低一級的 S", "it runs one level down");
  const cannot = at("有些事情 kernel", "Some things the kernel");
  const timer = at("例如設定計時器", "like setting the timer");
  const ecall = at("就用 environment call", "so it uses the ecall");
  const name = at("兩邊的約定叫", "The agreement between them");
  const fills = at("OpenSBI 還會補上", "OpenSBI also fills in");
  const rdtime = at("例如讀時間的指令", "Take rdtime");
  const none = at("CVA6 沒有實作", "CVA6 doesn't implement");
  const trap = at("一執行就會產生例外", "so it causes an exception");
  const read = at("去讀 CLINT", "reads mtime from");
  const put = at("把結果放回暫存器", "puts the result in");
  const go = at("再讓 kernel 繼續", "and lets the kernel continue");
  const steps = [
    { t: rdtime, color: S_COLOR, lines: zh ? ["kernel 執行 rdtime：讀時間"] : ["the kernel executes rdtime"] },
    { t: trap, color: THEME.red, lines: zh ? ["CVA6 沒有實作：非法指令例外", "進入 M 模式"] : ["not implemented in CVA6: illegal", "instruction, trap to M mode"] },
    { t: read, color: M_COLOR, lines: zh ? ["OpenSBI 讀 CLINT 的 mtime"] : ["OpenSBI reads mtime from the CLINT"] },
    { t: put, color: M_COLOR, lines: zh ? ["結果放回暫存器，kernel 繼續"] : ["result in the register,", "the kernel continues"] },
  ];
  const layer = (y: number, h: number, letter: string, label: string, color: string, t: number, tMode: number) => (
    <g>
      <Appear at={-1} until={t}>
        <Box x={LX} y={y} w={LW} h={h} color="rgba(148,163,184,0.4)" fill="none" />
      </Appear>
      <Appear at={t}>
        <Box x={LX} y={y} w={LW} h={h} color={color} strokeWidth={3} />
        <T x={LX + 92} y={y + h / 2 - 22} size={36} weight={700} color={color}>
          {label}
        </T>
      </Appear>
      <Appear at={-1} until={tMode}>
        <T x={LX + 46} y={y + h / 2} size={54} weight={700} color="#475569" anchor="middle">
          {letter}
        </T>
      </Appear>
      <Appear at={tMode}>
        <T x={LX + 46} y={y + h / 2} size={54} weight={700} color={color} anchor="middle">
          {letter}
        </T>
      </Appear>
    </g>
  );

  return (
    <Stage scene={scene}>
      <BootChain zh={zh} lit={[0, 0, sbi, kernel]} />

      {/* the layers */}
      <Box x={LX} y={U.y} w={LW} h={U.h} color="rgba(148,163,184,0.4)" fill="none" />
      <T x={LX + 46} y={U.y + U.h / 2} size={54} weight={700} color="#475569" anchor="middle">
        U
      </T>
      <T x={LX + 92} y={U.y + U.h / 2} size={28} weight={600} color={THEME.textMuted}>
        {zh ? "一般程式" : "ordinary programs"}
      </T>
      {layer(S.y, S.h, "S", "Linux kernel", S_COLOR, kernel, sMode)}
      {layer(M.y, M.h, "M", "OpenSBI", M_COLOR, sbi, mMode)}
      <Appear at={sMode}>
        <T x={LX + 92} y={S.y + S.h / 2 + 26} size={26} color={THEME.textSecondary}>
          {zh ? "低一級" : "one level down"}
        </T>
      </Appear>
      <Appear at={mMode}>
        <T x={LX + 92} y={M.y + M.h / 2 + 26} size={26} color={THEME.textSecondary}>
          {zh ? "權限最高" : "highest privilege"}
        </T>
      </Appear>
      <Appear at={stays}>
        <T x={LR - 22} y={M.y + M.h / 2 + 26} size={26} weight={600} color={M_COLOR} anchor="end">
          {zh ? "開機後一直留著" : "stays after boot"}
        </T>
      </Appear>
      <Box x={LX} y={HW.y} w={300} h={HW.h} color={THEME.textSecondary} />
      <T x={LX + 150} y={HW.y + HW.h / 2} size={30} weight={700} anchor="middle">
        {zh ? "CVA6 核心" : "CVA6 core"}
      </T>
      <Box x={CLINT.x} y={HW.y} w={CLINT.w} h={HW.h} color={THEME.textSecondary} />
      <T x={CLINT.x + 26} y={HW.y + HW.h / 2} size={30} weight={700}>
        CLINT
      </T>
      <rect x={CLINT.x + 170} y={HW.y + 20} width={CLINT.w - 194} height={HW.h - 40} rx={10} fill="none" stroke={THEME.textSecondary} strokeWidth={2.5} />
      <T x={CLINT.x + 170 + (CLINT.w - 194) / 2} y={HW.y + HW.h / 2} size={28} weight={600} mono anchor="middle">
        mtime
      </T>

      {/* ecall */}
      <Appear at={cannot} until={ecall}>
        <T x={LX + 92} y={(S.y + S.h + M.y) / 2} size={28} weight={600} color={THEME.textSecondary}>
          {zh ? "kernel 沒有權限：" : "the kernel may not"}
        </T>
      </Appear>
      <Appear at={timer} until={ecall}>
        <T x={LX + 92 + (zh ? 238 : 264)} y={(S.y + S.h + M.y) / 2} size={28} weight={700}>
          {zh ? "設定計時器" : "set the timer"}
        </T>
      </Appear>
      <Appear at={ecall + 0.35}>
        <Arrow points={[[LX + 70, S.y + S.h + 5], [LX + 70, M.y - 5]]} color={THEME.textPrimary} width={5} />
        <T x={LX + 92} y={S.y + S.h + 48} size={34} weight={700} mono>
          ecall
        </T>
        <T x={LX + 92} y={S.y + S.h + 92} size={26} color={THEME.textSecondary}>
          {zh ? "environment call：請設定計時器" : "set the timer, please"}
        </T>
      </Appear>
      <Appear at={name}>
        <rect x={LX + 214} y={S.y + S.h + 26} width={92} height={44} rx={22} fill={THEME.textPrimary} />
        <T x={LX + 260} y={S.y + S.h + 49} size={30} weight={700} color={THEME.bgDeep} anchor="middle">
          SBI
        </T>
      </Appear>

      {/* the console of the RTL run */}
      <Appear at={sbi + 0.5}>
        <CodeCard
          x={RX}
          y={0}
          w={RW}
          size={22}
          title={zh ? "RTL 開機紀錄，節錄" : "boot log of the RTL run, excerpt"}
          lines={["OpenSBI v1.9", "Platform Timer Device       : aclint-mtimer @ 32768Hz", ""]}
        />
        <Appear at={sMode}>
          <T x={RX + 24} y={64 + 2.5 * 22 * 1.55} size={22} mono>
            Domain0 Next Mode           : S-mode
          </T>
        </Appear>
      </Appear>

      {/* a missing register, filled in by software */}
      <Appear at={fills}>
        <Lines x={RX} y={270} lines={zh ? ["補上硬體沒有做的部分"] : ["filling in for missing hardware"]} size={36} weight={700} color={M_COLOR} anchor="start" />
      </Appear>
      {steps.map((s, i) => (
        <Appear key={i} at={s.t}>
          <Num x={RX + 20} y={stepY(i)} n={i + 1} color={s.color} />
          <Lines x={RX + 56} y={stepY(i)} lines={s.lines} size={30} color={THEME.textPrimary} anchor="start" />
        </Appear>
      ))}
      <Appear at={rdtime}>
        <rect x={LR - 196} y={S.y + 20} width={174} height={56} rx={10} fill={S_COLOR} fillOpacity={0.2} stroke={S_COLOR} strokeWidth={3} />
        <T x={LR - 109} y={S.y + 48} size={30} weight={700} mono color={S_COLOR} anchor="middle">
          rdtime
        </T>
        <Num x={LR - 224} y={S.y + 48} n={1} color={S_COLOR} />
      </Appear>
      <Appear at={none}>
        <Box x={LR - 196} y={S.y + 20} w={174} h={56} color={THEME.red} fill="none" strokeWidth={4} />
      </Appear>
      <Appear at={trap}>
        <Arrow points={[[LR - 150, S.y + S.h + 5], [LR - 150, M.y - 5]]} color={THEME.red} width={5} />
        <Num x={LR - 182} y={S.y + S.h + 70} n={2} color={THEME.red} />
      </Appear>
      <Appear at={read}>
        <Arrow points={[[LR - 100, HW.y - 5], [LR - 100, M.y + M.h + 5]]} color={M_COLOR} width={5} />
        <Num x={LR - 132} y={(HW.y + M.y + M.h) / 2} n={3} color={M_COLOR} />
        <Box x={CLINT.x + 170} y={HW.y + 20} w={CLINT.w - 194} h={HW.h - 40} color={M_COLOR} fill="none" strokeWidth={4} />
      </Appear>
      <Appear at={put}>
        <Arrow points={[[LR - 60, M.y - 5], [LR - 60, S.y + S.h + 5]]} color={M_COLOR} width={5} />
        <Num x={LR - 28} y={S.y + S.h + 70} n={4} color={M_COLOR} />
      </Appear>
      <Appear at={go}>
        <Box x={LX} y={S.y} w={LW} h={S.h} color={S_COLOR} fill="none" strokeWidth={6} />
      </Appear>
      <Appear at={name}>
        <Source>SBI: supervisor binary interface</Source>
      </Appear>
    </Stage>
  );
};
