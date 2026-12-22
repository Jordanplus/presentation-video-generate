import React from "react";
import { Appear, Arrow, Box, cueAt, InsnCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { COVERED } from "./ch06_s01";

/* The 77 changes, one square each. */
const GX = 400;
const GY = 34;
const G = 32;
const COLS = 20;

/* The block before and after the change, cut into pieces. */
const BY = 262;
const BW = 460;
const BH = 380;
const AX = 560;
const TW = 96;
const TH = 72;

/* One cycle of the counter. */
const CX = 1130;
const CW = 678;

export const Ch06S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const up = at("CVA6 的原始開源版本", "This project adds");
  const n77 = at("77 個修改", "77 changes");
  const fixes = at("大多是修正錯誤", "Most are bug fixes");
  const other = at("有沒有不小心", "did it change anything else");
  const perf = at("例如效能計數器", "Take the performance counters");
  const two = at("最多提交兩條", "up to two instructions");
  const same = at("兩條同類的指令", "When two instructions of the same kind");
  const once = at("卻只算一次", "counted them as one");
  const eqy = at("EQY 這個工具", "A tool called EQY");
  const cut = at("切成小塊", "into small pieces");
  const only = at("只有計數器的下一個值不同", "only the next counter value differs");
  const proved = at("而且證明", "it proved");
  const n71 = at("71 個", "71 were compared");
  const n6 = at("另外 6 個", "The other 6");
  const whole = at("有的是換掉整塊", "either replace a whole block");
  const outside = at("有的改在核心外面", "or sit outside the core");
  const rest = at("就用其他證據", "other evidence covers");
  const s71 = useAppear(n71);
  const s6 = useAppear(n6);
  const cutIn = useAppear(cut);

  const block = (x: number, label: string) => (
    <>
      <T x={x + BW / 2} y={BY - 26} size={32} weight={700} anchor="middle">{label}</T>
      <Box x={x} y={BY} w={BW} h={BH} color={THEME.cobalt} strokeWidth={3} />
      <g opacity={1 - cutIn}>
        <Appear at={perf}>
          <T x={x + BW / 2} y={BY + BH / 2 - 26} size={36} weight={700} anchor="middle">{zh ? "效能計數器" : "performance counters"}</T>
          <T x={x + BW / 2} y={BY + BH / 2 + 26} size={26} color={THEME.textSecondary} mono anchor="middle">perf_counters</T>
        </Appear>
      </g>
      <g opacity={1 - useAppear(perf)}>
        <T x={x + BW / 2} y={BY + BH / 2} size={36} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "電路" : "circuit"}</T>
      </g>
    </>
  );
  /* 16 pieces: 14 equal ones and, over two places, the one that differs. */
  const pieces = (x: number) =>
    Array.from({ length: 16 }, (_, i) => i).filter((i) => i !== 10).map((i) => {
      const c = i % 4;
      const r = Math.floor(i / 4);
      const px = x + 20 + c * (TW + 12);
      const py = BY + 26 + r * (TH + 14);
      if (i === 9) {
        return (
          <React.Fragment key={i}>
            <rect x={px} y={py} width={2 * TW + 12} height={TH} rx={8} fill="#16213A" stroke={THEME.borderGlow} strokeWidth={2} />
            <Appear at={only}>
              <rect x={px} y={py} width={2 * TW + 12} height={TH} rx={8} fill={THEME.amber} fillOpacity={0.24} stroke={THEME.amber} strokeWidth={4} />
              <Lines x={px + TW + 6} y={py + TH / 2} lines={zh ? ["計數器的", "下一個值"] : ["next counter", "value"]} size={24} weight={700} color={THEME.amber} />
            </Appear>
          </React.Fragment>
        );
      }
      return (
        <React.Fragment key={i}>
          <rect x={px} y={py} width={TW} height={TH} rx={8} fill="#16213A" stroke={THEME.borderGlow} strokeWidth={2} />
          <Appear at={cut + 0.8 + i * 0.1}>
            <T x={px + TW / 2} y={py + TH / 2} size={36} weight={700} color={THEME.emerald} anchor="middle">=</T>
          </Appear>
        </React.Fragment>
      );
    });

  return (
    <Stage scene={scene}>
      {/* the changes */}
      <Appear at={up}>
        <Box x={0} y={GY - 4} w={300} h={G * 4 + 2} color={THEME.textSecondary} strokeWidth={3} />
        <T x={150} y={GY + 42} size={34} weight={700} anchor="middle">CVA6</T>
        <T x={150} y={GY + 84} size={26} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "上游：原始開源版本" : "upstream, the original"}</T>
      </Appear>
      <Appear at={n77}>
        <T x={350} y={GY + 62} size={48} weight={700} anchor="middle">+</T>
        {Array.from({ length: 77 }, (_, i) => {
          const six = i >= 71;
          const v = six ? s6 : s71;
          const c = six ? THEME.amber : COVERED;
          return (
            <g key={i}>
              <rect x={GX + (i % COLS) * G} y={GY + Math.floor(i / COLS) * G} width={26} height={26} rx={4} fill={THEME.textSecondary} fillOpacity={0.5 * (1 - v)} stroke={THEME.textSecondary} strokeOpacity={1 - v} strokeWidth={1.5} />
              <rect x={GX + (i % COLS) * G} y={GY + Math.floor(i / COLS) * G} width={26} height={26} rx={4} fill={c} fillOpacity={v * 0.85} />
            </g>
          );
        })}
      </Appear>
      <Appear at={n77}>
        <T x={1080} y={GY + 6} size={34} weight={700}>{zh ? "77 個修改" : "77 changes"}</T>
      </Appear>
      <Appear at={fixes}>
        <T x={zh ? 1250 : 1290} y={GY + 6} size={28} weight={600} color={THEME.textSecondary}>{zh ? "大多是修正錯誤" : "mostly bug fixes"}</T>
      </Appear>
      <Appear at={n71}>
        <rect x={1080} y={GY + 39} width={26} height={26} rx={4} fill={COVERED} fillOpacity={0.85} />
        <T x={1122} y={GY + 52} size={28} weight={700}>{zh ? "71 個：用 EQY 比較" : "71: compared with EQY"}</T>
      </Appear>
      <Appear at={n6}>
        <rect x={1080} y={GY + 81} width={26} height={26} rx={4} fill={THEME.amber} fillOpacity={0.85} />
        <T x={1122} y={GY + 94} size={28} weight={700}>{zh ? "6 個：" : "6:"}</T>
      </Appear>
      <Appear at={whole}>
        <T x={zh ? 1204 : 1156} y={GY + 94} size={28} weight={600}>{zh ? "換掉整塊設計" : "replace a whole block"}</T>
      </Appear>
      <Appear at={outside}>
        <T x={zh ? 1372 : 1446} y={GY + 94} size={28} weight={600}>{zh ? "，或改在核心外面" : ", or outside the core"}</T>
      </Appear>
      <Appear at={rest}>
        <T x={1122} y={GY + 134} size={28} weight={700} color={THEME.amber}>{zh ? "→ 用其他證據說明" : "→ covered by other evidence"}</T>
      </Appear>

      {/* before and after */}
      {block(0, zh ? "修正前" : "before the fix")}
      {block(AX, zh ? "修正後" : "after the fix")}
      <Appear at={-1} until={cut}>
        <T x={(BW + AX) / 2} y={BY + BH / 2} size={56} weight={700} color={THEME.amber} anchor="middle">?</T>
      </Appear>
      <Appear at={cut}>
        {pieces(0)}
        {pieces(AX)}
        <Arrow points={[[BW + 48, BY + BH / 2], [AX - 8, BY + BH / 2]]} color={THEME.textPrimary} width={4} />
        <Arrow points={[[AX - 48, BY + BH / 2], [BW + 8, BY + BH / 2]]} color={THEME.textPrimary} width={4} />
      </Appear>
      <Appear at={other} until={eqy}>
        <T x={(AX + BW) / 2} y={BY + BH + 46} size={32} weight={700} color={THEME.amber} anchor="middle">{zh ? "有沒有不小心改到別的地方？" : "Did anything else change by accident?"}</T>
      </Appear>
      <Appear at={eqy + 0.35}>
        <T x={(AX + BW) / 2} y={BY + BH + 46} size={32} weight={700} anchor="middle">{zh ? "EQY：切成小塊，逐一比較" : "EQY: cut into pieces, compare each pair"}</T>
      </Appear>

      {/* what the change is about */}
      <Appear at={perf}>
        <Box x={CX} y={BY - 44} w={CW} h={BH + 114} color={THEME.borderGlow} />
        <T x={CX + 28} y={BY - 10} size={30} weight={700}>{zh ? "計數器：數 load 的條數" : "A counter that counts loads"}</T>
      </Appear>
      <Appear at={two}>
        <T x={CX + 28} y={BY + 38} size={26} weight={600} color={THEME.textSecondary}>{zh ? "同一個週期提交" : "commit in the same cycle"}</T>
        {[0, 1].map((i) => (
          <g key={i}>
            <Box x={CX + 28} y={BY + 66 + i * 84} w={220} h={72} color={THEME.textPrimary} strokeWidth={3} />
            <T x={CX + 138} y={BY + 102 + i * 84} size={28} weight={700} anchor="middle">port {i}</T>
          </g>
        ))}
      </Appear>
      <Appear at={same}>
        {[0, 1].map((i) => (
          <g key={i}>
            <InsnCell x={CX + 330} y={BY + 66 + i * 84} w={130} h={72} insn="ld" />
            <Arrow points={[[CX + 324, BY + 102 + i * 84], [CX + 256, BY + 102 + i * 84]]} color={THEME.cyan} width={4} />
          </g>
        ))}
      </Appear>
      <Appear at={once}>
        <T x={CX + 28} y={BY + 276} size={32} weight={700}>{zh ? "修正前" : "before"}</T>
        <T x={CX + 180} y={BY + 276} size={44} weight={700} mono color={THEME.red}>+1</T>
        <T x={CX + 360} y={BY + 276} size={32} weight={700}>{zh ? "修正後" : "after"}</T>
        <T x={CX + 510} y={BY + 276} size={44} weight={700} mono color={THEME.emerald}>+2</T>
      </Appear>
      <Appear at={proved}>
        <line x1={CX + 24} x2={CX + CW - 24} y1={BY + 322} y2={BY + 322} stroke={THEME.borderSubtle} strokeWidth={2} />
        <Mark x={CX + 56} y={BY + 384} ok scale={0.7} />
        <T x={CX + 100} y={BY + 364} size={28} weight={700}>{zh ? "只在兩條同時提交時不同" : "differs only when two commit together"}</T>
        <T x={CX + 100} y={BY + 404} size={28} weight={700} color={THEME.emerald}>{zh ? "已證明" : "proved"}</T>
      </Appear>
      <Appear at={perf}>
        <Source>{zh ? "第 0058 號修改。小塊的數量是示意；對應的訊號：generic_counter_d" : "Change 0058. The number of pieces is illustrative; the signal: generic_counter_d"}</Source>
      </Appear>
    </Stage>
  );
};
