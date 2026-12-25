import { site, atelier, tournee, JOURS, euros, telLien } from './config.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const html = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const FIN = 6.2; // longueur de l'histoire, en « temps » de scène

/* ── Menu mobile ─ */
const menu = $('#menu'), menuBtn = $('#menuBtn'), nav = $('#nav');
const openMenu = (o) => { menu.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', o); };
menuBtn.onclick = () => openMenu(!menu.classList.contains('open'));
menu.onclick = (e) => e.target.closest('a') && openMenu(false);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { openMenu(false); menuBtn.focus(); } });
addEventListener('pointerdown', (e) => { if (!nav.contains(e.target)) openMenu(false); });

/* ── Lettres et étiquettes ─ */
const letters = $$('.s2').map((s) => { const out = []; $$('[data-type]', s).forEach((w) => { const t = w.textContent; w.textContent = ''; for (const c of t) { const i = document.createElement('i'); i.textContent = c; w.append(i); out.push(i); } }); return out; });
const TAGS = [
  ['bunT', 'Pain brioché', 'toasté au beurre', 1, 3.4], ['sauce', 'Sauce maison', 'relevée, pas trop', 0, 3.3], ['pickles', 'Cornichons', 'pour le croquant', 1, 3.2], ['onion', 'Oignon rouge', 'en rondelles', 0, 3.1],
  ['cheese', 'Cheddar', 'fondu sur la plaque', 1, 3.05], ['patty', 'Steak smashé', 'bords croustillants', 0, 3.0], ['tomato', 'Tomate', 'tranchée au camion', 1, 3.15], ['lettuce', 'Salade', 'bien frisée', 0, 3.3],
];
const NS = 'http://www.w3.org/2000/svg';
const tags = TAGS.map(([k, n, d, right, t]) => {
  const li = document.createElement('li'); li.className = right ? 'd' : 'g'; li.innerHTML = `<span>${n}</span><small>${d}</small>`; $('#tags').append(li);
  const line = document.createElementNS(NS, 'line'), dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', 4); dot.setAttribute('stroke', 'none'); $('#lines').append(line, dot);
  return { k, li, line, dot, side: right ? 1 : -1, t, w: 0, h: 0 };
});
const setTag = (k, n, d) => { const t = tags.find((x) => x.k === k); $('span', t.li).textContent = n; if (d) $('small', t.li).textContent = d; t.w = t.li.offsetWidth; };

/* ── Histoire : le scroll pilote une tête de lecture amortie ─ */
const story = $('#story'), stage = $('#stage'), dashes = $('#dashes');
const layers = [1, 2, 3, 4].map((i) => [$('#b' + i), $('#c' + i)]);
let W, SH, range, storyEnd, cur = 0, vel = 0, scene = null, narrow = false, last = -1, mode = 'story', navState = '';
const ease = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; };

