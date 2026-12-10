/* =====================================================================
   ТАБИ 1: САНҶИШИ ШӮЪЛА — ҷадвали даврӣ, горелка, шӯъла, симча, қадамҳо
   ===================================================================== */
const FL_X = 0, FL_Z = -0.05;               // ҷойи горелка
const BURNER_TOP = TY + 0.012 + 0.022 + 0.13; // нӯги найчаи горелка
const FL0 = V3(FL_X, BURNER_TOP, FL_Z);     // асоси шӯъла
const FHOT = V3(FL_X, BURNER_TOP + 0.042, FL_Z); // ҷойи гармтарини шӯъла (симча дар ин ҷо)
const BLUE = 0x4c7cff;

const SALTS = [
  { key: 'LiCl', f: 'LiCl', name: 'Хлориди литий', el: 'Литий', ion: 'Li⁺', z: 3, color: 0xff2348, cname: 'сурхи қирмизӣ', powder: 0xf3f1ec },
  { key: 'NaCl', f: 'NaCl', name: 'Хлориди натрий', el: 'Натрий', ion: 'Na⁺', z: 11, color: 0xffb21a, cname: 'зарди норинҷии дурахшон', powder: 0xf8f8f5 },
  { key: 'KCl', f: 'KCl', name: 'Хлориди калий', el: 'Калий', ion: 'K⁺', z: 19, color: 0xb07cff, cname: 'бунафши лилӣ', powder: 0xf1f1f5 },
  { key: 'CaCl2', f: 'CaCl₂', name: 'Хлориди калсий', el: 'Калсий', ion: 'Ca²⁺', z: 20, color: 0xff6424, cname: 'норинҷии хиштӣ', powder: 0xeeebe4 },
  { key: 'CuCl2', f: 'CuCl₂', name: 'Хлориди мис (II)', el: 'Мис', ion: 'Cu²⁺', z: 29, color: 0x2ee89e, cname: 'кабуду сабз', powder: 0x3aa69e },
];
SALTS.forEach((s, i) => { s.pos = V3(-1.0 + i * 0.15, TY, 0.08); });

/* ---------- Ҷадвали даврии элементҳо (118 элемент дар canvas) ---------- */
const PT_SYM = ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr ' +
  'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os ' +
  'Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' ');
const PT_COL = { alk: '#c4473f', ae: '#d4832e', tm: '#3b6ea6', pt: '#4f8a63', md: '#3a9a90', nm: '#77a83a', hal: '#2e9bcc', ng: '#8559c2', lan: '#ad5896', act: '#9c4c6b' };
const PT_LEG = [['alk', 'Металлҳои ишқорӣ'], ['ae', 'Металлҳои ишқорзаминӣ'], ['tm', 'Металлҳои гузариш'], ['pt', 'Металлҳои дигар'], ['md', 'Металлоидҳо'],
  ['nm', 'Ғайриметаллҳо'], ['hal', 'Галогенҳо'], ['ng', 'Газҳои инертӣ'], ['lan', 'Лантаноидҳо'], ['act', 'Актиноидҳо']];
function ptCell(z) { // [сутун 1..18, қатор 1..7; 9 — лантаноидҳо, 10 — актиноидҳо]
  if (z === 1) return [1, 1]; if (z === 2) return [18, 1];
  if (z <= 10) return z <= 4 ? [z - 2, 2] : [z + 8, 2];
  if (z <= 18) return z <= 12 ? [z - 10, 3] : [z, 3];
  if (z <= 36) return [z - 18, 4];
  if (z <= 54) return [z - 36, 5];
  if (z <= 56) return [z - 54, 6];
  if (z <= 71) return [z - 54, 9];
  if (z <= 86) return [z - 68, 6];
  if (z <= 88) return [z - 86, 7];
  if (z <= 103) return [z - 86, 10];
  return [z - 100, 7];
}
function ptCat(z) {
  if ([1, 6, 7, 8, 15, 16, 34].includes(z)) return 'nm';
  if ([9, 17, 35, 53, 85, 117].includes(z)) return 'hal';
  if ([2, 10, 18, 36, 54, 86, 118].includes(z)) return 'ng';
  if ([3, 11, 19, 37, 55, 87].includes(z)) return 'alk';
  if ([4, 12, 20, 38, 56, 88].includes(z)) return 'ae';
  if ([5, 14, 32, 33, 51, 52].includes(z)) return 'md';
  if (z >= 57 && z <= 71) return 'lan';
  if (z >= 89 && z <= 103) return 'act';
  if ([13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116].includes(z)) return 'pt';
  return 'tm';
}
let ptHi = null; // { z, color }
function drawPT(g, w, h) {
  g.fillStyle = '#0e1115'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#eef2f5'; g.font = `800 62px ${FONT}`; g.fillText('Ҷадвали даврии элементҳо', w / 2, 60);
  const mx = 46, top = 118, cw = (w - 2 * mx) / 18, ch = cw * 0.92, gap = 5;
  const rowY = (r) => top + (r <= 7 ? r - 1 : 7.35 + (r - 9)) * ch;
  const cell = (x, y, bg, num, sym, hi) => {
    if (hi) { g.save(); g.shadowColor = hi; g.shadowBlur = 46; g.fillStyle = hi; rrect(g, x - 4, y - 4, cw - gap + 8, ch - gap + 8, 14); g.fill(); g.restore(); }
    g.fillStyle = hi || bg; rrect(g, x, y, cw - gap, ch - gap, 10); g.fill();
    const lg = g.createLinearGradient(0, y, 0, y + ch); lg.addColorStop(0, 'rgba(255,255,255,.14)'); lg.addColorStop(1, 'rgba(0,0,0,.18)');
    g.fillStyle = lg; rrect(g, x, y, cw - gap, ch - gap, 10); g.fill();
    if (hi) { g.lineWidth = 5; g.strokeStyle = '#ffffff'; rrect(g, x, y, cw - gap, ch - gap, 10); g.stroke(); }
    g.fillStyle = hi ? '#0b0d10' : 'rgba(255,255,255,.78)'; g.textAlign = 'left'; g.font = `700 21px ${FONT}`; g.fillText(num, x + 9, y + 18);
    g.textAlign = 'center'; g.fillStyle = hi ? '#0b0d10' : '#ffffff'; g.font = `800 ${sym.length > 2 ? 30 : 42}px ${FONT}`; g.fillText(sym, x + (cw - gap) / 2, y + ch * 0.58);
  };
  for (let z = 1; z <= 118; z++) {
    const [c, r] = ptCell(z);
    cell(mx + (c - 1) * cw, rowY(r), PT_COL[ptCat(z)], String(z), PT_SYM[z - 1], ptHi && ptHi.z === z ? ptHi.color : null);
  }
  // ҷойҳои лантаноидҳо ва актиноидҳо
  for (const [r, txt, cat] of [[6, '57–71', 'lan'], [7, '89–103', 'act']]) {
    const x = mx + 2 * cw, y = rowY(r);
    g.globalAlpha = 0.55; g.fillStyle = PT_COL[cat]; rrect(g, x, y, cw - gap, ch - gap, 10); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#fff'; g.font = `700 22px ${FONT}`; g.fillText(txt, x + (cw - gap) / 2, y + ch / 2);
  }
  // шарҳи рангҳо (дар ҷойи холии қаторҳои 1–3)
  g.textAlign = 'left';
  PT_LEG.forEach(([k, name], i) => {
    const col = i < 5 ? 0 : 1, row = i % 5;
    const x = mx + 2.4 * cw + col * 4.9 * cw, y = top + 10 + row * ch * 0.54;
    g.fillStyle = PT_COL[k]; rrect(g, x, y, 34, 34, 7); g.fill();
    g.fillStyle = '#cfd6dc'; g.font = `700 27px ${FONT}`; g.fillText(name, x + 48, y + 18);
  });
}
let ptTex = null;
function setPTHighlight(z, color) {
  ptHi = z ? { z, color: hexCss(color) } : null;
  const c = ptTex.image; drawPT(c.getContext('2d'), c.width, c.height); ptTex.needsUpdate = true;
}

