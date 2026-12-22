import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { FIELD_COLOR } from "./ch02_s02";
import { Field, LOW, PAGE } from "./ch04_s02";

/* the lowest bits of an address, one column per bit; the line stands between bit 12 and bit 11 */
const BIT = 62;
const RIGHT = 1500;
const LINE = RIGHT - 12 * BIT;
const LEFT = 330;
const BH = 64;
const R1 = 66;
const R2 = 168;
/* two physical addresses */
const AY = [366, 440];
const AH = 58;
const HALF = 585;
const CARDS = 586;
const CH = 128;
const CW = 584;
const cardX = (i: number) => i * (CW + 28);

export const Ch05S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    limit: at("cache 的每個 way", "each way of the cache"),
    big: at("加大到 64 KiB", "Suppose we wanted a 64 KiB"),
    eight: at("一個 way 就變成 8 KiB", "Each way would become 8 KiB"),
    more: at("index 要多用一個 bit", "the index would need one more bit"),
    page: at("屬於 page 編號", "belongs to the page number"),
    may: at("轉換之後可能會變", "translation may change it"),
    tag: at("tag 只存 index 上面", "the stored tag covers only"),
    not: at("這個 bit 沒有存進去", "this bit is not stored"),
    cmp: at("也就不會被比對", "never compared"),
    two: at("兩個不同的實體位址", "Two different physical addresses"),
    line: at("被當成同一條 line", "be taken for the same line"),
    wrong: at("讀到錯的資料", "read the wrong data"),
    grow: at("增加 way 的數量", "you add ways"),
    s16: at("64 KiB 配 16 個 way", "With 64 KiB and 16 ways"),
    four: at("一個 way 還是 4 KiB", "each way is still 4 KiB"),
    now: at("現在的 32 KiB", "Today's 32 KiB"),
    exact: at("剛好就在上限", "sits exactly at the limit"),
  };
  const card = (i: number, name: string, sum: string, ok: boolean, resultAt: number, result: string) => {
    const c = ok ? THEME.emerald : THEME.red;
    return (
      <g>
        <Box x={cardX(i)} y={CARDS} w={CW} h={CH} color={THEME.textMuted} />
        <T x={cardX(i) + 26} y={CARDS + 38} size={26} weight={600} color={THEME.textSecondary}>{name}</T>
        <T x={cardX(i) + 26} y={CARDS + 88} size={30} weight={700}>{sum}</T>
        <Appear at={resultAt}>
          <Box x={cardX(i)} y={CARDS} w={CW} h={CH} color={c} fill="none" strokeWidth={4} />
          <T x={cardX(i) + CW - 96} y={CARDS + 88} size={32} weight={700} color={c} anchor="end">{result}</T>
          <Mark x={cardX(i) + CW - 48} y={CARDS + 86} ok={ok} scale={0.7} />
        </Appear>
      </g>
    );
  };
  const way = zh ? " way" : " ways";
  // the four remarks on bit 12, one after the other in one line
  const facts: Array<[string, number]> = [
    [zh ? "bit 12：屬於 page 編號" : "bit 12: part of the page number", useAppear(t.page)],
    [zh ? "，轉換後可能會變" : ", may change", useAppear(t.may)],
    [zh ? "，沒有存進 tag" : ", not in the tag", useAppear(t.not)],
    [zh ? "，也就不比對" : ", never compared", useAppear(t.cmp)],
  ];
  const TAGX = 560;
  const B12X = 960;

  return (
    <Stage scene={scene}>
      {/* the line that the translation draws */}
      <T x={LINE - 18} y={16} size={26} weight={700} color={PAGE} anchor="end">{zh ? "轉換後可能會變 ←" : "translation may change these ←"}</T>
      <T x={LINE + 18} y={16} size={26} weight={700} color={LOW}>{zh ? "→ 不變" : "→ never change"}</T>

      {/* the cache of today */}
      <T x={0} y={R1 + BH / 2} size={28} weight={700}>{zh ? "32 KiB，8 way" : "32 KiB, 8 ways"}</T>
      <Field x={LEFT} y={R1} w={LINE - LEFT} h={BH} color={FIELD_COLOR.tag} label={zh ? "tag（bit 12 起）" : "tag (from bit 12)"} />
      <Field x={LINE} y={R1} w={6 * BIT} h={BH} color={FIELD_COLOR.index} label="index 6" />
      <Field x={LINE + 6 * BIT} y={R1} w={6 * BIT} h={BH} color={FIELD_COLOR.offset} label="offset 6" />
      <T x={RIGHT + 28} y={R1 + BH / 2} size={28} weight={700} color={THEME.emerald}>{zh ? "way：4 KiB" : "way: 4 KiB"}</T>

      {/* a larger way */}
      <Appear at={t.big}>
        <T x={0} y={R2 + BH / 2} size={28} weight={700}>{zh ? "64 KiB，8 way" : "64 KiB, 8 ways"}</T>
        <Field x={LINE + 6 * BIT} y={R2} w={6 * BIT} h={BH} color={FIELD_COLOR.offset} label="offset 6" />
      </Appear>
      <Appear at={t.eight}>
        <T x={RIGHT + 28} y={R2 + BH / 2} size={28} weight={700} color={THEME.red}>{zh ? "way：8 KiB" : "way: 8 KiB"}</T>
      </Appear>
      <Appear at={t.more}>
        <Field x={LINE} y={R2} w={6 * BIT} h={BH} color={FIELD_COLOR.index} label={zh ? "index 7（含 bit 12）" : "index 7 (with bit 12)"} />
        <Field x={LINE - BIT} y={R2} w={BIT} h={BH} color={THEME.red} label="12" mono strong />
      </Appear>
      <Appear at={t.tag}>
        <Field x={LEFT} y={R2} w={LINE - BIT - LEFT} h={BH} color={FIELD_COLOR.tag} label={zh ? "tag（bit 13 起）" : "tag (from bit 13)"} />
      </Appear>
      <line x1={LINE} x2={LINE} y1={0} y2={R2 + BH + 6} stroke={THEME.textPrimary} strokeWidth={4} strokeDasharray="10 7" />
      <T x={LEFT} y={R2 + BH + 32} size={26} weight={700} color={THEME.red}>
        {facts.map(([text, o]) => <tspan key={text} fillOpacity={o}>{text}</tspan>)}
      </T>

      {/* a way next to a page */}
      <Appear at={-1} until={t.two}>
        <T x={0} y={366 + 32} size={28} weight={700}>{zh ? "1 個 page" : "one page"}</T>
        <Field x={LEFT} y={366} w={HALF} h={64} color={PAGE} label="4 KiB" />
        <T x={0} y={462 + 32} size={28} weight={700}>{zh ? "1 個 way" : "one way"}</T>
        <Field x={LEFT} y={462} w={HALF} h={64} color={THEME.textSecondary} label="4 KiB" />
      </Appear>
      <Appear at={t.eight} until={t.two}>
        <Field x={LEFT + HALF} y={462} w={HALF} h={64} color={THEME.red} label={zh ? "多出來的 4 KiB" : "4 KiB more"} />
        <T x={LEFT + 2 * HALF + 24} y={462 + 32} size={28} weight={700} color={THEME.red}>{zh ? "比一個 page 大" : "larger than a page"}</T>
      </Appear>

      {/* two addresses taken for one line */}
      <Appear at={t.two + 0.35}>
        <T x={TAGX + 165} y={AY[0] - 34} size={24} weight={600} color={FIELD_COLOR.tag} anchor="middle">{zh ? "tag（bit 13 起）" : "tag (from bit 13)"}</T>
        <T x={B12X + 75} y={AY[0] - 34} size={24} weight={600} color={THEME.red} anchor="middle">bit 12</T>
      </Appear>
      <Appear at={t.two + 0.35}>
        {["0x1_0000_0000", "0x1_0000_1000"].map((a, i) => (
          <g key={a}>
            <T x={0} y={AY[i] + AH / 2} size={26} weight={700}>{zh ? "實體位址" : "physical"}</T>
            <T x={122} y={AY[i] + AH / 2} size={32} weight={700} mono>{a}</T>
            <Arrow points={[[400, AY[i] + AH / 2], [TAGX - 6, AY[i] + AH / 2]]} />
            <Field x={TAGX} y={AY[i]} w={330} h={AH} color={FIELD_COLOR.tag} label="0x8_0000" mono />
            <Field x={B12X} y={AY[i]} w={150} h={AH} color={THEME.red} label={String(i)} mono />
          </g>
        ))}
      </Appear>
      <Appear at={t.two + 0.8}>
        <T x={B12X + 75} y={AY[1] + AH + 28} size={26} weight={700} color={THEME.red} anchor="middle">{zh ? "沒有比對" : "not compared"}</T>
      </Appear>
      <Appear at={t.line}>
        <T x={TAGX + 165} y={AY[1] + AH + 28} size={26} weight={700} color={FIELD_COLOR.tag} anchor="middle">{zh ? "一樣" : "equal"}</T>
        <Arrow points={[[B12X + 156, AY[0] + AH / 2], [1190, AY[0] + AH / 2], [1240, (AY[0] + AY[1] + AH) / 2 - 12]]} color={THEME.textPrimary} width={4} />
        <Arrow points={[[B12X + 156, AY[1] + AH / 2], [1190, AY[1] + AH / 2], [1240, (AY[0] + AY[1] + AH) / 2 + 12]]} color={THEME.textPrimary} width={4} />
        <Box x={1246} y={AY[0] + 8} w={300} h={AY[1] + AH - AY[0] - 16} color={THEME.red} strokeWidth={3} />
        <T x={1396} y={(AY[0] + AY[1] + AH) / 2} size={30} weight={700} anchor="middle">{zh ? "同一條 line" : "the same line"}</T>
      </Appear>
      <Appear at={t.wrong}>
        <Mark x={1590} y={(AY[0] + AY[1] + AH) / 2} ok={false} scale={0.8} />
        <T x={1626} y={(AY[0] + AY[1] + AH) / 2} size={28} weight={700} color={THEME.red}>{zh ? "資料錯了" : "wrong data"}</T>
      </Appear>

      {/* size divided by ways */}
      {card(0, zh ? "現在的 D-cache" : "today's D-cache", `32 KiB ÷ 8${way}`, true, t.limit, "= 4 KiB")}
      <Appear at={t.big}>{card(1, zh ? "加大，way 數不變" : "larger, same ways", `64 KiB ÷ 8${way}`, false, t.eight, "= 8 KiB")}</Appear>
      <Appear at={t.grow}>{card(2, zh ? "加大，way 數也增加" : "larger, more ways", zh ? "way 數加倍" : "twice the ways", true, 1e9, "")}</Appear>
      <Appear at={t.s16}>{card(2, zh ? "加大，way 數也增加" : "larger, more ways", `64 KiB ÷ 16${way}`, true, t.four, "= 4 KiB")}</Appear>
      <Appear at={t.now}>
        <Box x={cardX(0)} y={CARDS} w={CW} h={CH} color={THEME.textPrimary} fill="none" strokeWidth={6} />
      </Appear>
      <Appear at={t.exact}>
        <T x={cardX(0) + CW - 24} y={CARDS + 38} size={26} weight={700} color={THEME.emerald} anchor="end">{zh ? "剛好在上限" : "exactly at the limit"}</T>
      </Appear>
      <Source>{zh ? "兩個實體位址僅為示意。只有 32 KiB、8 way 這一組經過驗證" : "The two physical addresses are examples. Only 32 KiB with 8 ways has been verified"}</Source>
    </Stage>
  );
};
