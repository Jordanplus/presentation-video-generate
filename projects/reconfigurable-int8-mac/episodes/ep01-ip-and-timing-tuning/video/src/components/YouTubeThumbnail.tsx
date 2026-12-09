import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { THEME } from "../theme";

export type ThumbnailLang = "zh" | "en";

export interface YouTubeThumbnailProps extends Record<string, unknown> {
  lang?: ThumbnailLang;
}

const FONT_STACK =
  '"PingFang TC", "Noto Sans TC", "Hiragino Sans CNS", "SF Pro Display", system-ui, sans-serif';

const COPY = {
  zh: {
    series: "ASAP7 7nm · RTL 深度實戰",
    badge: "EP.01 · INT8-ATOMIC MAC IP",
    line1: "一顆 INT8 MAC",
    line2Highlight: "極限衝 1.81 GHz",
    line3: "Timing 調校全揭秘",
    pill: "零逃逸驗證 × OpenSTA 真相鑑識",
    cardTag: "SILICON BENCHMARK",
    m1Label: "reconfig_mul8",
    m1Val: "1.81 GHz",
    m2Label: "int16_pipe (A+B)",
    m2Val: "1.76 GHz",
    m3Label: "int32_pipe (Cut B)",
    m3Val: "1.14 GHz",
    foot: "INT4 ↔ INT32 · 4 Modes · 1 Cell",
  },
  en: {
    series: "ASAP7 7nm · RTL Deep Dive",
    badge: "EP.01 · INT8-ATOMIC MAC IP",
    line1: "One INT8-Atomic MAC",
    line2Highlight: "1.81 GHz Tuning",
    line3: "From Zero to Sign-Off",
    pill: "Zero-Escape Oracle × OpenSTA Forensics",
    cardTag: "SILICON BENCHMARK",
    m1Label: "reconfig_mul8",
    m1Val: "1.81 GHz",
    m2Label: "int16_pipe (A+B)",
    m2Val: "1.76 GHz",
    m3Label: "int32_pipe (Cut B)",
    m3Val: "1.14 GHz",
    foot: "INT4 <-> INT32 · 4 Modes · 1 Cell",
  },
} as const;

const GOLD_GRADIENT_TEXT: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(180deg, #FEF08A 0%, #FBBF24 48%, #F59E0B 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  WebkitTextFillColor: "transparent",
  color: "transparent",
  filter:
    "drop-shadow(0 6px 16px rgba(2, 6, 23, 0.96)) drop-shadow(0 2px 3px rgba(2, 6, 23, 1))",
};

const SOLID_SHADOW =
  "0 6px 18px rgba(2, 6, 23, 0.96), 0 2px 5px rgba(2, 6, 23, 0.98)";

