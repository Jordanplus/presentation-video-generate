import type React from "react";
import ep01En from "./data/timeline_ep01_en.json";
import ep01Zh from "./data/timeline_ep01_zh.json";
import ep03En from "./data/timeline_ep03_en.json";
import ep03Zh from "./data/timeline_ep03_zh.json";
import ep05En from "./data/timeline_ep05_en.json";
import ep05Zh from "./data/timeline_ep05_zh.json";
import { EP01 } from "./scenes/ep01";
import { EP03 } from "./scenes/ep03";
import { EP05 } from "./scenes/ep05";
import type { Lang, SceneProps, Timeline } from "./types";

export type EpisodeId = "ep01" | "ep03" | "ep05";

export const EPISODES: Record<EpisodeId, { timeline: Record<Lang, Timeline>; scenes: Record<string, React.FC<SceneProps>> }> = {
  ep01: { timeline: { zh: ep01Zh, en: ep01En }, scenes: EP01 },
  ep03: { timeline: { zh: ep03Zh, en: ep03En }, scenes: EP03 },
  ep05: { timeline: { zh: ep05Zh, en: ep05En }, scenes: EP05 },
};
