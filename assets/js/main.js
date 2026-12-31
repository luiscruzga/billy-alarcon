import { launchKonami } from './konami.js';
import { netField } from './background.js';
import { switchTheme } from './theme.js';

/* =========================================================
   Billy Alarcón — lógica del sitio
   Todo el contenido vive en /data/cv.json (ES y EN)
   ========================================================= */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

/* ---------- Icons (lucide-style) ---------- */
const P = {
  shield: '<path d="M12 2l8 3v7c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V5z"/><path d="m9 12 2 2 4-4"/>',
  bug: '<rect x="8" y="7" width="8" height="13" rx="4"/><path d="M9 7a3 3 0 0 1 6 0M12 11v9M8 11 4 9M8 15H3M8 18l-3 3M16 11l4-2M16 15h5M16 18l3 3"/>',
  network: '<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4M5 16v-4h14v4"/>',
  radar: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5"/><path d="M12 12 19 5"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
  trophy: '<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 1.5 6 4 6M17 5h4c0 4-1.5 6-4 6M12 14v5M8 21h8"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0"/>',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4M21 5h-4M5 17v4M7 19H3"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  cloud: '<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 0 0 4.5 12 3.5 3.5 0 0 0 6 19z"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
  folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2z"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.1-1.3-.3-2.5-1-3.5.3-1.1.3-2.4 0-3.5 0 0-1 0-3 1.5-2.6-.5-5.4-.5-8 0C6 2 5 2 5 2c-.3 1.1-.3 2.4 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.4.5-.7 1.1-.8 1.7-.2.6-.2 1.2-.2 1.8v4"/><path d="M9 18c-4.5 2-5-2-7-2"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
  download: '<path d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2"/>',
  terminal: '<path d="m4 17 6-6-6-6M12 19h8"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  grad: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/>',
  pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  check: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  smartphone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
  bot: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M12 8V4H8M2 14h2M20 14h2M9 13v2M15 13v2"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
};
const icon = (n, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}">${P[n] || P.hash}</svg>`;
const STEP_ICONS = ['radar', 'bell', 'search', 'rocket', 'shield'];

/* ---------- State ---------- */
let DATA, D, lang;
const params = new URLSearchParams(location.search);
lang = params.get('lang') || localStorage.getItem('ba:lang') || (navigator.language || 'es').slice(0, 2);
if (!['es', 'en'].includes(lang)) lang = 'es';
const savedTheme = localStorage.getItem('ba:theme');
document.documentElement.dataset.theme = savedTheme || 'dark';

/* ---------- Loader ---------- */
const loaderLines = [
  ['$ ssh guest@billy.cv', 'ac'],
  ['> tls handshake ............ ', 'ok', 'ok'],
  ['> firewall rules ........... ', 'ok', 'ok'],
  ['> siem agents online ....... ', 'ok', 'ok'],
  ['> threat feed synced ....... ', 'ok', 'ok'],
  ['> permisos: read-only ...... ', 'ok', 'ok'],
  ['session established', 'ok'],
];
async function runLoader(dataPromise) {
  const log = $('#loaderLog'), bar = $('#loaderBar');
  let fast = sessionStorage.getItem('ba:booted') || reduced;
  const skip = () => { fast = true; };
  $('#loaderSkip')?.addEventListener('click', skip);
  addEventListener('keydown', skip, { once: true });
  addEventListener('pointerdown', skip, { once: true });
  for (let i = 0; i < loaderLines.length; i++) {
    const [txt, cls, suffix] = loaderLines[i];
    const line = document.createElement('div');
    line.innerHTML = suffix ? `${esc(txt)}<span class="${cls}">[${suffix}]</span>` : `<span class="${cls}">${esc(txt)}</span>`;
    log.appendChild(line);
    bar.style.width = `${((i + 1) / loaderLines.length) * 100}%`;
    await new Promise((r) => setTimeout(r, fast ? 20 : 95));
  }
  await dataPromise;
  sessionStorage.setItem('ba:booted', '1');
  $('#loader').classList.add('done');
  document.body.classList.remove('loading');
  setTimeout(() => document.body.classList.add('ready'), 150);
  setTimeout(() => $('#loader')?.remove(), 1400);
}

