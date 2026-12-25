// Un burger fait de vraies photos d'ingrédients détourées, empilées couche par couche.
// Coordonnées dans un repère de 1960 unités de large.
const GEO = { bunT: [232, 87, 1543, 808], salade1: [77, 584, 1604, 328], onion: [335, 757, 1357, 216], tomato: [214, 869, 1582, 246], salade2: [8, 913, 1887, 459], bacon: [39, 774, 1744, 272], patty: [115, 1078, 1624, 463], salade3: [0, 1329, 1480, 277], pickles: [99, 1333, 1562, 280], sauce: [167, 1438, 1421, 484], bunB: [186, 1407, 1466, 435] };
// [ligne de contact dans la photo, épaisseur une fois empilé]
const POSE = { bunB: [1465, 0], sauce: [1465, 8], patty: [1410, 300], pickles: [1500, 0], salade3: [1465, 0], bacon: [925, 45], salade2: [1110, 45], tomato: [1050, 140], onion: [875, 100], salade1: [750, 90], bunT: [625, 0] };
const ORDRE = ['bunB', 'sauce', 'patty0', 'pickles', 'salade3', 'patty1', 'patty2', 'bacon', 'salade2', 'tomato', 'onion', 'salade1', 'bunT'];
// rang de chaque couche dans la vue éclatée
const RANG = { bunB: 0, sauce: 0, pickles: 0, salade3: 0, patty0: 1, patty1: 1, patty2: 1, bacon: 2, salade2: 2, tomato: 3, onion: 4, salade1: 5, bunT: 6 };
const PENCHE = [0, 0.7, -0.8, 0.9, -0.7, 0.9, -1.4]; // légère inclinaison, en degrés, quand le burger s'ouvre
const PATTY = { C: 'pattyC', B: 'pattyB', S: 'patty' }; // le fromage est celui de la photo, fondu sur le steak
export const SOL = 1841, L = 1960, NIVEAUX = 6;
const type = (k) => k.replace(/\d$/, (d) => (/^patty/.test(k) ? '' : d));

