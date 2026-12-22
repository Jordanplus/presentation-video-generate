import React from "react";
import { Appear, Box, CodeCard, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";

const STEP = 28 * 1.55;
/* The results: what the RTL and Spike report for the same store. */
const COL = [{ x: 480, w: 400 }, { x: 900, w: 400 }, { x: 1400, w: 402 }];
const HEAD = 394;
const rowY = (i: number) => 456 + i * 136;
const RH = 120;

export const Ch07S04: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const fix = at("只改一個條件", "By changing one condition");
  const cond = at("前面已經有例外了", "if an exception has already");
  const paths = [
    { name: zh ? "取指令" : "Instruction fetch", text: zh ? "本來就會保留 page fault" : "already kept page faults", ok: true, t: at("取指令的路徑", "the instruction fetch path") },
    { name: zh ? "讀寫資料" : "Loads and stores", text: zh ? "漏掉了，現在補上" : "missed it, now fixed", ok: false, t: at("只有讀寫資料的路徑", "Only the data path") },
  ];
  const test = at("我們寫了一支測試", "We wrote a test");
  const compare = at("然後跟 Spike 比對", "compares the RTL against");
  const spike = at("Spike 是用軟體寫的", "a RISC-V reference model");
  // The two paths stand larger until the test needs the lower half.
  const tall = 1 - useAppear(test);
  const PATH_Y = 270 + 90 * tall;
  const PATH_H = 76 + 90 * tall;
  const rows: Array<{ label: string; t: number; cells: Array<{ num: number; name: string; t: number }>; ok: boolean; tOk: number }> = [
    {
      label: zh ? "有修正" : "With the fix",
      t: at("修正之後", "With the fix"),
      cells: [0, 1].map((k) => ({ num: 15, name: "page fault", t: at("兩邊都報 page fault", "both report a page fault") + 0.3 * k })),
      ok: true, tOk: at("15 號", "cause 15"),
    },
    {
      label: zh ? "拿掉修正" : "Without the fix",
      t: at("再把修正拿掉", "Take the fix out"),
      cells: [
        { num: 7, name: "access fault", t: at("RTL 就報", "the RTL reports") },
        { num: 15, name: "page fault", t: at("Spike 還是 15", "while Spike still") },
      ],
      ok: false, tOk: at("測試結果是 FAIL", "so the test FAILs"),
    },
  ];

  return (
    <Stage scene={scene}>
      <CodeCard
        x={0} y={0} w={1808} size={28}
        title={zh ? "core/pmp/src/pmp_data_if.sv，讀寫資料的 PMP 檢查（節錄）：什麼時候報 access fault" : "core/pmp/src/pmp_data_if.sv, PMP check for data (excerpt): when to raise an access fault"}
        lines={[
          "-    if (lsu_valid_i && !data_allow_o &&",
          "-        !(lsu_exception_i.valid &&",
          "-          (lsu_exception_i.cause inside {riscv::LD_ADDR_MISALIGNED, riscv::ST_ADDR_MISALIGNED}))) begin",
          "",
        ]}
        colors={[THEME.red, THEME.red, THEME.red]}
      />
      <Appear at={fix}>
        <rect x={8} y={64 + 3 * STEP} width={1792} height={STEP} rx={6} fill={THEME.emerald} fillOpacity={0.16} />
        <T x={24} y={64 + 3.5 * STEP} size={28} mono color={THEME.emerald}>
          {"+    if (lsu_valid_i && !data_allow_o && !lsu_exception_i.valid) begin"}
        </T>
      </Appear>
      <Appear at={cond}>
        <T x={24} y={64 + 3.5 * STEP} size={28} mono color="transparent">
          {"+    if (lsu_valid_i && !data_allow_o && "}
          <tspan textDecoration="underline" fill={THEME.textPrimary}>!lsu_exception_i.valid</tspan>
        </T>
        <T x={1784} y={64 + 3.5 * STEP} size={26} weight={700} anchor="end">
          {zh ? "前面已經有例外，就不改它" : "if an exception is already set, leave it alone"}
        </T>
      </Appear>

      {paths.map((p, i) => {
        const x = i * 914;
        return (
          <Appear key={p.name} at={p.t}>
            <Box x={x} y={PATH_Y} w={894} h={PATH_H} color={p.ok ? THEME.borderGlow : THEME.emerald} strokeWidth={p.ok ? 2 : 3} />
            <Mark x={x + 50} y={PATH_Y + PATH_H / 2} ok scale={0.7} />
            <T x={x + 100} y={PATH_Y + PATH_H / 2} size={32} weight={700}>
              {p.name}
            </T>
            <T x={x + (zh ? 270 : 400)} y={PATH_Y + PATH_H / 2} size={30} color={THEME.textSecondary}>
              {p.text}
            </T>
          </Appear>
        );
      })}

      <Appear at={test + 0.35}>
        <Lines x={0} y={HEAD + 12} lines={zh ? ["測試：寫唯讀的 page，", "PMP 也不准"] : ["Test: store to a read-only", "page that PMP also denies"]} size={30} weight={700} anchor="start" />
      </Appear>
      {[{ name: "RTL", sub: "CVA6", t: compare }, { name: "Spike", sub: zh ? "軟體寫的參考模型" : "software reference model", t: compare }].map((c, k) => (
        <Appear key={c.name} at={c.t}>
          <T x={COL[k].x + COL[k].w / 2} y={HEAD - 8} size={34} weight={700} anchor="middle">
            {c.name}
          </T>
          <Appear at={k === 1 ? spike : c.t}>
            <T x={COL[k].x + COL[k].w / 2} y={HEAD + 34} size={26} color={THEME.textSecondary} anchor="middle">
              {c.sub}
            </T>
          </Appear>
          {rows.map((_, i) => (
            <Box key={i} x={COL[k].x} y={rowY(i)} w={COL[k].w} h={RH} color={THEME.borderSubtle} />
          ))}
        </Appear>
      ))}
      <Appear at={compare}>
        <T x={COL[2].x + COL[2].w / 2} y={HEAD - 8} size={34} weight={700} anchor="middle">
          {zh ? "比對結果" : "Test result"}
        </T>
        {rows.map((_, i) => (
          <g key={i}>
            <T x={(COL[1].x + COL[1].w + COL[2].x) / 2} y={rowY(i) + RH / 2} size={44} weight={700} color={THEME.textMuted} anchor="middle">
              →
            </T>
            <Box x={COL[2].x} y={rowY(i)} w={COL[2].w} h={RH} color={THEME.borderSubtle} />
          </g>
        ))}
      </Appear>
      {rows.map((r, i) => (
        <g key={r.label}>
          <Appear at={r.t}>
            <T x={0} y={rowY(i) + RH / 2} size={36} weight={700}>
              {r.label}
            </T>
          </Appear>
          {r.cells.map((c, k) => {
            const color = c.num === 15 ? THEME.textPrimary : THEME.red;
            return (
              <Appear key={k} at={c.t}>
                <T x={COL[k].x + 90} y={rowY(i) + RH / 2} size={52} weight={700} mono color={color} anchor="middle">
                  {String(c.num)}
                </T>
                <T x={COL[k].x + 160} y={rowY(i) + RH / 2} size={32} weight={600} color={color}>
                  {c.name}
                </T>
              </Appear>
            );
          })}
          <Appear at={r.tOk}>
            <T x={COL[2].x + COL[2].w / 2} y={rowY(i) + RH / 2} size={48} weight={700} color={r.ok ? THEME.emerald : THEME.red} anchor="middle">
              {r.ok ? "PASS" : "FAIL"}
            </T>
          </Appear>
        </g>
      ))}
      <Appear at={at("真的抓得到這個錯誤", "the test can actually catch")}>
        <rect x={COL[2].x - 6} y={rowY(1) - 6} width={COL[2].w + 12} height={RH + 12} rx={16} fill={THEME.red} fillOpacity={0.14} stroke={THEME.red} strokeWidth={5} />
        <T x={COL[2].x + COL[2].w / 2} y={rowY(1) + RH + 34} size={28} weight={700} anchor="middle">
          {zh ? "這支測試抓得到這個錯誤" : "the test catches this bug"}
        </T>
      </Appear>
      <Appear at={test + 0.35}>
        <Source>{zh ? "測試：rv64si-p-pmp_after_page_fault，test 3" : "Test: rv64si-p-pmp_after_page_fault, test 3"}</Source>
      </Appear>
    </Stage>
  );
};