/* ---------- Date helpers ---------- */
const MONTHS = { es: 'Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic'.split(' '), en: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ') };
const fmtDate = (ym) => { if (!ym) return D.ui.present; const [y, m] = ym.split('-'); return m ? `${MONTHS[lang][+m - 1]} ${y}` : y; };
function duration(start, end) {
  if (!start.includes('-')) return '';
  const [sy, sm] = start.split('-').map(Number);
  const now = new Date();
  const [ey, em] = end ? end.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1];
  const total = (ey - sy) * 12 + (em - sm) + 1;
  const y = Math.floor(total / 12), m = total % 12;
  const u = (n, pl) => (n === 1 ? D.ui[pl + '1'] : D.ui[pl]);
  return [y ? `${y} ${u(y, 'years')}` : '', m ? `${m} ${u(m, 'months')}` : ''].filter(Boolean).join(' ');
}
/* ---------- Highlight key phrases in summary ---------- */
function markKeys(text) {
  let html = esc(text);
  for (const k of D.keys) html = html.replace(esc(k), `<mark>${esc(k)}</mark>`);
  return html;
}

/* ---------- Render ---------- */
function render() {
  D = DATA[lang];
  const M = DATA.meta;
  document.documentElement.lang = lang;
  $('#langBtn').textContent = lang === 'es' ? 'EN' : 'ES';

  // UI labels
  $$('[data-ui]').forEach((el) => {
    const v = el.dataset.ui.split('.').reduce((o, k) => o?.[k], D.ui);
    if (v) el.textContent = v;
  });

  // nav
  const sections = ['about', 'method', 'experience', 'skills', 'community', 'contact'];
  $('#navLinks').innerHTML = sections.map((s) => `<a href="#${s}" data-nav="${s}">${esc(D.ui.nav[s])}</a>`).join('');

  // hero
  const [first, ...rest] = M.shortName.split(' ');
  $('#heroName').innerHTML = `<span class="line"><span>${esc(first)}</span></span><span class="line"><span class="grad">${esc(rest.join(' '))}</span></span>`;
  $('#tagline').textContent = D.tagline;
  $('#availability').textContent = D.availability;
  const L = lang.toUpperCase();
  $('#cvPdf').href = $('#dockCv').href = `cv/${M.pdf}_${L}.pdf`;
  const last = D.experience[0];
  $('#heroNow').innerHTML = `<i></i>${esc(D.ui.lastRole)}: <b>${esc(last.role)}</b> · ${esc(last.company)}`;
  const tools = M.tools.map((c) => `<span>${esc(c)}</span>`).join('');
  $('#clientsRow').innerHTML = tools + tools;
  setMarquee($('#clients').classList.contains('paused'));
  const socials = `
    <a href="${M.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn" title="LinkedIn">${icon('linkedin')}</a>
    <a href="mailto:${M.email}" data-copy-email aria-label="Email" title="${esc(M.email)} · ${esc(D.ui.clickToCopy)}">${icon('mail')}</a>`;
  $('#socials').innerHTML = socials;
  $('#socials2').innerHTML = socials;

  // stats
  $('#stats').innerHTML = D.stats.map((s, i) => {
    const v = s.value;
    return `<div class="stat reveal" style="--d:${i * 0.08}s"><b data-count="${v}" data-suffix="${s.suffix}">0${s.suffix}</b><span>${esc(s.label)}</span></div>`;
  }).join('');

  // about
  $('#summary').innerHTML = D.summary.map((p) => `<p>${markKeys(p)}</p>`).join('');
  $('#aboutCard').innerHTML = `
    <dl>
      <div><dt>${esc(D.ui.degree)}</dt><dd>${esc(D.education[0].degree)}</dd></div>
      <div><dt>${esc(D.ui.lastRole)}</dt><dd>${esc(last.role)} · ${esc(last.company)}</dd></div>
      <div><dt>${esc(D.ui.location)}</dt><dd>${esc(M.location)}</dd></div>
      <div><dt>${esc(D.ui.focus)}</dt><dd class="chips">${D.focus.map((i) => `<span class="chip">${esc(i)}</span>`).join('')}</dd></div>
    </dl>`;

  $('#highlights').innerHTML = D.highlights.map((h, i) => `
    <article class="hl-card glass reveal spotlight" style="--d:${(i % 3) * 0.08}s">
      <h4>${esc(h.title)}</h4>
      <p>${esc(h.text)}</p>
      <span class="hl-where mono">${esc(h.where)}</span>
    </article>`).join('');

  // method
  const fw = D.method;
  $('#fwTitle').textContent = fw.title;
  $('#fwSub').textContent = fw.description;
  $('#pipeline').innerHTML = `<span class="packet"></span><span class="packet p2"></span>` + fw.steps.map((s, i) => `
    <div class="step" id="fw-${i}">
      <div class="step-icon">${icon(STEP_ICONS[i])}<span class="n">${i + 1}</span></div>
      <div><h3>${esc(s.name)}</h3><p>${esc(s.detail)}</p></div>
    </div>`).join('');
  $('#fwTools').innerHTML = fw.tools.map((t) => `<button class="chip" data-q="${esc(t)}">${esc(t)}</button>`).join('');

  // experience
  $('#timeline').innerHTML = `<span class="tl-fill"></span>` + D.experience.map((j, i) => `
    <article class="job reveal ${i < 2 ? 'open' : ''}" id="job-${i}">
      <div class="job-card glass spotlight" tabindex="0" role="button" aria-expanded="${i < 2}">
        <div class="job-head">
          <div>
            <h3 class="job-role">${esc(j.role)}</h3>
            <div class="job-meta"><span><b>${esc(j.company)}</b></span><span>${esc(j.area)}</span></div>
          </div>
          <div class="job-date">${fmtDate(j.start)} — ${fmtDate(j.end)}<small>${duration(j.start, j.end)}</small></div>
        </div>
        <div class="job-body"><div>
          <ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
          <div class="chips">${j.stack.map((s) => `<button class="chip" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>
        </div></div>
        <span class="job-toggle">${icon('chevron')}<span>${esc(D.ui.detail)}</span></span>
      </div>
    </article>`).join('');

  // skills
  $('#skillTabs').innerHTML = `<button class="skill-tab" role="tab" aria-selected="true" data-tab="all">${esc(D.ui.filterAll)}</button>` +
    D.skills.map((s) => `<button class="skill-tab" role="tab" aria-selected="false" data-tab="${s.id}">${icon(s.icon)}${esc(s.group)}</button>`).join('');
  $('#skillGrid').innerHTML = D.skills.map((s, i) => `
    <div class="skill-card glass reveal spotlight" id="skill-${s.id}" data-group="${s.id}" style="--d:${(i % 3) * 0.08}s; view-transition-name: skill-${s.id}">
      <h3><span class="ic">${icon(s.icon)}</span>${esc(s.group)}</h3>
      <div class="chips">${s.items.map((it) => `<button class="chip" data-q="${esc(it)}">${esc(it)}</button>`).join('')}</div>
    </div>`).join('');
  $('#eduBox').innerHTML = `<h3>${icon('grad')} ${esc(D.ui.education)}</h3><div class="edu-list">` +
    D.education.map((e) => `<div class="edu-item"><b>${esc(e.degree)}</b><span>${esc(e.school)} · ${esc(e.when)}</span></div>`).join('') + '</div>';

  // community
  $('#projectGrid').innerHTML = D.community.map((p, i) => `
    <article class="project glass reveal spotlight" id="com-${i}" style="--d:${i * 0.08}s">
      <div class="project-top"><span class="folder">${icon(p.icon)}</span></div>
      <h3>${esc(p.name)}</h3><span class="org">${esc(p.org)}</span>
      <p>${esc(p.desc)}</p>
      <div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
    </article>`).join('');

  // contact & footer
  $('#mailText').textContent = M.email;
  // mailto no es confiable (sin cliente de correo abre una pestaña en blanco): el email se copia y Gmail/LinkedIn abren en la web
  const subject = encodeURIComponent(lang === 'es' ? 'Oportunidad laboral' : 'Job opportunity');
  $('#mailBtn').href = `mailto:${M.email}?subject=${subject}`;
  $('#mailBtn').title = D.ui.clickToCopy;
  $('#gmailBtn').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(M.email)}&su=${subject}`;
  $('#liBtn').href = M.linkedin;
  $('#year').textContent = new Date().getFullYear();
  $('#terminalHint').textContent = D.ui.terminalHint.replace('⌘K', isMac ? '⌘K' : 'Ctrl+K');
  $('#kbdHint').textContent = isMac ? '⌘K' : 'Ctrl K';
  $('#paletteInput').placeholder = D.ui.searchPlaceholder;

  buildIndex();
  observeReveals();
  bindDynamic();
  startTyped();
}

/* ---------- Typewriter ---------- */
let typedTimer;
function startTyped() {
  clearTimeout(typedTimer);
  const el = $('#typed'), roles = D.roles;
  let r = 0, c = 0, del = false;
  const tick = () => {
    const word = roles[r];
    el.textContent = word.slice(0, c);
    if (!del && c < word.length) c++;
    else if (del && c > 0) c--;
    else if (!del) { del = true; typedTimer = setTimeout(tick, 1800); return; }
    else { del = false; r = (r + 1) % roles.length; }
    typedTimer = setTimeout(tick, del ? 35 : 70);
  };
  if (reduced) el.textContent = roles[0]; else tick();
}

/* ---------- Reveal + counters ---------- */
let revealObs;
function observeReveals() {
  revealObs?.disconnect();
  revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      $$('[data-count]', e.target).forEach(countUp);
      if (e.target.matches('[data-count]')) countUp(e.target);
      revealObs.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => revealObs.observe(el));
}
function countUp(el) {
  if (el.dataset.done) return;
  el.dataset.done = 1;
  const target = +el.dataset.count, suf = el.dataset.suffix || '';
  const t0 = performance.now(), dur = reduced ? 1 : 1600;
  const step = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4))) + suf;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Dynamic bindings (re-run after render) ---------- */
