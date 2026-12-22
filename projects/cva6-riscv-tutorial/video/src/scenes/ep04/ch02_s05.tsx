import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Box, CodeCard, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Stray } from "./ch02_s04";

/* evidence/result_clean.txt, lines 13 and 15. */
const REPORT = ['  "index": 551,', '   "register write x15=0x20 != x15=0x60"'];
const RS = 28;
const charX = (c: number) => 24 + c * RS * 0.602;
/* sw/examples/bsp/bsp.c:17-19, without the comment at the end of line 17. */
const CODE = ["  while (!(REG32(UART_LSR) & UART_LSR_THRE))", "    ;", "  REG32(UART_THR) = (uint8_t)c;"];
const CX = 900;

/* The third to fifth character of "RESULT": 9 status reads before U and 9 before L on the RTL, 1 each on Spike
 * (evidence/polls.txt, first ten per character). */
const LX = 210;
const WR = 64;
const RD = 60;
const RTL_Y = 292;
const SPIKE_Y = 402;
const LH = 64;
const lane = (reads: number) => {
  const cells: Array<{ x: number; w: number; ch?: string; last?: boolean }> = [];
  let x = LX;
  ["S", "U", "L"].forEach((ch, k) => {
    if (k) for (let i = 0; i < reads; i++) { cells.push({ x, w: RD, last: i === reads - 1 }); x += RD; }
    cells.push({ x, w: WR, ch });
    x += WR;
  });
  return cells;
};
const RTL = lane(9);
const SPIKE = lane(1);
const FULL = 1200;