/* ---------- Шӯъла: ShaderMaterial + AdditiveBlending ---------- */
const FLAME_VS = `
uniform float uTime; uniform float uAmp;
varying float vY; varying vec3 vN; varying vec3 vV;
void main(){
  vec3 p = position; float y = p.y;
  float w1 = sin(uTime*9.0 + y*7.0)*0.55 + sin(uTime*15.3 + y*12.0 + 1.3)*0.3;
  float w2 = cos(uTime*8.1 + y*6.0)*0.55 + cos(uTime*13.7 + y*10.0 + 0.7)*0.3;
  p.x += w1*uAmp*y*y; p.z += w2*uAmp*y*y;
  p.xz *= 1.0 + 0.07*sin(uTime*19.0 + y*22.0);
  p.y *= 1.0 + 0.05*sin(uTime*11.0);
  vY = y;
  vec4 mv = modelViewMatrix*vec4(p,1.0);
  vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix*mv;
}`;
const FLAME_FS = `
uniform vec3 uColor; uniform float uInt;
varying float vY; varying vec3 vN; varying vec3 vV;
void main(){
  float fr = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  float fade = smoothstep(0.0, 0.07, vY) * (1.0 - smoothstep(0.3, 1.0, vY));
  vec3 col = mix(uColor, vec3(1.0), 0.35*(1.0-fr)*(1.0-vY));
  float a = (0.28*(1.0-fr) + 0.72*pow(fr, 1.6)) * fade * uInt;
  gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
}`;
function flameMat(int, amp, color) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: srgb3(color) }, uInt: { value: int }, uAmp: { value: amp } },
    vertexShader: FLAME_VS, fragmentShader: FLAME_FS, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
  });
}
function flameGeo() {
  const raw = []; let mx = 0;
  for (let i = 0; i <= 30; i++) { const t = i / 30, r = Math.pow(t, 0.42) * Math.pow(1 - t, 1.3); raw.push([r, t]); mx = Math.max(mx, r); }
  return new THREE.LatheGeometry(raw.map(([r, t]) => new THREE.Vector2(Math.max(r / mx, 1e-4), t)), 40);
}
const FLAME = {
  cur: { int: 0, inner: 0, h: 0.06, r: 0.012, glow: 0, light: 0, col: srgb3(BLUE) },
  tgt: { int: 0, inner: 0, h: 0.06, r: 0.012, glow: 0, light: 0, col: srgb3(BLUE) },
  mode: 'off',
};
function flameSet(mode, color = BLUE) {
  FLAME.mode = mode;
  const T = FLAME.tgt;
  if (mode === 'off') Object.assign(T, { int: 0, inner: 0, h: 0.06, r: 0.012, glow: 0, light: 0 });
  else if (mode === 'blue') Object.assign(T, { int: 0.62, inner: 1, h: 0.105, r: 0.019, glow: 0.2, light: 0.35 });
  else Object.assign(T, { int: 1.3, inner: 0.5, h: 0.17, r: 0.03, glow: 0.62, light: 1.7 });
  T.col = srgb3(mode === 'salt' ? color : BLUE);
}

/* ---------- объектҳои таби 1 (баъд аз боркунии шрифт сохта мешаванд) ---------- */
let burner, flameOuter, flameInner, flameGlow, flameLight, flameParts, sparkParts;
let tapHandle, lighter, wire, wireMat, grain, goggles, gogMats = [], gogHit, corkX, xPowder, arrow, ring, ring2, redBtn;
const P_N = 110, S_N = 46;
const pData = { life: new Float32Array(P_N), vel: new Float32Array(P_N * 3) };
const sData = { life: new Float32Array(S_N), vel: new Float32Array(S_N * 3) };
let REST_LIGHTER = null;
const BEAKER = V3(-0.32, TY, -0.22);
const XPOS = V3(0.76, TY, -0.27);

function pointsCloud(n, size, color) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos[i * 3 + 1] = -10;
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size, map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const p = new THREE.Points(geo, mat); p.frustumCulled = false; scene.add(p); return p;
}
function moundGeo(rx, ry) {
  const g = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = 1 + 0.1 * Math.sin(x * 23 + z * 17) * Math.cos(z * 19 - x * 11) + 0.05 * Math.sin(x * 51 - z * 43);
    p.setXYZ(i, x * rx * n, y * ry * (0.85 + 0.3 * (n - 0.9)), z * rx * n);
  }
  g.computeVertexNormals(); return g;
}

