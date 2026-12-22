import React from "react";
import { Appear, Arrow, Box, cueAt, Source, Stage, T } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { goodBoot } from "./boots";
import { BOOTS, code, imageName, lineOf, refused, SecureBoot, stepY, TW, TX, type Boot } from "./secure_boot";

/* Three boxes of the checker, and the table below them. */
const FW = 290;
const fx = (i: number) => TX + (i * (TW - FW)) / 2;
const TABLE_Y = 196;
const rowMid = (i: number) => TABLE_Y + 48 + i * 46;
const COL_EXPECTED = TX + 440;
const COL_VERDICT = TX + TW - 60;
const BUG_Y = 546;

/* Boots 3 to 5 of the recording, then what decides whether a boot was right. The scene opens on the end of boot 2. */
export const Ch07S06: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const third = at("第三次", "Third boot");
  const two = at("過了前兩項", "passes the first two checks");
  const sig = at("算到簽章", "signature check stops it");
  const fourth = at("第四次", "Fourth boot");
  const fine = at("簽章本身沒錯", "The signature itself is fine");
  const differs = at("公鑰的雜湊和 OTP 不同", "key's hash doesn't match");
  const no = at("，拒絕。", "Refused.");
  const fifth = Math.max(at("第五次", "Fifth boot"), no + 1.7); // the refusal of boot 4 stays readable
  const header = at("第一項就擋下", "Refused at the first check");
  const none = at("一條指令都沒有執行", "Not one instruction");
  const checker = at("checker，", "A checker decides");
  const prints = at("不看程式印了什麼", "not what the program prints");
  const inputs = at("它從映像檔", "It works out");
  const expected = at("算出預期結果", "the expected result from");
  const compare = at("再比對", "then compares");
  const removed = at("拿掉", "Take the signature check out");
  const fail = at("checker 就報", "and the checker reports");

  const before = goodBoot({ start: -10, enabled: -10, header: -10, hash: -10, signature: -10, lock: -10, run: -10, fault: -10 });
  const opening = (boot: number, t: number) => ({ at: t, lines: [lineOf(boot, "CVA6 secure boot ROM"), lineOf(boot, "secure boot enabled")], every: 0.4 });
  const boots: Boot[] = [
    before.boot,
    {
      image: 2,
      at: third,
      steps: { reset: [third + 0.3, "ok"], otp: [third + 0.7, "ok"], header: [two, "ok"], hash: [two + 0.7, "ok"], sig: [sig, "fail"] },
      compared: two + 0.7,
    },
    {
      image: 3,
      at: fourth,
      steps: { reset: [fourth + 0.3, "ok"], otp: [fourth + 0.7, "ok"], header: [fine, "ok"], hash: [differs, "fail"] },
      compared: differs,
    },
    { image: 4, at: fifth, steps: { reset: [fifth + 0.3, "ok"], otp: [fifth + 0.7, "ok"], header: [header, "fail"] } },
    {
      image: 2,
      at: removed,
      steps: { reset: [removed, "bug"], otp: [removed, "bug"], header: [removed, "bug"], hash: [removed, "bug"], sig: [removed, "cut"], lock: [removed + 0.4, "bug"], run: [removed + 0.8, "bug"] },
    },
  ];
  const flow = [
    { t: inputs, lines: zh ? ["映像檔 + OTP"] : ["image + OTP"] },
    { t: expected, lines: zh ? ["checker 自己算出", "預期結果"] : ["checker derives", "the expected result"] },
    { t: compare, lines: zh ? ["比對", "執行紀錄"] : ["compare with", "the execution log"] },
  ];

  return (
    <Stage scene={scene}>
      <SecureBoot
        lang={lang}
        boots={boots}
        runs={[
          before.run,
          {
            boot: 2,
            at: third,
            steps: [
              opening(2, third + 0.3),
              { at: two, lines: [lineOf(2, "rom: public key hash ")] },
              { at: two + 0.7, lines: [lineOf(2, "public key matches")] },
              { at: sig, lines: [lineOf(2, "boot refused")] },
            ],
          },
          {
            boot: 3,
            at: fourth,
            steps: [opening(3, fourth + 0.3), { at: fine, lines: [lineOf(3, "rom: public key hash ")] }, { at: no, lines: [lineOf(3, "boot refused")] }],
          },
          { boot: 4, at: fifth, steps: [opening(4, fifth + 0.3), { at: header, lines: [lineOf(4, "boot refused")] }] },
        ]}
        results={[-10, -10, sig + 0.6, no + 0.4, header + 0.6]}
        hashBurned={-10}
        enableBurned={-10}
        accessFault={-10}
        noInstruction={none}
        terminalUntil={checker}
        bugRuns={removed + 0.8}
      />

      <Appear at={checker + 0.35}>
        <T x={TX} y={22} size={34} weight={700}>
          Checker
        </T>
        <Appear at={prints}>
          <T x={TX + 156} y={24} size={26} color={THEME.textSecondary}>
            {zh ? "不看程式印了什麼" : "ignores what the program prints"}
          </T>
        </Appear>
        {flow.map((f, i) => {
          const draw = (color: string) => (
            <g>
              <Box x={fx(i)} y={56} w={FW} h={100} color={color} />
              {f.lines.map((l, k) => (
                <T key={l} x={fx(i) + FW / 2} y={106 + (k - (f.lines.length - 1) / 2) * 36} size={27} weight={600} color={color} anchor="middle">
                  {l}
                </T>
              ))}
              {i > 0 ? <Arrow points={[[fx(i - 1) + FW + 5, 106], [fx(i) - 5, 106]]} color={color} /> : null}
            </g>
          );
          return (
            <g key={i}>
              <Appear at={-1} until={f.t}>{draw("#64748B")}</Appear>
              <Appear at={f.t}>{draw(THEME.textPrimary)}</Appear>
            </g>
          );
        })}
        <Appear at={expected}>
          <T x={COL_EXPECTED} y={TABLE_Y} size={24} color={THEME.textMuted}>
            {zh ? "預期結果" : "expected"}
          </T>
          {BOOTS.map((b, i) => (
            <g key={b.image}>
              <line x1={TX} x2={TX + TW} y1={rowMid(i) - 23} y2={rowMid(i) - 23} stroke={THEME.borderSubtle} strokeWidth={2} />
              <T x={TX + 14} y={rowMid(i)} size={26} mono color={THEME.textMuted}>
                {i + 1}
              </T>
              <T x={TX + 50} y={rowMid(i)} size={26}>
                {imageName(i, lang)}
              </T>
              <T x={COL_EXPECTED} y={rowMid(i)} size={26} color={refused(i) ? THEME.red : THEME.emerald}>
                {refused(i) ? `${zh ? "拒絕" : "refuse"} ${code(i)}` : zh ? "執行" : "run"}
              </T>
            </g>
          ))}
        </Appear>
        <Appear at={compare + 0.4}>
          <T x={COL_VERDICT} y={TABLE_Y} size={24} color={THEME.textMuted} anchor="middle">
            {zh ? "比對結果" : "result"}
          </T>
        </Appear>
        {BOOTS.map((b, i) => {
          const pass = b.items.every((q) => q.status === "PASS");
          return (
            <Appear key={b.image} at={compare + 0.4 + i * 0.15}>
              <T x={COL_VERDICT} y={rowMid(i)} size={28} weight={700} color={pass ? THEME.emerald : THEME.red} anchor="middle">
                {pass ? "PASS" : "FAIL"}
              </T>
            </Appear>
          );
        })}
        <Appear at={compare + 1.2}>
          <T x={TX} y={rowMid(5) + 14} size={26} color={THEME.textSecondary}>
            {zh ? "完整測試：5 種情境 × Spike 與 RTL，42/42 PASS" : "Full test: 5 scenarios on Spike and the RTL, 42/42 PASS"}
          </T>
        </Appear>
      </Appear>
      <Appear at={removed}>
        <Box x={TX} y={BUG_Y} w={TW} h={714 - BUG_Y} color={THEME.amber} fill="#1A1410" strokeWidth={3} />
        <T x={TX + 28} y={BUG_Y + 36} size={28} weight={700} color={THEME.amber}>
          {zh ? "植入的錯誤：拿掉 ROM 的簽章檢查" : "A deliberate bug: signature check removed from the ROM"}
        </T>
        <T x={TX + 28} y={BUG_Y + 84} size={26}>
          {zh ? "改了 1 個 byte 的映像檔，就這樣執行了" : "The image with one byte changed now runs"}
        </T>
        <T x={TX + 28} y={BUG_Y + 132} size={24} color={THEME.textMuted}>
          {zh ? "另外做的測試，不在這五次開機裡" : "a separate test, not one of these five boots"}
        </T>
        <Arrow points={[[796, stepY(6) + 36], [TX - 4, stepY(6) + 36]]} color={THEME.amber} width={4} />
      </Appear>
      <Appear at={fail}>
        <rect x={TX + TW - 250} y={BUG_Y + 62} width={222} height={86} rx={12} fill={THEME.redBg} stroke={THEME.red} strokeWidth={3} />
        <T x={TX + TW - 139} y={BUG_Y + 84} size={22} color={THEME.textPrimary} anchor="middle">
          checker
        </T>
        <T x={TX + TW - 139} y={BUG_Y + 122} size={38} weight={700} color={THEME.red} anchor="middle">
          FAIL
        </T>
      </Appear>
      <Appear at={none}>
        <Source>
          {zh ? "「0 條」是從 Spike 的執行紀錄數出來的；RTL 和 Spike 逐條比對一致" : "Instructions counted in Spike's log; the RTL matched Spike instruction by instruction"}
        </Source>
      </Appear>
    </Stage>
  );
};
