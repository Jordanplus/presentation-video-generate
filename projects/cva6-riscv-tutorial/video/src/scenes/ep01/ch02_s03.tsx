import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, INSN, Source, Span, Stage, T, useAppear, W, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/* The upper half is to scale: one byte is BYTE wide, a regular instruction 4 bytes. */
const BYTE = W / 16;
const Y = 56;
const BH = 164;
const CODE: Array<{ insn: Insn; text: string; hex: string; from: number; to: number }> = [
  { insn: "ld", text: "a5,0(a4)", hex: "631c", from: 0, to: 0 },
  { insn: "add", text: "a0,a0,a5", hex: "953e", from: 4, to: 2 },
  { insn: "addi", text: "a4,a4,8", hex: "0721", from: 8, to: 4 },
  { insn: "bne", text: "a4,a1,loop", hex: "feb71de3", from: 12, to: 6 },
];
const bits = (hex: string) => [...hex].map((c) => parseInt(c, 16).toString(2).padStart(4, "0")).join("");

/** An instruction as the processor sees it, as wide as it is long. */
const Machine: React.FC<{ x: number; y: number; insn: Insn; hex: string }> = ({ x, y, insn, hex }) => {
  const w = (hex.length / 2) * BYTE;
  return (
    <g>
      <rect x={x + 1.5} y={y} width={w - 3} height={BH} rx={10} fill={THEME.bgCardSolid} />
      <rect x={x + 1.5} y={y} width={w - 3} height={BH} rx={10} fill={INSN[insn]} fillOpacity={0.2} stroke={INSN[insn]} strokeWidth={2.5} />
      <T x={x + w / 2} y={y + 34} size={32} weight={700} color={INSN[insn]} mono anchor="middle">
        {insn}
      </T>
      <T x={x + w / 2} y={y + 84} size={42} weight={700} mono anchor="middle">
        {hex}
      </T>
      <T x={x + w / 2} y={y + 132} size={22} color={THEME.textSecondary} mono anchor="middle">
        {bits(hex)}
      </T>
    </g>
  );
};

const FY = 482; // top of the instructions in the lower half
const FM = FY + BH / 2;

