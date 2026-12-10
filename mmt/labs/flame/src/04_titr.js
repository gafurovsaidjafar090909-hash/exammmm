/* =====================================================================
   ТАБИ 2: КИСЛОТА ВА ИШҚОР — титронии HCl 0,1 M бо NaOH 0,1 M
   ===================================================================== */
const TX = 2.4, TZ = 0.0;
const N_ACID = 0.0025, C_BASE = 0.1, V_ACID = 25, DROP_ML = 0.05, V_MAX = 50;
const VISK = 6; // миқёси визуалии ҳаҷм дар колба
// Шкалаи индикатори универсалӣ: pH 1 … 14
const IND = [0xe8212b, 0xf04a24, 0xf57a1f, 0xf9a51b, 0xfbd216, 0xc9dd2a, 0x6cc04a, 0x2fa66b, 0x1f9a9c, 0x2378c4, 0x3a55b5, 0x5a3fa8, 0x6e2f9a, 0x5a2380];
function indColor(pH) {
  const x = clamp(pH - 1, 0, 13), i = Math.min(12, Math.floor(x)), t = x - i;
  const a = srgb3(IND[i]), b = srgb3(IND[i + 1]);
  return a.lerp(b, t);
}
const css3 = (v) => `rgb(${Math.round(v.x * 255)},${Math.round(v.y * 255)},${Math.round(v.z * 255)})`;
/** pH аз рӯи мол. Бо ҳисоби Kw — дар дур аз нуқтаи эквивалентӣ ҳамон формулаҳои −lg[H⁺] ва 14 + lg[OH⁻]. */
function calcPH(vB) {
  const vTot = (V_ACID + vB) / 1000;
  const nB = (C_BASE * vB) / 1000;
  if (Math.abs(N_ACID - nB) < 1e-12) return 7;
  const C = (N_ACID - nB) / vTot;               // >0 — барзиёдии H⁺, <0 — барзиёдии OH⁻
  const H = (C + Math.sqrt(C * C + 4e-14)) / 2; // [H⁺]
  return clamp(-Math.log10(H), 0, 14);
}

const TT = { drops: 0, pH: 1, step: 1, pouring: false, acc: 0, flying: [] };
let liquidMesh, liquidMat, naohMesh, scHandle, phTex, Y_TIP, Y0, Y50, FLASK_Y;
let dropPool = [];

/* ---------- профили колбаи конусӣ ---------- */
function flaskRin(y) {
  if (y <= 0.021) return 0.0532;
  if (y <= 0.12) return lerp(0.0532, 0.0168, (y - 0.021) / 0.099);
  if (y <= 0.129) return lerp(0.0168, 0.0144, (y - 0.12) / 0.009);
  return 0.0144;
}
const VOL_T = []; // [y, мл-и модел]
(function () { let v = 0; for (let y = 0.0045; y <= 0.165; y += 0.0005) { VOL_T.push([y, v]); const r = flaskRin(y); v += Math.PI * r * r * 0.0005 * 1e6; } })();
function levelFor(mlModel) {
  for (let i = 1; i < VOL_T.length; i++) if (VOL_T[i][1] >= mlModel) { const [y0, v0] = VOL_T[i - 1], [y1, v1] = VOL_T[i]; return lerp(y0, y1, (mlModel - v0) / (v1 - v0)); }
  return VOL_T[VOL_T.length - 1][0];
}
function liquidGeo(level) {
  const pts = [new THREE.Vector2(0, 0.0045)];
  for (let y = 0.0045; y < level; y += 0.003) pts.push(new THREE.Vector2(flaskRin(y) - 0.0005, y));
  pts.push(new THREE.Vector2(flaskRin(level) - 0.0005, level), new THREE.Vector2(0, level));
  return new THREE.LatheGeometry(pts, 56);
}

