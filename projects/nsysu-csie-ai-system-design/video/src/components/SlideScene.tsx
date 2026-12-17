import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { AnimMap, DeckSlide, TimelineScene } from "../types";

/**
 * Renders one slide of the live HTML deck (same markup/CSS/SVG as build_web_deck.py) and drives it
 * deterministically per frame:
 *  - `.frag` elements fade/slide in at the narration-locked reveal times from timeline_*.json;
 *  - every CSS animation is paused and seeked (Web Animations API), so parallel / out-of-order frame
 *    rendering always yields the same picture.
 */

export const VIDEO_CSS_OVERRIDES = `
.vstage { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; overflow: hidden; background: var(--bg-deep); }
.vstage .frag { transition: none !important; }
.vstage .frag-audio-btn, .vstage .btn-replay-intro { display: none !important; }
`;

const FADE_SEC = 0.45;
const INTRO_FRAMES = 300; // nsysu-sizihwan-intro.mp4 is 10.0 s @ 30 fps

function mapAnimTime(anim: AnimMap, t: number): number {
  const pts: [number, number][] = [[0, anim.start], ...anim.keys];
  if (t <= 0) return anim.start;
  for (let i = 1; i < pts.length; i++) {
    const [s0, a0] = pts[i - 1];
    const [s1, a1] = pts[i];
    if (t <= s1) {
      if (s1 - s0 < 1e-6) return a1;
      return a0 + ((t - s0) / (s1 - s0)) * (a1 - a0);
    }
  }
  const [sl, al] = pts[pts.length - 1];
  return anim.after === "run" ? al + (t - sl) : al;
}

interface AnimInfo {
  delays: number[];
  durations: number[];
}
const ANIM_INFO = new WeakMap<Element, AnimInfo>();
const ANIM_ELEMS = new WeakMap<Element, Element[]>();

function parseTimes(v: string): number[] {
  return v.split(",").map((x) => {
    const s = x.trim();
    return s.endsWith("ms") ? parseFloat(s) / 1000 : parseFloat(s);
  });
}

/** Elements under root that carry a CSS animation (cached; original timing captured before any override). */
function animatedElements(root: Element): Element[] {
  let list = ANIM_ELEMS.get(root);
  if (!list) {
    list = [];
    for (const el of Array.from(root.querySelectorAll("*"))) {
      const cs = getComputedStyle(el);
      if (cs.animationName && cs.animationName !== "none") {
        ANIM_INFO.set(el, { delays: parseTimes(cs.animationDelay), durations: parseTimes(cs.animationDuration) });
        list.push(el);
      }
    }
    ANIM_ELEMS.set(root, list);
  }
  return list;
}

function animInfo(el: Element): AnimInfo {
  return ANIM_INFO.get(el) ?? { delays: [0], durations: [0] };
}

function orderedFrags(root: HTMLElement): Element[] {
  return Array.from(root.querySelectorAll(".frag"))
    .map((el, dom) => ({ el, order: Number((el as HTMLElement).dataset?.fragOrder ?? el.getAttribute("data-frag-order") ?? 0), dom }))
    .sort((a, b) => a.order - b.order || a.dom - b.dom)
    .map((x) => x.el);
}

const CoverVideo: React.FC<{ src: string }> = ({ src }) => {
  const frame = useCurrentFrame();
  const opacity = 0.62 * interpolate(frame, [INTRO_FRAMES - 30, INTRO_FRAMES - 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <OffthreadVideo
      src={staticFile(src)}
      muted
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity }}
    />
  );
};