function buildFlameTab() {
  // Ҷадвали даврӣ дар девор
  ptTex = canvasTex(2048, 1216, drawPT);
  wallBoard(ptTex, 1.6, 0.95, 0, TY + 0.79);
  hitbox('board', 'Ҷадвали даврии элементҳо', 1.62, 0.97, 0.03, 0, TY + 0.79, WALLZ + 0.03, scene, 'Элементи санҷидашуда бо ранги шӯълааш равшан мешавад');
  for (const s of sockets.slice(0, 2)) hitbox('socket', 'Розеткаҳо', 0.09, 0.09, 0.02, s.position.x, s.position.y, s.position.z);

  // Плиткаи сафолии сафед
  box(0.3, 0.012, 0.3, std(0xf3f3ef, 0.16, 0, { envMapIntensity: 1 }), FL_X, TY + 0.006, FL_Z);
  hitbox('tile', 'Плиткаи сафолӣ', 0.3, 0.014, 0.3, FL_X, TY + 0.007, FL_Z, scene, 'Рӯи он горелка мегузоранд — миз намесӯзад');

  // Горелкаи Бунзен
  burner = new THREE.Group(); burner.position.set(FL_X, TY + 0.012, FL_Z); scene.add(burner);
  lathe([[0, 0], [0.046, 0], [0.047, 0.004], [0.041, 0.012], [0.02, 0.02], [0.012, 0.022], [0, 0.022]], std(0x1d4ea6, 0.34, 0.25), 48, burner);
  const steel = std(0xd9dee3, 0.22, 1), copper = std(0xc47a44, 0.28, 1), brass = std(0xcaa142, 0.3, 1);
  cyl(0.0095, 0.0095, 0.13, steel, 0, 0.022 + 0.065, 0, burner);
  cyl(0.0102, 0.0102, 0.006, steel, 0, 0.022 + 0.129, 0, burner); // лаби найча
  cyl(0.0118, 0.0118, 0.024, copper, 0, 0.022 + 0.02, 0, burner);  // ҳалқаи мисӣ (танзими ҳаво)
  box(0.008, 0.008, 0.002, std(0x0a0a0a, 0.9), 0, 0.042, 0.0115, burner, false); // сӯрохи ҳаво
  const inlet = cyl(0.0042, 0.0042, 0.045, brass, 0.03, 0.011, 0, burner, true, 16); inlet.rotation.z = Math.PI / 2;
  hitbox('burner', 'Горелкаи Бунзен', 0.1, 0.2, 0.1, FL_X, TY + 0.1, FL_Z, scene, 'Таги кабуд, найчаи пӯлодӣ, ҳалқаи мисӣ');

  // Шӯъла: конуси дохилӣ + шӯълаи берунӣ, glow, зарраҳо, PointLight
  const fg = flameGeo();
  flameOuter = new THREE.Mesh(fg, flameMat(0, 0.28, BLUE)); flameOuter.position.copy(FL0); flameOuter.renderOrder = 10;
  flameInner = new THREE.Mesh(fg, flameMat(0, 0.08, 0x7fc4ff)); flameInner.position.copy(FL0); flameInner.renderOrder = 11;
  flameInner.scale.set(0.0085, 0.036, 0.0085);
  scene.add(flameOuter, flameInner);
  flameGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false }));
  flameGlow.position.copy(FL0).add(V3(0, 0.05, 0)); flameGlow.renderOrder = 12; scene.add(flameGlow);
  flameLight = new THREE.PointLight(0xffffff, 0, 1.8, 2); flameLight.position.copy(FL0).add(V3(0, 0.06, 0)); scene.add(flameLight);
  flameParts = pointsCloud(P_N, 0.0065, 0xffffff);
  sparkParts = pointsCloud(S_N, 0.006, 0xffc070);

  // Крани газ (биринҷӣ, дастаки зард)
  const tapG = new THREE.Group(); tapG.position.set(0.36, TY, -0.45); scene.add(tapG);
  cyl(0.02, 0.024, 0.012, brass, 0, 0.006, 0, tapG);
  cyl(0.013, 0.013, 0.07, brass, 0, 0.047, 0, tapG);
  const noz = cyl(0.0055, 0.0055, 0.04, brass, -0.028, 0.03, 0, tapG, true, 16); noz.rotation.z = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.0058, 0.0012, 6, 16), brass); t.rotation.y = Math.PI / 2; t.position.set(-0.036 - i * 0.006, 0.03, 0); add(t, tapG); }
  tapHandle = new THREE.Group(); tapHandle.position.set(0, 0.086, 0); tapG.add(tapHandle);
  cyl(0.008, 0.008, 0.008, brass, 0, -0.002, 0, tapHandle);
  box(0.08, 0.009, 0.016, std(0xf2c12e, 0.38), 0.03, 0.004, 0, tapHandle);
  tapHandle.rotation.y = Math.PI / 2; // пӯшида: дастак ба қубур перпендикуляр
  hitbox('tap', 'Крани газ', 0.09, 0.11, 0.09, 0.36, TY + 0.055, -0.45, scene, 'Биринҷӣ, дастаки зард — 90° мегардад');

  // Шланги норинҷӣ (TubeGeometry аз CatmullRom)
  const hose = new THREE.CatmullRomCurve3([
    V3(FL_X + 0.052, TY + 0.023, FL_Z), V3(0.09, TY + 0.016, -0.06), V3(0.15, TY + 0.0065, -0.13), V3(0.22, TY + 0.0065, -0.3),
    V3(0.27, TY + 0.009, -0.42), V3(0.3, TY + 0.024, -0.45), V3(0.318, TY + 0.03, -0.45),
  ]);
  mesh(new THREE.TubeGeometry(hose, 90, 0.0058, 14), std(0xe8621c, 0.5, 0, { envMapIntensity: 0.9 }));
  hitbox('hose', 'Шланги газ', 0.3, 0.03, 0.42, 0.17, TY + 0.015, -0.25, scene, 'Резинӣ — газро аз кран ба горелка мебарад');

  // Оташгираки газӣ
  lighter = new THREE.Group(); scene.add(lighter);
  box(0.1, 0.03, 0.022, std(0x7f868d, 0.48, 0.15), 0.05, 0, 0, lighter);
  box(0.03, 0.022, 0.024, std(0x2a2d31, 0.7), 0.088, -0.004, 0, lighter);
  redBtn = box(0.024, 0.008, 0.012, std(0xd3261f, 0.4), 0.06, 0.017, 0, lighter);
  const lnoz = cyl(0.0042, 0.0036, 0.17, std(0xcfd4d9, 0.2, 1), -0.085, 0, 0, lighter, true, 16); lnoz.rotation.z = Math.PI / 2;
  REST_LIGHTER = { p: V3(0.34, TY + 0.0115, 0.17), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.35, 0)) };
  lighter.position.copy(REST_LIGHTER.p); lighter.quaternion.copy(REST_LIGHTER.q);
  hitbox('lighter', 'Оташгираки газӣ', 0.3, 0.045, 0.045, -0.035, 0, 0, lighter, 'Дастаи хокистарӣ, тугмаи сурх');

  // Симчаи нихромӣ: дастаи сурх, сими тунук, ҳалқа дар нӯг
  wire = new THREE.Group(); scene.add(wire);
  wireMat = std(0x9b988f, 0.32, 1, { emissive: 0xff3a0a, emissiveIntensity: 0 });
  box(0.014, 0.09, 0.014, std(0xc8211b, 0.45), 0, 0.045, 0, wire);
  cyl(0.004, 0.0035, 0.008, std(0xb8bec4, 0.3, 1), 0, 0.093, 0, wire, true, 12);
  cyl(0.0016, 0.0016, 0.1, wireMat, 0, 0.14, 0, wire, true, 8);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.0045, 0.0013, 8, 28), wireMat); loop.position.set(0, 0.1942, 0); add(loop, wire);
  grain = new THREE.Mesh(new THREE.SphereGeometry(0.0036, 12, 8), std(0xffffff, 0.95)); grain.position.set(0, 0.1942, 0); grain.visible = false; wire.add(grain);
  hitbox('wire', 'Симчаи нихромӣ', 0.035, 0.21, 0.035, 0, 0.1, 0, wire, 'Ҳалқа дар нӯг — барои гирифтани намак');

  // Табақчаҳои шишагии соат бо намак ва кортҳо
  const wgPts = [[0, 0], [0.02, 0.0015], [0.04, 0.0062], [0.05, 0.0108], [0.0506, 0.0118], [0.0485, 0.012], [0.038, 0.0078], [0.019, 0.0034], [0, 0.0019]];
  for (const s of SALTS) {
    const dish = lathe(wgPts, glassMat({ thickness: 0.002 }), 64, scene, false); dish.position.copy(s.pos);
    const m = mesh(moundGeo(0.026, 0.0095), std(s.powder, 0.95, 0, { bumpMap: noiseTex, bumpScale: 0.002 }), s.pos.x, s.pos.y + 0.0019, s.pos.z);
    m.rotation.y = Math.random() * 6;
    tentCard(cardTex(s.f, s.name), 0.11, 0.055, s.pos.x, s.pos.z + 0.085);
    hitbox(s.key, `${s.f} — ${s.name}`, 0.13, 0.07, 0.2, s.pos.x, TY + 0.035, s.pos.z + 0.04, scene, 'Клик — санҷиш дар шӯъла');
  }

  // Стакани HCl-и обшуда
  const bk = new THREE.Group(); bk.position.copy(BEAKER); scene.add(bk);
  lathe([[0, 0], [0.035, 0], [0.036, 0.004], [0.036, 0.085], [0.0378, 0.0885], [0.0372, 0.0895], [0.0335, 0.087], [0.0335, 0.004], [0, 0.004]], glassMat(), 64, bk, false);
  mesh(new THREE.CylinderGeometry(0.0333, 0.0333, 0.045, 48), new THREE.MeshPhysicalMaterial({ color: 0xcbdbe7, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.3 }), 0, 0.004 + 0.0225, 0, bk, false);
  const lbl = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0261f'; g.fillRect(0, 0, w, 22); g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitFont(g, 'HCl', w - 20, 58); g.fillText('HCl', w / 2, 66); fitFont(g, 'обшуда', w - 20, 24, 700); g.fillText('обшуда', w / 2, 108); });
  const lblM = new THREE.Mesh(new THREE.CylinderGeometry(0.0364, 0.0364, 0.03, 32, 1, true, -0.55, 1.1), std(0xffffff, 0.6, 0, { map: lbl })); lblM.position.y = 0.06; bk.add(lblM);
  tentCard(cardTex('HCl-и обшуда', 'барои тоза кардан', 'кислотаи хлорид'), 0.13, 0.065, BEAKER.x, BEAKER.z + 0.09);
  hitbox('hcl', 'HCl-и обшуда — барои тоза кардан', 0.09, 0.12, 0.17, BEAKER.x, TY + 0.06, BEAKER.z + 0.04, scene, 'Симчаро дар он шуста, дар шӯъла гарм мекунанд');

  // Айнаки муҳофизатии кабуд
  goggles = new THREE.Group(); goggles.position.set(0.62, TY, 0.13); goggles.rotation.y = -0.25; scene.add(goggles);
  const lensM = new THREE.MeshPhysicalMaterial({ color: 0x6fa8ff, transmission: 0.55, roughness: 0.08, thickness: 0.003, ior: 1.5, transparent: true, envMapIntensity: 1.2 });
  const rimM = std(0x1b4b94, 0.55, 0, { transparent: true }), strapM = std(0x223a66, 0.85, 0, { transparent: true });
  gogMats = [lensM, rimM, strapM];
  for (const dx of [-0.031, 0.031]) {
    const rim = new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.024, 6, 20), rimM); rim.rotation.z = Math.PI / 2; rim.scale.set(1, 1, 0.75); rim.position.set(dx, 0.024, -0.004); add(rim, goggles);
    const lens = new THREE.Mesh(new THREE.CapsuleGeometry(0.0165, 0.022, 6, 20), lensM); lens.rotation.z = Math.PI / 2; lens.scale.set(1, 1, 0.55); lens.position.set(dx, 0.024, 0.004); add(lens, goggles, false);
  }
  box(0.016, 0.01, 0.012, rimM, 0, 0.03, 0, goggles);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.0045, 8, 40, Math.PI), strapM); strap.rotation.x = -Math.PI / 2; strap.position.set(0, 0.022, -0.002); strap.scale.set(1, 1.15, 1); add(strap, goggles);
  gogHit = hitbox('goggles', 'Айнаки муҳофизатӣ', 0.16, 0.06, 0.15, 0, 0.026, -0.035, goggles, 'Пеш аз кор ҳатман пӯшед');

  // «НАМУНАИ X — номаълум»: пробирка бо пӯкак дар штатив
  const wood = std(0x8a5a36, 0.68, 0, { bumpMap: noiseTex, bumpScale: 0.001 });
  const rack = new THREE.Group(); rack.position.copy(XPOS); scene.add(rack);
  box(0.17, 0.012, 0.055, wood, 0, 0.074, 0, rack);
  box(0.17, 0.012, 0.055, wood, 0, 0.006, 0, rack);
  for (const dx of [-0.079, 0.079]) box(0.012, 0.068, 0.055, wood, dx, 0.04, 0, rack);
  for (const dx of [-0.04, 0.04]) cyl(0.0105, 0.0105, 0.0125, std(0x2a1a10, 0.9), dx, 0.074, 0, rack, false, 20); // сӯрохҳои холӣ
  const tube = lathe(tubeProfile(0.0085, 0.0075, 0.11), glassMat({ thickness: 0.0015 }), 40, rack, false); tube.position.y = 0.012;
  xPowder = mesh(new THREE.CylinderGeometry(0.0068, 0.0055, 0.012, 20), std(0xffffff, 0.95, 0, { bumpMap: noiseTex, bumpScale: 0.001 }), 0, 0.0225, 0, rack);
  corkX = cyl(0.0098, 0.0078, 0.02, std(0xa77446, 0.88, 0, { bumpMap: noiseTex, bumpScale: 0.0015 }), XPOS.x, TY + 0.012 + 0.11 + 0.004, XPOS.z, scene, true, 20);
  tentCard(cardTex('НАМУНАИ X', 'номаълум'), 0.12, 0.06, XPOS.x, XPOS.z + 0.085);
  hitbox('X', 'НАМУНАИ X — номаълум', 0.18, 0.16, 0.16, XPOS.x, TY + 0.08, XPOS.z + 0.04, scene, 'Яке аз 5 намак — бо ранги шӯъла муайян кунед');

  // Тирчаи сабзи 3D ва ҳалқаи пулсдор
  const arM = std(0x3ddc84, 0.35, 0, { emissive: 0x3ddc84, emissiveIntensity: 0.9 });
  arrow = new THREE.Group(); scene.add(arrow);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.017, 0.036, 24), arM); cone.rotation.x = Math.PI; cone.position.y = 0.018; arrow.add(cone);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.045, 16), arM); shaft.position.y = 0.058; arrow.add(shaft);
  const rgeo = new THREE.RingGeometry(1, 1.13, 56); rgeo.rotateX(-Math.PI / 2);
  ring = new THREE.Mesh(rgeo, new THREE.MeshBasicMaterial({ color: 0x3ddc84, transparent: true, depthWrite: false, toneMapped: false }));
  ring2 = new THREE.Mesh(rgeo, new THREE.MeshBasicMaterial({ color: 0x3ddc84, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false }));
  scene.add(ring, ring2);
  anchors();
  resetFlameScene();
}

