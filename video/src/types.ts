export type VisualType = "ai_illustration" | "diagram" | "hybrid";

export interface SceneCue {
  start: number;
  end: number;
  text: string;
}

export interface TimelineScene {
  id: string;
  chapterNum: number;
  chapterTitleEn: string;
  chapterTitleZh: string;
  visualType: VisualType;
  onScreenTitle: string;
  onScreenBullets: string[];
  startFrame: number;
  durationInFrames: number;
  startSec: number;
  durationSec: number;
  zhDurationSec: number;
  enDurationSec: number;
  leadInSec: number;
  illustrationFile: string | null;
  zhCues?: SceneCue[];
  enCues?: SceneCue[];
}

export interface TimelineManifest {
  tag: string;
  fps: number;
  width: number;
  height: number;
  totalFrames: number;
  totalDurationSec: number;
  voices: {
    zh: string;
    en: string;
  };
  logoFile: string;
  scenes: TimelineScene[];
}
