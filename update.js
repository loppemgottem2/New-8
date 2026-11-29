// Auto-update: on every visit (and when you come back to the tab) compare the
// browser's cached copies of the site files with fresh ones from the server.
// If anything changed, refresh the cache and reload so you always get the newest version.
(() => {
  const FILES = [location.pathname, "space.css", "space.js", "tools.js", "ads.js", "config.js", (document.currentScript && document.currentScript.getAttribute("src")) || "update.js"];
  const root = document.documentElement;
  const reveal = () => root.classList.remove("checking");
  setTimeout(reveal, 2500); // never keep the page hidden for long, even on slow connections
  let busy = false;

  async function check() {
    if (busy) return; busy = true;
    try {
      let changed = false, newest = 0;
      await Promise.all(FILES.map(async f => {
        const fresh = await fetch(f, { cache: "no-store" });
        if (!fresh.ok) return;
        const lm = Date.parse(fresh.headers.get("last-modified")); if (lm > newest) newest = lm;
        const [a, b] = await Promise.all([fresh.text(), fetch(f, { cache: "force-cache" }).then(r => r.text())]);
        if (a !== b) { changed = true; await fetch(f, { cache: "reload" }); } // overwrite the stale cached copy
      }));
      window.__ver = newest;
      const setVer = () => { const v = document.getElementById("ver"); if (v && newest) v.textContent = "Updated " + new Date(newest).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }); };
      document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", setVer) : setVer();
      if (changed) {
        let last = 0; try { last = +sessionStorage.getItem("tg-upd") || 0; } catch {}
        if (Date.now() - last > 20000) { // guard against reload loops
          try { sessionStorage.setItem("tg-upd", Date.now()); } catch {}
          location.reload(); return; // apply the new version right away
        }
      }
    } catch {} finally { busy = false; }
    reveal();
  }

  check();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
  addEventListener("pageshow", e => { if (e.persisted) check(); }); // back/forward cache
})();
