// RANKD: ranking engine + live Wikipedia media + 3D scroll scene
const TOPICS = window.RANKD_TOPICS;
const $ = id => document.getElementById(id);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
$("yr").textContent = new Date().getFullYear();

// ---------- formatting ----------
function big(v) {
  const a = Math.abs(v);
  if (a >= 1e12) return (v / 1e12).toFixed(2).replace(/\.?0+$/, "") + " trillion";
  if (a >= 1e9) return (v / 1e9).toFixed(2).replace(/\.?0+$/, "") + " billion";
  if (a >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, "") + " million";
  return Math.round(v).toLocaleString();
}
function fmt(v, unit, short) {
  switch (unit) {
    case "usd": return "$" + (short ? big(v).replace(" billion", "B").replace(" million", "M").replace(" trillion", "T") : big(v));
    case "m": return v.toLocaleString() + " m";
    case "km": return v.toLocaleString() + " km";
    case "km2": return (short ? big(v).replace(" million", "M") : v.toLocaleString()) + " km²";
    case "seats": return v.toLocaleString() + (short ? "" : " seats");
    case "people": return short ? big(v).replace(" billion", "B").replace(" million", "M") : big(v) + " people";
    default: return v.toLocaleString();
  }
}

// ---------- the ranking engine ----------
// Sorts, dedupes, ranks, and works out each entry's share and gap,
// so any dataset dropped into data.js becomes a chart automatically.
function rank(topic, n = 10) {
  const seen = new Set();
  const rows = topic.items
    .filter(i => Number.isFinite(i.v) && !seen.has(i.name) && seen.add(i.name))
    .sort((a, b) => b.v - a.v).slice(0, n);
  const max = rows[0].v, total = rows.reduce((s, r) => s + r.v, 0);
  return {
    max, total, ratio: max / rows[rows.length - 1].v,
    rows: rows.map((r, i) => ({ ...r, rank: i + 1, pct: r.v / max, share: r.v / total, nextGap: rows[i + 1] ? r.v - rows[i + 1].v : 0 }))
  };
}

// ---------- live Wikipedia media (cached 7 days) ----------
const CACHE_KEY = "rankd-wiki-v1", TTL = 7 * 864e5;
let wikiCache = {};
try { wikiCache = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}"); } catch {}
function saveCache() { try { localStorage.setItem(CACHE_KEY, JSON.stringify(wikiCache)); } catch {} }
async function wiki(title) {
  const c = wikiCache[title];
  if (c && Date.now() - c.at < TTL) return c;
  try {
    const r = await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title.replace(/ /g, "_")));
    if (!r.ok) throw 0;
    const j = await r.json();
    const img = j.thumbnail?.source ? j.thumbnail.source.replace(/\/\d+px-/, "/640px-") : null;
    const out = { at: Date.now(), img, desc: j.extract || j.description || "", url: j.content_urls?.desktop?.page || "https://en.wikipedia.org/wiki/" + encodeURIComponent(title) };
    wikiCache[title] = out; saveCache();
    return out;
  } catch { return { img: null, desc: "", url: "https://en.wikipedia.org/wiki/" + encodeURIComponent(title) }; }
}

// ---------- topic chips ----------
function buildChips(active) {
  let html = "", lastCat = "";
  for (const t of TOPICS) {
    if (t.cat !== lastCat) { html += `<span class="cat">${t.cat}</span>`; lastCat = t.cat; }
    html += `<button class="chip${t.id === active ? " on" : ""}" data-id="${t.id}">${t.emoji} ${t.title.replace(/ (in the World|on Earth|of All Time|Ever Sold|Ever Made)$/, "")}</button>`;
  }
  $("chips").innerHTML = html;
  $("chips").querySelectorAll(".chip").forEach(b => b.onclick = () => go(b.dataset.id));
  $("chips").querySelector(".on")?.scrollIntoView({ inline: "center", block: "nearest" });
}
function go(id) { if (location.hash.slice(1) === id) return; location.hash = id; }

