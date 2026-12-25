import { site, atelier, tournee, JOURS, euros, telLien } from './config.js';
import { creerPile, L as LARG } from './pile.js';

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
const TAGS = [ // couche, nom, détail, côté droit ?
  ['bunT', 'Pain brioché', 'toasté au beurre', 1], ['salade1', 'Salade', 'bien croquante', 0], ['onion', 'Oignon rouge', 'en rondelles épaisses', 1], ['tomato', 'Tomate', 'tranchée au camion', 0],
  ['cheese0', 'Cheddar', 'fondu sur la plaque', 1], ['patty0', 'Steak smashé', 'bords croustillants', 0], ['pickles', 'Cornichons', 'pour le peps', 1], ['sauce', 'Sauce maison', 'relevée, pas trop', 0],
];
const NS = 'http://www.w3.org/2000/svg';
const tags = TAGS.map(([k, n, d, right]) => {
  const li = document.createElement('li'); li.className = right ? 'd' : 'g'; li.innerHTML = `<span>${n}</span><small>${d}</small>`; $('#tags').append(li);
  const line = document.createElementNS(NS, 'line'), dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', 4); dot.setAttribute('stroke', 'none'); $('#lines').append(line, dot);
  return { k, li, line, dot, side: right ? 1 : -1, w: 0, h: 0 };
});

/* ── Burgers en photos ─ */
const form = $('#form'), vue = $('.at-vue'), pile1 = $('#pile1'), pile3 = $('#pile3'), pileA = $('#pileAtelier'), duo = $('.duo'), demis = $$('.demi'), cornet = $('.cornet');
const p1 = creerPile(pile1, reduce), p3 = creerPile(pile3, reduce), pa = creerPile(pileA, reduce); let ecart3 = 200, pret1 = false;
const TOUT = { nb: 1, fromage: 'C', sauce: 'M', salade: 1, tomate: 1, oignon: 1, cornichons: 1 }; p1.recette(TOUT, 'LP-115-CM', true); p3.recette(TOUT, 'LP-115-CM', true); if (!reduce) p1.tomber(0);

/* ── Histoire : le scroll pilote une tête de lecture amortie ─ */
const story = $('#story'), stage = $('#stage'), dashes = $('#dashes');
const layers = [1, 2, 3, 4].map((i) => [$('#b' + i), $('#c' + i)]);
let W, SH, range, storyEnd, cur = 0, vel = 0, narrow = false, last = -1, navState = '', chute = reduce ? 9 : 0;
const ease = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; };

