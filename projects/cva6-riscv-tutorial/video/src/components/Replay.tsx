/* A terminal that replays lines of a recorded session (demo/captures, copied by scripts/build_captures.py). A scene names
 * the lines by their exact text, in the order of the recording; a line that is not in the capture throws, so that invented
 * output cannot appear. Where lines are left out the player itself draws a short dashed line. */
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme";
import type { Lang } from "../types";
import { Appear, Box, T } from "./kit";

/** Output: the lines appear one after the other, `every` seconds apart. */
interface Output {
  at: number;
  lines: string[];
  every?: number;
}
/** A line on which somebody types: `prompt` is its beginning, printed by the shell at `promptAt` (default: right after the
 *  line before it); the rest is typed from `at` on. With line and prompt equal, only a prompt appears. */
interface Typed {
  at: number;
  line: string;
  prompt: string;
  promptAt?: number;
}
export type Step = Output | Typed;

/** One session. It starts with an empty screen at `at`. */
export interface Run {
  at: number;
  title: string;
  capture: readonly string[];
  steps: Step[];
}

/** A bar behind a line, or, with `dim`, fainter text; `cols` limits it to those columns, [first, last]. */
export interface Mark {
  line: string;
  at: number;
  until?: number;
  color?: string;
  dim?: boolean;
  cols?: [number, number];
}

const LINE_S = 0.07;
const KEYS_PER_S = 18;
const ADVANCE = 0.602; // width of one monospaced character, in font sizes
const STEP = 1.5;
const BAR = 54;
const FOOT = 46;
const PAD = 24;

export const replayWidth = (cols: number, size: number) => cols * size * ADVANCE + 2 * PAD;
export const replayHeight = (rows: number, size: number) => BAR + 10 + rows * size * STEP + 10 + FOOT;
/** Middle of a row, and left edge of a column, relative to the terminal's corner. */
export const replayRow = (row: number, size: number) => BAR + 10 + (row + 0.5) * size * STEP;
export const replayCol = (col: number, size: number) => PAD + col * size * ADVANCE;

const expandTabs = (s: string) => {
  let out = "";
  for (const c of s) out += c === "\t" ? " ".repeat(8 - (out.length % 8)) : c;
  return out;
};

/** A line longer than the terminal: cut, with an ellipsis, or folded, at a space where the next word still fits a row. */
function rowsOf(line: string, cols: number, long: "cut" | "fold"): string[] {
  const s = expandTabs(line);
  if (s.length <= cols) return [s];
  if (long === "cut") return [`${s.slice(0, cols - 1)}…`];
  const space = s.lastIndexOf(" ", cols);
  const word = s.slice(space + 1).split(" ")[0];
  const end = space > 0 && word.length <= cols ? space + 1 : cols;
  return [s.slice(0, end), ...rowsOf(s.slice(end), cols, long)];
}

interface Row {
  at: number;
  line: string | null; // null: lines left out
  text: string;
  from: number; // column of the line at which this row begins
  typed?: { from: number; at: number };
}

function layout(run: Run, cols: number, long: "cut" | "fold"): Row[] {
  const rows: Row[] = [];
  let last = -1;
  let free = run.at;
  for (const step of run.steps) {
    const isTyped = "line" in step;
    (isTyped ? [step.line] : step.lines).forEach((line, n) => {
      const i = run.capture.indexOf(line, last + 1);
      if (i < 0) throw new Error(`Replay "${run.title}": the capture has no line ${JSON.stringify(line)}${last < 0 ? "" : ` after ${JSON.stringify(run.capture[last])}`}`);
      const at = isTyped ? Math.max(free, step.promptAt ?? free) : Math.max(free, step.at + n * (step.every ?? LINE_S));
      if (last >= 0 && run.capture.slice(last + 1, i).some((l) => l.trim())) rows.push({ at, line: null, text: "", from: 0 });
      last = i;
      if (isTyped) {
        if (!line.startsWith(step.prompt)) throw new Error(`Replay "${run.title}": ${JSON.stringify(line)} does not begin with the prompt`);
        const start = Math.max(at, step.at);
        rows.push({ at, line, text: line, from: 0, typed: { from: step.prompt.length, at: start } });
        free = start + (line.length - step.prompt.length) / KEYS_PER_S + 0.2;
      } else {
        let from = 0;
        for (const text of rowsOf(line, cols, long)) {
          rows.push({ at, line, text, from });
          from += text.length;
        }
        free = at + LINE_S;
      }
    });
  }
  return rows;
}