export const YouTubeThumbnail: React.FC<YouTubeThumbnailProps> = ({
  lang = "zh",
}) => {
  const c = COPY[lang];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0B1020",
        fontFamily: FONT_STACK,
        overflow: "hidden",
      }}
    >
      {/* Bespoke text-free 3D silicon hero background */}
      <Img
        src={staticFile("assets/thumbnails/thumb_bg_ep01.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />

      {/* Directional contrast scrim protecting left 56% headline zone */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(8,12,26,0.96) 0%, rgba(8,12,26,0.88) 46%, rgba(8,12,26,0.34) 76%, rgba(8,12,26,0.18) 100%)",
        }}
      />

      {/* Top series header */}
      <div
        style={{
          position: "absolute",
          top: 30,
          left: 52,
          right: 52,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Img
          src={staticFile("assets/brand/arvinsa-logo-reverse.png")}
          style={{ width: 156, height: "auto", display: "block" }}
        />
        <div
          style={{
            padding: "8px 18px",
            borderRadius: 999,
            backgroundColor: "rgba(11, 18, 34, 0.92)",
            border: `1.5px solid ${THEME.borderGlow}`,
            fontFamily: THEME.fontMono,
            fontSize: 18,
            fontWeight: 800,
            color: THEME.cyan,
            letterSpacing: "0.06em",
          }}
        >
          {c.series}
        </div>
      </div>

      {/* Left-side hero typography block */}
      <div
        style={{
          position: "absolute",
          top: 122,
          left: 52,
          width: 720,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 18,
        }}
      >
        {/* Slanted electric badge */}
        <div
          style={{
            transform: "skewX(-10deg)",
            backgroundColor: THEME.cyan,
            padding: "7px 22px",
            borderRadius: 8,
            boxShadow: "0 0 24px rgba(34, 211, 238, 0.45)",
          }}
        >
          <div
            style={{
              transform: "skewX(10deg)",
              fontFamily: THEME.fontMono,
              fontSize: 20,
              fontWeight: 900,
              color: "#04101D",
              letterSpacing: "0.06em",
            }}
          >
            {c.badge}
          </div>
        </div>

        {/* 3-line non-wrapping headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            marginTop: 6,
          }}
        >
          <div
            style={{
              fontSize: lang === "zh" ? 68 : 58,
              fontWeight: 900,
              lineHeight: 1.08,
              color: "#FFFFFF",
              textShadow: SOLID_SHADOW,
              whiteSpace: "nowrap",
            }}
          >
            {c.line1}
          </div>
          <div
            style={{
              fontSize: lang === "zh" ? 78 : 68,
              fontWeight: 900,
              lineHeight: 1.08,
              whiteSpace: "nowrap",
              ...GOLD_GRADIENT_TEXT,
            }}
          >
            {c.line2Highlight}
          </div>
          <div
            style={{
              fontSize: lang === "zh" ? 64 : 56,
              fontWeight: 900,
              lineHeight: 1.1,
              color: "#E0F2FE",
              textShadow: SOLID_SHADOW,
              whiteSpace: "nowrap",
            }}
          >
            {c.line3}
          </div>
        </div>

        {/* Bottom-left crimson highlight pill */}
        <div
          style={{
            marginTop: 14,
            padding: "12px 24px",
            borderRadius: 12,
            backgroundColor: "rgba(127, 29, 29, 0.92)",
            border: "2px solid #F87171",
            boxShadow: "0 8px 24px rgba(2, 6, 23, 0.72)",
            fontSize: lang === "zh" ? 26 : 23,
            fontWeight: 800,
            color: "#FEF2F2",
            whiteSpace: "nowrap",
          }}
        >
          {c.pill}
        </div>
      </div>

      {/* Right-side compact PPA benchmark overlay (strictly above YouTube duration safe zone x>1070, y>625) */}
      <div
        style={{
          position: "absolute",
          right: 40,
          top: 118,
          width: 432,
          borderRadius: 18,
          backgroundColor: "rgba(9, 15, 30, 0.90)",
          border: `2px solid ${THEME.borderGlow}`,
          padding: "18px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          boxShadow: "0 16px 36px rgba(2, 6, 23, 0.82)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(148, 163, 184, 0.22)",
            paddingBottom: 9,
          }}
        >
          <span
            style={{
              fontFamily: THEME.fontMono,
              fontSize: 15,
              fontWeight: 800,
              color: THEME.cyan,
              letterSpacing: "0.08em",
              whiteSpace: "nowrap",
            }}
          >
            {c.cardTag}
          </span>
          <span
            style={{
              fontFamily: THEME.fontMono,
              fontSize: 14,
              fontWeight: 800,
              color: THEME.emerald,
              whiteSpace: "nowrap",
            }}
          >
            0 ESCAPE
          </span>
        </div>

        {[
          { label: c.m1Label, val: c.m1Val, color: THEME.cyan },
          { label: c.m2Label, val: c.m2Val, color: THEME.amber },
          { label: c.m3Label, val: c.m3Val, color: THEME.emerald },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              padding: "11px 14px",
              borderRadius: 10,
              backgroundColor: "rgba(15, 23, 42, 0.92)",
              border: `1.5px solid ${item.color}`,
            }}
          >
            <span
              style={{
                fontFamily: THEME.fontMono,
                fontSize: 17,
                fontWeight: 700,
                color: THEME.textSecondary,
                whiteSpace: "nowrap",
              }}
            >
              {item.label}
            </span>
            <span
              style={{
                fontFamily: THEME.fontMono,
                fontSize: 26,
                fontWeight: 900,
                color: item.color,
                whiteSpace: "nowrap",
              }}
            >
              {item.val}
            </span>
          </div>
        ))}

        <div
          style={{
            textAlign: "center",
            fontFamily: THEME.fontMono,
            fontSize: 15,
            fontWeight: 800,
            color: "#FDE68A",
            paddingTop: 4,
          }}
        >
          {c.foot}
        </div>
      </div>
    </AbsoluteFill>
  );
};
