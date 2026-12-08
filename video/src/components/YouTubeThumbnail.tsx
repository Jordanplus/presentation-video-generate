import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { THEME } from "../theme";

export type ThumbnailVariant = 1 | 2 | 3 | 4;
export type ThumbnailLang = "zh" | "en";

export interface YouTubeThumbnailProps extends Record<string, unknown> {
  variant?: ThumbnailVariant;
  lang?: ThumbnailLang;
}

const FONT_STACK =
  '"Noto Sans TC", "Microsoft JhengHei", "Segoe UI", system-ui, sans-serif';

const BG_BY_VARIANT: Record<ThumbnailVariant, string> = {
  1: "assets/thumbnails/thumb_bg_v1.png",
  2: "assets/thumbnails/thumb_bg_v2.png",
  3: "assets/thumbnails/thumb_bg_v3.png",
  4: "assets/thumbnails/thumb_bg_v3.png",
};

const COPY = {
  zh: {
    seriesRight: "SoC 深度技術解析",
    badge: "AI × Pre-Silicon",
    line1: "晶片還沒做出來，",
    line2Prefix: "AI",
    line2Rest: " 如何先跑系統",
    line3: "改寫晶片設計？",
    pill: "矽前平台 × AI 革命",
    swNode: "軟體 / OS",
    aiNodeTop: "AI 矽前",
    aiNodeBottom: "引擎",
    hwNode: "RTL / DV",
    stage2Title: "Pre-RTL 排雷 & 安全啟動",
    stage3Sub: "規格萃取 · 波形零違規",
  },
  en: {
    seriesRight: "SoC Deep Dive",
    badge: "AI × Pre-Silicon",
    line1: "Before Silicon Exists,",
    line2Prefix: "How AI",
    line2Rest: " Boots OS",
    line3: "& Rewrites Chips?",
    pill: "Pre-Silicon × AI Shift",
    swNode: "SW / OS",
    aiNodeTop: "AI Engine",
    aiNodeBottom: "Pre-Si",
    hwNode: "RTL / DV",
    stage2Title: "Pre-RTL & Secure Boot",
    stage3Sub: "Spec Rules · Zero Bug",
  },
} as const;

const SOLID_TEXT_SHADOW =
  "0 6px 18px rgba(2, 6, 23, 0.96), 0 2px 5px rgba(2, 6, 23, 0.98)";

const GOLD_GRADIENT_STYLE: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(180deg, #FEF08A 0%, #FBBF24 48%, #F59E0B 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  WebkitTextFillColor: "transparent",
  color: "transparent",
  filter:
    "drop-shadow(0 6px 16px rgba(2, 6, 23, 0.96)) drop-shadow(0 2px 3px rgba(2, 6, 23, 1))",
};

const ChipPill: React.FC<{
  label: string;
  bg: string;
  border: string;
  glow: string;
  compact?: boolean;
}> = ({ label, bg, border, glow, compact = false }) => (
  <div
    style={{
      flex: 1,
      textAlign: "center",
      padding: compact ? "4px 6px" : "9px 10px",
      borderRadius: compact ? 6 : 9,
      background: bg,
      border: `1.5px solid ${border}`,
      boxShadow: `0 0 14px ${glow}, inset 0 1px 0 rgba(255,255,255,0.22)`,
      color: "#FFFFFF",
      fontFamily: THEME.fontMono,
      fontSize: compact ? 13 : 20,
      fontWeight: 800,
      letterSpacing: "0.04em",
    }}
  >
    {label}
  </div>
);

