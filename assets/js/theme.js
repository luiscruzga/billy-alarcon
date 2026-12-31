/* =========================================================
   Cambio de tema: una onda hexagonal sale del botón y revela el tema nuevo,
   la red del fondo dispara paquetes y los títulos visibles se "descifran".
   Sin View Transitions o con movimiento reducido, el cambio es inmediato.
   ========================================================= */
const DURATION = 1000, EDGE = 14; // ms · grosor del borde luminoso (px)
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let run = 0;

const hex = (x, y, r, turn) => Array.from({ length: 7 }, (_, i) => {
  const a = turn + (i % 6) * Math.PI / 3;
  return `${(x + Math.cos(a) * r).toFixed(1)}px ${(y + Math.sin(a) * r).toFixed(1)}px`;
});
const inside = (...p) => `polygon(${hex(...p).join(',')})`;
const outside = (...p) => `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${hex(...p).join(',')}, 0 0)`;

/* títulos: caracteres al azar que se resuelven de izquierda a derecha */
const GLYPHS = '01<>/#$%&{}[]=+*';
const original = new WeakMap();
function decode(node, delay, id) {
  const text = original.get(node) ?? node.data;
  original.set(node, text);
  const t0 = performance.now() + delay;
  const tick = (now) => {
    const p = Math.min(1, Math.max(0, (now - t0) / 550));
    if (p === 1 || id !== run) { node.data = text; return; }
    if (now >= t0) node.data = [...text].map((c, i) => (c === ' ' || i < p * text.length ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function switchTheme(next, btn, apply) {
  if (!document.startViewTransition || reduced) return apply();
  const id = ++run, root = document.documentElement;
  const b = btn.getBoundingClientRect();
  // si el botón está oculto (barra recogida al bajar), la onda sale del borde superior
  const x = b.left + b.width / 2, y = Math.max(0, b.top + b.height / 2);
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const R = reach / Math.cos(Math.PI / 6) + EDGE; // el hexágono debe cubrir la esquina más lejana

  const waves = [];
  root.classList.add('theme-switch');
  const t = document.startViewTransition(apply);
  t.ready.then(() => {
    const opts = { duration: DURATION, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'both' };
    waves.push(
      root.animate({ clipPath: [inside(x, y, 0, 0), inside(x, y, R, 0.5)] }, { ...opts, pseudoElement: '::view-transition-new(root)' }),
      root.animate({ clipPath: [outside(x, y, EDGE, 0), outside(x, y, R + EDGE, 0.5)] }, { ...opts, pseudoElement: '::view-transition-old(root)' }),
    );
    dispatchEvent(new CustomEvent('net:burst', { detail: { x, y } }));
    document.querySelectorAll('.hero-name .line > span, .section-title > [data-ui], #fwTitle').forEach((el) => {
      const r = el.getBoundingClientRect(), node = el.firstChild;
      if (r.bottom < 0 || r.top > innerHeight || node?.nodeType !== 3 && node?.firstChild?.nodeType !== 3) return;
      const d = Math.hypot(r.left + r.width / 2 - x, r.top - y) / reach;
      decode(node.nodeType === 3 ? node : node.firstChild, d * DURATION * 0.6, id);
    });
  }).catch(() => {}); // interrumpida por otro clic
  t.finished.catch(() => {}).finally(() => {
    waves.forEach((w) => w.cancel()); // con fill:both seguirían aplicándose a las transiciones de los filtros
    if (id === run) root.classList.remove('theme-switch');
  });
}
