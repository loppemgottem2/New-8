// Starfield: stars drift slowly and twinkle at random; a shooting star streaks by now and then
(() => {
  const c = document.getElementById("space"), g = c.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, d, stars = [], shoot = null, nextShoot = performance.now() + rand(1500, 4000), last = performance.now();
  function rand(a, b) { return a + Math.random() * (b - a); }

  function size() {
    d = Math.min(2, devicePixelRatio || 1);
    W = c.width = innerWidth * d; H = c.height = innerHeight * d;
    stars = Array.from({ length: Math.round(innerWidth * innerHeight / 2600) }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: (Math.random() ** 3 * 1.6 + 0.3) * d,
      drift: rand(0.005, 0.045), base: rand(0.35, 0.85),
      tw: 0, twSpeed: 0, // twinkle: 0 = resting, otherwise 0→1 progress of a flare
      hue: Math.random() < 0.15 ? rand(200, 320) : 0
    }));
  }

  function frame(now) {
    const dt = Math.min(50, now - last); last = now;
    g.clearRect(0, 0, W, H);
    for (const s of stars) {
      if (!still) {
        s.y += s.drift * s.r * dt / 16; if (s.y > H) s.y = 0;
        if (!s.tw && Math.random() < 0.0006 * dt / 16) { s.tw = 0.0001; s.twSpeed = rand(0.0012, 0.003); } // random flare
        if (s.tw) { s.tw += s.twSpeed * dt; if (s.tw >= 1) s.tw = 0; }
      }
      const flare = s.tw ? Math.sin(s.tw * Math.PI) : 0;           // rises then fades
      const a = Math.min(1, s.base + flare * (1 - s.base) + (Math.random() - 0.5) * 0.06); // slight shimmer
      const r = s.r * (1 + flare * 1.2);
      g.fillStyle = s.hue ? `hsla(${s.hue},80%,82%,${a})` : `rgba(255,255,255,${a})`;
      g.beginPath(); g.arc(s.x, s.y, r, 0, 6.28); g.fill();
      if (flare > 0.5 && s.r > 0.9 * d) { // little cross sparkle on bright flares
        g.strokeStyle = `rgba(255,255,255,${(flare - 0.5) * 1.2})`; g.lineWidth = 0.6 * d;
        g.beginPath(); g.moveTo(s.x - r * 4, s.y); g.lineTo(s.x + r * 4, s.y); g.moveTo(s.x, s.y - r * 4); g.lineTo(s.x, s.y + r * 4); g.stroke();
      }
    }

    if (!still) {
      if (!shoot && now > nextShoot) {
        const ang = rand(0.25, 0.65) * (Math.random() < 0.5 ? 1 : -1), dir = ang > 0 ? 1 : -1; // left→right or right→left, angled down
        shoot = { x: dir > 0 ? rand(-0.1, 0.6) * W : rand(0.4, 1.1) * W, y: rand(0, 0.45) * H,
                  vx: Math.cos(Math.abs(ang)) * dir, vy: Math.sin(Math.abs(ang)), speed: rand(0.6, 1.0) * d, len: rand(220, 380) * d, life: 0, dur: rand(1300, 2000) };
      }
      if (shoot) {
        shoot.life += dt; const p = shoot.life / shoot.dur;
        shoot.x += shoot.vx * shoot.speed * dt; shoot.y += shoot.vy * shoot.speed * dt;
        const fade = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85;
        const tx = shoot.x - shoot.vx * shoot.len, ty = shoot.y - shoot.vy * shoot.len;
        const gr = g.createLinearGradient(shoot.x, shoot.y, tx, ty);
        gr.addColorStop(0, `rgba(255,255,255,${fade})`); gr.addColorStop(0.3, `rgba(180,200,255,${fade * 0.5})`); gr.addColorStop(1, "rgba(180,200,255,0)");
        g.strokeStyle = gr; g.lineWidth = 3 * d; g.lineCap = "round"; g.shadowColor = "rgba(170,190,255,.9)"; g.shadowBlur = 14 * d;
        g.beginPath(); g.moveTo(shoot.x, shoot.y); g.lineTo(tx, ty); g.stroke();
        g.fillStyle = `rgba(255,255,255,${fade})`; g.beginPath(); g.arc(shoot.x, shoot.y, 2.6 * d, 0, 6.28); g.fill(); g.shadowBlur = 0;
        if (p >= 1) { shoot = null; nextShoot = now + rand(4000, 10000); } // every 4–10 s
      }
      requestAnimationFrame(frame);
    }
  }
  addEventListener("resize", () => { size(); if (still) frame(performance.now()); });
  size(); requestAnimationFrame(frame);
})();
