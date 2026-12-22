/* The secure boot demo, shared by ch07_s05 (boots 1 and 2) and ch07_s06 (boots 3 to 5): on the left the chip's OTP and the five
 * images, in the middle the steps of a boot, on the right the terminal. What the chip printed, the OTP words, the error
 * codes and the checker's verdicts all come from the capture. */
import React from "react";
import { Appear, Arrow, Box, T } from "../../components/kit";
import { Replay, replayCol, replayRow, replayWidth, type Step } from "../../components/Replay";
import capture from "../../data/capture_secure_boot_rtl.json";
import { THEME } from "../../theme";
import type { Lang } from "../../types";

export const BOOTS = capture.boots;

/** The only line of a boot that contains `part`, whole. */
export function lineOf(boot: number, part: string): string {
  const hits = BOOTS[boot].lines.filter((l) => l.includes(part));
  if (hits.length !== 1) throw new Error(`boot ${boot + 1}: ${hits.length} lines contain "${part}"`);
  return hits[0];
}
/** Seconds between two lines of a boot when it was recorded. */
export const secondsBetween = (boot: number, a: string, b: string) =>
  BOOTS[boot].seconds[BOOTS[boot].lines.indexOf(b)] - BOOTS[boot].seconds[BOOTS[boot].lines.indexOf(a)];

export const refused = (boot: number) => BOOTS[boot].expected.tohost_code !== 0;
export const code = (boot: number) => `0x${BOOTS[boot].expected.tohost_code.toString(16)}`;
export const imageName = (boot: number, lang: Lang) =>
  (lang === "zh"
    ? ["燒錄程式", "原廠簽章", "改了 1 個 byte", "別人的金鑰", "沒有標頭"]
    : ["Provisioning program", "Signed by the vendor", "One byte changed", "Signed with another key", "No header"])[boot];

export const STEPS = ["reset", "otp", "header", "hash", "sig", "lock", "run"] as const;
export type StepId = (typeof STEPS)[number];
/** ok: passed; fail: stopped here; skip: not done in this boot; bug: done by the ROM with the deliberate bug; cut: taken out of it. */
export type StepState = "ok" | "fail" | "skip" | "bug" | "cut";

export interface Boot {
  image: number;
  at: number;
  steps: Partial<Record<StepId, [number, StepState]>>;
  /** From here on, lines join the OTP hash and the printed hash at the key hash step. */
  compared?: number;
  locked?: number;
}

const LEFT_W = 456;
const SX = 500;
const SW = 292;
const SH = 72;
export const stepY = (i: number) => i * 107;
const SIZE = 26;
const COLS = 59;
export const TX = 1808 - Math.ceil(replayWidth(COLS, SIZE));
export const TW = 1808 - TX;
export const TERM_BOTTOM = 588;
const HASH_ROW = 2; // after "CVA6 secure boot ROM" and "secure boot enabled"
const HASH_COL = "rom: public key hash ".length;
const cellY = (i: number) => 100 + i * 66;
const rowY = (i: number) => 306 + i * 84;
const ROW_H = 76;

const COLOR: Record<StepState, string> = { ok: THEME.emerald, fail: THEME.red, skip: THEME.textMuted, bug: THEME.amber, cut: THEME.amber };

const Padlock: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => (
  <g>
    <path d={`M ${x + 5} ${y + 13} v -5 a 7 7 0 0 1 14 0 v 5`} fill="none" stroke={color} strokeWidth={3.5} />
    <rect x={x} y={y + 12} width={24} height={18} rx={3} fill={color} />
  </g>
);

