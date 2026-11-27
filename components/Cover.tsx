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
              <svg viewBox="0 0 200 200" aria-hidden="true">
                <defs>
                  <radialGradient id="wax" cx="36%" cy="28%" r="80%">
                    <stop offset="0" stopColor="#fffefb" />
                    <stop offset="0.5" stopColor="#f4eadb" />
                    <stop offset="1" stopColor="#cdb898" />
                  </radialGradient>
                  <radialGradient id="wax-inner" cx="40%" cy="32%" r="75%">
                    <stop offset="0" stopColor="#fdf8ef" />
                    <stop offset="1" stopColor="#e6d6bd" />
                  </radialGradient>
                  <linearGradient id="wax-ring" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#ffffff" />
                    <stop offset="1" stopColor="#b9a17c" />
                  </linearGradient>
                  <filter id="wax-blur" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="5" />
                  </filter>
                </defs>
                <path d="M186.0 100.0Q201.0 124.9 176.1 140.0Q177.8 169.0 148.9 170.8Q136.9 197.2 110.4 185.4Q87.5 203.2 69.5 180.4Q40.9 185.6 35.6 157.0Q7.9 148.3 16.5 120.6Q-4.0 100.0 16.5 79.4Q7.9 51.7 35.6 43.0Q40.9 14.4 69.5 19.6Q87.5 -3.2 110.4 14.6Q136.9 2.8 148.9 29.2Q177.8 31.0 176.1 60.0Q201.0 75.1 186.0 100.0Z" fill="url(#wax)" />
                <path
                  d="M186.0 100.0Q201.0 124.9 176.1 140.0Q177.8 169.0 148.9 170.8Q136.9 197.2 110.4 185.4Q87.5 203.2 69.5 180.4Q40.9 185.6 35.6 157.0Q7.9 148.3 16.5 120.6Q-4.0 100.0 16.5 79.4Q7.9 51.7 35.6 43.0Q40.9 14.4 69.5 19.6Q87.5 -3.2 110.4 14.6Q136.9 2.8 148.9 29.2Q177.8 31.0 176.1 60.0Q201.0 75.1 186.0 100.0Z"
                  fill="none"
                  stroke="#fff"
                  strokeOpacity="0.7"
                  strokeWidth="2"
                  transform="translate(-1.5 -1.5)"
                />
                <circle cx="100" cy="100" r="70" fill="#b9a17c" opacity="0.55" />
                <circle cx="100" cy="100" r="68" fill="url(#wax-inner)" />
                <circle
                  cx="100"
                  cy="100"
                  r="63"
                  fill="none"
                  stroke="url(#wax-ring)"
                  strokeWidth="2.5"
                  opacity="0.9"
                />
                <ellipse
                  cx="70"
                  cy="52"
                  rx="34"
                  ry="14"
                  fill="#fff"
                  opacity="0.75"
                  transform="rotate(-32 70 52)"
                  filter="url(#wax-blur)"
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
