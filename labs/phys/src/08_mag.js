/* ===================== 6. МАГНЕТИЗМ ===================== */
SECTIONS.push((() => {
  const PAPER = { w: 0.9, d: 0.56 }, NF = 2600, EARTH = new V3(0, 0, -12), B_CLIP = 800;
  const S = {
    id: 'mag', name: 'Магнетизм', icon: '🧲', color: '#10b981',
    cam: { pos: [0.0, 1.75, 0.82], target: [0.0, TY, -0.04] },
    board: { formula: 'B ~ N · I', facts: ['Қутбҳои номҳамон ҷазб, қутбҳои ҳамном тела медиҳанд', 'Хатҳои майдон аз қутби N мебароянд ва ба S медароянд', 'Майдони электромагнит аз шумораи печҳо N ва ҷараён I вобаста аст'] },
    desc: 'Дар варақи коғаз 2600 резаи оҳан ҳаст — онҳо худашон бо самти майдони магнитӣ саф мекашанд. Оҳанрабоҳо ва қутбнамоҳоро бо муш кашед, бо чархи муш гардонед. Гираҷаҳои коғаз ба майдони қавӣ ҷазб мешаванд.',
    formula: 'B = Σ q·r / r³<small>N — сурх, S — кабуд · майдони Замин ҳам ҳисоб карда мешавад</small>',
    reads: ['Майдон дар қутбнамои 1', 'Самти ақрабаи 1', 'Гираҷаҳои ҷазбшуда', 'Электромагнит'],
    cols: ['Ҳолат', 'Печҳо N', 'Ҷараён', 'Гираҷаҳо'],
    task: '<ol><li>Шакли резаҳои оҳанро дар атрофи оҳанрабои рахдор кашед. Хатҳо дар куҷо зичтаранд?</li><li>Ду оҳанраборо дар ҳолатҳои «Ҷазб» ва «Тела» муқоиса кунед.</li><li>Электромагнит: барои 10, 50 ва 100 печ шумораи гираҷаҳои ҷазбшударо сабт кунед.</li><li>Самти ҷараёнро иваз кунед. Қутбнамо чӣ гуна рафтор мекунад?</li></ol>',
    quiz: [
      { q: 'Ду оҳанрабо бо қутбҳои N ба ҳам наздик карда шуданд. Чӣ мешавад?', o: ['Ҷазб мешаванд', 'Тела медиҳанд', 'Ҳеҷ чиз', 'Оҳанрабо мегудозад'], a: 1, why: 'Қутбҳои ҳамном якдигарро тела медиҳанд.' },
      { q: 'Агар шумораи печҳои электромагнитро зиёд кунем, майдон чӣ мешавад?', o: ['Суст мешавад', 'Қавӣ мешавад', 'Тағйир намеёбад', 'Самташ иваз мешавад'], a: 1, why: 'Майдони ғалтак ба ҳосили шумораи печҳо ва ҷараён (N·I) мутаносиб аст.' },
      { q: 'Ақрабаи қутбнамо бе оҳанрабо ба куҷо нишон медиҳад?', o: ['Ба шарқ', 'Ба шимоли ҷуғрофӣ (қутби магнитии ҷанубии Замин)', 'Ба ҳар тараф', 'Ба поён'], a: 1, why: 'Қутбнамо бо майдони магнитии Замин ба самти шимол саф мекашад.' },
      { q: 'Ҳангоми иваз кардани самти ҷараён дар электромагнит чӣ мешавад?', o: ['Қутбҳо ҷой иваз мекунанд', 'Майдон нест мешавад', 'Майдон ду баробар мешавад', 'Ҳеҷ чиз'], a: 0, why: 'Самти майдони ғалтак аз самти ҷараён вобаста аст (қоидаи пармаи рост), бинобар ин N ва S ҷой иваз мекунанд.' },
    ],
  };
  const st = { mode: 'bar', attract: true, on: true, dir: 1, turns: 50, shake: 0 };
  let g, magnets = {}, compasses = [], clips = [], filings, fAng, fPos, needleMat;

  const RED = std(0xd32f2f, { roughness: 0.35 }), BLUE = std(0x1e5bc6, { roughness: 0.35 }), GRAY = std(0x9aa0a6, { metalness: 0.8, roughness: 0.3 });
  function letter(t, x, z, parent) { const l = label3d(t, { w: 64, h: 64, size: 50, color: '#fff', sw: 0.018 }); l.position.set(x, 0.0205, z); l.rotation.x = -Math.PI / 2; parent.add(l); }
  function makeBar() {
    const G = new THREE.Group();
    box(0.08, 0.02, 0.03, RED, 0.04, 0.01, 0, G); box(0.08, 0.02, 0.03, BLUE, -0.04, 0.01, 0, G);
    letter('N', 0.06, 0, G); letter('S', -0.06, 0, G);
    G.userData = { poles: [[0.066, 0, 1], [-0.066, 0, -1]], rects: [[0, 0, 0.082, 0.017]] };
    return G;
  }
  function makeHorse() {
    const G = new THREE.Group(), R = 0.035;
    box(0.1, 0.02, 0.022, RED, 0.03, 0.01, -R, G); box(0.1, 0.02, 0.022, BLUE, 0.03, 0.01, R, G);
    const bend = mesh(new THREE.TorusGeometry(R, 0.011, 12, 24, Math.PI), GRAY, -0.02, 0.01, 0, G); bend.rotation.set(Math.PI / 2, 0, Math.PI / 2);
    box(0.012, 0.021, 0.023, GRAY, 0.075, 0.01, -R, G); box(0.012, 0.021, 0.023, GRAY, 0.075, 0.01, R, G);
    letter('N', 0.055, -R, G); letter('S', 0.055, R, G);
    G.userData = { poles: [[0.076, -R, 1.1], [0.076, R, -1.1]], rects: [[0.03, -R, 0.058, 0.013], [0.03, R, 0.058, 0.013], [-0.04, 0, 0.03, 0.05]] };
    return G;
  }
  function makeElectro() {
    const G = new THREE.Group();
    const nail = cyl(0.0042, 0.0042, 0.17, MAT.steelDark, 0, 0.012, 0, G, 12); nail.rotation.z = Math.PI / 2;
    const head = cyl(0.009, 0.009, 0.003, MAT.steelDark, -0.086, 0.012, 0, G, 16); head.rotation.z = Math.PI / 2;
    const tip = mesh(new THREE.ConeGeometry(0.0042, 0.012, 12), MAT.steelDark, 0.091, 0.012, 0, G); tip.rotation.z = -Math.PI / 2;
    const ct = canvasTex(64, 512, (c, w, h) => { for (let y = 0; y < h; y += 6) { const gr = c.createLinearGradient(0, y, 0, y + 6); gr.addColorStop(0, '#6b3412'); gr.addColorStop(0.5, '#f0a35e'); gr.addColorStop(1, '#6b3412'); c.fillStyle = gr; c.fillRect(0, y, w, 6); } }, { repeat: [1, 1] });
    const coil = cyl(0.014, 0.014, 0.09, std(0xffffff, { map: ct, metalness: 0.9, roughness: 0.3 }), 0, 0.012, 0, G, 32); coil.rotation.z = Math.PI / 2;
    G.userData.coilTex = ct;
    // батарея
    const bat = new THREE.Group(); bat.position.set(0, 0.012, 0.075); G.add(bat);
    const bt = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#1b1b1b'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2b705'; c.fillRect(0, 0, w * 0.35, h); c.fillStyle = '#fff'; c.font = '800 44px "Noto Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('4,5 В', w * 0.66, h / 2); }, { text: true });
    const body = cyl(0.012, 0.012, 0.06, std(0xffffff, { map: bt, roughness: 0.4 }), 0, 0, 0, bat, 24); body.rotation.z = Math.PI / 2;
    const term = cyl(0.004, 0.004, 0.006, MAT.brass, 0.033, 0, 0, bat, 10); term.rotation.z = Math.PI / 2;
    const led = sph(0.004, std(0x222222, { emissive: new THREE.Color(0, 0, 0) }), -0.02, 0.013, 0, bat, 10); G.userData.led = led;
    const wm = std(0xc62828, { roughness: 0.4 }), wm2 = std(0x202020, { roughness: 0.4 });
    const w1 = new THREE.CatmullRomCurve3([new V3(0.045, 0.012, 0.012), new V3(0.06, 0.01, 0.04), new V3(0.05, 0.008, 0.07), new V3(0.036, 0.012, 0.075)]);
    const w2 = new THREE.CatmullRomCurve3([new V3(-0.045, 0.012, 0.012), new V3(-0.06, 0.01, 0.04), new V3(-0.05, 0.008, 0.07), new V3(-0.031, 0.012, 0.075)]);
    mesh(new THREE.TubeGeometry(w1, 30, 0.0016, 6), wm, 0, 0, 0, G); mesh(new THREE.TubeGeometry(w2, 30, 0.0016, 6), wm2, 0, 0, 0, G);
    G.userData.bat = bat;
    G.userData.poles = [[0.09, 0, 1], [-0.09, 0, -1]];
    G.userData.rects = [[0, 0, 0.095, 0.016], [0, 0.075, 0.036, 0.014]];
    return G;
  }
  function makeCompass(x, z, i) {
    const G = new THREE.Group(); G.position.set(x, 0, z);
    cyl(0.028, 0.03, 0.012, MAT.brass, 0, 0.006, 0, G, 36);
    const dial = canvasTex(256, 256, (c, w) => {
      c.fillStyle = '#fbfaf3'; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, TAU); c.fill();
      c.strokeStyle = '#333'; c.fillStyle = '#222'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let k = 0; k < 36; k++) { const a = k / 36 * TAU, r0 = k % 9 ? w * 0.42 : w * 0.36; c.lineWidth = k % 9 ? 2 : 4; c.beginPath(); c.moveTo(w / 2 + Math.sin(a) * r0, w / 2 - Math.cos(a) * r0); c.lineTo(w / 2 + Math.sin(a) * w * 0.47, w / 2 - Math.cos(a) * w * 0.47); c.stroke(); }
      c.font = '800 34px "Noto Sans",sans-serif';
      [['Ш', 0], ['Ш.', 1], ['Ҷ', 2], ['Ғ', 3]].forEach(([t, k]) => { const a = k / 4 * TAU; c.fillStyle = k === 0 ? '#c62828' : '#222'; c.fillText(['Ш', 'Шқ', 'Ҷ', 'Ғ'][k], w / 2 + Math.sin(a) * w * 0.27, w / 2 - Math.cos(a) * w * 0.27); });
    }, { text: true });
    const d = mesh(new THREE.CircleGeometry(0.025, 36), new THREE.MeshStandardMaterial({ map: dial, roughness: 0.6 }), 0, 0.0125, 0, G, false);
    d.rotation.x = -Math.PI / 2; d.rotation.z = 0;   // «Ш» ба самти −z (шимол)
    const nd = new THREE.Group(); nd.position.y = 0.016; G.add(nd);
    const half = (col, s) => { const m = mesh(new THREE.ConeGeometry(0.004, 0.021, 4), std(col, { roughness: 0.35, metalness: 0.2 }), s * 0.0105, 0, 0, nd); m.rotation.z = -s * Math.PI / 2; m.scale.z = 0.35; };
    half(0xd32f2f, 1); half(0x1e5bc6, -1);
    cyl(0.0025, 0.0025, 0.004, MAT.brass, 0, 0.001, 0, nd, 10);
    const glass = mesh(new THREE.CircleGeometry(0.027, 36), MAT.glass, 0, 0.02, 0, G, false); glass.rotation.x = -Math.PI / 2;
    const lb = label3d(String(i + 1), { w: 64, h: 64, size: 46, color: '#fff', bg: '#10b981', sw: 0.014 }); lb.position.set(0.034, 0.002, 0.024); lb.rotation.x = -Math.PI / 2; G.add(lb);
    return { g: G, nd, psi: -Math.PI / 2 + (i - 1) * 0.4, w: 0, B: new V3() };
  }
  function makeClip() {
    const pts = [], L = 0.03, W = 0.0085;
    const path = [[0, -W / 2], [L, -W / 2], [L, W / 2], [0.004, W / 2], [0.004, -W / 4], [L - 0.005, -W / 4], [L - 0.005, W / 4 - 0.001], [0.009, W / 4 - 0.001]];
    path.forEach(([x, z]) => pts.push(new V3(x - L / 2, 0, z)));
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), 80, 0.00065, 6);
    return mesh(geo, MAT.steel, 0, 0.001, 0, g);
  }

  S.build = () => {
    g = new THREE.Group(); g.position.y = TY; S.group = g;
    const paper = mesh(new THREE.PlaneGeometry(PAPER.w, PAPER.d), MAT.paper, 0, 0.0008, 0, g, false); paper.rotation.x = -Math.PI / 2; paper.receiveShadow = true;
    // резаҳои оҳан
    filings = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0075, 0.0006, 0.0011), std(0x2b2d30, { metalness: 0.6, roughness: 0.6 }), NF);
    filings.receiveShadow = false; g.add(filings);
    fAng = new Float32Array(NF); fPos = new Float32Array(NF * 2);
    const r = rnd(99);
    for (let i = 0; i < NF; i++) { fPos[i * 2] = (r() - 0.5) * (PAPER.w - 0.02); fPos[i * 2 + 1] = (r() - 0.5) * (PAPER.d - 0.02); fAng[i] = r() * Math.PI; }
    magnets.bar = [makeBar()];
    magnets.two = [makeBar(), makeBar()];
    magnets.horse = [makeHorse()];
    magnets.electro = [makeElectro()];
    Object.values(magnets).flat().forEach(m => {
      g.add(m);
      draggableOnTable(m, { bounds: [-PAPER.w / 2 + 0.06, PAPER.w / 2 - 0.06, -PAPER.d / 2 + 0.04, PAPER.d / 2 - 0.04], rotate: true });
    });
    addTarget(magnets.electro[0].userData.bat, { cursor: 'pointer', onDown() { setOn(!st.on); return false; } });
    [[-0.3, 0.17], [0.3, 0.17], [0, -0.2]].forEach(([x, z], i) => {
      const c = makeCompass(x, z, i); g.add(c.g); compasses.push(c);
      draggableOnTable(c.g, { bounds: [-1.2, 1.2, -0.58, 0.58] });
    });
    for (let i = 0; i < 6; i++) { const m = makeClip(); clips.push({ m, state: 'free', v: new V3(), mag: null, off: new V3(), y: 0.001, vy: 0 }); }
    setMode(st.mode);
  };
  function resetClips() {
    const pos = [[-0.36, -0.2], [-0.2, -0.22], [0.2, -0.22], [0.36, -0.2], [-0.12, 0.22], [0.12, 0.22]];
    clips.forEach((c, i) => { c.state = 'free'; c.mag = null; c.v.set(0, 0, 0); c.m.position.set(pos[i][0], 0.001, pos[i][1]); c.m.rotation.set(0, i * 0.7, 0); c.y = 0.001; c.vy = 0; });
  }
  function setMode(m) {
    st.mode = m;
    Object.entries(magnets).forEach(([k, arr]) => arr.forEach(x => { x.visible = k === m; }));
    const M = magnets[m];
    if (m === 'two') { M[0].position.set(-0.13, 0, 0); M[0].rotation.y = 0; M[1].position.set(0.13, 0, 0); M[1].rotation.y = st.attract ? 0 : Math.PI; }
    else { M[0].position.set(0, 0, 0); M[0].rotation.y = 0; }
    resetClips(); scramble();
    if (S.ui.elBox) S.ui.elBox.style.display = m === 'electro' ? '' : 'none';
    if (S.ui.twoBox) S.ui.twoBox.style.display = m === 'two' ? '' : 'none';
  }
  function setOn(v) { st.on = v; S.ui.on && S.ui.on.set(v); hint(v ? 'Ҷараён фурӯзон шуд' : 'Ҷараён хомӯш шуд'); }
  function scramble() { const r = Math.random; for (let i = 0; i < NF; i++) fAng[i] = r() * Math.PI; st.shake = 1.2; }

  /* --- Майдон --- */
  let poles = [], rects = [];
  const _v = new V3();
  function collect() {
    poles = []; rects = [];
    magnets[st.mode].forEach(M => {
      const c = Math.cos(M.rotation.y), s = Math.sin(M.rotation.y);
      // rotation.y φ: локалӣ (x,z) → (x c + z s, −x s + z c)
      const tw = (x, z) => [M.position.x + x * c + z * s, M.position.z - x * s + z * c];
      let k = 1;
      if (st.mode === 'electro') k = st.on ? st.dir * (0.15 + 1.25 * st.turns / 100) : 0;
      M.userData.poles.forEach(([x, z, q]) => { const [wx, wz] = tw(x, z); if (k) poles.push([wx, wz, q * k]); });
      M.userData.rects.forEach(([x, z, hx, hz]) => { const [wx, wz] = tw(x, z); rects.push([wx, wz, hx, hz, c, s]); });
    });
  }
  function field(x, z, out) {
    let bx = 0, bz = 0;
    for (const [px, pz, q] of poles) { const dx = x - px, dz = z - pz, r2 = dx * dx + dz * dz + 0.00012, r3 = r2 * Math.sqrt(r2); bx += q * dx / r3; bz += q * dz / r3; }
    out.x = bx; out.z = bz; return out;
  }
  function insideMag(x, z, pad = 0.002) {
    for (const [cx, cz, hx, hz, c, s] of rects) {
      const dx = x - cx, dz = z - cz, lx = dx * c - dz * s, lz = dx * s + dz * c;
      if (Math.abs(lx) < hx + pad && Math.abs(lz) < hz + pad) return true;
    }
    return false;
  }

  S.ui = {};
  S.panel = (root) => {
    const c = UI.card(root, 'Ҳолатҳо');
    UI.seg(c, { value: st.mode, options: [['bar', 'Оҳанрабои рахдор'], ['two', 'Ду оҳанрабо'], ['horse', 'Наълшакл'], ['electro', 'Электромагнит']], onChange: setMode });
    S.ui.twoBox = el('div'); c.append(S.ui.twoBox);
    UI.seg(S.ui.twoBox, { label: 'Ду оҳанрабо', value: st.attract ? 'a' : 'r', options: [['a', 'Ҷазб (N → S)'], ['r', 'Тела (N ← → N)']], onChange: v => { st.attract = v === 'a'; setMode('two'); } });
    S.ui.elBox = el('div'); c.append(S.ui.elBox);
    const eb = UI.btns(S.ui.elBox);
    S.ui.on = UI.toggle(eb, '⚡ Ҷараён фурӯзон', st.on, v => setOn(v));
    UI.btn(eb, '⇄ Самти ҷараёнро иваз кунед', () => { st.dir *= -1; hint('Самти ҷараён иваз шуд — қутбҳо ҷой иваз карданд'); });
    UI.slider(S.ui.elBox, { label: 'Шумораи печҳо N', min: 10, max: 100, step: 10, value: st.turns, dec: 0, onInput: v => { st.turns = v; } });
    const b = UI.btns(c);
    UI.btn(b, '〰 Коғазро ларзонед', scramble);
    UI.btn(b, '📎 Гираҷаҳоро аз нав', resetClips);
    c.append(el('p', 'small', 'Ба батарея пахш кунед, то ҷараён фурӯзон ё хомӯш шавад. Оҳанрабоҳоро бо чархи муш гардонед.'));
    S.ui.elBox.style.display = st.mode === 'electro' ? '' : 'none';
    S.ui.twoBox.style.display = st.mode === 'two' ? '' : 'none';
  };
  const modeName = () => ({ bar: 'Оҳанрабои рахдор', two: st.attract ? 'Ду оҳанрабо (ҷазб)' : 'Ду оҳанрабо (тела)', horse: 'Наълшакл', electro: 'Электромагнит' })[st.mode];
  S.record = () => [modeName(), st.mode === 'electro' ? st.turns : '—', st.mode === 'electro' ? (st.on ? (st.dir > 0 ? 'Фурӯзон →' : 'Фурӯзон ←') : 'Хомӯш') : '—', clips.filter(c => c.state === 'stuck').length + ' / 6'];

  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new V3(1, 1, 1), _p = new V3(), _y = new V3(0, 1, 0), B = new V3();
  S.update = (dt, time) => {
    dt = Math.min(dt, 0.05);
    collect();
    if (st.mode === 'electro') {
      const E = magnets.electro[0]; E.userData.led.material.emissive.setRGB(st.on ? 0 : 0, st.on ? 1.5 : 0, 0);
    }
    // резаҳо
    st.shake = Math.max(0, st.shake - dt);
    const boost = st.shake > 0 ? 2.5 : 1;
    for (let i = 0; i < NF; i++) {
      const x = fPos[i * 2], z = fPos[i * 2 + 1];
      if (insideMag(x, z)) { _m.makeScale(0, 0, 0); filings.setMatrixAt(i, _m); continue; }
      field(x, z, B);
      const mag = Math.hypot(B.x, B.z);
      if (mag > 0.5) {
        const tgt = Math.atan2(-B.z, B.x);             // кунҷи rotation.y
        let d = tgt - fAng[i]; d = ((d + Math.PI / 2) % Math.PI + Math.PI) % Math.PI - Math.PI / 2;
        fAng[i] += d * Math.min(1, dt * 7 * boost * Math.min(1, mag / 30));
      }
      _q.setFromAxisAngle(_y, fAng[i]); _p.set(x, 0.0016, z); _m.compose(_p, _q, _s); filings.setMatrixAt(i, _m);
    }
    filings.instanceMatrix.needsUpdate = true;
    // қутбнамоҳо (бо майдони Замин)
    compasses.forEach(c => {
      field(c.g.position.x, c.g.position.z, c.B); c.B.x += EARTH.x; c.B.z += EARTH.z;
      const mag = Math.hypot(c.B.x, c.B.z), tgt = Math.atan2(c.B.z, c.B.x);
      let d = tgt - c.psi; d = Math.atan2(Math.sin(d), Math.cos(d));
      const K = 25 + 140 * Math.min(1, mag / 300);
      c.w += (K * Math.sin(d) - 3.2 * c.w) * dt; c.psi += c.w * dt;
      c.nd.rotation.y = -c.psi;
    });
    // гираҷаҳо
    clips.forEach(c => {
      const p = c.m.position;
      if (c.state === 'stuck') {
        const M = c.mag, alive = M.visible && poles.length > 0;
        if (!alive) { c.state = 'fall'; c.vy = 0; return; }
        const cc = Math.cos(M.rotation.y), ss = Math.sin(M.rotation.y);
        p.set(M.position.x + c.off.x * cc + c.off.z * ss, c.y, M.position.z - c.off.x * ss + c.off.z * cc);
        return;
      }
      if (c.state === 'fall') { c.vy -= 9.8 * dt; c.y += c.vy * dt; if (c.y <= 0.001) { c.y = 0.001; c.state = 'free'; } p.y = c.y; return; }
      field(p.x, p.z, B); const mag = Math.hypot(B.x, B.z);
      if (mag > B_CLIP && poles.length) {
        let best = null, bd = 1e9; poles.forEach(pl => { const d = Math.hypot(pl[0] - p.x, pl[1] - p.z) / Math.sqrt(Math.abs(pl[2])); if (d < bd) { bd = d; best = pl; } });
        const dx = best[0] - p.x, dz = best[1] - p.z, dist = Math.hypot(dx, dz);
        const sp = Math.min(0.6, 0.05 + mag / B_CLIP * 0.05);
        if (dist < 0.012) {
          const M = magnets[st.mode].reduce((a, m) => (Math.hypot(m.position.x - p.x, m.position.z - p.z) < Math.hypot(a.position.x - p.x, a.position.z - p.z) ? m : a));
          const cc = Math.cos(M.rotation.y), ss = Math.sin(M.rotation.y), lx = p.x - M.position.x, lz = p.z - M.position.z;
          c.off.set(lx * cc - lz * ss, 0, lx * ss + lz * cc); c.mag = M; c.state = 'stuck'; c.y = st.mode === 'electro' ? 0.014 : 0.012;
          p.y = c.y; c.m.rotation.y = Math.atan2(-dz, dx);
        } else { p.x += dx / dist * sp * dt; p.z += dz / dist * sp * dt; c.m.rotation.y = lerp(c.m.rotation.y, Math.atan2(-dz, dx), dt * 4); }
      }
    });
    const c1 = compasses[0], bm = Math.hypot(c1.B.x - EARTH.x, c1.B.z - EARTH.z);
    S.R(0, fmt(bm, 0) + ' (Замин: 12)');
    const ang = ((90 + Math.atan2(c1.B.z, c1.B.x) / DEG) % 360 + 360) % 360;
    S.R(1, fmt(ang, 0) + '° аз шимол');
    S.R(2, clips.filter(c => c.state === 'stuck').length + ' / 6');
    S.R(3, st.mode !== 'electro' ? '—' : st.on ? `Фурӯзон · ${st.turns} печ` : 'Хомӯш');
  };
  return S;
})());
