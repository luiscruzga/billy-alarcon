/* =========================================================
   Easter egg: código Konami → "Modo Red Team"
   ↑ ↑ ↓ ↓ ← → ← → B A · terminal: `konami` · móvil: tocar la credencial 7 veces
   · también se abre al completar el mini CTF
   Es una animación: no escanea ni ejecuta nada real.
   Textos en data/cv.json → <lang>.konami
   ========================================================= */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let running = false, actx;

function tone(freq, start = 0, dur = 0.05, vol = 0.03, type = 'square') {
  try {
    actx ||= new AudioContext();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + start;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch {}
}

/* lluvia de caracteres hexadecimales */
function rain(canvas) {
  const ctx = canvas.getContext('2d'), size = 16, chars = '0123456789ABCDEF{}[]/<>$#';
  let drops, timer;
  const resize = () => {
    canvas.width = innerWidth; canvas.height = innerHeight;
    drops = Array.from({ length: Math.ceil(innerWidth / size) }, () => Math.random() * -50);
    ctx.fillStyle = '#030806'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  };
  const tick = () => {
    ctx.fillStyle = 'rgba(3,8,6,.14)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${size - 2}px monospace`; ctx.fillStyle = '#7ee787';
    drops.forEach((y, i) => {
      ctx.fillText(chars[(Math.random() * chars.length) | 0], i * size, y * size);
      drops[i] = y * size > innerHeight && Math.random() > 0.96 ? 0 : y + 1;
    });
  };
  resize(); addEventListener('resize', resize);
  if (!reduced) timer = setInterval(tick, 55);
  return {
    halt: () => clearInterval(timer),
    stop: () => { clearInterval(timer); removeEventListener('resize', resize); },
  };
}

export async function launchKonami({ DATA, D, lang, toast }) {
  if (running) return;
  running = true;
  const K = D.konami, M = DATA.meta;
  const pitch = K.pitch.replace('{location}', M.location).replace('{email}', M.email)
    .replace('{linkedin}', M.linkedin.replace('https://www.', '')).replace('{website}', M.website.replace('https://', ''));

  if (!reduced) { document.body.classList.add('kg-glitch'); await wait(500); document.body.classList.remove('kg-glitch'); }

  // <dialog> nativo: foco contenido, Esc y capa superior sin código extra
  const dlg = document.createElement('dialog');
  dlg.className = 'kg';
  dlg.setAttribute('aria-label', K.name);
  dlg.innerHTML = `<canvas class="kg-rain" aria-hidden="true"></canvas>
    <div class="kg-breach"><div><pre class="kg-log"></pre><p class="kg-skip">${esc(K.skip)}</p></div></div>`;
  document.body.appendChild(dlg);
  dlg.showModal();
  const fx = rain(dlg.querySelector('.kg-rain'));
  dlg.addEventListener('close', () => { fx.stop(); dlg.remove(); running = false; });

  // 1) intrusión simulada, saltable
  let fast = reduced;
  const skip = (e) => { if (e.key !== 'Escape') { fast = true; e.preventDefault(); } };
  const breach = dlg.querySelector('.kg-breach'), log = dlg.querySelector('.kg-log');
  breach.addEventListener('click', skip); dlg.addEventListener('keydown', skip);
  for (const line of K.breach) {
    if (!dlg.open) return;
    const row = document.createElement('div');
    row.className = line.startsWith('$') ? 'cmd' : line.startsWith('[+]') ? 'p' : line.startsWith('[*]') ? 'i' : '';
    log.appendChild(row);
    for (let i = 1; i <= line.length && !fast; i += 2) { row.textContent = line.slice(0, i); await wait(14); }
    row.textContent = line;
    if (!fast) { tone(line.startsWith('[+]') ? 880 : 320); await wait(190); }
  }
  if (!dlg.open) return;
  if (!fast) {
    const g = document.createElement('p');
    g.className = 'kg-granted'; g.textContent = K.granted;
    dlg.appendChild(g);
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.16, 0.04));
    for (let i = 0; i < 11 && !fast; i++) await wait(100);
    g.remove();
  }
  breach.remove(); dlg.removeEventListener('keydown', skip);
  if (!dlg.open) return;

  // 2) expediente
  dlg.classList.add('open');
  setTimeout(fx.halt, 4500); // la lluvia se detiene para no competir con la lectura
  const card = document.createElement('article');
  card.className = 'kg-card';
  card.innerHTML = `
    <div class="kg-bar"><span>${esc(K.file)}</span><button class="kg-x" type="button" aria-label="${esc(K.close)}">✕</button></div>
    <div class="kg-in">
      <header class="kg-head"><canvas width="40" height="40" aria-hidden="true"></canvas>
        <div><h1>${esc(M.shortName)}</h1><p>${esc(K.playerClass)}</p><small>${esc(K.clearance)}</small></div></header>
      <div class="kg-grid">
        <section><h2>${esc(K.statsTitle)}</h2>
          ${K.stats.map((s) => `<div class="kg-stat"><span>${esc(s.name)}</span><b>${s.value}</b><div class="kg-meter"><i style="--w:${s.value}%"></i></div></div>`).join('')}
          <p class="kg-note">${esc(K.statsNote)}</p></section>
        <section><h2>${esc(K.questsTitle)}</h2>
          <div class="kg-quests">${K.quests.map((q) => `<div><b>${esc(q.value)}</b><span>${esc(q.label)}</span></div>`).join('')}</div>
          <h2>${esc(K.abilitiesTitle)}</h2><ul class="kg-abil">${K.abilities.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></section>
      </div>
      <section class="kg-pitch"><h2>${esc(K.pitchTitle)}</h2><p>${esc(pitch)}</p></section>
      <div class="kg-actions">
        <button class="kg-btn primary" type="button" data-act="copy">${esc(K.copyPitch)}</button>
        <a class="kg-btn" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(M.email)}&su=${encodeURIComponent(K.inviteSubject)}&body=${encodeURIComponent(K.inviteBody)}">${esc(K.invite)}</a>
        <a class="kg-btn" href="cv/${M.pdf}_${lang.toUpperCase()}.pdf" download>${esc(K.download)}</a>
        <a class="kg-btn" href="${esc(M.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>
      </div>
      <p class="kg-skip">${esc(K.hint)}</p>
    </div>`;
  dlg.appendChild(card);
  card.querySelector('.kg-x').focus({ preventScroll: true });
  card.querySelector('.kg-x').addEventListener('click', () => dlg.close());
  card.querySelector('[data-act="copy"]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(pitch); toast(K.pitchCopied); tone(988, 0, 0.12); } catch { toast(M.email); }
  });
  const img = new Image();
  img.onload = () => { const x = card.querySelector('canvas').getContext('2d'); x.drawImage(img, 0, 0, 40, 40); };
  img.src = M.photo;
}
