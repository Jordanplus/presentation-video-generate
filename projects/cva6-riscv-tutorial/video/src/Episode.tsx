import React from "react";
import { AbsoluteFill, Series } from "remotion";
import { T, Stage } from "./components/kit";
import { VideoFrame } from "./components/VideoFrame";
import { EPISODES, type EpisodeId } from "./episodes";
import type { Lang } from "./types";

/* Remotion serialises props, so an episode is looked up by its name; components passed as props would be dropped. */
export interface EpisodeProps extends Record<string, unknown> {
  ep: EpisodeId;
  lang: Lang;
}

/** One episode in one language. A scene that is not drawn yet says so. */
export const Episode: React.FC<EpisodeProps> = ({ ep, lang }) => {
  const { timeline, scenes } = EPISODES[ep];
  const tl = timeline[lang];
  return (
    <AbsoluteFill>
      <Series>
        {tl.scenes.map((scene) => {
          const Drawn = scenes[scene.id];
          return (
            <Series.Sequence key={scene.id} durationInFrames={scene.durationInFrames}>
              <VideoFrame scene={scene} totalFrames={tl.totalFrames} logoFile={tl.logoFile}>
                {Drawn ? (
                  <Drawn scene={scene} lang={lang} />
                ) : (
                  <Stage scene={scene}>
                    <T x={0} y={60}>{`NOT DRAWN: ${scene.id}`}</T>
                  </Stage>
                )}
              </VideoFrame>
            </Series.Sequence>
          );
        })}
      </Series>
    </AbsoluteFill>
  );
};
