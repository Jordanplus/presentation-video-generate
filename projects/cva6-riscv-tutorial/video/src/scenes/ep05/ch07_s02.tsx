import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, CodeCard, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { KEY, KeyIcon, Padlock } from "./ch07_s01";
import { BOOTS } from "./secure_boot";

const OY = 200;
const OH = 526;
const OW = 880;
const RX = 920;
const RW = W - RX;
/* demo/secure_boot/soc/cva6_otp.sv:65-67 */
const RTL = ["always_ff @(posedge clk_i) begin", "  if (prog_ok) otp_q[prog_idx] <= otp_q[prog_idx] | pwdata_i;", "end"];
const ADV = 0.602;
const OR_COL = RTL[1].indexOf("|");
/* First bytes of the SHA-512 of these texts (printf 'ld a5,0(a4)' | shasum -a 512). */
const HASHES: Array<{ text: string; hash: string }> = [
  { text: "ld a5,0(a4)", hash: "ec9f72e7…" },
  { text: "", hash: "3dfb6241…" },
  { text: "ld a5,8(a4)", hash: "07529015…" },
];

/** Four bits in cells; the ones are lit. */
const Bits: React.FC<{ x: number; y: number; v: string; color?: string }> = ({ x, y, v, color = THEME.cyan }) => (
  <g>
    {v.split("").map((b, i) => (
      <g key={i}>
        <rect x={x + i * 42} y={y - 24} width={42} height={48} fill={b === "1" ? color : THEME.bgCardSolid} fillOpacity={b === "1" ? 0.3 : 1} stroke={THEME.textSecondary} strokeWidth={2} />
        <T x={x + i * 42 + 21} y={y} size={30} weight={700} mono color={b === "1" ? THEME.textPrimary : THEME.textMuted} anchor="middle">
          {b}
        </T>
      </g>
    ))}
  </g>
);

