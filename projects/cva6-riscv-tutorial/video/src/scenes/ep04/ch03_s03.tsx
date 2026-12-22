import React from "react";
import { Appear, Arrow, Box, cueAt, EmptyCell, INSN, InsnCell, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code, Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Verdict } from "../ep02/ch01_s03";
import { Result } from "./ch03_s01";

const LW = 880; // the left panel
const RX = 920;
const RW = 1808 - RX;
const GAP_Y = 300;
const GAP_H = 92;
const gapY = (i: number) => GAP_Y + i * (GAP_H + 12);

/* The cycle axis of the example on the right. */
const N = 12;
const AX = RX + 28;
const CELL = (RW - 56) / N;
const cx = (c: number) => AX + c * CELL;
const TIME_Y = 372;

/** An amber flash: an interrupt. */
export const Flash: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <polygon transform={`translate(${x} ${y}) scale(${scale})`} points="4,-40 -24,6 -2,6 -14,40 24,-10 2,-10 18,-40" fill={THEME.amber} />
);

/** An empty box of the checklist. */
const Missing: React.FC<{ y: number; name: string; sub?: string }> = ({ y, name, sub }) => (
  <g>
    <Box x={24} y={y} w={474} h={GAP_H} color={THEME.amber} dashed fill="none" />
    <rect x={44} y={y + GAP_H / 2 - 18} width={36} height={36} rx={6} fill="none" stroke={THEME.amber} strokeWidth={3} />
    <T x={102} y={y + GAP_H / 2 - (sub ? 17 : 0)} size={32} weight={700}>{name}</T>
    {sub ? <T x={102} y={y + GAP_H / 2 + 21} size={24} color={THEME.textSecondary}>{sub}</T> : null}
  </g>
);

