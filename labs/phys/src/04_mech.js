/* ===================== 2. МЕХАНИКА ===================== */
SECTIONS.push((() => {
  const PLANETS = [['earth', 'Замин', 9.8], ['moon', 'Моҳ', 1.62], ['mars', 'Миррих', 3.71], ['jup', 'Муштарӣ', 24.8]];
  const EXPS = {
    fall: { name: 'Афтиши озод', formula: 't = √(2h / g)', facts: ['Ҳамаи ҷисмҳо дар хало бо як шитоби g меафтанд', 'Суръат дар охири афтиш: v = √(2gh)', 'Дар Моҳ g = 1,62 м/с² — афтиш қариб 2,5 маротиба сусттар'] },
    pend: { name: 'Маятник', formula: 'T = 2π√(L / g)', facts: ['Давраи маятник аз масса вобаста нест', 'Барои кунҷҳои хурд давра аз амплитуда вобаста нест', 'L-ро 4 баробар кунед — давра 2 баробар меафзояд'] },
    spring: { name: 'Фанар', formula: 'T = 2π√(m / k)', facts: ['Қонуни Гук: F = k·x', 'Давраи ларзиши бор дар фанар аз g вобаста нест', 'Дарозшавии статикӣ: x₀ = m·g / k'] },
    incline: { name: 'Сатҳи моил', formula: 'a = g(sin α − μ cos α)', facts: ['Брусок фақат вақте мелағжад, ки tg α > μ', 'Қувваи соиш: F = μ·N = μ·m·g·cos α', 'Роҳ: s = a·t² / 2'] },
  };
  const S = {
    id: 'mech', name: 'Механика', icon: '🍎', color: '#3b82f6',
    cam: { pos: [0.05, 1.6, 1.55], target: [0.05, TY + 0.4, -0.1] },
    board: { formula: EXPS.fall.formula, facts: EXPS.fall.facts },
    desc: 'Чор таҷриба бо секундомери электронӣ: афтиши озод, маятник, бор дар фанар ва сатҳи моил. Сайёраро интихоб кунед ва бубинед, ки шитоби афтиши озод g ба ҳаракат чӣ таъсир мерасонад.',
    formula: 't = √(2h/g) · T = 2π√(L/g)<small>T = 2π√(m/k) · a = g(sin α − μ cos α)</small>',
    reads: ['', '', '', ''],
    cols: ['Таҷриба', 'g, м/с²', 'Бузургӣ', 'Ченшуда, с', 'Назариявӣ, с'],
    task: '<ol><li>Гулӯларо аз баландиҳои 0,5; 1; 2 ва 3 м партоед. t-ро сабт карда, бо √(2h/g) муқоиса кунед.</li><li>Маятник: L-ро 0,2 ва 0,8 м гузоред. Давраҳо чанд маротиба фарқ мекунанд?</li><li>Сайёраро ба Моҳ иваз кунед ва ҳамин ченакҳоро такрор кунед.</li><li>Сатҳи моил: кунҷеро ёбед, ки брусок дар μ = 0,3 ба лағжидан сар мекунад.</li></ol>',
    quiz: [
      { q: 'Гулӯла аз баландии 5 м дар Замин (g ≈ 10 м/с²) чанд сония меафтад?', o: ['0,5 с', '1 с', '2 с', '5 с'], a: 1, why: 't = √(2h/g) = √(2·5/10) = √1 = 1 с.' },
      { q: 'Агар дарозии маятник 4 баробар зиёд шавад, давраи он чӣ мешавад?', o: ['4 баробар зиёд', '2 баробар зиёд', 'Тағйир намеёбад', '2 баробар кам'], a: 1, why: 'T = 2π√(L/g): ҳангоми зиёд шудани L ба 4 баробар, T ба √4 = 2 баробар меафзояд.' },
      { q: 'Давраи бор дар фанар дар Моҳ нисбат ба Замин чӣ гуна аст?', o: ['Зиёдтар', 'Камтар', 'Ҳамон хел', 'Ларзиш намешавад'], a: 2, why: 'T = 2π√(m/k) — дар формула g нест, пас давра ҳамон хел мемонад (фақат дарозшавии статикӣ кам мешавад).' },
      { q: 'Брусок дар сатҳи моил кай мелағжад?', o: ['Ҳамеша', 'Вақте tg α > μ', 'Вақте sin α < μ', 'Вақте масса калон бошад'], a: 1, why: 'mg·sin α бояд аз қувваи соиш μ·mg·cos α зиёд бошад: sin α > μ cos α, яъне tg α > μ. Масса кӯтоҳ мешавад.' },
    ],
  };
  const st = { planet: 'earth', g: 9.8, speed: 1, exp: 'fall', watch: 0, watchOn: false,
    fall: { h: 1.5, y: 1.5, v: 0, state: 'idle', tMeas: NaN, bounces: 0 },
    pend: { L: 0.6, th: 20 * DEG, w: 0, th0: 20 * DEG, run: false, cross: [], T: NaN, n: 0, t: 0 },
    spring: { m: 0.2, k: 20, y: 0.05, v: 0, y0: 0.05, run: false, cross: [], T: NaN, n: 0, t: 0 },
    incline: { a: 30, mu: 0.3, s: 0, v: 0, state: 'idle', tMeas: NaN },
  };
  let g, groups = {}, watchTex, F = {}, P = {}, SP = {}, IN = {};

  S.build = () => {
    g = new THREE.Group(); g.position.y = TY; S.group = g;
    // Секундомери электронӣ
    const sw = new THREE.Group(); sw.position.set(-0.85, 0, 0.32); sw.rotation.y = 0.25; g.add(sw);
    mesh(roundedBoxGeo(0.24, 0.07, 0.12, 0.02), std(0x1f2a36, { roughness: 0.35 }), 0, 0.035, 0, sw);
    const face = new THREE.Group(); face.position.set(0, 0.07, 0.061); face.rotation.x = -0.35; sw.add(face);
    watchTex = canvasTex(512, 160, (c, w, h) => {
      c.fillStyle = '#b9c8a4'; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(0,0,0,.08)'; c.font = '700 96px "Noto Sans",monospace'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('88,888', 430, 82);
      c.fillStyle = '#1d2618'; c.fillText(fmt(st.watch, 3), 430, 82);
      c.font = '700 40px "Noto Sans",sans-serif'; c.fillText('с', 490, 96);
      c.font = '700 22px "Noto Sans",sans-serif'; c.textAlign = 'left'; c.fillText(st.watchOn ? '● ЧЕН' : 'СЕКУНДОМЕР', 16, 22);
    }, { text: true });
    mesh(new THREE.PlaneGeometry(0.19, 0.06), new THREE.MeshBasicMaterial({ map: watchTex, toneMapped: false }), 0, -0.0, 0.0, face, false);
    [[-0.06, MAT.redPlastic], [0.06, std(0x2e9d4f)]].forEach(([x, m]) => cyl(0.012, 0.012, 0.012, m, x, 0.075, -0.035, sw, 16));

    buildFall(); buildPend(); buildSpring(); buildIncline();
    showExp(st.exp);
  };

  /* --- Афтиши озод: штатив дар фарш --- */
  const Y0 = 0.075, BR = 0.025;
  function buildFall() {
    const G = new THREE.Group(); G.position.set(1.75, -TY, -0.45); g.add(G); groups.fall = G;
    box(0.42, 0.03, 0.34, MAT.iron, -0.05, 0.015, 0, G);
    cyl(0.016, 0.016, 3.5, MAT.steel, -0.2, 1.78, -0.08, G, 16);
    box(0.32, 0.045, 0.3, std(0xc0392b, { roughness: 0.95 }), 0.02, 0.0525, 0.02, G);   // болишт
    const rulerTex = canvasTex(128, 4096, (c, w, h) => {
      c.fillStyle = '#f6e7a8'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.strokeStyle = '#111';
      c.font = '700 26px "Noto Sans",sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
      for (let i = 0; i <= 320; i++) {
        const y = h - (i / 320) * h; const L = i % 10 === 0 ? 60 : i % 5 === 0 ? 40 : 22;
        c.lineWidth = i % 10 === 0 ? 3 : 1.5; c.beginPath(); c.moveTo(0, y); c.lineTo(L, y); c.stroke();
        if (i % 10 === 0 && i > 0 && i < 320) c.fillText(fmt(i / 100, 1), 66, y);
      }
    }, { text: true });
    rulerTex.anisotropy = 16;
    mesh(new THREE.BoxGeometry(0.06, 3.2, 0.006), [MAT.alu, MAT.alu, MAT.alu, MAT.alu, std(0xffffff, { map: rulerTex, roughness: 0.6 }), MAT.alu], -0.15, Y0 + 1.6, -0.06, G);
    F.holder = new THREE.Group(); G.add(F.holder);
    box(0.05, 0.05, 0.05, MAT.steelDark, -0.2, 0, -0.08, F.holder);
    box(0.2, 0.02, 0.025, MAT.steelDark, -0.1, 0, -0.08, F.holder);
    box(0.02, 0.02, 0.1, MAT.steelDark, 0, 0, -0.04, F.holder);
    cyl(0.02, 0.02, 0.04, std(0xb03a2e, { roughness: 0.5 }), 0, -0.02, 0.02, F.holder, 20);
    cyl(0.022, 0.022, 0.006, MAT.steelDark, 0, -0.042, 0.02, F.holder, 20);
    F.ball = sph(BR, MAT.steel, 0, 0, 0.02, G, 32);
    addTarget(F.ball, {
      onDown(hit, ray) { if (st.fall.state === 'falling') return false; this.p0 = hit.point.clone(); return true; },
      onMove(ray) {
        const p = rayOnFacing(ray, this.p0); if (!p) return;
        st.fall.h = Math.round(clamp(p.y - Y0 - BR, 0.2, 3.2) * 20) / 20; resetFall(); S.ui.h && S.ui.h.set(st.fall.h);
      },
      onWheel(dy) { if (st.fall.state !== 'falling') { st.fall.h = clamp(st.fall.h - dy * 0.05, 0.2, 3.2); resetFall(); S.ui.h && S.ui.h.set(st.fall.h); } },
    });
    resetFall();
  }
  function resetFall() {
    const f = st.fall; f.y = f.h; f.v = 0; f.state = 'idle'; f.tMeas = NaN; f.bounces = 0; f.tf = undefined;
    if (F.ball) { F.ball.position.y = Y0 + f.h + BR; F.holder.position.y = Y0 + f.h + 2 * BR + 0.045; }
  }

  /* --- Маятник --- */
  const PV = new V3(0.08, 0.9, -0.05);
  function buildPend() {
    const G = new THREE.Group(); g.add(G); groups.pend = G;
    box(0.3, 0.025, 0.18, MAT.iron, -0.12, 0.0125, -0.05, G);
    cyl(0.009, 0.009, 0.94, MAT.steel, -0.2, 0.47, -0.05, G, 12);
    box(0.32, 0.016, 0.016, MAT.steel, -0.05, 0.92, -0.05, G);
    box(0.035, 0.035, 0.035, MAT.steelDark, -0.2, 0.92, -0.05, G);
    cyl(0.006, 0.006, 0.03, MAT.brass, PV.x, 0.905, PV.z, G, 10);
    const pro = canvasTex(512, 280, (c, w, h) => {
      const cx = w / 2, cy = 16, R = 240;
      c.fillStyle = 'rgba(240,248,255,.55)'; c.beginPath(); c.moveTo(cx - R, cy); c.arc(cx, cy, R, 0, Math.PI); c.closePath(); c.fill();
      c.strokeStyle = '#0d47a1'; c.fillStyle = '#0d47a1'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 18px "Noto Sans",sans-serif';
      for (let d = -90; d <= 90; d += 2) {
        const a = d * DEG, L = d % 10 === 0 ? 28 : 12; c.lineWidth = d % 10 === 0 ? 2.4 : 1.2;
        c.beginPath(); c.moveTo(cx + Math.sin(a) * (R - L), cy + Math.cos(a) * (R - L)); c.lineTo(cx + Math.sin(a) * R, cy + Math.cos(a) * R); c.stroke();
        if (d % 10 === 0) c.fillText(Math.abs(d), cx + Math.sin(a) * (R - 46), cy + Math.cos(a) * (R - 46));
      }
    }, { text: true });
    mesh(new THREE.PlaneGeometry(0.26, 0.142), new THREE.MeshBasicMaterial({ map: pro, transparent: true, side: THREE.DoubleSide, depthWrite: false }), PV.x, PV.y - 0.071 + 0.008, PV.z + 0.012, G, false);
    P.arm = new THREE.Group(); P.arm.position.copy(PV); G.add(P.arm);
    P.thread = cyl(0.0009, 0.0009, 1, std(0xeeeeee), 0, -0.5, 0, P.arm, 6);
    P.bob = sph(0.022, MAT.brass, 0, -st.pend.L, 0, P.arm, 32);
    addTarget(P.bob, {
      onDown(hit, ray) { st.pend.run = false; return true; },
      onMove(ray) {
        const p = rayPlane(ray, new V3(0, 0, 1), new V3(0, TY + PV.y, PV.z)); if (!p) return;
        const dx = p.x - PV.x, dy = p.y - (TY + PV.y);
        const pp = st.pend; pp.th = pp.th0 = clamp(Math.atan2(dx, -dy), -70 * DEG, 70 * DEG); pp.w = 0; resetPendMeas();
      },
      onUp() { hint('Кунҷ: ' + fmt(st.pend.th / DEG, 0) + '° — «Сар додан»-ро пахш кунед'); },
    });
    setL(st.pend.L);
  }
  function resetPendMeas() { const p = st.pend; p.cross = []; p.T = NaN; p.n = 0; p.t = 0; }
  function setL(L) { st.pend.L = L; P.thread.scale.y = L; P.thread.position.y = -L / 2; P.bob.position.y = -L; st.pend.run = false; st.pend.th = st.pend.th0; st.pend.w = 0; resetPendMeas(); }

  /* --- Фанар --- */
  const HK = new V3(-0.02, 0.9, -0.05), L0 = 0.14;
  function buildSpring() {
    const G = new THREE.Group(); g.add(G); groups.spring = G;
    box(0.3, 0.025, 0.18, MAT.iron, -0.12, 0.0125, -0.05, G);
    cyl(0.009, 0.009, 0.94, MAT.steel, -0.2, 0.47, -0.05, G, 12);
    box(0.22, 0.016, 0.016, MAT.steel, -0.1, 0.92, -0.05, G);
    box(0.035, 0.035, 0.035, MAT.steelDark, -0.2, 0.92, -0.05, G);
    // хаткашак дар паҳлӯ
    const rt = canvasTex(64, 1024, (c, w, h) => { c.fillStyle = '#fafafa'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; for (let i = 0; i <= 80; i++) { const y = i / 80 * h; c.fillRect(0, y, i % 10 ? 18 : 40, i % 10 ? 2 : 4); } });
    mesh(new THREE.PlaneGeometry(0.03, 0.8), new THREE.MeshStandardMaterial({ map: rt }), HK.x + 0.07, HK.y - 0.42, HK.z, G, false);
    const pts = []; const turns = 22;
    for (let i = 0; i <= turns * 24; i++) { const u = i / (turns * 24); pts.push(new V3(Math.cos(u * turns * TAU) * 0.016, -u, Math.sin(u * turns * TAU) * 0.016)); }
    SP.spring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 24, 0.0016, 6), MAT.steel);
    SP.spring.castShadow = true; SP.spring.position.copy(HK); G.add(SP.spring);
    SP.load = new THREE.Group(); G.add(SP.load);
    tubeBetween(new V3(0, 0, 0), new V3(0, -0.02, 0), 0.0015, MAT.steel, SP.load);
    SP.mass = cyl(0.026, 0.026, 1, MAT.brass, 0, -0.02, 0, SP.load, 28);
    addTarget(SP.load, {
      onDown(hit, ray) { st.spring.run = false; this.p0 = hit.point.clone(); this.y0 = st.spring.y; return true; },
      onMove(ray) {
        const p = rayPlane(ray, new V3(0, 0, 1), this.p0); if (!p) return;
        const sp = st.spring, s = visScale();
        sp.y = sp.y0 = clamp(this.y0 - (p.y - this.p0.y) / s, -0.04, 0.1); sp.v = 0; resetSpringMeas();
      },
      onUp() { hint('Бор кашида шуд — «Сар додан»-ро пахш кунед'); },
    });
  }
  function resetSpringMeas() { const p = st.spring; p.cross = []; p.T = NaN; p.n = 0; p.t = 0; }
  function x0() { return st.spring.m * st.g / st.spring.k; }
  function visScale() { const x = x0() + 0.1; return Math.min(1, 0.42 / x); }
  function drawSpring() {
    const sp = st.spring, s = visScale();
    const len = L0 + s * (x0() + sp.y);
    SP.spring.scale.y = Math.max(0.04, len);
    const h = 0.025 + 0.05 * Math.cbrt(sp.m);
    SP.mass.scale.y = h; SP.mass.position.y = -0.02 - h / 2;
    SP.load.position.set(HK.x, HK.y - len, HK.z);
  }

  /* --- Сатҳи моил --- */
  const HX = 0.5, PL = 0.9, BL = 0.08;
  function buildIncline() {
    const G = new THREE.Group(); g.add(G); groups.incline = G;
    box(1.05, 0.02, 0.2, MAT.woodLight, 0.02, 0.01, -0.05, G);
    IN.post = cyl(0.008, 0.008, 1, MAT.steel, 0, 0.5, -0.05, G, 12);
    IN.plane = new THREE.Group(); IN.plane.position.set(HX, 0.03, -0.05); G.add(IN.plane);
    box(PL, 0.012, 0.15, MAT.alu, -PL / 2, 0.006, 0, IN.plane);
    box(PL, 0.02, 0.008, MAT.alu, -PL / 2, 0.016, 0.075, IN.plane); box(PL, 0.02, 0.008, MAT.alu, -PL / 2, 0.016, -0.075, IN.plane);
    box(0.02, 0.04, 0.12, MAT.rubber, -0.02, 0.032, 0, IN.plane);  // манъкунак
    cyl(0.012, 0.012, 0.17, MAT.steelDark, 0, 0, 0, IN.plane, 12).rotation.x = Math.PI / 2;
    IN.block = box(BL, 0.04, 0.06, std(0xffffff, { map: woodTex('#b5824e', '#7a5129', [1, 1], 51) }), 0, 0.032, 0, IN.plane);
    IN.arc = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.125, 32, 1, Math.PI - 0.01, 0.02), new THREE.MeshBasicMaterial({ color: 0x3b82f6, side: THREE.DoubleSide }));
    IN.arc.position.set(HX, 0.03, 0.03); G.add(IN.arc);
    IN.lbl = label3d('α', { w: 64, h: 64, size: 52, color: '#3b82f6', sw: 0.035 }); G.add(IN.lbl);
    addTarget(IN.block, { cursor: 'pointer', onDown() { startIncline(); return false; } });
    setAngle(st.incline.a);
  }
  function setAngle(a) {
    const I = st.incline; I.a = a; I.state = 'idle'; I.s = 0; I.v = 0; I.tMeas = NaN;
    const r = a * DEG;
    IN.plane.rotation.z = -r;
    const topX = HX - PL * Math.cos(r), topY = 0.03 + PL * Math.sin(r);
    IN.post.position.set(topX + 0.05 * Math.cos(r), (topY - 0.01) / 2, -0.05); IN.post.scale.y = Math.max(0.01, topY - 0.01 - 0.05 * Math.sin(r));
    IN.arc.geometry.dispose(); IN.arc.geometry = new THREE.RingGeometry(0.11, 0.116, 32, 1, Math.PI - r, r);
    IN.lbl.position.set(HX - 0.16 * Math.cos(r / 2), 0.03 + 0.16 * Math.sin(r / 2) - 0.012, 0.03);
    placeBlock();
  }
  function placeBlock() { IN.block.position.x = -PL + BL / 2 + 0.01 + st.incline.s; }
  function startIncline() {
    const I = st.incline, r = I.a * DEG;
    if (I.state === 'done') { setAngle(I.a); return; }
    if (I.state === 'run') return;
    if (Math.tan(r) <= I.mu) { hint('Брусок намелағжад: tg α = ' + fmt(Math.tan(r), 2) + ' ≤ μ = ' + fmt(I.mu, 2)); return; }
    I.state = 'run'; I.t = 0; startWatch();
  }

  function startWatch() { st.watch = 0; st.watchOn = true; }
  function stopWatch() { st.watchOn = false; watchTex.redraw(); }
  function showExp(id) {
    st.exp = id; Object.entries(groups).forEach(([k, G]) => { G.visible = k === id; });
    S.board.formula = EXPS[id].formula; S.board.facts = EXPS[id].facts;
    if (board.sec === S) setBoard(S);
    st.watch = 0; st.watchOn = false; if (watchTex) watchTex.redraw();
    const L = { fall: ['Баландӣ h', 't чен (секундомер)', 't = √(2h/g)', 'v = √(2gh)'], pend: ['Кунҷ θ', 'Давраи ченшуда T', 'T = 2π√(L/g)', 'Шумораи ларзишҳо n'], spring: ['Дарозшавӣ x₀ = mg/k', 'Давраи ченшуда T', 'T = 2π√(m/k)', 'Шумораи ларзишҳо n'], incline: ['Кунҷ α · μ', 'Шитоб a', 'Вақти ченшуда t', 'Суръат дар поён v'] }[id];
    L.forEach((t, i) => S.RL && S.RL(i, t));
    S.cam = id === 'fall' ? { pos: [0.35, 1.85, 3.3], target: [1.65, 1.55, -0.45] } : id === 'incline' ? { pos: [0.1, 1.45, 1.25], target: [0.05, TY + 0.15, -0.05] } : { pos: [0.0, 1.55, 1.45], target: [-0.05, TY + 0.45, -0.05] };
    if (S.active) flyTo(S.cam.pos, S.cam.target, 1.0);
    if (S.expBox) fillExpBox();
    if (S.expSeg) S.expSeg.set(id);
  }

  S.ui = {};
  S.panel = (root) => {
    const c = UI.card(root, 'Танзимот');
    S.expSeg = UI.seg(c, { label: 'Таҷриба', value: st.exp, options: Object.entries(EXPS).map(([k, e]) => [k, e.name]), onChange: showExp });
    UI.seg(c, { label: 'Сайёра (g, м/с²)', value: st.planet, options: PLANETS.map(([k, n, gv]) => [k, `${n} ${fmt(gv, gv < 10 ? 2 : 1)}`]), onChange: v => { st.planet = v; st.g = PLANETS.find(p => p[0] === v)[2]; resetAll(); } });
    UI.seg(c, { label: 'Суръати намоиш', value: String(st.speed), options: [['1', 'Оддӣ'], ['0.25', '×0,25 (суст)']], onChange: v => { st.speed = +v; } });
    S.expBox = el('div'); c.append(S.expBox); fillExpBox();
  };
  function resetAll() { resetFall(); setL(st.pend.L); st.spring.run = false; st.spring.y = st.spring.y0; resetSpringMeas(); setAngle(st.incline.a); st.watch = 0; st.watchOn = false; watchTex && watchTex.redraw(); }
  function fillExpBox() {
    const b = S.expBox; b.innerHTML = ''; S.ui = {};
    const id = st.exp, run = UI.btns(b);
    if (id === 'fall') {
      S.ui.h = UI.slider(b, { label: 'Баландӣ h (гулӯларо бо муш кашед)', min: 0.2, max: 3.2, step: 0.05, value: st.fall.h, unit: 'м', dec: 2, onInput: v => { st.fall.h = v; resetFall(); } });
      UI.btn(run, '▶ Сар додан', () => { resetFall(); st.fall.state = 'falling'; startWatch(); }, 'pri');
      UI.btn(run, '↺ Аз нав', () => { resetFall(); stopWatch(); st.watch = 0; watchTex.redraw(); });
    } else if (id === 'pend') {
      UI.slider(b, { label: 'Дарозии ришта L', min: 0.1, max: 0.85, step: 0.01, value: st.pend.L, unit: 'м', dec: 2, onInput: setL });
      S.ui.th = UI.slider(b, { label: 'Кунҷи аввала θ₀ (ё гулӯларо кашед)', min: 3, max: 70, step: 1, value: Math.round(Math.abs(st.pend.th0) / DEG), unit: '°', dec: 0, onInput: v => { const p = st.pend; p.run = false; p.th = p.th0 = v * DEG; p.w = 0; resetPendMeas(); } });
      UI.btn(run, '▶ Сар додан', () => { const p = st.pend; p.th = p.th0; p.w = 0; resetPendMeas(); p.run = true; startWatch(); }, 'pri');
      UI.btn(run, '⏸ Боздоштан', () => { st.pend.run = false; stopWatch(); });
    } else if (id === 'spring') {
      UI.slider(b, { label: 'Массаи бор m', min: 0.05, max: 1, step: 0.05, value: st.spring.m, unit: 'кг', dec: 2, onInput: v => { st.spring.m = v; st.spring.run = false; st.spring.y = st.spring.y0; resetSpringMeas(); } });
      UI.slider(b, { label: 'Сахтии фанар k', min: 5, max: 100, step: 1, value: st.spring.k, unit: 'Н/м', dec: 0, onInput: v => { st.spring.k = v; st.spring.run = false; st.spring.y = st.spring.y0; resetSpringMeas(); } });
      UI.btn(run, '▶ Сар додан', () => { const p = st.spring; p.y = p.y0 || 0.05; p.v = 0; resetSpringMeas(); p.run = true; startWatch(); }, 'pri');
      UI.btn(run, '⏸ Боздоштан', () => { st.spring.run = false; stopWatch(); });
      b.append(el('p', 'small', 'Агар дарозшавӣ хеле калон бошад, фанар дар саҳна бо миқёси хурдтар нишон дода мешавад.'));
    } else {
      UI.slider(b, { label: 'Кунҷи моил α', min: 0, max: 60, step: 1, value: st.incline.a, unit: '°', dec: 0, onInput: setAngle });
      UI.slider(b, { label: 'Коэффитсиенти соиш μ', min: 0, max: 0.8, step: 0.01, value: st.incline.mu, dec: 2, onInput: v => { st.incline.mu = v; setAngle(st.incline.a); } });
      UI.btn(run, '▶ Брусокро сар диҳед', startIncline, 'pri');
      UI.btn(run, '↺ Аз нав', () => setAngle(st.incline.a));
      b.append(el('p', 'small', 'Ба брусок пахш кунед — агар tg α > μ бошад, он мелағжад.'));
    }
    b.append(run);
  }
  S.record = () => {
    const gv = fmt(st.g, 2);
    if (st.exp === 'fall') return [EXPS.fall.name, gv, 'h = ' + fmt(st.fall.h, 2) + ' м', fmt(st.fall.tMeas, 3), fmt(Math.sqrt(2 * st.fall.h / st.g), 3)];
    if (st.exp === 'pend') return [EXPS.pend.name, gv, 'L = ' + fmt(st.pend.L, 2) + ' м', fmt(st.pend.T, 3), fmt(TAU * Math.sqrt(st.pend.L / st.g), 3)];
    if (st.exp === 'spring') return [EXPS.spring.name, gv, `m = ${fmt(st.spring.m, 2)} кг, k = ${st.spring.k} Н/м`, fmt(st.spring.T, 3), fmt(TAU * Math.sqrt(st.spring.m / st.spring.k), 3)];
    const I = st.incline, r = I.a * DEG, a = st.g * (Math.sin(r) - I.mu * Math.cos(r)), sMax = PL - BL - 0.04;
    return [EXPS.incline.name, gv, `α = ${I.a}°, μ = ${fmt(I.mu, 2)}`, fmt(I.tMeas, 3), a > 0 ? fmt(Math.sqrt(2 * sMax / a), 3) : '—'];
  };

  function measureCross(p, val, prev, dtS) {
    p.t += dtS;
    if (prev > 0 && val <= 0) {             // гузариш аз + ба −
      const tc = p.t - dtS * (val / (val - prev));
      p.cross.push(tc);
      if (p.cross.length >= 2) { const c = p.cross; p.T = c[c.length - 1] - c[c.length - 2]; p.n = c.length - 1; }
    }
  }
  S.update = (dt) => {
    const dtS = Math.min(dt, 0.05) * st.speed, gg = st.g;
    if (st.watchOn) { st.watch += dtS; watchTex.redraw(); }
    if (st.exp === 'fall') {
      const f = st.fall;
      if (f.state === 'falling') {
        const n = 8, h = dtS / n;
        if (f.bounces === 0 && f.tf === undefined) f.tf = 0;
        for (let i = 0; i < n; i++) {
          const v0 = f.v, y0 = f.y;
          f.v -= gg * h; f.y += f.v * h;
          if (f.bounces === 0) f.tf += h;
          if (f.y <= 0) {
            if (f.bounces === 0) {   // лаҳзаи дақиқи бархӯрд: y0 + v0·τ − gτ²/2 = 0
              const tau = (v0 + Math.sqrt(v0 * v0 + 2 * gg * y0)) / gg;
              f.tMeas = f.tf - h + tau; st.watch = f.tMeas; stopWatch();
            }
            f.y = 0;
            f.bounces++; f.v = -f.v * 0.45;
            if (f.v < 0.15 || f.bounces > 6) { f.v = 0; f.state = 'rest'; break; }
          }
        }
        F.ball.position.y = Y0 + f.y + BR;
      }
      S.R(0, fmt(f.h, 2) + ' м'); S.R(1, Number.isFinite(f.tMeas) ? fmt(f.tMeas, 3) + ' с' : (f.state === 'falling' ? fmt(st.watch, 3) + ' с' : '—'));
      S.R(2, fmt(Math.sqrt(2 * f.h / gg), 3) + ' с'); S.R(3, fmt(Math.sqrt(2 * gg * f.h), 2) + ' м/с');
    } else if (st.exp === 'pend') {
      const p = st.pend;
      if (p.run) {
        const n = 10, h = dtS / n, k = gg / p.L, f = (th, w) => [w, -k * Math.sin(th) - 0.02 * w];
        for (let i = 0; i < n; i++) {         // RK4
          const prev = p.th;
          const [a1, b1] = f(p.th, p.w), [a2, b2] = f(p.th + a1 * h / 2, p.w + b1 * h / 2), [a3, b3] = f(p.th + a2 * h / 2, p.w + b2 * h / 2), [a4, b4] = f(p.th + a3 * h, p.w + b3 * h);
          p.th += h / 6 * (a1 + 2 * a2 + 2 * a3 + a4); p.w += h / 6 * (b1 + 2 * b2 + 2 * b3 + b4);
          measureCross(p, p.th, prev, h);
        }
      }
      P.arm.rotation.z = p.th;
      S.R(0, fmt(p.th / DEG, 1) + '°'); S.R(1, Number.isFinite(p.T) ? fmt(p.T, 3) + ' с' : '—'); S.R(2, fmt(TAU * Math.sqrt(p.L / gg), 3) + ' с'); S.R(3, String(p.n));
    } else if (st.exp === 'spring') {
      const p = st.spring;
      if (p.run) {
        const n = 10, h = dtS / n, w2 = p.k / p.m;
        for (let i = 0; i < n; i++) { const prev = p.y; p.v += (-w2 * p.y - 0.05 * p.v) * h; p.y += p.v * h; measureCross(p, p.y, prev, h); }
      }
      drawSpring();
      S.R(0, fmt(x0() * 100, 1) + ' см'); S.R(1, Number.isFinite(p.T) ? fmt(p.T, 3) + ' с' : '—'); S.R(2, fmt(TAU * Math.sqrt(p.m / p.k), 3) + ' с'); S.R(3, String(p.n));
    } else {
      const I = st.incline, r = I.a * DEG, a = gg * (Math.sin(r) - I.mu * Math.cos(r)), sMax = PL - BL - 0.04;
      if (I.state === 'run') {
        I.v += a * dtS; I.s += I.v * dtS;
        if (I.s >= sMax) { I.s = sMax; I.state = 'done'; I.tMeas = st.watch; stopWatch(); hint('Брусок ба манъкунак расид: t = ' + fmt(I.tMeas, 3) + ' с'); }
        placeBlock();
      }
      S.R(0, `${I.a}° · μ = ${fmt(I.mu, 2)}`); S.R(1, a > 0 ? fmt(a, 2) + ' м/с²' : '0 (намелағжад)');
      S.R(2, Number.isFinite(I.tMeas) ? fmt(I.tMeas, 3) + ' с' : (I.state === 'run' ? fmt(st.watch, 3) + ' с' : '—')); S.R(3, fmt(I.v, 2) + ' м/с');
    }
  };
  S.enter = () => showExp(st.exp);
  S.setExp = id => { if (EXPS[id]) { st.exp = id; } };
  return S;
})());
