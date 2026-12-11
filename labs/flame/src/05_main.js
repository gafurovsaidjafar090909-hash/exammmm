/* =====================================================================
   UI: табҳо, корти қадам, камера, raycaster (hover/клик), давраи асосӣ
   ===================================================================== */
let TAB = 1;
function setCard(kick, title, desc, prog) {
  $('#stepK').textContent = kick; $('#stepT').textContent = title; $('#stepD').textContent = desc;
  $('#stepBar').style.width = Math.round(clamp(prog, 0, 1) * 100) + '%';
}

/* ---------- камера ---------- */
const VIEWS = {
  1: { pos: V3(-0.08, 1.8, 1.9), tgt: V3(-0.08, 1.38, -0.12), x: [-1.45, 1.35] },
  2: { pos: V3(2.5, 1.78, 1.82), tgt: V3(2.5, 1.37, -0.1), x: [1.35, 3.45] },
};
function viewFor(tab) {
  const v = VIEWS[tab], off = v.pos.clone().sub(v.tgt), a = camera.aspect;
  const f = a < 1 ? Math.min(3.1, 1.35 / a) : a < 1.4 ? 1.22 : 1; // экрани амудӣ — камера дуртар
  return { pos: v.tgt.clone().add(off.multiplyScalar(f)), tgt: v.tgt.clone() };
}
let flying = false;
async function flyTo(tab, dur = 1.25) {
  const v = viewFor(tab), p0 = camera.position.clone(), t0 = controls.target.clone();
  flying = true; controls.enabled = false;
  await tween(dur, (k) => {
    camera.position.lerpVectors(p0, v.pos, k); camera.position.y += Math.sin(k * Math.PI) * 0.12;
    controls.target.lerpVectors(t0, v.tgt, k);
  });
  controls.enabled = true; flying = false;
}
function clampTarget() {
  const t = controls.target, X = VIEWS[TAB].x;
  t.set(clamp(t.x, X[0], X[1]), clamp(t.y, TY + 0.02, 1.75), clamp(t.z, -0.5, 0.4));
}

/* ---------- табҳо ---------- */
function switchTab(n, instant = false) {
  if (TAB === n && !instant) return;
  TAB = n;
  $('#tab1').setAttribute('aria-selected', String(n === 1)); $('#tab2').setAttribute('aria-selected', String(n === 2));
  $('#side1').hidden = n !== 1; $('#side2').hidden = n !== 2;
  TT.pouring = false; hideTip();
  if (n === 1) stepView1(); else { setArrow(null); stepView2(); }
  if (instant) { const v = viewFor(n); camera.position.copy(v.pos); controls.target.copy(v.tgt); }
  else flyTo(n);
}
$('#tab1').addEventListener('click', () => switchTab(1));
$('#tab2').addEventListener('click', () => switchTab(2));
$('#topbar').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = TAB === 1 ? 2 : 1; switchTab(n); $('#tab' + n).focus(); e.preventDefault(); }
});