export const Ch03S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    enough: at("就夠了嗎", "Is that enough"),
    no: at("還不行", "Not yet"),
    first: at("第一，", "First,"),
    pmp: at("PMP", "PMP"),
    sv39: at("Sv39", "Sv39"),
    csr: at("控制暫存器", "the control registers"),
    ext: at("還有幾個較新", "a few newer"),
    none: at("都沒有對應的測試", "have no tests in it"),
    rv: at("要靠 riscv-tests", "covers them with riscv-tests"),
    own: at("自己寫的測試", "with its own tests"),
    later: at("和後面介紹的方法", "with the methods"),
    second: at("第二，", "Second,"),
    one: at("一次只檢查一件事", "check one thing at a time"),
    person: at("而且是有人事先", "it is always something a person"),
    same: at("幾件事同時發生", "several things happen"),
    ld: at("ld 剛好 cache miss", "An ld misses"),
    add: at("後面的 add", "the add behind it"),
    irq: at("中斷又在", "right then an interrupt"),
    many: at("這樣的組合太多", "There are too many"),
    hand: at("人寫不完", "to write by hand"),
  };
  const open = t.first - 0.35;
  // The checklist stands in the middle until the second reason needs the right half.
  const aside = 464 * (1 - useAppear(t.second - 0.35));
  const together = useAppear(t.irq + 0.6);
  const gaps = [
    { t: t.pmp, name: "PMP", sub: zh ? "記憶體保護" : "memory protection" },
    { t: t.sv39, name: zh ? "Sv39 的 page table" : "Sv39 page tables", sub: zh ? "虛擬記憶體" : "virtual memory" },
    { t: t.csr, name: zh ? "控制暫存器" : "control registers", sub: "CSR" },
    { t: t.ext, name: "Zicond、Zcb、Zicbom".replace(/、/g, zh ? "、" : ", "), sub: zh ? "較新的指令擴充" : "newer instruction extensions" },
  ];
  const fills = [
    { t: t.rv, lines: ["riscv-tests"] },
    { t: t.own, lines: zh ? ["自己寫的測試"] : ["its own tests"] },
    { t: t.later, lines: zh ? ["後面介紹的方法"] : ["methods", "coming up"] },
  ];
  const singles = [
    { t: t.one, pic: <><InsnCell x={RX + 28} y={92} w={86} h={52} insn="ld" size={28} /><Verdict x={RX + 174} y={118} hit={false} size={26} /></>, text: "cache miss" as React.ReactNode },
    { t: t.one + 0.4, pic: <><InsnCell x={RX + 28 + 286} y={92} w={86} h={52} insn="add" size={28} /></>, text: zh ? <>等 <Code>ld</Code> 的結果</> : <>waits for <Code>ld</Code></> },
    { t: t.one + 0.8, pic: <Flash x={RX + 28 + 572 + 30} y={118} scale={0.7} />, text: zh ? "中斷" : "interrupt" },
  ];

  return (
    <Stage scene={scene}>
      {/* where the last two scenes ended */}
      <Appear at={0} until={open}>
        {[
          { name: "riscv-tests", n: "256", what: zh ? "支程式" : "programs" },
          { name: "riscv-arch-test", n: "354", what: zh ? "份 signature" : "signatures" },
        ].map((c, i) => (
          <g key={c.name}>
            <Box x={i * 924} y={110} w={884} h={230} color={THEME.emerald} strokeWidth={3} />
            <T x={i * 924 + 40} y={172} size={38} weight={700}>{c.name}</T>
            <T x={i * 924 + 40} y={266} size={64} weight={700} mono>
              {c.n}
              <tspan dx={20} fontSize={32} fontFamily={THEME.fontSans} fontWeight={500} fill={THEME.textSecondary}>{c.what}</tspan>
            </T>
            <Result x={i * 924 + 754} y={225} ok size={48} />
          </g>
        ))}
        <Appear at={t.enough}>
          <T x={904} y={470} size={64} weight={700} anchor="middle">{zh ? "這樣就夠了嗎？" : "Is that enough?"}</T>
        </Appear>
        <Appear at={t.no}>
          <T x={904} y={568} size={52} weight={700} color={THEME.amber} anchor="middle">{zh ? "還不行" : "Not yet"}</T>
        </Appear>
      </Appear>

      {/* 1: features without a test */}
      <g transform={`translate(${aside} 0)`}>
      <Appear at={t.first}>
        <Box x={0} y={0} w={LW} h={740} color={THEME.borderGlow} />
        <T x={28} y={42} size={36} weight={700}>
          riscv-arch-test
          <tspan dx={18} fontSize={27} fontWeight={500} fill={THEME.textSecondary}>{zh ? "這個專案用的版本" : "the version this project uses"}</tspan>
        </T>
        <T x={28} y={102} size={28} weight={700} color={THEME.emerald}>{zh ? "有測試" : "Tests for"}</T>
        {[["I", zh ? "整數" : "integer"], ["M", zh ? "乘除" : "mul/div"], ["A", "atomic"], ["C", zh ? "壓縮" : "compressed"], ["B", zh ? "位元操作" : "bit ops"], ["Zifencei", zh ? "指令同步" : "fetch fence"], [zh ? "部分例外" : "some traps", ""]].map(([n, s], i) => {
          const widths = [96, 96, 96, 140, 112, 136, 106];
          const w = widths[i];
          const x = 24 + widths.slice(0, i).reduce((a, b) => a + b + 8, 0);
          return (
            <g key={n}>
              <rect x={x} y={126} width={w} height={82} rx={10} fill={THEME.emerald} fillOpacity={0.12} stroke={THEME.emerald} strokeWidth={2.5} />
              {s ? (
                <>
                  <T x={x + w / 2} y={152} size={i === 5 ? 27 : 32} weight={700} color={THEME.emerald} anchor="middle">{n}</T>
                  <T x={x + w / 2} y={186} size={22} color={THEME.textSecondary} anchor="middle">{s}</T>
                </>
              ) : (
                <Lines x={x + w / 2} y={167} lines={zh ? ["部分", "例外"] : ["some", "traps"]} size={26} weight={700} color={THEME.emerald} />
              )}
            </g>
          );
        })}
      </Appear>
      <Appear at={t.pmp - 0.4}>
        <T x={28} y={264} size={28} weight={700} color={THEME.amber}>
          {zh ? "這些呢？" : "What about these?"}
        </T>
      </Appear>
      {gaps.map((g, i) => (
        <Appear key={g.name} at={g.t}>
          <Missing y={gapY(i)} name={g.name} sub={g.sub} />
        </Appear>
      ))}
      <Appear at={t.none}>
        <T x={zh ? 160 : 290} y={264} size={28} weight={700} color={THEME.amber}>{zh ? "都沒有對應的測試" : "No tests in it"}</T>
      </Appear>
      {fills.map((f, i) => {
        const y = gapY(0) + 20 + i * 134;
        return (
          <Appear key={f.lines[0]} at={f.t}>
            <Arrow points={[[574, y + 49], [516, y + 49]]} color={THEME.cyan} width={4} />
            <Box x={582} y={y} w={274} h={98} color={THEME.cyan} strokeWidth={3} />
            <Lines x={719} y={y + 49} lines={f.lines} size={29} weight={700} />
          </Appear>
        );
      })}
      <Appear at={t.rv - 0.2}>
        <T x={719} y={264} size={28} weight={700} color={THEME.cyan} anchor="middle">{zh ? "靠這些補上" : "Covered by"}</T>
        <line x1={510} x2={510} y1={gapY(0)} y2={gapY(3) + GAP_H} stroke={THEME.cyan} strokeWidth={4} />
      </Appear>

      </g>

      {/* 2: several things at once */}
      <Appear at={t.second}>
        <Box x={RX} y={0} w={RW} h={740} color={THEME.borderGlow} />
        <T x={RX + 28} y={42} size={36} weight={700}>{zh ? "一支測試，一件事" : "One test, one thing"}</T>
      </Appear>
      {singles.map((s, i) => (
        <Appear key={i} at={s.t}>
          <Box x={RX + 14 + i * 290} y={78} w={280} h={128} color={THEME.emerald} fill="none" />
          {s.pic}
          <T x={RX + 28 + i * 290} y={178} size={26} weight={600}>{s.text}</T>
          <Mark x={RX + 14 + i * 290 + 244} y={176} ok scale={0.5} />
        </Appear>
      ))}
      <Appear at={t.person}>
        <T x={RX + RW - 28} y={42} size={28} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "都是有人想到的事" : "somebody thought of each one"}</T>
      </Appear>
      <Appear at={t.same}>
        <T x={RX + 28} y={264} size={36} weight={700} color={THEME.amber}>{zh ? "幾件事同時發生呢？" : "What if they happen together?"}</T>
        <T x={AX} y={316} size={24} color={THEME.textMuted}>{zh ? "時間（週期）→" : "time (cycles) →"}</T>
        {Array.from({ length: N + 1 }, (_, c) => (
          <line key={c} x1={cx(c)} x2={cx(c)} y1={340} y2={620} stroke={THEME.borderSubtle} strokeWidth={2} />
        ))}
      </Appear>
      <Appear at={t.irq + 0.6}>
        <rect x={cx(6)} y={340} width={2 * CELL} height={280} fill={THEME.amber} fillOpacity={0.22 * together} stroke={THEME.amber} strokeWidth={4} rx={6} />
      </Appear>
      <Appear at={t.ld}>
        <InsnCell x={cx(1) + 3} y={352} w={CELL - 6} h={70} insn="ld" size={28} />
        <rect x={cx(2) + 3} y={352} width={8 * CELL - 6} height={70} rx={10} fill={THEME.amber} fillOpacity={0.2} stroke={THEME.amber} strokeWidth={2.5} />
        <T x={cx(4)} y={387} size={28} weight={700} color={THEME.amber} anchor="middle">cache miss</T>
      </Appear>
      <Appear at={t.add}>
        <EmptyCell x={cx(2) + 3} y={446} w={8 * CELL - 6} h={70} />
        <rect x={cx(2) + 24} y={462} width={zh ? 232 : 244} height={38} rx={6} fill={THEME.bgCardSolid} />
        <T x={cx(2) + 24 + (zh ? 116 : 122)} y={481} size={26} weight={700} color={THEME.red} anchor="middle"><Code>add</Code>{zh ? " 等 " : " waits for "}<Code>ld</Code>{zh ? " 的結果" : ""}</T>
        <InsnCell x={cx(10) + 3} y={446} w={CELL * 1.2} h={70} insn="add" size={28} />
      </Appear>
      <Appear at={t.irq}>
        <Flash x={cx(7)} y={570} scale={1.05} />
        <T x={cx(6) - 16} y={570} size={30} weight={700} color={THEME.amber} anchor="end">{zh ? "中斷" : "interrupt"}</T>
      </Appear>
      <Appear at={t.many}>
        <T x={RX + RW / 2} y={680} size={36} weight={700} anchor="middle">
          {zh ? "這樣的組合太多" : "Too many combinations"}
          <Handed at={t.hand}>{zh ? "，人寫不完" : " to write by hand"}</Handed>
        </T>
      </Appear>
    </Stage>
  );
};

/** The end of a sentence, brought in later without moving its beginning. */
const Handed: React.FC<{ at: number; children: string }> = ({ at, children }) => (
  <tspan fill={THEME.amber} fillOpacity={useAppear(at)}>{children}</tspan>
);
