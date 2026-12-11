'use strict';
if (!window.THREE || !THREE.OrbitControls) throw new Error('Three.js бор нашуд');
/* ===================== Асосҳо: рендерер, ҳуҷра, миз, идоракунӣ ===================== */
const V3 = THREE.Vector3;
const TY = 0.9;                       // баландии рӯи миз (м)
const TABLE = { w: 2.6, d: 1.3 };
const ROOM = { x: 5, z: 4.5, h: 4.2 }; // x: ±5, z: ±4.5
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2, DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const fmt = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '—').replace('.', ',').replace(/^-/, '−');
const $ = (s, r = document) => r.querySelector(s);
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const C = hex => new THREE.Color(hex).convertSRGBToLinear();

/* ---------- Рендерер ---------- */
const host = $('#scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('#no3d').style.display = 'grid'; $('#loading').remove();
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = C(0x2b2f35);
const camera = new THREE.PerspectiveCamera(48, 1, 0.02, 60);
camera.position.set(0, 2.5, 3.9);

/* ---------- Текстураҳо бо Canvas ---------- */
const texRedraw = [];  // пас аз боршавии ҳуруф аз нав кашида мешаванд
function canvasTex(w, h, draw, opts = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  if (opts.repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(opts.repeat[0], opts.repeat[1]); }
  const redraw = () => { ctx.clearRect(0, 0, w, h); draw(ctx, w, h); tex.needsUpdate = true; };
  redraw();
  if (opts.text) texRedraw.push(redraw);
  tex.redraw = redraw; tex.ctx = ctx; tex.canvas = cv;
  return tex;
}
function rnd(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function woodTex(base = '#8b5a34', dark = '#5e3a1f', rep = [1, 1], seed = 7) {
  return canvasTex(512, 512, (g, w, h) => {
    const r = rnd(seed);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const y0 = r() * h, amp = 4 + r() * 10, f = 0.004 + r() * 0.012, ph = r() * 9;
      g.strokeStyle = dark; g.globalAlpha = 0.08 + r() * 0.22; g.lineWidth = 0.6 + r() * 2.4;
      g.beginPath();
      for (let x = 0; x <= w; x += 8) { const y = y0 + Math.sin(x * f + ph) * amp + Math.sin(x * 0.05 + ph) * 1.2; x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 1;
    const im = g.getImageData(0, 0, w, h), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    g.putImageData(im, 0, 0);
  }, { repeat: rep });
}
function glowTex(inner = 'rgba(255,240,200,1)', mid = 'rgba(255,190,90,.35)') {
  return canvasTex(128, 128, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, inner); gr.addColorStop(0.25, mid); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
}
const GLOW = glowTex();

/* ---------- Маводҳо ---------- */
const std = (hex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: C(hex), roughness: 0.6, metalness: 0 }, o));
const MAT = {
  steel: std(0xc9ced4, { metalness: 1, roughness: 0.18 }),
  steelDark: std(0x6d747c, { metalness: 0.9, roughness: 0.35 }),
  brass: std(0xd4a64a, { metalness: 1, roughness: 0.25 }),
  copper: std(0xc8743c, { metalness: 1, roughness: 0.28 }),
  iron: std(0x3b3d40, { metalness: 0.7, roughness: 0.55 }),          // чӯян
  alu: std(0xd9dde2, { metalness: 0.9, roughness: 0.32 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.16, envMapIntensity: 3.2, depthWrite: false, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: 0.03 }),
  glassThick: new THREE.MeshPhysicalMaterial({ color: C(0xe8f4f4), metalness: 0, roughness: 0.03, transparent: true, opacity: 0.32, envMapIntensity: 3, depthWrite: false, clearcoat: 1 }),
  blackPlastic: std(0x1b1d20, { roughness: 0.45 }),
  redPlastic: std(0xc0262d, { roughness: 0.4 }),
  bluePlastic: std(0x1f5fbf, { roughness: 0.4 }),
  whitePlastic: std(0xf2f2ef, { roughness: 0.45 }),
  rubber: std(0x262626, { roughness: 0.9 }),
  wood: std(0xffffff, { map: woodTex('#8d5b33', '#5b391e', [1, 1], 3), roughness: 0.55 }),
  woodLight: std(0xffffff, { map: woodTex('#c49a68', '#8a6239', [1, 1], 11), roughness: 0.6 }),
  ceramic: std(0xf3efe7, { roughness: 0.3 }),
  paper: std(0xfbfaf6, { roughness: 0.9 }),
};
function liquidMat(hex, op = 0.7) { return std(hex, { transparent: true, opacity: op, roughness: 0.08, envMapIntensity: 1.5, depthWrite: false }); }

/* ---------- Геометрияҳои ёрирасон ---------- */
function roundedBoxGeo(w, h, d, r, seg = 6) {
  const bev = Math.min(r * 0.5, h * 0.3, 0.02);
  const W = w - 2 * bev, D = d - 2 * bev, R = Math.max(0.001, Math.min(r, W / 2, D / 2));
  const s = new THREE.Shape(), x = -W / 2, y = -D / 2;
  s.moveTo(x + R, y); s.lineTo(x + W - R, y); s.quadraticCurveTo(x + W, y, x + W, y + R);
  s.lineTo(x + W, y + D - R); s.quadraticCurveTo(x + W, y + D, x + W - R, y + D);
  s.lineTo(x + R, y + D); s.quadraticCurveTo(x, y + D, x, y + D - R);
  s.lineTo(x, y + R); s.quadraticCurveTo(x, y, x + R, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: seg });
  g.rotateX(-Math.PI / 2); g.translate(0, -(h - 2 * bev) / 2, 0);
  return g;
}
function lathe(pts, seg = 40) { return new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); }
function mesh(geo, mat, x = 0, y = 0, z = 0, parent, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
const box = (w, h, d, mat, x, y, z, p) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p);
const cyl = (rt, rb, h, mat, x, y, z, p, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, p);
const sph = (r, mat, x, y, z, p, seg = 24) => mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat, x, y, z, p);
function tubeBetween(a, b, r, mat, p) {
  const d = new V3().subVectors(b, a), len = d.length();
  const m = cyl(r, r, len, mat, 0, 0, 0, p, 10);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
  return m;
}
function sprite(tex, size, color = 0xffffff, p) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  s.scale.set(size, size, 1); if (p) p.add(s); return s;
}
function label3d(text, opt = {}) {           // тахтачаи матнӣ (plane)
  const w = opt.w || 256, h = opt.h || 64;
  const tex = canvasTex(w, h, (g) => {
    if (opt.bg) { g.fillStyle = opt.bg; g.fillRect(0, 0, w, h); }
    g.fillStyle = opt.color || '#111'; g.font = `${opt.weight || 700} ${opt.size || 34}px "Noto Sans",sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 2);
  }, { text: true });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(opt.sw || 0.1, (opt.sw || 0.1) * h / w), new THREE.MeshStandardMaterial({ map: tex, transparent: !opt.bg, roughness: 0.7 }));
  return m;
}

/* ---------- Муҳит (PMREM): ҳуҷраи хурд бо панелҳои равшан ва тиреза ---------- */
const pmrem = new THREE.PMREMGenerator(renderer);
function makeEnv(night) {
  const es = new THREE.Scene();
  const roomM = new THREE.MeshBasicMaterial({ color: night ? 0x15181d : 0x8d9096, side: THREE.BackSide });
  es.add(new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 9), roomM));
  const panel = (w, h, x, y, z, ry, rx, c) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); es.add(m);
  };
  const L = night ? new THREE.Color(5, 4.6, 4) : new THREE.Color(7, 7, 7);
  panel(1.4, 0.6, -2, 2.05, -1.5, 0, Math.PI / 2, L); panel(1.4, 0.6, 2, 2.05, -1.5, 0, Math.PI / 2, L);
  panel(1.4, 0.6, -2, 2.05, 1.5, 0, Math.PI / 2, L); panel(1.4, 0.6, 2, 2.05, 1.5, 0, Math.PI / 2, L);
  panel(2.2, 1.6, -4.95, 0.1, 0.3, Math.PI / 2, 0, night ? new THREE.Color(0.08, 0.12, 0.3) : new THREE.Color(9, 10, 12)); // тиреза
  const env = pmrem.fromScene(es, 0.04).texture;
  return env;
}
const ENV = { day: makeEnv(false), night: makeEnv(true) };
scene.environment = ENV.day;

/* ---------- Нур ---------- */
const hemi = new THREE.HemisphereLight(C(0xffffff), C(0x7d7568), 0.45); scene.add(hemi);
const sun = new THREE.DirectionalLight(C(0xfff1dc), 2.1);
sun.position.set(-7, 6.5, 2.5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4.5, bottom: -3, near: 1, far: 20 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight(C(0xdfe8ff), 0.45); fill.position.set(2, 4, 6); scene.add(fill);
const nightLamp = new THREE.SpotLight(C(0xffe6c4), 0, 9, 0.75, 0.6, 1.2);
nightLamp.position.set(0, 4.1, 0.4); nightLamp.target.position.set(0, TY, 0); nightLamp.castShadow = true;
nightLamp.shadow.mapSize.set(1024, 1024); nightLamp.shadow.bias = -0.0005;
scene.add(nightLamp, nightLamp.target);

/* ===================== Ҳуҷра ===================== */
const room = new THREE.Group(); scene.add(room);
const themeMats = {};
(function buildRoom() {
  // Фарши кошинкорӣ
  const floorTex = canvasTex(512, 512, (g, w) => {
    const r = rnd(5), n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = 214 + Math.floor((r() - 0.5) * 14);
      g.fillStyle = `rgb(${v},${v - 3},${v - 9})`; g.fillRect(i * s, j * s, s, s);
      for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(120,110,100,${r() * 0.08})`; g.fillRect(i * s + r() * s, j * s + r() * s, 2 + r() * 5, 1 + r() * 3); }
    }
    g.strokeStyle = '#a9a39a'; g.lineWidth = 4;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, w); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  }, { repeat: [5, 4.5] });
  const floor = mesh(new THREE.PlaneGeometry(ROOM.x * 2, ROOM.z * 2), std(0xffffff, { map: floorTex, roughness: 0.32, envMapIntensity: 0.9 }), 0, 0, 0, room, false);
  floor.rotation.x = -Math.PI / 2;
  themeMats.floor = floor.material;

  // Шифт бо панелҳои равшанидиҳанда
  const ceil = mesh(new THREE.PlaneGeometry(ROOM.x * 2, ROOM.z * 2), std(0xf2f2f0, { roughness: 0.95 }), 0, ROOM.h, 0, room, false);
  ceil.rotation.x = Math.PI / 2;
  themeMats.ceil = ceil.material;
  themeMats.lamps = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.6, 1.55), toneMapped: false });
  [[-2, -1.5], [2, -1.5], [-2, 1.5], [2, 1.5]].forEach(([x, z]) => {
    box(1.44, 0.04, 0.64, MAT.alu, x, ROOM.h - 0.02, z, room).castShadow = false;
    const p = mesh(new THREE.PlaneGeometry(1.36, 0.56), themeMats.lamps, x, ROOM.h - 0.045, z, room, false); p.rotation.x = Math.PI / 2;
  });

  // Деворҳо: боло хокистарӣ, поён хокистарии торик, хати сафед
  themeMats.wall = std(0xc4c8cc, { roughness: 0.92 });
  themeMats.wainscot = std(0x4a4f56, { roughness: 0.7 });
  const lineM = std(0xf4f4f2, { roughness: 0.4 });
  const walls = [
    { len: ROOM.x * 2, pos: [0, 0, -ROOM.z], ry: 0 },
    { len: ROOM.x * 2, pos: [0, 0, ROOM.z], ry: Math.PI },
    { len: ROOM.z * 2, pos: [-ROOM.x, 0, 0], ry: Math.PI / 2 },
    { len: ROOM.z * 2, pos: [ROOM.x, 0, 0], ry: -Math.PI / 2 },
  ];
  walls.forEach(w => {
    const g = new THREE.Group(); g.position.set(...w.pos); g.rotation.y = w.ry; room.add(g);
    const up = mesh(new THREE.PlaneGeometry(w.len, ROOM.h - 1.05), themeMats.wall, 0, 1.05 + (ROOM.h - 1.05) / 2, 0, g, false);
    const lo = mesh(new THREE.PlaneGeometry(w.len, 1.05), themeMats.wainscot, 0, 0.525, 0, g, false);
    box(w.len, 0.035, 0.02, lineM, 0, 1.05, 0.01, g).castShadow = false;
    box(w.len, 0.1, 0.015, themeMats.wainscot, 0, 0.05, 0.008, g).castShadow = false;
    up.receiveShadow = lo.receiveShadow = true;
  });

  // Тиреза (девори чап)
  const win = new THREE.Group(); win.position.set(-ROOM.x + 0.01, 2.05, 0.3); win.rotation.y = Math.PI / 2; room.add(win);
  const skyDay = canvasTex(512, 384, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6fb2ec'); gr.addColorStop(0.75, '#cfe6f7'); gr.addColorStop(1, '#e8efe0');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rnd(9); g.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 7; i++) { const x = r() * w, y = 30 + r() * 140; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + k * 16 - 40, y + Math.sin(k) * 6, 14 + r() * 14, 0, TAU); g.fill(); } }
    g.fillStyle = '#7d9a6a'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 32) g.lineTo(x, h - 40 - Math.sin(x * 0.02) * 22 - r() * 10); g.lineTo(w, h); g.fill();
    g.fillStyle = '#c9d3dc'; g.beginPath(); g.moveTo(0, h - 50); g.lineTo(90, h - 150); g.lineTo(170, h - 80); g.lineTo(260, h - 190); g.lineTo(380, h - 70); g.lineTo(512, h - 140); g.lineTo(512, h - 40); g.lineTo(0, h - 30); g.fill();
  });
  const skyNight = canvasTex(512, 384, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060b1f'); gr.addColorStop(1, '#1b2b55');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rnd(4); g.fillStyle = '#fff';
    for (let i = 0; i < 140; i++) { g.globalAlpha = 0.3 + r() * 0.7; g.fillRect(r() * w, r() * h * 0.8, 1.5, 1.5); }
    g.globalAlpha = 1; g.fillStyle = '#f5f1d8'; g.beginPath(); g.arc(380, 80, 26, 0, TAU); g.fill();
    g.fillStyle = '#0c1430'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 32) g.lineTo(x, h - 40 - Math.sin(x * 0.02) * 22); g.lineTo(w, h); g.fill();
  });
  themeMats.sky = new THREE.MeshBasicMaterial({ map: skyDay, toneMapped: false });
  themeMats.skyDay = skyDay; themeMats.skyNight = skyNight;
  mesh(new THREE.PlaneGeometry(2.2, 1.6), themeMats.sky, 0, 0, 0, win, false);
  const fm = MAT.whitePlastic;
  box(2.36, 0.08, 0.1, fm, 0, 0.84, 0.04, win); box(2.36, 0.08, 0.1, fm, 0, -0.84, 0.04, win);
  box(0.08, 1.76, 0.1, fm, -1.14, 0, 0.04, win); box(0.08, 1.76, 0.1, fm, 1.14, 0, 0.04, win);
  box(0.05, 1.6, 0.06, fm, 0, 0, 0.03, win); box(2.2, 0.05, 0.06, fm, 0, 0.25, 0.03, win);
  box(2.5, 0.04, 0.28, std(0xf0efea, { roughness: 0.3 }), 0, -0.9, 0.12, win);
  mesh(new THREE.PlaneGeometry(2.2, 1.6), MAT.glass, 0, 0, 0.02, win, false);

  // Дари чӯбин (девори рост)
  const door = new THREE.Group(); door.position.set(ROOM.x - 0.01, 0, 1.7); door.rotation.y = -Math.PI / 2; room.add(door);
  const doorM = std(0xffffff, { map: woodTex('#7a4a28', '#4d2c14', [1, 2], 21), roughness: 0.5 });
  box(1.12, 2.2, 0.06, std(0xe9e6df, { roughness: 0.5 }), 0, 1.1, 0.02, door);
  box(0.98, 2.1, 0.05, doorM, 0, 1.06, 0.05, door);
  [[0.5], [1.5]].forEach(([y]) => box(0.7, 0.72, 0.012, doorM, 0, y + 0.08, 0.08, door));
  const hdl = new THREE.Group(); hdl.position.set(0.38, 1.02, 0.09); door.add(hdl);
  cyl(0.035, 0.035, 0.02, MAT.steel, 0, 0, 0, hdl).rotation.x = Math.PI / 2;
  box(0.13, 0.022, 0.022, MAT.steel, -0.05, 0, 0.04, hdl);

  // Гули калон дар тагдони сафолӣ
  const plant = new THREE.Group(); plant.position.set(4.35, 0, -1.4); room.add(plant);
  mesh(lathe([[0, 0], [0.17, 0], [0.19, 0.03], [0.24, 0.42], [0.255, 0.44], [0.255, 0.47], [0.22, 0.47], [0.21, 0.44]], 40), std(0xd9d2c4, { roughness: 0.25 }), 0, 0, 0, plant);
  cyl(0.212, 0.212, 0.02, std(0x3b2a1e, { roughness: 1 }), 0, 0.43, 0, plant);
  const leafM = std(0x2f7a3a, { roughness: 0.5, side: THREE.DoubleSide }), leafM2 = std(0x3f9346, { roughness: 0.5, side: THREE.DoubleSide });
  const stemM = std(0x5b7a32, { roughness: 0.8 });
  const rr = rnd(13);
  for (let i = 0; i < 26; i++) {
    const a = rr() * TAU, tilt = 0.25 + rr() * 0.75, len = 0.55 + rr() * 0.75;
    const dir = new V3(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt));
    const base = new V3(Math.cos(a) * 0.05, 0.44, Math.sin(a) * 0.05);
    const tip = base.clone().addScaledVector(dir, len);
    tubeBetween(base, tip, 0.006, stemM, plant);
    const lf = mesh(new THREE.SphereGeometry(1, 12, 8), i % 2 ? leafM : leafM2, tip.x, tip.y, tip.z, plant);
    lf.scale.set(0.07, 0.008, 0.2 + rr() * 0.08);
    lf.lookAt(tip.clone().add(new V3(dir.x, -0.2, dir.z)));
    lf.rotateZ(rr() - 0.5);
  }
})();