function tubeProfile(ro, ri, h) {
  const pts = [];
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push([Math.max(Math.cos(a) * ro, 0), ro + Math.sin(a) * ro]); }
  pts.push([ro, h], [ro + 0.0007, h + 0.0008], [ri, h + 0.0004], [ri, ro]);
  for (let i = 10; i >= 0; i--) { const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push([Math.max(Math.cos(a) * ri, 0), ro + Math.sin(a) * ri]); }
  return pts;
}

/* ---------- ҳолатҳои симча ---------- */
const TIP = 0.1942;
function wirePose(tip, dir) {
  const d = dir.clone().normalize();
  return { p: tip.clone().addScaledVector(d, -TIP), q: new THREE.Quaternion().setFromUnitVectors(Y_UP, d) };
}
const W_REST = () => wirePose(V3(-0.12, TY + 0.0075, 0.24), V3(1, 0, 0));
const W_HAND = () => wirePose(V3(-0.07, TY + 0.36, 0.2), V3(0.3, 1, -0.12));
const W_FLAME = () => wirePose(FHOT, V3(0.6, -0.25, -0.76));
const DIP_DIR = V3(0.18, -0.8, -0.55);
let wireHeat = 0;
function wireTo(pose, dur = 0.8) { return moveTo(wire, pose.p, pose.q, dur); }

