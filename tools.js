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
    id: "squish", wide: true, name: "Stress Ball", blurb: "A gooey 3D ball: squeeze it, grab it, throw it.", color: "#22d3ee",
    icon: S('<path d="M12 3c5 0 9 3.6 9 8.6 0 5-4 9.4-9 9.4s-9-4.4-9-9.4C3 6.6 7 3 12 3z"/><path d="M8 8.5c1-1.2 2.4-1.8 3.8-1.8" />'),
    render(el) {
      el.innerHTML = `<div style="position:relative"><canvas id="sq" style="width:100%;display:block;touch-action:none;cursor:grab;border-radius:16px"></canvas>
        <div id="sqMsg" class="muted" style="position:absolute;inset:0;display:grid;place-items:center">Loading 3D…</div></div>
        <p class="muted" style="text-align:center;margin:8px 0 0;font-size:.85rem">Drag the ball = grab &amp; throw · Drag empty space = spin the box · Touch = dent · Hold = squish · Tap = poke</p>
        <div class="sq-ctl">
          <div><label>Material</label><div id="sqCol" style="display:flex;gap:6px;flex-wrap:wrap"></div></div>
          <div><label>Squishiness</label><input type="range" id="sqSoft" min="0" max="1.8" step="0.05" value="1"></div>
          <div><label>Viscosity</label><input type="range" id="sqVisc" min="0.4" max="2" step="0.05" value="1.2"></div>
          <div><label>Stretchiness</label><input type="range" id="sqStr" min="0.3" max="2" step="0.05" value="1"></div>
        </div>`;
      const MATS = [ // swatch preview, name
        ["goo", "Goo", "radial-gradient(circle at 35% 30%,#ffd1ea,#ec4899 55%,#831843)"],
        ["glass", "Glass", "radial-gradient(circle at 35% 30%,#fff 0 12%,rgba(255,255,255,.05) 30%,rgba(255,255,255,.05) 70%,rgba(220,235,255,.7))"],
        ["force", "Forcefield", "radial-gradient(circle,rgba(34,211,238,.1) 40%,#22d3ee 70%,rgba(34,211,238,.2))"],
        ["beach", "Beach ball", "conic-gradient(#ef4444 0 60deg,#fff 0 120deg,#3b82f6 0 180deg,#fff 0 240deg,#facc15 0 300deg,#fff 0)"],
        ["metal", "Metal", "radial-gradient(circle at 35% 30%,#fff,#9ca3af 45%,#374151)"],
        ["amethyst", "Amethyst", "conic-gradient(from 30deg,#c4b5fd,#7c3aed,#a78bfa,#4c1d95,#ddd6fe,#6d28d9,#c4b5fd)"]];
      let matId = store.get("sq-mat") || "goo"; if (!MATS.some(m => m[0] === matId)) matId = "goo";
      let setMaterial = () => {};
      const colEl = el.querySelector("#sqCol");
      const ui = () => colEl.innerHTML = MATS.map(([id, name, bg]) => `<button data-m="${id}" title="${name}" aria-label="${name}" style="all:unset;cursor:pointer;width:22px;height:22px;border-radius:50%;background:${bg};border:2px solid ${id === matId ? "#fff" : "rgba(255,255,255,.15)"}"></button>`).join("");
      colEl.onclick = e => { const b = e.target.closest("button"); if (b) { matId = b.dataset.m; store.set("sq-mat", matId); ui(); setMaterial(); } };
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
        renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
        scene.background = new THREE.Color(0x0d0f1c); renderer.setClearColor(0x0d0f1c, 1); // a real backdrop so glass and jello have something to show through
        const pmrem = new THREE.PMREMGenerator(renderer); const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environment = env;
        const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(-2.5, 6, 3.5); key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 25 }); key.shadow.radius = 6; key.shadow.bias = -0.0005;
        scene.add(key);
        const rimL = new THREE.DirectionalLight(0x9fb4ff, 1.1); rimL.position.set(4, 1, -4); scene.add(rimL);

        // invisible box the ball lives in (matches what you see)
        const BOX = { x0: -2.7, x1: 2.7, y0: -1.85, y1: 1.85, z0: -1.8, z1: 1.8 };
        const boxG = new THREE.Group(); boxG.rotation.set(0.32, -0.5, 0); scene.add(boxG); // drag empty space to spin it
        // camera looks at the box from a slight side angle and backs off until every corner of the box is in view
        const corners = []; for (const x of [BOX.x0, BOX.x1]) for (const y of [BOX.y0, BOX.y1]) for (const z of [BOX.z0, BOX.z1]) corners.push(new THREE.Vector3(x, y, z));
        let camDist = 12; const cw = new THREE.Vector3(), probe = new THREE.PerspectiveCamera();
        function neededDist() { // smallest distance at which all 8 corners of the rotated box are on screen
          boxG.updateMatrixWorld(); probe.fov = camera.fov; probe.aspect = camera.aspect; probe.near = 0.1; probe.far = 100; probe.updateProjectionMatrix();
          let lo = 2, hi = 40;
          for (let it = 0; it < 16; it++) {
            const mid = (lo + hi) / 2; probe.position.set(0, 0, mid); probe.lookAt(0, 0, 0); probe.updateMatrixWorld(); let ok = true;
            for (const c of corners) { cw.copy(c).applyMatrix4(boxG.matrixWorld).project(probe); if (Math.abs(cw.x) > 0.9 || Math.abs(cw.y) > 0.9 || cw.z > 1) { ok = false; break; } }
            ok ? hi = mid : lo = mid;
          }
          return hi;
        }
        function fitCamera(instant) { const d = neededDist(); camDist = instant ? d : camDist + (d - camDist) * 0.12; camera.position.set(0, 0, camDist); camera.lookAt(0, 0, 0); }
        // the box's inner walls catch the ball's shadow, whichever side is down
        const shell = new THREE.Mesh(new THREE.BoxGeometry(BOX.x1 - BOX.x0, BOX.y1 - BOX.y0, BOX.z1 - BOX.z0), new THREE.ShadowMaterial({ opacity: 0.45, side: THREE.BackSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }));
        shell.receiveShadow = true; boxG.add(shell);
        // barely-there glass edges so you can see the box and its walls
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(BOX.x1 - BOX.x0, BOX.y1 - BOX.y0, BOX.z1 - BOX.z0)), new THREE.LineBasicMaterial({ color: 0xaab8ff, transparent: true, opacity: 0.22 })); edges.renderOrder = 2;
        boxG.add(edges);

        const R = 1.15, geo = new THREE.SphereGeometry(R, 150, 110), posA = geo.attributes.position, n = posA.count;
        const rest = Float32Array.from(posA.array), D = new Float32Array(n * 3), V = new Float32Array(n * 3);
        // ---- materials ----
        const canvasTex = (w, h, draw, srgb = true) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
        const texBeach = canvasTex(1024, 512, (g, w, h) => {
          const cols = ["#ef4444", "#ffffff", "#3b82f6", "#ffffff", "#facc15", "#ffffff"];
          cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 6, 0, w / 6 + 1, h); });
          g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h * 0.07); g.fillRect(0, h * 0.93, w, h * 0.07);
        });
        const texBubbles = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
          for (let i = 0; i < 70; i++) { const x = Math.random() * w, y = h * (0.15 + Math.random() * 0.7), r = 2 + Math.random() * 7; g.strokeStyle = "rgba(150,180,210,.9)"; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } });
        const texHex = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 3;
          const s = 26, dx = s * Math.sqrt(3), dy = s * 1.5;
          for (let row = -1; row * dy < h + s; row++) for (let col = -1; col * dx < w + dx; col++) { const cx = col * dx + (row % 2 ? dx / 2 : 0), cy = row * dy;
            g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k + Math.PI / 6; g.lineTo(cx + Math.cos(a) * s * 0.92, cy + Math.sin(a) * s * 0.92); } g.closePath(); g.stroke(); } });
        texHex.wrapS = texHex.wrapT = THREE.RepeatWrapping;
        const texFacets = canvasTex(384, 192, (g, w, h) => { // random flat facets as a normal map = cut-crystal look
          const pts = Array.from({ length: 60 }, () => [Math.random() * w, Math.random() * h, 128 + (Math.random() - 0.5) * 150, 128 + (Math.random() - 0.5) * 150]);
          const img = g.createImageData(w, h);
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let best = 1e9, bp; for (const p of pts) { let ddx = Math.abs(x - p[0]); ddx = Math.min(ddx, w - ddx); const d = ddx * ddx + (y - p[1]) ** 2; if (d < best) { best = d; bp = p; } }
            const i = (y * w + x) * 4; img.data[i] = bp[2]; img.data[i + 1] = bp[3]; img.data[i + 2] = 235; img.data[i + 3] = 255; }
          g.putImageData(img, 0, 0); }, false);
        const MAT = {
          goo: () => new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setHSL(330 / 360, 0.85, 0.5), roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03, sheen: 0.9, sheenColor: new THREE.Color().setHSL(330 / 360, 0.6, 0.8), sheenRoughness: 0.3, envMapIntensity: 1.3, ior: 1.45, specularIntensity: 1 }),
          // clear glass: nothing but reflections and a bright rim are added on top of whatever is behind it
          glass: () => new THREE.MeshPhysicalMaterial({ color: 0x0a1018, roughness: 0.02, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.01, ior: 1.5, specularIntensity: 1, envMapIntensity: 2.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
          force: () => new THREE.MeshPhysicalMaterial({ color: 0x000000, emissive: 0x22d3ee, emissiveMap: texHex, emissiveIntensity: 3.2, transparent: true, opacity: 0.25, roughness: 0.2, metalness: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
          beach: () => new THREE.MeshPhysicalMaterial({ map: texBeach, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.15, sheen: 0.3 }),
          metal: () => new THREE.MeshPhysicalMaterial({ color: 0xe8ebf0, metalness: 1, roughness: 0.18, clearcoat: 0.3, envMapIntensity: 2.6 }),
          amethyst: () => new THREE.MeshPhysicalMaterial({ color: 0x1c0738, emissive: 0x2a0a55, emissiveIntensity: 0.25, normalMap: texFacets, normalScale: new THREE.Vector2(1.4, 1.4), roughness: 0.03, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, clearcoatNormalMap: texFacets, clearcoatNormalScale: new THREE.Vector2(1.4, 1.4), iridescence: 0.8, iridescenceIOR: 1.6, specularIntensity: 1, specularColor: new THREE.Color(0xd8b4fe), envMapIntensity: 1.5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
        };
        let mat = MAT.goo();
        const ball = new THREE.Mesh(geo, mat); ball.castShadow = true;
        const group = new THREE.Group(); group.add(ball); boxG.add(group);
        const SHADOW = { goo: 1, beach: 1, metal: 1, amethyst: 0.4, force: 0.15, glass: 0 }; // see-through balls cast lighter (or no) shadows
        const glowTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(120,230,255,1)"); gr.addColorStop(0.35, "rgba(34,211,238,.45)"); gr.addColorStop(1, "rgba(34,211,238,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 })); halo.scale.set(R * 4.2, R * 4.2, 1); halo.visible = false; group.add(halo);
        const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, side: THREE.DoubleSide })); pool.visible = false; boxG.add(pool);
        const blueLight = new THREE.PointLight(0x22d3ee, 0, 6, 1.5); group.add(blueLight);
        setMaterial = () => { const old = mat; mat = (MAT[matId] || MAT.goo)(); ball.material = mat; const sh = SHADOW[matId] ?? 1; ball.castShadow = sh > 0; shell.material.opacity = 0.45 * sh;
          const glow = matId === "force"; halo.visible = pool.visible = glow; blueLight.intensity = glow ? 6 : 0; old.dispose(); };
        setMaterial();
        const hitSphere = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 24), new THREE.MeshBasicMaterial({ visible: false })); group.add(hitSphere);

        // body physics: the ball falls, rolls and bumps the walls of the box
        const B = new THREE.Vector3(0, 0.5, 0), BV = new THREE.Vector3(), F = new THREE.Vector3(), W8 = new THREE.Vector3(); let slump = 0; // W8 = spin (angular velocity)
        const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3();
        const walls = [[1, 0, 0, BOX.x1], [-1, 0, 0, -BOX.x0], [0, 1, 0, BOX.y1], [0, -1, 0, -BOX.y0], [0, 0, 1, BOX.z1], [0, 0, -1, -BOX.z0]].map(([x, y, z, d]) => ({ n: new THREE.Vector3(x, y, z), d, nl: new THREE.Vector3(), dl: 0, pen: 0 }));

        const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), qInv = new THREE.Quaternion();
        const ptrs = new Map();
        const setNdc = e => { const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); };
        cv.onpointerdown = e => {
          setNdc(e); ray.setFromCamera(ndc, camera); const h = ray.intersectObject(hitSphere)[0];
          try { cv.setPointerCapture(e.pointerId); } catch {}
          if (!h) { ptrs.set(e.pointerId, { mode: "spin", lx: e.clientX, ly: e.clientY }); cv.style.cursor = "grabbing"; return; }
          const p = { mode: "press", t0: performance.now(), lx: e.clientX, ly: e.clientY, moved: 0, hit: group.worldToLocal(h.point.clone()).normalize(), plane: new THREE.Plane(), target: h.point.clone(), off: new THREE.Vector3() };
          p.plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(tmp).negate(), h.point);
          ptrs.set(e.pointerId, p); cv.style.cursor = "grabbing";
        };
        cv.onpointermove = e => {
          const p = ptrs.get(e.pointerId); if (!p) return;
          if (p.mode === "spin") { // rotate the whole box around the screen's axes
            const dx = e.clientX - p.lx, dy = e.clientY - p.ly; p.lx = e.clientX; p.ly = e.clientY;
            boxG.rotateOnWorldAxis(tmp.set(0, 1, 0), dx * 0.008); boxG.rotateOnWorldAxis(tmp.set(1, 0, 0), dy * 0.008); return;
          }
          p.moved += Math.hypot(e.clientX - p.lx, e.clientY - p.ly); p.lx = e.clientX; p.ly = e.clientY;
          if (p.moved > 10) p.mode = "drag";
          setNdc(e); ray.setFromCamera(ndc, camera); ray.ray.intersectPlane(p.plane, p.target);
        };
        cv.onpointerup = cv.onpointercancel = e => {
          const p = ptrs.get(e.pointerId); if (!p) return;
          if (p.mode === "spin") { ptrs.delete(e.pointerId); if (!ptrs.size) cv.style.cursor = "grab"; return; }
          if (p.mode === "press" && performance.now() - p.t0 < 220) { // tap: gooey jiggle + a poke
            for (let i = 0; i < n; i++) { const x = rest[i * 3] / R, y = rest[i * 3 + 1] / R, z = rest[i * 3 + 2] / R, c = x * p.hit.x + y * p.hit.y + z * p.hit.z;
              const f = (-Math.exp(-(1 - c) * 10) * 0.07 + 0.012) * R * (0.1 + 0.9 * Math.min(1, soft)); V[i * 3] += x * f; V[i * 3 + 1] += y * f; V[i * 3 + 2] += z * f; }
            const nW = tmp.copy(p.hit).applyQuaternion(group.quaternion), imp = vA.copy(camera.getWorldDirection(vC)).transformDirection(new THREE.Matrix4().copy(boxG.matrixWorld).invert()).multiplyScalar(1.6);
            BV.addScaledVector(nW, -1.6); W8.add(vB.copy(nW).multiplyScalar(R).cross(imp).multiplyScalar(2.5 / R)); // off-center poke = spin
          }
          ptrs.delete(e.pointerId); if (!ptrs.size) cv.style.cursor = "grab";
        };

        let raf, last = performance.now(); const t0 = last;
        function frame(now) {
          raf = requestAnimationFrame(frame);
          const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
          if (cv.width !== Math.round(w * renderer.getPixelRatio()) || cv.height !== Math.round(h * renderer.getPixelRatio())) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); fitCamera(true); }
          fitCamera();
          const dt = Math.min(1 / 30, ((now || performance.now()) - last) / 1000); last = now || performance.now();
          const soft = +el.querySelector("#sqSoft").value, visc = +el.querySelector("#sqVisc").value, str = +el.querySelector("#sqStr").value;
          const sq = Math.min(1, Math.max(0, soft)), hard = 1 - sq; // hard = 0 at the default and above
          const k = (0.045 / visc) * sq + 0.3 * hard, damp = Math.min(0.95, 0.84 + 0.06 * visc) * sq + 0.78 * hard, t = (last - t0) / 1000; // thicker goo = slower; rubber snaps back
          const touching = [...ptrs.values()].filter(p => p.mode !== "spin"), grabbed = touching.some(p => p.mode === "drag");

          // ---- body forces ----
          boxG.updateMatrixWorld(); const qBoxInv = boxG.quaternion.clone().invert();
          const gDir = new THREE.Vector3(0, -1, 0).applyQuaternion(qBoxInv); F.copy(gDir).multiplyScalar(9.8);
          const toLocal = v => boxG.worldToLocal(v);
          for (const p of touching) {
            const hw = tmp.copy(p.hit).multiplyScalar(R).applyQuaternion(group.quaternion).add(B); // where the finger holds the ball now
            const tL = toLocal(p.target.clone());
            if (p.mode === "drag") { const pull = tmp2.copy(tL).sub(hw).multiplyScalar((22 / (str * Math.sqrt(visc))) * sq + 40 * hard); F.add(pull); W8.add(vA.copy(hw).sub(B).cross(pull).multiplyScalar(dt * 2.5 / (R * R))); } // pulling off-center twists it          // grab pulls the whole ball
            else { const depth = Math.min(1, 0.2 + (last - p.t0) / 1100); F.addScaledVector(tmp2.copy(p.hit).applyQuaternion(group.quaternion), -10 * depth); } // press pushes it into the floor/walls
            // local stretch: what the body can't keep up with, the goo makes up for (with resistance)
            p.off.copy(tL).sub(hw); const m = p.off.length(), mx = R * (0.5 + 0.75 * str); if (m > mx) p.off.multiplyScalar(mx / m);
            p.off.multiplyScalar(p.mode === "drag" ? Math.min(1.4, str) * (0.05 + 0.95 * sq) : 0); p.off.applyQuaternion(qInv.copy(group.quaternion).invert());
            { const inn = p.off.dot(p.hit); if (inn < 0) p.off.addScaledVector(p.hit, -inn * 0.75); } // goo doesn't fold in on itself
          }
          let onFloor = false;
          for (const W of walls) { // soft contact with each wall of the invisible box
            const pen = B.dot(W.n) + R - W.d;
            if (pen > 0) { const vn = BV.dot(W.n); F.addScaledVector(W.n, -(pen * (260 + 1400 * hard) + vn * 9 * (1 - 0.85 * hard))); if (W.n.dot(gDir) > 0.6) onFloor = true; }
          }
          BV.addScaledVector(F, dt); BV.multiplyScalar(grabbed ? 0.9 : 0.995);
          W8.multiplyScalar(grabbed ? 0.96 : 0.997); if (W8.length() > 25) W8.setLength(25);
          for (const W of walls) { // friction where the ball touches a wall: slipping turns spin into rolling and back
            if (B.dot(W.n) + R - W.d <= 0) continue;
            const rc = vA.copy(W.n).multiplyScalar(R), slip = vB.copy(BV).add(vC.copy(W8).cross(rc)); slip.addScaledVector(W.n, -slip.dot(W.n));
            const mu = touching.length && !grabbed ? 0.5 : 0.12, f = slip.multiplyScalar(-mu);
            BV.add(f); W8.add(vC.copy(rc).cross(f).multiplyScalar(2.5 / (R * R)));
          }
          if (onFloor && !grabbed) { const fr = touching.length ? 0.8 : 0.995, vn = BV.dot(gDir); BV.addScaledVector(gDir, -vn).multiplyScalar(fr).addScaledVector(gDir, vn); W8.multiplyScalar(touching.length ? 0.85 : 0.995); } // pressed = held in place
          B.addScaledVector(BV, dt);
          B.x = Math.max(BOX.x0 + R * 0.5, Math.min(BOX.x1 - R * 0.5, B.x)); B.y = Math.max(BOX.y0 + R * 0.5, Math.min(BOX.y1 - R * 0.5, B.y)); B.z = Math.max(BOX.z0 + R * 0.5, Math.min(BOX.z1 - R * 0.5, B.z));
          group.position.copy(B);
          // turn the ball by its spin
          { const w = W8.length(); if (w > 1e-4) group.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(vA.copy(W8).divideScalar(w), w * dt)); }
          group.updateMatrixWorld();
          qInv.copy(group.quaternion).invert();
          // slump: resting goo slowly sags and spreads; picking it up lets it round out again
          slump += ((onFloor && !grabbed ? Math.min(1, 0.15 + 0.45 * visc) * sq : 0) - slump) * dt * (onFloor && !grabbed ? 0.9 / visc : 2.5);
          const gB = tmp.copy(gDir).applyQuaternion(qInv).clone(), sa = 1 - (0.22 + 0.14 * visc) * slump, sb = 1 / Math.sqrt(sa);
          let squash = 0;
          for (const W of walls) {
            W.nl.copy(W.n).applyQuaternion(qInv); W.dl = W.d - B.dot(W.n);
            const side = Math.abs(W.n.dot(gDir)) < 0.5, reach = R * 1.03 * (side ? sb : 1);
            W.pen = Math.max(0, reach - W.dl); W.near = Math.max(0, 1 - Math.max(0, W.dl - R * 0.6) / (R * (0.7 + 0.5 * visc))); squash += W.pen * (side ? 0.3 : 1);
          }

          // ---- surface deformation ----
          const Fp = touching.map(p => ({ h: p.hit, o: p.off, ol: p.off.length(), u: p.hit.clone().multiplyScalar(R).add(p.off).normalize(), depth: (p.mode === "press" ? Math.min(1, 0.18 + (last - p.t0) / 1100) : 0.16) * Math.max(0.04, Math.min(1.5, soft)) }));
          const bulge = (Fp.reduce((s, f) => s + f.depth, 0) * 0.05 + squash * 0.45 * (0.1 + 0.9 * sq)) * R;
          for (let i = 0; i < n; i++) {
            const i3 = i * 3, x = rest[i3] / R, y = rest[i3 + 1] / R, z = rest[i3 + 2] / R;
            let r = R * 0.01 * sq * Math.sin(x * 3 + t * 0.4) * Math.sin(y * 3.4 - t * 0.3) * Math.sin(z * 2.8 + t * 0.35) + bulge;
            let ox = 0, oy = 0, oz = 0;
            for (const f of Fp) {
              const c = x * f.h.x + y * f.h.y + z * f.h.z;
              r -= Math.exp(-(1 - c) * 16) * 0.38 * f.depth * R;
              if (f.ol > 0.001) {
                const wgt = Math.exp(-(1 - c) * 9); ox += f.o.x * wgt; oy += f.o.y * wgt; oz += f.o.z * wgt;
                // gooey strand: the middle of the pull necks in and droops under gravity
                const vu = x * f.u.x + y * f.u.y + z * f.u.z, mid = 4 * wgt * (1 - wgt) * Math.max(0, vu), amt = Math.min(1.4, f.ol / R) * mid; // only the side being pulled
                const pinch = amt * 0.2 * Math.min(1.6, str) * (0.6 + 0.3 * visc), droop = amt * R * 0.3 * visc;  // pinch toward the strand's axis
                ox -= (x - f.u.x * vu) * pinch * R - gB.x * droop; oy -= (y - f.u.y * vu) * pinch * R - gB.y * droop; oz -= (z - f.u.z * vu) * pinch * R - gB.z * droop;
              }
            }
            let tx = x * r + ox, ty = y * r + oy, tz = z * r + oz;
            if (slump > 0.01) { // sag along gravity, spread sideways (volume kept), bottom stays put
              const hc = x * gB.x + y * gB.y + z * gB.z, px0 = x - gB.x * hc, py0 = y - gB.y * hc, pz0 = z - gB.z * hc;
              tx += (px0 * (sb - 1) + gB.x * hc * (sa - 1) + gB.x * (1 - sa)) * R; ty += (py0 * (sb - 1) + gB.y * hc * (sa - 1) + gB.y * (1 - sa)) * R; tz += (pz0 * (sb - 1) + gB.z * hc * (sa - 1) + gB.z * (1 - sa)) * R;
              for (const W of walls) { if (!W.near) continue; const c = x * W.nl.x + y * W.nl.y + z * W.nl.z; if (c > 0) { const f = Math.pow(c, 3.4 - visc) * W.near * slump * (0.25 + 0.6 * visc) * R; tx += W.nl.x * f; ty += W.nl.y * f; tz += W.nl.z * f; } } // ooze into walls & corners
            }
            V[i3] = (V[i3] + (tx - D[i3]) * k) * damp; D[i3] += V[i3];
            V[i3 + 1] = (V[i3 + 1] + (ty - D[i3 + 1]) * k) * damp; D[i3 + 1] += V[i3 + 1];
            V[i3 + 2] = (V[i3 + 2] + (tz - D[i3 + 2]) * k) * damp; D[i3 + 2] += V[i3 + 2];
            let px = rest[i3] + D[i3], py = rest[i3 + 1] + D[i3 + 1], pz = rest[i3 + 2] + D[i3 + 2];
            for (const W of walls) { if (!W.pen && !W.near) continue; const dist = px * W.nl.x + py * W.nl.y + pz * W.nl.z - W.dl, e = R * 0.12; if (dist > -e) { const sh = dist > e ? dist : (dist + e) * (dist + e) / (4 * e); px -= W.nl.x * sh; py -= W.nl.y * sh; pz -= W.nl.z * sh; } } // flatten against floor/walls
            posA.array[i3] = px; posA.array[i3 + 1] = py; posA.array[i3 + 2] = pz;
          }
          posA.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
          if (matId === "force") {
            let fw = walls[0]; for (const W of walls) if (W.n.dot(gDir) > fw.n.dot(gDir)) fw = W;
            const gap = Math.max(0, fw.d - B.dot(fw.n) - R), sz = R * (3.4 + gap * 1.2);
            pool.position.copy(B).addScaledVector(fw.n, fw.d - B.dot(fw.n) - 0.02); pool.lookAt(vA.copy(pool.position).sub(fw.n).applyMatrix4(boxG.matrixWorld)); pool.scale.set(sz, sz, 1);
            pool.material.opacity = Math.max(0.15, 0.95 - gap * 0.35) * (0.85 + Math.sin(t * 3) * 0.15);
            texHex.offset.y = (t * 0.05) % 1; mat.emissiveIntensity = 3 + Math.sin(t * 3) * 0.6; }
          renderer.render(scene, camera);
        }
        cv._ball = () => { const v = boxG.localToWorld(B.clone()).project(camera), r = cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };
        frame();
        cleanup = () => { cancelAnimationFrame(raf); geo.dispose(); mat.dispose(); [texBeach, texBubbles, texHex, texFacets, glowTex].forEach(x => x.dispose()); env.dispose(); pmrem.dispose(); renderer.dispose(); };
      })();
      return () => { stop = true; cleanup(); };
    }
  }
];