function bindDynamic() {
  // expand/collapse jobs
  $$('.job-card').forEach((card) => {
    const toggle = () => {
      const job = card.parentElement;
      job.classList.toggle('open');
      card.setAttribute('aria-expanded', job.classList.contains('open'));
    };
    card.addEventListener('click', (e) => { if (!e.target.closest('.chip')) toggle(); });
    card.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === card) { e.preventDefault(); toggle(); } });
  });
  // chips → search
  $$('[data-q]').forEach((chip) => chip.addEventListener('click', (e) => { e.stopPropagation(); openPalette(chip.dataset.q); }));
  // skill tabs
  $$('[data-tab]').forEach((tab) => tab.addEventListener('click', () => selectSkillTab(tab.dataset.tab)));
  // spotlight
  $$('.spotlight').forEach((el) => el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
}
// Los filtros reordenan las tarjetas con View Transitions (cada tarjeta tiene su view-transition-name)
const morph = (fn) => {
  if (!document.startViewTransition || reduced) return fn();
  const t = document.startViewTransition(fn);
  t.ready.catch(() => {}); t.finished.catch(() => {}); // una transición interrumpida por otra no es un error
};
function selectSkillTab(id) {
  morph(() => {
    $$('[data-tab]').forEach((t) => t.setAttribute('aria-selected', t.dataset.tab === id));
    $$('.skill-card').forEach((c) => { c.classList.toggle('hide', id !== 'all' && c.dataset.group !== id); c.classList.add('in'); });
  });
}

