import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, InsnCell, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines } from "../ep01/ch06_s01";

/** A step on the way from an address to memory: red once `fail` is reached. ch07_s03 draws the same chain for a store. */
export const Step: React.FC<{ x: number; y: number; w: number; h: number; title: string; sub?: string; fail: number; failSub?: string }> = ({
  x, y, w, h, title, sub, fail, failSub,
}) => (
  <g>
    <Box x={x} y={y} w={w} h={h} color={THEME.borderGlow} strokeWidth={3} />
    <Appear at={fail}>
      <Box x={x} y={y} w={w} h={h} color={THEME.red} fill="rgba(248,113,113,0.16)" strokeWidth={5} />
    </Appear>
    <T x={x + w / 2} y={y + 36} size={34} weight={700} anchor="middle">
      {title}
    </T>
    {sub ? (
      <Appear at={0} until={failSub ? fail : undefined}>
        <T x={x + w / 2} y={y + 78} size={26} color={THEME.textSecondary} anchor="middle">
          {sub}
        </T>
      </Appear>
    ) : null}
    {failSub ? (
      <Appear at={fail + (sub ? 0.35 : 0)}>
        <T x={x + w / 2} y={y + 78} size={28} weight={700} color={THEME.red} anchor="middle">
          {failSub}
        </T>
      </Appear>
    ) : null}
  </g>
);

const SY = 4;
const SH = 108;
const SM = SY + SH / 2;
const TR = { x: 330, w: 430 };
const PM = { x: 1080, w: 430 };
const FH = 144;
const HH = 104;
const CARD = 486;
const lineY = (i: number) => CARD + 64 + (i + 0.5) * 28 * 1.55;

