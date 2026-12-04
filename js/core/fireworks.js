/**
 * Fuegos artificiales ligeros en Canvas 2D.
 * - Colores: rojo #960C1D, morado #441533 y destellos blancos.
 * - Varios puntos de lanzamiento, partículas finas con desvanecimiento suave
 *   (sin destellos estroboscópicos: no hay cambios bruscos de luminancia).
 * - pointer-events: none → nunca bloquea botones.
 * - Se autodestruye al terminar. Respeta prefers-reduced-motion.
 */
const COLORS = ['#960C1D', '#441533', '#FFFFFF', '#B3263A', '#6A2A55', '#FFFFFF'];

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function launchFireworks({ duration = 2600, grand = false } = {}) {
  if (prefersReducedMotion()) return Promise.resolve();

  const veil = document.createElement('div');
  veil.className = 'fw-veil';
  const canvas = document.createElement('canvas');
  canvas.className = 'fw-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(veil, canvas);
  requestAnimationFrame(() => veil.classList.add('is-on'));

  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W, H;
  const resize = () => {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const small = W < 640;
  const rockets = [];
  const sparks = [];
  const totalRockets = grand ? (small ? 11 : 16) : (small ? 6 : 9);
  const launchWindow = duration * 0.62;
  const schedule = Array.from({ length: totalRockets }, (_, i) =>
    (i / totalRockets) * launchWindow + Math.random() * 180);

  function spawnRocket() {
    const x = W * (0.12 + Math.random() * 0.76);
    rockets.push({
      x, y: H + 10,
      vx: (Math.random() - 0.5) * 1.2,
      vy: -(H * 0.0105 + Math.random() * H * 0.004),
      targetY: H * (0.14 + Math.random() * 0.36),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    });
  }

  function burst(r) {
    const n = (small ? 46 : 70) + Math.floor(Math.random() * 20);
    const base = r.color;
    const speed = 2.2 + Math.random() * 2.4;
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n + Math.random() * 0.12;
      const s = speed * (0.55 + Math.random() * 0.5);
      sparks.push({
        x: r.x, y: r.y, px: r.x, py: r.y,
        vx: Math.cos(ang) * s, vy: Math.sin(ang) * s,
        life: 1, decay: 0.011 + Math.random() * 0.01,
        color: Math.random() < 0.28 ? '#FFFFFF' : base,
        w: Math.random() < 0.15 ? 2.2 : 1.3,
      });
    }
  }

  const t0 = performance.now();
  let launched = 0;
  return new Promise((resolve) => {
    function frame(t) {
      const el = t - t0;
      while (launched < totalRockets && schedule[launched] <= el) { spawnRocket(); launched++; }

      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round';

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        const py = r.y;
        r.x += r.vx; r.y += r.vy; r.vy *= 0.985;
        ctx.strokeStyle = 'rgba(255,255,255,.85)';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(r.x, py + 10); ctx.lineTo(r.x, r.y); ctx.stroke();
        if (r.y <= r.targetY || r.vy > -1.5) { burst(r); rockets.splice(i, 1); }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.px = p.x; p.py = p.y;
        p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.045;
        p.x += p.vx; p.y += p.vy;
        p.life -= p.decay;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.1));
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.w;
        ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      const done = el > duration && sparks.length === 0 && rockets.length === 0;
      if (el > duration - 500) veil.classList.remove('is-on');
      if (!done && el < duration + 2200) requestAnimationFrame(frame);
      else {
        window.removeEventListener('resize', resize);
        canvas.remove();
        setTimeout(() => veil.remove(), 600);
        resolve();
      }
    }
    requestAnimationFrame(frame);
  });
}
