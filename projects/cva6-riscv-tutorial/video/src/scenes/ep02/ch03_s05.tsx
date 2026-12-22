import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, InsnCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines, OtherCell } from "../ep01/ch06_s01";
import { HIT } from "./ch01_s03";
import { LineCells } from "./ch02_s01";

const CACHE = { x: 262, w: 984, h: 536 };
const CARD_W = 300;
const cardX = (i: number) => CACHE.x + 22 + i * (CARD_W + 20);
const CARD_Y = 60;
const CARD_H = 220;
const LINE_Y = 170;
const SLOT_Y = 376;
const SLOT_H = 80;
const MID = SLOT_Y + SLOT_H / 2;
const slotX = (i: number) => CACHE.x + 26 + i * 117;
const BUS = { x: 1266, w: 216 };
const MEM = { x: 1500, w: 308 };
const CPU_Y = 612;

/** A cache line; `hit` is the number that has just been written. */
const CacheLine: React.FC<{ x: number; hit?: number }> = ({ x, hit = -1 }) => (
  <g>
    <LineCells x={x} y={LINE_Y} cw={32} h={52} first={1} size={22} color={(i) => (i === hit ? HIT : undefined)} />
    {hit < 0 ? null : <rect x={x + hit * 32} y={LINE_Y - 5} width={32} height={62} rx={4} fill={HIT} fillOpacity={0.35} stroke={HIT} strokeWidth={4} />}
  </g>
);
const NoLine: React.FC<{ x: number }> = ({ x }) => (
  <rect x={x} y={LINE_Y} width={256} height={52} rx={6} fill="none" stroke={THEME.textMuted} strokeWidth={2} strokeDasharray="8 7" />
);

