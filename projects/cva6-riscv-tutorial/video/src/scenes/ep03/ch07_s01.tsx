import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, InsnCell, Source, Span, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { FlipFlop } from "../ep01/ch01_s03";
import { Mark } from "../ep01/ch04_s02";
import { ClockWave, Cloud, Lines } from "../ep01/ch06_s01";
import { Tile } from "../ep02/ch03_s01";

const CW = 540;
const x = (i: number) => i * 634;
const TOP = 112;
const CH = 330;
const PIC = TOP + 104;
const AMBER = THEME.amber;

export const Ch07S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = useCurrentFrame() / useVideoConfig().fps;
  const slow = at("RTL 模擬很慢", "which is far too slow");
  const change = at("每改一次軟體", "after every software change");
  const image = at("所以同一份開機映像檔", "So the project has booted");
  const three = at("在三個平台", "on three platforms");
  const spike = at("第一個是 Spike", "The first is Spike");
  const exec = at("它照規格執行", "It executes instructions");
  const noPipe = at("不模擬 pipeline", "without modeling");
  const ref = at("適合當參考答案", "and a good reference");
  const qbox = at("第二個是虛擬平台", "The second is QBox");
  const qemu = at("CPU 用另一套", "whose CPU comes");
  const indep = at("它和 Spike 各自獨立", "It's independent of Spike");
  const rtl = at("第三個才是", "Only the third");
  const real = at("真正要做成電路", "the design that would");
  const secs = at("前兩個幾秒", "The first two reach");
  const hours = at("RTL 要 1.9", "The RTL takes 1.9");
  const first = at("先用快的平台", "So you check the software");
  const then = at("再跑 RTL", "and then spend");
  // The columns stand lower until the times need the space below them.
  const down = 130 * (1 - useAppear(secs));

  const cols = [
    { t: spike, name: "Spike", sub: zh ? "RISC-V 指令集模擬器" : "RISC-V instruction set simulator" },
    { t: qbox, name: "QBox", sub: zh ? "虛擬平台" : "virtual platform" },
    { t: rtl, name: "CVA6 RTL", sub: zh ? "真正的設計" : "the actual design" },
  ];
  const step = (["ld", "add", "addi", "bne"] as const).map((_, i) => exec + i * 0.7);

  return (
    <Stage scene={scene}>
      {/* why more than one platform: every change of the software waits for the RTL */}
      <Appear at={0} until={image}>
        <Box x={634} y={250} w={540} h={120} color={THEME.cyan} strokeWidth={3} />
        <T x={904} y={310} size={38} weight={700} anchor="middle">{zh ? "RTL 模擬" : "RTL simulation"}</T>
        <Arrow points={[[1182, 310], [1258, 310]]} width={4} />
        <rect x={1268} y={250} width={540} height={120} rx={10} fill="#060A14" stroke={THEME.textMuted} strokeWidth={2.5} />
        <T x={1294} y={290} size={28} mono>CVA6-SOC-BOOT-OK</T>
        <T x={1294} y={332} size={28} mono>~ #</T>
        <T x={1538} y={404} size={26} color={THEME.textSecondary} anchor="middle">{zh ? "剛才的開機紀錄" : "the boot log you just saw"}</T>
      </Appear>
      <Appear at={slow} until={image}>
        <T x={904} y={412} size={34} weight={700} color={AMBER} anchor="middle">{zh ? "很慢" : "very slow"}</T>
      </Appear>
      <Appear at={change} until={image}>
        <Box x={0} y={250} w={540} h={120} color={THEME.textPrimary} strokeWidth={2.5} />
        <T x={270} y={310} size={38} weight={700} anchor="middle">{zh ? "改一次軟體" : "change the software"}</T>
        <Arrow points={[[548, 310], [626, 310]]} width={4} />
        <Arrow points={[[1538, 434], [1538, 500], [270, 500], [270, 378]]} color={AMBER} width={4} />
        <T x={904} y={534} size={30} weight={700} color={AMBER} anchor="middle">{zh ? "每改一次，都要再等一次" : "every change means another wait"}</T>
      </Appear>

      <g transform={`translate(0 ${down})`}>
        <Appear at={image}>
        <Box x={334} y={0} w={1140} h={62} color={THEME.textPrimary} strokeWidth={2.5} />
        <T x={904} y={31} size={30} weight={700} anchor="middle">
          {zh ? "同一份映像檔：OpenSBI + Linux + BusyBox + DTB" : "same image: OpenSBI + Linux + BusyBox + DTB"}
        </T>
        </Appear>
        {cols.map((c, i) => (
          <g key={c.name}>
            <Appear at={three - 0.3 + i * 0.25}>
              <Arrow points={i === 1 ? [[904, 66], [904, TOP - 4]] : [[i ? 1420 : 388, 66], [i ? 1420 : 388, TOP - 4]]} width={4} />
            </Appear>
            <Appear at={three - 0.3 + i * 0.25} until={c.t}>
              <Box x={x(i)} y={TOP} w={CW} h={CH} color={THEME.textMuted} dashed fill="none" />
            </Appear>
            <Appear at={c.t}>
              <Box x={x(i)} y={TOP} w={CW} h={CH} color={i === 2 ? THEME.cyan : THEME.borderGlow} strokeWidth={3} />
              <T x={x(i) + 24} y={TOP + 36} size={36} weight={700}>{c.name}</T>
              <T x={x(i) + 24} y={TOP + 78} size={26} color={THEME.textSecondary}>{c.sub}</T>
            </Appear>
          </g>
        ))}

        {/* Spike: one instruction after the other, nothing else */}
        {(["ld", "add", "addi", "bne"] as const).map((n, i) => (
          <Appear key={n} at={step[i]}>
            <InsnCell x={x(0) + 24 + i * 126} y={PIC + 8} w={106} h={58} insn={n} size={28} />
          </Appear>
        ))}
        <Appear at={noPipe}>
          {["pipeline", "cache"].map((n, i) => (
            <g key={n}>
              <rect x={x(0) + 24 + i * 252} y={PIC + 88} width={232} height={52} rx={10} fill="none" stroke={THEME.textMuted} strokeWidth={2} strokeDasharray="8 7" />
              <T x={x(0) + 44 + i * 252} y={PIC + 114} size={26} color={THEME.textMuted}>{n}</T>
              <Mark x={x(0) + 228 + i * 252} y={PIC + 114} ok={false} scale={0.45} />
            </g>
          ))}
        </Appear>
        <Appear at={ref}>
          <T x={x(0) + 24} y={PIC + 186} size={30} weight={700} color={THEME.emerald}>{zh ? "快，當參考答案" : "fast, a good reference"}</T>
        </Appear>

        {/* QBox: a platform around a CPU model */}
        <Appear at={qbox + 0.6}>
          {(zh ? ["記憶體", "UART", "CLINT、PLIC"] : ["memory", "UART", "CLINT, PLIC"]).map((n, i) => (
            <Tile key={n} x={x(1) + 292} y={PIC + 8 + i * 46} w={224} h={40} lines={[n]} color={THEME.textSecondary} size={24} />
          ))}
          <polyline points={`${x(1) + 236},${PIC + 74} ${x(1) + 288},${PIC + 74}`} stroke={THEME.textMuted} strokeWidth={4} fill="none" />
          <Box x={x(1) + 24} y={PIC + 8} w={212} h={132} color={THEME.textMuted} />
          <T x={x(1) + 130} y={PIC + 44} size={28} weight={700} anchor="middle">CPU</T>
        </Appear>
        <Appear at={qemu}>
          <Box x={x(1) + 24} y={PIC + 8} w={212} h={132} color={AMBER} strokeWidth={3} />
          <T x={x(1) + 130} y={PIC + 50} size={28} weight={700} anchor="middle">CPU</T>
          <T x={x(1) + 130} y={PIC + 98} size={34} weight={700} color={AMBER} anchor="middle">QEMU</T>
        </Appear>
        <Appear at={indep}>
          <T x={x(1) + 24} y={PIC + 186} size={30} weight={700} color={THEME.emerald}>{zh ? "和 Spike 各自獨立" : "independent of Spike"}</T>
          <Arrow points={[[587, PIC + 74], [x(1) - 6, PIC + 74]]} color={THEME.emerald} width={5} />
          <Arrow points={[[587, PIC + 74], [CW + 6, PIC + 74]]} color={THEME.emerald} width={5} />
          <Lines x={587} y={PIC + 22} lines={zh ? ["互相", "比對"] : ["same", "result?"]} size={zh ? 26 : 24} color={THEME.emerald} weight={700} />
        </Appear>

        {/* RTL: flip-flops and logic, on every clock */}
        <Appear at={real}>
          <g transform={`translate(${x(2) + 24} ${PIC + 2}) scale(0.92)`}>
            <FlipFlop x={26} y={4} />
            <Cloud x={140} y={-4} w={226} h={78} />
            <FlipFlop x={390} y={4} />
          </g>
          <ClockWave edges={[0, 1, 2, 3, 4].map((i) => x(2) + 60 + i * 104)} y={PIC + 116} h={32} />
          <T x={x(2) + 24} y={PIC + 186} size={30} weight={700} color={THEME.cyan}>{zh ? "每個時脈週期都模擬" : "every clock cycle simulated"}</T>
        </Appear>
      </g>

      {/* times */}
      <Appear at={secs + 0.35}>
        <Span x1={6} x2={x(1) + CW - 6} y={454} label={zh ? "幾秒" : "seconds"} color={THEME.emerald} />
        <T x={x(0) + CW / 2} y={496} size={26} color={THEME.textSecondary} anchor="middle">{zh ? "5.1 秒" : "5.1 s"}</T>
        <T x={x(1) + CW / 2} y={496} size={26} color={THEME.textSecondary} anchor="middle">{zh ? "1.4 秒" : "1.4 s"}</T>
      </Appear>
      <Appear at={hours}>
        <Span x1={x(2) + 6} x2={1802} y={454} label={zh ? "1.9 小時" : "1.9 hours"} color={AMBER} />
        <T x={0} y={566} size={26} color={THEME.textSecondary}>{zh ? "按比例畫：" : "To scale:"}</T>
        <rect x={0} y={590} width={2} height={40} fill={THEME.emerald} />
        <T x={170} y={566} size={26} weight={700} color={THEME.emerald}>{zh ? "幾秒：只有最左邊那條細線" : "seconds: only the thin line at the far left"}</T>
        <T x={1808} y={566} size={26} weight={700} color={AMBER} anchor="end">{zh ? "6,874 秒" : "6,874 s"}</T>
        <rect x={8} y={590} width={1800 * Math.min(1, Math.max(0, (t - hours) / 1.6))} height={40} rx={4} fill={AMBER} fillOpacity={0.6} />
      </Appear>
      <Appear at={first}>
        <Box x={0} y={660} w={x(1) + CW} h={62} color={THEME.emerald} strokeWidth={3} />
        <T x={(x(1) + CW) / 2} y={691} size={32} weight={700} anchor="middle">{zh ? "先用快的平台確認軟體" : "check the software first"}</T>
      </Appear>
      <Appear at={then}>
        <Arrow points={[[x(1) + CW + 8, 691], [x(2) - 8, 691]]} color={THEME.textPrimary} width={5} />
        <Box x={x(2)} y={660} w={CW} h={62} color={AMBER} strokeWidth={3} />
        <T x={x(2) + CW / 2} y={691} size={32} weight={700} anchor="middle">{zh ? "再跑 RTL" : "then run the RTL"}</T>
      </Appear>
      <Appear at={secs + 0.35}>
        <Source>
          {zh
            ? "到開機完成的時間，不同天量的，不能拿來比 Spike 和 QBox；映像檔有一行註解不同；RTL 的時間包含和 Spike 逐條比對"
            : "Seconds to the end of boot; measured on different days, so not a Spike–QBox race; images differ in one comment line; RTL time includes the comparison with Spike"}
        </Source>
      </Appear>
    </Stage>
  );
};
