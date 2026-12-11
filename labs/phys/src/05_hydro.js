/* ===================== 3. ГИДРОСТАТИКА ===================== */
SECTIONS.push((() => {
  const RHO_W = 1000, A = 0.04;
  const TANK = { x: 0.2, z: -0.12, X: 0.44, Z: 0.26, H: 0.3, base: 0.012 };
  const CUBES = [
    { id: 'foam', name: 'Пенопласт', rho: 30, col: '#f4f4f0' },
    { id: 'wood', name: 'Чӯб', rho: 500, col: '#b5824e' },
    { id: 'ice', name: 'Ях', rho: 900, col: '#cfe9f7' },
    { id: 'alu', name: 'Алюминий', rho: 2700, col: '#cfd3d8' },
    { id: 'iron', name: 'Оҳан', rho: 7800, col: '#4a4d52' },
  ];
  const S = {
    id: 'hydro', name: 'Гидростатика', icon: '💧', color: '#06b6d4',
    cam: { pos: [0.05, 1.55, 1.2], target: [0.05, TY + 0.12, -0.1] },
    board: { formula: 'F = ρ · g · V  (Архимед)', facts: ['Агар ρ(ҷисм) < ρ(моеъ) бошад, ҷисм шино мекунад', 'Ях тақрибан 90% зери об мемонад (900 / 1000)', 'Ҳаҷми оби баровардашуда = ҳаҷми қисми ғӯтидаи ҷисм'] },
    desc: 'Аквариуми шишагӣ бо хаткашаки сантиметрӣ. Ба зарфи об пахш кунед — он худаш ба аквариум рафта, то пур шудан об мерезад. Ё онро бо муш кашида болои аквариум баред. Кубикҳои 4×4×4 см-ро кашида ба об партоед ва қувваи Архимедро бубинед.',
    formula: 'F<sub>A</sub> = ρ<sub>об</sub>·g·V<sub>ғӯт</sub><small>Шино: ρ<sub>ҷисм</sub> &lt; ρ<sub>об</sub> · Ғарқ: ρ<sub>ҷисм</sub> &gt; ρ<sub>об</sub></small>',
    reads: ['Сатҳи об', 'Ҳаҷми об', 'Масса m', 'Вазн P = mg', 'Қувваи Архимед F', 'Ҳолат'],
    cols: ['Ҷисм', 'ρ, кг/м³', 'm, г', 'F_A, Н', 'Ғӯтида, %', 'Ҳолат'],
    task: '<ol><li>Ҳар панҷ кубикро ба об партоед. Кадомҳо шино мекунанд, кадомҳо ғарқ мешаванд?</li><li>Барои кубики ях ҳиссаи ғӯтидаро сабт кунед ва бо 900/1000 муқоиса кунед.</li><li>Сатҳи обро пеш ва пас аз партофтани кубики оҳан чен кунед. Ҳаҷми баровардашуда чанд см³ аст?</li></ol>',
    quiz: [
      { q: 'Кадом кубик дар об ғарқ мешавад?', o: ['Пенопласт', 'Чӯб', 'Ях', 'Алюминий'], a: 3, why: 'Зичии алюминий (2700 кг/м³) аз зичии об (1000 кг/м³) зиёд аст.' },
      { q: 'Кубики ях (ρ = 900 кг/м³) чанд фоиз зери об мемонад?', o: ['10%', '50%', '90%', '100%'], a: 2, why: 'Ҳангоми шиноварӣ F_A = mg, пас V_ғӯт/V = ρ_ях/ρ_об = 900/1000 = 90%.' },
      { q: 'Ба кубики оҳани 4×4×4 см, ки пурра дар об аст, қувваи Архимед чанд аст? (g = 9,8 м/с²)', o: ['0,063 Н', '0,63 Н', '4,9 Н', '6,3 Н'], a: 1, why: 'V = 64 см³ = 6,4·10⁻⁵ м³; F_A = 1000·9,8·6,4·10⁻⁵ ≈ 0,63 Н.' },
      { q: 'Ҷисми шинокунанда чӣ қадар обро бароварда мекунад?', o: ['Ба вазни худаш баробар', 'Ба ҳаҷми пурраи худ', 'Ҳеҷ', 'Нисфи ҳаҷми худ'], a: 0, why: 'Шарти шиноварӣ: вазни оби баровардашуда ба вазни ҷисм баробар аст.' },
    ],
  };
  const st = { Vw: 0.012, jugLeft: 2, sel: 4, pouring: false, h: 0, auto: null };
  let g, water, waterTop, jug, jugTilt, jugLiquid, spout, stream, cubes = [];
  const area = (TANK.X - 0.006) * (TANK.Z - 0.006);
  const JUG_HOME = new V3(-0.5, 0, -0.18);

  S.build = () => {
    g = new THREE.Group(); g.position.y = TY; S.group = g;
    const T = new THREE.Group(); T.position.set(TANK.x, 0, TANK.z); g.add(T);
    const { X, Z, H } = TANK;
    // шиша
    mesh(new THREE.BoxGeometry(X, 0.012, Z), MAT.glassThick, 0, 0.006, 0, T, false);
    [[0, H / 2, Z / 2, X, H, 0], [0, H / 2, -Z / 2, X, H, 0], [X / 2, H / 2, 0, Z, H, 1], [-X / 2, H / 2, 0, Z, H, 1]].forEach(([x, y, z, w, h, r]) => {
      const m = mesh(new THREE.PlaneGeometry(w, h), MAT.glass, x, y, z, T, false); if (r) m.rotation.y = Math.PI / 2;
    });
    // чорчӯбаи алюминийӣ
    const e = 0.012;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => box(e, H, e, MAT.alu, sx * X / 2, H / 2, sz * Z / 2, T));
    [0, H].forEach(y => { box(X + e, e, e, MAT.alu, 0, y, Z / 2, T); box(X + e, e, e, MAT.alu, 0, y, -Z / 2, T); box(e, e, Z + e, MAT.alu, X / 2, y, 0, T); box(e, e, Z + e, MAT.alu, -X / 2, y, 0, T); });
    // хаткашаки сантиметрӣ
    const rt = canvasTex(96, 1024, (c, w, h) => {
      c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(0, 0, w, h); c.fillStyle = '#111';
      c.font = '700 34px "Noto Sans",sans-serif'; c.textBaseline = 'middle';
      const top = 0, cm = h / 30;
      for (let i = 0; i <= 30; i++) { const y = h - i * cm; c.fillRect(0, y - 1.5, i % 5 ? 22 : 40, 3); if (i % 5 === 0 && i > 0 && i < 30) c.fillText(i, 46, y); }
      for (let i = 0; i < 300; i++) if (i % 10) { const y = h - i * cm / 10; c.fillRect(0, y - 0.5, 10, 1); }
    }, { text: true });
    mesh(new THREE.PlaneGeometry(0.035, H - TANK.base), new THREE.MeshStandardMaterial({ map: rt, transparent: true }), -X / 2 + 0.03, TANK.base + (H - TANK.base) / 2, Z / 2 + 0.002, T, false);
    // об
    water = mesh(new THREE.BoxGeometry(1, 1, 1), liquidMat(0x3c9fd6, 0.42), 0, 0, 0, T, false);
    water.renderOrder = 2;
    waterTop = mesh(new THREE.PlaneGeometry(X - 0.006, Z - 0.006), std(0x8fd3f5, { transparent: true, opacity: 0.35, roughness: 0.02, envMapIntensity: 2, depthWrite: false }), 0, 0, 0, T, false);
    waterTop.rotation.x = -Math.PI / 2; waterTop.renderOrder = 3;

    // зарфи об (кӯза)
    jug = new THREE.Group(); jug.position.copy(JUG_HOME); g.add(jug);
    jugTilt = new THREE.Group(); jug.add(jugTilt);
    mesh(lathe([[0, 0], [0.06, 0], [0.064, 0.006], [0.064, 0.2], [0.068, 0.205]], 36), MAT.glassThick, 0, 0, 0, jugTilt, false);
    jugLiquid = mesh(lathe([[0, 0.004], [0.059, 0.004], [0.059, 1], [0, 1]], 36), liquidMat(0x3c9fd6, 0.55), 0, 0, 0, jugTilt, false);
    const sp = mesh(new THREE.CylinderGeometry(0.004, 0.016, 0.03, 16, 1, true, -Math.PI / 2, Math.PI), MAT.glassThick, 0.07, 0.2, 0, jugTilt, false); sp.rotation.z = -1.1; // нӯл
    const hdl = mesh(new THREE.TorusGeometry(0.045, 0.008, 10, 24, Math.PI), MAT.glassThick, -0.064, 0.11, 0, jugTilt, false); hdl.rotation.z = Math.PI / 2;
    spout = new THREE.Object3D(); spout.position.set(0.082, 0.208, 0); jugTilt.add(spout);
    for (let i = 1; i <= 4; i++) box(0.02, 0.002, 0.002, MAT.whitePlastic, 0.05, i * 0.04, 0.047, jugTilt).castShadow = false;
    stream = mesh(new THREE.CylinderGeometry(0.005, 0.007, 1, 10, 1, true), liquidMat(0x5fb7e6, 0.6), 0, 0, 0, g, false);
    stream.visible = false;
    let off = new V3();
    addTarget(jug, {
      onDown(hit, ray) {
        if (st.auto) { st.auto = null; hint('Рехтан қатъ шуд'); return false; }
        const p = rayOnY(ray, TY + TANK.H + 0.06); if (!p) return false;
        off.set(jug.position.x - p.x, 0, jug.position.z - p.z); this.p0 = p.clone(); this.moved = false; return true;
      },
      onMove(ray) {
        const p = rayOnY(ray, TY + TANK.H + 0.06); if (!p) return;
        if (!this.moved && p.distanceTo(this.p0) < 0.015) return;
        this.moved = true; st.holding = true;
        jug.position.x = clamp(p.x + off.x, -1.15, 1.15); jug.position.z = clamp(p.z + off.z, -0.5, 0.5);
      },
      onUp() { st.holding = false; if (!this.moved) startAuto(); },
    });

    // кубикҳо
    CUBES.forEach((c, i) => {
      let m;
      if (c.id === 'wood') m = std(0xffffff, { map: woodTex('#c0915c', '#80562f', [1, 1], 61) });
      else if (c.id === 'ice') m = new THREE.MeshPhysicalMaterial({ color: C(0xdff3ff), roughness: 0.12, transparent: true, opacity: 0.6, envMapIntensity: 2, clearcoat: 1 });
      else if (c.id === 'alu') m = MAT.alu; else if (c.id === 'iron') m = MAT.iron; else m = std(0xf6f6f2, { roughness: 1 });
      const mm = mesh(new THREE.BoxGeometry(A, A, A), m, 0, 0, 0, g);
      const home = new V3(-0.32 + i * 0.1, A / 2, 0.36);
      mm.position.copy(home);
      const lb = label3d(c.name, { w: 320, h: 80, size: 44, color: '#fff', bg: 'rgba(20,24,30,.88)', sw: 0.088 });
      lb.position.set(home.x, 0.001, home.z + 0.055); lb.rotation.x = -Math.PI / 2; g.add(lb);
      const cb = Object.assign({ mesh: mm, home, vy: 0, inTank: false, drag: false, back: false, d: 0, m: c.rho * A * A * A }, c);
      cubes.push(cb);
      addTarget(mm, {
        onDown(hit, ray) { cb.drag = true; cb.inTank = false; cb.back = false; cb.vy = 0; st.sel = i; return true; },
        onMove(ray) {
          const p = rayOnY(ray, TY + TANK.H + 0.05); if (!p) return;
          mm.position.set(clamp(p.x, -1.2, 1.2), TANK.H + 0.05, clamp(p.z, -0.55, 0.55));
        },
        onUp() { cb.drag = false; dropCube(cb); },
      });
    });
    updateWater();
  };
  // Пахш кардан ба зарф: худаш ба аквариум меравад ва то пур шудан об мерезад
  const POUR_POS = new V3(TANK.x - TANK.X / 2 - 0.035, 0, TANK.z);
  function maxH() { return TANK.H - TANK.base - 0.006; }
  function startAuto() {
    if (st.h >= maxH() - 0.001) { hint('Аквариум аллакай пур аст'); return; }
    st.auto = 'go'; hint('Зарф аквариумро пур мекунад… (барои қатъ боз пахш кунед)', 3500);
  }
  function inTankXZ(x, z, m = A / 2) { return Math.abs(x - TANK.x) < TANK.X / 2 - m - 0.004 && Math.abs(z - TANK.z) < TANK.Z / 2 - m - 0.004; }
  function dropCube(cb) {
    const p = cb.mesh.position;
    if (inTankXZ(p.x, p.z, 0)) {
      p.x = clamp(p.x, TANK.x - TANK.X / 2 + A / 2 + 0.006, TANK.x + TANK.X / 2 - A / 2 - 0.006);
      p.z = clamp(p.z, TANK.z - TANK.Z / 2 + A / 2 + 0.006, TANK.z + TANK.Z / 2 - A / 2 - 0.006);
      cb.inTank = true; cb.vy = 0;
    } else { cb.back = true; }
  }
  function waterY() { return TANK.base + st.h; }
  function updateWater() {
    let Vsub = 0; cubes.forEach(c => { if (c.inTank) Vsub += A * A * c.d; });
    st.h = (st.Vw + Vsub) / area;
    const maxH = TANK.H - TANK.base - 0.006;
    if (st.h > maxH) { st.Vw = Math.max(0, maxH * area - Vsub); st.h = maxH; if (st.pouring && !st.auto) hint('Аквариум пур шуд!'); }
    const h = Math.max(0.0005, st.h);
    water.scale.set(TANK.X - 0.006, h, TANK.Z - 0.006); water.position.y = TANK.base + h / 2;
    waterTop.position.y = TANK.base + h + 0.0005; water.visible = waterTop.visible = st.h > 0.0005;
  }

  S.ui = {};
  S.panel = (root) => {
    const c = UI.card(root, 'Кубикҳо (4 × 4 × 4 см)');
    S.ui.sel = UI.seg(c, { value: String(st.sel), options: CUBES.map((k, i) => [String(i), `${k.name} · ${k.rho}`]), onChange: v => { st.sel = +v; } });
    const b = UI.btns(c);
    UI.btn(b, '⬇ Ба об партоед', () => {
      const cb = cubes[st.sel]; if (cb.inTank) return;
      const xs = [-0.15, -0.075, 0, 0.075, 0.15];
      cb.mesh.position.set(TANK.x + xs[st.sel], TANK.H + 0.05, TANK.z + (st.sel % 2 ? 0.05 : -0.05)); cb.inTank = true; cb.vy = 0; cb.back = false;
    }, 'pri');
    UI.btn(b, '↩ Ҳамаро баргардонед', () => cubes.forEach(cb => { cb.inTank = false; cb.back = true; }));
    c.append(el('p', 'small', 'Зичиҳо бо кг/м³ дода шудаанд. Зичии об 1000 кг/м³ аст.'));
    const w = UI.card(root, 'Об');
    const wb = UI.btns(w);
    UI.btn(wb, '🫗 Аквариумро пур кунед', startAuto, 'pri');
    UI.btn(wb, '💧 Об илова кунед (+1 л)', () => { st.Vw += 0.001; });
    UI.btn(wb, '🚿 Обро кам кунед (−1 л)', () => { st.Vw = Math.max(0, st.Vw - 0.001); });
    UI.btn(wb, '↺ Аз нав (12 л)', () => { st.Vw = 0.012; cubes.forEach(cb => { cb.inTank = false; cb.back = true; }); });
  };
  function stateOf(cb) {
    if (!cb.inTank) return 'Рӯи миз';
    if (cb.d <= 0.0001) return 'Дар ҳаво';
    const atBottom = cb.mesh.position.y - A / 2 <= TANK.base + 0.0015 || cb.onOther;
    if (cb.rho > RHO_W && atBottom) return 'Ғарқ шуд ⬇';
    if (cb.rho < RHO_W && cb.d < A * 0.999) return 'Шино мекунад ⬆';
    return 'Дар об';
  }
  S.record = () => {
    const cb = cubes[st.sel], FA = RHO_W * 9.8 * A * A * cb.d;
    return [cb.name, cb.rho, fmt(cb.m * 1000, 1), fmt(FA, 3), fmt(cb.d / A * 100, 0), stateOf(cb)];
  };

  const _v = new V3();
  S.update = (dt) => {
    dt = Math.min(dt, 0.05);
    // кӯза: хам шудан ва рехтан
    const over = inTankXZ(spout.getWorldPosition(_v).x, _v.z, 0);
    const lifted = st.holding || st.auto;
    jug.position.y = lerp(jug.position.y, lifted ? TANK.H + 0.07 : 0, Math.min(1, dt * 6));
    if (st.auto === 'go') {
      jug.position.x = lerp(jug.position.x, POUR_POS.x, Math.min(1, dt * 3)); jug.position.z = lerp(jug.position.z, POUR_POS.z, Math.min(1, dt * 3));
      jug.rotation.y = lerp(jug.rotation.y, 0, Math.min(1, dt * 5));
      if (Math.hypot(jug.position.x - POUR_POS.x, jug.position.z - POUR_POS.z) < 0.006 && jug.position.y > TANK.H) st.auto = 'pour';
    }
    if (st.auto === 'pour') { st.jugLeft = 2; if (st.h >= maxH() - 0.0005) { st.auto = null; hint('Аквариум пур шуд! ✔'); } }
    const tilt = st.auto === 'pour' ? 1.25 : st.holding ? (st.jugLeft > 0 ? 1.15 : 0.5) : 0;
    jugTilt.rotation.z = lerp(jugTilt.rotation.z, -tilt, Math.min(1, dt * 5));
    if (st.auto) { /* зарф дар болои аквариум */ }
    else if (st.holding) {
      const dx = TANK.x - jug.position.x, dz = TANK.z - jug.position.z;
      if (Math.hypot(dx, dz) > 0.05) jug.rotation.y = lerp(jug.rotation.y, Math.atan2(-dz, dx), Math.min(1, dt * 6));
    } else {
      jug.position.x = lerp(jug.position.x, JUG_HOME.x, Math.min(1, dt * 4)); jug.position.z = lerp(jug.position.z, JUG_HOME.z, Math.min(1, dt * 4)); jug.rotation.y = lerp(jug.rotation.y, 0, Math.min(1, dt * 4));
      if (jug.position.distanceTo(JUG_HOME) < 0.02) st.jugLeft = 2;
    }
    st.pouring = (st.holding || st.auto === 'pour') && -jugTilt.rotation.z > 0.9 && st.jugLeft > 0;
    if (st.pouring) {
      const dv = (st.auto ? 0.0025 : 0.0008) * dt; if (!st.auto) st.jugLeft = Math.max(0, st.jugLeft - dv * 1000);
      if (over) st.Vw += dv;
      spout.getWorldPosition(_v);
      const yEnd = over ? TY + waterY() : TY;
      const len = Math.max(0.01, _v.y - yEnd);
      stream.visible = true; stream.scale.y = len; stream.position.set(_v.x, _v.y - len / 2 - TY, _v.z);
      stream.material.opacity = 0.5 + Math.sin(performance.now() * 0.02) * 0.08;
      if (st.jugLeft <= 0 && !st.auto) hint('Зарф холӣ шуд — онро ба ҷояш гузоред, то пур шавад');
    } else stream.visible = false;
    jugLiquid.scale.y = Math.max(0.02, 0.19 * st.jugLeft / 2);

    // кубикҳо: қувваи Архимед, вазн ва муқовимати об
    const n = 30, h = dt / n, wy = waterY();
    cubes.forEach(cb => {
      const p = cb.mesh.position;
      if (cb.back) { p.lerp(cb.home, Math.min(1, dt * 6)); if (p.distanceTo(cb.home) < 0.003) { p.copy(cb.home); cb.back = false; } cb.d = 0; return; }
      if (!cb.inTank || cb.drag) { cb.d = 0; return; }
      let floorY = TANK.base; cb.onOther = false;
      cubes.forEach(o => { if (o !== cb && o.inTank && Math.abs(o.mesh.position.x - p.x) < A * 0.98 && Math.abs(o.mesh.position.z - p.z) < A * 0.98 && o.mesh.position.y < p.y) { const top = o.mesh.position.y + A / 2; if (top > floorY) { floorY = top; } } });
      for (let i = 0; i < n; i++) {
        const yb = p.y - A / 2, d = clamp(wy - yb, 0, A);
        const acc = 9.8 * (RHO_W * d / (cb.rho * A) - 1);
        const c = d > 0 ? 0.8 * Math.sqrt(9.8 * RHO_W / (cb.rho * A)) * Math.sqrt(d / A) + 0.6 : 0;
        cb.vy += (acc - c * cb.vy) * h; p.y += cb.vy * h;
        if (p.y - A / 2 < floorY) { p.y = floorY + A / 2; if (cb.vy < 0) cb.vy = 0; cb.onOther = floorY > TANK.base + 0.001; }
        cb.d = clamp(wy - (p.y - A / 2), 0, A);
      }
      cb.mesh.rotation.y = Math.sin(performance.now() * 0.0007 + cb.rho) * (cb.rho < RHO_W ? 0.04 : 0);
    });
    // ҷудо кардани кубикҳо, то якдигарро нагузаранд
    for (let i = 0; i < cubes.length; i++) for (let j = i + 1; j < cubes.length; j++) {
      const a = cubes[i], b = cubes[j]; if (!a.inTank || !b.inTank) continue;
      const pa = a.mesh.position, pb = b.mesh.position;
      const dx = pb.x - pa.x, dz = pb.z - pa.z, dy = Math.abs(pb.y - pa.y);
      if (Math.abs(dx) < A && Math.abs(dz) < A && dy < A * 0.95) {
        const px = A - Math.abs(dx), pz = A - Math.abs(dz);
        if (px < pz) { const s = (dx >= 0 ? 1 : -1) * px / 2; pa.x -= s; pb.x += s; } else { const s = (dz >= 0 ? 1 : -1) * pz / 2; pa.z -= s; pb.z += s; }
        [pa, pb].forEach(p => { p.x = clamp(p.x, TANK.x - TANK.X / 2 + A / 2 + 0.006, TANK.x + TANK.X / 2 - A / 2 - 0.006); p.z = clamp(p.z, TANK.z - TANK.Z / 2 + A / 2 + 0.006, TANK.z + TANK.Z / 2 - A / 2 - 0.006); });
      }
    }
    updateWater();
    const cb = cubes[st.sel], FA = RHO_W * 9.8 * A * A * cb.d;
    S.R(0, fmt(st.h * 100, 1) + ' см'); S.R(1, fmt(st.Vw * 1000, 2) + ' л');
    S.R(2, fmt(cb.m * 1000, 1) + ' г (' + cb.name + ')'); S.R(3, fmt(cb.m * 9.8, 3) + ' Н');
    S.R(4, fmt(FA, 3) + ' Н'); S.R(5, stateOf(cb));
    if (S.ui.sel && S.ui._sel !== st.sel) { S.ui.sel.set(String(st.sel)); S.ui._sel = st.sel; }
  };
  return S;
})());
