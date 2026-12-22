import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Source, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { KEY, KeyIcon, SignaturePlate, SignIcon } from "./ch07_s01";

/* The image: a header with five fields, then the program. */
const IY = 44;
const field = { magic: [0, 176], size: [184, 130], entry: [322, 170], key: [500, 240], sig: [748, 300], program: [1068, 740] } as const;
type FieldId = keyof typeof field;

/* The checks from left to right. */
const CW = 380;
const cx = (i: number) => 176 + i * (CW + 46);
const AFTER = 1454;
/* Where a failed check ends. */
const STOP = 512;
/* Instructions of the runs that stop in check 2 and in check 3 (flow/status/demo_secure_boot.json). */
const KEY_RUN = 11678;
const SIG_RUN = 1518831;
const BAR_X = 470;
const BAR_W = 1120;

/* What the boot ROM looks at, in which order, and what it costs. */
export const Ch07S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    three: at("依序做三項檢查", "performs three checks"),
    one: at("第一，映像檔", "First, the image"),
    header: at("有一段標頭", "with a header"),
    size: at("記錄大小", "records its size"),
    entry: at("程式的起點", "where the program begins"),
    valid: at("先看格式", "Is it valid"),
    two: at("第二，標頭裡", "Second, the header"),
    key: at("附了公鑰", "includes a public key"),
    hash: at("算出它的雜湊值", "The ROM hashes it"),
    otp: at("和 OTP 裡的比", "compares the result"),
    match: at("才相信", "Only a match"),
    third: at("第三，用這把", "Third, it uses"),
    verify: at("驗證簽章", "verify the signature"),
    whole: at("確認內容", "to confirm nothing"),
    fail: at("任何一項不過", "If any check fails"),
    stop: at("就停在 ROM", "the ROM stops there"),
    never: at("不會執行映像檔", "never runs the image"),
    pass: at("三項都過", "Passing all three"),
    most: at("幾乎都花在", "nearly all of them"),
  };
  // Image and checks use the whole height until the failures need the bottom.
  const tall = 1 - interpolate(sec, [t.fail - 0.3, t.fail + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const IH = 92 + 58 * tall;
  const CY = 236 + 84 * tall;
  const CH = 206 + 164 * tall;
  const r1 = CY + 108 + 72 * tall; // the two rows in a check
  const r2 = CY + 162 + 118 * tall;
  const grow = interpolate(sec, [t.most, t.most + 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const names: Record<FieldId, string> = zh
    ? { magic: "識別字", size: "大小", entry: "起點", key: "公鑰", sig: "簽章", program: "程式" }
    : { magic: "magic", size: "size", entry: "entry", key: "public key", sig: "signature", program: "program" };
  const lit: Record<FieldId, number> = {
    magic: useAppear(t.valid), size: useAppear(t.size), entry: useAppear(t.entry), key: useAppear(t.key), sig: useAppear(t.verify), program: useAppear(t.whole),
  };
  const cell = (id: FieldId) => {
    const [x, w] = field[id];
    const c = id === "key" || id === "sig" ? KEY : THEME.textPrimary;
    const icon = id === "key" || id === "sig";
    return (
      <g key={id}>
        <rect x={x} y={IY} width={w} height={IH} rx={8} fill={THEME.bgCardSolid} stroke={THEME.textMuted} strokeWidth={2} />
        <rect x={x} y={IY} width={w} height={IH} rx={8} fill={icon ? KEY : THEME.cobalt} fillOpacity={0.28} stroke={c} strokeWidth={3} opacity={lit[id]} />
        {icon ? <g opacity={0.45 + 0.55 * lit[id]}>{id === "key" ? <KeyIcon x={x + 42} y={IY + IH / 2} scale={0.64} /> : <SignIcon x={x + 46} y={IY + IH / 2} scale={0.8} />}</g> : null}
        <T x={x + w / 2 + (icon ? 36 : 0)} y={IY + IH / 2} size={icon ? 28 : 30} weight={700} color={lit[id] > 0.5 ? c : THEME.textMuted} anchor="middle">
          {names[id]}
        </T>
      </g>
    );
  };
  const checks = [
    { on: t.one, title: zh ? "標頭格式對嗎？" : "Header valid?", code: "0x10" },
    { on: t.two, title: zh ? "公鑰是原廠的嗎？" : "The vendor's key?", code: "0x11" },
    { on: t.third, title: zh ? "簽章正確嗎？" : "Signature valid?", code: "0x12" },
  ];
  const done = [t.valid + 0.7, t.match, t.whole + 0.8];
  const after = (x: number, w: number, label: string[], on: number) => (
    <g>
      <Box x={x} y={CY} w={w} h={CH} color="rgba(148,163,184,0.4)" fill="none" />
      <Appear at={-1} until={on}>
        <Lines x={x + w / 2} y={CY + CH / 2} lines={label} size={30} weight={700} color={THEME.textMuted} />
      </Appear>
      <Appear at={on}>
        <Box x={x} y={CY} w={w} h={CH} color={THEME.emerald} fill={THEME.emeraldBg} strokeWidth={3} />
        <Lines x={x + w / 2} y={CY + CH / 2} lines={label} size={30} weight={700} />
      </Appear>
    </g>
  );

  return (
    <Stage scene={scene}>
      {/* the image */}
      <T x={0} y={13} size={28} weight={700}>
        {zh ? "開機映像檔" : "Boot image"}
      </T>
      <Appear at={t.header}>
        <T x={1048} y={13} size={28} weight={700} color={THEME.textSecondary} anchor="end">
          {zh ? "標頭" : "header"}
        </T>
        <polyline points={`2,${IY - 4} 2,${IY - 10} 1046,${IY - 10} 1046,${IY - 4}`} fill="none" stroke={THEME.textSecondary} strokeWidth={3} />
      </Appear>
      {(Object.keys(field) as FieldId[]).map(cell)}

      {/* the checks */}
      <Box x={0} y={CY + CH / 2 - 50} w={126} h={100} color={THEME.textPrimary} strokeWidth={3} />
      <T x={63} y={CY + CH / 2} size={32} weight={700} anchor="middle">
        {zh ? "重置" : "reset"}
      </T>
      {checks.map((c, i) => {
        const x = cx(i);
        return (
          <g key={i}>
            <Arrow points={[[x - 44, CY + CH / 2], [x - 5, CY + CH / 2]]} />
            <Box x={x} y={CY} w={CW} h={CH} color="rgba(148,163,184,0.4)" fill="none" />
            <Appear at={t.three + i * 0.35}>
              <T x={x + 34} y={CY + 38} size={40} weight={700} color={THEME.textMuted} anchor="middle">
                {String(i + 1)}
              </T>
            </Appear>
            <Appear at={c.on}>
              <Box x={x} y={CY} w={CW} h={CH} color={THEME.textPrimary} strokeWidth={3} />
              <T x={x + 34} y={CY + 38} size={40} weight={700} anchor="middle">
                {String(i + 1)}
              </T>
              <T x={x + 66} y={CY + 40} size={32} weight={700}>
                {c.title}
              </T>
            </Appear>
            <Appear at={done[i]}>
              <Box x={x} y={CY} w={CW} h={CH} color={THEME.emerald} fill="none" strokeWidth={4} />
              <Mark x={x + CW - 42} y={r2 - 2} ok scale={0.7} />
              {i < 2 ? null : <Arrow points={[[x + CW + 3, CY + CH / 2], [AFTER - 5, CY + CH / 2]]} color={THEME.emerald} width={4} />}
            </Appear>
            {/* a failure */}
            <Appear at={t.fail + 0.35 + i * 0.2}>
              <Arrow points={[[x + CW / 2, CY + CH + 6], [x + CW / 2, STOP - 6]]} color={THEME.red} width={5} />
              <T x={x + CW / 2 + 20} y={CY + CH + 32} size={28} weight={700} mono color={THEME.red}>
                {c.code}
              </T>
            </Appear>
          </g>
        );
      })}
      <Appear at={t.header}>
        <Arrow points={[[250, IY + IH + 6], [250, CY - 6]]} color={THEME.textSecondary} dashed />
      </Appear>
      <Appear at={t.size}>
        <T x={cx(0) + 30} y={r1} size={28} weight={600} color={THEME.textSecondary}>
          {zh ? "大小合理" : "size in range"}
        </T>
      </Appear>
      <Appear at={t.entry}>
        <T x={cx(0) + 30} y={r2} size={28} weight={600} color={THEME.textSecondary}>
          {zh ? "起點在程式裡" : "entry in the program"}
        </T>
      </Appear>
      <Appear at={t.key}>
        <Arrow points={[[field.key[0] + 160, IY + IH + 6], [field.key[0] + 160, CY - 6]]} color={KEY} dashed />
      </Appear>
      <Appear at={t.hash}>
        <KeyIcon x={cx(1) + 66} y={r1} scale={0.7} />
        <Arrow points={[[cx(1) + 106, r1], [cx(1) + 146, r1]]} color={KEY} />
        <T x={cx(1) + 158} y={r1} size={30} weight={700} color={KEY}>
          {zh ? "雜湊" : "hash"}
        </T>
      </Appear>
      <Appear at={t.otp}>
        <T x={cx(1) + 30} y={r2} size={30} weight={700}>
          {zh ? "＝ OTP 裡的雜湊？" : "= hash in the OTP?"}
        </T>
      </Appear>
      <Appear at={t.third}>
        <Arrow points={[[cx(1) + CW + 4, r2], [cx(2) - 5, r2]]} color={KEY} width={4} />
        <KeyIcon x={cx(2) + 60} y={r1} scale={0.7} />
      </Appear>
      <Appear at={t.verify}>
        <Arrow points={[[960, IY + IH + 6], [960, (IY + IH + CY) / 2], [1120, (IY + IH + CY) / 2], [1120, CY - 6]]} color={KEY} dashed />
        <T x={cx(2) + 104} y={r1} size={28} weight={700} color={THEME.textSecondary} anchor="start">
          +
        </T>
        <SignaturePlate x={cx(2) + 134} y={r1 - 26} w={220} h={52} label={zh ? "簽章" : "signature"} />
      </Appear>
      <Appear at={t.whole}>
        <Arrow points={[[1240, IY + IH + 6], [1240, CY - 6]]} color={THEME.textSecondary} dashed />
        <T x={cx(2) + 30} y={r2} size={28} weight={600} color={THEME.textSecondary}>
          {zh ? "內容沒有被改過" : "nothing changed"}
        </T>
      </Appear>
      {after(AFTER, 130, zh ? ["上鎖"] : ["lock"], t.whole + 1.4)}
      <Arrow points={[[AFTER + 134, CY + CH / 2], [AFTER + 168, CY + CH / 2]]} />
      {after(AFTER + 172, W - AFTER - 172, zh ? ["跳到程式"] : ["jump to", "program"], t.whole + 1.4)}

      {/* where a failure ends */}
      <Appear at={Math.max(t.stop, t.fail + 0.9)}>
        <rect x={cx(0)} y={STOP} width={cx(2) + CW - cx(0)} height={62} rx={10} fill={THEME.redBg} stroke={THEME.red} strokeWidth={3} />
        <T x={(cx(0) + cx(2) + CW) / 2} y={STOP + 31} size={32} weight={700} color={THEME.red} anchor="middle">
          {zh ? "寫下錯誤碼，停在 ROM 裡" : "write the error code, stop in the ROM"}
        </T>
      </Appear>
      <Appear at={t.never}>
        <T x={AFTER} y={STOP + 31} size={28} weight={700}>
          {zh ? "映像檔不會執行" : "the image never runs"}
        </T>
      </Appear>

      {/* the cost */}
      <Appear at={t.pass}>
        <T x={0} y={612} size={28} weight={700}>
          {zh ? "執行的指令數" : "Instructions executed"}
        </T>
        <T x={W} y={612} size={28} weight={700} color={THEME.textSecondary} anchor="end">
          {zh ? "三項都過：約 150 萬條" : "all three passed: about 1.5 million"}
        </T>
        {[
          { label: zh ? "公鑰錯：停在第 2 項" : "wrong key: stops at check 2", n: KEY_RUN, k: 1 },
          { label: zh ? "簽章錯：停在第 3 項" : "bad signature: stops at check 3", n: SIG_RUN, k: grow },
        ].map((b, i) => (
          <Appear key={i} at={i ? t.most : -1}>
            <T x={0} y={656 + i * 52} size={28}>
              {b.label}
            </T>
            <rect x={BAR_X} y={656 + i * 52 - 20} width={Math.max(3, (BAR_W * b.n * b.k) / SIG_RUN)} height={40} rx={3} fill={THEME.cobalt} fillOpacity={0.75} />
            {i === 0 || grow >= 1 ? (
              <T x={i === 0 ? BAR_X + 26 : BAR_X + BAR_W + 20} y={656 + i * 52} size={30} weight={700} mono>
                {b.n.toLocaleString("en-US")}
              </T>
            ) : null}
          </Appear>
        ))}
        <Source>{zh ? "RTL 模擬，從重置開始數" : "RTL simulation, counted from reset"}</Source>
      </Appear>
    </Stage>
  );
};
