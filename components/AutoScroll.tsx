"use client";

import { useEffect } from "react";

const INTERACTIVE =
  'img, button, a, input, textarea, select, video, audio, [role="dialog"]';

type Props = {
  /** Scroll speed (pixels per second) */
  speed?: number;
  /** Delay before starting after the card opens (milliseconds) */
  startDelay?: number;
};

/**
 * Slow automatic page scroll after the card is opened.
 * Touch, mouse wheel or keyboard input stops it; a click or tap on empty space
 * toggles it back on or off.
 */
export function AutoScroll({ speed = 50, startDelay = 2000 }: Props) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let timer = 0;
    let started = false;
    let finished = false;
    let paused = false;
    let last: number | undefined;
    let pos = 0;
    let wheel = 0;
    let pausedAt = 0;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const tick = (now: number) => {
      if (finished) return;
      if (paused) {
        last = undefined;
        raf = requestAnimationFrame(tick);
        return;
      }
      if (last === undefined) {
        last = now;
        pos = window.scrollY;
      }
      const dt = Math.min(now - last, 100);
      last = now;
      const max = maxScroll();
      pos = Math.min(pos + (dt / 1000) * speed, max);
      window.scrollTo(0, pos);
      if (pos >= max - 0.5) {
        finished = true;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const pause = () => {
      if (!started || finished || paused) return;
      paused = true;
      pausedAt = Date.now();
    };
    const resume = () => {
      if (!started || finished || !paused) return;
      wheel = 0;
      paused = false;
    };

    const onWheel = (e: WheelEvent) => {
      wheel += Math.abs(e.deltaY);
      if (wheel >= 50) pause();
    };
    const onKey = (e: KeyboardEvent) => {
      if (
        ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(
          e.key,
        )
      )
        pause();
    };
    const onClick = (e: MouseEvent) => {
      if (!started || finished) return;
      const target = e.target as Element | null;
      if (target?.closest(INTERACTIVE)) {
        pause();
        return;
      }
      // A touch already pauses; the click that immediately follows must not resume
      if (paused) {
        if (Date.now() - pausedAt > 400) resume();
      } else {
        pause();
      }
    };

    const start = () => {
      timer = window.setTimeout(() => {
        started = true;
        raf = requestAnimationFrame(tick);
      }, startDelay);
    };

    window.addEventListener("invitation:open", start, { once: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", pause, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);

    return () => {
      finished = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("invitation:open", start);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", pause);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, [speed, startDelay]);

  return null;
}
