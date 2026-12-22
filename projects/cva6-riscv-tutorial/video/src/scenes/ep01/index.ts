import type React from "react";
import type { SceneProps } from "../../types";
import { Ch01S01 } from "./ch01_s01";
import { Ch03S02 } from "./ch03_s02";
import { Ch04S04 } from "./ch04_s04";
import { Ch05S02 } from "./ch05_s02";
import { Ch05S05 } from "./ch05_s05";
import { Ch07S01 } from "./ch07_s01";
import { Ch07S03 } from "./ch07_s03";
import { Ch08S01 } from "./ch08_s01";

export const EP01: Record<string, React.FC<SceneProps>> = {
  ch01_s01: Ch01S01,
  ch03_s02: Ch03S02,
  ch04_s04: Ch04S04,
  ch05_s02: Ch05S02,
  ch05_s05: Ch05S05,
  ch07_s01: Ch07S01,
  ch07_s03: Ch07S03,
  ch08_s01: Ch08S01,
};
