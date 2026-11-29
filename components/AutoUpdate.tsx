"use client";

import { useEffect } from "react";

const CURRENT = process.env.NEXT_PUBLIC_BUILD_ID;
const RELOADED_KEY = "auto-update:reloaded-to";

/**
 * گیت‌هاب پیجز HTML را تا ۱۰ دقیقه کش می‌کند (و مرورگرهای داخل تلگرام/اینستاگرام گاهی بیشتر)،
 * پس مهمان ممکن است بعد از دیپلوی هنوز نسخه‌ی قبلی را ببیند.
 * این کامپوننت هنگام باز شدن صفحه و هر بار که کاربر به تب برمی‌گردد version.json را
 * بدون کش می‌خواند و اگر نسخه‌ی جدیدتری منتشر شده باشد، صفحه را با پارامتر ?v= تازه می‌کند
 * تا هم کش مرورگر و هم کش CDN دور زده شود.
 */
export function AutoUpdate() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !CURRENT) return;

    // پارامتر v را که برای دور زدن کش اضافه شده بود از آدرس پاک کن
    const url = new URL(window.location.href);
    if (url.searchParams.has("v")) {
      url.searchParams.delete("v");
      window.history.replaceState(null, "", url);
    }

    let checking = false;
    const check = async () => {
      if (checking || document.visibilityState !== "visible") return;
      checking = true;
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) return;
        const { buildId } = (await res.json()) as { buildId?: string };
        if (!buildId || buildId === CURRENT) return;
        // جلوگیری از حلقه‌ی بی‌نهایت اگر حتی بعد از رفرش هم HTML قدیمی برگشت
        if (sessionStorage.getItem(RELOADED_KEY) === buildId) return;
        sessionStorage.setItem(RELOADED_KEY, buildId);
        const next = new URL(window.location.href);
        next.searchParams.set("v", buildId.slice(0, 12));
        window.location.replace(next);
      } catch {
        // آفلاین یا خطای شبکه — بی‌صدا رد شو
      } finally {
        checking = false;
      }
    };

    check();
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", check); // بازگشت از bfcache
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", check);
    };
  }, []);

  return null;
}