function layout() {
  W = innerWidth; SH = stage.clientHeight; range = story.offsetHeight - SH; storyEnd = story.offsetTop + story.offsetHeight; narrow = matchMedia('(max-width:900px),(max-aspect-ratio:6/5)').matches;
  tags.forEach((t) => { t.w = t.li.offsetWidth; t.h = t.li.offsetHeight; }); last = -1;
  for (const x of [p1, p3, pa]) x.sale(); cadrer();
}
function paintStory(t) {
  // chaque section monte et pousse la précédente
  const e = [ease(t, 0.4, 1.15), ease(t, 2.55, 3.15), ease(t, 4.8, 5.45)].map((k) => (1 - k) * 100);
  const ty = [e[0] - 100, e[0] + e[1] - 100, e[1] + e[2] - 100, e[2]];
  layers.forEach((l, i) => l.forEach((el) => { el.style.transform = `translate3d(0,${ty[i]}%,0)`; el.style.visibility = Math.abs(ty[i]) >= 100 ? 'hidden' : ''; }));
  letters.forEach((s) => s.forEach((el, i) => { const p = reduce ? 1 : clamp((t - 1.0 - i * 0.04) / 0.14); el.style.opacity = p; el.style.transform = p < 1 ? `translateY(${(1 - p) * 0.35}em)` : ''; }));
  const f = clamp((t - 1.3) / 0.2); $$('.fade').forEach((el) => (el.style.opacity = f));
  // les deux moitiés de burger se rejoignent sur la ligne de partage
  const j = 1 - ease(t, 0.75, 1.45); demis[0].style.transform = `translate3d(${-j * 90}%,0,0)`; demis[1].style.transform = `translate3d(${j * 90}%,0,0)`;
  duo.style.scale = 1 + clamp((t - 1.4) / 1.4) * 0.07;
  p1.eclater(clamp((t - 0.15) / 0.9), 70); // le burger s'ouvre un peu en quittant l'écran
  p3.eclater(ease(t, 3.05, 3.75) * (1 - ease(t, 4.3, 4.75)), ecart3);
  const c = 1 - ease(t, 4.95, 5.6); cornet.style.transform = `translate3d(0,${c * 60}%,0) rotate(${c * 14 + 3}deg)`;
  const i = t < 0.8 ? 0 : t < 2.85 ? 1 : t < 5.1 ? 2 : 3; [...dashes.children].forEach((d, n) => d.classList.toggle('on', n === i)); dashes.classList.toggle('dark', i === 1);
  html.dataset.sec = i; return e;
}
function paintTags(t) {
  if (layers[2][1].style.visibility === 'hidden') return;
  const p = clamp((t - 3.5) / 0.3) * (1 - clamp((t - 4.25) / 0.15)), pad = narrow ? 14 : W * 0.085, rang = { '-1': 0, 1: 0 }, l = pile3.offsetWidth, px = l / LARG, bas = SH - parseFloat(getComputedStyle(pile3).bottom), g0 = W / 2 - l / 2;
  tags.forEach((g) => {
    const [ax, ay] = p3.ancre(g.k, g.side), X = g0 + ax * px, Y = bas - ay * px, n = rang[g.side]++;
    const y0 = narrow ? 104 : SH * 0.17, y1 = SH - (narrow ? 84 : SH * 0.13), y = y0 + ((n + (g.side < 0 ? 0.5 : 0)) / 3.5) * (y1 - y0), x = g.side < 0 ? pad : W - pad - g.w, lx = g.side < 0 ? x + g.w + 10 : x - 10;
    g.li.style.opacity = p; g.li.style.transform = `translate(${x}px,${y - g.h / 2 + (1 - p) * 16}px)`;
    g.line.setAttribute('x1', lx); g.line.setAttribute('y1', y); g.line.setAttribute('x2', lx + (X - lx) * p); g.line.setAttribute('y2', y + (Y - y) * p); g.line.style.opacity = p ? 1 : 0;
    g.dot.setAttribute('cx', X); g.dot.setAttribute('cy', Y); g.dot.style.opacity = p === 1 ? 1 : 0;
  });
}
function paintNav(e) {
  const solid = scrollY > storyEnd - 70, light = !solid && (e[1] < 6 || e[2] < 6), s = solid ? 'solid' : light ? 'light' : '';
  if (s !== navState) { navState = s; nav.classList.toggle('solid', solid); nav.classList.toggle('light', light); }
}
let prev = performance.now(), E = [100, 100, 100];
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min((now - prev) / 1000, 0.05); prev = now;
  const target = clamp((scrollY - story.offsetTop) / range) * FIN, d = target - cur;
  if (reduce || Math.abs(d) > 3 || (Math.abs(d) < 0.0008 && Math.abs(vel) < 0.01)) { cur = target; vel = 0; }
  else { const n = Math.ceil(dt / 0.008); for (let i = 0; i < n; i++) { const h = dt / n; vel += (81 * (target - cur) - 18 * vel) * h; cur += vel * h; } }
  const inStory = scrollY < storyEnd; if (inStory && cur !== last) E = paintStory(cur); paintNav(E);
  if (inStory) {
    if (chute < 1.2 && pret1) { chute += dt * 0.95; p1.tomber(chute); }
    if (cur < 1.3) p1.image(dt); if (cur > 2.4 && cur < 5.6 && (p3.image(dt) || cur !== last)) paintTags(cur);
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
  const h = vue.clientHeight - (narrow ? 50 : 80); pileA.style.setProperty('--l', Math.min(vue.clientWidth * 0.94, (h / (pa.hauteur + 420)) * LARG, 640) + 'px');
  const px = pile3.offsetWidth / LARG, libre = SH - (narrow ? 84 : 92) - parseFloat(getComputedStyle(pile3).bottom); ecart3 = clamp((libre / px - p3.hauteur) / 8, 60, 420);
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
$('#smash').onclick = () => p1.smasher(); pile1.onclick = () => p1.smasher(); vue.onclick = () => pa.smasher();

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
requestAnimationFrame(tick);
// le burger tombe une fois ses photos décodées
const go = () => { pret1 = true; if (cur > 0.5) { chute = 2; p1.tomber(2); } };
Promise.all($$('img', pile1).map((i) => i.decode().catch(() => {}))).then(go); setTimeout(go, 4000);
