// Саҳнаи 3D-и физика: мавҷи электромагнитии ҳамвор (поляризатсияи хаттӣ).
//  • E(x,t) = E₀·sin(kx − ωt) дар самти y, B(x,t) = B₀·sin(kx − ωt) дар самти z — ҳамфаза, E ⊥ B ⊥ c
//  • k = 2π/λ, суръати фазавӣ ω/k доимӣ (c); клик танҳо амплитударо меафзояд, суръатро не
//  • миқёси E ва B шартӣ аст (воқеан E = cB)
// Three.js ҳамчун THREE (глобалӣ). Ранг ва зарраҳо мисли саҳнаи химия.
"use strict";

(() => {
  const stage = document.getElementById("stage");
  const box = document.getElementById("phys3d");
  if (!stage || !box) return;
  const fail = () => stage.classList.add("no3d");
  if (typeof THREE === "undefined") return fail();
  try { if (!document.createElement("canvas").getContext("webgl")) return fail(); } catch { return fail(); }

  const isOn = () => document.body.dataset.subject === "phys";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const size = () => ({ w: box.clientWidth || stage.clientWidth || innerWidth, h: box.clientHeight || stage.clientHeight || Math.round(innerHeight * 0.6) });

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return fail(); }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  box.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 17);
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(5, 6, 8); scene.add(key);
  const aqua = new THREE.DirectionalLight(0x00f5d4, 0.6); aqua.position.set(-6, 2, 4); scene.add(aqua);

  const world = new THREE.Group();
  world.position.y = 0.3;
  scene.add(world);

  // Нишонаҳои матнӣ
  const textSprite = (text, { color = "#e6fffb", px = 64, h = 0.7 } = {}) => {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    g.font = `700 ${px}px Geist, Inter, Arial, sans-serif`;
    const w = Math.ceil(g.measureText(text).width) + 24;
    c.width = w; c.height = px + 24;
    g.font = `700 ${px}px Geist, Inter, Arial, sans-serif`;
    g.textBaseline = "middle"; g.textAlign = "center";
    g.shadowColor = "rgba(0,0,0,.8)"; g.shadowBlur = 8;
    g.fillStyle = color; g.fillText(text, w / 2, c.height / 2);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false }));
    sp.scale.set(h * (w / c.height), h, 1);
    sp.renderOrder = 10;
    return sp;
  };

  // ── Параметрҳои мавҷ ──
  const L = 6.4;              // нимдарозии тир
  const LAMBDA = 4.2;         // дарозии мавҷ (миқёси саҳна)
  const K = (2 * Math.PI) / LAMBDA;
  const OMEGA = 2.2;          // басомади даврӣ → суръати фазавӣ ω/k доимӣ
  const E0 = 1.9, B0 = 1.9;   // амплитудаҳо (миқёси шартӣ)
  const C_E = 0xff4d8d, C_B = 0x60a5fa, C_AX = 0x00f5d4;

  // Тири паҳншавӣ (x) бо тирча ва нишонаи c
  const axisMat = new THREE.MeshPhongMaterial({ color: C_AX, emissive: C_AX, emissiveIntensity: 0.4 });
  const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2 * L + 0.6, 12), axisMat);
  axis.rotation.z = Math.PI / 2;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 20), axisMat);
  head.rotation.z = -Math.PI / 2; head.position.x = L + 0.6;
  const labC = textSprite("c", { color: "#7ffbea", h: 0.75 }); labC.position.set(L + 1.25, 0.15, 0);
  world.add(axis, head, labC);

  // Ҳамвориҳои нимшаффофи E (xy) ва B (xz)
  const plane = (color, rotX) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * L, 2 * E0 + 0.8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.045, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.x = rotX; return m;
  };
  world.add(plane(C_E, 0), plane(C_B, Math.PI / 2));

  // Каҷхаттаҳо ва «тирчаҳои» майдон (хатҳо аз тир то каҷхатта)
  const NC = 220, NS = 46;
  const mkLine = (n, color, op) => {
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return { g, n, color, op };
  };
  const eCurve = mkLine(NC, C_E), bCurve = mkLine(NC, C_B);
  const eStem = mkLine(NS * 2, C_E), bStem = mkLine(NS * 2, C_B);
  world.add(
    new THREE.Line(eCurve.g, new THREE.LineBasicMaterial({ color: C_E, linewidth: 2 })),
    new THREE.Line(bCurve.g, new THREE.LineBasicMaterial({ color: C_B, linewidth: 2 })),
    new THREE.LineSegments(eStem.g, new THREE.LineBasicMaterial({ color: C_E, transparent: true, opacity: 0.55 })),
    new THREE.LineSegments(bStem.g, new THREE.LineBasicMaterial({ color: C_B, transparent: true, opacity: 0.55 })));

  // Тирчаҳои калони E ва B дар нуқтаи x = 0 (нишондиҳандаи ҳолати ҷорӣ)
  const arrowE = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 1, C_E, 0.4, 0.25);
  const arrowB = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 1, C_B, 0.4, 0.25);
  world.add(arrowE, arrowB);
  const labE = textSprite("E", { color: "#ff8fb5", h: 0.7 });
  const labB = textSprite("B", { color: "#9cc8ff", h: 0.7 });
  world.add(labE, labB);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), axisMat); world.add(dot);

  // Қавси λ (дарозии мавҷ) — дар болои ҳамвории E
  const yL = E0 + 0.75, x1 = -LAMBDA / 2 - 1.2, x2 = x1 + LAMBDA;
  const br = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(x1, yL - 0.25, 0), new THREE.Vector3(x1, yL, 0), new THREE.Vector3(x2, yL, 0), new THREE.Vector3(x2, yL - 0.25, 0)]),
    new THREE.LineBasicMaterial({ color: 0xffb703 }));
  const labL = textSprite("λ", { color: "#ffd166", h: 0.7 }); labL.position.set((x1 + x2) / 2, yL + 0.45, 0);
  world.add(br, labL);

  function layout(time, amp) {
    const ph = OMEGA * time;
    const f = (x) => Math.sin(K * x - ph);
    const ea = eCurve.g.attributes.position.array, ba = bCurve.g.attributes.position.array;
    for (let i = 0; i < NC; i++) {
      const x = -L + (2 * L * i) / (NC - 1), s = f(x) * amp;
      ea.set([x, E0 * s, 0], i * 3);
      ba.set([x, 0, B0 * s], i * 3);
    }
    const es = eStem.g.attributes.position.array, bs = bStem.g.attributes.position.array;
    for (let i = 0; i < NS; i++) {
      const x = -L + (2 * L * i) / (NS - 1), s = f(x) * amp;
      es.set([x, 0, 0, x, E0 * s, 0], i * 6);
      bs.set([x, 0, 0, x, 0, B0 * s], i * 6);
    }
    [eCurve, bCurve, eStem, bStem].forEach((l) => { l.g.attributes.position.needsUpdate = true; });
    // тирчаҳои калон дар x = 0
    const s0 = f(0) * amp;
    const set = (ar, dir, len) => {
      const n = Math.abs(len);
      ar.visible = n > 0.08;
      ar.setDirection(dir.clone().multiplyScalar(Math.sign(len) || 1));
      ar.setLength(Math.max(n, 0.09), Math.min(0.4, n * 0.5), 0.25);
    };
    set(arrowE, new THREE.Vector3(0, 1, 0), E0 * s0);
    set(arrowB, new THREE.Vector3(0, 0, 1), B0 * s0);
    // нишонаҳо дар назди қуллаи наздиктарин
    // қуллаҳо: kx − ωt = π/2 + 2πn → x = (π/2 + ωt)/k + nλ; наздиктарин ба x = 2,5
    const x0 = (Math.PI / 2 + ph) / K;
    const xp = x0 - LAMBDA * Math.round((x0 - 2.5) / LAMBDA);
    labE.position.set(xp, E0 * amp + 0.55, 0);
    labB.position.set(xp, -0.35, B0 * amp + 0.5);
  }
  layout(0, 1);

  // Зарраҳои замина (мисли саҳнаи химия)
  const N = 220, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  const palette = [0x00f5d4, 0x9d4edd, 0xff007f, 0x00e5ff, 0xffb703].map((h) => new THREE.Color(h));
  for (let i = 0; i < N; i++) {
    const r = 7 + Math.random() * 6, th = Math.random() * Math.PI * 2, p = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(p) * Math.cos(th), r * Math.cos(p) * 0.7, r * Math.sin(p) * Math.sin(th)], i * 3);
    const c = palette[i % palette.length]; col.set([c.r, c.g, c.b], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  dustGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.09, vertexColors: true, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(dust);

  // Мавҷи зарба
  const waves = [];
  function shockwave() {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.05, 96),
      new THREE.MeshBasicMaterial({ color: 0x00f5d4, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.quaternion.copy(camera.quaternion);
    scene.add(m); waves.push({ m, t: 0 });
  }

  // Интерактив: майл, кашидан бо инерсия, клик
  const target = { x: 0, y: 0 };
  let dragVel = 0, dragging = false, lastX = 0, downX = 0, downY = 0, spinY = 0;
  let impulse = 0, motiveIdx = -1, hideTimer = 0;
  box.addEventListener("pointerdown", (e) => { dragging = true; lastX = downX = e.clientX; downY = e.clientY; box.setPointerCapture?.(e.pointerId); });
  box.addEventListener("pointermove", (e) => {
    const r = box.getBoundingClientRect();
    target.x = ((e.clientY - r.top) / r.height - 0.5) * 0.5;
    target.y = ((e.clientX - r.left) / r.width - 0.5) * 0.8;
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
    const list = t("pMotives");
    if (!Array.isArray(list) || motiveIdx < 0) return;
    document.getElementById("motiveText").textContent = list[motiveIdx % list.length];
  }
  function motivate() {
    impulse = 1;
    shockwave();
    const list = t("pMotives");
    motiveIdx = (motiveIdx + 1) % (Array.isArray(list) ? list.length : 1);
    showMotive();
    const hitsEl = document.getElementById("hits");
    hitsEl.textContent = (Number(hitsEl.textContent) || 0) + 1;
    banner.hidden = false;
    banner.classList.remove("pop"); void banner.offsetWidth; banner.classList.add("pop");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { banner.hidden = true; }, 6000);
  }
  document.addEventListener("langchange", () => { if (isOn()) showMotive(); });

  function resize() {
    const { w, h } = size();
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 1.1 ? 24 : 17.5;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(box);
  resize();

  const clock = new THREE.Clock();
  const fpsEl = document.getElementById("fpsP");
  let frames = 0, fpsT = 0, visible = true, raf = 0, time = 0;
  const speedK = reduce ? 0.35 : 1;
  const BASE_X = 0.38, BASE_Y = -0.62;
  world.rotation.set(BASE_X, BASE_Y, 0);

  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    time += dt * speedK;                       // суръати мавҷ доимӣ
    impulse = Math.max(0, impulse - dt * 0.6);

    if (!dragging) { dragVel *= 0.94; spinY += dragVel; }
    spinY += Math.sin(time * 0.25) * dt * 0.05;
    world.rotation.x += (BASE_X + target.x - world.rotation.x) * 0.05;
    world.rotation.y += (BASE_Y + spinY + target.y - world.rotation.y) * 0.08;

    layout(time, 1 + impulse * 0.45);         // клик → амплитуда (энергия) меафзояд
    axisMat.emissiveIntensity = 0.4 + impulse * 0.8;

    dust.rotation.y -= dt * 0.03 * speedK * (1 + impulse * 4);
    dust.rotation.x = Math.sin(time * 0.1) * 0.1;

    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i]; w.t += dt;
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
  run();
})();
