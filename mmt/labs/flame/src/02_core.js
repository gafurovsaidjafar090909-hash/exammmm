/* =====================================================================
   АСОС: рендерер, саҳна, камера, равшанӣ, ҳуҷра, мизи лаборатория, ёрирасонҳо
   ===================================================================== */
const $ = (s) => document.querySelector(s);
const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const hexCss = (h) => '#' + h.toString(16).padStart(6, '0');
const srgb3 = (h) => new THREE.Vector3(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TY = 0.9;          // баландии рӯи миз (м)
const WALLZ = -0.62;     // девори қафо
const Y_UP = V3(0, 1, 0);

function labFail(msg) {
  $('#loadTxt').textContent = msg;
  const s = document.querySelector('#loading .spin'); if (s) s.remove();
  $('#loading').classList.remove('hide');
}
if (!window.THREE || !THREE.OrbitControls || !THREE.RoomEnvironment) {
  labFail('Китобхонаи 3D (Three.js) бор нашуд. Интернетро санҷед ва саҳифаро аз нав кушоед (F5).');
  throw new Error('Three.js бор нашуд');
}
THREE.ColorManagement.legacyMode = false;

const stageEl = $('#stage');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  labFail('Браузер WebGL-ро дастгирӣ намекунад — лабораторияи 3D кор карда наметавонад.');
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.tabIndex = 0;
stageEl.appendChild(renderer.domElement);
const MAX_ANISO = renderer.capabilities.getMaxAnisotropy();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f1216);
scene.fog = new THREE.Fog(0x0f1216, 6, 14);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(42, 1, 0.02, 40);
camera.position.set(0, 1.55, 1.3);
const controls = new THREE.OrbitControls(camera, renderer.domElement);
Object.assign(controls, {
  enableDamping: true, dampingFactor: 0.08, rotateSpeed: 0.6, zoomSpeed: 0.9, panSpeed: 0.6,
  minDistance: 0.35, maxDistance: 3.2, minPolarAngle: 0.18, maxPolarAngle: Math.PI * 0.49, screenSpacePanning: true,
});
controls.target.set(0, 1.0, -0.05);

/* ---------- равшанӣ ---------- */
const hemi = new THREE.HemisphereLight(0x9fb9e6, 0x0b0d10, 0.42);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff1e0, 1.55);
key.position.set(1.4, 3.3, 2.3);
key.target.position.set(0.9, TY, -0.1);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -3.2, right: 3.2, top: 1.6, bottom: -1.6, near: 0.5, far: 8 });
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.015;
scene.add(key, key.target);
const fill = new THREE.DirectionalLight(0x8fb0ff, 0.28);
fill.position.set(-2.5, 2.0, 1.5);
scene.add(fill);

/* ---------- ёрирасонҳои мавод ва геометрия ---------- */
function std(color, rough = 0.6, metal = 0, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, envMapIntensity: 0.75, ...extra });
}
function glassMat(extra = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.03, metalness: 0, transmission: 1, thickness: 0.004, ior: 1.5,
    specularIntensity: 1, envMapIntensity: 1.25, side: THREE.DoubleSide, ...extra,
  });
}
function add(mesh, parent = scene, cast = true) { mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh; }
function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene, cast = true) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return add(m, parent, cast); }
function box(w, h, d, mat, x, y, z, parent, cast) { return mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent, cast); }
function cyl(rt, rb, h, mat, x, y, z, parent, cast, seg = 32) { return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, cast); }
function lathe(pts, mat, seg = 64, parent = scene, cast = true) { return mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat, 0, 0, 0, parent, cast); }