/* ---------- hover ва клик дар саҳна ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const ACT1 = new Set(['goggles', 'tap', 'lighter', 'burner', 'wire', 'hcl', 'X', ...SALTS.map((s) => s.key)]);
const KEYS2 = new Set(['burette', 'flask', 'stand', 'bHCl', 'bNaOH', 'ind', 'phboard']);
function pick(x, y) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const h = ray.intersectObjects(hits, false);
  return h.length ? h[0].object : null;
}
const tipEl = $('#tip');
let tipTimer = 0;
function showTip(obj, x, y) {
  const { name, sub } = obj.userData;
  tipEl.replaceChildren(document.createTextNode(name));
  if (sub) { const s = document.createElement('small'); s.textContent = sub; tipEl.append(s); }
  const w = tipEl.offsetWidth || 200;
  tipEl.style.left = clamp(x + 16, 8, innerWidth - w - 8) + 'px'; tipEl.style.top = clamp(y + 18, 8, innerHeight - 70) + 'px';
  tipEl.classList.add('show');
}
function hideTip() { tipEl.classList.remove('show'); renderer.domElement.style.cursor = ''; }
const isAct = (k) => (TAB === 1 && ACT1.has(k)) || (TAB === 2 && k === 'burette');
let downAt = null;
renderer.domElement.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || flying || e.buttons) { if (e.buttons) hideTip(); return; }
  const o = pick(e.clientX, e.clientY);
  if (!o) return hideTip();
  showTip(o, e.clientX, e.clientY);
  renderer.domElement.style.cursor = isAct(o.userData.key) ? 'pointer' : '';
});
renderer.domElement.addEventListener('pointerleave', hideTip);
renderer.domElement.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downAt || flying) return;
  const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y), dt = performance.now() - downAt.t; downAt = null;
  if (moved > 7 || dt > 700) return;
  const o = pick(e.clientX, e.clientY); if (!o) return;
  const k = o.userData.key;
  if (e.pointerType !== 'mouse') { showTip(o, e.clientX, e.clientY); clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 1400); }
  if (TAB === 1 && !KEYS2.has(k)) onClick1(k);
  else if (TAB === 2 && k === 'burette') spawnDrop();
});

/* ---------- тугмаҳои панелҳо ---------- */
$('#reset1').addEventListener('click', () => { if (st.busy) return toast('Интизор шавед — амал тамом шавад.', 0x9fc3ff); resetFlameScene(); toast('Таҷриба аз нав оғоз шуд.', 0x9fc3ff); });
const pourBtn = $('#pour');
const pourOn = (e) => { e.preventDefault(); TT.pouring = true; pourBtn.classList.add('on'); try { pourBtn.setPointerCapture(e.pointerId); } catch { /* */ } };
const pourOff = () => { TT.pouring = false; pourBtn.classList.remove('on'); };
pourBtn.addEventListener('pointerdown', pourOn);
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) pourBtn.addEventListener(ev, pourOff);
pourBtn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); TT.pouring = true; pourBtn.classList.add('on'); } });
pourBtn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') pourOff(); });
pourBtn.addEventListener('blur', pourOff);
pourBtn.addEventListener('contextmenu', (e) => e.preventDefault());
$('#drop1').addEventListener('click', () => spawnDrop());
$('#reset2').addEventListener('click', () => { resetTitr(); toast('Колба аз нав пур карда шуд: 25 мл HCl 0,1 M.', 0x9fc3ff); });
addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  if (e.key === '1') switchTab(1); else if (e.key === '2') switchTab(2);
});

/* ---------- андоза ---------- */
let rzRaf = 0;
function onResize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  controls.maxDistance = Math.max(3.2, viewFor(1).pos.distanceTo(viewFor(1).tgt) * 1.25); // экрани амудӣ — дуртар
  if (!flying) { const v = viewFor(TAB); camera.position.copy(v.pos); controls.target.copy(v.tgt); } // камера аз нав ҷо мегирад
}
addEventListener('resize', () => { cancelAnimationFrame(rzRaf); rzRaf = requestAnimationFrame(onResize); });

/* ---------- давраи асосӣ ---------- */
const clock = new THREE.Clock();
let firstFrame = true;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  updateTweens(dt);
  updateFlame(dt);
  titrFrame(dt);
  if (!flying) clampTarget();
  controls.update();
  renderer.render(scene, camera);
  if (firstFrame) { firstFrame = false; requestAnimationFrame(() => $('#loading').classList.add('hide')); window.__labReady = true; }
}

async function init() {
  try { // матнҳо дар canvas бо шрифти Manrope кашида мешаванд
    await Promise.race([Promise.all([document.fonts.load(`800 40px Manrope`), document.fonts.load(`700 40px Manrope`)]), new Promise((r) => setTimeout(r, 2500))]);
  } catch { /* шрифти захиравӣ */ }
  buildFlameTab();
  buildTitrTab();
  onResize();
  const q = new URLSearchParams(location.search).get('tab');
  switchTab(q === '2' ? 2 : 1, true);
  frame();
}
init().catch((e) => { console.error(e); labFail('Хатои лаборатория: ' + e.message); });