export const Ch02S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const { fps } = useVideoConfig();
  const sec = useCurrentFrame() / fps;
  const machine = at("而是機器碼", "It sees machine code");
  const regular = at("一般指令長 4 個 byte", "A regular RISC-V instruction");
  const compressed = at("縮成 2 個 byte", "into two bytes");
  const twos = at("都是 2 個 byte", "take two bytes each");
  const four = at("只有 bne 是 4 個", "only bne takes four");
  const ten = at("所以一整圈只佔 10 個", "so an iteration fits in ten");
  const decode = at("CVA6 在解碼的時候", "During decode");
  const expand = at("展開成 4 byte", "into its four-byte equivalent");
  const shared = at("後面就不必另外", "so it needs no separate");
  const mixing = at("不過長短混在一起", "Mixing sizes");
  const slide = interpolate(sec, [ten, ten + 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const gone = useAppear(machine);
  const b = (n: number) => (zh ? `${n} byte` : `${n} bytes`);

  return (
    <Stage scene={scene}>
      {/* room for four regular instructions: 16 bytes */}
      {CODE.map((c, i) => (
        <g key={c.insn}>
          <rect x={i * 4 * BYTE + 1.5} y={Y} width={4 * BYTE - 3} height={BH} rx={10} fill="rgba(148,163,184,0.05)" stroke={THEME.textMuted} strokeWidth={2.5} strokeDasharray="10 8" />
          <Appear at={regular} until={ten}>
            <T x={(i * 4 + 2) * BYTE} y={24} size={28} weight={600} color={THEME.textMuted} anchor="middle">
              {zh ? "一般指令 4 byte" : "regular: 4 bytes"}
            </T>
          </Appear>
        </g>
      ))}
      {gone < 1 ? (
        <g opacity={1 - gone}>
          {CODE.map((c, i) => (
            <text key={c.insn} x={(i * 4 + 2) * BYTE} y={Y + BH / 2} fontFamily={THEME.fontMono} fontSize={40} fontWeight={700} fill={INSN[c.insn]} textAnchor="middle" dominantBaseline="central">
              {c.insn}
              <tspan fill={THEME.textPrimary} fontWeight={500}>
                {` ${c.text}`}
              </tspan>
            </text>
          ))}
        </g>
      ) : null}
      <Appear at={ten + 0.8}>
        <T x={14 * BYTE} y={Y + BH / 2 - 24} size={32} weight={700} color={THEME.textMuted} anchor="middle">
          {zh ? "都用一般指令：16 byte" : "all regular: 16 bytes"}
        </T>
        <T x={14 * BYTE} y={Y + BH / 2 + 26} size={32} weight={700} anchor="middle">
          {zh ? "省下 6 byte" : "6 bytes saved"}
        </T>
      </Appear>
      <Appear at={machine}>
        {CODE.map((c) => (
          <Machine key={c.insn} x={(c.from + (c.to - c.from) * slide) * BYTE} y={Y} insn={c.insn} hex={c.hex} />
        ))}
      </Appear>
      <Appear at={compressed} until={twos - 0.3}>
        <T x={0} y={Y + BH + 50} size={32} weight={700}>
          {zh ? "壓縮指令：2 byte，做的事一樣" : "Compressed: 2 bytes, the same work"}
        </T>
      </Appear>
      {CODE.map((c) => (
        <Appear key={c.insn} at={c.insn === "bne" ? four : twos} until={ten}>
          <Span x1={c.from * BYTE + 6} x2={(c.from + c.hex.length / 2) * BYTE - 6} y={Y + BH + 14} label={b(c.hex.length / 2)} color={INSN[c.insn]} />
        </Appear>
      ))}
      <Appear at={ten + 0.8}>
        <Span x1={3} x2={10 * BYTE - 3} y={Y + BH + 26} label={zh ? "一整圈 10 byte" : "one iteration: 10 bytes"} />
      </Appear>
      <Appear at={mixing}>
        {[0, 4, 8, 12, 16].map((n) => (
          <g key={n}>
            <line x1={n * BYTE} x2={n * BYTE} y1={Y - 20} y2={Y} stroke={THEME.textPrimary} strokeWidth={6} />
            <line x1={n * BYTE} x2={n * BYTE} y1={Y + BH} y2={Y + BH + 20} stroke={THEME.textPrimary} strokeWidth={6} />
          </g>
        ))}
        <T x={8 * BYTE} y={16} size={28} weight={700} color={INSN.bne} anchor="middle">
          {zh ? "bne 跨過 4 byte 的邊界：取指令比較麻煩" : "bne crosses a 4-byte boundary: harder to fetch"}
        </T>
      </Appear>

      {/* decode */}
      <g opacity={0.35 + 0.65 * useAppear(decode)}>
        <Box x={296} y={388} w={1112} h={318} color={THEME.borderGlow} fill="rgba(15,23,42,0.6)" />
        <T x={320} y={424} size={34} weight={700}>
          Decode
        </T>
        <T x={466} y={426} size={24} color={THEME.textMuted} mono>
          id_stage.sv
        </T>
        <Box x={320} y={FY} w={322} h={BH} color={THEME.textSecondary} />
        <T x={481} y={FM - 24} size={27} weight={700} mono anchor="middle">
          compressed_decoder
        </T>
        <T x={481} y={FM + 26} size={28} color={THEME.textSecondary} anchor="middle">
          {zh ? "展開壓縮指令" : "expands"}
        </T>
      </g>
      <g opacity={0.35 + 0.65 * useAppear(expand)}>
        <Box x={1214} y={FY} w={172} h={BH} color={THEME.textSecondary} />
        <T x={1300} y={FM} size={30} weight={700} mono anchor="middle">
          decoder
        </T>
      </g>
      <Appear at={decode}>
        <Machine x={0} y={FY} insn="ld" hex="631c" />
        <T x={BYTE} y={FY + BH + 30} size={28} weight={700} color={INSN.ld} anchor="middle">
          {b(2)}
        </T>
        <Arrow points={[[2 * BYTE + 4, FM], [316, FM]]} color={INSN.ld} width={5} />
      </Appear>
      <Appear at={expand}>
        <Arrow points={[[646, FM], [702, FM]]} color={INSN.ld} width={5} />
        <Machine x={706} y={FY} insn="ld" hex="00073783" />
        <T x={706 + 2 * BYTE} y={FY + BH + 30} size={28} weight={700} color={INSN.ld} anchor="middle">
          {zh ? "4 byte，同一件事" : "4 bytes, the same load"}
        </T>
        <Arrow points={[[706 + 4 * BYTE + 4, FM], [1210, FM]]} color={INSN.ld} width={5} />
      </Appear>
      <Appear at={shared}>
        <Arrow points={[[1390, FM], [1464, FM]]} color={INSN.ld} width={5} />
        <Box x={1468} y={FY} w={340} h={BH} color={THEME.emerald} strokeWidth={3} />
        {(zh ? ["運算電路", "只需要一套"] : ["arithmetic hardware:", "one set is enough"]).map((l, k) => (
          <T key={l} x={1638} y={FM - 22 + k * 44} size={zh ? 34 : 30} weight={700} anchor="middle">
            {l}
          </T>
        ))}
      </Appear>
      <Appear at={machine}>
        <Source>{zh ? "上半部依長度比例繪製；機器碼來自範例程式的反組譯，4 byte 的 ld 依 compressed_decoder.sv 的規則展開" : "Upper half drawn to scale; machine code from the disassembly of the example, the 4-byte ld expanded by the rule in compressed_decoder.sv"}</Source>
      </Appear>
    </Stage>
  );
};