export const SlideScene: React.FC<{
  slide: DeckSlide;
  scene: TimelineScene;
  staticPrefix: string;
  introVideo: string | null;
  stagger: number;
}> = ({ slide, scene, staticPrefix, introVideo, stagger }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLDivElement>(null);
  const [coverSlot, setCoverSlot] = useState<HTMLElement | null>(null);
  const [readyHandle] = useState(() => delayRender(`slide ${slide.id} assets`));

  const html = useMemo(() => {
    const esc = staticPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return slide.html.replace(new RegExp(`${esc}([^"'\\s)]+)`, "g"), (_m, p: string) => staticFile(p));
  }, [slide.html, staticPrefix]);

  // frag index -> reveal second (init frags are visible from the first frame)
  const revealSec = useMemo(() => {
    const m = new Map<number, number>();
    for (const i of scene.init) m.set(i, -10);
    for (const r of scene.reveals) r.frags.forEach((fi, j) => m.set(fi, r.sec + j * stagger));
    return m;
  }, [scene.init, scene.reveals, stagger]);

  // One-time: wait for images + fonts, mount the cover video slot
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (introVideo) {
      const bg = root.querySelector(".cover-bg");
      if (bg) {
        let slot = bg.querySelector(".vcover-slot") as HTMLElement | null;
        if (!slot) {
          slot = document.createElement("div");
          slot.className = "vcover-slot";
          slot.style.cssText = "position:absolute;inset:0;";
          bg.insertBefore(slot, bg.querySelector(".cover-scrim"));
        }
        setCoverSlot(slot);
      }
    }
    const imgs = Array.from(root.querySelectorAll("img"));
    Promise.all(
      imgs.map((img) =>
        img.complete
          ? img.decode().catch(() => undefined)
          : new Promise<void>((res) => {
              img.addEventListener("load", () => res(), { once: true });
              img.addEventListener("error", () => res(), { once: true });
            }),
      ),
    )
      .then(() => document.fonts.ready)
      .then(() => continueRender(readyHandle));
  }, [introVideo, readyHandle]);

  // Every frame: frag states + seek all CSS animations
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const t = frame / fps;
    const frags = orderedFrags(root);
    const fragReveal = new Map<Element, number>();
    frags.forEach((el, i) => {
      const r = revealSec.get(i);
      const h = el as HTMLElement | SVGElement;
      if (r === undefined || t < r) {
        h.classList.remove("visible");
        h.style.setProperty("opacity", "0");
        h.style.setProperty("transform", "translateY(14px)");
        return;
      }
      fragReveal.set(el, r);
      const p = Math.min(1, Math.max(0, (t - r) / FADE_SEC));
      const e = 1 - Math.pow(1 - p, 3);
      h.classList.add("visible");
      if (e >= 1) {
        h.style.removeProperty("opacity");
        h.style.removeProperty("transform");
      } else {
        h.style.setProperty("opacity", e.toFixed(3));
        h.style.setProperty("transform", `translateY(${((1 - e) * 14).toFixed(2)}px)`);
      }
    });

    // Seek every CSS animation with the paused + negative-delay technique (main-thread style, so the
    // screenshot always reflects it). Per element, keep its original per-animation delays/durations.
    for (const el of animatedElements(root)) {
      const info = animInfo(el);
      const fragEl = el.closest(".frag");
      const delays = info.delays.map((d, i) => {
        const dur = info.durations[i];
        let local: number;
        if (fragEl) {
          // animation inside a frag starts when that frag is revealed (waits at 0 while hidden)
          const r = fragReveal.get(fragEl);
          local = r === undefined ? 0 : t - Math.max(0, r);
        } else if (scene.anim && (dur >= 10 || d >= 10)) {
          local = mapAnimTime(scene.anim, t);
        } else {
          local = t;
        }
        return `${(d - Math.max(0, local)).toFixed(4)}s`;
      });
      const h = el as HTMLElement | SVGElement;
      h.style.setProperty("animation-delay", delays.join(", "));
      h.style.setProperty("animation-play-state", "paused");
    }
  }, [frame, fps, revealSec, scene.anim]);

  return (
    <AbsoluteFill>
      <div ref={ref} className="vstage" dangerouslySetInnerHTML={{ __html: html }} />
      {introVideo && coverSlot
        ? createPortal(
            <Sequence durationInFrames={INTRO_FRAMES} layout="none">
              <CoverVideo src={introVideo} />
            </Sequence>,
            coverSlot,
          )
        : null}
    </AbsoluteFill>
  );
};
