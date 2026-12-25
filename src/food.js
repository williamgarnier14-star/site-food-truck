// Tous les ingrédients sont modelés en code : aucun fichier 3D à charger.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';

const N = new ImprovedNoise();
const n3 = (x, y, z) => N.noise(x + 31.7, y + 11.3, z + 57.1);
const fbm = (x, y, z) => n3(x, y, z) + n3(x * 2.1, y * 2.1, z * 2.1) * 0.5 + n3(x * 4.3, y * 4.3, z * 4.3) * 0.25;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
const C = (h) => new THREE.Color(h);

function paint(geo, fn) {
  const p = geo.attributes.position, a = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { fn(c, p.getX(i), p.getY(i), p.getZ(i), i); c.toArray(a, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
}
function weld(geo) { geo.deleteAttribute('uv'); geo.deleteAttribute('normal'); return mergeVertices(geo, 1e-4); }
function displace(geo, fn) {
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v, i); p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
}
function planarUV(geo, r) {
  const p = geo.attributes.position, a = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { a[i * 2] = p.getX(i) / r / 2 + 0.5; a[i * 2 + 1] = p.getZ(i) / r / 2 + 0.5; }
  geo.setAttribute('uv', new THREE.BufferAttribute(a, 2));
}
const shade = (m) => { m.castShadow = m.receiveShadow = true; return m; };
const mat = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.5, ...o });
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ── Pains ─────────────────────────────────────────────── */
const domeR = (a) => 1.68 * Math.pow(Math.cos(a), 0.78), domeY = (a) => 0.24 + 0.86 * Math.pow(Math.sin(a), 0.94);
function bunTop(q) {
  const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.8, 0), new THREE.Vector2(1.44, 0)];
  for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI / 2; pts.push(new THREE.Vector2(1.44 + 0.24 * Math.sin(a), 0.24 * (1 - Math.cos(a)))); }
  for (let i = 0; i <= 44; i++) { const a = (i / 44) * Math.PI / 2; pts.push(new THREE.Vector2(i === 44 ? 0 : domeR(a), domeY(a))); }
  const g = weld(new THREE.LatheGeometry(pts, q ? 128 : 72));
  displace(g, (v) => { const k = 1 + 0.022 * fbm(v.x * 0.8, v.y, v.z * 0.8); v.x *= k; v.z *= k; if (v.y > 0.02) v.y *= 1 + 0.03 * n3(v.x * 0.9, 3, v.z * 0.9); });
  const mie = C('#F5DDAA'), pale = C('#E9B565'), or = C('#C9701C'), brun = C('#8A3A0C');
  paint(g, (c, x, y, z) => {
    if (y < 0.015) return c.copy(mie);
    const t = y + 0.09 * fbm(x * 1.6, y * 2, z * 1.6);
    c.copy(mie).lerp(pale, smooth(t, 0.02, 0.16)).lerp(or, smooth(t, 0.16, 0.52)).lerp(brun, smooth(t, 0.6, 1.25) * 0.8);
  });
  const m = shade(new THREE.Mesh(g, mat({ vertexColors: true, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.38 })));
  const s = new THREE.SphereGeometry(1, 12, 8);
  displace(s, (v) => { v.x *= 1 - 0.38 * v.z; });
  const count = 170, seeds = shade(new THREE.InstancedMesh(s, mat({ roughness: 0.4, clearcoat: 0.3 }), count));
  const r = rng(77), o = new THREE.Object3D(), up = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const a = Math.asin(clamp(0.42 + 0.58 * Math.pow(r(), 0.75), 0, 0.998)), th = i * 2.39996 + r() * 0.5;
    const rr = domeR(a), e = 0.01, dr = domeR(a - e) - domeR(a + e), dy = domeY(a + e) - domeY(a - e);
    up.set(Math.cos(th) * dy, dr, Math.sin(th) * dy).normalize();
    o.position.set(Math.cos(th) * rr, domeY(a), Math.sin(th) * rr).addScaledVector(up, 0.012);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up); o.rotateY(r() * 6.28);
    const k = 0.85 + r() * 0.3; o.scale.set(0.042 * k, 0.022, 0.066 * k); o.updateMatrix();
    seeds.setMatrixAt(i, o.matrix); seeds.setColorAt(i, c.set('#F6E3B4').offsetHSL(0, 0, (r() - 0.6) * 0.09));
  }
  m.add(seeds); return m;
}
function bunBottom(q) {
  const P = [[0, 0], [0.9, 0], [1.3, 0.01], [1.5, 0.07], [1.62, 0.2], [1.64, 0.33], [1.6, 0.44], [1.54, 0.485], [1.4, 0.5], [0.8, 0.5], [0, 0.5]];
  const pts = new THREE.SplineCurve(P.map((p) => new THREE.Vector2(...p))).getPoints(50); pts[0].x = pts.at(-1).x = 0;
  const g = weld(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), q ? 128 : 72));
  displace(g, (v) => { const k = 1 + 0.02 * fbm(v.x, v.y + 5, v.z); v.x *= k; v.z *= k; });
  const mie = C('#F5DDAA'), or = C('#D08632'), brun = C('#A8581E');
  paint(g, (c, x, y, z) => { const t = y + 0.05 * fbm(x * 2, y, z * 2); c.copy(brun).lerp(or, smooth(t, 0, 0.22)).lerp(mie, smooth(t, 0.34, 0.48)); });
  return shade(new THREE.Mesh(g, mat({ vertexColors: true, roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.5 })));
}

