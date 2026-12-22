import React from "react";
import { Appear, Arrow, Box, cueAt, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { HIT, Verdict } from "./ch01_s03";
import { LineCells } from "./ch02_s01";

/* The address, cut into tag, index and offset; not to scale. */
const FY = 104;
const FH = 74;
const FIELDS = {
  tag: { x: 0, w: 760, bits: 44, value: "0x100001", range: ["55", "12"] },
  index: { x: 776, w: 420, bits: 6, value: "1", range: ["11", "6"] },
  offset: { x: 1212, w: 596, bits: 6, value: "0", range: ["5", "0"] },
} as const;
type Field = keyof typeof FIELDS;
export const FIELD_COLOR: Record<Field, string> = { tag: "#A78BFA", index: THEME.emerald, offset: THEME.textSecondary };

/* The D-cache, one line per set for now. */
const LX = 1212;
const CW = 62;
const TX = 780;
const TW = 200;
const DX = TX + TW + 12;
const HY = 336;
const RY = 366;
const RH = 58;
const rowY = (i: number) => RY + i * (RH + 10);
const ROWS = ["set 0", "set 1", "set 2", "set 3", "…", "set 63"];
const END = DX + 8 * CW;
const EQ = 380;

export const Ch02S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    where: at("要放在哪裡", "does a new line go"),
    any: at("如果哪裡都能放", "If it could go anywhere"),
    every: at("就得把每一格都比一遍", "checking every slot"),
    sets: at("分成 64 組", "into 64 groups"),
    decide: at("由位址決定放哪一組", "the address decides"),
    cut: at("位址切成三段", "The address is cut"),
    offset: at("最低的 6 個 bit", "The lowest 6 bits"),
    byte: at("指出 64 byte 裡", "which picks the byte within"),
    index: at("往上 6 個 bit", "The next 6 bits"),
    which: at("指出是哪一個 set", "index, which picks the set"),
    tag: at("剩下的高位", "The remaining upper bits"),
    store: at("跟資料一起存進 cache", "the tag is stored next"),
    select: at("先用 index 選出", "the index selects a set"),
    compare: at("再比對存著的 tag", "then the stored tag is compared"),
    hit: at("一樣才是 hit", "Only if they match"),
  };
  const picked = useAppear(t.which);
  const meaning: Record<Field, string> = zh
    ? { tag: "確認是不是這條 line", index: "哪一個 set", offset: "line 裡的哪一個 byte" }
    : { tag: "is it really this line?", index: "which set", offset: "which byte in the line" };
  const Fld: React.FC<{ f: Field }> = ({ f }) => {
    const { x, w, bits, value, range } = FIELDS[f];
    const c = FIELD_COLOR[f];
    return (
      <g>
        <rect x={x} y={FY} width={w} height={FH} rx={10} fill={c} fillOpacity={0.18} stroke={c} strokeWidth={3} />
        <T x={x + 22} y={FY + FH / 2} size={34} weight={700} color={c}>{f}</T>
        <T x={x + w / 2 + (f === "tag" ? 20 : 30)} y={FY + FH / 2} size={36} weight={700} mono anchor="middle">{value}</T>
        <T x={x + w - 22} y={FY + FH / 2} size={26} color={THEME.textSecondary} anchor="end">{`${bits} bit${zh ? "" : "s"}`}</T>
        <T x={x + 4} y={FY + FH + 22} size={22} mono color={THEME.textMuted}>{range[0]}</T>
        <T x={x + w - 4} y={FY + FH + 22} size={22} mono color={THEME.textMuted} anchor="end">{range[1]}</T>
      </g>
    );
  };
  const mean = (f: Field, when: number) => (
    <Appear at={when}>
      <T x={FIELDS[f].x + FIELDS[f].w / 2} y={FY + FH + 26} size={28} weight={600} color={FIELD_COLOR[f]} anchor="middle">{meaning[f]}</T>
    </Appear>
  );
  const mid1 = rowY(1) + RH / 2;

  return (
    <Stage scene={scene}>
      {/* the second line of the array */}
      <LineCells x={LX + 50} y={10} cw={CW} h={56} first={9} size={26} />
      <Appear at={t.where} until={t.sets}>
        <T x={LX + 20} y={38} size={48} weight={700} anchor="middle">?</T>
      </Appear>
      <Appear at={t.decide}>
        <T x={0} y={38} size={32} weight={700}>
          {zh ? "第 9 個數字的位址　" : "address of number 9   "}
          <tspan fontFamily={THEME.fontMono}>0x1_0000_1040</tspan>
        </T>
      </Appear>
      <Appear at={t.decide} until={t.cut}>
        <Box x={0} y={FY} w={1808} h={FH} color={THEME.textMuted} />
        <T x={904} y={FY + FH / 2} size={36} weight={700} mono anchor="middle">0x1_0000_1040</T>
        <T x={4} y={FY + FH + 22} size={22} mono color={THEME.textMuted}>55</T>
        <T x={1804} y={FY + FH + 22} size={22} mono color={THEME.textMuted} anchor="end">0</T>
      </Appear>
      <Appear at={t.cut + 0.35}>
        {(Object.keys(FIELDS) as Field[]).map((f) => (
          <rect key={f} x={FIELDS[f].x} y={FY} width={FIELDS[f].w} height={FH} rx={10} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2} />
        ))}
      </Appear>
      <Appear at={t.offset}><Fld f="offset" /></Appear>
      {mean("offset", t.byte)}
      <Appear at={t.byte}>
        <Arrow points={[[LX + 81, FY - 2], [LX + 81, 70]]} color={FIELD_COLOR.offset} width={4} />
      </Appear>
      <Appear at={t.index}><Fld f="index" /></Appear>
      {mean("index", t.which)}
      <Appear at={t.tag}><Fld f="tag" /></Appear>
      {mean("tag", t.compare)}

      {/* the cache */}
      <T x={TX} y={HY - 38} size={32} weight={700}>D-cache</T>
      <Appear at={t.store}>
        <T x={TX + TW / 2} y={HY + 8} size={24} color={THEME.textMuted} anchor="middle">tag</T>
      </Appear>
      <T x={DX + 4 * CW} y={HY + 8} size={24} color={THEME.textMuted} anchor="middle">{zh ? "資料，64 byte" : "data, 64 bytes"}</T>
      {ROWS.map((s, i) =>
        s === "…" ? (
          <T key={s} x={DX + 4 * CW} y={rowY(i) + RH / 2 - 6} size={36} weight={700} color={THEME.textMuted} anchor="middle">…</T>
        ) : (
          <g key={s}>
            <rect x={TX} y={rowY(i)} width={TW} height={RH} rx={6} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2} />
            <rect x={DX} y={rowY(i)} width={8 * CW} height={RH} rx={6} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2} />
          </g>
        ),
      )}
      <Appear at={t.any} until={t.sets}>
        {ROWS.map((s, i) => (s === "…" ? null : <Arrow key={s} points={[[END + 90, rowY(2) + RH / 2], [END + 8, rowY(i) + RH / 2]]} width={3} dashed />))}
        <T x={END + 108} y={rowY(2) + RH / 2} size={30} weight={700}>{zh ? "都可以放" : "anywhere"}</T>
      </Appear>
      {ROWS.map((s, i) =>
        s === "…" ? null : (
          <Appear key={s} at={t.every + i * 0.22} until={t.sets}>
            <T x={TX - 24} y={rowY(i) + RH / 2} size={34} weight={700} anchor="end">=?</T>
          </Appear>
        ),
      )}
      <Appear at={t.every + 1} until={t.sets}>
        <T x={TX - 110} y={rowY(2) + RH / 2} size={30} weight={700} anchor="end">{zh ? "每一格都要比" : "check every slot"}</T>
      </Appear>
      <Appear at={t.sets + 0.35}>
        {ROWS.map((s, i) => (
          <T key={s} x={END + 26} y={rowY(i) + RH / 2 - (s === "…" ? 6 : 0)} size={28} weight={700} mono={s !== "…"} color={THEME.textSecondary}>{s}</T>
        ))}
        <T x={TX + 150} y={HY - 38} size={28} weight={600} color={THEME.textSecondary}>{zh ? "64 個 set" : "64 sets"}</T>
      </Appear>

      {/* the index picks the row */}
      <Appear at={t.which}>
        <Arrow points={[[986, 224], [986, 262], [END + 220, 262], [END + 220, mid1], [END + 148, mid1]]} color={FIELD_COLOR.index} width={5} />
        <rect x={TX - 7} y={rowY(1) - 7} width={END - TX + 146} height={RH + 14} rx={10} fill="none" stroke={FIELD_COLOR.index} strokeWidth={4} opacity={picked} />
      </Appear>
      {/* the line and its tag, stored side by side */}
      <Appear at={t.store}>
        <LineCells x={DX} y={rowY(1)} cw={CW} h={RH} first={9} size={26} color={() => HIT} />
        <rect x={TX} y={rowY(1)} width={TW} height={RH} rx={6} fill={FIELD_COLOR.tag} fillOpacity={0.22} stroke={FIELD_COLOR.tag} strokeWidth={3} />
        <T x={TX + TW / 2} y={mid1} size={30} weight={700} mono anchor="middle">0x100001</T>
      </Appear>
      <Appear at={t.select}>
        <rect x={END + 10} y={rowY(1) - 1} width={122} height={RH + 2} rx={8} fill={FIELD_COLOR.index} fillOpacity={0.24} stroke={FIELD_COLOR.index} strokeWidth={3} />
      </Appear>

      {/* the comparator */}
      <Appear at={t.compare}>
        <Arrow points={[[EQ, 224], [EQ, mid1 - 38]]} color={FIELD_COLOR.tag} width={5} />
        <Arrow points={[[TX - 12, mid1], [EQ + 40, mid1]]} color={FIELD_COLOR.tag} width={5} />
        <circle cx={EQ} cy={mid1} r={34} fill={THEME.bgCardSolid} stroke={THEME.textPrimary} strokeWidth={4} />
        <T x={EQ} y={mid1} size={44} weight={700} anchor="middle">=</T>
      </Appear>
      <Appear at={t.hit}>
        <Arrow points={[[EQ, mid1 + 40], [EQ, rowY(3) - 14]]} color={HIT} width={5} />
        <Verdict x={EQ} y={rowY(3) + 26} hit size={44} />
      </Appear>
    </Stage>
  );
};
