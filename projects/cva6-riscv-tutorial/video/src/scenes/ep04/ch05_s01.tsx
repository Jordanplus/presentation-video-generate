import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, InsnCell, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/* The colours of chapter 5: what the tests have reached (the blue of ch01_s02, light enough for text), and what not. */
export const REACHED = "#60A5FA";
export const MISSED = THEME.amber;

/** The six lines of core/alu.sv that decide on a signed comparison. */
export const ALU_SV = [
  "    if ((fu_data_i.operation == SLTS) ||",
  "            (fu_data_i.operation == LTS)  ||",
  "            (fu_data_i.operation == GES)  ||",
  "            (fu_data_i.operation == MAX)  ||",
  "            (fu_data_i.operation == MIN))",
  "      sgn = 1'b1;",
];

/** A block of the core: reached by the tests or not. */
const Block: React.FC<{ x: number; y: number; w: number; h: number; name: string; state: "plain" | "reached" | "missed"; size?: number }> = ({ x, y, w, h, name, state, size = 26 }) => {
  const color = state === "reached" ? REACHED : state === "missed" ? MISSED : THEME.textMuted;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={THEME.bgCardSolid} stroke={THEME.bgCardSolid} strokeWidth={3} />
      <rect x={x} y={y} width={w} height={h} rx={10} fill={color} fillOpacity={state === "reached" ? 0.24 : 0} stroke={color} strokeWidth={3} strokeDasharray={state === "missed" ? "9 7" : undefined} />
      <T x={x + w / 2} y={y + h / 2} size={size} weight={700} color={state === "plain" ? THEME.textSecondary : color} anchor="middle">
        {name}
      </T>
    </g>
  );
};

const MAP_H = 176;
const BY = 56;
const BH = 96;
const BLOCKS: Array<{ name: string; x: number; w: number; add: boolean }> = [
  { name: "PC Gen", x: 0, w: 150, add: true },
  { name: "Fetch", x: 176, w: 150, add: true },
  { name: "Decode", x: 352, w: 150, add: true },
  { name: "Issue", x: 528, w: 150, add: true },
  { name: "ALU", x: 720, w: 164, add: true },
  { name: "Branch unit", x: 896, w: 164, add: false },
  { name: "Multiplier", x: 1072, w: 164, add: false },
  { name: "Divider", x: 1248, w: 164, add: false },
  { name: "LSU", x: 1424, w: 164, add: false },
  { name: "Commit", x: 1634, w: 174, add: true },
];
const ZH: Record<string, string> = { Multiplier: "乘法器", Divider: "除法器" };

/* Lower half: line coverage on the left, toggle coverage on the right. */
const PY = 252;
const CARD_X = 150;
const CARD_W = 760;
const CARD_Y = PY + 26;
const LINE = 26 * 1.55;
const lineY = (i: number) => CARD_Y + 64 + (i + 0.5) * LINE;
const TX = 950;
const HIGH = 338;
const LOW = 412;
const LOW2 = 556;

