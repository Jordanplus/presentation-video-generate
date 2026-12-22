import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, cueAt, INSN, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/* One colour per register of the loop: that of the instruction that writes it; a1 is only compared, by bne. */
export const REG = { a5: INSN.ld, a0: INSN.add, a4: INSN.addi, a1: INSN.bne } as const;
export type Reg = keyof typeof REG;

/** The name of a register that holds an address: a small plate, to stand next to what it points at. */
export const RegTag: React.FC<{ x: number; y: number; reg: Reg; ghost?: boolean }> = ({ x, y, reg, ghost = false }) => (
  <g opacity={ghost ? 0.5 : 1}>
    <rect x={x - 34} y={y - 22} width={68} height={44} rx={22} fill={ghost ? "none" : REG[reg]} fillOpacity={0.2} stroke={REG[reg]} strokeWidth={2.5} strokeDasharray={ghost ? "6 6" : undefined} />
    <T x={x} y={y} size={28} weight={700} color={REG[reg]} mono anchor="middle">
      {reg}
    </T>
  </g>
);

/* The register file: 32 rows between TOP and BOTTOM; the rows in use grow. */
const RX = 80;
const RW = 510;
const RR = RX + RW;
const TOP = 74;
const BOTTOM = 556;
const USED: Record<number, Reg> = { 10: "a0", 11: "a1", 14: "a4", 15: "a5" };

/* Memory: 12 rows of 56, the array in rows 2 to 6. */
const MX = 1236;
const MW = 400;
const MH = 56;
const memY = (i: number) => TOP + i * MH;
const ARRAY = ["1", "2", "3", "…", "64"];

