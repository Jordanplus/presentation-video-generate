import type React from "react";
import ep01En from "./data/timeline_ep01_en.json";
import ep01Zh from "./data/timeline_ep01_zh.json";
import { EP01 } from "./scenes/ep01";
import type { Lang, SceneProps, Timeline } from "./types";

export type EpisodeId = "ep01";

export const EPISODES: Record<EpisodeId, { timeline: Record<Lang, Timeline>; scenes: Record<string, React.FC<SceneProps>> }> = {
  ep01: { timeline: { zh: ep01Zh, en: ep01En }, scenes: EP01 },
};
