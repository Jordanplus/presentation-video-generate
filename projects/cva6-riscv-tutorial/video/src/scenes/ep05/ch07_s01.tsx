import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Stage, T, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { File } from "../ep04/ch04_s01";

/* The vendor's key pair and what is made with it: one colour in the whole chapter. */
export const KEY = "#60A5FA";

/** A key, 84 wide, centred on x and y; the private key is filled, the public one an outline. */
export const KeyIcon: React.FC<{ x: number; y: number; scale?: number; filled?: boolean; color?: string; dashed?: boolean }> = ({ x, y, scale = 1, filled = false, color = KEY, dashed = false }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path
      d="M-4,-7 H42 V16 H31 V7 H21 V16 H10 V7 H-4 A21,21 0 1 1 -4,-7 Z M-30,0 A7,7 0 1 0 -16,0 A7,7 0 1 0 -30,0 Z"
      fill={filled ? color : THEME.bgCardSolid}
      fillRule="evenodd"
      stroke={color}
      strokeWidth={4}
      strokeLinejoin="round"
      strokeDasharray={dashed ? "7 6" : undefined}
    />
  </g>
);

/** A signature: a pen and what it has written, 72 wide, centred on x and y. Not a key: the private key never leaves the vendor. */
export const SignIcon: React.FC<{ x: number; y: number; scale?: number; color?: string }> = ({ x, y, scale = 1, color = KEY }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={color} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-36,22 C-28,2 -18,2 -20,18 C-21,30 -10,28 -6,20 C-2,12 4,14 4,22 C5,30 14,26 18,22 H36" fill="none" />
    <path transform="translate(-4 8) rotate(42)" d="M0,0 L-8,-15 V-52 H8 V-15 Z" fill={color} />
  </g>
);

/** The padlock of the demo scenes, 24 wide and 30 high at scale 1; x and y are its top left corner. */
export const Padlock: React.FC<{ x: number; y: number; scale?: number; color?: string }> = ({ x, y, scale = 1, color = THEME.amber }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M5,13 v-5 a7,7 0 0 1 14,0 v5" fill="none" stroke={color} strokeWidth={3.5} />
    <rect x={0} y={12} width={24} height={18} rx={3} fill={color} />
  </g>
);

/** Somebody: head and shoulders, 110 wide and 118 high, centred on x, from y on down. */
export const Person: React.FC<{ x: number; y: number; color?: string }> = ({ x, y, color = THEME.textSecondary }) => (
  <g fill={color} fillOpacity={0.24} stroke={color} strokeWidth={4} strokeLinejoin="round">
    <circle cx={x} cy={y + 30} r={27} />
    <path d={`M${x - 54},${y + 118} C${x - 54},${y + 58} ${x + 54},${y + 58} ${x + 54},${y + 118} Z`} />
  </g>
);

/** The bytes of an image; `bad` are changed ones. */
export const Bytes: React.FC<{ x: number; y: number; n: number; size: number; bad?: number[]; color?: string }> = ({ x, y, n, size, bad = [], color = THEME.textSecondary }) => (
  <g>
    {Array.from({ length: n }, (_, k) => (
      <rect key={k} x={x + k * size} y={y} width={size} height={size} fill={bad.includes(k) ? THEME.red : THEME.cobalt} fillOpacity={bad.includes(k) ? 0.9 : 0.28} stroke={color} strokeWidth={2} />
    ))}
  </g>
);

