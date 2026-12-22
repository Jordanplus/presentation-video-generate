import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "../ep01/ch06_s01";
import { Mark } from "../ep01/ch04_s02";
import { useRamp } from "./ch03_s01";
import { Stagebar } from "./ch04_s02";

/* rtl/cc/cva6_cc.sv, lines 764 to 766, four spaces of indentation removed from each */
const RTL = [
  "for (int unsigned l = IoLanes - 1; l > 0; l--) begin",
  "  if (|io_low_req.w.strb[l*IoLaneBytes+:IoLaneBytes]) io_w_lane = ($bits(io_w_lane))'(l);",
  "end",
];

/** 64 bits of data; two of them make 128. */
const Half: React.FC<{ x: number; y: number; h: number; on?: number }> = ({ x, y, h, on = 1 }) => (
  <g>
    <rect x={x} y={y} width={92} height={h} rx={6} fill={THEME.cyan} fillOpacity={0.06 + 0.26 * on} stroke={THEME.cyan} strokeOpacity={0.4 + 0.6 * on} strokeWidth={3} />
    <T x={x + 46} y={y + h / 2} size={30} weight={700} color={on > 0.5 ? THEME.textPrimary : THEME.textMuted} mono anchor="middle">64</T>
  </g>
);

const LW = 620;
const PY = 60;
const PH = 426;
const RX = 676;
const MID = 330;