/* ── Steak : la même géométrie va de la boule au steak smashé ─ */
function pattyGeo(q) {
  const g = weld(new THREE.IcosahedronGeometry(1, q ? 64 : 36)), flat = g.clone();
  const R = 1.63, H = 0.17, L = R - H + H * Math.PI / 2, col = new Float32Array(g.attributes.position.count * 3), c = new THREE.Color();
  const croute = C('#38180C'), viande = C('#84451F'), jus = C('#5A2914');
  displace(flat, (v, i) => {
    const th = Math.atan2(v.z, v.x), ph = Math.acos(clamp(v.y, -1, 1)), sgn = v.y < 0 ? -1 : 1, d = [v.x, v.z];
    const s = (Math.min(ph, Math.PI - ph) / (Math.PI / 2)) * L; let r, y;
    if (s < R - H) { r = s; y = H; } else { const a = (s - R + H) / H; r = R - H + H * Math.sin(a); y = H * Math.cos(a); }
    const e = 1 + 0.055 * fbm(d[0] * 0 + Math.cos(th) * 1.9, 2, Math.sin(th) * 1.9) * smooth(r, 0.7, 1.5);
    const x = Math.cos(th) * r * e, z = Math.sin(th) * r * e;
    const big = fbm(x * 2.6, sgn, z * 2.6), fin = fbm(x * 8, y * 8 + 3, z * 8);
    const k = 1 + 0.03 * fin * smooth(r, 1.2, 1.6);
    v.set(x * k, sgn * y + H + (0.05 * big + 0.045 * fin) * (sgn > 0 ? 0.6 : 1), z * k);
    c.copy(jus).lerp(viande, smooth(fin + big * 0.5, -0.25, 0.75)).lerp(croute, smooth(-fin - big * 0.6 + smooth(r, 1.2, 1.7) * 0.35, 0, 0.85)); c.toArray(col, i * 3);
  });
  displace(g, (v) => { const k = 0.8 * (1 + 0.05 * fbm(v.x * 2, v.y * 2, v.z * 2) + 0.05 * fbm(v.x * 7, v.y * 7, v.z * 7)); v.multiplyScalar(k); v.y += 0.8; });
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.morphAttributes.position = [flat.attributes.position]; g.morphAttributes.normal = [flat.attributes.normal];
  return g;
}

