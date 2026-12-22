import React from "react";
import { Appear, Arrow, Box, cueAt, EmptyCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Code } from "../ep01/ch04_s02";
import { Tile } from "../ep02/ch03_s01";
import { DEVICE } from "./ch03_s01";

/* Three instructions over time, the oldest on top; below them the three signals of the RTL on the same time axis. */
const START = [400, 480, 560]; // when each of them begins
const STORE_DONE = 740;
const DRAINED = 1010;
const TURN = 1320; // the load is the oldest
const SENT = 1530;
const PLIC_X = 1610;

/* The excerpt. */
const CARD = 396;
const SIZE = 24;
const STEP = 44;
const lineY = (i: number) => CARD + 74 + i * STEP;
const CH = SIZE * 0.602;
const RTL = [
  "assign not_commit_time = commit_tran_id_i != lsu_ctrl_i.trans_id;",
  "assign inflight_stores = (!dcache_wbuffer_not_ni_i || !store_buffer_empty_i);",
  "assign stall_ni = (inflight_stores || not_commit_time) && (paddr_ni && CVA6Cfg.NonIdemPotenceEn) || sdtrig_load_stall_i;",
];
/** Left and right edge of a part of the last line. */
const part = (s: string): [number, number] => {
  const i = RTL[2].indexOf(s);
  return [24 + i * CH, 24 + (i + s.length) * CH];
};

