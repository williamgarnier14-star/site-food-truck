// Des frites tombent du ciel et remplissent le panier, jusqu'à retrouver la photo d'origine.
// Coordonnées de la photo : 2400 × 1920. Chaque frite : [x, y, l, h] dans la planche, puis [x, y] dans la photo.
const F = { G: [4, 4, 112, 381, 1000, 631], J: [122, 4, 122, 333, 775, 709], E: [250, 4, 145, 290, 1101, 787], B: [401, 4, 96, 274, 881, 834], H: [503, 4, 336, 258, 370, 716], A: [845, 4, 95, 253, 741, 853], I: [946, 4, 280, 247, 371, 834], K: [4, 391, 287, 215, 504, 881], D: [297, 391, 157, 214, 1004, 882], C: [460, 391, 64, 151, 835, 956], N: [530, 391, 80, 146, 956, 841], F: [616, 391, 140, 139, 548, 962], L: [762, 391, 89, 130, 704, 793], M: [857, 391, 82, 126, 1108, 768], O: [945, 391, 112, 91, 659, 891] };
const PLACE = 'GLMJNOHKIEDFCAB'; // de l'arrière vers l'avant
const BORD = [[540, 1050], [560, 1060], [600, 1078], [700, 1097], [800, 1103], [900, 1104], [1000, 1098], [1100, 1082], [1180, 1052], [1200, 1036]];
const ANSE = [[1186, 1060], [1190, 1020], [1206, 980], [1236, 944], [1300, 916], [1500, 850], [1500, 1060]];
// frites tombées à côté : modèle, position finale, angle, instant
const COTE = [['B', 1335, 1562, 1.25, 0.75], ['A', 395, 1622, -1.05, 1.35], ['C', 1475, 1640, 0.5, 1.75], ['E', 1010, 1800, 0.95, 2.15]];
const FIN = 3.6, CHUTE = 0.72;
const alea = (g) => () => ((g = (g * 16807) % 2147483647) - 1) / 2147483646;
const charge = (n) => { const i = new Image(); i.src = `./photos/${n}.webp`; return i.decode().then(() => i); };

export function creerFrites(boite) {
  const photo = boite.querySelector('img'), cv = document.createElement('canvas'), c = cv.getContext('2d'), r = alea(7);
  let vide, planche, t = -1, sale = true, k = 1, ox = 0, oy = 0;
  const pluie = Array.from({ length: 40 }, (_, i) => ({ f: 'ABDEHFCAGB'[i % 10], x: 690 + r() * 350, dx: (r() - 0.5) * 520, a: r() * 6.3, va: (r() - 0.5) * 7, e: 0.82 + r() * 0.22, d: 0.05 + (i / 40) * 2.1 + r() * 0.12 }));
  // le tas monte par morceaux en forme de frites couchées en tous sens
  const tas = Array.from({ length: 150 }, (_, i) => { const y = 1690 - (i / 150) * 640; return { x: 540 + r() * 660, y: y + (r() - 0.5) * 70, a: (r() - 0.5) * 2.6, l: 170 + r() * 110, d: 0.5 + (i / 150) * 1.75 + r() * 0.12 }; });
  const trace = (pts) => pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  const frite = (n, x, y, a, e = 1) => { const [sx, sy, w, h] = F[n]; c.save(); c.translate(x, y); c.rotate(a); c.scale(e, e); c.drawImage(planche, sx, sy, w, h, -w / 2, -h / 2, w, h); c.restore(); };
  function dessine() {
    c.setTransform(k, 0, 0, k, ox, oy); c.globalAlpha = 1; c.drawImage(vide, 0, 0, 2400, 1920);
    // le panier se remplit de bas en haut derrière le grillage
    if (t > 0.5) {
      c.save(); c.beginPath(); trace(BORD); c.lineTo(1200, 1690); c.lineTo(540, 1690); c.clip(); c.beginPath();
      for (const m of tas) {
        const o = Math.min(1, (t - m.d) / 0.12); if (o <= 0) continue; const y = m.y - (1 - o) * 90, ux = Math.cos(m.a) * m.l / 2, uy = Math.sin(m.a) * m.l / 2, vx = -Math.sin(m.a) * 38, vy = Math.cos(m.a) * 38;
        c.moveTo(m.x - ux - vx, y - uy - vy); c.lineTo(m.x + ux - vx, y + uy - vy); c.lineTo(m.x + ux + vx, y + uy + vy); c.lineTo(m.x - ux + vx, y - uy + vy); c.closePath();
      }
      c.clip(); c.drawImage(photo, 0, 0, 2400, 1920); c.restore();
    }
    // tout ce qui tombe passe derrière le bord avant
    c.save(); c.beginPath(); c.moveTo(-200, -900); c.lineTo(-200, 1050); trace2(); c.lineTo(2600, 1036); c.lineTo(2600, -900); c.clip();
    [...PLACE].forEach((n, i) => {
      const u = (t - 1.2 - i * 0.092) / CHUTE; if (u <= 0) return; const [, , w, h, x, y] = F[n], v = Math.min(1, u), s = u > 1 ? Math.sin((u - 1) * 13) * Math.exp(-(u - 1) * 6) : 0;
      frite(n, x + w / 2, y + h / 2 - (1 - v * v) * (y + 700) - Math.abs(s) * 16, (1 - v) * (i % 2 ? 1.5 : -1.5) + s * 0.03);
    });
    for (const p of pluie) { const u = (t - p.d) / CHUTE; if (u > 0 && u < 1.12) frite(p.f, p.x + p.dx * (1 - Math.min(1, u)), 1330 - (1 - u * u) * 1900, p.a + p.va * u * 0.5, p.e); }
    c.restore();
    c.save(); c.beginPath(); trace(ANSE); c.clip(); c.drawImage(vide, 0, 0, 2400, 1920); c.restore();
    const o = Math.min(1, Math.max(0, (t - 3.15) / 0.35)); if (o) { c.globalAlpha = o; c.drawImage(photo, 0, 0, 2400, 1920); c.globalAlpha = 1; }
    // quelques frites ratent le panier et rebondissent sur la table
    for (const [n, x, y, a, d] of COTE) {
      const u = (t - d) / CHUTE; if (u <= 0) continue; const v = Math.min(1, u), b = u > 1 ? Math.abs(Math.sin((u - 1) * 7.5)) * Math.exp(-(u - 1) * 5) : 0, haut = (1 - v * v) * (y + 400) + b * 90, h = F[n][3];
      const l = 1 - Math.min(1, haut / 500); if (l > 0) { c.save(); c.translate(x + 8, y + 20); c.rotate(a + Math.PI / 2); c.scale(h * 0.54, 40); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(10,5,2,${0.75 * l})`); g.addColorStop(0.6, `rgba(10,5,2,${0.45 * l})`); g.addColorStop(1, 'rgba(10,5,2,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); }
      frite(n, x, y - haut, a + (1 - v) * 3.2 + b * 0.35, 0.95);
    }
  }
  function trace2() { BORD.forEach(([x, y]) => c.lineTo(x, y)); }
  const api = {
    charger() { Promise.all([charge('grand-frites-vide'), charge('frites-couches'), photo.decode()]).then(([a, b]) => { vide = a; planche = b; cv.setAttribute('aria-hidden', 'true'); boite.append(cv); boite.classList.add('anime'); api.cadrer(); }).catch(() => {}); },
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