/* ---------- Матнҳои доска, ҷадвали даврӣ, плакатҳо ---------- */
function drawBoard(g, w, h) {
  const s = board.sec;
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0f2a3d'); gr.addColorStop(1, '#13394f');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 1;
  for (let x = 0; x < w; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y < h; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.textBaseline = 'alphabetic';
  if (!s) {
    g.fillStyle = '#fff'; g.font = '800 80px "Noto Sans",sans-serif'; g.textAlign = 'center';
    g.fillText('Лабораторияи физикаи 3D', w / 2, h / 2 - 20);
    g.font = '500 40px "Noto Sans",sans-serif'; g.fillStyle = '#b9d4e6'; g.fillText('Бахшро дар панели рост интихоб кунед', w / 2, h / 2 + 50);
    return;
  }
  g.textAlign = 'left';
  g.fillStyle = s.color; g.fillRect(70, 70, 16, 96);
  g.fillStyle = '#fff'; g.font = '800 84px "Noto Sans",sans-serif'; g.fillText(s.icon + ' ' + s.name, 110, 150);
  g.fillStyle = 'rgba(255,255,255,.08)'; roundRect(g, 70, 200, w - 140, 150, 22); g.fill();
  g.fillStyle = '#ffe28a'; g.font = '700 76px "Noto Sans",serif'; g.textAlign = 'center'; g.fillText(s.board.formula, w / 2, 302);
  g.textAlign = 'left'; g.font = '500 40px "Noto Sans",sans-serif';
  s.board.facts.forEach((f, i) => {
    const y = 440 + i * 86;
    g.fillStyle = s.color; g.beginPath(); g.arc(96, y - 13, 13, 0, TAU); g.fill();
    g.fillStyle = '#e8f1f7'; wrapText(g, f, 132, y, w - 210, 46, 1);
  });
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function wrapText(g, text, x, y, maxW, lh, maxLines = 9) {
  const words = text.split(' '); let line = '', n = 0;
  for (const wd of words) {
    const t = line ? line + ' ' + wd : wd;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = wd; if (++n >= maxLines) { line = ''; break; } }
    else line = t;
  }
  if (line) g.fillText(line, x, y);
  return y;
}
function setBoard(sec) {
  board.sec = sec; board.tex.redraw();
  const e = document.getElementById('hudEq'); if (e && sec) e.textContent = sec.board.formula;
}

const ELEMENTS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
function elemPos(z) {           // [сутун 1..18, сатр 1..7, ё 9..10 барои лантаноид/актиноид]
  if (z === 1) return [1, 1]; if (z === 2) return [18, 1];
  if (z <= 10) return [z <= 4 ? z - 2 : z + 8, 2];
  if (z <= 18) return [z <= 12 ? z - 10 : z, 3];
  if (z <= 36) return [z - 18, 4];
  if (z <= 54) return [z - 36, 5];
  if (z >= 57 && z <= 71) return [z - 54, 9];
  if (z >= 89 && z <= 103) return [z - 86, 10];
  if (z <= 86) return [z <= 56 ? z - 54 : z - 68, 6];
  return [z <= 88 ? z - 86 : z - 100, 7];
}
function elemCat(z) {
  const [c] = elemPos(z);
  if ([3, 11, 19, 37, 55, 87].includes(z)) return 0;          // ишқорӣ
  if ([4, 12, 20, 38, 56, 88].includes(z)) return 1;          // ишқорзаминӣ
  if (z >= 57 && z <= 71) return 2; if (z >= 89 && z <= 103) return 3;
  if ([2, 10, 18, 36, 54, 86, 118].includes(z)) return 7;     // газҳои инертӣ
  if ([9, 17, 35, 53, 85, 117].includes(z)) return 6;         // галогенҳо
  if ([5, 14, 32, 33, 51, 52].includes(z)) return 5;          // металлоидҳо
  if ([1, 6, 7, 8, 15, 16, 34].includes(z)) return 8;         // ғайриметаллҳо
  if (c >= 3 && c <= 12) return 4;                             // гузариш
  return 9;                                                    // металлҳои дигар
}
const CAT_COL = ['#ff8a80', '#ffcc80', '#f8bbd0', '#e1bee7', '#ffe082', '#c5e1a5', '#80deea', '#b39ddb', '#a5d6a7', '#cfd8dc'];
const CAT_NAME = ['Металлҳои ишқорӣ', 'Ишқорзаминӣ', 'Лантаноидҳо', 'Актиноидҳо', 'Металлҳои гузариш', 'Металлоидҳо', 'Галогенҳо', 'Газҳои инертӣ', 'Ғайриметаллҳо', 'Металлҳои дигар'];
function drawPeriodic(g, w, h) {
  g.fillStyle = '#f7f6f1'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1b2430'; g.textAlign = 'center'; g.font = '800 50px "Noto Sans",sans-serif';
  g.fillText('Ҷадвали даврии элементҳои кимиёвии Д. И. Менделеев', w / 2, 66);
  const x0 = 40, y0 = 100, cw = (w - 80) / 18, ch = 100;
  for (let z = 1; z <= 118; z++) {
    const [c, r] = elemPos(z);
    const x = x0 + (c - 1) * cw, y = y0 + (r - 1) * ch + (r >= 9 ? 26 : 0);
    g.fillStyle = CAT_COL[elemCat(z)]; g.fillRect(x + 2, y + 2, cw - 4, ch - 4);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.5; g.strokeRect(x + 2, y + 2, cw - 4, ch - 4);
    g.fillStyle = '#222'; g.font = '500 20px "Noto Sans",sans-serif'; g.textAlign = 'left'; g.fillText(z, x + 9, y + 26);
    g.font = '800 40px "Noto Sans",sans-serif'; g.textAlign = 'center'; g.fillText(ELEMENTS[z - 1], x + cw / 2, y + 74);
  }
  g.font = '600 22px "Noto Sans",sans-serif'; g.fillStyle = '#444'; g.textAlign = 'center';
  g.fillText('57–71', x0 + 2.5 * cw, y0 + 5 * ch + 60); g.fillText('89–103', x0 + 2.5 * cw, y0 + 6 * ch + 60);
  // шарҳи рангҳо
  g.textAlign = 'left'; g.font = '600 22px "Noto Sans",sans-serif';
  CAT_NAME.forEach((n, i) => {
    const x = x0 + 2.2 * cw + (i % 5) * 2.0 * cw, y = y0 + 1.1 * ch + Math.floor(i / 5) * 40;
    g.fillStyle = CAT_COL[i]; g.fillRect(x, y - 18, 26, 22); g.fillStyle = '#222'; g.fillText(n, x + 34, y);
  });
}
const POSTERS = [
  { name: 'Исаак Нютон', years: '1643–1727', f: 'F = m·a', c: '#b23a48', icon: 'apple', d: 'Се қонуни ҳаракат ва қонуни ҷозибаи умумиҷаҳонӣ' },
  { name: 'Алберт Эйнштейн', years: '1879–1955', f: 'E = mc²', c: '#3d5a98', icon: 'atom', d: 'Назарияи нисбият ва эффекти фотоэлектрикӣ' },
  { name: 'Георг Ом', years: '1789–1854', f: 'I = U/R', c: '#c77d1a', icon: 'circuit', d: 'Қонуни вобастагии ҷараён аз шиддат ва муқовимат' },
  { name: 'Архимед', years: 'тақр. 287–212 п. м.', f: 'F = ρgV', c: '#1f7a8c', icon: 'water', d: 'Қувваи тела диҳанда дар моеъ ва қонуни фишанг' },
  { name: 'Абӯрайҳони Берунӣ', years: '973–1048', f: 'ρ = m/V', c: '#2e7d4f', icon: 'astro', d: 'Зичии моддаҳо ва андозаи радиуси Заминро ҳисоб кард' },
];
function drawPoster(g, w, h, p) {
  g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, w, h);
  g.fillStyle = p.c; g.fillRect(0, 0, w, 120);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 40px "Noto Sans",sans-serif';
  wrapText(g, p.name, w / 2, 56, w - 30, 42, 2);
  g.font = '600 26px "Noto Sans",sans-serif'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText(p.years, w / 2, 106);
  // рамз
  const cx = w / 2, cy = 300; g.save(); g.translate(cx, cy); g.lineWidth = 8; g.strokeStyle = p.c; g.fillStyle = p.c;
  g.globalAlpha = 0.12; g.beginPath(); g.arc(0, 0, 140, 0, TAU); g.fill(); g.globalAlpha = 1;
  if (p.icon === 'apple') {
    g.fillStyle = '#d23a3a'; g.beginPath(); g.arc(-34, 10, 70, 0, TAU); g.arc(34, 10, 70, 0, TAU); g.fill();
    g.strokeStyle = '#5b3a1e'; g.lineWidth = 10; g.beginPath(); g.moveTo(0, -50); g.lineTo(8, -95); g.stroke();
    g.fillStyle = '#3c9a44'; g.beginPath(); g.ellipse(36, -88, 30, 14, -0.5, 0, TAU); g.fill();
    g.strokeStyle = p.c; g.lineWidth = 6; g.beginPath(); g.moveTo(-110, -110); g.lineTo(-110, 60); g.stroke();
    g.beginPath(); g.moveTo(-126, 40); g.lineTo(-110, 66); g.lineTo(-94, 40); g.stroke();
  } else if (p.icon === 'atom') {
    for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.ellipse(0, 0, 120, 44, 0, 0, TAU); g.stroke(); g.restore(); }
    g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.fill();
    [[120, 0], [-60, 104], [-60, -104]].forEach(([x, y]) => { g.beginPath(); g.arc(x * 0.5, y * 0.38, 10, 0, TAU); g.fill(); });
  } else if (p.icon === 'circuit') {
    g.strokeRect(-110, -80, 220, 160);
    g.fillStyle = '#fbf8f0'; g.fillRect(-40, -96, 80, 32); g.strokeRect(-40, -96, 80, 32);
    g.fillRect(-20, 60, 40, 40); g.lineWidth = 10; g.beginPath(); g.moveTo(-14, 64); g.lineTo(-14, 96); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(10, 56); g.lineTo(10, 104); g.stroke();
    g.fillStyle = '#fbf8f0'; g.beginPath(); g.arc(110, 0, 34, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = p.c; g.font = '800 40px "Noto Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A', 110, 2);
  } else if (p.icon === 'water') {
    g.fillStyle = '#7cc3d9'; g.fillRect(-120, -10, 240, 110); g.strokeRect(-120, -100, 240, 200);
    g.fillStyle = '#c9a227'; g.beginPath(); g.moveTo(-50, 40); g.lineTo(-40, -30); g.lineTo(-20, 0); g.lineTo(0, -40); g.lineTo(20, 0); g.lineTo(40, -30); g.lineTo(50, 40); g.closePath(); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 60); g.lineTo(0, -60); g.stroke();
    g.beginPath(); g.moveTo(-14, -40); g.lineTo(0, -64); g.lineTo(14, -40); g.stroke();
  } else {
    g.beginPath(); g.arc(0, 0, 110, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, 80, 0, TAU); g.stroke();
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.lineWidth = 4; g.beginPath(); g.moveTo(Math.cos(a) * 80, Math.sin(a) * 80); g.lineTo(Math.cos(a) * 110, Math.sin(a) * 110); g.stroke(); }
    g.lineWidth = 8; g.beginPath(); g.moveTo(-100, 30); g.lineTo(100, -30); g.stroke();
    g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill();
    g.beginPath(); g.arc(0, -150, 18, 0, TAU); g.fill();
  }
  g.restore();
  g.fillStyle = '#1f2a33'; g.font = '800 58px "Noto Sans",serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillText(p.f, w / 2, 520);
  g.font = '500 28px "Noto Sans",sans-serif'; g.fillStyle = '#3b4650';
  wrapText(g, p.d, w / 2, 590, w - 60, 36, 4);
}

