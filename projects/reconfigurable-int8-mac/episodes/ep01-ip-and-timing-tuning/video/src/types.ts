export type VisualType = "ai_illustration" | "diagram" | "hybrid";
export type EditionLang = "zh" | "en";

export interface SceneCue {
  start: number;
  end: number;
  text: string;
}

export interface TimelineScene {
  id: string;
  chapterNum: number;
  chapterTitle: string;
  visualType: VisualType;
  onScreenTitle: string;
  onScreenBullets: string[];
  startFrame: number;
  durationInFrames: number;
  startSec: number;
  durationSec: number;
  audioDurationSec: number;
  leadInSec: number;
  illustrationFile: string | null;
  zhCues?: SceneCue[];
  enCues?: SceneCue[];
}

export interface TimelineManifest {
  tag: string;
  lang: EditionLang;
  fps: number;
  width: number;
  height: number;
  totalFrames: number;
  totalDurationSec: number;
  voice: string;
  logoFile: string;
  scenes: TimelineScene[];
}
