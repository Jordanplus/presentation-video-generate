import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "../ep01/ch06_s01";

/** The colour of what formal covers. */
export const COVERED = THEME.cobalt;

/** All inputs a circuit can get, as an area; `shade` from 0 to 1 is how much of it a tool has covered. */
export const Space: React.FC<{ x: number; y: number; w: number; h: number; shade?: number; children?: React.ReactNode }> = ({ x, y, w, h, shade = 0, children }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={12} fill="#060A14" />
    <rect x={x} y={y} width={w} height={h} rx={12} fill={COVERED} fillOpacity={0.42 * shade} stroke={THEME.textSecondary} strokeWidth={3} />
    {children}
  </g>
);

/* The circuit on the left: its settings, its address, its answer. */
const TX = 0;
const TW = 780;
const TY = 98;
const RH = 38;
const COLS = [44, 150, 572];
const PY = 566;
const PH = 110;
const PX = 288;
const PW = 240;

/* The two methods on the right. */
const RX = 880;
const RW = 928;
const SW = 400;

const DOTS: Array<[number, number]> = [[0.12, 0.3], [0.34, 0.68], [0.55, 0.24], [0.78, 0.6], [0.22, 0.82], [0.9, 0.2], [0.45, 0.46], [0.67, 0.85], [0.08, 0.6], [0.92, 0.84], [0.3, 0.16], [0.62, 0.5]];