/* ---------- Қадамҳо (8) ---------- */
const STEPS1 = [
  { t: 'Айнаки муҳофизатиро пӯшед', d: 'Пеш аз кор бо оташ ва кислота чашмонро ҳифз кунед. Ба айнаки кабуд дар рӯи миз клик кунед.', target: 'goggles' },
  { t: 'Крани газро кушоед', d: 'Дастаки зарди крани газро 90° гардонед, то газ аз шланг ба горелка равад.', target: 'tap' },
  { t: 'Оташгиракро гиред', d: 'Оташгираки газиро гиред — он ба назди горелка меояд.', target: 'lighter' },
  { t: 'Горелкаи Бунзенро даргиронед', d: 'Ба горелка клик кунед: шарора, баъд шӯълаи кабуди гарм. Оташгирак ба ҷояш бармегардад.', target: 'burner' },
  { t: 'Симчаро дар шӯъла тоза кунед', d: 'Симчаи нихромиро ба шӯъла дароред. Вақте ки сурх мешавад ва шӯъла ранг намегирад, симча тоза аст.', target: 'wire' },
  { t: 'Хлориди литийро санҷед', d: 'Симчаро ба LiCl фурӯ бурда, ба шӯъла дароред ва ранги шӯъларо мушоҳида кунед.', target: 'LiCl' },
  { t: 'Симчаро дар HCl тоза кунед', d: 'Симчаро ба кислотаи хлорид фурӯ баред ва дар шӯъла гарм кунед, то намаки пештара намонад.', target: 'hcl' },
  { t: 'Намакҳои дигар ва Намунаи X-ро санҷед', d: 'Ба ҳар намак клик кунед — симча худкор дар HCl шуста мешавад. Дар охир Намунаи X-ро санҷед ва ионашро муайян кунед.', target: null },
];
const st = { step: 1 };
let sampleX = SALTS[0];
const OBS = new Map();

function target1() {
  if (st.step < 8) return STEPS1[st.step - 1].target;
  for (const k of ['NaCl', 'KCl', 'CaCl2', 'CuCl2']) if (!st.tested.has(k)) return k;
  return st.xTested ? null : 'X';
}
function stepView1() {
  if (TAB !== 1) return;
  if (st.answered) {
    setCard('Тамом ✓', 'Офарин! Санҷиши шӯъла анҷом ёфт', 'Шумо панҷ намакро санҷидед ва ионро дар Намунаи X муайян кардед. Барои такрор «Аз нав оғоз кардан»-ро пахш кунед.', 1);
    setArrow(null); return;
  }
  const s = STEPS1[st.step - 1];
  let prog = (st.step - 1) / 8;
  if (st.step === 8) prog = (7 + (['NaCl', 'KCl', 'CaCl2', 'CuCl2'].filter((k) => st.tested.has(k)).length + (st.xTested ? 1 : 0)) / 5) / 8;
  setCard(`Қадами ${st.step} аз 8`, s.t, s.d, prog);
  setArrow(st.busy ? ARROW_KEY : target1());
}

