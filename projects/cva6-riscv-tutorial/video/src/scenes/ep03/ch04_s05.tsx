import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "../ep01/ch06_s01";
import { Num } from "../ep02/ch04_s03";

/* devices | wires | PLIC | arrows | core */
const DW = 256;
const PX = 430;
const PW = 640;
const CX = 1390;
const CW = 1808 - CX;
const BOT = 716;
const ROW = 92;
const RH = 72;
const rowY = (i: number) => 136 + i * ROW + (i > 2 ? 44 : 0);
const rowM = (i: number) => rowY(i) + RH / 2;
/* inside the PLIC */
const TX = PX + 24;
const QX = PX + 392;
const QW = PW - 392 - 24;
/* the four steps, by height */
const NOTIFY = 136;
const READ = 330;
const GOT = 392;
const DONE = 610;
const DEV = "#60A5FA";
const HOT = THEME.amber;

export const Ch04S05: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const many = at("外部的裝置卻", "but there can be many");
  const plic = at("這就是 PLIC", "That's the PLIC");
  const thirty = at("它有 30 個", "It has 30 interrupt");
  const prio = at("每個都可以設定", "each with its own");
  const one = at("UART 是 1 號", "the UART is source");
  const char = at("假設 UART 收到", "Suppose the UART receives");
  const s1 = at("第一步，", "First, the UART");
  const s2 = at("第二步，", "Second, the PLIC");
  const notify = at("通知核心", "and notifies the core");
  const s3 = at("第三步，", "Third, the handler");
  const got = at("得到編號 1", "gets the number 1");
  const knows = at("就知道是 UART", "and knows it's");
  const s4 = at("第四步，", "Fourth, when");
  const back = at("把 1 寫回去", "it writes the 1 back");
  const over = at("告訴 PLIC 這件事", "it tells the PLIC");
  const claim = at("這個 claim", "And claim is");
  const served = knows + (zh ? 1.0 : 1.3);
  const down = useAppear(served + 0.8);
  const hot = useAppear(s1) * (1 - down);

  const devices = [
    { id: "1", name: "UART", sub: "" },
    { id: "2", name: zh ? "錯誤記錄單元" : "bus error unit", sub: "" },
    { id: "3", name: zh ? "其他裝置" : "another device", sub: "" },
    { id: "30", name: zh ? "其他裝置" : "another device", sub: "" },
  ];
  const wireY = (i: number) => rowM(i);

  return (
    <Stage scene={scene}>
      {/* devices */}
      <T x={DW / 2} y={rowY(3) + RH + 34} size={28} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "中斷來源" : "interrupt sources"}</T>
      {devices.map((d, i) => (
        <g key={i}>
          <Box x={0} y={rowY(i)} w={DW} h={RH} color={i === 0 ? DEV : THEME.textMuted} strokeWidth={i === 0 ? 3 : 2} />
          <T x={DW / 2} y={rowM(i)} size={i === 0 ? 34 : 28} weight={i === 0 ? 700 : 500} color={i === 0 ? THEME.textPrimary : THEME.textSecondary} anchor="middle">{d.name}</T>
        </g>
      ))}
      <T x={DW / 2} y={(rowM(2) + rowM(3)) / 2} size={34} weight={700} color={THEME.textMuted} anchor="middle">⋮</T>
      <Appear at={char}>
        <T x={DW / 2} y={62} size={28} weight={700} color={DEV} anchor="middle">{zh ? "收到一個字元" : "a character arrives"}</T>
        <Arrow points={[[DW / 2, 84], [DW / 2, rowY(0) - 6]]} color={DEV} width={5} />
        <Box x={0} y={rowY(0)} w={DW} h={RH} color={DEV} fill="rgba(96,165,250,0.28)" strokeWidth={4} />
        <T x={DW / 2} y={rowM(0)} size={34} weight={700} anchor="middle">UART</T>
      </Appear>

      {/* the core */}
      <Box x={CX} y={0} w={CW} h={BOT} color={THEME.textPrimary} strokeWidth={3} />
      <T x={CX + 24} y={36} size={34} weight={700}>{zh ? "核心" : "core"}</T>
      <Appear at={-1} until={notify}>
        <T x={CX + 24} y={NOTIFY + 36} size={30} color={THEME.textMuted}>{zh ? "正在執行程式" : "running a program"}</T>
      </Appear>

      {/* without a PLIC: everybody at once */}
      <Appear at={many} until={plic}>
        {devices.map((_, i) => (
          <Arrow key={i} points={[[DW + 8, rowM(i)], [CX - 10, 350 + (i - 1.5) * 24]]} color={THEME.textMuted} dashed />
        ))}
        <rect x={690} y={236} width={320} height={200} rx={16} fill={THEME.bgDeep} />
        <T x={850} y={310} size={72} weight={700} color={HOT} anchor="middle">?</T>
        <T x={850} y={390} size={32} weight={700} color={HOT} anchor="middle">{zh ? "誰先？" : "who goes first?"}</T>
      </Appear>

      {/* the PLIC */}
      <Appear at={plic + 0.35}>
        <Box x={PX} y={0} w={PW} h={BOT} color={THEME.borderGlow} strokeWidth={3} />
        <T x={PX + 24} y={36} size={34} weight={700}>PLIC</T>
        <T x={PX + 130} y={38} size={26} color={THEME.textSecondary}>{zh ? "幫中斷排隊" : "lines up the interrupts"}</T>
        {devices.map((_, i) => (
          <line key={i} x1={DW + 2} x2={TX - 2} y1={wireY(i)} y2={wireY(i)} stroke={THEME.textMuted} strokeWidth={3} />
        ))}
      </Appear>
      <Appear at={thirty}>
        <T x={TX + 34} y={102} size={24} color={THEME.textMuted} anchor="middle">{zh ? "編號" : "source"}</T>
        {devices.map((d, i) => (
          <g key={d.id}>
            <rect x={TX} y={rowY(i)} width={340} height={RH} rx={8} fill={THEME.bgDeep} stroke={THEME.textMuted} strokeWidth={2} />
            <T x={TX + 34} y={rowM(i)} size={34} weight={700} mono anchor="middle">{d.id}</T>
          </g>
        ))}
        <T x={TX + 34} y={(rowM(2) + rowM(3)) / 2} size={34} weight={700} color={THEME.textMuted} anchor="middle">⋮</T>
      </Appear>
      <Appear at={prio}>
        <T x={TX + 140} y={102} size={24} color={THEME.textMuted} anchor="middle">{zh ? "優先權" : "priority"}</T>
        {devices.map((_, i) => (
          <T key={i} x={TX + 140} y={rowM(i)} size={28} color={THEME.textSecondary} mono anchor="middle">1–7</T>
        ))}
      </Appear>
      <Appear at={one}>
        <rect x={TX} y={rowY(0)} width={340} height={RH} rx={8} fill={DEV} fillOpacity={0.12} stroke={DEV} strokeWidth={3} />
        <line x1={DW + 2} x2={PX + 22} y1={wireY(0)} y2={wireY(0)} stroke={DEV} strokeWidth={4} />
      </Appear>

      {/* 1: the wire of the UART */}
      <Appear at={s1}>
        <g opacity={hot}>
          <line x1={DW + 2} x2={PX + 22} y1={wireY(0)} y2={wireY(0)} stroke={HOT} strokeWidth={8} />
        </g>
        <Num x={DW + 36} y={rowM(0) - 46} n={1} color={HOT} />
        <polyline points={(down > 0.5 ? [[0, -30], [20, -30], [20, -62], [56, -62], [56, -30], [76, -30]] : [[0, -30], [38, -30], [38, -62], [76, -62]]).map(([dx, dy]) => `${DW + 72 + dx},${rowM(0) + dy}`).join(" ")} fill="none" stroke={HOT} strokeWidth={5} strokeLinejoin="round" />
      </Appear>
      <Appear at={s1 + 0.5} until={got}>
        <T x={TX + 264} y={rowM(0)} size={28} weight={700} color={HOT} anchor="middle">{zh ? "等待中" : "waiting"}</T>
      </Appear>
      <Appear at={got + 0.35} until={over}>
        <T x={TX + 264} y={rowM(0)} size={28} weight={700} color={THEME.textPrimary} anchor="middle">{zh ? "處理中" : "in service"}</T>
      </Appear>
      <Appear at={over + 0.35}>
        <T x={TX + 264} y={rowM(0)} size={28} weight={700} color={THEME.emerald} anchor="middle">{zh ? "結束 ✓" : "finished ✓"}</T>
      </Appear>

      {/* 2: pick and notify */}
      <Appear at={s2} until={got}>
        <Arrow points={[[TX + 344, rowM(0)], [QX - 4, rowM(0)]]} color={HOT} width={4} />
      </Appear>
      <Appear at={s2}>
        <Box x={QX} y={NOTIFY - 26} w={QW} h={124} color={HOT} strokeWidth={3} />
        <Lines x={QX + QW / 2} y={NOTIFY + 36} lines={zh ? ["挑出", "優先權最高的"] : ["pick the", "highest priority"]} size={27} weight={700} />
      </Appear>
      <Appear at={notify}>
        <Arrow points={[[QX + QW + 4, NOTIFY + 36], [CX - 6, NOTIFY + 36]]} color={HOT} width={5} />
        <Num x={PX + PW + 42} y={NOTIFY} n={2} color={HOT} />
        <T x={PX + PW + 74} y={NOTIFY} size={26} weight={700} color={HOT}>{zh ? "外部中斷" : "external interrupt"}</T>
        <Appear at={notify + 0.35}><T x={CX + 24} y={NOTIFY + 36} size={30} weight={700}>{zh ? "進入處理程式" : "enters the handler"}</T></Appear>
      </Appear>

      {/* 3: claim */}
      <Appear at={s3}>
        <Box x={QX} y={READ - 42} w={QW} h={DONE - READ + 84} color={THEME.textPrimary} strokeWidth={3} />
        <T x={QX + QW / 2} y={READ - 8} size={30} weight={700} mono anchor="middle">claim</T>
        <Arrow points={[[CX - 6, READ], [QX + QW + 6, READ]]} color={THEME.textPrimary} width={5} />
        <Num x={PX + PW + 42} y={READ - 36} n={3} />
        <T x={PX + PW + 74} y={READ - 36} size={28} weight={700}>{zh ? "讀 claim" : "read claim"}</T>
        <T x={CX + 24} y={READ} size={30} weight={700}>{zh ? "哪一個裝置？" : "which device?"}</T>
      </Appear>
      <Appear at={got}>
        <Arrow points={[[QX + QW + 6, GOT], [CX - 6, GOT]]} color={DEV} width={5} />
        <T x={(PX + PW + CX) / 2} y={GOT + 32} size={36} weight={700} color={DEV} mono anchor="middle">1</T>
        <T x={QX + QW / 2} y={GOT + 6} size={56} weight={700} color={DEV} mono anchor="middle">1</T>
      </Appear>
      <Appear at={knows}>
        <T x={CX + 24} y={GOT} size={30} weight={700} color={DEV}>{zh ? "1 號：UART" : "source 1: the UART"}</T>
      </Appear>
      <Appear at={served}>
        <T x={CX + 24} y={476} size={28} weight={600} color={THEME.textSecondary}>{zh ? "去 UART 讀走那個字元" : "reads the character"}</T>
        <T x={CX + 24} y={516} size={28} weight={600} color={THEME.textSecondary}>{zh ? "→ UART 的中斷線回到 0" : "→ the UART's line drops"}</T>
      </Appear>

      {/* 4: complete */}
      <Appear at={s4}>
        <T x={CX + 24} y={DONE - 18} size={30} weight={700} color={THEME.emerald}>{zh ? "處理完了" : "handled"}</T>
      </Appear>
      <Appear at={back}>
        <Arrow points={[[CX - 6, DONE], [QX + QW + 6, DONE]]} color={THEME.emerald} width={5} />
        <Num x={PX + PW + 42} y={DONE - 36} n={4} color={THEME.emerald} />
        <T x={PX + PW + 74} y={DONE - 36} size={28} weight={700} color={THEME.emerald}>{zh ? "寫回 1" : "write 1 back"}</T>
        <T x={CX + 24} y={DONE + 22} size={30} weight={700} color={THEME.emerald}>{zh ? "把編號寫回去" : "gives the number back"}</T>
        <T x={QX + QW / 2} y={DONE} size={30} weight={700} color={THEME.emerald} mono anchor="middle">complete</T>
      </Appear>

      <Appear at={claim}>
        <rect x={QX - 6} y={READ - 48} width={QW + 12} height={172} rx={14} fill="none" stroke={HOT} strokeWidth={5} />
        <Lines x={QX + QW / 2} y={(GOT + DONE) / 2 + 8} lines={zh ? ["讀了就領走：", "讀取有副作用"] : ["reading it has", "a side effect"]} size={27} color={HOT} weight={700} />
      </Appear>
      <Appear at={prio}>
        <Source>{zh ? "優先權由軟體設定，1 到 7，數字大的優先；0 表示不中斷" : "Software sets the priority, 1 to 7, larger numbers first; 0 means no interrupt"}</Source>
      </Appear>
    </Stage>
  );
};
