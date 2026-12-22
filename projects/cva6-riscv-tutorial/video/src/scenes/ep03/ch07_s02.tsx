import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, H, Source, Stage, T } from "../../components/kit";
import { Replay, replayHeight, replayWidth, type Mark } from "../../components/Replay";
import capture from "../../data/capture_linux_on_qbox.json";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

const SIZE = 32;
const COLS = 60;
const TERM_Y = 44;
const TERM_W = replayWidth(COLS, SIZE);
const TERM_H = replayHeight(11, SIZE);

/* The panel on the right: three headings, and below them what belongs to the one that is being explained. */
const PX = TERM_W + 32;
const PW = 1808 - PX;
const HEAD_H = 46;
const headY = (i: number) => i * (HEAD_H + 8);
const BODY = headY(3) + 14;

const M_COLOR = THEME.amber; // OpenSBI and the timer path, as in ch06_s04
const S_COLOR = THEME.cyan;
const U_COLOR = THEME.emerald;

const ISA = "isa\t\t: rv64imac_zicbom_zicntr_zicond_zicsr_zifencei_zihpm_zaamo_zalrsc_zca_zcb_zba_zbb_zbc_zbs";
const HART_ISA = ISA.replace("isa\t\t", "hart isa\t");
const MMU = "mmu\t\t: sv39";
const NEXT_MODE = "Domain0 Next Mode           : S-mode";
const INIT = "[    1.155792] Run /init as init process";
const TIMER = " 10:        346 RISC-V INTC   5 Edge      riscv-timer";
const UART = " 12:        204 SiFive PLIC   1 Edge      ttyS0";
const IPIS = [
  "IPI0:         0  Rescheduling interrupts",
  "IPI1:         0  Function call interrupts",
  "IPI2:         0  CPU stop interrupts",
  "IPI3:         0  CPU stop (for crash dump) interrupts",
  "IPI4:         0  IRQ work interrupts",
];

/** A box of the boot chain or of an interrupt path: its name, and a second line below it. */
const Node: React.FC<{ x: number; y: number; w: number; h: number; name: string; sub?: string; color: string; width?: number }> = ({ x, y, w, h, name, sub, color, width = 2.5 }) => (
  <g>
    <Box x={x} y={y} w={w} h={h} color={color} strokeWidth={width} />
    <T x={x + w / 2} y={y + h / 2 - (sub ? 16 : 0)} size={28} weight={700} color={color} anchor="middle">
      {name}
    </T>
    {sub ? (
      <T x={x + w / 2} y={y + h / 2 + 18} size={24} anchor="middle">
        {sub}
      </T>
    ) : null}
  </g>
);

