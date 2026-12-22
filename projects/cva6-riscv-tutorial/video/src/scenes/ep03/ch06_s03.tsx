import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { BootChain, CHAIN_H, CHAIN_W, chainY, M_COLOR, S_COLOR } from "./ch06_s01";

const X = 330;
/* excerpt of the device tree */
const DW = 620;
const SIZE = 26;
const RH = 42;
const lineY = (row: number) => 66 + (row + 0.5) * RH;
const DTS = [
  { row: 0, text: "UART0: serial@10000000 {" },
  { row: 1, text: '  compatible = "ns16550a";' },
  { row: 2, text: "  reg = <0x0 0x10000000 0x0 0x1000>;" },
  { row: 3.6, text: "  interrupt-parent = <&PLIC0>;" },
  { row: 4.6, text: "  interrupts = <1>;" },
  { row: 6.1, text: "};" },
];
const DH = 372;
/* what the three properties say */
const TX = 1090;
const TW = W - TX;
const targetY = [14, 123, 232]; // the last two level with their lines
const TH = 96;
/* the firmware image, and the one address definition */
const IMG = { y: 480, h: 222, w: 470 };
const DEF = { x: 860, w: W - 860 };

export const Ch06S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const boards = at("可以在很多不同的板子", "can run on many different boards");
  const how = at("那它怎麼知道", "So how does it know");
  const answer = at("答案是 device tree", "The answer is the device tree");
  const entry = at("看 UART 這一段", "Look at the UART's entry");
  const model = at("第一，它相容", "First, which model");
  const reg = at("第二，暫存器", "Second, where its");
  const irq = at("第三，接到", "Third, which PLIC");
  const dtb = at("這份檔案編譯成", "The file is compiled");
  const image = at("包在韌體的映像檔裡", "packed into the firmware image");
  const handed = at("交給 OpenSBI 和 Linux", "and handed to OpenSBI");
  const wrong = at("位址只要寫錯", "If even one address");
  const one = at("所以專案只留一份", "So the project keeps a single");
  const rtl = at("RTL 的位址表由它產生", "The RTL's address map");
  const check = at("device tree 也由程式", "and a script automatically");
  const excerpt = answer + 0.35;
  const targets = [
    { t: model, row: 1, y: targetY[0], label: "compatible" },
    { t: reg, row: 2, y: targetY[1], label: "reg" },
    { t: irq, row: 4.6, y: targetY[2], label: "interrupts" },
  ];
  const cell = (IMG.w - 60) / 3;

  return (
    <Stage scene={scene}>
      <BootChain zh={zh} lit={[0, 0, 0, 0]} />

      {/* one Linux, many boards */}
      <Appear at={0} until={answer}>
        <Box x={740} y={20} w={660} h={110} color={S_COLOR} strokeWidth={3} />
        <T x={1070} y={75} size={38} weight={700} color={S_COLOR} anchor="middle">
          {zh ? "同一個版本的 Linux" : "the same version of Linux"}
        </T>
        <Appear at={boards}>
          {[0, 1, 2].map((i) => {
            const x = X + i * 500;
            return (
              <g key={i}>
                <Arrow points={[[1070, 134], [1070, 190], [x + 239, 190], [x + 239, 256]]} color={THEME.textSecondary} width={4} />
                <Box x={x} y={260} w={478} h={360} color={i === 1 ? THEME.textPrimary : THEME.textMuted} strokeWidth={i === 1 ? 4 : 2.5} />
                <T x={x + 239} y={322} size={36} weight={700} color={i === 1 ? THEME.textPrimary : THEME.textMuted} anchor="middle">
                  {i === 1 ? (zh ? "這塊板子" : "this board") : zh ? "別的板子" : "another board"}
                </T>
                <rect x={x + 60} y={390} width={358} height={170} rx={10} fill="none" stroke={THEME.textSecondary} strokeWidth={2.5} />
                <T x={x + 239} y={440} size={34} weight={700} anchor="middle">
                  UART
                </T>
              </g>
            );
          })}
        </Appear>
        <Appear at={how}>
          {[0, 1, 2].map((i) => (
            <T key={i} x={X + i * 500 + 239} y={506} size={32} weight={600} color={THEME.amber} anchor="middle">
              {zh ? "在哪個位址？" : "at which address?"}
            </T>
          ))}
        </Appear>
      </Appear>

      {/* the device tree */}
      <Appear at={excerpt}>
        <Box x={X} y={0} w={DW} h={DH} fill="#060A14" />
        <T x={X + 24} y={28} size={22} color={THEME.textMuted} mono>
          {zh ? "soc/dts/cva6_soc.dts，節錄" : "soc/dts/cva6_soc.dts, excerpt"}
        </T>
        <line x1={X} x2={X + DW} y1={54} y2={54} stroke={THEME.borderSubtle} strokeWidth={2} />
        {targets.map((g, i) => (
          <Appear key={g.label} at={g.t} until={targets[i + 1]?.t ?? dtb}>
            <rect x={X + 8} y={lineY(g.row) - 20} width={DW - 16} height={40} rx={6} fill={THEME.cobalt} fillOpacity={0.36} stroke={THEME.cobalt} strokeWidth={2} />
          </Appear>
        ))}
        {DTS.map((l) => (
          <T key={l.row} x={X + 24} y={lineY(l.row)} size={SIZE} mono>
            {l.text}
          </T>
        ))}
        {[2.8, 5.4].map((r) => (
          <line key={r} x1={X + 56} x2={X + 150} y1={lineY(r)} y2={lineY(r)} stroke={THEME.textMuted} strokeOpacity={0.7} strokeWidth={2} strokeDasharray="8 7" />
        ))}
      </Appear>
      <Appear at={excerpt} until={model}>
        <T x={TX + 40} y={zh ? 142 : 120} size={44} weight={700}>
          device tree
        </T>
        <Lines x={TX + 40} y={zh ? 200 : 202} lines={zh ? ["描述硬體的文字檔"] : ["a text file that", "describes the hardware"]} size={34} color={THEME.textSecondary} anchor="start" />
      </Appear>
      <Appear at={entry}>
        <Box x={X} y={0} w={DW} h={DH} color={THEME.textPrimary} fill="none" strokeWidth={3} />
      </Appear>
      {targets.map((g) => (
        <Appear key={g.label} at={g.t + 0.35}>
          <Arrow points={[[X + DW + 6, lineY(g.row)], [X + DW + 70, lineY(g.row)], [X + DW + 70, g.y + TH / 2], [TX - 6, g.y + TH / 2]]} color={THEME.cobalt} width={4} />
          <Box x={TX} y={g.y} w={TW} h={TH} color={THEME.cobalt} strokeWidth={2.5} />
        </Appear>
      ))}
      <Appear at={model + 0.35}>
        <T x={TX + 24} y={targetY[0] + 30} size={26} color={THEME.textSecondary}>
          {zh ? "用哪個驅動程式" : "which driver to use"}
        </T>
        <T x={TX + 24} y={targetY[0] + 69} size={30} weight={700}>
          {zh ? "8250/16550 序列埠驅動程式" : "8250/16550 serial driver"}
        </T>
      </Appear>
      <Appear at={reg + 0.35}>
        <T x={TX + 24} y={targetY[1] + 30} size={26} color={THEME.textSecondary}>
          {zh ? "暫存器從哪裡開始" : "where its registers start"}
        </T>
        <T x={TX + 24} y={targetY[1] + 69} size={30} weight={700} mono>
          0x1000_0000
        </T>
        <T x={TX + 250} y={targetY[1] + 69} size={26} color={THEME.textSecondary}>
          {zh ? "起，4 KiB" : "and up, 4 KiB"}
        </T>
      </Appear>
      <Appear at={irq + 0.35}>
        <T x={TX + 24} y={targetY[2] + 30} size={26} color={THEME.textSecondary}>
          {zh ? "接到 PLIC 的幾號" : "which PLIC interrupt"}
        </T>
        <T x={TX + 24} y={targetY[2] + 69} size={30} weight={700}>
          {zh ? "1 號" : "source 1"}
        </T>
        {["1", "2", "3", "…", "30"].map((n, i) => (
          <g key={n}>
            <rect x={TX + 330 + i * 74} y={targetY[2] + 22} width={64} height={52} rx={8} fill={i === 0 ? THEME.cobalt : "none"} fillOpacity={0.5} stroke={i === 0 ? THEME.textPrimary : THEME.textMuted} strokeWidth={2.5} />
            <T x={TX + 362 + i * 74} y={targetY[2] + 48} size={26} weight={i === 0 ? 700 : 500} mono color={i === 0 ? THEME.textPrimary : THEME.textMuted} anchor="middle">
              {n}
            </T>
          </g>
        ))}
      </Appear>

      {/* into the firmware image */}
      <Appear at={dtb}>
        <Arrow points={[[X + 30 + 2.5 * cell, DH + 6], [X + 30 + 2.5 * cell, IMG.y + 84]]} color={THEME.textPrimary} width={5} />
        <T x={X + 30 + 2.5 * cell - 24} y={DH + 48} size={28} weight={600} anchor="end">
          {zh ? "編譯成二進位格式" : "compiled to binary"}
        </T>
        <rect x={X + 30 + 2 * cell + 6} y={IMG.y + 90} width={cell - 12} height={96} rx={10} fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.cobalt} strokeWidth={3.5} />
        <T x={X + 30 + 2.5 * cell} y={IMG.y + 138} size={32} weight={700} anchor="middle">
          DTB
        </T>
      </Appear>
      <Appear at={image}>
        <Box x={X} y={IMG.y} w={IMG.w} h={IMG.h} color={THEME.textSecondary} fill="none" strokeWidth={3} />
        <T x={X + 24} y={IMG.y + 44} size={30} weight={700}>
          {zh ? "韌體映像檔" : "firmware image"}
        </T>
        {[
          { name: "OpenSBI", color: M_COLOR },
          { name: "Linux", color: S_COLOR },
        ].map((c, i) => (
          <g key={c.name}>
            <rect x={X + 30 + i * cell + 6} y={IMG.y + 90} width={cell - 12} height={96} rx={10} fill={c.color} fillOpacity={0.14} stroke={c.color} strokeWidth={2.5} />
            <T x={X + 30 + (i + 0.5) * cell} y={IMG.y + 138} size={24} weight={700} color={c.color} anchor="middle">
              {c.name}
            </T>
          </g>
        ))}
      </Appear>
      <Appear at={handed}>
        {[2, 3].map((i) => (
          <Arrow key={i} points={[[X + 30 + 2.5 * cell, IMG.y + 190], [X + 30 + 2.5 * cell, IMG.y + 206], [296, IMG.y + 206], [296, chainY(i) + CHAIN_H / 2], [CHAIN_W + 5, chainY(i) + CHAIN_H / 2]]} color={THEME.cobalt} width={5} />
        ))}
      </Appear>

      {/* a wrong address, and how it is avoided */}
      <Appear at={wrong} until={one}>
        <Box x={TX} y={targetY[1]} w={TW} h={TH} color={THEME.red} fill="none" strokeWidth={5} />
        <Mark x={DEF.x + 60} y={IMG.y + 110} ok={false} scale={1} />
        <Lines x={DEF.x + 124} y={IMG.y + 110} lines={zh ? ["寫錯一個位址，", "Linux 就會操作錯的地方"] : ["one wrong address, and", "Linux pokes at the wrong place"]} size={38} weight={700} color={THEME.red} anchor="start" />
      </Appear>
      <Appear at={one + 0.35}>
        <Box x={DEF.x + 214} y={IMG.y - 84} w={DEF.w - 428} h={100} color={THEME.emerald} strokeWidth={4} />
        <T x={DEF.x + DEF.w / 2} y={IMG.y - 52} size={32} weight={700} color={THEME.emerald} anchor="middle">
          {zh ? "只有一份位址定義" : "one address definition"}
        </T>
        <T x={DEF.x + DEF.w / 2} y={IMG.y - 10} size={24} mono color={THEME.textSecondary} anchor="middle">
          soc/memory_map.json
        </T>
      </Appear>
      <Appear at={rtl}>
        <Arrow points={[[DEF.x + 320, IMG.y + 20], [DEF.x + 320, IMG.y + 104]]} color={THEME.emerald} width={5} />
        <T x={DEF.x + 302} y={IMG.y + 60} size={28} weight={700} anchor="end">
          {zh ? "產生" : "generates"}
        </T>
        <Box x={DEF.x} y={IMG.y + 110} w={450} h={112} color={THEME.textSecondary} strokeWidth={3} />
        <T x={DEF.x + 225} y={IMG.y + 146} size={32} weight={700} anchor="middle">
          {zh ? "RTL 的位址表" : "RTL address map"}
        </T>
        <T x={DEF.x + 225} y={IMG.y + 190} size={24} mono color={THEME.textSecondary} anchor="middle">
          cva6_soc_pkg.sv
        </T>
      </Appear>
      <Appear at={check}>
        <line x1={DEF.x + DEF.w - 320} x2={DEF.x + DEF.w - 320} y1={IMG.y + 20} y2={IMG.y + 106} stroke={THEME.emerald} strokeWidth={5} strokeDasharray="10 8" />
        <T x={DEF.x + DEF.w - 300} y={IMG.y + 60} size={28} weight={700}>
          {zh ? "由程式比對" : "checked by a script"}
        </T>
        <Box x={DEF.x + DEF.w - 450} y={IMG.y + 110} w={450} h={112} color={THEME.textSecondary} strokeWidth={3} />
        <T x={DEF.x + DEF.w - 225} y={IMG.y + 146} size={32} weight={700} anchor="middle">
          device tree
        </T>
        <T x={DEF.x + DEF.w - 225} y={IMG.y + 190} size={24} mono color={THEME.textSecondary} anchor="middle">
          cva6_soc.dts
        </T>
        <Mark x={DEF.x + DEF.w - 48} y={IMG.y + 146} ok scale={0.6} />
      </Appear>
      <Appear at={dtb}>
        <Source>DTB: device tree blob</Source>
      </Appear>
    </Stage>
  );
};
