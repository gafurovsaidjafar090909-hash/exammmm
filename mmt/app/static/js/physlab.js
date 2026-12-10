// Лабораторияи 3D-и физика. Ҳар таҷриба бузургиҳоро аз формулаҳои воқеӣ ҳисоб мекунад:
//  • uniform    — ҳаракати мунтазами ростхатта: x = x₀ + vₓt, вохӯрии ду мошин, графики x(t)
//  • pendulum   — пандули математикӣ: θ'' = −(g/L)·sin θ (интегратсияи ададӣ), T = 2π√(L/g)
//  • projectile — ҷисми бо кунҷ партофташуда: x = v₀cosα·t, y = v₀sinα·t − gt²/2
// Three.js ҳамчун THREE (глобалӣ). Матнҳо ТҶ/РУ. Ададҳо бо вергул (3,14).
"use strict";

Object.assign(I18N.tj, {
  plKick: "Лабораторияи 3D · Физика", plExpList: "Таҷрибаҳо", plParams: "Бузургиҳо", plAbout: "Шарҳ", plFull: "Пурра экран", plReset: "Аз нав", plPlay: "Оғоз", plPause: "Таваққуф", plLaunch: "Партоб",
  plBackDay: "Ба қисми {n}", plNo3d: "Браузер WebGL-ро дастгирӣ намекунад — модели 3D намоиш дода намешавад.",
  docLab: "Лабораторияи 3D · Физика · ММТ",
  // ҳаракати мунтазам
  exU: "Ҳаракати мунтазам", exUT: "Ҳаракати мунтазами ростхатта ва вохӯрии ду ҷисм",
  exUD: "Ду мошин дар як роҳ мунтазам ҳаракат мекунанд. Суръат ва координатаи ибтидоиро иваз кунед: мошинҳо вомехӯранд, агар x₁ = x₂ шавад.",
  v1: "Суръати мошини 1, v₁", x01: "Координатаи ибтидоии 1, x₀₁", v2: "Суръати мошини 2, v₂", x02: "Координатаи ибтидоии 2, x₀₂",
  meet: "Вохӯрӣ", noMeet: "вохӯрӣ нест", graphX: "Графики x(t): мошини 1 — сабз, мошини 2 — гулобӣ",
  // пандул
  exP: "Пандули математикӣ", exPT: "Пандули математикӣ: давр аз дарозии ришта вобаста аст",
  exPD: "Даври ларзиш T = 2π√(L/g) танҳо аз дарозии ришта ва шитоби афтиши озод вобаста аст ва ба масса вобаста нест (барои кунҷҳои хурд, то ≈ 10°).",
  L: "Дарозии ришта, L", th0: "Кунҷи ибтидоӣ, θ₀", g: "Шитоби афтиши озод, g",
  gEarth: "Замин", gMoon: "Моҳ", gMars: "Миррих",
  Tf: "T (формула)", Tm: "T (ченкунӣ)", angle: "Кунҷ θ", count: "Ларзишҳо",
  // партофтан
  exB: "Партофтан бо кунҷ", exBT: "Ҳаракати ҷисми бо кунҷ ба уфуқ партофташуда",
  exBD: "Ба уфуқ ҷисм мунтазам ҳаракат мекунад (vₓ = const), ба амудӣ — баробартағйирёбанда бо шитоби g. Масофаи калонтарин ҳангоми α = 45° аст.",
  v0: "Суръати ибтидоӣ, v₀", alpha: "Кунҷи партоб, α",
  range: "Масофаи парвоз L", hmax: "Баландии калонтарин H", tfl: "Вақти парвоз", vx: "vₓ", vy: "vᵧ",
  unitS: "с", unitM: "м", unitMs: "м/с", unitG: "м/с²",
});
Object.assign(I18N.ru, {
  plKick: "3D-лаборатория · Физика", plExpList: "Опыты", plParams: "Величины", plAbout: "Пояснение", plFull: "Полный экран", plReset: "Сначала", plPlay: "Старт", plPause: "Пауза", plLaunch: "Бросок",
  plBackDay: "К части {n}", plNo3d: "Браузер не поддерживает WebGL — 3D-модель не отображается.",
  docLab: "3D-лаборатория · Физика · НЦТ",
  exU: "Равномерное движение", exUT: "Равномерное прямолинейное движение и встреча двух тел",
  exUD: "Две машины равномерно движутся по одной дороге. Меняйте скорости и начальные координаты: машины встречаются, когда x₁ = x₂.",
  v1: "Скорость машины 1, v₁", x01: "Начальная координата 1, x₀₁", v2: "Скорость машины 2, v₂", x02: "Начальная координата 2, x₀₂",
  meet: "Встреча", noMeet: "встречи нет", graphX: "График x(t): машина 1 — зелёная, машина 2 — розовая",
  exP: "Математический маятник", exPT: "Математический маятник: период зависит от длины нити",
  exPD: "Период колебаний T = 2π√(L/g) зависит только от длины нити и ускорения свободного падения и не зависит от массы (для малых углов, до ≈ 10°).",
  L: "Длина нити, L", th0: "Начальный угол, θ₀", g: "Ускорение свободного падения, g",
  gEarth: "Земля", gMoon: "Луна", gMars: "Марс",
  Tf: "T (формула)", Tm: "T (измерение)", angle: "Угол θ", count: "Колебания",
  exB: "Бросок под углом", exBT: "Движение тела, брошенного под углом к горизонту",
  exBD: "По горизонтали тело движется равномерно (vₓ = const), по вертикали — равноускоренно с ускорением g. Наибольшая дальность — при α = 45°.",
  v0: "Начальная скорость, v₀", alpha: "Угол броска, α",
  range: "Дальность полёта L", hmax: "Наибольшая высота H", tfl: "Время полёта", vx: "vₓ", vy: "vᵧ",
  unitS: "с", unitM: "м", unitMs: "м/с", unitG: "м/с²",
});

