import React from "react";
import { Appear, cueAt, Stage, T } from "../../components/kit";
import { THEME } from "../../theme";
import type { SceneProps } from "../../types";
import { goodBoot, provisionBoot } from "./boots";
import { lineOf, secondsBetween, SecureBoot, TERM_BOTTOM, TX } from "./secure_boot";

/* Boots 1 and 2 of the recording. */
export const Ch07S05: React.FC<SceneProps> = ({ scene, lang }) => {
  const zh = lang === "zh";
  const at = (z: string, e: string) => cueAt(scene, zh ? z : e);
  const hash = at("把公鑰雜湊", "burns the key hash");
  const enable = at("啟用位元寫進", "the enable bit into");
  const first = provisionBoot({
    start: at("第一次", "First boot"),
    unchecked: at("檢查還沒啟用", "checking is off"),
    program: at("燒錄程式", "provisioning program"),
    hash,
    enable,
  });
  const good = {
    start: at("第二次", "Second boot"),
    enabled: at("檢查啟用了", "checking is on"),
    header: at("標頭正確", "header is valid"),
    hash: at("公鑰相符", "key matches the OTP"),
    signature: at("signature OK", "signature OK"),
    lock: at("上鎖", "sets its locks"),
    run: at("然後才執行", "only then"),
    fault: at("load access fault", "load access fault"),
  };
  const second = goodBoot(good);
  const waited = Math.round(secondsBetween(1, lineOf(1, "verifying the signature"), lineOf(1, "signature OK")));

  return (
    <Stage scene={scene}>
      <SecureBoot
        lang={lang}
        boots={[first.boot, second.boot]}
        runs={[first.run, second.run]}
        results={[enable + 1, good.fault + 0.6]}
        hashBurned={hash}
        enableBurned={enable}
        sweep={at("連續開機五次", "five times in a row")}
        accessFault={good.fault}
      >
        <Appear at={good.signature}>
          <T x={TX} y={TERM_BOTTOM + 34} size={24} color={THEME.textSecondary}>
            {zh ? `驗證簽章這一步，在 RTL 模擬裡等了約 ${waited} 秒，這裡剪短` : `Verifying the signature took about ${waited} s in the RTL simulation; cut short here`}
          </T>
        </Appear>
      </SecureBoot>
    </Stage>
  );
};