/* ---------- Тахтаи «Шкалаи pH» ---------- */
function drawPHBoard(g, w, h) {
  const pH = TT.pH;
  g.fillStyle = '#0e1115'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#eef2f5'; g.font = `800 66px ${FONT}`; g.fillText('Шкалаи pH', w / 2, 66);
  const x0 = 90, cw = (w - 2 * x0) / 14, cy = 196, chh = 200;
  for (let i = 0; i < 14; i++) {
    const x = x0 + i * cw;
    g.fillStyle = hexCss(IND[i]); rrect(g, x + 4, cy, cw - 8, chh, 14); g.fill();
    const lg = g.createLinearGradient(0, cy, 0, cy + chh); lg.addColorStop(0, 'rgba(255,255,255,.18)'); lg.addColorStop(1, 'rgba(0,0,0,.15)');
    g.fillStyle = lg; rrect(g, x + 4, cy, cw - 8, chh, 14); g.fill();
    g.fillStyle = i >= 3 && i <= 6 ? '#14181c' : '#ffffff'; g.font = `800 64px ${FONT}`; g.fillText(String(i + 1), x + cw / 2, cy + chh / 2);
  }
  // нишонаи pH-и ҷорӣ
  const mx = x0 + (clamp(pH, 0.5, 14.5) - 0.5) * cw;
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(mx - 26, cy - 50); g.lineTo(mx + 26, cy - 50); g.lineTo(mx, cy - 10); g.closePath(); g.fill();
  g.fillRect(mx - 3, cy - 6, 6, chh + 12);
  g.font = `800 44px ${FONT}`;
  g.textAlign = 'left'; g.fillStyle = '#ff7b6b'; g.fillText('КИСЛОТА ←', x0, cy + chh + 58);
  g.textAlign = 'center'; g.fillStyle = '#7ddc7a'; g.fillText('НЕЙТРАЛӢ', w / 2, cy + chh + 58);
  g.textAlign = 'right'; g.fillStyle = '#a98bff'; g.fillText('→ ИШҚОР', w - x0, cy + chh + 58);
  // pH-и ҷорӣ
  g.textAlign = 'center';
  const col = css3(indColor(pH));
  g.fillStyle = 'rgba(255,255,255,.06)'; rrect(g, w / 2 - 330, 530, 660, 130, 24); g.fill();
  g.fillStyle = col; g.beginPath(); g.arc(w / 2 - 250, 595, 40, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff'; g.font = `800 76px ${FONT}`; g.fillText('pH = ' + fmt(pH), w / 2 + 40, 598);
  g.fillStyle = '#cfd6dc'; g.font = `700 50px ${FONT}`;
  g.fillText('кислота + ишқор → намак + об (нейтрализатсия)', w / 2, 760);
  g.fillStyle = '#ffe08a'; g.font = `800 72px ${FONT}`; g.fillText('HCl + NaOH → NaCl + H₂O', w / 2, 880);
  g.fillStyle = '#9fc3ff'; g.font = `700 52px ${FONT}`; g.fillText('H⁺ + OH⁻ → H₂O', w / 2, 990);
  g.fillStyle = '#7f8a94'; g.font = `600 34px ${FONT}`; g.fillText('Индикатори универсалӣ ранги маҳлулро аз рӯи pH иваз мекунад', w / 2, 1100);
}
let phLast = '';
function refreshPHBoard() {
  const s = fmt(TT.pH); if (s === phLast) return; phLast = s;
  const c = phTex.image; drawPHBoard(c.getContext('2d'), c.width, c.height); phTex.needsUpdate = true;
}

/* ---------- сохтани таби 2 ---------- */
function buildTitrTab() {
  phTex = canvasTex(2048, 1216, drawPHBoard);
  wallBoard(phTex, 1.6, 0.95, TX, TY + 0.79);
  hitbox('phboard', 'Шкалаи pH', 1.62, 0.97, 0.03, TX, TY + 0.79, WALLZ + 0.03, scene, 'Нишонаи сафед — pH-и ҷорӣ');
  for (const s of sockets.slice(2)) hitbox('socket', 'Розеткаҳо', 0.09, 0.09, 0.02, s.position.x, s.position.y, s.position.z);

  // Штатив: тахтаи кабуд, мили пӯлодӣ, клампҳо
  const steel = std(0xc9cfd5, 0.25, 1), dark = std(0x2b2f34, 0.5, 0.6);
  box(0.24, 0.012, 0.34, std(0x1f55b6, 0.38, 0.35), TX, TY + 0.006, TZ - 0.06);
  FLASK_Y = TY + 0.012;
  const rodZ = TZ - 0.19;
  cyl(0.0062, 0.0062, 0.9, steel, TX, TY + 0.012 + 0.45, rodZ, scene, true, 20);
  cyl(0.012, 0.012, 0.01, dark, TX, TY + 0.017, rodZ, scene, true, 20);
  Y_TIP = TY + 0.215;
  const Y_SC = Y_TIP + 0.07, YB0 = Y_SC + 0.012, YB1 = YB0 + 0.52;
  Y0 = YB1 - 0.04; Y50 = Y0 - 0.45;
  for (const cy of [Y_SC + 0.14, Y0 - 0.06]) {
    box(0.03, 0.03, 0.03, dark, TX, cy, rodZ, scene);                          // муфта
    const arm = cyl(0.004, 0.004, 0.17, steel, TX, cy, rodZ + 0.09, scene, true, 12); arm.rotation.x = Math.PI / 2;
    for (const dx of [-0.0115, 0.0115]) box(0.006, 0.022, 0.03, std(0x30343a, 0.6), TX + dx, cy, TZ, scene); // ҷағҳои кламп
    box(0.03, 0.008, 0.012, dark, TX, cy, TZ - 0.018, scene);
  }
  const knob = cyl(0.007, 0.007, 0.016, dark, TX + 0.022, Y_SC + 0.14, rodZ, scene, true, 12); knob.rotation.z = Math.PI / 2;

  // Колбаи конусӣ
  const flask = new THREE.Group(); flask.position.set(TX, FLASK_Y, TZ); scene.add(flask);
  lathe([[0, 0], [0.055, 0], [0.058, 0.005], [0.057, 0.02], [0.019, 0.118], [0.0165, 0.128], [0.0165, 0.165], [0.019, 0.168], [0.0185, 0.1695],
    [0.0145, 0.167], [0.0145, 0.129], [0.017, 0.12], [0.0535, 0.021], [0.054, 0.008], [0.05, 0.004], [0, 0.004]], glassMat({ thickness: 0.003 }), 72, flask, false);
  // моеъ — ношаффоф (дар Three.js ашёи шаффоф аз паси шишаи transmission намоён нест), бо сатҳи ялақнок
  liquidMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2 });
  liquidMesh = mesh(liquidGeo(0.03), liquidMat, 0, 0, 0, flask, false);
  // нишонаҳои ҳаҷм дар колба
  const fl = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `700 30px ${FONT}`; g.textAlign = 'left';
    [[200, '50'], [140, '100'], [80, '150']].forEach(([y, t]) => { g.fillRect(20, y, 60, 4); g.fillText(t, 90, y + 10); }); });
  const flM = new THREE.Mesh(new THREE.CylinderGeometry(0.0425, 0.0505, 0.05, 32, 1, true, -0.45, 0.9), new THREE.MeshBasicMaterial({ map: fl, transparent: true, depthWrite: false, toneMapped: false }));
  flM.position.y = 0.06; flask.add(flM);
  hitbox('flask', 'Колбаи конусӣ — 25 мл HCl 0,1 M', 0.13, 0.18, 0.13, TX, FLASK_Y + 0.085, TZ, scene, 'Бо индикатори универсалӣ');

  // Бюретка бо NaOH 0,1 M
  const bur = glassMat({ thickness: 0.001 });
  cyl(0.0075, 0.0075, YB1 - YB0, bur, TX, (YB0 + YB1) / 2, TZ, scene, false, 32).material = bur;
  const tipG = cyl(0.0055, 0.0016, 0.06, bur, TX, Y_TIP + 0.03, TZ, scene, false, 24);
  cyl(0.009, 0.009, 0.016, glassMat({ thickness: 0.004 }), TX, Y_SC, TZ, scene, false, 20); // ҷисми кран
  scHandle = new THREE.Group(); scHandle.position.set(TX, Y_SC, TZ); scene.add(scHandle);
  const scBar = cyl(0.003, 0.003, 0.05, std(0x2f6fd6, 0.4), 0, 0, 0.0, scHandle, true, 12); scBar.rotation.z = Math.PI / 2;
  box(0.014, 0.01, 0.006, std(0x2f6fd6, 0.4), 0.028, 0, 0, scHandle);
  const naohMat = new THREE.MeshPhysicalMaterial({ color: 0xc9d9e6, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.3 });
  naohMesh = mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 24), naohMat, TX, 0, TZ, scene, false);
  mesh(new THREE.CylinderGeometry(0.0045, 0.0012, 0.058, 16), naohMat, TX, Y_TIP + 0.03, TZ, scene, false);
  mesh(new THREE.CylinderGeometry(0.006, 0.006, Y50 - YB0, 24), naohMat, TX, (Y50 + YB0) / 2, TZ, scene, false);
  // ҷадвали тақсимот: 0 дар боло, 50 дар поён
  const span = Y0 - Y50 + 0.02, gH = 2048;
  const grad = canvasTex(128, gH, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.92)'; g.textAlign = 'left'; g.textBaseline = 'middle';
    for (let ml = 0; ml <= 50; ml += 0.5) {
      const y = ((0.01 + (ml / 50) * 0.45) / span) * h;
      const major = ml % 5 === 0, mid = ml % 1 === 0;
      g.fillRect(4, y - (major ? 2.5 : 1.5), major ? 58 : mid ? 38 : 22, major ? 5 : 3);
      if (major) { g.font = `800 34px ${FONT}`; g.fillText(String(ml), 68, y); }
    }
  });
  const gradM = new THREE.Mesh(new THREE.CylinderGeometry(0.0077, 0.0077, span, 32, 1, true, -0.7, 1.4), new THREE.MeshBasicMaterial({ map: grad, transparent: true, depthWrite: false, toneMapped: false }));
  gradM.position.set(TX, Y50 - 0.01 + span / 2, TZ); scene.add(gradM);
  hitbox('burette', 'Бюретка — NaOH 0,1 M', 0.05, YB1 - Y_TIP, 0.05, TX, (YB1 + Y_TIP) / 2, TZ, scene, 'Клик — як қатра (0,05 мл)');
  hitbox('stand', 'Штатив бо клампҳо', 0.06, 0.9, 0.06, TX, TY + 0.45, rodZ, scene, 'Бюреткаро амудӣ нигоҳ медорад');

  // Шишаҳои реактив бо тамға
  bottle(2.76, -0.3, 'HCl', '0,1 M', 'кислотаи хлорид', glassMat({ thickness: 0.004 }), 0xc0261f, true, 'bHCl', 'Шишаи HCl 0,1 M');
  bottle(2.9, -0.27, 'NaOH', '0,1 M', 'гидроксиди натрий', std(0xf1f1ee, 0.45, 0, { transparent: true, opacity: 0.96 }), 0x1f55b6, false, 'bNaOH', 'Шишаи NaOH 0,1 M');
  dropperBottle(3.03, -0.24);

  // қатраҳо (пул)
  const dropGeo = new THREE.SphereGeometry(0.0026, 14, 10); dropGeo.scale(1, 1.35, 1);
  const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xeef6ff, transmission: 0.85, roughness: 0.02, ior: 1.34, thickness: 0.004, envMapIntensity: 1.4 });
  for (let i = 0; i < 24; i++) { const d = new THREE.Mesh(dropGeo, dropMat); d.visible = false; scene.add(d); dropPool.push(d); }
  updateTitr(true);
}
function bottle(x, z, f, conc, name, mat, capCol, liquid, keyName, title) {
  const g = new THREE.Group(); g.position.set(x, TY, z); scene.add(g);
  lathe([[0, 0], [0.03, 0], [0.032, 0.006], [0.032, 0.095], [0.026, 0.11], [0.012, 0.118], [0.012, 0.132], [0.0102, 0.132], [0.0102, 0.119], [0.0235, 0.109], [0.0295, 0.095], [0.0295, 0.006], [0, 0.005]], mat, 56, g, !liquid);
  if (liquid) mesh(new THREE.CylinderGeometry(0.0288, 0.0288, 0.07, 40), new THREE.MeshPhysicalMaterial({ color: 0xcddbe6, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.3 }), 0, 0.006 + 0.035, 0, g, false);
  cyl(0.0135, 0.0135, 0.022, std(capCol, 0.45), 0, 0.14, 0, g, true, 28);
  const lbl = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h); c.fillStyle = hexCss(capCol); c.fillRect(0, 0, w, 34); c.fillRect(0, h - 20, w, 20);
    c.fillStyle = '#121519'; c.textAlign = 'center'; c.textBaseline = 'middle';
    fitFont(c, f, w - 60, 96); c.fillText(f, w / 2, 100);
    fitFont(c, conc, w - 60, 52, 800); c.fillStyle = '#c0261f'; c.fillText(conc, w / 2, 168);
    fitFont(c, name, w - 40, 34, 700); c.fillStyle = '#4a535c'; c.fillText(name, w / 2, 212);
  });
  const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.0325, 0.0325, 0.055, 40, 1, true, -0.85, 1.7), std(0xffffff, 0.6, 0, { map: lbl })); lm.position.y = 0.05; g.add(lm);
  hitbox(keyName, title, 0.07, 0.16, 0.07, x, TY + 0.08, z, scene, name);
}
function dropperBottle(x, z) {
  const g = new THREE.Group(); g.position.set(x, TY, z); scene.add(g);
  lathe([[0, 0], [0.019, 0], [0.02, 0.004], [0.02, 0.055], [0.012, 0.066], [0.008, 0.07], [0.008, 0.074], [0, 0.074]], glassMat({ color: 0x8a4a12, thickness: 0.004, attenuationColor: new THREE.Color(0x6a3208), attenuationDistance: 0.03 }), 48, g, false);
  cyl(0.0095, 0.0095, 0.016, std(0x15171a, 0.5), 0, 0.082, 0, g, true, 24);
  const bulb = mesh(new THREE.SphereGeometry(0.0085, 20, 14), std(0x15171a, 0.55), 0, 0.097, 0, g); bulb.scale.set(1, 1.4, 1);
  const lbl = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#6cc04a'; c.fillRect(0, 0, w, 30);
    c.fillStyle = '#121519'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitFont(c, 'Индикатори', w - 40, 64); c.fillText('Индикатори', w / 2, 100); fitFont(c, 'универсалӣ', w - 40, 64); c.fillText('универсалӣ', w / 2, 175); });
  const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.0205, 0.0205, 0.032, 32, 1, true, -0.9, 1.8), std(0xffffff, 0.6, 0, { map: lbl })); lm.position.y = 0.028; g.add(lm);
  hitbox('ind', 'Индикатори универсалӣ', 0.05, 0.12, 0.05, x, TY + 0.055, z, scene, 'Чанд қатра аллакай дар колба аст');
}