/* ---------- Девори пеш: доска, ҷадвали даврӣ, плакатҳо, раф, соат ---------- */
const FRONT_Z = -ROOM.z + 0.02;
const board = { tex: null, sec: null };
(function frontWall() {
  // Доскаи электронӣ
  const g = new THREE.Group(); g.position.set(0, 1.98, FRONT_Z); room.add(g);
  box(3.36, 1.66, 0.06, MAT.blackPlastic, 0, 0, 0.03, g);
  board.tex = canvasTex(1536, 720, drawBoard, { text: true });
  const screenM = new THREE.MeshStandardMaterial({ map: board.tex, emissiveMap: board.tex, emissive: new THREE.Color(0.85, 0.85, 0.85), roughness: 0.25, metalness: 0 });
  mesh(new THREE.PlaneGeometry(3.2, 1.5), screenM, 0, 0, 0.062, g, false);
  const tray = box(2.4, 0.03, 0.09, MAT.alu, 0, -0.86, 0.09, g);
  [[0xc62828, -0.3], [0x1e5bc6, -0.1], [0x1b1b1b, 0.12]].forEach(([c, x]) => {
    const mk = cyl(0.011, 0.011, 0.13, std(c, { roughness: 0.4 }), x, -0.83, 0.1, g, 12); mk.rotation.z = Math.PI / 2;
    cyl(0.012, 0.012, 0.035, MAT.whitePlastic, x + 0.075, -0.83, 0.1, g, 12).rotation.z = Math.PI / 2;
  });
  box(0.16, 0.05, 0.05, MAT.blackPlastic, 0, 0.86, 0.06, g); // камера/сенсор

  // Ҷадвали даврии Менделеев (118 элемент)
  const pt = new THREE.Group(); pt.position.set(-3.2, 2.15, FRONT_Z); room.add(pt);
  box(2.56, 1.52, 0.03, std(0x2b2f36, { roughness: 0.5 }), 0, 0, 0.015, pt);
  mesh(new THREE.PlaneGeometry(2.48, 1.44), new THREE.MeshStandardMaterial({ map: canvasTex(2048, 1190, drawPeriodic, { text: true }), roughness: 0.55 }), 0, 0, 0.032, pt, false);

  // Плакатҳои олимон
  POSTERS.forEach((p, i) => {
    const pg = new THREE.Group(); pg.position.set(2.0 + i * 0.62, 2.62, FRONT_Z); room.add(pg);
    box(0.58, 0.82, 0.015, std(0x3a3027, { roughness: 0.6 }), 0, 0, 0.008, pg);
    mesh(new THREE.PlaneGeometry(0.54, 0.78), new THREE.MeshStandardMaterial({ map: canvasTex(540, 780, (c, w, h) => drawPoster(c, w, h, p), { text: true }), roughness: 0.7 }), 0, 0, 0.017, pg, false);
  });

  // Рафи чӯбин бо колбаҳо
  const sh = new THREE.Group(); sh.position.set(3.25, 1.55, FRONT_Z); room.add(sh);
  box(2.5, 0.035, 0.26, MAT.wood, 0, 0, 0.13, sh);
  [-1.05, 1.05].forEach(x => { box(0.03, 0.18, 0.02, MAT.steelDark, x, -0.09, 0.01, sh); box(0.03, 0.02, 0.22, MAT.steelDark, x, -0.03, 0.11, sh); });
  const liq = [0xd62839, 0x2c7be5, 0x2fae5a, 0xf2b705, 0x8e44ad, 0xff7a1a, 0x17a2b8];
  for (let i = 0; i < 7; i++) {
    const fg = new THREE.Group(); fg.position.set(-1.0 + i * 0.33, 0.018, 0.13); sh.add(fg);
    const kind = i % 3;
    let outer, inner;
    if (kind === 0) { outer = [[0, 0], [0.07, 0], [0.072, 0.01], [0.025, 0.14], [0.022, 0.2], [0.026, 0.205]]; inner = [[0, 0.005], [0.064, 0.005], [0.04, 0.07], [0, 0.07]]; }
    else if (kind === 1) { outer = [[0, 0], [0.03, 0.002], [0.065, 0.05], [0.07, 0.09], [0.05, 0.14], [0.02, 0.16], [0.018, 0.24], [0.022, 0.245]]; inner = [[0, 0.006], [0.03, 0.008], [0.06, 0.05], [0.063, 0.08], [0, 0.08]]; }
    else { outer = [[0, 0], [0.045, 0], [0.047, 0.004], [0.047, 0.17], [0.05, 0.175]]; inner = [[0, 0.004], [0.043, 0.004], [0.043, 0.11], [0, 0.11]]; }
    mesh(lathe(outer, 28), MAT.glass, 0, 0, 0, fg, false);
    mesh(lathe(inner, 28), liquidMat(liq[i], 0.8), 0, 0, 0, fg, false);
  }

  // Соати деворӣ (вақти ҳақиқӣ)
  const ck = new THREE.Group(); ck.position.set(0, 3.5, FRONT_Z); room.add(ck);
  cyl(0.25, 0.25, 0.05, MAT.blackPlastic, 0, 0, 0.025, ck, 48).rotation.x = Math.PI / 2;
  const face = canvasTex(512, 512, (c, w) => {
    c.fillStyle = '#fbfbf7'; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, TAU); c.fill();
    c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 52px "Noto Sans",sans-serif';
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * TAU, r1 = w * 0.47, r0 = i % 5 ? w * 0.45 : w * 0.42;
      c.lineWidth = i % 5 ? 3 : 8; c.strokeStyle = '#222';
      c.beginPath(); c.moveTo(w / 2 + Math.sin(a) * r0, w / 2 - Math.cos(a) * r0); c.lineTo(w / 2 + Math.sin(a) * r1, w / 2 - Math.cos(a) * r1); c.stroke();
    }
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; c.fillText(i, w / 2 + Math.sin(a) * w * 0.34, w / 2 - Math.cos(a) * w * 0.34); }
  }, { text: true });
  mesh(new THREE.CircleGeometry(0.225, 48), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 }), 0, 0, 0.052, ck, false);
  const hand = (len, w, c, z) => { const hg = new THREE.Group(); hg.position.z = z; ck.add(hg); box(w, len, 0.004, std(c, { roughness: 0.5 }), 0, len / 2 - 0.02, 0, hg); return hg; };
  board.clock = { h: hand(0.12, 0.012, 0x111111, 0.056), m: hand(0.18, 0.008, 0x111111, 0.06), s: hand(0.19, 0.003, 0xc62828, 0.064) };
  cyl(0.008, 0.008, 0.01, MAT.redPlastic, 0, 0, 0.066, ck, 12).rotation.x = Math.PI / 2;
  mesh(new THREE.CircleGeometry(0.235, 48), MAT.glass, 0, 0, 0.07, ck, false);
})();
function updateClock() {
  const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
  board.clock.s.rotation.z = -Math.floor(s) / 60 * TAU; board.clock.m.rotation.z = -m / 60 * TAU; board.clock.h.rotation.z = -h / 12 * TAU;
}