/* ── Fromage : à plat, puis fondu sur les bords ─ */
function cheeseGeo(q) {
  const n = q ? 60 : 36, g = weld(new THREE.BoxGeometry(2, 0.055, 2, n, 1, n)), melt = g.clone();
  const S = 1.67, rond = (v) => { const k = 1 - 0.13 * v.x * v.x * v.z * v.z; v.x *= S * k; v.z *= S * k; };
  displace(melt, (v) => {
    rond(v); const r = Math.hypot(v.x, v.z), th = Math.atan2(v.z, v.x), r0 = 1.57, B = 0.19, d = r - r0;
    if (d > 0) {
      const a = Math.min(d / B, 1.42), rest = Math.max(0, d - 1.42 * B) * (1 + 0.45 * n3(Math.cos(th) * 3, 1, Math.sin(th) * 3));
      const nr = r0 + (B + v.y) * Math.sin(a) + rest * 0.15, ny = v.y * Math.cos(a) - B * (1 - Math.cos(a)) - rest;
      v.set(Math.cos(th) * nr, ny, Math.sin(th) * nr);
    }
    v.y += 0.075 + 0.02 * n3(v.x * 1.6, 0, v.z * 1.6);
  });
  displace(g, (v) => { rond(v); v.y += 0.03; });
  g.morphAttributes.position = [melt.attributes.position]; g.morphAttributes.normal = [melt.attributes.normal];
  return g;
}