/* ---------- қатраҳо ва ҳисоб ---------- */
const vNow = () => TT.drops * DROP_ML;
function liquidTopY() { return FLASK_Y + levelFor((V_ACID + vNow()) * VISK); }
function spawnDrop() {
  if (TT.drops + TT.flying.length >= V_MAX / DROP_ML) { warn('Бюретка холӣ шуд — «Аз нав»-ро пахш кунед.'); TT.pouring = false; return false; }
  const m = dropPool.find((d) => !d.visible); if (!m) return false;
  m.visible = true; m.position.set(TX, Y_TIP - 0.004, TZ);
  TT.flying.push({ m, v: 0 });
  return true;
}
const STEPS2 = [
  { t: 'pH-ро то ≈ 7 расонед', d: 'NaOH-ро аз бюретка ба колба резед. Ранги маҳлул аз сурх ба сабз иваз мешавад. Назди pH 7 қатраҳо сусттар меафтанд — эҳтиёт шавед.' },
  { t: 'Маҳлулро ишқорӣ кунед', d: 'Боз NaOH илова кунед, то барзиёдии OH⁻ пайдо шавад ва ранг бунафш гардад (pH ≥ 12).' },
  { t: 'Офарин!', d: 'Шумо дидед: кислота + ишқор → намак + об. Дар нуқтаи эквивалентӣ (25,00 мл NaOH) pH = 7,00. Индикатор аз сурх → сабз → бунафш гузашт.' },
];
function stepView2() {
  if (TAB !== 2) return;
  const s = STEPS2[TT.step - 1];
  setCard(TT.step === 3 ? 'Тамом ✓' : `Қадами ${TT.step} аз 3`, s.t, s.d, TT.step === 3 ? 1 : (TT.step - 1) / 3 + clamp((TT.pH - 1) / 6, 0, 1) * (TT.step === 1 ? 1 / 3 : 0) + (TT.step === 2 ? clamp((TT.pH - 7) / 5, 0, 1) / 3 : 0));
}
function updateTitr(force) {
  const V = vNow();
  TT.pH = calcPH(V);
  const col = indColor(TT.pH);
  liquidMat.color.setRGB(col.x, col.y, col.z, THREE.SRGBColorSpace);
  liquidMesh.geometry.dispose(); liquidMesh.geometry = liquidGeo(liquidTopY() - FLASK_Y);
  const lvl = Y0 - (V / V_MAX) * 0.45, bottom = Y50 - 0.0;
  const hgt = Math.max(0.0005, lvl - bottom); naohMesh.scale.y = hgt; naohMesh.position.y = bottom + hgt / 2;
  $('#phVal').textContent = fmt(TT.pH); $('#phDot').style.background = css3(col);
  $('#phMark').style.left = (clamp((TT.pH - 1) / 13, 0, 1) * 100) + '%';
  $('#vVal').textContent = fmt(V) + ' мл'; $('#vTot').textContent = fmt(V_ACID + V) + ' мл';
  refreshPHBoard();
  if (!force) {
    if (TT.step === 1 && Math.abs(TT.pH - 7) <= 0.6) { TT.step = 2; toast(`pH ≈ ${fmt(TT.pH)} — нейтрализатсия! Маҳлул сабз шуд.`, 0x6cc04a, 4200); }
    else if (TT.step === 2 && TT.pH >= 12) { TT.step = 3; TT.pouring = false; toast('Маҳлул ишқорӣ ва бунафш шуд — Офарин!', 0x8a5cff, 4200); }
  }
  stepView2();
}
function resetTitr() {
  TT.drops = 0; TT.step = 1; TT.pouring = false; TT.acc = 0;
  for (const f of TT.flying) f.m.visible = false; TT.flying = [];
  phLast = ''; updateTitr(true);
}
function titrFrame(dt) {
  const near = TT.pH > 2.3 && TT.pH < 11.3;
  if (TT.pouring) {
    TT.acc += dt * (near ? 2.2 : 9);
    while (TT.acc >= 1) { TT.acc -= 1; if (!spawnDrop()) break; }
  }
  scHandle.rotation.y = lerp(scHandle.rotation.y, TT.pouring ? Math.PI / 2 : 0, 1 - Math.exp(-dt * 10));
  if (!TT.flying.length) return;
  const top = liquidTopY();
  let landed = 0;
  for (let i = TT.flying.length - 1; i >= 0; i--) {
    const f = TT.flying[i]; f.v += 6.5 * dt; f.m.position.y -= f.v * dt;
    if (f.m.position.y <= top) { f.m.visible = false; TT.flying.splice(i, 1); landed++; }
  }
  // ҳар қатра алоҳида — то нуқтаи pH 7 (25,00 мл) гузаронда нашавад
  for (let i = 0; i < landed; i++) { TT.drops++; updateTitr(false); }
}
