import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, cueAt, INSN, Stage, T, useAppear, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

const RX = 380;
const RW = 940;
const RH = 100;
const PITCH = 142;
const y = (pos: number) => 52 + pos * PITCH;
const READ_X = RX + 474;
const WRITE_X = RX + 760;
const CHIP = { w: 92, h: 56 };

const CODE: Record<Insn, string> = { ld: "a5,0(a4)", add: "a0,a0,a5", addi: "a4,a4,8", bne: "a4,a1,loop" };
const REGS: Record<Insn, { reads: string[]; writes: string[] }> = {
  ld: { reads: ["a4"], writes: ["a5"] },
  add: { reads: ["a0", "a5"], writes: ["a0"] },
  addi: { reads: ["a4"], writes: ["a4"] },
  bne: { reads: ["a4", "a1"], writes: [] },
};

/** From one edge of a row around to the same edge of a later row. */
const Dependence: React.FC<{ x: number; y1: number; y2: number; bulge: number; color: string }> = ({ x, y1, y2, bulge, color }) => {
  const s = Math.sign(bulge);
  return (
    <g>
      <path d={`M${x},${y1} C${x + bulge},${y1} ${x + bulge},${y2} ${x + s * 14},${y2}`} fill="none" stroke={color} strokeWidth={7} />
      <polygon points={`${x},${y2} ${x + s * 24},${y2 - 14} ${x + s * 24},${y2 + 14}`} fill={color} />
    </g>
  );
};

