import React from "react";
import { Appear, Arrow, Box, cueAt, EmptyCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Tile } from "../ep02/ch03_s01";
import { DEVICE, MEMORY } from "./ch03_s01";
import { Ticket } from "./ch03_s03";

/* Above: the rule and the ranges it applies to. */
const RULE = { x: 0, y: 0, w: 470, h: 300 };
const CONF = { x: 520, y: 0, w: 1288, h: 300 };
const CODE_X = CONF.x + 176;
const lineY = (i: number) => 88 + i * 46;
const BEFORE = "NonIdempotentLength: 1024'({64'b0, 64'b0}),";
const AFTER = "NonIdempotentLength: 1024'({64'b0, 64'h7E00_0000}),";
/* The addresses, lowest on the left; not to scale. */
const MAP_Y = 194;
const MAP_H = 46;
const MAP: Array<{ name: string; x: number; w: number; memory?: boolean; inside?: boolean }> = [
  { name: "boot ROM", x: 548, w: 146 },
  { name: "CLINT", x: 742, w: 110, inside: true },
  { name: "Debug", x: 876, w: 110, inside: true },
  { name: "PLIC", x: 1010, w: 100, inside: true },
  { name: "UART", x: 1118, w: 100, inside: true },
  { name: "SRAM", x: 1330, w: 110, memory: true },
  { name: "DRAM", x: 1480, w: 300, memory: true },
];
const IN = { x: 726, w: 588 };

/* Below: the test, time from left to right; the load from claim before and after the fix. */
const CX = 440;
const ROW_Y = [350, 480, 610];
const RH = 92;
const TRAP = { x: 800, w: 150 };
const HANDLER = { x: 970, w: 230 };
const AGAIN = { x: 1220, w: 200 };
const GOT = { x: 1480, w: 92 };