export const Ch03S05: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    store: at("把暫存器的值寫進", "The instruction that writes"),
    through: at("採用 write-through", "is write-through, which"),
    every: at("每一筆寫入都會送到", "every write goes to memory"),
    inCache: at("如果那條 line 剛好", "If the line happens"),
    both: at("就一起更新", "it is updated too"),
    absent: at("如果不在", "If not, the line"),
    none: at("不會為了寫入", "not brought in just"),
    ask: at("處理器要等嗎", "does the processor wait"),
    no: at("不用。", "No."),
    buffer: at("寫入的資料先放進", "The data goes into"),
    send: at("再由它送往", "the buffer sends it on"),
    room: at("只要還有空位", "as long as it has room"),
    replace: at("write-through 的好處", "The nice thing about"),
    drop: at("直接丟掉就可以", "just means dropping it"),
    price: at("代價是", "The price is"),
  };
  const cached = zh ? ["line 在 cache 裡"] : ["line in the cache"];
  const priced = useAppear(t.price);
  const dropped = useAppear(t.drop);
  // A write runs along the lower path to memory.
  const trip = interpolate(sec, [t.every, t.every + 1.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const value = (x: number, y: number, w = 96, h = 56) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={THEME.bgCardSolid} />
      <rect x={x} y={y} width={w} height={h} rx={8} fill={HIT} fillOpacity={0.3} stroke={HIT} strokeWidth={2.5} />
      <T x={x + w / 2} y={y + h / 2} size={24} weight={700} color={HIT} anchor="middle">8 B</T>
    </g>
  );
  const card = (i: number, from: number, head: string[], note: string[], noteAt: number, color: string, body: React.ReactNode) => (
    <Appear at={from}>
      <Box x={cardX(i)} y={CARD_Y} w={CARD_W} h={CARD_H} color={THEME.borderSubtle} fill={THEME.bgDeep} />
      <Lines x={cardX(i) + CARD_W / 2} y={CARD_Y + 50} lines={head} size={26} weight={700} />
      {body}
      <Appear at={noteAt}>
        <Lines x={cardX(i) + CARD_W / 2} y={CARD_Y + 190} lines={note} size={24} weight={700} color={color} />
      </Appear>
    </Appear>
  );

  return (
    <Stage scene={scene}>
      {/* the store */}
      <OtherCell x={0} y={MID - 40} w={180} h={80} label="sd" size={40} color={THEME.textPrimary} />
      <Appear at={t.store}>
        <Lines x={0} y={MID + 86} lines={zh ? ["store：", "暫存器 → 記憶體"] : ["store:", "register → memory"]} size={26} anchor="start" color={THEME.textSecondary} />
      </Appear>

      <Box x={CACHE.x} y={0} w={CACHE.w} h={CACHE.h} color={THEME.borderGlow} />
      <T x={CACHE.x + 24} y={32} size={32} weight={700}>D-cache</T>
      <Appear at={t.through}>
        <T x={CACHE.x + CACHE.w - 24} y={32} size={32} weight={700} color={HIT} anchor="end">write-through</T>
      </Appear>

      {/* the bus and memory */}
      <rect x={BUS.x} y={MID - 44} width={BUS.w} height={88} rx={10} fill={priced > 0 ? THEME.amber : THEME.cobalt} fillOpacity={0.18} stroke={priced > 0 ? THEME.amber : THEME.cobalt} strokeWidth={priced > 0 ? 5 : 3} />
      <T x={BUS.x + BUS.w / 2} y={MID + 72} size={28} weight={700} color={priced > 0 ? THEME.amber : THEME.textPrimary} anchor="middle">{zh ? "匯流排" : "bus"}</T>
      <Box x={MEM.x} y={0} w={MEM.w} h={CACHE.h} color={THEME.textSecondary} />
      <T x={MEM.x + 24} y={32} size={32} weight={700}>{zh ? "記憶體" : "Memory"}</T>
      <Appear at={t.every}>
        <Arrow points={[[BUS.x + 12, MID], [MEM.x + 60, MID]]} color={HIT} width={4} />
      </Appear>
      <Appear at={t.every} until={t.buffer}>
        <line x1={186} x2={BUS.x + 12} y1={MID} y2={MID} stroke={HIT} strokeWidth={4} />
        {trip < 1 ? value(190 + (MEM.x - 120) * trip, MID - 28) : null}
      </Appear>
      <Appear at={t.every + 1.6}>
        {value(MEM.x + 68, MID - 34, 190, 68)}
        <T x={MEM.x + 163} y={MID + 66} size={26} weight={700} color={HIT} anchor="middle">{zh ? "每一筆都寫到" : "gets every write"}</T>
      </Appear>

      {/* the line in the cache */}
      {card(0, t.inCache, cached, zh ? ["一起更新"] : ["updated too"], t.both, HIT, (
        <>
          <CacheLine x={cardX(0) + 22} />
          <Appear at={t.both}>
            <CacheLine x={cardX(0) + 22} hit={3} />
          </Appear>
        </>
      ))}
      <Appear at={t.both}>
        <Arrow points={[[90, MID - 44], [90, LINE_Y + 26], [cardX(0) + 16, LINE_Y + 26]]} color={HIT} width={4} />
      </Appear>
      {card(1, t.absent, zh ? ["line 不在"] : ["line not in the cache"], zh ? ["不搬進來"] : ["not brought in"], t.none, THEME.textSecondary, <NoLine x={cardX(1) + 22} />)}
      {card(2, t.replace, zh ? ["要換掉一條 line"] : ["replacing a line"], zh ? ["丟掉，不用寫回去"] : ["drop it: no write-back"], t.drop, THEME.emerald, (
        <>
          <g opacity={1 - dropped}><CacheLine x={cardX(2) + 22} /></g>
          <g opacity={dropped}><NoLine x={cardX(2) + 22} /></g>
        </>
      ))}

      {/* the write buffer */}
      <Appear at={t.buffer}>
        <Arrow points={[[186, MID], [CACHE.x + 12, MID]]} color={HIT} width={4} />
        <Box x={CACHE.x + 14} y={306} w={CACHE.w - 28} h={216} color={THEME.cobalt} fill="#0B1222" />
        <T x={CACHE.x + 34} y={340} size={30} weight={700}>{zh ? "write buffer：8 筆" : "write buffer: 8 entries"}</T>
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={slotX(i)} y={SLOT_Y} width={107} height={SLOT_H} rx={10} fill={THEME.bgCardSolid} stroke="rgba(148,163,184,0.5)" strokeWidth={2} />
        ))}
        {[7, 6, 5, 4].map((i, k) => (
          <Appear key={i} at={t.buffer + 0.4 + k * 0.6} until={i === 7 ? t.send + 0.8 : undefined}>{value(slotX(i) + 6, SLOT_Y + 8, 95, SLOT_H - 16)}</Appear>
        ))}
      </Appear>
      <Appear at={t.send + 0.8}>{value(BUS.x + 58, MID - 28, 100)}</Appear>
      <Appear at={t.room}>
        <T x={(slotX(0) + slotX(3) + 107) / 2} y={SLOT_Y + SLOT_H + 32} size={26} weight={700} color={THEME.emerald} anchor="middle">{zh ? "還有空位" : "still has room"}</T>
      </Appear>
      <Appear at={t.price}>
        <Lines x={BUS.x + BUS.w / 2} y={MID - 96} lines={zh ? ["每一筆寫入", "都走這裡"] : ["every write", "goes this way"]} size={28} weight={700} color={THEME.amber} />
      </Appear>

      {/* the processor meanwhile */}
      <Appear at={t.ask}>
        <T x={0} y={CPU_Y + 36} size={30} weight={700}>{zh ? "處理器" : "Processor"}</T>
        <OtherCell x={CACHE.x} y={CPU_Y} w={140} h={72} label="sd" size={32} color={THEME.textPrimary} />
      </Appear>
      <Appear at={t.ask} until={t.no}>
        <T x={CACHE.x + 176} y={CPU_Y + 36} size={34} weight={700}>{zh ? "要等嗎？" : "wait?"}</T>
      </Appear>
      <Appear at={t.no + 0.35}>
        <T x={CACHE.x + CACHE.w + 30} y={CPU_Y + 36} size={30} weight={700} color={THEME.emerald}>{zh ? "不用等，繼續往下做" : "no waiting: it keeps going"}</T>
      </Appear>
      {(["ld", "add", "addi", "bne", "ld"] as const).map((insn, i) => (
        <Appear key={i} at={t.no + 0.35 + i * 0.9}>
          <InsnCell x={CACHE.x + 160 + i * 160} y={CPU_Y} w={140} h={72} insn={insn} />
        </Appear>
      ))}
      <Appear at={t.room}>
        <Source>{zh ? "設定 cv64a60ax_nofd；write buffer 滿了，store 就要等" : "Configuration cv64a60ax_nofd; when the write buffer is full, a store has to wait"}</Source>
      </Appear>
    </Stage>
  );
};
