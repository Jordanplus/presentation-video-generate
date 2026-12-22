import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

const TOP = 14;
const BH = 446;
const DOC = { x: 0, w: 430 };
const CHIP = { x: 676, w: 520 };
const BOOT = { x: 1290, w: 518 };
const FOLD = 52;
const STRIP = 610;

/** One property of the core, on the chip. */
const Tag: React.FC<{ y: number; at: number; children: React.ReactNode }> = ({ y, at, children }) => (
  <Appear at={at}>
    <rect x={CHIP.x + 40} y={y} width={CHIP.w - 80} height={56} rx={10} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.cobalt} strokeWidth={2} />
    <T x={CHIP.x + CHIP.w / 2} y={y + 28} size={28} weight={600} anchor="middle">
      {children}
    </T>
  </Appear>
);

export const Ch01S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const core = useAppear(at("CVA6 是一顆開源的", "CVA6 is an open-source"));
  const doc = at("它執行的是", "It runs the RISC-V");
  const which = at("規定有哪些指令", "which instructions exist");
  const what = at("每條指令做什麼", "what each one does");
  const circuit = at("電路要怎麼做", "How to build the circuit");
  const project = at("這個系列跟著", "This series follows");
  const boot = at("功能卻很完整", "it's complete");
  const linux = at("開機到 Linux", "booted Linux");
  const insns: Array<[Insn, string]> = [
    ["ld", zh ? "從記憶體讀資料" : "read from memory"],
    ["add", zh ? "兩個數相加" : "add two numbers"],
    ["bne", zh ? "不相等就跳" : "branch if not equal"],
  ];
  const work: Array<[string, number]> = [
    [zh ? "修正錯誤" : "bug fixes", at("修正了一些錯誤", "fixes some bugs")],
    [zh ? "驗證" : "verification", at("做了驗證", "verifies the result")],
    [zh ? "轉成邏輯閘" : "RTL to gates", at("也把它轉成邏輯閘", "turns it into logic gates")],
  ];
  const stages: Array<[string, string]> = [
    ["OpenSBI", zh ? "開機韌體" : "boot firmware"],
    ["Linux", zh ? "作業系統核心" : "the kernel"],
    ["shell", zh ? "可以下指令" : "takes commands"],
  ];
  const facts: Array<{ t: number; label: string; value: string; mono?: boolean }> = [
    { t: at("我們用的設定", "The configuration we use"), label: zh ? "設定：沒有浮點單元" : "Configuration: no floating-point unit", value: "cv64a60ax_nofd", mono: true },
    { t: at("全部來自 RTL 模擬", "comes from RTL simulation"), label: zh ? "週期數" : "Cycle counts", value: zh ? "RTL 模擬，不是晶片量測" : "RTL simulation, not real silicon" },
    { t: at("記憶體也是延遲固定", "memory is a fixed-latency"), label: zh ? "記憶體" : "Memory", value: zh ? "延遲固定的 DRAM 模型" : "DRAM model, fixed latency" },
  ];
  const mid = TOP + BH / 2;
  const sep = zh ? [0, 175, 335] : [0, 152, 326];

  return (
    <Stage scene={scene}>
      {/* the specification */}
      <Appear at={doc}>
        <path
          d={`M${DOC.x},${TOP} H${DOC.x + DOC.w - FOLD} L${DOC.x + DOC.w},${TOP + FOLD} V${TOP + BH} H${DOC.x} Z`}
          fill={THEME.bgCardSolid}
          stroke={THEME.textSecondary}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <path d={`M${DOC.x + DOC.w - FOLD},${TOP} V${TOP + FOLD} H${DOC.x + DOC.w}`} fill="none" stroke={THEME.textSecondary} strokeWidth={2.5} strokeLinejoin="round" />
        <T x={DOC.x + 32} y={TOP + 58} size={44} weight={700}>
          RISC-V ISA
        </T>
        <T x={DOC.x + 32} y={TOP + 112} size={26} color={THEME.textMuted}>
          {zh ? "公開的指令集規格" : "open specification"}
        </T>
      </Appear>
      {insns.map(([insn, does], i) => (
        <g key={insn}>
          <Appear at={which}>
            <T x={DOC.x + 32} y={TOP + 190 + i * 68} size={34} weight={700} color={INSN[insn]} mono>
              {insn}
            </T>
          </Appear>
          <Appear at={what}>
            <T x={DOC.x + 132} y={TOP + 190 + i * 68} size={28} color={THEME.textSecondary}>
              {does}
            </T>
          </Appear>
        </g>
      ))}
      <Appear at={which}>
        <T x={DOC.x + 32} y={TOP + 390} size={34} weight={700} color={THEME.textMuted}>
          …
        </T>
      </Appear>
      <Appear at={circuit}>
        <T x={(DOC.x + DOC.w + CHIP.x - 18) / 2} y={mid - 34} size={zh ? 30 : 26} weight={700} anchor="middle">
          {zh ? "實作" : "implemented by"}
        </T>
        <Arrow points={[[DOC.x + DOC.w + 10, mid], [CHIP.x - 26, mid]]} color={THEME.textPrimary} width={4} />
        {(zh ? ["電路怎麼做，", "由設計者決定"] : ["the designer", "decides how"]).map((l, k) => (
          <T key={l} x={(DOC.x + DOC.w + CHIP.x - 18) / 2} y={mid + 36 + k * 34} size={24} color={THEME.textSecondary} anchor="middle">
            {l}
          </T>
        ))}
      </Appear>

      {/* the core */}
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} opacity={0.5 + 0.5 * core}>
          {[CHIP.x - 18, CHIP.x + CHIP.w].map((px) => (
            <rect key={px} x={px} y={TOP + 24 + i * 47} width={18} height={22} rx={3} fill={THEME.textMuted} fillOpacity={0.55} />
          ))}
        </g>
      ))}
      <g opacity={0.5 + 0.5 * core}>
        <Box x={CHIP.x} y={TOP} w={CHIP.w} h={BH} color={THEME.borderGlow} strokeWidth={4} />
      </g>
      <T x={CHIP.x + CHIP.w / 2} y={TOP + 74} size={76} weight={700} anchor="middle">
        CVA6
      </T>
      <Tag y={TOP + 146} at={at("64 位元處理器核心", "64-bit processor core")}>
        {zh ? "64 位元處理器核心" : "64-bit processor core"}
      </Tag>
      <Tag y={TOP + 218} at={at("用 SystemVerilog 寫成", "written in SystemVerilog")}>
        {zh ? "SystemVerilog，開源" : "SystemVerilog, open source"}
      </Tag>
      <Tag y={TOP + 290} at={at("用 SystemVerilog 寫成", "written in SystemVerilog") + 0.6}>
        {zh ? "6 級 pipeline" : "6-stage pipeline"}
      </Tag>
      <Tag y={TOP + 362} at={at("每個週期最多只發出一條", "at most one instruction per cycle")}>
        {zh ? "每週期最多發出 1 條指令" : "issues at most 1 per cycle"}
      </Tag>

      {/* what the project does with it */}
      <Appear at={project}>
        <T x={CHIP.x - 26} y={526} size={28} weight={600} color={THEME.textSecondary} anchor="end">
          {zh ? "這個專案做了" : "What this project does"}
        </T>
        <Arrow points={[[CHIP.x + CHIP.w / 2, TOP + BH + 4], [CHIP.x + CHIP.w / 2, 494]]} head={false} />
        <Box x={CHIP.x} y={494} w={CHIP.w} h={64} color={THEME.textMuted} />
      </Appear>
      {work.map(([label, t], i) => (
        <Appear key={label} at={t}>
          <T x={CHIP.x + (zh ? [90, 260, 430] : [76, 239, 423])[i]} y={526} size={26} weight={700} anchor="middle">
            {label}
          </T>
          {i ? <line x1={CHIP.x + sep[i]} x2={CHIP.x + sep[i]} y1={508} y2={544} stroke={THEME.textMuted} strokeWidth={2} /> : null}
        </Appear>
      ))}

      {/* booting */}
      <Appear at={boot}>
        <Arrow points={[[CHIP.x + CHIP.w + 24, mid], [BOOT.x - 8, mid]]} color={THEME.textPrimary} width={4} />
        <T x={BOOT.x} y={TOP + 24} size={32} weight={700}>
          {zh ? "在 RTL 模擬裡開機" : "Booted in RTL simulation"}
        </T>
        {stages.map(([name, sub], i) => (
          <g key={name}>
            <Box x={BOOT.x} y={TOP + 66 + i * 136} w={BOOT.w} h={108} color={THEME.borderGlow} />
            <T x={BOOT.x + 30} y={TOP + 102 + i * 136} size={36} weight={700}>
              {name}
            </T>
            <T x={BOOT.x + 30} y={TOP + 146 + i * 136} size={24} color={THEME.textMuted}>
              {sub}
            </T>
            {i ? <Arrow points={[[BOOT.x + 70, TOP + 40 + i * 136], [BOOT.x + 70, TOP + 64 + i * 136]]} /> : null}
          </g>
        ))}
      </Appear>
      {stages.map(([name], i) => (
        <Appear key={name} at={linux + i * 0.4}>
          <polyline
            points={`${BOOT.x + BOOT.w - 94},${TOP + 122 + i * 136} ${BOOT.x + BOOT.w - 72},${TOP + 144 + i * 136} ${BOOT.x + BOOT.w - 32},${TOP + 96 + i * 136}`}
            fill="none"
            stroke={THEME.emerald}
            strokeWidth={10}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Appear>
      ))}

      {/* the conditions behind every number */}
      {facts.map((f, i) => (
        <Appear key={f.label} at={f.t}>
          <Box x={i * 614} y={STRIP} w={580} h={104} color={THEME.textMuted} />
          <T x={i * 614 + 28} y={STRIP + 32} size={24} color={THEME.textMuted}>
            {f.label}
          </T>
          <T x={i * 614 + 28} y={STRIP + 72} size={30} weight={700} mono={f.mono}>
            {f.value}
          </T>
        </Appear>
      ))}
      <Source>
        {zh
          ? "CVA6 是 Eclipse Foundation AISBL 的商標；本影片未經 Eclipse Foundation 或 OpenHW 背書"
          : "CVA6 is a trademark of Eclipse Foundation AISBL; this video is not endorsed by the Eclipse Foundation or OpenHW"}
      </Source>
    </Stage>
  );
};
