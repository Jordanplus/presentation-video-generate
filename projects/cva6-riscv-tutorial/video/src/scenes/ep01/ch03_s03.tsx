import React from "react";
import { Appear, Arrow, Box, CodeCard, cueAt, Stage, T, useAppear, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

/* The six stages stand where they stand in the scene before, only lower. */
const PAD = 24;
const GAP = 59;
const BW = (W - 2 * PAD - 5 * GAP) / 6;
const x = (i: number) => PAD + i * (BW + GAP);
const bar = (i: number) => x(i) + BW + GAP / 2 - 8;

const CARD_Y = 356;
const CARD_W = 800;
const CODE = 24;
const lineY = (i: number) => CARD_Y + 64 + i * CODE * 1.55;
const RTL = [
  "always_ff @(posedge clk_i or negedge rst_ni) begin",
  "  if (~rst_ni) begin",
  "    issue_q <= '0;",
  "  end else begin",
  "    issue_q <= issue_n;",
  "  end",
  "end",
];

/* The circuit of the excerpt. */
const MID = 500;
const CLOUD_W = 206;
const LEFT = 850;
const FF = { x: 1258, w: 140, h: 190 };
const RIGHT = W - CLOUD_W;
const BRANCH_Y = 306;

const Cloud: React.FC<{ x: number; name: string }> = ({ x: cx, name }) => (
  <g>
    <path
      transform={`translate(${cx},${MID - 72})`}
      d="M46,128 C10,130 -6,96 14,76 C-4,46 24,18 54,28 C70,-6 118,-6 132,20 C164,4 198,28 188,62 C216,80 204,128 164,126 C146,146 112,146 100,132 C84,146 58,144 46,128 Z"
      fill={THEME.bgCardSolid}
      stroke={THEME.textSecondary}
      strokeWidth={3}
    />
    <T x={cx + CLOUD_W / 2 - 2} y={MID - 6} size={32} weight={700} anchor="middle">
      {name}
    </T>
  </g>
);

export const Ch03S03: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const flops = at("那排正反器", "the flip-flops between them");
  const rtl = at("畫面上這段 RTL", "This RTL sits");
  const edge = at("每個時脈上緣", "on every rising clock edge");
  const save = at("存進 issue_q", "into issue_q");
  const decoded = at("把這個週期解碼", "it saves the decoded");
  const next = at("下一個週期", "in the next cycle");
  const comb = at("組合邏輯算出", "combinational logic computes");
  const store = at("正反器把它存起來", "and flip-flops store it");
  const share = at("前兩級合在同一個 module", "The first two share one module");
  const modules: Array<{ from: number; to: number; name: string; line: number; t: number }> = [
    { from: 0, to: 1, name: "frontend", line: 709, t: at("frontend", "called frontend") },
    { from: 2, to: 2, name: "id_stage", line: 743, t: at("id_stage", "id_stage") },
    { from: 3, to: 3, name: "issue_stage", line: 884, t: at("issue_stage", "issue_stage") },
    { from: 4, to: 4, name: "ex_stage", line: 990, t: at("ex_stage", "ex_stage") },
    { from: 5, to: 5, name: "commit_stage", line: 1157, t: at("commit_stage", "commit_stage") },
  ];
  const lit = useAppear(flops);
  const picked = useAppear(rtl);
  // The stages have the canvas for themselves until the excerpt needs the lower part.
  const tall = 1 - picked;
  const FY = 130 * tall;
  const BY = FY + 62 + 30 * tall;
  const BH = 92 + 120 * tall;
  const FRAME_H = 262 + 190 * tall;
  const ff = FF.x + FF.w / 2;

  return (
    <Stage scene={scene}>
      <Box x={0} y={FY} w={W} h={FRAME_H} fill="rgba(6,10,20,0.6)" />
      <T x={PAD} y={FY + 30 + 8 * tall} size={24 + 6 * tall} color={THEME.textMuted} mono>
        core/cva6.sv
      </T>
      {["PC Gen", "Fetch", "Decode", "Issue", "Execute", "Commit"].map((name, i) => (
        <g key={name}>
          <Box x={x(i)} y={BY} w={BW} h={BH} color={THEME.borderGlow} />
          <T x={x(i) + 22} y={BY + BH / 2} size={24} color={THEME.textMuted} mono>
            {i + 1}
          </T>
          <T x={x(i) + BW / 2 + 12} y={BY + BH / 2} size={34 + 4 * tall} weight={700} anchor="middle">
            {name}
          </T>
          {i < 5 ? (
            <>
              <Arrow points={[[x(i) + BW + 4, BY + BH / 2], [x(i + 1) - 4, BY + BH / 2]]} />
              <rect x={bar(i)} y={BY + 6} width={12} height={BH - 12} rx={3} fill={THEME.cobalt} />
              <rect x={bar(i) - 4} y={BY + 2} width={20} height={BH - 4} rx={6} fill="none" stroke={THEME.textPrimary} strokeWidth={3} opacity={i === 2 ? lit : lit * (1 - picked)} />
            </>
          ) : null}
        </g>
      ))}
      {modules.map((m) => {
        const c = (x(m.from) + x(m.to) + BW) / 2;
        return (
          <React.Fragment key={m.name}>
            <Appear at={m.from === 0 ? share : m.t}>
              <polyline
                points={`${x(m.from) + 2},${BY + BH + 12} ${x(m.from) + 2},${BY + BH + 24} ${x(m.to) + BW - 2},${BY + BH + 24} ${x(m.to) + BW - 2},${BY + BH + 12}`}
                fill="none"
                stroke={THEME.textPrimary}
                strokeWidth={3}
              />
            </Appear>
            <Appear at={m.t}>
              <T x={c} y={BY + BH + 50 + 10 * tall} size={30} weight={700} mono anchor="middle">
                {m.name}
              </T>
              <T x={c} y={BY + BH + 84 + 18 * tall} size={22 + 4 * tall} color={THEME.textMuted} anchor="middle">
                {zh ? `第 ${m.line} 行` : `line ${m.line}`}
              </T>
            </Appear>
          </React.Fragment>
        );
      })}

      <Appear at={rtl + 0.35}>
        <Arrow points={[[bar(2) + 6, BY + BH + 4], [bar(2) + 6, BRANCH_Y], [CARD_W / 2, BRANCH_Y], [CARD_W / 2, CARD_Y - 4]]} color={THEME.cobalt} width={4} />
        <CodeCard x={0} y={CARD_Y} w={CARD_W} title="core/id_stage.sv:473-479" lines={RTL} size={CODE} />
      </Appear>
      {(
        [
          [edge, 0],
          [save, 4],
        ] as const
      ).map(([t, i]) => (
        <Appear key={i} at={t}>
          <rect x={8} y={lineY(i)} width={CARD_W - 16} height={CODE * 1.55} rx={6} fill={THEME.cobalt} fillOpacity={0.26} stroke={THEME.cobalt} strokeWidth={2} />
        </Appear>
      ))}

      <Appear at={edge}>
        <Arrow points={[[bar(2) + 6, BRANCH_Y], [ff, BRANCH_Y], [ff, MID - FF.h / 2 - 4]]} color={THEME.cobalt} width={4} />
        <Box x={FF.x} y={MID - FF.h / 2} w={FF.w} h={FF.h} color={THEME.cobalt} strokeWidth={4} />
        <T x={FF.x + 16} y={MID} size={30} weight={700} mono>
          D
        </T>
        <T x={FF.x + FF.w - 16} y={MID} size={30} weight={700} mono anchor="end">
          Q
        </T>
        <polyline points={`${ff - 18},${MID + FF.h / 2} ${ff},${MID + FF.h / 2 - 26} ${ff + 18},${MID + FF.h / 2}`} fill="none" stroke={THEME.cobalt} strokeWidth={4} />
        <line x1={ff} x2={ff} y1={MID + FF.h / 2} y2={MID + FF.h / 2 + 34} stroke={THEME.textMuted} strokeWidth={3} />
        {/* one clock period, its rising edge under the flip-flop */}
        <polyline points={`${ff - 110},${MID + 176} ${ff},${MID + 176} ${ff},${MID + 136} ${ff + 110},${MID + 136} ${ff + 110},${MID + 176}`} fill="none" stroke={THEME.textMuted} strokeWidth={3} />
        <polygon points={`${ff},${MID + 143} ${ff - 10},${MID + 163} ${ff + 10},${MID + 163}`} fill={THEME.textPrimary} />
        <T x={ff - 126} y={MID + 156} size={26} color={THEME.textMuted} mono anchor="end">
          clk_i
        </T>
      </Appear>
      <Appear at={decoded}>
        <Cloud x={LEFT} name="decode" />
        <Arrow points={[[LEFT + CLOUD_W + 2, MID], [FF.x - 4, MID]]} color={THEME.textPrimary} width={4} />
        <T x={(LEFT + CLOUD_W + FF.x) / 2} y={MID - 30} size={30} weight={700} mono anchor="middle">
          issue_n
        </T>
      </Appear>
      <Appear at={save}>
        <Arrow points={[[FF.x + FF.w + 4, MID], [RIGHT - 2, MID]]} color={THEME.textPrimary} width={4} />
        <T x={(FF.x + FF.w + RIGHT) / 2} y={MID - 30} size={30} weight={700} mono anchor="middle">
          issue_q
        </T>
      </Appear>
      <Appear at={next}>
        <Cloud x={RIGHT} name="issue" />
        <T x={RIGHT + CLOUD_W / 2} y={MID - 108} size={26} color={THEME.textSecondary} anchor="middle">
          {zh ? "下一個週期" : "next cycle"}
        </T>
      </Appear>
      <Appear at={decoded}>
        <T x={LEFT + CLOUD_W / 2} y={MID - 108} size={26} color={THEME.textSecondary} anchor="middle">
          {zh ? "這個週期" : "this cycle"}
        </T>
      </Appear>
      <Appear at={comb}>
        <T x={LEFT + CLOUD_W / 2} y={MID + 100} size={28} weight={700} anchor="middle">
          {zh ? "組合邏輯" : "combinational"}
        </T>
      </Appear>
      <Appear at={store}>
        <T x={ff} y={MID + 214} size={28} weight={700} anchor="middle">
          {zh ? "正反器：存起來" : "flip-flops: store it"}
        </T>
      </Appear>
    </Stage>
  );
};
