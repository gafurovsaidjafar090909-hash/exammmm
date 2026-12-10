/* ===================== 4. ОПТИКА ===================== */
SECTIONS.push((() => {
  const OY = 0.06;              // баландии нур аз рӯи миз
  const COLS = [[1, 0.12, 0.1], [1, 0.5, 0], [1, 0.92, 0], [0.15, 0.85, 0.25], [0, 0.78, 1], [0.15, 0.32, 1], [0.6, 0.2, 1]];
  const NIDX = COLS.map((_, k) => 1.49 + k * 0.015);   // 1,49 (сурх) … 1,58 (бунафш)
  const N_WHITE = 1.52;
  const S = {
    id: 'optics', name: 'Оптика', icon: '🔦', color: '#a855f7',
    cam: { pos: [-0.05, 2.05, 1.3], target: [0.0, TY, -0.02] },
    board: { formula: 'n = sin α / sin β', facts: ['Нури сафед дар призма ба 7 ранг ҷудо мешавад — дисперсия', 'Кунҷи фурӯд ба кунҷи инъикос баробар аст', 'Линзаи ҷамъкунанда нурҳои параллелро дар фокус ҷамъ мекунад'] },
    desc: 'Мизи оптикӣ: манбаи нури сафед, призма, шишаи ҳамвор, оина, линзаи ҷамъкунанда ва экран. Ҳар асбобро бо муш кашед, бо чархи муш (ё тугмаҳои ⟲ ⟳) гардонед. Роҳи нур ҳар лаҳза аз рӯи қонуни Снеллиус ҳисоб карда мешавад.',
    formula: 'n<sub>1</sub>·sin α = n<sub>2</sub>·sin β<small>Шиша: n = 1,49 (сурх) … 1,58 (бунафш) · 1/F = 1/d + 1/f</small>',
    reads: ['Кунҷи фурӯд α', 'Кунҷи шикаст β', 'sin α / sin β', 'Нурҳо дар экран'],
    cols: ['Таҷриба', 'α, °', 'β, °', 'sin α / sin β'],
    task: '<ol><li>Таҷрибаи «Шишаи ҳамвор»: манбаъро гардонда, барои 3 кунҷи гуногун α ва β-ро сабт кунед.</li><li>Барои ҳар сатр sin α / sin β-ро ҳисоб кунед. Оё он доимӣ аст?</li><li>Таҷрибаи «Призма»: кадом ранг бештар каҷ мешавад? Чаро?</li><li>«Линза»: экранро ҳаракат дода, нуқтаи фокусро ёбед ва бо F муқоиса кунед.</li></ol>',
    quiz: [
      { q: 'Дар призма кадом ранг бештар шикаст мехӯрад?', o: ['Сурх', 'Зард', 'Сабз', 'Бунафш'], a: 3, why: 'Нишондиҳандаи шикасти шиша барои нури бунафш калонтар аст (дар ин ҷо 1,58), бинобар ин он бештар каҷ мешавад.' },
      { q: 'Нур ба оина бо кунҷи 30° меафтад. Кунҷи инъикос чанд аст?', o: ['15°', '30°', '60°', '90°'], a: 1, why: 'Қонуни инъикос: кунҷи инъикос ба кунҷи фурӯд баробар аст.' },
      { q: 'Нур аз ҳаво ба шиша мегузарад. Кунҷи шикаст нисбат ба кунҷи фурӯд чӣ гуна аст?', o: ['Калонтар', 'Хурдтар', 'Баробар', 'Ҳамеша 90°'], a: 1, why: 'Шиша нисбат ба ҳаво зичтари оптикӣ аст (n > 1), пас sin β = sin α / n < sin α.' },
      { q: 'Нурҳои параллел пас аз линзаи ҷамъкунанда дар куҷо ҷамъ мешаванд?', o: ['Дар маркази линза', 'Дар фокус', 'Дар масофаи 2F', 'Ҷамъ намешаванд'], a: 1, why: 'Нурҳои ба меҳвари оптикӣ параллел пас аз линзаи ҷамъкунанда аз фокуси асосӣ мегузаранд.' },
    ],
  };
  const st = { beams: 'one', F: 0.2, sel: 'src', preset: 'prism', meas: null, nScreen: 0 };
  const E = {
    src: { name: 'Манбаи нур', x: -0.67, z: 0.205, a: -20 * DEG, on: true },
    prism: { name: 'Призма', x: 0, z: 0, a: 0, on: true },
    slab: { name: 'Шишаи ҳамвор', x: 0.3, z: 0.4, a: 0, on: false },
    mirror: { name: 'Оина', x: -0.4, z: -0.4, a: 0, on: false },
    lens: { name: 'Линза', x: 0.6, z: -0.4, a: 0, on: false },
    screen: { name: 'Экран', x: 0.51, z: 0.14, a: 18.9 * DEG, on: true },
  };
  const PRESETS = {
    prism: { src: [-0.67, 0.205, -20], prism: [0, 0, 0], screen: [0.51, 0.14, 18.9], beams: 'one' },
    slab: { src: [-0.477, 0.366, -40], slab: [0, 0, 0], screen: [0.45, -0.38, -40], beams: 'one' },
    mirror: { src: [-0.55, 0.25, -35], mirror: [0, -0.15, 90], screen: [0.43, 0.14, 35], beams: 'one' },
    lens: { src: [-0.7, 0, 0], lens: [0, 0, 0], screen: [0.2, 0, 0], beams: 'three' },
  };
  let g, rayMesh, rayGeo, spots = [], selRing;
  const S3 = Math.sqrt(3), PS = 0.16, PH = PS * S3 / 2;

  S.build = () => {
    g = new THREE.Group(); g.position.y = TY; S.group = g;
    const mk = (id) => { const G = new THREE.Group(); g.add(G); E[id].g = G; return G; };
    // манбаи нур
    let G = mk('src');
    mesh(roundedBoxGeo(0.13, 0.09, 0.08, 0.012), std(0x2d3540, { roughness: 0.4 }), -0.005, 0.045 + 0.01, 0, G);
    box(0.012, 0.06, 0.06, MAT.blackPlastic, 0.065, OY, 0, G);
    box(0.004, 0.012, 0.004, std(0xffffff, { emissive: new THREE.Color(3, 3, 2.6) }), 0.072, OY, 0, G).castShadow = false;
    for (let i = 0; i < 4; i++) box(0.07, 0.003, 0.004, MAT.steelDark, -0.01, 0.101, -0.024 + i * 0.016, G);
    cyl(0.03, 0.035, 0.012, MAT.iron, -0.005, 0.006, 0, G, 20);
    // призма
    G = mk('prism');
    const tri = new THREE.Shape(); tri.moveTo(0, -2 * PH / 3); tri.lineTo(PS / 2, PH / 3); tri.lineTo(-PS / 2, PH / 3); tri.closePath();
    const pg = new THREE.ExtrudeGeometry(tri, { depth: 0.11, bevelEnabled: false }); pg.rotateX(Math.PI / 2); pg.translate(0, 0.11, 0);
    mesh(pg, new THREE.MeshPhysicalMaterial({ color: C(0xe6f6fb), roughness: 0.02, transparent: true, opacity: 0.28, envMapIntensity: 3, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }), 0, 0, 0, G, false);
    mesh(new THREE.EdgesGeometry(pg), new THREE.LineBasicMaterial({ color: 0x9fd8e8, transparent: true, opacity: 0.7 }), 0, 0, 0, G, false);
    // шишаи ҳамвор
    G = mk('slab');
    const sg = new THREE.BoxGeometry(0.08, 0.11, 0.2);
    mesh(sg, new THREE.MeshPhysicalMaterial({ color: C(0xe6f6fb), roughness: 0.02, transparent: true, opacity: 0.28, envMapIntensity: 3, clearcoat: 1, depthWrite: false }), 0, 0.055, 0, G, false);
    mesh(new THREE.EdgesGeometry(sg), new THREE.LineBasicMaterial({ color: 0x9fd8e8, transparent: true, opacity: 0.7 }), 0, 0.055, 0, G, false);
    // оина
    G = mk('mirror');
    box(0.006, 0.1, 0.18, std(0xffffff, { metalness: 1, roughness: 0.02, envMapIntensity: 2.5 }), 0, 0.06, 0, G);
    box(0.006, 0.1, 0.18, std(0x3a2a20, { roughness: 0.7 }), -0.006, 0.06, 0, G);
    box(0.05, 0.012, 0.2, MAT.iron, -0.004, 0.006, 0, G);
    // линза
    G = mk('lens');
    const R = 0.05, t = 0.016, lp = [];
    for (let i = 0; i <= 16; i++) { const r = R * i / 16; lp.push([r, t / 2 * (1 - (r / R) ** 2) + 0.0008]); }
    for (let i = 16; i >= 0; i--) { const r = R * i / 16; lp.push([r, -t / 2 * (1 - (r / R) ** 2) - 0.0008]); }
    const lg = lathe(lp.reverse(), 48); lg.rotateZ(Math.PI / 2);
    mesh(lg, new THREE.MeshPhysicalMaterial({ color: C(0xeaf8ff), roughness: 0.02, transparent: true, opacity: 0.35, envMapIntensity: 3, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }), 0, OY, 0, G, false);
    const rim = mesh(new THREE.TorusGeometry(R + 0.002, 0.004, 8, 48), MAT.blackPlastic, 0, OY, 0, G); rim.rotation.y = Math.PI / 2;
    cyl(0.005, 0.005, OY - R, MAT.steel, 0, (OY - R) / 2, 0, G, 10);
    cyl(0.028, 0.032, 0.01, MAT.iron, 0, 0.005, 0, G, 20);
    // экран
    G = mk('screen');
    box(0.008, 0.2, 0.3, MAT.paper, 0, 0.11, 0, G);
    box(0.012, 0.012, 0.32, MAT.steelDark, 0, 0.006, 0, G); box(0.06, 0.008, 0.012, MAT.steelDark, 0, 0.004, -0.15, G); box(0.06, 0.008, 0.012, MAT.steelDark, 0, 0.004, 0.15, G);

    selRing = new THREE.Mesh(new THREE.RingGeometry(0.115, 0.125, 48), new THREE.MeshBasicMaterial({ color: C(0xa855f7), transparent: true, opacity: 0.85, toneMapped: false }));
    selRing.rotation.x = -Math.PI / 2; selRing.position.y = 0.0015; g.add(selRing);

    Object.entries(E).forEach(([id, e]) => {
      draggableOnTable(e.g, {
        bounds: [-1.2, 1.2, -0.58, 0.58],
        onStart() { st.sel = id; S.refreshSel && S.refreshSel(); },
        onMove(p) { e.x = p.x; e.z = p.z; },
        onWheel(dy) { st.sel = id; S.refreshSel && S.refreshSel(); rotate(id, dy * 3); },
      });
    });
    // нурҳо: лентаҳои «салибшакл», бе омехтаи ҷамъшаванда
    const MAXS = 900;
    rayGeo = new THREE.BufferGeometry();
    rayGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXS * 12 * 3), 3));
    rayGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAXS * 12 * 3), 3));
    rayMesh = new THREE.Mesh(rayGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }));
    rayMesh.frustumCulled = false; g.add(rayMesh);
    rayGeo.userData.max = MAXS;
    const spotG = new THREE.PlaneGeometry(0.008, 0.026);
    for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(spotG, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, side: THREE.DoubleSide })); m.visible = false; g.add(m); spots.push(m); }
    applyPreset(st.preset);
  };
  function placeAll() { Object.values(E).forEach(e => { e.g.visible = e.on; e.g.position.set(e.x, 0, e.z); e.g.rotation.y = -e.a; }); }
  function rotate(id, deg) { E[id].a += deg * DEG; E[id].g.rotation.y = -E[id].a; }
  function applyPreset(p) {
    st.preset = p; const P = PRESETS[p];
    ['prism', 'slab', 'mirror', 'lens'].forEach(k => { E[k].on = !!P[k]; });
    Object.entries(P).forEach(([k, v]) => { if (Array.isArray(v)) Object.assign(E[k], { x: v[0], z: v[1], a: v[2] * DEG, on: true }); });
    // асбобҳои истифоданашаванда дар канори миз
    const park = { prism: [-1.0, -0.45], slab: [-0.75, -0.45], mirror: [1.0, -0.45], lens: [0.75, -0.45] };
    Object.keys(park).forEach(k => { if (!P[k]) Object.assign(E[k], { x: park[k][0], z: park[k][1], a: 0 }); });
    st.beams = P.beams; S.ui.beams && S.ui.beams.set(st.beams);
    st.sel = 'src'; placeAll(); S.refreshSel && S.refreshSel();
  }

  /* --- Ҳисоби роҳи нур дар 2D --- */
  const UV = e => [Math.cos(e.a), Math.sin(e.a), -Math.sin(e.a), Math.cos(e.a)];
  function shapes() {
    const segs = [];
    const add = (e, pts, kind, closed) => {
      const [ux, uz, vx, vz] = UV(e);
      const W = pts.map(([u, v]) => [e.x + u * ux + v * vx, e.z + u * uz + v * vz]);
      const n = closed ? W.length : W.length - 1;
      for (let i = 0; i < n; i++) segs.push({ a: W[i], b: W[(i + 1) % W.length], kind, e });
    };
    if (E.prism.on) add(E.prism, [[0, -2 * PH / 3], [PS / 2, PH / 3], [-PS / 2, PH / 3]], 'glass', true);
    if (E.slab.on) add(E.slab, [[-0.04, -0.1], [0.04, -0.1], [0.04, 0.1], [-0.04, 0.1]], 'glass', true);
    if (E.mirror.on) add(E.mirror, [[0.003, -0.09], [0.003, 0.09]], 'mirror');
    if (E.lens.on) add(E.lens, [[0, -0.05], [0, 0.05]], 'lens');
    if (E.screen.on) add(E.screen, [[0, -0.15], [0, 0.15]], 'screen');
    // шакли берунаи манбаъ — нурро фурӯ мебарад
    if (E.src.on) add(E.src, [[-0.07, -0.04], [0.06, -0.04], [0.06, 0.04], [-0.07, 0.04]], 'block', true);
    return segs;
  }
  function inter(p, d, s) {
    const ex = s.b[0] - s.a[0], ez = s.b[1] - s.a[1];
    const den = d[0] * ez - d[1] * ex; if (Math.abs(den) < 1e-12) return null;
    const qx = s.a[0] - p[0], qz = s.a[1] - p[1];
    const t = (qx * ez - qz * ex) / den, u = (qx * d[1] - qz * d[0]) / den;
    if (t > 1e-7 && u >= 0 && u <= 1) return t; return null;
  }
  function polyCentroid(e) { return [e.x, e.z]; }
  function trace() {
    const segs = shapes(), out = [], hitsScreen = [];
    st.meas = null;
    if (!E.src.on) return { out, hitsScreen };
    const [ux, uz, vx, vz] = UV(E.src);
    const offs = st.beams === 'three' ? [-0.022, 0, 0.022] : [0];
    const queue = offs.map(o => ({ p: [E.src.x + 0.072 * ux + o * vx, E.src.z + 0.072 * uz + o * vz], d: [ux, uz], col: -1, inside: null, depth: 0 }));
    let guard = 0;
    while (queue.length && guard++ < 200) {
      const r = queue.pop();
      for (let step = 0; step < 24; step++) {
        let best = null, bt = Infinity;
        for (const s of segs) { if (s.kind === 'glass' && r.inside && s.e !== r.inside) continue; const t = inter(r.p, r.d, s); if (t !== null && t < bt) { bt = t; best = s; } }
        // чегараи миз
        const tb = boundT(r.p, r.d);
        if (!best || bt > tb) { out.push([r.p, [r.p[0] + r.d[0] * tb, r.p[1] + r.d[1] * tb], r.col]); break; }
        const h = [r.p[0] + r.d[0] * bt, r.p[1] + r.d[1] * bt];
        out.push([r.p, h, r.col]);
        const ex = best.b[0] - best.a[0], ez = best.b[1] - best.a[1], L = Math.hypot(ex, ez);
        let N = [ez / L, -ex / L];
        if (best.kind === 'block') break;
        if (best.kind === 'screen') { hitsScreen.push({ p: h, col: r.col, e: best.e, d: r.d }); break; }
        if (best.kind === 'mirror') {
          const dn = r.d[0] * N[0] + r.d[1] * N[1];
          if (!st.meas) { const a = Math.acos(clamp(Math.abs(dn), 0, 1)); st.meas = { a, b: a, mirror: true }; }
          r.d = [r.d[0] - 2 * dn * N[0], r.d[1] - 2 * dn * N[1]]; r.p = h; continue;
        }
        if (best.kind === 'lens') {
          const e = best.e, [lux, luz, lvx, lvz] = UV(e);
          const hh = (h[0] - e.x) * lvx + (h[1] - e.z) * lvz;
          const du = r.d[0] * lux + r.d[1] * luz, dv = r.d[0] * lvx + r.d[1] * lvz, sg = du >= 0 ? 1 : -1;
          const m = dv / Math.abs(du) - hh / st.F;
          const nx = sg * lux + m * lvx, nz = sg * luz + m * lvz, nl = Math.hypot(nx, nz);
          r.d = [nx / nl, nz / nl]; r.p = h; continue;
        }
        // шиша: N бояд ба берун нигарад
        const c = polyCentroid(best.e);
        if ((h[0] - c[0]) * N[0] + (h[1] - c[1]) * N[1] < 0) N = [-N[0], -N[1]];
        const entering = !r.inside;
        if (entering && r.col < 0) {      // нури сафед ба 7 ранг ҷудо мешавад
          COLS.forEach((_, k) => { const d = refract(r.d, N, 1, NIDX[k]); if (d) queue.push({ p: h, d, col: k, inside: best.e, depth: r.depth + 1 }); });
          measure(r.d, N, N_WHITE);
          break;
        }
        const nG = r.col < 0 ? N_WHITE : NIDX[r.col];
        if (entering) {
          measure(r.d, N, nG);
          const d = refract(r.d, N, 1, nG); r.d = d; r.inside = best.e; r.p = h;
        } else {
          const d = refract(r.d, [-N[0], -N[1]], nG, 1);
          if (d) { r.d = d; r.inside = null; } else { const dn = r.d[0] * N[0] + r.d[1] * N[1]; r.d = [r.d[0] - 2 * dn * N[0], r.d[1] - 2 * dn * N[1]]; }
          r.p = h;
        }
      }
    }
    return { out, hitsScreen };
  }
  function boundT(p, d) {
    let t = 3;
    const bx = [-1.3, 1.3], bz = [-0.65, 0.65];
    if (d[0] > 1e-9) t = Math.min(t, (bx[1] - p[0]) / d[0]); if (d[0] < -1e-9) t = Math.min(t, (bx[0] - p[0]) / d[0]);
    if (d[1] > 1e-9) t = Math.min(t, (bz[1] - p[1]) / d[1]); if (d[1] < -1e-9) t = Math.min(t, (bz[0] - p[1]) / d[1]);
    return Math.max(0, t);
  }
  // N — нормали рӯ ба муҳити аввал (ба берун); d — самти фурӯд
  function refract(d, N, n1, n2) {
    const cosi = -(d[0] * N[0] + d[1] * N[1]), eta = n1 / n2, k = 1 - eta * eta * (1 - cosi * cosi);
    if (k < 0) return null;                    // инъикоси пурра
    const f = eta * cosi - Math.sqrt(k);
    return [eta * d[0] + f * N[0], eta * d[1] + f * N[1]];
  }
  function measure(d, N, n) {
    if (st.meas) return;
    const cosi = clamp(-(d[0] * N[0] + d[1] * N[1]), -1, 1), a = Math.acos(cosi), b = Math.asin(Math.sin(a) / n);
    st.meas = { a, b };
  }

  function drawRays(res) {
    const pos = rayGeo.attributes.position.array, col = rayGeo.attributes.color.array, max = rayGeo.userData.max;
    let v = 0;
    const w = 0.0016;
    const push = (x, y, z, c) => { pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z; col[v * 3] = c[0]; col[v * 3 + 1] = c[1]; col[v * 3 + 2] = c[2]; v++; };
    res.out.slice(0, max).forEach(([a, b, k]) => {
      const c = k < 0 ? [1, 1, 0.94] : COLS[k];
      const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L * w, nz = dx / L * w;
      // уфуқӣ
      push(a[0] + nx, OY, a[1] + nz, c); push(b[0] + nx, OY, b[1] + nz, c); push(b[0] - nx, OY, b[1] - nz, c);
      push(a[0] + nx, OY, a[1] + nz, c); push(b[0] - nx, OY, b[1] - nz, c); push(a[0] - nx, OY, a[1] - nz, c);
      // амудӣ
      push(a[0], OY + w, a[1], c); push(b[0], OY + w, b[1], c); push(b[0], OY - w, b[1], c);
      push(a[0], OY + w, a[1], c); push(b[0], OY - w, b[1], c); push(a[0], OY - w, a[1], c);
    });
    rayGeo.setDrawRange(0, v);
    rayGeo.attributes.position.needsUpdate = true; rayGeo.attributes.color.needsUpdate = true;
    spots.forEach(s => { s.visible = false; });
    res.hitsScreen.slice(0, spots.length).forEach((h, i) => {
      const s = spots[i], c = h.col < 0 ? [1, 1, 1] : COLS[h.col];
      s.material.color.setRGB(c[0], c[1], c[2]); s.visible = true;
      const [ux, uz] = UV(h.e), side = (h.d[0] * ux + h.d[1] * uz) > 0 ? -1 : 1;
      s.position.set(h.p[0] + ux * side * 0.0048, OY, h.p[1] + uz * side * 0.0048);
      s.rotation.set(0, -h.e.a + Math.PI / 2, 0);
    });
    st.nScreen = res.hitsScreen.length;
  }

  S.ui = {};
  S.panel = (root) => {
    const c = UI.card(root, 'Таҷрибаҳои тайёр');
    S.ui.preset = UI.seg(c, { value: st.preset, options: [['prism', 'Призма'], ['slab', 'Шишаи ҳамвор'], ['mirror', 'Оина'], ['lens', 'Линза']], onChange: applyPreset });
    S.ui.beams = UI.seg(c, { label: 'Манбаи нур', value: st.beams, options: [['one', 'Як нур'], ['three', '3 нури параллел']], onChange: v => { st.beams = v; } });
    UI.slider(c, { label: 'Масофаи фокусии линза F', min: 0.1, max: 0.4, step: 0.01, value: st.F, unit: 'м', dec: 2, onInput: v => { st.F = v; } });
    const s = UI.card(root, 'Асбоби интихобшуда');
    const name = el('p', 'task'); s.append(name);
    const rb = UI.btns(s);
    UI.btn(rb, '⟲ 5°', () => rotate(st.sel, -5)); UI.btn(rb, '⟳ 5°', () => rotate(st.sel, 5));
    UI.btn(rb, '⟲ 1°', () => rotate(st.sel, -1)); UI.btn(rb, '⟳ 1°', () => rotate(st.sel, 1));
    s.append(el('div', 'seg-l', 'Рӯи миз гузоштан / бардоштан'));
    const tg = UI.btns(s), toggles = {};
    Object.entries(E).forEach(([id, e]) => {
      toggles[id] = UI.toggle(tg, e.name, e.on, v => { e.on = v; e.g.visible = v; if (v) { st.sel = id; S.refreshSel(); } });
    });
    S.refreshSel = () => {
      name.innerHTML = `<b>${E[st.sel].name}</b> — кашед ё бо чархи муш гардонед. Кунҷ: ${fmt(((E[st.sel].a / DEG) % 360 + 360) % 360, 0)}°`;
      Object.entries(toggles).forEach(([id, t]) => t.set(E[id].on));
    };
    S.refreshSel();
  };
  S.record = () => {
    const m = st.meas; const names = { prism: 'Призма', slab: 'Шишаи ҳамвор', mirror: 'Оина', lens: 'Линза' };
    if (!m) return [names[st.preset], '—', '—', '—'];
    return [names[st.preset], fmt(m.a / DEG, 1), fmt(m.b / DEG, 1), fmt(Math.sin(m.a) / Math.sin(m.b), 3)];
  };
  let tAcc = 0;
  S.update = (dt) => {
    const res = trace(); drawRays(res);
    const e = E[st.sel];
    selRing.visible = e.on; selRing.position.x = e.x; selRing.position.z = e.z;
    if ((tAcc += dt) > 0.25 && S.refreshSel) { tAcc = 0; S.refreshSel(); }
    const m = st.meas;
    S.R(0, m ? fmt(m.a / DEG, 1) + '°' : '—'); S.R(1, m ? fmt(m.b / DEG, 1) + '°' : '—');
    S.R(2, m && m.mirror ? 'инъикос: α = β' : m && m.b > 1e-4 ? fmt(Math.sin(m.a) / Math.sin(m.b), 3) : '—'); S.R(3, String(st.nScreen));
  };
  return S;
})());