export const Ch02S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const { fps } = useVideoConfig();
  const sec = useCurrentFrame() / fps;
  const grow = (t: number) => interpolate(sec, [t, t + 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const inReg = useAppear(at("資料要先放進暫存器", "the data has to be in a register"));
  const memAt = at("記憶體大得多", "Memory is far bigger");
  const mem = useAppear(memAt);
  const zeroAt = at("其中第 0 個永遠是 0", "register zero always");
  const direct = at("不能直接拿來相加", "you can't add numbers");
  const load = at("要先用 load", "You load them");
  const compute = at("算完之後", "compute, then store");
  const store = at("再用 store", "then store the result");
  const four = at("我們的迴圈用到四個", "Our loop uses four");
  const roles: Record<Reg, { t: number; text: string }> = {
    a0: { t: at("a0 放目前的總和", "a0 holds"), text: zh ? "目前的總和" : "running total" },
    a4: { t: at("a4 放下一個元素", "a4 holds"), text: zh ? "下一個元素的位址" : "address of the next element" },
    a5: { t: at("a5 放剛讀進來", "a5 holds"), text: zh ? "剛讀進來的數" : "number just read" },
    a1: { t: at("a1 放陣列結尾", "a1 holds"), text: zh ? "陣列結尾的位址" : "address of the array end" },
  };
  const g4 = grow(four);
  const g0 = grow(zeroAt);
  const weight = (i: number) => (USED[i] ? 1 + 6 * g4 : i === 0 ? 1 + (1.5 + 2.3 * g4) * g0 : 1);
  const unit = (BOTTOM - TOP) / Array.from({ length: 32 }, (_, i) => weight(i)).reduce((a, b) => a + b, 0);
  let y = TOP;
  const rows = Array.from({ length: 32 }, (_, i) => {
    const r = { i, y, h: weight(i) * unit };
    y += r.h;
    return r;
  });
  const back = rows[23].y + rows[23].h / 2;
  const x15 = rows[15].y + rows[15].h / 2;
  const aluMid = RX + RW / 2;

  return (
    <Stage scene={scene}>
      {/* registers */}
      <T x={RX} y={18} size={36} weight={700}>
        {zh ? "暫存器" : "Registers"}
      </T>
      <Appear at={at("有 32 個整數暫存器", "thirty-two integer registers")}>
        <T x={RR} y={20} size={28} weight={700} color={THEME.textSecondary} anchor="end">
          {zh ? "32 個" : "32 of them"}
        </T>
      </Appear>
      <Appear at={at("每個都是 64 位元", "sixty-four bits")}>
        <Arrow points={[[aluMid - 60, 54], [RX, 54]]} />
        <Arrow points={[[aluMid + 60, 54], [RR, 54]]} />
        <T x={aluMid} y={54} size={24} weight={600} color={THEME.textSecondary} anchor="middle">
          {zh ? "64 bit" : "64 bits"}
        </T>
      </Appear>
      <g opacity={0.45 + 0.55 * inReg}>
        {rows.map((r) => {
          const reg = USED[r.i];
          return (
            <g key={r.i}>
              <rect x={RX} y={r.y + 1} width={RW} height={r.h - 2} rx={Math.min(8, r.h / 4)} fill={reg && g4 > 0 ? REG[reg] : THEME.textMuted} fillOpacity={0.2} stroke={reg && g4 > 0 ? REG[reg] : THEME.textMuted} strokeWidth={reg && g4 > 0 ? 2.5 : 1.5} />
              {reg && g4 >= 1 ? (
                <>
                  <T x={RX + 22} y={r.y + r.h / 2} size={34} weight={700} color={REG[reg]} mono>
                    {reg}
                  </T>
                  <Appear at={roles[reg].t}>
                    <T x={RX + 96} y={r.y + r.h / 2} size={28} color={THEME.textPrimary}>
                      {roles[reg].text}
                    </T>
                  </Appear>
                </>
              ) : null}
            </g>
          );
        })}
        {[0, 31].map((i) => (
          <T key={i} x={RX - 12} y={rows[i].y + rows[i].h / 2} size={24} mono color={THEME.textMuted} anchor="end">
            {`x${i}`}
          </T>
        ))}
      </g>
      <Appear at={zeroAt + 0.5}>
        <T x={aluMid} y={rows[0].y + rows[0].h / 2} size={26} weight={700} mono anchor="middle">
          0
        </T>
      </Appear>
      <Appear at={four + 0.6}>
        {[10, 11, 14, 15].map((i) => (
          <T key={i} x={RX - 12} y={rows[i].y + rows[i].h / 2} size={24} mono color={THEME.textMuted} anchor="end">
            {`x${i}`}
          </T>
        ))}
      </Appear>

      {/* the ALU: only registers go in and come out */}
      <polygon
        points={`${aluMid - 150},622 ${aluMid - 30},622 ${aluMid},648 ${aluMid + 30},622 ${aluMid + 150},622 ${aluMid + 96},716 ${aluMid - 96},716`}
        fill={THEME.cobalt}
        fillOpacity={0.28}
        stroke={THEME.textSecondary}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <T x={aluMid} y={682} size={34} weight={700} anchor="middle">
        ALU
      </T>
      <Appear at={compute}>
        <Arrow points={[[aluMid - 90, BOTTOM + 6], [aluMid - 90, 616]]} color={THEME.textPrimary} width={4} />
        <Arrow points={[[aluMid + 90, BOTTOM + 6], [aluMid + 90, 616]]} color={THEME.textPrimary} width={4} />
        <Arrow points={[[aluMid, 718], [aluMid, 746], [6, 746], [6, back], [RX - 4, back]]} color={THEME.textPrimary} width={4} />
        <T x={aluMid} y={590} size={28} weight={700} anchor="middle">
          {zh ? "2 運算" : "2 compute"}
        </T>
      </Appear>

      {/* memory */}
      <g opacity={0.3 + 0.7 * mem}>
        <T x={MX} y={18} size={36} weight={700}>
          {zh ? "記憶體" : "Memory"}
        </T>
        <rect x={MX} y={TOP} width={MW} height={12 * MH} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2.5} />
        {Array.from({ length: 11 }, (_, i) => (
          <line key={i} x1={MX} x2={MX + MW} y1={memY(i + 1)} y2={memY(i + 1)} stroke={THEME.textMuted} strokeOpacity={0.45} strokeWidth={1.5} />
        ))}
        {[0, 11].map((i) => (
          <T key={i} x={MX + MW / 2} y={memY(i) + MH / 2 - 4} size={34} weight={700} color={THEME.textMuted} anchor="middle">
            …
          </T>
        ))}
        {ARRAY.map((v, i) => (
          <g key={v}>
            <rect x={MX} y={memY(i + 2)} width={MW} height={MH} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
            <T x={MX + MW / 2} y={memY(i + 2) + MH / 2 - (v === "…" ? 4 : 0)} size={34} weight={700} mono={v !== "…"} anchor="middle">
              {v}
            </T>
          </g>
        ))}
        <polyline points={`${MX + MW + 8},${memY(2)} ${MX + MW + 22},${memY(2)} ${MX + MW + 22},${memY(7)} ${MX + MW + 8},${memY(7)}`} fill="none" stroke={THEME.textSecondary} strokeWidth={3} />
        {(zh ? ["陣列：", "64 個數"] : ["array of", "64 numbers"]).map((l, k) => (
          <T key={l} x={MX + MW + 36} y={(memY(2) + memY(7)) / 2 - 18 + k * 36} size={26} weight={600} color={THEME.textSecondary}>
            {l}
          </T>
        ))}
      </g>
      <Appear at={memAt}>
        <T x={MX + (zh ? 130 : 152)} y={20} size={26} color={THEME.textSecondary}>
          {zh ? "大得多，但比較慢" : "far bigger, but slower"}
        </T>
      </Appear>

      <Appear at={direct}>
        <Arrow points={[[MX - 6, 690], [aluMid + 126, 690]]} color={THEME.red} width={4} dashed />
        <path d="M876,668 l44,44 m0,-44 l-44,44" stroke={THEME.red} strokeWidth={9} strokeLinecap="round" />
        <T x={898} y={738} size={26} weight={600} color={THEME.red} anchor="middle">
          {zh ? "記憶體裡的數，不能直接相加" : "numbers in memory can't be added directly"}
        </T>
      </Appear>
      <Appear at={load}>
        <Arrow points={[[MX - 6, memY(2) + 28], [680, memY(2) + 28], [680, x15], [RR + 6, x15]]} color={INSN.ld} width={5} />
        <T x={(680 + MX) / 2} y={memY(2)} size={30} weight={700} color={INSN.ld} anchor="middle">
          {zh ? "1 load：讀進暫存器" : "1 load into a register"}
        </T>
      </Appear>
      <Appear at={store}>
        <Arrow points={[[RR + 6, back], [1030, back], [1030, memY(9) + 28], [MX - 6, memY(9) + 28]]} color={THEME.textPrimary} width={5} />
        <T x={(RR + 1030) / 2} y={back - 28} size={30} weight={700} anchor="middle">
          {zh ? "3 store：寫回記憶體" : "3 store the result back"}
        </T>
        <T x={MX + MW / 2} y={memY(9) + 28} size={28} weight={700} anchor="middle">
          {zh ? "結果" : "result"}
        </T>
      </Appear>

      <Appear at={roles.a4.t}>
        <RegTag x={1140} y={memY(3) + 28} reg="a4" />
        <Arrow points={[[1178, memY(3) + 28], [MX - 4, memY(3) + 28]]} color={REG.a4} width={4} />
      </Appear>
      <Appear at={roles.a1.t}>
        <RegTag x={1140} y={memY(7)} reg="a1" />
        <Arrow points={[[1178, memY(7)], [MX - 4, memY(7)]]} color={REG.a1} width={4} />
      </Appear>
    </Stage>
  );
};