/* Ҷевони шишадар бо китобҳо, колбаҳо ва глобус */
(function cabinet() {
  const g = new THREE.Group(); g.position.set(-ROOM.x + 0.25, 0, -2.5); g.rotation.y = Math.PI / 2; room.add(g);
  const W = 1.4, H = 2.1, D = 0.45, M = MAT.wood;
  box(W, 0.06, D, M, 0, 0.03, 0, g); box(W, 0.04, D, M, 0, H, 0, g);
  box(0.04, H, D, M, -W / 2, H / 2, 0, g); box(0.04, H, D, M, W / 2, H / 2, 0, g);
  box(W, H, 0.02, std(0xffffff, { map: woodTex('#a77a4e', '#6d4a2a', [1, 1], 31) }), 0, H / 2, -D / 2 + 0.01, g);
  const shelves = [0.06, 0.55, 1.05, 1.55];
  shelves.forEach(y => box(W - 0.06, 0.025, D - 0.04, M, 0, y + 0.012, 0, g));
  // Дарҳои шишагӣ
  [-W / 4, W / 4].forEach(x => {
    const fz = D / 2 + 0.012;
    box(W / 2 - 0.02, 0.05, 0.025, M, x, 0.1, fz, g); box(W / 2 - 0.02, 0.05, 0.025, M, x, H - 0.04, fz, g);
    box(0.05, H - 0.1, 0.025, M, x - W / 4 + 0.03, H / 2, fz, g); box(0.05, H - 0.1, 0.025, M, x + W / 4 - 0.03, H / 2, fz, g);
    mesh(new THREE.PlaneGeometry(W / 2 - 0.1, H - 0.18), MAT.glassThick, x, H / 2 + 0.03, fz, g, false);
    box(0.015, 0.12, 0.02, MAT.brass, x + (x < 0 ? W / 4 - 0.07 : -W / 4 + 0.07), 1.0, fz + 0.02, g);
  });
  // Китобҳо
  const r = rnd(17), cols = [0x8e2b2b, 0x1d4e89, 0x2c6e49, 0xb8860b, 0x5b3a8e, 0x3d3d3d, 0xa0522d, 0x0f6d75];
  [0.55, 1.05].forEach((y, row) => {
    let x = -W / 2 + 0.06;
    while (x < W / 2 - 0.12) {
      const bw = 0.025 + r() * 0.03, bh = 0.2 + r() * 0.13;
      const bk = box(bw, bh, 0.17 + r() * 0.05, std(cols[Math.floor(r() * cols.length)], { roughness: 0.7 }), x + bw / 2, y + 0.025 + bh / 2, -0.04, g);
      if (r() < 0.06) bk.rotation.z = 0.25;
      x += bw + 0.004;
      if (row === 1 && x > 0.05 && x < 0.1) x = 0.45;
    }
  });
  // Колбаҳо дар рафи поён ва рафи 3
  const fl = [[-0.45, 0x2c7be5], [-0.2, 0x2fae5a], [0.05, 0xd62839], [0.3, 0xf2b705]];
  fl.forEach(([x, c], i) => {
    const fg = new THREE.Group(); fg.position.set(x, i < 2 ? 0.075 : 1.575, 0.02); g.add(fg);
    mesh(lathe([[0, 0], [0.06, 0], [0.065, 0.01], [0.02, 0.15], [0.02, 0.21], [0.024, 0.215]], 24), MAT.glass, 0, 0, 0, fg, false);
    mesh(lathe([[0, 0.004], [0.058, 0.004], [0.035, 0.07], [0, 0.07]], 24), liquidMat(c, 0.8), 0, 0, 0, fg, false);
  });
  // Глобус
  const gl = new THREE.Group(); gl.position.set(0.0, 0.08, 0.02); g.add(gl);
  cyl(0.07, 0.09, 0.03, MAT.wood, 0, 0.015, 0, gl);
  cyl(0.008, 0.008, 0.14, MAT.brass, 0, 0.09, 0, gl);
  const globeTex = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#2f6db5'; c.fillRect(0, 0, w, h);
    const rr = rnd(23); c.fillStyle = '#5aa04a';
    for (let i = 0; i < 26; i++) { const x = rr() * w, y = 40 + rr() * (h - 80); c.beginPath(); c.ellipse(x, y, 12 + rr() * 40, 8 + rr() * 26, rr() * 3, 0, TAU); c.fill(); }
    c.fillStyle = '#c9a66b'; for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(rr() * w, 70 + rr() * 110, 8 + rr() * 18, 6 + rr() * 10, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#f2f5f7'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1;
    for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, i * h / 6); c.lineTo(w, i * h / 6); c.stroke(); }
    for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(i * w / 12, 0); c.lineTo(i * w / 12, h); c.stroke(); }
  });
  const globe = sph(0.13, std(0xffffff, { map: globeTex, roughness: 0.4 }), 0, 0.3, 0, gl, 40);
  globe.rotation.z = 23.4 * DEG;
  const mer = mesh(new THREE.TorusGeometry(0.145, 0.005, 8, 48, Math.PI * 1.2), MAT.brass, 0, 0.3, 0, gl); mer.rotation.set(0, Math.PI / 2, -0.4 + 23.4 * DEG);
})();

