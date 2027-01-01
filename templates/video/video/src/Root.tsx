import React from "react";
import { Composition, Still } from "remotion";
import { Cover } from "./Cover";
import { Episode } from "./Episode";
import { EPISODES, type EpisodeId } from "./episodes";
import type { Lang } from "./types";

const cap = (s: string) => `${s[0].toUpperCase()}${s.slice(1)}`;

/* Compositions: Ep01Zh, Ep01En, ...; Cover stills: CoverEp01Zh, CoverEp01En, ... */
export const RemotionRoot: React.FC = () => (
  <>
    {(Object.keys(EPISODES) as EpisodeId[]).flatMap((ep) =>
      (["zh", "en"] as Lang[]).map((lang) => {
        const tl = EPISODES[ep].timeline[lang];
        return (
          <Composition
            key={`${ep}${lang}`}
            id={`${cap(ep)}${cap(lang)}`}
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
    {(Object.keys(EPISODES) as EpisodeId[]).flatMap((ep) =>
      (["zh", "en"] as Lang[]).map((lang) => (
        <Still
          key={`cover-${ep}-${lang}`}
          id={`Cover${cap(ep)}${cap(lang)}`}
          component={Cover}
          width={1280}
          height={720}
          defaultProps={{ ep, lang }}
        />
      ))
    )}
  </>
);