export const Ch05S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const { fps } = useVideoConfig();
  const sec = useCurrentFrame() / fps;
  const write = at("把讀到的數放進 a5", "puts a number into a5");
  const read = at("下一條 add 馬上要用", "and the very next instruction, add");
  const rule = at("前面寫、後面讀", "When one instruction writes");
  const wait = at("後面那條一定要等", "the later one must wait");
  const look = at("再看 addi", "Now look at addi");
  const none = at("跟 a5 和 a0", "not a5 or a0");
  const old = at("而 ld 排在它前面", "and the ld ahead of it");
  const swap = at("所以 addi 可以排到", "So addi can move");
  const same = at("答案不會變", "without changing the answer");
  const updated = at("bne 要比較的", "bne needs the updated");
  const after = at("一定要排在 addi 後面", "so it stays behind addi");
  const between = at("中間隔了一條", "an unrelated instruction now sits");
  const moved = interpolate(sec, [swap + 0.2, swap + 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pos: Record<Insn, number> = { ld: 0, add: 1 + moved, addi: 2 - moved, bne: 3 };
  const mid = (insn: Insn) => y(pos[insn]) + RH / 2;
  const focus = useAppear(look) * (1 - useAppear(updated)) + useAppear(between);
  const chips: Record<string, number> = {
    "ld-w-a5": useAppear(write),
    "add-r-a5": useAppear(read),
    "addi-r-a4": useAppear(look),
    "addi-w-a4": useAppear(look),
    "ld-r-a4": useAppear(old),
    "bne-r-a4": useAppear(updated),
  };

  const Chip: React.FC<{ id: string; x: number; y: number; reg: string; color: string }> = ({ id, x, y: cy, reg, color }) => {
    const on = chips[id] ?? 0;
    return (
      <g>
        <rect x={x} y={cy - CHIP.h / 2} width={CHIP.w} height={CHIP.h} rx={10} fill="#0B1222" stroke="rgba(148,163,184,0.5)" strokeWidth={2} />
        <rect x={x} y={cy - CHIP.h / 2} width={CHIP.w} height={CHIP.h} rx={10} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={5} opacity={on} />
        <T x={x + CHIP.w / 2} y={cy} size={32} weight={700} mono anchor="middle">
          {reg}
        </T>
      </g>
    );
  };
  /* A register keeps one colour here, the one of the instruction that writes it. */
  const regColor: Record<string, string> = { a5: INSN.ld, a4: INSN.addi };

  return (
    <Stage scene={scene}>
      <T x={READ_X + 100} y={24} size={28} color={THEME.textMuted} anchor="middle">
        {zh ? "讀" : "reads"}
      </T>
      <T x={WRITE_X + CHIP.w / 2} y={24} size={28} color={THEME.textMuted} anchor="middle">
        {zh ? "寫" : "writes"}
      </T>
      {(["ld", "add", "bne", "addi"] as const).map((insn) => (
        <g key={insn}>
          <rect x={RX} y={y(pos[insn])} width={RW} height={RH} rx={10} fill={THEME.bgCardSolid} />
          <rect x={RX} y={y(pos[insn])} width={RW} height={RH} rx={10} fill={INSN[insn]} fillOpacity={0.2} stroke={INSN[insn]} strokeWidth={insn === "addi" ? 2.5 + 4 * focus : 2.5} />
          <T x={RX + 32} y={mid(insn)} size={38} weight={700} color={INSN[insn]} mono>
            {insn}
          </T>
          <T x={RX + 156} y={mid(insn)} size={38} mono>
            {CODE[insn]}
          </T>
          {REGS[insn].reads.map((r, k) => (
            <Chip key={r} id={`${insn}-r-${r}`} x={READ_X + k * (CHIP.w + 16)} y={mid(insn)} reg={r} color={regColor[r] ?? THEME.textMuted} />
          ))}
          {REGS[insn].writes.map((r) => (
            <Chip key={r} id={`${insn}-w-${r}`} x={WRITE_X} y={mid(insn)} reg={r} color={regColor[r] ?? THEME.textMuted} />
          ))}
        </g>
      ))}

      {/* ld writes a5, add reads it */}
      <Appear at={read}>
        <Dependence x={RX - 6} y1={mid("ld")} y2={mid("add")} bulge={-130 - 40 * moved} color={INSN.ld} />
      </Appear>
      <Appear at={read}>
        <T x={RX - 50 - 14 * moved} y={(mid("ld") + mid("add")) / 2} size={36} weight={700} color={INSN.ld} mono anchor="middle">
          a5
        </T>
      </Appear>
      <Appear at={wait}>
        <T x={RX - 40} y={mid("add") + 42} size={28} weight={700} color={INSN.ld} anchor="end">
          {zh ? "add 要等 a5" : "add waits for a5"}
        </T>
      </Appear>
      <Appear at={between}>
        {(zh ? ["中間隔了", "一條不相干", "的指令"] : ["an unrelated", "instruction", "in between"]).map((l, k) => (
          <T key={l} x={0} y={y(1) + RH / 2 + (k - 1) * 40} size={30} weight={700} color={INSN.addi}>
            {l}
          </T>
        ))}
      </Appear>

      {/* what addi has to do with the others */}
      <Appear at={look} until={swap}>
        <T x={RX + RW + 28} y={mid("addi") - 20} size={30} weight={700} color={INSN.addi}>
          {zh ? "只讀寫 a4" : "touches only a4"}
        </T>
      </Appear>
      <Appear at={none} until={swap}>
        <T x={RX + RW + 28} y={mid("addi") + 24} size={28} color={THEME.textSecondary}>
          {zh ? "跟 a5、a0 無關" : "not a5, not a0"}
        </T>
      </Appear>
      <Appear at={old}>
        <T x={RX + RW + 28} y={mid("ld") - 20} size={30} weight={700} color={INSN.ld}>
          {zh ? "用的是還沒加 8 的 a4" : "uses a4 before the + 8"}
        </T>
        <T x={RX + RW + 28} y={mid("ld") + 24} size={28} color={THEME.textSecondary}>
          {zh ? "排在 addi 前面" : "it comes before addi"}
        </T>
      </Appear>

      {/* addi writes a4, bne reads it */}
      <Appear at={updated}>
        <Dependence x={RX + RW + 6} y1={mid("addi")} y2={mid("bne")} bulge={170} color={INSN.addi} />
        <T x={RX + RW + 64} y={(mid("addi") + mid("bne")) / 2} size={36} weight={700} color={INSN.addi} mono anchor="middle">
          a4
        </T>
        <T x={RX + RW + 156} y={(mid("addi") + mid("bne")) / 2} size={30} weight={700} color={INSN.addi}>
          {zh ? "加過 8 的 a4" : "a4 after the + 8"}
        </T>
      </Appear>
      <Appear at={after}>
        <T x={RX + RW + 40} y={mid("bne") + 42} size={28} weight={700} color={INSN.addi}>
          {zh ? "bne 排在 addi 後面" : "bne stays behind addi"}
        </T>
      </Appear>

      <Appear at={rule}>
        <T x={RX} y={654} size={34} weight={700}>
          {zh ? "資料相依：前面寫、後面讀同一個暫存器" : "Data dependence: an earlier write, a later read, same register"}
        </T>
      </Appear>
      <Appear at={same}>
        <polyline points={`${RX + 2},718 ${RX + 16},734 ${RX + 42},700`} fill="none" stroke={THEME.emerald} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <T x={RX + 62} y={716} size={32} weight={700} color={THEME.emerald}>
          {zh ? "addi 移到 add 前面：答案不變" : "addi moved ahead of add: same answer"}
        </T>
      </Appear>
    </Stage>
  );
};
