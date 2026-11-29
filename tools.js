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
    id: "squish", name: "Stress Ball", blurb: "A squishy 3D ball: press, squeeze, stretch, spin.", color: "#22d3ee",
    icon: S('<path d="M12 3c5 0 9 3.6 9 8.6 0 5-4 9.4-9 9.4s-9-4.4-9-9.4C3 6.6 7 3 12 3z"/><path d="M8 8.5c1-1.2 2.4-1.8 3.8-1.8" />'),
    render(el) {
      el.innerHTML = `<div style="position:relative"><canvas id="sq" style="width:100%;aspect-ratio:1;display:block;touch-action:none;cursor:grab;border-radius:16px"></canvas>
        <div id="sqMsg" class="muted" style="position:absolute;inset:0;display:grid;place-items:center">Loading 3D…</div></div>
        <p class="muted" style="text-align:center;margin:8px 0 0;font-size:.85rem">Press = dent · Hold = squeeze · Drag the ball = stretch · Tap = jiggle · Drag the background = spin</p>
        <label>Color</label><div id="sqCol" style="display:flex;gap:8px;flex-wrap:wrap"></div>
        <label>Squishiness</label><input type="range" id="sqSoft" min="0.4" max="1.8" step="0.05" value="1" style="padding:0">`;
      const COLS = [[330, 85], [190, 80], [265, 70], [145, 60], [40, 92], [0, 80], [210, 15]];
      let col = JSON.parse(store.get("sq-col") || "[330,85]"), setColor = () => {};
      const colEl = el.querySelector("#sqCol");
      const ui = () => colEl.innerHTML = COLS.map(c => `<button data-c="${c}" aria-label="color" style="all:unset;cursor:pointer;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,hsl(${c[0]},${c[1]}%,78%),hsl(${c[0]},${c[1]}%,45%));border:2px solid ${c + "" === col + "" ? "#fff" : "transparent"}"></button>`).join("");
      colEl.onclick = e => { const b = e.target.closest("button"); if (b) { col = b.dataset.c.split(",").map(Number); store.set("sq-col", JSON.stringify(col)); ui(); setColor(); } };
      ui();
      let stop = false, cleanup = () => {};
      (async () => {
        let THREE, RoomEnvironment;
        try { THREE = await import("three"); ({ RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js")); }
        catch { el.querySelector("#sqMsg").textContent = "3D couldn't load. Check your connection."; return; }
        if (stop) return;
        const cv = el.querySelector("#sq"); let renderer;
        try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); }
        catch { el.querySelector("#sqMsg").textContent = "Your device doesn't support 3D."; return; }
        el.querySelector("#sqMsg").remove();
        renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
        const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50); camera.position.set(0, 0.6, 7); camera.lookAt(0, -0.15, 0);
        const pmrem = new THREE.PMREMGenerator(renderer); const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environment = env;
        const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-3, 4, 5); scene.add(key);
        const rim = new THREE.DirectionalLight(0x9fb4ff, 1.2); rim.position.set(4, 1, -4); scene.add(rim);

        const R = 1.35, geo = new THREE.SphereGeometry(R, 160, 120), posA = geo.attributes.position, n = posA.count;
        const rest = Float32Array.from(posA.array), D = new Float32Array(n * 3), V = new Float32Array(n * 3), T = new Float32Array(n * 3);
        const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25, sheen: 0.6, sheenRoughness: 0.5, envMapIntensity: 0.9 });
        setColor = () => { mat.color.setHSL(col[0] / 360, col[1] / 100, 0.5); mat.sheenColor.setHSL(col[0] / 360, 0.6, 0.8); };
        setColor();
        const ball = new THREE.Mesh(geo, mat), group = new THREE.Group(); group.add(ball); scene.add(group);
        const hitSphere = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 24), new THREE.MeshBasicMaterial({ visible: false })); group.add(hitSphere);
        // soft contact shadow
        const sc = document.createElement("canvas"); sc.width = sc.height = 128; const sg = sc.getContext("2d"), gr = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, "rgba(0,0,0,.6)"); gr.addColorStop(1, "rgba(0,0,0,0)"); sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
        const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
        shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
        group.rotation.set(0.25, -0.4, 0);

        const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = new THREE.Vector3();
        const P = { down: false, mode: null, t0: 0, sx: 0, sy: 0, lx: 0, ly: 0, moved: 0, hit: new THREE.Vector3(), hitW: new THREE.Vector3(), plane: new THREE.Plane(), off: new THREE.Vector3(), depth: 0 };
        let spinX = 0, spinY = 0.003;
        const setNdc = e => { const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); };
        cv.onpointerdown = e => {
          cv.setPointerCapture(e.pointerId); setNdc(e); ray.setFromCamera(ndc, camera);
          const h = ray.intersectObject(hitSphere)[0];
          Object.assign(P, { down: true, t0: performance.now(), sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, moved: 0 });
          if (h) { P.mode = "press"; P.hitW.copy(h.point); P.hit.copy(group.worldToLocal(h.point.clone())).normalize(); P.plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(tmp).negate(), h.point); }
          else P.mode = "spin";
          cv.style.cursor = "grabbing";
        };
        cv.onpointermove = e => {
          if (!P.down) return;
          const dx = e.clientX - P.lx, dy = e.clientY - P.ly; P.lx = e.clientX; P.ly = e.clientY; P.moved += Math.hypot(dx, dy);
          if (P.mode === "spin") { spinY = dx * 0.01; spinX = dy * 0.01; return; }
          if (P.moved > 10) P.mode = "drag";
          if (P.mode === "drag") {
            setNdc(e); ray.setFromCamera(ndc, camera);
            if (ray.ray.intersectPlane(P.plane, tmp)) { P.off.copy(tmp).sub(P.hitW); const m = P.off.length(), mx = R * 1.1; if (m > mx) P.off.multiplyScalar(mx / m); P.off.applyQuaternion(group.quaternion.clone().invert()); }
          }
        };
        cv.onpointerup = cv.onpointercancel = () => {
          if (!P.down) return;
          if (P.mode === "press" && performance.now() - P.t0 < 220) { // tap = jiggle
            for (let i = 0; i < n; i++) { const x = rest[i * 3] / R, y = rest[i * 3 + 1] / R, z = rest[i * 3 + 2] / R, c = x * P.hit.x + y * P.hit.y + z * P.hit.z;
              const f = (-Math.exp(-(1 - c) * 6) * 0.16 + 0.03) * R; V[i * 3] += x * f; V[i * 3 + 1] += y * f; V[i * 3 + 2] += z * f; }
          }
          P.down = false; P.mode = null; P.off.set(0, 0, 0); cv.style.cursor = "grab";
        };

        let raf;
        function frame() {
          raf = requestAnimationFrame(frame);
          const w = cv.clientWidth; if (!w) return;
          if (cv.width !== Math.round(w * renderer.getPixelRatio())) { renderer.setSize(w, w, false); camera.aspect = 1; camera.updateProjectionMatrix(); }
          const soft = +el.querySelector("#sqSoft").value, k = 0.09 / soft, damp = 0.8 + 0.08 * Math.min(1, soft);
          if (!P.down || P.mode === "spin") { group.rotation.y += spinY; group.rotation.x = Math.max(-1.2, Math.min(1.2, group.rotation.x + spinX)); spinY += (0.003 - spinY) * 0.03; spinX *= 0.92; }
          const held = P.down ? performance.now() - P.t0 : 0;
          const tgt = P.down && P.mode === "press" ? Math.min(1, 0.25 + held / 1000) * Math.min(1.5, soft) : 0;
          P.depth += (tgt - P.depth) * 0.15;
          const drag = P.mode === "drag", h = P.hit, o = P.off, ol = o.length();
          let minY = 9;
          for (let i = 0; i < n; i++) {
            const i3 = i * 3, x = rest[i3] / R, y = rest[i3 + 1] / R, z = rest[i3 + 2] / R;
            let tx = 0, ty = 0, tz = 0;
            if (P.depth > 0.001 || drag) {
              const c = x * h.x + y * h.y + z * h.z;
              if (P.depth > 0.001) { // dent where pressed, bulge everywhere else (volume is conserved)
                const dent = Math.exp(-(1 - c) * 10), r = (-dent * 0.42 + (1 - dent) * 0.07) * P.depth * R;
                const flat = -(Math.max(0, c) ** 2) * 0.1 * P.depth * R; // whole side flattens a little
                tx = x * (r + flat); ty = y * (r + flat); tz = z * (r + flat);
              }
              if (drag) { // stretch toward the finger, thinning slightly
                const wgt = Math.exp(-(1 - c) * 2.6), thin = -0.12 * (ol / R) * (1 - wgt) * R;
                tx += o.x * wgt + x * thin; ty += o.y * wgt + y * thin; tz += o.z * wgt + z * thin;
              }
            }
            T[i3] = tx; T[i3 + 1] = ty; T[i3 + 2] = tz;
            for (let a = 0; a < 3; a++) { const j = i3 + a; V[j] = (V[j] + (T[j] - D[j]) * k) * damp; D[j] += V[j]; posA.array[j] = rest[j] + D[j]; }
          }
          posA.needsUpdate = true; geo.computeVertexNormals();
          // shadow follows the lowest point of the ball
          const box = new THREE.Box3().setFromObject(ball); minY = box.min.y;
          shadow.position.set((box.min.x + box.max.x) / 2, -R - 0.08, (box.min.z + box.max.z) / 2);
          const sw = (box.max.x - box.min.x) * 1.25; shadow.scale.set(sw, sw * 0.9, 1);
          shadow.material.opacity = Math.max(0.25, 1 - (minY + R) * 1.5);
          renderer.render(scene, camera);
        }
        frame();
        cleanup = () => { cancelAnimationFrame(raf); geo.dispose(); mat.dispose(); env.dispose(); pmrem.dispose(); renderer.dispose(); };
      })();
      return () => { stop = true; cleanup(); };
    }
  }
];
