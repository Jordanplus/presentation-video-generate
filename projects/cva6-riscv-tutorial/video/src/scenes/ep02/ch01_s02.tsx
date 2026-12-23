import React from "react";
import { Appear, Arrow, Box, cueAt, INSN, InsnCell, Stage, T, useAppear } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { Mark } from "../ep01/ch04_s02";
import { Lines } from "../ep01/ch06_s01";

/* The six stages, as in episode 1. */
const BW = 252;
const PITCH = 311;
const SY = 8;
const SH = 100;
const x = (i: number) => i * PITCH;
const mid = (i: number) => x(i) + BW / 2;

const LSU = { x: 330, y: 214, w: 1190, h: 170 };
const CY = 446;
const CH = 284;
const CW = 884;
const card = (i: number) => i * (W2 + CW);
const W2 = 40;

export const Ch01S02: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const t = {
    extra: at("那 15 個週期花在哪裡", "where those 15 cycles go"),
    whereRun: at("ld 在處理器的哪裡執行", "where a load runs"),
    six: at("6 級 pipeline", "six-stage pipeline"),
    issue: at("指令依序發出", "Instructions issue in order"),
    commit: at("依序提交", "and commit in order"),
    official: at("結果正式生效", "the moment a result"),
    ld: at("ld 這條指令", "The load we care"),
    eight: at("從記憶體讀 8 個 byte", "reads 8 bytes from memory"),
    lsu: at("它由 load store unit", "it runs in the load-store unit"),
    addr: at("LSU 把位址算出來", "Once the LSU has the address"),
    two: at("還要回答兩個問題", "two questions to answer"),
    where: at("資料在哪裡", "Where is the data"),
    allowed: at("這支程式可不可以", "is this program allowed"),
    cache: at("這一集的前半", "The first half of this"),
    vm: at("後半回答第二個", "The second half answers"),
    perm: at("和權限檢查", "and permission checks"),
  };
  const lit = [0, 1, 2, 3, 4, 5].map((i) => useAppear(0.2 + i * 0.16));

  return (
    <Stage scene={scene}>
      {["PC Gen", "Fetch", "Decode", "Issue", "Execute", "Commit"].map((s, i) => (
        <g key={s}>
          <g opacity={0.35 + 0.65 * lit[i]}>
            <Box x={x(i)} y={SY} w={BW} h={SH} color={THEME.borderGlow} />
            <T x={mid(i)} y={SY + 24} size={24} color={THEME.textMuted} mono anchor="middle">{i + 1}</T>
            <T x={mid(i)} y={SY + 64} size={36} weight={700} anchor="middle">{s}</T>
          </g>
          {i < 5 ? (
            <g opacity={0.35 + 0.65 * lit[i + 1]}>
              <Arrow points={[[x(i) + BW + 4, SY + SH / 2], [x(i + 1) - 4, SY + SH / 2]]} />
              <rect x={x(i) + BW + 21} y={SY + 14} width={12} height={SH - 28} rx={3} fill={THEME.cobalt} />
            </g>
          ) : null}
        </g>
      ))}
      <Appear at={t.issue}>
        <T x={mid(3)} y={SY + SH + 30} size={28} weight={700} anchor="middle">{zh ? "依序發出" : "in order"}</T>
      </Appear>
      <Appear at={t.commit}>
        <T x={mid(5)} y={SY + SH + 30} size={28} weight={700} anchor="middle">{zh ? "依序提交" : "in order"}</T>
      </Appear>
      <Appear at={t.official}>
        <T x={mid(5)} y={SY + SH + 66} size={26} color={THEME.textSecondary} anchor="middle">{zh ? "結果正式生效" : "result is official"}</T>
      </Appear>

      {/* what the answer is for: the 15 extra cycles of the last scene */}
      <Appear at={t.extra} until={t.issue - 0.35}>
        <Box x={0} y={250} w={186} h={76} color={THEME.textPrimary} />
        <Lines x={93} y={288} lines={zh ? ["變慢的一圈"] : ["one slow", "iteration"]} size={zh ? 30 : 26} weight={700} />
        {Array.from({ length: 20 }, (_, i) => (
          <rect key={i} x={214 + i * 58} y={250} width={52} height={76} rx={6} fill={i < 5 ? THEME.cobalt : THEME.amber} fillOpacity={i < 5 ? 0.45 : 0.22} stroke={i < 5 ? THEME.cobalt : THEME.amber} strokeWidth={2.5} />
        ))}
        <T x={214 + 143} y={360} size={28} color={THEME.textSecondary} anchor="middle">{zh ? "正常一圈：5 週期" : "normal: 5 cycles"}</T>
        <T x={214 + 290 + 432} y={360} size={32} weight={700} color={THEME.amber} anchor="middle">{zh ? "多出的 15 個週期：花在哪裡？" : "15 extra cycles: where do they go?"}</T>
      </Appear>
      <Appear at={t.whereRun} until={t.issue - 0.35}>
        <T x={0} y={440} size={34} weight={700}>{zh ? "先看：ld 在這 6 級裡的哪裡執行？" : "First: where in these six stages does a load run?"}</T>
      </Appear>

      {[0, 1].map((side) => (
        <Appear key={side} at={side ? t.commit : t.issue} until={t.ld}>
          <T x={side * 984} y={290} size={32} weight={700}>{side ? (zh ? "提交的順序" : "commit order") : zh ? "發出的順序" : "issue order"}</T>
          {(["ld", "add", "addi", "bne"] as const).map((insn, i) => (
            <InsnCell key={insn} x={side * 984 + i * 206} y={330} w={186} h={96} insn={insn} size={38} />
          ))}
          <Arrow points={[[side * 984, 462], [side * 984 + 804, 462]]} width={4} />
          <T x={side * 984 + 402} y={496} size={26} color={THEME.textMuted} anchor="middle">{zh ? "時間" : "time"}</T>
        </Appear>
      ))}

      {/* the load, then the unit that runs it */}
      <Appear at={t.lsu}>
        <Box x={x(4)} y={SY} w={BW} h={SH} color={INSN.ld} fill="none" strokeWidth={5} />
        <Arrow points={[[mid(4), SY + SH + 6], [mid(4), LSU.y - 4]]} color={INSN.ld} width={4} />
        <Box x={LSU.x} y={LSU.y} w={LSU.w} h={LSU.h} color={INSN.ld} strokeWidth={3} />
        <T x={LSU.x + 34} y={LSU.y + 64} size={52} weight={700}>LSU</T>
        <T x={LSU.x + 34} y={LSU.y + 116} size={26} color={THEME.textSecondary}>{zh ? "load store unit" : "load-store unit"}</T>
      </Appear>
      <Appear at={t.ld + 0.35}>
        <InsnCell x={LSU.x + 270} y={LSU.y + 22} w={330} h={60} insn="ld" label="ld a5,0(a4)" size={34} />
      </Appear>
      <Appear at={t.eight}>
        <T x={LSU.x + 630} y={LSU.y + 52} size={30} weight={600}>{zh ? "從記憶體讀 8 byte，放進 a5" : "reads 8 bytes from memory into a5"}</T>
      </Appear>
      <Appear at={t.addr}>
        <T x={LSU.x + 270} y={LSU.y + 124} size={32} weight={700} color={INSN.ld}>
          {zh ? "位址 = " : "address = "}<tspan fontFamily={THEME.fontMono}>a4 + 0</tspan>
        </T>
      </Appear>

      {/* the two questions */}
      {[0, 1].map((i) => (
        <g key={i}>
          <Appear at={t.two + i * 0.3}>
            <Arrow points={[[card(i) + CW / 2 + (i ? -120 : 180), LSU.y + LSU.h + 6], [card(i) + CW / 2 + (i ? -120 : 180), CY - 4]]} color={INSN.ld} width={4} />
            <Box x={card(i)} y={CY} w={CW} h={CH} color={THEME.borderGlow} />
            <circle cx={card(i) + 48} cy={CY + 48} r={26} fill="none" stroke={THEME.textPrimary} strokeWidth={3} />
            <T x={card(i) + 48} y={CY + 48} size={32} weight={700} anchor="middle">{String(i + 1)}</T>
          </Appear>
          <Appear at={i ? t.allowed : t.where}>
            <T x={card(i) + 96} y={CY + 48} size={42} weight={700}>
              {i ? (zh ? "這支程式可以讀嗎？" : "Is the read allowed?") : zh ? "資料在哪裡？" : "Where is the data?"}
            </T>
          </Appear>
          <Appear at={i ? t.vm : t.cache}>
            <T x={card(i) + CW - 28} y={CY + 48} size={26} weight={600} color={THEME.textMuted} anchor="end">
              {i ? (zh ? "第 4–7 章" : "chapters 4–7") : zh ? "第 2、3 章" : "chapters 2–3"}
            </T>
          </Appear>
        </g>
      ))}

      <Appear at={t.cache}>
        <Box x={40} y={CY + 104} w={340} h={150} color={INSN.ld} strokeWidth={4} />
        <T x={210} y={CY + 134} size={32} weight={700} anchor="middle">cache</T>
        {[0, 1, 2].map((r) => (
          <rect key={r} x={76} y={CY + 162 + r * 27} width={268} height={20} rx={4} fill={r === 1 ? INSN.ld : THEME.textMuted} fillOpacity={r === 1 ? 0.7 : 0.2} />
        ))}
        <Arrow points={[[540, CY + 179], [386, CY + 179]]} width={4} />
        <Box x={546} y={CY + 104} w={298} h={150} color={THEME.textMuted} />
        <T x={695} y={CY + 179} size={32} weight={700} color={THEME.textSecondary} anchor="middle">{zh ? "記憶體" : "Memory"}</T>
      </Appear>
      <Appear at={t.vm}>
        <Box x={card(1) + 40} y={CY + 104} w={440} h={150} color={THEME.textPrimary} strokeWidth={3} />
        <T x={card(1) + 260} y={CY + 134} size={32} weight={700} anchor="middle">{zh ? "虛擬記憶體" : "Virtual memory"}</T>
        <T x={card(1) + 124} y={CY + 206} size={26} color={THEME.textSecondary} anchor="middle">{zh ? "虛擬位址" : "virtual"}</T>
        <Arrow points={[[card(1) + 204, CY + 206], [card(1) + 316, CY + 206]]} width={4} />
        <T x={card(1) + 396} y={CY + 206} size={26} color={THEME.textSecondary} anchor="middle">{zh ? "實體位址" : "physical"}</T>
      </Appear>
      <Appear at={t.perm}>
        <Box x={card(1) + 516} y={CY + 104} w={328} h={150} color={THEME.textPrimary} strokeWidth={3} />
        <T x={card(1) + 680} y={CY + 134} size={32} weight={700} anchor="middle">{zh ? "權限檢查" : "Permissions"}</T>
        <Mark x={card(1) + 620} y={CY + 206} ok scale={0.8} />
        <Mark x={card(1) + 740} y={CY + 206} ok={false} scale={0.8} />
      </Appear>
    </Stage>
  );
};
