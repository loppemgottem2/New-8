// Auto-update: on every visit (and when you come back to the tab) compare the
// browser's cached copies of the site files with fresh ones from the server.
// If anything changed, refresh the cache and reload so you always get the newest version.
(() => {
  const FILES = [location.pathname, "space.css", "space.js", "tools.js", "ads.js", "config.js"];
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
      const v = document.getElementById("ver");
      if (v && newest) v.textContent = "Updated " + new Date(newest).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
      if (changed) {
        let last = 0; try { last = +sessionStorage.getItem("tg-upd") || 0; } catch {}
        if (Date.now() - last > 20000) { // guard against reload loops
          try { sessionStorage.setItem("tg-upd", Date.now()); } catch {}
          const t = document.createElement("div");
          t.textContent = "✨ New version found, updating…";
          t.style.cssText = "position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:99;background:#8b9cff;color:#0a0b16;font-weight:700;padding:10px 18px;border-radius:12px";
          document.body.appendChild(t);
          setTimeout(() => location.reload(), 700);
        }
      }
    } catch {} finally { busy = false; }
  }

  check();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
  addEventListener("pageshow", e => { if (e.persisted) check(); }); // back/forward cache
})();
