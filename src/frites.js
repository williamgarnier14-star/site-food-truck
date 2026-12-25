// Trois paquets de frites tombent dans le panier l'un après l'autre, jusqu'à retrouver la photo d'origine.
// Coordonnées de la photo : 2400 × 1920. Chaque frite : [x, y, l, h] dans la planche, puis [x, y] dans la photo.
const F = { G: [4, 4, 112, 381, 1000, 631], J: [122, 4, 122, 333, 775, 709], E: [250, 4, 145, 290, 1101, 787], B: [401, 4, 96, 274, 881, 834], H: [503, 4, 336, 258, 370, 716], A: [845, 4, 95, 253, 741, 853], I: [946, 4, 280, 247, 371, 834], K: [4, 391, 287, 215, 504, 881], D: [297, 391, 157, 214, 1004, 882], C: [460, 391, 64, 151, 835, 956], N: [530, 391, 80, 146, 956, 841], F: [616, 391, 140, 139, 548, 962], L: [762, 391, 89, 130, 704, 793], M: [857, 391, 82, 126, 1108, 768], O: [945, 391, 112, 91, 659, 891] };
const PLACE = 'GLMJNOHKIEDFCAB'; // de l'arrière vers l'avant
const BORD = [[540, 1050], [560, 1060], [600, 1078], [700, 1097], [800, 1103], [900, 1104], [1000, 1098], [1100, 1082], [1180, 1052], [1200, 1036]];
const ANSE = [[1186, 1060], [1190, 1020], [1206, 980], [1236, 944], [1300, 916], [1500, 850], [1500, 1060]];
// intérieur du panier, derrière le grillage
const DEDANS = [[590, 1121], [700, 1141], [850, 1149], [1000, 1143], [1100, 1128], [1168, 1102], [1172, 1620], [1000, 1664], [800, 1664], [645, 1630]];
// trois paquets : instant de départ, puis hauteur atteinte dans le panier une fois posé
const PAQUETS = [{ d: 0.1, haut: 1360 }, { d: 1.0, haut: 1090 }, { d: 1.9, haut: 1090 }];
const CHUTE = 0.68, FIN = 3.5;
const alea = (g) => () => ((g = (g * 16807) % 2147483647) - 1) / 2147483646;
const charge = (n) => { const i = new Image(); i.src = `./photos/${n}.webp`; return i.decode().then(() => i); };

export function creerFrites(boite) {
  const photo = boite.querySelector('img'), cv = document.createElement('canvas'), c = cv.getContext('2d'), r = alea(7);
  let vide, planche, grille, f = 1, t = -1, sale = true, k = 1, ox = 0, oy = 0;
  // les frites d'un paquet tombent serrées, presque droites, et se posent chacune à sa place
  const lot = (p, n, y, dy) => Array.from({ length: n }, (_, i) => { const q = (i + 0.5) / n; return { p, f: 'AEBJDHBIAEDJ'[(i * 5 + p * 3) % 12], x: 690 + ((q * 7.3) % 1) * 380, y: y + (r() - 0.5) * dy, a: (r() - 0.5) * 0.5, da: (r() - 0.5) * 0.5, lag: r() * 0.09, e: 0.9 + r() * 0.12 }; });
  const groupes = [lot(0, 15, 1500, 170), lot(1, 17, 1235, 190), lot(2, 13, 1180, 120)];
  const trace = (pts) => pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  const frite = (n, x, y, a, e = 1) => { const [sx, sy, w, h] = F[n]; c.save(); c.translate(x, y); c.rotate(a); c.scale(e, e); c.drawImage(planche, sx, sy, w, h, -w / 2, -h / 2, w, h); c.restore(); };
  const pose = (d) => { // hauteur restante (0 = posée) et petit rebond amorti
    const u = (t - d) / CHUTE; if (u <= 0) return null; const v = Math.min(1, u);
    return { v, haut: (1 - v * v) * 1900 + (u > 1 ? Math.abs(Math.sin((u - 1) * 11)) * Math.exp(-(u - 1) * 7) * 26 : 0) };
  };
  const lisse = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
  function dessine() {
    c.setTransform(k, 0, 0, k, ox, oy); c.globalAlpha = 1; c.drawImage(vide, 0, 0, 2400, 1920);
    c.save(); c.beginPath(); c.moveTo(-200, -900); c.lineTo(-200, 1050); BORD.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(2600, 1036); c.lineTo(2600, -900); c.closePath(); trace(DEDANS); c.closePath(); c.clip();
    for (const m of groupes.flat()) { const q = pose(PAQUETS[m.p].d + m.lag); if (q) frite(m.f, m.x + (m.x - 880) * -0.25 * (1 - q.v), m.y - q.haut, m.a + m.da * (1 - q.v), m.e); }
    // le dernier paquet porte les frites du dessus, déjà rangées comme sur la photo
    [...PLACE].forEach((n, i) => { const q = pose(PAQUETS[2].d + ((i * 7) % 15) * 0.006); if (!q) return; const [, , w, h, x, y] = F[n], g = 1 - q.v, cx = x + w / 2; frite(n, cx + (880 - cx) * 0.3 * g, y + h / 2 - q.haut, (i % 2 ? 0.22 : -0.22) * g); });
    c.restore();
    // une fois posées, elles se fondent dans celles de la photo, derrière le grillage
    c.save(); c.beginPath(); trace(DEDANS); c.closePath(); c.clip(); c.drawImage(grille, 540, 1080, 680, 620);
    PAQUETS.forEach((p, i) => { const o = lisse((t - p.d - CHUTE - 0.02) / 0.3); if (!o || i > 1) return; for (let y = 1100; y < 1670; y += 10) { const q = o * lisse((y - p.haut) / 150 + (i ? 1 : 0)); if (q > 0.01) { c.globalAlpha = q; c.drawImage(photo, 540 * f, y * f, 660 * f, 10 * f, 540, y, 660, 10); } } });
    c.restore();
    c.save(); c.beginPath(); trace(ANSE); c.clip(); c.drawImage(vide, 0, 0, 2400, 1920); c.restore();
    const o = lisse((t - 3.0) / 0.4); if (o) { c.globalAlpha = o; c.drawImage(photo, 0, 0, 2400, 1920); c.globalAlpha = 1; }
  }
  const api = {
    charger() { Promise.all([charge('grand-frites-vide'), charge('frites-couches'), charge('frites-grille'), photo.decode()]).then(([a, b, g]) => { vide = a; planche = b; grille = g; f = photo.naturalWidth / 2400; cv.setAttribute('aria-hidden', 'true'); boite.append(cv); boite.classList.add('anime'); api.cadrer(); }).catch(() => {}); },
    cadrer() { // même cadrage que object-fit: cover sur la photo
      const w = boite.clientWidth, h = boite.clientHeight, d = Math.min(devicePixelRatio || 1, 2), [px, py] = getComputedStyle(photo).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); k = Math.max(cv.width / 2400, cv.height / 1920); ox = (cv.width - 2400 * k) * px; oy = (cv.height - 1920 * k) * py; sale = true;
    },
    image(dt, joue, vue) { // joue : la section est en place ; vue : elle est encore à l'écran
      if (!vide) return; if (!vue) { if (t !== -1) { t = -1; sale = true; } } else if (joue || t >= 0) { if (t < FIN + 0.6) { t = Math.max(0, t) + dt; sale = true; } }
      if (sale) { sale = false; dessine(); }
    },
  };
  return api;
}
