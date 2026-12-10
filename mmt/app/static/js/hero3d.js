// Саҳнаи 3D-и саҳифаи асосӣ: молекулаи метан CH₄ бо геометрияи дуруст.
//  • атоми C дар марказ, 4 атоми H дар қуллаҳои тетраэдр; кунҷи H–C–H = arccos(−1/3) ≈ 109,5°
//  • 4 орбитали гибридии sp³ (чашмакҳо дар тӯли пайвандҳо), тетраэдри H…H (хатҳои борик)
//  • ларзиши валентии симметрӣ (пайвандҳо каме дароз/кӯтоҳ мешаванд)
// Three.js ҳамчун объекти глобалии THREE. Клик → мавҷи зарба + ибораи ангезабахш.
"use strict";

(() => {
  const stage = document.getElementById("stage");
  const box = document.getElementById("hero3d");
  if (!stage || !box) return;

  const fail = () => stage.classList.add("no3d");
  if (typeof THREE === "undefined") return fail();
  try { if (!document.createElement("canvas").getContext("webgl")) return fail(); } catch { return fail(); }

  const isOn = () => document.body.dataset.subject !== "phys"; // модел танҳо барои химия
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const size = () => ({ w: box.clientWidth || window.innerWidth, h: box.clientHeight || Math.round(window.innerHeight * 0.6) });

  // ── Рендерер, саҳна, камера ──
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return fail(); }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  box.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 14);

  // ── Равшанӣ ──
  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  const keyLight = new THREE.DirectionalLight(0xffffff, 0.9); keyLight.position.set(5, 6, 8); scene.add(keyLight);
  const aquaLight = new THREE.DirectionalLight(0x00f5d4, 0.6); aquaLight.position.set(-6, 2, 4); scene.add(aquaLight);
  const backLight = new THREE.DirectionalLight(0x9d4edd, 0.7); backLight.position.set(-4, -5, -6); scene.add(backLight);

  const world = new THREE.Group();
  world.position.y = 0.35; // каме боло: панели поёнро намепӯшонад
  scene.add(world);

  // Текстураи дурахш (градиенти радиалӣ)
  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,.9)"); r.addColorStop(.35, "rgba(255,255,255,.25)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const glowSprite = (color, s) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    sp.scale.set(s, s, 1);
    return sp;
  };
  // Нишонаи матнӣ (C, H, 109,5°) — sprite бо canvas
  const textSprite = (text, { color = "#e6fffb", px = 64, h = 0.7 } = {}) => {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    g.font = `700 ${px}px Geist, Inter, Arial, sans-serif`;
    const w = Math.ceil(g.measureText(text).width) + 24;
    c.width = w; c.height = px + 24;
    g.font = `700 ${px}px Geist, Inter, Arial, sans-serif`;
    g.textBaseline = "middle"; g.textAlign = "center";
    g.shadowColor = "rgba(0,0,0,.8)"; g.shadowBlur = 8;
    g.fillStyle = color; g.fillText(text, w / 2, c.height / 2);
    const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
    sp.scale.set(h * (w / c.height), h, 1);
    sp.renderOrder = 10;
    return sp;
  };

  // ── Геометрия: самтҳои тетраэдрӣ ──
  const DIRS = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((v) => new THREE.Vector3(...v).normalize());
  const BOND = 2.8;          // дарозии C–H дар саҳна (миқёси шартӣ; воқеан 0,109 нм)
  const R_C = 0.78, R_H = 0.5; // радиусҳо мутаносиби радиусҳои ковалентӣ (C 77 pm, H 37 pm → H каме калонтар барои намоиш)

  // Атоми C (ранги CPK — хокистарии торик) ва дурахши нарм
  const carbon = new THREE.Mesh(
    new THREE.SphereGeometry(R_C, 48, 32),
    new THREE.MeshPhongMaterial({ color: 0x3f4654, emissive: 0x0b1f22, shininess: 120, specular: 0x9ffcf0 }));
  const coreGlow = glowSprite(0x00f5d4, 4.2);
  world.add(coreGlow, carbon);
  const labelC = textSprite("C", { h: 0.62 });
  labelC.position.set(0, R_C + 0.55, 0);
  world.add(labelC);

  // 4 атоми H, пайвандҳо, орбиталҳои sp³ ва нишонаҳо
  const hMat = new THREE.MeshPhongMaterial({ color: 0xf1f5f9, emissive: 0x1a2a2e, shininess: 90, specular: 0xffffff });
  const bondMat = new THREE.MeshPhongMaterial({ color: 0xcbd5e1, emissive: 0x0f2a2a, shininess: 60 });
  const lobeMat = new THREE.MeshPhongMaterial({
    color: 0x00f5d4, emissive: 0x00f5d4, emissiveIntensity: 0.35, transparent: true, opacity: 0.2,
    depthWrite: false, shininess: 30 });
  const Y = new THREE.Vector3(0, 1, 0);

  const arms = DIRS.map((dir) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(R_H, 32, 24), hMat);
    const bond = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1, 16), bondMat);
    bond.quaternion.setFromUnitVectors(Y, dir);
    // Орбитали sp³: чашмаки калон дар самти пайванд
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), lobeMat);
    lobe.quaternion.setFromUnitVectors(Y, dir);
    const label = textSprite("H", { h: 0.5 });
    world.add(bond, lobe, h, label);
    return { dir, h, bond, lobe, label };
  });

  // Тетраэдри H…H (6 қирра) — шакли молекула
  const edgeGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(6 * 2 * 3), 3));
  const edges = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: 0x00f5d4, transparent: true, opacity: 0.28 }));
  world.add(edges);
  const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];

  // Камони кунҷи H–C–H = 109,5° байни пайвандҳои 0 ва 1
  const ARC_R = 1.35, ARC_N = 32;
  const arcPts = [];
  const angle = DIRS[0].angleTo(DIRS[1]); // ≈ 1,9106 рад = 109,47°
  const axis = new THREE.Vector3().crossVectors(DIRS[0], DIRS[1]).normalize();
  for (let i = 0; i <= ARC_N; i++) {
    arcPts.push(DIRS[0].clone().applyAxisAngle(axis, (angle * i) / ARC_N).multiplyScalar(ARC_R));
  }
  const arc = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts),
    new THREE.LineBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.95 }));
  world.add(arc);
  const angleLabel = textSprite("109,5°", { color: "#ffd166", h: 0.5 });
  angleLabel.position.copy(DIRS[0].clone().add(DIRS[1]).normalize().multiplyScalar(ARC_R + 0.75));
  world.add(angleLabel);

  // Ҳолати пайвандҳо дар ҳар кадр (ларзиши валентии симметрӣ)
  function layout(stretch) {
    const L = BOND * stretch;
    const pos = arms.map((a) => a.dir.clone().multiplyScalar(L));
    arms.forEach((a, i) => {
      a.h.position.copy(pos[i]);
      a.label.position.copy(a.dir).multiplyScalar(L + R_H + 0.45);
      // пайванд: аз сатҳи C то сатҳи H
      const from = R_C * 0.6, to = L - R_H * 0.6;
      a.bond.position.copy(a.dir).multiplyScalar((from + to) / 2);
      a.bond.scale.set(1, to - from, 1);
      // орбитал: аз маркази C ба самти H
      a.lobe.position.copy(a.dir).multiplyScalar(L * 0.42);
      a.lobe.scale.set(0.62, L * 0.5, 0.62);
    });
    const arr = edgeGeo.attributes.position.array;
    PAIRS.forEach(([p, q], k) => {
      arr.set([pos[p].x, pos[p].y, pos[p].z, pos[q].x, pos[q].y, pos[q].z], k * 6);
    });
    edgeGeo.attributes.position.needsUpdate = true;
  }
  layout(1);

  // Зарраҳои ороишии замина (220 нуқта)
  const N = 220, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  const palette = [0x00f5d4, 0x9d4edd, 0xff007f, 0x00e5ff, 0xffb703].map((h) => new THREE.Color(h));
  for (let i = 0; i < N; i++) {
    const r = 6.5 + Math.random() * 6, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.7, r * Math.sin(ph) * Math.sin(th)], i * 3);
    const c = palette[i % palette.length]; col.set([c.r, c.g, c.b], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  dustGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    size: 0.09, vertexColors: true, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(dust);

  // ── Мавҷҳои зарба (shockwave) ──
  const waves = [];
  function shockwave() {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.05, 96),
      new THREE.MeshBasicMaterial({ color: 0x00f5d4, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.quaternion.copy(camera.quaternion);
    scene.add(m);
    waves.push({ m, t: 0 });
  }

  // ── Интерактивӣ: майл ба самти курсор, кашидан бо инерсия, клик ──
  const target = { x: 0, y: 0 };
  let dragVel = 0, dragging = false, lastX = 0, downX = 0, downY = 0, spinY = 0;
  let impulse = 0, hits = 0, motiveIdx = -1, hideTimer = 0;

  function pointerTilt(e) {
    const r = box.getBoundingClientRect();
    target.x = ((e.clientY - r.top) / r.height - 0.5) * 0.6;
    target.y = ((e.clientX - r.left) / r.width - 0.5) * 0.9;
  }
  box.addEventListener("pointerdown", (e) => {
    dragging = true; lastX = downX = e.clientX; downY = e.clientY;
    box.setPointerCapture?.(e.pointerId);
  });
  box.addEventListener("pointermove", (e) => {
    pointerTilt(e);
    if (dragging) { dragVel = (e.clientX - lastX) * 0.004; spinY += dragVel; lastX = e.clientX; }
  });
  box.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) < 8) motivate();
  });
  box.addEventListener("pointercancel", () => { dragging = false; });
  box.addEventListener("pointerleave", () => { target.x = target.y = 0; });

  const banner = document.getElementById("motive");
  function showMotive() {
    const list = t("motives");
    if (!Array.isArray(list) || motiveIdx < 0) return;
    document.getElementById("motiveText").textContent = list[motiveIdx % list.length];
  }
  function motivate() {
    impulse = 1;
    hits = (Number(document.getElementById("hits").textContent) || 0) + 1;
    shockwave();
    const list = t("motives");
    motiveIdx = (motiveIdx + 1) % (Array.isArray(list) ? list.length : 1);
    showMotive();
    document.getElementById("hits").textContent = hits;
    banner.hidden = false;
    banner.classList.remove("pop"); void banner.offsetWidth; banner.classList.add("pop");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { banner.hidden = true; }, 6000);
  }
  document.addEventListener("langchange", () => { if (isOn()) showMotive(); });

  // ── Андоза ──
  function resize() {
    const { w, h } = size();
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 1.1 ? 20 : 16.5;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(box);
  resize();

  // ── Даври аниматсия ──
  const clock = new THREE.Clock();
  const fpsEl = document.getElementById("fps");
  let frames = 0, fpsT = 0, visible = true, raf = 0;
  const speedK = reduce ? 0.35 : 1;
  world.rotation.set(0.35, 0.6, 0);

  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;
    impulse = Math.max(0, impulse - dt * 0.6);
    const boost = 1 + impulse * 4;

    if (!dragging) { dragVel *= 0.94; spinY += dragVel; }
    spinY += dt * 0.18 * speedK * boost;
    world.rotation.x += (0.35 + target.x - world.rotation.x) * 0.05;
    world.rotation.y += (0.6 + spinY + target.y - world.rotation.y) * 0.08;

    // ларзиши валентӣ: ±2% (ҳангоми клик то ±8%)
    const amp = (0.02 + impulse * 0.06) * speedK;
    layout(1 + Math.sin(time * 5 * (1 + impulse)) * amp);

    lobeMat.opacity = 0.18 + impulse * 0.25 + Math.sin(time * 2) * 0.03;
    lobeMat.emissiveIntensity = 0.35 + impulse * 0.8;
    coreGlow.scale.setScalar(4.2 * (1 + impulse * 0.7 + Math.sin(time * 2) * 0.04));

    dust.rotation.y -= dt * 0.03 * speedK * boost;
    dust.rotation.x = Math.sin(time * 0.1) * 0.1;

    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i];
      w.t += dt;
      const k = w.t / 1.4;
      w.m.scale.setScalar(1 + k * 9);
      w.m.material.opacity = Math.max(0, 0.9 * (1 - k));
      if (k >= 1) { scene.remove(w.m); w.m.geometry.dispose(); w.m.material.dispose(); waves.splice(i, 1); }
    }

    renderer.render(scene, camera);

    frames++; fpsT += dt;
    if (fpsT >= 0.5) { fpsEl.textContent = Math.round(frames / fpsT); frames = 0; fpsT = 0; }
  }

  const run = () => { if (!raf && visible && isOn() && !document.hidden) { clock.getDelta(); frame(); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? run() : stop(); }).observe(stage);
  }
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : run()));
  document.addEventListener("subjectchange", () => { if (isOn()) { resize(); run(); } else stop(); });
  stage.classList.add("ready");
  run();
})();
