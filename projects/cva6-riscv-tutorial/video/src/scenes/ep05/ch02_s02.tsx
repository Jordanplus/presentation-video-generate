import React from "react";
import { Appear, Box, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Inverter, Nand, Or } from "./ch02_s01";

const FW = 1270; // the folder
const FY = 40;
const FH = 692;
const TX = 28; // the table in it
const TW = FW - 2 * TX;
const COL = [TX, 432, 640, 850, 1056]; // left edges: version, function, area, delay, leakage
const cw = (i: number) => (COL[i + 1] ?? TX + TW) - COL[i];
const mid = (i: number) => COL[i] + cw(i) / 2;
const HY = 126;
const RY = 192;
const RH = 116;
const rowY = (i: number) => RY + i * (RH + 10);
const DY = 584;
const RX = 1330;
const RW = W - RX;

const GOOD = THEME.emerald;
const COST = THEME.amber;

/** More or less than the baseline, and whether that helps. */
const Change: React.FC<{ x: number; y: number; up: boolean; good: boolean; label: string }> = ({ x, y, up, good, label }) => {
  const c = good ? GOOD : COST;
  const d = up ? -1 : 1;
  return (
    <g>
      <path d={`M${x - 62},${y - 18 * d} V${y + 14 * d} M${x - 75},${y + 3 * d} L${x - 62},${y + 18 * d} L${x - 49},${y + 3 * d}`} fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <T x={x - 34} y={y} size={28} weight={700} color={c}>{label}</T>
    </g>
  );
};

/** What it is not: a grey cross, since nothing is wrong. */
const Not: React.FC<{ y: number }> = ({ y }) => (
  <path d={`M${RX + 35},${y - 13} l26,26 m0,-26 l-26,26`} stroke={THEME.textMuted} strokeWidth={6} strokeLinecap="round" />
);

