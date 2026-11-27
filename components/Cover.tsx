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

/** پاشش کاغذرنگی از مرکز (جای مُهر) */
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

/** بارش کاغذرنگی از بالای صفحه */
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
    // رویداد داخل همین کلیک فرستاده می‌شود تا مرورگر اجازه‌ی پخش موسیقی بدهد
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
              <svg viewBox="0 0 200 200" aria-hidden="true">
                <defs>
                  <radialGradient id="wax" cx="38%" cy="30%" r="78%">
                    <stop offset="0" stopColor="#fffdf8" />
                    <stop offset="0.55" stopColor="#f3e9da" />
                    <stop offset="1" stopColor="#d6c3a6" />
                  </radialGradient>
                  <radialGradient id="wax-inner" cx="42%" cy="36%" r="70%">
                    <stop offset="0" stopColor="#fbf5ea" />
                    <stop offset="1" stopColor="#eadcc6" />
                  </radialGradient>
                </defs>
                <path
                  d="M100 8c16-5 27 6 41 9 15 3 25 12 29 27 4 13 17 22 16 39-1 15 3 28-6 41-8 12-11 27-26 34-13 6-23 19-40 19-15 0-27-9-40-13-15-5-27-13-32-28-4-13-17-22-16-39 1-15-3-28 6-41 8-12 11-27 26-34 13-6 25-9 42-14z"
                  fill="url(#wax)"
                />
                <circle cx="100" cy="100" r="66" fill="url(#wax-inner)" />
                <circle
                  cx="100"
                  cy="100"
                  r="66"
                  fill="none"
                  stroke="#bfa57f"
                  strokeOpacity="0.5"
                  strokeWidth="2.500"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="62"
                  fill="none"
                  stroke="#fff"
                  strokeOpacity="0.8"
                  strokeWidth="1.500"
                />
              </svg>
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