/* тирча */
const ANCH = {};
let ARROW_KEY = null;
function anchors() {
  const a = (top, ring, r) => ({ top, ring, r });
  Object.assign(ANCH, {
    goggles: a(V3(0.62, TY + 0.075, 0.13), V3(0.62, TY + 0.002, 0.12), 0.085),
    tap: a(V3(0.36, TY + 0.13, -0.45), V3(0.36, TY + 0.002, -0.45), 0.05),
    lighter: a(V3(0.3, TY + 0.06, 0.18), V3(0.3, TY + 0.002, 0.182), 0.14),
    burner: a(V3(FL_X, TY + 0.26, FL_Z), V3(FL_X, TY + 0.0125, FL_Z), 0.06),
    wire: a(V3(-0.22, TY + 0.07, 0.24), V3(-0.217, TY + 0.002, 0.24), 0.11),
    hcl: a(V3(BEAKER.x, TY + 0.16, BEAKER.z), V3(BEAKER.x, TY + 0.002, BEAKER.z), 0.055),
    X: a(V3(XPOS.x, TY + 0.22, XPOS.z), V3(XPOS.x, TY + 0.002, XPOS.z), 0.075),
  });
  for (const s of SALTS) ANCH[s.key] = a(V3(s.pos.x, TY + 0.08, s.pos.z), V3(s.pos.x, TY + 0.002, s.pos.z), 0.06);
}
function setArrow(k) {
  ARROW_KEY = k;
  const on = !!k && TAB === 1;
  arrow.visible = ring.visible = ring2.visible = on;
  if (!on) return;
  const A = ANCH[k];
  arrow.userData.base = A.top; ring.position.copy(A.ring); ring2.position.copy(A.ring); ring.userData.r = A.r; ring2.scale.setScalar(A.r);
}

/* ---------- амалҳо ---------- */
async function act(fn) {
  ARROW_KEY = null; st.busy = true; stepView1();
  try { await fn(); } finally { st.busy = false; stepView1(); }
}
function onClick1(k) {
  if (st.busy) return;
  const salt = SALTS.find((s) => s.key === k);
  if (!salt && !['goggles', 'tap', 'lighter', 'burner', 'wire', 'hcl', 'X'].includes(k)) return;
  if (k !== 'goggles' && !st.goggles) return warn('Аввал айнаки муҳофизатиро пӯшед.');
  switch (k) {
    case 'goggles': if (!st.goggles) act(doGoggles); return;
    case 'tap': if (st.gas) return toast('Крани газ аллакай кушода аст.'); act(doTap); return;
    case 'lighter':
      if (!st.gas) return warn('Аввал крани газро кушоед.');
      if (st.lit) return toast('Горелка аллакай месӯзад.');
      if (st.lighter) return toast('Оташгирак дар даст аст — ба горелка клик кунед.');
      act(doLighter); return;
    case 'burner':
      if (st.lit) return toast('Горелка аллакай месӯзад.');
      if (!st.gas) return warn('Аввал крани газро кушоед.');
      if (!st.lighter) return warn('Аввал оташгиракро гиред.');
      act(doIgnite); return;
    case 'wire':
      if (!st.lit) return warn('Аввал горелкаи Бунзенро даргиронед.');
      if (st.step === 5) { act(doCleanInFlame); return; }
      if (st.step === 7) return warn('Симчаро дар HCl тоза кунед — ба стакани HCl клик кунед.');
      return toast('Барои санҷиш ба табақчаи намак клик кунед.', 0x9fc3ff);
    case 'hcl':
      if (!st.lit) return warn('Аввал горелкаи Бунзенро даргиронед.');
      if (st.step < 6) return warn('Аввал симчаро дар шӯъла тоза кунед.');
      if (st.step === 6) return warn('Аввал хлориди литийро (LiCl) санҷед.');
      if (!st.dirty) return toast('Симча тоза аст — намакро санҷед.', 0x9fc3ff);
      act(async () => { await doWash(); if (st.step === 7) st.step = 8; }); return;
    case 'X':
      if (st.step < 8) return warn('Намунаи X-ро дар қадами 8 санҷед.');
      if (st.xTested) return toast('Намунаи X санҷида шуд — ба савол дар панели рост ҷавоб диҳед.', 0x9fc3ff);
      act(() => doTest(sampleX, true)); return;
    default:
      if (!st.lit) return warn('Аввал горелкаи Бунзенро даргиронед.');
      if (st.step < 6) return warn('Аввал симчаро дар шӯъла тоза кунед.');
      if (st.step === 6 && k !== 'LiCl') return warn('Аввал хлориди литийро (LiCl) санҷед.');
      if (st.step === 7) return warn('Аввал симчаро дар HCl тоза кунед.');
      act(() => doTest(salt, false));
  }
}

