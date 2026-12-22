import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines, OtherCell } from "./ch06_s01";

/* Upper lane: loads over time, drawn like the timeline of ch05_s05. */
const X0 = 330;
const CELL = 295;
const x = (cycle: number) => X0 + cycle * CELL;
const loadY = (i: number) => 48 + i * 74;
const RH = 64;
/* Lower lane: the path of a store. */
const SLOT_Y = 432;
const SLOT_H = 80;
const SLOT_W = 92;
const MID = SLOT_Y + SLOT_H / 2;
const SPEC = 354; // left edge of the uncommitted entries
const DONE = 914; // left edge of the committed entries
const slotX = (section: number, i: number) => section + i * 100;
const GATE = 830;
const CACHE = { x: 1480, w: 328 };
const OLD_Y = 632;

export const Ch06S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    load: at("Load 可以一筆接一筆", "It can handle loads"),
    noWait: at("不必等前一筆", "without waiting"),
    store: at("Store 就不一樣", "Stores are different"),
    hard: at("記憶體一旦改了", "once memory has changed"),
    exec: at("所以執行 store", "So when a store executes"),
    put: at("把位址和資料放進", "puts its address and data"),
    commit: at("等這條指令真正提交", "It may write to the cache"),
    write: at("才准它往快取寫", "only after it commits"),
    why: at("為什麼要分成兩步", "Why two steps"),
    fail: at("前面的指令還可能出錯", "might still fail"),
    never: at("這個 store 就不應該發生", "this store should never happen"),
    last: at("這就帶到最後一級", "the last stage"),
  };
  const lit = 0.4 + 0.6 * useAppear(t.store);
  const steps = zh ? ["發出", "算位址、查快取", "資料回來"] : ["issue", "address → D-cache", "data comes back"];
  const slot = (x0: number, state: "live" | "erased") => (
    <g>
      {state === "live" ? (
        <OtherCell x={x0} y={SLOT_Y} w={SLOT_W} h={SLOT_H} label="sd" color={THEME.textPrimary} />
      ) : (
        <>
          <rect x={x0} y={SLOT_Y} width={SLOT_W} height={SLOT_H} rx={10} fill={THEME.bgDeep} stroke={THEME.red} strokeWidth={3} strokeDasharray="8 7" />
          <T x={x0 + SLOT_W / 2} y={MID} size={24} weight={700} color={THEME.red} anchor="middle">{zh ? "清掉" : "erased"}</T>
        </>
      )}
    </g>
  );
  const older = (color: string, text: string) => (
    <g>
      <Box x={0} y={OLD_Y} w={210} h={76} color={color} fill={color === THEME.red ? "#2A1420" : THEME.bgCardSolid} strokeWidth={color === THEME.red ? 5 : 2.5} />
      <Lines x={105} y={OLD_Y + 38} lines={zh ? ["前面的指令"] : ["an instruction", "ahead of it"]} size={zh ? 28 : 24} />
      <T x={SPEC + 76} y={OLD_Y + 38} size={28} weight={700} color={color}>{text}</T>
    </g>
  );
  const gate = (open: boolean) => (
    <g>
      {open ? (
        <>
          <rect x={GATE - 6} y={SLOT_Y - 12} width={12} height={26} rx={3} fill={THEME.emerald} />
          <rect x={GATE - 6} y={SLOT_Y + SLOT_H - 14} width={12} height={26} rx={3} fill={THEME.emerald} />
          <Arrow points={[[754, MID], [908, MID]]} color={THEME.emerald} width={4} />
        </>
      ) : (
        <rect x={GATE - 6} y={SLOT_Y - 12} width={12} height={SLOT_H + 24} rx={3} fill={THEME.textSecondary} />
      )}
    </g>
  );
  const cacheState = (text: string, color: string) => (
    <T x={CACHE.x + CACHE.w / 2} y={MID + 34} size={28} weight={700} color={color} anchor="middle">{text}</T>
  );

  return (
    <Stage scene={scene}>
      {/* loads */}
      <T x={0} y={20} size={36} weight={700}>Load</T>
      <T x={X0 - 30} y={20} size={26} color={THEME.textMuted} anchor="end">{zh ? "週期" : "Cycle"}</T>
      {[0, 1, 2, 3, 4].map((c) => (
        <g key={c}>
          <T x={x(c) + CELL / 2} y={20} size={30} color={THEME.textSecondary} mono anchor="middle">{c}</T>
          <line x1={x(c)} x2={x(c)} y1={c === 4 ? 116 : 40} y2={264} stroke="rgba(148,163,184,0.16)" strokeWidth={2} />
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <Appear key={i} at={t.load + i * 0.7}>
          <T x={0} y={loadY(i) + RH / 2} size={30} weight={700} color={INSN.ld} mono>ld</T>
          <T x={56} y={loadY(i) + RH / 2} size={26} color={THEME.textSecondary}>{zh ? `第 ${i + 1} 筆` : `no. ${i + 1}`}</T>
          {steps.map((s, k) => (
            <g key={s}>
              <rect x={x(i + k) + 8} y={loadY(i)} width={CELL - 16} height={RH} rx={10} fill={INSN.ld} fillOpacity={0.2} stroke={INSN.ld} strokeWidth={2.5} />
              <T x={x(i + k) + CELL / 2} y={loadY(i) + RH / 2} size={26} weight={700} color={INSN.ld} anchor="middle">{s}</T>
            </g>
          ))}
        </Appear>
      ))}
      <Appear at={t.noWait}>
        <Lines x={x(3) + 20} y={loadY(0) + RH / 2} lines={zh ? ["不等前一筆的資料，", "每週期最多開始一筆"] : ["no waiting for the previous data:", "up to one new load per cycle"]} size={26} anchor="start" />
      </Appear>
      <line x1={0} x2={1808} y1={292} y2={292} stroke={THEME.borderSubtle} strokeWidth={2} />

      {/* the path of a store */}
      <g opacity={lit}>
        <T x={0} y={330} size={36} weight={700}>Store</T>
        <Box x={330} y={356} w={1000} h={232} color={THEME.cobalt} fill="#0B1222" />
        <T x={SPEC} y={390} size={30} weight={700}>store buffer</T>
        {[SPEC, DONE].map((s) => [0, 1, 2, 3].map((i) => (
          <rect key={`${s}-${i}`} x={slotX(s, i)} y={SLOT_Y} width={SLOT_W} height={SLOT_H} rx={10} fill={THEME.bgCardSolid} stroke="rgba(148,163,184,0.5)" strokeWidth={2} />
        )))}
        <T x={SPEC + 196} y={552} size={26} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "未提交：4 格" : "not committed: 4"}</T>
        <T x={DONE + 196} y={552} size={26} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "已提交：4 格" : "committed: 4"}</T>
        <T x={GATE} y={390} size={30} weight={700} color={THEME.emerald} anchor="middle">commit</T>
        <T x={GATE} y={552} size={24} weight={600} color={THEME.emerald} anchor="middle">{zh ? "提交才放行" : "opens at commit"}</T>
        <Box x={CACHE.x} y={SLOT_Y - 34} w={CACHE.w} h={SLOT_H + 68} color={THEME.textSecondary} />
        <T x={CACHE.x + CACHE.w / 2} y={MID - 22} size={36} weight={700} anchor="middle">D-cache</T>
        <Arrow points={[[1314, MID], [CACHE.x - 4, MID]]} />
      </g>
      <Appear at={-1} until={t.commit}><g opacity={lit}>{gate(false)}</g></Appear>
      <Appear at={t.commit} until={t.why}>{gate(true)}</Appear>
      <Appear at={t.why}>{gate(false)}</Appear>
      <Appear at={t.hard}>
        <T x={CACHE.x + CACHE.w / 2} y={582} size={24} weight={700} color={THEME.amber} anchor="middle">{zh ? "一旦改了，就很難收回" : "a write is hard to take back"}</T>
      </Appear>

      <Appear at={t.exec}>
        <OtherCell x={0} y={SLOT_Y} w={210} h={SLOT_H} label="sd" size={36} color={THEME.textPrimary} />
        <T x={105} y={552} size={26} weight={600} color={THEME.textSecondary} anchor="middle">{zh ? "位址＋資料" : "address + data"}</T>
      </Appear>
      <Appear at={t.put}><Arrow points={[[216, MID], [SPEC - 4, MID]]} color={THEME.textPrimary} width={4} /></Appear>

      {/* first time: it commits */}
      <Appear at={t.exec} until={t.commit - 0.35}>{older(THEME.textMuted, zh ? "還在執行" : "still executing")}</Appear>
      <Appear at={t.put} until={t.commit}>{slot(slotX(SPEC, 0), "live")}</Appear>
      <Appear at={t.commit} until={t.why}>
        {older(THEME.emerald, zh ? "沒出錯，已提交" : "no error: committed")}
        {slot(slotX(DONE, 0), "live")}
      </Appear>
      <Appear at={t.write} until={t.why}>
        <Arrow points={[[1314, MID], [CACHE.x - 4, MID]]} color={THEME.emerald} width={5} />
        {cacheState(zh ? "寫入" : "written", THEME.emerald)}
      </Appear>

      {/* second time: an older instruction fails */}
      <Appear at={t.why} until={t.fail - 0.35}>{older(THEME.textMuted, zh ? "還在執行" : "still executing")}</Appear>
      <Appear at={t.why} until={t.never}>{slot(slotX(SPEC, 0), "live")}</Appear>
      <Appear at={t.fail}>{older(THEME.red, zh ? "出錯了：後面的 store 作廢" : "fails: the store behind it is dropped")}</Appear>
      <Appear at={t.never}>
        <Arrow points={[[216, OLD_Y + 38], [SPEC + 46, OLD_Y + 38], [SPEC + 46, SLOT_Y + SLOT_H + 6]]} color={THEME.red} width={4} />
        {slot(slotX(SPEC, 0), "erased")}
        {cacheState(zh ? "沒有被改到" : "unchanged", THEME.textPrimary)}
      </Appear>
      <Appear at={t.last}>
        <rect x={GATE - 66} y={362} width={132} height={166} rx={12} fill="none" stroke={THEME.emerald} strokeWidth={5} />
      </Appear>
      <Source>{zh ? "資料在快取裡的情況；RTL：load_unit.sv:115、store_buffer.sv" : "Data already in the cache; RTL: load_unit.sv:115, store_buffer.sv"}</Source>
    </Stage>
  );
};