/* ---------- Мизи лабораторӣ ---------- */
const table = new THREE.Group(); scene.add(table);
(function buildTable() {
  const top = mesh(roundedBoxGeo(TABLE.w, 0.05, TABLE.d, 0.07), new THREE.MeshPhysicalMaterial({ color: C(0x121315), roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.2 }), 0, TY - 0.025, 0, table);
  top.castShadow = true;
  const wm = std(0xffffff, { map: woodTex('#9a6a3e', '#62401f', [2, 1], 41), roughness: 0.55 });
  const bw = TABLE.w - 0.16, bd = TABLE.d - 0.16, bh = TY - 0.13;
  mesh(roundedBoxGeo(bw, bh, bd, 0.05), wm, 0, 0.08 + bh / 2, 0, table);
  mesh(roundedBoxGeo(bw - 0.1, 0.08, bd - 0.1, 0.04), MAT.blackPlastic, 0, 0.04, 0, table);
  // 6 ғаладон бо дастаҳои пӯлодӣ (дар ду тараф: пеш)
  const fz = bd / 2 + 0.008, dw = (bw - 0.12) / 3, dh = (bh - 0.1) / 2;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const x = -bw / 2 + 0.06 + dw / 2 + i * dw, y = 0.08 + 0.05 + dh / 2 + j * dh;
    mesh(roundedBoxGeo(dw - 0.02, dh - 0.02, 0.02, 0.015), wm, x, y, fz, table);
    const hz = fz + 0.025;
    box(0.16, 0.012, 0.012, MAT.steel, x, y + dh * 0.2, hz + 0.012, table);
    box(0.012, 0.012, 0.03, MAT.steel, x - 0.07, y + dh * 0.2, hz, table); box(0.012, 0.012, 0.03, MAT.steel, x + 0.07, y + dh * 0.2, hz, table);
  }
})();

