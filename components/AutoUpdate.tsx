/**
 * گیت‌هاب پیجز و ابرآروان HTML را کش می‌کنند (و مرورگرهای داخل تلگرام/اینستاگرام گاهی بیشتر)،
 * پس مهمان ممکن است بعد از دیپلوی هنوز نسخه‌ی قبلی را ببیند.
 * این اسکریپت کوچک مستقیم داخل HTML قرار می‌گیرد (نه در باندل جاوااسکریپت) تا حتی اگر
 * HTML کهنه به فایل‌های JS حذف‌شده‌ی بیلد قبلی اشاره کند هم کار کند. هنگام باز شدن صفحه و
 * هر بار که کاربر به تب برمی‌گردد version.json را بدون کش می‌خواند و اگر نسخه‌ی جدیدتری
 * منتشر شده باشد، صفحه را با پارامتر ?v= تازه می‌کند تا کش مرورگر و CDN دور زده شود.
 */
const BUILD_ID = process.env.NEXT_PUBLIC_BUILD_ID ?? "";

function updater(current: string) {
  var KEY = "auto-update:reloaded-to";
  var url = new URL(location.href);
  if (url.searchParams.has("v")) {
    url.searchParams.delete("v");
    history.replaceState(history.state, "", url);
  }
  var busy = false;
  function check() {
    if (busy || document.visibilityState === "hidden") return;
    busy = true;
    fetch("/version.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (d) {
        var id = d && d.buildId;
        if (!id || id === current) return;
        // جلوگیری از حلقه‌ی بی‌نهایت اگر حتی بعد از رفرش هم HTML قدیمی برگشت
        try {
          if (sessionStorage.getItem(KEY) === id) return;
          sessionStorage.setItem(KEY, id);
        } catch (e) {
          return;
        }
        var next = new URL(location.href);
        next.searchParams.set("v", id.slice(0, 12));
        location.replace(next);
      })
      .catch(function () {})
      .then(function () {
        busy = false;
      });
  }
  check();
  document.addEventListener("visibilitychange", check);
  addEventListener("pageshow", function (e) {
    if (e.persisted) check(); // بازگشت از bfcache
  });
}

export function AutoUpdate() {
  if (process.env.NODE_ENV !== "production" || !BUILD_ID) return null;
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `(${updater.toString()})(${JSON.stringify(BUILD_ID)})`,
      }}
    />
  );
}
