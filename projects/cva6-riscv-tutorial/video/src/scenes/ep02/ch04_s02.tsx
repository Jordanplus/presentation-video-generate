import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "../ep01/ch06_s01";

/** Colours of the parts of an address: the page number is translated, the lowest 12 bits are not. */
export const PAGE = "#60A5FA";
export const LOW = "#2DD4BF";

/** One field of an address or of a page table entry. */
export const Field: React.FC<{ x: number; y: number; w: number; h: number; color: string; label: string; size?: number; mono?: boolean; strong?: boolean }> = ({
  x, y, w, h, color, label, size = 28, mono = false, strong = false,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={8} fill={color} fillOpacity={strong ? 0.36 : 0.18} stroke={color} strokeWidth={strong ? 5 : 2.5} />
    <T x={x + w / 2} y={y + h / 2} size={size} weight={700} mono={mono} anchor="middle">{label}</T>
  </g>
);

const BIT = 30;
const RIGHT = 1800;
const VX = RIGHT - 39 * BIT;
const PX = RIGHT - 56 * BIT;
const OX = RIGHT - 12 * BIT;
const VY = 40;
const PY = 176;
const BH = 62;

/* the lower half: pages, then one table, then the tree */
const PG = 200;
const pageX = (i: number) => 200 + i * PG;
const PGH = 100;
const P1 = 340;
const P2 = 590;
const DOT = 128;
const MAPPED: Array<[number, number]> = [[0, 5], [1, 2], [2, 7], [4, 3], [6, 0]];

const TW = 190;
const TX = [620, 890, 1160];
const TH = 118;
const ty = (i: number) => 356 + i * 130;

export const Ch04S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    page: at("所以用 4 KiB 當單位", "so it works in units"),
    low: at("位址最低的 12 個 bit", "The lowest 12 bits"),
    keep: at("轉換前後不變", "translation leaves them alone"),
    change: at("要換掉的", "Only the page number"),
    table: at("這份對照表就叫", "is called a page table"),
    sv39: at("CVA6 支援的格式", "CVA6 supports the Sv39"),
    b39: at("虛擬位址有 39 個 bit", "39-bit virtual addresses"),
    b27: at("編號有 27 個 bit", "which leaves a 27-bit"),
    flat: at("如果做成一張大表", "At 8 bytes per entry"),
    gib: at("一張就要 1 GiB", "would take a full gigabyte"),
    split: at("切成三段", "three fields of 9 bits"),
    three: at("分三層查", "in three levels"),
    n512: at("只有 512 筆", "just 512 entries"),
    fits: at("剛好一個 page", "fills exactly one page"),
    unused: at("沒用到的範圍", "for ranges nobody uses"),
    none: at("就不用建", "do not need to exist"),
  };
  const gone = 1 - useAppear(t.none);
  const treeAt = t.split + 0.35;

  /** A small table of the tree; its rows are only hinted at. */
  const small = (col: number, row: number, used: boolean) => {
    const x = TX[col];
    const y = ty(row);
    return (
      <g key={`${col}-${row}`}>
        <rect x={x} y={y} width={TW} height={TH} rx={8} fill="none" stroke={THEME.textMuted} strokeWidth={2} strokeDasharray="6 7" opacity={used ? 0 : 1 - gone} />
        <g opacity={used ? 1 : gone}>
          <rect x={x} y={y} width={TW} height={TH} rx={8} fill={THEME.bgCardSolid} stroke={PAGE} strokeWidth={2.5} />
          {[1, 2, 3].map((i) => <line key={i} x1={x} x2={x + TW} y1={y + (i * TH) / 4} y2={y + (i * TH) / 4} stroke={PAGE} strokeOpacity={0.5} strokeWidth={1.5} />)}
        </g>
      </g>
    );
  };
  const link = (col: number, from: [number, number], to: number, used: boolean) => (
    <g opacity={used ? 1 : gone}>
      <Arrow points={[[TX[col] + TW, ty(from[0]) + (from[1] + 0.5) * (TH / 4)], [TX[col + 1] - 4, ty(to) + 15]]} color={used ? THEME.textPrimary : THEME.textMuted} />
    </g>
  );

  return (
    <Stage scene={scene}>
      {/* the address before and after */}
      <T x={VX - 24} y={VY + BH / 2} size={30} weight={700} anchor="end">{zh ? "虛擬位址" : "Virtual address"}</T>
      <Appear at={-1} until={t.low}>
        <Field x={VX} y={VY} w={RIGHT - VX} h={BH} color={THEME.textMuted} label={zh ? "指向 1 個 byte" : "points to one byte"} size={26} />
      </Appear>
      <Appear at={t.low}>
        <Field x={OX} y={VY} w={RIGHT - OX} h={BH} color={LOW} label={zh ? "page 裡的位置" : "position in the page"} size={26} />
        <T x={(OX + RIGHT) / 2} y={VY - 22} size={24} weight={600} color={LOW} anchor="middle">12 bit{zh ? "" : "s"}</T>
      </Appear>
      <Appear at={t.low} until={t.split}>
        <Field x={VX} y={VY} w={OX - VX} h={BH} color={PAGE} label={zh ? "page 編號" : "page number"} />
      </Appear>
      <Appear at={t.keep}>
        <Arrow points={[[(OX + RIGHT) / 2, VY + BH + 4], [(OX + RIGHT) / 2, PY - 4]]} color={LOW} width={5} />
        <T x={(OX + RIGHT) / 2 + 22} y={(VY + BH + PY) / 2} size={26} weight={700} color={LOW}>{zh ? "不變" : "unchanged"}</T>
        <Field x={OX} y={PY} w={RIGHT - OX} h={BH} color={LOW} label={zh ? "page 裡的位置" : "position in the page"} size={26} />
      </Appear>
      <Appear at={t.change}>
        <Arrow points={[[1025, VY + BH + 4], [1025, PY - 4]]} color={PAGE} width={5} />
        <T x={PX} y={PY - 24} size={30} weight={700}>{zh ? "實體位址" : "Physical address"}</T>
      </Appear>
      <Appear at={t.change} until={t.table - 0.35}>
        <T x={1048} y={(VY + BH + PY) / 2} size={26} weight={700} color={PAGE}>{zh ? "換掉" : "changes"}</T>
      </Appear>
      <Appear at={t.table}>
        <T x={1048} y={(VY + BH + PY) / 2} size={26} weight={700} color={PAGE}>{zh ? "查 page table 換掉" : "looked up in the page table"}</T>
      </Appear>
      <Appear at={t.change} until={t.sv39 - 0.35}>
        <Field x={PX} y={PY} w={OX - PX} h={BH} color={PAGE} label={zh ? "另一個 page 編號" : "another page number"} />
      </Appear>
      <Appear at={t.sv39}>
        <Field x={PX} y={PY} w={OX - PX} h={BH} color={PAGE} label={zh ? "page 編號（44 bit）" : "page number (44 bits)"} />
        <T x={VX} y={VY - 22} size={26} weight={700}>Sv39</T>
      </Appear>
      <Appear at={t.b39}>
        <T x={VX + 76} y={VY - 22} size={24} weight={600} color={THEME.textSecondary}>{zh ? "共 39 bit" : "39 bits in all"}</T>
      </Appear>
      <Appear at={t.b27}>
        <T x={1130} y={VY - 22} size={24} weight={600} color={PAGE} anchor="middle">39 − 12 = 27 bit{zh ? "" : "s"}</T>
      </Appear>
      <Appear at={treeAt}>
        {[2, 1, 0].map((n, i) => (
          <g key={n}>
            <Field x={VX + i * 9 * BIT} y={VY} w={9 * BIT} h={BH} color={PAGE} label="" />
            <T x={VX + i * 9 * BIT + 24} y={VY + BH / 2} size={28} weight={700} mono>{`VPN[${n}]`}</T>
            <T x={VX + (i + 1) * 9 * BIT - 24} y={VY + BH / 2} size={24} weight={600} color={PAGE} anchor="end">{zh ? "9 bit" : "9 bits"}</T>
          </g>
        ))}
      </Appear>

      {/* pages */}
      <Appear at={-1} until={t.flat}>
        <T x={0} y={P1 + PGH / 2} size={28} weight={700}>{zh ? "虛擬位址" : "Virtual"}</T>
        <T x={0} y={P2 + PGH / 2} size={28} weight={700}>{zh ? "實體記憶體" : "Physical"}</T>
      </Appear>
      <Appear at={-1} until={t.page}>
        {[P1, P2].map((y) => (
          <g key={y}>
            <rect x={pageX(0)} y={y} width={8 * PG} height={PGH} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2.5} />
            {Array.from({ length: 159 }, (_, i) => <line key={i} x1={pageX(0) + (i + 1) * 10} x2={pageX(0) + (i + 1) * 10} y1={y} y2={y + PGH} stroke={THEME.textMuted} strokeOpacity={0.6} strokeWidth={1.5} />)}
          </g>
        ))}
        {Array.from({ length: 80 }, (_, i) => <line key={i} x1={pageX(0) + i * 20 + 5} x2={pageX(0) + ((i * 37) % 80) * 20 + 5} y1={P1 + PGH} y2={P2} stroke={THEME.textMuted} strokeOpacity={0.35} strokeWidth={1.5} />)}
        <rect x={730} y={489} width={540} height={54} rx={10} fill={THEME.bgDeep} stroke={THEME.amber} strokeWidth={2.5} />
        <T x={1000} y={516} size={28} weight={700} color={THEME.amber} anchor="middle">{zh ? "每個 byte 一筆：太多了" : "one entry per byte: far too many"}</T>
      </Appear>
      <Appear at={t.page + 0.2} until={t.flat}>
        {[P1, P2].map((y) => Array.from({ length: 8 }, (_, i) => (
          <g key={`${y}-${i}`}>
            <rect x={pageX(i) + 5} y={y} width={PG - 10} height={PGH} rx={8} fill={PAGE} fillOpacity={0.15} stroke={PAGE} strokeWidth={2.5} />
            <T x={pageX(i) + PG / 2} y={y + 28} size={24} weight={600} color={THEME.textSecondary} anchor="middle">page {i}</T>
          </g>
        )))}
        {MAPPED.map(([v, p]) => (
          <Arrow key={v} points={[[pageX(v) + PG / 2, P1 + PGH + 4], [pageX(p) + PG / 2, P2 - 4]]} color={v === 1 ? THEME.textPrimary : THEME.textMuted} width={v === 1 ? 5 : 3} />
        ))}
        <T x={pageX(0)} y={P1 - 32} size={28} weight={700} color={PAGE}>{zh ? "1 個 page = 4 KiB = 4096 byte" : "1 page = 4 KiB = 4096 bytes"}</T>
      </Appear>
      <Appear at={t.low + 0.35} until={t.flat}>
        {([[1, P1], [2, P2]] as const).map(([i, y]) => (
          <g key={y}>
            <line x1={pageX(i) + 7} x2={pageX(i) + DOT} y1={y + 68} y2={y + 68} stroke={LOW} strokeWidth={5} />
            <circle cx={pageX(i) + DOT} cy={y + 68} r={11} fill={LOW} />
          </g>
        ))}
      </Appear>

      {/* one flat table */}
      <Appear at={t.flat + 0.35} until={t.split}>
        <Box x={620} y={286} w={300} h={436} color={THEME.amber} strokeWidth={3} />
        {["0", "1", "2", "3", "4", "⋮", "2²⁷ − 1"].map((l, i) => (
          <g key={l}>
            {i ? <line x1={620} x2={920} y1={286 + (i * 436) / 7} y2={286 + (i * 436) / 7} stroke={THEME.amber} strokeOpacity={0.5} strokeWidth={2} /> : null}
            <T x={596} y={286 + ((i + 0.5) * 436) / 7} size={26} weight={600} color={THEME.textSecondary} anchor="end">{l}</T>
            <T x={770} y={286 + ((i + 0.5) * 436) / 7} size={26} weight={600} anchor="middle">{l === "⋮" ? "⋮" : zh ? "8 byte" : "8 bytes"}</T>
          </g>
        ))}
        <T x={980} y={440} size={36} weight={700}>{zh ? "只用一張大表" : "One flat table"}</T>
        <T x={980} y={500} size={32} weight={600}>{zh ? "2²⁷ 筆 × 8 byte" : "2²⁷ entries × 8 bytes"}</T>
      </Appear>
      <Appear at={t.gib} until={t.split}>
        <T x={980} y={570} size={48} weight={700} color={THEME.amber}>= 1 GiB</T>
      </Appear>

      {/* three levels */}
      <Appear at={treeAt}>
        {[2, 1, 0].map((n, i) => (
          <g key={n}>
            <T x={TX[i] + TW / 2} y={(i ? ty(0) : ty(1)) - 62} size={24} weight={700} anchor="middle">{(zh ? ["第一層", "第二層", "第三層"] : ["1st level", "2nd level", "3rd level"])[i]}</T>
            <T x={TX[i] + TW / 2} y={(i ? ty(0) : ty(1)) - 28} size={24} weight={700} color={PAGE} mono anchor="middle">{`VPN[${n}]`}</T>
          </g>
        ))}
        {small(0, 1, true)}
        {[0, 1, 2].map((r) => small(1, r, r === 0))}
        {[0, 1, 2].map((r) => small(2, r, r === 0))}
        {link(0, [1, 0], 0, true)}
        {link(0, [1, 2], 1, false)}
        {link(0, [1, 3], 2, false)}
        {[0, 1, 2].map((r) => <g key={r}>{link(1, [r, 0], r, r === 0)}</g>)}
        <Arrow points={[[TX[2] + TW, ty(0) + 15], [1476, ty(0) + 15]]} color={THEME.textPrimary} />
        <Box x={1480} y={ty(0) - 8} w={320} h={TH + 16} color={LOW} strokeWidth={3} />
        <T x={1640} y={ty(0) + TH / 2} size={28} weight={700} color={LOW} anchor="middle">{zh ? "資料的 page" : "page with the data"}</T>
      </Appear>
      <Appear at={t.three}>
        <T x={0} y={ty(0) - 20} size={36} weight={700}>{zh ? "分三層查" : "Three levels"}</T>
        <T x={0} y={ty(0) + 32} size={24} color={THEME.textSecondary}>{zh ? "VPN：虛擬位址的 page 編號" : "VPN: virtual page number"}</T>
      </Appear>
      <Appear at={t.n512}>
        <T x={0} y={ty(1) + 86} size={28} weight={700}>{zh ? "每張小表：512 筆 × 8 byte" : "each table: 512 entries × 8 bytes"}</T>
      </Appear>
      <Appear at={t.fits}>
        <T x={0} y={ty(1) + 132} size={28} weight={700} color={PAGE}>{zh ? "= 4 KiB，剛好一個 page" : "= 4 KiB, exactly one page"}</T>
      </Appear>
      <Appear at={t.unused}>
        <Lines x={1480} y={ty(1) + TH + 8} lines={zh ? ["沒用到的範圍：", "下一層的表不用建"] : ["ranges nobody uses:", "no lower tables needed"]} size={28} anchor="start" />
      </Appear>
      <Appear at={-1} until={t.flat}>
        <Source>{zh ? "哪個 page 對應到哪裡：僅為示意" : "Which page goes where is only an example"}</Source>
      </Appear>
      <Appear at={t.flat + 0.35}>
        <Source>{zh ? "格式：RISC-V 規格的 Sv39" : "Format: Sv39 of the RISC-V specification"}</Source>
      </Appear>
    </Stage>
  );
};
