import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Arrow, Box, cueAt, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";
import { Bytes, KEY, Person, SignaturePlate } from "./ch07_s01";
import { imageName } from "./secure_boot";

/* Three cards over the full width; the pictures are on the right, and the cards shrink to the right half at the end. */
const TOP = 48;
const CH = 218;
const cy = (i: number) => TOP + i * (CH + 14);
const HALF = 912;
const PX = 880; // left edge of the pictures

/** An open padlock, as in episode 3. */
const OpenLock: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <path d={`M${x + 14},${y + 40} V${y + 18} A20,20 0 0 0 ${x - 26},${y + 18} V${y + 30}`} fill="none" stroke={THEME.amber} strokeWidth={8} strokeLinecap="round" />
    <rect x={x} y={y + 40} width={76} height={56} rx={8} fill={THEME.amber} fillOpacity={0.25} stroke={THEME.amber} strokeWidth={5} />
    <circle cx={x + 38} cy={y + 68} r={7} fill={THEME.amber} />
  </g>
);

/* What the checks do not cover, and where the line runs. */
export const Ch07S07: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const sec = useCurrentFrame() / useVideoConfig().fps;
  const t = {
    three: at("至少有三點", "At least three things"),
    source: at("是從程式碼和文件", "taken from the code"),
    untested: at("示範沒有測", "the demo doesn't test them"),
    one: at("第一，檢查之後", "First, memory"),
    verify: at("boot ROM 直接在", "The ROM verifies"),
    jump: at("驗完就跳過去", "jumps to it"),
    never: at("不會再檢查", "never checks again"),
    before: at("執行前或執行中", "before the program starts"),
    during: at("執行中有人改了", "while it's running"),
    blind: at("它不會知道", "the ROM won't know"),
    two: at("第二，換回舊版", "Second, an old version"),
    bug: at("舊版就算有漏洞", "It may have a known bug"),
    valid: at("原廠的簽章還是", "its signature is still"),
    holds: at("OTP 只有啟用", "The OTP holds only"),
    noVersion: at("沒有版本號", "no version number"),
    third: at("第三，除錯用的", "Third, JTAG"),
    auth: at("沒有身分驗證", "has no authentication"),
    anyone: at("接得上的人", "Anyone who can connect"),
    so: at("所以聽到", "So when someone"),
    against: at("它防的是什麼", "against what"),
    not: at("不防什麼", "Every security claim"),
  };
  // The scene opens and closes on "covered" next to "not covered"; in between the cards have the whole width.
  const ease = (from: number) => interpolate(sec, [from, from + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) });
  const p = 1 - ease(t.one - 0.8) + ease(t.so);
  const x = HALF * p;
  const inside = useAppear(t.against);
  const outside = useAppear(t.not);
  const untested = useAppear(t.untested);
  const cards = [
    { on: t.one, title: zh ? "檢查之後，記憶體又被改掉" : "Memory changed after the check", sub: zh ? ["只檢查一次；PMP 鎖了 boot ROM", "和 OTP，沒有鎖 DRAM"] : ["Checked once. The PMP locks cover", "the boot ROM and the OTP, not DRAM"], subAt: t.never },
    { on: t.two, title: zh ? "換回舊版" : "An older signed image", sub: zh ? ["OTP 和標頭都沒有版本號，", "分不出新舊"] : ["No version number in the OTP or in", "the header to tell old from new"], subAt: t.noVersion },
    { on: t.third, title: "JTAG", sub: zh ? ["沒有身分驗證；", "產品要另外關閉或限制"] : ["No authentication; a product", "must disable or restrict it"], subAt: t.auth },
  ];
  const stage = (i: number, name: string, on: number) => (
    <Appear at={on}>
      <T x={PX + 130 + i * 306} y={cy(0) + 32} size={28} weight={700} anchor="middle">
        {name}
      </T>
      {i ? <Arrow points={[[PX + 130 + i * 306 - 210, cy(0) + 32], [PX + 130 + i * 306 - 96, cy(0) + 32]]} color={THEME.textMuted} /> : null}
    </Appear>
  );
  const dram = (i: number, bad: number[], on: number) => (
    <Appear at={on}>
      <Bytes x={PX + 18 + i * 306} y={cy(0) + 70} n={8} size={28} bad={bad} />
    </Appear>
  );
  const image = (y: number, name: string, on: number, bug: boolean) => (
    <Appear at={on}>
      <Box x={PX} y={y} w={518} h={84} color={bug ? THEME.amber : THEME.textMuted} strokeWidth={2.5} />
      <T x={PX + 22} y={y + 42} size={28} weight={700} color={bug ? THEME.amber : THEME.textPrimary}>
        {name}
      </T>
    </Appear>
  );
  const covered: Array<{ name: string; bad?: number[] }> = [{ name: imageName(2, lang), bad: [3] }, { name: imageName(3, lang) }, { name: imageName(4, lang) }];

  return (
    <Stage scene={scene}>
      <Appear at={t.one} until={t.so}>
        <T x={0} y={20} size={30} weight={700} color={THEME.amber}>
          {zh ? "防不住" : "Not covered"}
        </T>
      </Appear>
      <Appear at={t.source} until={t.so}>
        <T x={W} y={753} size={26} weight={600} color={THEME.amber} anchor="end">
          {zh ? "從程式碼和文件看出來的" : "from the code and the documents"}
          <tspan fillOpacity={untested}>{zh ? "，示範沒有測" : "; not tested in the demo"}</tspan>
        </T>
      </Appear>

      <Appear at={t.so + 0.8}>
        <T x={W} y={20} size={28} weight={700} color={THEME.amber} anchor="end">
          {zh ? "示範沒有測" : "not tested in the demo"}
        </T>
      </Appear>
      <Appear at={-1} until={t.one - 1.15}>
        {cards.map((_, i) => (
          <T key={i} x={(HALF + W) / 2} y={cy(i) + CH / 2} size={90} weight={700} color={THEME.amber} anchor="middle">
            ?
          </T>
        ))}
      </Appear>

      {cards.map((c, i) => (
        <g key={i}>
          <Box x={x} y={cy(i)} w={W - x} h={CH} color="rgba(148,163,184,0.4)" fill="none" />
          <Appear at={t.three + 0.3 + i * 0.35}>
            <T x={x + 44} y={cy(i) + 44} size={44} weight={700} color={THEME.textMuted} anchor="middle">
              {String(i + 1)}
            </T>
          </Appear>
          <Appear at={c.on}>
            <Box x={x} y={cy(i)} w={W - x} h={CH} color={THEME.amber} strokeWidth={3 + 4 * outside} />
            <T x={x + 44} y={cy(i) + 44} size={44} weight={700} color={THEME.amber} anchor="middle">
              {String(i + 1)}
            </T>
            <T x={x + 84} y={cy(i) + 46} size={36} weight={700}>
              {c.title}
            </T>
          </Appear>
          <Appear at={c.subAt}>
            <Lines x={x + 84} y={cy(i) + 136} lines={c.sub} size={29} color={THEME.textSecondary} anchor="start" />
          </Appear>
        </g>
      ))}

      <Appear at={-1} until={t.so}>
        {/* one image in DRAM, three moments */}
        {stage(0, zh ? "驗證" : "verify", t.verify)}
        {stage(1, zh ? "跳過去" : "jump", t.jump)}
        {stage(2, zh ? "執行中" : "running", t.jump + 0.6)}
        {dram(0, [], t.one)}
        <Appear at={t.verify + 1}>
          <Mark x={PX + 274} y={cy(0) + 84} ok scale={0.5} />
        </Appear>
        {dram(1, [], t.jump)}
        {dram(1, [5], t.before)}
        {dram(2, [], t.jump + 0.6)}
        {dram(2, [2, 5], t.during)}
        <Appear at={t.one}>
          <T x={PX + 18} y={cy(0) + 128} size={26} color={THEME.textSecondary}>
            {zh ? "DRAM 裡的映像檔" : "the image in DRAM"}
          </T>
        </Appear>
        <Appear at={t.never}>
          <polyline points={`${PX + 324},${cy(0) + 114} ${PX + 324},${cy(0) + 128} ${PX + 854},${cy(0) + 128} ${PX + 854},${cy(0) + 114}`} fill="none" stroke={THEME.amber} strokeWidth={3} />
          <T x={PX + 589} y={cy(0) + 154} size={28} weight={700} color={THEME.amber} anchor="middle">
            {zh ? "不再檢查" : "no more checks"}
          </T>
        </Appear>
        <Appear at={t.blind}>
          <T x={PX + 589} y={cy(0) + 192} size={26} weight={600} color={THEME.red} anchor="middle">
            {zh ? "改了也不知道" : "a change goes unnoticed"}
          </T>
        </Appear>

        {/* two versions, both signed */}
        {image(cy(1) + 18, zh ? "新版" : "new", t.two, false)}
        {image(cy(1) + 116, zh ? "舊版" : "old", t.two, true)}
        <Appear at={t.bug}>
          <T x={PX + (zh ? 96 : 84)} y={cy(1) + 158} size={24} weight={600} color={THEME.amber}>
            {zh ? "可能有漏洞" : "known bug"}
          </T>
        </Appear>
        {[18, 116].map((d) => (
          <Appear key={d} at={t.valid}>
            <SignaturePlate x={PX + 232} y={cy(1) + d + 16} w={200} h={52} label={zh ? "原廠簽章" : "signature"} size={24} />
            <Mark x={PX + 476} y={cy(1) + d + 42} ok scale={0.55} />
          </Appear>
        ))}
        <Appear at={t.holds}>
          <T x={PX + 560} y={cy(1) + 30} size={28} weight={700}>
            OTP
          </T>
          {(zh ? ["啟用位元", "公鑰雜湊"] : ["enable bit", "key hash"]).map((s, k) => (
            <g key={s}>
              <Box x={PX + 560} y={cy(1) + 54 + k * 50} w={340} h={44} color={THEME.cyan} fill="#0B1222" />
              <T x={PX + 578} y={cy(1) + 76 + k * 50} size={25}>
                {s}
              </T>
            </g>
          ))}
        </Appear>
        <Appear at={t.noVersion}>
          <Box x={PX + 560} y={cy(1) + 156} w={340} h={44} color={THEME.amber} fill="none" dashed strokeWidth={2.5} />
          <T x={PX + 578} y={cy(1) + 178} size={25} weight={700} color={THEME.amber}>
            {zh ? "版本號：沒有" : "version: none"}
          </T>
        </Appear>

        {/* a cable straight to the CPU */}
        <Appear at={t.third}>
          <Box x={PX + 640} y={cy(2) + 44} w={260} h={130} color={THEME.textPrimary} strokeWidth={3} />
          <T x={PX + 770} y={cy(2) + 109} size={34} weight={700} anchor="middle">
            CPU
          </T>
          <Arrow points={[[PX + 180, cy(2) + 150], [PX + 632, cy(2) + 150]]} color={THEME.amber} width={5} />
          <T x={PX + 300} y={cy(2) + 184} size={30} weight={700} color={THEME.amber} anchor="middle">
            JTAG
          </T>
        </Appear>
        <Appear at={t.auth}>
          <OpenLock x={PX + 430} y={cy(2) + 22} />
          <T x={PX + 468} y={cy(2) + 184} size={26} weight={600} color={THEME.amber} anchor="middle">
            {zh ? "沒有鎖" : "no lock"}
          </T>
        </Appear>
        <Appear at={t.anyone}>
          <Person x={PX + 90} y={cy(2) + 50} color={THEME.red} />
          <T x={PX + 770} y={cy(2) + 150} size={26} weight={700} color={THEME.red} anchor="middle">
            {zh ? "被控制" : "controlled"}
          </T>
        </Appear>
      </Appear>

      {/* the boundary */}
      {([[-1, t.one - 1.15], [t.so + 0.8, undefined]] as const).map(([from, to]) => (
      <Appear key={from} at={from} until={to}>
        <rect x={0} y={TOP} width={820} height={3 * CH + 28} rx={16} fill={THEME.emeraldBg} fillOpacity={0.5} stroke={THEME.emerald} strokeWidth={4 + 4 * inside} />
        <T x={0} y={20} size={34} weight={700} color={THEME.emerald}>
          {zh ? "防得住" : "Covered"}
        </T>
        {covered.map((c, i) => (
          <g key={i}>
            <Box x={32} y={cy(i) + 34} w={756} h={CH - 68} color={THEME.emerald} strokeWidth={2.5} />
            <T x={66} y={cy(i) + 82} size={34} weight={700}>
              {c.name}
            </T>
            <T x={66} y={cy(i) + 132} size={27} color={THEME.textSecondary}>
              {[zh ? "檢查之前改的：簽章對不上" : "before the check: signature fails", zh ? "公鑰的雜湊和 OTP 不同" : "key hash differs from the OTP", zh ? "第一項檢查就擋下" : "stopped at the first check"][i]}
            </T>
            <Mark x={738} y={cy(i) + CH / 2} ok scale={0.75} />
          </g>
        ))}
        <T x={HALF} y={20} size={34} weight={700} color={THEME.amber}>
          {to === undefined ? (zh ? "防不住" : "Not covered") : zh ? "防不住什麼？" : "What is not covered?"}
        </T>
      </Appear>
      ))}
      <Appear at={t.not}>
        <T x={HALF} y={753} size={26} weight={600} color={THEME.textSecondary}>
          {zh ? "這不是完整的清單" : "not a complete list"}
        </T>
      </Appear>
    </Stage>
  );
};
