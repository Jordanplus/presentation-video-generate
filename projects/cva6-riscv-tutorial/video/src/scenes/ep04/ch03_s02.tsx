import React from "react";
import { Appear, Arrow, Box, cueAt, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Model } from "./ch03_s01";

const N = 8;
const SX = 812;
const CELL = 86;
const SW = N * CELL;
const SH = 84;
const RTL_Y = 60;
const SAIL_Y = 276;
const MH = 116;
const strip = (y: number) => y + (MH - SH) / 2;
const LOW = 484;

/** The block of memory in which the program leaves its results; `fill` cells are written. */
const Signature: React.FC<{ y: number; from: number; step: number; color: string }> = ({ y, from, step, color }) => (
  <g>
    {Array.from({ length: N }, (_, i) => (
      <g key={i}>
        <rect x={SX + i * CELL} y={y} width={CELL} height={SH} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2} />
        <Appear at={from + i * step}>
          <rect x={SX + i * CELL} y={y} width={CELL} height={SH} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={2.5} />
          <T x={SX + (i + 0.5) * CELL} y={y + SH / 2} size={34} weight={700} mono anchor="middle">{i < N - 1 ? String(i + 1) : "…"}</T>
        </Appear>
      </g>
    ))}
  </g>
);

/** One of the two configurations: the core, and for the second one its port to an outside circuit. */
const Config: React.FC<{ x: number; y: number; port: number | null; label: string; custom: string; tCustom: number; shown: number }> = ({ x, y, port, label, custom, tCustom, shown }) => (
  <g>
    <rect x={x} y={y} width={130} height={92} rx={10} fill="#13244A" stroke={THEME.cobalt} strokeWidth={3} />
    <T x={x + 65} y={y + 46} size={30} weight={700} anchor="middle">CVA6</T>
    {port !== null ? (
      <Appear at={port}>
        <rect x={x + 122} y={y + 26} width={22} height={40} rx={4} fill={THEME.cyan} />
        <Appear at={tCustom}>
          <Arrow points={[[x + 148, y + 46], [x + 200, y + 46]]} color={THEME.cyan} head={false} width={4} />
          <Box x={x + 200} y={y} w={250} h={92} color={THEME.cyan} dashed fill="none" />
          <Lines x={x + 325} y={y + 46} lines={custom.split("\n")} size={26} color={THEME.cyan} />
        </Appear>
      </Appear>
    ) : null}
    <Appear at={shown}>
      <T x={x} y={y + 126} size={27} weight={600} color={THEME.textSecondary}>{label}</T>
    </Appear>
  </g>
);

