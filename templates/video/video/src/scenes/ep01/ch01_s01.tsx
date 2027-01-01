import React from "react";
import { Appear, Box, cueAt, Stage, T, W } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";

export const Ch01S01: React.FC<SceneProps> = ({ scene, lang }) => {
  const showDetail = cueAt(
    scene,
    lang === "zh" ? "修改腳本並完成檢查後" : "After editing the script"
  );

  return (
    <Stage scene={scene}>
      <Box x={204} y={140} w={W - 408} h={340} color={THEME.borderGlow} fill={THEME.bgCardSolid} />
      <T x={W / 2} y={240} size={42} weight={700} anchor="middle" color={THEME.cyan}>
        {scene.bullets[0] ?? ""}
      </T>
      <Appear at={showDetail}>
        <T x={W / 2} y={350} size={34} weight={600} anchor="middle" color={THEME.emerald}>
          {scene.bullets[1] ?? ""}
        </T>
      </Appear>
    </Stage>
  );
};
