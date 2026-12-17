import React from "react";
import { AbsoluteFill, Series, interpolate, useCurrentFrame } from "remotion";
import { SlideScene, VIDEO_CSS_OVERRIDES } from "./components/SlideScene";
import type { DeckData, TimelineManifest, TimelineScene } from "./types";

export interface MainVideoProps {
  manifest: TimelineManifest;
  deck: DeckData;
}

const SceneShell: React.FC<{
  scene: TimelineScene;
  totalFrames: number;
  children: React.ReactNode;
}> = ({ scene, totalFrames, children }) => {
  const frame = useCurrentFrame();
  const d = scene.durationInFrames;
  const fadeInLen = scene.slideIndex === 0 ? 18 : 8;
  const opacity = Math.min(
    interpolate(frame, [0, fadeInLen], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(frame, [d - 8, d], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  const progress = Math.min(1, (scene.startFrame + frame) / Math.max(1, totalFrames));
  return (
    <AbsoluteFill style={{ backgroundColor: "#050811" }}>
      <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: 4, backgroundColor: "rgba(148,163,184,0.16)" }}>
        <div
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            background: "linear-gradient(90deg, #3B82F6, #22D3EE)",
            boxShadow: "0 0 12px #22D3EE",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC<MainVideoProps> = ({ manifest, deck }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#050811" }}>
      <style>{deck.css + VIDEO_CSS_OVERRIDES}</style>
      <Series>
        {manifest.scenes.map((scene) => (
          <Series.Sequence key={scene.id} durationInFrames={scene.durationInFrames}>
            <SceneShell scene={scene} totalFrames={manifest.totalFrames}>
              <SlideScene
                slide={deck.slides[scene.slideIndex]}
                scene={scene}
                staticPrefix={deck.staticPrefix}
                introVideo={scene.slideIndex === 0 ? deck.introVideo : null}
                stagger={manifest.revealStagger}
              />
            </SceneShell>
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};
