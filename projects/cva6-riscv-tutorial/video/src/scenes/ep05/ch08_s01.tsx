import React from "react";
import { Appear, Arrow, Box, cueAt, Stage, T, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { AndGate } from "../ep01/ch01_s03";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";

const TODO = THEME.amber;
/* What has been done, on the way to the tape-out. */
const LW = 420;
const doneY = (i: number) => 58 + i * 88;
/* What has not: three rows of two cards and a wide one. */
const X0 = 484;
const GAP = 20;
const CW = (W - X0 - GAP) / 2;
const RH = 170;
const cardX = (k: number) => X0 + k * (CW + GAP);
const rowY = (r: number) => 46 + r * (RH + 10);

/** A clock of `n` periods over the width w, as in episode 4. */
const Clock: React.FC<{ x: number; y: number; w: number; n: number }> = ({ x, y, w, n }) => {
  const p = w / n;
  const pts = [`${x},${y + 24}`];
  for (let i = 0; i < n; i++) pts.push(`${x + i * p},${y}`, `${x + (i + 0.5) * p},${y}`, `${x + (i + 0.5) * p},${y + 24}`, `${x + (i + 1) * p},${y + 24}`);
  return <polyline points={pts.join(" ")} fill="none" stroke={THEME.textSecondary} strokeWidth={3} strokeLinejoin="round" />;
};

/** The flip-flop of episode 1 for small sizes, without its letters. */
const SmallFlipFlop: React.FC = () => (
  <g>
    <path d="M-24,30 H0 M92,30 H116 M-24,78 H0" stroke={THEME.textSecondary} strokeWidth={4} />
    <rect x={0} y={0} width={92} height={104} rx={4} fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.textPrimary} strokeWidth={4} />
    <polyline points="0,62 24,78 0,94" fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
  </g>
);