/* ---------- текстураҳо дар canvas ---------- */
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.encoding = THREE.sRGBEncoding;
  t.anisotropy = MAX_ANISO;
  return t;
}
function rrect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
const FONT = 'Manrope, "Segoe UI", Arial, sans-serif';
function fitFont(g, text, maxW, size, weight = 800) {
  let s = size;
  do { g.font = `${weight} ${s}px ${FONT}`; s -= 2; } while (g.measureText(text).width > maxW && s > 10);
}
const noiseTex = canvasTex(256, 256, (g, w, h) => {
  const im = g.createImageData(w, h);
  for (let i = 0; i < im.data.length; i += 4) { const v = 100 + Math.random() * 110; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
}, false);
noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
const glowTex = canvasTex(128, 128, (g, w) => {
  const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, 'rgba(255,255,255,.55)');
  gr.addColorStop(0.55, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});

/** Корти хурди рӯи миз («хаймача»): формулаи калон ва ном. */
function cardTex(big, small, small2) {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#f2efe7'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e4dfd2'; g.fillRect(0, h - 18, w, 18);
    g.strokeStyle = '#cfc8b8'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#151a1f';
    fitFont(g, big, w - 48, small2 ? 84 : 112, 800); g.fillText(big, w / 2, small2 ? h * 0.33 : h * 0.4);
    g.fillStyle = '#4a535c';
    fitFont(g, small, w - 40, 40, 700); g.fillText(small, w / 2, small2 ? h * 0.64 : h * 0.77);
    if (small2) { fitFont(g, small2, w - 40, 34, 600); g.fillStyle = '#6a737c'; g.fillText(small2, w / 2, h * 0.84); }
  });
}
function tentCard(tex, w, h, x, z, rotY = 0, parent = scene) {
  const grp = new THREE.Group(); const a = 0.32;
  const front = mesh(new THREE.PlaneGeometry(w, h), std(0xffffff, 0.75, 0, { map: tex }), 0, (h * Math.cos(a)) / 2, (h * Math.sin(a)) / 2, grp);
  front.rotation.x = -a;
  const backM = mesh(new THREE.PlaneGeometry(w, h), std(0xe9e4d8, 0.8), 0, (h * Math.cos(a)) / 2, -(h * Math.sin(a)) / 2, grp);
  backM.rotation.set(a, Math.PI, 0);
  grp.position.set(x, TY, z); grp.rotation.y = rotY;
  parent.add(grp);
  return grp;
}

/* ---------- ҳуҷра ---------- */
// Кошинҳои хокистарии тира: 4×4 кошин бо дарз (текстураи canvas); ҳамон расм ҳамчун bump
function tileCanvas(g, w, h, bump) {
  const n = 4, s = w / n, gr = 7;
  g.fillStyle = bump ? '#202020' : '#14171a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = Math.round((Math.random() - 0.5) * 10);
    if (bump) { g.fillStyle = '#c8c8c8'; }
    else { const b = 44 + v; g.fillStyle = `rgb(${b},${b + 4},${b + 9})`; }
    rrect(g, i * s + gr / 2, j * s + gr / 2, s - gr, s - gr, 6); g.fill();
    if (!bump) { // лаки шишагин: блики нарм
      const lg = g.createLinearGradient(i * s, j * s, i * s + s, j * s + s);
      lg.addColorStop(0, 'rgba(255,255,255,.045)'); lg.addColorStop(0.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.06)');
      g.fillStyle = lg; rrect(g, i * s + gr / 2, j * s + gr / 2, s - gr, s - gr, 6); g.fill();
    }
  }
}
const tileMap = canvasTex(1024, 1024, (g, w, h) => tileCanvas(g, w, h, false));
const tileBump = canvasTex(1024, 1024, (g, w, h) => tileCanvas(g, w, h, true), false);
for (const t of [tileMap, tileBump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12 / 0.6, 3.6 / 0.6); }
const wall = mesh(new THREE.PlaneGeometry(12, 3.6), std(0xffffff, 0.42, 0, { map: tileMap, bumpMap: tileBump, bumpScale: 0.004, envMapIntensity: 0.55 }), 0.9, 1.8, WALLZ, scene, false);
const floor = mesh(new THREE.PlaneGeometry(16, 10), std(0x17191c, 0.78, 0, { roughnessMap: noiseTex }), 0.9, 0, 2, scene, false);
floor.rotation.x = -Math.PI / 2;
noiseTex.repeat.set(8, 8);