/* ===================== Камера ва идоракунӣ бо муш/ангушт ===================== */
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const Interact = { targets: [], drag: null, hover: null };
// мақсад: { obj, onDown(hit, ray, ev) → true агар кашидан сар шавад, onMove(ray), onUp(), onWheel(dy), cursor }
function addTarget(obj, t) { t.obj = obj; obj.traverse(o => { o.userData.target = t; }); return t; }
function rayFromEvent(ev) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  return raycaster.ray;
}
function pick(ev) {
  rayFromEvent(ev);
  const objs = Interact.targets.filter(t => t.obj.visible !== false && (!t.enabled || t.enabled())).map(t => t.obj);
  const hits = raycaster.intersectObjects(objs, true);
  for (const h of hits) { if (h.object.userData.target && isVisible(h.object)) return { t: h.object.userData.target, hit: h }; }
  return null;
}
function isVisible(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
const _plane = new THREE.Plane(), _hitP = new V3();
function rayPlane(ray, normal, point) { _plane.setFromNormalAndCoplanarPoint(normal, point); return ray.intersectPlane(_plane, new V3()); }
function rayOnY(ray, y) { return ray.intersectPlane(new THREE.Plane(new V3(0, 1, 0), -y), new V3()); }
function rayOnFacing(ray, point) {   // ҳамвории амудӣ, ки ба камера рӯ дорад
  const n = new V3().subVectors(camera.position, point); n.y = 0; n.normalize();
  return ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, point), new V3());
}

