import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines, OtherCell } from "../ep01/ch06_s01";

/* The three modes, least privilege on top. */
const BW = 1380;
/* Program and page table stand here from the start; the bars are drawn around them. */
const OX = 490;
const OW = 240;
/* ecall and the way back, right of the bars. */
const GROUP = 1412;
const BACK = 1490;
const CALL = 1620;

export const PageTable: React.FC<{ x: number; y: number; w: number; h: number; rows?: number; color?: string }> = ({ x, y, w, h, rows = 4, color = THEME.cobalt }) => {
  const rh = h / rows;
  return (
    <g>
      {Array.from({ length: rows }, (_, i) => (
        <g key={i}>
          <rect x={x} y={y + i * rh} width={w * 0.66} height={rh} fill={color} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2} />
          <rect x={x + w * 0.66} y={y + i * rh} width={w * 0.34} height={rh} fill={color} fillOpacity={0.14} stroke={THEME.textSecondary} strokeWidth={2} />
        </g>
      ))}
    </g>
  );
};

export const Ch06S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const modes = at("RISC-V 用特權模式", "RISC-V controls this");
  const three = at("CVA6 有三種", "CVA6 has three");
  const u = at("U 模式給一般程式", "U-mode is for");
  const s = at("S 模式給作業系統", "S-mode is for");
  const m = at("M 模式權限最高", "M-mode has the most");
  const owner = at("page table 由它管理", "which manages the page tables");
  const sum = at("一開始的加總程式", "our original summing");
  const loop = at("全程都在 M 模式", "ran entirely in M-mode");
  // The bars use the whole height until the trace needs the bottom.
  const pitch = 178 + 66 * (1 - useAppear(sum));
  const BH = pitch - 24;
  const barY = (i: number) => 4 + i * pitch;
  const mid = (i: number) => barY(i) + BH / 2;
  const bars: Array<{ letter: string; name: string; sub?: string; t: number; tSub: number }> = [
    { letter: "U", name: zh ? "一般程式" : "ordinary programs", sub: zh ? "權限最低" : "least privilege", t: u, tSub: at("權限最低", "has the least privilege") },
    { letter: "S", name: zh ? "作業系統" : "operating system", sub: zh ? "管理 page table" : "manages page tables", t: s, tSub: owner },
    { letter: "M", name: zh ? "權限最高" : "most privilege", t: m, tSub: m },
  ];

  return (
    <Stage scene={scene}>
      {bars.map((b, i) => (
        <g key={b.letter}>
          <Appear at={modes}>
            <Box x={0} y={barY(i)} w={BW} h={BH} color={THEME.textMuted} />
          </Appear>
          <Appear at={b.t}>
            <Box x={0} y={barY(i)} w={BW} h={BH} color={THEME.borderGlow} strokeWidth={3} />
          </Appear>
          <Appear at={three}>
            <T x={58} y={mid(i)} size={76} weight={700} anchor="middle">
              {b.letter}
            </T>
          </Appear>
          <Appear at={b.t}>
            <T x={118} y={mid(i) - (b.sub ? 24 : 0)} size={36} weight={700}>
              {b.name}
            </T>
          </Appear>
          <Appear at={b.tSub}>
            <T x={118} y={mid(i) + 28} size={28} color={THEME.textSecondary}>
              {b.sub ?? ""}
            </T>
          </Appear>
        </g>
      ))}

      {/* a program may not touch the page table */}
      <rect x={OX} y={mid(0) - 49} width={OW} height={98} rx={10} fill={THEME.bgDeep} stroke={THEME.textPrimary} strokeWidth={2.5} />
      <T x={OX + OW / 2} y={mid(0)} size={32} weight={700} anchor="middle">
        {zh ? "程式" : "program"}
      </T>
      <PageTable x={OX} y={mid(1) - 63} w={OW} h={126} />
      <T x={OX + OW + 20} y={mid(1)} size={32} weight={700}>
        page table
      </T>
      <Appear at={0} until={s}>
        <T x={OX + OW + 220} y={mid(1)} size={36} weight={700} color={THEME.amber}>
          {zh ? "由誰管理？" : "who manages it?"}
        </T>
      </Appear>
      <Appear at={at("當然不能", "Certainly not")}>
        <Arrow points={[[OX + OW / 2, mid(0) + 52], [OX + OW / 2, mid(1) - 66]]} color={THEME.red} width={4} />
        <Mark x={OX + OW / 2} y={(mid(0) + mid(1)) / 2 - 8} ok={false} scale={0.6} />
      </Appear>
      <Appear at={owner}>
        <Arrow points={[[OX - 62, mid(1)], [OX - 6, mid(1)]]} color={THEME.emerald} width={5} />
      </Appear>
      <Appear at={at("重置之後", "where the processor starts after reset")}>
        <Arrow points={[[OX - 62, mid(2)], [OX - 6, mid(2)]]} color={THEME.textPrimary} width={5} />
        <T x={OX + 8} y={mid(2)} size={30} weight={700}>
          {zh ? "重置後從這裡開始" : "starts here after reset"}
        </T>
      </Appear>

      {/* an instruction above the mode's privilege */}
      <Appear at={at("權限不夠時", "An instruction that needs")}>
        <rect x={800} y={mid(0) - 36} width={210} height={72} rx={10} fill="none" stroke={THEME.textMuted} strokeWidth={2.5} strokeDasharray="8 7" />
      </Appear>
      <Appear at={at("在 U 模式執行 sfence.vma", "Execute sfence.vma in")}>
        <OtherCell x={800} y={mid(0) - 36} w={210} h={72} label="sfence.vma" size={28} />
      </Appear>
      <Appear at={at("硬體會產生例外", "the hardware raises an exception")}>
        <Arrow points={[[1018, mid(0)], [1096, mid(0)]]} color={THEME.red} width={4} />
        <Mark x={1048} y={mid(0)} ok={false} scale={0.6} />
        <Lines x={1112} y={mid(0)} lines={zh ? ["例外：", "非法指令"] : ["exception: illegal", "instruction"]} size={28} color={THEME.red} weight={700} anchor="start" />
      </Appear>

      {/* ecall */}
      <Appear at={at("就用 environment call", "it executes the ecall")}>
        <Arrow points={[[BW + 6, mid(0) - 34], [CALL, mid(0) - 34], [CALL, mid(2) - 30], [GROUP + 6, mid(2) - 30]]} color={THEME.textPrimary} width={5} />
        <T x={CALL + 18} y={mid(1)} size={38} weight={700} mono>
          ecall
        </T>
        {zh ? <Lines x={CALL + 18} y={mid(1) + 58} lines={["environment", "call"]} size={26} color={THEME.textSecondary} anchor="start" /> : null}
        <polyline points={`${BW + 8},${barY(1) + 4} ${GROUP},${barY(1) + 4} ${GROUP},${barY(2) + BH - 4} ${BW + 8},${barY(2) + BH - 4}`} fill="none" stroke={THEME.textSecondary} strokeWidth={3} />
      </Appear>
      <Appear at={at("把控制權交給", "hands control to more")}>
        <Lines x={GROUP + 20} y={mid(2) + 32} lines={zh ? ["權限更高的軟體"] : ["more privileged", "software"]} size={28} color={THEME.textSecondary} anchor="start" />
      </Appear>
      <Appear at={at("把控制權交給", "hands control to more") + 1.6}>
        <Arrow points={[[GROUP + 4, mid(1) - 20], [BACK, mid(1) - 20], [BACK, mid(0) + 34], [BW + 6, mid(0) + 34]]} color={THEME.textMuted} width={4} dashed />
        <T x={BACK + 14} y={barY(1) - 12} size={26} color={THEME.textSecondary}>
          {zh ? "返回" : "return"}
        </T>
      </Appear>

      {/* the loop of the series */}
      <Appear at={sum + 0.35}>
        <rect x={930} y={mid(2) - 49} width={310} height={98} rx={10} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textPrimary} strokeWidth={2.5} />
        <T x={1085} y={mid(2)} size={32} weight={700} anchor="middle">
          {zh ? "加總程式" : "summing program"}
        </T>
      </Appear>
      <Appear at={loop}>
        <CodeCard x={0} y={562} w={860} title={zh ? "trace_hart_0.dasm：迴圈的一條 ld" : "trace_hart_0.dasm: one ld of the loop"} lines={[""]} size={38} />
        <T x={30} y={562 + 64 + 29.5} size={38} mono>
          511 0x100000700 <tspan fill={THEME.cyan} fontWeight={700}>M</tspan> (0x0000631c)
        </T>
      </Appear>
      <Appear at={at("沒有位址轉換", "no address translation")}>
        <Arrow points={[[872, 632], [930, 632]]} color={THEME.textSecondary} width={4} />
        <T x={950} y={608} size={32} weight={700}>
          {zh ? "M 模式：沒有位址轉換" : "M-mode: no address translation"}
        </T>
      </Appear>
      <Appear at={at("所以那 15 個週期", "so those 15 cycles")}>
        <T x={950} y={658} size={32} weight={700} color={THEME.amber}>
          {zh ? "多出的 15 個週期裡，沒有查 page table 的時間" : "the 15 extra cycles include no page table walk"}
        </T>
      </Appear>
      <Appear at={loop}>
        <Source>{zh ? "RTL 模擬的 commit trace，節錄" : "Commit trace of the RTL simulation, excerpt"}</Source>
      </Appear>
    </Stage>
  );
};