/* ---------- Search index + command palette ---------- */
let INDEX = [];
function buildIndex() {
  const M = DATA.meta, es = lang === 'es';
  const actions = [
    { icon: 'download', title: es ? 'Descargar CV (PDF)' : 'Download CV (PDF)', sub: `${M.pdf}_${lang.toUpperCase()}.pdf`, run: () => $('#cvPdf').click() },
    { icon: 'globe', title: es ? 'Switch to English' : 'Cambiar a Español', sub: 'ES / EN', run: () => setLang(es ? 'en' : 'es') },
    { icon: 'sun', title: es ? 'Cambiar tema claro / oscuro' : 'Toggle light / dark theme', sub: 'Theme', run: toggleTheme },
    { icon: 'terminal', title: es ? 'Abrir terminal' : 'Open terminal', sub: 'guest@billy.cv', run: openTerminal },
    { icon: 'bug', title: D.konami.name, sub: '↑ ↑ ↓ ↓ ← → ← → B A', run: () => setTimeout(secret, 150) },
    { icon: 'copy', title: es ? 'Copiar email' : 'Copy email', sub: M.email, run: copyEmail },
    { icon: 'linkedin', title: 'LinkedIn', sub: M.linkedin, run: () => window.open(M.linkedin, '_blank') },
  ].map((a) => ({ ...a, group: es ? 'Acciones' : 'Actions' }));

  const nav = Object.entries(D.ui.nav).map(([id, label]) => ({ group: es ? 'Secciones' : 'Sections', icon: 'hash', title: label, sub: `#${id}`, target: id }));
  const items = [];
  D.summary.forEach((p, i) => items.push({ group: D.ui.nav.about, icon: 'users', title: D.ui.about, sub: p, target: 'summary', text: p }));
  D.experience.forEach((j, i) => items.push({
    group: D.ui.nav.experience, icon: 'briefcase', title: `${j.role} · ${j.company}`, sub: `${j.area} · ${fmtDate(j.start)} — ${fmtDate(j.end)}`,
    target: `job-${i}`, text: [j.area, ...j.bullets, ...j.stack].join(' · '), snippetFrom: j.bullets, open: true,
  }));
  D.method.steps.forEach((s, i) => items.push({ group: D.ui.nav.method, icon: STEP_ICONS[i], title: `${D.method.title}: ${s.name}`, sub: s.detail, target: `fw-${i}`, text: D.method.tools.join(' ') }));
  D.skills.forEach((g) => g.items.forEach((it) => items.push({ group: D.ui.nav.skills, icon: g.icon, title: it, sub: g.group, target: `skill-${g.id}`, chip: it, tab: g.id })));
  D.community.forEach((p, i) => items.push({ group: D.ui.nav.community, icon: p.icon, title: `${p.name} · ${p.org}`, sub: p.desc, target: `com-${i}`, text: p.tags.join(' ') }));
  D.education.forEach((e) => items.push({ group: D.ui.education, icon: 'grad', title: e.degree, sub: `${e.school} · ${e.when}`, target: 'eduBox' }));

  INDEX = { base: [...actions, ...nav], all: [...items, ...nav, ...actions] };
  INDEX.all.forEach((it) => { it._t = norm(it.title); it._s = norm(it.sub || ''); it._x = norm(it.text || ''); });
}

