"use client";

import { useEffect, useState } from "react";

const FA = "۰۱۲۳۴۵۶۷۸۹";
const fa = (n: number, pad = 1) =>
  String(n)
    .padStart(pad, "0")
    .replace(/\d/g, (d) => FA[+d]);

type Props = {
  /** Event start and end times (ISO with time zone) */
  start: string;
  end: string;
  title: string;
  location: string;
};

/** Live countdown to the start of the celebration plus an add-to-calendar button */
export function Countdown({ start, end, title, location }: Props) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const startMs = new Date(start).getTime();
  const endMs = new Date(end).getTime();
  const left = now === null ? null : startMs - now;

  const addToCalendar = () => {
    const stamp = (ms: number) =>
      new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const esc = (s: string) => s.replace(/([,;\\])/g, "\\$1");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//wedding-invitation//FA",
      "BEGIN:VEVENT",
      `UID:${startMs}@wedding-invitation`,
      `DTSTAMP:${stamp(Date.now())}`,
      `DTSTART:${stamp(startMs)}`,
      `DTEND:${stamp(endMs)}`,
      `SUMMARY:${esc(title)}`,
      `LOCATION:${esc(location)}`,
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      `DESCRIPTION:${esc(title)}`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(
      new Blob([ics], { type: "text/calendar;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "wedding.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  let body;
  if (left !== null && left <= 0) {
    body = (
      <p className="countdown-done">
        {now! < endMs ? "جشن آغاز شده است" : "به یاد ماندنی‌ترین شب ما"}
        <span aria-hidden="true"> ♡</span>
      </p>
    );
  } else {
    const s = left === null ? null : Math.floor(left / 1000);
    const days = s === null ? null : Math.floor(s / 86400);
    const parts =
      s === null
        ? null
        : [
            Math.floor((s % 86400) / 3600),
            Math.floor((s % 3600) / 60),
            s % 60,
          ];
    body = (
      <>
        <p className="countdown-title">تا آغاز جشن</p>
        <p className="countdown-days">
          <span className="countdown-num">
            {days === null ? "··" : fa(days)}
          </span>
          <span className="countdown-unit">روز</span>
        </p>
        <div className="countdown-clock" dir="ltr" aria-hidden={s === null}>
          {["ساعت", "دقیقه", "ثانیه"].map((label, i) => (
            <span key={label} className="countdown-cell">
              <b>{parts ? fa(parts[i], 2) : "··"}</b>
              <small>{label}</small>
            </span>
          ))}
        </div>
      </>
    );
  }

  return (
    <div className="countdown">
      <div role="timer" aria-live="off">
        {body}
      </div>
      {(left === null || left > 0) && (
        <button type="button" className="calendar-btn" onClick={addToCalendar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4" y="5.500" width="16" height="14.500" rx="2.500" />
            <path d="M4 10h16M8.500 3.500v4M15.500 3.500v4M12 12.800v4M10 14.800h4" />
          </svg>
          افزودن به تقویم
        </button>
      )}
    </div>
  );
}