// photo : le burger de la photo d'origine, sans rien déplacer (accueil) ; sinon burger à composer (atelier)
export function creerPile(el, reduce, photo) {
  const img = {}, etat = {}; let cible = {}, haut = 0, eclat = 0, ecart = 0, sq = 0, sqV = 0, sale = true, plaque = null, entier = null, mx = 0;
  for (const k of ORDRE) {
    const t = type(k), [x, y, w, h] = GEO[t], i = new Image(); i.src = `./photos/${{ patty: 'pattyC', sauce: 'sauceB' }[t] || t}.webp`; i.alt = ''; i.width = w; i.height = h; i.draggable = false; i.className = `c-${t}`;
    i.style.cssText = `left:${(x / L) * 100}%;width:${(w / L) * 100}%;bottom:calc(var(--px) * ${SOL - y - h})`; el.append(i); img[k] = i; etat[k] = { y: 0, v: 0, o: 0 };
  }
  if (photo) { entier = new Image(); entier.src = './photos/entier.webp'; entier.alt = ''; entier.width = 1500; entier.height = 1451; entier.className = 'entier'; el.append(entier); }
  else { plaque = document.createElement('span'); plaque.className = 'pic'; plaque.innerHTML = '<span class="plate"><i>F</i><b></b><i></i></span>'; el.prepend(plaque); }
  const api = {
    // recette : { nb, bacon, salade, tomate, oignon, cornichons, fromage, sauce }
    recette(r, texte, direct) {
      const on = { bunB: 1, bunT: 1, sauce: r.sauce !== 'M', pickles: r.cornichons, salade1: r.salade, salade2: r.salade, salade3: r.salade, tomato: r.tomate, onion: r.oignon, bacon: r.bacon };
      for (let i = 0; i < 3; i++) { on['patty' + i] = i < r.nb; const f = `./photos/${PATTY[r.fromage]}.webp`; if (!img['patty' + i].src.endsWith(f.slice(1))) img['patty' + i].src = f; }
      let c = POSE.bunB[0]; const n = {};
      for (const k of ORDRE) { const [b, e] = POSE[type(k)]; n[k] = { y: photo ? 0 : (k === 'pickles' || k === 'salade3' ? POSE.bunB[0] : c) - b, on: !!on[k] }; if (on[k]) c -= e; }
      cible = n; haut = SOL - (c - POSE.bunT[0] + GEO.bunT[1]); if (photo) haut = SOL - GEO.bunT[1]; if (plaque) plaque.querySelector('b').textContent = texte; const f = `./photos/sauce${r.sauce}.webp`; if (r.sauce !== 'M' && !img.sauce.src.endsWith(f.slice(1))) img.sauce.src = f;
      if (direct || reduce) for (const k of ORDRE) Object.assign(etat[k], { y: n[k].y, v: 0, o: +n[k].on });
      sale = true;
    },
    get hauteur() { return haut; }, // en unités, sans la plaque
    eclater(e, g) { if (e !== eclat || g !== ecart) { eclat = e; ecart = g; sale = true; } },
    regarder(x) { if (Math.abs(x - mx) > 0.004) { mx = x; sale = true; } }, // -1 à 1 : léger décalage des couches avec la souris
    tomber(p) { api.chute = p; sale = true; }, chute: 1,
    smasher() { if (!reduce) { sqV = -3.2; sale = true; } },
    sale() { sale = true; },
    // milieu d'une couche, en unités (x depuis la gauche, y au-dessus du sol)
    ancre(k, cote) { if (k === 'cheese') return [1575, SOL - 1235 + ecart * eclat]; const [x, y, w, h] = GEO[type(k)]; return [cote > 0 ? x + w * 0.9 : x + w * 0.1, SOL - (y + h * (k === 'bunT' ? 0.45 : 0.5) + etat[k].y) + (RANG[k] || 0) * ecart * eclat]; },
    image(dt) {
      let bouge = false;
      if (sq || sqV) { sqV += (-sq * 260 - sqV * 11) * dt; sq = Math.max(-0.34, sq + sqV * dt); if (Math.abs(sq) + Math.abs(sqV) < 0.004) sq = sqV = 0; bouge = true; }
      for (const k of ORDRE) {
        const s = etat[k], c = cible[k]; if (!c) continue;
        if (c.on && s.o < 0.02) { s.y = c.y - 420; s.v = 0; }
        const d = c.y - s.y; if (Math.abs(d) > 0.3 || Math.abs(s.v) > 2) { s.v += (d * 190 - s.v * 19) * dt; s.y += s.v * dt; bouge = true; } else s.y = c.y;
        const o = +c.on - s.o; if (o) { s.o = Math.abs(o) < 0.03 ? +c.on : s.o + o * Math.min(1, dt * 13); bouge = true; }
      }
      if (!bouge && !sale) return false; sale = false;
      let yT = 0;
      ORDRE.forEach((k, i) => {
        const s = etat[k], r = RANG[k] || 0, e = 1 - Math.pow(1 - Math.min(1, Math.max(0, (api.chute - i * 0.045) / 0.4)), 3);
        const alt = SOL - (GEO[type(k)][1] + GEO[type(k)][3] + s.y), y = s.y - r * ecart * eclat - (1 - e) * 1100 - alt * sq * 0.9; if (k === 'bunT') yT = y;
        const st = img[k].style; st.transform = `translate3d(calc(var(--px) * ${(mx * r * 5 * eclat).toFixed(1)}),calc(var(--px) * ${y.toFixed(1)}),0) rotate(${(PENCHE[r] * eclat).toFixed(2)}deg) scale(${(1 - sq * 0.35).toFixed(4)},${(1 + sq * 0.7).toFixed(4)})`; st.opacity = Math.min(1, e * 2.5) * s.o; st.visibility = s.o ? '' : 'hidden';
      });
      if (entier) { const o = Math.min(1, Math.max(0, (api.chute - 0.95) / 0.12)) * Math.max(0, 1 - eclat / 0.05); entier.style.opacity = sq ? 0 : o; }
      if (plaque) plaque.style.transform = `translate3d(-50%,calc(var(--px) * ${(yT - sq * 560).toFixed(1)}),0)`; return true;
    },
  };
  return api;
}
