import React from "react";
import { AbsoluteFill, Series } from "remotion";
import { VideoFrame } from "./components/VideoFrame";
import {
  Ch01S01Scene,
  Ch01S02Scene,
  Ch01S03Scene,
} from "./scenes/V2EnChapter01Scenes";
import {
  Ch02S01Scene,
  Ch02S02Scene,
  Ch02S03Scene,
  Ch02S04Scene,
} from "./scenes/V2EnChapter02Scenes";
import {
  Ch03S01Scene,
  Ch03S02Scene,
  Ch03S03Scene,
  Ch03S04Scene,
  Ch03S05Scene,
} from "./scenes/V2EnChapter03Scenes";
import {
  Ch04S01Scene,
  Ch04S02Scene,
  Ch04S03Scene,
  Ch04S04Scene,
} from "./scenes/V2EnChapter04Scenes";
import {
  Ch05S01Scene,
  Ch05S02Scene,
  Ch05S03Scene,
  Ch05S04Scene,
} from "./scenes/V2EnChapter05Scenes";
import {
  Ch06S01Scene,
  Ch06S02Scene,
  Ch06S03Scene,
  Ch06S04Scene,
} from "./scenes/V2EnChapter06Scenes";
import {
  Ch07S01Scene,
  Ch07S02Scene,
  Ch07S03Scene,
  Ch07S04Scene,
} from "./scenes/V2EnChapter07Scenes";
import type { TimelineManifest, TimelineScene } from "./types";

const SCENE_REGISTRY_EN: Record<string, React.FC<{ scene: TimelineScene }>> = {
  ch01_s01: Ch01S01Scene,
  ch01_s02: Ch01S02Scene,
  ch01_s03: Ch01S03Scene,
  ch02_s01: Ch02S01Scene,
  ch02_s02: Ch02S02Scene,
  ch02_s03: Ch02S03Scene,
  ch02_s04: Ch02S04Scene,
  ch03_s01: Ch03S01Scene,
  ch03_s02: Ch03S02Scene,
  ch03_s03: Ch03S03Scene,
  ch03_s04: Ch03S04Scene,
  ch03_s05: Ch03S05Scene,
  ch04_s01: Ch04S01Scene,
  ch04_s02: Ch04S02Scene,
  ch04_s03: Ch04S03Scene,
  ch04_s04: Ch04S04Scene,
  ch05_s01: Ch05S01Scene,
  ch05_s02: Ch05S02Scene,
  ch05_s03: Ch05S03Scene,
  ch05_s04: Ch05S04Scene,
  ch06_s01: Ch06S01Scene,
  ch06_s02: Ch06S02Scene,
  ch06_s03: Ch06S03Scene,
  ch06_s04: Ch06S04Scene,
  ch07_s01: Ch07S01Scene,
  ch07_s02: Ch07S02Scene,
  ch07_s03: Ch07S03Scene,
  ch07_s04: Ch07S04Scene,
};

export type MainVideoEnProps = {
  manifest: TimelineManifest;
};

export const MainVideoEn: React.FC<MainVideoEnProps> = ({ manifest }) => {
  return (
    <AbsoluteFill>
      <Series>
        {manifest.scenes.map((scene) => {
          const SceneComponent = SCENE_REGISTRY_EN[scene.id];
          return (
            <Series.Sequence
              key={scene.id}
              durationInFrames={scene.durationInFrames}
            >
              <VideoFrame
                scene={scene}
                totalFrames={manifest.totalFrames}
                logoFile={manifest.logoFile}
              >
                {SceneComponent ? (
                  <SceneComponent scene={scene} />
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