export const Ch03S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const wait = at("load 要等到自己", "a load can't go out");
  const send = at("才能送出去", "until it's the oldest");
  const oldest = at("最老的意思是", "Oldest means");
  const safe = at("不會再害它", "so nothing ahead of it");
  const rtl = at("看 RTL 的這幾行", "Look at the RTL");
  const l1 = at("第一行在問", "The first line asks");
  const l2 = at("第二行在問", "The second asks");
  const l3 = at("只要有一個答案", "If either answer is yes");
  const region = at("而且位址落在", "and the address has side");
  const stall = at("stall 訊號就是", "the stall signal goes high");
  const cost = at("代價是會慢一點", "The cost is speed");
  // The rows fill the canvas until the excerpt needs the lower half.
  const tall = 1 - useAppear(rtl);
  const RH = 54 + 86 * tall;
  const rowY = (i: number) => i * (62 + 122 * tall);
  const rowMid = (i: number) => rowY(i) + RH / 2;
  const waveY = (i: number) => 204 + i * 52;
  const or = part("(inflight_stores || not_commit_time)");
  const ni = part("(paddr_ni && CVA6Cfg.NonIdemPotenceEn)");
  const dbg = part("sdtrig_load_stall_i");

  /** High until `fall`, then low. */
  const wave = (i: number, name: string, fall: number, color: string) => (
    <g>
      <T x={0} y={waveY(i) + 18} size={26} weight={700} mono color={color}>{name}</T>
      <rect x={START[2]} y={waveY(i)} width={fall - START[2]} height={36} fill={color} fillOpacity={0.18} />
      <polyline points={`${START[2]},${waveY(i)} ${fall},${waveY(i)} ${fall},${waveY(i) + 36} ${SENT},${waveY(i) + 36}`} fill="none" stroke={color} strokeWidth={4} />
      <T x={START[2] - 20} y={waveY(i) + 18} size={26} weight={700} mono color={color} anchor="end">1</T>
      <T x={SENT + 20} y={waveY(i) + 18} size={26} weight={700} mono color={color}>0</T>
    </g>
  );
  const bar = (i: number) => (
    <rect x={8} y={lineY(i) - 20} width={1792} height={40} rx={6} fill={THEME.cobalt} fillOpacity={0.26} />
  );
  const under = ([a, b]: [number, number], color: string) => (
    <polyline points={`${a},${lineY(2) + 22} ${a},${lineY(2) + 32} ${b},${lineY(2) + 32} ${b},${lineY(2) + 22}`} fill="none" stroke={color} strokeWidth={3} />
  );

  return (
    <Stage scene={scene}>
      <T x={0} y={rowMid(0) - 18 * tall} size={28} weight={600}>{zh ? "前面的 store" : "an earlier store"}</T>
      <Appear at={0} until={rtl}><T x={0} y={rowMid(0) + 24} size={24} color={THEME.textMuted}>{zh ? "最早進來" : "came in first"}</T></Appear>
      <T x={0} y={rowMid(1)} size={28} weight={600}>{zh ? "前面的另一條指令" : "another earlier one"}</T>
      <T x={0} y={rowMid(2) - 18 * tall} size={28} weight={700} mono>lw t4,0(s1)</T>
      <Appear at={0} until={rtl}><T x={0} y={rowMid(2) + 24} size={24} color={DEVICE}>{zh ? "讀 claim" : "reads claim"}</T></Appear>

      <Appear at={rtl + 0.35}><T x={208} y={rowMid(2)} size={24} color={DEVICE}>{zh ? "讀 claim" : "reads claim"}</T></Appear>

      <Tile x={START[0]} y={rowY(0)} w={STORE_DONE - START[0] - 110} h={RH} lines={[zh ? "執行" : "execute"]} color={THEME.textSecondary} />
      <Tile x={START[1]} y={rowY(1)} w={TURN - START[1] - 126} h={RH} lines={[zh ? "執行" : "execute"]} color={THEME.textSecondary} />
      <Tile x={STORE_DONE + 10} y={rowY(0)} w={DRAINED - STORE_DONE - 10} h={RH} lines={[zh ? "資料送往 cache" : "data to the cache"]} color={THEME.textSecondary} dashed />
      <Tile x={STORE_DONE - 104} y={rowY(0)} w={108} h={RH} lines={[zh ? "提交" : "commit"]} color={THEME.emerald} />
      <Tile x={TURN - 120} y={rowY(1)} w={114} h={RH} lines={[zh ? "提交" : "commit"]} color={THEME.emerald} />
      <Appear at={oldest}>
        <rect x={STORE_DONE - 104} y={rowY(0)} width={108} height={RH} rx={8} fill="none" stroke={THEME.emerald} strokeWidth={5} />
        <rect x={TURN - 120} y={rowY(1)} width={114} height={RH} rx={8} fill="none" stroke={THEME.emerald} strokeWidth={5} />
      </Appear>
      <Appear at={wait}>
        <EmptyCell x={START[2]} y={rowY(2)} w={TURN - START[2] - 6} h={RH} />
      </Appear>
      <Appear at={wait} until={cost}>
        <T x={(START[2] + TURN) / 2} y={rowMid(2)} size={28} weight={700} color={THEME.red} anchor="middle">{zh ? "等：還不是最老的" : "wait: not the oldest yet"}</T>
      </Appear>
      <Appear at={cost + 0.35}>
        <T x={(START[2] + TURN) / 2} y={rowMid(2)} size={28} weight={700} color={THEME.red} anchor="middle">{zh ? "代價：不能和前面的指令重疊執行" : "the cost: no overlap with earlier ones"}</T>
      </Appear>
      <Appear at={send}>
        <Tile x={TURN + 4} y={rowY(2)} w={SENT - TURN - 4} h={RH} lines={[zh ? "送出請求" : "send request"]} color={DEVICE} />
        <Arrow points={[[SENT + 6, rowMid(2)], [PLIC_X - 6, rowMid(2)]]} color={DEVICE} width={5} />
        <Box x={PLIC_X} y={rowY(2)} w={1808 - PLIC_X} h={RH} color={DEVICE} strokeWidth={3} />
        <T x={(PLIC_X + 1808) / 2} y={rowMid(2)} size={30} weight={700} anchor="middle">PLIC</T>
      </Appear>
      <Appear at={send}>
        <line x1={TURN} x2={TURN} y1={0} y2={rowY(2) + RH + 10 + 150 * (1 - tall)} stroke={THEME.textPrimary} strokeWidth={3} strokeDasharray="8 7" />
      </Appear>
      <Appear at={send}>
        <T x={TURN + 20} y={rowMid(0)} size={28} weight={700}>{zh ? <>輪到 <Code>lw</Code>：它是最老的了</> : <>now the <Code>lw</Code> is the oldest</>}</T>
      </Appear>
      <Appear at={safe}>
        <T x={TURN + 20} y={rowMid(1)} size={28} weight={700} color={THEME.emerald}>{zh ? "不會再被取消" : "nothing ahead can cancel it"}</T>
      </Appear>
      <Appear at={0} until={rtl}>
        <Arrow points={[[START[0], 580], [1808, 580]]} />
        <T x={START[0]} y={616} size={26} color={THEME.textMuted}>{zh ? "時間" : "time"}</T>
      </Appear>

      {/* the rule in the RTL */}
      <Appear at={rtl + 0.35}>
        <Box x={0} y={CARD} w={1808} h={330} fill="#060A14" />
        <T x={24} y={CARD + 26} size={22} color={THEME.textMuted} mono>core/load_unit.sv:248-250</T>
        <line x1={0} x2={1808} y1={CARD + 50} y2={CARD + 50} stroke={THEME.borderSubtle} strokeWidth={2} />
      </Appear>
      <Appear at={l1} until={l2}>{bar(0)}</Appear>
      <Appear at={l2} until={l3}>{bar(1)}</Appear>
      <Appear at={l3}>{bar(2)}</Appear>
      <Appear at={rtl + 0.35}>
        {RTL.map((l, i) => (
          <T key={l} x={24} y={lineY(i)} size={SIZE} mono>
            {i < 2 ? l : (
              <>
                {l.slice(0, l.indexOf(" || sdtrig"))}
                <tspan fill={THEME.textMuted}>{l.slice(l.indexOf(" || sdtrig"))}</tspan>
              </>
            )}
          </T>
        ))}
        {under(dbg, THEME.textMuted)}
        <T x={(dbg[0] + dbg[1]) / 2} y={lineY(2) + 60} size={24} color={THEME.textMuted} anchor="middle">{zh ? "除錯用，這個配置沒有開" : "for debug triggers, off here"}</T>
      </Appear>
      <Appear at={l1}>
        {wave(0, "not_commit_time", TURN, THEME.textPrimary)}
        <T x={1784} y={lineY(0)} size={28} weight={700} anchor="end">{zh ? "還沒輪到這條 load 提交嗎？" : "not yet this load's turn to commit?"}</T>
      </Appear>
      <Appear at={l2}>
        {wave(1, "inflight_stores", DRAINED, THEME.textPrimary)}
        <T x={1784} y={lineY(1)} size={28} weight={700} anchor="end">{zh ? "前面的 store 還沒全部送完嗎？" : "earlier stores still on their way?"}</T>
      </Appear>
      <Appear at={l3}>
        {under(or, THEME.textPrimary)}
        <T x={(or[0] + or[1]) / 2} y={lineY(2) + 60} size={28} weight={700} anchor="middle">{zh ? "只要有一個「是」" : "if either answer is yes"}</T>
      </Appear>
      <Appear at={region}>
        {under(ni, DEVICE)}
        <T x={(ni[0] + ni[1]) / 2} y={lineY(2) + 60} size={28} weight={700} color={DEVICE} anchor="middle">{zh ? "而且讀取有副作用" : "and the address has side effects"}</T>
      </Appear>
      <Appear at={stall}>
        {wave(2, "stall_ni", TURN, THEME.red)}
        <T x={24} y={lineY(2) + 118} size={32} weight={700} color={THEME.red}>{zh ? "stall_ni = 1：這條 load 停下來等" : "stall_ni = 1: the load waits"}</T>
      </Appear>
      <Source>{zh ? "時間圖是示意，未按比例" : "Timeline is illustrative, not to scale"}</Source>
    </Stage>
  );
};