// ---------- render a topic ----------
let current = null, observer = null;
function render(id) {
  const topic = TOPICS.find(t => t.id === id) || TOPICS[0];
  const R = rank(topic);
  current = { topic, R };
  document.title = topic.title + " – RANKD";
  buildChips(topic.id);

  $("iEmoji").textContent = topic.emoji;
  $("iTitle").textContent = topic.title;
  $("iSub").textContent = topic.sub;
  $("iTiles").innerHTML = [
    ["#1", R.rows[0].name.split(",")[0]],
    ["#1 value", fmt(R.max, topic.unit, true)],
    ["Top 10 combined", fmt(R.total, topic.unit, true)],
    ["#1 vs #10", R.ratio.toFixed(R.ratio < 10 ? 2 : 0) + "×"]
  ].map(([k, v]) => `<div class="tile"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("");

  // countdown: #10 first, #1 last
  const order = [...R.rows].reverse();
  $("items").innerHTML = order.map(r => `
    <section class="s item" data-rank="${r.rank}">
      <article class="rk${r.rank === 1 ? " first" : ""}">
        <div class="num">#${r.rank}</div>
        <h2>${r.name}</h2>
        <div class="val">${fmt(r.v, topic.unit)}</div>
        ${r.note ? `<div class="note">${r.note}</div>` : ""}
        <div class="ph" data-img="${r.rank}">${topic.emoji}</div>
        <p class="desc" data-desc="${r.rank}"></p>
        <div class="meter"><i style="width:${(r.pct * 100).toFixed(1)}%"></i></div>
        <div class="meter-l">${r.rank === 1 ? `The record holder · ${fmt(r.nextGap, topic.unit, true)} ahead of #2` : `${(r.pct * 100).toFixed(r.pct > .995 ? 1 : 0)}% of #1` + (r.rank < R.rows.length ? ` · ${fmt(r.nextGap, topic.unit, true)} ahead of #${r.rank + 1}` : "")}</div>
        <a class="src" data-link="${r.rank}" target="_blank" rel="noopener">Read more on Wikipedia →</a>
      </article>
    </section>`).join("");

  $("oTitle").textContent = topic.title + ": the full chart";
  $("bars").innerHTML = R.rows.map(r => `
    <div class="bar${r.rank === 1 ? " top" : ""}" role="listitem" data-tip="#${r.rank} ${r.name}: ${fmt(r.v, topic.unit)} (${(r.share * 100).toFixed(1)}% of the top-10 total)">
      <span class="lab">${r.rank}. ${r.name}</span>
      <span class="tr"><span class="fill" style="display:block;width:${(r.pct * 100).toFixed(1)}%"></span></span>
      <span class="amt">${fmt(r.v, topic.unit, true)}</span>
    </div>`).join("");
  $("oSrc").textContent = "Source: " + topic.source + ". Photos and descriptions load live from Wikipedia.";
  const rel = topic.related.map(r => TOPICS.find(t => t.id === r)).filter(Boolean);
  const next = TOPICS[(TOPICS.indexOf(topic) + 1) % TOPICS.length];
  if (!rel.includes(next)) rel.push(next);
  $("rel").innerHTML = rel.map(t => `<button class="chip" data-id="${t.id}">${t.emoji} ${t.title}</button>`).join("");
  $("rel").querySelectorAll(".chip").forEach(b => b.onclick = () => { go(b.dataset.id); });

  // reveal cards as they scroll in
  observer?.disconnect();
  observer = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("vis", e.isIntersecting)), { threshold: 0.35 });
  document.querySelectorAll(".rk").forEach(el => observer.observe(el));

  window.scrollTo({ top: 0 });
  Scene.build(R.rows, topic);
  measure();

  // pull live media
  R.rows.forEach(async r => {
    const w = await wiki(r.t);
    if (current.topic !== topic) return;
    const ph = document.querySelector(`[data-img="${r.rank}"]`);
    if (w.img && ph) {
      const img = new Image(); img.alt = r.name; img.src = w.img;
      img.onload = () => ph.replaceWith(img);
      Scene.setImage(r.rank, w.img);
    }
    const d = document.querySelector(`[data-desc="${r.rank}"]`); if (d) d.textContent = w.desc;
    const a = document.querySelector(`[data-link="${r.rank}"]`); if (a) a.href = w.url;
  });
}

// ---------- tooltip on the chart ----------
const tip = $("tip");
$("bars").addEventListener("mousemove", e => {
  const b = e.target.closest(".bar"); if (!b) { tip.style.display = "none"; return; }
  tip.textContent = b.dataset.tip; tip.style.display = "block";
  tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + "px"; tip.style.top = e.clientY + 14 + "px";
});
$("bars").addEventListener("mouseleave", () => tip.style.display = "none");

// ---------- scroll → scene progress ----------
let mids = [];
function measure() {
  const secs = [$("intro"), ...document.querySelectorAll("#items .item"), $("outro")];
  mids = secs.map(s => s.offsetTop + s.offsetHeight / 2);
}
function progress() {
  const y = scrollY + innerHeight / 2;
  if (!mids.length || y <= mids[0]) return -1;
  for (let i = 0; i < mids.length - 1; i++) {
    if (y < mids[i + 1]) return i - 1 + (y - mids[i]) / (mids[i + 1] - mids[i]);
  }
  return mids.length - 2;
}
addEventListener("resize", measure);

// ---------- 3D scene ----------
const Scene = { build() {}, setImage() {} };
let THREE;
try { THREE = await import("three"); } catch (e) { $("scene").style.display = "none"; }

if (THREE) {
  const canvas = $("scene");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.setClearColor(0x07080d);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x07080d, 60, 260);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
  camera.position.set(0, 60, 60);

  scene.add(new THREE.HemisphereLight(0xaab4ff, 0x10101a, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(30, 60, 40); scene.add(sun);
  const glow = new THREE.PointLight(0x22d3ee, 40, 60); scene.add(glow);

  // starfield
  const sg = new THREE.BufferGeometry(), sp = new Float32Array(2400 * 3);
  for (let i = 0; i < sp.length; i += 3) { sp[i] = (Math.random() - .5) * 600; sp[i + 1] = Math.random() * 300 - 20; sp[i + 2] = -Math.random() * 600 + 150; }
  sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x9aa6ff, size: 0.7, sizeAttenuation: true }));
  scene.add(stars);

  // ground grid
  const grid = new THREE.GridHelper(800, 160, 0x3b3f7a, 0x1a1c33); grid.position.z = -150; scene.add(grid);

  const loader = new THREE.TextureLoader(); loader.setCrossOrigin("anonymous");
  let group = null, slots = [];
  const camPos = new THREE.Vector3(0, 60, 60), camLook = new THREE.Vector3(0, 10, -120);
  const curLook = camLook.clone();

  function rankSprite(text, gold) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 128;
    const g = c.getContext("2d");
    g.font = "900 96px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    const grd = g.createLinearGradient(0, 0, 256, 0);
    grd.addColorStop(0, gold ? "#fbbf24" : "#818cf8"); grd.addColorStop(1, gold ? "#f97316" : "#22d3ee");
    g.fillStyle = grd; g.fillText(text, 128, 68);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    s.scale.set(8, 4, 1); return s;
  }

  function dispose(o) {
    o.traverse(n => { n.geometry?.dispose(); const m = n.material; if (m) { (Array.isArray(m) ? m : [m]).forEach(x => { x.map?.dispose(); x.dispose(); }); } });
  }

  Scene.build = (rows) => {
    if (group) { scene.remove(group); dispose(group); }
    group = new THREE.Group(); slots = [];
    const order = [...rows].reverse(); // #10 first along the path
    order.forEach((r, d) => {
      const H = 2 + 34 * r.pct;
      const x = 0, z = -d * 30;
      const gold = r.rank === 1;
      const g = new THREE.Group(); g.position.set(x, 0, z);

      const col = gold ? 0xfbbf24 : new THREE.Color().setHSL(0.66 - d * 0.02, 0.7, 0.55);
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(5, H, 5),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25, metalness: 0.4, roughness: 0.35 }));
      pillar.position.y = H / 2; g.add(pillar);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(pillar.geometry), new THREE.LineBasicMaterial({ color: gold ? 0xfff1c1 : 0x67e8f9 }));
      edges.position.copy(pillar.position); g.add(edges);

      const ring = new THREE.Mesh(new THREE.RingGeometry(5, 5.6, 48), new THREE.MeshBasicMaterial({ color: gold ? 0xfbbf24 : 0x22d3ee, side: THREE.DoubleSide, transparent: true, opacity: 0.6 }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring);

      // floating photo frame (texture swapped in when the Wikipedia image arrives)
      const frame = new THREE.Group(); frame.position.y = H + 6;
      const back = new THREE.Mesh(new THREE.BoxGeometry(10.6, 8.1, 0.4), new THREE.MeshStandardMaterial({ color: 0x1b1e33, metalness: 0.6, roughness: 0.3, emissive: gold ? 0x3a2a00 : 0x0b1030 }));
      const photo = new THREE.Mesh(new THREE.PlaneGeometry(10, 7.5), new THREE.MeshBasicMaterial({ color: 0x2a2f55 }));
      photo.position.z = 0.22;
      const photoBack = photo.clone(); photoBack.rotation.y = Math.PI; photoBack.position.z = -0.22;
      frame.add(back, photo, photoBack); g.add(frame);

      const label = rankSprite("#" + r.rank, gold); label.position.set(0, H + 12.5, 0); g.add(label);

      group.add(g);
      slots.push({ rank: r.rank, g, frame, photo, photoBack, back, H, d });
    });
    scene.add(group);
  };

  Scene.setImage = (rankNo, url) => {
    const s = slots.find(x => x.rank === rankNo); if (!s) return;
    loader.load(url, tex => {
      if (!slots.includes(s)) { tex.dispose(); return; }
      tex.colorSpace = THREE.SRGBColorSpace;
      const a = tex.image.width / tex.image.height || 4 / 3;
      const w = a >= 1 ? 10 : 7.5 * a, h = a >= 1 ? 10 / a : 7.5;
      [s.photo, s.photoBack].forEach(p => { p.geometry.dispose(); p.geometry = new THREE.PlaneGeometry(w, h); p.material.map = tex; p.material.color.set(0xffffff); p.material.needsUpdate = true; });
      s.back.scale.set((w + 0.6) / 10.6, (h + 0.6) / 8.1, 1);
    });
  };

  // side-on camera: the towers line up like a skyline, the current one framed beside the card
  const SIDE = new THREE.Vector3(0.82, 0, 0.57).normalize();
  function targetFor(k, out) {
    const mobile = innerWidth < 760;
    if (k < 0 || k >= slots.length) { // overview of the whole chart
      const midZ = -(slots.length - 1) * 15;
      out.look.set(0, 12, midZ);
      out.pos.copy(out.look).addScaledVector(SIDE, mobile ? 230 : 170).setY(mobile ? 70 : 55); return;
    }
    const s = slots[k], p = s.g.position;
    const top = s.H + 15, dist = Math.max(30, top * 1.3) * (mobile ? 1.5 : 1);
    const T = new THREE.Vector3(p.x, top * 0.5, p.z);
    out.pos.copy(T).addScaledVector(SIDE, dist).setY(top * 0.55 + 3);
    const right = new THREE.Vector3(SIDE.z, 0, -SIDE.x); // screen-right as seen from the camera
    out.look.copy(T);
    if (mobile) out.look.y -= top * 0.3; else out.look.addScaledVector(right, -dist * 0.3);
  }
  const A = { pos: new THREE.Vector3(), look: new THREE.Vector3() }, B = { pos: new THREE.Vector3(), look: new THREE.Vector3() };

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize); resize();

  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    const f = progress(), k0 = Math.floor(f), frac = f - k0;
    targetFor(k0, A); targetFor(k0 + 1, B);
    camPos.lerpVectors(A.pos, B.pos, frac); camLook.lerpVectors(A.look, B.look, frac);
    const ease = reduceMotion ? 1 : 0.08;
    camera.position.lerp(camPos, ease); curLook.lerp(camLook, ease); camera.lookAt(curLook);
    glow.position.copy(camera.position).add(new THREE.Vector3(0, 4, -10));
    if (!reduceMotion) {
      slots.forEach(s => { s.frame.position.y = s.H + 6 + Math.sin(t * 1.2 + s.d) * 0.5; s.frame.rotation.y = Math.sin(t * 0.5 + s.d) * 0.45; });
      stars.rotation.y = t * 0.005;
    }
    renderer.render(scene, camera);
  })();
}

// ---------- boot ----------
addEventListener("hashchange", () => render(location.hash.slice(1)));
render(location.hash.slice(1) || TOPICS[0].id);