export const SecureBoot: React.FC<{
  lang: Lang;
  boots: Boot[];
  runs: Array<{ boot: number; at: number; steps: Step[] }>;
  /** When the result of each boot appears in the list. */
  results: Array<number | undefined>;
  /** The OTP is blank until here. */
  hashBurned: number;
  enableBurned: number;
  sweep?: number;
  accessFault?: number;
  noInstruction?: number;
  terminalUntil?: number;
  /** From here on, the third image is also marked as run by the ROM with the deliberate bug. */
  bugRuns?: number;
  children?: React.ReactNode;
}> = ({ lang, boots, runs, results, hashBurned, enableBurned, sweep, accessFault, noInstruction, terminalUntil, bugRuns, children }) => {
  const zh = lang === "zh";
  const stepName: Record<StepId, string> = {
    reset: zh ? "重置" : "Reset",
    otp: zh ? "讀 OTP" : "Read OTP",
    header: zh ? "標頭" : "Header",
    hash: zh ? "公鑰雜湊" : "Key hash",
    sig: zh ? "簽章" : "Signature",
    lock: zh ? "上鎖" : "Lock",
    run: zh ? "執行" : "Run",
  };
  const until = (i: number) => boots[i + 1]?.at;
  const [blank, burned] = [BOOTS[0].otp_before, BOOTS[0].otp_after];
  const hashMid = stepY(3) + SH / 2;
  const cell = (i: number, label: string, before: string, after: string, t: number) => {
    const draw = (value: string, color: string) => (
      <g>
        <Box x={16} y={cellY(i)} w={LEFT_W - 32} h={56} color={color} fill="#0B1222" />
        <T x={34} y={cellY(i) + 28} size={26} color={THEME.textSecondary}>
          {label}
        </T>
        <T x={LEFT_W - 34} y={cellY(i) + 28} size={28} weight={700} mono color={color} anchor="end">
          {value}
        </T>
      </g>
    );
    return (
      <>
        <Appear at={-1} until={t}>{draw(before, THEME.textMuted)}</Appear>
        <Appear at={t}>{draw(after, THEME.cyan)}</Appear>
      </>
    );
  };

  return (
    <g>
      {/* the chip and its OTP */}
      <Box x={0} y={0} w={LEFT_W} h={282} />
      <T x={18} y={32} size={28} weight={700}>
        {zh ? "同一顆晶片（RTL 模擬）" : "One chip (RTL simulation)"}
      </T>
      <T x={18} y={76} size={26} weight={700}>
        OTP
      </T>
      {([[-1, enableBurned, zh ? "全是 0" : "all zeros", THEME.textMuted], [enableBurned, undefined, zh ? "已燒錄" : "provisioned", THEME.cyan]] as const).map(([a, b, s, c]) => (
        <Appear key={s} at={a} until={b}>
          <T x={88} y={76} size={24} color={c}>
            {s}
          </T>
        </Appear>
      ))}
      {cell(0, zh ? "啟用位元" : "Enable bit", blank[0], burned[0], enableBurned)}
      {cell(1, zh ? "公鑰雜湊" : "Key hash", `${blank[1]}…`, `${burned[1]}…`, hashBurned)}
      {boots.map((b, i) =>
        b.locked === undefined ? null : (
          <Appear key={i} at={b.locked} until={until(i)}>
            <T x={LEFT_W - 52} y={76} size={24} weight={700} color={THEME.amber} anchor="end">
              {zh ? "已上鎖" : "locked"}
            </T>
            <Padlock x={LEFT_W - 42} y={58} color={THEME.amber} />
          </Appear>
        )
      )}
      {accessFault === undefined ? null : (
        <Appear at={accessFault} until={accessFault + 1.6}>
          <rect x={8} y={54} width={LEFT_W - 16} height={176} rx={14} fill="none" stroke={THEME.amber} strokeWidth={5} />
        </Appear>
      )}
      {boots.map((b, i) =>
        b.compared === undefined ? null : (
          <Appear key={i} at={b.compared} until={until(i)}>
            {refused(b.image) && BOOTS[b.image].expected.tohost_code === 0x11 ? null : (
              <T x={18} y={256} size={22} color={THEME.textMuted}>
                {zh ? "同樣的 4 個 byte；OTP 的 word 低位在前" : "same 4 bytes, little-endian words"}
              </T>
            )}
          </Appear>
        )
      )}

      {/* the five images */}
      {BOOTS.map((b, i) => {
        const y = rowY(i);
        const isRefused = refused(i);
        const selected = boots.map((q, k) => (q.image === i ? ([q.at, until(k), q.steps.sig?.[1] === "cut"] as const) : null)).filter((q) => q !== null);
        const status = (s: string, color: string) => (
          <T x={54} y={y + 54} size={22} weight={700} color={color}>
            {s}
          </T>
        );
        const result = isRefused ? `${zh ? "拒絕" : "Refused"} ${code(i)}` : zh ? "執行" : "Ran";
        const bug = i === 2 ? bugRuns : undefined;
        return (
          <g key={b.image}>
            <Box x={0} y={y} w={LEFT_W} h={ROW_H} color="rgba(148,163,184,0.35)" />
            {sweep === undefined ? null : (
              <Appear at={sweep + i * 0.3} until={sweep + i * 0.3 + 0.35}>
                <Box x={0} y={y} w={LEFT_W} h={ROW_H} color={THEME.cyan} fill={THEME.cyanBg} strokeWidth={4} />
              </Appear>
            )}
            {selected.map(([a, z, cut]) => (
              <Appear key={a} at={a} until={z}>
                <Box x={0} y={y} w={LEFT_W} h={ROW_H} color={cut ? THEME.amber : THEME.cyan} fill={cut ? "#1A1410" : THEME.cyanBg} strokeWidth={4} />
              </Appear>
            ))}
            <T x={28} y={y + 24} size={26} weight={700} mono color={THEME.textMuted} anchor="middle">
              {i + 1}
            </T>
            <T x={54} y={y + 24} size={26} weight={600}>
              {imageName(i, lang)}
            </T>
            {i === 2 && selected.length ? (
              <Appear at={selected[0][0]}>
                {[0, 1, 2, 3, 4, 5].map((k) => (
                  <rect key={k} x={LEFT_W - 126 + k * 18} y={y + 15} width={18} height={18} fill={k === 3 ? THEME.red : "none"} stroke={THEME.textMuted} strokeWidth={1.5} />
                ))}
              </Appear>
            ) : null}
            {results[i] === undefined ? null : <Appear at={results[i]}>{status(result, isRefused ? THEME.red : THEME.emerald)}</Appear>}
            {isRefused && noInstruction !== undefined ? (
              <Appear at={noInstruction} until={bug}>
                <T x={LEFT_W - 18} y={y + 54} size={22} color={THEME.textPrimary} anchor="end">
                  {zh ? "映像檔執行 0 條" : "0 image instructions"}
                </T>
              </Appear>
            ) : null}
            {bug !== undefined ? (
              <Appear at={bug}>
                <T x={LEFT_W - 18} y={y + 54} size={22} weight={700} color={THEME.amber} anchor="end">
                  {zh ? "拿掉檢查後：執行" : "with the bug: ran"}
                </T>
              </Appear>
            ) : null}
          </g>
        );
      })}

      {/* the steps of the boot in progress */}
      {STEPS.map((id, s) => {
        const y = stepY(s);
        const mid = y + SH / 2;
        const draw = (state?: StepState, image?: number) => {
          const color = state ? COLOR[state] : "#64748B";
          const lit = state === "ok" || state === "fail" || state === "bug";
          const note =
            state === "skip" ? (zh ? "跳過" : "skipped")
            : state === "cut" ? (zh ? "拿掉" : "removed")
            : !lit ? ""
            : id === "hash" && image !== undefined ? (state === "fail" ? "≠" : "=")
            : state === "fail" ? "✗" : "✓";
          return (
            <g>
              <Box x={SX} y={y} w={SW} h={SH} color={lit || state ? color : "rgba(148,163,184,0.3)"} fill={state === "fail" ? THEME.redBg : lit ? THEME.bgCardSolid : "none"} dashed={state === "skip" || state === "cut"} strokeWidth={lit ? 3 : 2} />
              <T x={SX + 24} y={mid} size={30} weight={700} color={color}>
                {stepName[id]}
              </T>
              <T x={SX + SW - 22} y={mid} size={note.length > 1 ? 22 : 36} weight={700} color={color} anchor="end">
                {note}
              </T>
              {state === "cut" ? <line x1={SX + 18} x2={SX + (zh ? 90 : 164)} y1={mid} y2={mid} stroke={THEME.red} strokeWidth={4} /> : null}
            </g>
          );
        };
        return (
          <g key={id}>
            {s > 0 ? <Arrow points={[[SX + SW / 2, y - 33], [SX + SW / 2, y - 3]]} color="rgba(148,163,184,0.5)" /> : null}
            {boots.length && boots[0].at > 0 ? <Appear at={-1} until={boots[0].at}>{draw()}</Appear> : null}
            {boots.map((b, i) => {
              const e = b.steps[id];
              return (
                <g key={i}>
                  <Appear at={b.at} until={e ? e[0] : until(i)}>{draw()}</Appear>
                  {e ? <Appear at={e[0]} until={until(i)}>{draw(e[1], b.image)}</Appear> : null}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* the terminal */}
      <Appear at={-1} until={terminalUntil}>
        <Replay
          lang={lang}
          x={TX}
          y={0}
          cols={COLS}
          rows={12}
          size={SIZE}
          long="fold"
          runs={runs.map((r) => ({ at: r.at, title: zh ? `第 ${r.boot + 1} 次開機（共 5 次）` : `Boot ${r.boot + 1} of 5`, capture: BOOTS[r.boot].lines, steps: r.steps }))}
          colorOf={(l) => (l.startsWith("rom: boot refused") ? THEME.red : undefined)}
          marks={[
            ...boots.flatMap((b, i) =>
              b.compared === undefined || b.steps.hash?.[1] === "bug" ? [] : [{ line: lineOf(b.image, "rom: public key hash "), at: b.compared, until: until(i), color: b.steps.hash?.[1] === "fail" ? THEME.red : THEME.cyan, cols: [HASH_COL, HASH_COL + 7] as [number, number] }]
            ),
            ...(accessFault === undefined ? [] : [{ line: lineOf(1, "load access fault"), at: accessFault, color: THEME.amber }]),
          ]}
        />
      </Appear>
      {boots.map((b, i) => {
        if (b.compared === undefined) return null;
        const color = b.steps.hash?.[1] === "fail" ? THEME.red : THEME.cyan;
        const printed = replayRow(HASH_ROW, SIZE);
        return (
          <Appear key={i} at={b.compared} until={until(i)}>
            <Arrow points={[[LEFT_W - 14, cellY(1) + 28], [LEFT_W + 20, cellY(1) + 28], [LEFT_W + 20, hashMid], [SX - 3, hashMid]]} color={color} />
            <Arrow points={[[TX + replayCol(0, SIZE) - 6, printed], [TX - 22, printed], [TX - 22, hashMid], [SX + SW + 3, hashMid]]} color={color} />
          </Appear>
        );
      })}
      {children}
    </g>
  );
};
