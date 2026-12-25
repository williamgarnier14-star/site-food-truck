import { site, atelier, tournee, JOURS, euros, telLien } from './config.js';
import { creerPile, NIVEAUX, L as LARG } from './pile.js';
import { creerFrites } from './frites.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const html = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const FIN = 6.5; // longueur de l'histoire, en « temps » de scène

/* ── Menu mobile ─ */
const menu = $('#menu'), menuBtn = $('#menuBtn'), nav = $('#nav');
const openMenu = (o) => { menu.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', o); };
menuBtn.onclick = () => openMenu(!menu.classList.contains('open'));
menu.onclick = (e) => e.target.closest('a') && openMenu(false);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { openMenu(false); menuBtn.focus(); } });
addEventListener('pointerdown', (e) => { if (!nav.contains(e.target)) openMenu(false); });

/* ── Lettres et étiquettes ─ */
const letters = $$('.s2').map((s) => { const out = []; $$('[data-type]', s).forEach((w) => { const t = w.textContent; w.textContent = ''; for (const c of t) { const i = document.createElement('i'); i.textContent = c; w.append(i); out.push(i); } }); return out; });
const TAGS = [ // couche, nom, détail, côté droit ?
  ['bunT', 'Pain brioché', 'toasté au beurre', 1], ['salade1', 'Salade', 'bien croquante', 0], ['onion', 'Oignon rouge', 'en rondelles épaisses', 1],
  ['tomato', 'Tomate', 'tranchée au camion', 0], ['cheese', 'Cheddar', 'fondu sur le steak', 1], ['patty0', 'Steak', 'saisi sur la plaque', 0],
];
const NS = 'http://www.w3.org/2000/svg';
const tags = TAGS.map(([k, n, d, right]) => {
  const li = document.createElement('li'); li.className = right ? 'd' : 'g'; li.innerHTML = `<span>${n}</span><small>${d}</small>`; $('#tags').append(li);
  const line = document.createElementNS(NS, 'line'), dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', 4); dot.setAttribute('stroke', 'none'); $('#lines').append(line, dot);
  return { k, li, line, dot, side: right ? 1 : -1, w: 0, h: 0 };
});

/* ── Burgers en photos ─ */
const form = $('#form'), vue = $('.at-vue'), pile1 = $('#pile1'), pileA = $('#pileAtelier'), cam = $('#cam'), hero = $('.hero-txt'), moities = $$('.moitie img'), frites = $('.frites'), dedans = $('#dedans');
const p1 = creerPile(pile1, reduce, true), pa = creerPile(pileA, reduce); let pret1 = false; const pf = reduce ? null : creerFrites(frites);
p1.recette({ nb: 1, fromage: 'C', sauce: 'M', salade: 1, tomate: 1, oignon: 1 }, '', true); if (!reduce) p1.tomber(0);
// Décor : 3520 × 2300, burger centré en x = 2496, posé à 128 du bas ; une unité de burger = U unités de décor
const DW = 3520, DH = 2300, BX = 2496, BG = 1884, PIED = 128, U = 1224 / 1960; let vueA, vueB, cMax = 1, ouvre = 90, C = { c: 1, x: 0 };

/* ── Histoire : le scroll pilote une tête de lecture amortie ─ */
const story = $('#story'), stage = $('#stage'), dashes = $('#dashes');
const layers = [1, 2, 4].map((i) => [$('#b' + i), $('#c' + i)]);
let W, SH, range, storyEnd, cur = 0, vel = 0, narrow = false, last = -1, navState = '', chute = reduce ? 9 : 0;
const ease = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; };