function layout() {
  W = innerWidth; SH = stage.clientHeight; range = story.offsetHeight - SH; storyEnd = story.offsetTop + story.offsetHeight; narrow = matchMedia('(max-width:900px),(max-aspect-ratio:6/5)').matches;
  tags.forEach((t) => { t.w = t.li.offsetWidth; t.h = t.li.offsetHeight; }); last = -1; scene?.resize();
}
function paintStory(t) {
  // chaque section monte et pousse la précédente
  const e = [ease(t, 0.4, 1.15), ease(t, 2.55, 3.15), ease(t, 4.8, 5.45)].map((k) => (1 - k) * 100);
  const ty = [e[0] - 100, e[0] + e[1] - 100, e[1] + e[2] - 100, e[2]];
  layers.forEach((l, i) => l.forEach((el) => { el.style.transform = `translate3d(0,${ty[i]}%,0)`; el.style.visibility = Math.abs(ty[i]) >= 100 ? 'hidden' : ''; }));
  letters.forEach((s) => s.forEach((el, i) => { const p = reduce ? 1 : clamp((t - 1.0 - i * 0.04) / 0.14); el.style.opacity = p; el.style.transform = p < 1 ? `translateY(${(1 - p) * 0.35}em)` : ''; }));
  const f = clamp((t - 1.3) / 0.2); $$('.fade').forEach((el) => (el.style.opacity = f));
  const i = t < 0.8 ? 0 : t < 2.85 ? 1 : t < 5.1 ? 2 : 3; [...dashes.children].forEach((d, n) => d.classList.toggle('on', n === i)); dashes.classList.toggle('dark', i === 1);
  html.dataset.sec = i; return e;
}
function paintTags(t) {
  const c = layers[2][1], off = c.style.visibility === 'hidden' ? null : (parseFloat(c.style.transform.split(',')[1]) / 100) * SH; if (off === null) return;
  const L = { '-1': 0, 1: 0 }, by = { '-1': tags.filter((x) => x.side < 0), 1: tags.filter((x) => x.side > 0) };
  tags.forEach((g) => {
    const n = L[g.side]++, p = clamp((t - g.t - 0.25) / 0.2) * (1 - clamp((t - 4.3) / 0.15)), pad = narrow ? 14 : W * 0.085;
    const a = scene ? scene.anchor(g.k, g.side) : [W / 2, ((n + 1) / 5) * SH];
    // les étiquettes gardent un pas régulier, la ligne va chercher l'ingrédient
    const y0 = narrow ? 104 : SH * 0.17, y1 = SH - (narrow ? 78 : SH * 0.15), rows = by[g.side].length, shift = g.side < 0 ? 0.5 : 0;
    const y = y0 + ((n + shift) / (rows - 0.5)) * (y1 - y0), x = g.side < 0 ? pad : W - pad - g.w;
    g.li.style.opacity = p; g.li.style.transform = `translate(${x}px,${y - g.h / 2 - off + (1 - p) * 16}px)`;
    const lx = g.side < 0 ? x + g.w + 10 : x - 10, q = p; g.line.setAttribute('x1', lx); g.line.setAttribute('y1', y - off); g.line.setAttribute('x2', lx + (a[0] - lx) * q); g.line.setAttribute('y2', y + (a[1] - y) * q - off);
    const court = narrow && (g.side < 0 ? a[0] < lx + 6 : a[0] > lx - 6); g.line.style.opacity = q > 0 && !court ? 1 : 0; g.dot.style.opacity = q === 1 && !court ? 1 : 0; g.dot.setAttribute('cx', a[0]); g.dot.setAttribute('cy', a[1] - off);
  });
}
function paintNav(e) {
  const solid = scrollY > storyEnd - 70, light = !solid && (e[1] < 6 || e[2] < 6), s = solid ? 'solid' : light ? 'light' : '';
  if (s !== navState) { navState = s; nav.classList.toggle('solid', solid); nav.classList.toggle('light', light); }
}
let prev = performance.now(), E = [100, 100, 100], actif = true;
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min((now - prev) / 1000, 0.05); prev = now;
  const target = clamp((scrollY - story.offsetTop) / range) * FIN, d = target - cur;
  if (reduce || Math.abs(d) > 3 || (Math.abs(d) < 0.0008 && Math.abs(vel) < 0.01)) { cur = target; vel = 0; }
  else { const n = Math.ceil(dt / 0.008); for (let i = 0; i < n; i++) { const h = dt / n; vel += (81 * (target - cur) - 18 * vel) * h; cur += vel * h; } }
  const inStory = scrollY < storyEnd; if (inStory && cur !== last) E = paintStory(cur); paintNav(E);
  if (scene) {
    const m = inStory ? 'story' : 'atelier'; if (m !== mode) { mode = m; scene.attach($(m === 'story' ? '#glStory' : '#glAtelier'), m); }
    if (inStory && cur !== scene.S.t) { scene.S.t = cur; scene.invalidate(); }
    actif = inStory || vue.getBoundingClientRect().bottom > 0 && vue.getBoundingClientRect().top < innerHeight;
    if (actif && scene.frame(dt) && inStory) paintTags(cur);
  } else if (inStory && cur !== last) paintTags(cur);
  last = cur;
}

/* ── Atelier ─ */
const form = $('#form'), vue = $('.at-vue');
const NOMS = { viande: { BF: 'bœuf', VG: 'végé' }, fromage: { C: 'cheddar', B: 'fromage bleu', S: 'sans fromage' }, sauce: { M: 'sauce maison', B: 'sauce barbecue', P: 'sauce piquante', S: 'sans sauce' }, g: { 1: 'salade', 2: 'tomate', 4: 'oignon rouge', 8: 'cornichons' } };
function lire() { const f = new FormData(form); return { viande: f.get('viande'), nb: +f.get('nb'), fromage: f.get('fromage'), sauce: f.get('sauce'), g: f.getAll('g').reduce((a, b) => a + +b, 0) }; }
// L'immatriculation se lit : viande - nombre de steaks + garnitures (1 salade, 2 tomate, 4 oignon, 8 cornichons) - fromage + sauce
const immat = (c) => `${c.viande}-${c.nb}${String(c.g).padStart(2, '0')}-${c.fromage}${c.sauce}`;
function maj() {
  const c = lire(), txt = immat(c), gs = [1, 2, 4, 8].filter((b) => c.g & b);
  const prix = atelier.base + c.nb * atelier.steak + (c.fromage !== 'S' ? c.nb * atelier.fromage : 0) + gs.length * atelier.garniture;
  $('#immat b').textContent = txt; $('#total').textContent = euros(prix);
  const recette = [`${c.nb} steak${c.nb > 1 ? 's' : ''} ${NOMS.viande[c.viande]}`, NOMS.fromage[c.fromage], ...gs.map((b) => NOMS.g[b]), NOMS.sauce[c.sauce]].join(', ');
  $('#sms').href = `sms:${telLien}?body=${encodeURIComponent(`Bonjour ${site.nom}, je voudrais le burger ${txt} : ${recette} (${euros(prix)}). À quelle heure puis-je passer ?`)}`;
  $$('[data-set]').forEach((b) => b.setAttribute('aria-pressed', c[b.dataset.set] === b.dataset.v));
  setTag('patty', c.viande === 'VG' ? 'Galette végé' : 'Steak smashé'); setTag('cheese', c.fromage === 'B' ? 'Fromage bleu' : 'Cheddar');
  scene?.recette(c, txt); return c;
}
const choisir = (n, v) => { const i = $(`[name=${n}][value="${v}"]`, form); if (i) i.checked = true; };
form.oninput = maj; form.onsubmit = (e) => e.preventDefault();
$$('[data-set]').forEach((b) => (b.onclick = () => { choisir(b.dataset.set, b.dataset.v); maj(); }));
$$('[data-compo]').forEach((a) => a.addEventListener('click', () => { const [v, n, fs] = a.dataset.compo.split('-'); choisir('viande', v); choisir('nb', n[0]); choisir('fromage', fs[0]); choisir('sauce', fs[1]); const g = +n.slice(1); $$('[name=g]', form).forEach((i) => (i.checked = !!(g & +i.value))); maj(); }));