export const Ch02S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    lib: at("叫標準元件庫", "is called a standard cell library"),
    fixed: at("功能和面積是固定", "has a fixed function"),
    tables: at("延遲和耗電事先", "Its delay and power"),
    load: at("依它要推動的負載", "depend on the electrical load"),
    many: at("同一種功能有好幾種", "The same function comes"),
    strong: at("推力大的比較快", "A stronger drive"),
    larger: at("但面積也大", "but larger"),
    vt: at("臨界電壓低", "A lower threshold voltage"),
    easy: at("也就是電晶體比較容易", "meaning transistors"),
    vtFast: at("也比較快", "is also faster"),
    leaks: at("但漏電比較多", "but it leaks more"),
    pdk: at("元件庫來自製程的 PDK", "The library comes with"),
    whole: at("也就是在某個製程上", "everything you need"),
    asap: at("這個專案用的是 ASAP7", "This project uses ASAP7"),
    academic: at("一套學術用的 PDK", "an academic PDK"),
    foundry: at("不是任何一家晶圓廠", "It isn't any foundry's"),
    chip: at("都不能當成真實晶片", "are specs for a real chip"),
  };
  const fixed = useAppear(t.fixed);
  const looked = useAppear(t.tables);
  const many = useAppear(t.many);
  const old = 1 - useAppear(t.many - 0.35);
  const pdk = useAppear(t.pdk);
  /* the first and the last column change when the three versions of one gate come */
  const heads: Array<[number, string, number]> = zh
    ? [[0, "元件", old], [0, "版本", many], [1, "功能", 1], [2, "面積", 1], [3, "延遲", 1], [4, "耗電", old], [4, "漏電", many]]
    : [[0, "Cell", old], [0, "Version", many], [1, "Function", 1], [2, "Area", 1], [3, "Delay", 1], [4, "Power", old], [4, "Leakage", many]];
  const brackets: Array<[number, number, number, string]> = [
    [1, 2, fixed, zh ? "固定" : "fixed"],
    [3, 4, looked * old, zh ? "查表" : "from tables"],
    [3, 3, many, zh ? "查表" : "tables"],
  ];
  const rows = [
    { at: t.many, name: "NAND", sub: zh ? "標準的版本" : "baseline", scale: 0.6 },
    { at: t.many + 0.6, name: zh ? "推力大" : "Stronger drive", sub: zh ? "推得動較大的負載" : "drives a larger load", scale: 0.95 },
    { at: t.many + 1.2, name: zh ? "臨界電壓低" : "Lower threshold voltage", sub: zh ? "電晶體比較容易導通" : "transistors turn on more easily", scale: 0.6, subAt: t.easy },
  ];
  const doc = (x: number, w: number, a: string, b: string) => (
    <g>
      <Box x={x} y={DY} w={w} h={128} color={THEME.textMuted} />
      <path d={`M${x + 28},${DY + 26} H${x + 72} L${x + 90},${DY + 44} V${DY + 102} H${x + 28} Z M${x + 72},${DY + 26} V${DY + 44} H${x + 90} M${x + 40},${DY + 62} H${x + 78} M${x + 40},${DY + 78} H${x + 78}`} fill="none" stroke={THEME.textSecondary} strokeWidth={3} strokeLinejoin="round" />
      <T x={x + 116} y={DY + 46} size={30} weight={700}>{a}</T>
      <T x={x + 116} y={DY + 88} size={24} color={THEME.textSecondary}>{b}</T>
    </g>
  );
  /* one gate and what it drives */
  const drive = (y: number, n: number, bar: number, label: string) => (
    <g>
      <Nand x={RX + 26} y={y} scale={0.62} />
      {Array.from({ length: n }, (_, i) => {
        const ly = y + (i - (n - 1) / 2) * 38;
        return (
          <g key={i}>
            <path d={`M${RX + 98},${y} H${RX + 130} V${ly} H${RX + 158}`} fill="none" stroke={THEME.textSecondary} strokeWidth={3} />
            <Inverter x={RX + 158} y={ly} scale={0.42} />
          </g>
        );
      })}
      <T x={RX + 232} y={y - 26} size={26} weight={700}>{label}</T>
      <rect x={RX + 232} y={y + 2} width={bar} height={24} rx={5} fill={THEME.cyan} fillOpacity={0.6} />
    </g>
  );

  return (
    <Stage scene={scene}>
      {/* the folder the library belongs to */}
      <g opacity={pdk}>
        <path d={`M0,${FY + 12} V${FY - 34} Q0,${FY - 46} 12,${FY - 46} H${zh ? 560 : 700} L${zh ? 600 : 740},${FY} H${FW - 12} Q${FW},${FY} ${FW},${FY + 12} V${FY + FH - 12} Q${FW},${FY + FH} ${FW - 12},${FY + FH} H12 Q0,${FY + FH} 0,${FY + FH - 12} Z`} fill={THEME.cobalt} fillOpacity={0.12} stroke={THEME.cobalt} strokeWidth={3.5} />
      </g>
      <Appear at={t.pdk}>
        <T x={28} y={FY - 16} size={34} weight={700}>PDK</T>
      </Appear>
      <Appear at={t.whole}>
        <T x={116} y={FY - 15} size={26} color={THEME.textSecondary}>{zh ? "在一個製程上做設計要的整包資料" : "everything you need to design for one process"}</T>
      </Appear>

      {/* the library */}
      <T x={TX} y={80} size={34} weight={700}>
        {zh ? "元件清單" : "The list of parts"}
      </T>
      <Appear at={t.lib}>
        <T x={TX + (zh ? 156 : 278)} y={80} size={34} weight={700} color={THEME.cyan}>{zh ? "＝標準元件庫" : "= a standard cell library"}</T>
      </Appear>
      {heads.map(([i, h, on]) => (
        <g key={h} opacity={on}>
          <T x={i ? mid(i) : TX + 20} y={HY} size={28} weight={700} color={THEME.textSecondary} anchor={i ? "middle" : "start"}>{h}</T>
        </g>
      ))}
      {brackets.map(([a, b, on, label]) => {
        const x1 = COL[a] + 14;
        const x2 = COL[b] + cw(b) - 14;
        const cxm = (x1 + x2) / 2;
        const half = zh ? 38 : label.length * 6 + 12;
        return (
          <g key={`${a}${b}`} opacity={on}>
            <path d={`M${x1},${HY + 38} H${cxm - half} M${cxm + half},${HY + 38} H${x2}`} stroke={THEME.cyan} strokeWidth={3} />
            <T x={cxm} y={HY + 38} size={24} weight={700} color={THEME.cyan} anchor="middle">{label}</T>
          </g>
        );
      })}
      <Appear at={-1} until={t.many - 0.35}>
        {(["INVx1", "NAND2xp33", "OAI21xp33"] as const).map((n, i) => {
          const y = rowY(i) + RH / 2;
          return (
            <g key={n}>
              <Box x={TX} y={rowY(i)} w={TW} h={RH} color={THEME.borderGlow} />
              <T x={TX + 20} y={y} size={32} weight={700} mono>{n}</T>
              {i === 0 ? <Inverter x={mid(1) - 30} y={y} scale={0.7} /> : null}
              {i === 1 ? <Nand x={mid(1) - 34} y={y} scale={0.6} /> : null}
              {i === 2 ? (
                <g>
                  <path d={`M${mid(1) - 30},${y - 14} H${mid(1) - 16} V${y - 4} H${mid(1) + 2}`} fill="none" stroke={THEME.textSecondary} strokeWidth={2.5} />
                  <Or x={mid(1) - 80} y={y - 14} scale={0.48} />
                  <Nand x={mid(1) + 2} y={y + 8} scale={0.52} />
                </g>
              ) : null}
              <g opacity={fixed}><T x={mid(2)} y={y} size={28} color={THEME.textSecondary} anchor="middle">{zh ? "一個數字" : "one number"}</T></g>
              <g opacity={looked}>
                {[3, 4].map((c) => Array.from({ length: 12 }, (_, k) => (
                  <rect key={`${c}${k}`} x={mid(c) - 48 + (k % 4) * 24} y={y - 30 + Math.floor(k / 4) * 20} width={24} height={20} fill={THEME.cyan} fillOpacity={0.16} stroke={THEME.cyan} strokeWidth={2} />
                )))}
              </g>
            </g>
          );
        })}
      </Appear>
      {rows.map((r, i) => (
        <Appear key={r.name} at={r.at}>
          <Box x={TX} y={rowY(i)} w={TW} h={RH} color={THEME.borderGlow} />
          <T x={TX + 20} y={rowY(i) + 42} size={zh ? 32 : 28} weight={700}>{r.name}</T>
          <Appear at={r.subAt ?? -1}>
            <T x={TX + 20} y={rowY(i) + 82} size={24} color={THEME.textSecondary}>{r.sub}</T>
          </Appear>
          <Nand x={mid(1) - 57 * r.scale} y={rowY(i) + RH / 2} scale={r.scale} />
          {i === 0 ? [2, 3, 4].map((c) => <T key={c} x={mid(c)} y={rowY(0) + RH / 2} size={28} color={THEME.textMuted} anchor="middle">{zh ? "基準" : "baseline"}</T>) : null}
        </Appear>
      ))}
      <Appear at={t.strong + 0.4}><Change x={mid(3)} y={rowY(1) + RH / 2} up={false} good label={zh ? "較短" : "shorter"} /></Appear>
      <Appear at={t.larger}>
        <Change x={mid(2)} y={rowY(1) + RH / 2} up good={false} label={zh ? "較大" : "larger"} />
        <Change x={mid(4)} y={rowY(1) + RH / 2} up good={false} label={zh ? "較多" : "more"} />
      </Appear>
      <Appear at={t.vtFast}>
        <T x={mid(2)} y={rowY(2) + RH / 2} size={28} color={THEME.textMuted} anchor="middle">{zh ? "一樣" : "the same"}</T>
        <Change x={mid(3)} y={rowY(2) + RH / 2} up={false} good label={zh ? "較短" : "shorter"} />
      </Appear>
      <Appear at={t.leaks}><Change x={mid(4)} y={rowY(2) + RH / 2} up good={false} label={zh ? "較多" : "more"} /></Appear>

      {/* what else is in the folder */}
      <Appear at={t.whole}>
        {doc(TX, 590, zh ? "設計規則" : "Design rules", zh ? "線寬、間距最小可以多少" : "minimum widths and spacings")}
        {doc(TX + 624, 590, zh ? "電晶體模型" : "Transistor models", zh ? "模擬電路用" : "for circuit simulation")}
      </Appear>

      {/* delay depends on the load */}
      <Appear at={t.tables}>
        <Box x={RX} y={FY} w={RW} h={340} color={THEME.borderGlow} />
        <T x={RX + 26} y={FY + 38} size={28} weight={700}>{zh ? "延遲不是一個固定的數" : "Delay is not one number"}</T>
      </Appear>
      <Appear at={t.load}>
        {drive(FY + 122, 1, 80, zh ? "負載小" : "small load")}
        {drive(FY + 248, 4, 200, zh ? "負載大" : "large load")}
        <T x={RX + 232} y={FY + 164} size={24} color={THEME.textSecondary}>{zh ? "延遲短" : "short delay"}</T>
        <T x={RX + 232} y={FY + 290} size={24} color={THEME.textSecondary}>{zh ? "延遲長" : "long delay"}</T>
      </Appear>

      {/* which PDK this is */}
      <Appear at={t.asap}>
        <Box x={RX} y={FY + 364} w={RW} h={328} color={THEME.textPrimary} strokeWidth={4} />
        <T x={RX + 26} y={FY + 412} size={44} weight={700}>ASAP7</T>
        <T x={W - 26} y={FY + 414} size={24} color={THEME.textSecondary} anchor="end">{zh ? "本專案用的 PDK" : "the PDK used here"}</T>
      </Appear>
      <Appear at={t.academic}>
        <Mark x={RX + 48} y={FY + 494} ok scale={0.55} />
        <T x={RX + 88} y={FY + 478} size={28} weight={700}>{zh ? "學術用的 PDK" : "an academic PDK"}</T>
        <T x={RX + 88} y={FY + 514} size={26} color={THEME.textSecondary}>{zh ? "預測 7 奈米製程的特性" : "predicts a 7 nm process"}</T>
      </Appear>
      <Appear at={t.foundry}>
        <Not y={FY + 578} />
        <T x={RX + 88} y={FY + 578} size={28} weight={700}>{zh ? "晶圓廠的製程" : "a foundry's process"}</T>
      </Appear>
      <Appear at={t.chip}>
        <Not y={FY + 646} />
        <T x={RX + 88} y={FY + 646} size={28} weight={700}>{zh ? "真實晶片的規格" : "specs for a real chip"}</T>
      </Appear>
      <Appear at={t.many}>
        <Source>{zh ? "箭頭：和標準的版本相比，ASAP7 元件庫（tt）的 NAND2 元件；長條是示意" : "Arrows: compared with the baseline, NAND2 cells of the ASAP7 library (tt); the bars are a sketch"}</Source>
      </Appear>
    </Stage>
  );
};