const cv = renderer.domElement;
cv.addEventListener('pointerdown', ev => {
  if (ev.button !== undefined && ev.button !== 0) return;
  const p = pick(ev);
  if (!p) return;
  const startDrag = p.t.onDown ? p.t.onDown(p.hit, raycaster.ray, ev) : false;
  controls.enabled = false;
  if (startDrag) { Interact.drag = p.t; cv.setPointerCapture(ev.pointerId); host.classList.add('grabbing'); }
  else setTimeout(() => { controls.enabled = true; }, 0);
});
cv.addEventListener('pointermove', ev => {
  if (Interact.drag) { rayFromEvent(ev); Interact.drag.onMove && Interact.drag.onMove(raycaster.ray, ev); return; }
  if (ev.pointerType === 'mouse') {
    const p = pick(ev);
    host.classList.toggle('grab', !!(p && p.t.cursor !== 'pointer'));
    host.classList.toggle('point', !!(p && p.t.cursor === 'pointer'));
    Interact.hover = p ? p.t : null;
  }
});
function endDrag() {
  if (Interact.drag) { Interact.drag.onUp && Interact.drag.onUp(); Interact.drag = null; }
  host.classList.remove('grabbing'); controls.enabled = true;
}
cv.addEventListener('pointerup', endDrag);
cv.addEventListener('pointercancel', endDrag);
cv.addEventListener('wheel', ev => {
  const p = pick(ev);
  if (p && p.t.onWheel) { ev.preventDefault(); controls.enabled = false; p.t.onWheel(Math.sign(ev.deltaY)); setTimeout(() => { controls.enabled = true; }, 0); }
}, { passive: false });

