/* =========================================================
   Fondo: topología de red
   En reposo es un mapa quieto. Cerca del mouse los enlaces se encienden,
   y un clic envía paquetes por la red desde el nodo más cercano.
   Solo se redibuja cuando algo cambia.
   ========================================================= */
const CONFIG = {
  cell: 120,     // separación media entre nodos (px)
  max: 170,      // largo máximo de un enlace (px)
  radius: 230,   // alcance del mouse (px)
  alpha: 0.13,   // opacidad de los enlaces en reposo
  hops: 5,       // saltos que recorre un paquete
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

export function netField() {
  const canvas = document.createElement('canvas');
  canvas.id = 'netField';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  let W, H, nodes = [], packets = [], colors, raf = 0;
  const m = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

  const readColors = () => {
    const cs = getComputedStyle(document.documentElement), v = (n) => cs.getPropertyValue(n).trim();
    colors = { line: v('--dim'), hot: v('--accent'), pkt: v('--accent-2') };
  };
  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nodes = []; packets = [];
    // posiciones pseudoaleatorias estables: el mapa no cambia al redimensionar
    const rnd = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    for (let i = -1; i <= W / CONFIG.cell + 1; i++) for (let j = -1; j <= H / CONFIG.cell + 1; j++) {
      nodes.push({ x: (i + rnd(i, j) * 0.8) * CONFIG.cell, y: (j + rnd(j + 9, i) * 0.8) * CONFIG.cell, hub: rnd(i + 3, j + 5) > 0.86, to: [] });
    }
    nodes.forEach((a, i) => nodes.forEach((b, k) => {
      if (k !== i && Math.hypot(a.x - b.x, a.y - b.y) < CONFIG.max && rnd(Math.min(i, k), Math.max(i, k)) > 0.45) a.to.push(k);
    }));
  }
  const heat = (x, y) => Math.max(0, 1 - Math.hypot(x - m.x, y - m.y) / CONFIG.radius);

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    nodes.forEach((a, i) => {
      for (const k of a.to) {
        if (k < i) continue;
        const b = nodes[k], h = heat((a.x + b.x) / 2, (a.y + b.y) / 2);
        ctx.globalAlpha = CONFIG.alpha + h * 0.5;
        ctx.strokeStyle = h > 0.02 ? colors.hot : colors.line;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      const h = heat(a.x, a.y), s = (a.hub ? 3 : 1.6) + h * 2;
      ctx.globalAlpha = 0.3 + h * 0.6;
      ctx.fillStyle = h > 0.02 ? colors.hot : colors.line;
      ctx.fillRect(a.x - s, a.y - s, s * 2, s * 2);
    });
    ctx.fillStyle = colors.pkt;
    for (const p of packets) {
      const a = nodes[p.a], b = nodes[p.b];
      ctx.globalAlpha = 1 - p.hop / (CONFIG.hops + 1);
      ctx.fillRect(a.x + (b.x - a.x) * p.t - 2.5, a.y + (b.y - a.y) * p.t - 2.5, 5, 5);
    }
    ctx.globalAlpha = 1;
  }
  function frame() {
    raf = 0;
    if (Math.abs(m.tx - m.x) > 4000) { m.x = m.tx; m.y = m.ty; }
    m.x += (m.tx - m.x) * 0.2; m.y += (m.ty - m.y) * 0.2;
    const next = [];
    for (const p of packets) {
      p.t += 0.045;
      if (p.t < 1) { next.push(p); continue; }
      const out = nodes[p.b].to.filter((k) => k !== p.a);
      if (p.hop < CONFIG.hops && out.length) next.push({ a: p.b, b: out[(Math.random() * out.length) | 0], t: 0, hop: p.hop + 1 });
    }
    packets = next;
    draw();
    if (packets.length || Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y) > 0.5) wake();
  }
  const wake = () => { raf ||= requestAnimationFrame(frame); };

  readColors(); build(); draw();
  addEventListener('resize', () => { build(); draw(); });
  new MutationObserver(() => { readColors(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  if (reduced || !finePointer) return;
  addEventListener('pointermove', (e) => { m.tx = e.clientX; m.ty = e.clientY; wake(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { m.tx = m.ty = -9999; wake(); });
  // ráfaga desde un punto: la usa el cambio de tema
  addEventListener('net:burst', ({ detail: { x, y } }) => {
    nodes.map((n, i) => [Math.hypot(n.x - x, n.y - y), i]).sort((a, b) => a[0] - b[0]).slice(0, 14)
      .forEach(([, i]) => nodes[i].to.forEach((b) => packets.push({ a: i, b, t: 0, hop: 0 })));
    wake();
  });
  addEventListener('pointerdown', (e) => {
    if (e.target.closest?.('dialog, .terminal') || packets.length > 60) return;
    let best = 0, bd = Infinity;
    nodes.forEach((n, i) => { const d = Math.hypot(n.x - e.clientX, n.y - e.clientY); if (d < bd && n.to.length) { bd = d; best = i; } });
    nodes[best].to.forEach((b) => packets.push({ a: best, b, t: 0, hop: 0 }));
    wake();
  }, { passive: true });
}