export const Ch02S05: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const again = at("再比一次", "and compare again");
  const event = at("這次停在第 551", "This time it stops");
  const status = at("程式讀 UART 的狀態", "The program reads the UART's status");
  const differ = at("兩邊讀到的值不同", "the two sides get different");
  const rtl = at("RTL 裡的 UART", "In the RTL, sending");
  const takes = at("真的要花時間", "really takes time");
  const spike = at("Spike 的 UART", "In Spike, a character");
  const instant = at("一寫就算送完", "the moment you write it");
  const poll = at("程式會一直讀狀態", "The program keeps reading");
  const until = at("等到可以送下一個字元", "until it can send the next");
  const chars = at("所以同樣印 176 個字元", "So for the same 176");
  const n1 = at("RTL 讀了 1,410 次", "the RTL reads it 1,410 times");
  const n2 = at("Spike 只讀 176 次", "Spike reads it 176 times");
  const spec = at("兩邊都沒有違反規格", "Neither side breaks");
  const path = at("這支程式走哪條路", "The path this program takes");
  const quiet = at("我們改用不印字的版本", "we use the quiet version");
  const off = interpolate(sec, [0.9, again], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const readOn = useAppear(status);
  const grow = (t: number) => interpolate(sec, [t, t + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // The report is large until the lanes need the room.
  const large = interpolate(sec, [rtl - 0.5, rtl + 0.3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });

  const drawLane = (cells: typeof RTL, y: number, t: number) => {
    let r = 0;
    return cells.map((c, i) => {
      const write = c.ch !== undefined;
      // The first write comes with the lane; after it the reads and writes follow one another.
      const when = i === 0 ? t : poll + (r += 0.11);
      const col = write ? THEME.amber : c.last ? THEME.emerald : THEME.textMuted;
      return (
        <Appear key={i} at={when}>
          <rect x={c.x + 3} y={y} width={c.w - 6} height={LH} rx={8} fill={col} fillOpacity={0.2} stroke={col} strokeWidth={2.5} />
          <T x={c.x + c.w / 2} y={y + LH / 2} size={write ? 34 : zh ? 26 : 22} weight={700} color={write || c.last ? col : THEME.textSecondary} mono={write} anchor="middle">{c.ch ?? (zh ? "讀" : "read")}</T>
        </Appear>
      );
    });
  };
  const gapX = (k: number) => LX + WR + k * (9 * RD + WR);

  return (
    <Stage scene={scene}>
      {/* the stray letter comes off */}
      <Appear at={-1} until={event - 0.4}>
        <Box x={0} y={0} w={W} h={150} fill="#060A14" />
        <T x={24} y={30} size={26} weight={700}>{zh ? "Spike 的紀錄" : "Spike log"}</T>
        <line x1={0} x2={W} y1={56} y2={56} stroke={THEME.borderSubtle} strokeWidth={2} />
        <T x={76} y={104} size={32} mono>core   0: 3 0x0000000100000424 (0x00eb2023) mem 0x0000000010000000 0x00000052</T>
        <Stray x={76} y={104 + 110 * off} on={1} size={32} opacity={1 - off} />
      </Appear>
      <g transform={`translate(${184 * large} ${150 * large}) scale(${1 + 0.8 * large})`}>
      <Appear at={event}>
        <CodeCard x={0} y={0} w={800} title={zh ? "比對程式的輸出，節錄" : "output of the comparison tool, excerpt"} lines={REPORT} size={RS} />
      </Appear>
      {readOn > 0 ? (
        <g opacity={readOn}>
          <T x={24} y={194} size={26} weight={700} color={THEME.textSecondary}>{zh ? "讀 UART 的狀態：" : "UART status read:"}</T>
        </g>
      ) : null}
      <Appear at={differ}>
        <rect x={charX(23) - 2} y={64 + RS * 1.55 + 2} width={4 * RS * 0.602 + 4} height={RS * 1.55 - 4} rx={6} fill={THEME.red} fillOpacity={0.24} stroke={THEME.red} strokeWidth={2.5} />
        <rect x={charX(35) - 2} y={64 + RS * 1.55 + 2} width={4 * RS * 0.602 + 4} height={RS * 1.55 - 4} rx={6} fill={THEME.red} fillOpacity={0.24} stroke={THEME.red} strokeWidth={2.5} />
        <T x={charX(25)} y={194} size={28} weight={700} color={THEME.cyan} anchor="middle">RTL</T>
        <T x={charX(37)} y={194} size={28} weight={700} anchor="middle">Spike</T>
      </Appear>
      </g>

      {/* what the program does per character */}
      <Appear at={poll}>
        <CodeCard x={CX} y={0} w={W - CX} title="sw/examples/bsp/bsp.c:17-19" lines={CODE} size={28} />
        <T x={W - 24} y={64 + 1.5 * 28 * 1.55} size={26} weight={700} color={THEME.textSecondary} anchor="end">{zh ? "還不能送：再讀一次狀態" : "not ready: read the status again"}</T>
      </Appear>
      <Appear at={until}>
        <T x={W - 24} y={64 + 2.5 * 28 * 1.55} size={26} weight={700} color={THEME.amber} anchor="end">{zh ? "可以送了：送一個字元" : "ready: send a character"}</T>
      </Appear>

      {/* the lanes */}
      <Appear at={rtl + 0.35}>
        <T x={0} y={RTL_Y + LH / 2} size={32} weight={700} color={THEME.cyan}>CVA6 RTL</T>
        {drawLane(RTL, RTL_Y, rtl + 0.6)}
      </Appear>
      {/* the first bar comes with the sentence, the second with the reads under it: the eleventh cell of the lane */}
      {[0, 1].map((k) => (
        <Appear key={k} at={k ? poll + 11 * 0.11 : takes}>
          <rect x={gapX(k) + 3} y={RTL_Y - 42} width={8 * RD - 6} height={34} rx={6} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.cobalt} strokeWidth={2} />
          <T x={gapX(k) + 4 * RD} y={RTL_Y - 25} size={24} weight={600} anchor="middle">{zh ? "還在送前面的字元" : "still sending earlier characters"}</T>
        </Appear>
      ))}
      <Appear at={spike}>
        <T x={0} y={SPIKE_Y + LH / 2} size={32} weight={700}>Spike</T>
        {drawLane(SPIKE, SPIKE_Y, spike + 0.3)}
      </Appear>
      <Appear at={instant}>
        <T x={640} y={SPIKE_Y + LH / 2} size={28} weight={700} color={THEME.textSecondary}>{zh ? "一寫就算送完" : "sent the moment it is written"}</T>
      </Appear>
      <Appear at={poll}>
        <rect x={1534} y={RTL_Y + 6} width={40} height={40} rx={8} fill={THEME.amber} fillOpacity={0.2} stroke={THEME.amber} strokeWidth={2.5} />
        <T x={1586} y={RTL_Y + 26} size={24} color={THEME.textSecondary}>{zh ? "寫一個字元" : "write a character"}</T>
        <rect x={1534} y={RTL_Y + 62} width={40} height={40} rx={8} fill={THEME.textMuted} fillOpacity={0.2} stroke={THEME.textMuted} strokeWidth={2.5} />
        <T x={1586} y={RTL_Y + 82} size={24} color={THEME.textSecondary}>{zh ? "讀：還不能送" : "read: not ready"}</T>
        <rect x={1534} y={RTL_Y + 118} width={40} height={40} rx={8} fill={THEME.emerald} fillOpacity={0.2} stroke={THEME.emerald} strokeWidth={2.5} />
        <T x={1586} y={RTL_Y + 138} size={24} color={THEME.textSecondary}>{zh ? "讀：可以送" : "read: ready"}</T>
      </Appear>

      {/* all 176 characters */}
      <Appear at={chars}>
        <T x={0} y={508} size={30} weight={700}>{zh ? "印 176 個字元，讀狀態的次數" : "Status reads for 176 characters"}</T>
        <T x={0} y={558} size={32} weight={700} color={THEME.cyan}>CVA6 RTL</T>
        <T x={0} y={616} size={32} weight={700}>Spike</T>
      </Appear>
      <Appear at={n1}>
        <rect x={LX} y={536} width={FULL * grow(n1)} height={44} rx={6} fill={THEME.cyan} fillOpacity={0.55} />
        <T x={LX + FULL + 24} y={558} size={44} weight={700} mono>1,410</T>
      </Appear>
      <Appear at={n2}>
        <rect x={LX} y={594} width={(FULL * 176) / 1410} height={44} rx={6} fill={THEME.textSecondary} fillOpacity={0.7} />
        <T x={LX + (FULL * 176) / 1410 + 24} y={616} size={44} weight={700} mono>176</T>
      </Appear>

      <Appear at={spec}>
        <rect x={0} y={664} width={570} height={64} rx={32} fill={THEME.emerald} fillOpacity={0.16} stroke={THEME.emerald} strokeWidth={3} />
        <T x={32} y={696} size={30} weight={700}>{zh ? "兩邊都沒有違反規格" : "Both follow the specification"}</T>
        <Mark x={522} y={696} ok scale={0.6} />
      </Appear>
      <Appear at={path}>
        <rect x={594} y={664} width={570} height={64} rx={32} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.cobalt} strokeWidth={3} />
        <T x={879} y={696} size={30} weight={700} anchor="middle">{zh ? "程式的路徑取決於裝置有多快" : "The path depends on device speed"}</T>
      </Appear>
      <Appear at={quiet}>
        <rect x={1188} y={664} width={620} height={64} rx={32} fill={THEME.bgCardSolid} stroke={THEME.textPrimary} strokeWidth={4} />
        <T x={1498} y={696} size={30} weight={700} anchor="middle">{zh ? "逐條比對：用不印字的版本" : "So we compare the quiet version"}</T>
      </Appear>
      <Appear at={rtl}>
        <Source>{zh ? "上圖是 RESULT 的第 3 到第 5 個字元，時間未按比例。次數只算 printf 迴圈，本影片實測" : "Shown: characters 3 to 5 of RESULT, time not to scale. Counts are for the printf loop, measured for this video"}</Source>
      </Appear>
    </Stage>
  );
};