const VariantOneOverlay: React.FC<{ lang: ThumbnailLang }> = ({ lang }) => {
  const c = COPY[lang];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Top-right floating terminal UI */}
      <div
        style={{
          position: "absolute",
          left: 772,
          top: 86,
          width: 348,
          borderRadius: 14,
          backgroundColor: "rgba(9, 15, 30, 0.94)",
          border: "1.5px solid rgba(34, 211, 238, 0.55)",
          boxShadow:
            "0 0 32px rgba(34, 211, 238, 0.25), 0 16px 32px rgba(2, 6, 23, 0.78)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 14px",
            backgroundColor: "rgba(15, 23, 42, 0.98)",
            borderBottom: "1px solid rgba(56, 189, 248, 0.22)",
          }}
        >
          <div style={{ display: "flex", gap: 6 }}>
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                backgroundColor: "#EF4444",
              }}
            />
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                backgroundColor: "#F59E0B",
              }}
            />
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                backgroundColor: "#10B981",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontFamily: THEME.fontMono,
              fontSize: 12,
              fontWeight: 700,
              color: "#34D399",
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                backgroundColor: "#10B981",
                boxShadow: "0 0 8px #10B981",
              }}
            />
            OS BOOTED
          </div>
        </div>
        <div
          style={{
            padding: "11px 16px 13px",
            fontFamily: THEME.fontMono,
            fontSize: 16,
            lineHeight: 1.5,
            color: "#E2E8F0",
          }}
        >
          <div>
            <span style={{ color: "#64748B", marginRight: 10 }}>1</span>
            <span style={{ color: "#22D3EE", fontWeight: 700 }}>
              ai_vp_boot
            </span>
            <span>();</span>
          </div>
          <div>
            <span style={{ color: "#64748B", marginRight: 10 }}>2</span>
            <span style={{ color: "#FBBF24", fontWeight: 700 }}>
              os_init_soc
            </span>
            <span>();</span>
          </div>
          <div>
            <span style={{ color: "#64748B", marginRight: 10 }}>3</span>
            <span style={{ color: "#34D399", fontWeight: 700 }}>
              dv_check_pass
            </span>
            <span>();</span>
          </div>
        </div>
      </div>

      {/* Connecting glowing arcs and upward arrow */}
      <svg
        width={620}
        height={265}
        viewBox="0 0 620 265"
        style={{ position: "absolute", left: 640, top: 215 }}
      >
        <defs>
          <linearGradient id="upArrowGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        {/* Left-to-right subtle curve connecting satellite nodes */}
        <path
          d="M 105 112 Q 305 64 505 112"
          fill="none"
          stroke="rgba(34, 211, 238, 0.45)"
          strokeWidth={2.5}
          strokeDasharray="6 6"
        />
        {/* Vertical link from central node to terminal */}
        <line
          x1={305}
          y1={56}
          x2={305}
          y2={12}
          stroke="rgba(34, 211, 238, 0.7)"
          strokeWidth={2.5}
        />
        {/* Upward glowing arrow from Virtual Platform pedestal to AI Engine */}
        <path
          d="M 305 224 L 305 170"
          stroke="url(#upArrowGrad)"
          strokeWidth={8}
          strokeLinecap="round"
        />
        <polygon points="305,154 291,176 319,176" fill="#22D3EE" />
      </svg>

      {/* Left satellite node: SW / OS */}
      <div
        style={{
          position: "absolute",
          left: 678,
          top: 274,
          width: 112,
          height: 112,
          borderRadius: "50%",
          backgroundColor: "rgba(15, 23, 42, 0.92)",
          border: "2px solid rgba(148, 163, 184, 0.55)",
          boxShadow: "0 10px 24px rgba(2, 6, 23, 0.75)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 34,
            height: 24,
            borderRadius: 5,
            border: "2px solid #94A3B8",
            marginBottom: 7,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: THEME.fontMono,
            fontSize: 11,
            fontWeight: 700,
            color: "#CBD5E1",
          }}
        >
          &lt;/&gt;
        </div>
        <span
          style={{
            fontFamily: FONT_STACK,
            fontSize: 15,
            fontWeight: 800,
            color: "#E2E8F0",
          }}
        >
          {c.swNode}
        </span>
      </div>

      {/* Center hero node: AI Pre-Silicon Engine */}
      <div
        style={{
          position: "absolute",
          left: 881,
          top: 256,
          width: 128,
          height: 128,
          borderRadius: "50%",
          backgroundColor: "rgba(10, 20, 42, 0.96)",
          border: "3px solid #FBBF24",
          boxShadow:
            "0 0 34px rgba(251, 191, 36, 0.55), 0 0 18px rgba(34, 211, 238, 0.35)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <span
          style={{
            fontFamily: FONT_STACK,
            fontSize: 22,
            fontWeight: 900,
            fontVariationSettings: '"wght" 900',
            color: "#FDE047",
            lineHeight: 1.15,
          }}
        >
          {c.aiNodeTop}
        </span>
        <span
          style={{
            fontFamily: FONT_STACK,
            fontSize: 16,
            fontWeight: 800,
            color: "#22D3EE",
            marginTop: 2,
          }}
        >
          {c.aiNodeBottom}
        </span>
      </div>

      {/* Right satellite node: RTL / DV */}
      <div
        style={{
          position: "absolute",
          left: 1096,
          top: 274,
          width: 112,
          height: 112,
          borderRadius: "50%",
          backgroundColor: "rgba(15, 23, 42, 0.92)",
          border: "2px solid rgba(34, 211, 238, 0.5)",
          boxShadow: "0 10px 24px rgba(2, 6, 23, 0.75)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 34,
            height: 24,
            borderRadius: 5,
            border: "2px solid #22D3EE",
            marginBottom: 7,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: THEME.fontMono,
            fontSize: 11,
            fontWeight: 700,
            color: "#22D3EE",
          }}
        >
          RTL
        </div>
        <span
          style={{
            fontFamily: FONT_STACK,
            fontSize: 15,
            fontWeight: 800,
            color: "#E2E8F0",
          }}
        >
          {c.hwNode}
        </span>
      </div>

      {/* Frosted glass pedestal overlay: Virtual Platform + 4 modules */}
      <div
        style={{
          position: "absolute",
          left: 718,
          top: 448,
          width: 446,
          padding: "12px 18px 16px",
          borderRadius: 14,
          backgroundColor: "rgba(8, 20, 40, 0.86)",
          border: "1.5px solid rgba(34, 211, 238, 0.65)",
          boxShadow:
            "0 0 28px rgba(34, 211, 238, 0.25), 0 0 18px rgba(245, 158, 11, 0.22)",
        }}
      >
        <div
          style={{
            textAlign: "center",
            fontFamily: THEME.fontSans,
            fontSize: 21,
            fontWeight: 800,
            color: "#E0F2FE",
            letterSpacing: "0.06em",
            marginBottom: 10,
            textShadow: "0 2px 8px rgba(34, 211, 238, 0.45)",
          }}
        >
          Virtual Platform
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <ChipPill
            label="CPU"
            bg="linear-gradient(180deg, rgba(14, 165, 233, 0.85), rgba(3, 105, 161, 0.92))"
            border="#38BDF8"
            glow="rgba(56, 189, 248, 0.45)"
          />
          <ChipPill
            label="GPU"
            bg="linear-gradient(180deg, rgba(139, 92, 246, 0.85), rgba(91, 33, 182, 0.92))"
            border="#A78BFA"
            glow="rgba(167, 139, 250, 0.45)"
          />
          <ChipPill
            label="NPU"
            bg="linear-gradient(180deg, rgba(16, 185, 129, 0.85), rgba(4, 120, 87, 0.92))"
            border="#34D399"
            glow="rgba(52, 211, 153, 0.45)"
          />
          <ChipPill
            label="I/O"
            bg="linear-gradient(180deg, rgba(71, 85, 105, 0.88), rgba(30, 41, 59, 0.95))"
            border="#94A3B8"
            glow="rgba(148, 163, 184, 0.25)"
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const VariantTwoOverlay: React.FC<{ lang: ThumbnailLang }> = ({ lang }) => {
  const isZh = lang === "zh";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Clean SVG HUD leader lines pointing to crystal chip */}
      <svg
        width={1280}
        height={720}
        viewBox="0 0 1280 720"
        style={{ position: "absolute", inset: 0 }}
      >
        {/* Top-left HUD line */}
        <polyline
          points="775,168 815,205 848,205"
          fill="none"
          stroke="#22D3EE"
          strokeWidth={2}
          strokeOpacity={0.85}
        />
        <circle cx={848} cy={205} r={5} fill="#22D3EE" />

        {/* Top-right HUD line */}
        <polyline
          points="1095,180 1058,218 1025,218"
          fill="none"
          stroke="#34D399"
          strokeWidth={2}
          strokeOpacity={0.85}
        />
        <circle cx={1025} cy={218} r={5} fill="#34D399" />

        {/* Bottom-left HUD line */}
        <polyline
          points="795,534 832,496 862,496"
          fill="none"
          stroke="#F59E0B"
          strokeWidth={2}
          strokeOpacity={0.9}
        />
        <circle cx={862} cy={496} r={5} fill="#FBBF24" />
      </svg>

      {/* HUD 1: Virtual Platform (upper-left of crystal) */}
      <div
        style={{
          position: "absolute",
          left: 644,
          top: 112,
          padding: "10px 18px",
          borderRadius: 10,
          backgroundColor: "rgba(8, 22, 42, 0.92)",
          border: "1.5px solid rgba(34, 211, 238, 0.72)",
          boxShadow: "0 0 22px rgba(34, 211, 238, 0.28)",
        }}
      >
        <div
          style={{
            fontFamily: THEME.fontMono,
            fontSize: 11,
            fontWeight: 700,
            color: "#38BDF8",
            letterSpacing: "0.08em",
            marginBottom: 2,
          }}
        >
          PRE-SILICON TWIN
        </div>
        <div
          style={{
            fontFamily: THEME.fontSans,
            fontSize: 19,
            fontWeight: 800,
            color: "#F8FAFC",
          }}
        >
          Virtual Platform
        </div>
      </div>

      {/* HUD 2: OS BOOTED mini telemetry (upper-right of crystal) */}
      <div
        style={{
          position: "absolute",
          left: 1038,
          top: 96,
          width: 200,
          padding: "10px 14px",
          borderRadius: 10,
          backgroundColor: "rgba(9, 17, 34, 0.93)",
          border: "1.5px solid rgba(52, 211, 153, 0.65)",
          boxShadow: "0 0 22px rgba(16, 185, 129, 0.25)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            fontFamily: THEME.fontMono,
            fontSize: 13,
            fontWeight: 800,
            color: "#34D399",
            marginBottom: 7,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: "#10B981",
              boxShadow: "0 0 8px #10B981",
            }}
          />
          OS BOOTED
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: 4,
            height: 18,
          }}
        >
          {[10, 16, 8, 18, 13, 17, 11, 15, 9, 14, 18, 12].map((h, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: h,
                borderRadius: 2,
                background: i % 3 === 0 ? "#FBBF24" : "#22D3EE",
              }}
            />
          ))}
        </div>
      </div>

      {/* HUD 3: AI Spec -> RTL / DV (lower-left of crystal, away from timestamp) */}
      <div
        style={{
          position: "absolute",
          left: 636,
          top: 534,
          padding: "10px 18px",
          borderRadius: 10,
          backgroundColor: "rgba(22, 16, 10, 0.93)",
          border: "1.5px solid rgba(251, 191, 36, 0.78)",
          boxShadow: "0 0 24px rgba(245, 158, 11, 0.3)",
        }}
      >
        <div
          style={{
            fontFamily: THEME.fontMono,
            fontSize: 11,
            fontWeight: 700,
            color: "#FBBF24",
            letterSpacing: "0.08em",
            marginBottom: 2,
          }}
        >
          {isZh ? "確定式前端設計" : "DETERMINISTIC FLOW"}
        </div>
        <div
          style={{
            fontFamily: THEME.fontSans,
            fontSize: 19,
            fontWeight: 800,
            color: "#FEF3C7",
          }}
        >
          AI Spec → RTL / DV
        </div>
      </div>
    </AbsoluteFill>
  );
};

