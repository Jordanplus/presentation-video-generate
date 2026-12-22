import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Field, PAGE } from "./ch04_s02";

const CELL = 124;
const X8 = 1808 - 8 * CELL; // left edge of the eight flags
const FY = 54;
const FH = 92;
const bitX = (bit: number) => X8 + (7 - bit) * CELL;
const FLAGS = ["V", "R", "W", "X", "U", "G", "A", "D"]; // bit 0 to 7
const rowY = (r: number) => 258 + r * 116;
const RH = 84;

export const Ch04S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    bits: at("它有 64 個 bit", "It is 64 bits wide"),
    ppn: at("上面主要是 page 編號", "mostly the page number"),
    flags: at("最低的幾個 bit 是權限", "with permissions in the lowest bits"),
    zero: at("如果三個都是 0", "If all three are zero"),
    next: at("而是指向下一層的表", "the entry just points to the next table"),
    a: at("A 表示", "A means"),
    d: at("D 表示", "D means"),
    hw: at("CVA6 的硬體不會自己去設", "CVA6 hardware does not set"),
    readA: at("讀一個 A 是 0", "Reading a page whose A bit"),
    writeD: at("或寫一個 D 是 0", "or writing one whose D bit"),
    exc: at("都會產生例外", "raises an exception"),
    sw: at("跳到軟體的處理程式", "jumps to a software handler"),
    set: at("處理程式去設", "which sets the bit"),
    both: at("得到的不只是位址", "not just an address"),
    perm: at("還有權限", "but the permissions too"),
  };
  const meaning: Array<[string, number] | null> = [
    [zh ? "有效" : "valid", at("V 表示", "V means")],
    [zh ? "可讀" : "readable", at("可讀", "readable")],
    [zh ? "可寫" : "writable", at("可寫", "writable")],
    [zh ? "可執行" : "executable", at("可執行", "executable")],
    [zh ? "使用者程式" : "programs", at("U 表示", "U means")],
    null,
    [zh ? "存取過" : "accessed", t.a],
    [zh ? "寫過" : "written", t.d],
  ];
  const second = zh ? "可以用" : "may use it";
  const ppnOn = useAppear(t.ppn);
  const flagsOn = useAppear(t.flags);
  const permOn = useAppear(t.perm);
  const addrOn = useAppear(t.both);

  /* The flags of the three entries are filled in column by column, as the narration explains them. */
  const known = [meaning[0], meaning[1], meaning[2], meaning[3], meaning[4], meaning[4], meaning[6], meaning[7]].map((m) => m![1]);
  const entry = (r: number, value: string, table: string, index: number, flags: number) => (
    <g>
      <T x={0} y={rowY(r) + 26} size={34} weight={700} mono>{value}</T>
      <T x={0} y={rowY(r) + 64} size={22} color={THEME.textSecondary}><Code>{table}</Code>{zh ? ` 編號 ${index} 的那一筆` : `, entry ${index}`}</T>
      {FLAGS.map((f, b) => {
        const on = (flags >> b) & 1;
        return (
          <g key={f}>
            <rect x={bitX(b) + 8} y={rowY(r)} width={CELL - 16} height={RH} rx={10} fill={THEME.bgCardSolid} stroke={THEME.borderSubtle} strokeWidth={2} />
            <Appear at={known[b]}>
              {on ? <rect x={bitX(b) + 8} y={rowY(r)} width={CELL - 16} height={RH} rx={10} fill={PAGE} fillOpacity={0.28} stroke={PAGE} strokeWidth={2} /> : null}
              <T x={bitX(b) + CELL / 2} y={rowY(r) + RH / 2} size={34} weight={700} mono color={on ? THEME.textPrimary : THEME.textMuted} anchor="middle">{on ? 1 : 0}</T>
            </Appear>
          </g>
        );
      })}
    </g>
  );
  const frame = (r: number, b: number, n: number, color: string) => (
    <rect x={bitX(b) + 8} y={rowY(r)} width={n * CELL - 16} height={RH} rx={10} fill="none" stroke={color} strokeWidth={4} />
  );
  const note = (r: number, color: string, text: string[]) => (
    <g>
      <Arrow points={[[250, rowY(r) + RH / 2], [306, rowY(r) + RH / 2]]} color={color} width={4} />
      <Lines x={322} y={rowY(r) + RH / 2} lines={text} size={28} weight={700} color={color === THEME.red ? color : THEME.textPrimary} anchor="start" />
    </g>
  );

  return (
    <Stage scene={scene}>
      {/* the format */}
      <Field x={0} y={FY} w={130} h={FH} color={THEME.textMuted} label={zh ? "其他" : "other"} size={26} />
      <Field x={130} y={FY} w={X8 - 130 - 96} h={FH} color={PAGE} label={zh ? "page 編號（44 bit）" : "page number (44 bits)"} size={32} />
      <Field x={X8 - 96} y={FY} w={96} h={FH} color={THEME.textMuted} label="RSW" size={26} />
      {FLAGS.map((f, b) => <Field key={f} x={bitX(b)} y={FY} w={CELL} h={FH} color={b === 5 ? THEME.textMuted : PAGE} label={f} size={40} mono />)}
      {ppnOn > 0 ? <rect x={130} y={FY} width={X8 - 226} height={FH} rx={8} fill="none" stroke={PAGE} strokeWidth={6} strokeOpacity={ppnOn * (1 - flagsOn * (1 - addrOn))} /> : null}
      <T x={0} y={FY - 24} size={22} color={THEME.textMuted} mono>63</T>
      <T x={130} y={FY - 24} size={22} color={THEME.textMuted} mono>53</T>
      <T x={X8 - 96 - 6} y={FY - 24} size={22} color={THEME.textMuted} mono anchor="end">10</T>
      {FLAGS.map((f, b) => <T key={f} x={bitX(b) + CELL / 2} y={FY - 24} size={22} color={THEME.textMuted} mono anchor="middle">{b}</T>)}
      <Appear at={t.flags}>
        <rect x={X8} y={FY} width={8 * CELL} height={FH} rx={8} fill="none" stroke={THEME.textPrimary} strokeWidth={5} />
      </Appear>
      <Appear at={t.bits} until={t.both}>
        <T x={0} y={FY + FH + 30} size={28} weight={700}>{zh ? "PTE：page table 的一筆，64 bit" : "PTE: one page table entry, 64 bits"}</T>
      </Appear>
      <Appear at={t.flags} until={at("V 表示", "V means")}>
        <T x={X8 + 4 * CELL} y={FY + FH + 30} size={28} weight={700} anchor="middle">{zh ? "權限" : "permissions"}</T>
      </Appear>
      <Appear at={t.both}>
        <T x={zh ? 445 : 320} y={FY + FH + 34} size={34} weight={700} color={PAGE} anchor="middle">{zh ? "位址" : "the address"}</T>
      </Appear>
      <Appear at={t.perm}>
        <rect x={X8} y={FY} width={8 * CELL} height={FH} rx={8} fill={THEME.textPrimary} fillOpacity={0.12 * permOn} />
        <T x={X8 - 24} y={FY + FH + 34} size={34} weight={700} anchor="end">{zh ? "＋ 權限 →" : "+ permissions →"}</T>
      </Appear>
      {meaning.map((m, b) => m ? (
        <Appear key={b} at={m[1]}>
          <T x={bitX(b) + CELL / 2} y={FY + FH + 26} size={22} weight={700} anchor="middle">{m[0]}</T>
          {b === 4 ? <T x={bitX(b) + CELL / 2} y={FY + FH + 54} size={22} weight={700} anchor="middle">{second}</T> : null}
        </Appear>
      ) : null)}

      {/* three real entries */}
      {entry(0, "0x4000_1c01", "root", 1, 0x01)}
      {entry(1, "0x4000_14c7", "l0", 0, 0xc7)}
      {entry(2, "0x4000_1007", "l0", 1, 0x07)}
      <Appear at={t.zero}>{frame(0, 3, 3, THEME.textPrimary)}</Appear>
      <Appear at={t.next}>{note(0, PAGE, [zh ? "R、W、X 都是 0：下一層的表" : "R, W, X all 0: the next table"])}</Appear>
      <Appear at={t.d}>
        {frame(1, 7, 2, THEME.textPrimary)}
        {note(1, PAGE, [zh ? "資料的 page，A 和 D 都是 1" : "a data page, A and D both 1"])}
      </Appear>
      <Appear at={t.hw}>
        <T x={0} y={rowY(3) + 39} size={28} weight={700}>{zh ? "CVA6：硬體不設 A 和 D" : "CVA6: hardware leaves A and D alone"}</T>
      </Appear>
      <Appear at={t.readA}>{frame(2, 6, 1, THEME.red)}</Appear>
      <Appear at={t.writeD}>{frame(2, 7, 1, THEME.red)}</Appear>
      <Appear at={t.exc}>{note(2, THEME.red, zh ? ["讀（A = 0）或寫（D = 0）：例外"] : ["read with A = 0, or", "write with D = 0: exception"])}</Appear>
      <Appear at={t.sw}>
        <Box x={bitX(5) + 8} y={rowY(3) + 2} w={6 * CELL - 16} h={RH - 10} color={THEME.emerald} strokeWidth={3} />
        <T x={bitX(5) + 3 * CELL} y={rowY(3) + 39} size={28} weight={700} color={THEME.emerald} anchor="middle">{zh ? "軟體的處理程式：設好，再做一次" : "software handler: set the bit, try again"}</T>
      </Appear>
      <Appear at={t.set}>
        <Arrow points={[[bitX(5) + 4, rowY(3) + 39], [bitX(6) + CELL / 2, rowY(3) + 39], [bitX(6) + CELL / 2, rowY(2) + RH + 4]]} color={THEME.emerald} width={4} />
      </Appear>
      <Source>{zh ? "三筆都是 RTL 模擬裡的 PTE（sw/examples/06_sv39）；G、RSW 這裡用不到" : "All three PTEs are from the RTL simulation (sw/examples/06_sv39); G and RSW are not used here"}</Source>
    </Stage>
  );
};
