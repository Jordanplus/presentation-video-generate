import React from "react";
import { AbsoluteFill, Series } from "remotion";
import { VideoFrame } from "./components/VideoFrame";
import { Ch01S01Scene, Ch01S02Scene, Ch01S03Scene } from "./scenes/Chapter01Scenes";
import { Ch02S01Scene, Ch02S02Scene, Ch02S03Scene } from "./scenes/Chapter02Scenes";
import { Ch03S01Scene, Ch03S02Scene, Ch03S03Scene, Ch03S04Scene } from "./scenes/Chapter03Scenes";
import { Ch04S01Scene, Ch04S02Scene, Ch04S03Scene } from "./scenes/Chapter04Scenes";
import { Ch05S01Scene, Ch05S02Scene, Ch05S03Scene } from "./scenes/Chapter05Scenes";
import { Ch06S01Scene, Ch06S02Scene, Ch06S03Scene, Ch06S04Scene } from "./scenes/Chapter06Scenes";
import { Ch07S01Scene, Ch07S02Scene, Ch07S03Scene, Ch07S04Scene } from "./scenes/Chapter07Scenes";
import { Ch08S01Scene, Ch08S02Scene, Ch08S03Scene, Ch08S04Scene } from "./scenes/Chapter08Scenes";
import type { EditionLang, TimelineManifest, TimelineScene } from "./types";

const SCENE_REGISTRY: Record<string, React.FC<{ scene: TimelineScene; lang: EditionLang }>> = {
  ch01_s01: Ch01S01Scene,
  ch01_s02: Ch01S02Scene,
  ch01_s03: Ch01S03Scene,
  ch02_s01: Ch02S01Scene,
  ch02_s02: Ch02S02Scene,
  ch02_s03: Ch02S03Scene,
  ch03_s01: Ch03S01Scene,
  ch03_s02: Ch03S02Scene,
  ch03_s03: Ch03S03Scene,
  ch03_s04: Ch03S04Scene,
  ch04_s01: Ch04S01Scene,
  ch04_s02: Ch04S02Scene,
  ch04_s03: Ch04S03Scene,
  ch05_s01: Ch05S01Scene,
  ch05_s02: Ch05S02Scene,
  ch05_s03: Ch05S03Scene,
  ch06_s01: Ch06S01Scene,
  ch06_s02: Ch06S02Scene,
  ch06_s03: Ch06S03Scene,
  ch06_s04: Ch06S04Scene,
  ch07_s01: Ch07S01Scene,
  ch07_s02: Ch07S02Scene,
  ch07_s03: Ch07S03Scene,
  ch07_s04: Ch07S04Scene,
  ch08_s01: Ch08S01Scene,
  ch08_s02: Ch08S02Scene,
  ch08_s03: Ch08S03Scene,
  ch08_s04: Ch08S04Scene,
};

export interface MainVideoProps {
  manifest: TimelineManifest;
  lang: EditionLang;
}

export const MainVideo: React.FC<MainVideoProps> = ({ manifest, lang }) => {
  return (
    <AbsoluteFill>
      <Series>
        {manifest.scenes.map((scene) => {
          const SceneComponent = SCENE_REGISTRY[scene.id];
          return (
            <Series.Sequence key={scene.id} durationInFrames={scene.durationInFrames}>
              <VideoFrame
                scene={scene}
                totalFrames={manifest.totalFrames}
                logoFile={manifest.logoFile}
              >
                {SceneComponent ? (
                  <SceneComponent scene={scene} lang={lang} />
                ) : (
                  <AbsoluteFill
                    style={{
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 36,
                    }}
                  >
                    {scene.onScreenTitle}
                  </AbsoluteFill>
                )}
              </VideoFrame>
            </Series.Sequence>
          );
        })}
      </Series>
    </AbsoluteFill>
  );
};
