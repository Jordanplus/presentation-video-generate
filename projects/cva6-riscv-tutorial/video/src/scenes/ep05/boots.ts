/* What each of the first two boots shows, given when: ch07_s05 plays them, ch07_s06 begins with the end of the second. */
import { lineOf, type Boot } from "./secure_boot";
import type { Step } from "../../components/Replay";

interface Play {
  boot: Boot;
  run: { boot: number; at: number; steps: Step[] };
}

export function provisionBoot(t: { start: number; unchecked: number; program: number; hash: number; enable: number }): Play {
  const l = (part: string) => lineOf(0, part);
  return {
    boot: {
      image: 0,
      at: t.start,
      steps: {
        reset: [t.start + 0.3, "ok"],
        otp: [t.unchecked, "ok"],
        header: [t.unchecked + 0.3, "skip"],
        hash: [t.unchecked + 0.3, "skip"],
        sig: [t.unchecked + 0.3, "skip"],
        lock: [t.unchecked + 0.3, "skip"],
        run: [t.program, "ok"],
      },
    },
    run: {
      boot: 0,
      at: t.start,
      steps: [
        { at: t.start + 0.3, lines: [l("CVA6 secure boot ROM")] },
        { at: t.unchecked, lines: [l("secure boot disabled")] },
        { at: t.program, lines: [l("programming the OTP")] },
        { at: t.hash, lines: [l("PASS 1")] },
        { at: t.enable, every: 0.5, lines: [l("PASS 2"), l("done, all checks passed")] },
      ],
    },
  };
}

export function goodBoot(t: { start: number; enabled: number; header: number; hash: number; signature: number; lock: number; run: number; fault: number }): Play {
  const l = (part: string) => lineOf(1, part);
  return {
    boot: {
      image: 1,
      at: t.start,
      steps: {
        reset: [t.start + 0.3, "ok"],
        otp: [t.enabled, "ok"],
        header: [t.header, "ok"],
        hash: [t.hash, "ok"],
        sig: [t.signature, "ok"],
        lock: [t.lock, "ok"],
        run: [t.run, "ok"],
      },
      compared: t.hash,
      locked: t.lock,
    },
    run: {
      boot: 1,
      at: t.start,
      steps: [
        { at: t.start + 0.3, lines: [l("CVA6 secure boot ROM")] },
        { at: t.enabled, lines: [l("secure boot enabled")] },
        { at: t.header, lines: [l("rom: public key hash ")] },
        { at: t.hash, lines: [l("public key matches")] },
        { at: t.signature, lines: [l("signature OK")] },
        { at: t.lock, lines: [l("OTP and PMP locked")] },
        { at: t.run, lines: [l("running in M mode")] },
        { at: t.fault, lines: [l("load access fault")] },
      ],
    },
  };
}
