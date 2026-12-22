import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Box, cueAt, Source, Stage, T, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Nand, Or } from "./ch02_s01";

/* What the figures leave out: five cards, as the five episodes in episode 1. */
const CW = 340;
const GAP = 27;
const x = (i: number) => i * (CW + GAP);
const CY = 44;
const CH = 248;
const PIC = CY + 74; // middle of the picture

/* The period before and after layout. */
const LY = 324;
const LB = 420;
const LW = 760;

/* What the figures are good for. */
const DY = 464;
const DH = 270;
const LEFT = 1090;
const RX = LEFT + 30;
const BX = 250;
const SCALE = 430;

const FF: React.FC<{ x: number; y: number }> = ({ x: fx, y }) => (
  <g>
    <rect x={fx} y={y} width={44} height={50} rx={4} fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.textPrimary} strokeWidth={2.5} />
    <polyline points={`${fx + 14},${y + 50} ${fx + 22},${y + 38} ${fx + 30},${y + 50}`} fill="none" stroke={THEME.textPrimary} strokeWidth={2.5} />
  </g>
);

export const Ch06S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    wire: at("沒有 placement", "There's no placement"),
    clock: at("時脈假設同時到達", "The clock is assumed"),
    sram: at("SRAM 是估計值", "The SRAM figures"),
    pdk: at("製程是學術用的", "the process is academic"),
    sign: at("工具是開源的", "with open-source tools"),
    placed: at("真的擺上去", "Once the gates are"),
    longer: at("週期會變長", "the period will get longer"),
    same: at("因為在同一套條件", "Because comparing two versions"),
    one: at("案例一有效", "Case 1 worked"),
    two: at("案例二沒有效", "Case 2 didn"),
    no: at("至於絕對數字", "Just don't hold"),
    spec: at("其他晶片的規格", "another chip's datasheet"),
  };
  const go = (from: number, d: number) => interpolate(sec, [from, from + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const down = go(t.placed - 0.2, 0.7);
  const label = (i: number, lines: string[]) => <Lines x={x(i) + CW / 2} y={CY + 194} lines={lines} size={26} weight={700} />;
  const mid = (i: number) => x(i) + CW / 2;
  const cases = [
    { s: t.one, name: zh ? "案例一" : "Case 1", after: 0.874, note: zh ? "短 12.6%" : "12.6% shorter", result: zh ? "有效" : "worked", ok: true },
    { s: t.two, name: zh ? "案例二" : "Case 2", after: 1.077, note: zh ? "長 7.7%" : "7.7% longer", result: zh ? "沒有效" : "didn't", ok: false },
  ];

  return (
    <Stage scene={scene}>
      {/* lower until the rest needs the room */}
      <g transform={`translate(0 ${160 * (1 - down * down * (3 - 2 * down))})`}>
        <T x={0} y={18} size={30} weight={700}>
          {zh ? "哪些東西沒有算進去？" : "What do the figures leave out?"}
        </T>
        {[0, 1, 2, 3, 4].map((i) => (
          <Box key={i} x={x(i)} y={CY} w={CW} h={CH} color={THEME.borderGlow} />
        ))}
        <Appear at={t.wire}>
          <Nand x={mid(0) - 110} y={PIC} />
          <Or x={mid(0) - 7} y={PIC} />
          <path d={`M${mid(0) + 97},${PIC} H${mid(0) + 134} M${mid(0) - 140},${PIC} H${mid(0) - 110}`} stroke={THEME.textSecondary} strokeWidth={3} />
          {label(0, zh ? ["沒有 placement、繞線", "線長當成 0"] : ["no placement, no routing", "wire length = 0"])}
        </Appear>
        <Appear at={t.clock}>
          <path d={`M${mid(1)},${PIC + 62} V${PIC + 40} M${mid(1) - 100},${PIC + 18} V${PIC + 40} H${mid(1) + 100} V${PIC + 18} M${mid(1)},${PIC + 40} V${PIC + 18}`} fill="none" stroke={THEME.emerald} strokeWidth={4} />
          {[-100, 0, 100].map((d) => (
            <FF key={d} x={mid(1) + d - 22} y={PIC - 34} />
          ))}
          <T x={mid(1) + 14} y={PIC + 60} size={22} mono color={THEME.emerald}>
            clk
          </T>
          {label(1, zh ? ["時脈同時到達", "每一個 flip-flop"] : ["the clock reaches every", "flip-flop at once"])}
        </Appear>
        <Appear at={t.sram}>
          <rect x={mid(2) - 90} y={PIC - 48} width={180} height={104} rx={6} fill="#000" stroke={THEME.textPrimary} strokeWidth={3} />
          <T x={mid(2)} y={PIC - 22} size={24} weight={700} mono anchor="middle">
            fakeram
          </T>
          <T x={mid(2)} y={PIC + 24} size={46} weight={700} color={THEME.textMuted} anchor="middle">
            ?
          </T>
          {label(2, zh ? ["SRAM 是估計值"] : ["the SRAM figures", "are estimates"])}
        </Appear>
        <Appear at={t.pdk}>
          <rect x={mid(3) - 100} y={PIC - 40} width={200} height={88} rx={10} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
          <T x={mid(3)} y={PIC + 4} size={40} weight={700} anchor="middle">
            ASAP7
          </T>
          {label(3, zh ? ["學術用的製程"] : ["an academic process"])}
        </Appear>
        <Appear at={t.sign}>
          <rect x={mid(4) - 110} y={PIC - 40} width={220} height={88} rx={10} fill="none" stroke={THEME.textMuted} strokeWidth={3} strokeDasharray="10 8" />
          <rect x={mid(4) - 88} y={PIC - 14} width={36} height={36} rx={5} fill="none" stroke={THEME.textSecondary} strokeWidth={3} />
          <T x={mid(4) - 36} y={PIC + 4} size={32} weight={700} color={THEME.textSecondary}>
            sign-off
          </T>
          {label(4, zh ? ["開源工具", "還沒有做 sign-off"] : ["open-source tools", "not sign-off"])}
        </Appear>

      </g>

      {/* after layout */}
      <Appear at={t.placed + 0.45}>
        <T x={BX - 24} y={LY + 21} size={27} weight={700} anchor="end">
          {zh ? "現在的週期" : "Period now"}
        </T>
        <rect x={BX} y={LY} width={LW} height={42} rx={5} fill={THEME.cobalt} fillOpacity={0.7} />
        <T x={BX + LW + 20} y={LY + 21} size={30} weight={700}>
          {zh ? "1,383 ps，pre-layout" : "1,383 ps, pre-layout"}
        </T>
        <T x={BX - 24} y={LB - 25} size={27} weight={700} anchor="end">
          {zh ? "擺好、接線後" : "Placed and wired"}
        </T>
        <rect x={BX} y={LB - 46} width={LW} height={42} rx={5} fill={THEME.cobalt} fillOpacity={0.35} />
      </Appear>
      <Appear at={t.longer}>
        <rect x={BX + LW} y={LB - 46} width={150 * go(t.longer, 0.8)} height={42} fill={THEME.amber} fillOpacity={0.4} stroke={THEME.amber} strokeWidth={2.5} strokeDasharray="8 6" />
        <T x={BX + LW + 172} y={LB - 25} size={30} weight={700} color={THEME.amber}>
          {zh ? "會變長（長度是示意）" : "longer (not to scale)"}
        </T>
      </Appear>

      {/* two versions, the same conditions */}
      <Appear at={t.same}>
        <Box x={0} y={DY} w={LEFT} h={DH} color={THEME.emerald} strokeWidth={3} />
        <Mark x={48} y={DY + 40} ok scale={0.65} />
        <T x={86} y={DY + 40} size={30} weight={700}>
          {zh ? "同一套條件，比兩個版本：看得出方向" : "Same conditions, two versions: shows the direction"}
        </T>
      </Appear>
      {cases.map((c, i) => {
        const y = DY + 86 + i * 92;
        return (
          <g key={c.name}>
            <Appear at={t.same + 0.6}>
              <T x={32} y={y + 34} size={30} weight={700}>
                {c.name}
              </T>
              <T x={BX - 24} y={y + 15} size={22} color={THEME.textSecondary} anchor="end">
                {zh ? "之前" : "before"}
              </T>
              <T x={BX - 24} y={y + 53} size={22} color={THEME.textSecondary} anchor="end">
                {zh ? "之後" : "after"}
              </T>
              <rect x={BX} y={y} width={SCALE} height={30} rx={4} fill={THEME.textMuted} fillOpacity={0.6} />
            </Appear>
            <Appear at={c.s}>
              <rect x={BX} y={y + 38} width={SCALE * c.after * go(c.s, 0.6)} height={30} rx={4} fill={c.ok ? THEME.emerald : THEME.amber} fillOpacity={0.8} />
              <T x={BX + SCALE * 1.077 + 20} y={y + 34} size={28} weight={700} color={c.ok ? THEME.emerald : THEME.amber}>
                {c.note}
              </T>
              <T x={LEFT - 28} y={y + 34} size={28} weight={700} anchor="end">
                {c.result}
              </T>
            </Appear>
          </g>
        );
      })}

      {/* another chip */}
      <Appear at={t.no}>
        <Box x={RX} y={DY} w={W - RX} h={DH} color={THEME.red} strokeWidth={3} />
        <Mark x={RX + 46} y={DY + 40} ok={false} scale={0.65} />
        <T x={RX + 84} y={DY + 40} size={30} weight={700}>
          {zh ? "絕對數字：不能這樣比" : "Absolute values: don't compare"}
        </T>
        <rect x={RX + 28} y={DY + 92} width={274} height={148} rx={10} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
        <Lines x={RX + 165} y={DY + 166} lines={["1,383 ps", "22.8 mW", "pre-layout"]} size={27} weight={700} />
      </Appear>
      <Appear at={t.spec}>
        <T x={(RX + W) / 2} y={DY + 166} size={52} weight={700} color={THEME.red} anchor="middle">
          ≠
        </T>
        <path d={`M${W - 302},${DY + 92} H${W - 64} L${W - 28},${DY + 128} V${DY + 240} H${W - 302} Z`} fill={THEME.bgCardSolid} stroke={THEME.textSecondary} strokeWidth={2.5} />
        <Lines x={W - 165} y={DY + 172} lines={zh ? ["其他晶片", "的規格"] : ["another chip's", "datasheet"]} size={27} weight={700} />
      </Appear>
      <Appear at={t.one}>
        <Source>{zh ? "長條：CoreMark 執行時間，由週期數 × 週期換算" : "Bars: CoreMark execution time, calculated as cycles × clock period"}</Source>
      </Appear>
    </Stage>
  );
};
