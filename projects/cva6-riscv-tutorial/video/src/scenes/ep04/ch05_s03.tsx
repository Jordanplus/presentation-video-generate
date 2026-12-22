import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, InsnCell, Source, Stage, T, useAppear, W, type Insn } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { REG } from "../ep01/ch02_s01";
import { Lines } from "../ep01/ch06_s01";
import { SpecDoc } from "./ch02_s01";
import { MISSED, REACHED } from "./ch05_s01";

/* The two versions of the loop, one below the other, as in ep01/ch07_s03. */
const CELL = 196;
const PITCH = 214;
const CH = 84;
const loopY = (i: number) => 142 + i * 244; // top of the instructions
const TEXT: Record<Insn, string> = { ld: "ld a5,0(a4)", add: "add a0,a0,a5", addi: "addi a4,a4,8", bne: "bne a4,a1" };

/* The list of situations. */
const LX = 1000;
const LW = W - LX;
const RH = 84;
const rowY = (i: number) => 44 + i * 102;

/* All bins: 192 columns of 12. */
const BINS = 2298;
const HIT = 2281;
const WY = 596;
const P = W / 192;
const cells = (from: number, to: number) => {
  let d = "";
  for (let i = from; i < to; i++) d += `M${(Math.floor(i / 12) * P + 1).toFixed(1)},${(WY + (i % 12) * P + 1).toFixed(1)}h${(P - 2).toFixed(1)}v${(P - 2).toFixed(1)}h${(2 - P).toFixed(1)}z`;
  return d;
};
const WALL_HIT = cells(0, HIT);
const WALL_REST = cells(HIT, BINS);

const Loop: React.FC<{ i: number; order: Insn[]; distance: string; path: number }> = ({ i, order, distance, path }) => {
  const y = loopY(i);
  const a = CELL / 2;
  const b = order.indexOf("add") * PITCH + CELL / 2;
  const mid = (a + b) / 2;
  return (
    <g>
      {order.map((insn, k) => <InsnCell key={insn} x={k * PITCH} y={y} w={CELL} h={CH} insn={insn} label={TEXT[insn]} size={24} />)}
      <g opacity={path}>
        <Arrow points={[[a, y - 3], [a, y - 34], [b, y - 34], [b, y - 3]]} color={REG.a5} width={4} />
        <T x={mid} y={y - 56} size={28} weight={700} color={REG.a5} anchor="middle">
          <tspan fontFamily={THEME.fontMono}>a5</tspan>
          {distance}
        </T>
      </g>
    </g>
  );
};