/* Two places that nobody can change afterwards: the boot ROM and the OTP. */
export const Ch07S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    keep: at("放在改不了的地方", "You keep them where"),
    rom: at("檢查程式放在 boot ROM", "The checking code lives"),
    fixed: at("內容在製造時就固定", "It's fixed when"),
    first: at("CPU 重置後", "the CPU's first instruction"),
    otp: at("公鑰的資訊放在 OTP", "The key information goes"),
    once: at("也就是只能燒錄", "one-time programmable"),
    bits: at("每個位元只能", "where bits only go"),
    rtl: at("示範的 RTL 模型", "In the demo's RTL"),
    or: at("把新舊兩個值做 OR", "a write ORs"),
    never: at("所以 1 永遠", "so a 1 can never"),
    enable: at("啟用位元，決定", "an enable bit"),
    hash: at("還有公鑰的雜湊值", "and a hash of the public key"),
    any: at("雜湊是把任意長度", "A hash turns data"),
    same: at("算成固定長度", "into a fixed-length"),
    diff: at("資料改了一點", "Change the data slightly"),
  };
  // The OTP uses the whole width until its RTL needs the right half.
  const wide = 1 - interpolate(sec, [t.rtl - 0.3, t.rtl + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  // Two tall rows until the OTP opens.
  const open = 1 - interpolate(sec, [t.otp - 0.3, t.otp + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const ROM_H = 176 + 176 * open;
  const code = 117 + 90 * open; // middle of the checking code
  const KY = 376; // the public key's row before the OTP
  const ow = OW + (W - OW) * wide;
  const otp = BOOTS[0].otp_after;
  const lx = 200; // left edge of the words
  const cw = (ow - lx - 24) / 4;
  const enabled = useAppear(t.enable);
  const hashed = useAppear(t.hash);
  const word = (i: number, x: number, y: number, on: number) => (
    <g key={i}>
      <rect x={x} y={y} width={cw - 8} height={60} rx={6} fill={THEME.cyan} fillOpacity={0.16 * on} stroke={on ? THEME.cyan : THEME.textMuted} strokeOpacity={0.45 + 0.55 * on} strokeWidth={2.5} />
      <T x={x + (cw - 8) / 2} y={y + 30} size={27} weight={on ? 700 : 500} mono color={on ? THEME.cyan : THEME.textMuted} anchor="middle">
        {on > 0 ? otp[i] : "00000000"}
      </T>
    </g>
  );
  const asked = (x: number, y: number, w: number) => (
    <T x={x + w - 40} y={y} size={34} weight={700} color={THEME.amber} anchor="end">
      {zh ? "被換掉怎麼辦？" : "what if it is swapped?"}
    </T>
  );
  const hy = (i: number) => 606 + i * 48;

  return (
    <Stage scene={scene}>
      {/* the checking code, in the boot ROM */}
      <Box x={0} y={0} w={OW} h={ROM_H} color={THEME.textMuted} fill="none" dashed />
      <Appear at={t.rom}>
        <Box x={0} y={0} w={OW} h={ROM_H} color={THEME.textPrimary} strokeWidth={4} />
        <T x={30} y={42} size={36} weight={700}>
          boot ROM
        </T>
      </Appear>
      <Appear at={t.fixed}>
        <T x={OW - 72} y={42} size={28} weight={600} color={THEME.amber} anchor="end">
          {zh ? "製造時就固定" : "fixed when the chip is made"}
        </T>
        <Padlock x={OW - 58} y={20} scale={1.4} />
      </Appear>
      <rect x={30} y={code - 35} width={340} height={70} rx={10} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textPrimary} strokeWidth={3} />
      <T x={200} y={code} size={32} weight={700} anchor="middle">
        {zh ? "檢查程式" : "checking code"}
      </T>
      <Appear at={-1} until={t.keep}>
        {asked(0, code, OW)}
      </Appear>
      <Appear at={t.keep + 0.3} until={t.fixed}>
        <T x={OW - 40} y={code} size={34} weight={700} anchor="end">
          {zh ? "放在改不了的地方" : "must be unchangeable"}
        </T>
      </Appear>
      <Box x={1300} y={ROM_H / 2 - 50 - 30 * open} w={W - 1300} h={100 + 60 * open} color={THEME.textMuted} strokeWidth={3} />
      <Appear at={-1} until={t.first}>
        <T x={(1300 + W) / 2} y={ROM_H / 2} size={34} weight={700} anchor="middle">
          CPU
        </T>
      </Appear>
      <Appear at={t.first}>
        <Box x={1300} y={ROM_H / 2 - 50 - 30 * open} w={W - 1300} h={100 + 60 * open} color={THEME.cyan} strokeWidth={3} />
        <T x={(1300 + W) / 2} y={ROM_H / 2} size={34} weight={700} anchor="middle">
          {zh ? "CPU 重置之後" : "CPU after reset"}
        </T>
        <Arrow points={[[1292, ROM_H / 2], [OW + 8, ROM_H / 2]]} color={THEME.cyan} width={6} />
        <T x={(OW + 1300) / 2} y={ROM_H / 2 - 30} size={28} weight={700} color={THEME.cyan} anchor="middle">
          {zh ? "第一條指令從這裡來" : "first instruction from here"}
        </T>
      </Appear>

      {/* the public key, whose hash goes into the OTP */}
      <Appear at={-1} until={t.otp - 0.3}>
        <Box x={0} y={KY} w={W} h={350} color={THEME.textMuted} fill="none" dashed />
        <rect x={30} y={KY + 140} width={340} height={70} rx={10} fill={THEME.bgCardSolid} stroke={KEY} strokeWidth={3} />
        <KeyIcon x={90} y={KY + 175} scale={0.8} />
        <T x={225} y={KY + 175} size={32} weight={700} color={KEY} anchor="middle">
          {zh ? "公鑰" : "public key"}
        </T>
        <Appear at={-1} until={t.keep}>
          {asked(0, KY + 175, OW)}
        </Appear>
        <Appear at={t.keep + 0.3}>
          <T x={OW - 40} y={KY + 175} size={34} weight={700} anchor="end">
            {zh ? "放在改不了的地方" : "must be unchangeable"}
          </T>
        </Appear>
      </Appear>
      <Appear at={t.otp + 0.35}>
        <Box x={0} y={OY} w={ow} h={OH} color={THEME.textPrimary} strokeWidth={4} />
        <T x={30} y={OY + 42} size={36} weight={700}>
          OTP
        </T>
        <Appear at={t.once}>
          <T x={124} y={OY + 44} size={28} color={THEME.textSecondary}>
            {zh ? "只能燒錄一次" : "one-time programmable"}
          </T>
        </Appear>
        <Appear at={t.bits}>
          <T x={zh ? 350 : 470} y={OY + 44} size={30} weight={700} mono>
            {"0 → 1"}
          </T>
          <Mark x={zh ? 474 : 594} y={OY + 44} ok scale={0.45} />
          <T x={zh ? 540 : 650} y={OY + 44} size={30} weight={700} mono>
            {"1 → 0"}
          </T>
          <Mark x={zh ? 660 : 770} y={OY + 44} ok={false} scale={0.4} />
        </Appear>
        <T x={30} y={OY + 82 + 38} size={24} color={THEME.textMuted}>
          {zh ? "word 0" : "word 0"}
        </T>
        {word(0, lx, OY + 90, enabled)}
        <Appear at={t.enable}>
          <T x={lx + cw + 14} y={OY + 120} size={28} weight={700}>
            {zh ? "啟用位元：開機要不要檢查" : "enable bit: check at boot?"}
          </T>
        </Appear>
        <T x={30} y={OY + 200} size={24} color={THEME.textMuted}>
          {zh ? "word 1～8" : "words 1–8"}
        </T>
        <Appear at={t.hash}>
          <Lines x={30} y={OY + 268} lines={zh ? ["公鑰的", "雜湊值"] : ["hash of the", "public key"]} size={26} weight={700} anchor="start" />
        </Appear>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => word(i, lx + ((i - 1) % 4) * cw, OY + 176 + Math.floor((i - 1) / 4) * 68, hashed))}
        <T x={30} y={OY + 338} size={24} color={THEME.textMuted}>
          {zh ? "word 9～31" : "words 9–31"}
        </T>
        <rect x={lx} y={OY + 324} width={4 * cw - 8} height={178} rx={6} fill="none" stroke={THEME.textMuted} strokeOpacity={0.45} strokeWidth={2.5} />
        <T x={lx + 2 * cw} y={OY + 413} size={28} color={THEME.textMuted} anchor="middle">
          {zh ? "保留，全部是 0" : "reserved, all zeros"}
        </T>
      </Appear>

      {/* why a 1 stays a 1 */}
      <Appear at={t.rtl + 0.4}>
        <CodeCard x={RX} y={OY} w={RW} title="cva6_otp.sv" lines={RTL} size={22} />
        <T x={W - 24} y={OY + 28} size={22} color={THEME.textMuted} anchor="end">
          {zh ? "模型；產品要換成真正的 OTP" : "a model; a product uses a real OTP"}
        </T>
      </Appear>
      <Appear at={t.or}>
        <rect x={RX + 24 + (OR_COL - 0.6) * 22 * ADV} y={OY + 64 + 34.1 + 1} width={2.2 * 22 * ADV} height={32} rx={5} fill={THEME.cobalt} fillOpacity={0.45} stroke={THEME.cobalt} strokeWidth={3} />
        <T x={RX} y={424} size={26} color={THEME.textSecondary}>
          {zh ? "舊的值" : "old value"}
        </T>
        <T x={RX + 270} y={424} size={26} color={THEME.textSecondary}>
          {zh ? "寫入" : "written"}
        </T>
        <T x={RX + 540} y={424} size={26} color={THEME.textSecondary}>
          {zh ? "結果" : "result"}
        </T>
        {[["0101", "0011", "0111"]].map((r) => (
          <g key={r[0]}>
            <Bits x={RX} y={468} v={r[0]} />
            <T x={RX + 219} y={468} size={28} weight={700} anchor="middle">OR</T>
            <Bits x={RX + 270} y={468} v={r[1]} />
            <T x={RX + 489} y={468} size={32} weight={700} anchor="middle">=</T>
            <Bits x={RX + 540} y={468} v={r[2]} />
          </g>
        ))}
      </Appear>
      <Appear at={t.never}>
        <Bits x={RX} y={526} v="0111" />
        <T x={RX + 219} y={526} size={28} weight={700} anchor="middle">OR</T>
        <Bits x={RX + 270} y={526} v="0000" />
        <T x={RX + 489} y={526} size={32} weight={700} anchor="middle">=</T>
        <Bits x={RX + 540} y={526} v="0111" />
        <T x={W} y={526} size={28} weight={700} color={THEME.emerald} anchor="end">
          {zh ? "1 還是 1" : "1 stays 1"}
        </T>
      </Appear>

      {/* a hash */}
      <Appear at={t.any}>
        <line x1={RX} x2={W} y1={568} y2={568} stroke={THEME.borderSubtle} strokeWidth={2} />
        {HASHES.slice(0, 2).map((h, i) => (
          <g key={i}>
            <T x={RX} y={hy(i)} size={26} mono={i === 0} color={i === 0 ? THEME.textPrimary : THEME.textSecondary} weight={600}>
              {h.text || (zh ? "整個迴圈的四條指令" : "the whole 4-line loop")}
            </T>
            <Arrow points={[[RX + 316, hy(i)], [RX + 384, hy(i)]]} />
          </g>
        ))}
      </Appear>
      <Appear at={t.same}>
        {HASHES.slice(0, 2).map((h, i) => (
          <g key={i}>
            <T x={RX + 404} y={hy(i)} size={28} weight={700} mono color={THEME.cyan}>
              {h.hash}
            </T>
            <T x={W} y={hy(i)} size={26} color={THEME.textSecondary} anchor="end">
              {zh ? "都是 32 byte" : "32 bytes"}
            </T>
          </g>
        ))}
      </Appear>
      <Appear at={t.diff}>
        <T x={RX} y={hy(2)} size={26} mono weight={600}>
          ld a5,<tspan fill={THEME.amber}>8</tspan>(a4)
        </T>
        <Arrow points={[[RX + 316, hy(2)], [RX + 384, hy(2)]]} />
        <T x={RX + 404} y={hy(2)} size={28} weight={700} mono color={THEME.amber}>
          {HASHES[2].hash}
        </T>
        <T x={W} y={hy(2)} size={26} weight={700} color={THEME.amber} anchor="end">
          {zh ? "整個都不同" : "completely different"}
        </T>
      </Appear>
      <Appear at={t.any}>
        <Source>
          {zh ? "OTP 的內容來自示範的紀錄；雜湊用 SHA-512，取前 32 byte，和示範相同" : "OTP contents recorded in the demo; hashes: first 32 bytes of SHA-512, as in the demo"}
        </Source>
      </Appear>
    </Stage>
  );
};
