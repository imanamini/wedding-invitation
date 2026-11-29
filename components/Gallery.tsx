"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const VISIBLE = 4;
const fa = (n: number) => n.toLocaleString("fa-IR");
/** Small version of a photo for the gallery grid (the full photo loads only in the lightbox) */
const thumb = (src: string) => src.replace("/photos/", "/photos/thumbs/");

export function Gallery({ images }: { images: string[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);
  const open = index !== null;
  const extra = images.length - VISIBLE;

  const step = useCallback(
    (d: number) =>
      setIndex((i) =>
        i === null ? i : (i + d + images.length) % images.length,
      ),
    [images.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    // Preload the previous and next photos so swiping has no delay
    for (const d of [1, -1]) {
      const i = (index + d + images.length) % images.length;
      new Image().src = images[i];
    }
    document.documentElement.classList.add("locked");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("locked");
    };
  }, [index, step, images]);

  return (
    <>
      <ul className="gallery-grid" dir="ltr">
        {images.slice(0, VISIBLE).map((src, i) => (
          <li key={src}>
            <button
              type="button"
              className="gallery-item"
              onClick={() => setIndex(i)}
              aria-label={`نمایش عکس ${fa(i + 1)}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb(src)} alt="" loading="lazy" decoding="async" />
              {i === VISIBLE - 1 && extra > 0 && (
                <span className="gallery-more">+{extra}</span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {open && (
        <div
          className="lightbox"
          dir="ltr"
          role="dialog"
          aria-modal="true"
          aria-label="گالری عکس"
          onClick={() => setIndex(null)}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={index}
            className="lightbox-img"
            src={images[index]}
            alt=""
            onClick={(e) => e.stopPropagation()}
          />

          <button
            type="button"
            className="lightbox-btn lightbox-close"
            aria-label="بستن"
            autoFocus
            onClick={() => setIndex(null)}
          >
            <svg viewBox="0 0 24 24">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <button
            type="button"
            className="lightbox-btn lightbox-prev"
            aria-label="عکس قبلی"
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
          >
            <svg viewBox="0 0 24 24">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            className="lightbox-btn lightbox-next"
            aria-label="عکس بعدی"
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
          >
            <svg viewBox="0 0 24 24">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <span className="lightbox-count">
            {fa(index + 1)} / {fa(images.length)}
          </span>
        </div>
      )}
    </>
  );
}