export const Ch06S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const pmp = at("以 PMP 為例", "Take PMP");
  const who = at("決定誰能存取", "the circuit that decides");
  const entries = at("8 筆設定", "8 entries");
  const bits = at("光是設定暫存器", "The registers for those entries");
  const total = at("496 個 bit", "496 bits");
  const addr = at("還要加上存取的位址", "and then there is the address");
  const never = at("組合多到", "You could never simulate");
  const formal = at("換一個做法", "takes a different approach");
  const formula = at("把電路當成數學式子", "It treats the circuit");
  const cond = at("再寫下一個必須成立的條件", "You state a condition");
  const ask = at("有沒有任何一組輸入", "is there any input at all");
  const found = at("找得到", "If there is, the tool");
  const none = at("找不到", "If there is none");
  const last = at("不用寫測試程式", "You write no test programs");
  const shade = useAppear(ask);
  const named = useAppear(pmp);
  // The circuit stands in the middle until the table of its settings needs the space above it.
  const up = -220 * (1 - useAppear(entries));

  const exit = (y: number, a: string, b: string, color: string) => (
    <>
      <Box x={RX + SW + 50} y={y} w={RW - SW - 50} h={62} color={color} strokeWidth={3} />
      <T x={RX + SW + 74} y={y + 31} size={30} weight={700} color={color}>{a}</T>
      <T x={RX + SW + (zh ? 164 : 158)} y={y + 31} size={28} weight={600}>{b}</T>
    </>
  );

  return (
    <Stage scene={scene}>
      {/* the circuit */}
      <g transform={`translate(0 ${up})`}>
      <Box x={PX} y={PY} w={PW} h={PH} color={named > 0 ? THEME.cobalt : THEME.textMuted} strokeWidth={4} />
      <g opacity={1 - named}>
        <T x={PX + PW / 2} y={PY + PH / 2} size={36} weight={700} anchor="middle">{zh ? "電路" : "circuit"}</T>
      </g>
      <g opacity={named}>
        <T x={PX + PW / 2} y={PY + PH / 2} size={44} weight={700} anchor="middle">PMP</T>
      </g>
      <Arrow points={[[PX + PW / 2, PY - 62], [PX + PW / 2, PY - 6]]} color={THEME.textPrimary} width={4} />
      <Arrow points={[[PX - 60, PY + PH / 2], [PX - 6, PY + PH / 2]]} color={THEME.textPrimary} width={4} />
      <Arrow points={[[PX + PW + 6, PY + PH / 2], [PX + PW + 66, PY + PH / 2]]} color={THEME.textPrimary} width={4} />
      <Appear at={-1} until={entries - 0.35}>
        <T x={PX + PW / 2} y={PY - 88} size={30} weight={700} anchor="middle">{zh ? "輸入" : "inputs"}</T>
      </Appear>
      <Appear at={-1} until={addr - 0.35}>
        <T x={PX - 76} y={PY + PH / 2} size={30} weight={700} anchor="end">{zh ? "輸入" : "inputs"}</T>
      </Appear>
      <Appear at={-1} until={who - 0.35}>
        <T x={PX + PW + 82} y={PY + PH / 2} size={30} weight={700}>{zh ? "輸出" : "output"}</T>
      </Appear>
      <Appear at={who}>
        <T x={PX + PW + 82} y={PY + PH / 2} size={34} weight={700}>{zh ? "允許／擋下" : "allow or deny"}</T>
      </Appear>
      </g>
      <Appear at={entries + 0.35}>
        <T x={TX} y={18} size={32} weight={700}>{zh ? "PMP 的 8 筆設定" : "The 8 entries of PMP"}</T>
        <Box x={TX} y={TY - 4} w={TW} h={8 * RH + 8} color={THEME.cobalt} strokeWidth={3} />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            {i > 0 ? <line x1={TX + 8} x2={TX + TW - 8} y1={TY + i * RH} y2={TY + i * RH} stroke={THEME.borderSubtle} strokeWidth={2} /> : null}
            <T x={COLS[0]} y={TY + (i + 0.5) * RH} size={24} weight={700} mono anchor="middle">{String(i)}</T>
          </g>
        ))}
      </Appear>
      <Appear at={Math.max(bits, entries + 0.5)}>
        <T x={90} y={TY - 26} size={26} weight={600} color={THEME.textSecondary}>{zh ? "設定（權限等）8 bit" : "configuration: 8 bits"}</T>
        <T x={TX + TW - 12} y={TY - 26} size={26} weight={600} color={THEME.textSecondary} anchor="end">{zh ? "位址設定 54 bit" : "address setting: 54 bits"}</T>
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            {Array.from({ length: 62 }, (_, b) => (
              <rect key={b} x={90 + b * 10.6 + (b >= 8 ? 20 : 0)} y={TY + i * RH + 9} width={7.6} height={RH - 18} rx={1.5} fill={b < 8 ? "#2DD4BF" : "#60A5FA"} fillOpacity={0.75} />
            ))}
          </g>
        ))}
      </Appear>
      <Appear at={total}>
        <T x={PX + PW / 2} y={TY + 8 * RH + 50} size={40} weight={700} anchor="middle">{zh ? "8 × (8 + 54) = 496 bit" : "8 × (8 + 54) = 496 bits"}</T>
      </Appear>
      <Appear at={addr}>
        <Lines x={PX - 76} y={PY + PH / 2} lines={zh ? ["存取的位址", "56 bit"] : ["access address", "56 bits"]} size={zh ? 28 : 26} weight={700} anchor="end" />
      </Appear>

      {/* simulation: one example after another */}
      <T x={RX} y={18} size={32} weight={700}>{zh ? "模擬" : "Simulation"}</T>
      <Space x={RX} y={50} w={SW} h={200}>
        <T x={RX + 18} y={76} size={24} weight={600} color={THEME.textMuted}>{zh ? "所有輸入" : "all inputs"}</T>
        {DOTS.map(([a, b], i) => (
          <Appear key={i} at={i < 5 ? 0.2 + i * 0.7 : pmp + (i - 5) * 1.6}>
            <circle cx={RX + 20 + a * (SW - 40)} cy={92 + b * 140} r={8} fill={THEME.textPrimary} />
          </Appear>
        ))}
      </Space>
      <g transform={`translate(${RX + SW + 50} 96)`}>
        <circle cx={10} cy={0} r={8} fill={THEME.textPrimary} />
        <T x={34} y={0} size={28} weight={600}>{zh ? "試一組輸入" : "one input tried"}</T>
      </g>
      <Appear at={never}>
        <T x={RX + SW + 50} y={166} size={32} weight={700} color={THEME.amber}>{zh ? "組合太多，不可能試完" : "too many to try them all"}</T>
      </Appear>

      {/* formal: every input at once */}
      <Appear at={formal}>
        <line x1={RX} x2={RX + RW} y1={284} y2={284} stroke={THEME.borderSubtle} strokeWidth={2} />
        <T x={RX} y={320} size={32} weight={700}>{zh ? "Formal 形式驗證" : "Formal verification"}</T>
        <Space x={RX} y={472} w={SW} h={200} shade={shade}>
          <T x={RX + 18} y={498} size={24} weight={600} color={shade > 0.5 ? THEME.textPrimary : THEME.textMuted}>{zh ? "所有輸入" : "all inputs"}</T>
        </Space>
      </Appear>
      <Appear at={formula}>
        <Box x={RX} y={352} w={SW} h={74} color={COVERED} strokeWidth={3} />
        <T x={RX + SW / 2} y={389} size={30} weight={700} anchor="middle">{zh ? "電路 = 數學式子" : "circuit = formula"}</T>
        <Arrow points={[[RX + SW / 2, 430], [RX + SW / 2, 466]]} color={THEME.textPrimary} width={4} />
      </Appear>
      <Appear at={cond}>
        <Box x={RX + SW + 50} y={352} w={RW - SW - 50} h={74} color={THEME.textPrimary} strokeWidth={3} />
        <T x={RX + SW + 50 + (RW - SW - 50) / 2} y={389} size={30} weight={700} anchor="middle">{zh ? "必須成立的條件" : "condition that must hold"}</T>
      </Appear>
      <Appear at={ask}>
        <Arrow points={[[RX + SW + 289, 430], [RX + SW + 289, 466]]} color={THEME.textPrimary} width={4} />
        <T x={RX + SW + 289} y={494} size={zh ? 32 : 29} weight={700} anchor="middle">{zh ? "有沒有任何輸入讓它不成立？" : "Is there any input that breaks it?"}</T>
      </Appear>
      <Appear at={found}>{exit(528, zh ? "有" : "yes", zh ? "→ 給你看那一組輸入" : "→ here is that input", THEME.red)}</Appear>
      <Appear at={found} until={none}>
        <circle cx={RX + 270} cy={600} r={11} fill={THEME.red} stroke={THEME.textPrimary} strokeWidth={3} />
        <Arrow points={[[RX + 288, 596], [RX + SW + 44, 562]]} color={THEME.red} width={4} />
      </Appear>
      <Appear at={none}>{exit(610, zh ? "沒有" : "no", zh ? "→ 所有輸入都成立" : "→ proved for every input", THEME.emerald)}</Appear>
      <Appear at={last}>
        <T x={RX} y={708} size={30} weight={700}>{zh ? "不用寫測試程式，也不用挑數值" : "No test programs to write, no values to pick"}</T>
      </Appear>
      <Source>{zh ? "PMP 的位元數：formal/fv_pmp_pkg.sv:16–18。點的數量是示意" : "PMP widths: formal/fv_pmp_pkg.sv:16–18. The number of dots is illustrative"}</Source>
    </Stage>
  );
};