export const Replay: React.FC<{
  lang: Lang;
  x: number;
  y: number;
  cols: number;
  rows: number;
  size: number;
  long: "cut" | "fold";
  runs: Run[];
  marks?: Mark[];
  colorOf?: (line: string) => string | undefined;
  cursor?: boolean;
}> = ({ lang, x, y, cols, rows, size, long, runs, marks = [], colorOf, cursor = false }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const laidOut = runs.map((r) => layout(r, cols, long)); // all of them, so that a wrong line throws in every frame
  for (const m of marks) {
    if (!laidOut.some((l) => l.some((r) => r.line === m.line))) throw new Error(`Replay: a mark on ${JSON.stringify(m.line)}, which is not shown`);
  }
  const now = Math.max(0, runs.reduce((k, r, i) => (r.at <= t ? i : k), 0));
  const visible = laidOut[now].filter((r) => r.at <= t).slice(-rows);
  const w = replayWidth(cols, size);
  const h = replayHeight(rows, size);
  const mid = (i: number) => y + replayRow(i, size);
  const col = (c: number) => x + replayCol(c, size);

  /** The part of a row that a mark covers, as columns of the row, or null. */
  const part = (m: Mark, r: Row): [number, number] | null => {
    if (r.line !== m.line) return null;
    const a = Math.max(0, (m.cols?.[0] ?? 0) - r.from);
    const b = Math.min(r.text.length, (m.cols?.[1] ?? 1e9) + 1 - r.from);
    return b > a ? [a, b] : null;
  };
  const bars = marks.filter((m) => !m.dim).flatMap((m, k) =>
    visible.map((r, i) => {
      const p = part(m, r);
      return p ? (
        <Appear key={`${k}-${i}`} at={m.at} until={m.until}>
          <rect
            x={m.cols ? col(p[0]) - 3 : x + 8}
            y={mid(i) - (size * STEP) / 2 + 1}
            width={m.cols ? (p[1] - p[0]) * size * ADVANCE + 6 : w - 16}
            height={size * STEP - 2}
            rx={6}
            fill={m.color ?? THEME.cyan}
            fillOpacity={0.28}
          />
        </Appear>
      ) : null;
    })
  );
  const withDim = (r: Row, text: string): React.ReactNode => {
    const m = marks.find((q) => q.dim && t >= q.at && t < (q.until ?? 1e9) && part(q, r));
    if (!m) return text;
    const [a, b] = part(m, r) as [number, number];
    return (
      <>
        {text.slice(0, a)}
        <tspan fillOpacity={1 - 0.65 * Math.min(1, (t - m.at) / 0.35)}>{text.slice(a, b)}</tspan>
        {text.slice(b)}
      </>
    );
  };

  const end = visible[visible.length - 1];
  const shown = (r: Row) => (r.typed ? r.text.slice(0, r.typed.from + Math.max(0, Math.floor((t - r.typed.at) * KEYS_PER_S))) : r.text);
  const cursorOn = cursor && (!end || end.typed) && t % 1 < 0.6;

  return (
    <g>
      <Box x={x} y={y} w={w} h={h} fill="#060A14" />
      <T x={x + PAD} y={y + BAR / 2 + 1} size={24} weight={600} color={THEME.textSecondary}>
        {runs[now].title}
      </T>
      <line x1={x} x2={x + w} y1={y + BAR} y2={y + BAR} stroke={THEME.borderSubtle} strokeWidth={2} />
      {bars}
      {visible.map((r, i) =>
        r.line === null ? (
          <line key={i} x1={col(0)} x2={col(6)} y1={mid(i)} y2={mid(i)} stroke={THEME.textMuted} strokeOpacity={0.7} strokeWidth={2} strokeDasharray="8 7" />
        ) : (
          <T key={i} x={col(0)} y={mid(i)} size={size} mono color={colorOf?.(r.line)}>
            {withDim(r, shown(r))}
          </T>
        )
      )}
      {cursorOn ? (
        <rect x={col(end ? shown(end).length : 0)} y={mid(end ? visible.length - 1 : 0) - size * 0.55} width={size * ADVANCE} height={size * 1.1} fill={THEME.textSecondary} />
      ) : null}
      <line x1={x} x2={x + w} y1={y + h - FOOT} y2={y + h - FOOT} stroke={THEME.borderSubtle} strokeWidth={2} />
      <T x={x + PAD} y={y + h - FOOT / 2} size={22} color={THEME.textMuted}>
        {lang === "zh" ? "真實輸出，節錄，播放速度經過調整" : "real output, excerpt, playback speed adjusted"}
      </T>
    </g>
  );
};