export const Ch04S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    general: at("它是通用的寬度", "A general-purpose width"),
    split: at("拆成好幾個 beat", "into several beats"),
    inside: at("所以裡面有計數器", "so it has counters"),
    rtl: at("但是查 RTL", "But read the RTL"),
    one: at("每一筆都只有一個 beat", "is a single beat"),
    eight: at("最多 8 個 byte", "at most 8 bytes"),
    fits: at("8 個 byte 就是", "That's 64 bits"),
    pick: at("只要從 128 bit 裡", "You just pick"),
    out: at("於是整個轉換器拿掉", "So the converter came out"),
    mux: at("換成一個多工器", "replaced by a multiplexer"),
    reg: at("再加一級暫存器", "and one register stage"),
    breaks: at("萬一出現不符合", "If an access ever breaks"),
    error: at("就回報錯誤", "it gets an error"),
    result: at("週期降到", "The period dropped"),
  };
  // The converter stands large in the middle until the real need is drawn beside it.
  const aside = useRamp(t.rtl, t.rtl + 0.35);
  const s = 1.46 - 0.46 * aside;
  const x0 = ((1808 - LW * 1.46) / 2) * (1 - aside);
  const out = useAppear(t.out);
  const pick = useAppear(t.pick);
  const split = useRamp(t.split, t.split + 0.8);

  return (
    <Stage scene={scene}>
      <g transform={`translate(${x0} 0) scale(${s})`}>
        <g opacity={1 - 0.62 * out}>
          <T x={0} y={24} size={30} weight={700}>{zh ? "通用的寬度轉換器" : "General-purpose width converter"}</T>
          <Box x={0} y={PY} w={LW} h={PH} color={THEME.red} strokeWidth={3} />
          <Half x={34} y={150} h={110} />
          <Half x={34} y={264} h={110} />
          <T x={80} y={412} size={26} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "128 bit" : "128 bits"}</T>
          <Arrow points={[[136, 262], [184, 262]]} width={4} />
          <Box x={190} y={130} w={214} h={264} color={THEME.textSecondary} fill="#16213A" />
          <Appear at={-1} until={t.inside}>
            <T x={297} y={262} size={30} weight={700} anchor="middle">{zh ? "拆開" : "split"}</T>
          </Appear>
          <Appear at={t.inside}>
            <Box x={208} y={152} w={178} h={100} color={THEME.textPrimary} />
            <Lines x={297} y={202} lines={zh ? ["beat", "計數器"] : ["beat", "counter"]} size={26} weight={700} />
            <Box x={208} y={272} w={178} h={100} color={THEME.textPrimary} />
            <Lines x={297} y={322} lines={zh ? ["讀取佇列"] : ["read", "queue"]} size={26} weight={700} />
          </Appear>
          <Arrow points={[[410, 262], [462, 262]]} width={4} />
          <Appear at={t.split}>
            <g transform={`translate(${-40 * (1 - split)} 0)`}>
              {[134, 292].map((y, i) => (
                <g key={y}>
                  <Half x={480} y={y} h={96} />
                  <T x={526} y={y - 20} size={24} weight={600} color={THEME.textSecondary} anchor="middle">{`beat ${i + 1}`}</T>
                </g>
              ))}
            </g>
          </Appear>
        </g>
        <Appear at={t.out}>
          <Mark x={LW / 2 - 76} y={PY + PH - 36} ok={false} scale={0.66} />
          <T x={LW / 2 - 44} y={PY + PH - 36} size={30} weight={700} color={THEME.red}>{zh ? "拿掉" : "removed"}</T>
        </Appear>
      </g>

      {/* what the I/O side really needs */}
      <Appear at={t.rtl + 0.35}>
        <T x={RX} y={24} size={30} weight={700}>{zh ? "送往 I/O 的每一筆存取" : "Every access sent to I/O"}</T>
        <Box x={RX} y={PY} w={1808 - RX} h={PH} color={THEME.borderGlow} strokeWidth={3} />
      </Appear>
      <Appear at={t.one}>
        <T x={RX + 36} y={PY + 46} size={34} weight={700}>
          1 beat
          <tspan fillOpacity={useAppear(t.eight)}>{zh ? "，最多 8 byte" : ", at most 8 bytes"}</tspan>
          <tspan fillOpacity={useAppear(t.fits)} fill={THEME.cyan}>{zh ? "＝64 bit：不用拆" : " = 64 bits: nothing to split"}</tspan>
        </T>
      </Appear>
      <Appear at={t.eight}>
        <Half x={RX + 36} y={MID - 104} h={100} on={1 - pick} />
        <Half x={RX + 36} y={MID + 4} h={100} />
        <T x={RX + 82} y={MID + 132} size={26} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "128 bit" : "128 bits"}</T>
      </Appear>
      <Appear at={t.pick}>
        <Arrow points={[[RX + 136, MID - 54], [RX + 336, MID - 54]]} />
        <Arrow points={[[RX + 136, MID + 54], [RX + 336, MID + 54]]} color={THEME.cyan} width={5} />
        <polygon points={`${RX + 340},${MID - 104} ${RX + 410},${MID - 58} ${RX + 410},${MID + 58} ${RX + 340},${MID + 104}`} fill="#16213A" stroke={THEME.textPrimary} strokeWidth={3} strokeLinejoin="round" />
        <Arrow points={[[RX + 414, MID], [RX + 700, MID]]} color={THEME.cyan} width={5} />
        <Half x={RX + 706} y={MID - 50} h={100} />
        <Arrow points={[[RX + 802, MID], [RX + 896, MID]]} color={THEME.cyan} width={5} />
        <Box x={RX + 900} y={MID - 56} w={196} h={112} color={THEME.textSecondary} />
        <Lines x={RX + 998} y={MID} lines={["I/O", zh ? "UART 等" : "UART, ..."]} size={28} weight={700} />
        <CodeCard x={0} y={518} w={1330} title={zh ? "rtl/cc/cva6_cc.sv:764-766　哪一半有要寫的 byte，就選哪一半" : "rtl/cc/cva6_cc.sv:764-766   pick the half that has bytes to write"} lines={RTL} size={23} />
      </Appear>
      <Appear at={t.mux}>
        <T x={RX + 375} y={MID + 132} size={28} weight={700} anchor="middle">{zh ? "多工器" : "multiplexer"}</T>
      </Appear>
      <Appear at={t.reg}>
        <Stagebar x={RX + 560} y={MID - 60} h={120} added />
        <T x={RX + 560} y={MID + 88} size={28} weight={700} color={THEME.amber} anchor="middle">{zh ? "一級暫存器" : "register stage"}</T>
      </Appear>
      <Appear at={t.breaks}>
        <circle cx={RX + 216} cy={MID + 54} r={10} fill={THEME.red} />
        <Arrow points={[[RX + 216, MID + 54], [RX + 216, MID - 134], [RX + 640, MID - 134]]} color={THEME.red} width={4} head={false} />
      </Appear>
      <Appear at={t.error}>
        <Arrow points={[[RX + 600, MID - 134], [RX + 690, MID - 134]]} color={THEME.red} width={4} />
        <T x={RX + 706} y={MID - 134} size={30} weight={700} color={THEME.red}>{zh ? "其他的存取：回報錯誤" : "anything else: error"}</T>
      </Appear>

      <Appear at={t.result}>
        <Box x={1366} y={518} w={442} h={185} color={THEME.emerald} strokeWidth={3} />
        <T x={1587} y={566} size={30} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "週期（原本 1,581 ps）" : "period (was 1,581 ps)"}</T>
        <T x={1587} y={640} size={58} weight={700} color={THEME.emerald} anchor="middle">1,504 ps</T>
      </Appear>
      <Appear at={t.result}>
        <Source>{zh ? "tt，pre-layout；這次實驗同時調整了 atomic 電路的合成設定" : "tt, pre-layout; the same experiment also changed the synthesis settings of the atomics circuit"}</Source>
      </Appear>
    </Stage>
  );
};