export const Ch07S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = useCurrentFrame() / useVideoConfig().fps;

  const same = at("這是 QBox 真正的輸出", "This is real output");
  const banner = at("先是 OpenSBI", "First comes the OpenSBI");
  const sMode = at("它說下一段", "and it reports that the next stage");
  const kernel = at("kernel 啟動", "Linux kernel takes over");
  const init = at("執行 init", "runs init");
  const prompt = at("命令列出現", "there's the prompt");
  const uname = at("先看版本", "first the Linux version");
  const cpuinfo = at("再看處理器", "then the processor");
  const isa = at("指令集是", "The instruction set is");
  const mulDiv = at("有乘除法", "with multiply");
  const atomic = at("中間不會被打斷", "atomic operations");
  const compressed = at("和壓縮指令", "and compressed");
  const sv39 = at("虛擬記憶體是", "Virtual memory is");
  const irq = at("再看中斷", "Next, the interrupts");
  const timer = at("計時器走", "The timer comes in");
  const five = at("編號 5", "as number 5");
  const stip = at("就是 OpenSBI 設定", "That's S mode's");
  const uart = at("UART 走 PLIC", "The UART comes in");
  const both = at("正是前面講的", "Those are exactly");
  const counts = zh ? both : at("", "The counts don't matter");
  const caution = at("注意，", "One caution");
  const qemu = at("這裡的處理器", "The processor inside");
  const notRtl = at("不是 CVA6 的 RTL", "It isn't the CVA6 RTL");
  const runs = at("它會執行指令", "It runs the same");
  const blind = at("但是看不出", "but it can't tell");
  const cannot = [
    { at: at("週期、", "cycles, the"), name: zh ? "週期" : "cycles" },
    { at: at("pipeline 和", "the pipeline, or"), name: "pipeline" },
    { at: at("cache。", "or the cache") - 0.5, name: "cache" },
  ];

  const countCols: [number, number] = [5, 14];
  const marks: Mark[] = [
    { line: NEXT_MODE, at: sMode + 0.1, color: M_COLOR },
    { line: INIT, at: init, until: uname, color: S_COLOR },
    { line: ISA, at: isa, until: sv39, color: S_COLOR },
    { line: MMU, at: sv39, until: irq, color: THEME.indigo },
    { line: TIMER, at: timer, until: uart, color: M_COLOR },
    { line: UART, at: uart, until: both, color: S_COLOR },
    { line: TIMER, at: both, color: M_COLOR },
    { line: UART, at: both, color: S_COLOR },
    ...[TIMER, UART, ...IPIS].map((line) => ({ line, at: counts, dim: true, cols: countCols })),
  ];

  const groups = [
    { from: banner, to: cpuinfo, name: zh ? "開機流程" : "Boot chain", sum: "OpenSBI → Linux → shell" },
    { from: cpuinfo, to: irq, name: zh ? "指令集與虛擬記憶體" : "Instructions, virtual memory", sum: "RV64IMAC, Sv39" },
    { from: irq, to: 1e9, name: zh ? "兩條中斷路線" : "Two interrupt paths", sum: "" },
  ];

  const chain = [
    { y: 0, name: "reset", mode: "", color: THEME.textMuted, on: -1 },
    { y: 1, name: "boot ROM", mode: "", color: THEME.textMuted, on: -1 },
    { y: 2, name: "OpenSBI", mode: zh ? "M 模式" : "M mode", color: M_COLOR, on: banner },
    { y: 3, name: "Linux kernel", mode: zh ? "S 模式" : "S mode", color: S_COLOR, on: kernel },
    { y: 4, name: "shell", mode: zh ? "U 模式" : "U mode", color: U_COLOR, on: prompt },
  ];
  const CH_H = 72;
  const chY = (i: number) => BODY + 8 + i * (CH_H + 40);
  const CH_W = 340;

  const letters = [
    { on: isa, code: "RV64", lines: zh ? ["64 位元"] : ["64-bit"] },
    { on: isa, code: "I", lines: zh ? ["整數"] : ["integer"] },
    { on: mulDiv, code: "M", lines: zh ? ["乘除法"] : ["multiply, divide"] },
    { on: atomic, code: "A", lines: zh ? ["atomic 指令：讀、改、寫一次做完，", "中間不會被打斷"] : ["atomic operations: read, modify and", "write memory in one unbroken step"] },
    { on: compressed, code: "C", lines: zh ? ["壓縮指令，2 byte"] : ["compressed, 2 bytes"] },
  ];
  const letterY = [0, 56, 112, 180, 248].map((d) => BODY + 26 + d);

  const pulse = t >= both && t < both + 1.8 ? 3 * Math.sin(((t - both) / 0.6) * Math.PI) ** 2 : 0;
  const colW = (PW - 24) / 2;
  const c1 = PX;
  const c2 = PX + colW + 24;
  const LINUX_Y = BODY;
  const ROW1 = BODY + 154;
  const ROW2 = BODY + 318;
  const ROW3 = BODY + 470;

  return (
    <Stage scene={scene}>
      <Appear at={same}>
        <T x={0} y={16} size={24} weight={600} color={THEME.textSecondary}>
          {zh ? "和 RTL 開機紀錄同一份映像檔：OpenSBI + Linux + BusyBox + DTB" : "same image as the RTL boot log: OpenSBI + Linux + BusyBox + DTB"}
        </T>
      </Appear>
      <Replay
        lang={lang}
        x={0}
        y={TERM_Y}
        cols={COLS}
        rows={11}
        size={SIZE}
        long="cut"
        cursor
        marks={marks}
        runs={[
          {
            at: 0,
            title: zh ? "QBox 虛擬平台" : "QBox virtual platform",
            capture: capture.lines,
            steps: [
              {
                at: banner,
                lines: [
                  "OpenSBI v1.9",
                  "   ____                    _____ ____ _____",
                  "  / __ \\                  / ____|  _ \\_   _|",
                  " | |  | |_ __   ___ _ __ | (___ | |_) || |",
                  " | |  | | '_ \\ / _ \\ '_ \\ \\___ \\|  _ < | |",
                  " | |__| | |_) |  __/ | | |____) | |_) || |_",
                  "  \\____/| .__/ \\___|_| |_|_____/|____/_____|",
                  "        | |",
                  "        |_|",
                ],
              },
              { at: sMode, lines: [NEXT_MODE] },
              {
                at: kernel,
                every: 0.25,
                lines: [
                  "[    0.000000] Booting Linux on hartid 0",
                  "[    0.000000] Machine model: CVA6 reference SoC (CV64A60AX without F/D)",
                  "[    0.841583] riscv-plic: interrupt-controller@c000000: mapped 30 interrupts with 1 handlers for 2 contexts.",
                  "[    1.006988] 10000000.serial: ttyS0 at MMIO 0x10000000 (irq = 12, base_baud = 3125000) is a 16550A",
                ],
              },
              { at: init, lines: [INIT] },
              { at: (init + prompt) / 2, lines: ["CVA6-MMU: sv39", "CVA6-MEM-KB: 220272", "CVA6-KERNEL: 6.18.63", "CVA6-SOC-BOOT-OK"] },
              { at: uname, line: "~ # uname -srm", prompt: "~ # ", promptAt: prompt },
              { at: uname, lines: ["Linux 6.18.63 riscv64"] },
              { at: cpuinfo, line: "~ # cat /proc/cpuinfo", prompt: "~ # " },
              {
                at: cpuinfo,
                lines: ["processor\t: 0", "hart\t\t: 0", ISA, MMU, "uarch\t\t: openhwgroup,cva6", "mvendorid\t: 0x602", "marchid\t\t: 0x3", "mimpid\t\t: 0x0", HART_ISA],
              },
              { at: irq, line: "~ # cat /proc/interrupts", prompt: "~ # " },
              { at: irq, lines: ["           CPU0       ", TIMER, UART, ...IPIS] },
              { at: irq, line: "~ # ", prompt: "~ # " },
            ],
          },
        ]}
      />
      <Appear at={qemu}>
        <Box x={0} y={TERM_Y} w={TERM_W} h={TERM_H - 46} color="none" fill="rgba(11,16,32,0.5)" />
      </Appear>

      {/* panel */}
      <Appear at={0.4} until={caution}>
        {groups.map((g, i) => {
          const y = headY(i);
          const line = (color: string, stroke: string, fill: string, sum: boolean) => (
            <g>
              <Box x={PX} y={y} w={PW} h={HEAD_H} color={stroke} fill={fill} />
              <T x={PX + 18} y={y + HEAD_H / 2} size={26} weight={700} color={color}>
                {g.name}
              </T>
              {sum ? (
                <T x={PX + PW - 18} y={y + HEAD_H / 2} size={22} color={THEME.textSecondary} anchor="end">
                  {g.sum}
                </T>
              ) : null}
            </g>
          );
          return (
            <g key={g.name}>
              <Appear at={-1} until={g.from}>{line("#64748B", "rgba(148,163,184,0.2)", "none", false)}</Appear>
              <Appear at={g.from} until={g.to}>{line(THEME.textPrimary, THEME.textPrimary, THEME.bgCardSolid, false)}</Appear>
              <Appear at={g.to}>{line(THEME.textSecondary, THEME.borderSubtle, THEME.bgCardSolid, true)}</Appear>
            </g>
          );
        })}
      </Appear>

      {/* 1: boot chain */}
      <Appear at={banner} until={groups[0].to}>
        {chain.map((c, i) => (
          <g key={c.name}>
            <Appear at={-1} until={c.on < 0 ? undefined : c.on}>
              <Box x={PX} y={chY(i)} w={CH_W} h={CH_H} color="rgba(148,163,184,0.35)" dashed={i < 2} fill="none" />
              <T x={PX + CH_W / 2} y={chY(i) + CH_H / 2} size={30} weight={600} color={THEME.textMuted} anchor="middle">
                {c.name}
              </T>
            </Appear>
            {c.on < 0 ? null : (
              <Appear at={c.on}>
                <Box x={PX} y={chY(i)} w={CH_W} h={CH_H} color={c.color} strokeWidth={3} />
                <T x={PX + CH_W / 2} y={chY(i) + CH_H / 2} size={30} weight={700} color={c.color} anchor="middle">
                  {c.name}
                </T>
                <T x={PX + CH_W + 28} y={chY(i) + CH_H / 2} size={30} weight={700} color={c.color}>
                  {c.mode}
                </T>
              </Appear>
            )}
          </g>
        ))}
        <Arrow points={[[PX + CH_W / 2, chY(0) + CH_H + 4], [PX + CH_W / 2, chY(1) - 4]]} color="rgba(148,163,184,0.35)" />
        <Appear at={sMode}>
          <Arrow points={[[PX + CH_W / 2, chY(2) + CH_H + 4], [PX + CH_W / 2, chY(3) - 4]]} color={M_COLOR} width={4} />
        </Appear>
        <Appear at={prompt}>
          <Arrow points={[[PX + CH_W / 2, chY(3) + CH_H + 4], [PX + CH_W / 2, chY(4) - 4]]} color={S_COLOR} width={4} />
        </Appear>
        {(zh ? ["這裡沒用到：", "QBox 直接從", "DRAM 開頭執行"] : ["not used here:", "QBox starts at", "the DRAM base"]).map((l, i) => (
          <T key={l} x={PX + CH_W + 28} y={(chY(0) + chY(1) + CH_H) / 2 + (i - 1) * 34} size={24} color={THEME.textMuted}>
            {l}
          </T>
        ))}
      </Appear>
      <Appear at={kernel} until={cpuinfo}>
        <Source>{zh ? "方括號內是 kernel 時間（秒），每次開機都不同" : "number in brackets = kernel time in seconds; it differs in every run"}</Source>
      </Appear>

      {/* 2: instruction set and virtual memory */}
      <Appear at={cpuinfo} until={irq}>
        {letters.map((l, i) => {
          const row = (code: string, text: string) => (
            <g>
              <T x={PX + 44} y={letterY[i]} size={l.code.length > 1 ? 32 : 38} weight={700} mono color={code} anchor="middle">
                {l.code}
              </T>
              {l.lines.map((s, k) => (
                <T key={s} x={PX + 106} y={letterY[i] + (k - (l.lines.length - 1) / 2) * 33} size={26} color={text}>
                  {s}
                </T>
              ))}
            </g>
          );
          return (
            <g key={l.code}>
              <Appear at={-1} until={l.on}>{row("#475569", "#475569")}</Appear>
              <Appear at={l.on}>{row(S_COLOR, THEME.textPrimary)}</Appear>
            </g>
          );
        })}
      </Appear>
      <Appear at={isa} until={irq}>
        <Source>{zh ? "isa 這一行是 Linux 從 device tree 讀來的" : "Linux reads the isa line from the device tree"}</Source>
      </Appear>
      <Appear at={sv39} until={irq}>
        <line x1={PX} x2={PX + PW} y1={BODY + 316} y2={BODY + 316} stroke={THEME.borderSubtle} strokeWidth={2} />
        <T x={PX} y={BODY + 350} size={28} weight={700} color="#818CF8">
          {zh ? "Sv39，第 2 集的三層 page table" : "Sv39, Episode 2: three levels"}
        </T>
        {[0, 1, 2].map((k) => {
          const x = PX + k * 170;
          const y = BODY + 384;
          const pick = [1, 3, 2][k];
          return (
            <g key={k}>
              {[0, 1, 2, 3, 4].map((r) => (
                <rect key={r} x={x} y={y + r * 32} width={106} height={32} fill={r === pick ? "#818CF8" : THEME.bgCardSolid} fillOpacity={r === pick ? 0.75 : 1} stroke="#818CF8" strokeWidth={2} />
              ))}
              <Arrow
                points={k < 2
                  ? [[x + 110, y + pick * 32 + 16], [x + 138, y + pick * 32 + 16], [x + 138, y + 4], [x + 166, y + 4]]
                  : [[x + 110, y + pick * 32 + 16], [x + 158, y + pick * 32 + 16]]}
                color="#818CF8"
              />
            </g>
          );
        })}
        <T x={PX + 506} y={BODY + 464} size={26} weight={700} color="#818CF8">
          page
        </T>
      </Appear>

      {/* 3: the two interrupt paths, hardware at the bottom, Linux at the top */}
      <Appear at={irq} until={caution}>
        <Appear at={timer}>
          <Node x={PX} y={LINUX_Y} w={PW} h={64} name="Linux" color={THEME.textPrimary} />
          <Node x={c1} y={ROW2} w={colW} h={88} name="CLINT" sub={zh ? "計時器" : "timer"} color={M_COLOR} width={2.5 + pulse} />
          <Arrow points={[[c1 + colW / 2, ROW2 - 4], [c1 + colW / 2, ROW1 + 92]]} color={M_COLOR} width={4 + pulse} />
          <T x={c1 + colW / 2 + 18} y={ROW2 - 38} size={24} color={M_COLOR}>
            {zh ? "編號 7" : "number 7"}
          </T>
          <Node x={c1} y={ROW1} w={colW} h={88} name="OpenSBI" sub={zh ? "設定 STIP" : "sets STIP"} color={M_COLOR} width={2.5 + pulse} />
        </Appear>
        <Appear at={five}>
          <Arrow points={[[c1 + colW / 2, ROW1 - 4], [c1 + colW / 2, LINUX_Y + 68]]} color={M_COLOR} width={4 + pulse} />
          <T x={c1 + colW / 2 + 18} y={ROW1 - 44} size={28} weight={700} color={M_COLOR}>
            {zh ? "編號 5" : "number 5"}
          </T>
        </Appear>
        <Appear at={stip}>
          {(zh ? ["7 號：M 模式的計時器", "（第 4 章）", "5 號：S 模式的計時器"] : ["7 = M-mode timer", "(chapter 4)", "5 = S-mode timer"]).map((l, i) => (
            <T key={l} x={c1} y={ROW3 - 16 + i * 32} size={22} color={THEME.textMuted}>
              {l}
            </T>
          ))}
        </Appear>
        <Appear at={uart}>
          <Node x={c2} y={ROW3} w={colW} h={64} name="UART" color={S_COLOR} width={2.5 + pulse} />
          <Arrow points={[[c2 + colW / 2, ROW3 - 4], [c2 + colW / 2, ROW2 + 92]]} color={S_COLOR} width={4 + pulse} />
          <Node x={c2} y={ROW2} w={colW} h={88} name="PLIC" sub={zh ? "編號 1" : "source 1"} color={S_COLOR} width={2.5 + pulse} />
          <Arrow points={[[c2 + colW / 2, ROW2 - 4], [c2 + colW / 2, LINUX_Y + 68]]} color={S_COLOR} width={4 + pulse} />
          <T x={c2 + colW / 2 + 18} y={ROW1 + 44} size={24} color={S_COLOR}>
            {zh ? "不經過" : "not via"}
          </T>
          <T x={c2 + colW / 2 + 18} y={ROW1 + 76} size={24} color={S_COLOR}>
            OpenSBI
          </T>
        </Appear>
      </Appear>
      <Appear at={counts}>
        <T x={0} y={H - 48} size={22} color={THEME.textSecondary}>
          {zh ? "次數每次開機都不同" : "the counts differ in every run"}
        </T>
      </Appear>
      <Appear at={uart}>
        <Source>
          {zh
            ? "Edge：device tree 沒有寫觸發方式時，Linux 就這樣印；CVA6 的 PLIC 是 level 觸發"
            : "Edge: what Linux prints when the device tree gives no trigger type; the PLIC inputs of CVA6 are level-triggered"}
        </Source>
      </Appear>

      {/* what this platform can show */}
      <Appear at={qemu}>
        <Box x={PX} y={0} w={PW} h={692} color={THEME.textPrimary} />
        {(zh ? ["QBox 的 CPU＝設定成 CVA6", "樣子的 QEMU", "不是 CVA6 的 RTL"] : ["The CPU in QBox is QEMU,", "set up to look like CVA6.", "It is not the CVA6 RTL."]).map((l, i) => (
          <Appear key={l} at={i === 2 ? notRtl : -1}>
            <T x={PX + 32} y={48 + i * 46} size={34} weight={700} color={i === 2 ? THEME.red : THEME.textPrimary}>
              {l}
            </T>
          </Appear>
        ))}
        <Appear at={runs}>
          <line x1={PX + 32} x2={PX + PW - 32} y1={192} y2={192} stroke={THEME.borderSubtle} strokeWidth={2} />
          <T x={PX + 32} y={234} size={32} weight={700} color={THEME.emerald}>
            {zh ? "看得到" : "You can see here"}
          </T>
          {(zh ? ["執行哪些指令", "軟體做了什麼"] : ["which instructions run", "what the software does"]).map((l, i) => (
            <T key={l} x={PX + 32} y={288 + i * 48} size={30}>
              {l}
            </T>
          ))}
        </Appear>
        <Appear at={blind}>
          <line x1={PX + 32} x2={PX + PW - 32} y1={388} y2={388} stroke={THEME.borderSubtle} strokeWidth={2} />
          <T x={PX + 32} y={430} size={32} weight={700} color={THEME.red}>
            {zh ? "看不到" : "You cannot see here"}
          </T>
          {cannot.map((c, i) => (
            <g key={c.name}>
              <T x={PX + 84} y={490 + i * 62} size={34} weight={600}>
                {c.name}
              </T>
              <Appear at={c.at}>
                <path d={`M ${PX + 36} ${478 + i * 62} l 24 24 m 0 -24 l -24 24`} stroke={THEME.red} strokeWidth={5} fill="none" />
              </Appear>
            </g>
          ))}
        </Appear>
      </Appear>
    </Stage>
  );
};