const controls = new THREE.OrbitControls(camera, cv);   // пас аз ҳодисаҳои мо — то онҳо аввал кор кунанд
controls.enableDamping = true; controls.dampingFactor = 0.09;
controls.minDistance = 0.35; controls.maxDistance = 7.5;
controls.maxPolarAngle = Math.PI * 0.49;
controls.target.set(0, 1.1, -0.6);
controls.zoomSpeed = 0.9;
function clampCamera() {
  const p = camera.position;
  p.x = clamp(p.x, -ROOM.x + 0.3, ROOM.x - 0.3); p.z = clamp(p.z, -ROOM.z + 0.4, ROOM.z - 0.3); p.y = clamp(p.y, 0.25, ROOM.h - 0.2);
  const t = controls.target; t.x = clamp(t.x, -4.5, 4.5); t.z = clamp(t.z, -4.2, 4.2); t.y = clamp(t.y, 0.1, 3.8);
}
let fly = null;
function flyTo(pos, target, dur = 1.4) {
  const P = new V3(...pos), T = new V3(...target);
  if (REDUCE) { camera.position.copy(P); controls.target.copy(T); controls.update(); return; }
  fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: P, t1: T, k: 0, dur };
}
function updateFly(dt) {
  if (!fly) return;
  fly.k = Math.min(1, fly.k + dt / fly.dur);
  const e = fly.k < 0.5 ? 4 * fly.k ** 3 : 1 - Math.pow(-2 * fly.k + 2, 3) / 2;
  camera.position.lerpVectors(fly.p0, fly.p1, e);
  camera.position.y += Math.sin(e * Math.PI) * 0.25;
  controls.target.lerpVectors(fly.t0, fly.t1, e);
  if (fly.k >= 1) fly = null;
}

/* ===================== Ёрирасонҳои панел (UI) ===================== */
const UI = {
  card(parent, title) { const c = el('div', 'card'); if (title) c.append(el('h3', null, title)); parent.append(c); return c; },
  slider(parent, o) {
    const w = el('div', 'ctrl'), h = el('div', 'ctrl-h'), lab = el('span', null, o.label), val = el('b');
    const inp = el('input'); inp.type = 'range'; inp.min = o.min; inp.max = o.max; inp.step = o.step; inp.value = o.value;
    inp.setAttribute('aria-label', o.label.replace(/<[^>]+>/g, ''));
    const show = () => { val.textContent = (o.show ? o.show(+inp.value) : fmt(+inp.value, o.dec ?? 1)) + (o.unit ? ' ' + o.unit : ''); };
    inp.addEventListener('input', () => { show(); o.onInput && o.onInput(+inp.value); });
    h.append(lab, val); w.append(h, inp); parent.append(w); show();
    return { el: w, input: inp, set(v) { inp.value = v; show(); }, get: () => +inp.value };
  },
  seg(parent, o) {
    if (o.label) parent.append(el('div', 'seg-l', o.label));
    const w = el('div', 'seg'); w.setAttribute('role', 'group'); parent.append(w);
    const btns = o.options.map(([v, t]) => {
      const b = el('button', 'btn', t); b.type = 'button'; b.dataset.v = v;
      b.addEventListener('click', () => { api.set(v); o.onChange && o.onChange(v); });
      w.append(b); return b;
    });
    const api = { el: w, set(v) { btns.forEach(b => { const on = b.dataset.v === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); } };
    api.set(o.value); return api;
  },
  btn(parent, text, onClick, cls = '') { const b = el('button', 'btn ' + cls, text); b.type = 'button'; b.addEventListener('click', onClick); parent.append(b); return b; },
  btns(parent) { const d = el('div', 'btns'); parent.append(d); return d; },
  toggle(parent, text, value, onChange) {
    const b = el('button', 'btn', text); b.type = 'button';
    const set = v => { b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); };
    let st = value; set(st);
    b.addEventListener('click', () => { st = !st; set(st); onChange(st); });
    parent.append(b); return { el: b, set: v => { st = v; set(v); } };
  },
};
let hintTimer = 0;
function hint(text, ms = 2600) {
  const h = $('#hint'); h.textContent = text; h.classList.add('on');
  clearTimeout(hintTimer); hintTimer = setTimeout(() => h.classList.remove('on'), ms);
}

/* Ёрирасони кашидани ашё рӯи миз (ҳамвории уфуқӣ) */
function draggableOnTable(obj, o = {}) {
  // o: { y: баландии ҳамворӣ (локалӣ), bounds:[x0,x1,z0,z1], onMove(pos), onStart(), onEnd(), onWheel(dy), lift }
  let off = new V3(), active = false;
  const t = addTarget(obj, {
    onDown(hit, ray) {
      const p = rayOnY(ray, TY + (o.y || 0)); if (!p) return false;
      off.set(obj.position.x - p.x, 0, obj.position.z - p.z); active = true;
      o.onStart && o.onStart(); return true;
    },
    onMove(ray) {
      const p = rayOnY(ray, TY + (o.y || 0)); if (!p || !active) return;
      const b = o.bounds || [-1.2, 1.2, -0.55, 0.55];
      obj.position.x = clamp(p.x + off.x, b[0], b[1]); obj.position.z = clamp(p.z + off.z, b[2], b[3]);
      o.onMove && o.onMove(obj.position);
    },
    onUp() { active = false; o.onEnd && o.onEnd(); },
    onWheel: o.onWheel || (o.rotate ? (dy => { obj.rotation.y += dy * 5 * DEG; o.onMove && o.onMove(obj.position); }) : null),
  });
  return t;
}
