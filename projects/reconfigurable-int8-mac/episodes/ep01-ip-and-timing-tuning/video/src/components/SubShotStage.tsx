import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../theme";
import type { TimelineScene } from "../types";

/**
 * Convert scene-relative seconds to frame index at fixed 30fps default.
 */
export function secToFrame(sec: number, fps = 30): number {
  return Math.round(sec * fps);
}

/**
 * Resolve start time in seconds locked to matching TTS cue or fractional speech fallback.
 */
export function cueSec(
  scene: TimelineScene,
  pattern: string | RegExp,
  fallbackFrac: number
): number {
  const cues = scene.zhCues ?? scene.enCues ?? [];
  const rx = typeof pattern === "string" ? new RegExp(pattern, "i") : pattern;
  const match = cues.find((c) => rx.test(c.text));
  const raw = match
    ? match.start
    : scene.leadInSec + scene.audioDurationSec * fallbackFrac;
  return Math.max(0, Math.min(scene.durationSec - 0.8, raw));
}

interface SubShotProps {
  startSec: number;
  endSec: number;
  sceneDurationInFrames: number;
  fps?: number;
  fadeFrames?: number;
  children: React.ReactNode;
}

/**
 * Render an internal sub-shot strictly bounded to scene.durationInFrames.
 */
export const SubShot: React.FC<SubShotProps> = ({
  startSec,
  endSec,
  sceneDurationInFrames,
  fps = 30,
  fadeFrames = 8,
  children,
}) => {
  const frame = useCurrentFrame();
  const startFrame = secToFrame(startSec, fps);
  const endFrame = Math.min(sceneDurationInFrames, secToFrame(endSec, fps));

  if (frame < startFrame - 2 || frame > endFrame + 2) {
    return null;
  }

  const fadeIn =
    startSec <= 0.02
      ? 1
      : interpolate(frame, [startFrame, startFrame + fadeFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const isSceneEnd = endFrame >= sceneDurationInFrames - 2;
  const fadeOut = isSceneEnd
    ? 1
    : interpolate(frame, [Math.max(startFrame, endFrame - fadeFrames), endFrame], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity,
      }}
    >
      {children}
    </div>
  );
};

interface SceneHeaderProps {
  eyebrow: string;
  eyebrowColor?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  opacity?: number;
  titleSize?: number;
}

/**
 * Clean single-edition header keeping strict language isolation (ZH UI or pure EN UI).
 */
export const SceneHeader: React.FC<SceneHeaderProps> = ({
  eyebrow,
  eyebrowColor = THEME.cyan,
  title,
  subtitle,
  align = "left",
  opacity = 1,
  titleSize = 40,
}) => {
  return (
    <div style={{ opacity, textAlign: align }}>
      <div
        style={{
          fontFamily: THEME.fontMono,
          fontSize: 14,
          fontWeight: 800,
          letterSpacing: "0.1em",
          color: eyebrowColor,
          marginBottom: 6,
          textTransform: "uppercase",
        }}
      >
        {eyebrow}
      </div>
      <h1
        style={{
          margin: 0,
          fontSize: titleSize,
          fontWeight: 800,
          lineHeight: 1.16,
          color: THEME.textPrimary,
        }}
      >
        {title}
      </h1>
      {subtitle ? (
        <div
          style={{
            marginTop: 6,
            fontSize: 21,
            fontWeight: 600,
            color: eyebrowColor,
            lineHeight: 1.32,
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};
