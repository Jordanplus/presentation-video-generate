import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/* First picture: the jobs of one instruction, each done by its own piece of hardware. */
const BW = 302;
const GAP = (W - 5 * BW) / 4;
const BY = 220;
const BH = 250;
const bx = (i: number) => i * (BW + GAP);

/* Second picture: two charts over the cycles 1 to 24. */
const X0 = 220;
const CELL = 66;
const x = (cycle: number) => X0 + (cycle - 1) * CELL;
const PITCH = 54;
const RH = 46;
const TOP = { head: 22, y: 50 };
const LOW = { head: 398, y: 426 };
const NOTE_X = x(10) + 24;

/** `n` equal steps between two moments: 0 before `from`, n from `to` on. */
const useSteps = (from: number, to: number, n: number) => {
  const { fps } = useVideoConfig();
  const s = Math.floor(((useCurrentFrame() / fps - from) / (to - from)) * n);
  return Math.max(0, Math.min(n, s));
};

const Token: React.FC<{ stage: number; n: number }> = ({ stage, n }) => (
  <g>
    <rect x={bx(stage) + BW / 2 - 38} y={BY - 92} width={76} height={60} rx={30} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2.5} />
    <T x={bx(stage) + BW / 2} y={BY - 62} size={32} weight={700} mono anchor="middle">
      {n}
    </T>
  </g>
);

/** The clock under the stages; the edge that has just passed is marked. */
const Clock: React.FC<{ y: number; edge: number }> = ({ y, edge }) => {
  const step = W / 6;
  const pts: string[] = [];
  for (let c = 0; c < 6; c++) {
    const a = c * step;
    pts.push(`${a},${y + 70}`, `${a + step / 2},${y + 70}`, `${a + step / 2},${y}`, `${a + step},${y}`);
  }
  return (
    <g>
      <polyline points={pts.join(" ")} fill="none" stroke={THEME.textMuted} strokeWidth={3} strokeLinejoin="round" />
      {[0, 1, 2, 3, 4, 5].map((c) => {
        const cx = (c + 0.5) * step;
        return <polygon key={c} points={`${cx},${y + 20} ${cx - 13},${y + 48} ${cx + 13},${y + 48}`} fill={c === edge ? THEME.textPrimary : THEME.textMuted} opacity={c <= edge ? 1 : 0.4} />;
      })}
    </g>
  );
};

