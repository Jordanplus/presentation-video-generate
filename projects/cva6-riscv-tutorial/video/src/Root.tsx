import React from "react";
import { Composition } from "remotion";
import { Episode } from "./Episode";
import { EPISODES, type EpisodeId } from "./episodes";
import type { Lang } from "./types";

/* Compositions: Ep01Zh, Ep01En, ... */
export const RemotionRoot: React.FC = () => (
  <>
    {(Object.keys(EPISODES) as EpisodeId[]).flatMap((ep) =>
      (["zh", "en"] as Lang[]).map((lang) => {
        const tl = EPISODES[ep].timeline[lang];
        return (
          <Composition
            key={`${ep}${lang}`}
            id={`${ep[0].toUpperCase()}${ep.slice(1)}${lang[0].toUpperCase()}${lang.slice(1)}`}
            component={Episode}
            durationInFrames={tl.totalFrames}
            fps={tl.fps}
            width={tl.width}
            height={tl.height}
            defaultProps={{ ep, lang }}
          />
        );
      })
    )}
  </>
);