(() => {
  const $ = (id) => document.getElementById(id);
  const fmt = (n, d = 2) => (Math.abs(n) < 1e-9 ? 0 : n).toFixed(d).replace(".", ",").replace("-", "−");
  const params = new URLSearchParams(location.search);
  const DAY = Number(params.get("day")) || 0;
  const C1 = 0x10b981, C2 = 0xec4899, CA = 0x00f5d4, CY = 0xffb703;

  // ── Саҳна ──
  const stage = $("plStage"), box = $("plCanvas");
  let renderer = null;
  try {
    if (typeof THREE !== "undefined" && document.createElement("canvas").getContext("webgl")) {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    }
  } catch { renderer = null; }
  if (!renderer) stage.classList.add("no3d");

  const scene = renderer ? new THREE.Scene() : null;
  const camera = renderer ? new THREE.PerspectiveCamera(40, 1, 0.1, 200) : null;
  if (renderer) {
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setClearColor(0x3d4148, 1);
    box.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x6b5a48, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(6, 10, 8); scene.add(key);
    const aqua = new THREE.DirectionalLight(CA, 0.4); aqua.position.set(-8, 4, 6); scene.add(aqua);
  }

  const textSprite = (text, { color = "#e6fffb", px = 56, h = 0.6 } = {}) => {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    g.font = `700 ${px}px Geist, Inter, Arial, sans-serif`;
    const w = Math.ceil(g.measureText(text).width) + 20;
    c.width = w; c.height = px + 20;
    g.font = `700 ${px}px Geist, Inter, Arial, sans-serif`;
    g.textBaseline = "middle"; g.textAlign = "center"; g.fillStyle = color;
    g.fillText(text, w / 2, c.height / 2);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    sp.scale.set(h * (w / c.height), h, 1);
    return sp;
  };
  const mat = (color, o = {}) => new THREE.MeshPhongMaterial({ color, shininess: 70, ...o });
  const line = (pts, color, opacity = 1) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }));
  const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);

  // ── Хонаи лаборатория (умумӣ): фарши чӯбӣ, девори хокистарӣ ва рахи сурхи нурдор ──
  function woodTexture() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 512;
    const g = c.getContext("2d");
    const tones = ["#c9a27c", "#d8b48e", "#bf9670", "#e0bf9a", "#cfa47e", "#b98d68"];
    for (let r = 0; r < 8; r++) {
      let x = -(r % 2) * 90;
      while (x < 512) {
        const w = 150 + ((r * 37 + x) % 90);
        g.fillStyle = tones[(r * 3 + Math.abs(x)) % tones.length];
        g.fillRect(x, r * 64, w, 64);
        g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(x, r * 64, 2, 64); g.fillRect(x, r * 64 + 62, w, 2);
        x += w;
      }
    }
    const tx = new THREE.CanvasTexture(c);
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(5, 4);
    return tx;
  }
  function buildRoom(group, floorY) {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 46), new THREE.MeshLambertMaterial({ map: woodTexture(), color: 0x8f8577 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, floorY, -6); group.add(floor);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(70, 30), new THREE.MeshLambertMaterial({ color: 0x3d4148 }));
    wall.position.set(0, floorY + 15, -18); group.add(wall);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(70, 1.4),
      new THREE.MeshBasicMaterial({ color: 0xe0574a, transparent: true, opacity: 0.55 }));
    glow.position.set(0, floorY + 0.7, -17.95); group.add(glow);
    const base = new THREE.Mesh(new THREE.BoxGeometry(70, 0.5, 0.3), new THREE.MeshLambertMaterial({ color: 0x1f2226 }));
    base.position.set(0, floorY + 0.25, -17.8); group.add(base);
    // тахтаи синф дар девор
    const board = new THREE.Mesh(new THREE.BoxGeometry(12, 5, 0.2), new THREE.MeshLambertMaterial({ color: 0x0f2a24 }));
    board.position.set(0, floorY + 10, -17.8); group.add(board);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(12.5, 5.5, 0.1), new THREE.MeshLambertMaterial({ color: 0x111111 }));
    frame.position.set(0, floorY + 10, -17.9); group.add(frame);
  }

  // ── Таҷрибаҳо ──
  // Ҳар таҷриба: controls (слайдерҳо/интихоб), build(group), reset(), step(dt), reads(), formula()
  const EXPS = {};

  // 1) Ҳаракати мунтазами ростхатта
  EXPS.uniform = (() => {
    const S = 0.5;            // 1 м = 0,5 воҳиди саҳна; роҳ аз −20 то 20 м
    const XMAX = 20, TMAX = 10;
    const st = { t: 0, trace: [] };
    let car1, car2, g = null;
    const P = { v1: 3, x01: -15, v2: -2, x02: 15 };
    const carMesh = (color) => {
      const car = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 0.8), mat(color));
      body.position.y = 0.45;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 0.7), mat(color, { opacity: 0.85, transparent: true }));
      cab.position.set(-0.1, 0.85, 0);
      car.add(body, cab);
      for (const [x, z] of [[-0.45, 0.42], [0.45, 0.42], [-0.45, -0.42], [0.45, -0.42]]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 18), mat(0x111827));
        w.rotation.x = Math.PI / 2; w.position.set(x, 0.2, z); car.add(w);
      }
      return car;
    };
    const meeting = () => {
      const dv = P.v1 - P.v2;
      if (Math.abs(dv) < 1e-9) return null;
      const tm = (P.x02 - P.x01) / dv;
      const xm = P.x01 + P.v1 * tm;
      return tm >= 0 && tm <= TMAX && Math.abs(xm) <= XMAX ? { t: tm, x: xm } : null;
    };
    let marker = null;
    return {
      key: "uniform", nameKey: "exU", titleKey: "exUT", descKey: "exUD", graph: true,
      formula: () => "x = x₀ + vₓ·t   ·   x₁ = x₂ → t = (x₀₂ − x₀₁) / (v₁ − v₂)",
      controls: [
        { k: "v1", min: -5, max: 5, step: 0.5, unit: "unitMs" },
        { k: "x01", min: -20, max: 20, step: 1, unit: "unitM" },
        { k: "v2", min: -5, max: 5, step: 0.5, unit: "unitMs" },
        { k: "x02", min: -20, max: 20, step: 1, unit: "unitM" },
      ],
      P,
      cam: { pos: [0, 6, 15], look: [0, 0.6, 0] }, floorY: -0.12,
      build(group) {
        g = group;
        const road = new THREE.Mesh(new THREE.BoxGeometry(2 * XMAX * S + 1, 0.1, 4.6), mat(0x1f2937));
        road.position.y = -0.05; group.add(road);
        group.add(line([V(-XMAX * S, 0.02, 0), V(XMAX * S, 0.02, 0)], 0x94a3b8, 0.6));
        for (let x = -XMAX; x <= XMAX; x += 5) {
          group.add(line([V(x * S, 0.02, 1.3), V(x * S, 0.02, 0.9)], 0xe2e8f0));
          const lb = textSprite(fmt(x, 0), { h: 0.5, color: "#f1f5f9" }); lb.position.set(x * S, 0.3, 1.75); group.add(lb);
        }
        const ax = textSprite("x, м", { h: 0.5, color: "#7ffbea" }); ax.position.set(XMAX * S - 0.2, 0.9, 1.75); group.add(ax);
        car1 = carMesh(C1); car1.position.z = -0.6; group.add(car1);
        car2 = carMesh(C2); car2.position.z = 0.6; group.add(car2);
        marker = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), mat(CY, { emissive: CY, emissiveIntensity: 0.6 }));
        marker.position.y = 1.1; group.add(marker);
        this.place();
      },
      place() {
        if (!car1) return;
        const x1 = P.x01 + P.v1 * st.t, x2 = P.x02 + P.v2 * st.t;
        car1.position.x = x1 * S; car1.rotation.y = P.v1 < 0 ? Math.PI : 0;
        car2.position.x = x2 * S; car2.rotation.y = P.v2 < 0 ? Math.PI : 0;
        const m = meeting();
        marker.visible = !!m;
        if (m) marker.position.x = m.x * S;
      },
      reset() { st.t = 0; st.trace = []; this.place(); },
      step(dt) {
        st.t = Math.min(st.t + dt, TMAX);
        const x1 = P.x01 + P.v1 * st.t, x2 = P.x02 + P.v2 * st.t;
        st.trace.push([st.t, x1, x2]);
        this.place();
        return st.t >= TMAX || Math.abs(x1) > XMAX + 1 && Math.abs(x2) > XMAX + 1; // true → таваққуф
      },
      reads() {
        const x1 = P.x01 + P.v1 * st.t, x2 = P.x02 + P.v2 * st.t, m = meeting();
        return [
          ["t", `${fmt(st.t, 1)} ${t("unitS")}`],
          ["x₁", `${fmt(x1, 1)} ${t("unitM")}`],
          ["x₂", `${fmt(x2, 1)} ${t("unitM")}`],
          [t("meet"), m ? `t = ${fmt(m.t, 2)} ${t("unitS")}, x = ${fmt(m.x, 1)} ${t("unitM")}` : t("noMeet")],
        ];
      },
      drawGraph(cv) {
        const c = cv.getContext("2d"), W = cv.width, H = cv.height, pad = 36;
        const css = getComputedStyle(document.body);
        const ink = css.getPropertyValue("--hx-ink").trim() || "#0a0a0a";
        const mute = css.getPropertyValue("--hx-line2").trim() || "#d4d4d8";
        c.clearRect(0, 0, W, H);
        const X = (tt) => pad + (tt / TMAX) * (W - pad * 1.5);
        const Y = (x) => H / 2 - (x / XMAX) * (H / 2 - 18);
        c.strokeStyle = mute; c.lineWidth = 1; c.font = "12px Geist Mono, monospace"; c.fillStyle = ink;
        for (let tt = 0; tt <= TMAX; tt += 2) { c.beginPath(); c.moveTo(X(tt), 10); c.lineTo(X(tt), H - 10); c.stroke(); c.fillText(String(tt), X(tt) - 4, H - 0); }
        for (let x = -20; x <= 20; x += 10) { c.beginPath(); c.moveTo(pad, Y(x)); c.lineTo(W - 8, Y(x)); c.stroke(); c.fillText(fmt(x, 0), 2, Y(x) + 4); }
        c.fillText("t, с", W - 34, H / 2 - 6); c.fillText("x, м", pad + 4, 14);
        // хатҳои пурраи назариявӣ (нимшаффоф) ва роҳи тайшуда (ғафс)
        const full = (x0, v, col) => {
          c.strokeStyle = col; c.globalAlpha = 0.25; c.lineWidth = 2; c.beginPath();
          c.moveTo(X(0), Y(x0)); c.lineTo(X(TMAX), Y(x0 + v * TMAX)); c.stroke(); c.globalAlpha = 1;
        };
        c.save(); c.beginPath(); c.rect(pad, 8, W - pad, H - 16); c.clip();
        full(P.x01, P.v1, "#10b981"); full(P.x02, P.v2, "#ec4899");
        const tr = (i, col) => {
          c.strokeStyle = col; c.lineWidth = 3.5; c.beginPath();
          c.moveTo(X(0), Y(i === 1 ? P.x01 : P.x02));
          st.trace.forEach((p) => c.lineTo(X(p[0]), Y(p[i])));
          c.stroke();
        };
        tr(1, "#10b981"); tr(2, "#ec4899");
        const m = meeting();
        if (m) { c.fillStyle = "#ffb703"; c.beginPath(); c.arc(X(m.t), Y(m.x), 6, 0, 7); c.fill(); }
        c.restore();
      },
    };
  })();

  // 2) Пандули математикӣ
  EXPS.pendulum = (() => {
    const S = 3.2; // 1 м = 3,2 воҳид
    const P = { L: 1, th0: 10, g: 9.8 };
    const st = { th: 0, w: 0, t: 0, lastCross: null, periods: [], prevTh: 0, n: 0 };
    const pivotY = 3.6; let rod, bob, arc;
    return {
      key: "pendulum", nameKey: "exP", titleKey: "exPT", descKey: "exPD",
      formula: () => "T = 2π·√(L / g)   ·   ν = 1 / T",
      controls: [
        { k: "L", min: 0.2, max: 2, step: 0.1, unit: "unitM" },
        { k: "th0", min: 2, max: 40, step: 1, unit: "deg" },
        { k: "g", choice: [["gEarth", 9.8], ["gMars", 3.7], ["gMoon", 1.62]], unit: "unitG" },
      ],
      P,
      cam: { pos: [0, 0.6, 11.5], look: [0, -0.1, 0] }, floorY: -4.6,
      build(group) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(3, 0.18, 0.5), mat(0x475569));
        beam.position.y = pivotY + 0.09; group.add(beam);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, pivotY + 4.6, 16), mat(0x94a3b8));
        post.position.set(-1.5, (pivotY - 4.6) / 2 + 0.09, 0); group.add(post);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 1.2), mat(0x334155));
        foot.position.set(-1.5, -4.52, 0); group.add(foot);
        rod = line([V(0, pivotY), V(0, pivotY - 1)], 0xe2e8f0);
        group.add(rod);
        bob = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 20), mat(C1, { emissive: 0x053b2b }));
        group.add(bob);
        const dash = new THREE.LineDashedMaterial({ color: 0x94a3b8, dashSize: 0.15, gapSize: 0.12 });
        const vert = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, pivotY), V(0, pivotY - 2 * S - 0.6)]), dash);
        vert.computeLineDistances(); group.add(vert);
        arc = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: CY }));
        group.add(arc);
        this.reset();
      },
      reset() {
        Object.assign(st, { th: P.th0 * Math.PI / 180, w: 0, t: 0, lastCross: null, periods: [], prevTh: P.th0 * Math.PI / 180, n: 0 });
        // камони амплитуда
        if (arc) {
          const R = P.L * S, a = P.th0 * Math.PI / 180, pts = [];
          for (let i = 0; i <= 40; i++) { const q = -a + (2 * a * i) / 40; pts.push(V(R * Math.sin(q), pivotY - R * Math.cos(q), -0.01)); }
          arc.geometry.dispose(); arc.geometry = new THREE.BufferGeometry().setFromPoints(pts);
        }
        this.place();
      },
      place() {
        if (!bob) return;
        const R = P.L * S, x = R * Math.sin(st.th), y = pivotY - R * Math.cos(st.th);
        bob.position.set(x, y, 0);
        rod.geometry.setFromPoints([V(0, pivotY), V(x, y)]);
      },
      step(dt) {
        // RK4 бо 8 зинаи хурд: θ'' = −(g/L) sin θ
        const n = 8, h = dt / n, k = P.g / P.L;
        for (let i = 0; i < n; i++) {
          const f = (th, w) => [w, -k * Math.sin(th)];
          const [a1, b1] = f(st.th, st.w);
          const [a2, b2] = f(st.th + a1 * h / 2, st.w + b1 * h / 2);
          const [a3, b3] = f(st.th + a2 * h / 2, st.w + b2 * h / 2);
          const [a4, b4] = f(st.th + a3 * h, st.w + b3 * h);
          const prev = st.th;
          st.th += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
          st.w += (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
          st.t += h;
          // гузариш аз 0 аз чап ба рост → як давр
          if (prev < 0 && st.th >= 0) {
            const tc = st.t - h * (st.th / (st.th - prev));
            if (st.lastCross != null) { st.periods.push(tc - st.lastCross); st.n += 1; }
            st.lastCross = tc;
          }
        }
        this.place();
        return false;
      },
      reads() {
        const Tf = 2 * Math.PI * Math.sqrt(P.L / P.g);
        const Tm = st.periods.length ? st.periods[st.periods.length - 1] : null;
        return [
          ["t", `${fmt(st.t, 1)} ${t("unitS")}`],
          [t("Tf"), `${fmt(Tf, 2)} ${t("unitS")}`],
          [t("Tm"), Tm ? `${fmt(Tm, 2)} ${t("unitS")}` : "…"],
          [t("angle"), `${fmt(st.th * 180 / Math.PI, 1)}°`],
          [t("count"), String(st.n)],
        ];
      },
    };
  })();

  // 3) Партофтан бо кунҷ ба уфуқ
  EXPS.projectile = (() => {
    const S = 0.18; // 1 м = 0,18 воҳид
    const P = { v0: 20, alpha: 45, g: 9.8 };
    const st = { t: 0, done: false, pts: [] };
    const O = V(-8.3, -1.4);
    let ball, trail, ghost, arrowX, arrowY, arrowV, landMark;
    const calc = () => {
      const a = P.alpha * Math.PI / 180;
      const vx = P.v0 * Math.cos(a), vy0 = P.v0 * Math.sin(a);
      const T = 2 * vy0 / P.g;
      return { a, vx, vy0, T, L: vx * T, H: vy0 * vy0 / (2 * P.g) };
    };
    return {
      key: "projectile", nameKey: "exB", titleKey: "exBT", descKey: "exBD", launch: true,
      formula: () => "L = v₀²·sin 2α / g   ·   H = v₀²·sin²α / (2g)   ·   t = 2v₀·sin α / g",
      controls: [
        { k: "v0", min: 5, max: 30, step: 1, unit: "unitMs" },
        { k: "alpha", min: 10, max: 80, step: 5, unit: "deg" },
        { k: "g", choice: [["gEarth", 9.8], ["gMars", 3.7], ["gMoon", 1.62]], unit: "unitG" },
      ],
      P,
      cam: { pos: [0, 1.6, 14], look: [0, 0.6, 0] }, floorY: -1.52,
      build(group) {
        const ground = new THREE.Mesh(new THREE.BoxGeometry(22, 0.12, 4), mat(0x1f2937));
        ground.position.set(0, O.y - 0.06, 0); group.add(ground);
        for (let x = 0; x <= 90; x += 10) {
          group.add(line([V(O.x + x * S, O.y + 0.01, 1.5), V(O.x + x * S, O.y + 0.01, 1.1)], 0xe2e8f0));
          const lb = textSprite(String(x), { h: 0.45, color: "#f1f5f9" }); lb.position.set(O.x + x * S, O.y + 0.3, 1.6); group.add(lb);
        }
        ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 28, 18), mat(C2, { emissive: 0x3b0a24 }));
        group.add(ball);
        trail = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: C2 }));
        ghost = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: 0x94a3b8, dashSize: 0.2, gapSize: 0.15 }));
        group.add(trail, ghost);
        arrowX = new THREE.ArrowHelper(V(1, 0), V(), 1, C1, 0.25, 0.16);
        arrowY = new THREE.ArrowHelper(V(0, 1), V(), 1, 0x60a5fa, 0.25, 0.16);
        arrowV = new THREE.ArrowHelper(V(1, 0), V(), 1, CY, 0.3, 0.2);
        group.add(arrowX, arrowY, arrowV);
        landMark = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), mat(CY, { emissive: CY, emissiveIntensity: 0.5 }));
        group.add(landMark);
        this.reset();
      },
      reset() {
        st.t = 0; st.done = false; st.pts = [];
        if (!ghost) return;
        const c = calc(), pts = [];
        for (let i = 0; i <= 60; i++) { const tt = (c.T * i) / 60; pts.push(V(O.x + c.vx * tt * S, O.y + (c.vy0 * tt - P.g * tt * tt / 2) * S)); }
        ghost.geometry.dispose(); ghost.geometry = new THREE.BufferGeometry().setFromPoints(pts); ghost.computeLineDistances();
        trail.geometry.dispose(); trail.geometry = new THREE.BufferGeometry();
        landMark.position.set(O.x + c.L * S, O.y + 0.5, 0);
        landMark.visible = c.L * S < 22;
        this.place();
      },
      place() {
        if (!ball) return;
        const c = calc(), tt = st.t;
        const x = c.vx * tt, y = Math.max(0, c.vy0 * tt - P.g * tt * tt / 2), vy = c.vy0 - P.g * tt;
        const p = V(O.x + x * S, O.y + y * S + 0.22);
        ball.position.copy(p);
        const k = 0.09; // миқёси тирчаҳои суръат
        const setA = (ar, dx, dy) => {
          const len = Math.hypot(dx, dy) * k;
          ar.visible = len > 0.05 && !st.done;
          if (ar.visible) { ar.position.copy(p); ar.setDirection(V(dx, dy).normalize()); ar.setLength(len, Math.min(0.3, len * 0.4), 0.18); }
        };
        setA(arrowX, c.vx, 0); setA(arrowY, 0, vy); setA(arrowV, c.vx, vy);
      },
      step(dt) {
        const c = calc();
        st.t = Math.min(st.t + dt, c.T);
        const x = c.vx * st.t, y = Math.max(0, c.vy0 * st.t - P.g * st.t * st.t / 2);
        st.pts.push(V(O.x + x * S, O.y + y * S + 0.22));
        trail.geometry.dispose(); trail.geometry = new THREE.BufferGeometry().setFromPoints(st.pts);
        if (st.t >= c.T) st.done = true;
        this.place();
        return st.done;
      },
      reads() {
        const c = calc(), tt = st.t;
        const x = c.vx * tt, y = Math.max(0, c.vy0 * tt - P.g * tt * tt / 2), vy = c.vy0 - P.g * tt;
        return [
          ["t", `${fmt(tt, 2)} ${t("unitS")}`],
          ["x / y", `${fmt(x, 1)} / ${fmt(y, 1)} ${t("unitM")}`],
          [`${t("vx")} / ${t("vy")}`, `${fmt(c.vx, 1)} / ${fmt(st.done ? -c.vy0 : vy, 1)} ${t("unitMs")}`],
          [t("range"), `${fmt(c.L, 1)} ${t("unitM")}`],
          [t("hmax"), `${fmt(c.H, 1)} ${t("unitM")}`],
          [t("tfl"), `${fmt(c.T, 2)} ${t("unitS")}`],
        ];
      },
    };
  })();

  // ── Идоракунӣ ──
  const ORDER = ["uniform", "pendulum", "projectile"];
  let cur = EXPS[ORDER.includes(params.get("exp")) ? params.get("exp") : "uniform"];
  let running = false, group = null;

  function setRunning(on) {
    running = on;
    const b = $("plPlay");
    b.replaceChildren(el("span", { "aria-hidden": "true" }, on ? "❚❚" : "▶"),
      el("span", {}, on ? t("plPause") : t(cur.launch ? "plLaunch" : "plPlay")));
  }

  function unitOf(c) { return c.unit === "deg" ? "°" : t(c.unit); }

  function renderControls() {
    const box = $("plControls");
    box.replaceChildren(...cur.controls.map((c) => {
      const val = el("b", { class: "pl-val" });
      const show = () => { val.textContent = `${fmt(cur.P[c.k], c.step && c.step < 1 ? (c.step < 0.1 ? 2 : 1) : (c.choice ? 2 : 0))} ${unitOf(c)}`; };
      let input;
      if (c.choice) {
        input = el("div", { class: "pl-choice", role: "radiogroup" }, c.choice.map(([lk, v]) =>
          el("button", {
            type: "button", class: "hx-tog" + (cur.P[c.k] === v ? " on" : ""), role: "radio", "aria-checked": String(cur.P[c.k] === v),
            onclick: (e) => {
              cur.P[c.k] = v;
              e.currentTarget.parentNode.querySelectorAll("button").forEach((b) => {
                const on = b === e.currentTarget; b.classList.toggle("on", on); b.setAttribute("aria-checked", String(on));
              });
              show(); restart();
            },
          }, `${t(lk)} · ${fmt(v, v % 1 ? (String(v).split(".")[1].length) : 1)}`)));
      } else {
        input = el("input", {
          type: "range", min: c.min, max: c.max, step: c.step, value: cur.P[c.k], "aria-label": t(c.k),
          oninput: (e) => { cur.P[c.k] = Number(e.target.value); show(); restart(); },
        });
      }
      show();
      return el("label", { class: "pl-ctl" }, el("span", { class: "pl-ctl-h" }, el("span", {}, t(c.k)), val), input);
    }));
  }

  function restart() {
    finished = false;
    setRunning(false);
    cur.reset();
    paint();
  }

  function paint() {
    $("plReads").replaceChildren(...cur.reads().map(([k, v]) => el("span", { class: "pl-chip" }, `${k}: `, el("b", {}, v))));
    if (cur.graph) cur.drawGraph($("plGraph"));
  }

  function renderText() {
    $("plTitle").textContent = `${ORDER.indexOf(cur.key) + 1}. ${t(cur.nameKey)}`;
    $("plDesc").textContent = t(cur.descKey);
    $("plFormula").textContent = cur.formula();
    $("plCanvas").setAttribute("aria-label", t(cur.titleKey));
    $("plGraphCard").hidden = !cur.graph;
    $("plGraphTitle").textContent = cur.graph ? t("graphX") : "";
    document.title = t("docLab");
    if (DAY) {
      $("plBack").hidden = false;
      $("plBack").href = `/physics/day/${DAY}`;
      $("plBackTxt").textContent = t("plBackDay", { n: partCode(DAY, "phys") });
    }
    $("plExps").replaceChildren(...ORDER.map((k, i) => el("button", {
      type: "button", role: "tab", class: "pl-exp" + (EXPS[k] === cur ? " on" : ""), "aria-selected": String(EXPS[k] === cur),
      onclick: () => select(k),
    }, el("span", { class: "pl-num" }, String(i + 1)), el("span", {}, t(EXPS[k].nameKey)))));
    renderControls();
    setRunning(running);
    paint();
  }

  function select(k) {
    cur = EXPS[k];
    const u = new URL(location.href); u.searchParams.set("exp", k); history.replaceState(null, "", u);
    if (renderer) {
      if (group) { scene.remove(group); group.traverse((o) => { o.geometry?.dispose(); }); }
      group = new THREE.Group(); scene.add(group);
      buildRoom(group, cur.floorY);
      cur.build(group);
      const c = cur.cam; camera.position.set(...c.pos); camera.lookAt(...c.look);
      camera.userData.base = c;
      resize();
    }
    setRunning(false);
    cur.reset();
    renderText();
  }

  let finished = false; // таҷриба ба охир расид → оғози навбатӣ аз нав сар мешавад
  $("plPlay").addEventListener("click", () => {
    if (!running && (finished || cur.key === "projectile")) { cur.reset(); finished = false; }
    setRunning(!running);
  });
  $("plReset").addEventListener("click", restart);
  $("plFs").addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else stage.requestFullscreen?.().catch(() => {});
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" && e.target.type !== "range") return;
    if (e.code === "Space") { e.preventDefault(); $("plPlay").click(); }
  });

  // ── Андоза ва даври аниматсия ──
  function resize() {
    if (!renderer) return;
    const w = box.clientWidth || 800, h = box.clientHeight || 500;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const c = camera.userData.base;
    if (c) { // экрани танг → камера дуртар
      const k = w / h < 1.3 ? 1.35 : 1;
      camera.position.set(c.pos[0] * k, c.pos[1] * k, c.pos[2] * k);
      camera.lookAt(...c.look);
    }
    camera.updateProjectionMatrix();
    const g = $("plGraph");
    if (g) { g.width = g.clientWidth * (devicePixelRatio > 1 ? 1 : 1) || 800; if (cur.graph) cur.drawGraph(g); }
  }
  addEventListener("resize", resize);
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(box);

  // каме майл бо курсор (камера), бе халал ба ченкунӣ
  const tilt = { x: 0, y: 0 };
  box.addEventListener("pointermove", (e) => {
    const r = box.getBoundingClientRect();
    tilt.x = ((e.clientX - r.left) / r.width - 0.5) * 0.25;
    tilt.y = ((e.clientY - r.top) / r.height - 0.5) * 0.15;
  });
  box.addEventListener("pointerleave", () => { tilt.x = tilt.y = 0; });

  let last = performance.now(), acc = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (running) {
      if (cur.step(dt)) { setRunning(false); finished = true; paint(); }
      acc += dt;
      if (acc > 0.08) { acc = 0; paint(); }
    }
    if (renderer && group) {
      group.rotation.y += (tilt.x * 0.5 - group.rotation.y) * 0.06;
      group.rotation.x += (tilt.y * 0.3 - group.rotation.x) * 0.06;
      renderer.render(scene, camera);
    }
  }

  document.addEventListener("langchange", renderText);
  applyStatic();
  select(cur.key);
  requestAnimationFrame(frame);
})();
