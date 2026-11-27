"use client";

import { useState } from "react";

export function CopyAddress({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <button type="button" className="copy-address" onClick={copy}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {copied ? (
          <path d="M5 12.500l4.500 4.500L19 7.500" />
        ) : (
          <>
            <rect x="8.500" y="8.500" width="11" height="11" rx="2" />
            <path d="M15.500 5.500v-1a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h1" />
          </>
        )}
      </svg>
      <span aria-live="polite">{copied ? "آدرس کپی شد" : "کپی آدرس"}</span>
    </button>
  );
}
