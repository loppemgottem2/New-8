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
    id: "squish", name: "Stress Ball", blurb: "Squeeze, poke and stretch the gooey ball.", color: "#22d3ee",
    icon: S('<path d="M12 3c5 0 9 3.6 9 8.6 0 5-4 9.4-9 9.4s-9-4.4-9-9.4C3 6.6 7 3 12 3z"/><path d="M8 8.5c1-1.2 2.4-1.8 3.8-1.8" />'),
    render(el) {
      el.innerHTML = `<canvas id="sq" style="width:100%;aspect-ratio:1;display:block;touch-action:none;cursor:grab;border-radius:16px"></canvas>
        <p class="muted" style="text-align:center;margin:8px 0 0;font-size:.85rem">Press = dent · Hold = squeeze harder · Drag = stretch · Tap = jiggle</p>
        <label>Color</label><div id="sqCol" style="display:flex;gap:8px;flex-wrap:wrap"></div>
        <label>Squishiness</label><input type="range" id="sqSoft" min="0.3" max="1.7" step="0.05" value="1" style="padding:0">`;
      const cv = el.querySelector("#sq"), g = cv.getContext("2d");
      const COLS = [[330, 85], [190, 80], [265, 70], [145, 60], [40, 92], [0, 80], [210, 15]];
      let col = JSON.parse(store.get("sq-col") || "[330,85]");
      function ui() {
        el.querySelector("#sqCol").innerHTML = COLS.map(c => `<button data-c="${c}" aria-label="color" style="all:unset;cursor:pointer;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,hsl(${c[0]},${c[1]}%,78%),hsl(${c[0]},${c[1]}%,45%));border:2px solid ${c + "" === col + "" ? "#fff" : "transparent"}"></button>`).join("");
      }
      el.querySelector("#sqCol").onclick = e => { const b = e.target.closest("button"); if (b) { col = b.dataset.c.split(",").map(Number); store.set("sq-col", JSON.stringify(col)); ui(); } };
      ui();

      const N = 72; let W = 0, d = 1, R = 0, C = { x: 0, y: 0, vx: 0, vy: 0 }, pts = [];
      function size() {
        d = Math.min(2, devicePixelRatio || 1); W = cv.width = cv.height = cv.clientWidth * d; R = W * 0.3;
        C = { x: W / 2, y: W / 2, vx: 0, vy: 0 };
        pts = Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2; return { a, x: W / 2 + Math.cos(a) * R, y: W / 2 + Math.sin(a) * R, vx: 0, vy: 0 }; });
      }
      // pointer state
      const P = { down: false, x: 0, y: 0, sx: 0, sy: 0, t0: 0, moved: 0, mode: null, dent: 0, grabW: [] };
      const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.height]; };
      cv.onpointerdown = e => {
        cv.setPointerCapture(e.pointerId); const [x, y] = pos(e);
        Object.assign(P, { down: true, x, y, sx: x, sy: y, t0: performance.now(), moved: 0, mode: "press" });
        P.grabW = pts.map(p => Math.max(0, 1 - Math.hypot(p.x - x, p.y - y) / (R * 1.1)) ** 2); cv.style.cursor = "grabbing";
      };
      cv.onpointermove = e => { if (!P.down) return; const [x, y] = pos(e); P.moved += Math.hypot(x - P.x, y - P.y); P.x = x; P.y = y; if (P.moved > 14 * d) P.mode = "drag"; };
      cv.onpointerup = cv.onpointercancel = () => {
        if (!P.down) return; const held = performance.now() - P.t0;
        if (P.mode === "press" && held < 220) { // tap = jiggle
          const ph = Math.atan2(P.y - C.y, P.x - C.x);
          pts.forEach(p => { const k = Math.cos(p.a - ph) * 0.6 + Math.cos(2 * (p.a - ph)) * 0.5; p.vx -= Math.cos(p.a) * k * 9 * d; p.vy -= Math.sin(p.a) * k * 9 * d; });
        }
        P.down = false; P.mode = null; cv.style.cursor = "grab";
      };

      let raf;
      (function loop() {
        raf = requestAnimationFrame(loop);
        if (cv.clientWidth * d !== W) size(); if (!W) return;
        const soft = +el.querySelector("#sqSoft").value, k = 0.07 / soft, damp = 0.86 + 0.06 * Math.min(1, soft);
        const held = P.down ? performance.now() - P.t0 : 0;
        const inside = Math.hypot(P.sx - C.x, P.sy - C.y) / R;
        // dent depth eases toward target while pressing
        const dentTarget = P.down && P.mode === "press" ? Math.min(1, 0.35 + held / 900) * Math.min(1.4, soft) : 0;
        P.dent += (dentTarget - P.dent) * 0.18;
        // centre springs home (and follows a stretch a little)
        let cx = W / 2, cy = W / 2;
        if (P.mode === "drag") { cx += (P.x - P.sx) * 0.25; cy += (P.y - P.sy) * 0.25; }
        C.vx = (C.vx + (cx - C.x) * 0.08) * 0.85; C.vy = (C.vy + (cy - C.y) * 0.08) * 0.85; C.x += C.vx; C.y += C.vy;
        const dentAng = Math.atan2(P.sy - C.y, P.sx - C.x);
        pts.forEach((p, i) => {
          // rest shape: circle, bulging out when squeezed (volume is conserved) and pushed in near an edge press
          let r = R * (1 + P.dent * 0.07);
          if (P.dent > 0.01 && inside > 0.45) { const da = Math.cos(p.a - dentAng); if (da > 0) r -= R * P.dent * 0.32 * Math.pow(da, 6) * Math.min(1, (inside - 0.45) * 2.5); }
          let tx = C.x + Math.cos(p.a) * r, ty = C.y + Math.sin(p.a) * r;
          if (P.mode === "drag") { const w = P.grabW[i]; let ox = P.x - P.sx, oy = P.y - P.sy; const m = Math.hypot(ox, oy), mx = R * 1.6; if (m > mx) { ox *= mx / m; oy *= mx / m; } tx += ox * w * 1.1; ty += oy * w * 1.1; }
          const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N];
          p.vx += (tx - p.x) * k + ((a.x + b.x) / 2 - p.x) * 0.25;
          p.vy += (ty - p.y) * k + ((a.y + b.y) / 2 - p.y) * 0.25;
          p.vx *= damp; p.vy *= damp;
        });
        pts.forEach(p => { p.x += p.vx; p.y += p.vy; });

        // ---- draw ----
        g.clearRect(0, 0, W, W);
        const [h, s] = col;
        let minY = 1e9, maxY = -1e9, minX = 1e9, maxX = -1e9;
        pts.forEach(p => { minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); });
        // shadow
        const sw = (maxX - minX) / 2;
        const sh = g.createRadialGradient(C.x, W * 0.86, 0, C.x, W * 0.86, sw * 1.1);
        sh.addColorStop(0, "rgba(0,0,0,.45)"); sh.addColorStop(1, "rgba(0,0,0,0)");
        g.save(); g.translate(C.x, W * 0.86); g.scale(1, 0.22); g.translate(-C.x, -W * 0.86);
        g.fillStyle = sh; g.beginPath(); g.arc(C.x, W * 0.86, sw * 1.1, 0, 7); g.fill(); g.restore();
        // body path (smooth curve through midpoints)
        const path = new Path2D();
        for (let i = 0; i <= N; i++) {
          const p = pts[i % N], q = pts[(i + 1) % N], mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
          i === 0 ? path.moveTo(mx, my) : path.quadraticCurveTo(p.x, p.y, mx, my);
        }
        const body = g.createRadialGradient(C.x - R * 0.35, C.y - R * 0.4, R * 0.1, C.x, C.y, R * 1.25);
        body.addColorStop(0, `hsl(${h},${s}%,80%)`); body.addColorStop(0.45, `hsl(${h},${s}%,60%)`); body.addColorStop(1, `hsl(${h},${s}%,30%)`);
        g.fillStyle = body; g.fill(path);
        g.save(); g.clip(path);
        // rim light (subsurface glow)
        g.strokeStyle = `hsla(${h},${s}%,85%,.35)`; g.lineWidth = R * 0.08; g.stroke(path);
        // dent: dark pit with a bright lip on the side facing the light
        if (P.dent > 0.02) {
          const dr = R * (0.28 + P.dent * 0.3), px = P.sx + (C.x - W / 2) * 0.5, py = P.sy + (C.y - W / 2) * 0.5;
          const pit = g.createRadialGradient(px + dr * 0.15, py + dr * 0.2, 0, px, py, dr);
          pit.addColorStop(0, `hsla(${h},${s}%,18%,${0.55 * P.dent})`); pit.addColorStop(0.6, `hsla(${h},${s}%,25%,${0.25 * P.dent})`); pit.addColorStop(1, `hsla(${h},${s}%,40%,0)`);
          g.fillStyle = pit; g.beginPath(); g.arc(px, py, dr, 0, 7); g.fill();
          const lip = g.createRadialGradient(px + dr * 0.35, py + dr * 0.45, dr * 0.5, px, py, dr * 1.25);
          lip.addColorStop(0, `hsla(${h},${s}%,90%,0)`); lip.addColorStop(0.75, `hsla(${h},${s}%,90%,${0.28 * P.dent})`); lip.addColorStop(1, `hsla(${h},${s}%,90%,0)`);
          g.fillStyle = lip; g.beginPath(); g.arc(px, py, dr * 1.25, 0, 7); g.fill();
        }
        // glossy highlight follows the shape's top-left
        const hx = C.x - (C.x - minX) * 0.42, hy = C.y - (C.y - minY) * 0.5;
        const gl = g.createRadialGradient(hx, hy, 0, hx, hy, R * 0.45);
        gl.addColorStop(0, "rgba(255,255,255,.75)"); gl.addColorStop(0.35, "rgba(255,255,255,.25)"); gl.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gl; g.beginPath(); g.ellipse(hx, hy, R * 0.45, R * 0.3, -0.6, 0, 7); g.fill();
        g.restore();
      })();
      return () => cancelAnimationFrame(raf);
    }
  }
];
