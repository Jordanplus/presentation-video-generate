import React from "react";
import { Composition, Still } from "remotion";
import { YouTubeThumbnail } from "./components/YouTubeThumbnail";
import deckEn from "./data/deck_en.json";
import deckZh from "./data/deck_zh.json";
import timelineEn from "./data/timeline_en.json";
import timelineZh from "./data/timeline_zh.json";
import type { DeckData, TimelineManifest } from "./types";
import { MainVideo } from "./Video";

const editions = [
  { id: "MainVideoZh", manifest: timelineZh as unknown as TimelineManifest, deck: deckZh as unknown as DeckData },
  { id: "MainVideoEn", manifest: timelineEn as unknown as TimelineManifest, deck: deckEn as unknown as DeckData },
];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {editions.map(({ id, manifest, deck }) => (
        <Composition
          key={id}
          id={id}
          component={MainVideo as unknown as React.FC<Record<string, unknown>>}
          durationInFrames={manifest.totalFrames}
          fps={manifest.fps}
          width={manifest.width}
          height={manifest.height}
          defaultProps={{ manifest, deck }}
        />
      ))}
      <Still id="ThumbFinalZh" component={YouTubeThumbnail} width={1280} height={720} defaultProps={{ lang: "zh" as const }} />
      <Still id="ThumbFinalEn" component={YouTubeThumbnail} width={1280} height={720} defaultProps={{ lang: "en" as const }} />
    </>
  );
};
