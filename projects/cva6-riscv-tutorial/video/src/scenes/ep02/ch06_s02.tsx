import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";

/* Who checks whom, on the left; the 8 entries; two accesses that run down the entries. */
const SW = 270;
const SH = 92;
const TX = 380;
const TW = 780;
const RANGE = TX + 100;
const RWX = TX + 590;
const RY = 88;
const A = 1250;
const B = 1580;

/* From a virtual address to memory. */
const CY = 556;
const CH = 80;
const CM = CY + CH / 2;
const PMP = { x: 1040, w: 240 };

export const Ch06S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const pmp = at("這是 PMP 的工作", "That is the job of PMP");
  const setup = at("M 模式的軟體", "M-mode software can");
  const eight = at("8 筆設定", "8 entries");
  const range = at("每一筆指定一段", "each saying whether");
  const rights = at("可不可以讀", "may be read");
  const scan = at("檢查時從編號最小", "The check starts from");
  const first = at("第一筆符合的", "the first one that matches decides");
  const none = at("如果沒有任何一筆", "If none match");
  const chain = at("重點是", "The key point is");
  const wrong = at("就算作業系統把 page table", "even if the operating system points");
  // Entries and modes use the whole height until the way to memory needs the bottom.
  const tall = 1 - useAppear(chain);
  const RH = 46 + 22 * tall;
  const rowY = (i: number) => RY + i * RH;
  const rowMid = (i: number) => rowY(i) + RH / 2;
  // The two modes stand in the middle until the entries need the room.
  const aside = 760 * (1 - useAppear(pmp));
  const sy = 200 + 90 * tall;
  const my = 364 + 176 * tall;
  const none8 = rowY(8) + 10;
  const uses = [
    { text: zh ? "取指令" : "fetches", w: 170, t: at("取指令", "instruction fetches") },
    { text: zh ? "讀寫資料" : "loads and stores", w: zh ? 200 : 264, t: at("讀寫資料", "loads and stores") },
    { text: zh ? "查 page table" : "page table walks", w: zh ? 240 : 272, t: at("還有查 page table", "the reads of a page table walk") },
  ];
  const rows: Array<{ range: string; rwx: string; mono?: boolean }> = [
    { range: zh ? "關閉（只當第 1 筆的起點）" : "off (only the start of entry 1)", rwx: "" },
    { range: zh ? "0x1_0000_0000 到程式結尾" : "0x1_0000_0000 to program end", rwx: "RWX" },
    { range: zh ? "0x8000_0000 起，4 KiB" : "0x8000_0000, 4 KiB", rwx: "R" },
    ...Array.from({ length: 5 }, () => ({ range: zh ? "關閉" : "off", rwx: "" })),
  ];
  const level = (y: number, letter: string, name: string) => (
    <g>
      <Box x={0} y={y} w={SW} h={SH} color={THEME.borderGlow} />
      <T x={36} y={y + SH / 2} size={48} weight={700} anchor="middle">
        {letter}
      </T>
      <T x={72} y={y + SH / 2} size={zh ? 30 : 26} weight={600}>
        {name}
      </T>
    </g>
  );
  let ux = zh ? 830 : 790;

  return (
    <Stage scene={scene}>
      <g transform={`translate(${aside} 0)`}>
      {level(40, "U", zh ? "一般程式" : "programs")}
      {level(sy, "S", zh ? "作業系統" : "OS")}
      <Arrow points={[[SW / 2, sy - 2], [SW / 2, 136]]} color={THEME.textPrimary} width={4} />
      <T x={SW / 2 + 18} y={(SH + 40 + sy) / 2} size={26} color={THEME.textSecondary}>
        {zh ? "管理" : "controls"}
      </T>
      <Appear at={0} until={pmp}>
        <Arrow points={[[SW / 2, sy + 176], [SW / 2, sy + SH + 6]]} color={THEME.amber} width={4} />
        <T x={SW / 2} y={sy + 204} size={34} weight={700} color={THEME.amber} anchor="middle">
          {zh ? "誰限制它？" : "who limits it?"}
        </T>
      </Appear>
      </g>
      <Appear at={setup}>
        {level(my, "M", zh ? "權限最大" : "most privilege")}
        <Arrow points={[[SW + 6, my + SH / 2 + 10], [TX - 6, my + SH / 2 + 10]]} color={THEME.textPrimary} width={4} />
        <T x={(SW + TX) / 2} y={my + SH / 2 - 20} size={26} color={THEME.textSecondary} anchor="middle">
          {zh ? "設定" : "writes"}
        </T>
      </Appear>

      <Appear at={pmp + 0.35}>
        <T x={TX} y={20} size={36} weight={700}>
          PMP
        </T>
        <T x={TX + 96} y={22} size={26} color={THEME.textSecondary}>
          physical memory protection
        </T>
        <Box x={TX} y={46} w={TW} h={rowY(8) - 46 + 6} color={THEME.cobalt} strokeWidth={3} />
        <Arrow points={[[SW + 6, 86], [TX - 6, 86]]} color={THEME.textMuted} width={4} />
        <Arrow points={[[SW + 6, sy + SH / 2], [TX - 6, sy + SH / 2]]} color={THEME.textMuted} width={4} />
      </Appear>
      <Appear at={pmp + 1} until={eight - 0.35}>
        <Lines x={TX + TW / 2} y={300} lines={zh ? ["哪些實體位址", "可以讀、寫、執行"] : ["which physical addresses", "may be read, written, or executed"]} size={34} color={THEME.textSecondary} />
      </Appear>
      <Appear at={first}>
        <rect x={TX + 4} y={rowY(2) + 3} width={TW - 8} height={RH - 6} rx={6} fill={THEME.cobalt} fillOpacity={0.26} stroke={THEME.cobalt} strokeWidth={2.5} />
      </Appear>
      <Appear at={eight}>
        <T x={TX + 46} y={68} size={24} color={THEME.textMuted} anchor="middle">
          {zh ? "編號" : "entry"}
        </T>
        {rows.map((_, i) => (
          <g key={i}>
            <line x1={TX} x2={TX + TW} y1={rowY(i)} y2={rowY(i)} stroke={THEME.borderSubtle} strokeWidth={2} />
            <T x={TX + 46} y={rowMid(i)} size={28} weight={700} mono anchor="middle">
              {String(i)}
            </T>
          </g>
        ))}
      </Appear>
      <Appear at={range}>
        <T x={RANGE} y={68} size={24} color={THEME.textMuted}>
          {zh ? "實體位址範圍" : "physical address range"}
        </T>
        {rows.map((r, i) => (
          <T key={i} x={RANGE} y={rowMid(i)} size={26} weight={r.rwx ? 600 : 500} color={r.rwx ? THEME.textPrimary : THEME.textMuted}>
            {r.range}
          </T>
        ))}
      </Appear>
      <Appear at={rights}>
        {(zh ? ["讀", "寫", "執行"] : ["", "rights", ""]).map((c, k) => (
          <T key={k} x={RWX + 20 + k * 60} y={68} size={24} color={THEME.textMuted} anchor="middle">
            {c}
          </T>
        ))}
        {rows.map((r, i) =>
          r.rwx
            ? ["R", "W", "X"].map((c, k) => (
                <T key={`${i}${c}`} x={RWX + 20 + k * 60} y={rowMid(i)} size={28} weight={700} mono anchor="middle" color={r.rwx.includes(c) ? THEME.emerald : THEME.textMuted}>
                  {r.rwx.includes(c) ? c : "–"}
                </T>
              ))
            : null,
        )}
      </Appear>

      {/* first access: entry 2 matches */}
      <Appear at={scan}>
        <T x={A - 40} y={20} size={26} weight={700} mono>
          ld 0x8000_0000
        </T>
        <Arrow points={[[A, 42], [A, rowMid(1) + 20]]} color={THEME.textPrimary} width={4} head={false} />
        {[0, 1].map((i) => (
          <T key={i} x={A + 16} y={rowMid(i)} size={24} color={THEME.textMuted}>
            {zh ? "不符合" : "no match"}
          </T>
        ))}
      </Appear>
      <Appear at={first}>
        <Arrow points={[[A, rowMid(1) + 18], [A, rowMid(2)], [TX + TW + 6, rowMid(2)]]} color={THEME.textPrimary} width={4} />
        <T x={A + 16} y={rowMid(2)} size={26} weight={700} color={THEME.emerald}>
          {zh ? "符合：可以讀" : "match: may read"}
        </T>
      </Appear>
      {/* second access: no entry matches */}
      <Appear at={none}>
        <T x={B - 40} y={20} size={26} weight={700} mono>
          ld 0x8000_2000
        </T>
        <Arrow points={[[B, 42], [B, none8 - 4]]} color={THEME.textPrimary} width={4} />
        <T x={B + 16} y={rowMid(3)} size={26} weight={700} color={THEME.textSecondary}>
          {zh ? "8 筆都不符合" : "matches none"}
        </T>
      </Appear>
      <Appear at={at("S 和 U 模式一律不准", "S-mode and U-mode are refused")}>
        <Box x={1280} y={none8} w={528} h={58} color={THEME.textPrimary} />
        <T x={1306} y={none8 + 29} size={28} weight={700} color={THEME.red}>
          {zh ? "S、U：不准" : "S, U: refused"}
        </T>
      </Appear>
      <Appear at={at("M 模式可以", "while M-mode is allowed")}>
        <T x={1782} y={none8 + 29} size={28} weight={700} color={THEME.emerald} anchor="end">
          {zh ? "M：可以" : "M: allowed"}
        </T>
      </Appear>

      {/* PMP looks at the physical address */}
      <Appear at={chain + 0.35}>
        <T x={120} y={CM} size={30} weight={600} anchor="middle">
          {zh ? "虛擬位址" : "virtual address"}
        </T>
        <Arrow points={[[242, CM], [312, CM]]} width={4} />
        <Box x={320} y={CY} w={260} h={CH} color={THEME.borderGlow} />
        <T x={450} y={CM} size={32} weight={700} anchor="middle">
          page table
        </T>
        <Arrow points={[[588, CM], [zh ? 664 : 654, CM]]} width={4} />
        <T x={790} y={CM} size={zh ? 30 : 28} weight={700} color={THEME.cyan} anchor="middle">
          {zh ? "實體位址" : "physical address"}
        </T>
        <Arrow points={[[zh ? 916 : 926, CM], [PMP.x - 8, CM]]} color={THEME.cyan} width={4} />
        <Box x={PMP.x} y={CY} w={PMP.w} h={CH} color={THEME.cobalt} strokeWidth={4} />
        <T x={PMP.x + PMP.w / 2} y={CM} size={34} weight={700} anchor="middle">
          PMP
        </T>
        <Arrow points={[[PMP.x + PMP.w + 8, CM], [1472, CM]]} width={4} />
        <Box x={1480} y={CY} w={328} h={CH} color={THEME.textMuted} />
        <T x={1644} y={CM} size={32} weight={700} anchor="middle">
          {zh ? "記憶體" : "memory"}
        </T>
      </Appear>
      <Appear at={wrong}>
        <Box x={320} y={CY} w={260} h={CH} color={THEME.red} fill="none" strokeWidth={4} />
        <Lines x={450} y={CY + CH + 36} lines={[zh ? "指到不該碰的地方" : "points where it should not"]} size={28} color={THEME.red} weight={700} />
      </Appear>
      <Appear at={at("還是會被擋下來", "PMP still blocks")}>
        <Mark x={1376} y={CM} ok={false} scale={0.9} />
      </Appear>
      {uses.map((u) => {
        const x0 = ux;
        ux += u.w + 24;
        const c = x0 + u.w / 2;
        const p = PMP.x + PMP.w / 2;
        return (
          <Appear key={u.text} at={u.t}>
            <polyline points={`${c},684 ${c},664 ${p},664`} fill="none" stroke={THEME.cobalt} strokeWidth={4} />
            <Arrow points={[[p, 666], [p, CY + CH + 4]]} color={THEME.cobalt} width={4} />
            <rect x={x0} y={684} width={u.w} height={50} rx={25} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.cobalt} strokeWidth={2.5} />
            <T x={c} y={709} size={28} weight={700} anchor="middle">
              {u.text}
            </T>
          </Appear>
        );
      })}
      <Appear at={range}>
        <Source>{zh ? "表的內容：sw/examples/05_user_pmp 的設定" : "Entries as set by sw/examples/05_user_pmp"}</Source>
      </Appear>
    </Stage>
  );
};
