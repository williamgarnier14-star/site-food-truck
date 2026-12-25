// Une colonne de frites coule du ciel et se range dans le panier au fil du scroll, jusqu'à retrouver la photo d'origine.
// Coordonnées de la photo : 2400 × 1920. Chaque frite : [x, y, l, h] dans la planche, puis [x, y] dans la photo.
const F = { G: [4, 4, 112, 381, 1000, 631], J: [122, 4, 122, 333, 775, 709], E: [250, 4, 145, 290, 1101, 787], B: [401, 4, 96, 274, 881, 834], H: [503, 4, 336, 258, 370, 716], A: [845, 4, 95, 253, 741, 853], I: [946, 4, 280, 247, 371, 834], K: [4, 391, 287, 215, 504, 881], D: [297, 391, 157, 214, 1004, 882], C: [460, 391, 64, 151, 835, 956], N: [530, 391, 80, 146, 956, 841], F: [616, 391, 140, 139, 548, 962], L: [762, 391, 89, 130, 704, 793], M: [857, 391, 82, 126, 1108, 768], O: [945, 391, 112, 91, 659, 891] };
const PLACE = 'GLMJNOHKIEDFCAB'; // de l'arrière vers l'avant
const BORD = [[540, 1050], [560, 1060], [600, 1078], [700, 1097], [800, 1103], [900, 1104], [1000, 1098], [1100, 1082], [1180, 1052], [1200, 1036]];
const ANSE = [[1186, 1060], [1190, 1020], [1206, 980], [1236, 944], [1300, 916], [1500, 850], [1500, 1060]];
// intérieur du panier, derrière le grillage
const DEDANS = [[590, 1121], [700, 1141], [850, 1149], [1000, 1143], [1100, 1128], [1168, 1102], [1172, 1620], [1000, 1664], [800, 1664], [645, 1630]];
// angle à donner à chaque modèle pour qu'il soit droit
const DROIT = { A: -0.08, B: 0.06, E: -0.36, H: 0.92, I: 0.86, J: 0.16, D: -0.45 };
const HAUT = 1900, DUREE = 0.45, PLEIN = 1.3;
const alea = (g) => () => ((g = (g * 16807) % 2147483647) - 1) / 2147483646;
const charge = (n) => { const i = new Image(); i.src = `./photos/${n}.webp`; return i.decode().then(() => i); };

export function creerFrites(boite) {
  const photo = boite.querySelector('img'), cv = document.createElement('canvas'), c = cv.getContext('2d'), r = alea(7);
  let vide, planche, grille, f = 1, t = -1, sale = true, k = 1, ox = 0, oy = 0;
  // celles du fond arrivent d'abord, chacune à son moment, et se redressent en tombant
  const fond = Array.from({ length: 46 }, (_, i) => { const q = i / 45, n = 'ABEHJAIBDJEAHB'[i % 14]; return { n, x: 680 + ((i * 0.618) % 1) * 400, y: 1520 - q * 350 + (r() - 0.5) * 70, a: DROIT[n] + (r() - 0.5) * 0.3, tour: (r() - 0.5) * 2.2, d: q * 0.5 + r() * 0.2, e: 0.88 + r() * 0.14 }; });
  const dessus = [...PLACE].map((n, i) => ({ n, tour: (r() - 0.5) * 1.8, d: 0.45 + (i / 14) * 0.2 + r() * 0.18 }));
  const trace = (pts) => pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  const frite = (n, x, y, a, e = 1) => { const [sx, sy, w, h] = F[n]; c.save(); c.translate(x, y); c.rotate(a); c.scale(e, e); c.drawImage(planche, sx, sy, w, h, -w / 2, -h / 2, w, h); c.restore(); };
  const chute = (d) => { const k = Math.min(1, Math.max(0, (t - d) / DUREE)); return (1 - k) ** 2; }; // 1 = en l'air, 0 = en place : la frite ralentit en arrivant
  const lisse = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
  function dessine() {
    c.setTransform(k, 0, 0, k, ox, oy); c.globalAlpha = 1; c.drawImage(vide, 0, 0, 2400, 1920);
    c.save(); c.beginPath(); c.moveTo(-200, -900); c.lineTo(-200, 1050); BORD.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(2600, 1036); c.lineTo(2600, -900); c.closePath(); trace(DEDANS); c.closePath(); c.clip();
    for (const m of fond) { const g = chute(m.d); if (g < 1) frite(m.n, m.x, m.y - g * HAUT, m.a + g * m.tour, m.e); }
    for (const m of dessus) { const g = chute(m.d), [, , w, h, x, y] = F[m.n]; if (g < 1) frite(m.n, x + w / 2, y + h / 2 - g * HAUT, g * m.tour); }
    c.restore();
    // en place, elles se fondent dans celles de la photo, derrière le grillage
    c.save(); c.beginPath(); trace(DEDANS); c.closePath(); c.clip(); c.drawImage(grille, 540, 1080, 680, 620);
    const niveau = 1720 - lisse((t - 0.38) / 0.8) * 800;
    for (let y = 1100; y < 1670; y += 10) { const q = lisse((y - niveau) / 170); if (q > 0.01) { c.globalAlpha = q; c.drawImage(photo, 540 * f, y * f, 660 * f, 10 * f, 540, y, 660, 10); } }
    c.restore();
    c.save(); c.beginPath(); trace(ANSE); c.clip(); c.drawImage(vide, 0, 0, 2400, 1920); c.restore();
    const o = lisse((t - PLEIN + 0.04) / 0.1); if (o) { c.globalAlpha = o; c.drawImage(photo, 0, 0, 2400, 1920); c.globalAlpha = 1; }
  }
  const api = {
    charger() { Promise.all([charge('grand-frites-vide'), charge('frites-couches'), charge('frites-grille'), photo.decode()]).then(([a, b, g]) => { vide = a; planche = b; grille = g; f = photo.naturalWidth / 2400; cv.setAttribute('aria-hidden', 'true'); boite.append(cv); boite.classList.add('anime'); api.cadrer(); }).catch(() => {}); },
    cadrer() { // même cadrage que object-fit: cover sur la photo
      const w = boite.clientWidth, h = boite.clientHeight, d = Math.min(devicePixelRatio || 1, 2), [px, py] = getComputedStyle(photo).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); k = Math.max(cv.width / 2400, cv.height / 1920); ox = (cv.width - 2400 * k) * px; oy = (cv.height - 1920 * k) * py; sale = true;
    },
    image(s) { // s : avancement donné par le scroll, 0 = vide, PLEIN = rempli
      s = Math.min(PLEIN + 0.1, Math.max(0, s)); if (!vide || (s === t && !sale)) return; t = s; sale = false; dessine();
    },
  };
  return api;
}