async function doGoggles() {
  const p0 = goggles.position.clone(), s0 = goggles.scale.clone();
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  const p1 = camera.position.clone().addScaledVector(dir, 0.14).add(V3(0, -0.02, 0));
  const q0 = goggles.quaternion.clone(), q1 = camera.quaternion.clone();
  ARROW_KEY = null; setArrow(null);
  await tween(1.0, (k) => {
    goggles.position.lerpVectors(p0, p1, k); goggles.quaternion.slerpQuaternions(q0, q1, k);
    goggles.scale.copy(s0).multiplyScalar(1 + 1.6 * k);
    const o = 1 - clamp((k - 0.45) / 0.55, 0, 1); gogMats.forEach((m) => { m.opacity = o; });
  });
  goggles.visible = false;
  const i = hits.indexOf(gogHit); if (i >= 0) hits.splice(i, 1);
  $('#gFrame').classList.add('on');
  st.goggles = true; st.step = 2;
  toast('Айнак пӯшида шуд — чашмон ҳифз шуданд.', 0x6fa8ff);
}
async function doTap() {
  await tween(0.6, (k) => { tapHandle.rotation.y = (Math.PI / 2) * (1 - k); });
  st.gas = true; st.step = 3;
  toast('Крани газ кушода шуд. Горелкаро зуд даргиронед.', 0xf2c12e);
}
const LT_TIP = () => FL0.clone().add(V3(0.017, 0.006, 0.012));
function lighterPose(tip, dir) {
  const d = dir.clone().normalize();
  return { p: tip.clone().addScaledVector(d, -0.17), q: new THREE.Quaternion().setFromUnitVectors(V3(-1, 0, 0), d) };
}
async function doLighter() {
  const hand = lighterPose(V3(0.16, TY + 0.26, 0.1), V3(-0.8, -0.25, -0.4));
  const hold = lighterPose(LT_TIP().add(V3(0.03, 0.03, 0.02)), V3(-0.75, -0.32, -0.38));
  await moveTo(lighter, hand.p, hand.q, 0.7);
  await moveTo(lighter, hold.p, hold.q, 0.6);
  st.lighter = true; st.step = 4;
  toast('Оташгирак дар даст. Акнун ба горелка клик кунед.', 0x9fc3ff);
}
async function doIgnite() {
  const at = lighterPose(LT_TIP(), V3(-0.75, -0.32, -0.38));
  await moveTo(lighter, at.p, at.q, 0.35);
  redBtn.position.y = 0.013;
  sparkBurst(LT_TIP());
  await wait(0.22);
  flameSet('blue'); st.lit = true;
  redBtn.position.y = 0.017;
  await wait(0.45);
  const hand = lighterPose(V3(0.16, TY + 0.26, 0.1), V3(-0.8, -0.25, -0.4));
  await moveTo(lighter, hand.p, hand.q, 0.55);
  await moveTo(lighter, REST_LIGHTER.p, REST_LIGHTER.q, 0.6);
  st.lighter = false; st.step = 5;
  toast('Горелка даргиронда шуд — шӯълаи кабуди гарм.', BLUE);
}
async function heatInFlame(sec) {
  await wireTo(W_FLAME(), 0.9);
  wireHeat = 1; await wait(sec); wireHeat = 0;
}
async function doCleanInFlame() {
  await wireTo(W_HAND(), 0.7);
  await heatInFlame(3.0);
  await wireTo(W_HAND(), 0.7); await wireTo(W_REST(), 0.7);
  st.dirty = false; st.step = 6;
  toast('Симча тоза шуд: дар шӯъла сурх шуд, вале ранги шӯъла иваз нашуд.', 0xff6a3a);
}
async function doWash() {
  setArrow('hcl'); ARROW_KEY = 'hcl';
  const above = wirePose(BEAKER.clone().add(V3(0, 0.13, 0)), V3(0.05, -0.95, -0.3));
  const dip = wirePose(BEAKER.clone().add(V3(0, 0.028, 0)), V3(0.05, -0.95, -0.3));
  await wireTo(W_HAND(), 0.6);
  await wireTo(above, 0.6); await wireTo(dip, 0.45); await wait(0.4); await wireTo(above, 0.45);
  await heatInFlame(1.6);
  st.dirty = false;
  toast('Симча дар HCl шуста ва дар шӯъла гарм карда шуд — тоза аст.', 0x9fc3ff);
}
async function doTest(salt, isX) {
  if (st.dirty) { toast('Симча ифлос аст — аввал дар HCl шуста мешавад…', 0x9fc3ff); await doWash(); await wireTo(W_HAND(), 0.5); }
  ARROW_KEY = isX ? 'X' : salt.key; setArrow(ARROW_KEY);
  grain.material.color.setHex(salt.powder);
  await wireTo(W_HAND(), 0.6);
  if (isX) {
    const d = V3(0, -1, 0.04);
    const above = wirePose(XPOS.clone().add(V3(0, 0.215, -0.002)), d), dip = wirePose(XPOS.clone().add(V3(0, 0.026, -0.002)), d);
    const c0 = corkX.position.clone(), cUp = c0.clone().add(V3(0, 0.05, 0)), cDown = V3(XPOS.x + 0.06, TY + 0.0098, XPOS.z + 0.03);
    await tween(0.35, (k) => corkX.position.lerpVectors(c0, cUp, k));
    await tween(0.35, (k) => { corkX.position.lerpVectors(cUp, cDown, k); corkX.rotation.z = (Math.PI / 2) * k; });
    await wireTo(above, 0.6); await wireTo(dip, 0.55);
    grain.visible = true; await wait(0.3);
    await wireTo(above, 0.5);
    tween(0.6, (k) => { corkX.position.lerpVectors(cDown, c0, k); corkX.rotation.z = (Math.PI / 2) * (1 - k); });
  } else {
    const above = wirePose(salt.pos.clone().add(V3(0, 0.065, 0)), DIP_DIR), dip = wirePose(salt.pos.clone().add(V3(0, 0.0085, 0)), DIP_DIR);
    await wireTo(above, 0.6); await wireTo(dip, 0.45);
    grain.visible = true; await wait(0.3);
    await wireTo(above, 0.4);
  }
  await wireTo(W_FLAME(), 0.85);
  flameSet('salt', salt.color); wireHeat = 1;
  await tween(3.4, (k) => grain.scale.setScalar(1 - 0.8 * k), (k) => k);
  grain.visible = false; grain.scale.setScalar(1);
  flameSet('blue'); wireHeat = 0;
  addObs(isX ? 'X' : salt.key, isX ? 'Намунаи X' : salt.f, salt);
  toast(isX ? `Намунаи X — шӯълаи ${salt.cname}` : `${salt.el} — шӯълаи ${salt.cname}`, salt.color, 4200);
  await wireTo(W_HAND(), 0.7); await wireTo(W_REST(), 0.7);
  st.dirty = true;
  if (isX) { st.xTested = true; showQuiz(); }
  else { st.tested.add(salt.key); setPTHighlight(salt.z, salt.color); if (st.step === 6) st.step = 7; }
}

/* ---------- шарора ҳангоми даргирондан ---------- */
function sparkBurst(at) {
  const pos = sparkParts.geometry.attributes.position.array;
  for (let i = 0; i < S_N; i++) {
    pos[i * 3] = at.x; pos[i * 3 + 1] = at.y; pos[i * 3 + 2] = at.z;
    const a = Math.random() * Math.PI * 2, u = Math.random() * 0.9 + 0.1, s = 0.25 + Math.random() * 0.55;
    sData.vel[i * 3] = Math.cos(a) * u * s; sData.vel[i * 3 + 1] = (Math.random() * 0.8 + 0.2) * s; sData.vel[i * 3 + 2] = Math.sin(a) * u * s;
    sData.life[i] = 0.18 + Math.random() * 0.25;
  }
  sparkParts.geometry.attributes.position.needsUpdate = true;
}

/* ---------- мушоҳидаҳо ва савол ---------- */
function addObs(key, label, salt) {
  OBS.set(key, { label, salt });
  const ul = $('#obs'); ul.replaceChildren();
  for (const [k, o] of OBS) {
    const li = document.createElement('li');
    const dot = document.createElement('i'); dot.style.background = dot.style.color = hexCss(o.salt.color);
    const b = document.createElement('b'); b.textContent = o.label;
    li.append(dot, b, document.createTextNode(' — ' + (k === 'X' ? 'шӯълаи ' : '') + o.salt.cname));
    ul.append(li);
  }
}
function showQuiz() {
  const box = $('#quiz'), wrap = $('#qbtns'); box.hidden = false; $('#quizRes').textContent = '';
  wrap.replaceChildren();
  for (const s of SALTS) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = s.ion;
    b.addEventListener('click', () => answer(s, b));
    wrap.append(b);
  }
  box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function answer(s, btn) {
  if (st.answered) return;
  const ok = s.key === sampleX.key;
  for (const b of $('#qbtns').children) { b.disabled = true; if (b.textContent === sampleX.ion) b.classList.add('ok'); }
  if (!ok) btn.classList.add('bad');
  $('#quizRes').textContent = ok
    ? `✅ Дуруст! Шӯълаи ${sampleX.cname} — ин иони ${sampleX.ion} (${sampleX.name}) аст.`
    : `❌ Нодуруст. Шӯъла ${sampleX.cname} буд — ин иони ${sampleX.ion} (${sampleX.name}) аст.`;
  st.answered = true;
  setPTHighlight(sampleX.z, sampleX.color);
  toast(ok ? 'Офарин! Ҷавоб дуруст аст.' : 'Ҷавоби дуруст: ' + sampleX.ion, ok ? 0x3ddc84 : 0xff8a7a);
  stepView1();
}

