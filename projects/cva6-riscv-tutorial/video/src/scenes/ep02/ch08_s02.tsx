import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { CELL, cx, CycleAxis, HIT, mid, MISS, Tile } from "./ch03_s01";

const LANE = 44;
const LH = 78;
const ROAD = 396; // the middle of the road
const FORK = 940;
const DEST = { x: 1240, w: 568, h: 126 };
const TOP = 226;
const BOTTOM = 440;

export const Ch08S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    from: at("從第 3 週期", "From cycle 3"),
    to: at("到第 14 週期", "to cycle 14"),
    bus: at("我們只說它經過", "all we said was"),
    road: at("這條路上到底有什麼", "What is along the way"),
    fork: at("請求怎麼知道", "How does the request know"),
    dev: at("而不是去鍵盤", "and not to a device"),
    cache: at("如果位址指到的不是", "And if the address"),
    next: at("下一集", "In the next episode"),
    linux: at("才能啟動 Linux", "before it can boot Linux"),
    file: at("可以從 D-cache 的 miss handler", "start with the D-cache miss handler"),
  };
  const lit = useAppear(t.from);
  const linux = useAppear(t.linux);
  const cell = (c: number, lines: string[], color: string) => <Tile x={cx(c) + 3} y={LANE} w={CELL - 6} h={LH} lines={lines} color={color} size={22} />;

  return (
    <Stage scene={scene}>
      <CycleAxis y={18} label={zh ? "週期" : "Cycle"} />
      <T x={0} y={LANE + LH / 2} size={30} weight={700} color={MISS}>miss</T>
      <g opacity={1 - 0.45 * lit}>
        {cell(0, [zh ? "請求" : "request"], HIT)}
        {cell(1, zh ? ["tag", "不符"] : ["no tag", "match"], MISS)}
        {cell(16, [zh ? "資料" : "data"], HIT)}
      </g>
      {cell(3, zh ? ["送出", "請求"] : ["read", "request"], MISS)}
      <Appear at={t.to}>
        {cell(14, zh ? ["最後的", "beat"] : ["last", "beat"], MISS)}
        <Tile x={cx(4) + 3} y={LANE} w={10 * CELL - 6} h={LH} lines={[]} color={MISS} dashed />
      </Appear>
      <Appear at={t.bus}>
        <T x={mid(8.5)} y={LANE + LH / 2} size={32} weight={700} color={MISS} anchor="middle">{zh ? "匯流排上有什麼？" : "on the bus: ?"}</T>
      </Appear>

      {/* the road opened up */}
      <Appear at={t.from}>
        <path d={`M${cx(3) + 3},${LANE + LH + 6} L0,${TOP - 24}`} stroke={MISS} strokeOpacity={0.5} strokeWidth={2} strokeDasharray="8 7" />
      </Appear>
      <Appear at={t.to}>
        <path d={`M${cx(15) - 3},${LANE + LH + 6} L1808,${TOP - 24}`} stroke={MISS} strokeOpacity={0.5} strokeWidth={2} strokeDasharray="8 7" />
      </Appear>
      <g>
        <Box x={0} y={ROAD - 85} w={300} h={170} color={THEME.borderGlow} />
        <T x={150} y={ROAD - 18} size={36} weight={700} anchor="middle">D-cache</T>
        <T x={150} y={ROAD + 28} size={26} color={THEME.textSecondary} anchor="middle">{zh ? "在核心裡" : "inside the core"}</T>
      </g>
      <Appear at={t.from}>
        <Arrow points={[[308, ROAD], [FORK - 62, ROAD]]} color={MISS} width={6} />
        <T x={(308 + FORK - 62) / 2} y={ROAD - 34} size={30} weight={700} color={MISS} anchor="middle">{zh ? "讀取的請求" : "read request"}</T>
      </Appear>
      <Appear at={t.road}>
        <circle cx={FORK} cy={ROAD} r={54} fill={THEME.bgCardSolid} stroke={THEME.textPrimary} strokeWidth={4} />
        <T x={FORK} y={ROAD + 2} size={60} weight={700} anchor="middle">?</T>
      </Appear>
      <Appear at={t.fork}>
        <Arrow points={[[FORK, ROAD - 58], [FORK, TOP + DEST.h / 2], [DEST.x - 8, TOP + DEST.h / 2]]} color={MISS} width={5} />
        <Box x={DEST.x} y={TOP} w={DEST.w} h={DEST.h} color={THEME.textSecondary} />
        <T x={DEST.x + DEST.w / 2} y={TOP + DEST.h / 2} size={36} weight={700} anchor="middle">{zh ? "記憶體" : "Memory"}</T>
      </Appear>
      <Appear at={t.dev}>
        <Arrow points={[[FORK, ROAD + 58], [FORK, BOTTOM + DEST.h / 2], [DEST.x - 8, BOTTOM + DEST.h / 2]]} color={MISS} width={5} dashed />
        <Box x={DEST.x} y={BOTTOM} w={DEST.w} h={DEST.h} color={THEME.textSecondary} />
        <T x={DEST.x + 28} y={BOTTOM + DEST.h / 2} size={36} weight={700}>{zh ? "周邊" : "Devices"}</T>
        {(zh ? ["鍵盤", "網路"] : ["keyboard", "network"]).map((l, i) => (
          <g key={l}>
            <rect x={DEST.x + 204 + i * 176} y={BOTTOM + 30} width={160} height={66} rx={10} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
            <T x={DEST.x + 284 + i * 176} y={BOTTOM + 63} size={28} weight={700} anchor="middle">{l}</T>
          </g>
        ))}
      </Appear>
      <Appear at={t.cache}>
        <Arrow points={[[DEST.x + 60, BOTTOM + DEST.h + 4], [DEST.x + 60, 590], [150, 590], [150, ROAD + 93]]} color={THEME.textPrimary} width={4} dashed />
        <T x={(150 + FORK) / 2} y={558} size={30} weight={700} anchor="middle">{zh ? "不是記憶體，也可以放進 cache 嗎？" : "not memory: may it go into the cache?"}</T>
      </Appear>

      {/* what comes next */}
      <Appear at={t.next}>
        <Box x={0} y={612} w={1808} h={58} color={INSN.ld} strokeWidth={3} />
        <InsnCell x={12} y={620} w={96} h={42} insn="ld" size={26} />
        <Arrow points={[[118, 641], [176, 641]]} color={INSN.ld} width={4} />
        <T x={196} y={641} size={32} weight={700}>
          {zh ? "下一集　匯流排、中斷、除錯" : "Next: Episode 3, Bus, Interrupts, Debug"}
          <tspan fill={INSN.ld} fillOpacity={linux}>{zh ? "，一路到 Linux 開機" : ", and Booting Linux"}</tspan>
        </T>
      </Appear>
      <Appear at={t.file}>
        <T x={0} y={702} size={26} weight={700}>{zh ? "先讀這個檔" : "Start here"}</T>
        <rect x={160} y={680} width={1240} height={44} rx={8} fill="#060A14" stroke={THEME.borderSubtle} strokeWidth={2} />
        <T x={184} y={702} size={28} mono>core/cache_subsystem/hpdcache/rtl/src/hpdcache_miss_handler.sv</T>
      </Appear>
      <T x={0} y={748} size={22} color={THEME.textSecondary}>
        {zh
          ? "CVA6 是 Eclipse Foundation AISBL 的商標；本影片未經 Eclipse Foundation 或 OpenHW 背書。數據：RTL 模擬"
          : "CVA6 is a trademark of Eclipse Foundation AISBL; this video is not endorsed by the Eclipse Foundation or OpenHW. Data: RTL simulation"}
      </T>
    </Stage>
  );
};