function highlight(text, tokens) {
  if (!tokens.length) return esc(text);
  // accent-insensitive highlighting with index mapping
  let n = '', map = [];
  for (let i = 0; i < text.length; i++) { const c = norm(text[i]); for (let k = 0; k < c.length; k++) { n += c[k]; map.push(i); } }
  const marks = new Array(text.length).fill(false);
  tokens.forEach((t) => { let p = n.indexOf(t); while (p !== -1) { for (let k = p; k < p + t.length; k++) marks[map[k]] = true; p = n.indexOf(t, p + t.length); } });
  let out = '', open = false;
  for (let i = 0; i < text.length; i++) {
    if (marks[i] && !open) { out += '<mark>'; open = true; }
    if (!marks[i] && open) { out += '</mark>'; open = false; }
    out += esc(text[i]);
  }
  return out + (open ? '</mark>' : '');
}
function snippet(text, tokens, len = 140) {
  const n = norm(text), p = Math.min(...tokens.map((t) => { const i = n.indexOf(t); return i < 0 ? Infinity : i; }));
  if (!isFinite(p) || text.length <= len) return text;
  const s = Math.max(0, p - 40);
  return (s ? '…' : '') + text.slice(s, s + len) + (s + len < text.length ? '…' : '');
}

function search(q) {
  const tokens = norm(q).trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return { tokens, list: INDEX.base };
  const scored = [];
  for (const it of INDEX.all) {
    let score = 0, ok = true;
    for (const t of tokens) {
      if (it._t.startsWith(t)) score += 12;
      else if (it._t.includes(t)) score += 8;
      else if (it._s.includes(t)) score += 4;
      else if (it._x.includes(t)) score += 2;
      else { ok = false; break; }
    }
    if (ok) scored.push({ it, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return { tokens, list: scored.slice(0, 40).map((s) => s.it) };
}

let palSel = 0, palList = [];
function renderPalette() {
  const q = $('#paletteInput').value;
  const { tokens, list } = search(q);
  palList = list; palSel = 0;
  const ul = $('#paletteResults');
  if (!list.length) {
    ul.innerHTML = `<li class="palette-empty">${esc(D.ui.noResults)} “${esc(q)}”</li>`;
    $('#paletteCount').textContent = '';
    return;
  }
  let html = '', lastGroup = '';
  list.forEach((it, i) => {
    if (it.group !== lastGroup) { html += `<li class="palette-group">${esc(it.group)}</li>`; lastGroup = it.group; }
    let sub = it.sub || '';
    if (tokens.length && it.snippetFrom) {
      const hit = it.snippetFrom.find((b) => tokens.some((t) => norm(b).includes(t)));
      if (hit) sub = hit;
    }
    sub = tokens.length ? snippet(sub, tokens) : sub;
    html += `<li class="palette-item" role="option" data-i="${i}" aria-selected="${i === 0}">
      <span class="pi-icon">${icon(it.icon)}</span>
      <div><div class="pi-title">${highlight(it.title, tokens)}</div><div class="pi-sub">${highlight(sub, tokens)}</div></div></li>`;
  });
  ul.innerHTML = html;
  $('#paletteCount').textContent = tokens.length ? `${list.length} ${D.ui.results}` : '';
}
function movePal(d) {
  if (!palList.length) return;
  palSel = (palSel + d + palList.length) % palList.length;
  $$('.palette-item').forEach((el) => el.setAttribute('aria-selected', +el.dataset.i === palSel));
  $(`.palette-item[data-i="${palSel}"]`)?.scrollIntoView({ block: 'nearest' });
}
function openPalette(q = '') {
  const pal = $('#palette');
  if (!pal.open) pal.showModal();
  const inp = $('#paletteInput');
  inp.value = q;
  inp.focus();
  renderPalette();
}
function closePalette() { $('#palette').close(); }
function choose(it) {
  if (!it) return;
  closePalette();
  if (it.run) return it.run();
  const el = document.getElementById(it.target);
  if (!el) return;
  if (it.tab) selectSkillTab(it.tab);
  if (it.open) el.classList.add('open');
  el.classList.add('in');
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  const box = el.querySelector('.glass') || el;
  box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
  if (it.chip) {
    $$('.chip.hl').forEach((c) => c.classList.remove('hl'));
    const chip = $$('.chip', el).find((c) => c.textContent === it.chip);
    chip?.classList.add('hl');
    setTimeout(() => chip?.classList.remove('hl'), 3000);
  }
}

/* ---------- Terminal ---------- */
function openTerminal() {
  const t = $('#terminal');
  t.hidden = false;
  if (!$('#termBody').childElementCount) print(`<span class="g">${esc(D.ui.terminalWelcome)}</span>`);
  $("#termInput").focus();
}
function print(html) { const d = document.createElement('div'); d.innerHTML = html; $('#termBody').appendChild(d); $('#termBody').scrollTop = 1e9; }
const FLAGS = ['FLAG{lee_el_codigo_fuente}', 'FLAG{base64_no_es_cifrado}', 'FLAG{enumera_todos_los_puertos}'];
let found;
try { found = new Set(JSON.parse(localStorage.getItem('ba:ctf') || '[]')); } catch { found = new Set(); }
const CMDS = {
  help: () => `<span class="c">help</span>       ${lang === 'es' ? 'lista de comandos' : 'list commands'}
<span class="c">whoami</span>     ${lang === 'es' ? 'quién soy' : 'who am I'}
<span class="c">experience</span> ${lang === 'es' ? 'experiencia' : 'work history'}
<span class="c">skills</span>     ${lang === 'es' ? 'competencias' : 'skills'}
<span class="c">community</span>  ${lang === 'es' ? 'logros y comunidad' : 'achievements'}
<span class="c">contact</span>    ${lang === 'es' ? 'contacto' : 'contact'}
<span class="c">search</span> q   ${lang === 'es' ? 'buscar en el sitio' : 'search the site'}
<span class="c">cv</span>         ${lang === 'es' ? 'descargar CV' : 'download CV'}
<span class="c">lang</span> | <span class="c">theme</span> | <span class="c">clear</span> | <span class="c">exit</span>
<span class="c">ctf</span>        ${lang === 'es' ? 'mini desafío: 3 flags' : 'mini challenge: 3 flags'}
<span class="m"># psst… sudo hire-billy · konami</span>`,
  whoami: () => `<span class="g">${esc(DATA.meta.name)}</span>\n${esc(D.title)}\n${esc(D.tagline)}`,
  about: () => CMDS.whoami(),
  experience: () => D.experience.map((j) => `<span class="c">${fmtDate(j.start)} → ${fmtDate(j.end)}</span>  ${esc(j.role)} <span class="m">@ ${esc(j.company)}</span>`).join('\n'),
  exp: () => CMDS.experience(),
  skills: () => D.skills.map((s) => `<span class="c">${esc(s.group)}</span>\n  ${s.items.slice(0, 8).map(esc).join(', ')}${s.items.length > 8 ? '…' : ''}`).join('\n'),
  community: () => D.community.map((p) => `<span class="c">${esc(p.name)}</span> · ${esc(p.org)} — ${esc(p.desc)}`).join('\n'),
  ls: (a) => 'about/  method/  experience/  skills/  community/  contact/  cv.pdf' + (/a/.test(a[0] || '') ? '  <span class="c">.secret</span>' : ''),
  cat: (a) => a[0] === '.secret' ? 'RkxBR3tiYXNlNjRfbm9fZXNfY2lmcmFkb30=' : a[0] === 'cv.pdf' ? CMDS.cv() : `cat: ${esc(a[0] || '')}: No such file`,
  decode: (a) => { try { return esc(atob(a[0] || '')) || 'decode &lt;base64&gt;'; } catch { return 'decode: invalid base64'; } },
  nmap: (a) => /^(-\S+)$/.test(a.at(-1) || '-') ? 'nmap [-p-] billy.cv' : a.at(-1) !== 'billy.cv' ? (lang === 'es' ? 'Fuera de alcance: solo está autorizado billy.cv' : 'Out of scope: only billy.cv is authorised')
    : `PORT      STATE  SERVICE\n22/tcp    open   ssh\n443/tcp   open   https${a.includes('-p-') ? '\n31337/tcp open   <span class="c">???</span>' : `\n<span class="m"># ${lang === 'es' ? 'solo puertos comunes; -p- los escanea todos' : 'common ports only; -p- scans them all'}</span>`}`,
  nc: (a) => a[0] === 'billy.cv' && a[1] === '31337' ? 'FLAG{enumera_todos_los_puertos}' : 'nc: connection refused',
  ctf: () => { const n = found.size; return `<span class="g">CTF ${n}/3</span>\n${(lang === 'es'
    ? ['1. Todo pentest web parte leyendo el código fuente.', '2. Hay archivos que ls no muestra a la primera. Codificar no es cifrar (decode).', '3. Escanea billy.cv con nmap. ¿Miraste todos los puertos? Luego conéctate con nc host puerto.', 'Envía cada una con: flag FLAG{...}']
    : ['1. Every web pentest starts by reading the source.', '2. Some files do not show up in a plain ls. Encoding is not encryption (decode).', '3. Scan billy.cv with nmap. Did you check every port? Then connect with nc host port.', 'Submit each one with: flag FLAG{...}']).map(esc).join('\n')}`; },
  flag: (a) => {
    const f = a.join(' ').trim();
    if (!FLAGS.includes(f)) return lang === 'es' ? 'Flag incorrecta. Sigue enumerando.' : 'Wrong flag. Keep enumerating.';
    found.add(f); localStorage.setItem('ba:ctf', JSON.stringify([...found]));
    if (found.size === FLAGS.length) { setTimeout(() => { $('#terminal').hidden = true; secret(); }, 1200); return `<span class="g">3/3 · ${lang === 'es' ? 'CTF completado. Escalando privilegios…' : 'CTF complete. Escalating privileges…'}</span>`; }
    return `<span class="g">${lang === 'es' ? 'Correcta' : 'Correct'} · ${found.size}/3</span>`;
  },
  contact: () => `mail ${esc(DATA.meta.email)}\n in ${esc(DATA.meta.linkedin)}`,
  cv: () => { $('#cvPdf').click(); return 'downloading…'; },
  lang: () => { setLang(lang === 'es' ? 'en' : 'es'); return `lang → ${lang}`; },
  theme: () => `theme → ${toggleTheme()}`,
  date: () => new Date().toString(),
  clear: () => { $('#termBody').innerHTML = ''; return null; },
  exit: () => { $('#terminal').hidden = true; return null; },
  'sudo': (a) => a[0] === 'hire-billy' ? (setTimeout(secret, 900), `<span class="g">✔ ${lang === 'es' ? '¡Excelente decisión! Escríbeme a' : 'Great choice! Reach me at'} ${esc(DATA.meta.email)}</span>`) : 'sudo: guest is not in the sudoers file. This incident will be reported.',
  search: (a) => { openPalette(a.join(' ')); return null; },
  echo: (a) => esc(a.join(' ')),
  konami: () => { $('#terminal').hidden = true; secret(); return null; },
  'hire-billy': () => { $('#terminal').hidden = true; secret(); return null; },
};
function runCmd(raw) {
  const [cmd, ...args] = raw.trim().split(/\s+/);
  print(`<span class="g">➜ ~</span> ${esc(raw)}`);
  if (!cmd) return;
  const key = cmd.toLowerCase(), fn = Object.hasOwn(CMDS, key) && CMDS[key];
  const out = fn ? fn(args) : `${esc(cmd)}: command not found. ${lang === 'es' ? "Prueba 'help'" : "Try 'help'"}`;
  if (out) print(out);
}

/* ---------- Misc actions ---------- */
function toast(msg) { const t = $('#toast'); t.textContent = msg; if (t.showPopover) { t.hidePopover(); t.showPopover(); } clearTimeout(t._h); t._h = setTimeout(() => t.hidePopover?.(), 2400); }
async function copyEmail() { try { await navigator.clipboard.writeText(DATA.meta.email); toast(D.ui.copied); } catch { toast(DATA.meta.email); } }
function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  switchTheme(next, $('#themeBtn'), () => {
    document.documentElement.dataset.theme = next;
    localStorage.setItem('ba:theme', next);
    $('meta[name="theme-color"]').content = next === 'dark' ? '#0a1118' : '#eef4f6';
  });
  return next;
}
function setLang(l) {
  lang = l; localStorage.setItem('ba:lang', l);
  const url = new URL(location); url.searchParams.set('lang', l); history.replaceState(null, '', url);
  const apply = () => { render(); $$('.reveal').forEach((el) => el.classList.add('in')); $$('[data-count]').forEach(countUp); };
  morph(apply);
}

function secret() { launchKonami({ DATA, D, lang, toast }); }
function setMarquee(paused) {
  $('#clients').classList.toggle('paused', paused);
  $('#marqueeBtn').textContent = paused ? D.ui.play : D.ui.pause;
}

/* ---------- Global (one-time) bindings ---------- */
function bindGlobal() {
  $('#searchBtn').addEventListener('click', () => openPalette());
  $('#themeBtn').addEventListener('click', toggleTheme);
  $('#langBtn').addEventListener('click', () => setLang(lang === 'es' ? 'en' : 'es'));
  $('#menuBtn').addEventListener('click', () => $('#navLinks').classList.toggle('open'));
  $('#navLinks').addEventListener('click', (e) => { if (e.target.closest('a')) $('#navLinks').classList.remove('open'); });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-copy-email]')) { e.preventDefault(); copyEmail(); } });
  $('#marqueeBtn').addEventListener('click', () => setMarquee(!$('#clients').classList.contains('paused')));
  $('#ctfBtn').addEventListener('click', () => { openTerminal(); runCmd('ctf'); });
  $('#paletteInput').addEventListener('input', renderPalette);
  $('#paletteResults').addEventListener('click', (e) => { const li = e.target.closest('.palette-item'); if (li) choose(palList[+li.dataset.i]); });
  $('#paletteResults').addEventListener('pointermove', (e) => { const li = e.target.closest('.palette-item'); if (li && +li.dataset.i !== palSel) movePal(+li.dataset.i - palSel); });
  // cierre al hacer clic fuera: closedby="any" donde existe; si no, por posición del puntero
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const pal = $('#palette');
    const outside = (e) => { const r = pal.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
    let pressed = false;
    pal.addEventListener('pointerdown', (e) => { pressed = outside(e); });
    pal.addEventListener('pointerup', (e) => { if (pressed && outside(e)) pal.close(); });
  }
  $('#termForm').addEventListener('submit', (e) => { e.preventDefault(); runCmd($('#termInput').value); $('#termInput').value = ''; });
  $('[data-close-term]').addEventListener('click', () => { $('#terminal').hidden = true; });

  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kIdx = 0;
  addEventListener('keydown', (e) => {
    if ($('.kg')) return;
    const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#palette').open ? closePalette() : openPalette(); return; }
    if ($('#palette').open) {
      if (e.key === 'ArrowDown') { e.preventDefault(); movePal(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); movePal(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(palList[palSel]); }
      return;
    }
    if (e.key === 'Escape' && !$('#terminal').hidden) { $('#terminal').hidden = true; return; }
    if (typing) return;
    if (e.key === '/') { e.preventDefault(); openPalette(); return; }
    if (e.key === '`' || e.key === 'º') { e.preventDefault(); $('#terminal').hidden ? openTerminal() : ($('#terminal').hidden = true); return; }
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kIdx = key === konami[kIdx] ? kIdx + 1 : (key === konami[0] ? 1 : 0);
    if (kIdx === konami.length) { kIdx = 0; secret(); }
  });

  // scroll: progress, nav state, active link, timeline fill
  let lastY = 0, ticking = false;
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    const nav = $('#nav');
    nav.classList.toggle('scrolled', y > 20);
    nav.classList.toggle('hide', y > lastY && y > 400 && $('#navLinks').classList.contains('open') === false);
    lastY = y;
    let current = '';
    $$('[data-section]').forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id; });
    $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === current));
    // dock de contacto: visible entre el hero y la sección de contacto
    const dock = $('#dock'), cTop = $('#contact').getBoundingClientRect().top;
    const showDock = y > innerHeight * 0.8 && cTop > innerHeight * 0.75;
    dock.classList.toggle('show', showDock);
    dock.setAttribute('aria-hidden', !showDock);
    dock.inert = !showDock;
    document.body.classList.toggle('dock-on', showDock);
    const tl = $('#timeline'), fill = $('.tl-fill');
    if (tl && fill) {
      const r = tl.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      fill.style.height = `${p * (r.height - 12)}px`;
    }
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  // cursor glow + magnetic buttons
  if (matchMedia('(hover: hover)').matches && !reduced) {
    document.addEventListener('pointermove', (e) => {
      const b = e.target.closest?.('.magnetic');
      $$('.magnetic').forEach((m) => { if (m !== b) m.style.transform = ''; });
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
    });
  }

  // secreto en móvil: tocar la credencial 7 veces
  let taps = 0, tapT;
  const badge = $('#avatar');
  badge.addEventListener('click', () => {
    taps++; clearTimeout(tapT); tapT = setTimeout(() => { taps = 0; }, 1500);
    if (taps >= 3 && taps < 7) toast('root ' + '#'.repeat(taps) + '.'.repeat(7 - taps));
    if (taps >= 7) { taps = 0; secret(); }
  });
  if (!reduced && matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    badge.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  });
}

/* ---------- Boot ---------- */
document.body.classList.add('loading');
const dataPromise = fetch('data/cv.json').then((r) => r.json()).then((d) => { DATA = d; });
runLoader(dataPromise);
dataPromise.then(() => {
  render();
  bindGlobal();
  netField();
  console.log('%cbilly.cv', 'font:700 22px monospace;color:#22d3e6');
  console.log('Si estás leyendo esto, ya empezaste el CTF. Abre la terminal con ` y escribe: ctf');
}).catch((e) => {
  console.error(e);
  $('#loader')?.classList.add('done');
  document.body.classList.remove('loading');
  document.body.classList.add('ready');
});
