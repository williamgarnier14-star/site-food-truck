import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeKitchen, H, clamp, smooth, canvasTex, rng } from './food.js';

const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => smooth(t, a, b);
const fall = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k; };
const land = (t, a, b) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;
const ORDER = ['bunB', 'lettuce', 'tomato', 'patty', 'cheese', 'onion', 'pickles', 'sauce', 'bunT'];
const FROMAGES = { C: '#F7A313', B: '#E4E3D2' }, SAUCES = { M: '#E8743A', B: '#4A1A0E', P: '#C81E10' };

export function createScene({ reduce, petit }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.5;
  const cam = new THREE.PerspectiveCamera(28, 1, 1, 60); cam.position.set(0, 3.1, 14); cam.lookAt(0, 0, 0);
  const D = cam.position.length(), HW = 2 * D * Math.tan((14 * Math.PI) / 180);
  const key = new THREE.DirectionalLight('#FFF1DC', 3.1); key.position.set(-4.5, 9, 6.5); key.castShadow = true;
  key.shadow.mapSize.set(petit ? 1024 : 2048, petit ? 1024 : 2048); key.shadow.radius = 5; key.shadow.normalBias = 0.03; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 26 });
  const rim = new THREE.DirectionalLight('#DCE9FF', 1.6); rim.position.set(5, 3, -6);
  scene.add(key, rim);

  const K = makeKitchen(!petit), root = new THREE.Group(), spin = new THREE.Group(); root.add(spin); scene.add(root);
  const patties = [K.patty(), K.patty(), K.patty()], cheeses = [K.cheese(), K.cheese(), K.cheese()];
  cheeses.forEach((c, i) => (c.rotation.y = 0.5 + i * 0.6));
  const L = { ...K, patty: patties[0], cheese: cheeses[0] };
  spin.add(...patties, ...cheeses, K.bunB, K.lettuce, K.tomato, K.onion, K.pickles, K.sauce, K.bunT, K.flag);
  scene.add(K.plaque, K.press, K.cornet);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.24, color: '#0B1030' })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  // Vapeur
  const puff = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const r = rng(3), steam = Array.from({ length: 16 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { a: r() * 6.28, d: 1 + r() * 0.9, v: 0.7 + r() * 0.8, o: r() * 0.25 }; scene.add(s); return s; });

  const S = { mode: 'story', t: 0, intro: 0, w: 1, h: 1, viande: 'BF', fromage: 'C', sauce: 'M', nb: 1, g: 15, rot: 0, rotV: 0, tilt: [0, 0], tiltT: [0, 0], sq: 0, sqV: 0 };
  let WW = HW, portrait = false, stackT = {}, stackP = {}, box = null, dirty = true, bScale = 1, plateTxt = '';

  function restY(explode, gap) {
    let y = 0; const o = {}; ORDER.forEach((k, i) => { o[k] = y + i * gap * explode; y += H[k]; }); return o;
  }
  const REST = restY(0, 0), TOTAL = ORDER.reduce((a, k) => a + H[k], 0);

  function story() {
    const t = S.t, hero = t < 1.2, m = portrait;
    patties.forEach((p, i) => (p.visible = i === 0)); cheeses.forEach((c, i) => (c.visible = i === 0));
    ORDER.forEach((k) => { L[k].visible = true; L[k].scale.setScalar(1); });
    K.plaque.visible = K.press.visible = !hero && t < 3.2; K.cornet.visible = t > 4.8;
    K.flag.visible = true; ground.visible = true;
    patties[0].morphTargetInfluences[0] = 1; cheeses[0].morphTargetInfluences[0] = 1;
    let raw = 0;
    steam.forEach((s) => (s.material.opacity = 0));

    if (hero) {
      const s = m ? Math.min(0.95, WW / 4.35) : Math.min(1.22, WW / 5), base = m ? -HW * 0.34 : -HW * 0.42;
      root.scale.setScalar(s); root.position.set(0, base + seg(t, 0.35, 1.15) * HW * 1.35, 0); spin.rotation.set(0, 0.25 + t * 1.3, 0);
      ORDER.forEach((k, i) => { const a = i * 0.075, p = reduce ? 1 : clamp((S.intro - a) / 0.42), e = p * p; L[k].position.y = REST[k] + (1 - e) * 7 + t * i * 0.12; L[k].visible = p > 0; });
      ground.position.y = root.position.y; ground.material.opacity = 0.24;
    } else {
      // S2 : la boule, la presse, le fromage
      const s2 = m ? Math.min(0.9, WW / 5.4) : Math.min(0.92, WW / 10.5), sol = m ? 0.55 : -0.75, enter = 1 - seg(t, 0.8, 1.25), out = seg(t, 2.6, 3.15);
      const yPlaque = sol - out * HW * 0.95;
      K.plaque.position.set(0, yPlaque, 0); K.plaque.scale.setScalar(s2);
      const mor = fall(t, 1.62, 1.74), press = 1 - seg(t, 1.36, 1.62) + seg(t, 1.9, 2.2);
      K.press.position.set(0, yPlaque + (lerp(1.62, 0.4, mor) + press * 6) * s2, 0); K.press.scale.setScalar(s2); K.press.visible = press < 0.999 && t < 2.3;
      patties[0].morphTargetInfluences[0] = mor; raw = 1 - seg(t, 1.66, 2.0);
      // S3 : vue éclatée puis assemblage
      const s3 = m ? Math.min(0.54, WW / 6.8) : 0.74, gap = m ? 0.9 : 0.43, go = seg(t, 2.6, 3.2), sc = seg(t, 4.85, 5.5);
      const s4 = m ? Math.min(0.56, WW / 7) : 0.72, sMid = lerp(s2, s3, go);
      root.scale.setScalar(lerp(sMid, s4, sc));
      const ex = restY(1, gap), top = TOTAL + gap * 8;
      const y3 = m ? -HW * 0.05 : -HW * 0.045, collapsedBase = y3 - (TOTAL * s3) / 2;
      const pattyCook = sol + (1 - fall(t, 1.2, 1.42)) * 6;
      root.position.x = lerp(0, m ? -WW * 0.21 : -WW * 0.17, sc);
      const base4 = m ? -HW * 0.36 : -HW * 0.41;
      root.position.y = lerp(collapsedBase, base4, sc); root.position.z = sc * (m ? 1 : 0.6);
      spin.rotation.set(0, (t - 1.2) * 0.5 + seg(t, 4.3, 5.2) * 1.2, 0);
      ORDER.forEach((k, i) => {
        const coll = 1 - fall(t, 4.35 + i * 0.03, 4.7 + i * 0.03);
        const yEx = (ex[k] - top / 2) + TOTAL / 2; let y = lerp(REST[k], yEx, coll);
        if (k === 'patty') y = lerp((pattyCook - collapsedBase) / sMid, y, go);
        else if (k === 'cheese') { y = lerp((sol - collapsedBase) / sMid + 0.37, y, go) + (1 - fall(t, 2.12, 2.36)) * 6; cheeses[0].morphTargetInfluences[0] = seg(t, 2.3, 2.58); }
        else { const st = 2.85 + (i < 3 ? 2 - i : i - 5) * 0.12; y += (1 - land(t, st, st + 0.5)) * (i < 3 ? -8 : 8); }
        L[k].position.y = y;
      });
      // vapeur de cuisson
      steam.forEach((s) => { const u = s.userData, k = clamp((t - 1.66 - u.o) / 0.75); s.material.opacity = Math.sin(k * Math.PI) * 0.6; s.position.set(Math.cos(u.a) * u.d * 1.5 * s2, yPlaque + 0.1 + k * u.v * 2.4, Math.sin(u.a) * u.d * 0.9); s.scale.setScalar((0.5 + k * 1.5) * s2); });
      ground.material.opacity = 0.26 * sc; ground.visible = sc > 0.01; ground.position.y = base4;
      // S4 : le cornet se remplit
      const cs = m ? Math.min(0.8, WW / 5.3) : 1.12, up = seg(t, 4.95, 5.5);
      K.cornet.scale.setScalar(cs); K.cornet.position.set(m ? WW * 0.17 : WW * 0.13, base4 - (1 - up) * HW * 1.1, m ? -1.2 : -0.9); K.cornet.rotation.set(0, t * 0.3, m ? -0.06 : -0.1);
      K.cornet.userData.fill((t - 5.2) * 1.8);
    }
    K.flag.position.set(0.1, L.bunT.position.y + 1.0, 0); K.flag.visible = L.bunT.visible;
    K.flag.rotation.y = -spin.rotation.y + 0.18 + (hero ? 0 : seg(t, 4.8, 5.4) * 0.15);
    teinte(raw);
  }

  function teinte(raw) {
    const c = S.viande === 'VG' ? [1.25, 1.75, 0.95] : [1, 1, 1];
    K.M.patty.color.setRGB(lerp(c[0], S.viande === 'VG' ? 1.9 : 4.4, raw), lerp(c[1], S.viande === 'VG' ? 2.8 : 2.1, raw), lerp(c[2], S.viande === 'VG' ? 1.6 : 3.0, raw));
    K.M.cheese.color.set(FROMAGES[S.fromage] || FROMAGES.C); K.M.sauce.color.set(SAUCES[S.sauce] || SAUCES.M);
  }

  function targets() {
    let y = 0; const o = {}, put = (n, h, on = true) => { o[n] = { y, on }; if (on) y += h; };
    put('bunB', H.bunB); put('lettuce', H.lettuce, !!(S.g & 1)); put('tomato', H.tomato, !!(S.g & 2));
    for (let i = 0; i < 3; i++) { put('p' + i, H.patty, i < S.nb); put('c' + i, H.cheese, i < S.nb && S.fromage !== 'S'); }
    put('onion', H.onion, !!(S.g & 4)); put('pickles', H.pickles, !!(S.g & 8)); put('sauce', H.sauce, S.sauce !== 'S'); put('bunT', H.bunT);
    o.total = y; stackT = o;
  }
  const mesh = (k) => (k[0] === 'p' && k.length === 2 ? patties[+k[1]] : k[0] === 'c' && k.length === 2 ? cheeses[+k[1]] : L[k]);

  function builder(dt) {
    K.plaque.visible = K.press.visible = K.cornet.visible = false; steam.forEach((s) => (s.material.opacity = 0)); let moving = false;
    for (const k in stackT) {
      if (k === 'total') continue; const T = stackT[k], m = mesh(k), P = (stackP[k] ??= { y: T.y, v: 0, s: T.on ? 1 : 0 });
      if (P.s < 0.01 && T.on) { P.y = T.y + 2.6; P.v = 0; }
      if (reduce) { P.y = T.y; P.v = 0; P.s = +T.on; } else { P.v += ((T.y - P.y) * 170 - P.v * 17) * dt; P.y += P.v * dt; P.s += (+T.on - P.s) * Math.min(1, dt * 14); if (Math.abs(+T.on - P.s) < 0.005) P.s = +T.on; }
      if (Math.abs(P.v) > 0.01 || Math.abs(T.y - P.y) > 0.002 || P.s !== +T.on) moving = true;
      m.visible = P.s > 0.01; m.scale.setScalar(Math.max(P.s, 0.001)); m.position.y = P.y; if (m.morphTargetInfluences) m.morphTargetInfluences[0] = 1;
    }
    const top = stackT.total + 1.15, want = Math.min((HW * 0.78) / top, WW / 4.3, 1.45), d = want - bScale; bScale += reduce ? d : d * Math.min(1, dt * 8); if (Math.abs(d) > 0.002) moving = true;
    root.scale.setScalar(bScale); root.position.set(0, (-top * bScale) / 2 + 0.28, 0); spin.rotation.set(0, S.rot, 0);
    ground.visible = true; ground.material.opacity = 0.24; ground.position.y = root.position.y;
    K.flag.visible = true; K.flag.position.set(0.1, L.bunT.position.y + 1.0, 0); K.flag.rotation.y = -S.rot + 0.12 + Math.sin(S.rot) * 0.25; teinte(0); return moving;
  }

  const v = new THREE.Vector3();
  const api = {
    S, canvas: renderer.domElement,
    invalidate() { dirty = true; },
    attach(el, mode) { if (renderer.domElement.parentNode !== el) el.append(renderer.domElement); box = el; S.mode = mode; api.resize(); },
    resize() {
      if (!box) return; S.w = box.clientWidth || 1; S.h = box.clientHeight || 1;
      renderer.setPixelRatio(Math.min(devicePixelRatio, petit ? 1.75 : 2)); renderer.setSize(S.w, S.h, false); cam.aspect = S.w / S.h; cam.updateProjectionMatrix();
      WW = HW * cam.aspect; portrait = matchMedia('(max-width:900px),(max-aspect-ratio:6/5)').matches; dirty = true;
    },
    recette(o, txt) { Object.assign(S, o); targets(); if (txt !== plateTxt) { plateTxt = txt; K.flag.userData.write(txt); } dirty = true; },
    repaintPlate() { K.flag.userData.write(plateTxt); dirty = true; },
    squash() { if (!reduce) S.sqV = -9; dirty = true; },
    frame(dt) {
      dt = Math.min(dt, 0.033); let moving = false;
      if (S.mode === 'story' && S.intro < 1.2) { S.intro += dt * 0.85; moving = true; }
      if (S.sq || S.sqV) { S.sqV += (-S.sq * 260 - S.sqV * 11) * dt; S.sq = Math.max(-0.42, S.sq + S.sqV * dt); if (Math.abs(S.sq) + Math.abs(S.sqV) < 0.01) S.sq = S.sqV = 0; moving = true; }
      for (const i of [0, 1]) { const d = S.tiltT[i] - S.tilt[i]; if (Math.abs(d) > 0.001) { S.tilt[i] += d * Math.min(1, dt * 6); moving = true; } }
      if (Math.abs(S.rotV) > 0.01) { S.rot += S.rotV * dt; S.rotV *= Math.exp(-3 * dt); moving = true; }
      if (!moving && !dirty) return false; dirty = false;
      if (S.mode === 'story') story(); else if (builder(dt)) dirty = true;
      const k = S.sq; root.scale.set(root.scale.x * (1 - k * 0.4), root.scale.y * (1 + k), root.scale.z * (1 - k * 0.4));
      root.rotation.set(S.tilt[1] * 0.1, S.tilt[0] * 0.35, 0); renderer.render(scene, cam); return true;
    },
    // position à l'écran du bord d'un ingrédient (pour les étiquettes)
    anchor(k, side) { L[k].getWorldPosition(v); const s = root.scale.x; v.x += side * (k === "onion" ? 1.12 : 1.32) * s; v.y += H[k] * 0.55 * s; v.z += 0.75 * s; v.project(cam); return [(v.x * 0.5 + 0.5) * S.w, (-v.y * 0.5 + 0.5) * S.h]; },
    hit(x, y) { root.getWorldPosition(v); v.y += 1.3 * root.scale.y; v.project(cam); const R = (1.75 * root.scale.x / HW) * S.h; return Math.hypot(x - (v.x * 0.5 + 0.5) * S.w, y - (-v.y * 0.5 + 0.5) * S.h) < R; },
  };
  targets(); return api;
}