function layout() {
  W = innerWidth; SH = stage.clientHeight; range = story.offsetHeight - SH; storyEnd = story.offsetTop + story.offsetHeight; narrow = matchMedia('(max-width:900px),(max-aspect-ratio:6/5)').matches;
  tags.forEach((t) => { t.w = t.li.offsetWidth; t.h = t.li.offsetHeight; }); last = -1;
  // deux cadrages : accueil (burger à droite du texte) et burger ouvert (au centre)
  const h = p1.hauteur * U;
  vueA = narrow ? { c: Math.min((W * 0.98) / 1180, (SH * 0.5) / h), x: W * 0.5 } : { c: Math.min((W * 0.49) / 1180, (SH * 0.8) / h), x: W * 0.7 };
  const cB = narrow ? Math.min((W * 0.7) / 1180, (SH * 0.42) / h) : Math.min((W * 0.44) / 1180, (SH - 104) / (h + NIVEAUX * 85 * U + PIED));
  vueB = { c: cB, x: W * 0.5 }; ouvre = clamp(((SH - 110) / cB - PIED - h) / U / NIVEAUX, 70, narrow ? 175 : 95); cMax = Math.max(vueA.c, vueB.c); cam.style.setProperty('--c', cMax + 'px');
  p1.sale(); pa.sale(); pf?.cadrer(); cadrer();
}
function paintStory(t) {
  // le cadre glisse vers le burger, qui s'ouvre puis se referme
  const g = ease(t, 0.25, 1.25), c = vueA.c + (vueB.c - vueA.c) * g, x = vueA.x + (vueB.x - vueA.x) * g; C = { c, x };
  cam.style.transform = `translate3d(${x - BX * c}px,${SH - DH * c}px,0) scale(${c / cMax})`;
  p1.eclater(ease(t, 0.5, 1.4) * (1 - ease(t, 2.35, 2.95)), ouvre);
  const s = 1 - clamp((t - 0.2) / 0.35); hero.style.opacity = s; hero.style.transform = `translate3d(0,${(s - 1) * 40}px,0)`; hero.style.visibility = s ? '' : 'hidden';
  // puis chaque section monte et pousse la précédente
  const e = [ease(t, 2.95, 3.55), ease(t, 4.7, 5.3)].map((k) => (1 - k) * 100), ty = [e[0] - 100, e[0] + e[1] - 100, e[1]];
  layers.forEach((l, i) => l.forEach((el) => { el.style.transform = `translate3d(0,${ty[i]}%,0)`; el.style.visibility = Math.abs(ty[i]) >= 100 ? 'hidden' : ''; }));
  letters.forEach((s) => s.forEach((el, i) => { const p = reduce ? 1 : clamp((t - 3.35 - i * 0.03) / 0.14); el.style.opacity = p; el.style.transform = p < 1 ? `translateY(${(1 - p) * 0.35}em)` : ''; }));
  const f = clamp((t - 3.6) / 0.2); $$('.fade').forEach((el) => (el.style.opacity = f));
  if (!reduce) { const z = 1.12 - clamp((t - 2.95) / 2.2) * 0.12; moities.forEach((m) => (m.style.transform = `scale(${z})`)); frites.style.transform = `scale(${1.1 - clamp((t - 4.7) / 1.2) * 0.1})`; }
  const i = t < 0.75 ? 0 : t < 3.25 ? 1 : t < 5 ? 2 : 3; [...dashes.children].forEach((d, n) => d.classList.toggle('on', n === i));
  html.dataset.sec = i; return e;
}
function paintTags(t) {
  const p = clamp((t - 1.3) / 0.3) * (1 - clamp((t - 2.3) / 0.15)), pad = narrow ? 14 : W * 0.085, rang = { '-1': 0, 1: 0 }; dedans.style.opacity = p;
  tags.forEach((g) => {
    const [ax, ay] = p1.ancre(g.k, g.side), X = C.x + (BG - BX + ax * U) * C.c, Y = SH - (PIED + ay * U) * C.c, n = rang[g.side]++;
    const y0 = narrow ? Math.max(150, SH - (PIED + (p1.hauteur + NIVEAUX * ouvre) * U) * C.c - 34) : SH * 0.17, y1 = SH - (narrow ? 90 : SH * 0.16), y = y0 + ((n + (g.side < 0 ? 0.5 : 0)) / 2.5) * (y1 - y0), x = g.side < 0 ? pad : W - pad - g.w, lx = g.side < 0 ? x + g.w + 10 : x - 10;
    g.li.style.opacity = p; g.li.style.transform = `translate(${x}px,${y - g.h / 2 + (1 - p) * 16}px)`;
    g.line.setAttribute('x1', lx); g.line.setAttribute('y1', y); g.line.setAttribute('x2', lx + (X - lx) * p); g.line.setAttribute('y2', y + (Y - y) * p); g.line.style.opacity = p ? 1 : 0;
    g.dot.setAttribute('cx', X); g.dot.setAttribute('cy', Y); g.dot.style.opacity = p === 1 ? 1 : 0;
  });
}
function paintNav(e) {
  const solid = scrollY > storyEnd - 70, light = !solid, s = solid ? 'solid' : light ? 'light' : '';
  if (s !== navState) { navState = s; nav.classList.toggle('solid', solid); nav.classList.toggle('light', light); }
}
let souris = 0, sourisT = 0; if (!reduce && matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => { sourisT = (e.clientX / W) * 2 - 1; }, { passive: true });
let prev = performance.now(), E = [100, 100];
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min((now - prev) / 1000, 0.05); prev = now;
  const target = clamp((scrollY - story.offsetTop) / range) * FIN, d = target - cur;
  if (reduce || Math.abs(d) > 3 || (Math.abs(d) < 0.0008 && Math.abs(vel) < 0.01)) { cur = target; vel = 0; }
  else { const n = Math.ceil(dt / 0.008); for (let i = 0; i < n; i++) { const h = dt / n; vel += (81 * (target - cur) - 18 * vel) * h; cur += vel * h; } }
  const inStory = scrollY < storyEnd; if (inStory && cur !== last) E = paintStory(cur); paintNav(E);
  if (inStory) {
    if (chute < 1.2 && pret1) { chute += dt * 0.8; p1.tomber(chute); }
    souris += (sourisT - souris) * Math.min(1, dt * 5); p1.regarder(souris);
    pf?.image(dt, cur > 5, cur > 4.7);
    if (cur < 3.6 && (p1.image(dt) || cur !== last)) paintTags(cur);
  } else { const r = vue.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) pa.image(dt); }
  last = cur;
}

