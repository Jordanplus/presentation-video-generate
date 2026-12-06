import React from "react";
import { Composition } from "remotion";
import timelineData from "./data/timeline.json";
import type { TimelineManifest } from "./types";
import { MainVideo } from "./Video";

const manifest = timelineData as TimelineManifest;

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MainVideo"
      component={MainVideo}
      durationInFrames={manifest.totalFrames}
      fps={manifest.fps}
      width={manifest.width}
      height={manifest.height}
      defaultProps={{ manifest }}
    />
  );
};
