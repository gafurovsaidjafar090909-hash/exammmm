/* ===================== 1. ЭЛЕКТР ===================== */
const SECTIONS = [];
SECTIONS.push((() => {
  const S = {
    id: 'elec', name: 'Электр', icon: '⚡', color: '#f59e0b',
    cam: { pos: [0.05, 1.9, 1.85], target: [0.05, TY, -0.02] },
    board: { formula: 'I = U / R', facts: ['Пайдарпай: R = R₁ + R₂ — ҷараён дар ҳама ҷо якхела аст', 'Параллел: 1/R = 1/R₁ + 1/R₂ — шиддат дар шохаҳо якхела аст', 'Тавон: P = U·I = I²·R; равшании лампа аз тавон вобаста аст'] },
    desc: 'Занҷири электрикӣ аз асбобҳои воқеии мактабӣ: блоки манбаъ, калид, реостат, амперметр ва лампаҳо. Дастаки блокро гардонед, ҳаракатдиҳандаи реостатро кашед ва ба калид пахш кунед.',
    formula: 'I = U / R<sub>умумӣ</sub><small>R<sub>лампа</sub> = 10 Ом · P = I²·R</small>',
    reads: ['Шиддат U', 'Ҷараён I', 'Муқовимати умумӣ R', 'Тавони лампаҳо P'],
    cols: ['Ҳолат', 'U, В', 'R, Ом', 'I, А', 'P, Вт'],
    task: '<ol><li>Як лампа: шиддатро 3, 6, 9 ва 12 В гузоред ва ҳар дафъа ҷараёнро сабт кунед.</li><li>Нисбати U/I-ро ҳисоб кунед. Оё он доимӣ аст?</li><li>Ду лампаро пайдарпай, баъд параллел пайваст кунед. Дар кадом ҳолат лампаҳо равшантаранд? Чаро?</li></ol>',
    quiz: [
      { q: 'Агар шиддат ду баробар зиёд шавад (R тағйир наёбад), ҷараён чӣ мешавад?', o: ['Ду баробар кам мешавад', 'Ду баробар зиёд мешавад', 'Тағйир намеёбад', 'Чор баробар зиёд мешавад'], a: 1, why: 'Аз рӯи қонуни Ом I = U/R: ҷараён ба шиддат мустақиман мутаносиб аст.' },
      { q: 'Ду лампаи 10 Омӣ пайдарпай пайваст шудаанд. Муқовимати умумӣ чанд аст?', o: ['5 Ом', '10 Ом', '20 Ом', '100 Ом'], a: 2, why: 'Ҳангоми пайвасти пайдарпай муқовиматҳо ҷамъ мешаванд: 10 + 10 = 20 Ом.' },
      { q: 'Ду лампаи 10 Омӣ параллел пайваст шудаанд. Муқовимати умумӣ чанд аст?', o: ['5 Ом', '10 Ом', '20 Ом', '0 Ом'], a: 0, why: '1/R = 1/10 + 1/10 = 2/10, пас R = 5 Ом.' },
      { q: 'Амперметр ба занҷир чӣ гуна пайваст карда мешавад?', o: ['Параллел ба истеъмолкунанда', 'Пайдарпай', 'Фақат ба манбаъ', 'Фарқ надорад'], a: 1, why: 'Амперметр ҷараёни аз худ гузарандаро чен мекунад, бинобар ин пайдарпай пайваст мешавад.' },
    ],
  };
  const st = { U: 6, Rr: 0, closed: true, mode: 'one', dots: true, I: 0, needle: 0, needleV: 0 };
  let g, psuDisp, knob, blade, slider, needle, lamps = [], wiresG, dotsMesh, wires = [];
  const T = {};       // нуқтаҳои клеммаҳо (локалӣ)

  S.build = () => {
    g = new THREE.Group(); g.position.y = TY; S.group = g;
    // --- Блоки манбаъ ---
    const psu = new THREE.Group(); psu.position.set(-0.85, 0, -0.2); g.add(psu);
    mesh(roundedBoxGeo(0.36, 0.17, 0.26, 0.015), std(0xd9dcdf, { roughness: 0.45 }), 0, 0.085, 0, psu);
    box(0.34, 0.12, 0.004, MAT.blackPlastic, 0, 0.09, 0.131, psu).castShadow = false;
    psuDisp = canvasTex(256, 96, (c, w, h) => {
      c.fillStyle = '#1a0605'; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,40,30,.12)'; c.font = '700 70px "Noto Sans",monospace'; c.textAlign = 'right'; c.textBaseline = 'middle';
      c.fillText('88,8', 200, 52);
      c.fillStyle = '#ff3b2f'; c.shadowColor = '#ff2a1a'; c.shadowBlur = 14;
      c.fillText(fmt(st.U, 1), 200, 52); c.shadowBlur = 0; c.font = '700 34px "Noto Sans",sans-serif'; c.fillText('В', 245, 58);
    }, { text: true });
    mesh(new THREE.PlaneGeometry(0.13, 0.049), new THREE.MeshBasicMaterial({ map: psuDisp, toneMapped: false }), -0.08, 0.1, 0.134, psu, false);
    const kn = new THREE.Group(); kn.position.set(0.06, 0.1, 0.135); psu.add(kn);
    knob = new THREE.Group(); kn.add(knob);
    const kb = cyl(0.028, 0.03, 0.03, MAT.blackPlastic, 0, 0, 0.015, knob, 32); kb.rotation.x = Math.PI / 2;
    box(0.005, 0.022, 0.004, MAT.whitePlastic, 0, 0.012, 0.031, knob);
    const ticks = label3d('0 ··· 12 В', { w: 256, h: 48, size: 30, color: '#222', sw: 0.08 }); ticks.position.set(0.06, 0.145, 0.134); psu.add(ticks);
    const lbl = label3d('БЛОКИ МАНБАЪ', { w: 384, h: 48, size: 30, color: '#333', sw: 0.15 }); lbl.position.set(-0.07, 0.158, 0.133); psu.add(lbl);
    // клеммаҳо болои блок
    const post = (x, mat) => { cyl(0.012, 0.012, 0.02, mat, x, 0.18, 0.08, psu, 16); cyl(0.004, 0.004, 0.02, MAT.brass, x, 0.2, 0.08, psu, 8); };
    post(0.1, MAT.redPlastic); post(0.15, MAT.blackPlastic);
    T.psuP = new V3(-0.85 + 0.1, 0.205, -0.12); T.psuN = new V3(-0.85 + 0.15, 0.205, -0.12);
    const pl = label3d('+', { w: 64, h: 64, size: 56, color: '#c62828', sw: 0.02 }); pl.position.set(0.1, 0.171, 0.115); pl.rotation.x = -Math.PI / 2; psu.add(pl);
    const mn = label3d('−', { w: 64, h: 64, size: 56, color: '#111', sw: 0.02 }); mn.position.set(0.15, 0.171, 0.115); mn.rotation.x = -Math.PI / 2; psu.add(mn);
    addTarget(kn, {
      cursor: 'grab',
      onDown(hit, ray) { this.p0 = rayOnFacing(ray, hit.point); this.u0 = st.U; return !!this.p0; },
      onMove(ray) {
        const p = rayOnFacing(ray, this.p0); if (!p) return;
        const d = (p.x - this.p0.x) + (p.y - this.p0.y);
        setU(Math.round(clamp(this.u0 + d * 60, 0, 12) * 2) / 2);
      },
      onWheel(dy) { setU(clamp(st.U - dy * 0.5, 0, 12)); },
    });

    // --- Калиди кордӣ ---
    const sw = new THREE.Group(); sw.position.set(-0.4, 0, 0.27); g.add(sw);
    box(0.22, 0.016, 0.08, MAT.woodLight, 0, 0.008, 0, sw);
    box(0.012, 0.035, 0.03, MAT.copper, -0.07, 0.033, 0, sw); // ошиқ-маъшуқ
    box(0.006, 0.03, 0.026, MAT.copper, 0.06, 0.031, -0.006, sw); box(0.006, 0.03, 0.026, MAT.copper, 0.06, 0.031, 0.006, sw);
    blade = new THREE.Group(); blade.position.set(-0.07, 0.042, 0); sw.add(blade);
    box(0.15, 0.004, 0.018, MAT.copper, 0.075, 0, 0, blade);
    const hd = cyl(0.009, 0.011, 0.05, MAT.redPlastic, 0.14, 0.025, 0, blade, 16);
    [[-0.095, 'L'], [0.095, 'R']].forEach(([x]) => { cyl(0.009, 0.009, 0.012, MAT.brass, x, 0.022, 0, sw, 16); });
    T.swA = new V3(-0.4 - 0.095, 0.03, 0.27); T.swB = new V3(-0.4 + 0.095, 0.03, 0.27);
    addTarget(sw, { cursor: 'pointer', onDown() { setClosed(!st.closed); return false; } });

    // --- Реостат ---
    const rh = new THREE.Group(); rh.position.set(0.05, 0, -0.27); g.add(rh);
    box(0.06, 0.13, 0.08, MAT.blackPlastic, -0.27, 0.065, 0, rh); box(0.06, 0.13, 0.08, MAT.blackPlastic, 0.27, 0.065, 0, rh);
    box(0.6, 0.012, 0.06, MAT.steelDark, 0, 0.006, 0, rh);
    const tube = cyl(0.034, 0.034, 0.5, MAT.ceramic, 0, 0.075, 0, rh, 32); tube.rotation.z = Math.PI / 2;
    const coilTex = canvasTex(64, 512, (c, w, h) => {
      for (let y = 0; y < h; y += 4) { const gr = c.createLinearGradient(0, y, 0, y + 4); gr.addColorStop(0, '#5a3214'); gr.addColorStop(0.5, '#e7a160'); gr.addColorStop(1, '#5a3214'); c.fillStyle = gr; c.fillRect(0, y, w, 4); }
    }, { repeat: [1, 3] });
    const coil = cyl(0.036, 0.036, 0.46, std(0xffffff, { map: coilTex, metalness: 0.9, roughness: 0.3 }), 0, 0.075, 0, rh, 32); coil.rotation.z = Math.PI / 2;
    box(0.54, 0.012, 0.012, MAT.brass, 0, 0.15, 0, rh);
    slider = new THREE.Group(); slider.position.set(-0.2, 0.15, 0); rh.add(slider);
    box(0.03, 0.03, 0.03, MAT.blackPlastic, 0, 0.004, 0, slider);
    box(0.008, 0.04, 0.012, MAT.copper, 0, -0.03, 0, slider);
    cyl(0.009, 0.009, 0.03, MAT.redPlastic, 0, 0.033, 0, slider, 12);
    cyl(0.009, 0.009, 0.014, MAT.brass, -0.27, 0.137, 0.025, rh, 12); cyl(0.009, 0.009, 0.014, MAT.brass, 0.27, 0.137, 0.025, rh, 12);
    T.rhA = new V3(0.05 - 0.27, 0.146, -0.27 + 0.025); T.rhB = new V3(0.05 + 0.27, 0.146, -0.27 + 0.025);
    const rl = label3d('0 … 50 Ом', { w: 256, h: 48, size: 30, color: '#eee', sw: 0.07 }); rl.position.set(0, 0.013, 0.031); rh.add(rl);
    addTarget(slider, {
      onDown(hit, ray) { return true; },
      onMove(ray) { const p = rayOnY(ray, TY + 0.15); if (!p) return; setR(Math.round(clamp((p.x - 0.05 + 0.2) / 0.4, 0, 1) * 50)); },
      onWheel(dy) { setR(clamp(st.Rr - dy * 2, 0, 50)); },
    });

    // --- Амперметр ---
    const am = new THREE.Group(); am.position.set(0.5, 0, 0.27); am.rotation.y = -0.15; g.add(am);
    mesh(roundedBoxGeo(0.22, 0.17, 0.1, 0.015), std(0x2f3a45, { roughness: 0.4 }), 0, 0.085, 0, am);
    const face = canvasTex(512, 380, (c, w, h) => {
      c.fillStyle = '#f7f4ea'; c.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h - 40, R = 270;
      c.strokeStyle = '#222'; c.fillStyle = '#222'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let i = 0; i <= 30; i++) {
        const a = (-50 + i / 30 * 100) * DEG, r0 = i % 5 ? R - 20 : R - 36;
        c.lineWidth = i % 5 ? 2 : 4;
        c.beginPath(); c.moveTo(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0); c.lineTo(cx + Math.sin(a) * R, cy - Math.cos(a) * R); c.stroke();
        if (i % 10 === 0) { c.font = '700 38px "Noto Sans",sans-serif'; c.fillText(i / 10, cx + Math.sin(a) * (R - 64), cy - Math.cos(a) * (R - 64)); }
      }
      c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R, -140 * DEG, -40 * DEG); c.stroke();
      c.font = '800 64px "Noto Sans",sans-serif'; c.fillStyle = '#b3261e'; c.fillText('A', cx, cy - 110);
    }, { text: true });
    mesh(new THREE.PlaneGeometry(0.18, 0.134), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 }), 0, 0.09, 0.0505, am, false);
    needle = new THREE.Group(); needle.position.set(0, 0.09 - 0.067 + 0.014, 0.053); am.add(needle);
    box(0.0018, 0.1, 0.001, std(0xb3261e), 0, 0.05, 0, needle).castShadow = false;
    cyl(0.006, 0.006, 0.004, MAT.blackPlastic, 0, 0, 0.002, needle, 12).rotation.x = Math.PI / 2;
    mesh(new THREE.PlaneGeometry(0.18, 0.134), MAT.glass, 0, 0.09, 0.056, am, false);
    cyl(0.01, 0.01, 0.016, MAT.redPlastic, 0.06, 0.178, 0, am, 16); cyl(0.01, 0.01, 0.016, MAT.blackPlastic, -0.06, 0.178, 0, am, 16);
    const amW = (x) => new V3(x, 0.186, 0).applyAxisAngle(new V3(0, 1, 0), -0.15).add(am.position);
    T.amP = amW(0.06); T.amN = amW(-0.06);

    // --- Лампаҳо ---
    [0.78, 1.05].forEach((x, i) => {
      const L = new THREE.Group(); L.position.set(x, 0, -0.22); g.add(L);
      box(0.12, 0.022, 0.08, MAT.woodLight, 0, 0.011, 0, L);
      cyl(0.02, 0.022, 0.035, MAT.blackPlastic, 0, 0.04, 0, L, 24);
      cyl(0.015, 0.015, 0.018, MAT.alu, 0, 0.066, 0, L, 24);
      const bulb = mesh(lathe([[0.012, 0], [0.014, 0.012], [0.03, 0.04], [0.036, 0.062], [0.032, 0.085], [0.018, 0.1], [0, 0.104]], 36), MAT.glass, 0, 0.075, 0, L, false);
      const fil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, k) => new V3(-0.012 + k / 39 * 0.024, 0.13 + Math.sin(k * 2.2) * 0.003, Math.cos(k * 2.2) * 0.003))), 80, 0.0008, 5), std(0x555555, { emissive: new THREE.Color(1, 0.55, 0.2), emissiveIntensity: 0 }));
      L.add(fil);
      tubeBetween(new V3(-0.012, 0.13, 0), new V3(-0.005, 0.085, 0), 0.0007, MAT.steelDark, L); tubeBetween(new V3(0.012, 0.13, 0), new V3(0.005, 0.085, 0), 0.0007, MAT.steelDark, L);
      const glow = sprite(GLOW, 0.2, 0xffd28a, L); glow.position.y = 0.13; glow.material.opacity = 0;
      const pl = new THREE.PointLight(C(0xffc27a), 0, 1.6, 2); pl.position.y = 0.13; L.add(pl);
      cyl(0.007, 0.007, 0.012, MAT.brass, -0.045, 0.028, 0.025, L, 12); cyl(0.007, 0.007, 0.012, MAT.brass, 0.045, 0.028, 0.025, L, 12);
      lamps.push({ g: L, fil, glow, pl, a: new V3(x - 0.045, 0.034, -0.195), b: new V3(x + 0.045, 0.034, -0.195) });
    });

    wiresG = new THREE.Group(); g.add(wiresG);
    dotsMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0048, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.3, 0.2), toneMapped: false }), 600);
    dotsMesh.frustumCulled = false; g.add(dotsMesh);
    buildWires();
    setU(st.U); setR(st.Rr); setClosed(st.closed, true);
  };

  function wireCurve(a, b, seed) {
    const mid1 = a.clone().lerp(b, 0.22), mid2 = a.clone().lerp(b, 0.78);
    const side = new V3(-(b.z - a.z), 0, b.x - a.x).normalize().multiplyScalar(0.03 * Math.sin(seed * 2.1));
    mid1.y = mid2.y = 0.006; mid1.add(side); mid2.add(side);
    const base = new THREE.CatmullRomCurve3([a, a.clone().add(new V3(0, 0.035, 0)), mid1, mid2, b.clone().add(new V3(0, 0.035, 0)), b]);
    const N = 160, pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = base.getPoint(u);
      if (u > 0.2 && u < 0.8) {
        const t = base.getTangent(u), n1 = new V3(0, 1, 0).cross(t).normalize(), n2 = t.clone().cross(n1).normalize();
        const k = Math.sin((u - 0.2) / 0.6 * Math.PI), ph = u * 70;
        p.addScaledVector(n1, Math.cos(ph) * 0.006 * k).addScaledVector(n2, Math.sin(ph) * 0.006 * k + 0.004 * k);
      }
      pts.push(p);
    }
    return new THREE.CatmullRomCurve3(pts);
  }
  function buildWires() {
    wiresG.children.slice().forEach(m => { wiresG.remove(m); m.geometry.dispose(); });
    const L1 = lamps[0], L2 = lamps[1];
    const list = [[T.psuP, T.swA, 0xd32f2f, 1], [T.swB, T.rhA, 0xd32f2f, 1], [T.rhB, T.amP, 0xf2b705, 1]];
    if (st.mode === 'one') list.push([T.amN, L1.a, 0x1e63d6, 1], [L1.b, T.psuN, 0x202020, 1]);
    if (st.mode === 'series') list.push([T.amN, L1.a, 0x1e63d6, 1], [L1.b, L2.a, 0x2e9d4f, 1], [L2.b, T.psuN, 0x202020, 1]);
    if (st.mode === 'parallel') list.push([T.amN, L1.a, 0x1e63d6, 0.5], [T.amN, L2.a, 0x2e9d4f, 0.5], [L1.b, T.psuN, 0x202020, 0.5], [L2.b, T.psuN, 0x202020, 0.5]);
    wires = list.map(([a, b, c, frac], i) => {
      const curve = wireCurve(a, b, i + 1);
      const m = mesh(new THREE.TubeGeometry(curve, 220, 0.0032, 8), std(c, { roughness: 0.35 }), 0, 0, 0, wiresG);
      [a, b].forEach(p => { const tip = cyl(0.0055, 0.0055, 0.022, std(c, { roughness: 0.4 }), p.x, p.y + 0.012, p.z, wiresG, 12); });
      const len = curve.getLength();
      return { curve, frac, n: Math.max(3, Math.round(len / 0.035)), len };
    });
    lamps[1].g.visible = st.mode !== 'one';
  }
  function setU(v) { st.U = v; if (psuDisp) psuDisp.redraw(); if (knob) knob.rotation.z = -(v / 12) * 270 * DEG + 135 * DEG; S.ui.U && S.ui.U.set(v); }
  function setR(v) { st.Rr = v; if (slider) slider.position.x = -0.2 + (v / 50) * 0.4; S.ui.R && S.ui.R.set(v); }
  function setClosed(v, silent) { st.closed = v; S.ui.sw && S.ui.sw.set(v); if (!silent) hint(v ? 'Калид пӯшид — ҷараён мегузарад' : 'Калид кушода шуд — занҷир канда шуд'); }
  function setMode(m) { st.mode = m; buildWires(); }
  function rLamps() { return st.mode === 'one' ? 10 : st.mode === 'series' ? 20 : 5; }

  S.ui = {};
  S.panel = (root) => {
    const c = UI.card(root, 'Танзимот');
    S.ui.U = UI.slider(c, { label: 'Шиддати манбаъ U', min: 0, max: 12, step: 0.5, value: st.U, unit: 'В', onInput: setU });
    S.ui.R = UI.slider(c, { label: 'Муқовимати реостат', min: 0, max: 50, step: 1, value: st.Rr, unit: 'Ом', dec: 0, onInput: setR });
    UI.seg(c, { label: 'Пайвасти лампаҳо', value: st.mode, options: [['one', 'Як лампа'], ['series', 'Пайдарпай'], ['parallel', 'Параллел']], onChange: setMode });
    const b = UI.btns(c);
    S.ui.sw = UI.toggle(b, '🔌 Калид пӯшида', st.closed, v => setClosed(v));
    UI.toggle(b, '➜ Самти ҷараёнро нишон диҳед', st.dots, v => { st.dots = v; });
  };
  S.record = () => [{ one: 'Як лампа', series: 'Пайдарпай', parallel: 'Параллел' }[st.mode], fmt(st.U, 1), fmt(st.Rr + rLamps(), 0), fmt(st.I, 2), fmt(st.P, 1)];

  const _m = new THREE.Matrix4();
  S.update = (dt, time) => {
    const R = st.Rr + rLamps();
    const I = st.closed ? st.U / R : 0;
    st.I = I;
    const Ilamp = st.mode === 'parallel' ? I / 2 : I;
    const Pl = Ilamp * Ilamp * 10, nL = st.mode === 'one' ? 1 : 2;
    st.P = Pl * nL;
    lamps.forEach((L, i) => {
      if (i === 1 && st.mode === 'one') return;
      const b = clamp(Pl / 14.4, 0, 1.2), flick = 1 + Math.sin(time * 90 + i) * 0.01;
      L.fil.material.emissiveIntensity = b > 0.003 ? 0.6 + b * 7 * flick : 0;
      L.fil.material.emissive.setRGB(1, 0.35 + 0.45 * Math.min(1, b), 0.1 + 0.4 * Math.min(1, b));
      L.glow.material.opacity = Math.min(1, b * 1.1); L.glow.scale.setScalar(0.08 + 0.22 * Math.sqrt(b));
      L.pl.intensity = b * 1.4;
    });
    // ақрабаи амперметр: пружина бо мулоимкунӣ
    const target = clamp(I / 3, 0, 1.04) * 100 - 50;
    st.needleV += ((target - st.needle) * 70 - st.needleV * 7) * dt; st.needle += st.needleV * dt;
    if (st.needle > 54) { st.needle = 54; st.needleV = -Math.abs(st.needleV) * 0.3; }
    needle.rotation.z = -st.needle * DEG;
    blade.rotation.z = lerp(blade.rotation.z, st.closed ? 0 : 1.05, Math.min(1, dt * 12));
    // нуқтаҳои ҷараён
    let k = 0;
    if (st.dots && I > 0.001) {
      wires.forEach(w => {
        const speed = (0.02 + 0.12 * (I * w.frac) / 2.4) / w.len;
        w.ph = ((w.ph || 0) + speed * dt) % 1;
        for (let j = 0; j < w.n && k < 600; j++) { const u = (j / w.n + w.ph) % 1; _m.makeTranslation(...w.curve.getPointAt(u).toArray()); dotsMesh.setMatrixAt(k++, _m); }
      });
    }
    dotsMesh.count = k; dotsMesh.instanceMatrix.needsUpdate = true;
    S.R(0, fmt(st.U, 1) + ' В'); S.R(1, fmt(I, 2) + ' А'); S.R(2, st.closed ? fmt(R, 0) + ' Ом' : '∞ (занҷир канда)'); S.R(3, fmt(st.P, 2) + ' Вт');
  };
  return S;
})());