/** What the vendor's private key makes: a plate that travels with the image. */
export const SignaturePlate: React.FC<{ x: number; y: number; w: number; h?: number; label: string; size?: number }> = ({ x, y, w, h = 56, label, size = 26 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={8} fill={KEY} fillOpacity={0.2} stroke={KEY} strokeWidth={2.5} />
    <SignIcon x={x + 38} y={y + h / 2 + 2} scale={0.6} />
    <T x={x + (w + 64) / 2} y={y + h / 2} size={size} weight={700} color={KEY} anchor="middle">
      {label}
    </T>
  </g>
);

const FX = 734;
const FW = 340;
const FH = 300;
const CX = 1168;

/* The image between the vendor and the chip, who may swap it, and the signature that shows it. */
export const Ch07S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    real: at("真的是原廠的嗎", "really the vendor's"),
    name: at("這個檔案叫", "That file is called"),
    who: at("拿得到板子的人", "anyone who can get at"),
    swap: at("可能把它換掉", "might swap it"),
    sign: at("原廠用自己保管", "The vendor signs"),
    priv: at("私鑰簽章", "private key that stays"),
    pub: at("晶片用公開的公鑰", "a public key verifies"),
    ok: at("公鑰驗證", "verifies it"),
    change: at("映像檔改了一個", "Change even one byte"),
    bad: at("簽章就對不上", "the signature no longer"),
    without: at("沒有私鑰", "Without the private key"),
    none: at("也做不出新的", "nobody can make"),
    demo: at("這個專案在", "This project built"),
    ed: at("用 Ed25519", "using Ed25519"),
    soc: at("示範的 SoC", "The demo SoC"),
    core: at("但用到的保護", "but the protection"),
  };
  // Vendor and chip use the whole height until the scope of the demo needs the bottom.
  const tall = 1 - interpolate(sec, [t.demo, t.demo + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const PH = 456 + 290 * tall;
  const MID = 190 + 70 * tall; // the row of vendor, image and chip
  const FY = MID - 150;
  const keyY = 384 + 214 * tall;
  const op = (x: number, label: string) => (
    <g>
      <Box x={x} y={MID - 50} w={200} h={100} color={KEY} strokeWidth={3} />
      <T x={x + 100} y={MID} size={36} weight={700} anchor="middle">
        {label}
      </T>
    </g>
  );
  const middle = (bad: number[], swapped = false) => (
    <File x={FX} y={FY} w={FW} h={FH} color={swapped ? THEME.red : THEME.textPrimary} strokeWidth={swapped ? 4 : 3}>
      <Bytes x={FX + 26} y={FY + 116} n={8} size={36} bad={bad} color={swapped ? THEME.red : undefined} />
      <T x={FX + 26} y={FY + 182} size={swapped && !zh ? 24 : 26} color={swapped ? THEME.red : THEME.textSecondary} weight={swapped ? 700 : 500}>
        {swapped ? (zh ? "別人的程式" : "someone else's program") : zh ? "開機時載入的程式" : "loaded at boot"}
      </T>
    </File>
  );
  const result = (y: number, label: string, ok: boolean, word: string) => {
    const c = ok ? THEME.emerald : THEME.red;
    return (
      <g>
        <Box x={1452} y={y} w={330} h={92} color={c} fill={ok ? THEME.emeraldBg : THEME.redBg} strokeWidth={3} />
        <T x={1472} y={y + 28} size={24} color={THEME.textPrimary}>
          {label}
        </T>
        <T x={1472} y={y + 64} size={26} weight={700} color={c}>
          {word}
        </T>
        <Mark x={1744} y={y + 46} ok={ok} scale={0.6} />
      </g>
    );
  };

  return (
    <Stage scene={scene}>
      <Box x={0} y={0} w={640} h={PH} />
      <T x={30} y={44} size={36} weight={700}>
        {zh ? "原廠" : "Vendor"}
      </T>
      <Box x={CX} y={0} w={W - CX} h={PH} />
      <T x={CX + 30} y={44} size={36} weight={700}>
        {zh ? "晶片" : "Chip"}
      </T>

      {/* the program at the vendor's */}
      <File x={30} y={MID - 98} w={210} h={196}>
        <Bytes x={49} y={MID - 40} n={8} size={19} />
        <T x={49} y={MID + 14} size={26} weight={600}>
          {zh ? "程式" : "program"}
        </T>
      </File>
      <Appear at={-1} until={t.sign}>
        <Arrow points={[[248, MID], [FX - 8, MID]]} width={4} />
      </Appear>

      {/* the image on its way to the chip */}
      {middle([])}
      <Appear at={t.name}>
        <T x={FX + 26} y={FY + 62} size={36} weight={700}>
          {zh ? "開機映像檔" : "boot image"}
        </T>
      </Appear>
      <Arrow points={[[FX + FW + 8, MID], [CX + 24, MID]]} width={4} />
      <Appear at={-1} until={t.sign}>
        <Appear at={-1} until={t.real - 0.6}>
          <Box x={CX + 30} y={MID - 78} w={W - CX - 60} h={156} color={THEME.textMuted} strokeWidth={3} />
          <T x={(CX + W) / 2} y={MID} size={36} weight={700} anchor="middle">
            {zh ? "載入，然後執行" : "loads it, then runs it"}
          </T>
        </Appear>
        <Appear at={t.real - 0.3}>
          <Box x={CX + 30} y={MID - 78} w={W - CX - 60} h={156} color={THEME.amber} strokeWidth={3} />
          <T x={(CX + W) / 2} y={MID} size={zh ? 42 : 40} weight={700} color={THEME.amber} anchor="middle">
            {zh ? "真的是原廠的嗎？" : "Really the vendor's?"}
          </T>
        </Appear>
      </Appear>

      {/* somebody swaps it */}
      <Appear at={t.who} until={t.sign}>
        <Person x={FX + FW / 2} y={516} color={THEME.red} />
        <Lines x={FX + FW / 2} y={684} lines={zh ? ["拿得到板子的人"] : ["anyone who can", "get at the board"]} size={30} weight={700} />
      </Appear>
      <Appear at={t.swap} until={t.sign}>
        <Arrow points={[[FX + FW / 2, 506], [FX + FW / 2, FY + FH + 10]]} color={THEME.red} width={5} />
        <T x={FX + FW / 2 + 24} y={466} size={30} weight={700} color={THEME.red}>
          {zh ? "換掉" : "swap"}
        </T>
        {middle([0, 1, 2, 3, 4, 5, 6, 7], true)}
        <T x={FX + 26} y={FY + 62} size={36} weight={700} color={THEME.red}>
          {zh ? "開機映像檔" : "boot image"}
        </T>
      </Appear>

      {/* sign */}
      <Appear at={t.sign}>
        <Arrow points={[[248, MID], [362, MID]]} width={4} />
        {op(370, zh ? "簽章" : "Sign")}
      </Appear>
      <Appear at={t.priv}>
        <KeyIcon x={470} y={keyY} scale={1.35} filled />
        <Arrow points={[[470, keyY - 40], [470, MID + 58]]} color={KEY} width={4} />
        <T x={390} y={keyY - 18} size={32} weight={700} color={KEY} anchor="end">
          {zh ? "私鑰" : "private key"}
        </T>
        <T x={390} y={keyY + 22} size={26} color={THEME.textSecondary} anchor="end">
          {zh ? "原廠自己保管" : "stays secret"}
        </T>
      </Appear>
      <Appear at={t.priv + 0.7}>
        <Arrow points={[[578, MID], [FX - 8, MID]]} color={KEY} width={4} />
        <Appear at={-1} until={t.ed}>
          <SignaturePlate x={FX + 26} y={FY + 220} w={288} label={zh ? "簽章" : "signature"} />
        </Appear>
        <Appear at={t.ed}>
          <SignaturePlate x={FX + 26} y={FY + 220} w={288} label={zh ? "Ed25519 簽章" : "Ed25519 signature"} size={zh ? 26 : 22} />
        </Appear>
      </Appear>

      {/* verify */}
      <Appear at={t.pub}>
        {op(1200, zh ? "驗證" : "Verify")}
        <KeyIcon x={1300} y={keyY} scale={1.35} />
        <Arrow points={[[1300, keyY - 40], [1300, MID + 58]]} color={KEY} width={4} />
        <T x={1380} y={keyY - 18} size={32} weight={700} color={KEY}>
          {zh ? "公鑰" : "public key"}
        </T>
        <T x={1380} y={keyY + 22} size={26} color={THEME.textSecondary}>
          {zh ? "可以公開" : "no need to hide it"}
        </T>
      </Appear>
      <Appear at={t.ok + 0.3}>
        <Arrow points={[[1404, MID], [1446, MID]]} width={4} />
        {result(MID - 100, zh ? "一個 byte 都沒改" : "nothing changed", true, zh ? "簽章相符" : "signature matches")}
      </Appear>

      {/* one byte changed */}
      <Appear at={t.change} until={t.demo}>
        <Bytes x={FX + 26} y={FY + 116} n={8} size={36} bad={[5]} />
        <Arrow points={[[FX + 26 + 5.5 * 36, FY + 78], [FX + 26 + 5.5 * 36, FY + 112]]} color={THEME.red} width={4} />
      </Appear>
      <Appear at={t.bad}>{result(MID + 8, zh ? "改了 1 個 byte" : "one byte changed", false, zh ? "對不上" : "no match")}</Appear>
      <Appear at={t.without} until={t.demo}>
        <Person x={FX + 84} y={506} color={THEME.textSecondary} />
        <KeyIcon x={FX + 240} y={568} scale={1.5} color={THEME.textMuted} dashed />
        <Mark x={FX + 240} y={568} ok={false} scale={1.2} />
        <T x={FX + FW / 2} y={664} size={32} weight={700} anchor="middle">
          {zh ? "沒有私鑰" : "no private key"}
        </T>
      </Appear>
      <Appear at={t.none} until={t.demo}>
        <T x={FX + FW / 2} y={712} size={30} weight={700} color={THEME.red} anchor="middle">
          {zh ? "做不出新的簽章" : "no new signature"}
        </T>
      </Appear>

      {/* what belongs to the demo, and what the core has anyway */}
      <Appear at={t.demo + 0.6}>
        <Box x={0} y={486} w={W} h={260} color={THEME.amber} fill="none" dashed strokeWidth={3} />
        <T x={30} y={520} size={30} weight={700} color={THEME.amber}>
          {zh ? "示範的 SoC" : "Demo SoC"}
        </T>
        <Box x={30} y={552} w={1010} h={168} color={THEME.textPrimary} strokeWidth={3} />
        <T x={56} y={586} size={30} weight={700}>
          core complex
        </T>
      </Appear>
      <Appear at={t.soc}>
        <T x={1014} y={586} size={26} weight={600} color={THEME.textSecondary} anchor="end">
          {zh ? "交付的部分" : "what is delivered"}
        </T>
        {["OTP", "secure boot ROM"].map((s, i) => (
          <g key={s}>
            <Box x={[1090, 1330][i]} y={552} w={[210, 448][i]} h={168} color={THEME.amber} dashed strokeWidth={3} />
            <T x={[1195, 1554][i]} y={614} size={34} weight={700} anchor="middle">
              {s}
            </T>
            <T x={[1195, 1554][i]} y={664} size={26} color={THEME.amber} weight={600} anchor="middle">
              {zh ? "示範用" : "demo only"}
            </T>
          </g>
        ))}
      </Appear>
      <Appear at={t.core}>
        {(zh ? ["PMP 的上鎖位元", "特權模式", "重置後的起點"] : ["PMP lock bit", "privilege modes", "reset address"]).map((s, i) => (
          <g key={s}>
            <rect x={56 + i * 322} y={624} width={306} height={72} rx={10} fill={THEME.cobalt} fillOpacity={0.3} stroke={THEME.cobalt} strokeWidth={3} />
            <T x={209 + i * 322} y={660} size={30} weight={700} anchor="middle">
              {s}
            </T>
          </g>
        ))}
      </Appear>
    </Stage>
  );
};
