// Each tool: id, name, blurb, color, icon (SVG inner), render(panelBody) → optional cleanup fn
const S = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} }
};

window.TOOLS = [
  {
    id: "wheel", name: "Spin the Wheel", blurb: "Can't decide? Let fate pick.", color: "#f472b6",
    icon: S('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/><circle cx="12" cy="12" r="2" fill="currentColor"/>'),
    render(el) {
      el.innerHTML = `<div class="wheel-wrap"><div class="pin"></div><canvas width="640" height="640"></canvas></div>
        <div class="big" id="wRes"></div>
        <label>Options (one per line)</label><textarea id="wOpts"></textarea>
        <button class="btn" id="wSpin">Spin!</button>`;
      const cv = el.querySelector("canvas"), g = cv.getContext("2d"), ta = el.querySelector("#wOpts");
      ta.value = store.get("wheel-opts") || "Pizza\nTacos\nSushi\nBurgers\nPasta\nRamen";
      const cols = ["#f472b6", "#818cf8", "#22d3ee", "#34d399", "#fbbf24", "#fb7185", "#a78bfa", "#60a5fa"];
      let rot = 0, spinning = false;
      const opts = () => ta.value.split("\n").map(s => s.trim()).filter(Boolean).slice(0, 24);
      function draw() {
        const o = opts(), n = Math.max(o.length, 1), seg = 2 * Math.PI / n;
        g.clearRect(0, 0, 640, 640);
        o.forEach((t, i) => {
          g.beginPath(); g.moveTo(320, 320); g.arc(320, 320, 310, rot + i * seg, rot + (i + 1) * seg); g.closePath();
          g.fillStyle = cols[i % cols.length]; g.fill(); g.strokeStyle = "#05060c"; g.lineWidth = 4; g.stroke();
          g.save(); g.translate(320, 320); g.rotate(rot + (i + .5) * seg);
          g.fillStyle = "#0a0b16"; g.font = "700 30px system-ui"; g.textAlign = "right"; g.textBaseline = "middle";
          g.fillText(t.length > 14 ? t.slice(0, 13) + "…" : t, 290, 0); g.restore();
        });
        g.beginPath(); g.arc(320, 320, 34, 0, 7); g.fillStyle = "#05060c"; g.fill();
      }
      ta.oninput = () => { store.set("wheel-opts", ta.value); draw(); };
      el.querySelector("#wSpin").onclick = () => {
        const o = opts(); if (spinning || o.length < 2) { el.querySelector("#wRes").textContent = o.length < 2 ? "Add at least 2 options" : ""; return; }
        spinning = true; el.querySelector("#wRes").textContent = "";
        const start = rot, total = (6 + Math.random() * 4) * 2 * Math.PI, dur = 4200, t0 = performance.now();
        (function step(now) {
          const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
          rot = start + total * e; draw();
          if (p < 1) return requestAnimationFrame(step);
          spinning = false;
          const seg = 2 * Math.PI / o.length, at = ((-Math.PI / 2 - rot) % (2 * Math.PI) + 4 * Math.PI) % (2 * Math.PI);
          el.querySelector("#wRes").textContent = "🎉 " + o[Math.floor(at / seg)];
        })(t0);
      };
      draw();
    }
  },
  {
    id: "reaction", name: "Reaction Test", blurb: "How fast are your reflexes?", color: "#34d399",
    icon: S('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
    render(el) {
      el.innerHTML = `<div class="react" id="rBox" tabindex="0">Tap to start</div>
        <div class="big" id="rOut"></div><p class="muted" style="text-align:center;margin:4px 0 0" id="rBest"></p>`;
      const box = el.querySelector("#rBox"), out = el.querySelector("#rOut"), best = el.querySelector("#rBest");
      let state = "idle", timer, t0;
      const showBest = () => { const b = store.get("react-best"); best.textContent = b ? `Your best: ${b} ms` : "Average human: about 250 ms"; };
      function hit() {
        if (state === "idle" || state === "done") {
          state = "wait"; box.className = "react wait"; box.textContent = "Wait for green…"; out.textContent = "";
          timer = setTimeout(() => { state = "go"; box.className = "react go"; box.textContent = "TAP NOW!"; t0 = performance.now(); }, 1200 + Math.random() * 2800);
        } else if (state === "wait") {
          clearTimeout(timer); state = "done"; box.className = "react"; box.textContent = "Too early! Tap to try again"; out.textContent = "😬";
        } else if (state === "go") {
          const ms = Math.round(performance.now() - t0); state = "done"; box.className = "react"; box.textContent = "Tap to go again";
          const b = +store.get("react-best") || Infinity; if (ms < b) store.set("react-best", ms);
          out.textContent = `${ms} ms ${ms < 200 ? "⚡ Lightning!" : ms < 260 ? "🔥 Great" : ms < 350 ? "👍 Nice" : "🐢 Keep trying"}`; showBest();
        }
      }
      box.addEventListener("pointerdown", hit);
      box.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); hit(); } });
      showBest();
      return () => clearTimeout(timer);
    }
  },
  {
    id: "planets", name: "Space Age & Weight", blurb: "Your age and weight on other planets.", color: "#818cf8",
    icon: S('<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10.5" ry="3.6" transform="rotate(-20 12 12)"/>'),
    render(el) {
      el.innerHTML = `<div class="row"><div><label>Your birthday</label><input type="date" id="pDob"></div>
        <div><label>Your weight (any unit)</label><input type="number" id="pW" inputmode="decimal" placeholder="70"></div></div>
        <div class="planets" id="pOut"></div>`;
      // orbital period (Earth years), surface gravity relative to Earth
      const P = [["Mercury", .2408, .38, "#a8a29e"], ["Venus", .6152, .91, "#fcd34d"], ["Earth", 1, 1, "#60a5fa"], ["Moon", 1, .166, "#d4d4d8"],
                 ["Mars", 1.8809, .38, "#f87171"], ["Jupiter", 11.862, 2.34, "#fdba74"], ["Saturn", 29.457, 1.06, "#fde68a"],
                 ["Uranus", 84.011, .92, "#67e8f9"], ["Neptune", 164.79, 1.19, "#6366f1"]];
      const dob = el.querySelector("#pDob"), w = el.querySelector("#pW"), out = el.querySelector("#pOut");
      dob.value = store.get("planet-dob") || ""; w.value = store.get("planet-w") || "";
      function calc() {
        store.set("planet-dob", dob.value); store.set("planet-w", w.value);
        const yrs = dob.value ? (Date.now() - new Date(dob.value)) / (365.25 * 864e5) : null, kg = parseFloat(w.value);
        out.innerHTML = P.map(([n, per, gr, c]) => `<div class="pl"><div class="dot" style="background:${c}"></div><b>${n}</b>
          <span>${yrs > 0 ? (n === "Moon" ? "Age " + yrs.toFixed(1) : "Age " + (yrs / per).toFixed(per > 20 ? 2 : 1)) : "Age —"}</span><br>
          <span>${kg > 0 ? "Weight " + (kg * gr).toFixed(1) : "Weight —"}</span></div>`).join("");
      }
      dob.oninput = w.oninput = calc; calc();
    }
  },
  {
    id: "squish", name: "Stress Ball", blurb: "Squeeze, poke and fling the stress away.", color: "#22d3ee",
    icon: S('<circle cx="12" cy="12" r="9"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="14.5" cy="8.5" r="1" fill="currentColor"/><circle cx="12" cy="13" r="1" fill="currentColor"/><circle cx="8" cy="14.5" r="1" fill="currentColor"/><circle cx="15.5" cy="14" r="1" fill="currentColor"/>'),
    render(el) {
      el.innerHTML = `<canvas id="sq" style="width:100%;aspect-ratio:1;display:block;touch-action:none;cursor:pointer;border-radius:16px;background:rgba(255,255,255,.02)"></canvas>
        <p class="muted" style="text-align:center;margin:8px 0 0;font-size:.85rem">Tap = pop · Hold = pull in (let go to explode) · Swipe = fling</p>
        <label>Color</label><div id="sqCol" style="display:flex;gap:8px;flex-wrap:wrap"></div>
        <div class="row"><div><label>Intensity</label><input type="range" id="sqInt" min="0.3" max="3" step="0.1" value="1.2" style="padding:0"></div>
        <div><label>Particle shape</label><div id="sqShape" style="display:flex;gap:6px"></div></div></div>`;
      const cv = el.querySelector("#sq"), g = cv.getContext("2d");
      const COLS = [["rainbow", "conic-gradient(red,yellow,lime,cyan,blue,magenta,red)"], [190, "#22d3ee"], [320, "#f472b6"], [260, "#a78bfa"], [140, "#34d399"], [40, "#fbbf24"], [0, "#f87171"]];
      const SHAPES = ["●", "■", "▲", "✦"];
      let hue = store.get("sq-hue") || "rainbow", shape = +(store.get("sq-shape") || 0);
      const sw = (sel, i) => `width:34px;height:34px;border-radius:10px;cursor:pointer;border:2px solid ${sel ? "#fff" : "transparent"};`;
      function ui() {
        el.querySelector("#sqCol").innerHTML = COLS.map(([h, c]) => `<button data-h="${h}" aria-label="color" style="all:unset;${sw(String(h) === String(hue))}background:${c}"></button>`).join("");
        el.querySelector("#sqShape").innerHTML = SHAPES.map((s, i) => `<button data-s="${i}" style="all:unset;${sw(i === shape)}display:grid;place-items:center;background:rgba(255,255,255,.06)">${s}</button>`).join("");
      }
      el.querySelector("#sqCol").onclick = e => { const b = e.target.closest("button"); if (b) { hue = b.dataset.h; store.set("sq-hue", hue); ui(); } };
      el.querySelector("#sqShape").onclick = e => { const b = e.target.closest("button"); if (b) { shape = +b.dataset.s; store.set("sq-shape", shape); ui(); } };
      ui();

      let W = 0, R = 0, d = 1, P = [];
      function size() {
        d = Math.min(2, devicePixelRatio || 1); W = cv.width = cv.height = cv.clientWidth * d; R = W * 0.36;
        const N = 700, ga = Math.PI * (3 - Math.sqrt(5));
        P = Array.from({ length: N }, (_, i) => { const r = R * Math.sqrt((i + .5) / N), a = i * ga, hx = W / 2 + r * Math.cos(a), hy = W / 2 + r * Math.sin(a);
          return { hx, hy, x: hx, y: hy, vx: 0, vy: 0, s: (1.2 + Math.random() * 1.6) * d }; });
      }
      size();
      const ptr = { down: false, x: 0, y: 0, vx: 0, vy: 0, t0: 0, moved: 0 };
      const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.height]; };
      function impulse(x, y, power, radius) {
        for (const p of P) { const dx = p.x - x, dy = p.y - y, dist = Math.hypot(dx, dy) || 1; if (dist < radius) { const f = (1 - dist / radius) * power; p.vx += dx / dist * f; p.vy += dy / dist * f; } }
      }
      cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); Object.assign(ptr, { down: true, x, y, vx: 0, vy: 0, t0: performance.now(), moved: 0 }); };
      cv.onpointermove = e => { if (!ptr.down) return; const [x, y] = pos(e); ptr.vx = x - ptr.x; ptr.vy = y - ptr.y; ptr.moved += Math.hypot(ptr.vx, ptr.vy); ptr.x = x; ptr.y = y; };
      cv.onpointerup = cv.onpointercancel = () => {
        if (!ptr.down) return; ptr.down = false;
        const held = performance.now() - ptr.t0, I = +el.querySelector("#sqInt").value;
        if (ptr.moved < 12 * d) impulse(ptr.x, ptr.y, (held < 250 ? 14 : Math.min(60, 10 + held / 40)) * d * I, held < 250 ? R * 0.9 : R * 2.2);
      };

      let raf;
      (function loop() {
        raf = requestAnimationFrame(loop);
        if (cv.clientWidth * d !== W) size();
        const I = +el.querySelector("#sqInt").value;
        if (ptr.down) {
          const held = performance.now() - ptr.t0, speed = Math.hypot(ptr.vx, ptr.vy);
          for (const p of P) {
            const dx = ptr.x - p.x, dy = ptr.y - p.y, dist = Math.hypot(dx, dy) || 1;
            if (speed > 2 * d && dist < R * 0.6) { const f = (1 - dist / (R * 0.6)) * 0.35 * I; p.vx += ptr.vx * f; p.vy += ptr.vy * f; } // swipe = fling
            else if (speed <= 2 * d && dist < R * 1.6) { const f = Math.min(1.2, held / 900) * 0.9 * I * d / Math.max(dist / (20 * d), 1); p.vx += dx / dist * f - dy / dist * f * 0.5; p.vy += dy / dist * f + dx / dist * f * 0.5; } // hold = swirl in
          }
          ptr.vx *= 0.6; ptr.vy *= 0.6;
        }
        g.clearRect(0, 0, W, W);
        for (const p of P) {
          p.vx += (p.hx - p.x) * 0.02; p.vy += (p.hy - p.y) * 0.02; p.vx *= 0.9; p.vy *= 0.9; p.x += p.vx; p.y += p.vy;
          const sp = Math.min(1, Math.hypot(p.vx, p.vy) / (8 * d));
          const h = hue === "rainbow" ? (Math.atan2(p.hy - W / 2, p.hx - W / 2) * 57.3 + 360 + performance.now() / 30) % 360 : +hue;
          g.fillStyle = `hsl(${h},90%,${55 + sp * 40}%)`;
          const s = p.s * (1 + sp * 1.5);
          if (shape === 0) { g.beginPath(); g.arc(p.x, p.y, s, 0, 6.28); g.fill(); }
          else if (shape === 1) g.fillRect(p.x - s, p.y - s, s * 2, s * 2);
          else if (shape === 2) { g.beginPath(); g.moveTo(p.x, p.y - s * 1.3); g.lineTo(p.x + s * 1.2, p.y + s); g.lineTo(p.x - s * 1.2, p.y + s); g.fill(); }
          else { g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? s * .45 : s * 1.6; g.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } g.fill(); }
        }
      })();
      const rs = () => size(); addEventListener("resize", rs);
      return () => { cancelAnimationFrame(raf); removeEventListener("resize", rs); };
    }
  }
];