/* ── Gestes ─ */
let drag = null;
vue.onpointerdown = (e) => { drag = { x: e.clientX, x0: e.clientX, y0: e.clientY, t: e.timeStamp }; vue.setPointerCapture(e.pointerId); };
vue.onpointermove = (e) => { if (!drag || !scene) return; const dx = e.clientX - drag.x, dt = Math.max(8, e.timeStamp - drag.t); scene.S.rot += dx * 0.01; scene.S.rotV = clamp((dx * 0.01) / (dt / 1000), -8, 8); drag.x = e.clientX; drag.t = e.timeStamp; scene.invalidate(); };
vue.onpointerup = (e) => { if (drag && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) scene?.squash(); drag = null; }; vue.onpointercancel = () => (drag = null);
$('#smash').onclick = () => scene?.squash();
stage.addEventListener('click', (e) => { if (scene && !e.target.closest('a,button') && (cur < 0.5 || cur > 5.3) && scene.hit(e.clientX, e.clientY - stage.getBoundingClientRect().top)) scene.squash(); });
if (!reduce && matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => { if (scene) scene.S.tiltT = mode === 'story' ? [(e.clientX / W) * 2 - 1, (e.clientY / innerHeight) * 2 - 1] : [0, 0]; }, { passive: true });

/* ── Prochain arrêt (heure de Paris) ─ */
(function prochain() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  const j = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), mn = +p.hour * 60 + +p.minute, m = (s) => { const [h, x] = s.split(':'); return +h * 60 + +x; };
  const n = tournee.map((a) => { let d = (a.jour - j + 7) % 7; if (d === 0 && mn >= m(a.a)) d = 7; return { a, d, k: d * 1440 + m(a.de) }; }).sort((x, y) => x.k - y.k)[0]; if (!n) return;
  const { a, d } = n, ouvert = d === 0 && mn >= m(a.de), h = (s) => s.replace(':', 'h'), el = $('#prochain'), b = document.createElement('b'); b.textContent = a.lieu;
  el.textContent = ouvert ? 'Le camion sert en ce moment\u00a0: ' : `Prochain service ${d === 0 ? "aujourd'hui" : d === 1 ? 'demain' : JOURS[a.jour].toLowerCase()}\u00a0: `; el.append(b, ouvert ? `, jusqu'à ${h(a.a)}.` : `, de ${h(a.de)} à ${h(a.a)}.`);
  $(`[data-jour="${a.jour}"]`).classList.add('next');
})();

/* ── Démarrage : la page vit sans attendre la 3D ─ */
$$('.rv').forEach((e, i) => e.style.setProperty('--i', i));
const pret = () => { html.classList.add('ready'); layout(); }; document.fonts.ready.then(pret); setTimeout(pret, 1500);
maj(); layout(); addEventListener('resize', layout); addEventListener('load', layout);
new ResizeObserver(() => { storyEnd = story.offsetTop + story.offsetHeight; if (mode === 'atelier') scene?.resize(); }).observe(vue);
requestAnimationFrame(tick);
import('./scene.js').then(async ({ createScene }) => {
  await document.fonts.load('800 40px "Barlow Condensed"').catch(() => {});
  scene = createScene({ reduce, petit: Math.min(innerWidth, innerHeight) < 700 }); mode = scrollY < storyEnd ? 'story' : 'atelier'; scene.S.t = cur;
  scene.attach($(mode === 'story' ? '#glStory' : '#glAtelier'), mode); maj(); if (cur > 0.5) scene.S.intro = 2; html.classList.add('gl-ok');
  if (import.meta.env.DEV) window.__scene = scene;
}).catch((err) => { // pas de WebGL : image fixe, tout le reste fonctionne
  console.warn('3D indisponible', err); $$('.gl').forEach((g) => { const i = new Image(); i.src = './burger.webp'; i.alt = ''; i.className = 'secours'; g.append(i); });
});
