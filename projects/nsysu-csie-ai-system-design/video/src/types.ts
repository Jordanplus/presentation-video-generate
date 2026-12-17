export type EditionLang = "zh" | "en";

export interface DeckFrag {
  dom: number;
  order: number;
  cls: string;
  text: string;
}

export interface DeckSlide {
  id: string;
  index: number;
  layout: string;
  chapterNum: number | null;
  html: string;
  frags: DeckFrag[];
}

export interface DeckData {
  lang: EditionLang;
  staticPrefix: string;
  css: string;
  slides: DeckSlide[];
  introVideo: string | null;
  logoFile: string | null;
}

export interface Reveal {
  sec: number;
  frags: number[];
  at: string;
}

export interface AnimMap {
  start: number;
  keys: [number, number][];
  after: "run" | "hold";
}

export interface TimelineScene {
  id: string;
  slideIndex: number;
  chapterNum: number;
  chapterTitle: string;
  startFrame: number;
  durationInFrames: number;
  startSec: number;
  durationSec: number;
  leadInSec: number;
  speechSec: number;
  init: number[];
  reveals: Reveal[];
  anim: AnimMap | null;
  inserts: { sec: number; dur: number; audio: string }[];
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
  revealStagger: number;
  scenes: TimelineScene[];
}
