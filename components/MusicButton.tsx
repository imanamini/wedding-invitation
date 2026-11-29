"use client";

import { useEffect, useRef, useState } from "react";

/**
 * موسیقی پس‌زمینه: با باز شدن کارت خودکار پخش می‌شود (مثل نمونه: تکرار، صدای ۵۰٪)
 * و با دکمه‌ی شناور قطع/وصل می‌شود. فایل تا باز شدن کارت دانلود نمی‌شود
 * تا پهنای باند اول کار صرف تصاویر صفحه شود. اگر فایل موسیقی پیدا نشود دکمه مخفی می‌ماند.
 */
export function MusicButton({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(true);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const a = audio.current;
    if (a) a.volume = 0.5;
    const start = () => {
      setOpened(true);
      audio.current?.play().catch(() => {});
    };
    window.addEventListener("invitation:open", start);
    return () => window.removeEventListener("invitation:open", start);
  }, []);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  };

  return (
    <>
      <audio
        ref={audio}
        src={src}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setAvailable(false)}
      />
      {available && opened && (
        <button
          type="button"
          className={`music${playing ? " music--on" : ""}`}
          onClick={toggle}
          aria-label={playing ? "توقف موسیقی" : "پخش موسیقی"}
        >
          <i />
          <i />
          <i />
          <i />
        </button>
      )}
    </>
  );
}