const VariantThreeOverlay: React.FC<{ lang: ThumbnailLang }> = ({ lang }) => {
  const c = COPY[lang];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Connector lines linking left stack cards directly into the 3D light-bridge */}
      <svg
        width={1280}
        height={720}
        viewBox="0 0 1280 720"
        style={{ position: "absolute", inset: 0 }}
      >
        {/* Tier 03 -> neural sphere */}
        <line
          x1={912}
          y1={166}
          x2={954}
          y2={166}
          stroke="#FBBF24"
          strokeWidth={2.5}
        />
        <circle cx={954} cy={166} r={5} fill="#FDE047" />

        {/* Tier 02 -> cyan holographic layers */}
        <line
          x1={912}
          y1={356}
          x2={946}
          y2={356}
          stroke="#22D3EE"
          strokeWidth={2.5}
        />
        <circle cx={946} cy={356} r={5} fill="#22D3EE" />

        {/* Tier 01 -> amber-gold chip base */}
        <line
          x1={912}
          y1={554}
          x2={946}
          y2={554}
          stroke="#F59E0B"
          strokeWidth={2.5}
        />
        <circle cx={946} cy={554} r={5} fill="#FBBF24" />
      </svg>

      {/* Tier 03: AI Spec -> RTL / DV */}
      <div
        style={{
          position: "absolute",
          left: 632,
          top: 112,
          width: 280,
          boxSizing: "border-box",
          padding: "12px 16px",
          borderRadius: 12,
          backgroundColor: "rgba(18, 16, 20, 0.94)",
          border: "1.5px solid rgba(251, 191, 36, 0.78)",
          boxShadow:
            "0 0 24px rgba(245, 158, 11, 0.28), 0 10px 24px rgba(0,0,0,0.65)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 6,
          }}
        >
          <span
            style={{
              fontFamily: THEME.fontMono,
              fontSize: 12,
              fontWeight: 800,
              color: "#090D16",
              backgroundColor: "#FBBF24",
              padding: "2px 8px",
              borderRadius: 5,
            }}
          >
            03
          </span>
          <svg width={108} height={18} viewBox="0 0 108 18">
            <polyline
              points="0,14 14,14 14,3 34,3 34,14 52,14 52,3 76,3 76,14 108,14"
              fill="none"
              stroke="#22D3EE"
              strokeWidth={2}
            />
          </svg>
        </div>
        <div
          style={{
            fontFamily: THEME.fontSans,
            fontSize: 19,
            fontWeight: 900,
            color: "#FEF3C7",
          }}
        >
          AI Spec → RTL / DV
        </div>
        <div
          style={{
            fontFamily: FONT_STACK,
            fontSize: 13,
            fontWeight: 700,
            color: "#CBD5E1",
            marginTop: 2,
          }}
        >
          {c.stage3Sub}
        </div>
      </div>

      {/* Tier 02: Pre-RTL & Secure Boot */}
      <div
        style={{
          position: "absolute",
          left: 632,
          top: 302,
          width: 280,
          boxSizing: "border-box",
          padding: "12px 16px",
          borderRadius: 12,
          backgroundColor: "rgba(9, 20, 38, 0.94)",
          border: "1.5px solid rgba(34, 211, 238, 0.72)",
          boxShadow:
            "0 0 24px rgba(34, 211, 238, 0.25), 0 10px 24px rgba(0,0,0,0.65)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 6,
          }}
        >
          <span
            style={{
              fontFamily: THEME.fontMono,
              fontSize: 12,
              fontWeight: 800,
              color: "#090D16",
              backgroundColor: "#22D3EE",
              padding: "2px 8px",
              borderRadius: 5,
            }}
          >
            02
          </span>
          <span
            style={{
              fontFamily: THEME.fontMono,
              fontSize: 12,
              fontWeight: 800,
              color: "#34D399",
              backgroundColor: "rgba(16, 185, 129, 0.16)",
              border: "1px solid rgba(52, 211, 153, 0.55)",
              padding: "2px 9px",
              borderRadius: 999,
            }}
          >
            PASS ✓
          </span>
        </div>
        <div
          style={{
            fontFamily: FONT_STACK,
            fontSize: 17,
            fontWeight: 900,
            color: "#F8FAFC",
          }}
        >
          {c.stage2Title}
        </div>
        <div
          style={{
            fontFamily: THEME.fontMono,
            fontSize: 12,
            fontWeight: 700,
            color: "#94A3B8",
            marginTop: 3,
          }}
        >
          Boot ROM · Lint · AXI4
        </div>
      </div>

      {/* Tier 01: Virtual Platform */}
      <div
        style={{
          position: "absolute",
          left: 632,
          top: 492,
          width: 280,
          boxSizing: "border-box",
          padding: "12px 16px",
          borderRadius: 12,
          backgroundColor: "rgba(11, 19, 36, 0.94)",
          border: "1.5px solid rgba(245, 158, 11, 0.65)",
          boxShadow:
            "0 0 22px rgba(245, 158, 11, 0.22), 0 10px 24px rgba(0,0,0,0.65)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <span
            style={{
              fontFamily: THEME.fontMono,
              fontSize: 12,
              fontWeight: 800,
              color: "#090D16",
              backgroundColor: "#F59E0B",
              padding: "2px 8px",
              borderRadius: 5,
            }}
          >
            01
          </span>
          <span
            style={{
              fontFamily: THEME.fontSans,
              fontSize: 16,
              fontWeight: 800,
              color: "#E0F2FE",
            }}
          >
            Virtual Platform
          </span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <ChipPill
            compact
            label="CPU"
            bg="rgba(14, 165, 233, 0.85)"
            border="#38BDF8"
            glow="rgba(56, 189, 248, 0.3)"
          />
          <ChipPill
            compact
            label="GPU"
            bg="rgba(139, 92, 246, 0.85)"
            border="#A78BFA"
            glow="rgba(167, 139, 250, 0.3)"
          />
          <ChipPill
            compact
            label="NPU"
            bg="rgba(16, 185, 129, 0.85)"
            border="#34D399"
            glow="rgba(52, 211, 153, 0.3)"
          />
          <ChipPill
            compact
            label="I/O"
            bg="rgba(71, 85, 105, 0.9)"
            border="#94A3B8"
            glow="rgba(148, 163, 184, 0.2)"
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const VariantFourOverlay: React.FC<{ lang: ThumbnailLang }> = ({ lang }) => {
  const c = COPY[lang];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Connecting SVG arcs, upward arrow, and neural sphere leader line */}
      <svg
        width={1280}
        height={720}
        viewBox="0 0 1280 720"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <linearGradient id="v4UpArrowGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>

        {/* Terminal leader line into V3 upper-right neural sphere */}
        <polyline
          points="908,154 944,154 960,164"
          fill="none"
          stroke="#22D3EE"
          strokeWidth={2.2}
          strokeOpacity={0.9}
        />
        <circle cx={960} cy={164} r={5} fill="#FDE047" />

        {/* Dashed arc linking SW/OS -> AI Engine -> RTL/DV */}
        <path
          d="M 723 357 Q 985 304 1177 357"
          fill="none"
          stroke="rgba(34, 211, 238, 0.55)"
          strokeWidth={2.5}
          strokeDasharray="6 6"
        />

        {/* Vertical beam link up from AI Engine toward neural sphere */}
        <line
          x1={985}
          y1={286}
          x2={985}
          y2={236}
          stroke="rgba(34, 211, 238, 0.78)"
          strokeWidth={2.5}
        />

        {/* Upward glowing arrow from Virtual Platform into AI Engine */}
        <path
          d="M 985 466 L 985 422"
          stroke="url(#v4UpArrowGrad)"
          strokeWidth={7.5}
          strokeLinecap="round"
        />
        <polygon points="985,406 972,427 998,427" fill="#22D3EE" />
      </svg>

      {/* OS BOOTED code terminal tucked cleanly left of the AI neural sphere */}
      <div
        style={{
          position: "absolute",
          left: 626,
          top: 92,
          width: 282,
          boxSizing: "border-box",
          borderRadius: 13,
          backgroundColor: "rgba(9, 15, 30, 0.93)",
          border: "1.5px solid rgba(34, 211, 238, 0.58)",
          boxShadow:
            "0 0 28px rgba(34, 211, 238, 0.25), 0 14px 30px rgba(2, 6, 23, 0.78)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "7px 13px",
            backgroundColor: "rgba(15, 23, 42, 0.98)",
            borderBottom: "1px solid rgba(56, 189, 248, 0.24)",
          }}
        >
          <div style={{ display: "flex", gap: 6 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: "#EF4444",
              }}
            />
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: "#F59E0B",
              }}
            />
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: "#10B981",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontFamily: THEME.fontMono,
              fontSize: 11,
              fontWeight: 700,
              color: "#34D399",
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                backgroundColor: "#10B981",
                boxShadow: "0 0 8px #10B981",
              }}
            />
            OS BOOTED
          </div>
        </div>
        <div
          style={{
            padding: "10px 14px 12px",
            fontFamily: THEME.fontMono,
            fontSize: 15,
            lineHeight: 1.48,
            color: "#E2E8F0",
          }}
        >
          <div>
            <span style={{ color: "#64748B", marginRight: 9 }}>1</span>
            <span style={{ color: "#22D3EE", fontWeight: 700 }}>
              ai_vp_boot
            </span>
            <span>();</span>
          </div>
          <div>
            <span style={{ color: "#64748B", marginRight: 9 }}>2</span>
            <span style={{ color: "#FBBF24", fontWeight: 700 }}>
              os_init_soc
            </span>
            <span>();</span>
          </div>
          <div>
            <span style={{ color: "#64748B", marginRight: 9 }}>3</span>
            <span style={{ color: "#34D399", fontWeight: 700 }}>
              dv_check_pass
            </span>
            <span>();</span>
          </div>
        </div>
      </div>

      {/* Left satellite node: SW / OS */}
      <div
        style={{
          position: "absolute",
          left: 670,
          top: 304,
          width: 106,
          height: 106,
          boxSizing: "border-box",
          borderRadius: "50%",
          backgroundColor: "rgba(12, 20, 38, 0.92)",
          border: "2px solid rgba(148, 163, 184, 0.58)",
          boxShadow: "0 10px 24px rgba(2, 6, 23, 0.78)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 32,
            height: 22,
            borderRadius: 5,
            border: "2px solid #94A3B8",
            marginBottom: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: THEME.fontMono,
            fontSize: 10,
            fontWeight: 700,
            color: "#CBD5E1",
          }}
        >
          &lt;/&gt;
        </div>
        <span
          style={{
            fontFamily: FONT_STACK,
            fontSize: 14,
            fontWeight: 800,
            color: "#E2E8F0",
          }}
        >
          {c.swNode}
        </span>
      </div>

      {/* Center hero node aligned to V3 vertical holographic beam */}
      <div
        style={{
          position: "absolute",
          left: 926,
          top: 286,
          width: 118,
          height: 118,
          boxSizing: "border-box",
          borderRadius: "50%",
          backgroundColor: "rgba(8, 18, 38, 0.90)",
          border: "3px solid #FBBF24",
          boxShadow:
            "0 0 32px rgba(251, 191, 36, 0.58), 0 0 18px rgba(34, 211, 238, 0.42)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <span
          style={{
            fontFamily: FONT_STACK,
            fontSize: lang === "zh" ? 21 : 19,
            fontWeight: 900,
            fontVariationSettings: '"wght" 900',
            color: "#FDE047",
            lineHeight: 1.15,
          }}
        >
          {c.aiNodeTop}
        </span>
        <span
          style={{
            fontFamily: FONT_STACK,
            fontSize: 15,
            fontWeight: 800,
            color: "#22D3EE",
            marginTop: 2,
          }}
        >
          {c.aiNodeBottom}
        </span>
      </div>

      {/* Right satellite node: RTL / DV */}
      <div
        style={{
          position: "absolute",
          left: 1124,
          top: 304,
          width: 106,
          height: 106,
          boxSizing: "border-box",
          borderRadius: "50%",
          backgroundColor: "rgba(12, 20, 38, 0.92)",
          border: "2px solid rgba(34, 211, 238, 0.55)",
          boxShadow: "0 10px 24px rgba(2, 6, 23, 0.78)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 32,
            height: 22,
            borderRadius: 5,
            border: "2px solid #22D3EE",
            marginBottom: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: THEME.fontMono,
            fontSize: 10,
            fontWeight: 700,
            color: "#22D3EE",
          }}
        >
          RTL
        </div>
        <span
          style={{
            fontFamily: FONT_STACK,
            fontSize: 14,
            fontWeight: 800,
            color: "#E2E8F0",
          }}
        >
          {c.hwNode}
        </span>
      </div>

      {/* Virtual Platform 4-module bar aligned over V3 amber-gold silicon pedestal */}
      <div
        style={{
          position: "absolute",
          left: 716,
          top: 470,
          width: 440,
          boxSizing: "border-box",
          padding: "12px 18px 15px",
          borderRadius: 14,
          backgroundColor: "rgba(8, 18, 36, 0.88)",
          border: "1.5px solid rgba(251, 191, 36, 0.65)",
          boxShadow:
            "0 0 28px rgba(34, 211, 238, 0.24), 0 0 18px rgba(245, 158, 11, 0.26)",
        }}
      >
        <div
          style={{
            textAlign: "center",
            fontFamily: THEME.fontSans,
            fontSize: 21,
            fontWeight: 800,
            color: "#E0F2FE",
            letterSpacing: "0.06em",
            marginBottom: 10,
            textShadow: "0 2px 8px rgba(34, 211, 238, 0.45)",
          }}
        >
          Virtual Platform
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <ChipPill
            label="CPU"
            bg="linear-gradient(180deg, rgba(14, 165, 233, 0.85), rgba(3, 105, 161, 0.92))"
            border="#38BDF8"
            glow="rgba(56, 189, 248, 0.45)"
          />
          <ChipPill
            label="GPU"
            bg="linear-gradient(180deg, rgba(139, 92, 246, 0.85), rgba(91, 33, 182, 0.92))"
            border="#A78BFA"
            glow="rgba(167, 139, 250, 0.45)"
          />
          <ChipPill
            label="NPU"
            bg="linear-gradient(180deg, rgba(16, 185, 129, 0.85), rgba(4, 120, 87, 0.92))"
            border="#34D399"
            glow="rgba(52, 211, 153, 0.45)"
          />
          <ChipPill
            label="I/O"
            bg="linear-gradient(180deg, rgba(71, 85, 105, 0.88), rgba(30, 41, 59, 0.95))"
            border="#94A3B8"
            glow="rgba(148, 163, 184, 0.25)"
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const YouTubeThumbnail: React.FC<YouTubeThumbnailProps> = ({
  variant = 1,
  lang = "zh",
}) => {
  const c = COPY[lang];
  const isZh = lang === "zh";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#060A15",
        fontFamily: FONT_STACK,
        overflow: "hidden",
      }}
    >
      {/* 3D AI-generated clean background */}
      <Img
        src={staticFile(BG_BY_VARIANT[variant])}
        style={{
          width: 1280,
          height: 720,
          objectFit: "cover",
          display: "block",
        }}
      />

      {/* Left dark readability scrim */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(6, 10, 22, 0.92) 0%, rgba(6, 10, 22, 0.78) 38%, rgba(6, 10, 22, 0.24) 57%, rgba(6, 10, 22, 0.04) 100%)",
        }}
      />

      {/* Top header readability gradient */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 108,
          background:
            "linear-gradient(180deg, rgba(5, 8, 18, 0.82) 0%, rgba(5, 8, 18, 0) 100%)",
        }}
      />

      {/* Top navigation header */}
      <div
        style={{
          position: "absolute",
          top: 26,
          left: 52,
          right: 48,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 30,
              height: 4,
              borderRadius: 2,
              background: "linear-gradient(90deg, #F59E0B, #22D3EE)",
              boxShadow: "0 0 10px rgba(34, 211, 238, 0.55)",
            }}
          />
          <span
            style={{
              fontFamily: THEME.fontSans,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#F8FAFC",
            }}
          >
            AI-DRIVEN CHIP DESIGN
          </span>
          <span style={{ color: "#64748B", fontSize: 20, fontWeight: 400 }}>
            |
          </span>
          <span
            style={{
              fontFamily: FONT_STACK,
              fontSize: 20,
              fontWeight: 700,
              color: "#CBD5E1",
              letterSpacing: isZh ? "0.04em" : "0.03em",
            }}
          >
            {c.seriesRight}
          </span>
        </div>

        <Img
          src={staticFile("assets/brand/arvinsa-logo-reverse.png")}
          style={{
            height: 30,
            width: "auto",
            opacity: 0.92,
            display: "block",
          }}
        />
      </div>

      {/* Right-side variant visual overlay */}
      {variant === 1 && <VariantOneOverlay lang={lang} />}
      {variant === 2 && <VariantTwoOverlay lang={lang} />}
      {variant === 3 && <VariantThreeOverlay lang={lang} />}
      {variant === 4 && <VariantFourOverlay lang={lang} />}

      {/* Left-side high-CTR headline block */}
      <div
        style={{
          position: "absolute",
          left: 52,
          top: 114,
          width: 580,
        }}
      >
        {/* Top skewed amber badge */}
        <div
          style={{
            display: "inline-block",
            transform: "skewX(-10deg)",
            background: "linear-gradient(95deg, #FBBF24 0%, #F59E0B 100%)",
            padding: "8px 22px",
            borderRadius: 6,
            boxShadow: "0 8px 24px rgba(245, 158, 11, 0.42)",
          }}
        >
          <span
            style={{
              display: "inline-block",
              transform: "skewX(10deg)",
              fontFamily: THEME.fontSans,
              fontSize: 24,
              fontWeight: 900,
              fontVariationSettings: '"wght" 900',
              color: "#090D16",
              letterSpacing: "0.03em",
            }}
          >
            {c.badge}
          </span>
        </div>

        {/* 3-line bold main headline */}
        <div
          style={{
            marginTop: isZh ? 28 : 26,
            fontFamily: FONT_STACK,
            fontSize: isZh ? 72 : 54,
            fontWeight: 900,
            fontVariationSettings: '"wght" 900',
            lineHeight: isZh ? 1.24 : 1.18,
            letterSpacing: isZh ? "0em" : "-0.015em",
          }}
        >
          <div
            style={{
              color: "#FFFFFF",
              textShadow: SOLID_TEXT_SHADOW,
              whiteSpace: "nowrap",
            }}
          >
            {c.line1}
          </div>
          <div
            style={{
              color: "#FFFFFF",
              textShadow: SOLID_TEXT_SHADOW,
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                color: variant === 3 ? "#22D3EE" : "#FFFFFF",
              }}
            >
              {c.line2Prefix}
            </span>
            <span>{c.line2Rest}</span>
          </div>
          <div
            style={{
              display: "inline-block",
              whiteSpace: "nowrap",
              ...GOLD_GRADIENT_STYLE,
            }}
          >
            {c.line3}
          </div>
        </div>

        {/* Bottom skewed crimson emphasis capsule */}
        <div
          style={{
            display: "inline-block",
            marginTop: isZh ? 36 : 34,
            transform: "skewX(-8deg)",
            background:
              "linear-gradient(95deg, #E11D48 0%, #B91C1C 62%, #991B1B 100%)",
            padding: "11px 28px",
            borderRadius: 7,
            border: "1px solid rgba(254, 202, 202, 0.35)",
            boxShadow: "0 10px 28px rgba(185, 28, 28, 0.55)",
          }}
        >
          <span
            style={{
              display: "inline-block",
              transform: "skewX(8deg)",
              fontFamily: FONT_STACK,
              fontSize: isZh ? 31 : 28,
              fontWeight: 900,
              fontVariationSettings: '"wght" 900',
              color: "#FFFFFF",
              letterSpacing: "0.04em",
              textShadow: "0 2px 6px rgba(0, 0, 0, 0.5)",
            }}
          >
            {c.pill}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