/* ── Garnitures ─ */
function lettuce(q) {
  const grp = new THREE.Group(), material = mat({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.42, clearcoat: 0.25 });
  const coeur = C('#C9DC74'), vert = C('#5C9E20'), fonce = C('#2C6A12');
  for (let k = 0; k < 2; k++) {
    const g = weld(new THREE.RingGeometry(0.02, 1, q ? 260 : 150, q ? 26 : 16)); g.rotateX(-Math.PI / 2);
    displace(g, (v) => {
      const r = Math.hypot(v.x, v.z), th = Math.atan2(v.z, v.x), cx = Math.cos(th), sz = Math.sin(th);
      const R = 1.92 * r * (1 + 0.07 * fbm(cx * 2.2 + k * 9, 0, sz * 2.2) * r), w = smooth(r, 0.5, 1);
      const f = n3(cx * 1.6, k * 7, sz * 1.6) * 5;
      const y = w * (0.115 * Math.sin(th * 13 + f + k * 2) + 0.05 * Math.sin(th * 31 + f * 2) + 0.03 * n3(cx * 14, r * 6, sz * 14)) - w * w * 0.09 + 0.02 * fbm(v.x * 5, k, v.z * 5);
      v.set(cx * R, y + 0.1 + k * 0.045, sz * R);
    });
    paint(g, (c, x, y, z) => { const r = Math.hypot(x, z) / 1.92 + 0.12 * fbm(x * 4, 0, z * 4); c.copy(coeur).lerp(vert, smooth(r, 0.45, 0.85)).lerp(fonce, smooth(r, 0.88, 1.08) * 0.65); });
    const m = shade(new THREE.Mesh(g, material)); m.rotation.y = k * 1.1; grp.add(m);
  }
  return grp;
}
const slab = (r, h, seg) => { const b = Math.min(0.035, h / 2.5); return new THREE.LatheGeometry([[0, 0], [r * 0.6, 0], [r - b, 0], [r - b * 0.3, b * 0.3], [r, b], [r, h - b], [r - b * 0.3, h - b * 0.3], [r - b, h], [r * 0.6, h], [0, h]].map((p) => new THREE.Vector2(...p)), seg); };
function tomato() {
  const grp = new THREE.Group(), r = rng(5);
  const map = canvasTex(512, 512, (x, w) => {
    x.fillStyle = '#C4200F'; x.fillRect(0, 0, w, w); x.translate(256, 256);
    x.fillStyle = '#E2452B'; x.beginPath(); x.arc(0, 0, 236, 0, 7); x.fill();
    for (let i = 0; i < 6; i++) {
      x.save(); x.rotate((i / 6) * 6.283 + 0.2);
      const gr = x.createRadialGradient(0, -135, 10, 0, -135, 85); gr.addColorStop(0, '#D9581F'); gr.addColorStop(1, '#A81B0B'); x.fillStyle = gr;
      x.beginPath(); x.moveTo(0, -48); x.bezierCurveTo(-100, -110, -92, -208, -30, -210); x.bezierCurveTo(-10, -214, 10, -214, 30, -210); x.bezierCurveTo(92, -208, 100, -110, 0, -48); x.fill();
      for (let s = 0; s < 9; s++) { x.fillStyle = '#F3CE7C'; x.beginPath(); x.ellipse((r() - 0.5) * 92, -110 - r() * 82, 6, 10, r() * 3, 0, 7); x.fill(); }
      x.restore();
    }
    x.fillStyle = '#F0825C'; x.beginPath(); x.arc(0, 0, 32, 0, 7); x.fill();
  });
  const g = slab(0.92, 0.13, 64); planarUV(g, 0.94); const m = mat({ map, roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.15 });
  for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.5, t = shade(new THREE.Mesh(g, m)); t.position.set(Math.cos(a) * 0.76, 0.02 + (i % 2) * 0.035, Math.sin(a) * 0.76); t.rotation.set(0.03 * (i - 1), i * 2, 0.03); grp.add(t); }
  return grp;
}
function onion(q) {
  const grp = new THREE.Group(), r = rng(12), m = mat({ vertexColors: true, roughness: 0.25, clearcoat: 0.6 }), blanc = C('#F4E6EE'), violet = C('#8E2A66');
  for (let i = 0; i < 9; i++) {
    const R = 0.36 + r() * 0.42, g = weld(new THREE.TorusGeometry(R, 0.055, 10, q ? 60 : 36)); g.rotateX(Math.PI / 2);
    displace(g, (v) => { v.y *= 1.1; const k = 1 + 0.09 * n3(v.x * 1.5, i * 3, v.z * 1.5); v.x *= k; v.z *= k; v.y += 0.03 * n3(v.x * 2, i, v.z * 2); });
    paint(g, (c, x, y, z) => c.copy(blanc).lerp(violet, smooth(Math.hypot(x, z) - R, 0.0, 0.05)));
    const o = shade(new THREE.Mesh(g, m)), a = i * 2.4, d = i < 6 ? 0.92 : 0.35; o.position.set(Math.cos(a) * d, 0.065 + (i % 3) * 0.035, Math.sin(a) * d); o.rotation.set((r() - 0.5) * 0.15, 0, (r() - 0.5) * 0.15); grp.add(o);
  }
  return grp;
}
function pickles() {
  const grp = new THREE.Group(), r = rng(9);
  const map = canvasTex(256, 256, (x, w) => {
    x.fillStyle = '#4C6B1C'; x.fillRect(0, 0, w, w); x.translate(128, 128); x.fillStyle = '#A9B94A'; x.beginPath(); x.arc(0, 0, 112, 0, 7); x.fill();
    x.fillStyle = '#C6CE72'; for (let i = 0; i < 3; i++) { x.rotate(2.094); x.beginPath(); x.ellipse(0, -48, 30, 42, 0, 0, 7); x.fill(); }
    x.fillStyle = '#EFE9B0'; for (let i = 0; i < 24; i++) { const a = i * 0.262, d = 40 + r() * 38; x.beginPath(); x.ellipse(Math.cos(a) * d, Math.sin(a) * d, 4, 8, a + 1.57, 0, 7); x.fill(); }
  });
  const g = slab(0.46, 0.09, 60); planarUV(g, 0.47);
  displace(g, (v) => { const th = Math.atan2(v.z, v.x), rr = Math.hypot(v.x, v.z), k = 1 + 0.035 * Math.sin(th * 18) * smooth(rr, 0.35, 0.46); v.x *= k; v.z *= k; v.y += 0.05 * v.x * v.x; });
  const m = mat({ map, roughness: 0.25, clearcoat: 0.6 });
  for (let i = 0; i < 8; i++) { const a = i * 0.9 + 0.3, d = i < 7 ? 1.1 : 0, p = shade(new THREE.Mesh(g, m)); p.position.set(Math.cos(a) * d, 0.02 + (i % 2) * 0.05, Math.sin(a) * d); p.rotation.set((r() - 0.5) * 0.16, r() * 6, (r() - 0.5) * 0.16); grp.add(p); }
  return grp;
}
function sauceGeo(q) {
  const pts = [[0, 0], [0.8, 0], [1.2, 0], [1.4, 0.005], [1.47, 0.035], [1.44, 0.075], [1.3, 0.09], [0.8, 0.09], [0, 0.09]].map((p) => new THREE.Vector2(...p));
  const g = weld(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(28).map((p, i, a) => new THREE.Vector2(i && i < a.length - 1 ? Math.max(0, p.x) : 0, p.y)), q ? 200 : 110));
  displace(g, (v) => {
    const r = Math.hypot(v.x, v.z), th = Math.atan2(v.z, v.x), c = Math.cos(th), s = Math.sin(th), e = smooth(r, 0.9, 1.4);
    const w = fbm(c * 2.3, 9, s * 2.3), k = 1 + 0.12 * w * e; v.x *= k; v.z *= k;
    const coule = smooth(n3(c * 3.4, 20, s * 3.4), 0.05, 0.55) * smooth(r, 1.3, 1.46); v.y -= coule * 0.27; v.x *= 1 + coule * 0.09; v.z *= 1 + coule * 0.09;
  });
  return g;
}

