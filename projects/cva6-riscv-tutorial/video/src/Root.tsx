import React from "react";
import { Composition, Still } from "remotion";
import { Cover } from "./Cover";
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
    <Still id="CoverEp01Zh" component={Cover} width={1280} height={720} defaultProps={{ ep: "ep01", lang: "zh" }} />
    <Still id="CoverEp01En" component={Cover} width={1280} height={720} defaultProps={{ ep: "ep01", lang: "en" }} />
    <Still id="CoverEp02Zh" component={Cover} width={1280} height={720} defaultProps={{ ep: "ep02", lang: "zh" }} />
    <Still id="CoverEp02En" component={Cover} width={1280} height={720} defaultProps={{ ep: "ep02", lang: "en" }} />
    <Still id="CoverEp03Zh" component={Cover} width={1280} height={720} defaultProps={{ ep: "ep03", lang: "zh" }} />
    <Still id="CoverEp03En" component={Cover} width={1280} height={720} defaultProps={{ ep: "ep03", lang: "en" }} />
    <Still id="CoverEp04Zh" component={Cover} width={1280} height={720} defaultProps={{ ep: "ep04", lang: "zh" }} />
    <Still id="CoverEp04En" component={Cover} width={1280} height={720} defaultProps={{ ep: "ep04", lang: "en" }} />
    <Still id="CoverEp05Zh" component={Cover} width={1280} height={720} defaultProps={{ ep: "ep05", lang: "zh" }} />
    <Still id="CoverEp05En" component={Cover} width={1280} height={720} defaultProps={{ ep: "ep05", lang: "en" }} />
  </>
);