export const Ch08S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const first = at("第一個：中斷", "Bug one: the");
  const recap = at("前面說過", "Earlier, we said");
  const inRtl = at("這個電路 RTL", "The logic for that");
  const conf = at("問題出在配置", "The problem was the");
  const zero = at("長度填的是 0", "had a length of zero");
  const none = at("等於沒有任何位址", "so no load ever");
  const test = at("測試是這樣寫的", "In the test");
  const trap = at("它會產生例外", "raises an exception");
  const behind = at("後面緊跟著一條", "and right behind it");
  const sent = at("結果，例外還沒處理", "Before the exception was");
  const took = at("把中斷領走了", "and taken the interrupt");
  const again = at("等例外處理完", "Afterward, the program");
  const got = at("拿到的是 0", "and got 0");
  const right = at("正確答案是 2", "The right answer was 2");
  const fix = at("修正不用改 RTL", "The fix didn't touch");
  const range = at("把裝置的位址範圍填", "It just filled in");
  const down = 200 * (1 - useAppear(test));
  // The rule stands in the middle, and larger, until the configuration takes the right side.
  const alone = 1 - useAppear(conf);
  const zoom = 1 + 0.5 * alone;
  const aside = ((1808 - RULE.w * zoom) / 2) * alone;
  const inside = useAppear(range);
  const handlerH = ROW_Y[1] + RH - ROW_Y[0] + inside * (ROW_Y[2] - ROW_Y[1]);

  /** Again after the handler: what claim returns. */
  const reread = (y: number, value: string, ok: boolean, from: number, valueAt: number) => (
    <>
      <Appear at={from}>
        <Tile x={AGAIN.x} y={y} w={AGAIN.w} h={RH} lines={[zh ? "再讀 claim" : "read again"]} color={DEVICE} size={28} />
      </Appear>
      <Appear at={valueAt}>
        <Arrow points={[[AGAIN.x + AGAIN.w + 6, y + RH / 2], [GOT.x - 6, y + RH / 2]]} color={DEVICE} width={4} />
        <rect x={GOT.x} y={y} width={GOT.w} height={RH} rx={10} fill={ok ? THEME.emerald : THEME.red} fillOpacity={0.2} stroke={ok ? THEME.emerald : THEME.red} strokeWidth={4} />
        <T x={GOT.x + GOT.w / 2} y={y + RH / 2} size={48} weight={700} mono color={ok ? THEME.emerald : THEME.red} anchor="middle">{value}</T>
      </Appear>
    </>
  );
  const loadLabel = (y: number, sub: string, color: string) => (
    <>
      <T x={0} y={y + 26} size={30} weight={700} mono>lw t4, 0(s1)</T>
      <T x={0} y={y + 68} size={26} weight={700} color={color}>{sub}</T>
    </>
  );
  const cancelled = (y: number) => (
    <Tile x={TRAP.x} y={y} w={TRAP.w} h={RH} lines={[zh ? "取消" : "canceled"]} color={THEME.red} dashed size={26} />
  );

  return (
    <Stage scene={scene}>
      {/* two bugs */}
      <Appear at={0} until={recap}>
        {[0, 1].map((i) => (
          <g key={i} opacity={i ? 0.5 : 1}>
            <Box x={i * 924} y={150} w={884} h={330} color={i ? THEME.textMuted : THEME.borderGlow} strokeWidth={3} />
            <T x={i * 924 + 90} y={315} size={120} weight={700} color={i ? THEME.textMuted : THEME.textPrimary} anchor="middle">{String(i + 1)}</T>
          </g>
        ))}
        <Appear at={first}>
          <Ticket x={210} y={222} w={250} h={76} label={zh ? "中斷" : "interrupt"} size={32} lost />
          <T x={210} y={376} size={44} weight={700} color={THEME.red}>{zh ? "中斷不見了" : "the interrupt disappeared"}</T>
        </Appear>
      </Appear>

      <g transform={`translate(0 ${down})`}>
        <g transform={`translate(${aside} ${-75 * alone}) scale(${zoom})`}>
        <Appear at={recap + 0.35}>
          <Box {...RULE} color={THEME.borderGlow} strokeWidth={3} />
          <T x={24} y={34} size={30} weight={700}>{zh ? "規則" : "The rule"}</T>
          <Lines x={24} y={122} lines={zh ? ["讀取有副作用的位址：", "load 等到自己最老", "才送出"] : ["address with side effects:", "the load waits until", "it is the oldest"]} size={28} anchor="start" />
        </Appear>
        <Appear at={inRtl}>
          <T x={24} y={226} size={22} color={THEME.textSecondary} mono>core/load_unit.sv</T>
          <T x={24} y={264} size={28} weight={700} color={THEME.emerald}>{zh ? "RTL 裡本來就有" : "already in the RTL"}</T>
          <Mark x={424} y={246} ok scale={0.8} />
        </Appear>
        </g>
        <Appear at={conf + 0.35}>
          <Arrow points={[[CONF.x - 6, 150], [RULE.w + 6, 150]]} color={THEME.textMuted} width={4} />
          <Box {...CONF} color={THEME.borderGlow} strokeWidth={3} />
          <T x={CONF.x + 28} y={34} size={30} weight={700}>{zh ? "配置：哪些位址有副作用？" : "Configuration: which addresses have side effects?"}</T>
          {MAP.map((r) => {
            const color = r.memory ? MEMORY : DEVICE;
            return (
              <g key={r.name}>
                <rect x={r.x} y={MAP_Y} width={r.w} height={MAP_H} rx={8} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={2.5} />
                <T x={r.x + r.w / 2} y={MAP_Y + MAP_H / 2} size={24} weight={700} anchor="middle">{r.name}</T>
              </g>
            );
          })}
        </Appear>
        <Appear at={zero}>
          <rect x={CODE_X - 14} y={lineY(0) - 20} width={CONF.x + CONF.w - CODE_X - 10} height={40} rx={6} fill={THEME.red} fillOpacity={0.24} />
          <T x={CONF.x + 28} y={lineY(0)} size={26} weight={700} color={THEME.red}>{zh ? "修正前" : "before"}</T>
          <T x={CODE_X} y={lineY(0)} size={24} mono>{BEFORE}</T>
        </Appear>
        <Appear at={none}>
          <T x={CONF.x + CONF.w - 40} y={lineY(0)} size={26} weight={700} color={THEME.red} anchor="end">{zh ? "長度 0：沒有位址要等" : "length 0: no load waits"}</T>
        </Appear>
        <Appear at={range}>
          <rect x={CODE_X - 14} y={lineY(1) - 20} width={CONF.x + CONF.w - CODE_X - 10} height={40} rx={6} fill={THEME.emerald} fillOpacity={0.24} />
          <T x={CONF.x + 28} y={lineY(1)} size={26} weight={700} color={THEME.emerald}>{zh ? "修正後" : "after"}</T>
          <T x={CODE_X} y={lineY(1)} size={24} mono>{AFTER}</T>
        </Appear>
        <g opacity={inside}>
          <rect x={IN.x} y={MAP_Y - 14} width={IN.w} height={MAP_H + 28} rx={12} fill={THEME.emerald} fillOpacity={0.12} stroke={THEME.emerald} strokeWidth={4} />
          <T x={IN.x} y={MAP_Y + MAP_H + 32} size={22} weight={600} mono color={THEME.emerald}>0x0200_0000</T>
          <T x={IN.x + IN.w} y={MAP_Y + MAP_H + 32} size={22} weight={600} mono color={THEME.emerald} anchor="end">0x8000_0000</T>
        </g>
      </g>

      {/* the test */}
      <Appear at={test + 0.35}>
        <T x={0} y={ROW_Y[0] + 26} size={30} weight={700} mono>ld t6, 1(t0)</T>
        <T x={0} y={ROW_Y[0] + 68} size={26} weight={600} color={THEME.textSecondary}>{zh ? "位址不是 8 的倍數" : "not a multiple of 8"}</T>
        <Tile x={CX} y={ROW_Y[0]} w={TRAP.x - CX - 8} h={RH} lines={[zh ? "執行" : "execute"]} color={THEME.textSecondary} size={28} />
      </Appear>
      <Appear at={trap}>
        <Tile x={TRAP.x} y={ROW_Y[0]} w={TRAP.w} h={RH} lines={[zh ? "例外" : "exception"]} color={THEME.red} size={zh ? 28 : 26} strong />
      </Appear>
      <Appear at={behind} until={fix}>
        {loadLabel(ROW_Y[1], zh ? "讀 claim" : "reads claim", DEVICE)}
      </Appear>
      <Appear at={fix + 0.35}>
        {loadLabel(ROW_Y[1], zh ? "修正前" : "before the fix", THEME.red)}
      </Appear>
      <Appear at={sent}>
        <Tile x={CX + 60} y={ROW_Y[1]} w={TRAP.x - CX - 68} h={RH} lines={[]} color={DEVICE} />
      </Appear>
      <Appear at={sent} until={took}>
        <T x={(CX + 52 + TRAP.x) / 2} y={ROW_Y[1] + RH / 2} size={28} weight={700} color={DEVICE} anchor="middle">{zh ? "claim 已經送出" : "claim already read"}</T>
      </Appear>
      <Appear at={took + 0.35}>
        <Ticket x={CX + 72} y={ROW_Y[1] + 18} w={TRAP.x - CX - 92} h={56} label={zh ? "領走中斷 2" : "took interrupt 2"} size={26} />
      </Appear>
      <Appear at={again}>
        {cancelled(ROW_Y[1])}
        <Box x={HANDLER.x} y={ROW_Y[0]} w={HANDLER.w} h={handlerH} color={THEME.textSecondary} />
        <Lines x={HANDLER.x + HANDLER.w / 2} y={ROW_Y[0] + handlerH / 2} lines={zh ? ["處理例外"] : ["exception", "handler"]} size={28} />
      </Appear>
      {reread(ROW_Y[1], "0", false, again + 0.8, got)}
      <Appear at={right}>
        <Lines x={GOT.x + GOT.w + 24} y={ROW_Y[1] + RH / 2} lines={zh ? ["應該是 2：", "中斷的編號"] : ["should be 2:", "interrupt 2"]} size={28} weight={700} anchor="start" />
      </Appear>

      {/* the same test after the fix */}
      <Appear at={range}>
        {loadLabel(ROW_Y[2], zh ? "修正後" : "after the fix", THEME.emerald)}
        <EmptyCell x={CX + 60} y={ROW_Y[2]} w={TRAP.x - CX - 68} h={RH} label={zh ? "等：還不是最老的" : "wait: not oldest"} />
        {cancelled(ROW_Y[2])}
      </Appear>
      {reread(ROW_Y[2], "2", true, range + 0.7, range + 1.2)}
      <Appear at={range + 1.2}>
        <Mark x={GOT.x + GOT.w + 60} y={ROW_Y[2] + RH / 2} ok />
      </Appear>
      <Source>
        {zh ? "errata AE0024；測試 speculative_claim.S；修正前 cv64a60ax_config_pkg.sv，修正後 cv64a60ax_nofd_config_pkg.sv；時間與位址未按比例" : "erratum AE0024; test speculative_claim.S; before: cv64a60ax_config_pkg.sv, after: cv64a60ax_nofd_config_pkg.sv; time and addresses not to scale"}
      </Source>
    </Stage>
  );
};