/* The project's own list of what is missing. */
export const Ch08S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    list: at("照專案自己的清單", "By the project's own list"),
    place: at("placement、", "placement, routing"),
    route: at("繞線和時脈樹", "routing, and the clock"),
    tree: at("時脈樹不在", "clock tree are"),
    out: at("不在範圍內", "are out of scope"),
    sram: at("SRAM 也要換成", "the SRAM has to be"),
    dft: at("可測試性設計", "Design for test"),
    dftName: at("簡稱 DFT", "DFT, hasn't"),
    dftWhat: at("它是讓工廠", "That's the circuitry"),
    cdc: at("跨時脈域分析", "Clock domain crossing"),
    clocks: at("JTAG 和系統", "JTAG and the system"),
    cross: at("訊號跨過去可能", "A signal crossing"),
    blind: at("現在的模擬看不到", "the current simulations"),
    lec: at("netlist 和 RTL 的功能", "No tool has proven"),
    lecNot: at("也還沒有用工具", "the netlist matches"),
    fpga: at("FPGA 也還沒上", "Nothing has run"),
    sign: at("最後，還要用", "And it still needs"),
    process: at("和真實製程", "and a real process"),
  };
  const done = zh ? ["RTL", "模擬與驗證", "合成", "STA（pre-layout）", "功耗估算"] : ["RTL", "simulation, verification", "synthesis", "STA (pre-layout)", "power estimate"];
  const card = (k: number, r: number, on: number, name: string, sub: string, subAt: number, wide = false) => {
    const x = cardX(k);
    const y = rowY(r);
    const w = wide ? W - X0 : CW;
    return (
      <>
        <Box x={x} y={y} w={w} h={RH} color="rgba(148,163,184,0.4)" fill="none" />
        <Appear at={on}>
          <Box x={x} y={y} w={w} h={RH} color={THEME.borderGlow} />
          <rect x={x + 22} y={y + 24} width={38} height={38} rx={7} fill="none" stroke={TODO} strokeWidth={4} />
          <T x={x + 78} y={y + 44} size={name.length > 12 && !wide ? 28 : 34} weight={700}>
            {name}
          </T>
        </Appear>
        <Appear at={subAt}>
          <Lines x={x + 24} y={y + 118} lines={sub.split("\n")} size={26} color={TODO} anchor="start" />
        </Appear>
      </>
    );
  };
  const px = 330; // pictures start here in a card
  const plate = (x: number, y: number, w: number, h: number, label: string, todo = false) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={todo ? "none" : THEME.cobalt} fillOpacity={0.28} stroke={todo ? TODO : THEME.textSecondary} strokeWidth={2.5} strokeDasharray={todo ? "8 7" : undefined} />
      <T x={x + w / 2} y={y + h / 2} size={26} weight={700} color={todo ? TODO : THEME.textPrimary} anchor="middle">
        {label}
      </T>
    </g>
  );

  return (
    <Stage scene={scene}>
      {/* done */}
      <T x={0} y={18} size={30} weight={700} color={THEME.emerald}>
        {zh ? "已完成" : "Done"}
      </T>
      {done.map((d, i) => (
        <g key={i}>
          <Box x={0} y={doneY(i) - 12} w={LW} h={68} color={THEME.borderEmerald} />
          <T x={24} y={doneY(i) + 22} size={29} weight={600}>
            {d}
          </T>
          <Mark x={LW - 36} y={doneY(i) + 22} ok scale={0.55} />
          {i ? <Arrow points={[[LW / 2, doneY(i) - 32], [LW / 2, doneY(i) - 14]]} color={THEME.textMuted} width={2} head={false} /> : null}
        </g>
      ))}
      <Arrow points={[[LW / 2, doneY(4) + 60], [LW / 2, 632]]} color={TODO} width={5} dashed />
      <T x={LW / 2 + 26} y={540} size={34} weight={700} color={TODO}>
        {zh ? "還差多遠？" : "how far?"}
      </T>
      <Box x={0} y={640} w={LW} h={96} color={THEME.textPrimary} strokeWidth={4} />
      <T x={LW / 2} y={688} size={40} weight={700} anchor="middle">
        tape-out
      </T>

      {/* not done */}
      <T x={X0} y={18} size={30} weight={700} color={TODO}>
        {zh ? "還沒做" : "Not done"}
      </T>
      <Appear at={t.list}>
        <T x={W} y={18} size={26} color={THEME.textSecondary} anchor="end">
          {zh ? "專案自己的清單" : "the project's own list"}
        </T>
      </Appear>
      {card(0, 0, t.place, zh ? "實體設計" : "Physical design", zh ? "不在這個專案\n的範圍內" : "out of scope", t.out)}
      {[
        { on: t.place, x: 0 },
        { on: t.route, x: 1 },
        { on: t.tree, x: 2 },
      ].map((c, i) => {
        const x = cardX(0) + px + i * 104;
        const y = rowY(0) + 30;
        const words = zh ? ["placement", "繞線", "時脈樹"] : ["placement", "routing", "clock tree"];
        return (
          <Appear key={i} at={c.on}>
            {i === 0 ? [[0, 0], [38, 0], [0, 38], [38, 38], [0, 76], [38, 76]].map(([dx, dy], k) => <rect key={k} x={x - 20 + dx} y={y + dy} width={k % 2 ? 40 : 32} height={28} rx={4} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2} />) : null}
            {i === 1 ? <path d={`M${x + 4},${y + 6} H${x + 34} V${y + 50} H${x + 68} M${x + 4},${y + 96} H${x + 52} V${y + 76} H${x + 68} M${x + 14},${y + 6} V${y + 72} H${x + 34}`} fill="none" stroke={THEME.textSecondary} strokeWidth={4} /> : null}
            {i === 2 ? <path d={`M${x + 42},${y} V${y + 26} M${x + 14},${y + 60} V${y + 26} H${x + 70} V${y + 60} M${x},${y + 98} V${y + 60} H${x + 28} V${y + 98} M${x + 56},${y + 98} V${y + 60} H${x + 84} V${y + 98}`} fill="none" stroke={THEME.textSecondary} strokeWidth={4} /> : null}
            <T x={x + [16, 38, 44][i]} y={rowY(0) + 150} size={22} weight={600} color={THEME.textSecondary} anchor="middle">
              {words[i]}
            </T>
          </Appear>
        );
      })}
      {card(1, 0, t.sram, "SRAM", zh ? "現在是估計的\nmacro" : "estimated macros\ntoday", t.sram + 0.6)}
      <Appear at={t.sram + 0.6}>
        {plate(cardX(1) + px - 46, rowY(0) + 50, 124, 72, "fakeram")}
        <Arrow points={[[cardX(1) + px + 84, rowY(0) + 86], [cardX(1) + px + 124, rowY(0) + 86]]} color={TODO} dashed />
        {plate(cardX(1) + px + 130, rowY(0) + 50, 170, 72, zh ? "真的 SRAM" : "real SRAM", true)}
      </Appear>

      {card(0, 1, t.dft, "DFT", zh ? "測出製造缺陷\n的電路：還沒加" : "circuits that find\ndefects: not added", t.dftWhat)}
      <Appear at={t.dft}>
        <T x={cardX(0) + 160} y={rowY(1) + 46} size={24} color={THEME.textSecondary}>
          {zh ? "可測試性設計" : "design for test"}
        </T>
      </Appear>
      <Appear at={t.dftWhat}>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${cardX(0) + px + 20 + i * 104} ${rowY(1) + 74}) scale(0.62)`}>
            <SmallFlipFlop />
          </g>
        ))}
        <path d={`M${cardX(0) + px - 34},${rowY(1) + 92.6} H${cardX(0) + px + 8}`} stroke={TODO} strokeWidth={4} />
        {[0, 1].map((i) => (
          <path key={i} d={`M${cardX(0) + px + 90 + i * 104},${rowY(1) + 92.6} H${cardX(0) + px + 112 + i * 104}`} stroke={TODO} strokeWidth={4} />
        ))}
        <Arrow points={[[cardX(0) + px + 298, rowY(1) + 92.6], [cardX(0) + CW - 16, rowY(1) + 92.6]]} color={TODO} width={4} />
      </Appear>

      {card(1, 1, t.cdc, "CDC", zh ? "還沒分析；現在的\n模擬看不到" : "not analyzed;\ninvisible in simulation", t.blind)}
      <Appear at={t.cdc}>
        <T x={cardX(1) + 160} y={rowY(1) + 42} size={zh ? 24 : 22} color={THEME.textSecondary}>
          {zh ? "跨時脈域分析" : "clock domain crossing"}
        </T>
      </Appear>
      <Appear at={t.clocks}>
        {[0, 1].map((i) => (
          <g key={i}>
            <g transform={`translate(${cardX(1) + px + 48 + i * 170} ${rowY(1) + 64}) scale(0.42)`}>
              <SmallFlipFlop />
            </g>
            <Clock x={cardX(1) + px + 14 + i * 170} y={rowY(1) + 112} w={112} n={[2, 4][i]} />
            <T x={cardX(1) + px + 70 + i * 170} y={rowY(1) + 151} size={22} weight={600} color={THEME.textSecondary} anchor="middle">
              {[zh ? "JTAG 時脈" : "JTAG clock", zh ? "系統時脈" : "system clock"][i]}
            </T>
          </g>
        ))}
      </Appear>
      <Appear at={t.cross}>
        <Arrow points={[[cardX(1) + px + 98, rowY(1) + 76.6], [cardX(1) + px + 206, rowY(1) + 76.6]]} color={TODO} width={4} />
        <T x={cardX(1) + px + 155} y={rowY(1) + 104} size={30} weight={700} color={TODO} anchor="middle">
          ?
        </T>
      </Appear>

      {card(0, 2, t.lec, zh ? "netlist ＝ RTL？" : "netlist = RTL?", zh ? "還沒有用工具\n證明" : "not proven\nby a tool", t.lecNot)}
      <Appear at={t.lec}>
        {plate(cardX(0) + px - 20, rowY(2) + 76, 96, 72, "RTL")}
        <T x={cardX(0) + px + 104} y={rowY(2) + 112} size={34} weight={700} color={TODO} anchor="middle">
          =?
        </T>
        <g transform={`translate(${cardX(0) + px + 160} ${rowY(2) + 76}) scale(0.86)`}>
          <AndGate x={16} y={0} />
        </g>
      </Appear>
      {card(1, 2, t.fpga, "FPGA", zh ? "還沒有放上去\n執行" : "nothing has run\non one", t.fpga + 0.5)}
      <Appear at={t.fpga}>
        {plate(cardX(1) + px - 40, rowY(2) + 50, 130, 72, "RTL")}
        <Arrow points={[[cardX(1) + px + 98, rowY(2) + 86], [cardX(1) + px + 152, rowY(2) + 86]]} color={TODO} dashed />
        <g transform={`translate(${cardX(1) + px + 170} ${rowY(2) + 34})`}>
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={`M${20 + k * 21},-9 V0 M${20 + k * 21},104 V113 M-9,${20 + k * 21} H0 M104,${20 + k * 21} H113`} stroke={THEME.textSecondary} strokeWidth={4} />
          ))}
          <rect x={0} y={0} width={104} height={104} rx={8} fill={THEME.bgCardSolid} stroke={THEME.textSecondary} strokeWidth={3} />
          {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={13 + c * 28} y={13 + r * 28} width={22} height={22} rx={3} fill="none" stroke={THEME.textMuted} strokeWidth={2} />))}
        </g>
      </Appear>

      {card(0, 3, t.sign, zh ? "簽核（sign-off）" : "Sign-off", zh ? "用商用工具和真實製程來做" : "with commercial tools and a real process", t.sign + 0.6, true)}
      <Appear at={t.sign}>
        {plate(cardX(1) - 40, rowY(3) + 22, 270, 54, zh ? "開源工具" : "open-source tools")}
        <Arrow points={[[cardX(1) + 238, rowY(3) + 49], [cardX(1) + 300, rowY(3) + 49]]} color={TODO} dashed />
        {plate(cardX(1) + 308, rowY(3) + 22, 300, 54, zh ? "商用工具" : "commercial tools", true)}
      </Appear>
      <Appear at={t.process}>
        {plate(cardX(1) - 40, rowY(3) + 94, 270, 54, zh ? "ASAP7（學術用）" : "ASAP7 (academic)")}
        <Arrow points={[[cardX(1) + 238, rowY(3) + 121], [cardX(1) + 300, rowY(3) + 121]]} color={TODO} dashed />
        {plate(cardX(1) + 308, rowY(3) + 94, 300, 54, zh ? "晶圓廠的製程" : "a foundry process", true)}
      </Appear>
    </Stage>
  );
};
