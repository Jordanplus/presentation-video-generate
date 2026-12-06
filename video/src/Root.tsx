import React from "react";
import { Composition } from "remotion";
import timelineData from "./data/timeline.json";
import timelineEnData from "./data/timeline_en.json";
import type { TimelineManifest } from "./types";
import { MainVideo } from "./Video";
import { MainVideoEn } from "./VideoEn";

const manifest = timelineData as TimelineManifest;
const manifestEn = timelineEnData as TimelineManifest;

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
    </>
  );
};
