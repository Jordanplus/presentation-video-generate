import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines, OtherCell } from "../ep01/ch06_s01";
import { Step } from "./ch07_s01";

/* The chain of ch07_s01, for a store; below it the way the exception takes. */
const SY = 4;
const SH = 108;
const SM = SY + SH / 2;
const TR = { x: 260, w: 430 };
const PM = { x: 960, w: 400 };
const OUT = { x: 1480, w: 328 };
const EY = 214;
const EH = 112;
const EM = EY + EH / 2;
const LOW = 384;

export const Fault: React.FC<{ x: number; y: number; w: number; h: number; num: number; name: string; color?: string; dashed?: boolean }> = ({
  x, y, w, h, num, name, color = THEME.red, dashed,
}) => (
  <g>
    <Box x={x} y={y} w={w} h={h} color={color} dashed={dashed} strokeWidth={3} />
    <T x={x + w / 2} y={y + h / 2 - 20} size={44} weight={700} color={color} mono anchor="middle">
      {String(num)}
    </T>
    <T x={x + w / 2} y={y + h / 2 + 28} size={28} weight={700} color={color} anchor="middle">
      {name}
    </T>
  </g>
);

export const Ch07S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const store = at("唯讀的 page", "a read-only page");
  const pf = at("照理是 page fault", "That should be a page fault");
  const pmp = at("PMP 也不准", "PMP also forbids");
  const which = at("要報哪一個", "so which one");
  const spec = at("RISC-V 規格有", "The RISC-V specification is");
  const first = at("位址轉換時發現的 page fault", "a page fault found during");
  const cva6 = at("可是在我們拿來", "In the open-source version");
  const last = at("資料存取的 PMP 檢查", "the PMP check for data accesses");
  const denied = at("它一發現不准", "whenever it said no");
  const rewrite = at("改寫成 access fault", "turned it into an access fault");
  const infer = at("我們的推論是", "Our inference is");
  // The chain stands in the middle until the specification needs the lower half.
  const down = 130 * (1 - useAppear(spec));
  const orders: Array<{ label: string; codes: number[]; mark: number; t: number }> = [
    { label: zh ? "位址轉換時" : "During translation", codes: [13, 15, 5, 7], mark: 15, t: first },
    { label: zh ? "用實體位址存取時" : "With the physical address", codes: [5, 7], mark: 7, t: first + 1.2 },
  ];
  const outcomes = [
    { num: 15, name: "page fault", text: zh ? "有機會補救" : "gets a chance to repair it", color: THEME.emerald, t: at("作業系統看到 page fault", "an operating system seeing") },
    { num: 7, name: "access fault", text: zh ? "可能直接終止程式" : "may simply kill the program", color: THEME.red, t: at("看到 access fault", "but on an access fault") },
  ];

  return (
    <Stage scene={scene}>
      <g transform={`translate(0 ${down})`}>
      <OtherCell x={0} y={SY} w={110} h={SH} label="sd" size={32} />
      <Arrow points={[[118, SM], [TR.x - 8, SM]]} width={4} />
      <Step {...TR} y={SY} h={SH} title={zh ? "位址轉換" : "Translation"} sub={zh ? "TLB、page table" : "TLB, page table"} fail={store} failSub={zh ? "這個 page 唯讀" : "the page is read-only"} />
      <Lines x={(TR.x + TR.w + PM.x) / 2} y={SM - 34} lines={[zh ? "實體位址" : "physical address"]} size={26} color={THEME.textSecondary} />
      <Arrow points={[[TR.x + TR.w + 8, SM], [PM.x - 8, SM]]} width={4} />
      {/* the check reaches down over the way of the exception */}
      <Appear at={last}>
        <Box x={PM.x} y={SY} w={PM.w} h={EY + EH - SY} color={THEME.red} strokeWidth={5} />
      </Appear>
      <Step {...PM} y={SY} h={SH} title={zh ? "PMP 檢查" : "PMP check"} sub={zh ? "實體位址的權限" : "rights on the address"} fail={pmp} failSub={zh ? "也不准寫" : "write denied too"} />
      <Arrow points={[[PM.x + PM.w + 8, SM], [OUT.x - 8, SM]]} width={4} />
      <Box x={OUT.x} y={SY} w={OUT.w} h={SH} color={THEME.textMuted} />
      <T x={OUT.x + OUT.w / 2} y={SM} size={34} weight={700} color={THEME.textMuted} anchor="middle">
        {zh ? "記憶體" : "memory"}
      </T>
      <Appear at={pmp}>
        <Mark x={(PM.x + PM.w + OUT.x) / 2 - 6} y={SM} ok={false} scale={0.8} />
      </Appear>

      <Appear at={pf}>
        <Arrow points={[[TR.x + TR.w / 2, SY + SH + 6], [TR.x + TR.w / 2, EY - 6]]} color={THEME.red} width={5} />
        <Fault x={TR.x} y={EY} w={TR.w} h={EH} num={15} name="store page fault" />
      </Appear>
      <Appear at={which}>
        <Lines x={OUT.x + OUT.w / 2} y={EY - 36} lines={[zh ? "報出的例外" : "reported exception"]} size={28} color={THEME.textSecondary} />
      </Appear>
      <Appear at={which} until={rewrite}>
        <Box x={OUT.x} y={EY} w={OUT.w} h={EH} color={THEME.amber} dashed strokeWidth={3} />
        <T x={OUT.x + OUT.w / 2} y={EM} size={60} weight={700} color={THEME.amber} anchor="middle">
          ?
        </T>
      </Appear>

      {/* CVA6 before the fix */}
      <Appear at={cva6}>
        <Lines x={0} y={EM} lines={zh ? ["修正前", "的 CVA6"] : ["CVA6 before", "the fix"]} size={32} weight={700} color={THEME.amber} anchor="start" />
      </Appear>
      <Appear at={last + 0.6}>
        <Arrow points={[[TR.x + TR.w + 8, EM], [PM.x - 8, EM]]} color={THEME.red} width={5} />
        <T x={PM.x + PM.w / 2} y={150} size={26} color={THEME.textSecondary} anchor="middle">
          {zh ? "放在最後面" : "at the end of the path"}
        </T>
      </Appear>
      <Appear at={denied}>
        <T x={PM.x + PM.w / 2} y={EM - 20} size={44} weight={700} mono color={THEME.red} anchor="middle">
          15 → 7
        </T>
        <T x={PM.x + PM.w / 2} y={EM + 28} size={28} weight={700} color={THEME.red} anchor="middle">
          {zh ? "不准就改寫" : "denied: overwritten"}
        </T>
      </Appear>
      <Appear at={rewrite}>
        <Arrow points={[[PM.x + PM.w + 8, EM], [OUT.x - 8, EM]]} color={THEME.red} width={5} />
      </Appear>
      <Appear at={rewrite + 0.35}>
        <Fault x={OUT.x} y={EY} w={OUT.w} h={EH} num={7} name="store access fault" />
      </Appear>

      </g>

      {/* the order in the specification */}
      <Appear at={spec + 0.35}>
        <Box x={0} y={LOW} w={870} h={336} color={THEME.borderGlow} />
        <T x={28} y={LOW + 40} size={32} weight={700}>
          {zh ? "RISC-V 規格：先報哪一個" : "RISC-V specification: which comes first"}
        </T>
      </Appear>
      {orders.map((o, i) => {
        const y = LOW + 128 + i * 124;
        return (
          <Appear key={o.label} at={o.t}>
            <T x={54} y={y} size={48} weight={700} color={i === 0 ? THEME.emerald : THEME.textMuted} anchor="middle">
              {String(i + 1)}
            </T>
            <T x={96} y={y} size={30} weight={600}>
              {o.label}
            </T>
            {o.codes.map((c, k) => {
              const on = c === o.mark;
              const color = on ? (i === 0 ? THEME.emerald : THEME.textPrimary) : THEME.textMuted;
              return (
                <g key={c}>
                  <rect x={492 + k * 90} y={y - 34} width={78} height={68} rx={10} fill={on && i === 0 ? THEME.emerald : "none"} fillOpacity={0.2} stroke={color} strokeWidth={on ? 4 : 2} />
                  <T x={531 + k * 90} y={y} size={34} weight={700} mono color={color} anchor="middle">
                    {String(c)}
                  </T>
                </g>
              );
            })}
            {i === 1 ? <line x1={28} x2={842} y1={y - 62} y2={y - 62} stroke={THEME.borderSubtle} strokeWidth={2} /> : null}
          </Appear>
        );
      })}

      {/* what may follow */}
      <Appear at={at("這會有什麼後果", "Does that matter")}>
        <Box x={920} y={LOW} w={888} h={336} color={THEME.borderGlow} />
        <T x={948} y={LOW + 40} size={32} weight={700}>
          {zh ? "作業系統看到之後" : "What the operating system does"}
        </T>
      </Appear>
      <Appear at={infer}>
        <rect x={1620} y={LOW + 16} width={160} height={46} rx={23} fill={THEME.amberBg} stroke={THEME.amber} strokeWidth={2.5} />
        <T x={1700} y={LOW + 39} size={26} weight={700} color={THEME.amber} anchor="middle">
          {zh ? "推論" : "inference"}
        </T>
      </Appear>
      {outcomes.map((o, i) => {
        const y = LOW + 128 + i * 124;
        return (
          <Appear key={o.num} at={o.t}>
            <Box x={948} y={y - 42} w={290} h={84} color={o.color} strokeWidth={3} />
            <T x={1093} y={y} size={32} weight={700} color={o.color} anchor="middle">
              {o.name}
            </T>
            <Arrow points={[[1248, y], [1318, y]]} color={o.color} width={5} />
            <T x={1336} y={y} size={32} weight={700}>
              {o.text}
            </T>
          </Appear>
        );
      })}
      <Source>
        {zh ? "開源 CVA6 commit 742dc82；openhwfoundation/cva6 issue #3694。5、7：access fault；13、15：page fault" : "Open-source CVA6, commit 742dc82; openhwfoundation/cva6 issue #3694. 5, 7: access faults; 13, 15: page faults"}
      </Source>
    </Stage>
  );
};