export const Ch03S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    follows: at("用來檢查設計", "which checks that a design"),
    store: at("程式把算出來的值", "The program stores each"),
    fill: at("依序存進一塊", "into a block of memory"),
    read: at("跑完再把這塊", "at the end we read out"),
    sig: at("叫做 signature", "called the signature"),
    sail: at("另一個參考模型 Sail", "another reference model, Sail"),
    same: at("兩份 signature 必須", "the two signatures must"),
    official: at("Sail 是 RISC-V 官方", "Sail is RISC-V's official"),
    n177: at("這個專案選了 177", "The project selected 177"),
    two: at("在兩種配置上", "two configurations"),
    all: at("共 354 份", "354 signatures"),
    equal: at("全部相同", "all of them match"),
    port: at("有沒有協同處理器介面", "with and without the coprocessor"),
    custom: at("讓核心外接", "lets you attach"),
    riscof: at("負責執行和比對的工具", "The tool that runs"),
    name: at("叫 RISCOF", "called RISCOF"),
  };
  // The RTL's run stands alone, in the middle, until Sail comes; the lower half stays free until the numbers do.
  const down = 110 * (1 - useAppear(t.n177));
  const alone = (1 - useAppear(t.sail - 0.4)) * ((SAIL_Y - RTL_Y) / 2);
  const step = Math.min(0.3, (t.read - t.fill) / (N + 1));
  const read = useAppear(t.read);
  const matched = useAppear(t.same);

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
        <Appear at={t.riscof}>
          <rect x={0} y={18} width={1808} height={424} rx={16} fill={THEME.emerald} fillOpacity={0.05} stroke={THEME.emerald} strokeWidth={3} />
        </Appear>
        <Appear at={t.name}>
          <rect x={26} y={-6} width={zh ? 372 : 520} height={48} rx={10} fill={THEME.bgDeep} stroke={THEME.emerald} strokeWidth={3} />
          <T x={42} y={18} size={30} weight={700} color={THEME.emerald}>
            RISCOF
            <tspan dx={16} fontSize={26} fontWeight={500} fill={THEME.textSecondary}>{zh ? "執行、比對的工具" : "runs and compares the tests"}</tspan>
          </T>
        </Appear>

        {/* the test program */}
        <Box x={26} y={RTL_Y + 40} w={300} h={SAIL_Y + MH - RTL_Y - 80} color={THEME.textPrimary} strokeWidth={3} />
        <T x={176} y={186} size={32} weight={700} anchor="middle">riscv-arch-test</T>
        <T x={176} y={230} size={26} color={THEME.textSecondary} anchor="middle">{zh ? "測試程式" : "test program"}</T>
        <Appear at={t.follows}>
          <Lines x={176} y={288} lines={zh ? ["符合 RISC-V", "指令集嗎？"] : ["follows the RISC-V", "instruction set?"]} size={26} color={THEME.cyan} />
        </Appear>

        <g transform={`translate(0 ${alone})`}>
          <Model x={426} y={RTL_Y} w={280} h={MH} name="CVA6 RTL" rtl />
          <Appear at={0} until={t.store - 0.35}>
            <Arrow points={[[712, RTL_Y + MH / 2], [SX - 8, RTL_Y + MH / 2]]} color={THEME.cyan} width={4} />
            <Box x={SX} y={RTL_Y} w={SW} h={MH} color={THEME.textMuted} dashed fill="none" />
            <T x={SX + SW / 2} y={RTL_Y + MH / 2} size={36} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "結果對不對？" : "Are the results right?"}</T>
          </Appear>
          <Appear at={t.store}>
            <Arrow points={[[712, RTL_Y + MH / 2], [SX - 8, RTL_Y + MH / 2]]} color={THEME.cyan} width={4} />
            <Signature y={strip(RTL_Y)} from={t.fill} step={step} color={THEME.cyan} />
          </Appear>
        </g>
        <Appear at={0} until={t.sail - 0.4}>
          <Arrow points={[[332, RTL_Y + alone + MH / 2], [420, RTL_Y + alone + MH / 2]]} />
        </Appear>
        <Appear at={t.store} until={t.sail - 0.4}>
          <T x={SX} y={strip(RTL_Y) + alone - 34} size={28} weight={600} color={THEME.textSecondary}>{zh ? "記憶體：依序放好每個結果" : "memory: one result after another"}</T>
        </Appear>
        {read > 0 ? (
          <Appear at={t.read} until={t.sail - 0.4}>
            <rect x={SX - 8} y={strip(RTL_Y) + alone - 8} width={SW + 16} height={SH + 16} rx={8} fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
            <polyline points={`${SX},${strip(RTL_Y) + alone + SH + 20} ${SX},${strip(RTL_Y) + alone + SH + 34} ${SX + SW},${strip(RTL_Y) + alone + SH + 34} ${SX + SW},${strip(RTL_Y) + alone + SH + 20}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
          </Appear>
        ) : null}
        <Appear at={t.sig} until={t.sail - 0.4}>
          <T x={SX + SW / 2} y={strip(RTL_Y) + alone + SH + 68} size={42} weight={700} anchor="middle">signature</T>
        </Appear>

        {/* the same program on Sail */}
        <Appear at={t.sail}>
          <Arrow points={[[332, 206], [376, 206], [376, RTL_Y + MH / 2], [420, RTL_Y + MH / 2]]} />
          <Arrow points={[[332, 246], [376, 246], [376, SAIL_Y + MH / 2], [420, SAIL_Y + MH / 2]]} />
          <Model x={426} y={SAIL_Y} w={280} h={MH} name="Sail" sub={zh ? "另一個參考模型" : "another reference"} />
          <Arrow points={[[712, SAIL_Y + MH / 2], [SX - 8, SAIL_Y + MH / 2]]} color={THEME.textPrimary} width={4} />
          <Signature y={strip(SAIL_Y)} from={t.sail + 0.4} step={0.1} color={THEME.textPrimary} />
          <T x={SX + SW + 22} y={RTL_Y + MH / 2} size={30} weight={700}>signature</T>
          <T x={SX + SW + 22} y={SAIL_Y + MH / 2} size={30} weight={700}>signature</T>
        </Appear>
        {matched > 0
          ? Array.from({ length: N }, (_, i) => (
              <Appear key={i} at={t.same + 0.1 * i}>
                <T x={SX + (i + 0.5) * CELL} y={(strip(RTL_Y) + SH + strip(SAIL_Y)) / 2} size={44} weight={700} color={THEME.emerald} anchor="middle">=</T>
              </Appear>
            ))
          : null}
        <Appear at={t.same + 0.8}>
          <T x={SX + SW + 22} y={(strip(RTL_Y) + SH + strip(SAIL_Y)) / 2} size={30} weight={700} color={THEME.emerald}>{zh ? "必須一字不差" : "must be identical"}</T>
        </Appear>
        <Appear at={t.official}>
          <T x={566} y={SAIL_Y - 26} size={26} weight={700} color={THEME.amber} anchor="middle">{zh ? "RISC-V 官方的模型" : "RISC-V's official model"}</T>
        </Appear>
      </g>

      {/* how many */}
      <Appear at={t.n177 + 0.35}>
        <Box x={0} y={LOW} w={290} h={250} color={THEME.borderGlow} />
        <T x={145} y={LOW + 104} size={92} weight={700} mono anchor="middle">177</T>
        <T x={145} y={LOW + 186} size={32} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "支測試程式" : "tests"}</T>
      </Appear>
      <Appear at={Math.max(t.two, t.n177 + 0.7)}>
        <T x={326} y={LOW + 125} size={52} weight={700} color={THEME.textMuted} anchor="middle">×</T>
        <Box x={362} y={LOW} w={930} h={250} color={THEME.borderGlow} />
        <T x={390} y={LOW + 42} size={34} weight={700}>{zh ? "2 種配置" : "2 configurations"}</T>
        <Config x={390} y={LOW + 82} port={null} label={zh ? "沒有協同處理器介面" : "no coprocessor interface"} custom="" tCustom={0} shown={t.port} />
        <Config
          x={810} y={LOW + 82} port={t.port + 0.3} shown={t.port + 0.3} tCustom={t.custom}
          label={zh ? "有協同處理器介面" : "with the coprocessor interface"} custom={zh ? "自訂的\n運算電路" : "your own\ncircuits"}
        />
      </Appear>
      <Appear at={t.all}>
        <T x={1328} y={LOW + 125} size={52} weight={700} color={THEME.textMuted} anchor="middle">=</T>
        <Box x={1364} y={LOW} w={444} h={250} color={THEME.emerald} strokeWidth={3} />
        <T x={1586} y={LOW + 78} size={92} weight={700} mono color={THEME.emerald} anchor="middle">354</T>
        <T x={1586} y={LOW + 148} size={32} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "份 signature" : "signatures"}</T>
      </Appear>
      <Appear at={t.equal}>
        <Mark x={1484} y={LOW + 206} ok scale={0.6} />
        <T x={1520} y={LOW + 206} size={34} weight={700} color={THEME.emerald}>{zh ? "全部相同" : "all match"}</T>
      </Appear>
    </Stage>
  );
};