export const Ch05S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    cannot: at("看不出某種情況", "It can't tell you"),
    second: at("所以還有第二種", "So there is a second kind"),
    people: at("先由人照著規格", "People read the specification"),
    list: at("列出想看到的情況", "list the situations"),
    tool: at("再統計測試", "Then a tool records"),
    bin: at("叫做一個 bin", "is called a bin"),
    loops: at("例如 load 的結果", "For example"),
    next: at("緊接著的下一條", "the very next instruction"),
    later: at("隔一條才用", "used one instruction later"),
    same: at("這剛好就是第 1 集", "Those happen to be"),
    swapped: at("和對調後的版本", "the swapped version"),
    all: at("2,298 個 bin", "2,298 bins"),
    hit: at("命中 2,281", "hit 2,281"),
    rest: at("其餘 17 個", "The other 17"),
  };
  const situations: Array<{ text: string; hit: number }> = [
    { text: zh ? "load 的結果，下一條就用" : "load result used by the next instruction", hit: t.next + 0.5 },
    { text: zh ? "load 的結果，隔一條才用" : "load result used one instruction later", hit: t.later + 0.5 },
    { text: zh ? "除法：最小的負數 ÷ −1" : "divide: most negative number ÷ −1", hit: t.tool + 0.4 },
    { text: zh ? "分支沒有跳" : "a branch that is not taken", hit: t.tool + 1 },
    { text: zh ? "在 U 模式遇到非法指令" : "an illegal instruction in U mode", hit: t.tool + 1.6 },
  ];
  const lit = [useAppear(t.next), useAppear(t.later)];
  const sweep = interpolate(sec, [t.hit, t.hit + 1.4], [0, W], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const listed = (i: number) => t.list + i * 0.45;

  return (
    <Stage scene={scene}>
      {/* what code coverage sees */}
      <Appear at={-1} until={t.second}>
        <Box x={0} y={90} w={760} h={430} color={REACHED} />
        <T x={32} y={134} size={36} weight={700}>Code coverage</T>
        <T x={728} y={134} size={26} color={THEME.textSecondary} anchor="end">{zh ? "只看程式碼" : "looks only at the code"}</T>
        {[430, 520, 360, 470, 300].map((w, i) => (
          <g key={i}>
            <rect x={40 + (i % 3 ? 40 : 0)} y={190 + i * 62} width={w} height={26} rx={6} fill={THEME.textMuted} fillOpacity={0.4} />
            <polyline transform={`translate(700 ${203 + i * 62}) scale(0.5)`} points="-30,2 -8,24 32,-24" fill="none" stroke={REACHED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </Appear>
      <Appear at={t.cannot} until={t.people - 0.35}>
        <Box x={880} y={90} w={W - 880} h={430} color={MISSED} dashed strokeWidth={3} />
        <T x={912} y={134} size={36} weight={700}>{zh ? "這種情況發生過嗎？" : "Did this situation ever happen?"}</T>
        <InsnCell x={930} y={250} w={300} h={100} insn="ld" label="ld a5,0(a4)" size={32} />
        <InsnCell x={1330} y={250} w={300} h={100} insn="add" label="add a0,a0,a5" size={32} />
        <Arrow points={[[1236, 300], [1324, 300]]} color={REG.a5} width={4} />
        <T x={1280} y={220} size={28} weight={700} mono color={REG.a5} anchor="middle">a5</T>
        <T x={1718} y={300} size={100} weight={700} color={MISSED} anchor="middle">?</T>
        <T x={1344} y={436} size={30} color={THEME.textSecondary} anchor="middle">{zh ? "從程式碼看不出來" : "the code alone can't tell"}</T>
      </Appear>

      {/* functional coverage: from the specification to a list */}
      <Appear at={t.second + 0.35} until={t.people - 0.35}>
        <Box x={0} y={90} w={760} h={430} color={REACHED} />
        <T x={32} y={134} size={36} weight={700}>Functional coverage</T>
        <T x={728} y={134} size={26} color={THEME.textSecondary} anchor="end">{zh ? "看情況有沒有發生" : "looks at situations"}</T>
        {[430, 520, 360, 470, 300].map((w, i) => (
          <g key={i}>
            <rect x={40} y={183 + i * 62} width={40} height={40} rx={6} fill="none" stroke={THEME.textSecondary} strokeWidth={3} />
            <rect x={104} y={190 + i * 62} width={w} height={26} rx={6} fill={THEME.textMuted} fillOpacity={0.4} />
          </g>
        ))}
        <Arrow points={[[872, 305], [768, 305]]} color={MISSED} width={4} />
      </Appear>
      <Appear at={t.people} until={t.loops}>
        <SpecDoc x={40} y={130} w={220} h={300} />
        {[230, 270, 310, 350, 390].map((y) => <line key={y} x1={68} x2={232} y1={y} y2={y} stroke={THEME.textMuted} strokeWidth={5} />)}
        <T x={150} y={466} size={28} weight={700} anchor="middle">{zh ? "RISC-V 規格" : "RISC-V spec"}</T>
        <circle cx={520} cy={222} r={34} fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.textPrimary} strokeWidth={3} />
        <path d="M452,346 V330 A68,60 0 0 1 588,330 V346 Z" fill={THEME.cobalt} fillOpacity={0.35} stroke={THEME.textPrimary} strokeWidth={3} strokeLinejoin="round" />
        <Arrow points={[[286, 280], [430, 280]]} color={THEME.textPrimary} width={4} />
        <T x={520} y={384} size={28} weight={700} anchor="middle">{zh ? "由人來讀" : "people read it"}</T>
      </Appear>
      <Appear at={t.list} until={t.loops}>
        <Arrow points={[[612, 280], [976, 280]]} color={THEME.textPrimary} width={4} />
        <T x={794} y={246} size={28} weight={700} anchor="middle">{zh ? "列出想看到的情況" : "list the situations"}</T>
      </Appear>
      <Appear at={t.tool} until={t.loops}>
        <Box x={430} y={440} w={390} h={96} color={REACHED} />
        <Lines x={625} y={488} lines={zh ? ["工具統計：", "測試有沒有遇到"] : ["a tool records", "what the tests hit"]} size={27} weight={700} />
        <Arrow points={[[826, 488], [976, 488]]} color={REACHED} width={4} />
      </Appear>
      <Appear at={t.list}>
        <T x={LX} y={16} size={28} weight={700}>{zh ? "想看到的情況" : "Situations to see"}</T>
      </Appear>
      {situations.map((s, i) => (
        <Appear key={i} at={listed(i)}>
          <Box x={LX} y={rowY(i)} w={LW} h={RH} color={THEME.textMuted} />
          <rect x={LX + 20} y={rowY(i) + 22} width={40} height={40} rx={6} fill="none" stroke={THEME.textSecondary} strokeWidth={3} />
          <T x={LX + 82} y={rowY(i) + RH / 2} size={28} weight={600}>{s.text}</T>
          <Appear at={s.hit}>
            <rect x={LX} y={rowY(i)} width={LW} height={RH} rx={12} fill={REACHED} fillOpacity={0.16} stroke={REACHED} strokeWidth={i < 2 ? 4 : 2.5} />
            <rect x={LX + 20} y={rowY(i) + 22} width={40} height={40} rx={6} fill={REACHED} fillOpacity={0.3} stroke={REACHED} strokeWidth={3} />
            <polyline transform={`translate(${LX + 40} ${rowY(i) + 42}) scale(0.5)`} points="-30,2 -8,24 32,-24" fill="none" stroke={REACHED} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
          </Appear>
        </Appear>
      ))}
      <Appear at={t.bin}>
        {situations.map((s, i) => (
          <g key={i}>
            <rect x={W - 88} y={rowY(i) + 22} width={70} height={40} rx={20} fill={THEME.cobalt} fillOpacity={0.28} stroke={THEME.cobalt} strokeWidth={2} />
            <T x={W - 53} y={rowY(i) + 42} size={26} weight={700} anchor="middle">bin</T>
          </g>
        ))}
      </Appear>

      {/* the two versions of our loop */}
      <Appear at={t.loops + 0.35}>
        <Loop i={0} order={["ld", "add", "addi", "bne"]} distance={zh ? "：下一條就用" : ": next instruction"} path={lit[0]} />
      </Appear>
      <Appear at={t.later - 0.5}>
        <Loop i={1} order={["ld", "addi", "add", "bne"]} distance={zh ? "：隔一條才用" : ": one instruction later"} path={lit[1]} />
      </Appear>
      <Appear at={t.next + 0.3}>
        <Arrow points={[[zh ? 322 : 350, loopY(0) - 56], [LX - 6, rowY(0) + RH / 2]]} color={REACHED} width={4} />
      </Appear>
      <Appear at={t.later + 0.3}>
        <Arrow points={[[zh ? 428 : 490, loopY(1) - 56], [930, loopY(1) - 56], [930, rowY(1) + RH / 2], [LX - 6, rowY(1) + RH / 2]]} color={REACHED} width={4} />
      </Appear>
      {[
        { at: t.same, name: zh ? "第 1 集：原本的版本" : "Episode 1: original" },
        { at: t.swapped, name: zh ? "第 1 集：對調後的版本" : "Episode 1: swapped" },
      ].map((v, i) => (
        <Appear key={i} at={v.at}>
          <T x={0} y={loopY(i) + CH + 32} size={30} weight={700}>{v.name}</T>
        </Appear>
      ))}

      {/* the whole list */}
      <Appear at={t.all}>
        <T x={0} y={WY - 28} size={32} weight={700}>{zh ? "全部 2,298 個 bin" : "All 2,298 bins"}</T>
        <path d={WALL_HIT + WALL_REST} fill={THEME.textMuted} fillOpacity={0.25} />
      </Appear>
      <Appear at={t.hit}>
        <clipPath id="bins-hit"><rect x={0} y={WY - 2} width={sweep} height={12 * P + 4} /></clipPath>
        <path d={WALL_HIT} fill={REACHED} fillOpacity={0.75} clipPath="url(#bins-hit)" />
        <T x={330} y={WY - 28} size={32} weight={700} color={REACHED}>{zh ? "命中 2,281" : "2,281 hit"}</T>
      </Appear>
      <Appear at={t.rest}>
        <path d={WALL_REST} fill={THEME.textPrimary} />
        <T x={W} y={WY - 28} size={28} weight={700} anchor="end">{zh ? "17 個在這種配置下不可能發生，附理由" : "17 cannot happen in this configuration, each with a reason"}</T>
        <Arrow points={[[W - 5, WY - 12], [W - 5, WY - 1]]} color={THEME.textPrimary} width={3} head={false} />
      </Appear>
      <Appear at={t.list}>
        <Source>{zh ? "情況取自 dv/isa_cov/cov.py，文字簡化；數字：2026-12-14，cv64a60ax_nofd" : "Situations from dv/isa_cov/cov.py, reworded; figures: 2026-12-14, cv64a60ax_nofd"}</Source>
      </Appear>
    </Stage>
  );
};