/* ── Matériel ─ */
function plaque() {
  const g = new THREE.Group();
  const top = shade(new THREE.Mesh(slab(2.55, 0.16, 96), mat({ color: '#23252B', metalness: 0.85, roughness: 0.38 }))); top.position.y = -0.16;
  const rim = shade(new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.06, 12, 96), mat({ color: '#8B9098', metalness: 1, roughness: 0.28 }))); rim.rotation.x = Math.PI / 2; rim.position.y = -0.03;
  g.add(top, rim); return g;
}
function press() {
  const g = new THREE.Group(), steel = mat({ color: '#C9CED6', metalness: 1, roughness: 0.22 });
  const disc = shade(new THREE.Mesh(slab(1.72, 0.13, 96), steel));
  const rod = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.8, 32), steel)); rod.position.y = 0.5;
  const hp = [[0, 0], [0.2, 0], [0.27, 0.08], [0.24, 0.35], [0.3, 0.8], [0.27, 1.1], [0.14, 1.22], [0, 1.24]].map((p) => new THREE.Vector2(...p));
  const handle = shade(new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(hp).getPoints(40).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), 48), mat({ color: '#B3261A', roughness: 0.3, clearcoat: 0.8 }))); handle.position.y = 0.88;
  g.add(disc, rod, handle); return g;
}

/* ── Drapeau : la plaque d'immatriculation piquée dans le burger ─ */
function flag() {
  const g = new THREE.Group(), cv = document.createElement('canvas'); cv.width = 1024; cv.height = 232;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const pic = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 1.7, 12), mat({ color: '#D9B27A' }))); pic.position.y = 0.2;
  const box = shade(new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.34, 0.04, 3, 0.018), mat({ color: '#FFFFFF', roughness: 0.4 }))); box.position.y = 0.92;
  const face = new THREE.PlaneGeometry(1.48, 0.335), fm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
  const f1 = new THREE.Mesh(face, fm), f2 = new THREE.Mesh(face, fm); f1.position.z = 0.0215; f2.position.z = -0.0215; f2.rotation.y = Math.PI; box.add(f1, f2);
  g.add(pic, box);
  g.userData.write = (txt) => {
    const x = cv.getContext('2d'); x.fillStyle = '#15171F'; x.fillRect(0, 0, 1024, 232); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(9, 9, 1006, 214, 20); x.fill();
    x.fillStyle = '#1C46B8'; x.fillRect(9, 24, 92, 184); x.fillRect(923, 24, 92, 184);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '800 66px "Barlow Condensed"'; x.fillText('F', 55, 190);
    x.fillStyle = '#15171F'; x.textBaseline = 'alphabetic'; x.font = '800 196px "Barlow Condensed"'; x.fillText(txt, 512, 184, 790); tex.needsUpdate = true;
  };
  return g;
}

