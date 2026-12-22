import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { Replay, replayHeight, replayRow, replayWidth, type Mark } from "../../components/Replay";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Lines, OtherCell } from "../ep01/ch06_s01";
import { RTL_CONSOLE } from "./ch01_s01";
import { BootChain, S_COLOR, U_COLOR } from "./ch06_s01";

/* build/rtl_linux/console.log of the CVA6 project, lines 174, 282, 285 and 301, then the lines of the opening. SKIP stands for lines left out: the terminal draws a dashed line. */
const SKIP = "(lines left out)";
const MODEL = "[    0.000000] Machine model: CVA6 reference SoC (CV64A60AX without F/D)";
const PLIC = "[    8.597045] riscv-plic: interrupt-controller@c000000: mapped 30 interrupts with 1 handlers for 2 contexts.";
const UART = "[   10.021392] 10000000.serial: ttyS0 at MMIO 0x10000000 (irq = 12, base_baud = 3125000) is a 16550A";
const INIT = "[   10.782318] Run /init as init process";
const CHECKS = RTL_CONSOLE.slice(0, 4);
const PROMPT = RTL_CONSOLE[4];
const LOG = [MODEL, SKIP, PLIC, SKIP, UART, SKIP, INIT, SKIP, ...CHECKS, PROMPT];

const X = 296;
const COLS = 80;
const SIZE = 24;
const ROWS = LOG.length;
const TW = replayWidth(COLS, SIZE);
const TH = replayHeight(ROWS, SIZE);
const NX = X + TW + 28;
const rowY = (line: string) => replayRow(LOG.indexOf(line), SIZE);
const BB = TH + 24;

export const Ch06S05: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const log = at("畫面上是 RTL 模擬", "On the screen is the actual log");
  const model = at("第一行的機器名稱", "The machine name on the first line");
  const tree = at("就是從 device tree", "comes from the device tree");
  const plic = at("接著它找到 PLIC", "the kernel finds the PLIC");
  const uart = at("再來找到 UART", "Then it finds the UART");
  const init = at("執行第一支使用者程式", "it runs the first user program");
  const script = at("它是一段 shell 腳本", "that's a shell script");
  const busybox = at("由 BusyBox 執行", "run by BusyBox");
  const packs = at("把常用的指令和 shell", "that packs the common");
  const checks = at("init 印出幾行", "Init prints a few lines");
  const shell = at("最後啟動 shell", "then starts a shell");
  const prompt = at("命令列就出現", "and the prompt appears");
  const opening = at("開場看到的", "that's the screen you saw");
  const marks: Mark[] = [
    { line: MODEL, at: model, until: plic, color: S_COLOR },
    { line: PLIC, at: plic, until: uart, color: S_COLOR },
    { line: UART, at: uart, until: init, color: S_COLOR },
    { line: INIT, at: init, until: checks, color: U_COLOR },
  ];
  const notes = [
    { t: tree, y: rowY(MODEL), color: S_COLOR, lines: zh ? ["從 device tree 讀來"] : ["from the device tree"] },
    { t: plic + 0.5, y: rowY(PLIC), color: S_COLOR, lines: zh ? ["PLIC：30 個中斷"] : ["PLIC: 30 interrupts"] },
    { t: uart + 0.5, y: rowY(UART), color: S_COLOR, lines: zh ? ["UART：輸出文字"] : ["UART: the console"] },
    { t: init + 0.5, y: rowY(INIT), color: U_COLOR, lines: zh ? ["第一支使用者程式"] : ["first user program"] },
  ];
  const y0 = rowY(CHECKS[0]) - 19;
  const y1 = rowY(PROMPT) + 19;

  return (
    <Stage scene={scene}>
      <BootChain zh={zh} lit={[0, 0, 0, 0, prompt]} />
      <Replay
        lang={lang}
        x={X}
        y={0}
        cols={COLS}
        rows={ROWS}
        size={SIZE}
        long="cut"
        cursor
        marks={marks}
        runs={[
          {
            at: 0,
            title: zh ? "RTL 模擬的主控台" : "console of the RTL simulation",
            capture: LOG,
            steps: [
              { at: log + 0.5, lines: [MODEL] },
              { at: plic, lines: [PLIC] },
              { at: uart, lines: [UART] },
              { at: init, lines: [INIT] },
              { at: checks, every: 0.3, lines: CHECKS },
              { at: prompt, line: PROMPT, prompt: PROMPT, promptAt: prompt },
            ],
          },
        ]}
      />
      {notes.map((n) => (
        <Appear key={n.t} at={n.t}>
          <line x1={X + TW + 4} x2={NX - 8} y1={n.y} y2={n.y} stroke={n.color} strokeWidth={4} />
          <Lines x={NX} y={n.y} lines={n.lines} size={26} weight={700} color={n.color} anchor="start" />
        </Appear>
      ))}
      <Appear at={checks + 0.5}>
        <Lines x={NX} y={(rowY(CHECKS[0]) + rowY(CHECKS[3])) / 2 - 18} lines={zh ? ["init 印出的", "檢查訊息"] : ["printed by init,", "for our check"]} size={26} weight={700} color={U_COLOR} anchor="start" />
      </Appear>

      {/* init, BusyBox, shell */}
      <Appear at={script}>
        <OtherCell x={X} y={BB} w={210} h={86} label="/init" size={32} color={U_COLOR} />
      </Appear>
      <Appear at={busybox}>
        <Arrow points={[[X + 214, BB + 43], [X + 384, BB + 43]]} color={THEME.textPrimary} width={5} />
        <T x={X + 296} y={BB + 20} size={24} weight={600} anchor="middle">
          {zh ? "由它執行" : "is run by"}
        </T>
        <Box x={X + 390} y={BB} w={W - X - 390} h={86} color={U_COLOR} strokeWidth={3} />
        <T x={X + 414} y={BB + 43} size={34} weight={700} color={U_COLOR}>
          BusyBox
        </T>
      </Appear>
      <Appear at={packs}>
        {["sh", "mount", "grep", "sed", "awk", "echo", "uname"].map((c, i) => (
          <OtherCell key={c} x={X + 590 + i * 126} y={BB + 17} w={114} h={52} label={c} size={26} />
        ))}
      </Appear>
      <Appear at={shell}>
        <Box x={X + 590} y={BB + 17} w={114} h={52} color={U_COLOR} fill="none" strokeWidth={5} />
      </Appear>

      {/* the screen of the opening */}
      <Appear at={opening}>
        <rect x={X + 8} y={y0} width={TW - 16} height={y1 - y0} rx={8} fill="none" stroke={THEME.textPrimary} strokeWidth={4} />
        <line x1={X + TW - 8} x2={NX - 8} y1={rowY(PROMPT)} y2={rowY(PROMPT)} stroke={THEME.textPrimary} strokeWidth={4} />
        <T x={NX} y={rowY(PROMPT)} size={26} weight={700}>
          {zh ? "開場的畫面" : "the opening screen"}
        </T>
      </Appear>
      {/* Linux numbers its interrupts itself; /proc/interrupts in ch07_s02 shows both numbers, "12: ... SiFive PLIC 1" */}
      <Source>
        {zh ? "方括號內是 kernel 時間（秒）" : "number in brackets = kernel time in seconds"}
        <tspan fillOpacity={useAppear(uart + 0.5)}>{zh ? "；irq = 12 是 Linux 自己編的號碼，UART 在 PLIC 上仍是 1 號" : "; irq = 12 is Linux's own number: on the PLIC, the UART is still source 1"}</tspan>
      </Source>
    </Stage>
  );
};
