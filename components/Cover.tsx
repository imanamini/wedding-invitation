"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type Props = { groom: string; bride: string; prompt: string };
type Phase = "closed" | "opening" | "finished";

const COLORS = ["#c9a66b", "#e3cfa4", "#b08d57", "#f1e4c8", "#d8b98a", "#a98a5a"];
const PIECES = ["left", "right", "top", "bottom"] as const;

type Bit = {
  id: number;
  round: boolean;
  style: CSSProperties;
};

const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];

/** Confetti burst from the center (where the seal is) */
function makeBurst(): Bit[] {
  return Array.from({ length: 70 }, (_, id) => {
    const angle = Math.random() * Math.PI * 2;
    const dist = 90 + Math.random() * 300;
    return {
      id,
      round: Math.random() < 0.3,
      style: {
        "--confetti-color": pick(),
        "--confetti-x": `${Math.cos(angle) * dist}px`,
        "--confetti-y": `${Math.sin(angle) * dist - 40}px`,
        "--confetti-spin": `${(Math.random() - 0.5) * 900}deg`,
        "--confetti-duration": `${1.1 + Math.random() * 0.8}s`,
        "--confetti-delay": `${Math.random() * 0.12}s`,
      } as CSSProperties,
    };
  });
}

/** Confetti rain from the top of the screen */
function makeRain(): Bit[] {
  return Array.from({ length: 64 }, (_, id) => ({
    id,
    round: Math.random() < 0.3,
    style: {
      left: `${Math.random() * 100}%`,
      "--confetti-color": pick(),
      "--confetti-drift": `${(Math.random() - 0.5) * 130}px`,
      "--confetti-spin": `${(Math.random() - 0.5) * 1000}deg`,
      "--confetti-duration": `${2.1 + Math.random() * 0.8}s`,
      "--confetti-delay": `${0.25 + Math.random() * 0.7}s`,
    } as CSSProperties,
  }));
}

export function Cover({ groom, bride, prompt }: Props) {
  const [phase, setPhase] = useState<Phase>("closed");
  const [confetti, setConfetti] = useState<{ burst: Bit[]; rain: Bit[] } | null>(
    null,
  );
  const timers = useRef<number[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle("locked", phase !== "finished");
    return () => document.documentElement.classList.remove("locked");
  }, [phase]);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const t = timers.current;
    return () => t.forEach((id) => window.clearTimeout(id));
  }, []);

  const open = () => {
    if (phase !== "closed") return;
    // Dispatched inside this click so the browser allows the music to play
    document.documentElement.dataset.opened = "1";
    window.dispatchEvent(new Event("invitation:open"));
    setPhase("opening");
    setConfetti({ burst: makeBurst(), rain: makeRain() });
    timers.current.push(
      window.setTimeout(() => setPhase("finished"), 1250),
      window.setTimeout(() => setConfetti(null), 4200),
    );
  };

  return (
    <>
      {phase !== "finished" && (
        <button
          type="button"
          className={`envelope envelope--${phase}`}
          onClick={open}
          aria-label={prompt}
          autoFocus
        >
          <span className="envelope-backdrop" />
          <span className="envelope-art">
           <span className="envelope-canvas">
            {PIECES.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p}
                className={`envelope-piece envelope-piece--${p}`}
                src="/envelope.webp"
                alt=""
                draggable={false}
              />
            ))}

            <span className="envelope-seal" dir="ltr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/decor/envelope-seal.webp" alt="" draggable={false} />
              <span className="envelope-monogram">
                {groom.charAt(0)}
                <i>&amp;</i>
                {bride.charAt(0)}
              </span>
            </span>

            <span className="envelope-prompt" dir="rtl">
              {prompt}
            </span>
           </span>
          </span>
        </button>
      )}

      {confetti && (
        <div className="confetti" aria-hidden="true">
          <div className="confetti-burst">
            {confetti.burst.map((b) => (
              <span key={b.id} className={b.round ? "is-round" : ""} style={b.style} />
            ))}
          </div>
          <div className="confetti-rain">
            {confetti.rain.map((b) => (
              <span key={b.id} className={b.round ? "is-round" : ""} style={b.style} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
