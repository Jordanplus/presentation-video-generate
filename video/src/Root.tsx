import React from "react";
import { Composition, Still } from "remotion";
import {
  YouTubeThumbnail,
  type ThumbnailLang,
  type ThumbnailVariant,
} from "./components/YouTubeThumbnail";
import timelineData from "./data/timeline.json";
import timelineEnData from "./data/timeline_en.json";
import type { TimelineManifest } from "./types";
import { MainVideo } from "./Video";
import { MainVideoEn } from "./VideoEn";

const manifest = timelineData as TimelineManifest;
const manifestEn = timelineEnData as TimelineManifest;

const THUMB_SPECS: Array<{
  id: string;
  variant: ThumbnailVariant;
  lang: ThumbnailLang;
}> = [
  { id: "ThumbV1Zh", variant: 1, lang: "zh" },
  { id: "ThumbV2Zh", variant: 2, lang: "zh" },
  { id: "ThumbV3Zh", variant: 3, lang: "zh" },
  { id: "ThumbV1En", variant: 1, lang: "en" },
  { id: "ThumbV2En", variant: 2, lang: "en" },
  { id: "ThumbV3En", variant: 3, lang: "en" },
  { id: "ThumbFinalZh", variant: 4, lang: "zh" },
  { id: "ThumbFinalEn", variant: 4, lang: "en" },
];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={MainVideo}
        durationInFrames={manifest.totalFrames}
        fps={manifest.fps}
        width={manifest.width}
        height={manifest.height}
        defaultProps={{ manifest }}
      />
      <Composition
        id="MainVideoEn"
        component={MainVideoEn}
        durationInFrames={manifestEn.totalFrames}
        fps={manifestEn.fps}
        width={manifestEn.width}
        height={manifestEn.height}
        defaultProps={{ manifest: manifestEn }}
      />
      {THUMB_SPECS.map(({ id, variant, lang }) => (
        <Still
          key={id}
          id={id}
          component={YouTubeThumbnail}
          width={1280}
          height={720}
          defaultProps={{ variant, lang }}
        />
      ))}
    </>
  );
};
