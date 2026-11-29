"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = { children: ReactNode; className?: string; delay?: number };

/** Fades the element in smoothly once it is scrolled into view. */
export function Reveal({ children, className = "", delay = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    // Animations do not start until the cover has been opened
    const start = () => io.observe(el);
    if (document.documentElement.dataset.opened) start();
    else window.addEventListener("invitation:open", start, { once: true });
    return () => {
      window.removeEventListener("invitation:open", start);
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal${shown ? " reveal--in" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
