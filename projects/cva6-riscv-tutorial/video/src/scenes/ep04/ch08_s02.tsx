import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { FlipFlop } from "../ep01/ch01_s03";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Model } from "./ch03_s01";

const LW = 1110;
const RH = 164;
const rowY = (i: number) => i * 178;
const PX = 520; // left edge of the pictures

const RX = 1160;
const RW = W - RX;
const TODO = THEME.amber;

/** A clock of `n` periods over the width w. */
const Clock: React.FC<{ x: number; y: number; w: number; n: number }> = ({ x, y, w, n }) => {
  const p = w / n;
  const pts = [`${x},${y + 24}`];
  for (let i = 0; i < n; i++) pts.push(`${x + i * p},${y}`, `${x + (i + 0.5) * p},${y}`, `${x + (i + 0.5) * p},${y + 24}`, `${x + (i + 1) * p},${y + 24}`);
  return <polyline points={pts.join(" ")} fill="none" stroke={THEME.textSecondary} strokeWidth={3} strokeLinejoin="round" />;
};

export const Ch08S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    ask: at("可以說它全對了嗎", "is all correct now"),
    no: at("還不行", "Not yet"),
    notDone: at("要講清楚哪些還沒做", "We should be clear"),
    fpga: at("還沒有放到 FPGA", "First, the design has not run"),
    program: at("也就是可以燒錄電路的", "a chip you can program"),
    long: at("用接近真實的速度", "so there have been no long runs"),
    cross: at("訊號從一個時脈", "places where signals cross"),
    cdc: at("叫做 CDC", "called CDC"),
    noTool: at("還沒有用工具檢查", "have not been checked with a tool"),
    two: at("訊號只有 0 和 1", "can only be 0 or 1"),
    x: at("本來該是未知值", "so the unknown value"),
    hidden: at("它顯示不出來", "never shows up"),
    open: at("全部都是開源工具", "all of these results come"),
    commercial: at("還沒用商用工具", "No commercial tools"),
    ten: at("專案替開源階段", "For its open-source stage"),
    met: at("目前達成 2 項", "So far two are met"),
    partly: at("部分達成 5 項", "five are partly met"),
    not: at("3 項還沒達成", "three are not met"),
  };
  const starts = [t.fpga, t.cross - 0.3, t.two - (zh ? 1.6 : 1.4), t.open - 0.3];
  const done: string[] = zh
    ? ["riscv-arch-test：354 份 signature 相同", "隨機測試：123,829,493 條一致", "Formal：證明 27 個 property", "植入錯誤：27 個全部抓到", "開 Linux：471,563,393 個事件一致"]
    : ["riscv-arch-test: 354 signatures identical", "random tests: 123,829,493 match", "formal: 27 properties proved", "injected bugs: 27 of 27 caught", "Linux boot: 471,563,393 events match"];
  const names: Array<{ name: string; sub: string; subAt: number }> = [
    { name: "FPGA", sub: zh ? "長時間、接近真實速度的執行" : "long runs at close to real speed", subAt: t.long },
    { name: "CDC", sub: zh ? "用工具檢查跨時脈的訊號" : "tool check of clock crossings", subAt: t.noTool },
    { name: zh ? "未知值 X" : "Unknown value X", sub: zh ? "這個模擬器顯示不出來" : "this simulator can't show it", subAt: t.hidden },
    { name: zh ? "商用工具" : "Commercial tools", sub: zh ? "還沒用它再驗一次" : "have not confirmed the results", subAt: t.commercial },
  ];
  const nameAt = [t.fpga, t.cdc, t.x, t.commercial];
  const group: Record<number, "met" | "partly" | "not"> = { 1: "not", 2: "partly", 3: "met", 4: "met", 5: "partly", 6: "partly", 7: "partly", 8: "partly", 9: "not", 10: "not" };
  const g = {
    met: { on: useAppear(t.met), color: THEME.emerald, n: 2, label: zh ? "達成" : "met" },
    partly: { on: useAppear(t.partly), color: THEME.amber, n: 5, label: zh ? "部分達成" : "partly met" },
    not: { on: useAppear(t.not), color: THEME.textSecondary, n: 3, label: zh ? "未達成" : "not met" },
  };

  return (
    <Stage scene={scene}>
      {/* what has not been done */}
      {names.map((r, i) => (
        <g key={i}>
          <g opacity={0.35}><Box x={0} y={rowY(i)} w={LW} h={RH} color={THEME.textMuted} /></g>
          <Appear at={starts[i]}>
            <Box x={0} y={rowY(i)} w={LW} h={RH} color={THEME.borderGlow} />
          </Appear>
          <Appear at={t.notDone}>
            <rect x={28} y={rowY(i) + 34} width={44} height={44} rx={8} fill="none" stroke={TODO} strokeWidth={4} />
          </Appear>
          <Appear at={nameAt[i]}><T x={96} y={rowY(i) + 56} size={38} weight={700}>{r.name}</T></Appear>
          <Appear at={r.subAt}><T x={28} y={rowY(i) + 118} size={28} weight={600} color={TODO}>{r.sub}</T></Appear>
        </g>
      ))}

      {/* FPGA */}
      <Appear at={t.program}>
        <Model x={PX + 24} y={rowY(0) + 40} w={190} h={84} name="CVA6 RTL" rtl />
        <Arrow points={[[PX + 216, rowY(0) + 82], [PX + 366, rowY(0) + 82]]} color={TODO} dashed width={4} />
        <T x={PX + 290} y={rowY(0) + 54} size={26} weight={700} color={TODO} anchor="middle">{zh ? "燒錄" : "program"}</T>
        <g transform={`translate(${PX + 390} ${rowY(0) + 22})`}>
          {[0, 1, 2, 3, 4].map((k) => (
            <path key={k} d={`M${20 + k * 20},-10 V0 M${20 + k * 20},120 V130 M-10,${20 + k * 20} H0 M120,${20 + k * 20} H130`} stroke={THEME.textSecondary} strokeWidth={4} />
          ))}
          <rect x={0} y={0} width={120} height={120} rx={8} fill={THEME.bgCardSolid} stroke={THEME.textSecondary} strokeWidth={3} />
          {[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={12 + c * 25} y={12 + r * 25} width={20} height={20} rx={3} fill="none" stroke={THEME.textMuted} strokeWidth={2} />))}
        </g>
      </Appear>

      {/* CDC */}
      <Appear at={t.cross}>
        <g transform={`translate(${PX + 74} ${rowY(1) + 10}) scale(0.85)`}><FlipFlop x={0} y={0} /></g>
        <g transform={`translate(${PX + 374} ${rowY(1) + 10}) scale(0.85)`}><FlipFlop x={0} y={0} /></g>
        <Arrow points={[[PX + 176, rowY(1) + 36], [PX + 352, rowY(1) + 36]]} color={TODO} width={4} />
        <line x1={PX + 262} x2={PX + 262} y1={rowY(1) + 10} y2={rowY(1) + 154} stroke={THEME.textMuted} strokeWidth={2} strokeDasharray="8 7" />
        <Clock x={PX + 30} y={rowY(1) + 106} w={200} n={3} />
        <Clock x={PX + 330} y={rowY(1) + 106} w={200} n={7} />
        <T x={PX + 130} y={rowY(1) + 146} size={22} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "JTAG 時脈" : "JTAG clock"}</T>
        <T x={PX + 430} y={rowY(1) + 146} size={22} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "CPU 時脈" : "CPU clock"}</T>
      </Appear>

      {/* two values only */}
      <Appear at={t.two}>
        {["0", "1"].map((v, i) => (
          <g key={v}>
            <rect x={PX + 60 + i * 120} y={rowY(2) + 36} width={92} height={92} rx={10} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textPrimary} strokeWidth={2.5} />
            <T x={PX + 106 + i * 120} y={rowY(2) + 82} size={48} weight={700} mono anchor="middle">{v}</T>
          </g>
        ))}
      </Appear>
      <Appear at={t.x}>
        <rect x={PX + 330} y={rowY(2) + 36} width={92} height={92} rx={10} fill="none" stroke={TODO} strokeWidth={3} strokeDasharray="9 7" />
        <T x={PX + 376} y={rowY(2) + 82} size={48} weight={700} mono color={TODO} anchor="middle">X</T>
      </Appear>
      <Appear at={t.hidden}>
        <line x1={PX + 318} x2={PX + 434} y1={rowY(2) + 140} y2={rowY(2) + 24} stroke={TODO} strokeWidth={5} />
      </Appear>

      {/* tools */}
      <Appear at={t.open}>
        <Box x={PX + 24} y={rowY(3) + 36} w={264} h={92} color={THEME.emerald} strokeWidth={3} />
        <Lines x={PX + 136} y={rowY(3) + 82} lines={zh ? ["開源工具"] : ["open-source", "tools"]} size={28} weight={700} />
        <Mark x={PX + 246} y={rowY(3) + 82} ok scale={0.5} />
      </Appear>
      <Appear at={t.commercial}>
        <Box x={PX + 310} y={rowY(3) + 36} w={240} h={92} color={TODO} fill="none" dashed strokeWidth={3} />
        <Lines x={PX + 430} y={rowY(3) + 82} lines={zh ? ["商用工具"] : ["commercial", "tools"]} size={28} weight={700} color={TODO} />
      </Appear>

      {/* what has been done */}
      <T x={RX} y={16} size={30} weight={700}>{zh ? "已經做的" : "Done so far"}</T>
      {done.map((d, i) => (
        <Appear key={i} at={0.2 + i * 0.35}>
          <Mark x={RX + 24} y={70 + i * 50} ok scale={0.5} />
          <T x={RX + 58} y={70 + i * 50} size={zh ? 28 : 27} weight={600}>{d}</T>
        </Appear>
      ))}
      <Appear at={t.ask} until={t.ten}>
        <Box x={RX} y={390} w={RW} h={210} color={TODO} strokeWidth={3} />
        <T x={RX + RW / 2} y={456} size={zh ? 44 : 38} weight={700} anchor="middle">{zh ? "全對了嗎？" : "Can we say it is all correct?"}</T>
        <Appear at={t.no}><T x={RX + RW / 2} y={534} size={44} weight={700} color={TODO} anchor="middle">{zh ? "還不能這樣說" : "Not yet"}</T></Appear>
      </Appear>

      {/* the ten criteria */}
      <Appear at={t.ten + 0.35}>
        <T x={RX} y={376} size={30} weight={700}>{zh ? "專案替開源階段訂的 10 項標準" : "Ten criteria for the open-source stage"}</T>
        {Array.from({ length: 10 }, (_, k) => {
          const c = g[group[k + 1]];
          const x = RX + (k % 5) * 132;
          const y = 410 + Math.floor(k / 5) * 94;
          const missing = group[k + 1] === "not";
          return (
            <g key={k}>
              <rect x={x} y={y} width={120} height={80} rx={10} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2} strokeOpacity={1 - c.on} />
              <rect x={x} y={y} width={120} height={80} rx={10} fill={c.color} fillOpacity={missing ? 0 : 0.24} stroke={c.color} strokeWidth={3} strokeDasharray={missing ? "9 7" : undefined} opacity={c.on} />
              <T x={x + 60} y={y + 40} size={32} weight={700} mono anchor="middle">{`E${k + 1}`}</T>
            </g>
          );
        })}
      </Appear>
      {(["met", "partly", "not"] as const).map((k, i) => (
        <Appear key={k} at={[t.met, t.partly, t.not][i]}>
          <T x={RX + [92, 322, 558][i]} y={640} size={52} weight={700} color={g[k].color} anchor="middle">{String(g[k].n)}</T>
          <T x={RX + [92, 322, 558][i]} y={686} size={28} weight={700} color={g[k].color} anchor="middle">{g[k].label}</T>
        </Appear>
      ))}
      <Source>{zh ? "狀態：2026-12-14 的驗證報告" : "Status: verification report of 2026-12-14"}</Source>
    </Stage>
  );
};
