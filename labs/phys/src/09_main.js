/* ===================== Панел, бахшҳо, режими торик, давраи асосӣ ===================== */
(function main() {
  const tabs = $('#tabs'), body = $('#secBody'), panel = $('#panel');
  let active = null;

  function buildPanel(S) {
    const root = el('div'); root.style.setProperty('--sc', S.color);
    const t = el('div', 'sec-title'); t.append(el('span', 'dot'), el('h2', null, S.icon + ' ' + S.name)); root.append(t);
    const d = UI.card(root, 'Тавзеҳ'); d.append(el('p', 'desc', S.desc));
    d.append(el('div', 'chalk', S.formula));
    S.panel(root);
    // нишондиҳандаҳо
    const rc = UI.card(root, 'Нишондиҳандаҳо'), grid = el('div', 'reads'); rc.append(grid);
    const cells = S.reads.map(l => { const c = el('div', 'read'), s = el('span', null, l), b = el('b', null, '—'); c.append(s, b); grid.append(c); return { s, b, v: null }; });
    S.R = (i, v) => { const c = cells[i]; if (c && c.v !== v) { c.v = v; c.b.textContent = v; } };
    S.RL = (i, l) => { const c = cells[i]; if (c) c.s.textContent = l; };
    // вазифа
    const tc = UI.card(root, 'Вазифа барои хонанда'); tc.append(el('div', 'task', S.task));
    // ҷадвали натиҷаҳо
    const jc = UI.card(root, 'Ҷадвали натиҷаҳо');
    const jb = UI.btns(jc), wrap = el('div', 'tbl-wrap'); jc.append(wrap);
    S.rows = [];
    const draw = () => {
      if (!S.rows.length) { wrap.innerHTML = '<p class="empty">Ҳоло сабт нест. Таҷриба гузаронед ва «Сабт кун»-ро пахш кунед.</p>'; return; }
      wrap.innerHTML = `<table><thead><tr><th>№</th>${S.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${S.rows.map((r, i) => `<tr><td>${i + 1}</td>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    };
    UI.btn(jb, '📝 Сабт кун', () => { S.rows.push(S.record()); draw(); hint('Натиҷа сабт шуд'); }, 'pri');
    UI.btn(jb, '🗑 Тоза кун', () => { S.rows = []; draw(); });
    draw();
    // саволҳо
    const qc = UI.card(root, 'Саволҳои тестӣ');
    S.quiz.forEach((q, qi) => {
      const box = el('div', 'q'); box.append(el('p', null, `${qi + 1}. ${q.q}`));
      const opts = el('div', 'opts'); box.append(opts);
      let done = false;
      q.o.forEach((o, oi) => {
        const b = el('button', 'opt', `${'АБВГ'[oi]}) ${o}`); b.type = 'button';
        b.addEventListener('click', () => {
          if (done) return;
          if (oi === q.a) { done = true; b.classList.add('ok'); const w = el('p', 'why', '✔ Дуруст! ' + q.why); box.append(w); [...opts.children].forEach(x => x.disabled = x !== b); }
          else { b.classList.add('bad'); b.disabled = true; }
        });
        opts.append(b);
      });
      qc.append(box);
    });
    return root;
  }

  SECTIONS.forEach((S, i) => {
    S.num = i + 1;
    const b = el('button', 'tab', `<span class="num">${i + 1}</span><span aria-hidden="true">${S.icon}</span>${S.name}`);
    b.type = 'button'; b.setAttribute('role', 'tab'); b.style.setProperty('--c', S.color); if (['elec', 'hydro', 'mag'].includes(S.id)) b.style.setProperty('--cink', '#05070b'); b.dataset.id = S.id;
    b.addEventListener('click', () => activate(S.id));
    tabs.append(b); S.tab = b;
    S.root = buildPanel(S);
    S.build();
    S.group.visible = false; scene.add(S.group);
  });
  tabs.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const i = SECTIONS.indexOf(active), n = SECTIONS[(i + (e.key === 'ArrowRight' ? 1 : -1) + SECTIONS.length) % SECTIONS.length];
    activate(n.id); n.tab.focus();
  });

  function activate(id, instant) {
    const S = SECTIONS.find(s => s.id === id) || SECTIONS[0];
    if (active === S) { flyTo(S.cam.pos, S.cam.target); return; }
    if (active) { active.group.visible = false; active.active = false; active.exit && active.exit(); }
    active = S; S.active = true; S.group.visible = true;
    Interact.targets = [];
    S.group.traverse(o => { const t = o.userData.target; if (t && !Interact.targets.includes(t)) Interact.targets.push(t); });
    SECTIONS.forEach(s => s.tab.setAttribute('aria-selected', s === S));
    body.innerHTML = ''; body.append(S.root); panel.scrollTop = 0;
    // ранги бахш — ранги асосии саҳифа (ранги физика, на ранги химия)
    const rs = document.documentElement.style, light = ['elec', 'hydro', 'mag'].includes(S.id);
    rs.setProperty('--accent', S.color); rs.setProperty('--accent-ink', light ? '#05070b' : '#ffffff');
    $('#hudSec').textContent = `${S.num}. ${S.name}`;
    S.enter && S.enter();
    setBoard(S);
    if (instant) { fly = null; camera.position.set(...S.cam.pos); controls.target.set(...S.cam.target); controls.update(); }
    else flyTo(S.cam.pos, S.cam.target);
    const u = new URL(location.href); u.searchParams.set('sec', S.id); u.searchParams.delete('exp'); history.replaceState(null, '', u);
  }

  /* --- Режими торик / равшан --- */
  const THEME_KEY = 'mmt-theme';   // ҳамон калиде, ки сайт истифода мебарад
  function applyTheme(dark) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('#btnTheme').textContent = dark ? '☀️ Режими равшан' : '🌙 Режими торик';
    themeMats.wall.color.copy(C(dark ? 0x3b4048 : 0xc4c8cc));
    themeMats.wainscot.color.copy(C(dark ? 0x23272c : 0x4a4f56));
    themeMats.ceil.color.copy(C(dark ? 0x5c5e62 : 0xf2f2f0));
    themeMats.floor.color.copy(C(dark ? 0x77757a : 0xffffff));
    themeMats.sky.map = dark ? themeMats.skyNight : themeMats.skyDay; themeMats.sky.needsUpdate = true;
    themeMats.lamps.color.setRGB(dark ? 2.2 : 1.6, dark ? 2.1 : 1.6, dark ? 1.9 : 1.55);
    sun.intensity = dark ? 0.18 : 2.1; sun.color.copy(C(dark ? 0x8fa8ff : 0xfff1dc));
    hemi.intensity = dark ? 0.14 : 0.45; fill.intensity = dark ? 0.12 : 0.45;
    nightLamp.intensity = dark ? 2.4 : 0;
    scene.environment = dark ? ENV.night : ENV.day;
    renderer.toneMappingExposure = dark ? 0.95 : 1.0;
    scene.background.copy(C(dark ? 0x101317 : 0x2b2f35));
    try { localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light'); localStorage.setItem('lab3d-dark', dark ? '1' : '0'); } catch (e) { }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#05070b' : '#f8f9fa');
  }
  let dark = true;
  try { const v = localStorage.getItem(THEME_KEY); if (v) dark = v === 'dark'; } catch (e) { }
  applyTheme(dark);
  $('#btnTheme').addEventListener('click', () => { dark = !dark; applyTheme(dark); });
  $('#btnCam').addEventListener('click', () => { if (active) flyTo(active.cam.pos, active.cam.target, 1.1); });

  /* --- Андоза --- */
  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 62 : 48; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host); resize();

  /* --- Параметрҳои URL: ?sec=heat ё ?exp=pendulum&day=32 --- */
  const q = new URLSearchParams(location.search);
  const EXP = { pendulum: 'pend', pend: 'pend', uniform: 'fall', projectile: 'fall', fall: 'fall', spring: 'spring', incline: 'incline' };
  let first = q.get('sec') || 'elec';
  if (q.get('exp') && EXP[q.get('exp')]) { first = 'mech'; SECTIONS.find(s => s.id === 'mech').setExp(EXP[q.get('exp')]); }
  const day = parseInt(q.get('day'), 10);
  if (day > 0) { const a = $('#navDay'); a.hidden = false; a.href = `/physics/day/${day}`; const st = [1, 13, 20, 32, 41]; let m = 0; while (m + 1 < st.length && day >= st[m + 1]) m++;
    a.textContent = `← Ба қисми ${m + 1}.${day - st[m] + 1}`; }
  if (location.protocol === 'file:') $('#labNav').remove();
  $('#btnFs').addEventListener('click', () => {
    if (document.fullscreenElement) { document.exitFullscreen(); try { screen.orientation?.unlock?.(); } catch { /* */ } return; }
    // Телефон: экрани пурра + ҳолати уфуқӣ (мисли бозӣ), агар браузер иҷозат диҳад (Android)
    host.requestFullscreen && host.requestFullscreen({ navigationUI: 'hide' }).then(() => {
      if (matchMedia('(pointer:coarse)').matches && screen.orientation?.lock) screen.orientation.lock('landscape').catch(() => { });
    }).catch(() => { });
  });

  camera.position.set(0, 2.6, 4.1); controls.target.set(0, 1.4, -1.5); controls.update();
  activate(first);
  if (REDUCE || q.has('still')) { active = null; activate(first, true); }

  document.fonts && document.fonts.ready.then(() => texRedraw.forEach(f => f()));

  /* --- Давраи асосӣ --- */
  const clock = new THREE.Clock();
  let tClock = 0, time = 0, firstFrame = true;
  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.1); time += dt;
    updateFly(dt);
    controls.update(); clampCamera();
    if (active) active.update(dt, time);
    if ((tClock += dt) > 0.25) { tClock = 0; updateClock(); }
    renderer.render(scene, camera);
    if (firstFrame) { firstFrame = false; $('#loading').classList.add('off'); setTimeout(() => $('#loading').remove(), 600); }
  }
  updateClock();
  loop();
})();
