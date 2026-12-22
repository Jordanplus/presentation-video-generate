import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { REG } from "../ep01/ch02_s01";
import { Lines } from "../ep01/ch06_s01";

/* The colour of a privilege mode, as in the replay of ch07_s02. */
export const M_COLOR = THEME.amber;
export const S_COLOR = THEME.cyan;
export const U_COLOR = THEME.emerald;

/** The boot chain at the left edge, the same in every scene of the chapter. */
export const CHAIN_W = 260;
export const CHAIN_H = 100;
export const chainY = (i: number) => i * 150;

/** `lit[i]`: when box i lights up (0: from the start, missing: never). The last one that lit up is the current one. */
export const BootChain: React.FC<{ zh: boolean; lit: number[] }> = ({ zh, lit }) => (
  <g>
    {[
      { name: "reset", mode: "", color: THEME.textPrimary },
      { name: "boot ROM", mode: "M", color: M_COLOR },
      { name: "OpenSBI", mode: "M", color: M_COLOR },
      { name: "Linux kernel", mode: "S", color: S_COLOR },
      { name: "shell", mode: "U", color: U_COLOR },
    ].map((b, i) => {
      const y = chainY(i);
      const text = (color: string) => (
        <>
          <T x={CHAIN_W / 2} y={y + CHAIN_H / 2 - (b.mode ? 18 : 0)} size={32} weight={700} color={color} anchor="middle">
            {b.name}
          </T>
          {b.mode ? (
            <T x={CHAIN_W / 2} y={y + CHAIN_H / 2 + 24} size={24} weight={600} color={color} anchor="middle">
              {zh ? `${b.mode} 模式` : `${b.mode} mode`}
            </T>
          ) : null}
        </>
      );
      const on = lit[i];
      return (
        <g key={b.name}>
          <Appear at={-1} until={on}>
            <Box x={0} y={y} w={CHAIN_W} h={CHAIN_H} color="rgba(148,163,184,0.4)" fill="none" />
            {text(THEME.textMuted)}
          </Appear>
          {on === undefined ? null : (
            <Appear at={on || -1}>
              <Box x={0} y={y} w={CHAIN_W} h={CHAIN_H} color={b.color} strokeWidth={3} />
              <Appear at={on || -1} until={lit[i + 1]}>
                <rect x={0} y={y} width={CHAIN_W} height={CHAIN_H} rx={12} fill={b.color} fillOpacity={0.2} stroke={b.color} strokeWidth={5} />
              </Appear>
              {text(b.color)}
            </Appear>
          )}
          {i < 4 ? (
            <>
              <Arrow points={[[CHAIN_W / 2, y + CHAIN_H + 5], [CHAIN_W / 2, y + 145]]} color="rgba(148,163,184,0.5)" />
              {lit[i + 1] === undefined ? null : (
                <Appear at={lit[i + 1] || -1}>
                  <Arrow points={[[CHAIN_W / 2, y + CHAIN_H + 5], [CHAIN_W / 2, y + 145]]} color={THEME.textPrimary} width={5} />
                </Appear>
              )}
            </>
          ) : null}
        </g>
      );
    })}
  </g>
);

const CORE = { x: 330, w: 370, h: 200 };
const ROM = { x: 930, y: 0 };
const ROM_W = W - ROM.x;
const RH = 58;
const rowY = (i: number) => ROM.y + 62 + i * RH;
const DRAM = { y: 480, h: 84 };