export const Ch05S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    enough: at("夠了嗎", "Is that enough"),
    add: at("add 跑一億次", "Run add"),
    divide: at("還是不知道除法", "you still know nothing"),
    where: at("測試走過了設計的哪些地方", "which parts of the design"),
    name: at("這叫 coverage", "That is called coverage"),
    code: at("第一種是 code coverage", "The first kind is"),
    line: at("line coverage 看", "Line coverage asks"),
    ran: at("有沒有執行過", "ever executed"),
    toggle: at("toggle coverage 看", "Toggle coverage asks"),
    up: at("從 0 變 1", "from 0 to 1"),
    down: at("也從 1 變 0", "from 1 to 0"),
    never: at("沒走過的地方", "If a place was never reached"),
    missing: at("告訴你還缺什麼", "what is still missing"),
  };
  const down = 236 * (1 - useAppear(t.code));
  const amber = useAppear(t.never);

  return (
    <Stage scene={scene}>
      {/* how many instructions */}
      <Appear at={-1} until={t.add}>
        <T x={W / 2} y={70} size={96} weight={700} mono anchor="middle">123,829,493</T>
        <T x={W / 2} y={150} size={32} color={THEME.textSecondary} anchor="middle">{zh ? "隨機測試執行的指令數，全部一致" : "random test instructions, all of them match"}</T>
      </Appear>
      <Appear at={t.enough} until={t.add}>
        <T x={W / 2} y={520} size={52} weight={700} color={MISSED} anchor="middle">{zh ? "夠了嗎？" : "Is that enough?"}</T>
      </Appear>
      <Appear at={t.add + 0.35} until={t.code - 0.4}>
        <InsnCell x={W / 2 - 330} y={56} w={150} h={92} insn="add" size={42} />
        <T x={W / 2 - 150} y={102} size={64} weight={700} mono>× 100,000,000</T>
      </Appear>

      {/* where they went */}
      <g transform={`translate(0 ${down})`}>
        <Box x={704} y={0} w={900} h={MAP_H} color={THEME.borderGlow} fill="#0B1222" />
        <T x={724} y={28} size={26} weight={700}>Execute</T>
        {BLOCKS.map((b) => {
          const name = (zh && ZH[b.name]) || b.name;
          const shape = { x: b.x, y: BY, w: b.w, h: BH, name };
          return (
            <g key={b.name}>
              <Block {...shape} state="plain" />
              {b.add ? <Appear at={t.add + 0.35}><Block {...shape} state="reached" /></Appear> : (
                <Appear at={b.name === "Divider" ? t.divide : t.where}><Block {...shape} state="missed" /></Appear>
              )}
            </g>
          );
        })}
        {[150, 326, 502].map((x) => <Arrow key={x} points={[[x + 3, BY + BH / 2], [x + 25, BY + BH / 2]]} />)}
        <Arrow points={[[681, BY + BH / 2], [703, BY + BH / 2]]} />
        <Arrow points={[[1607, BY + BH / 2], [1632, BY + BH / 2]]} />
        <Appear at={t.divide} until={t.code}>
          <Arrow points={[[1330, 250], [1330, 160]]} color={MISSED} width={4} />
          <T x={1330} y={284} size={40} weight={700} color={MISSED} anchor="middle">{zh ? "除法對不對？不知道" : "Is divide right? No idea."}</T>
        </Appear>
      </g>
      <Appear at={t.where} until={t.code}>
        <rect x={0} y={492} width={54} height={40} rx={8} fill={REACHED} fillOpacity={0.24} stroke={REACHED} strokeWidth={3} />
        <T x={72} y={512} size={30} weight={600}>{zh ? "測試走過" : "reached by the test"}</T>
        <rect x={400} y={492} width={54} height={40} rx={8} fill="none" stroke={MISSED} strokeWidth={3} strokeDasharray="9 7" />
        <T x={472} y={512} size={30} weight={600}>{zh ? "沒走過" : "not reached"}</T>
      </Appear>
      <Appear at={t.name} until={t.code}>
        <T x={W / 2} y={626} size={60} weight={700} color={REACHED} anchor="middle">{zh ? "coverage（覆蓋率）" : "coverage"}</T>
        <T x={W / 2} y={686} size={30} color={THEME.textSecondary} anchor="middle">{zh ? "測試走過了設計的哪些地方" : "which parts of the design the tests have reached"}</T>
      </Appear>

      {/* code coverage */}
      <Appear at={t.code + 0.35}>
        <InsnCell x={0} y={0} w={86} h={42} insn="add" size={26} />
        <T x={102} y={21} size={28} weight={700} mono>× 100,000,000</T>
        <T x={350} y={21} size={26} color={THEME.textSecondary}>{zh ? "只走過這些地方" : "reached only these parts"}</T>
      </Appear>
      <Appear at={t.code + 0.35}>
        <T x={0} y={PY - 28} size={34} weight={700}>
          Code coverage
          <tspan dx={18} fontSize={26} fontWeight={500} fill={THEME.textMuted}>{zh ? "模擬器自動記錄" : "recorded automatically by the simulator"}</tspan>
        </T>
        <CodeCard x={CARD_X} y={CARD_Y} w={CARD_W} title="core/alu.sv:203–208" lines={ALU_SV} size={26} />
      </Appear>
      <Appear at={t.line}>
        <T x={128} y={CARD_Y + 28} size={26} weight={700} anchor="end">{zh ? "執行過？" : "executed?"}</T>
        <rect x={CARD_X + 8} y={lineY(0) - LINE / 2} width={CARD_W - 16} height={5 * LINE} rx={6} fill={REACHED} fillOpacity={0.14} />
        <T x={128} y={lineY(2)} size={26} weight={700} color={REACHED} anchor="end">{zh ? "有" : "yes"}</T>
      </Appear>
      <Appear at={t.ran}>
        <rect x={CARD_X + 8} y={lineY(5) - LINE / 2} width={CARD_W - 16} height={LINE} rx={6} fill={MISSED} fillOpacity={0.16 + 0.12 * amber} stroke={MISSED} strokeWidth={1.5 + 2 * amber} strokeDasharray="9 7" />
        <T x={128} y={lineY(5)} size={28} weight={700} color={MISSED} anchor="end">{zh ? "0 次" : "0 times"}</T>
      </Appear>
      <Appear at={t.line}>
        <T x={CARD_X} y={634} size={30} weight={700}>
          Line coverage
          <tspan dx={16} fontSize={26} fontWeight={500} fill={THEME.textSecondary}>{zh ? "每一段程式碼：執行過嗎？" : "was each piece of code executed?"}</tspan>
        </T>
      </Appear>

      <Appear at={t.toggle}>
        <Box x={TX} y={CARD_Y} w={W - TX} h={320} color={THEME.borderSubtle} fill="#060A14" />
        <T x={TX} y={634} size={30} weight={700}>
          Toggle coverage
          <tspan dx={16} fontSize={26} fontWeight={500} fill={THEME.textSecondary}>{zh ? "每個 bit：兩個方向都變過嗎？" : "did each bit change both ways?"}</tspan>
        </T>
        <T x={TX + 24} y={(HIGH + LOW) / 2 + 6} size={26} weight={700}>bit A</T>
        <T x={TX + 24} y={LOW2 - 20} size={26} weight={700}>bit B</T>
        {[[HIGH, "1"], [LOW, "0"], [LOW2 - 60, "1"], [LOW2, "0"]].map(([y, v]) => (
          <T key={y} x={TX + 132} y={y as number} size={24} color={THEME.textMuted} mono anchor="middle">{v}</T>
        ))}
        <polyline points={`${TX + 156},${LOW} ${TX + 320},${LOW}`} fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
        <polyline points={`${TX + 156},${LOW2} ${TX + 820},${LOW2}`} fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
      </Appear>
      <Appear at={t.up}>
        <polyline points={`${TX + 320},${LOW} ${TX + 320},${HIGH} ${TX + 520},${HIGH}`} fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
        <line x1={TX + 320} x2={TX + 320} y1={LOW + 2} y2={HIGH - 2} stroke={REACHED} strokeWidth={8} />
        <T x={TX + 320} y={LOW + 34} size={28} weight={700} color={REACHED} mono anchor="middle">0→1 ✓</T>
      </Appear>
      <Appear at={t.down}>
        <polyline points={`${TX + 520},${HIGH} ${TX + 520},${LOW} ${TX + 820},${LOW}`} fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
        <line x1={TX + 520} x2={TX + 520} y1={HIGH - 2} y2={LOW + 2} stroke={REACHED} strokeWidth={8} />
        <T x={TX + 520} y={LOW + 34} size={28} weight={700} color={REACHED} mono anchor="middle">1→0 ✓</T>
      </Appear>
      <Appear at={t.down + 1}>
        <polyline points={`${TX + 156},${LOW2} ${TX + 820},${LOW2}`} fill="none" stroke={MISSED} strokeWidth={5 + 2 * amber} />
        <T x={TX + 488} y={LOW2 - 34} size={28} weight={700} color={MISSED} anchor="middle">{zh ? "一直是 0，沒有變過" : "always 0: never changed"}</T>
      </Appear>

      <Appear at={t.never}>
        <Box x={0} y={668} w={W} h={66} color={MISSED} strokeWidth={3} />
        <T x={W / 2 - 24} y={701} size={32} weight={700} color={MISSED} anchor="end">{zh ? "沒走過的地方：一定還沒測到" : "never reached: certainly not tested"}</T>
      </Appear>
      <Appear at={t.missing}>
        <Arrow points={[[W / 2, 701], [W / 2 + 66, 701]]} color={THEME.textPrimary} width={4} />
        <T x={W / 2 + 90} y={701} size={32} weight={700}>{zh ? "coverage 告訴你還缺什麼" : "coverage shows what is missing"}</T>
      </Appear>
      <Appear at={t.line}>
        <Source>{zh ? "RTL 是真實節錄；執行次數與波形是示意" : "The RTL is a real excerpt; the counts and the waveforms are examples"}</Source>
      </Appear>
    </Stage>
  );
};
