import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";

/* The two sides that must agree: the RTL in cyan, the reference in white, as in ch03_s01. */
const RTL = THEME.cyan;
const SPEC = THEME.textPrimary;

const A = 52;
const B = 176;
const BH = 88;
const BX = 330;
const BW = 390;
const EX = 880;
const EY = (A + B) / 2;
const TX = 1110;
const W_PAIR = 698;

/* The property, formal/pmp/fv_pmp.sv lines 145 to 147, without the common indentation. */
const CODE = [
  "data_ok : assert (lsu_ex_out.valid == !data_allow &&",
  "                  (data_allow || (lsu_ex_out.cause == lsu_cause &&",
  "                                  lsu_ex_out.tval == CVA6Cfg.XLEN'(lsu_vaddr_i))));",
];
const CY = 250;
const CH = 206;
const SIZE = 22;
const CHAR = SIZE * 0.6021;
const lineY = (i: number) => CY + 110 + i * 35;

const DY = 484;
const DH = 104;
const NY = 614;
const NH = 112;

/* Properties per block; the table in docs/ip/zh/verification-report.md, section 4.8. */
const BLOCKS = [4, 5, 3, 5, 1, 1, 2, 1, 2, 1, 1, 1];

export const Ch06S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const say = at("叫做 property", "That statement is called");
  const theirs = at("不看 CVA6", "without looking at CVA6");
  const spec = at("照著規格另外寫", "a second version of the PMP check");
  const agree = at("兩邊完全一致", "the two to agree");
  const deny = at("CVA6 擋下", "CVA6 denies");
  const denySpec = at("規格也必須說不允許", "the specification must deny");
  const allow = at("CVA6 放行", "CVA6 allows");
  const allowSpec = at("規格也必須允許", "the specification must allow");
  const provedIt = at("工具證明了", "The tool proved this");
  const any = at("不管是哪個位址", "for any address");
  const holds = at("配上暫存器存得進去", "any settings the registers");
  const dec = at("decoder 也一樣", "The decoder gets");
  const n = at("43 億", "4.3 billion");
  const legal = at("每一種是合法", "the choice between legal");
  const blocks = at("12 個區塊", "across 12 blocks");
  const props = at("27 個", "27 properties");
  const all = Math.min(blocks, props);
  const free = useAppear(any);
  // The upper part stands lower until the decoder needs the space below it.
  const down = 120 * (1 - useAppear(dec - 0.35));
  const own = useAppear(theirs);

  const mark = (from: number, len: number, color: string, label: string) => (
    <>
      <rect x={24 + from * CHAR - 3} y={lineY(0) - 17} width={len * CHAR + 6} height={34} rx={4} fill={color} fillOpacity={0.28} stroke={color} strokeWidth={2.5} />
      <T x={24 + (from + len / 2) * CHAR} y={lineY(0) - 36} size={24} weight={700} color={color} anchor="middle">{label}</T>
    </>
  );
  const side = (y: number, color: string, a: string, b: string, subOn = 1) => (
    <>
      <Box x={BX} y={y - BH / 2} w={BW} h={BH} color={color} strokeWidth={3} />
      <T x={BX + BW / 2} y={y - 18} size={30} weight={700} color={color} anchor="middle">{a}</T>
      <g opacity={subOn}><T x={BX + BW / 2} y={y + 20} size={24} weight={600} color={THEME.textSecondary} anchor="middle">{b}</T></g>
    </>
  );
  const pair = (y: number, a: string, b: string, ta: number, tb: number) => (
    <>
      <Appear at={ta}>
        <T x={TX + 30} y={y} size={30} weight={700} color={RTL}>{a}</T>
      </Appear>
      <Appear at={tb}>
        <T x={TX + 280} y={y} size={34} weight={700} anchor="middle">=</T>
        <T x={TX + 320} y={y} size={30} weight={700} color={SPEC}>{b}</T>
      </Appear>
      <Appear at={provedIt}><Mark x={TX + 640} y={y} ok scale={0.55} /></Appear>
    </>
  );

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
      {/* two answers to the same input */}
      <Box x={0} y={EY - 66} w={230} h={132} color={free > 0 ? THEME.textPrimary : THEME.textMuted} strokeWidth={free > 0 ? 5 : 3} />
      <Lines x={115} y={EY} lines={zh ? ["任意位址", "任意設定"] : ["any address", "any settings"]} size={30} weight={700} />
      <Arrow points={[[234, EY], [282, EY], [282, A], [BX - 6, A]]} color={THEME.textPrimary} width={4} />
      {side(A, RTL, zh ? "CVA6 的 PMP 電路" : "CVA6's PMP circuit", "RTL")}
      {theirs < spec ? (
        <Appear at={theirs} until={spec}>
          <Box x={BX} y={B - BH / 2} w={BW} h={BH} color={SPEC} dashed strokeWidth={3} />
          <T x={BX + BW / 2} y={B} size={26} weight={600} color={SPEC} anchor="middle">{zh ? "不看 CVA6 的程式碼" : "not from CVA6's code"}</T>
        </Appear>
      ) : null}
      <Appear at={spec}>
        <Arrow points={[[282, EY], [282, B], [BX - 6, B]]} color={THEME.textPrimary} width={4} />
        {side(B, SPEC, zh ? "照規格另外寫的判斷" : "written from the spec", zh ? "不看 CVA6 的程式碼" : "not from CVA6's code", own)}
      </Appear>
      <Appear at={agree}>
        <Arrow points={[[BX + BW + 6, A], [EX, A], [EX, EY - 35]]} color={RTL} width={4} />
        <Arrow points={[[BX + BW + 6, B], [EX, B], [EX, EY + 35]]} color={SPEC} width={4} />
        <circle cx={EX} cy={EY} r={32} fill={THEME.bgDeep} stroke={THEME.textPrimary} strokeWidth={4} />
        <T x={EX} y={EY} size={40} weight={700} anchor="middle">=</T>
        <Arrow points={[[EX + 38, EY], [TX - 8, EY]]} color={THEME.textPrimary} width={4} />
        <Box x={TX} y={A - BH / 2} w={W_PAIR} h={B - A + BH} color={THEME.textPrimary} strokeWidth={3} />
        <T x={TX + 30} y={A - 12} size={30} weight={700}>{zh ? "兩邊必須一致" : "the two must agree"}</T>
      </Appear>
      {pair(EY + 8, zh ? "CVA6 擋下" : "CVA6 denies", zh ? "規格不允許" : "spec denies", deny, denySpec)}
      {pair(EY + 66, zh ? "CVA6 放行" : "CVA6 allows", zh ? "規格允許" : "spec allows", allow, allowSpec)}

      {/* the same requirement as code */}
      <Box x={0} y={CY} w={1170} h={CH} fill="#060A14" />
      <Appear at={-1} until={agree}>
        <T x={24} y={CY + 118} size={30} weight={700}>{zh ? "把要證明的話，寫成程式碼" : "Write what you want proved as code"}</T>
      </Appear>
      <Appear at={agree + 0.35}>
        <T x={24} y={CY + 26} size={22} color={THEME.textMuted} mono>formal/pmp/fv_pmp.sv:145–147</T>
        {CODE.map((l, i) => (
          <T key={l} x={24} y={lineY(i)} size={SIZE} mono color={i === 0 ? THEME.textPrimary : THEME.textMuted}>{l}</T>
        ))}
      </Appear>
      <Appear at={deny}>{mark(18, 16, RTL, zh ? "CVA6 擋下" : "CVA6 denies")}</Appear>
      <Appear at={denySpec}>{mark(38, 11, SPEC, zh ? "規格不允許" : "spec denies")}</Appear>
      <Appear at={say}>
        <T x={1210} y={CY + 30} size={40} weight={700}>property</T>
        <T x={1210} y={CY + 76} size={26} weight={600} color={THEME.textSecondary}>{zh ? "要工具證明的那句話" : "the statement you want proved"}</T>
      </Appear>
      <Appear at={holds}>
        <Lines
          x={1210}
          y={CY + 158}
          lines={zh ? ["前提：設定是暫存器存得進去的值，", "存取的位址已對齊"] : ["Assumes settings the registers can hold", "and aligned accesses"]}
          size={26}
          color={THEME.amber}
          anchor="start"
        />
      </Appear>

      </g>

      {/* the decoder */}
      <Appear at={dec}>
        <Box x={0} y={DY} w={1808} h={DH} color={THEME.borderGlow} />
        <T x={24} y={DY + DH / 2} size={34} weight={700}>decoder</T>
        {Array.from({ length: 32 }, (_, i) => (
          <rect key={i} x={210 + i * 15} y={DY + 24} width={11} height={30} rx={2} fill={THEME.textSecondary} fillOpacity={0.75} />
        ))}
        <T x={210 + 238} y={DY + 78} size={24} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "32 bit 的指令碼" : "32-bit instruction word"}</T>
      </Appear>
      <Appear at={n}>
        <Arrow points={[[706, DY + DH / 2], [766, DY + DH / 2]]} color={THEME.textPrimary} width={4} />
        <T x={786} y={DY + DH / 2} size={34} weight={700}>{zh ? "約 43 億種" : "≈ 4.3 billion values"}</T>
      </Appear>
      <Appear at={legal}>
        <Arrow points={[[zh ? 1000 : 1122, DY + DH / 2], [zh ? 1060 : 1178, DY + DH / 2]]} color={THEME.textPrimary} width={4} />
        <T x={zh ? 1082 : 1196} y={DY + DH / 2} size={zh ? 34 : 28} weight={700}>{zh ? "合法或非法：都和規格一致" : "legal or illegal: all match the spec"}</T>
        <Mark x={1764} y={DY + DH / 2} ok scale={0.6} />
      </Appear>

      {/* all of it */}
      <Appear at={all}>
        <T x={0} y={NY + 32} size={34} weight={700}>{zh ? "12 個區塊" : "12 blocks"}</T>
        <T x={0} y={NY + 80} size={34} weight={700} color={THEME.emerald}>{zh ? "27 個 property" : "27 properties"}</T>
        {BLOCKS.map((c, i) => {
          const x = 300 + i * 126;
          return (
            <g key={i}>
              <Box x={x} y={NY} w={116} h={NH} color={i < 2 ? THEME.textPrimary : THEME.borderGlow} strokeWidth={i < 2 ? 3 : 2} />
              {i < 2 ? <T x={x + 58} y={NY + 26} size={24} weight={700} anchor="middle">{i === 0 ? "PMP" : "decoder"}</T> : null}
              {Array.from({ length: c }, (_, k) => (
                <circle key={k} cx={x + 58 + (k - (c - 1) / 2) * 21} cy={NY + (i < 2 ? 74 : NH / 2)} r={8} fill={THEME.emerald} />
              ))}
            </g>
          );
        })}
      </Appear>
      <Source>{zh ? "只在沒有協同處理器介面的配置上做過。綠點：一個 property" : "Done only on the configuration without the coprocessor interface. One green dot: one property"}</Source>
    </Stage>
  );
};