export const Ch06S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const reset = at("重置放開以後", "When reset is released");
  const mode = at("核心在 M 模式", "the core is in M mode");
  const irq = at("中斷是關著的", "with interrupts off");
  const first = at("它抓第一條指令", "The address of its first");
  const wired = at("由 SoC 接線決定", "is fixed by how the SoC");
  const rom = at("指到 boot ROM", "it points to the boot ROM");
  const small = at("也就是固定寫在晶片裡", "a small program built into");
  const five = at("只有五條指令", "that's only five");
  const a0 = at("先把核心的編號", "They read the core's ID");
  const a1 = at("再把 a1 清成 0", "and clear a1");
  const last = at("後面三條", "Then the last three");
  const load = at("是從 ROM 裡讀出", "load the starting address");
  const jump = at("然後跳過去", "and jump there");
  const seen = at("我們的實測也看得到", "You can see that moment");
  const dram = at("就是 DRAM 的開頭", "for the start of DRAM");
  const sign = at("產品的 boot ROM", "A product's boot ROM");
  const rows = [
    { addr: "0x0000", code: "csrr a0, mhartid", note: zh ? "核心的編號 → a0" : "core ID → a0", t: a0 },
    { addr: "0x0004", code: "li a1, 0", note: "a1 = 0", t: a1 },
    { addr: "0x0008", code: "auipc t0, 0", note: zh ? "t0 = 這裡的位址" : "t0 = this address", t: last },
    { addr: "0x000c", code: "ld t0, 16(t0)", note: zh ? "讀 0x0018 的資料" : "read 0x0018", t: load },
    { addr: "0x0010", code: "jr t0", note: zh ? "跳到 t0" : "jump to t0", t: jump },
    { addr: "0x0018", code: ".dword 0x100000000", note: zh ? "DRAM 的開頭" : "start of DRAM", t: load },
  ];
  const until = [a1, last, jump, jump, seen + 0.5, jump];
  const corePulse = useAppear(mode);

  return (
    <Stage scene={scene}>
      <BootChain zh={zh} lit={[reset, rom]} />

      {/* the core after reset */}
      <Box x={CORE.x} y={0} w={CORE.w} h={CORE.h} color={corePulse ? M_COLOR : THEME.borderGlow} strokeWidth={3} />
      <T x={CORE.x + CORE.w / 2} y={50} size={36} weight={700} anchor="middle">
        {zh ? "CVA6 核心" : "CVA6 core"}
      </T>
      <Appear at={0} until={mode}>
        <T x={CORE.x + CORE.w / 2} y={128} size={30} weight={600} color={THEME.textMuted} anchor="middle">
          {zh ? "重置中" : "in reset"}
        </T>
      </Appear>
      <Appear at={mode + 0.35}>
        <T x={CORE.x + CORE.w / 2} y={108} size={32} weight={700} color={M_COLOR} anchor="middle">
          {zh ? "M 模式" : "M mode"}
        </T>
      </Appear>
      <Appear at={irq}>
        <T x={CORE.x + CORE.w / 2} y={158} size={30} weight={600} color={THEME.textSecondary} anchor="middle">
          {zh ? "中斷：關" : "interrupts: off"}
        </T>
      </Appear>

      {/* boot ROM */}
      <Box x={ROM.x} y={ROM.y} w={ROM_W} h={62 + 6 * RH + 8} color={THEME.borderSubtle} fill="#060A14" />
      <T x={ROM.x + 24} y={ROM.y + 30} size={30} weight={700} color={THEME.textPrimary}>
        boot ROM
      </T>
      <Appear at={five}>
        <T x={W - 24} y={ROM.y + 30} size={26} color={THEME.textSecondary} anchor="end">
          {zh ? "參考 SoC：五條指令" : "reference SoC: five instructions"}
        </T>
      </Appear>
      <line x1={ROM.x} x2={W} y1={ROM.y + 58} y2={ROM.y + 58} stroke={THEME.borderSubtle} strokeWidth={2} />
      <Appear at={first} until={five - 0.35}>
        <rect x={ROM.x + 8} y={rowY(0) + 3} width={ROM_W - 16} height={RH - 6} rx={6} fill="none" stroke={THEME.cobalt} strokeWidth={2.5} strokeDasharray="8 7" />
        <T x={ROM.x + 24} y={rowY(0) + RH / 2} size={30} weight={600}>
          {zh ? "第一條指令" : "the first instruction"}
        </T>
      </Appear>
      <Appear at={small} until={five - 0.35}>
        <T x={ROM.x + ROM_W / 2} y={rowY(3) + 20} size={32} weight={600} color={THEME.textSecondary} anchor="middle">
          {zh ? "固定寫在晶片裡的一小段程式" : "a small program built into the chip"}
        </T>
      </Appear>
      <Appear at={five}>
        {rows.map((r, i) => (
          <g key={r.addr}>
            <Appear at={r.t} until={until[i]}>
              <rect x={ROM.x + 8} y={rowY(i) + 3} width={ROM_W - 16} height={RH - 6} rx={6} fill={THEME.cobalt} fillOpacity={0.36} stroke={THEME.cobalt} strokeWidth={2} />
            </Appear>
            <T x={ROM.x + 24} y={rowY(i) + RH / 2} size={26} mono color={THEME.textMuted}>
              {r.addr}
            </T>
            <T x={ROM.x + 160} y={rowY(i) + RH / 2} size={30} weight={600} mono color={i === 5 ? THEME.textSecondary : THEME.textPrimary}>
              {r.code}
            </T>
            <Appear at={r.t}>
              <T x={W - 24} y={rowY(i) + RH / 2} size={26} weight={600} color={i === 0 ? REG.a0 : THEME.textSecondary} anchor="end">
                {r.note}
              </T>
            </Appear>
          </g>
        ))}
        <line x1={ROM.x + 24} x2={W - 24} y1={rowY(5)} y2={rowY(5)} stroke={THEME.borderSubtle} strokeWidth={2} />
      </Appear>
      <Appear at={first}>
        <Arrow points={[[CORE.x + CORE.w + 6, rowY(0) + RH / 2], [ROM.x - 6, rowY(0) + RH / 2]]} color={THEME.cobalt} width={5} />
        <T x={(CORE.x + CORE.w + ROM.x) / 2} y={rowY(0) - 6} size={28} weight={700} mono anchor="middle">
          boot_addr_i
        </T>
      </Appear>
      <Appear at={wired}>
        <Lines x={(CORE.x + CORE.w + ROM.x) / 2} y={rowY(0) + 90} lines={zh ? ["由 SoC 接線", "固定成", "0x0000_0000"] : ["wired by the SoC", "to 0x0000_0000"]} size={zh ? 26 : 24} color={THEME.textSecondary} />
      </Appear>

      {/* DRAM */}
      <Appear at={load}>
        <Box x={ROM.x} y={DRAM.y} w={ROM_W} h={DRAM.h} color={THEME.textSecondary} strokeWidth={3} />
        <T x={ROM.x + 24} y={DRAM.y + DRAM.h / 2} size={34} weight={700}>
          DRAM
        </T>
        <T x={ROM.x + 160} y={DRAM.y + DRAM.h / 2} size={30} weight={600} mono>
          0x1_0000_0000
        </T>
        <T x={W - 24} y={DRAM.y + DRAM.h / 2} size={26} color={THEME.textSecondary} anchor="end">
          {zh ? "下一段：OpenSBI" : "next: OpenSBI"}
        </T>
      </Appear>
      <Appear at={jump}>
        <Arrow points={[[ROM.x - 4, rowY(4) + RH / 2], [ROM.x - 60, rowY(4) + RH / 2], [ROM.x - 60, DRAM.y + DRAM.h / 2], [ROM.x - 6, DRAM.y + DRAM.h / 2]]} color={THEME.cobalt} width={5} />
        <T x={ROM.x - 78} y={(rowY(4) + RH / 2 + DRAM.y + DRAM.h / 2) / 2} size={30} weight={700} mono anchor="end">
          jr t0
        </T>
      </Appear>

      {/* measured on the memory port */}
      <Appear at={seen}>
        <CodeCard x={CORE.x} y={596} w={W - CORE.x} title={zh ? "RTL 模擬：重置之後，記憶體 port 上的第一個請求" : "RTL simulation: first request on the memory port after reset"} lines={[""]} size={32} />
        <T x={CORE.x + 24} y={596 + 64 + 24.8} size={32} mono>
          {"mem AR id=08 "}
          <tspan>addr=0100000000</tspan>
          {" len=3 size=4 burst=1 cache=f"}
        </T>
      </Appear>
      <Appear at={dram}>
        <rect x={CORE.x + 24 + 13 * 32 * 0.602 - 6} y={596 + 66} width={15 * 32 * 0.602 + 12} height={46} rx={6} fill="none" stroke={THEME.cobalt} strokeWidth={4} />
      </Appear>
      <Appear at={sign}>
        <Box x={CORE.x} y={300} w={CORE.w} h={136} color={THEME.textMuted} dashed />
        <Lines x={CORE.x + CORE.w / 2} y={368} lines={zh ? ["產品的 boot ROM", "可以先檢查簽章", "（第 5 集）"] : ["a product's boot ROM can", "check a signature first", "(episode 5)"]} size={26} />
      </Appear>
      <Appear at={five}>
        <Source>{zh ? "0x0014 有一條不會執行到的 nop，沒有畫出來" : "A nop at 0x0014, never executed, is not shown"}</Source>
      </Appear>
    </Stage>
  );
};