/* ── Cornet de frites ─ */
function cornet() {
  const g = new THREE.Group(), r = rng(41), H = 2.5, R = 1.12;
  const map = canvasTex(2048, 1024, (x, w, h) => {
    x.fillStyle = '#F6F4EC'; x.fillRect(0, 0, w, h); x.fillStyle = '#1C46B8'; for (let i = 0; i < 16; i++) x.fillRect((i * w) / 16, 0, w / 32, h);
  });
  const paper = shade(new THREE.Mesh(new THREE.CylinderGeometry(R, 0.16, H, 96, 1, true), mat({ map, side: THREE.DoubleSide, roughness: 0.7 }))); paper.position.y = H / 2;
  const lip = shade(new THREE.Mesh(new THREE.TorusGeometry(R, 0.022, 8, 96), mat({ color: '#F6F4EC', roughness: 0.7 }))); lip.rotation.x = Math.PI / 2; lip.position.y = H;
  const count = 74, geo = weld(new RoundedBoxGeometry(0.19, 1.9, 0.19, 3, 0.035));
  displace(geo, (v) => { v.x += 0.03 * v.y * v.y + 0.012 * n3(v.x * 9, v.y * 5, v.z * 9); v.z += 0.012 * n3(v.y * 5, v.x * 9, v.z * 9); });
  paint(geo, (c, x, y, z) => c.set('#FFFFFF').lerp(C('#D98A3A'), smooth(Math.abs(y), 0.78, 0.96) * 0.7 + 0.18 * smooth(n3(x * 4, y * 3, z * 4), 0, 0.5)));
  const fries = shade(new THREE.InstancedMesh(geo, mat({ vertexColors: true, roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.4 }), count));
  const data = [], col = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const d = Math.sqrt((i + 0.5) / count), a = i * 2.39996, o = new THREE.Object3D();
    o.rotation.order = 'YXZ'; o.rotation.y = -a + (r() - 0.5) * 0.4; o.rotation.z = -d * 0.42 + (r() - 0.5) * 0.12; o.rotation.x = (r() - 0.5) * 0.14;
    o.position.set(Math.cos(a) * d * 0.8, H + 0.32 - d * d * 0.42 + (r() - 0.5) * 0.42, Math.sin(a) * d * 0.8);
    data.push({ o, y: o.position.y, delay: r() * 0.55 + (1 - d) * 0.25, spin: (r() - 0.5) * 3, rz: o.rotation.z });
    fries.setColorAt(i, col.set('#F6BE48').offsetHSL((r() - 0.5) * 0.02, 0, (r() - 0.5) * 0.1));
  }
  const steel = mat({ color: '#C9CED6', metalness: 1, roughness: 0.25 }); // support en fil d'acier
  const ring = (R2, y) => { const m = shade(new THREE.Mesh(new THREE.TorusGeometry(R2, 0.035, 10, 64), steel)); m.rotation.x = Math.PI / 2; m.position.y = y; g.add(m); };
  ring(0.76, 1.42); ring(0.86, 0.035);
  for (let i = 0; i < 3; i++) { const m = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.39, 10), steel)), a = i * 2.094 + 0.5; m.position.set(Math.cos(a) * 0.81, 0.73, Math.sin(a) * 0.81); m.rotation.set(-Math.sin(a) * 0.072, 0, Math.cos(a) * 0.072); g.add(m); }
  fries.frustumCulled = false; g.add(paper, lip, fries);
  g.userData.fill = (t) => { // t : 0 = vide, 1.3 = plein
    data.forEach((f, i) => { const k = clamp((t - f.delay) / 0.45), e = 1 - (1 - k) ** 2; f.o.position.y = f.y + (1 - e) * 6; f.o.rotation.z = f.rz + (1 - e) * f.spin; f.o.updateMatrix(); fries.setMatrixAt(i, f.o.matrix); });
    fries.instanceMatrix.needsUpdate = true;
  };
  g.userData.fill(2); return g;
}

export const H = { bunB: 0.5, lettuce: 0.17, tomato: 0.16, patty: 0.38, cheese: 0.05, onion: 0.13, pickles: 0.12, sauce: 0.08, bunT: 1.1 };
export function makeKitchen(q) {
  const pg = pattyGeo(q), cg = cheeseGeo(q);
  const M = { patty: mat({ vertexColors: true, roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.35 }), cheese: mat({ color: '#F7A313', roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.25 }), sauce: mat({ color: '#E8743A', roughness: 0.2, clearcoat: 0.8 }) };
  const morph = (geo, m) => { const x = shade(new THREE.Mesh(geo, m)); x.morphTargetInfluences[0] = 1; x.frustumCulled = false; return x; };
  return { M, patty: () => morph(pg, M.patty), cheese: () => morph(cg, M.cheese), bunT: bunTop(q), bunB: bunBottom(q), lettuce: lettuce(q), tomato: tomato(), onion: onion(q), pickles: pickles(), sauce: shade(new THREE.Mesh(sauceGeo(q), M.sauce)), plaque: plaque(), press: press(), flag: flag(), cornet: cornet() };
}
