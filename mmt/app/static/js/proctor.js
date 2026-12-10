// Назорати олимпиада (proctoring) — ҳама таҳлил ДАР БРАУЗЕР; видео ба сервер фиристода намешавад.
//  • камера + MediaPipe Face Landmarker: гардиши сар (yaw), набудани рӯй, ду ва зиёда рӯй
//  • пурраэкран, гузариш ба таби дигар, copy/paste, F12/Ctrl+U, тугмаи рости муш, пӯшидани саҳифа
//  • ҳар қоидашиканӣ → сервер (навъ, вақт, скриншоти хурди JPEG); пас аз ҳадди огоҳиҳо — тамом
"use strict";
(() => {
  // Аввал аз сервери худи сайт (зуд, кэш мешавад); агар набошад — аз CDN
  const SOURCES = [
    { mp: "/static/vendor/mediapipe", model: "/static/vendor/mediapipe/face_landmarker.task" },
    { mp: "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14",
      model: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task" },
  ];
  // YAW_MAX: модел кунҷро одатан камтар нишон медиҳад — 35° дар амал ба гардиши ~45° мувофиқ аст
  const YAW_MAX = 35, LOOK_MS = 2000, NOFACE_MS = 3000, MULTI_MS = 1000, TICK = 200, SAME_TYPE_GAP = 8000;

  const TX = {
    tj: { fullscreen_exit: "Шумо аз реҷаи пурраэкран баромадед", tab_switch: "Ба таби ё барномаи дигар гузаштан манъ аст", copy_paste: "Нусха гирифтан ва гузоштан манъ аст",
          devtools: "Ин тугма дар вақти олимпиада манъ аст", look_away: "Ба экран нигоҳ кунед!", no_face: "Рӯи шумо дида намешавад", multi_face: "Дар кадр одами дигар ҳаст",
          camera_off: "Камера хомӯш шуд", warn: "Огоҳӣ {n} аз {m}", back: "Ба пурраэкран баргардед", fsNeed: "Олимпиада танҳо дар реҷаи пурраэкран идома меёбад.",
          cam: "Камера", ai: "Таҳлили рӯй", aiOff: "Таҳлили рӯй бор нашуд (интернет). Камера фаъол аст.", leave: "Олимпиада ҳанӯз идома дорад!" },
    ru: { fullscreen_exit: "Вы вышли из полноэкранного режима", tab_switch: "Переходить на другую вкладку или программу запрещено", copy_paste: "Копирование и вставка запрещены",
          devtools: "Эта клавиша запрещена во время олимпиады", look_away: "Смотрите на экран!", no_face: "Ваше лицо не видно", multi_face: "В кадре другой человек",
          camera_off: "Камера выключилась", warn: "Предупреждение {n} из {m}", back: "Вернуться в полноэкранный режим", fsNeed: "Олимпиада продолжается только в полноэкранном режиме.",
          cam: "Камера", ai: "Анализ лица", aiOff: "Анализ лица не загрузился (интернет). Камера работает.", leave: "Олимпиада ещё идёт!" },
  };
  const lang = () => { try { return localStorage.getItem("mmt-lang") === "ru" ? "ru" : "tj"; } catch { return "tj"; } };
  const T = (k, v = {}) => { let s = TX[lang()][k] ?? k; for (const [a, b] of Object.entries(v)) s = s.replace(`{${a}}`, b); return s; };

  let st = null; // ҳолати ҷорӣ

  // ── Камера: иҷозат пеш аз оғоз (агар рад шавад — олимпиада оғоз намешавад) ──
  async function requestCamera() {
    return navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" }, audio: false });
  }

  function snapshot() {
    try {
      const v = st?.video; if (!v || !v.videoWidth) return null;
      const w = 240, h = Math.round(w * v.videoHeight / v.videoWidth);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(v, 0, 0, w, h);
      return c.toDataURL("image/jpeg", 0.6);
    } catch { return null; }
  }

  // ── Қоидашиканӣ → огоҳӣ дар экран + сервер ──
  async function violate(type) {
    if (!st || st.ended) return;
    const now = Date.now();
    if (now - (st.lastType[type] || 0) < SAME_TYPE_GAP) return; // як навъ — на зуд-зуд
    st.lastType[type] = now;
    showWarn(T(type));
    try {
      const r = await apiSend(`/api/olympiads/${st.oid}/violation`, { type, snapshot: snapshot(), answers: st.getAnswers?.() });
      st.count = r.violations ?? st.count; st.max = r.max ?? st.max;
      st.onUpdate?.(st.count, st.max);
      showWarn(T(type), true);
      if (r.ended) end(true);
    } catch { /* офлайн: сервер дар submit/deadline худаш месанҷад */ }
  }

  // ── UI: видеои хурд, огоҳии сурх, пардаи «ба пурраэкран баргардед» ──
  const css = `
  .pr-cam{position:fixed;right:16px;bottom:16px;z-index:9500;width:168px;border-radius:16px;overflow:hidden;background:#000;box-shadow:0 12px 30px -10px rgba(0,0,0,.6);border:2px solid #4338ca}
  .pr-cam video{display:block;width:100%;height:auto;transform:scaleX(-1)}
  .pr-cam b{position:absolute;left:8px;top:6px;display:flex;align-items:center;gap:5px;font:700 11px Inter,sans-serif;color:#fff;text-shadow:0 1px 3px #000}
  .pr-cam b i{width:8px;height:8px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 3px rgba(239,68,68,.3)}
  .pr-cam small{position:absolute;left:0;right:0;bottom:0;padding:4px 8px;font:600 10.5px/1.3 Inter,sans-serif;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.75))}
  .pr-cam.bad{border-color:#ef4444}
  .pr-warn{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:9600;display:flex;align-items:center;gap:14px;max-width:min(560px,calc(100vw - 24px));padding:14px 20px;border-radius:16px;
    background:#c62828;color:#fff;font:700 15px/1.35 Inter,sans-serif;box-shadow:0 18px 40px -12px rgba(198,40,40,.7);animation:prIn .25s ease-out}
  .pr-warn span{padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.2);white-space:nowrap;font-size:13px}
  @keyframes prIn{from{opacity:0;transform:translate(-50%,-10px)}}
  .pr-veil{position:fixed;inset:0;z-index:9700;display:grid;place-items:center;background:rgba(15,10,5,.86);color:#fff;text-align:center;padding:20px}
  .pr-veil p{font:600 18px/1.5 Inter,sans-serif;max-width:460px;margin:0 0 18px}
  .pr-veil button{padding:15px 28px;border-radius:14px;border:0;background:#5b5fe0;color:#fff;font:700 16px Inter,sans-serif;cursor:pointer}
  body.oly-taking .aic-fab,body.oly-taking .aic-panel{display:none!important}
  body.oly-taking .oly-q, body.oly-taking .oly-q *{user-select:none;-webkit-user-select:none}
  body.oly-taking textarea{user-select:text;-webkit-user-select:text}`;
  const style = document.createElement("style"); style.textContent = css; document.head.append(style);

  let warnT = 0;
  function showWarn(msg, withCount) {
    if (!st) return;
    st.warnEl?.remove();
    const el = document.createElement("div"); el.className = "pr-warn"; el.setAttribute("role", "alert");
    el.append(document.createTextNode("⚠ " + msg));
    if (withCount) { const c = document.createElement("span"); c.textContent = T("warn", { n: st.count, m: st.max }); el.append(c); }
    document.body.append(el); st.warnEl = el;
    clearTimeout(warnT); warnT = setTimeout(() => el.remove(), 4500);
  }

  function veil(on) {
    if (!st) return;
    if (!on) { st.veil?.remove(); st.veil = null; return; }
    if (st.veil) return;
    const v = document.createElement("div"); v.className = "pr-veil";
    const p = document.createElement("p"); p.textContent = T("fsNeed");
    const b = document.createElement("button"); b.type = "button"; b.textContent = T("back");
    b.addEventListener("click", () => document.documentElement.requestFullscreen?.().catch(() => {}));
    const box = document.createElement("div"); box.append(p, b); v.append(box);
    document.body.append(v); st.veil = v;
  }

  // ── Таҳлили рӯй (MediaPipe). Модел (~4 MB) пешакӣ бор мешавад — дар вақти хондани қоидаҳо ──
  let lmPromise = null;
  function preload() {
    lmPromise ??= (async () => {
      let last;
      for (const src of SOURCES) {
        try {
          const vision = await import(`${src.mp}/vision_bundle.mjs`);
          const files = await vision.FilesetResolver.forVisionTasks(`${src.mp}/wasm`);
          const opts = (delegate) => ({ baseOptions: { modelAssetPath: src.model, delegate }, runningMode: "VIDEO", numFaces: 2, outputFacialTransformationMatrixes: true });
          try { return await vision.FaceLandmarker.createFromOptions(files, opts("GPU")); }
          catch { return await vision.FaceLandmarker.createFromOptions(files, opts("CPU")); } // компютерҳои бе GPU/WebGL
        } catch (e) { last = e; }
      }
      throw last;
    })();
    lmPromise.catch(() => { lmPromise = null; }); // хато → кӯшиши дигар дар оянда
    return lmPromise;
  }
  async function startFace() {
    try {
      const lm = await preload();
      if (!st || st.ended) return;
      st.lm = lm; st.camNote.textContent = T("cam") + " · " + T("ai") + " ✓";
      let noFace = 0, look = 0, multi = 0, lastT = -1, lastYaw = 0;
      // Кунҷи гардиши сар (yaw, дараҷа) — ду усул, бузургтаринаш:
      //  1) аз матритсаи трансформатсия (column-major 4×4): atan2(-r20, √(r21² + r22²))
      //  2) аз мавқеи нӯги бинӣ (1) байни канорҳои рӯй (234 — чап, 454 — рост)
      const yawOf = (res) => {
        let a = 0;
        const d = res.facialTransformationMatrixes?.[0]?.data;
        if (d) a = Math.abs(Math.atan2(-d[2], Math.hypot(d[6], d[10])) * 180 / Math.PI);
        const L = res.faceLandmarks[0], n = L?.[1], l = L?.[234], r = L?.[454];
        if (n && l && r && Math.abs(r.x - l.x) > 1e-3) {
          const k = (n.x - l.x) / (r.x - l.x);           // 0,5 — рост ба экран
          const b = Math.abs(Math.asin(Math.max(-1, Math.min(1, (k - 0.5) * 2))) * 180 / Math.PI);
          a = Math.max(a, b);
        }
        return a;
      };
      st.faceTimer = setInterval(() => {
        const v = st?.video; if (!v || v.readyState < 2 || v.currentTime === lastT) return;
        lastT = v.currentTime;
        let res; try { res = lm.detectForVideo(v, performance.now()); } catch { return; }
        const n = res.faceLandmarks?.length || 0, now = Date.now();
        if (n === 0) {
          st.camNote.textContent = T("cam") + " · —";
          st.cam.classList.add("bad");
          multi = 0;
          // рӯй ҳангоми гардондани сар гум шуд → ин ҳам «ба экран нигоҳ намекунад»
          if (lastYaw > YAW_MAX * 0.6) { look ||= now; if (now - look > LOOK_MS) { violate("look_away"); look = now; } return; }
          noFace ||= now; look = 0; if (now - noFace > NOFACE_MS) { violate("no_face"); noFace = now; }
          return;
        }
        noFace = 0;
        if (n >= 2) { multi ||= now; if (now - multi > MULTI_MS) { violate("multi_face"); multi = now; } } else multi = 0;
        const yaw = yawOf(res); lastYaw = yaw;
        st.camNote.textContent = `${T("cam")} · ↔ ${Math.round(yaw)}°`;
        const bad = yaw > YAW_MAX || n >= 2;
        st.cam.classList.toggle("bad", bad);
        if (yaw > YAW_MAX) { look ||= now; if (now - look > LOOK_MS) { violate("look_away"); look = now; } }
        else look = 0;
      }, TICK);
    } catch (e) {
      console.warn("FaceLandmarker:", e);
      if (st) st.camNote.textContent = T("aiOff");
    }
  }

  // ── Ҳодисаҳои браузер ──
  function bindEvents() {
    const on = (t, n, f, o) => { t.addEventListener(n, f, o); st.unbind.push(() => t.removeEventListener(n, f, o)); };
    let blurAt = 0;
    const away = () => { const now = Date.now(); if (now - blurAt < 1500) return; blurAt = now; violate("tab_switch"); };
    on(document, "visibilitychange", () => { if (document.hidden) away(); });
    on(window, "blur", () => { if (!st.ignoreBlur) away(); });
    on(document, "fullscreenchange", () => {
      if (!st || st.ended) return;
      if (!document.fullscreenElement) { violate("fullscreen_exit"); veil(true); } else veil(false);
    });
    for (const ev of ["copy", "cut", "paste"]) on(document, ev, (e) => { e.preventDefault(); violate("copy_paste"); });
    on(document, "contextmenu", (e) => e.preventDefault());
    on(document, "keydown", (e) => {
      const k = e.key?.toLowerCase(), mod = e.ctrlKey || e.metaKey;
      if (k === "f12" || (mod && e.shiftKey && ["i", "j", "c"].includes(k)) || (mod && k === "u") || (e.metaKey && e.altKey && ["i", "j", "c", "u"].includes(k))) {
        e.preventDefault(); violate("devtools");
      } else if (mod && ["c", "v", "x"].includes(k)) { e.preventDefault(); violate("copy_paste"); }
    }, true);
    on(window, "beforeunload", (e) => { if (st && !st.ended) { e.preventDefault(); e.returnValue = T("leave"); } });
  }

  /** Оғоз: { oid, stream, count, max, getAnswers, onUpdate, onEnded } */
  function start(o) {
    stop(false);
    st = { ...o, ended: false, lastType: {}, unbind: [], warnEl: null, veil: null };
    // видеои хурд дар кунҷ
    const box = document.createElement("div"); box.className = "pr-cam";
    const video = document.createElement("video"); video.muted = true; video.playsInline = true; video.autoplay = true; video.srcObject = o.stream;
    const live = document.createElement("b"); live.innerHTML = "<i></i>REC"; const note = document.createElement("small"); note.textContent = T("cam") + " · …";
    box.append(video, live, note); document.body.append(box);
    Object.assign(st, { cam: box, video, camNote: note });
    video.play().catch(() => {});
    o.stream.getVideoTracks().forEach((tr) => tr.addEventListener("ended", () => violate("camera_off")));
    bindEvents();
    startFace();
    if (!document.fullscreenElement) veil(true);
  }

  function end(byServer) {
    if (!st || st.ended) return;
    st.ended = true;
    const cb = st.onEnded;
    stop(true);
    cb?.(byServer);
  }

  function stop(exitFs = true) {
    if (!st) return;
    st.ended = true;
    clearInterval(st.faceTimer); // модел барои истифодаи такрорӣ мемонад
    st.stream?.getTracks().forEach((tr) => tr.stop());
    st.unbind.forEach((f) => f());
    st.cam?.remove(); st.veil?.remove();
    if (exitFs && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    st = null;
  }

  window.OmuzProctor = { requestCamera, preload, start, stop, finish: () => stop(true), setIgnoreBlur: (v) => { if (st) st.ignoreBlur = v; } };
})();
