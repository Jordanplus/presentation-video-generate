import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

interface AiIllustrationBackdropProps {
  src: string;
  durationInFrames: number;
  overlayGradient?: string;
  zoomEnd?: number;
}

export const AiIllustrationBackdrop: React.FC<AiIllustrationBackdropProps> = ({
  src,
  durationInFrames,
  overlayGradient = "linear-gradient(90deg, rgba(11,16,32,0.95) 0%, rgba(11,16,32,0.78) 50%, rgba(11,16,32,0.22) 100%)",
  zoomEnd = 1.06,
}) => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, Math.max(1, durationInFrames)], [1.0, zoomEnd], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateX = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, -16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translateX(${translateX}px)`,
          transformOrigin: "center center",
        }}
      />
      <AbsoluteFill style={{ background: overlayGradient }} />
    </AbsoluteFill>
  );
};
