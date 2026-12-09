import React from "react";
import { Composition, Still } from "remotion";
import { YouTubeThumbnail, type ThumbnailLang } from "./components/YouTubeThumbnail";
import timelineEnData from "./data/timeline_en.json";
import timelineZhData from "./data/timeline_zh.json";
import type { TimelineManifest } from "./types";
import { MainVideo } from "./Video";

const manifestZh = timelineZhData as TimelineManifest;
const manifestEn = timelineEnData as TimelineManifest;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideoZh"
        component={MainVideo as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={manifestZh.totalFrames}
        fps={manifestZh.fps}
        width={manifestZh.width}
        height={manifestZh.height}
        defaultProps={{ manifest: manifestZh, lang: "zh" }}
      />
      <Composition
        id="MainVideoEn"
        component={MainVideo as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={manifestEn.totalFrames}
        fps={manifestEn.fps}
        width={manifestEn.width}
        height={manifestEn.height}
        defaultProps={{ manifest: manifestEn, lang: "en" }}
      />
      {(["zh", "en"] as ThumbnailLang[]).map((lang) => (
        <Still
          key={lang}
          id={lang === "zh" ? "ThumbFinalZh" : "ThumbFinalEn"}
          component={YouTubeThumbnail}
          width={1280}
          height={720}
          defaultProps={{ lang }}
        />
      ))}
    </>
  );
};
