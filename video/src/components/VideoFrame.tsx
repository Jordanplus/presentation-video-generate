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

  const fadeIn = interpolate(frame, [0, 15], [0, 1], {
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
  const globalProgress = Math.min(1, Math.max(0, globalFrame / Math.max(1, totalFrames)));
  const chapterTag = `CH ${String(scene.chapterNum).padStart(2, "0")} · ${scene.chapterTitleEn.toUpperCase()}`;
  const cornerLogoOpacity =
    scene.id === "ch07_s04"
      ? interpolate(frame, [684, 696], [0.75, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0.75;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.bgDeep,
        fontFamily: THEME.fontSans,
        color: THEME.textPrimary,
        overflow: "hidden",
      }}
    >
      {/* Subtle architectural tech grid background */}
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

      {/* Main scene layer with fade in/out */}
      <AbsoluteFill style={{ opacity: contentOpacity }}>{children}</AbsoluteFill>

      {/* Top thin progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 4,
          backgroundColor: "rgba(148, 163, 184, 0.15)",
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

      {/* Top-left chapter pill */}
      <div
        style={{
          position: "absolute",
          top: 32,
          left: 56,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "8px 18px",
          borderRadius: 999,
          backgroundColor: "rgba(11, 18, 34, 0.90)",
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
          }}
        />
        <span
          style={{
            fontFamily: THEME.fontMono,
            fontSize: 15,
            fontWeight: 600,
            letterSpacing: "0.08em",
            color: THEME.cyan,
          }}
        >
          {chapterTag}
        </span>
      </div>

      {/* Top-right subtle Arvinsa brand watermark (avoids bottom 130px SRT safe zone) */}
      <div
        style={{
          position: "absolute",
          top: 28,
          right: 56,
          opacity: cornerLogoOpacity,
          display: "flex",
          alignItems: "center",
        }}
      >
        <Img
          src={staticFile(logoFile)}
          style={{
            width: 136,
            height: "auto",
            display: "block",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