export const Ch07S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const page = at("page fault，是位址轉換", "A page fault means");
  const access = at("access fault，是實體位址", "An access fault means");
  const same = at("兩種的處理方式一樣", "Both are handled");
  const output = at("畫面上是範例程式", "On screen is real output");
  const five = at("得到 5 號", "it gets cause 5");
  // Faults and handling spread over the height until the output needs the bottom.
  const tall = 1 - useAppear(output);
  // The way of the ld stands in the middle until the handling needs the lower half.
  const down = 150 * (1 - useAppear(same));
  const FY = 148 + 70 * tall;
  const JOIN = 318 + 130 * tall;
  const HY = 344 + 170 * tall;
  const HM = HY + HH / 2;
  const faults = [
    {
      ...TR, name: "page fault", num: zh ? "load：13" : "load: 13", t: page,
      why: zh ? ["沒有這個 page，", "或權限不允許"] : ["no such page, or", "permission denied"],
      tWhy: at("page table 裡沒有這個 page", "the page is not in the page table"),
    },
    {
      ...PM, name: "access fault", num: zh ? "load：5" : "load: 5", t: access,
      why: zh ? ["PMP 不准，", "或記憶體回報錯誤"] : ["PMP refused, or", "a memory error"],
      tWhy: at("PMP 不准", "PMP refused it"),
    },
  ];

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
      <InsnCell x={0} y={SY} w={110} h={SH} insn="ld" />
      <Lines x={218} y={SM - 34} lines={[zh ? "虛擬位址" : "virtual address"]} size={26} color={THEME.textSecondary} />
      <Arrow points={[[118, SM], [TR.x - 8, SM]]} width={4} />
      <Step {...TR} y={SY} h={SH} title={zh ? "位址轉換" : "Translation"} sub={zh ? "TLB、page table" : "TLB, page table"} fail={page} />
      <Lines x={(TR.x + TR.w + PM.x) / 2} y={SM - 34} lines={[zh ? "實體位址" : "physical address"]} size={26} color={THEME.textSecondary} />
      <Arrow points={[[TR.x + TR.w + 8, SM], [PM.x - 8, SM]]} width={4} />
      <Step {...PM} y={SY} h={SH} title={zh ? "實際存取" : "Physical access"} sub={zh ? "PMP、記憶體" : "PMP, memory"} fail={access} />
      <Arrow points={[[PM.x + PM.w + 8, SM], [1640, SM]]} width={4} />
      <T x={1660} y={SM} size={34} weight={700} color={THEME.cyan}>
        {zh ? "資料" : "data"}
      </T>

      {faults.map((f) => (
        <Appear key={f.name} at={f.t}>
          <Arrow points={[[f.x + f.w / 2, SY + SH + 6], [f.x + f.w / 2, FY - 2]]} color={THEME.red} width={5} />
          <Box x={f.x - 60} y={FY} w={f.w + 120} h={FH} color={THEME.red} strokeWidth={3} />
          <T x={f.x - 34} y={FY + 48} size={36} weight={700} color={THEME.red}>
            {f.name}
          </T>
          <T x={f.x - 34} y={FY + 100} size={30} weight={700}>
            {f.num}
          </T>
          <Appear at={f.tWhy}>
            <Lines x={f.x + 214} y={FY + FH / 2} lines={f.why} size={zh ? 28 : 26} color={THEME.textSecondary} anchor="start" />
          </Appear>
        </Appear>
      ))}

      </g>

      {/* the same handling for both */}
      <Appear at={same + 0.35}>
        {faults.map((f) => (
          <line key={f.name} x1={f.x + f.w / 2} x2={f.x + f.w / 2} y1={FY + FH + 2} y2={JOIN} stroke={THEME.red} strokeWidth={4} />
        ))}
        <Arrow points={[[PM.x + PM.w / 2, JOIN], [125, JOIN], [125, HY - 4]]} color={THEME.red} width={4} />
      </Appear>
      <Appear at={at("這條 ld 不會提交", "The load does not commit")}>
        <rect x={0} y={HY} width={250} height={HH} rx={10} fill="none" stroke={THEME.red} strokeWidth={2.5} strokeDasharray="8 7" />
        <T x={125} y={HM - 20} size={32} weight={700} color={THEME.red} mono anchor="middle">
          ld
        </T>
        <T x={125} y={HM + 24} size={28} weight={600} color={THEME.red} anchor="middle">
          {zh ? "不提交" : "does not commit"}
        </T>
      </Appear>
      {[
        { x: 350, name: "mcause", text: zh ? "原因的編號" : "number of the reason", t: at("把原因的編號寫進", "writes a number for the reason") },
        { x: 760, name: "mtval", text: zh ? "出錯的位址" : "offending address", t: at("把出錯的位址寫進", "the offending address into") },
      ].map((r, i) => (
        <Appear key={r.name} at={r.t}>
          {i === 0 ? <Arrow points={[[258, HM], [342, HM]]} width={4} /> : null}
          <Box x={r.x} y={HY} w={380} h={HH} color={THEME.textPrimary} strokeWidth={2.5} />
          <T x={r.x + 190} y={HM - 20} size={34} weight={700} mono anchor="middle">
            {r.name}
          </T>
          <T x={r.x + 190} y={HM + 24} size={28} color={THEME.textSecondary} anchor="middle">
            {r.text}
          </T>
        </Appear>
      ))}
      <Appear at={at("然後跳到軟體", "then jumps to a handler")}>
        <Arrow points={[[1148, HM], [1252, HM]]} color={THEME.textPrimary} width={5} />
        <Box x={1260} y={HY} w={548} h={HH} color={THEME.textPrimary} strokeWidth={3} />
        <T x={1534} y={HM} size={36} weight={700} anchor="middle">
          {zh ? "軟體的處理程式" : "software handler"}
        </T>
      </Appear>

      {/* what the example printed */}
      <Appear at={output + 0.35}>
        <CodeCard
          x={0} y={CARD} w={1130} size={28}
          title={zh ? "sw/examples/05_user_pmp，在 RTL 上執行的輸出，節錄" : "sw/examples/05_user_pmp, output on the RTL, excerpt"}
          lines={["U-mode read 0x5a5a from the read-only SRAM page", "fault 0: mcause 7 at 0x80000000", "fault 1: mcause 5 at 0x80002000"]}
        />
      </Appear>
      <Appear at={output + 1}>
        <T x={1160} y={lineY(0)} size={28} color={THEME.textSecondary}>
          {zh ? "PMP 允許讀" : "PMP allows the read"}
        </T>
      </Appear>
      <Appear at={output + 2}>
        <T x={1160} y={lineY(1)} size={28} color={THEME.textSecondary}>
          {zh ? "寫唯讀的範圍：store access fault" : "write to read-only: store access fault"}
        </T>
      </Appear>
      <Appear at={at("U 模式的程式去讀", "A U-mode program reads")}>
        <rect x={8} y={lineY(2) - 21} width={1114} height={42} rx={6} fill={THEME.red} fillOpacity={0.24} />
        <T x={1160} y={lineY(2)} size={28} weight={700} color={THEME.red}>
          {zh ? "讀 PMP 沒有開放的位址" : "read outside what PMP allows"}
        </T>
      </Appear>
      <Appear at={five}>
        <T x={1160} y={lineY(2) + 42} size={32} weight={700} color={THEME.red}>
          {zh ? "5 號：load access fault" : "cause 5: load access fault"}
        </T>
      </Appear>
      <Appear at={at("把出錯的位址寫進", "the offending address into")}>
        <Source>{zh ? "例外委派給 S 模式處理時，用的是 scause 和 stval" : "Exceptions delegated to S-mode use scause and stval instead"}</Source>
      </Appear>
    </Stage>
  );
};
