"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Background music: starts automatically when the card is opened (looping, 50% volume)
 * and is toggled with the floating button. The file is not downloaded until the card is
 * opened, so early bandwidth goes to the page images. The button stays hidden if the file is missing.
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
