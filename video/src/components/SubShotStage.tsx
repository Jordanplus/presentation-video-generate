import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../theme";

/**
 * Convert scene-relative seconds to frame index at fixed 30fps default.
 */
export function secToFrame(sec: number, fps = 30): number {
  return Math.round(sec * fps);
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
 * Render an internal sub-shot only during its active time window.
 * Unmounts outside [startFrame - 2, endFrame + 2] so inactive full-screen images are skipped.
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
    startSec <= 0.01
      ? 1
      : interpolate(frame, [startFrame, startFrame + fadeFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const isSceneEnd = endFrame >= sceneDurationInFrames - 2;
  const fadeOut = isSceneEnd
    ? 1
    : interpolate(frame, [endFrame - fadeFrames, endFrame], [1, 0], {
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

interface BilingualHeaderProps {
  eyebrow: string;
  eyebrowColor?: string;
  titleEn: string;
  titleZh: string;
  align?: "left" | "center";
  opacity?: number;
}

/**
 * Shared bilingual header keeping EN main term and concise Traditional Chinese subtitle crisp.
 */
export const BilingualHeader: React.FC<BilingualHeaderProps> = ({
  eyebrow,
  eyebrowColor = THEME.cyan,
  titleEn,
  titleZh,
  align = "left",
  opacity = 1,
}) => {
  return (
    <div style={{ opacity, textAlign: align }}>
      <div
        style={{
          fontFamily: THEME.fontMono,
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: "0.1em",
          color: eyebrowColor,
          marginBottom: 6,
        }}
      >
        {eyebrow}
      </div>
      <h1
        style={{
          margin: 0,
          fontSize: 44,
          fontWeight: 800,
          lineHeight: 1.12,
          color: THEME.textPrimary,
        }}
      >
        {titleEn}
      </h1>
      <div
        style={{
          marginTop: 6,
          fontSize: 26,
          fontWeight: 700,
          color: eyebrowColor,
          lineHeight: 1.25,
        }}
      >
        {titleZh}
      </div>
    </div>
  );
};

interface EnglishHeaderProps {
  eyebrow: string;
  eyebrowColor?: string;
  titleEn: string;
  subtitleEn?: string;
  align?: "left" | "center";
  opacity?: number;
}

/**
 * Pure-English header keeping crisp hierarchy with zero CJK characters.
 */
export const EnglishHeader: React.FC<EnglishHeaderProps> = ({
  eyebrow,
  eyebrowColor = THEME.cyan,
  titleEn,
  subtitleEn,
  align = "left",
  opacity = 1,
}) => {
  return (
    <div style={{ opacity, textAlign: align }}>
      <div
        style={{
          fontFamily: THEME.fontMono,
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: "0.1em",
          color: eyebrowColor,
          marginBottom: 6,
        }}
      >
        {eyebrow}
      </div>
      <h1
        style={{
          margin: 0,
          fontSize: 44,
          fontWeight: 800,
          lineHeight: 1.12,
          color: THEME.textPrimary,
        }}
      >
        {titleEn}
      </h1>
      {subtitleEn ? (
        <div
          style={{
            marginTop: 6,
            fontSize: 24,
            fontWeight: 600,
            color: eyebrowColor,
            lineHeight: 1.25,
          }}
        >
          {subtitleEn}
        </div>
      ) : null}
    </div>
  );
};
