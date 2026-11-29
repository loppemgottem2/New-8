// Animated starfield with twinkle, slow drift and the occasional shooting star
(() => {
  const c = document.getElementById("space"), g = c.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, stars = [], shoot = null;
  function size() {
    const d = Math.min(2, devicePixelRatio || 1);
    W = c.width = innerWidth * d; H = c.height = innerHeight * d;
    stars = Array.from({ length: Math.round(innerWidth * innerHeight / 2600) }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: (Math.random() ** 3 * 1.6 + 0.3) * d,
      s: Math.random() * 0.04 + 0.005, p: Math.random() * 6.28, hue: Math.random() < 0.15 ? 220 + Math.random() * 100 : 0
    }));
  }
  function frame(t) {
    g.clearRect(0, 0, W, H);
    for (const s of stars) {
      if (!still) { s.y += s.s * s.r; if (s.y > H) s.y = 0; }
      const a = 0.45 + 0.55 * Math.sin(t / 900 + s.p);
      g.fillStyle = s.hue ? `hsla(${s.hue},80%,80%,${a})` : `rgba(255,255,255,${a})`;
      g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.28); g.fill();
    }
    if (!still) {
      if (!shoot && Math.random() < 0.004) shoot = { x: Math.random() * W, y: Math.random() * H * 0.4, l: 0 };
      if (shoot) {
        shoot.l += 0.025;
        const len = 160 * (devicePixelRatio || 1), x = shoot.x + shoot.l * W * 0.4, y = shoot.y + shoot.l * W * 0.18;
        const gr = g.createLinearGradient(x, y, x - len, y - len * 0.45);
        gr.addColorStop(0, `rgba(255,255,255,${1 - shoot.l})`); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.strokeStyle = gr; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len, y - len * 0.45); g.stroke();
        if (shoot.l >= 1) shoot = null;
      }
      requestAnimationFrame(frame);
    }
  }
  addEventListener("resize", () => { size(); if (still) frame(0); });
  size(); requestAnimationFrame(frame);
})();
