export type Lang = "zh" | "en";

export interface Cue {
  start: number;
  end: number;
  text: string;
}

export interface Scene {
  id: string;
  chapterNum: number;
  chapterTitle: string;
  title: string;
  bullets: string[];
  startFrame: number;
  durationInFrames: number;
  cues: Cue[];
}

export interface Timeline {
  episode: string;
  lang: string;
  estimated: boolean;
  fps: number;
  width: number;
  height: number;
  totalFrames: number;
  logoFile: string;
  scenes: Scene[];
}

export interface SceneProps {
  scene: Scene;
  lang: Lang;
}
