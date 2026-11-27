"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DriedFlower } from "./decor";

type Props = { groom: string; bride: string; subtitle: string; button: string };
type Phase = "idle" | "opening" | "away" | "done";

const COLORS = ["#b9a08a", "#d9bd8e", "#a08c7f", "#c9a063", "#8d7a6f"];
const LEAF =
  "M17 8C8 10 5.900 16.170 3.820 21.340l1.890.660.950-2.300c.480.170.980.300 1.340.300C19 20 22 3 22 3c-1 2-8 2.250-13 3.250S2 11.500 2 13.500s1.750 3.750 1.750 3.750C7 8 17 8 17 8z";

/** برگ‌های آرامِ در حال ریزش در پس‌زمینه (مقادیر ثابت تا SSR و کلاینت یکی باشند) */
const AMBIENT = [
  { x: 8, size: 14, dur: 21, delay: -3, sway: 24, c: 0 },
  { x: 17, size: 19, dur: 24, delay: -14, sway: -18, c: 1 },
  { x: 27, size: 12, dur: 19, delay: -8, sway: 12, c: 2 },
  { x: 36, size: 22, dur: 26, delay: -20, sway: -26, c: 3 },
  { x: 45, size: 15, dur: 20, delay: -1, sway: 20, c: 1 },
  { x: 54, size: 11, dur: 23, delay: -11, sway: -10, c: 0 },
  { x: 63, size: 20, dur: 25, delay: -17, sway: 28, c: 4 },
  { x: 71, size: 13, dur: 18, delay: -6, sway: -22, c: 1 },
  { x: 79, size: 17, dur: 22, delay: -13, sway: 16, c: 2 },
  { x: 86, size: 23, dur: 26, delay: -22, sway: -14, c: 3 },
  { x: 92, size: 12, dur: 19, delay: -4, sway: 10, c: 0 },
  { x: 96, size: 18, dur: 24, delay: -9, sway: -24, c: 1 },
];

type Burst = {
  id: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
  rotStart: number;
  rotEnd: number;
  delay: number;
};

function makeBurst(): Burst[] {
  return Array.from({ length: 32 }, (_, id) => {
    const angle = (2 * Math.PI * id) / 32 + (Math.random() - 0.5) * 0.4;
    const dist = (25 + 60 * Math.random()) * 5;
    return {
      id,
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist,
      size: 10 + 16 * Math.random(),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rotStart: (Math.random() - 0.5) * 30,
      rotEnd: (Math.random() - 0.5) * 360,
      delay: 0.15 * Math.random(),
    };
  });
}

/** صدای زنگ ملایم هنگام باز شدن کارت */
function chime() {
  try {
    const Ctx: typeof AudioContext =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctx();
    const t0 = ctx.currentTime;
    const note = (freq: number, at: number, gain: number, len: number) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, at);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(gain, at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, at + len);
      osc.connect(g).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + len);
    };
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      note(f, t0 + 0.1 * i, 0.035 - 0.005 * i, 1.8),
    );
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) =>
      note(f, t0 + 1.2 + 0.06 * i, 0.022, 0.6),
    );
    window.setTimeout(() => ctx.close().catch(() => {}), 3500);
  } catch {
    /* بدون صدا ادامه می‌دهیم */
  }
}

export function Cover({ groom, bride, subtitle, button }: Props) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [burst, setBurst] = useState<Burst[]>([]);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle("locked", phase !== "done");
    return () => document.documentElement.classList.remove("locked");
  }, [phase]);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const t = timers.current;
    return () => t.forEach((id) => window.clearTimeout(id));
  }, []);

  if (phase === "done") return null;

  const open = () => {
    if (phase !== "idle") return;
    // رویداد داخل همین کلیک فرستاده می‌شود تا مرورگر اجازه‌ی پخش موسیقی بدهد
    document.documentElement.dataset.opened = "1";
    window.dispatchEvent(new Event("invitation:open"));
    chime();
    setPhase("opening");
    timers.current.push(
      window.setTimeout(() => {
        setBurst(makeBurst());
        setPhase("away");
      }, 500),
      window.setTimeout(() => setPhase("done"), 1400),
    );
  };

  return (
    <div className={`cover cover--${phase}`} dir="ltr">
      <div className="petals" aria-hidden="true">
        {AMBIENT.map((p, i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            style={
              {
                left: `${p.x}%`,
                width: p.size,
                height: p.size,
                color: COLORS[p.c],
                animationDuration: `${p.dur}s`,
                animationDelay: `${p.delay}s`,
                "--sway": `${p.sway}px`,
              } as CSSProperties
            }
          >
            <path d={LEAF} fill="currentColor" />
          </svg>
        ))}
      </div>

      {burst.length > 0 && (
        <div className="burst" aria-hidden="true">
          {burst.map((b) => (
            <svg
              key={b.id}
              viewBox="0 0 24 24"
              style={
                {
                  width: b.size,
                  height: b.size,
                  color: b.color,
                  animationDelay: `${b.delay}s`,
                  "--dx": `${b.dx}px`,
                  "--dy": `${b.dy}px`,
                  "--rot-start": `${b.rotStart}deg`,
                  "--rot-end": `${b.rotEnd}deg`,
                } as CSSProperties
              }
            >
              <path d={LEAF} fill="currentColor" />
            </svg>
          ))}
        </div>
      )}

      <div className="cover-card">
        <DriedFlower className="cover-flower cover-flower--l" seed={5} />
        <DriedFlower className="cover-flower cover-flower--r" seed={17} />

        <span className="cover-seal" aria-hidden="true">
          <span className="cover-heart">
            <svg viewBox="0 0 24 24">
              <path
                d="M12 20.500s-7.500-4.700-7.500-10.200A4.300 4.300 0 0 1 12 7.700a4.300 4.300 0 0 1 7.500 2.600c0 5.500-7.500 10.200-7.500 10.200z"
                fill="currentColor"
              />
            </svg>
          </span>
          {phase !== "idle" && <span className="cover-ring" />}
        </span>

        <p className="cover-names">
          <span>{groom}</span>
          <span className="cover-amp">&amp;</span>
          <span>{bride}</span>
        </p>

        <div className="ornament ornament--cover" aria-hidden="true">
          <span />❦<span />
        </div>

        <p className="cover-sub">{subtitle}</p>

        <button
          type="button"
          className="cover-open"
          onClick={open}
          aria-busy={phase !== "idle"}
          autoFocus
        >
          {button}
        </button>
      </div>
    </div>
  );
}
