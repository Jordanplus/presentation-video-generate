import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines, OtherCell } from "../ep01/ch06_s01";
import { DEVICE } from "../ep03/ch03_s01";
import { M_COLOR, S_COLOR, U_COLOR } from "../ep03/ch06_s01";
import { Model } from "./ch03_s01";

/* Two lanes; one column per instruction. */
const FH = 412;
const LX = 268;
const PITCH = 190;
const TW = 150;
const RTL_Y = 72;
const SPIKE_Y = 296;
const CH = 88;
const MID = (RTL_Y + CH + SPIKE_Y) / 2;
const colX = (i: number) => LX + i * PITCH;
const DEV = { x: 1462, w: 322 };
const STEP_S = 1.1;

/* The boot, left to right. */
const BY = 446;
const BW = 380;
const bootX = (i: number) => i * (BW + 96);
const EVENTS = 471563393;

/* build/regression/rtl-linux.log, line 89; the rest of the line is left out. */
const OUT = "TANDEM-MATCH events 471563393 (R 471517122, T 40446, I 5825)";
const OS = 34;
const outX = (c: number) => 24 + c * OS * 0.602;

export const Ch08S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    boot: at("讓 RTL 開機", "booting Linux on the RTL"),
    after: at("不是跑完再比", "we don't compare afterward"),
    linked: at("把 Spike 連進", "Spike is linked into"),
    step: at("RTL 每提交一條", "Each time the RTL commits"),
    stop: at("一有不同就停", "stops at the first difference"),
    tandem: at("這叫 tandem", "That is called tandem"),
    uart: at("那 UART 快慢", "But what about the UART"),
    read: at("讀裝置得到的值", "When the program reads"),
    hand: at("直接由 RTL 交給 Spike", "goes straight from the RTL"),
    path: at("兩邊就會走同一條路", "so both take the same path"),
    price: at("代價是", "The price is"),
    count: at("從開機到 shell", "From reset to the shell"),
    number: at("4 億 7,156 萬", "about 472 million"),
    insns: at("包括指令", "instructions, exceptions"),
    traps: at("例外", "exceptions, and"),
    irqs: at("和中斷", "and interrupts"),
    all: at("全部一致", "All of them matched"),
    hours: at("跑了將近兩個小時", "in just under two hours"),
  };
  const linked = useAppear(t.linked);
  const real = useAppear(t.insns);
  const span = t.number - t.count;
  const boot = [
    { name: "boot ROM", color: M_COLOR },
    { name: "OpenSBI", color: M_COLOR },
    { name: "Linux kernel", color: S_COLOR },
    { name: "shell", color: U_COLOR },
  ];
  const kinds = [
    { at: t.insns, from: 31, to: 42, label: zh ? "指令" : "instructions" },
    { at: t.traps, from: 44, to: 51, label: zh ? "例外" : "exceptions" },
    { at: t.irqs, from: 53, to: 59, label: zh ? "中斷" : "interrupts" },
  ];

  return (
    <Stage scene={scene}>
      {/* one simulation program */}
      <rect x={0} y={0} width={W} height={FH} rx={12} fill="#0B1222" stroke={THEME.borderGlow} strokeWidth={3} opacity={linked} />
      <Appear at={t.linked}>
        <T x={24} y={34} size={30} weight={700}>{zh ? "同一個模擬程式" : "one simulation program"}</T>
      </Appear>
      <Appear at={t.tandem}>
        <T x={W - 24} y={34} size={38} weight={700} color={THEME.emerald} anchor="end">{zh ? "tandem：邊跑邊比" : "tandem: compare while running"}</T>
      </Appear>
      <Model x={24} y={RTL_Y} w={210} h={CH} name="CVA6 RTL" rtl />
      <Model x={24} y={SPIKE_Y} w={210} h={CH} name="Spike" />
      {[RTL_Y, SPIKE_Y].map((y) => (
        <line key={y} x1={238} x2={colX(5) + TW + 24} y1={y + CH / 2} y2={y + CH / 2} stroke={THEME.textMuted} strokeOpacity={0.5} strokeWidth={3} />
      ))}
      <Appear at={t.after} until={t.linked}>
        <T x={W / 2} y={MID} size={34} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "之前：兩邊各自跑完，再比對紀錄" : "before: run each one, then compare the logs"}</T>
      </Appear>

      {/* step by step */}
      {[0, 1, 2, 3, 4].map((i) => {
        const s = t.step + i * STEP_S;
        return (
          <g key={i}>
            <Appear at={s}><rect x={colX(i)} y={RTL_Y} width={TW} height={CH} rx={10} fill="#0B1222" /><OtherCell x={colX(i)} y={RTL_Y} w={TW} h={CH} label={String(i + 1)} size={40} color={THEME.textPrimary} /></Appear>
            <Appear at={s + 0.4}><rect x={colX(i)} y={SPIKE_Y} width={TW} height={CH} rx={10} fill="#0B1222" /><OtherCell x={colX(i)} y={SPIKE_Y} w={TW} h={CH} label={String(i + 1)} size={40} color={THEME.textPrimary} /></Appear>
            <Appear at={s + 0.4}>
              <T x={colX(i) + TW / 2} y={MID} size={56} weight={700} color={THEME.emerald} anchor="middle">=</T>
            </Appear>
          </g>
        );
      })}
      <Appear at={t.stop}>
        <rect x={DEV.x} y={SPIKE_Y} width={DEV.w} height={CH} rx={12} fill={THEME.red} fillOpacity={0.16} stroke={THEME.red} strokeWidth={3} />
        <T x={DEV.x + 46} y={SPIKE_Y + CH / 2} size={56} weight={700} color={THEME.red} anchor="middle">≠</T>
        <Lines x={DEV.x + 90} y={SPIKE_Y + CH / 2} lines={zh ? ["第一個不同：", "馬上停"] : ["first difference:", "stop at once"]} size={27} weight={700} color={THEME.red} anchor="start" />
      </Appear>

      {/* a device read */}
      <Appear at={t.uart}>
        <Box x={DEV.x} y={RTL_Y} w={DEV.w} h={CH} color={DEVICE} strokeWidth={3} />
        <Lines x={DEV.x + DEV.w / 2} y={RTL_Y + CH / 2} lines={zh ? ["UART、中斷控制器", "等裝置"] : ["UART, interrupt", "controller, ..."]} size={27} weight={700} color={DEVICE} />
      </Appear>
      <Appear at={t.read}>
        <rect x={colX(5)} y={RTL_Y} width={TW} height={CH} rx={10} fill="#0B1222" />
        <OtherCell x={colX(5)} y={RTL_Y} w={TW} h={CH} label="load" size={36} color={DEVICE} />
        <Arrow points={[[DEV.x - 4, RTL_Y + CH / 2], [colX(5) + TW + 6, RTL_Y + CH / 2]]} color={DEVICE} width={5} />
      </Appear>
      <Appear at={t.hand}>
        <Arrow points={[[colX(5) + TW / 2, RTL_Y + CH + 4], [colX(5) + TW / 2, SPIKE_Y - 6]]} color={THEME.amber} width={6} />
        <Lines x={colX(5) + TW / 2 + 24} y={MID} lines={zh ? ["讀到的值", "904,296 次"] : ["the value read", "904,296 times"]} size={26} weight={700} color={THEME.amber} anchor="start" />
      </Appear>
      <Appear at={t.path}>
        <rect x={colX(5)} y={SPIKE_Y} width={TW} height={CH} rx={10} fill="#0B1222" />
        <OtherCell x={colX(5)} y={SPIKE_Y} w={TW} h={CH} label="load" size={36} color={DEVICE} />
      </Appear>
      <Appear at={t.price}>
        <Lines x={W - 24} y={MID} lines={zh ? ["裝置給的值", "對不對：查不到"] : ["right or wrong?", "not checked"]} size={26} weight={700} color={THEME.amber} anchor="end" />
      </Appear>

      {/* the boot */}
      {boot.map((b, i) => (
        <g key={b.name}>
          <g opacity={0.5}><Box x={bootX(i)} y={BY} w={BW} h={64} color={THEME.textMuted} /></g>
          <T x={bootX(i) + BW / 2} y={BY + 32} size={30} weight={700} color={THEME.textSecondary} anchor="middle">{b.name}</T>
          {i < 3 ? <Arrow points={[[bootX(i) + BW + 8, BY + 32], [bootX(i + 1) - 8, BY + 32]]} width={4} /> : null}
          <Appear at={t.count + (span * i) / 4}>
            <rect x={bootX(i)} y={BY} width={BW} height={64} rx={12} fill={THEME.bgCardSolid} />
            <rect x={bootX(i)} y={BY} width={BW} height={64} rx={12} fill={b.color} fillOpacity={0.2} stroke={b.color} strokeWidth={3} />
            <T x={bootX(i) + BW / 2} y={BY + 32} size={30} weight={700} color={b.color} anchor="middle">{b.name}</T>
          </Appear>
        </g>
      ))}
      <Appear at={t.boot} until={t.count}>
        <T x={0} y={558} size={32} weight={700}>{zh ? "最大的一次比對" : "The biggest comparison"}</T>
        {[
          { y: 590, n: 123829493, color: THEME.textSecondary, name: zh ? "隨機測試的長跑：123,829,493 條" : "long random run: 123,829,493 instructions" },
          { y: 654, n: EVENTS, color: THEME.cyan, name: zh ? "RTL 開機進 Linux" : "the RTL boots Linux" },
        ].map((b) => (
          <g key={b.y}>
            <rect x={0} y={b.y} width={(W * b.n) / EVENTS} height={48} rx={8} fill={b.color} fillOpacity={0.24} stroke={b.color} strokeWidth={3} />
            <T x={b.n === EVENTS ? 24 : (W * b.n) / EVENTS + 24} y={b.y + 24} size={28} weight={700} color={b.color}>{b.name}</T>
          </g>
        ))}
      </Appear>
      <Appear at={t.number}>
        <T x={0} y={562} size={60} weight={700} mono>{EVENTS.toLocaleString("en-US")}</T>
        <T x={450} y={568} size={32} weight={600} color={THEME.textSecondary}>{zh ? "個事件，RTL 和 Spike 逐一比對" : "events compared, RTL against Spike"}</T>
      </Appear>
      <Appear at={t.insns}>
        <rect x={0} y={608} width={outX(OUT.length) + 24} height={64} rx={10} fill="#060A14" stroke={THEME.borderSubtle} strokeWidth={2} />
      </Appear>
      <Appear at={t.insns}>
        <T x={24} y={640} size={OS} weight={600} mono>{OUT}</T>
      </Appear>
      {kinds.map((k) => (
        <Appear key={k.label} at={k.at}>
          <line x1={outX(k.from)} x2={outX(k.to)} y1={664} y2={664} stroke={THEME.cyan} strokeWidth={4} />
          <T x={outX((k.from + k.to) / 2)} y={696} size={26} weight={700} color={THEME.cyan} anchor="middle">{k.label}</T>
        </Appear>
      ))}
      <Appear at={t.all}>
        <Mark x={1356} y={640} ok scale={0.8} />
        <T x={1404} y={640} size={34} weight={700} color={THEME.emerald}>{zh ? "全部一致" : "all match"}</T>
      </Appear>
      <Appear at={t.hours}>
        <T x={W} y={568} size={34} weight={700} anchor="end">{zh ? "6,932 秒，不到 2 小時" : "6,932 s: under 2 hours"}</T>
      </Appear>
      <Appear at={t.boot}>
        <Source>
          {zh ? "沒有協同處理器介面的配置，2026-12-14" : "Configuration without the coprocessor interface, 2026-12-14"}
          <tspan fillOpacity={real}>{zh ? "；輸出是真實節錄，後段省略" : "; real output, end of the line left out"}</tspan>
        </Source>
      </Appear>
    </Stage>
  );
};