/* ---------- мизи лаборатория ---------- */
const TABLE = { x0: -1.75, x1: 3.55, z0: -0.6, z1: 0.36 };
const tableW = TABLE.x1 - TABLE.x0, tableD = TABLE.z1 - TABLE.z0, tableCX = (TABLE.x0 + TABLE.x1) / 2, tableCZ = (TABLE.z0 + TABLE.z1) / 2;
const topMat = std(0x1e2125, 0.32, 0, { envMapIntensity: 0.9 });
box(tableW, 0.04, tableD, topMat, tableCX, TY - 0.02, tableCZ, scene, false);
const cabMat = std(0x2a2e33, 0.62);
box(tableW - 0.08, TY - 0.14, tableD - 0.06, cabMat, tableCX, 0.08 + (TY - 0.14) / 2, tableCZ - 0.02, scene, true);
box(tableW - 0.14, 0.08, tableD - 0.14, std(0x0c0e10, 0.8), tableCX, 0.04, tableCZ - 0.04, scene, false); // плинтус
{
  const seam = std(0x15181b, 0.7), steel = std(0xb9c0c7, 0.28, 1);
  const front = TABLE.z1 - 0.05 + 0.001;
  box(tableW - 0.08, 0.006, 0.004, seam, tableCX, TY - 0.17, front, scene, false);
  for (let x = TABLE.x0 + 0.04 + 0.6; x < TABLE.x1 - 0.1; x += 0.6) box(0.006, TY - 0.2, 0.004, seam, x, 0.1 + (TY - 0.2) / 2, front, scene, false);
  for (let x = TABLE.x0 + 0.04 + 0.3; x < TABLE.x1 - 0.1; x += 0.6) { const hnd = cyl(0.006, 0.006, 0.12, steel, x, TY - 0.24, front + 0.02, scene, false, 12); hnd.rotation.z = Math.PI / 2; }
}
// розеткаҳо дар девор
function socket(x, y) {
  const g = new THREE.Group(); g.position.set(x, y, WALLZ + 0.007); scene.add(g);
  box(0.085, 0.085, 0.012, std(0xe8e7e2, 0.38), 0, 0, 0, g, false);
  cyl(0.026, 0.026, 0.004, std(0xd9d8d2, 0.45), 0, 0, 0.007, g, false).rotation.x = Math.PI / 2;
  for (const dx of [-0.0095, 0.0095]) cyl(0.0024, 0.0024, 0.006, std(0x111111, 0.6), dx, 0, 0.008, g, false, 12).rotation.x = Math.PI / 2;
  return g;
}
const sockets = [socket(1.02, TY + 0.24), socket(1.12, TY + 0.24), socket(3.0, TY + 0.24), socket(3.1, TY + 0.24)];

/* ---------- тахтаи девор (рама + сатҳи canvas) ---------- */
function wallBoard(tex, w, h, x, y) {
  const g = new THREE.Group(); g.position.set(x, y, WALLZ + 0.02); scene.add(g);
  const frame = std(0x9aa3ab, 0.32, 1);
  box(w + 0.05, h + 0.05, 0.02, std(0x1a1d21, 0.6), 0, 0, -0.004, g, true);
  for (const [bw, bh, bx, by] of [[w + 0.06, 0.025, 0, h / 2 + 0.02], [w + 0.06, 0.025, 0, -h / 2 - 0.02], [0.025, h + 0.06, w / 2 + 0.02, 0], [0.025, h + 0.06, -w / 2 - 0.02, 0]])
    box(bw, bh, 0.03, frame, bx, by, 0.002, g, true);
  const face = mesh(new THREE.PlaneGeometry(w, h), std(0xffffff, 0.55, 0, { map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.32, envMapIntensity: 0.35 }), 0, 0, 0.0075, g, false);
  return { g, face };
}

/* ---------- аниматсияҳо (tween) ---------- */
const tweens = [];
function tween(dur, fn, ease = easeIO) {
  if (RM) dur = Math.min(dur, 0.25);
  return new Promise((res) => tweens.push({ t: 0, dur: Math.max(dur, 0.001), fn, ease, res }));
}
const wait = (s) => tween(s, () => {});
function updateTweens(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i]; tw.t += dt; const k = Math.min(1, tw.t / tw.dur);
    tw.fn(tw.ease(k));
    if (k >= 1) { tweens.splice(i, 1); tw.res(); }
  }
}
/** Ҷисмро ба мавқеъ ва quaternion бо easing мебарад. */
function moveTo(obj, pos, quat, dur) {
  const p0 = obj.position.clone(), q0 = obj.quaternion.clone();
  return tween(dur, (k) => { obj.position.lerpVectors(p0, pos, k); obj.quaternion.slerpQuaternions(q0, quat, k); });
}

/* ---------- hitbox-ҳо (raycaster), tooltip, toast ---------- */
const hits = [];
const hitMat = new THREE.MeshBasicMaterial({ visible: false });
function hitbox(keyName, name, w, h, d, x, y, z, parent = scene, sub = '') {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hitMat);
  m.position.set(x, y, z); m.userData = { key: keyName, name, sub }; parent.add(m); hits.push(m);
  return m;
}
let toastTimer = 0;
function toast(msg, color = 0x3ddc84, ms = 3200) {
  const el = $('#toast');
  el.querySelector('span').textContent = msg;
  const c = hexCss(color); const dot = el.querySelector('i'); dot.style.background = c; dot.style.color = c;
  el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}
const warn = (msg) => toast(msg, 0xff8a7a);