/* ---------- аз нав ---------- */
function resetFlameScene() {
  Object.assign(st, { step: 1, goggles: false, gas: false, lighter: false, lit: false, dirty: false, tested: new Set(), xTested: false, answered: false, busy: false });
  sampleX = SALTS[Math.floor(Math.random() * SALTS.length)];
  xPowder.material.color.setHex(sampleX.powder);
  goggles.visible = true; goggles.position.set(0.62, TY, 0.13); goggles.rotation.set(0, -0.25, 0); goggles.scale.setScalar(1);
  gogMats.forEach((m) => { m.opacity = 1; });
  if (!hits.includes(gogHit)) hits.push(gogHit);
  $('#gFrame').classList.remove('on');
  tapHandle.rotation.y = Math.PI / 2;
  lighter.position.copy(REST_LIGHTER.p); lighter.quaternion.copy(REST_LIGHTER.q);
  const r = W_REST(); wire.position.copy(r.p); wire.quaternion.copy(r.q);
  grain.visible = false; wireHeat = 0;
  flameSet('off');
  OBS.clear(); $('#obs').innerHTML = '<li class="empty">Ҳоло холӣ — намакҳоро дар шӯъла санҷед.</li>';
  $('#quiz').hidden = true;
  setPTHighlight(null);
  stepView1();
}

/* ---------- навсозии ҳар кадр ---------- */
let fTime = 0;
function updateFlame(dt) {
  fTime += dt;
  const C = FLAME.cur, T = FLAME.tgt, k = 1 - Math.exp(-dt * 6);
  for (const p of ['int', 'inner', 'h', 'r', 'glow', 'light']) C[p] = lerp(C[p], T[p], k);
  C.col.lerp(T.col, 1 - Math.exp(-dt * 8));
  const on = C.int > 0.01;
  flameOuter.visible = flameInner.visible = flameGlow.visible = on;
  const flick = 0.86 + 0.14 * Math.sin(fTime * 23) * Math.sin(fTime * 7.3 + 1) + 0.08 * Math.sin(fTime * 41);
  if (on) {
    const u = flameOuter.material.uniforms; u.uTime.value = fTime; u.uInt.value = C.int; u.uColor.value.copy(C.col);
    const ui = flameInner.material.uniforms; ui.uTime.value = fTime * 1.3; ui.uInt.value = C.inner * 1.2;
    flameOuter.scale.set(C.r, C.h * (0.96 + 0.06 * flick), C.r);
    flameGlow.material.color.setRGB(C.col.x, C.col.y, C.col.z, THREE.SRGBColorSpace);
    flameGlow.material.opacity = C.glow * flick;
    const gs = 0.14 + C.glow * 0.42; flameGlow.scale.set(gs, gs * 1.25, 1);
    flameGlow.position.y = FL0.y + C.h * 0.45;
  }
  flameLight.color.setRGB(C.col.x, C.col.y, C.col.z, THREE.SRGBColorSpace);
  flameLight.intensity = C.light * flick;
  // зарраҳо
  const pos = flameParts.geometry.attributes.position.array;
  const rate = !on ? 0 : FLAME.mode === 'salt' ? 120 : 26;
  let spawn = rate * dt + (Math.random() < (rate * dt) % 1 ? 1 : 0);
  for (let i = 0; i < P_N; i++) {
    if (pData.life[i] > 0) {
      pData.life[i] -= dt;
      pos[i * 3] += pData.vel[i * 3] * dt; pos[i * 3 + 1] += pData.vel[i * 3 + 1] * dt; pos[i * 3 + 2] += pData.vel[i * 3 + 2] * dt;
      if (pData.life[i] <= 0) pos[i * 3 + 1] = -10;
    } else if (spawn >= 1) {
      spawn--;
      const a = Math.random() * Math.PI * 2, rr = Math.random() * C.r * 0.8;
      pos[i * 3] = FL0.x + Math.cos(a) * rr; pos[i * 3 + 1] = FL0.y + C.h * (0.25 + Math.random() * 0.45); pos[i * 3 + 2] = FL0.z + Math.sin(a) * rr;
      pData.vel[i * 3] = (Math.random() - 0.5) * 0.05; pData.vel[i * 3 + 1] = 0.12 + Math.random() * 0.22; pData.vel[i * 3 + 2] = (Math.random() - 0.5) * 0.05;
      pData.life[i] = 0.25 + Math.random() * 0.45;
    }
  }
  flameParts.geometry.attributes.position.needsUpdate = true;
  flameParts.material.color.setRGB(C.col.x, C.col.y, C.col.z, THREE.SRGBColorSpace);
  flameParts.material.opacity = FLAME.mode === 'salt' ? 0.95 : 0.45;
  // шарораҳо
  const sp = sparkParts.geometry.attributes.position.array; let any = false;
  for (let i = 0; i < S_N; i++) {
    if (sData.life[i] <= 0) continue;
    any = true; sData.life[i] -= dt; sData.vel[i * 3 + 1] -= 2.2 * dt;
    sp[i * 3] += sData.vel[i * 3] * dt; sp[i * 3 + 1] += sData.vel[i * 3 + 1] * dt; sp[i * 3 + 2] += sData.vel[i * 3 + 2] * dt;
    if (sData.life[i] <= 0) sp[i * 3 + 1] = -10;
  }
  if (any) sparkParts.geometry.attributes.position.needsUpdate = true;
  // симча дар шӯъла сурх мешавад
  wireMat.emissiveIntensity = lerp(wireMat.emissiveIntensity, wireHeat * (3.4 + 0.8 * flick), 1 - Math.exp(-dt * (wireHeat ? 2.5 : 1.5)));
  // тирча ва ҳалқа
  if (arrow.visible) {
    const b = arrow.userData.base; arrow.position.set(b.x, b.y + 0.012 * Math.sin(fTime * 3.2), b.z);
    arrow.rotation.y += dt * 1.4;
    const ph = (fTime * 0.85) % 1; ring.scale.setScalar(ring.userData.r * (1 + 0.55 * ph)); ring.material.opacity = 0.9 * (1 - ph);
  }
}