/* ── Atelier ─ */
const NOMS = { fromage: { C: 'cheddar', B: 'fromage bleu', S: 'sans fromage' }, sauce: { M: 'sauce maison', B: 'sauce barbecue', P: 'sauce piquante' }, g: { 1: 'salade', 2: 'tomate', 4: 'oignon rouge', 8: 'cornichons', 16: 'bacon' } };
const lire = () => { const f = new FormData(form); return { nb: +f.get('nb'), fromage: f.get('fromage'), sauce: f.get('sauce'), g: f.getAll('g').reduce((a, b) => a + +b, 0) }; };
const couches = (c) => ({ nb: c.nb, fromage: c.fromage, sauce: c.sauce, salade: c.g & 1, tomate: c.g & 2, oignon: c.g & 4, cornichons: c.g & 8, bacon: c.g & 16 });
// L'immatriculation se lit : nombre de steaks + garnitures (1 salade, 2 tomate, 4 oignon, 8 cornichons, 16 bacon) - fromage + sauce
const immat = (c) => `LP-${c.nb}${String(c.g).padStart(2, '0')}-${c.fromage}${c.sauce}`;
function cadrer() { // la largeur s'adapte pour que même le triple tienne dans le cadre
  const h = vue.clientHeight - (narrow ? 50 : 80); pileA.style.setProperty('--l', Math.min(vue.clientWidth * 0.94, (h / (pa.hauteur + 640)) * LARG, 640) + 'px');
}
function maj(e) {
  const c = lire(), txt = immat(c), gs = [1, 2, 4, 8, 16].filter((b) => c.g & b);
  const prix = atelier.base + c.nb * atelier.steak + (c.fromage !== 'S' ? c.nb * atelier.fromage : 0) + gs.length * atelier.garniture;
  $('#immat b').textContent = txt; $('#total').textContent = euros(prix);
  const recette = [`${c.nb} steak${c.nb > 1 ? 's' : ''} smashé${c.nb > 1 ? 's' : ''}`, NOMS.fromage[c.fromage], ...gs.map((b) => NOMS.g[b]), NOMS.sauce[c.sauce]].join(', ');
  pileA.setAttribute('aria-label', 'Votre burger : ' + recette);
  $('#sms').href = `sms:${telLien}?body=${encodeURIComponent(`Bonjour ${site.nom}, je voudrais le burger ${txt} : ${recette} (${euros(prix)}). À quelle heure puis-je passer ?`)}`;
  pa.recette(couches(c), txt, !e); cadrer();
}
form.oninput = maj; form.onsubmit = (e) => e.preventDefault();

/* ── Gestes ─ */
vue.onclick = () => pa.smasher();

/* ── Prochain arrêt (heure de Paris) ─ */
(function prochain() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  const j = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), mn = +p.hour * 60 + +p.minute, m = (s) => { const [h, x] = s.split(':'); return +h * 60 + +x; };
  const n = tournee.map((a) => { let d = (a.jour - j + 7) % 7; if (d === 0 && mn >= m(a.a)) d = 7; return { a, d, k: d * 1440 + m(a.de) }; }).sort((x, y) => x.k - y.k)[0]; if (!n) return;
  const { a, d } = n, ouvert = d === 0 && mn >= m(a.de), h = (s) => s.replace(':', 'h'), el = $('#prochain'), b = document.createElement('b'); b.textContent = a.lieu;
  el.textContent = ouvert ? 'Le camion sert en ce moment\u00a0: ' : `Prochain service ${d === 0 ? "aujourd'hui" : d === 1 ? 'demain' : JOURS[a.jour].toLowerCase()}\u00a0: `; el.append(b, ouvert ? `, jusqu'à ${h(a.a)}.` : `, de ${h(a.de)} à ${h(a.a)}.`);
  $(`[data-jour="${a.jour}"]`).classList.add('next');
})();

/* ── Démarrage : la page vit sans attendre les photos ─ */
$$('.rv').forEach((e, i) => e.style.setProperty('--i', i));
const pret = () => { html.classList.add('ready'); layout(); }; document.fonts.ready.then(pret); setTimeout(pret, 1500);
maj(); layout(); addEventListener('resize', layout); addEventListener('load', layout);
addEventListener('load', () => pf?.charger()); requestAnimationFrame(tick);
// le burger tombe une fois ses photos décodées
const go = () => { pret1 = true; if (cur > 0.5) { chute = 2; p1.tomber(2); } };
Promise.all($$('img', pile1).map((i) => i.decode().catch(() => {}))).then(go); setTimeout(go, 4000);