export const Ch03S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const jobs: Array<{ name: string[]; t: number }> = [
    { name: zh ? ["從記憶體", "取出來"] : ["fetch it"], t: at("從記憶體取出來", "fetch it") },
    { name: zh ? ["看懂它"] : ["work out", "what it is"], t: at("看懂它", "work out what it is") },
    { name: zh ? ["準備資料"] : ["get its", "data ready"], t: at("準備資料", "get its data ready") },
    { name: zh ? ["運算"] : ["compute"], t: at("運算", "compute") },
    { name: zh ? ["寫回結果"] : ["write the", "result back"], t: at("最後寫回結果", "write the result back") },
  ];
  const simple = at("最簡單的做法", "The simplest approach");
  const idle = at("這樣大部分的電路", "but then most of the hardware");
  const pipe = at("Pipeline 的想法", "A pipeline cuts");
  const flops = at("級和級之間放一排正反器", "puts a row of flip-flops");
  const move = at("每個週期把手上的指令", "and moves every instruction");
  const chart = at("假設切成六級", "With six stages");
  const topEnd = at("要 24 個週期", "take twenty-four cycles");
  const overlap = at("重疊起來做", "Overlapped");
  const lowEnd = at("理想上只要", "just nine");
  const six = at("每條指令還是走六級", "each instruction still goes");
  const same = at("自己沒有變快", "It didn't get faster");
  const more = at("變多的", "More of them finish");

  const { fps } = useVideoConfig();
  const sec = useCurrentFrame() / fps;
  const job = jobs.filter((j) => sec >= j.t).length - 1;
  const single = useSteps(simple, pipe, 5);
  const shift = useSteps(move, move + 0.55 * (chart - move), 4); // then all five are busy, long enough to be seen
  const lower = 70 * (1 - useAppear(flops)); // nothing below the row yet: it stands in the middle
  const topPos = useSteps(chart, topEnd, 24);
  const lowPos = useSteps(overlap, lowEnd, 9);
  const busy = (i: number) => sec < simple || sec >= pipe || i === Math.min(single, 4);

  const Chart: React.FC<{ y: number; head: number; name: string; start: (i: number) => number; pos: number }> = ({ y, head, name, start, pos }) => (
    <g>
      <T x={0} y={head} size={28} weight={700}>
        {name}
      </T>
      {Array.from({ length: 24 }, (_, c) => (
        <T key={c} x={x(c + 1) + CELL / 2} y={head} size={22} color={THEME.textMuted} mono anchor="middle">
          {c + 1}
        </T>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <T x={0} y={y + i * PITCH + RH / 2} size={24} color={THEME.textSecondary}>
            {zh ? `第 ${i + 1} 條指令` : `Instruction ${i + 1}`}
          </T>
          <line x1={X0} x2={x(25)} y1={y + i * PITCH + PITCH - 4} y2={y + i * PITCH + PITCH - 4} stroke="rgba(148,163,184,0.14)" strokeWidth={2} />
          {[0, 1, 2, 3, 4, 5].map((s) => {
            const c = start(i) + s;
            return c <= pos ? (
              <g key={s}>
                <rect x={x(c) + 2} y={y + i * PITCH} width={CELL - 4} height={RH} rx={8} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.textSecondary} strokeWidth={2} />
                <T x={x(c) + CELL / 2 - (s === 5 ? 13 : 0)} y={y + i * PITCH + RH / 2} size={26} weight={700} mono anchor="middle">
                  {s + 1}
                </T>
                {s === 5 ? (
                  <polyline
                    points={[[35, 24], [42, 32], [54, 14]].map(([dx, dy]) => `${x(c) + dx},${y + i * PITCH + dy}`).join(" ")}
                    fill="none"
                    stroke={THEME.emerald}
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : null}
              </g>
            ) : null;
          })}
        </g>
      ))}
    </g>
  );
  const Total: React.FC<{ y: number; n: number }> = ({ y, n }) => (
    <g>
      <polyline points={`${x(1) + 2},${y} ${x(1) + 2},${y + 12} ${x(n + 1) - 2},${y + 12} ${x(n + 1) - 2},${y}`} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
      <T x={(x(1) + x(n + 1)) / 2} y={y + 40} size={34} weight={700} anchor="middle">
        {zh ? `${n} 週期` : `${n} cycles`}
      </T>
    </g>
  );

  return (
    <Stage scene={scene}>
      <Appear at={-1} until={chart}>
        <Appear at={-1} until={simple - 0.35}>
          <T x={0} y={40} size={34} weight={700}>
            {zh ? "一條指令要做的事" : "The jobs of one instruction"}
          </T>
        </Appear>
        <Appear at={simple} until={pipe - 0.35}>
          <T x={0} y={40} size={34} weight={700}>
            {zh ? "一條完全做完，才開始下一條" : "Finish one instruction before starting the next"}
          </T>
        </Appear>
        <Appear at={pipe}>
          <T x={0} y={40} size={34} weight={700}>
            {zh ? "Pipeline：切成幾級，每一級同時做不同的指令" : "Pipeline: cut into stages, each working on a different instruction"}
          </T>
        </Appear>
        <g transform={`translate(0,${lower})`}>
        {jobs.map((j, i) => (
          <g key={i}>
            <Box x={bx(i)} y={BY} w={BW} h={BH} color={THEME.borderGlow} />
            <Appear at={j.t}>
              {j.name.map((l, k) => (
                <T key={l} x={bx(i) + BW / 2} y={BY + 90 + (k - (j.name.length - 1) / 2) * 48} size={36} weight={700} anchor="middle">
                  {l}
                </T>
              ))}
            </Appear>
            {i < 4 ? <Arrow points={[[bx(i) + BW + 4, BY + BH / 2], [bx(i + 1) - 4, BY + BH / 2]]} /> : null}
          </g>
        ))}
        <Appear at={idle} until={pipe}>
          {jobs.map((j, i) =>
            busy(i) ? null : (
              <g key={i}>
                <rect x={bx(i)} y={BY} width={BW} height={BH} rx={12} fill="url(#empty-slot)" />
                <rect x={bx(i) + BW / 2 - 60} y={BY + 166} width={120} height={56} rx={10} fill={THEME.bgCardSolid} />
                <T x={bx(i) + BW / 2} y={BY + 194} size={30} weight={700} color={THEME.textMuted} anchor="middle">
                  {zh ? "在等" : "idle"}
                </T>
              </g>
            ),
          )}
        </Appear>
        {sec < simple ? (
          <Token stage={Math.max(job, 0)} n={1} />
        ) : sec < pipe ? (
          <Token stage={Math.min(single, 4)} n={1} />
        ) : (
          [0, 1, 2, 3, 4].map((i) => (shift - i >= 0 ? <Token key={i} stage={i} n={shift - i + 1} /> : null))
        )}
        </g>
        <Appear at={flops}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={bx(i) + BW + GAP / 2 - 8} y={BY + 24} width={12} height={BH - 48} rx={3} fill={THEME.cobalt} />
          ))}
          <rect x={0} y={BY + BH + 60} width={12} height={44} rx={3} fill={THEME.cobalt} />
          <T x={30} y={BY + BH + 82} size={28} color={THEME.textSecondary}>
            {zh ? "一排正反器：每個時脈上緣，把工作交給下一級" : "Flip-flops: on every rising clock edge, hand the work to the next stage"}
          </T>
        </Appear>
        <Appear at={move}>
          <Clock y={BY + BH + 180} edge={shift} />
        </Appear>
      </Appear>

      <Appear at={chart + 0.35}>
        <Chart y={TOP.y} head={TOP.head} name={zh ? "一條一條做" : "One at a time"} start={(i) => 1 + 6 * i} pos={topPos} />
      </Appear>
      <Appear at={topEnd}>
        <Total y={TOP.y + 4 * PITCH + 2} n={24} />
      </Appear>
      <Appear at={overlap}>
        <Chart y={LOW.y} head={LOW.head} name={zh ? "重疊起來做" : "Overlapped"} start={(i) => 1 + i} pos={lowPos} />
        <T x={x(25)} y={LOW.y + 4 * PITCH + 42} size={24} color={THEME.textMuted} anchor="end">
          {zh ? "理想情況：中間都不用等" : "ideal case: nothing ever has to wait"}
        </T>
      </Appear>
      <Appear at={lowEnd}>
        <Total y={LOW.y + 4 * PITCH + 2} n={9} />
      </Appear>

      {[TOP, LOW].map((c, k) => (
        <g key={c.y}>
          <Appear at={six}>
            <rect x={x(1) - 3} y={c.y - 4} width={6 * CELL + 6} height={RH + 8} rx={10} fill="none" stroke={THEME.textPrimary} strokeWidth={5} />
          </Appear>
          <Appear at={same}>
            <T x={NOTE_X} y={c.y + RH / 2} size={28} weight={700}>
              {zh ? "一條指令：都是 6 級，沒有變快" : "one instruction: 6 stages in both, no faster"}
            </T>
          </Appear>
          <Appear at={more}>
            <rect x={x(1) - 8} y={c.y - 9} width={9 * CELL + 16} height={4 * PITCH + 10} rx={12} fill={THEME.emerald} fillOpacity={0.1} stroke={THEME.emerald} strokeWidth={3} strokeDasharray="10 8" />
            {k === 0 ? (
              <T x={x(1) + 16} y={c.y + 3 * PITCH + RH / 2} size={28} weight={700} color={THEME.emerald}>
                {zh ? "前 9 個週期：做完 1 條" : "first 9 cycles: 1 finished"}
              </T>
            ) : (
              <T x={NOTE_X} y={c.y + 3 * PITCH + RH / 2} size={28} weight={700} color={THEME.emerald}>
                {zh ? "前 9 個週期：做完 4 條" : "first 9 cycles: 4 finished"}
              </T>
            )}
          </Appear>
        </g>
      ))}
    </Stage>
  );
};
