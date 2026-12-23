import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { MAP_BOTTOM, MAP_TOP, SeriesMap } from "../../components/SeriesMap";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

const LH = MAP_BOTTOM - MAP_TOP;
const TAG = 250;

/* A closed processor opens, and shows everything the series will look at. */
export const Ch01S00: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const { fps } = useVideoConfig();
  const sec = useCurrentFrame() / fps;
  const open = at("我們打開一顆", "we open up a real one");
  const name = at("它叫 CVA6", "It's called CVA6");
  const facts: Array<[string, number]> = [
    [zh ? "開源" : "open source", at("開源的", "an open-source")],
    [zh ? "64 位元" : "64-bit", at("64 位元", "64-bit")],
    [zh ? "RISC-V 核心" : "RISC-V core", at("RISC-V 核心", "RISC-V core")],
  ];
  const slide = interpolate(sec, [open + 0.2, open + 1.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eased = slide * slide * (3 - 2 * slide);
  const gone = useAppear(open + 1.3);

  return (
    <Stage scene={scene}>
      {sec >= open ? <SeriesMap zh={zh} flow={open + 1.4} /> : null}

      {/* the lid: two halves that slide apart */}
      {gone < 1
        ? [0, 1].map((k) => (
            <g key={k} opacity={1 - gone} transform={`translate(${(k ? 1 : -1) * eased * 420} 0)`}>
              <rect x={k ? W / 2 : 0} y={MAP_TOP} width={W / 2} height={LH} rx={16} fill="#16213A" stroke={THEME.borderGlow} strokeWidth={4} />
            </g>
          ))
        : null}
      <g opacity={1 - Math.min(1, slide * 3)}>
        <T x={W / 2} y={MAP_TOP + LH / 2 + 8} size={260} weight={700} color={THEME.cyan} anchor="middle">
          ?
        </T>
      </g>

      {/* the series, then the name of the core */}
      <T x={W / 2} y={682} size={52} weight={700} anchor="middle">
        {zh ? "從一條 load 指令，讀懂一顆處理器" : "Reading a Processor Through One Load Instruction"}
      </T>
      <Appear at={name}>
        <T x={0} y={34} size={64} weight={700}>
          CVA6
        </T>
      </Appear>
      {facts.map(([label, t], i) => (
        <Appear key={label} at={t}>
          <rect x={220 + i * (TAG + 20)} y={6} width={TAG} height={56} rx={10} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.cobalt} strokeWidth={2} />
          <T x={220 + i * (TAG + 20) + TAG / 2} y={34} size={28} weight={600} anchor="middle">
            {label}
          </T>
        </Appear>
      ))}
      <Appear at={open + 1.4}>
        <Source>{zh ? "示意圖" : "Illustration"}</Source>
      </Appear>
    </Stage>
  );
};
