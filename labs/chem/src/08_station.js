
/* =====================================================================
   МИЗИ 2 (дар ҳамон ҳуҷра, ба девори рост часпида): САНҶИШИ ШӮЪЛА ВА КИСЛОТА/ИШҚОР
   Ҳама дар гурӯҳи ST (координатаҳои маҳаллӣ: y = 0 — рӯи миз, −z — девор, +x — ба тарафи харита).
   ST −90° давр мезанад: маҳаллӣ (x, y, z) → ҷаҳонӣ (ST.x − z, ST.y + y, ST.z + x).
   Намудҳои камера: setView('flame') ва setView('titr').
   ===================================================================== */
const ST_POS = new THREE.Vector3(RX - 0.46, TABLE_H, -0.3);
/** Ҳолатҳои камера барои мизи 2 (аз viewPose дар 07_sim.js даъват мешавад). */
function stationPose(id) {
  const P = (x, y, z) => new THREE.Vector3(ST_POS.x - z, ST_POS.y + y, ST_POS.z + x);
  if (id === 'titr') return [P(0.5, 0.92, 1.05), P(0.66, 0.42, -0.12)];
  return [P(-0.16, 0.95, 1.36), P(-0.16, 0.32, -0.14)];
}
{
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const Y_UP = V3(0, 1, 0);
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const hex = (h) => '#' + h.toString(16).padStart(6, '0');
  const fmt2 = (n, d = 2) => n.toFixed(d).replace('.', ',');
  const sw = (pts) => pts.map(([r, y]) => new THREE.Vector2(r, y));

  const ST = new THREE.Group(); ST.position.copy(ST_POS); ST.rotation.y = -Math.PI / 2; scene.add(ST);
  const lathe = (pts, mat, parent = ST, seg = 64, cast = true) => mesh(new THREE.LatheGeometry(sw(pts), seg), mat, parent, 0, 0, 0, cast);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const stHits = [];
  function hit(key, name, desc, w, h, d, x, y, z, parent = ST) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hitMat);
    m.position.set(x, y, z); m.userData.stKey = key; parent.add(m); stHits.push(m); tip(m, name, desc);
    return m;
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function fit(g, text, maxW, size, wgt = 800) { let s = size; do { g.font = FONT(wgt, s); s -= 2; } while (g.measureText(text).width > maxW && s > 10); }
  /** canvasTex бо координатаҳои пурра (canvasTex худаш 2× аст) */
  const tex2 = (W, H, draw, opt = {}) => canvasTex(W / 2, H / 2, (g) => { g.save(); g.scale(0.5, 0.5); draw(g, W, H); g.restore(); }, { text: true, ...opt });
  const noise = canvasTex(64, 64, (g, w, h) => { const im = g.createImageData(w * 2, h * 2); for (let i = 0; i < im.data.length; i += 4) { const v = 100 + Math.random() * 110; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }, { srgb: false, repeat: [1, 1], aniso: 1 });
  const glow = glowTex('255,255,255', 0.3);

  /* ---------- аниматсияҳо ---------- */
  const tws = [];
  const tw = (dur, fn, e = easeIO) => new Promise((res) => tws.push({ t: 0, dur: Math.max(0.01, RM ? Math.min(dur, 0.25) : dur), fn, e, res }));
  const wait = (s) => tw(s, () => {});
  function moveTo(obj, p, q, dur) { const p0 = obj.position.clone(), q0 = obj.quaternion.clone(); return tw(dur, (k) => { obj.position.lerpVectors(p0, p, k); obj.quaternion.slerpQuaternions(q0, q, k); }); }

  /* ---------- мизи 2 ---------- */
  {
    const top = new THREE.Mesh(new RoundedBoxGeometry(2.02, 0.04, 0.92, 3, 0.006), MP({ color: 0x0a0a0b, roughness: 0.25, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.14 }));
    top.position.set(0, -0.02, 0); sh(top); ST.add(top);
    const cream = M(0xeadfc6, 0.55), plinth = M(0x2a2622, 0.7), handle = M(0xb8bcc0, 0.3, 0.85);
    box(1.96, TABLE_H - 0.12, 0.84, cream, ST, 0, -0.04 - (TABLE_H - 0.12) / 2, -0.02);
    box(1.9, 0.08, 0.78, plinth, ST, 0, -TABLE_H + 0.04, -0.04, false);
    for (let x = -0.98 + 0.49; x < 0.98; x += 0.49) box(0.004, TABLE_H - 0.14, 0.004, M(0xcfc4ab, 0.6), ST, x, -0.05 - (TABLE_H - 0.14) / 2, 0.4, false);
    for (const x of [-0.735, -0.245, 0.245, 0.735]) box(0.14, 0.012, 0.02, handle, ST, x, -0.12, 0.41);
    // панели қафо (бо тахтаҳо)
    box(2.02, 1.12, 0.025, M(0x25292d, 0.85), ST, 0, 0.56, -0.435);
    box(2.04, 0.03, 0.06, M(0x1a1d20, 0.6, 0.3), ST, 0, 1.13, -0.42);
    tip(top, 'Мизи 2: санҷиши шӯъла ва кислота/ишқор', 'Тугмаҳои «🔥 Шӯъла» ва «🧫 pH» камераро ба ин ҷо меоранд');
    // розеткаҳо дар панел
    for (const x of [0.02, 0.11]) {
      const g = new THREE.Group(); g.position.set(x, 0.2, -0.42); ST.add(g);
      box(0.08, 0.08, 0.012, M(0xe8e7e2, 0.38), g, 0, 0, 0, false);
      for (const dx of [-0.009, 0.009]) { const h = cyl(0.0024, 0.0024, 0.006, M(0x111111, 0.6), g, dx, 0, 0.007, 12); h.rotation.x = Math.PI / 2; }
      tip(g, 'Розетка');
    }
  }
  function board(texture, w, h, x, y, name, desc) {
    const g = new THREE.Group(); g.position.set(x, y, -0.418); ST.add(g);
    const fr = M(0x9aa3ab, 0.32, 1);
    for (const [bw, bh, bx, by] of [[w + 0.04, 0.018, 0, h / 2 + 0.009], [w + 0.04, 0.018, 0, -h / 2 - 0.009], [0.018, h + 0.04, w / 2 + 0.009, 0], [0.018, h + 0.04, -w / 2 - 0.009, 0]]) box(bw, bh, 0.02, fr, g, bx, by, 0.004);
    const face = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: texture, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 0.55, roughness: 0.6 }), g, 0, 0, 0.006, false);
    tip(face, name, desc);
    return face;
  }

  /* =====================================================================
     ТАБИ 1: САНҶИШИ ШӮЪЛА
     ===================================================================== */
  const FX = -0.28, FZ = -0.1, BURNER_TOP = 0.012 + 0.022 + 0.13;
  const FL0 = V3(FX, BURNER_TOP, FZ), FHOT = V3(FX, BURNER_TOP + 0.042, FZ);
  const BLUE = 0x4c7cff;
  const SALTS = [
    { key: 'LiCl', f: 'LiCl', name: 'Хлориди литий', el: 'Литий', ion: 'Li⁺', z: 3, color: 0xff2348, cname: 'сурхи қирмизӣ', powder: 0xf3f1ec },
    { key: 'NaCl', f: 'NaCl', name: 'Хлориди натрий', el: 'Натрий', ion: 'Na⁺', z: 11, color: 0xffb21a, cname: 'зарди норинҷии дурахшон', powder: 0xf8f8f5 },
    { key: 'KCl', f: 'KCl', name: 'Хлориди калий', el: 'Калий', ion: 'K⁺', z: 19, color: 0xb07cff, cname: 'бунафши лилӣ', powder: 0xf1f1f5 },
    { key: 'CaCl2', f: 'CaCl₂', name: 'Хлориди калсий', el: 'Калсий', ion: 'Ca²⁺', z: 20, color: 0xff6424, cname: 'норинҷии хиштӣ', powder: 0xeeebe4 },
    { key: 'CuCl2', f: 'CuCl₂', name: 'Хлориди мис (II)', el: 'Мис', ion: 'Cu²⁺', z: 29, color: 0x2ee89e, cname: 'кабуду сабз', powder: 0x3aa69e },
  ];
  SALTS.forEach((s, i) => { s.pos = V3(-0.94 + i * 0.11, 0, 0.0); });
  const BEAKER = V3(-0.56, 0, -0.27), XPOS = V3(0.14, 0, -0.27);

  // Ҷадвали даврӣ (118 элемент)
  const SYM = ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe ' +
    'Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' ');
  const PCOL = { alk: '#c4473f', ae: '#d4832e', tm: '#3b6ea6', pt: '#4f8a63', md: '#3a9a90', nm: '#77a83a', hal: '#2e9bcc', ng: '#8559c2', lan: '#ad5896', act: '#9c4c6b' };
  const PLEG = [['alk', 'Металлҳои ишқорӣ'], ['ae', 'Металлҳои ишқорзаминӣ'], ['tm', 'Металлҳои гузариш'], ['pt', 'Металлҳои дигар'], ['md', 'Металлоидҳо'], ['nm', 'Ғайриметаллҳо'], ['hal', 'Галогенҳо'], ['ng', 'Газҳои инертӣ'], ['lan', 'Лантаноидҳо'], ['act', 'Актиноидҳо']];
  const cellOf = (z) => z === 1 ? [1, 1] : z === 2 ? [18, 1] : z <= 10 ? (z <= 4 ? [z - 2, 2] : [z + 8, 2]) : z <= 18 ? (z <= 12 ? [z - 10, 3] : [z, 3]) : z <= 36 ? [z - 18, 4] : z <= 54 ? [z - 36, 5]
    : z <= 56 ? [z - 54, 6] : z <= 71 ? [z - 54, 9] : z <= 86 ? [z - 68, 6] : z <= 88 ? [z - 86, 7] : z <= 103 ? [z - 86, 10] : [z - 100, 7];
  const catOf = (z) => [1, 6, 7, 8, 15, 16, 34].includes(z) ? 'nm' : [9, 17, 35, 53, 85, 117].includes(z) ? 'hal' : [2, 10, 18, 36, 54, 86, 118].includes(z) ? 'ng'
    : [3, 11, 19, 37, 55, 87].includes(z) ? 'alk' : [4, 12, 20, 38, 56, 88].includes(z) ? 'ae' : [5, 14, 32, 33, 51, 52].includes(z) ? 'md' : z >= 57 && z <= 71 ? 'lan'
    : z >= 89 && z <= 103 ? 'act' : [13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116].includes(z) ? 'pt' : 'tm';
  let ptHi = null;
  const ptTex = tex2(2048, 1216, (g, w, h) => {
    g.fillStyle = '#0e1115'; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#eef2f5'; g.font = FONT(800, 62); g.fillText('Ҷадвали даврии элементҳо', w / 2, 60);
    const mx = 46, top = 118, cw = (w - 2 * mx) / 18, ch = cw * 0.92, gap = 5;
    const rowY = (r) => top + (r <= 7 ? r - 1 : 7.35 + (r - 9)) * ch;
    const cell = (x, y, bg, num, sym, hi) => {
      if (hi) { g.save(); g.shadowColor = hi; g.shadowBlur = 46; g.fillStyle = hi; rr(g, x - 4, y - 4, cw - gap + 8, ch - gap + 8, 14); g.fill(); g.restore(); }
      g.fillStyle = hi || bg; rr(g, x, y, cw - gap, ch - gap, 10); g.fill();
      const lg = g.createLinearGradient(0, y, 0, y + ch); lg.addColorStop(0, 'rgba(255,255,255,.14)'); lg.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = lg; rr(g, x, y, cw - gap, ch - gap, 10); g.fill();
      if (hi) { g.lineWidth = 5; g.strokeStyle = '#fff'; rr(g, x, y, cw - gap, ch - gap, 10); g.stroke(); }
      g.fillStyle = hi ? '#0b0d10' : 'rgba(255,255,255,.8)'; g.textAlign = 'left'; g.font = FONT(700, 21); g.fillText(num, x + 9, y + 18);
      g.textAlign = 'center'; g.fillStyle = hi ? '#0b0d10' : '#fff'; g.font = FONT(800, sym.length > 2 ? 30 : 42); g.fillText(sym, x + (cw - gap) / 2, y + ch * 0.58);
    };
    for (let z = 1; z <= 118; z++) { const [c, r] = cellOf(z); cell(mx + (c - 1) * cw, rowY(r), PCOL[catOf(z)], String(z), SYM[z - 1], ptHi && ptHi.z === z ? ptHi.color : null); }
    for (const [r, txt, cat] of [[6, '57–71', 'lan'], [7, '89–103', 'act']]) {
      const x = mx + 2 * cw, y = rowY(r); g.globalAlpha = 0.55; g.fillStyle = PCOL[cat]; rr(g, x, y, cw - gap, ch - gap, 10); g.fill(); g.globalAlpha = 1;
      g.fillStyle = '#fff'; g.font = FONT(700, 22); g.fillText(txt, x + (cw - gap) / 2, y + ch / 2);
    }
    g.textAlign = 'left';
    PLEG.forEach(([k, name], i) => { const x = mx + 2.4 * cw + (i < 5 ? 0 : 4.9 * cw), y = top + 10 + (i % 5) * ch * 0.54; g.fillStyle = PCOL[k]; rr(g, x, y, 34, 34, 7); g.fill(); g.fillStyle = '#cfd6dc'; g.font = FONT(700, 27); g.fillText(name, x + 48, y + 18); });
  });
  const setPT = (z, color) => { ptHi = z ? { z, color: hex(color) } : null; ptTex.userData.redraw(); };
  board(ptTex, 0.98, 0.582, -0.45, 0.72, 'Ҷадвали даврии элементҳо', 'Элементи санҷидашуда бо ранги шӯълааш равшан мешавад');

  // Кортҳои рӯи миз («хаймача»)
  function card(big, small, small2) {
    return tex2(512, 256, (g, w, h) => {
      g.fillStyle = '#f2efe7'; g.fillRect(0, 0, w, h); g.fillStyle = '#e4dfd2'; g.fillRect(0, h - 18, w, 18);
      g.strokeStyle = '#cfc8b8'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#151a1f';
      fit(g, big, w - 48, small2 ? 84 : 112); g.fillText(big, w / 2, small2 ? h * 0.33 : h * 0.4);
      g.fillStyle = '#4a535c'; fit(g, small, w - 40, 40, 700); g.fillText(small, w / 2, small2 ? h * 0.64 : h * 0.77);
      if (small2) { fit(g, small2, w - 40, 34, 600); g.fillStyle = '#6a737c'; g.fillText(small2, w / 2, h * 0.84); }
    });
  }
  function tent(texture, w, h, x, z) {
    const g = new THREE.Group(); const a = 0.32;
    const f = mesh(new THREE.PlaneGeometry(w, h), M(0xffffff, 0.75, 0, { map: texture }), g, 0, (h * Math.cos(a)) / 2, (h * Math.sin(a)) / 2); f.rotation.x = -a;
    const b = mesh(new THREE.PlaneGeometry(w, h), M(0xe9e4d8, 0.8), g, 0, (h * Math.cos(a)) / 2, -(h * Math.sin(a)) / 2); b.rotation.set(a, Math.PI, 0);
    g.position.set(x, 0, z); ST.add(g); return g;
  }

  // Плиткаи сафолӣ ва горелкаи Бунзен
  box(0.26, 0.012, 0.26, MP({ color: 0xf3f3ef, roughness: 0.16, clearcoat: 0.6 }), ST, FX, 0.006, FZ);
  hit('tile', 'Плиткаи сафолӣ', 'Рӯи он горелка мегузоранд — миз намесӯзад', 0.26, 0.014, 0.26, FX, 0.007, FZ);
  const steel = M(0xd9dee3, 0.22, 1), copper = M(0xc47a44, 0.28, 1), brass = M(0xcaa142, 0.3, 1);
  {
    const b = new THREE.Group(); b.position.set(FX, 0.012, FZ); ST.add(b);
    lathe([[0, 0], [0.046, 0], [0.047, 0.004], [0.041, 0.012], [0.02, 0.02], [0.012, 0.022], [0, 0.022]], M(0x1d4ea6, 0.34, 0.25), b, 48);
    cyl(0.0095, 0.0095, 0.13, steel, b, 0, 0.087, 0);
    cyl(0.0102, 0.0102, 0.006, steel, b, 0, 0.151, 0);
    cyl(0.0118, 0.0118, 0.024, copper, b, 0, 0.042, 0);
    box(0.008, 0.008, 0.002, M(0x0a0a0a, 0.9), b, 0, 0.042, 0.0115, false);
    const inl = cyl(0.0042, 0.0042, 0.045, brass, b, 0.03, 0.011, 0, 16); inl.rotation.z = Math.PI / 2;
  }
  hit('burner', 'Горелкаи Бунзен', 'Таги кабуд, найчаи пӯлодӣ, ҳалқаи мисӣ', 0.1, 0.2, 0.1, FX, 0.1, FZ);

  // Шӯъла (ShaderMaterial, AdditiveBlending): ранги хаттӣ — пас аз он OutputPass tone mapping мекунад
  const FVS = `uniform float uTime; uniform float uAmp; varying float vY; varying vec3 vN; varying vec3 vV;
  void main(){ vec3 p = position; float y = p.y;
    float w1 = sin(uTime*9.0 + y*7.0)*0.55 + sin(uTime*15.3 + y*12.0 + 1.3)*0.3;
    float w2 = cos(uTime*8.1 + y*6.0)*0.55 + cos(uTime*13.7 + y*10.0 + 0.7)*0.3;
    p.x += w1*uAmp*y*y; p.z += w2*uAmp*y*y; p.xz *= 1.0 + 0.07*sin(uTime*19.0 + y*22.0); p.y *= 1.0 + 0.05*sin(uTime*11.0);
    vY = y; vec4 mv = modelViewMatrix*vec4(p,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`;
  const FFS = `uniform vec3 uColor; uniform float uInt; uniform float uBoost; varying float vY; varying vec3 vN; varying vec3 vV;
  void main(){ float fr = 1.0 - abs(dot(normalize(vN), normalize(vV)));
    float fade = smoothstep(0.0, 0.07, vY) * (1.0 - smoothstep(0.3, 1.0, vY));
    vec3 col = mix(uColor, vec3(1.0), 0.35*(1.0-fr)*(1.0-vY));
    float a = (0.28*(1.0-fr) + 0.72*pow(fr, 1.6)) * fade * uInt;
    gl_FragColor = vec4(col*uBoost, clamp(a, 0.0, 1.0)); }`;
  const flameMat = (amp, color) => new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uInt: { value: 0 }, uAmp: { value: amp }, uBoost: { value: 1 } },
    vertexShader: FVS, fragmentShader: FFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const flameGeo = (() => { const raw = []; let m = 0; for (let i = 0; i <= 30; i++) { const t = i / 30, r = Math.pow(t, 0.42) * Math.pow(1 - t, 1.3); raw.push([r, t]); m = Math.max(m, r); } return new THREE.LatheGeometry(raw.map(([r, t]) => new THREE.Vector2(Math.max(r / m, 1e-4), t)), 40); })();
  const fOuter = new THREE.Mesh(flameGeo, flameMat(0.28, BLUE)); fOuter.position.copy(FL0); fOuter.renderOrder = 10;
  const fInner = new THREE.Mesh(flameGeo, flameMat(0.08, 0x7fc4ff)); fInner.position.copy(FL0); fInner.renderOrder = 11; fInner.scale.set(0.0085, 0.036, 0.0085);
  ST.add(fOuter, fInner);
  const fGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  fGlow.position.copy(FL0).add(V3(0, 0.05, 0)); fGlow.renderOrder = 12; ST.add(fGlow);
  const fLight = new THREE.PointLight(0xffffff, 0, 2.2, 2); fLight.position.copy(FL0).add(V3(0, 0.06, 0)); ST.add(fLight);
  function cloud(n, size, color) {
    const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos[i * 3 + 1] = -10;
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: glow, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    p.frustumCulled = false; ST.add(p); return p;
  }
  const P_N = 110, S_N = 46;
  const parts = cloud(P_N, 0.0065, 0xffffff), sparks = cloud(S_N, 0.006, 0xffc070);
  const pLife = new Float32Array(P_N), pVel = new Float32Array(P_N * 3), sLife = new Float32Array(S_N), sVel = new Float32Array(S_N * 3);
  const FL = { cur: { int: 0, inner: 0, h: 0.06, r: 0.012, glow: 0, light: 0, col: new THREE.Color(BLUE) }, tgt: { int: 0, inner: 0, h: 0.06, r: 0.012, glow: 0, light: 0, col: new THREE.Color(BLUE) }, mode: 'off' };
  function flameSet(mode, color = BLUE) {
    FL.mode = mode; const T = FL.tgt;
    if (mode === 'off') Object.assign(T, { int: 0, inner: 0, h: 0.06, r: 0.012, glow: 0, light: 0 });
    else if (mode === 'blue') Object.assign(T, { int: 0.62, inner: 1, h: 0.105, r: 0.019, glow: 0.2, light: 0.25 });
    else Object.assign(T, { int: 1.3, inner: 0.5, h: 0.17, r: 0.03, glow: 0.6, light: 1.6 });
    T.col = new THREE.Color(mode === 'salt' ? color : BLUE);
  }

  // Крани газ
  const tapG = new THREE.Group(); tapG.position.set(0.0, 0, -0.33); ST.add(tapG);
  cyl(0.02, 0.024, 0.012, brass, tapG, 0, 0.006, 0);
  cyl(0.013, 0.013, 0.07, brass, tapG, 0, 0.047, 0);
  { const n = cyl(0.0055, 0.0055, 0.04, brass, tapG, -0.028, 0.03, 0, 16); n.rotation.z = Math.PI / 2; }
  for (let i = 0; i < 3; i++) { const t = mesh(new THREE.TorusGeometry(0.0058, 0.0012, 6, 16), brass, tapG, -0.036 - i * 0.006, 0.03, 0); t.rotation.y = Math.PI / 2; }
  const tapHandle = new THREE.Group(); tapHandle.position.set(0, 0.086, 0); tapG.add(tapHandle);
  cyl(0.008, 0.008, 0.008, brass, tapHandle, 0, -0.002, 0);
  box(0.08, 0.009, 0.016, M(0xf2c12e, 0.38), tapHandle, 0.03, 0.004, 0);
  hit('tap', 'Крани газ', 'Биринҷӣ, дастаки зард — 90° мегардад', 0.09, 0.11, 0.09, 0.0, 0.055, -0.33);
  // Шланги норинҷӣ
  {
    const c = new THREE.CatmullRomCurve3([V3(FX + 0.052, 0.023, FZ), V3(FX + 0.1, 0.014, FZ - 0.02), V3(FX + 0.16, 0.0065, FZ - 0.08), V3(-0.1, 0.0065, -0.22),
      V3(-0.07, 0.01, -0.31), V3(-0.055, 0.024, -0.33), V3(-0.042, 0.03, -0.33)]);
    const hm = mesh(new THREE.TubeGeometry(c, 90, 0.0058, 14), M(0xe8621c, 0.5), ST); tip(hm, 'Шланги газ', 'Резинӣ — газро аз кран ба горелка мебарад');
  }
  // Оташгираки газӣ
  const lighter = new THREE.Group(); ST.add(lighter);
  box(0.1, 0.03, 0.022, M(0x7f868d, 0.48, 0.15), lighter, 0.05, 0, 0);
  box(0.03, 0.022, 0.024, M(0x2a2d31, 0.7), lighter, 0.088, -0.004, 0);
  const redBtn = box(0.024, 0.008, 0.012, M(0xd3261f, 0.4), lighter, 0.06, 0.017, 0);
  { const n = cyl(0.0042, 0.0036, 0.17, M(0xcfd4d9, 0.2, 1), lighter, -0.085, 0, 0, 16); n.rotation.z = Math.PI / 2; }
  const L_REST = { p: V3(-0.02, 0.0115, 0.17), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.35, 0)) };
  hit('lighter', 'Оташгираки газӣ', 'Дастаи хокистарӣ, тугмаи сурх', 0.3, 0.045, 0.045, -0.035, 0, 0, lighter);
  // Симчаи нихромӣ
  const wire = new THREE.Group(); ST.add(wire);
  const wireMat = M(0x9b988f, 0.32, 1, { emissive: 0xff3a0a, emissiveIntensity: 0 });
  box(0.014, 0.09, 0.014, M(0xc8211b, 0.45), wire, 0, 0.045, 0);
  cyl(0.004, 0.0035, 0.008, M(0xb8bec4, 0.3, 1), wire, 0, 0.093, 0, 12);
  cyl(0.0016, 0.0016, 0.1, wireMat, wire, 0, 0.14, 0, 8);
  mesh(new THREE.TorusGeometry(0.0045, 0.0013, 8, 28), wireMat, wire, 0, 0.1942, 0);
  const grain = mesh(new THREE.SphereGeometry(0.0036, 12, 8), M(0xffffff, 0.95), wire, 0, 0.1942, 0); grain.visible = false;
  hit('wire', 'Симчаи нихромӣ', 'Ҳалқа дар нӯг — барои гирифтани намак', 0.035, 0.21, 0.035, 0, 0.1, 0, wire);
  // Табақчаҳои шишагии соат бо намак
  const mound = (rx, ry) => { const g = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + 0.1 * Math.sin(x * 23 + z * 17) * Math.cos(z * 19 - x * 11) + 0.05 * Math.sin(x * 51 - z * 43); p.setXYZ(i, x * rx * n, y * ry * (0.85 + 0.3 * (n - 0.9)), z * rx * n); }
    g.computeVertexNormals(); return g; };
  const WG = [[0, 0], [0.02, 0.0015], [0.04, 0.0062], [0.05, 0.0108], [0.0506, 0.0118], [0.0485, 0.012], [0.038, 0.0078], [0.019, 0.0034], [0, 0.0019]];
  for (const s of SALTS) {
    const d = lathe(WG, glassMat(0xffffff, 0.16, 0.6), ST, 64, false); d.position.copy(s.pos);
    const m = mesh(mound(0.026, 0.0095), M(s.powder, 0.95, 0, { bumpMap: noise, bumpScale: 2 }), ST, s.pos.x, 0.0019, s.pos.z); m.rotation.y = Math.random() * 6;
    tent(card(s.f, s.name), 0.1, 0.05, s.pos.x, s.pos.z + 0.082);
    hit(s.key, `${s.f} — ${s.name}`, 'Клик — санҷиш дар шӯъла', 0.105, 0.07, 0.19, s.pos.x, 0.035, s.pos.z + 0.04);
  }
  // Стакани HCl
  {
    const bk = new THREE.Group(); bk.position.copy(BEAKER); ST.add(bk);
    mesh(new THREE.CylinderGeometry(0.0333, 0.0333, 0.045, 48), MP({ color: 0xcbdbe7, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.85 }), bk, 0, 0.0265, 0, false);
    lathe([[0, 0], [0.035, 0], [0.036, 0.004], [0.036, 0.085], [0.0378, 0.0885], [0.0372, 0.0895], [0.0335, 0.087], [0.0335, 0.004], [0, 0.004]], glassMat(0xffffff, 0.14, 0.6), bk, 64, false);
    const lbl = tex2(256, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0261f'; g.fillRect(0, 0, w, 22); g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, 'HCl', w - 20, 58); g.fillText('HCl', w / 2, 66); fit(g, 'обшуда', w - 20, 24, 700); g.fillText('обшуда', w / 2, 108); });
    const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.0364, 0.0364, 0.03, 32, 1, true, -0.55, 1.1), M(0xffffff, 0.6, 0, { map: lbl })); lm.position.y = 0.06; bk.add(lm);
    tent(card('HCl-и обшуда', 'барои тоза кардан', 'кислотаи хлорид'), 0.12, 0.06, BEAKER.x, BEAKER.z + 0.085);
    hit('hcl', 'HCl-и обшуда — барои тоза кардан', 'Симчаро дар он шуста, дар шӯъла гарм мекунанд', 0.09, 0.12, 0.16, BEAKER.x, 0.06, BEAKER.z + 0.035);
  }
  // Айнаки муҳофизатии кабуд
  const goggles = new THREE.Group(); ST.add(goggles);
  const lensM = MP({ color: 0x5f9cff, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false });
  const rimM = M(0x1b4b94, 0.55, 0, { transparent: true }), strapM = M(0x223a66, 0.85, 0, { transparent: true });
  const gogMats = [lensM, rimM, strapM]; const gogOp = [0.55, 1, 1];
  for (const dx of [-0.031, 0.031]) {
    const rim = mesh(new THREE.CapsuleGeometry(0.019, 0.024, 6, 20), rimM, goggles, dx, 0.024, -0.004); rim.rotation.z = Math.PI / 2; rim.scale.set(1, 1, 0.75);
    const lens = mesh(new THREE.CapsuleGeometry(0.0165, 0.022, 6, 20), lensM, goggles, dx, 0.024, 0.006, false); lens.rotation.z = Math.PI / 2; lens.scale.set(1, 1, 0.55);
  }
  box(0.016, 0.01, 0.012, rimM, goggles, 0, 0.03, 0);
  { const s = mesh(new THREE.TorusGeometry(0.068, 0.0045, 8, 40, Math.PI), strapM, goggles, 0, 0.022, -0.002); s.rotation.x = -Math.PI / 2; s.scale.set(1, 1.15, 1); }
  const gogHit = hit('goggles', 'Айнаки муҳофизатӣ', 'Пеш аз кор ҳатман пӯшед', 0.16, 0.06, 0.15, 0, 0.026, -0.035, goggles);
  // Намунаи X
  let corkX, xPowder;
  {
    const wood = M(0x8a5a36, 0.68, 0, { bumpMap: noise, bumpScale: 1 });
    const rack = new THREE.Group(); rack.position.copy(XPOS); ST.add(rack);
    box(0.17, 0.012, 0.055, wood, rack, 0, 0.074, 0); box(0.17, 0.012, 0.055, wood, rack, 0, 0.006, 0);
    for (const dx of [-0.079, 0.079]) box(0.012, 0.068, 0.055, wood, rack, dx, 0.04, 0);
    for (const dx of [-0.04, 0.04]) cyl(0.0105, 0.0105, 0.0125, M(0x2a1a10, 0.9), rack, dx, 0.074, 0, 20);
    const pts = []; const ro = 0.0085, ri = 0.0075, h = 0.11;
    for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push([Math.max(Math.cos(a) * ro, 0), ro + Math.sin(a) * ro]); }
    pts.push([ro, h], [ro + 0.0007, h + 0.0008], [ri, h + 0.0004], [ri, ro]);
    for (let i = 10; i >= 0; i--) { const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push([Math.max(Math.cos(a) * ri, 0), ro + Math.sin(a) * ri]); }
    xPowder = mesh(new THREE.CylinderGeometry(0.0068, 0.0055, 0.012, 20), M(0xffffff, 0.95, 0, { bumpMap: noise, bumpScale: 1 }), rack, 0, 0.0225, 0);
    const tube = lathe(pts, glassMat(0xffffff, 0.14, 0.6), rack, 40, false); tube.position.y = 0.012;
    corkX = cyl(0.0098, 0.0078, 0.02, M(0xa77446, 0.88, 0, { bumpMap: noise, bumpScale: 1 }), ST, XPOS.x, 0.126, XPOS.z, 20);
    tent(card('НАМУНАИ X', 'номаълум'), 0.12, 0.06, XPOS.x, XPOS.z + 0.085);
    hit('X', 'НАМУНАИ X — номаълум', 'Яке аз 5 намак — бо ранги шӯъла муайян кунед', 0.18, 0.16, 0.16, XPOS.x, 0.08, XPOS.z + 0.04);
  }
  // Тирчаи сабз ва ҳалқаи пулсдор
  const arM = M(0x3ddc84, 0.35, 0, { emissive: 0x3ddc84, emissiveIntensity: 1.2 });
  const arrow = new THREE.Group(); ST.add(arrow);
  { const c = mesh(new THREE.ConeGeometry(0.017, 0.036, 24), arM, arrow, 0, 0.018, 0, false); c.rotation.x = Math.PI; mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.045, 16), arM, arrow, 0, 0.058, 0, false); }
  const rgeo = new THREE.RingGeometry(1, 1.13, 56); rgeo.rotateX(-Math.PI / 2);
  const ring = new THREE.Mesh(rgeo, new THREE.MeshBasicMaterial({ color: 0x3ddc84, transparent: true, depthWrite: false }));
  const ring2 = new THREE.Mesh(rgeo, new THREE.MeshBasicMaterial({ color: 0x3ddc84, transparent: true, opacity: 0.35, depthWrite: false }));
  ST.add(ring, ring2);

  /* ---------- ҳолатҳои симча ва оташгирак ---------- */
  const TIP = 0.1942;
  const wPose = (t, d) => { const n = d.clone().normalize(); return { p: t.clone().addScaledVector(n, -TIP), q: new THREE.Quaternion().setFromUnitVectors(Y_UP, n) }; };
  const W_REST = () => wPose(V3(-0.32, 0.0075, 0.3), V3(1, 0, 0));
  const W_HAND = () => wPose(V3(-0.36, 0.36, 0.22), V3(0.3, 1, -0.12));
  const W_FLAME = () => wPose(FHOT, V3(0.6, -0.25, -0.76));
  const DIP = V3(0.18, -0.8, -0.55);
  let wireHeat = 0;
  const wireTo = (p, dur = 0.8) => moveTo(wire, p.p, p.q, dur);
  const lPose = (t, d) => { const n = d.clone().normalize(); return { p: t.clone().addScaledVector(n, -0.17), q: new THREE.Quaternion().setFromUnitVectors(V3(-1, 0, 0), n) }; };
  const LT_TIP = () => FL0.clone().add(V3(0.017, 0.006, 0.012));
  const L_HAND = () => lPose(V3(FX + 0.16, 0.26, 0.1), V3(-0.8, -0.25, -0.4));

  /* ---------- қадамҳо ---------- */
  const STEPS1 = [
    ['Айнаки муҳофизатиро пӯшед', 'Пеш аз кор бо оташ ва кислота чашмонро ҳифз кунед. Ба айнаки кабуд клик кунед.', 'goggles'],
    ['Крани газро кушоед', 'Дастаки зарди крани газро 90° гардонед, то газ аз шланг ба горелка равад.', 'tap'],
    ['Оташгиракро гиред', 'Оташгираки газиро гиред — он ба назди горелка меояд.', 'lighter'],
    ['Горелкаи Бунзенро даргиронед', 'Ба горелка клик кунед: шарора, баъд шӯълаи кабуди гарм.', 'burner'],
    ['Симчаро дар шӯъла тоза кунед', 'Симчаи нихромиро ба шӯъла дароред: сурх мешавад, вале шӯъла ранг намегирад.', 'wire'],
    ['Хлориди литийро санҷед', 'Симчаро ба LiCl фурӯ бурда, ба шӯъла дароред ва рангро мушоҳида кунед.', 'LiCl'],
    ['Симчаро дар HCl тоза кунед', 'Симчаро ба кислотаи хлорид фурӯ баред ва дар шӯъла гарм кунед.', 'hcl'],
    ['Намакҳои дигар ва Намунаи X-ро санҷед', 'Ба ҳар намак клик кунед — симча худкор дар HCl шуста мешавад. Дар охир Намунаи X-ро санҷед.', null],
  ];
  const st = {}; let sampleX = SALTS[0]; const OBS = new Map();
  const ANCH = {}; let arrowKey = null;
  const A = (top, rg, r) => ({ top, rg, r });
  Object.assign(ANCH, {
    goggles: A(V3(0.16, 0.075, 0.17), V3(0.16, 0.002, 0.16), 0.085), tap: A(V3(0, 0.13, -0.33), V3(0, 0.002, -0.33), 0.05),
    lighter: A(V3(-0.06, 0.06, 0.18), V3(-0.06, 0.002, 0.182), 0.13), burner: A(V3(FX, 0.26, FZ), V3(FX, 0.0125, FZ), 0.06),
    wire: A(V3(-0.42, 0.07, 0.3), V3(-0.417, 0.002, 0.3), 0.11), hcl: A(V3(BEAKER.x, 0.16, BEAKER.z), V3(BEAKER.x, 0.002, BEAKER.z), 0.055),
    X: A(V3(XPOS.x, 0.22, XPOS.z), V3(XPOS.x, 0.002, XPOS.z), 0.075),
  });
  for (const s of SALTS) ANCH[s.key] = A(V3(s.pos.x, 0.08, s.pos.z), V3(s.pos.x, 0.002, s.pos.z), 0.055);
  function setArrow(k) {
    arrowKey = k; const on = !!k && TAB() === 1;
    arrow.visible = ring.visible = ring2.visible = on; if (!on) return;
    const a = ANCH[k]; arrow.userData.base = a.top; ring.position.copy(a.rg); ring2.position.copy(a.rg); ring.userData.r = a.r; ring2.scale.setScalar(a.r);
  }
  const target1 = () => { if (st.step < 8) return STEPS1[st.step - 1][2]; for (const k of ['NaCl', 'KCl', 'CaCl2', 'CuCl2']) if (!st.tested.has(k)) return k; return st.xTested ? null : 'X'; };

  /* ---------- панели UI дар саҳна ---------- */
  const css = document.createElement('style');
  css.textContent = `
  #stPanel{position:absolute;top:66px;right:12px;width:min(320px,48%);max-height:calc(100% - 80px);overflow:auto;z-index:5;color:#e9eef2;
    background:rgba(18,22,27,.86);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.4)}
  #stPanel .tabs{display:flex;gap:6px;margin-bottom:12px;align-items:stretch}
  #stPanel .tabs .stx{flex:none;align-self:center;width:30px;height:30px;padding:0;border-radius:50%;border:0;background:linear-gradient(135deg,#6366f1,#7c3aed 60%,#a855f7);color:#fff;font-size:.85rem;font-weight:800;line-height:1;cursor:pointer;box-shadow:0 6px 14px -6px rgba(124,58,237,.9);position:relative}
  #stPanel .tabs .stx::before{content:'';position:absolute;inset:-7px;border-radius:50%} /* минтақаи ламс 44px */
  #stPanel .tabs .stx:hover{filter:brightness(1.12)}
  #stPanel .stx:focus-visible,#stOpen:focus-visible{outline:3px solid #fff;outline-offset:2px}
  #stOpen{position:absolute;top:66px;right:12px;z-index:5;min-height:40px;padding:0 14px;border-radius:999px;border:0;background:linear-gradient(135deg,#6366f1,#7c3aed 60%,#a855f7);color:#fff;font-weight:800;cursor:pointer;box-shadow:0 8px 18px -8px rgba(124,58,237,.9)}
  #stPanel .tabs button{flex:1;min-height:44px;border-radius:11px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#e9eef2;font-weight:700;cursor:pointer;font-size:14px}
  #stPanel .tabs button[aria-pressed="true"]{background:#3ddc84;color:#04140b;border-color:#3ddc84}
  #stPanel .k{color:#3ddc84;font-weight:800;font-size:12px;letter-spacing:.08em;text-transform:uppercase}
  #stPanel h3{margin:4px 0 6px;font-size:17px;line-height:1.25}
  #stPanel p{margin:0;color:#a9b4be;font-size:14px;line-height:1.45}
  #stPanel .bar{height:6px;border-radius:6px;background:rgba(255,255,255,.08);margin:12px 0;overflow:hidden}
  #stPanel .bar i{display:block;height:100%;width:0;background:#3ddc84;transition:width .4s}
  #stPanel h4{margin:6px 0 8px;font-size:14.5px}
  #stObs{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
  #stObs li{display:flex;align-items:center;gap:9px;padding:7px 10px;border-radius:10px;background:rgba(255,255,255,.05);font-size:13.5px}
  #stObs li i{flex:none;width:12px;height:12px;border-radius:50%;box-shadow:0 0 10px currentColor}
  #stObs li.e{background:none;color:#8d98a2;padding:2px 0}
  #stQuiz{margin-top:10px;padding:11px;border-radius:12px;background:rgba(61,220,132,.08);border:1px solid rgba(61,220,132,.3)}
  #stQuiz b{display:block;margin-bottom:8px}
  #stQuiz .q{display:flex;flex-wrap:wrap;gap:6px}
  #stPanel .sb{min-height:44px;min-width:44px;padding:0 12px;border-radius:11px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);color:#e9eef2;font-weight:700;cursor:pointer;font-size:14px;user-select:none;-webkit-user-select:none;touch-action:none}
  #stPanel .sb:hover{background:rgba(255,255,255,.14)} #stPanel .sb.ok{background:#1f8f55;border-color:#3ddc84} #stPanel .sb.bad{background:#8f2a24;border-color:#ff8a7a}
  #stPanel .sb.acc{background:#3ddc84;color:#04140b;border-color:#3ddc84} #stPanel .sb.on{transform:scale(.97)}
  #stPanel .sb:focus-visible,#stPanel .tabs button:focus-visible{outline:3px solid #fff;outline-offset:2px}
  #stPanel .wide{width:100%;margin-top:10px}
  #stRes{margin:8px 0 0;font-size:13.5px;line-height:1.4;color:#e9eef2}
  #stPanel .ph{display:flex;align-items:center;gap:12px}
  #stPanel .ph span{font-weight:800;color:#a9b4be;font-size:16px}
  #stPh{font-size:40px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1}
  #stPhDot{margin-left:auto;width:46px;height:46px;border-radius:50%;border:3px solid rgba(255,255,255,.25);transition:background .25s}
  #stPanel .sc{position:relative;margin:14px 0 2px}
  #stPanel .gr{height:14px;border-radius:7px;background:linear-gradient(90deg,#e8212b,#f04a24,#f57a1f,#f9a51b,#fbd216,#c9dd2a,#6cc04a,#2fa66b,#1f9a9c,#2378c4,#3a55b5,#5a3fa8,#6e2f9a,#5a2380)}
  #stMark{position:absolute;top:-5px;width:4px;height:24px;margin-left:-2px;border-radius:3px;background:#fff;box-shadow:0 0 0 2px rgba(0,0,0,.5);left:0;transition:left .2s}
  #stPanel .ends{display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-top:6px}
  #stPanel .ends span:nth-child(1){color:#ff7b6b}#stPanel .ends span:nth-child(2){color:#7ddc7a}#stPanel .ends span:nth-child(3){color:#a98bff}
  #stPanel dl{margin:12px 0 0;display:grid;grid-template-columns:1fr auto;gap:6px 10px;font-size:13.5px}
  #stPanel dt{color:#a9b4be}#stPanel dd{margin:0;font-weight:800;text-align:right;font-variant-numeric:tabular-nums}
  #stPanel .ctl{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:12px}
  #stPanel .ctl .acc{grid-column:1/-1;min-height:52px}
  #stG{position:absolute;inset:0;z-index:4;pointer-events:none;border:10px solid rgba(70,140,255,.5);border-radius:inherit;box-shadow:inset 0 0 60px rgba(60,130,255,.35);opacity:0;transition:opacity .7s}
  #stG.on{opacity:1}
  #hud .chip-go{pointer-events:auto;cursor:pointer;border:0;font:inherit}
  #stage.st-on #topPanel{display:none}
  @media (max-width:760px){ #stPanel{top:auto;bottom:56px;left:8px;right:8px;width:auto;max-height:46%;padding:10px} #stPanel h3{font-size:15px} #stPh{font-size:30px} }`;
  document.head.append(css);
  const elx = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
  const panel = elx(`<div id="stPanel" hidden aria-live="polite">
    <div class="tabs" role="group" aria-label="Мизи 2"><button type="button" data-v="flame">1 Санҷиши шӯъла</button><button type="button" data-v="titr">2 Кислота ва ишқор</button><button type="button" class="stx" id="stClose" aria-label="Пӯшидан" title="Пӯшидан">✕</button></div>
    <div class="k" id="stK"></div><h3 id="stT"></h3><p id="stD"></p><div class="bar"><i id="stBar"></i></div>
    <div id="stS1"><h4>🔬 Мушоҳидаҳо</h4><ul id="stObs"></ul>
      <div id="stQuiz" hidden><b>Намунаи X кадом ионро дорад?</b><div class="q" id="stQ"></div><p id="stRes"></p></div>
      <button type="button" class="sb wide" id="stReset1">↺ Аз нав оғоз кардан</button></div>
    <div id="stS2" hidden>
      <div class="ph"><span>pH</span><b id="stPh">1,00</b><i id="stPhDot"></i></div>
      <div class="sc"><div class="gr"></div><i id="stMark"></i><div class="ends"><span>КИСЛОТА</span><span>НЕЙТРАЛӢ</span><span>ИШҚОР</span></div></div>
      <dl><dt>NaOH-и рехташуда</dt><dd id="stV">0,00 мл</dd><dt>Ҳаҷми умумӣ</dt><dd id="stVt">25,00 мл</dd><dt>Муодилаи ионӣ</dt><dd>H⁺ + OH⁻ → H₂O</dd></dl>
      <div class="ctl"><button type="button" class="sb acc" id="stPour">💧 Пахш карда истед — рехтан</button><button type="button" class="sb" id="stDrop">+1 қатра</button><button type="button" class="sb" id="stReset2">↺ Аз нав</button></div></div>
    <button type="button" class="sb wide" id="stBack">← Ба мизи 1</button></div>`);
  const gFrame = elx('<div id="stG" aria-hidden="true"></div>');
  const openBtn = elx('<button type="button" id="stOpen" hidden>📋 Қадамҳо</button>');
  stageEl.append(panel, gFrame, openBtn);
  let collapsed = true; // дар мизи 2 панел аввал пӯшида аст; «📋 Қадамҳо» — кушодан, ✕ — пӯшидан
  const q = (s) => panel.querySelector(s);
  const TAB = () => (curView === 'titr' ? 2 : 1);
  const active = () => curView === 'flame' || curView === 'titr';
  function setCard(k, t, d, p) { q('#stK').textContent = k; q('#stT').textContent = t; q('#stD').textContent = d; q('#stBar').style.width = Math.round(clamp(p, 0, 1) * 100) + '%'; }
  function view1() {
    if (!active() || TAB() !== 1) return;
    if (st.answered) { setCard('Тамом ✓', 'Офарин! Санҷиши шӯъла анҷом ёфт', 'Шумо панҷ намакро санҷидед ва ионро дар Намунаи X муайян кардед.', 1); setArrow(null); return; }
    const s = STEPS1[st.step - 1];
    let pr = (st.step - 1) / 8;
    if (st.step === 8) pr = (7 + (['NaCl', 'KCl', 'CaCl2', 'CuCl2'].filter((k) => st.tested.has(k)).length + (st.xTested ? 1 : 0)) / 5) / 8;
    setCard(`Қадами ${st.step} аз 8`, s[0], s[1], pr);
    setArrow(st.busy ? arrowKey : target1());
  }
  function syncUI() {
    const on = active();
    if (!on) collapsed = true;
    panel.hidden = !on || collapsed; openBtn.hidden = !on || !collapsed; stageEl.classList.toggle('st-on', on);
    gFrame.classList.toggle('on', on && st.goggles && TAB() === 1);
    for (const b of panel.querySelectorAll('.tabs button[data-v]')) b.setAttribute('aria-pressed', String(b.dataset.v === curView));
    q('#stS1').hidden = TAB() !== 1; q('#stS2').hidden = TAB() !== 2;
    hudBtn.textContent = on ? '← Мизи 1' : '🔥 Мизи 2: шӯъла ва pH';
    if (!on) { TT.pouring = false; setArrow(null); return; }
    if (TAB() === 1) view1(); else { setArrow(null); view2(); }
  }
  panel.querySelectorAll('.tabs button[data-v]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.v))); // ✕ (stClose) ба ин дохил нест
  q('#stBack').addEventListener('click', () => setView('table'));
  q('#stClose').addEventListener('click', (e) => { e.stopPropagation(); collapsed = true; syncUI(); openBtn.focus(); });
  openBtn.addEventListener('click', () => { collapsed = false; syncUI(); q('#stClose').focus(); });

  /* ---------- амалҳо ---------- */
  async function act(fn) { arrowKey = null; st.busy = true; view1(); try { await fn(); } finally { st.busy = false; view1(); } }
  const warn = (m) => toast(m, 'warn');
  function click1(k) {
    if (st.busy) return;
    const salt = SALTS.find((s) => s.key === k);
    if (!salt && !['goggles', 'tap', 'lighter', 'burner', 'wire', 'hcl', 'X'].includes(k)) return;
    if (k !== 'goggles' && !st.goggles) return warn('Аввал айнаки муҳофизатиро пӯшед.');
    switch (k) {
      case 'goggles': if (!st.goggles) act(doGoggles); return;
      case 'tap': if (st.gas) return toast('Крани газ аллакай кушода аст.'); act(doTap); return;
      case 'lighter': if (!st.gas) return warn('Аввал крани газро кушоед.'); if (st.lit) return toast('Горелка аллакай месӯзад.'); if (st.lighter) return toast('Оташгирак дар даст аст — ба горелка клик кунед.'); act(doLighter); return;
      case 'burner': if (st.lit) return toast('Горелка аллакай месӯзад.'); if (!st.gas) return warn('Аввал крани газро кушоед.'); if (!st.lighter) return warn('Аввал оташгиракро гиред.'); act(doIgnite); return;
      case 'wire': if (!st.lit) return warn('Аввал горелкаи Бунзенро даргиронед.'); if (st.step === 5) { act(doClean); return; }
        if (st.step === 7) return warn('Симчаро дар HCl тоза кунед — ба стакани HCl клик кунед.'); return toast('Барои санҷиш ба табақчаи намак клик кунед.');
      case 'hcl': if (!st.lit) return warn('Аввал горелкаи Бунзенро даргиронед.'); if (st.step < 6) return warn('Аввал симчаро дар шӯъла тоза кунед.');
        if (st.step === 6) return warn('Аввал хлориди литийро (LiCl) санҷед.'); if (!st.dirty) return toast('Симча тоза аст — намакро санҷед.');
        act(async () => { await doWash(); if (st.step === 7) st.step = 8; }); return;
      case 'X': if (st.step < 8) return warn('Намунаи X-ро дар қадами 8 санҷед.'); if (st.xTested) return toast('Намунаи X санҷида шуд — ба савол ҷавоб диҳед.'); act(() => doTest(sampleX, true)); return;
      default:
        if (!st.lit) return warn('Аввал горелкаи Бунзенро даргиронед.');
        if (st.step < 6) return warn('Аввал симчаро дар шӯъла тоза кунед.');
        if (st.step === 6 && k !== 'LiCl') return warn('Аввал хлориди литийро (LiCl) санҷед.');
        if (st.step === 7) return warn('Аввал симчаро дар HCl тоза кунед.');
        act(() => doTest(salt, false));
    }
  }
  async function doGoggles() {
    const p0 = goggles.position.clone(), s0 = goggles.scale.clone(), q0 = goggles.quaternion.clone();
    const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
    const p1 = ST.worldToLocal(camera.position.clone().addScaledVector(dir, 0.14).add(V3(0, -0.02, 0))), q1 = ST.quaternion.clone().invert().multiply(camera.quaternion);
    setArrow(null);
    await tw(1.0, (k) => { goggles.position.lerpVectors(p0, p1, k); goggles.quaternion.slerpQuaternions(q0, q1, k); goggles.scale.copy(s0).multiplyScalar(1 + 1.6 * k);
      const o = 1 - clamp((k - 0.45) / 0.55, 0, 1); gogMats.forEach((m, i) => { m.opacity = o * gogOp[i]; }); });
    goggles.visible = false; const i = stHits.indexOf(gogHit); if (i >= 0) stHits.splice(i, 1);
    st.goggles = true; st.step = 2; gFrame.classList.add('on');
    toast('Айнак пӯшида шуд — чашмон ҳифз шуданд.', 'ok');
  }
  async function doTap() { await tw(0.6, (k) => { tapHandle.rotation.y = (Math.PI / 2) * (1 - k); }); st.gas = true; st.step = 3; toast('Крани газ кушода шуд. Горелкаро зуд даргиронед.'); }
  async function doLighter() {
    const h = L_HAND(), hold = lPose(LT_TIP().add(V3(0.03, 0.03, 0.02)), V3(-0.75, -0.32, -0.38));
    await moveTo(lighter, h.p, h.q, 0.7); await moveTo(lighter, hold.p, hold.q, 0.6);
    st.lighter = true; st.step = 4; toast('Оташгирак дар даст. Акнун ба горелка клик кунед.');
  }
  async function doIgnite() {
    const at = lPose(LT_TIP(), V3(-0.75, -0.32, -0.38));
    await moveTo(lighter, at.p, at.q, 0.35);
    redBtn.position.y = 0.013; sparkBurst(LT_TIP()); await wait(0.22);
    flameSet('blue'); st.lit = true; redBtn.position.y = 0.017; await wait(0.45);
    const h = L_HAND(); await moveTo(lighter, h.p, h.q, 0.55); await moveTo(lighter, L_REST.p, L_REST.q, 0.6);
    st.lighter = false; st.step = 5; toast('Горелка даргиронда шуд — шӯълаи кабуди гарм.', 'ok');
  }
  async function heat(sec) { await wireTo(W_FLAME(), 0.9); wireHeat = 1; await wait(sec); wireHeat = 0; }
  async function doClean() { await wireTo(W_HAND(), 0.7); await heat(3.0); await wireTo(W_HAND(), 0.7); await wireTo(W_REST(), 0.7); st.dirty = false; st.step = 6; toast('Симча тоза шуд: сурх шуд, вале ранги шӯъла иваз нашуд.', 'ok'); }
  async function doWash() {
    setArrow('hcl');
    const d = V3(0.05, -0.95, -0.3), above = wPose(BEAKER.clone().add(V3(0, 0.13, 0)), d), dip = wPose(BEAKER.clone().add(V3(0, 0.028, 0)), d);
    await wireTo(W_HAND(), 0.6); await wireTo(above, 0.6); await wireTo(dip, 0.45); await wait(0.4); await wireTo(above, 0.45);
    await heat(1.6); st.dirty = false; toast('Симча дар HCl шуста ва дар шӯъла гарм карда шуд — тоза аст.');
  }
  async function doTest(salt, isX) {
    if (st.dirty) { toast('Симча ифлос аст — аввал дар HCl шуста мешавад…'); await doWash(); await wireTo(W_HAND(), 0.5); }
    setArrow(isX ? 'X' : salt.key);
    grain.material.color.setHex(salt.powder);
    await wireTo(W_HAND(), 0.6);
    if (isX) {
      const d = V3(0, -1, 0.04), above = wPose(XPOS.clone().add(V3(0, 0.215, -0.002)), d), dip = wPose(XPOS.clone().add(V3(0, 0.026, -0.002)), d);
      const c0 = corkX.position.clone(), cUp = c0.clone().add(V3(0, 0.05, 0)), cDn = V3(XPOS.x + 0.06, 0.0098, XPOS.z + 0.03);
      await tw(0.35, (k) => corkX.position.lerpVectors(c0, cUp, k));
      await tw(0.35, (k) => { corkX.position.lerpVectors(cUp, cDn, k); corkX.rotation.z = (Math.PI / 2) * k; });
      await wireTo(above, 0.6); await wireTo(dip, 0.55); grain.visible = true; await wait(0.3); await wireTo(above, 0.5);
      tw(0.6, (k) => { corkX.position.lerpVectors(cDn, c0, k); corkX.rotation.z = (Math.PI / 2) * (1 - k); });
    } else {
      const above = wPose(salt.pos.clone().add(V3(0, 0.065, 0)), DIP), dip = wPose(salt.pos.clone().add(V3(0, 0.0085, 0)), DIP);
      await wireTo(above, 0.6); await wireTo(dip, 0.45); grain.visible = true; await wait(0.3); await wireTo(above, 0.4);
    }
    await wireTo(W_FLAME(), 0.85);
    flameSet('salt', salt.color); wireHeat = 1;
    await tw(3.4, (k) => grain.scale.setScalar(1 - 0.8 * k), (k) => k);
    grain.visible = false; grain.scale.setScalar(1); flameSet('blue'); wireHeat = 0;
    addObs(isX ? 'X' : salt.key, isX ? 'Намунаи X' : salt.f, salt);
    toast(isX ? `Намунаи X — шӯълаи ${salt.cname}` : `${salt.el} — шӯълаи ${salt.cname}`);
    await wireTo(W_HAND(), 0.7); await wireTo(W_REST(), 0.7);
    st.dirty = true;
    if (isX) { st.xTested = true; showQuiz(); } else { st.tested.add(salt.key); setPT(salt.z, salt.color); if (st.step === 6) st.step = 7; }
  }
  function sparkBurst(at) {
    const pos = sparks.geometry.attributes.position.array;
    for (let i = 0; i < S_N; i++) {
      pos[i * 3] = at.x; pos[i * 3 + 1] = at.y; pos[i * 3 + 2] = at.z;
      const a = Math.random() * Math.PI * 2, u = Math.random() * 0.9 + 0.1, s = 0.25 + Math.random() * 0.55;
      sVel[i * 3] = Math.cos(a) * u * s; sVel[i * 3 + 1] = (Math.random() * 0.8 + 0.2) * s; sVel[i * 3 + 2] = Math.sin(a) * u * s; sLife[i] = 0.18 + Math.random() * 0.25;
    }
    sparks.geometry.attributes.position.needsUpdate = true;
  }
  function addObs(key, label, salt) {
    OBS.set(key, { label, salt });
    const ul = q('#stObs'); ul.replaceChildren();
    for (const [k, o] of OBS) {
      const li = document.createElement('li'); const d = document.createElement('i'); d.style.background = d.style.color = hex(o.salt.color);
      const b = document.createElement('b'); b.textContent = o.label; li.append(d, b, document.createTextNode(' — ' + (k === 'X' ? 'шӯълаи ' : '') + o.salt.cname)); ul.append(li);
    }
  }
  function showQuiz() {
    q('#stQuiz').hidden = false; q('#stRes').textContent = ''; const w = q('#stQ'); w.replaceChildren();
    for (const s of SALTS) { const b = document.createElement('button'); b.type = 'button'; b.className = 'sb'; b.textContent = s.ion; b.addEventListener('click', () => answer(s, b)); w.append(b); }
    q('#stQuiz').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function answer(s, btn) {
    if (st.answered) return;
    const ok = s.key === sampleX.key;
    for (const b of q('#stQ').children) { b.disabled = true; if (b.textContent === sampleX.ion) b.classList.add('ok'); }
    if (!ok) btn.classList.add('bad');
    q('#stRes').textContent = ok ? `✅ Дуруст! Шӯълаи ${sampleX.cname} — ин иони ${sampleX.ion} (${sampleX.name}) аст.` : `❌ Нодуруст. Шӯъла ${sampleX.cname} буд — ин иони ${sampleX.ion} (${sampleX.name}) аст.`;
    st.answered = true; setPT(sampleX.z, sampleX.color); toast(ok ? 'Офарин! Ҷавоб дуруст аст.' : 'Ҷавоби дуруст: ' + sampleX.ion, ok ? 'ok' : 'warn'); view1();
  }
  function reset1() {
    Object.assign(st, { step: 1, goggles: false, gas: false, lighter: false, lit: false, dirty: false, tested: new Set(), xTested: false, answered: false, busy: false });
    sampleX = SALTS[Math.floor(Math.random() * SALTS.length)]; xPowder.material.color.setHex(sampleX.powder);
    goggles.visible = true; goggles.position.set(0.16, 0, 0.17); goggles.rotation.set(0, -0.25, 0); goggles.scale.setScalar(1); gogMats.forEach((m, i) => { m.opacity = gogOp[i]; });
    if (!stHits.includes(gogHit)) stHits.push(gogHit);
    gFrame.classList.remove('on'); tapHandle.rotation.y = Math.PI / 2;
    lighter.position.copy(L_REST.p); lighter.quaternion.copy(L_REST.q);
    const r = W_REST(); wire.position.copy(r.p); wire.quaternion.copy(r.q); grain.visible = false; wireHeat = 0;
    flameSet('off'); OBS.clear(); q('#stObs').innerHTML = '<li class="e">Ҳоло холӣ — намакҳоро дар шӯъла санҷед.</li>'; q('#stQuiz').hidden = true; setPT(null);
    view1();
  }
  q('#stReset1').addEventListener('click', () => { if (st.busy) return toast('Интизор шавед — амал тамом шавад.'); reset1(); toast('Таҷриба аз нав оғоз шуд.'); });

  /* =====================================================================
     ТАБИ 2: КИСЛОТА ВА ИШҚОР
     ===================================================================== */
  const TX = 0.62, TZ = -0.05, N_ACID = 0.0025, C_B = 0.1, V_A = 25, DROP = 0.05, V_MAX = 50, VISK = 6;
  const IND = [0xe8212b, 0xf04a24, 0xf57a1f, 0xf9a51b, 0xfbd216, 0xc9dd2a, 0x6cc04a, 0x2fa66b, 0x1f9a9c, 0x2378c4, 0x3a55b5, 0x5a3fa8, 0x6e2f9a, 0x5a2380];
  const s3 = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  const indColor = (pH) => { const x = clamp(pH - 1, 0, 13), i = Math.min(12, Math.floor(x)), t = x - i, a = s3(IND[i]), b = s3(IND[i + 1]); return a.map((v, j) => lerp(v, b[j], t)); };
  const css3 = (c) => `rgb(${c.map((v) => Math.round(v * 255)).join(',')})`;
  function calcPH(vB) { // бо Kw: дар дур аз эквивалентӣ — ҳамон −lg[H⁺] ва 14 + lg[OH⁻]
    const vT = (V_A + vB) / 1000, nB = (C_B * vB) / 1000;
    if (Math.abs(N_ACID - nB) < 1e-12) return 7;
    const C = (N_ACID - nB) / vT, H = (C + Math.sqrt(C * C + 4e-14)) / 2; return clamp(-Math.log10(H), 0, 14);
  }
  const TT = { drops: 0, pH: 1, step: 1, pouring: false, acc: 0, flying: [] };
  const rIn = (y) => (y <= 0.021 ? 0.0532 : y <= 0.12 ? lerp(0.0532, 0.0168, (y - 0.021) / 0.099) : y <= 0.129 ? lerp(0.0168, 0.0144, (y - 0.12) / 0.009) : 0.0144);
  const VOL = []; { let v = 0; for (let y = 0.0045; y <= 0.165; y += 0.0005) { VOL.push([y, v]); const r = rIn(y); v += Math.PI * r * r * 0.0005 * 1e6; } }
  const levelFor = (ml) => { for (let i = 1; i < VOL.length; i++) if (VOL[i][1] >= ml) { const [y0, v0] = VOL[i - 1], [y1, v1] = VOL[i]; return lerp(y0, y1, (ml - v0) / (v1 - v0)); } return VOL[VOL.length - 1][0]; };
  const liqGeo = (lv) => { const p = [new THREE.Vector2(0, 0.0045)]; for (let y = 0.0045; y < lv; y += 0.003) p.push(new THREE.Vector2(rIn(y) - 0.0006, y)); p.push(new THREE.Vector2(rIn(lv) - 0.0006, lv), new THREE.Vector2(0, lv)); return new THREE.LatheGeometry(p, 56); };

  // Тахтаи «Шкалаи pH»
  let phLast = '';
  const phTex = tex2(2048, 1216, (g, w, h) => {
    const pH = TT.pH;
    g.fillStyle = '#0e1115'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#eef2f5'; g.font = FONT(800, 66); g.fillText('Шкалаи pH', w / 2, 66);
    const x0 = 90, cw = (w - 2 * x0) / 14, cy = 196, chh = 200;
    for (let i = 0; i < 14; i++) {
      const x = x0 + i * cw; g.fillStyle = hex(IND[i]); rr(g, x + 4, cy, cw - 8, chh, 14); g.fill();
      const lg = g.createLinearGradient(0, cy, 0, cy + chh); lg.addColorStop(0, 'rgba(255,255,255,.18)'); lg.addColorStop(1, 'rgba(0,0,0,.15)'); g.fillStyle = lg; rr(g, x + 4, cy, cw - 8, chh, 14); g.fill();
      g.fillStyle = i >= 3 && i <= 6 ? '#14181c' : '#fff'; g.font = FONT(800, 64); g.fillText(String(i + 1), x + cw / 2, cy + chh / 2);
    }
    const mx = x0 + (clamp(pH, 0.5, 14.5) - 0.5) * cw;
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(mx - 26, cy - 50); g.lineTo(mx + 26, cy - 50); g.lineTo(mx, cy - 10); g.closePath(); g.fill(); g.fillRect(mx - 3, cy - 6, 6, chh + 12);
    g.font = FONT(800, 44); g.textAlign = 'left'; g.fillStyle = '#ff7b6b'; g.fillText('КИСЛОТА ←', x0, cy + chh + 58);
    g.textAlign = 'center'; g.fillStyle = '#7ddc7a'; g.fillText('НЕЙТРАЛӢ', w / 2, cy + chh + 58);
    g.textAlign = 'right'; g.fillStyle = '#a98bff'; g.fillText('→ ИШҚОР', w - x0, cy + chh + 58);
    g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.06)'; rr(g, w / 2 - 330, 530, 660, 130, 24); g.fill();
    g.fillStyle = css3(indColor(pH)); g.beginPath(); g.arc(w / 2 - 250, 595, 40, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.font = FONT(800, 76); g.fillText('pH = ' + fmt2(pH), w / 2 + 40, 598);
    g.fillStyle = '#cfd6dc'; g.font = FONT(700, 50); g.fillText('кислота + ишқор → намак + об (нейтрализатсия)', w / 2, 760);
    g.fillStyle = '#ffe08a'; g.font = FONT(800, 72); g.fillText('HCl + NaOH → NaCl + H₂O', w / 2, 880);
    g.fillStyle = '#9fc3ff'; g.font = FONT(700, 52); g.fillText('H⁺ + OH⁻ → H₂O', w / 2, 990);
    g.fillStyle = '#7f8a94'; g.font = FONT(600, 34); g.fillText('Индикатори универсалӣ ранги маҳлулро аз рӯи pH иваз мекунад', w / 2, 1100);
  });
  board(phTex, 0.8, 0.475, 0.55, 0.7, 'Шкалаи pH', 'Нишонаи сафед — pH-и ҷорӣ');

  // Штатив (тахтаи кабуд), колба, бюретка
  const dark = M(0x2b2f34, 0.5, 0.6);
  box(0.22, 0.012, 0.34, M(0x1f55b6, 0.38, 0.35), ST, TX, 0.006, TZ - 0.06);
  const FLY = 0.012, rodZ = TZ - 0.19, Y_TIP = 0.215, Y_SC = Y_TIP + 0.07, YB0 = Y_SC + 0.012, YB1 = YB0 + 0.52, Y0 = YB1 - 0.04, Y50 = Y0 - 0.45;
  cyl(0.0062, 0.0062, 0.9, steel, ST, TX, 0.012 + 0.45, rodZ, 20);
  for (const cy of [Y_SC + 0.14, Y0 - 0.06]) {
    box(0.03, 0.03, 0.03, dark, ST, TX, cy, rodZ);
    const arm = cyl(0.004, 0.004, 0.17, steel, ST, TX, cy, rodZ + 0.09, 12); arm.rotation.x = Math.PI / 2;
    for (const dx of [-0.0115, 0.0115]) box(0.006, 0.022, 0.03, M(0x30343a, 0.6), ST, TX + dx, cy, TZ);
  }
  const flask = new THREE.Group(); flask.position.set(TX, FLY, TZ); ST.add(flask);
  const liqMat = MP({ color: 0xffffff, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.9 });
  const liq = mesh(liqGeo(0.03), liqMat, flask, 0, 0, 0, false);
  lathe([[0, 0], [0.055, 0], [0.058, 0.005], [0.057, 0.02], [0.019, 0.118], [0.0165, 0.128], [0.0165, 0.165], [0.019, 0.168], [0.0185, 0.1695], [0.0145, 0.167], [0.0145, 0.129], [0.017, 0.12], [0.0535, 0.021], [0.054, 0.008], [0.05, 0.004], [0, 0.004]], glassMat(0xffffff, 0.14, 0.65), flask, 72, false);
  hit('flask', 'Колбаи конусӣ — 25 мл HCl 0,1 M', 'Бо индикатори универсалӣ', 0.13, 0.18, 0.13, TX, FLY + 0.085, TZ);
  const naohM = MP({ color: 0xc9d9e6, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.8 });
  const naoh = mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 24), naohM, ST, TX, 0, TZ, false);
  mesh(new THREE.CylinderGeometry(0.006, 0.006, Y50 - YB0, 24), naohM, ST, TX, (Y50 + YB0) / 2, TZ, false);
  mesh(new THREE.CylinderGeometry(0.0045, 0.0012, 0.058, 16), naohM, ST, TX, Y_TIP + 0.03, TZ, false);
  const bg = glassMat(0xffffff, 0.14, 0.65);
  cyl(0.0075, 0.0075, YB1 - YB0, bg, ST, TX, (YB0 + YB1) / 2, TZ, 32, true);
  cyl(0.0055, 0.0016, 0.06, bg, ST, TX, Y_TIP + 0.03, TZ, 24, true);
  cyl(0.009, 0.009, 0.016, glassMat(0xffffff, 0.2, 0.6), ST, TX, Y_SC, TZ, 20);
  const scH = new THREE.Group(); scH.position.set(TX, Y_SC, TZ); ST.add(scH);
  { const b = cyl(0.003, 0.003, 0.05, M(0x2f6fd6, 0.4), scH, 0, 0, 0, 12); b.rotation.z = Math.PI / 2; box(0.014, 0.01, 0.006, M(0x2f6fd6, 0.4), scH, 0.028, 0, 0); }
  { const span = Y0 - Y50 + 0.02;
    const grad = tex2(128, 2048, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.92)'; g.textAlign = 'left'; g.textBaseline = 'middle';
      for (let ml = 0; ml <= 50; ml += 0.5) { const y = ((0.01 + (ml / 50) * 0.45) / span) * h, maj = ml % 5 === 0, mid = ml % 1 === 0; g.fillRect(4, y - (maj ? 2.5 : 1.5), maj ? 58 : mid ? 38 : 22, maj ? 5 : 3); if (maj) { g.font = FONT(800, 34); g.fillText(String(ml), 68, y); } } });
    const gm = new THREE.Mesh(new THREE.CylinderGeometry(0.0077, 0.0077, span, 32, 1, true, -0.7, 1.4), new THREE.MeshBasicMaterial({ map: grad, transparent: true, depthWrite: false })); gm.position.set(TX, Y50 - 0.01 + span / 2, TZ); ST.add(gm); }
  hit('burette', 'Бюретка — NaOH 0,1 M', 'Клик — як қатра (0,05 мл)', 0.05, YB1 - Y_TIP, 0.05, TX, (YB1 + Y_TIP) / 2, TZ);
  hit('stand', 'Штатив бо клампҳо', 'Бюреткаро амудӣ нигоҳ медорад', 0.06, 0.9, 0.06, TX, 0.45, rodZ);
  function bottle(x, z, f, conc, name, mat, capCol, liquid) {
    const g = new THREE.Group(); g.position.set(x, 0, z); ST.add(g);
    if (liquid) mesh(new THREE.CylinderGeometry(0.0285, 0.0285, 0.07, 40), MP({ color: 0xcddbe6, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 }), g, 0, 0.041, 0, false);
    lathe([[0, 0], [0.03, 0], [0.032, 0.006], [0.032, 0.095], [0.026, 0.11], [0.012, 0.118], [0.012, 0.132], [0.0102, 0.132], [0.0102, 0.119], [0.0235, 0.109], [0.0295, 0.095], [0.0295, 0.006], [0, 0.005]], mat, g, 56, !liquid);
    cyl(0.0135, 0.0135, 0.022, M(capCol, 0.45), g, 0, 0.14, 0, 28);
    const lb = tex2(512, 256, (c, w, h) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h); c.fillStyle = hex(capCol); c.fillRect(0, 0, w, 34); c.fillRect(0, h - 20, w, 20);
      c.fillStyle = '#121519'; c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, f, w - 60, 96); c.fillText(f, w / 2, 100); fit(c, conc, w - 60, 52); c.fillStyle = '#c0261f'; c.fillText(conc, w / 2, 168); fit(c, name, w - 40, 34, 700); c.fillStyle = '#4a535c'; c.fillText(name, w / 2, 212); });
    const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.0325, 0.0325, 0.055, 40, 1, true, -0.85, 1.7), M(0xffffff, 0.6, 0, { map: lb })); lm.position.y = 0.05; g.add(lm);
    tip(g, `Шишаи ${f} ${conc}`, name);
  }
  bottle(0.85, -0.33, 'HCl', '0,1 M', 'кислотаи хлорид', glassMat(0xffffff, 0.16, 0.6), 0xc0261f, true);
  bottle(0.93, -0.19, 'NaOH', '0,1 M', 'гидроксиди натрий', M(0xf1f1ee, 0.45), 0x1f55b6, false);
  {
    const g = new THREE.Group(); g.position.set(0.93, 0, -0.05); ST.add(g);
    lathe([[0, 0], [0.019, 0], [0.02, 0.004], [0.02, 0.055], [0.012, 0.066], [0.008, 0.07], [0.008, 0.074], [0, 0.074]], MP({ color: 0x6a3208, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.85 }), g, 48);
    cyl(0.0095, 0.0095, 0.016, M(0x15171a, 0.5), g, 0, 0.082, 0, 24);
    const bulb = mesh(new THREE.SphereGeometry(0.0085, 20, 14), M(0x15171a, 0.55), g, 0, 0.097, 0); bulb.scale.set(1, 1.4, 1);
    const lb = tex2(512, 256, (c, w) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, 256); c.fillStyle = '#6cc04a'; c.fillRect(0, 0, w, 30); c.fillStyle = '#121519'; c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, 'Индикатори', w - 40, 64); c.fillText('Индикатори', w / 2, 100); fit(c, 'универсалӣ', w - 40, 64); c.fillText('универсалӣ', w / 2, 175); });
    const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.0205, 0.0205, 0.032, 32, 1, true, -0.9, 1.8), M(0xffffff, 0.6, 0, { map: lb })); lm.position.y = 0.028; g.add(lm);
    tip(g, 'Индикатори универсалӣ', 'Чанд қатра аллакай дар колба аст');
  }
  const dropGeo = new THREE.SphereGeometry(0.0026, 14, 10); dropGeo.scale(1, 1.35, 1);
  const dropMat = MP({ color: 0xdfeaf2, roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.85 });
  const pool = []; for (let i = 0; i < 24; i++) { const d = new THREE.Mesh(dropGeo, dropMat); d.visible = false; ST.add(d); pool.push(d); }

  const vNow = () => TT.drops * DROP;
  const topY = () => FLY + levelFor((V_A + vNow()) * VISK);
  function spawnDrop() {
    if (TT.drops + TT.flying.length >= V_MAX / DROP) { toast('Бюретка холӣ шуд — «Аз нав»-ро пахш кунед.', 'warn'); TT.pouring = false; return false; }
    const m = pool.find((d) => !d.visible); if (!m) return false;
    m.visible = true; m.position.set(TX, Y_TIP - 0.004, TZ); TT.flying.push({ m, v: 0 }); return true;
  }
  const STEPS2 = [
    ['pH-ро то ≈ 7 расонед', 'NaOH-ро аз бюретка ба колба резед. Ранги маҳлул аз сурх ба сабз иваз мешавад. Назди pH 7 қатраҳо сусттар меафтанд.'],
    ['Маҳлулро ишқорӣ кунед', 'Боз NaOH илова кунед, то барзиёдии OH⁻ пайдо шавад ва ранг бунафш гардад (pH ≥ 12).'],
    ['Офарин!', 'Кислота + ишқор → намак + об. Дар нуқтаи эквивалентӣ (25,00 мл NaOH) pH = 7,00. Индикатор: сурх → сабз → бунафш.'],
  ];
  function view2() {
    if (!active() || TAB() !== 2) return;
    const s = STEPS2[TT.step - 1];
    const pr = TT.step === 3 ? 1 : TT.step === 1 ? clamp((TT.pH - 1) / 6, 0, 1) / 3 : 1 / 3 + clamp((TT.pH - 7) / 5, 0, 1) / 3;
    setCard(TT.step === 3 ? 'Тамом ✓' : `Қадами ${TT.step} аз 3`, s[0], s[1], pr);
  }
  function updTitr(force) {
    const V = vNow(); TT.pH = calcPH(V); const c = indColor(TT.pH);
    liqMat.color.setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace);
    liq.geometry.dispose(); liq.geometry = liqGeo(topY() - FLY);
    const lv = Y0 - (V / V_MAX) * 0.45, hh = Math.max(0.0005, lv - Y50); naoh.scale.y = hh; naoh.position.y = Y50 + hh / 2;
    q('#stPh').textContent = fmt2(TT.pH); q('#stPhDot').style.background = css3(c); q('#stMark').style.left = clamp((TT.pH - 1) / 13, 0, 1) * 100 + '%';
    q('#stV').textContent = fmt2(V) + ' мл'; q('#stVt').textContent = fmt2(V_A + V) + ' мл';
    const s = fmt2(TT.pH); if (s !== phLast) { phLast = s; phTex.userData.redraw(); }
    if (!force) {
      if (TT.step === 1 && Math.abs(TT.pH - 7) <= 0.6) { TT.step = 2; toast(`pH ≈ ${fmt2(TT.pH)} — нейтрализатсия! Маҳлул сабз шуд.`, 'ok'); }
      else if (TT.step === 2 && TT.pH >= 12) { TT.step = 3; TT.pouring = false; toast('Маҳлул ишқорӣ ва бунафш шуд — Офарин!', 'ok'); }
    }
    view2();
  }
  function reset2() { TT.drops = 0; TT.step = 1; TT.pouring = false; TT.acc = 0; for (const f of TT.flying) f.m.visible = false; TT.flying = []; phLast = ''; updTitr(true); }
  const pourB = q('#stPour');
  const pourOff = () => { TT.pouring = false; pourB.classList.remove('on'); };
  pourB.addEventListener('pointerdown', (e) => { e.preventDefault(); TT.pouring = true; pourB.classList.add('on'); try { pourB.setPointerCapture(e.pointerId); } catch { /* */ } });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) pourB.addEventListener(ev, pourOff);
  pourB.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); TT.pouring = true; pourB.classList.add('on'); } });
  pourB.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') pourOff(); });
  pourB.addEventListener('contextmenu', (e) => e.preventDefault());
  q('#stDrop').addEventListener('click', () => spawnDrop());
  q('#stReset2').addEventListener('click', () => { reset2(); toast('Колба аз нав пур карда шуд: 25 мл HCl 0,1 M.'); });

  /* ---------- клик дар саҳна (дар баробари интерфейси лабораторияи асосӣ) ---------- */
  const sRay = new THREE.Raycaster(), sNdc = new THREE.Vector2();
  let sDown = null;
  stageEl.addEventListener('pointerdown', (e) => { sDown = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  stageEl.addEventListener('pointerup', (e) => {
    if (!sDown || e.target !== renderer.domElement) { sDown = null; return; }
    const moved = Math.hypot(e.clientX - sDown.x, e.clientY - sDown.y), dt = performance.now() - sDown.t; sDown = null;
    if (moved > 8 || dt > 700) return;
    const r = renderer.domElement.getBoundingClientRect();
    sNdc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); sRay.setFromCamera(sNdc, camera);
    const h = sRay.intersectObjects(stHits, false)[0]; if (!h) return;
    const k = h.object.userData.stKey;
    const isT2 = ['burette', 'flask', 'stand'].includes(k);
    if (!active()) { if (k !== 'tile') setView(isT2 ? 'titr' : 'flame'); return; }
    if (isT2) { if (TAB() !== 2) setView('titr'); else if (k === 'burette') spawnDrop(); return; }
    if (TAB() !== 1) { setView('flame'); return; }
    click1(k);
  });

  /* ---------- тугмаи HUD ---------- */
  const hudBtn = document.getElementById('hudFlame') || document.createElement('button');
  hudBtn.addEventListener('click', (e) => { e.preventDefault(); setView(active() ? 'table' : 'flame'); });
  window.addEventListener('lab:view', syncUI);

  /* ---------- давраи навсозӣ ---------- */
  let fT = 0, last = performance.now();
  function frame() {
    requestAnimationFrame(frame);
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; fT += dt;
    for (let i = tws.length - 1; i >= 0; i--) { const w = tws[i]; w.t += dt; const k = Math.min(1, w.t / w.dur); w.fn(w.e(k)); if (k >= 1) { tws.splice(i, 1); w.res(); } }
    // шӯъла
    const C = FL.cur, T = FL.tgt, kk = 1 - Math.exp(-dt * 6);
    for (const p of ['int', 'inner', 'h', 'r', 'glow', 'light']) C[p] = lerp(C[p], T[p], kk);
    C.col.lerp(T.col, 1 - Math.exp(-dt * 8));
    const on = C.int > 0.01, fl = 0.86 + 0.14 * Math.sin(fT * 23) * Math.sin(fT * 7.3 + 1) + 0.08 * Math.sin(fT * 41);
    fOuter.visible = fInner.visible = fGlow.visible = on;
    if (on) {
      const u = fOuter.material.uniforms; u.uTime.value = fT; u.uInt.value = C.int; u.uColor.value.copy(C.col); u.uBoost.value = FL.mode === 'salt' ? 2.4 : 1.4;
      const ui = fInner.material.uniforms; ui.uTime.value = fT * 1.3; ui.uInt.value = C.inner * 1.2; ui.uBoost.value = 1.6;
      fOuter.scale.set(C.r, C.h * (0.96 + 0.06 * fl), C.r);
      fGlow.material.color.copy(C.col); fGlow.material.opacity = C.glow * fl; const gs = 0.14 + C.glow * 0.42; fGlow.scale.set(gs, gs * 1.25, 1); fGlow.position.y = FL0.y + C.h * 0.45;
    }
    fLight.color.copy(C.col); fLight.intensity = C.light * fl;
    const pos = parts.geometry.attributes.position.array, rate = !on ? 0 : FL.mode === 'salt' ? 120 : 26;
    let sp = rate * dt + (Math.random() < (rate * dt) % 1 ? 1 : 0);
    for (let i = 0; i < P_N; i++) {
      if (pLife[i] > 0) { pLife[i] -= dt; pos[i * 3] += pVel[i * 3] * dt; pos[i * 3 + 1] += pVel[i * 3 + 1] * dt; pos[i * 3 + 2] += pVel[i * 3 + 2] * dt; if (pLife[i] <= 0) pos[i * 3 + 1] = -10; }
      else if (sp >= 1) { sp--; const a = Math.random() * Math.PI * 2, rr2 = Math.random() * C.r * 0.8; pos[i * 3] = FL0.x + Math.cos(a) * rr2; pos[i * 3 + 1] = FL0.y + C.h * (0.25 + Math.random() * 0.45); pos[i * 3 + 2] = FL0.z + Math.sin(a) * rr2;
        pVel[i * 3] = (Math.random() - 0.5) * 0.05; pVel[i * 3 + 1] = 0.12 + Math.random() * 0.22; pVel[i * 3 + 2] = (Math.random() - 0.5) * 0.05; pLife[i] = 0.25 + Math.random() * 0.45; }
    }
    parts.geometry.attributes.position.needsUpdate = true; parts.material.color.copy(C.col); parts.material.opacity = FL.mode === 'salt' ? 0.95 : 0.45;
    const sps = sparks.geometry.attributes.position.array; let any = false;
    for (let i = 0; i < S_N; i++) { if (sLife[i] <= 0) continue; any = true; sLife[i] -= dt; sVel[i * 3 + 1] -= 2.2 * dt; sps[i * 3] += sVel[i * 3] * dt; sps[i * 3 + 1] += sVel[i * 3 + 1] * dt; sps[i * 3 + 2] += sVel[i * 3 + 2] * dt; if (sLife[i] <= 0) sps[i * 3 + 1] = -10; }
    if (any) sparks.geometry.attributes.position.needsUpdate = true;
    wireMat.emissiveIntensity = lerp(wireMat.emissiveIntensity, wireHeat * (3.4 + 0.8 * fl), 1 - Math.exp(-dt * (wireHeat ? 2.5 : 1.5)));
    if (arrow.visible) { const b = arrow.userData.base; arrow.position.set(b.x, b.y + 0.012 * Math.sin(fT * 3.2), b.z); arrow.rotation.y += dt * 1.4; const ph = (fT * 0.85) % 1; ring.scale.setScalar(ring.userData.r * (1 + 0.55 * ph)); ring.material.opacity = 0.9 * (1 - ph); }
    // титронӣ
    const near = TT.pH > 2.3 && TT.pH < 11.3;
    if (TT.pouring) { TT.acc += dt * (near ? 2.2 : 9); while (TT.acc >= 1) { TT.acc -= 1; if (!spawnDrop()) break; } }
    scH.rotation.y = lerp(scH.rotation.y, TT.pouring ? Math.PI / 2 : 0, 1 - Math.exp(-dt * 10));
    if (TT.flying.length) {
      const ty = topY(); let landed = 0;
      for (let i = TT.flying.length - 1; i >= 0; i--) { const f = TT.flying[i]; f.v += 6.5 * dt; f.m.position.y -= f.v * dt; if (f.m.position.y <= ty) { f.m.visible = false; TT.flying.splice(i, 1); landed++; } }
      for (let i = 0; i < landed; i++) { TT.drops++; updTitr(false); } // ҳар қатра алоҳида — то pH 7 гузаронда нашавад
    }
  }
  reset1(); reset2(); syncUI(); frame();
  window.LAB3D = Object.assign(window.LAB3D || {}, { station: { st, TT, click1, spawnDrop, updTitr, get sample() { return sampleX; } } });
}
