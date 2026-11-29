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
    id: "eightball", name: "Magic 8-Ball", blurb: "Ask a yes-or-no question.", color: "#22d3ee",
    icon: S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10.5" r="3.6"/><path d="M12 9v3"/>'),
    render(el) {
      const A = ["It is certain", "Without a doubt", "Yes, definitely", "You may rely on it", "As I see it, yes", "Most likely", "Outlook good", "Yes",
                 "Signs point to yes", "Reply hazy, try again", "Ask again later", "Better not tell you now", "Cannot predict now",
                 "Concentrate and ask again", "Don't count on it", "My reply is no", "My sources say no", "Outlook not so good", "Very doubtful"];
      el.innerHTML = `<label>Your question</label><input id="bQ" placeholder="Will I have a great day?">
        <div class="ball" id="ball" role="button" tabindex="0" aria-label="Shake the 8-ball"><div class="win" id="bA">8</div></div>
        <p class="muted" style="text-align:center">Tap the ball to shake it</p>`;
      const ball = el.querySelector("#ball"), a = el.querySelector("#bA");
      function shake() {
        if (!el.querySelector("#bQ").value.trim()) { a.textContent = "Ask a question first"; return; }
        ball.classList.remove("shake"); void ball.offsetWidth; ball.classList.add("shake"); a.style.opacity = 0;
        setTimeout(() => { a.textContent = A[Math.floor(Math.random() * A.length)]; a.style.opacity = 1; }, 650);
      }
      ball.onclick = shake; ball.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); shake(); } };
      el.querySelector("#bQ").onkeydown = e => { if (e.key === "Enter") shake(); };
    }
  }
];
