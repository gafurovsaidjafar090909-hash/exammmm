/* ===================== 5. ГАРМӢ ===================== */
SECTIONS.push((() => {
  const C_ICE = 2100, C_W = 4200, LAMBDA = 334000, LV = 2.26e6, M0 = 0.2, T_ROOM = 22, K_LOSS = 0.5;
  const POWER = { weak: 60, mid: 100, strong: 150 };   // тавони муфиди шӯъла, Вт
  const TRI = new V3(0.12, 0, -0.1), BURN_HOME = new V3(-0.32, 0, 0.16), MATCH_HOME = new V3(-0.6, 0, 0.3);
  const S = {
    id: 'heat', name: 'Гармӣ', icon: '🔥', color: '#ef4444',
    cam: { pos: [0.0, 1.45, 1.05], target: [0.0, TY + 0.2, -0.05] },
    board: { formula: 'Q = c · m · Δt', facts: ['Гудохтан: Q = λ·m (λ_ях = 334 кДж/кг)', 'Бухоршавӣ: Q = L·m (L = 2,26 МДж/кг)', 'Ҳангоми гудохтан ва ҷӯшидан ҳарорат тағйир намеёбад'] },
    desc: 'Гарм кардани 200 г ях аз −10 °C то ҷӯшиш. Спиртовкаро бо даст даргиронед: онро зери сепоя кашед, сарпӯшро бардоред ва гӯгирди даргирифтаро ба филта наздик баред.',
    formula: 'Q = c·m·Δt · Q = λ·m · Q = L·m<small>c<sub>ях</sub> = 2100, c<sub>об</sub> = 4200 Ҷ/(кг·°C)</small>',
    reads: ['Ҳарорат T', 'Ҳолат', 'Гармии додашуда Q', 'Вақти таҷриба'],
    cols: ['Вақт, дақ', 'T, °C', 'Ҳолат', 'Q, кДж'],
    task: '<ol><li>Ҳар 2 дақиқа (вақти таҷриба) ҳароратро сабт кунед.</li><li>Дар графики ҳарорат ду қитъаи уфуқиро ёбед. Онҳо ба кадом равандҳо мувофиқанд?</li><li>Ҳисоб кунед: барои гудохтани 200 г ях чанд кДж гармӣ лозим аст? Бо нишондиҳандаи Q муқоиса кунед.</li></ol>',
    quiz: [
      { q: 'Ҳангоми гудохтани ях ҳарорати омехта чӣ мешавад?', o: ['Зиёд мешавад', 'Кам мешавад', 'Дар 0 °C мемонад', 'Ба 100 °C мерасад'], a: 2, why: 'Гармии додашуда барои вайрон кардани панҷараи кристаллӣ сарф мешавад, бинобар ин ҳарорат то пурра гудохтан 0 °C мемонад.' },
      { q: 'Барои гудохтани 1 кг ях (дар 0 °C) чанд гармӣ лозим аст?', o: ['4,2 кДж', '334 кДж', '2260 кДж', '2,1 кДж'], a: 1, why: 'Q = λ·m = 334 000 Ҷ/кг · 1 кг = 334 кДж.' },
      { q: 'Барои гарм кардани 0,2 кг об аз 0 то 100 °C чанд гармӣ лозим аст?', o: ['8,4 кДж', '84 кДж', '840 кДж', '42 кДж'], a: 1, why: 'Q = c·m·Δt = 4200 · 0,2 · 100 = 84 000 Ҷ = 84 кДж.' },
      { q: 'Чаро спиртовкаро бо сарпӯш хомӯш мекунанд, на бо пуф?', o: ['Сарпӯш оксигенро мебурад ва бехатар аст', 'Пуф кардан шӯъларо зиёд мекунад', 'Сарпӯш спиртро хунук мекунад', 'Фарқ надорад'], a: 0, why: 'Сарпӯш дастрасии оксигенро қатъ мекунад. Пуф кардан хатарнок аст — шӯъла метавонад ба тарафи шумо парад.' },
    ],
  };
  const st = { mIce: M0, mW: 0, T: -10, Q: 0, t: 0, lit: false, capOn: true, under: false, power: 'mid', speed: 60, hist: [], step: 0, matchLit: false };
  let g, burner, cap, flame, flameL, matchBox, matchStick, matchFlame, beakerWater, ices = [], bubbles, steam = [], thermoCol, stepsEl, graph;

  S.build = () => {
    g = new THREE.Group(); g.position.y = TY; S.group = g;
    // Сепоя бо тӯри металлӣ
    const tri = new THREE.Group(); tri.position.copy(TRI); g.add(tri);
    const ring = mesh(new THREE.TorusGeometry(0.075, 0.005, 10, 40), MAT.iron, 0, 0.2, 0, tri); ring.rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; tubeBetween(new V3(Math.cos(a) * 0.075, 0.2, Math.sin(a) * 0.075), new V3(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12), 0.004, MAT.iron, tri); }
    const gauze = canvasTex(256, 256, (c, w) => {
      c.clearRect(0, 0, w, w); c.strokeStyle = '#8c9096'; c.lineWidth = 2;
      for (let i = 0; i <= w; i += 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, w); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
      c.fillStyle = '#e6e1d8'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.28, 0, TAU); c.fill();
      c.strokeStyle = '#555'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, w - 6);
    });
    const gz = mesh(new THREE.PlaneGeometry(0.17, 0.17), new THREE.MeshStandardMaterial({ map: gauze, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.5 }), 0, 0.206, 0, tri);
    gz.rotation.x = -Math.PI / 2;

    // Стакан бо тақсимот
    const bk = new THREE.Group(); bk.position.set(TRI.x, 0.208, TRI.z); g.add(bk);
    mesh(lathe([[0, 0], [0.043, 0], [0.045, 0.004], [0.045, 0.115], [0.049, 0.12]], 40), MAT.glassThick, 0, 0, 0, bk, false);
    const marks = canvasTex(128, 256, (c, w, h) => {
      c.fillStyle = '#fff'; c.font = '700 22px "Noto Sans",sans-serif';
      for (let i = 1; i <= 5; i++) { const y = h - i * 44; c.fillRect(0, y, i % 2 ? 40 : 60, 4); c.fillText(i * 50, 66, y + 8); }
      c.fillText('мл', 66, 24);
    }, { text: true });
    mesh(new THREE.PlaneGeometry(0.03, 0.06), new THREE.MeshBasicMaterial({ map: marks, transparent: true, depthWrite: false }), -0.012, 0.05, 0.046, bk, false);
    beakerWater = mesh(new THREE.CylinderGeometry(0.042, 0.042, 1, 40), liquidMat(0x6fb6e0, 0.5), 0, 0, 0, bk, false);
    const iceM = new THREE.MeshPhysicalMaterial({ color: C(0xe6f6ff), roughness: 0.15, transparent: true, opacity: 0.75, envMapIntensity: 2, clearcoat: 1 });
    const r = rnd(71);
    for (let i = 0; i < 7; i++) {
      const m = mesh(new THREE.DodecahedronGeometry(0.014, 0), iceM, 0, 0, 0, bk);
      m.userData.base = new V3((r() - 0.5) * 0.05, 0, (r() - 0.5) * 0.05); m.userData.k = i; m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.scale.set(1 + r() * 0.4, 0.8 + r() * 0.3, 1 + r() * 0.3); m.userData.sc = m.scale.clone();
      ices.push(m);
    }
    bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0022, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 0, envMapIntensity: 3 }), 80);
    bubbles.frustumCulled = false; bubbles.count = 0; bk.add(bubbles);
    bubbles.userData.p = Array.from({ length: 80 }, () => ({ x: 0, y: -1, z: 0, v: 0 }));
    const steamTex = canvasTex(128, 128, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, w); });
    for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0 })); s.userData.ph = i / 14; bk.add(s); steam.push(s); }

    // Термометр дар штатив
    const th = new THREE.Group(); g.add(th);
    box(0.14, 0.015, 0.1, MAT.iron, 0.36, 0.0075, -0.1, th);
    cyl(0.006, 0.006, 0.62, MAT.steel, 0.38, 0.31, -0.1, th, 12);
    box(0.235, 0.012, 0.012, MAT.steel, 0.2625, 0.5, -0.1, th);
    box(0.025, 0.03, 0.025, MAT.steelDark, 0.38, 0.5, -0.1, th); box(0.02, 0.025, 0.02, MAT.steelDark, TRI.x + 0.025, 0.5, -0.1, th);
    const TX = TRI.x + 0.025, TZ = TRI.z;
    cyl(0.0045, 0.0045, 0.34, MAT.glassThick, TX, 0.225 + 0.17, TZ, th, 12);
    sph(0.006, std(0xd32f2f, { roughness: 0.2 }), TX, 0.226, TZ, th, 12);
    thermoCol = cyl(0.0018, 0.0018, 1, std(0xd32f2f, { roughness: 0.3, emissive: new THREE.Color(0.25, 0, 0) }), TX, 0, TZ, th, 8);
    const scale = canvasTex(96, 512, (c, w, h) => {
      c.fillStyle = '#fbfbf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '700 20px "Noto Sans",sans-serif'; c.textBaseline = 'middle';
      for (let T = -20; T <= 110; T += 2) {
        const y = h - 10 - (T + 20) / 130 * (h - 20);
        c.fillRect(0, y, T % 10 ? 14 : 26, T % 10 ? 1.5 : 3);
        if (T % 10 === 0) { c.fillStyle = T === 0 || T === 100 ? '#c62828' : '#111'; c.fillText(T, 32, y); c.fillStyle = '#111'; }
      }
      c.fillText('°C', 40, 12);
    }, { text: true });
    mesh(new THREE.PlaneGeometry(0.03, 0.2), new THREE.MeshStandardMaterial({ map: scale }), TX + 0.022, 0.43, TZ, th, false);

    // Спиртовка
    burner = new THREE.Group(); burner.position.copy(BURN_HOME); g.add(burner);
    mesh(lathe([[0, 0], [0.042, 0], [0.046, 0.01], [0.046, 0.04], [0.03, 0.058], [0.014, 0.065], [0.014, 0.07]], 36), MAT.glassThick, 0, 0, 0, burner, false);
    mesh(lathe([[0, 0.004], [0.041, 0.004], [0.043, 0.012], [0.043, 0.032], [0, 0.032]], 36), liquidMat(0xbfe3ff, 0.45), 0, 0, 0, burner, false);
    cyl(0.013, 0.013, 0.012, MAT.alu, 0, 0.074, 0, burner, 20);
    cyl(0.004, 0.004, 0.016, std(0xf3efe2, { roughness: 1 }), 0, 0.088, 0, burner, 10);
    cap = new THREE.Group(); cap.position.set(0, 0.066, 0); burner.add(cap);
    mesh(lathe([[0.017, 0], [0.018, 0.03], [0.012, 0.04], [0, 0.042]], 28), MAT.glassThick, 0, 0, 0, cap, false);
    // шӯъла
    flame = new THREE.Group(); flame.position.set(0, 0.094, 0); burner.add(flame);
    const fprof = (w, h) => lathe([[0, 0], [w * 0.7, h * 0.08], [w, h * 0.3], [w * 0.75, h * 0.6], [w * 0.3, h * 0.88], [0, h]], 24);
    const addM = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    flame.add(new THREE.Mesh(fprof(0.016, 0.075), addM(new THREE.Color(1, 0.42, 0.08), 0.55)));
    const mid = new THREE.Mesh(fprof(0.011, 0.055), addM(new THREE.Color(1, 0.8, 0.25), 0.7)); flame.add(mid);
    const blue = new THREE.Mesh(fprof(0.008, 0.022), addM(new THREE.Color(0.2, 0.4, 1), 0.85)); flame.add(blue);
    const fg = sprite(GLOW, 0.22, 0xffa040, flame); fg.position.y = 0.035; fg.material.opacity = 0.55;
    flameL = new THREE.PointLight(C(0xff9a3c), 0, 2.5, 2); flameL.position.set(0, 0.04, 0); flame.add(flameL);
    flame.visible = false;
    let off = new V3();
    addTarget(burner, {
      onDown(hit, ray) { const p = rayOnY(ray, TY); off.set(burner.position.x - p.x, 0, burner.position.z - p.z); return true; },
      onMove(ray) {
        const p = rayOnY(ray, TY); if (!p) return;
        burner.position.set(clamp(p.x + off.x, -1.15, 1.15), 0, clamp(p.z + off.z, -0.55, 0.55));
        // зери сепоя «часпидан»
        if (Math.hypot(burner.position.x - TRI.x, burner.position.z - TRI.z) < 0.07) burner.position.set(TRI.x, 0, TRI.z);
      },
      onUp() { st.under = burner.position.x === TRI.x && burner.position.z === TRI.z; if (st.under) hint('Спиртовка зери сепоя аст'); updateSteps(); },
    });

    addTarget(cap, { cursor: 'pointer', onDown() { toggleCap(); return false; } });
    // Қуттии гӯгирд
    matchBox = new THREE.Group(); matchBox.position.copy(MATCH_HOME); g.add(matchBox);
    const mbTex = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#e8b923'; c.fillRect(0, 0, w, h); c.fillStyle = '#b3261e'; c.fillRect(0, 0, w, 36); c.fillStyle = '#111'; c.font = '800 34px "Noto Sans",sans-serif'; c.textAlign = 'center'; c.fillText('ГӮГИРД', w / 2, 100); c.font = '28px sans-serif'; c.fillText('🔥', w / 2, 140); }, { text: true });
    const side = std(0x6b3f22, { roughness: 1 });
    mesh(new THREE.BoxGeometry(0.055, 0.016, 0.038), [side, side, std(0xffffff, { map: mbTex }), MAT.paper, side, side], 0, 0.008, 0, matchBox);
    matchStick = new THREE.Group(); matchStick.position.set(0.02, 0.012, 0); matchBox.add(matchStick); matchStick.visible = false;
    const stick = cyl(0.0012, 0.0012, 0.06, std(0xe6c38a), 0.03, 0, 0, matchStick, 6); stick.rotation.z = Math.PI / 2;
    sph(0.0025, std(0x7a1c12), 0.061, 0, 0, matchStick, 8);
    matchFlame = new THREE.Group(); matchFlame.position.set(0.064, 0.002, 0); matchStick.add(matchFlame);
    matchFlame.add(new THREE.Mesh(fprof(0.006, 0.022), addM(new THREE.Color(1, 0.55, 0.12), 0.75)));
    sprite(GLOW, 0.06, 0xffa040, matchFlame).position.y = 0.01;
    addTarget(matchBox, {
      onDown(hit, ray) { const p = rayOnY(ray, TY + 0.075); off.set(matchBox.position.x - p.x, 0, matchBox.position.z - p.z); matchStick.visible = true; st.matchLit = true; hint('Гӯгирд даргирифт — онро ба филтаи спиртовка наздик баред'); return true; },
      onMove(ray) {
        const p = rayOnY(ray, TY + 0.075); if (!p) return;
        matchBox.position.set(clamp(p.x + off.x, -1.15, 1.15), 0.075, clamp(p.z + off.z, -0.55, 0.55));
        // нӯги гӯгирд дар назди филта?
        const tip = new V3(); matchFlame.getWorldPosition(tip);
        const wick = new V3(); burner.localToWorld(wick.set(0, 0.096, 0));
        if (!st.lit && tip.distanceTo(wick) < 0.035) {
          if (st.capOn) hint('Аввал сарпӯшро бардоред!');
          else { st.lit = true; hint('Спиртовка даргирифт 🔥'); updateSteps(); }
        }
      },
      onUp() { matchStick.visible = false; st.matchLit = false; matchBox.position.copy(MATCH_HOME); },
    });
    placeCap();
  };
  function placeCap() {
    if (st.capOn) { cap.position.set(0, 0.066, 0); cap.rotation.set(0, 0, 0); }
    else { cap.position.set(0.075, -0.0 + 0.018, 0.0); cap.rotation.set(0, 0, Math.PI / 2); }
  }
  function toggleCap() {
    st.capOn = !st.capOn;
    if (st.capOn && st.lit) { st.lit = false; hint('Спиртовка хомӯш шуд'); }
    placeCap(); updateSteps();
  }
  const STEPS = ['Спиртовкаро зери сепоя кашед', 'Ба сарпӯш пахш кунед, то бардошта шавад', 'Қуттии гӯгирдро кашед ва гӯгирди даргирифтаро ба филта наздик баред', 'Барои хомӯш кардан сарпӯшро гузоред (ба он пахш кунед)'];
  function updateSteps() {
    const done = [st.under, !st.capOn || st.lit, st.lit, false];
    let now = st.lit ? 3 : !st.under ? 0 : st.capOn ? 1 : 2;
    if (!stepsEl) return;
    [...stepsEl.children].forEach((li, i) => { li.className = i === now ? 'now' : (done[i] && i < now ? 'done' : ''); });
  }
  function resetExp() {
    Object.assign(st, { mIce: M0, mW: 0, T: -10, Q: 0, t: 0, lit: false, capOn: true, hist: [] });
    burner.position.copy(BURN_HOME); st.under = false; placeCap(); updateSteps();
  }

  S.ui = {};
  S.panel = (root) => {
    const s = UI.card(root, 'Қадамҳо');
    stepsEl = el('ol', 'steps'); STEPS.forEach(t => stepsEl.append(el('li', null, t))); s.append(stepsEl); updateSteps();
    const c = UI.card(root, 'Танзимот');
    UI.seg(c, { label: 'Шӯъла', value: st.power, options: [['weak', 'Суст'], ['mid', 'Миёна'], ['strong', 'Қавӣ']], onChange: v => { st.power = v; } });
    UI.seg(c, { label: 'Суръати вақт', value: String(st.speed), options: [['10', '×10'], ['30', '×30'], ['60', '×60']], onChange: v => { st.speed = +v; } });
    UI.btn(UI.btns(c), '↺ Таҷрибаро аз нав', resetExp);
    const gc = UI.card(root, 'Графики ҳарорат');
    graph = el('canvas', 'graph'); graph.width = 760; graph.height = 380; gc.append(graph);
  };
  function phase() {
    if (st.mIce > 0 && st.T < 0) return 'Ях гарм мешавад';
    if (st.mIce > 0) return 'Ях об мешавад (0 °C)';
    if (st.T >= 99.99 && st.lit && st.under) return 'Об меҷӯшад';
    return st.T >= 99.99 ? 'Об (100 °C)' : 'Об гарм мешавад';
  }
  const tfmt = t => { const m = Math.floor(t / 60), s = Math.floor(t % 60); return `${m}:${String(s).padStart(2, '0')}`; };
  S.record = () => [fmt(st.t / 60, 1), fmt(st.T, 1), phase(), fmt(st.Q / 1000, 1)];

  function stepPhysics(h) {
    const Pin = st.lit && st.under ? POWER[st.power] : 0;
    const dQ = (Pin - K_LOSS * (st.T - T_ROOM)) * h;
    st.Q += Pin * h;
    let q = dQ;
    if (st.mIce > 0 && st.T < 0) {
      const C = st.mIce * C_ICE + st.mW * C_W; st.T += q / C;
      if (st.T > 0) { q = st.T * C; st.T = 0; } else q = 0;
    }
    if (st.mIce > 0 && st.T >= 0 && q !== 0) {
      if (q > 0) { const dm = Math.min(st.mIce, q / LAMBDA); st.mIce -= dm; st.mW += dm; q -= dm * LAMBDA; }
      else { const dm = Math.min(st.mW, -q / LAMBDA); st.mW -= dm; st.mIce += dm; q += dm * LAMBDA; if (st.mW <= 0) { st.T += q / (st.mIce * C_ICE); } q = 0; }
      if (st.mIce < 1e-6) st.mIce = 0;
    }
    if (st.mIce === 0 && q !== 0 && st.mW > 0.001) {
      st.T += q / (st.mW * C_W);
      if (st.T > 100) { const ex = (st.T - 100) * st.mW * C_W; st.T = 100; st.mW = Math.max(0.005, st.mW - ex / LV); }
    }
    st.t += h;
    const last = st.hist[st.hist.length - 1];
    if (!last || st.t - last[0] >= 5) st.hist.push([st.t, st.T]);
  }
  function drawGraph() {
    if (!graph) return;
    const c = graph.getContext('2d'), w = graph.width, h = graph.height, L = 70, R = 16, T = 18, B = 50;
    const dark = document.documentElement.dataset.theme === 'dark';
    c.clearRect(0, 0, w, h);
    const tMax = Math.max(600, Math.ceil(st.t / 300) * 300);
    const X = t => L + t / tMax * (w - L - R), Y = v => T + (110 - v) / 130 * (h - T - B);
    c.strokeStyle = dark ? '#2b343d' : '#e1e5ea'; c.lineWidth = 1; c.fillStyle = dark ? '#9ba7b3' : '#5a6572'; c.font = '22px "Noto Sans",sans-serif';
    c.textAlign = 'right'; c.textBaseline = 'middle';
    for (let v = -20; v <= 110; v += 20) { c.beginPath(); c.moveTo(L, Y(v)); c.lineTo(w - R, Y(v)); c.stroke(); c.fillText(v + '°', L - 8, Y(v)); }
    c.textAlign = 'center'; c.textBaseline = 'top';
    const stepM = tMax > 1800 ? 10 : tMax > 900 ? 5 : 2;
    for (let m = 0; m * 60 <= tMax; m += stepM) c.fillText(m + ' дақ', X(m * 60), h - B + 10);
    c.setLineDash([10, 8]); c.lineWidth = 2;
    [[0, '#1e63d6'], [100, '#c62828']].forEach(([v, col]) => { c.strokeStyle = col; c.beginPath(); c.moveTo(L, Y(v)); c.lineTo(w - R, Y(v)); c.stroke(); });
    c.setLineDash([]); c.strokeStyle = '#ef4444'; c.lineWidth = 4; c.beginPath();
    st.hist.concat([[st.t, st.T]]).forEach(([t, v], i) => i ? c.lineTo(X(t), Y(v)) : c.moveTo(X(t), Y(v))); c.stroke();
  }

  const _m = new THREE.Matrix4(); let gAcc = 0;
  S.update = (dt, time) => {
    dt = Math.min(dt, 0.05);
    let sim = dt * st.speed; while (sim > 0) { const h = Math.min(0.5, sim); stepPhysics(h); sim -= h; }
    // шӯъла
    flame.visible = st.lit;
    if (st.lit) {
      const s = { weak: 0.65, mid: 1, strong: 1.35 }[st.power];
      const fl = 1 + Math.sin(time * 19) * 0.06 + Math.sin(time * 31 + 1) * 0.04 + (Math.random() - 0.5) * 0.05;
      flame.scale.set(s * (1 - (fl - 1) * 0.5), s * fl, s * (1 - (fl - 1) * 0.5));
      flame.rotation.z = Math.sin(time * 7) * 0.05; flameL.intensity = 0.9 * s * fl;
    }
    // об ва ях
    const area = Math.PI * 0.042 * 0.042;
    const hw = st.mW / 1000 / area;
    beakerWater.visible = hw > 0.001; beakerWater.scale.y = Math.max(0.001, hw); beakerWater.position.y = 0.004 + hw / 2;
    const f = Math.cbrt(st.mIce / M0);
    ices.forEach((m, i) => {
      m.visible = st.mIce > 0.002;
      m.scale.copy(m.userData.sc).multiplyScalar(Math.max(0.05, f));
      const lift = hw > 0.02 ? hw - 0.006 + Math.sin(time * 1.5 + i) * 0.002 : 0.012 + (i % 3) * 0.012 * f;
      m.position.set(m.userData.base.x * Math.max(0.5, f), 0.004 + lift, m.userData.base.z * Math.max(0.5, f));
    });
    // ҳубобчаҳо
    const rate = st.mIce > 0 ? 0 : st.T >= 99.9 && st.lit && st.under ? 1 : st.T > 75 ? (st.T - 75) / 60 : 0;
    const P = bubbles.userData.p; let k = 0;
    P.forEach((b, i) => {
      if (b.y < 0 && Math.random() < rate * 0.15) { const a = Math.random() * TAU, r = Math.random() * 0.035; Object.assign(b, { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0.006, v: 0.02 + Math.random() * 0.04 }); }
      if (b.y >= 0) {
        b.y += b.v * dt * 3; b.v += dt * 0.05;
        if (b.y > hw) b.y = -1;
        else { _m.makeScale(1 + b.y * 30, 1 + b.y * 30, 1 + b.y * 30).setPosition(b.x + Math.sin(time * 9 + i) * 0.001, b.y, b.z); bubbles.setMatrixAt(k++, _m); }
      }
    });
    bubbles.count = k; bubbles.instanceMatrix.needsUpdate = true;
    // буғ
    const si = st.mIce > 0 ? 0 : clamp((st.T - 55) / 45, 0, 1) * (st.T >= 99.9 && st.lit && st.under ? 1 : 0.45);
    steam.forEach(s => {
      const ph = (s.userData.ph + time * 0.18) % 1;
      s.position.set(Math.sin(ph * 9 + s.userData.ph * 20) * 0.015 * (1 + ph * 2), 0.12 + ph * 0.22, Math.cos(ph * 7 + s.userData.ph * 13) * 0.012);
      s.scale.setScalar(0.03 + ph * 0.09); s.material.opacity = si * Math.sin(ph * Math.PI) * 0.6;
    });
    // термометр
    const yT = 0.33 + (clamp(st.T, -20, 110) + 20) / 130 * 0.2;
    thermoCol.scale.y = yT - 0.226; thermoCol.position.y = 0.226 + (yT - 0.226) / 2;
    if ((gAcc += dt) > 0.15) { gAcc = 0; drawGraph(); }
    S.R(0, fmt(st.T, 1) + ' °C'); S.R(1, phase()); S.R(2, fmt(st.Q / 1000, 1) + ' кДж'); S.R(3, tfmt(st.t) + ' дақ');
  };
  S.enter = () => { updateSteps(); drawGraph(); };
  return S;
})());
