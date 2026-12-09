import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

interface VideoFrameProps {
  scene: TimelineScene;
  totalFrames: number;
  logoFile: string;
  children: React.ReactNode;
}

export const VideoFrame: React.FC<VideoFrameProps> = ({
  scene,
  totalFrames,
  logoFile,
  children,
}) => {
  const frame = useCurrentFrame();
  const durationInFrames = scene.durationInFrames;

  const fadeIn = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - 12), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const contentOpacity = Math.min(fadeIn, fadeOut);

  const globalFrame = scene.startFrame + frame;
  const globalProgress = Math.min(
    1,
    Math.max(0, globalFrame / Math.max(1, totalFrames))
  );
  const chapterTag = `CH ${String(scene.chapterNum).padStart(2, "0")} · ${scene.chapterTitle}`;

  // Fade out corner watermark during ch08_s04 outro end-card lockup
  const cornerLogoOpacity =
    scene.id === "ch08_s04"
      ? interpolate(
          frame,
          [Math.max(0, durationInFrames - 360), Math.max(1, durationInFrames - 336)],
          [0.78, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }
        )
      : 0.78;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.bgDeep,
        fontFamily: THEME.fontSans,
        color: THEME.textPrimary,
        overflow: "hidden",
      }}
    >
      {/* Subtle architectural silicon grid background */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(56, 189, 248, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.04) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Soft ambient radial glows */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 18% 22%, rgba(59, 130, 246, 0.14), transparent 45%), radial-gradient(circle at 82% 72%, rgba(34, 211, 238, 0.10), transparent 42%)",
        }}
      />

      {/* Main scene content layer */}
      <AbsoluteFill style={{ opacity: contentOpacity }}>{children}</AbsoluteFill>

      {/* Top global progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 4,
          backgroundColor: "rgba(148, 163, 184, 0.16)",
        }}
      >
        <div
          style={{
            width: `${globalProgress * 100}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${THEME.cobalt}, ${THEME.cyan})`,
            boxShadow: `0 0 12px ${THEME.cyan}`,
          }}
        />
      </div>

      {/* Top-left chapter badge */}
      <div
        style={{
          position: "absolute",
          top: 26,
          left: 56,
          maxWidth: 1480,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "8px 18px",
          borderRadius: 999,
          backgroundColor: "rgba(11, 18, 34, 0.92)",
          border: `1px solid ${THEME.borderSubtle}`,
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: THEME.cyan,
            boxShadow: `0 0 8px ${THEME.cyan}`,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: THEME.fontMono,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: "0.04em",
            color: THEME.cyan,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {chapterTag}
        </span>
      </div>

      {/* Top-right Arvinsa watermark */}
      <div
        style={{
          position: "absolute",
          top: 24,
          right: 56,
          opacity: cornerLogoOpacity,
          display: "flex",
          alignItems: "center",
        }}
      >
        <Img
          src={staticFile(logoFile)}
          style={{
            width: 132,
            height: "auto",
            display: "block",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
