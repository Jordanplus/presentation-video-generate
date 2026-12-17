import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

/**
 * 1280x720 YouTube thumbnail following image-gen-skill/references/design-and-qa-checklist.md:
 * left ~54% dark gradient + 3-line title, skewed amber badge, skewed red capsule, logo top-right,
 * bottom-right (x > 1070, y > 625) kept clear for YouTube's duration label.
 * Background = assets/thumbnails/thumb_bg_v3.png: text-free 3D "light bridge" (silicon base -> circuit layers -> AI sphere),
 * FLUX.2-klein-4B (Apache-2.0), 6-step q4, seed 7, prompt V3 of design-and-qa-checklist.md section 3.
 */

export interface ThumbnailProps extends Record<string, unknown> {
  lang?: "zh" | "en";
}

const COPY = {
  zh: {
    nav: "NSYSU CSIE × ARVINSA · 系統架構實戰分享",
    badge: "中山資工 專題演講",
    lines: ["AI 時代，", "資訊工程已經", "不需要了嗎？"],
    capsule: "AI 驅動晶片設計 → 應用驅動系統架構",
    size: 84,
  },
  en: {
    nav: "NSYSU CSIE × ARVINSA · SYSTEM ARCHITECTURE TALK",
    badge: "NSYSU CSIE KEYNOTE",
    lines: ["Is Computer", "Science Obsolete", "in the AI Era?"],
    capsule: "AI-Driven Chip Design → System Architecture",
    size: 74,
  },
} as const;

const FONT = '"PingFang TC", "Noto Sans TC", "SF Pro Display", system-ui, sans-serif';

export const YouTubeThumbnail: React.FC<ThumbnailProps> = ({ lang = "zh" }) => {
  const c = COPY[lang];
  return (
    <AbsoluteFill style={{ backgroundColor: "#060A15", fontFamily: FONT, overflow: "hidden" }}>
      <Img
        src={staticFile("assets/thumbnails/thumb_bg_v3.png")}
        style={{ position: "absolute", left: 40, top: 0, width: 1280, height: 720, objectFit: "cover" }}
      />
      {/* left dark gradient for contrast + darker bottom-right corner */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(6,10,22,0.92) 0%, rgba(6,10,22,0.80) 40%, rgba(6,10,22,0.25) 62%, rgba(6,10,22,0) 78%), radial-gradient(circle at 100% 100%, rgba(6,10,22,0.75), transparent 30%)",
        }}
      />
      {/* top nav */}
      <div style={{ position: "absolute", top: 26, left: 48, right: 48, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 22, height: 5, background: "#22D3EE", borderRadius: 3 }} />
          <div style={{ width: 12, height: 5, background: "#F59E0B", borderRadius: 3 }} />
          <span style={{ color: "#CBD5E1", fontSize: 19, fontWeight: 700, letterSpacing: "0.06em" }}>{c.nav}</span>
        </div>
        <Img src={staticFile("assets/brand/arvinsa-logo-reverse.png")} style={{ height: 32 }} />
      </div>
      {/* badge */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 56,
          transform: "skewX(-10deg)",
          background: "linear-gradient(90deg, #FBBF24, #F59E0B)",
          padding: "8px 22px",
          borderRadius: 6,
          boxShadow: "0 6px 18px rgba(245,158,11,0.35)",
        }}
      >
        <span style={{ display: "inline-block", transform: "skewX(10deg)", color: "#111827", fontSize: 26, fontWeight: 900 }}>{c.badge}</span>
      </div>
      {/* 3-line title */}
      <div style={{ position: "absolute", top: 172, left: 56, display: "flex", flexDirection: "column", gap: 6 }}>
        {c.lines.map((ln, i) => (
          <div
            key={i}
            style={{
              whiteSpace: "nowrap",
              fontSize: c.size,
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: lang === "zh" ? "0.02em" : "-0.01em",
              ...(i === 2
                ? {
                    background: "linear-gradient(90deg, #FEF08A, #FBBF24 45%, #F59E0B)",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    filter: "drop-shadow(0 6px 16px rgba(2,6,23,0.96)) drop-shadow(0 2px 3px rgba(2,6,23,1))",
                  }
                : { color: i === 1 ? "#F8FAFC" : "#F8FAFC", textShadow: "0 4px 14px rgba(2,6,23,0.95)" }),
            }}
          >
            {i === 1 && lang === "zh" ? (
              <>
                <span style={{ color: "#22D3EE" }}>資訊工程</span>已經
              </>
            ) : (
              ln
            )}
          </div>
        ))}
      </div>
      {/* red capsule */}
      <div
        style={{
          position: "absolute",
          left: 56,
          bottom: 58,
          transform: "skewX(-8deg)",
          background: "linear-gradient(90deg, #E11D48, #991B1B)",
          padding: "10px 24px",
          borderRadius: 8,
          boxShadow: "0 8px 22px rgba(153,27,27,0.45)",
          maxWidth: 940,
        }}
      >
        <span style={{ display: "inline-block", transform: "skewX(8deg)", color: "#FFFFFF", fontSize: lang === "zh" ? 30 : 27, fontWeight: 800, whiteSpace: "nowrap" }}>
          {c.capsule}
        </span>
      </div>
    </AbsoluteFill>
  );
};
