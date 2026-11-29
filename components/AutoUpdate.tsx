/**
 * Hosts, CDNs and in-app browsers (Telegram, Instagram) may cache the HTML, so a guest
 * can still see the previous version after a deploy.
 * This small script is inlined into the HTML (not the JS bundle) so it still runs even if
 * stale HTML points at JS chunks that a newer build has removed. On page load and whenever
 * the tab becomes visible again it reads version.json uncached, and if a newer build has
 * been published it reloads with a ?v= query to bypass the browser and CDN caches.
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
        // Avoid an endless loop if the reload still returns the old HTML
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
    if (e.persisted) check(); // Restored from the bfcache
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
