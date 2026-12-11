
/* =====================================================================
   АНИМАТСИЯҲО (tween)
   ===================================================================== */
const tweens = new Set();
const ease = t => t<0.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
function tween(dur, fn, e=ease) { return new Promise(res => { tweens.add({ t:0, dur:Math.max(0.01, dur*(RM?0.6:1)), fn, e, res }); }); }
function runTweens(dt) { for (const tw of [...tweens]) { tw.t += dt; const k = Math.min(1, tw.t/tw.dur); tw.fn(tw.e(k), k); if (k >= 1) { tweens.delete(tw); tw.res(); } } }
const wait = s => tween(s, ()=>{});

/* ---------------- Садо (WebAudio) ---------------- */
let actx = null;
function audio() { if (!actx) { try { actx = new (window.AudioContext||window.webkitAudioContext)(); } catch(e) {} } return actx; }
function popSound(vol=0.5) {
  const a = audio(); if (!a) return;
  const n = a.sampleRate*0.35, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i=0;i<n;i++) d[i] = (Math.random()*2-1) * Math.pow(1-i/n, 4);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800;
  const g = a.createGain(); g.gain.value = vol; src.connect(f).connect(g).connect(a.destination); src.start();
}

/* ---------------- Интиқоли реактив ба стакан ---------------- */
function canTransfer(id, silent=false) {
  const r = REAG[id];
  const warn = m => { if (!silent) toast(m, 'warn'); return false; };
  if (LAB.busy) return warn(L.wBusy);
  if (r.kind==='indicator') return LAB.ind ? warn(L.wInd) : true;
  const again = has(id); // ҳамон модда боз — миқдор зиёд мешавад
  if (!again && LAB.subs.length >= 2) return warn(L.wMax);
  if (again && r.kind==='metal' && metalIn(id) + AMOUNT[id] > r.max + 1e-6) return warn(L.wMetalMax(`${fmt(r.max,1)} ${L.g}`));
  if ((id==='K'||id==='Na') && has('HCl')) { if (!silent) { toast(L.wDanger,'warn'); dangerEntry(id); } return false; }
  if (id==='HCl' && (has('K')||has('Na'))) { if (!silent) { toast(L.wDanger,'warn'); dangerEntry(has('K')?'K':'Na'); } return false; }
  if (r.kind==='liquid' && LAB.V + AMOUNT[id] > BK.size + 0.01) return warn(L.wFull);
  return true;
}
/* ---------------- Таркиш: K/Na + HCl — стакан мешиканад ---------------- */
const isBlast = id => ((id==='K'||id==='Na') && (has('HCl')||has('H2SO4'))) || ((id==='HCl'||id==='H2SO4') && (has('K')||has('Na')));
const shardMat = glassMat(0xffffff, 0.32, 0.7);
const _bv = new THREE.Vector3();
function boomSound() {
  popSound(1.0);
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(110, a.currentTime); o.frequency.exponentialRampToValueAtTime(30, a.currentTime + 0.5);
  g.gain.setValueAtTime(0.9, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.6); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + 0.65);
}
async function explodeBeaker(metal) {
  LAB.busy = true;
  const base = beaker.position.clone(), H = BK.h, R = BK.r + C(0.14);
  boomSound();
  // дурахш
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('255,190,90', 0.25), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  flash.position.copy(base).add(_bv.set(0, H * 0.6, 0)); flash.scale.setScalar(C(8)); APP.add(flash);
  const fl = new THREE.PointLight(0xffa040, 40, 4, 2); fl.position.copy(flash.position); APP.add(fl);
  // стакан, моеъ ва ҳароратсанҷ нопадид — ба ҷояш порчаҳо
  const liqCol = liquid.visible && LAB.V > 0 ? liquidMat.color.clone() : null;
  beakerGlass.visible = beakerMarks.visible = liquid.visible = thermo.visible = false;
  const bits = [];
  const triGeo = (s) => { const g = new THREE.BufferGeometry(); const v = new Float32Array([0,0,0, s*(0.6+Math.random()*0.8),0,0, s*(Math.random()*0.8),s*(0.6+Math.random()*0.9),0]); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
  for (let i = 0; i < 46; i++) {
    const a = Math.random() * Math.PI * 2, y = Math.random() * H, m = new THREE.Mesh(triGeo(C(0.6 + Math.random() * 1.4)), shardMat);
    m.position.set(base.x + Math.cos(a) * R, base.y + y, base.z + Math.sin(a) * R); m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); m.renderOrder = 8; APP.add(m);
    const sp = C(70 + Math.random() * 120);
    bits.push({ m, v: new THREE.Vector3(Math.cos(a) * sp, C(60 + Math.random() * 160), Math.sin(a) * sp), w: new THREE.Vector3(Math.random() * 20 - 10, Math.random() * 20 - 10, Math.random() * 20 - 10), rest: false });
  }
  if (liqCol) {
    const dm = MP({ color: liqCol, roughness: 0.1, transparent: true, opacity: 0.8, depthWrite: false }), dg = new THREE.SphereGeometry(C(0.35), 8, 6);
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, m = new THREE.Mesh(dg, dm); m.position.set(base.x, base.y + H * 0.4, base.z); APP.add(m);
      const sp = C(40 + Math.random() * 130); bits.push({ m, v: new THREE.Vector3(Math.cos(a) * sp, C(80 + Math.random() * 180), Math.sin(a) * sp), w: null, rest: false, drop: true, mat: dm });
    }
  }
  // ларзиши камера
  const cam0 = camera.position.clone();
  tween(0.45, (k) => { const a = (1 - k) * 0.012; camera.position.set(cam0.x + (Math.random() - 0.5) * a, cam0.y + (Math.random() - 0.5) * a, cam0.z + (Math.random() - 0.5) * a); }).then(() => camera.position.copy(cam0));
  // парвози порчаҳо ва қатраҳо (вазнинӣ, бархӯрд бо миз)
  const G = C(980), floorY = C(0.2); let lastRaw = 0;
  await tween(2.2, (k, raw) => {
    const dt = Math.min(0.05, (raw - lastRaw) * 2.2); lastRaw = raw;
    flash.material.opacity = Math.max(0, 1 - raw * 5); flash.scale.setScalar(C(8 + raw * 60)); fl.intensity = Math.max(0, 40 * (1 - raw * 4));
    for (const b of bits) {
      if (b.rest) continue;
      b.v.y -= G * dt; b.m.position.addScaledVector(b.v, dt);
      if (b.w) { b.m.rotation.x += b.w.x * dt; b.m.rotation.y += b.w.y * dt; b.m.rotation.z += b.w.z * dt; }
      if (b.m.position.y <= floorY) {
        b.m.position.y = floorY;
        if (b.drop) { b.rest = true; b.m.scale.set(2.2, 0.25, 2.2); }       // қатра — доғ дар миз
        else if (Math.abs(b.v.y) < C(40)) { b.rest = true; b.m.rotation.x = -Math.PI / 2 + (Math.random() - 0.5) * 0.3; }
        else { b.v.y *= -0.3; b.v.x *= 0.5; b.v.z *= 0.5; }
      }
    }
  }, (k) => k);
  APP.remove(flash, fl); flash.material.dispose();
  await tween(0.9, (k) => { shardMat.opacity = 0.32 * (1 - k); bits.forEach((b) => { if (b.mat) b.mat.opacity = 0.8 * (1 - k); }); });
  bits.forEach((b) => { APP.remove(b.m); if (b.m.geometry && !b.drop) b.m.geometry.dispose(); });
  shardMat.opacity = 0.32;
  // стакани нав
  resetLab(true);
  beakerGlass.visible = beakerMarks.visible = thermo.visible = true;
  beaker.scale.setScalar(0.01); await tween(0.5, (k) => beaker.scale.setScalar(Math.max(0.01, k)));
  LAB.busy = false;
  dangerEntry(metal);
  toast('Стакани нав гузошта шуд. Калий ва натрийро ҳеҷ гоҳ ба кислота напартоед!', 'ok');
}
async function transfer(id) {
  if (inCab(id)) { toast(`Аввал ${REAG[id].f}-ро аз шкаф гиред: тугмаи «${L.vShelf}» → ба он клик кунед.`, 'warn'); return false; }
  if (isBlast(id) && !LAB.busy) {
    // аввал модда воқеан ба стакан меафтад (металл ба кислота / кислота ба металл), баъд — таркиш
    const metal = REAG[id].kind==='metal' ? id : (has('K') ? 'K' : 'Na');
    LAB.busy = true;
    try { if (REAG[id].kind==='metal') await animMetal(id); else await animPour(id); } catch (e) { console.warn(e); }
    // ним сония ҷӯшиши шадид ва пошхӯрӣ
    const y = surfaceY();
    for (let i = 0; i < 60; i++) { const a = rnd(0,6.28), rr = Math.sqrt(Math.random())*BK.r*0.8; spawnBubble(Math.cos(a)*rr, BK.bottom + liqH()*rnd(0,0.9), Math.sin(a)*rr, C(rnd(0.08,0.25)), 2.2); }
    spawnSplash(25, 0, y, 0); popSound(0.35);
    await tween(0.55, () => {});
    LAB.busy = false;
    toast(L.wDanger, 'warn');
    await explodeBeaker(metal);
    return false;
  }
  if (!canTransfer(id)) { returnHome(id); return false; }
  const r = REAG[id], again = r.kind!=='indicator' && has(id);
  LAB.busy = true;
  try {
    if (r.kind==='metal') await animMetal(id);
    else if (r.kind==='liquid') await animPour(id);
    else await animDrops();
  } catch(e) { console.warn(e); }
  LAB.busy = false;
  if (r.kind==='indicator') LAB.ind = true; else if (!again) LAB.subs.push(id);
  window.dispatchEvent(new CustomEvent('lab:add', { detail:{ id, again } }));
  if (again) moreEntry(id); else evaluate(id);
  refreshAmounts(); updateHud();
  return true;
}
function returnHome(id, dur=0.35) {
  const o = reagentObjs[id]; const p0 = o.position.clone(), r0 = o.rotation.z;
  return tween(dur, k => { o.position.lerpVectors(p0, o.userData.home, k); o.rotation.z = r0*(1-k); });
}
const beakerTop = () => new THREE.Vector3(beaker.position.x, beaker.position.y + BK.h, beaker.position.z);

async function animMetal(id) {
  const src = reagentObjs[id], smp = samples[id];
  const p0 = src.position.clone().add(new THREE.Vector3(0, C(0.6), 0));
  tongs.visible = true; tongs.rotation.set(Math.PI/2.4, 0.4, 0); tongsOpen(0.08);
  const above = p0.clone().add(new THREE.Vector3(0, C(6), 0));
  await tween(0.3, k => tongs.position.lerpVectors(above, p0, k));
  await tween(0.15, k => tongsOpen(0.08*(1-k)+0.01));
  const carried = new THREE.Mesh(smp.geometry, smp.material); carried.scale.copy(smp.scale); APP.add(carried);
  smp.visible = false;
  const tgt = beakerTop().add(new THREE.Vector3(0, C(2.5), 0));
  await tween(0.75, k => {
    tongs.position.lerpVectors(p0, tgt, k); tongs.position.y += Math.sin(k*Math.PI)*C(6);
    carried.position.copy(tongs.position).add(new THREE.Vector3(0, -C(0.5), 0));
  });
  returnHome(id, 0.4);
  await tween(0.12, k => tongsOpen(0.01 + 0.1*k));
  APP.remove(carried);
  const obj = addMetalToBeaker(id, { y: BK.h + C(1) });
  obj.vy = 0;
  const tBack = tongs.position.clone();
  tween(0.45, k => { tongs.position.lerpVectors(tBack, above, k); }).then(()=>{ tongs.visible = false; });
  smp.visible = true; smp.scale.setScalar(0.001);
  tween(0.5, k => smp.scale.setScalar(Math.max(0.001, Math.cbrt(AMOUNT[id]/REAG[id].def)*k)));
  await wait(0.35);
}
async function animPour(id) {
  const b = reagentObjs[id], h = b.userData.height;
  const phi = -1.95;
  const spout = new THREE.Vector3(beaker.position.x - BK.rTop*0.35, beaker.position.y + BK.h + C(1.6), beaker.position.z);
  const off = new THREE.Vector3(-h*Math.sin(phi), h*Math.cos(phi), 0);
  const base = spout.clone().sub(off);
  const p0 = b.position.clone(), lift = p0.clone(); lift.y = Math.max(p0.y, base.y) + C(3);
  const mid = new THREE.Vector3(lerp(lift.x, base.x, 0.5), lift.y + C(2), lerp(lift.z, base.z, 0.5));
  await tween(0.35, k => b.position.lerpVectors(p0, lift, k));
  await tween(0.55, k => { b.position.lerpVectors(lift, mid, k); });
  await tween(0.5, k => { b.position.lerpVectors(mid, base, k); b.rotation.z = phi*k; });
  streamMat.color.set(REAG[id].color); streamMat.opacity = id==='CuSO4' ? 0.85 : 0.4;
  const vol = AMOUNT[id], dur = clamp(0.8 + vol/150, 1, 3.2);
  stream.visible = true; let added = 0;
  await tween(dur, (k, lin) => {
    const target = vol*lin, dv = target - added; added = target;
    if (dv > 0) addLiquid(id, dv);
    const bot = new THREE.Vector3(spout.x + C(0.4), beaker.position.y + Math.max(surfaceY(), BK.bottom), spout.z);
    setStream(spout, bot, C(0.22) * (0.6 + 0.4*Math.sin(lin*Math.PI)));
    if (Math.random() < 0.5) { const lx = spout.x - beaker.position.x + C(0.4); spawnBubble(lx + C(rnd(-0.6,0.6)), surfaceY() - C(rnd(0.3,2)), C(rnd(-0.6,0.6)), C(rnd(0.05,0.12)), 0.6); }
    if (Math.random() < 0.25) spawnSplash(1, spout.x - beaker.position.x + C(0.4), surfaceY(), 0);
  }, t=>t);
  stream.visible = false;
  await tween(0.45, k => { b.rotation.z = phi*(1-k); b.position.lerpVectors(base, mid, k); });
  await tween(0.55, k => b.position.lerpVectors(mid, b.userData.home, k));
}
async function animDrops() {
  const b = reagentObjs.PHPH, h = b.userData.height, phi = -2.7;
  const spout = new THREE.Vector3(beaker.position.x, beaker.position.y + BK.h + C(2.5), beaker.position.z);
  const off = new THREE.Vector3(-h*Math.sin(phi), h*Math.cos(phi), 0), base = spout.clone().sub(off);
  const p0 = b.position.clone(), mid = new THREE.Vector3(lerp(p0.x,base.x,0.5), base.y + C(6), lerp(p0.z,base.z,0.5));
  await tween(0.5, k => b.position.lerpVectors(p0, mid, k));
  await tween(0.45, k => { b.position.lerpVectors(mid, base, k); b.rotation.z = phi*k; });
  const dm = new THREE.MeshStandardMaterial({ color:0xffffff, transparent:true, opacity:0.7, roughness:0.05 });
  for (let i=0;i<3;i++) {
    const d = new THREE.Mesh(sphereGeo, dm); d.scale.setScalar(C(0.18)); APP.add(d);
    const y0 = spout.y, y1 = beaker.position.y + Math.max(surfaceY(), BK.bottom);
    await tween(0.35, k => d.position.set(spout.x, lerp(y0, y1, k*k), spout.z), t=>t);
    APP.remove(d); if (LAB.V) spawnSplash(3, 0, surfaceY(), 0);
  }
  dm.dispose();
  await tween(0.45, k => { b.rotation.z = phi*(1-k); b.position.lerpVectors(base, mid, k); });
  await tween(0.5, k => b.position.lerpVectors(mid, b.userData.home, k));
}

/* =====================================================================
   СИМУЛЯТСИЯ (ҳар кадр)
   ===================================================================== */
let bubbleAcc = 0, boilAcc = 0, smokeAcc = 0, flameAcc = 0, lastLcd = -1, simTime = 0;
const COPPER = new THREE.Color(0x9a4a26);
function simulate(dt) {
  simTime += dt;
  // ҳарорат
  const active = Math.abs(LAB.target - 22) > 0.5;
  const k = active ? 0.32 : 0.025;
  LAB.T += clamp((LAB.target - LAB.T)*k*dt, -5*dt, 5*dt);
  LAB.T = clamp(LAB.T, -10, 100);
  const wasFrozen = LAB.frozen;
  LAB.frozen = LAB.V > 0 && LAB.T <= 0;
  if (LAB.frozen && !wasFrozen && LAB.rx && LAB.rx.p < 1) toast(L.wFrozen);
  LAB.boiling = LAB.V > 0 && LAB.T >= 97;
  // плита
  const plateT = LAB.target > 22 ? LAB.target : 22;
  plateHotT = lerp(plateHotT, plateT, Math.min(1, dt*1.5));
  plateGlowMat.opacity = clamp((plateHotT-24)/76, 0, 1) * 0.55;
  plateKnob.rotation.y = -clamp((plateT-22)/78,0,1) * Math.PI*1.5;
  if (Math.round(plateT) !== lastLcd) { lastLcd = Math.round(plateT); plateSetT = plateT; plateLcdTex.userData.redraw(); }

  // реаксия
  const rx = LAB.rx;
  if (rx && rx.p < 1 && rx.mObj) {
    const f = LAB.frozen ? 0 : Math.pow(2, (LAB.T - 22)/10);
    const durEff = rx.def.dur * Math.cbrt(rx.mObj.m0 / REAG[rx.metal].def);
    const dp = Math.min(1 - rx.p, dt/durEff * f * (0.35 + 0.65*(1 - rx.p)));
    if (dp > 0) {
      rx.p += dp; const dxi = dp * rx.xiMax, s = LAB.sol;
      rx.mObj.m = Math.max(0, rx.mObj.m - rx.nuM*dxi*MM[rx.metal]);
      if (['HCl','H2SO4','CH3COOH'].includes(rx.def.R[1][0])) s.H = Math.max(0, s.H - 2*dxi);
      if (rx.def.R[1][0]==='CuSO4') s.Cu = Math.max(0, s.Cu - dxi);
      for (const [pf, nu] of rx.def.P) {
        const n = nu*dxi;
        if (pf==='KOH' || pf==='NaOH') s.OH += n;
        else if (pf==='Ca(OH)2') { s.CaOH2 += n; s.OH += 2*n; }
        else if (pf==='Mg(OH)2') s.Mg += n;
        else if (pf==='FeCl2' || pf==='FeSO4') s.Fe += n;
        else if (pf==='Cu') rx.mObj.coat = Math.min(1, rx.mObj.coat + n/(rx.xiMax*0.25));
        else if (pf==='H2') LAB.h2 += n*VM*1000;
      }
      LAB.T = Math.min(100, LAB.T + rx.dT*dp);
      // пуфакҳо: ҳаҷми H₂ дар як сония
      const hasH2 = rx.def.P.some(p=>p[0]==='H2');
      const mlps = hasH2 ? dxi*VM*1000/dt : 0;
      bubbleAcc += Math.min(QUAL==='low'?60:140, mlps/0.05) * dt;
      if (rx.def.vis.fizz) bubbleAcc += 12*dt*(1-rx.p);
    }
    if (rx.p >= 1 - 1e-6) { rx.p = 1; finishReaction(rx); }
  }
  // тахшон ва нейтрализатсия
  const s = LAB.sol, Vl = Math.max(LAB.V,1)/1000;
  if (s.OH > 1e-9 && s.H > 1e-9) { const y = Math.min(s.OH, s.H); s.OH -= y; s.H -= y; LAB.T = Math.min(100, LAB.T + 57.3*y*1000/(Math.max(LAB.V,1)*4.18)); } // нейтрализатсия: гармӣ
  if (s.OH > 1e-9 && s.Cu > 1e-9) {
    const x = Math.min(s.OH/2, s.Cu); s.OH -= 2*x; s.Cu -= x; s.CuOH2 += x; if (s.CaOH2 > 0) s.CaOH2 = Math.max(0, s.CaOH2 - x);
    s.cloud = Math.min(1, s.cloud + x/Vl/0.02); s.cloudCol = 0x6badf2; pptMat.color.setHex(0x4f9be0);
    if (rx) { rx.pptAcc += x/rx.pptUnit; const n = Math.floor(rx.pptAcc); if (n>0) { rx.pptAcc -= n; spawnPpt(n); } }
    else pptFrom(x, Vl);
  }
  // мубодилаи ионӣ: тахшинҳо (ҳар кадом бо ранги худ) — тадриҷан, то тахшин «афтад»
  const rate = Math.min(1, dt*2.5);
  const P = (x, col, tint, unitM) => { s.cloud = Math.min(1, s.cloud + x/Vl/unitM); s.cloudCol = tint; pptMat.color.setHex(col); pptFrom(x, Vl); };
  if (s.Fe3 > 1e-9 && s.OH > 1e-9) { const x = Math.min(s.Fe3, s.OH/3)*rate; s.Fe3 -= x; s.OH -= 3*x; P(x, 0x8a3f12, 0xa0521d, 0.015); }
  if (s.Ag > 1e-9 && s.Cl > 1e-9)  { const x = Math.min(s.Ag, s.Cl)*rate; s.Ag -= x; s.Cl -= x; P(x, 0xf3f2ec, 0xf4f4ef, 0.006); }
  if (s.Ag > 1e-9 && s.OH > 1e-9)  { const x = Math.min(s.Ag/2, s.OH/2)*rate; s.Ag -= 2*x; s.OH -= 2*x; P(x, 0x3a2a1e, 0x5a4232, 0.004); }
  if (s.Ag > 1e-9 && s.CO3 > 1e-9) { const x = Math.min(s.Ag/2, s.CO3)*rate; s.Ag -= 2*x; s.CO3 -= x; P(x, 0xeadfa8, 0xf1e8bd, 0.005); }
  if (s.Ba > 1e-9 && s.SO4 > 1e-9) { const x = Math.min(s.Ba, s.SO4)*rate; s.Ba -= x; s.SO4 -= x; P(x, 0xf7f7f4, 0xf6f6f3, 0.012); }
  if (s.CO3 > 1e-9 && s.H > 1e-9) { // гази CO₂ (пеш аз тахшинҳои карбонат)
    const x = Math.min(s.CO3, s.H/2)*Math.min(1, dt*0.9); s.CO3 -= x; s.H -= 2*x; LAB.co2 += x*VM*1000;
    gasAcc += Math.min(QUAL==='low'?50:120, x/Vl/0.00015/dt) * dt;
  }
  if (s.Ba > 1e-9 && s.CO3 > 1e-9) { const x = Math.min(s.Ba, s.CO3)*rate; s.Ba -= x; s.CO3 -= x; P(x, 0xf7f7f4, 0xf6f6f3, 0.012); }
  if (s.Cu > 1e-9 && s.CO3 > 1e-9) { const x = Math.min(s.Cu, s.CO3)*rate; s.Cu -= x; s.CO3 -= x; P(x, 0x3f9f8f, 0x5fb3a6, 0.012); }
  // органика: реаксияҳои сифатӣ (баъзеашон танҳо дар гармӣ)
  { const o = s.o, cx = s.cx, rO = Math.min(1, dt*1.2);
    if ((o.BR2||0) > 1e-9 && (o.OIL||0) > 1e-9) { const x = Math.min(o.BR2, o.OIL)*rO; o.BR2 -= x; o.OIL -= x; cx.oilBr += x; }
    if ((o.BR2||0) > 1e-9 && (o.PHEN||0) > 1e-9) { const x = Math.min(o.BR2/3, o.PHEN)*rO; o.BR2 -= 3*x; o.PHEN -= x; P(x, 0xf4f3ee, 0xf3f2ec, 0.004); }
    if ((o.KMNO4||0) > 1e-9 && (o.OIL||0) > 1e-9) { const x = Math.min(o.KMNO4, o.OIL)*rO*0.6; o.KMNO4 -= x; o.OIL -= 1.5*x; cx.mno2 += x; pptMat.color.setHex(0x6b4a22); pptFrom(x*3, Vl); }
    if ((o.I2||0) > 1e-9 && (o.STARCH||0) > 1e-9) { const x = Math.min(o.I2, o.STARCH)*Math.min(1, dt*2.5); o.I2 -= x; o.STARCH -= x; cx.iod += x; }
    if ((o.CUOH2||0) > 1e-9 && (o.GLY||0) > 1e-9) { const x = Math.min(o.CUOH2, o.GLY/2)*rO; o.CUOH2 -= x; o.GLY -= 2*x; cx.cuGly += x; }
    if ((o.CUOH2||0) > 1e-9 && (o.GLU||0) > 1e-9) { const x = Math.min(o.CUOH2, o.GLU)*rO; o.CUOH2 -= x; o.GLU -= x; cx.cuGlu += x; }
    if (cx.cuGlu > 1e-9 && LAB.T > 65) { const x = cx.cuGlu*Math.min(1, dt*0.25*(LAB.T-60)/20); cx.cuGlu -= x; cx.cu2o += x; pptMat.color.setHex(0xb8401a); pptFrom(x, Vl); }
    if ((o.CUOH2||0) > 1e-9 && (o.PROT||0) > 1e-9) { const x = Math.min(o.CUOH2, o.PROT)*rO; o.CUOH2 -= x; o.PROT -= x; cx.biuret += x; }
    if ((o.CUOH2||0) > 1e-9 && s.H > 1e-9) { const x = Math.min(o.CUOH2, s.H/2)*rO; o.CUOH2 -= x; s.H -= 2*x; s.Cu += x; }
    if ((o.TOL||0) > 1e-9 && (o.GLU||0) > 1e-9 && LAB.T > 55) { const x = Math.min(o.TOL/2, o.GLU)*Math.min(1, dt*0.3*(LAB.T-50)/25); o.TOL -= 2*x; o.GLU -= x; cx.mirror += 2*x; }
    if (s.Fe3 > 1e-9 && (o.PHEN||0) > 1e-9) { const x = Math.min(s.Fe3/4, o.PHEN/6)*rO; s.Fe3 -= 4*x; o.PHEN -= 6*x; cx.phenFe += x; }
    // «оинаи нуқрагин»: қабати нуқра дар девори стакан
    const mr = clamp(cx.mirror/Vl/0.004, 0, 1); mirrorMesh.visible = mr > 0.01;
    if (mirrorMesh.visible) { const hh = Math.max(C(0.5), liqH() + C(0.4)); mirrorMat.opacity = mr*0.93; mirrorMesh.scale.set(BK.r*0.995, hh, BK.r*0.995); mirrorMesh.position.y = BK.bottom + hh/2; }
  }
  while (gasAcc >= 1 && LAB.V > 0) { gasAcc -= 1; const a = rnd(0,6.28), rr = Math.sqrt(Math.random())*BK.r*0.85;
    spawnBubble(Math.cos(a)*rr, BK.bottom + liqH()*rnd(0.05,0.6), Math.sin(a)*rr, C(rnd(0.05,0.16)), 1.3); }
  if (s.cloud > 0) s.cloud = Math.max(0, s.cloud - dt*0.035);

  updateMetals(dt);
  // пуфакҳо аз металл
  const mo = rx?.mObj;
  while (bubbleAcc >= 1 && mo && mo.m > 0 && LAB.V > 0) {
    bubbleAcc -= 1;
    const sz = Math.max(C(0.25), mo.sc*C(0.8));
    const big = rx.def.vis.float ? 1.5 : 1;
    spawnBubble(mo.x + rnd(-sz,sz), Math.min(mo.y + rnd(0, sz), surfaceY()-C(0.1)), mo.z + rnd(-sz,sz), C(rnd(0.04,0.13))*big, rx.def.vis.float?0.5:1);
  }
  if (!mo || mo.m <= 0) bubbleAcc = 0;
  // ҷӯшидан
  if (LAB.boiling && !LAB.frozen) {
    boilAcc += (QUAL==='low'?25:55)*dt;
    while (boilAcc >= 1) { boilAcc--; const a = rnd(0,6.28), rr = Math.sqrt(Math.random())*BK.r*0.9;
      spawnBubble(Math.cos(a)*rr, BK.bottom + C(0.1), Math.sin(a)*rr, C(rnd(0.08,0.3)), 1.5); }
  }
  if (LAB.V > 0 && LAB.T > 60 && !RM) {
    if (Math.random() < (LAB.T-60)/40 * dt * 14) spawnSprite(steams, rnd(-0.5,0.5)*rIn(surfaceY()), surfaceY()+C(0.5), rnd(-0.5,0.5)*rIn(surfaceY()), C(rnd(1.5,3)), rnd(2,3.5), { vy:C(rnd(2,4)) });
  }
  updateParticles(dt);
  updateLiquidColor();
  // буғи ороишии колбаҳо
  for (const sp of decoSteam) {
    const u = sp.userData; u.life += dt;
    if (u.life < 0) { sp.visible = false; continue; }
    if (u.life > 3.2 || !sp.visible) { const src = u.src; sp.visible = true; u.life = u.life > 3.2 ? -rnd(0,0.8) : u.life; sp.position.set(src.x + rnd(-0.005,0.005), src.y, src.z + rnd(-0.005,0.005)); }
    const t = Math.max(0, u.life)/3.2;
    sp.position.y += dt*0.06; sp.position.x += Math.sin(simTime*1.3 + u.life*3)*dt*0.01;
    sp.scale.setScalar(0.03 + t*0.12); sp.material.opacity = Math.sin(t*Math.PI)*(isDark?0.18:0.28);
  }
}
let gasAcc = 0, llPptAcc = 0;
const mirrorMat = new THREE.MeshStandardMaterial({ color:0xe4e8ec, metalness:1, roughness:0.06, transparent:true, opacity:0, depthWrite:false, side:THREE.DoubleSide });
const mirrorMesh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 48, 1, true), mirrorMat); mirrorMesh.visible = false; mirrorMesh.renderOrder = 7; beaker.add(mirrorMesh);
/** Зарраҳои тахшин барои реаксияҳои маҳлул + маҳлул (бе металл) */
function pptFrom(x, Vl) { llPptAcc += x/Vl/0.0003; const n = Math.min(40, Math.floor(llPptAcc)); if (n > 0) { llPptAcc -= n; spawnPpt(n); } }
function fastForward(cond, maxSec) { for (let t=0; t<maxSec && !cond(); t+=0.05) simulate(0.05); }
function finishReaction(rx) {
  if (rx.done) return; rx.done = true;
  const mo = rx.mObj;
  if (rx.def.vis.pop && !rx.popped) { rx.popped = true; doPop(mo); }
  if (mo && mo.m < 1e-4 && !rx.def.vis.coat) {
    tween(0.4, k => mo.mesh.scale.setScalar(Math.max(0.001, mo.mesh.scale.x*(1-k)))).then(()=>{ if (mo.m >= 1e-4) return; disposeMetal(mo); if (LAB.metal===mo) LAB.metal = null; refreshAmounts(); });
  }
}
function doPop(mo) {
  const y = surfaceY();
  flashLight.position.set(mo?mo.x:0, y + C(1), mo?mo.z:0); flashLight.intensity = 30;
  tween(0.5, k => flashLight.intensity = 30*(1-k));
  spawnSplash(QUAL==='low'?12:30, mo?mo.x:0, y, mo?mo.z:0);
  for (let i=0;i<12;i++) spawnSprite(smokes, (mo?mo.x:0)+C(rnd(-1,1)), y + C(rnd(0.5,2)), (mo?mo.z:0)+C(rnd(-1,1)), C(rnd(1.5,3)), rnd(1.5,3), { vy:C(rnd(2,5)), op:0.5 });
  popSound(0.6); toast('💥 ' + L.pop);
  if (!RM) { const p0 = camera.position.clone(); tween(0.35, (k,lin) => { const a = (1-lin)*0.004; camera.position.set(p0.x + rnd(-a,a), p0.y + rnd(-a,a), p0.z + rnd(-a,a)); }, t=>t); }
}
function updateMetals(dt) {
  const sY = surfaceY(), rx = LAB.rx;
  for (const mo of [LAB.metal, LAB.metal2]) {
    if (!mo) continue;
    const reacting = rx && rx.mObj === mo && rx.p < 1 && !LAB.frozen;
    const vis = rx && rx.mObj === mo ? rx.def.vis : {};
    mo.sc = mo.sc0 * Math.cbrt(Math.max(0, mo.m) / mo.m0);
    if (vis.coat || mo.coat > 0) mo.sc = mo.sc0 * Math.cbrt(Math.max(mo.m / mo.m0, 0.75)); // металл бо мис иваз мешавад, шакл мемонад
    // гӯлача (K, Na) — шакли курашакл
    if (vis.ball && reacting && !mo.ball && LAB.V > 0 && mo.y <= sY + C(0.5)) {
      mo.ball = true; const r = C(0.55)*mo.sc0;
      mo.ballGeo = new THREE.SphereGeometry(1, 20, 14); mo.mesh.geometry = mo.ballGeo; mo.ballR = C(0.55);
      mo.mat.color.set(0xe8ecf0); mo.mat.roughness = 0.15;
    }
    const size = mo.ball ? mo.ballR*mo.sc : C(0.4)*mo.sc;
    if (LAB.V > 0 && vis.float && mo.m > 0) {
      const ty = sY - size*0.35;
      if (mo.y > ty) { mo.vy -= C(60)*dt; mo.y += mo.vy*dt; if (mo.y <= ty) { mo.y = ty; mo.vy = 0; if (!mo.inLiquid) { spawnSplash(8, mo.x, sY, mo.z); mo.inLiquid = true; } } }
      else { mo.y = lerp(mo.y, ty, Math.min(1, dt*6)); }
      if (reacting) {
        const acc = C(rx.def.vis.flicker ? 22 : 30);
        mo.vx += rnd(-acc,acc)*dt*3; mo.vz += rnd(-acc,acc)*dt*3;
        mo.vx *= 0.97; mo.vz *= 0.97;
        mo.x += mo.vx*dt; mo.z += mo.vz*dt;
        const lim = Math.max(0, rIn(mo.y)*0.78 - size), d = Math.hypot(mo.x, mo.z) || 1e-6;
        if (d > lim) { mo.x *= lim/d; mo.z *= lim/d; mo.vx *= -0.6; mo.vz *= -0.6; }
        mo.mesh.rotation.y += dt*6;
      }
    } else {
      const floorY = BK.bottom;
      if (mo.y > floorY) {
        const inL = LAB.V > 0 && mo.y < sY;
        if (inL && !mo.inLiquid) { mo.inLiquid = true; spawnSplash(6, mo.x, sY, mo.z); mo.vy *= 0.25; }
        mo.vy -= (inL ? C(25) : C(400))*dt; if (inL) mo.vy *= 0.92;
        if (LAB.V > 0 && !inL && mo.y + mo.vy*dt < sY && !mo.inLiquid) { mo.inLiquid = true; spawnSplash(6, mo.x, sY, mo.z); mo.vy *= 0.25; }
        mo.y = Math.max(floorY, mo.y + mo.vy*dt);
        if (mo.y === floorY) mo.vy = 0;
      }
    }
    mo.mesh.position.set(mo.x, mo.y, mo.z);
    const s = mo.ball ? mo.ballR*mo.sc : mo.sc; mo.mesh.scale.setScalar(Math.max(0.0001, s));
    if (mo.ball) mo.mesh.position.y = mo.y;
    if (mo.coat > 0) { mo.mat.color.copy(mo.mat.userData.base).lerp(COPPER, mo.coat); mo.mat.roughness = lerp(0.35, 0.85, mo.coat); mo.mat.metalness = lerp(0.9, 0.35, mo.coat); }
    // шуъла ва дуд
    if (reacting && vis.flame && mo.m > 0 && LAB.V > 0) {
      flameLight.color.set(vis.flame); flameLight.position.set(mo.x, mo.y + C(1.2), mo.z);
      const fl = vis.flicker ? (Math.random() < 0.3 ? 0.2 : 1) : rnd(0.75, 1);
      flameLight.intensity = 0.45*fl*Math.min(1, mo.sc*1.5);
      flameAcc += dt*(QUAL==='low'?20:45);
      while (flameAcc >= 1) { flameAcc--; const sp = spawnSprite(flames, mo.x + C(rnd(-0.3,0.3)), mo.y + size, mo.z + C(rnd(-0.3,0.3)), C(rnd(0.8,1.6))*Math.min(1.4, 0.6+mo.sc), rnd(0.25,0.5), { vy:C(rnd(5,9)), flame:true });
        if (sp) { sp.material.color.set(vis.flame); sp.material.opacity = vis.flicker && Math.random()<0.3 ? 0.2 : 1; } }
    }
    if (reacting && vis.smoke && LAB.V > 0) {
      smokeAcc += dt*(QUAL==='low'?6:14)*vis.smoke;
      while (smokeAcc >= 1) { smokeAcc--; spawnSprite(smokes, mo.x + C(rnd(-0.5,0.5)), sY + C(1.5), mo.z + C(rnd(-0.5,0.5)), C(rnd(1,2)), rnd(1.6,3), { vy:C(rnd(2,4)), op:0.32 }); }
      if (vis.splash && Math.random() < dt*6) spawnSplash(2, mo.x, sY, mo.z);
    }
  }
  if (!(rx && rx.p < 1 && rx.def.vis.flame) || LAB.frozen) flameLight.intensity = Math.max(0, flameLight.intensity - dt*30);
}
function updateParticles(dt) {
  const sY = surfaceY();
  // пуфакҳо
  for (let i = bubbleData.length-1; i >= 0; i--) {
    const b = bubbleData[i];
    if (LAB.frozen) continue;
    b.life += dt; const sp = (C(3) + b.s*14) * b.vy;
    b.y += sp*dt; b.x += Math.sin(b.life*9 + b.ph)*C(0.25)*dt; b.z += Math.cos(b.life*7 + b.ph)*C(0.25)*dt;
    { const lim = rIn(b.y)*0.9 - b.s, d = Math.hypot(b.x, b.z); if (d > lim && d > 0) { const k = Math.max(0, lim)/d; b.x *= k; b.z *= k; } } // дар колба ва пробирка аз девор намебарояд
    if (b.y >= sY - b.s*0.5 || LAB.V <= 0) { bubbleData[i] = bubbleData[bubbleData.length-1]; bubbleData.pop(); }
  }
  bubbles.count = bubbleData.length;
  for (let i=0;i<bubbleData.length;i++) { const b = bubbleData[i]; const g = 1 + Math.min(0.5, b.life*0.2);
    _m4.makeScale(b.s*g, b.s*g*0.92, b.s*g); _m4.setPosition(b.x, b.y, b.z); bubbles.setMatrixAt(i, _m4); }
  bubbles.instanceMatrix.needsUpdate = true;
  // тахшон
  for (let i=0;i<pptData.length;i++) {
    const p = pptData[i];
    if (!p.rest) { p.y -= C(0.9)*dt*(0.6+Math.random()*0.8); p.x += Math.sin(simTime*2+i)*C(0.05)*dt;
      const floorY = BK.bottom + p.s*0.8 + C(0.12)*Math.max(0, 1 - Math.hypot(p.x,p.z)/BK.r);
      if (p.y <= floorY) { p.y = floorY; p.rest = true; } }
    _q.setFromEuler(new THREE.Euler(p.rx, p.ry, 0)); _m4.compose(_v.set(p.x,p.y,p.z), _q, _s.setScalar(p.s)); ppt.setMatrixAt(i, _m4);
  }
  ppt.count = pptData.length; ppt.instanceMatrix.needsUpdate = true;
  // пошиш
  for (let i = splashData.length-1; i >= 0; i--) {
    const p = splashData[i]; p.life += dt; p.vy -= C(60)*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.z += p.vz*dt;
    if ((p.vy < 0 && p.y < sY) || p.life > 1.6) { splashData[i] = splashData[splashData.length-1]; splashData.pop(); }
  }
  splash.count = splashData.length;
  for (let i=0;i<splashData.length;i++) { const p = splashData[i]; _m4.makeScale(p.s,p.s,p.s); _m4.setPosition(p.x,p.y,p.z); splash.setMatrixAt(i,_m4); }
  splash.instanceMatrix.needsUpdate = true; splashMat.color.copy(liquidMat.color);
  // спрайтҳо
  for (const pool of [flames, smokes, steams]) for (const sp of pool) {
    if (!sp.visible) continue; const u = sp.userData; u.life += dt; const t = u.life/u.max;
    if (t >= 1) { sp.visible = false; continue; }
    sp.position.y += (u.vy||0)*dt;
    if (u.flame) { sp.scale.setScalar(u.s0*(1-t*0.6)); sp.material.opacity *= 0.97; }
    else { sp.position.x += Math.sin(u.life*2)*C(0.3)*dt; sp.scale.setScalar(u.s0*(1+t*2.2)); sp.material.opacity = Math.sin(t*Math.PI)*(u.op||0.35); }
  }
}

/* =====================================================================
   ИНТЕРФЕЙС
   ===================================================================== */
const hudT = $('#hudT'), hudH2 = $('#hudH2'), hudV = $('#hudV');
function updateHud() {
  const t = Math.round(LAB.T);
  hudT.textContent = L.hudT(t) + (LAB.boiling ? ' · '+L.boil : LAB.frozen ? ' · '+L.frozen : '');
  hudT.className = 'chip' + (LAB.T >= 45 ? ' hot' : LAB.T <= 5 ? ' cold' : '');
  hudH2.textContent = L.hudH2(fmt(LAB.h2, 0));
  hudV.textContent = L.hudV(fmt(LAB.V,0), BK.size);
  $('#tempVal').textContent = `${t} °C → ${Math.round(LAB.target)} °C`;
}
function toast(msg, cls='') {
  const box = $('#toast'); const el = document.createElement('div'); el.className = 'toast ' + cls; el.textContent = msg;
  box.appendChild(el); while (box.children.length > 3) box.firstChild.remove();
  setTimeout(()=>el.remove(), cls==='warn' ? 4200 : 2800);
}
function setTarget(t) {
  LAB.target = clamp(t, -10, 100); $('#tempRange').value = LAB.target; updateHud();
  if (plateDlg.open) syncPlateDlg();
}
function el(tag, attrs={}, html='') { const e = document.createElement(tag); for (const [k,v] of Object.entries(attrs)) { if (k==='on') for (const [ev,fn] of Object.entries(v)) e.addEventListener(ev, fn); else e.setAttribute(k, v); } if (html) e.innerHTML = html; return e; }

// Сатрҳои статикӣ
document.title = L.appTitle;
$('#ovText').textContent = L.loading;
$('#lblNow').textContent = L.now; $('#lblObs').textContent = L.observe;
$('#nbTitle').textContent = '📓 ' + L.nbTitle; $('#nbEmpty').textContent = L.nbEmpty;
$('#hBeaker').textContent = '🥛 ' + L.hBeaker;
$('#hTemp').textContent = '🌡 ' + L.hTemp; $('#hQual').textContent = '🖥 ' + L.hQual;
$('#plateH').textContent = L.plateTitle; $('#guideH').textContent = L.bGuide; $('#guideClose').textContent = L.bClose;
stageEl.setAttribute('aria-label', L.stageLabel);

// Тугмаҳои намуд
const viewBar = $('#viewBar');
const VIEWS = [['inside', L.vInside, '🔬'], ['table', L.vTable, '🧪'], ['shelf', L.vShelf, '🗄'], ['room', L.vRoom, '🏫'], ['flame', 'Мизи 2: шӯъла', '🔥'], ['titr', 'Мизи 2: pH', '🧫']];
const viewBtns = {};
// Тугмаҳои намуд зери саҳна дигар нестанд: «Дарун», «Миз», «Ҳуҷра», «Мизи 2» — дар дохили 3D (HUD); шкаф — клик ба дари ҷевон. Тугмаҳои 1–6 кор мекунанд.
$('#hudTable').addEventListener('click', ()=>setView('table'));
$('#hudInside').addEventListener('click', ()=>setView('inside'));
$('#hudRoom').addEventListener('click', ()=>setView('room'));
$('#hudShelf').addEventListener('click', ()=>setView('shelf'));
const btnReal = el('button', { class:'btn', type:'button', on:{ click:()=> PT.active ? stopPT() : startPT() } }, `✨ ${L.vReal}`); viewBar.appendChild(btnReal);
const btnDark = el('button', { class:'ico sep', type:'button', on:{ click:()=>setDark(!isDark) } }); $('#stepBtns').appendChild(btnDark); // равшан/торик — дар сутуни нишонаҳои 3D
viewBar.appendChild(el('span', { class:'spacer' }));
const btnFull = el('button', { class:'btn', type:'button', on:{ click:toggleFull } }, `⛶ ${L.vFull}`); viewBar.appendChild(btnFull);
/* Экрани пурра — дар телефон мисли бозӣ: тамоми экран + ҳолати уфуқӣ.
   Android: Fullscreen API + screen.orientation.lock('landscape').
   iPhone (Fullscreen API барои элементҳо нест): «экрани пурраи CSS» + ишора барои гардондани телефон. */
const isTouch = matchMedia('(pointer:coarse)').matches;
let pseudoFull = false;
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
const inFull = () => !!fsEl() || pseudoFull;
const fsIn = el('button', { class:'fs-in', type:'button', title:L.vFull, 'aria-label':L.vFull, on:{ click:()=>toggleFull() } });
stageEl.appendChild(fsIn);
const rotHint = el('div', { class:'rot-hint', role:'status' });
rotHint.innerHTML = `<div class="rh-box"><div class="rh-phone" aria-hidden="true"></div><b>Телефонро уфуқӣ гардонед</b><span>ё тугмаи «↻ Гардондан»-ро пахш кунед — лаборатория худаш мегардад</span><div class="rh-btns"><button type="button" class="rh-rot">↻ Гардондан</button><button type="button" class="rh-ok">Ҳамин тавр</button></div></div>`;
rotHint.querySelector('.rh-ok').addEventListener('click', ()=>stageEl.classList.add('rh-off'));
rotHint.querySelector('.rh-rot').addEventListener('click', ()=>{ stageEl.classList.add('rh-off'); toggleRotate(); });
stageEl.appendChild(rotHint);
const fsRot = el('button', { class:'fs-rot', type:'button', title:'Гардондан', 'aria-label':'Гардондани экран (уфуқӣ / амудӣ)', on:{ click:()=>toggleRotate() } });
stageEl.appendChild(fsRot);

/* ── Гардондан (↻): Android — screen.orientation.lock; iPhone — саҳна бо CSS 90° гардонда мешавад ──
   Ҳангоми гардиши CSS мавқеи ламс (clientX/Y) ва getBoundingClientRect ба координатаҳои дохилии саҳна
   табдил дода мешаванд — OrbitControls, кашидани зарфҳо ва тугмаҳо дуруст кор мекунанд. */
let cssRot = false;
const isPortrait = () => innerHeight > innerWidth;
async function toggleRotate() {
  if (!inFull()) await enterFull();
  if (cssRot) { setCssRot(false); return; }
  const want = isPortrait() ? 'landscape' : 'portrait';
  if (fsEl() && screen.orientation?.lock) {
    try { await screen.orientation.lock(want); stageEl.classList.add('rh-off'); return; } catch (e) { /* дастгоҳ иҷозат намедиҳад — CSS */ }
  }
  if (isPortrait()) setCssRot(true);
}
function placeRot() {
  if (!cssRot) { stageEl.style.removeProperty('width'); stageEl.style.removeProperty('height'); stageEl.style.removeProperty('left'); return; }
  const W = document.documentElement.clientWidth, H = innerHeight;
  stageEl.style.setProperty('width', H + 'px', 'important'); stageEl.style.setProperty('height', W + 'px', 'important');
  stageEl.style.setProperty('left', W + 'px', 'important');
}
function setCssRot(on) {
  cssRot = on; document.body.classList.toggle('lab-rot', on); fsRot.classList.toggle('on', on);
  placeRot(); requestAnimationFrame(resize);
}
addEventListener('resize', () => {
  if (cssRot && !isPortrait()) setCssRot(false); // телефонро худаш гардонд — гардиши CSS лозим нест
  else if (cssRot) placeRot();
});
(function patchRotatedCoords() {
  const inStage = (n) => n && n.nodeType === 1 && (n === stageEl || stageEl.contains(n));
  const W = () => document.documentElement.clientWidth;
  const proto = MouseEvent.prototype;
  // getter-ҳои аслиро пеш аз иваз нигоҳ медорем (вагарна clientY getter-и аллакай ивазшудаи clientX-ро мегирад)
  const orig = {};
  for (const k of ['clientX', 'clientY', 'pageX', 'pageY']) orig[k] = Object.getOwnPropertyDescriptor(proto, k);
  for (const [k, isX] of [['clientX', true], ['clientY', false], ['pageX', true], ['pageY', false]]) {
    const d = orig[k]; if (!d || !d.get) continue;
    const dy = orig[k.replace('X', 'Y')], dx = orig[k.replace('Y', 'X')];
    Object.defineProperty(proto, k, { configurable: true, get() {
      if (!cssRot || !inStage(this.target)) return d.get.call(this);
      // экран → дохили саҳна: x = sy, y = W − sx
      return isX ? dy.get.call(this) : W() - dx.get.call(this);
    } });
  }
  const gbr = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function () {
    const r = gbr.call(this);
    if (!cssRot || !inStage(this)) return r;
    const w = W(), xs = [r.top, r.bottom], ys = [w - r.left, w - r.right];
    const left = Math.min(...xs), top = Math.min(...ys), width = Math.abs(xs[1] - xs[0]), height = Math.abs(ys[1] - ys[0]);
    return { x: left, y: top, left, top, width, height, right: left + width, bottom: top + height, toJSON() { return this; } };
  };
})();
async function enterFull() {
  // Тамоми саҳифа ба экрани пурра мегузарад (на худи саҳна): Chrome ба элементи :fullscreen transform-ро манъ мекунад,
  // ва гардиши CSS (↻) кор намекард. Саҳна бо синфи .is-full тамоми экранро мегирад.
  const t = document.documentElement, req = t.requestFullscreen || t.webkitRequestFullscreen;
  let ok = false;
  if (req) { try { await req.call(t, { navigationUI:'hide' }); ok = !!fsEl(); } catch (e) { ok = false; } }
  if (!ok) { pseudoFull = true; document.body.classList.add('lab-pf'); }
  stageEl.classList.add('is-full'); stageEl.classList.remove('rh-off');
  if (isTouch && screen.orientation?.lock) { try { await screen.orientation.lock('landscape'); } catch (e) { /* iPhone ё браузер иҷозат намедиҳад */ } }
  updFull();
}
function exitFull() {
  if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  pseudoFull = false; document.body.classList.remove('lab-pf');
  if (cssRot) setCssRot(false);
  try { screen.orientation?.unlock?.(); } catch (e) { /* */ }
  stageEl.classList.remove('is-full'); updFull();
}
function toggleFull() { inFull() ? exitFull() : enterFull(); }
function updFull() {
  const on = inFull();
  btnFull.innerHTML = `⛶ ${on ? L.vFullExit : L.vFull}`;
  fsIn.classList.toggle('on', on); fsIn.title = on ? L.vFullExit : L.vFull; fsIn.setAttribute('aria-label', fsIn.title);
  requestAnimationFrame(resize);
}
const onFsChange = () => { if (!fsEl() && !pseudoFull) { stageEl.classList.remove('is-full'); if (cssRot) setCssRot(false); try { screen.orientation?.unlock?.(); } catch (e) { /* */ } } updFull(); };
document.addEventListener('fullscreenchange', onFsChange);
document.addEventListener('webkitfullscreenchange', onFsChange);
addEventListener('keydown', (e)=>{ if (e.key === 'Escape' && pseudoFull) exitFull(); });
addEventListener('orientationchange', ()=>setTimeout(resize, 250));

// Тугмаҳои қадамҳо
const stepBtns = $('#stepBtns');
// Якхела: тугмаҳои мудаввари хурд бо нишона; номашон — дар title ва aria-label
const icoBtn = (label, svg, fn) => el('button', { class:'ico', type:'button', title:label, 'aria-label':label, on:{ click:fn } }, svg);
const bStart = icoBtn(L.bStart, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>', ()=>startExp(curExp));
const bNext = icoBtn(L.bNext, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5v14l9-7z" fill="currentColor"/><path d="M18 5v14"/></svg>', nextStep);
const bReset = icoBtn(L.bReset, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>', ()=>{ resetLab(); if (EXP.active) { EXP.step = 0; EXP.done = false; renderStep(); } toast(L.bReset + ' ✓'); });
const bGuide = icoBtn(L.bGuide, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19V5a2 2 0 0 1 2-2h12v18H7a2 2 0 0 1-2-2z"/><path d="M5 19a2 2 0 0 1 2-2h12"/><path d="M9 7h6"/></svg>', openGuide);
stepBtns.prepend(bStart, bNext, bReset, bGuide); // равшан/торик (btnDark) дар охир мемонад

// Рӯйхати таҷрибаҳо
const EXPS = [
  { setup:{ size:250, amt:{ HCl:100, Zn:1.0 } }, steps:[
    { target:'HCl', act:()=>transfer('HCl'), done:()=>has('HCl') },
    { target:'Zn', act:()=>transfer('Zn'), done:()=>has('Zn') },
    { target:'plate', act:()=>setTarget(60), done:()=>LAB.T >= 58 },
    { final:true } ] },
  { setup:{ size:250, amt:{ H2O:150, K:0.3 } }, steps:[
    { target:'H2O', act:()=>transfer('H2O'), done:()=>has('H2O') },
    { target:'PHPH', act:()=>transfer('PHPH'), done:()=>LAB.ind },
    { target:'K', act:()=>transfer('K'), done:()=>has('K') && LAB.rx && LAB.rx.p > 0.5 },
    { final:true } ] },
  { setup:{ size:250, amt:{ H2O:150, Ca:0.5 } }, steps:[
    { target:'H2O', act:()=>transfer('H2O'), done:()=>has('H2O') },
    { target:'Ca', act:()=>transfer('Ca'), done:()=>has('Ca') && LAB.rx && LAB.rx.p > 0.3 },
    { target:'PHPH', act:()=>transfer('PHPH'), done:()=>LAB.ind },
    { final:true } ] },
  { setup:{ size:250, amt:{ CuSO4:120, Fe:2.0 } }, steps:[
    { target:'CuSO4', act:()=>transfer('CuSO4'), done:()=>has('CuSO4') },
    { target:'Fe', act:()=>transfer('Fe'), done:()=>has('Fe') },
    { target:'beaker', act:()=>fastForward(()=>LAB.rx && LAB.rx.p >= 0.3, 90), done:()=>LAB.rx && LAB.rx.p >= 0.3 },
    { final:true } ] },
  { setup:{ size:250, amt:{ H2O:150, Na:0.3 } }, steps:[
    { target:'H2O', act:()=>transfer('H2O'), done:()=>has('H2O') },
    { target:'PHPH', act:()=>transfer('PHPH'), done:()=>LAB.ind },
    { target:'Na', act:()=>transfer('Na'), done:()=>has('Na') && LAB.rx && LAB.rx.p > 0.5 },
    { final:true } ] },
  { setup:{ size:250, amt:{ H2O:150, Mg:0.3 } }, steps:[
    { target:'H2O', act:()=>transfer('H2O'), done:()=>has('H2O') },
    { target:'PHPH', act:()=>transfer('PHPH'), done:()=>LAB.ind },
    { target:'Mg', act:()=>transfer('Mg'), done:()=>has('Mg') },
    { target:'plate', act:()=>setTarget(90), done:()=>LAB.T >= 88 },
    { final:true } ] }
];
const EXP = { idx:-1, active:false, step:0, done:false, advTimer:0 };

/* ---------------- Реактивҳо дар даруни шкаф (ҷевони шишагӣ, девори қафо, рост): аввал аз шкаф ба миз гирифта мешаванд ---------------- */
// склянкаҳо — рафи болоӣ (1,6 м), металлҳо — рафи поёнӣ (1,24 м); координатаҳои маҳаллии ҷевон
const CAB_SPOT = { H2O:[-0.45,1.604], HCl:[-0.3,1.604], CuSO4:[-0.15,1.604], PHPH:[0.0,1.604],
  NaOH:[0.15,1.604], H2SO4:[0.275,1.604], AgNO3:[0.4,1.604], BaCl2:[0.525,1.604], Na2CO3:[0.65,1.604], FeCl3:[0.775,1.604], NaCl:[0.9,1.604],
  // органика — сатҳи поёнии ҷевон (0,88)
  C2H5OH:[-0.9,0.88], CH3COOH:[-0.75,0.88], GLY:[-0.6,0.88], GLU:[-0.45,0.88], PHEN:[-0.3,0.88], STARCH:[-0.15,0.88], BR2:[0.0,0.88],
  I2:[0.15,0.88], KMNO4:[0.3,0.88], CUOH2:[0.45,0.88], TOL:[0.6,0.88], OIL:[0.75,0.88], PROT:[0.9,0.88],
  K:[-0.88,1.244], Na:[-0.75,1.244], Ca:[-0.62,1.244], Mg:[-0.49,1.244], Zn:[0.5,1.244], Fe:[0.65,1.244], Cu:[0.8,1.244] };
const CAB_IDS = Object.keys(CAB_SPOT);
function cabLocal(id, dz=0) { const [x,y] = CAB_SPOT[id]; return new THREE.Vector3(x, y, 0.17 + dz); }
function cabToApp(v) { const c = room.userData.cabinet; c.updateMatrixWorld(true); APP.updateMatrixWorld(true); return APP.worldToLocal(c.localToWorld(v)); }
function cabPos(id) { return cabToApp(cabLocal(id)); }
function setDoor(i, open, dur=0.45) {
  const d = room.userData.cabDoors[i]; d.open = open;
  const r0 = d.g.rotation.y, r1 = open ? d.sign * 1.75 : 0; // дар ба берун (ба тарафи ҳуҷра) кушода мешавад
  return tween(dur, k => { d.g.rotation.y = lerp(r0, r1, k); });
}
function toggleDoor(i) { popSound(0.05); const open = !room.userData.cabDoors[i].open; window.dispatchEvent(new CustomEvent('lab:door', { detail:{ i, open } })); return setDoor(i, open); }
const doorOf = id => Math.max(0, Math.min(3, Math.floor((CAB_SPOT[id][0] + 1) / 0.5)));
function cabDoor(id, open, dur=0.45) { return setDoor(doorOf(id), open, dur); }
function toCab(id) { const o = reagentObjs[id]; o.position.copy(cabPos(id)); o.rotation.set(0,0,0); o.userData.inCab = true; }
function allToCab() { CAB_IDS.forEach(toCab); }
function inCab(id) { return !!reagentObjs[id]?.userData.inCab; }
function neededIds() { const e = EXPS[EXP.idx]; return e ? e.steps.map(s=>s.target).filter(t => t && REAG[t]) : []; }
let fetching = false;
async function fetchReagent(id) {
  if (!inCab(id) || fetching) return false;
  fetching = true;
  const o = reagentObjs[id], p0 = o.position.clone(), pOut = cabToApp(cabLocal(id, 0.42)), p1 = o.userData.home.clone(), lift = U(0.45);
  const wasOpen = room.userData.cabDoors[doorOf(id)].open;
  if (!wasOpen) await cabDoor(id, true);                                       // дари шишагӣ кушода мешавад
  await tween(0.5, k => { o.position.lerpVectors(p0, pOut, k); });             // аз раф берун
  if (!wasOpen) cabDoor(id, false, 0.6);                                       // дар пӯшида мешавад
  await tween(1.5, k => { o.position.lerpVectors(pOut, p1, k); o.position.y += Math.sin(k*Math.PI)*lift; }); // ба миз
  o.userData.inCab = false; fetching = false;
  toast(`${REAG[id].f} (${L.sub[id]}) аз шкаф ба миз гузошта шуд`, 'ok');
  if (EXP.active && !EXP.done && neededIds().every(k => !inCab(k))) { setTimeout(()=>toast('Ҳамаи реактивҳои лозимӣ дар миз — таҷрибаро идома диҳед', 'ok'), 600); setView('table'); }
  renderStep();
  return true;
}
let curExp = -1;
const expList = $('#expList'); const expBtns = [];
L.exps.forEach((e, i) => { const b = el('button', { class:'btn', type:'button', 'aria-pressed':'false', on:{ click:()=>selectExp(i) } }, `<span class="num">${i+1}</span><span>${e.title}</span>`); expList.appendChild(b); expBtns.push(b); });
{ const b = el('button', { class:'btn', type:'button', 'aria-pressed':'false', on:{ click:()=>selectExp(-1) } }, `<span class="num">∞</span><span>${L.freeLab}</span>`); expList.appendChild(b); expBtns.push(b); }
// Дар паҳлӯ танҳо як тугма — «Ҳамаи реаксияҳо»; рӯйхат дар дохили 3D кушода мешавад
const rxOpen = el('button', { class:'btn', type:'button', id:'rxOpen', 'aria-haspopup':'dialog', 'aria-expanded':'false', on:{ click:()=>showRx(rxPanel.hidden) } });
const rxPanel = el('div', { id:'rxPanel', role:'dialog', 'aria-label':'Ҳамаи реаксияҳо' }, `<div class="rxh"><b>🧪 Ҳамаи реаксияҳо</b><button type="button" class="rxx" aria-label="Пӯшидан" title="Пӯшидан">✕</button></div>`);
rxPanel.hidden = true; rxPanel.append(expList); stageEl.append(rxOpen, rxPanel);
const RX_FLASK = '<svg class="rxf" viewBox="0 0 34 34" aria-hidden="true"><defs><linearGradient id="rxLiq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".55" stop-color="#a855f7"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs>'
  + '<path d="M9.2 22.5 13.4 15.6V11h7.2v4.6l4.2 6.9z" fill="url(#rxLiq)" opacity=".9"/>'
  + '<path d="M13.4 4.5h7.2M14.4 4.5v10.6L7.4 26.7A2.2 2.2 0 0 0 9.3 30h15.4a2.2 2.2 0 0 0 1.9-3.3l-7-11.6V4.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  + '<circle class="bub" cx="15" cy="25" r="1.4" fill="#fff"/><circle class="bub" cx="19" cy="26" r="1.1" fill="#fff"/><circle class="bub" cx="17" cy="23.5" r=".9" fill="#fff"/></svg>';
function rxLabel() {
  const sub = curExp >= 0 ? `${curExp+1}. ${L.exps[curExp].title}` : `<i class="live" aria-hidden="true"></i>${L.freeLab}`;
  rxOpen.innerHTML = `${RX_FLASK}<span class="rxt"><b>Ҳамаи реаксияҳо <span class="rxn">${L.exps.length}</span></b><small>${sub}</small></span><span class="rxa" aria-hidden="true">→</span>`;
  rxOpen.setAttribute('aria-label', `Ҳамаи реаксияҳо (${L.exps.length}). Ҳозир: ${curExp >= 0 ? L.exps[curExp].title : L.freeLab}`);
}
function showRx(on) {
  rxPanel.hidden = !on; rxOpen.hidden = on; rxOpen.setAttribute('aria-expanded', String(on));
  if (on) { stageEl.scrollIntoView?.({ block:'nearest', behavior: RM ? 'auto' : 'smooth' }); (expBtns[curExp < 0 ? expBtns.length-1 : curExp] || expBtns[0]).focus({ preventScroll:true }); }
}
rxPanel.querySelector('.rxx').addEventListener('click', () => { showRx(false); rxOpen.focus(); });
expList.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = expBtns.indexOf(b);
  showRx(false); if (k >= 0 && k < L.exps.length) startExp(k); }); // реаксия интихоб шуд — дарҳол дар 3D оғоз мешавад
rxPanel.addEventListener('keydown', e => { if (e.key === 'Escape') { showRx(false); rxOpen.focus(); } });
rxLabel();
function selectExp(i) {
  curExp = i; rxLabel(); EXP.active = false; EXP.idx = i; EXP.step = 0; EXP.done = false;
  expBtns.forEach((b,k)=>{ const on = (k === (i<0 ? expBtns.length-1 : i)); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  renderStep();
}
function startExp(i) {
  if (LAB.busy) { toast(L.wBusy,'warn'); return; }
  if (PT.active) stopPT();
  if (i !== curExp) selectExp(i);
  const e = EXPS[i];
  resetLab();
  allToCab();
  if (e) {
    if (BK.id !== String(e.setup.size)) setBeakerSize(e.setup.size, true);
    for (const [k,v] of Object.entries(e.setup.amt)) { AMOUNT[k] = v; updateSampleScale(k); }
    refreshAmounts();
    EXP.active = true; EXP.idx = i; EXP.step = 0; EXP.done = false;
    setView('shelf'); toast('Реактивҳои лозимиро аз шкаф гиред — ба онҳо клик кунед', 'ok');
  } else { EXP.active = false; }
  renderStep();
}
async function nextStep() {
  if (!EXP.active) { if (curExp >= 0) startExp(curExp); else toast(L.freeNow); return; }
  if (EXP.done) return;
  const st = EXPS[EXP.idx].steps[EXP.step];
  if (st.final) { finishExp(); return; }
  if (LAB.busy) { toast(L.wBusy); return; }
  if (st.target && inCab(st.target)) { if (curView !== 'shelf') setView('shelf'); await fetchReagent(st.target); return; }
  if (curView === 'shelf') setView('table'); // амал дар миз — камера ба миз
  if (!st.done()) await st.act();
}
function finishExp() {
  EXP.done = true; const t = L.exps[EXP.idx];
  addEntry({ title:`${L.conclusion}: ${t.title}`, tag:'✓', tagCls:'rx', eq:t.eq, rows:[[L.conclusion, t.steps[t.steps.length-1].obs]] });
  toast(L.expDone, 'ok'); renderStep();
}
function renderStep() {
  const prog = $('#stepProg'); prog.innerHTML = '';
  if (curExp < 0 || !EXPS[curExp]) {
    $('#expTitle').textContent = L.freeLab; $('#expEq').textContent = L.freeEq;
    $('#txtNow').textContent = L.freeNow; $('#txtObs').textContent = L.freeObs;
    bNext.disabled = true; outline.selectedObjects = []; return;
  }
  const t = L.exps[curExp], steps = t.steps;
  $('#expTitle').textContent = `${curExp+1}. ${t.title}`; $('#expEq').textContent = t.eq;
  bNext.disabled = !EXP.active || EXP.done;
  if (!EXP.active) { $('#txtNow').textContent = L.pressStart; $('#txtObs').textContent = steps[0].obs; outline.selectedObjects = []; return; }
  steps.forEach((s,i)=>prog.appendChild(el('span', { class:'dot' + (i < EXP.step || EXP.done ? ' done' : i===EXP.step ? ' cur' : ''), 'aria-hidden':'true' })));
  prog.appendChild(el('span', {}, EXP.done ? L.expDone : L.stepOf(EXP.step+1, steps.length)));
  const s = steps[EXP.step];
  $('#txtNow').textContent = EXP.done ? L.expDone : s.now; $('#txtObs').textContent = s.obs;
  const tg = EXPS[curExp].steps[EXP.step]?.target;
  if (!EXP.done && tg && inCab(tg)) $('#txtNow').textContent = `Аввал ${REAG[tg].f} (${L.sub[tg]})-ро аз шкаф гиред: тугмаи «${L.vShelf}» → ба он клик кунед.`;
  outline.selectedObjects = EXP.done || !tg ? [] : [tg==='plate' ? plate : tg==='beaker' ? beaker : reagentObjs[tg]];
}
function checkSteps(dt) {
  if (!EXP.active || EXP.done) return;
  const st = EXPS[EXP.idx].steps[EXP.step];
  if (!st.final && !LAB.busy && st.done()) {
    EXP.advTimer += dt;
    if (EXP.advTimer > 0.8) { EXP.advTimer = 0; EXP.step++; toast(L.stepDone, 'ok'); renderStep(); }
  } else EXP.advTimer = 0;
}
function openGuide() {
  const g = $('#guideBody');
  let html = `<ol>${L.guide.map(s=>`<li>${s}</li>`).join('')}</ol>`;
  if (curExp >= 0) { const t = L.exps[curExp]; html += `<h3 style="margin-top:8px">${t.title}</h3><p><b>${t.eq}</b></p><ol>${t.steps.map(s=>`<li><b>${s.now}</b><br><span class="small">${s.obs}</span></li>`).join('')}</ol>`; }
  g.innerHTML = html; $('#guideDlg').showModal();
}
$('#guideClose').addEventListener('click', ()=>$('#guideDlg').close());

// Стакан
const beakerSeg = $('#beakerSeg'); const beakerBtns = {};
for (const sz of [100,200,250,500,1000]) { const b = el('button', { class:'btn', type:'button', 'aria-pressed':'false', on:{ click:()=>setBeakerSize(sz) } }, `${sz}`); beakerSeg.appendChild(b); beakerBtns[sz] = b; }
/** Зарфро иваз мекунад. key: '100'…'1000' (стаканҳо) ё 'erlen', 'flask', 'cyl', 'tube' */
function setBeakerSize(key, silent=false) {
  if (LAB.busy) { toast(L.wBusy,'warn'); return; }
  key = String(key); if (!VESSELS[key]) return;
  const changed = key !== BK.id;
  buildBeaker(key);
  for (const [k,b] of Object.entries(beakerBtns)) { b.classList.toggle('on', k===key); b.setAttribute('aria-pressed', k===key); }
  const v = VESSELS[key], dd = String(v.d).replace('.',','), hh = String(v.h).replace('.',',');
  $('#beakerInfo').textContent = v.kind==='beaker' ? L.beakerInfo(dd, hh) : `${v.name}, ${v.cap} мл · диаметр ${dd} см × баландӣ ${hh} см`;
  for (const [id, r] of Object.entries(REAG)) if (r.kind==='liquid') AMOUNT[id] = Math.min(AMOUNT[id], v.cap);
  if (changed && !silent) { resetLab(true); toast(L.wBeakerSwap); }
  buildAmounts(); updateHud();
  window.dispatchEvent(new Event('lab:beaker'));
}

// Миқдори реактивҳо
const amtList = document.createElement('div'); const amtRows = {}; // панел аз саҳифа бардошта шуд: миқдор дар «Ҷевони реактивҳо» интихоб мешавад
// Ҳамаи реактивҳо якхела: [−] миқдор [+]. Қадам: маҳлул 10 мл, металл 0,1 г.
// Ҳамон реактивро боз ба стакан кашед — як ҳиссаи дигар илова мешавад ва реаксия пурзӯртар мегардад.
function buildAmounts() {
  amtList.innerHTML = '';
  amtList.appendChild(el('p', { class:'small', style:'margin:0 0 6px' }, '💡 ' + L.amtHint));
  for (const [id, r] of Object.entries(REAG)) {
    if (r.kind==='indicator') continue;
    const isM = r.kind==='metal';
    const min = isM ? 0.1 : 10, max = isM ? r.max : BK.size, step = isM ? 0.1 : 10;
    const row = el('div', { class:'amt' });
    const lab = el('span', { class:'sym', title:L.sub[id] }, FML[id]||id);
    const val = el('span', { class:'val', 'aria-live':'polite' });
    const inb = el('span', { class:'inb' });
    const set = v => { v = clamp(v, min, max); AMOUNT[id] = isM ? Math.round(v*100)/100 : Math.round(v); show(); updateSampleScale(id); };
    const minus = el('button', { class:'btn', type:'button', 'aria-label':`${L.sub[id]}: −${isM?'0,1 '+L.g:'10 '+L.ml}`, on:{ click:()=>set(AMOUNT[id]-step) } }, '−');
    const plus  = el('button', { class:'btn', type:'button', 'aria-label':`${L.sub[id]}: +${isM?'0,1 '+L.g:'10 '+L.ml}`, on:{ click:()=>set(AMOUNT[id]+step) } }, '+');
    const show = () => {
      val.textContent = isM ? `${fmt(AMOUNT[id],2)} ${L.g}` : `${AMOUNT[id]} ${L.ml}`;
      minus.disabled = AMOUNT[id] <= min + 1e-9; plus.disabled = AMOUNT[id] >= max - 1e-9;
      const tot = has(id) ? (isM ? `${fmt(metalIn(id),2)} ${L.g}` : `${fmt(LAB.vol[id]||0,0)} ${L.ml}`) : '';
      row.classList.toggle('in', !!tot); inb.textContent = tot ? `${L.inBeaker}: ${tot}` : ''; inb.hidden = !tot;
    };
    const ctl = el('div', { class:'ctl' }); ctl.append(minus, val, plus);
    row.append(lab, ctl, inb); amtList.appendChild(row); amtRows[id] = { row, show }; show();
  }
  refreshAmounts();
}
function refreshAmounts() { for (const a of Object.values(amtRows)) a.show(); }

// Ҳарорат ва сифат
const tempRange = $('#tempRange'); tempRange.value = 22; tempRange.setAttribute('aria-label', L.hTemp);
tempRange.addEventListener('input', ()=>setTarget(+tempRange.value));
const tempBtns = $('#tempBtns');
for (const [n,t] of [[L.tIce,-5],[L.tRoom,22],[L.tWarm,60],[L.tBoil,100]]) tempBtns.appendChild(el('button', { class:'btn', type:'button', on:{ click:()=>setTarget(t) } }, n));
const qualSeg = $('#qualSeg'); const qualBtns = {};
for (const [q,n] of [['low',L.qLow],['high',L.qHigh],['4k',L.q4k]]) { const b = el('button', { class:'btn', type:'button', 'aria-pressed':'false', on:{ click:()=>setQuality(q) } }, n); qualSeg.appendChild(b); qualBtns[q] = b; }

// Менюи плита
const plateDlg = $('#plateDlg'), plateRange = $('#plateRange');
plateRange.setAttribute('aria-label', L.plateTitle);
function syncPlateDlg() { const t = Math.max(22, LAB.target); plateRange.value = t; $('#plateNum').textContent = t <= 22 ? L.plateOff : `${Math.round(t)} °C`; }
plateRange.addEventListener('input', ()=>{ setTarget(+plateRange.value); syncPlateDlg(); });
for (const [n,t] of [[L.plateOff,22],['40',40],['60',60],['80',80],[L.tBoil,100]]) $('#plateBtns').appendChild(el('button', { class:'btn', type:'button', on:{ click:()=>{ setTarget(t); syncPlateDlg(); } } }, n + (typeof n==='string' && /^\d+$/.test(n) ? ' °C' : '')));
$('#plateBtns').appendChild(el('button', { class:'btn primary', type:'button', on:{ click:()=>plateDlg.close() } }, L.bClose));
function openPlate() { syncPlateDlg(); plateDlg.showModal(); }

/* =====================================================================
   КАМЕРА
   ===================================================================== */
let curView = 'room';
function viewPose(id) {
  if (id==='flame' || id==='titr') return stationPose(id); // мизи 2 (08_station.js)
  if (id==='room') return [new THREE.Vector3(0.6, 2.1, 3.3), new THREE.Vector3(0.5, 1.05, -0.8)]; // ҳарду миз намоён
  if (id==='table') return [new THREE.Vector3(-0.3, 1.48, 0.98), new THREE.Vector3(-0.3, 0.9, -0.05)];
  if (id==='shelf') return [new THREE.Vector3(2.25, 1.55, -1.55), new THREE.Vector3(2.45, 1.38, -3.35)]; // ҷевони шишагӣ бо реактивҳо
  // дарун: камера дар назди стакан, дар сатҳи моеъ
  const bw = beaker.getWorldPosition(new THREE.Vector3());
  const lvl = bw.y + (LAB.V > 0 ? surfaceY()*0.92 : BK.h*0.4)*S;
  const dist = Math.max(0.06, BK.r*S*3.0);
  return [new THREE.Vector3(bw.x + dist*0.35, lvl, bw.z + dist), new THREE.Vector3(bw.x, lvl, bw.z)];
}
function setView(id) {
  if (PT.active) stopPT();
  curView = id; for (const [k,b] of Object.entries(viewBtns)) { b.classList.toggle('on', k===id); b.setAttribute('aria-pressed', k===id); }
  $('#hudTable')?.setAttribute('aria-pressed', String(id==='table')); $('#hudInside')?.setAttribute('aria-pressed', String(id==='inside')); $('#hudRoom')?.setAttribute('aria-pressed', String(id==='room')); $('#hudShelf')?.setAttribute('aria-pressed', String(id==='shelf'));
  window.dispatchEvent(new Event('lab:view'));
  const [p, t] = viewPose(id);
  if (RM) { camera.position.copy(p); controls.target.copy(t); controls.update(); return; }
  const p0 = camera.position.clone(), t0 = controls.target.clone();
  tween(1.2, k => { camera.position.lerpVectors(p0, p, k); controls.target.lerpVectors(t0, t, k); });
}
function clampCamera() {
  const c = camera.position;
  c.x = clamp(c.x, -RX+0.15, RX-0.15); c.z = clamp(c.z, -RZ+0.15, RZ-0.15); c.y = clamp(c.y, 0.08, RH-0.1);
}

/* =====================================================================
   ИНТЕРАКСИЯ (pointer events: муш ва ангушт)
   ===================================================================== */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const tipEl = $('#tip');
const dragPlane = new THREE.Plane(new THREE.Vector3(0,1,0), -(TABLE_H + 0.1));
let drag = null, hoverTimer = 0, tipHideT = null;
function setNDC(e) { const r = renderer.domElement.getBoundingClientRect(); ndc.set(((e.clientX-r.left)/r.width)*2-1, -((e.clientY-r.top)/r.height)*2+1); return r; }
const PICK = () => [...Object.values(reagentObjs), beaker, plate, ...SWITCHES.map(s=>s.g), ...DECOR];
function pick(e) {
  setNDC(e); ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(PICK(), true);
  let door = null;
  for (const h of hits) {
    let o = h.object; if (!o.visible) continue;
    while (o) {
      const u = o.userData;
      if (u.cabDoor !== undefined) { door = door || { type:'door', i:u.cabDoor, obj:o }; break; } // аз паси шиша реактивро меҷӯем
      if (u.reag) return { type:'reag', id:u.reag, obj:o };
      if (u.bkSize) return { type:'bk', sz:u.bkSize, obj:o }; // стакан дар ҷевон (10_cabinet.js)
      if (u.beaker || u.beakerHit) return { type:'beaker', obj:beaker };
      if (u.plate) return { type:'plate', obj:plate };
      if (u.switch) return { type:'switch', sw:u.switch, obj:o };
      if (u.lampToggle) return { type:'lamp', obj:o };
      if (u.elemBoard) return door || { type:'elem', uv:h.uv, obj:o };
      if (u.tablet) return door || { type:'tablet', obj:o };
      if (u.tip) return door || { type:'decor', tip:u.tip, obj:o };
      o = o.parent;
    }
  }
  return door;
}
function tipHTML(p) {
  if (!p) return '';
  if (p.type==='reag' && inCab(p.id)) return `<div class="f">${REAG[p.id].kind==='metal'?p.id:FML[p.id]}</div><div class="n">${L.sub[p.id]}</div><div class="d">Дар шкаф. 👉 Клик — ба миз гирифтан</div>`;
  if (p.type==='reag') { const r = REAG[p.id];
    const amt = r.kind==='metal' ? `${fmt(AMOUNT[p.id],2)} ${L.g}` : r.kind==='liquid' ? `${AMOUNT[p.id]} ${L.ml}` : '';
    return `<div class="f">${r.kind==='metal'?p.id:FML[p.id]}</div><div class="n">${L.sub[p.id]}${amt?' · '+amt:''}</div><div class="d">${L.subHint[p.id]||''}<br>👉 ${r.kind==='metal'?L.tipMetal+'. ':''}${L.tipDrag}</div>`; }
  if (p.type==='beaker') {
    const cont = [...LAB.subs.map(s=>`${L.sub[s]} (${FML[s]||s})`), ...(LAB.ind?[L.sub.PHPH]:[])];
    return `<div class="f">${VESSELS[BK.id].name} · ${BK.size} ${L.ml}</div><div class="n">${L.hBeaker}: ${fmt(LAB.V,0)} / ${BK.size} ${L.ml} · ${Math.round(LAB.T)} °C</div><div class="d">${cont.length ? cont.join(' + ') : L.tipBeakerEmpty}${LAB.h2>0?`<br>H₂: ${fmt(LAB.h2,0)} ${L.ml}`:''}</div>`; }
  if (p.type==='plate') return `<div class="n">${L.decor.plate}</div><div class="d">${LAB.target>22?Math.round(LAB.target)+' °C':L.plateOff} · ${L.tipPlate}</div>`;
  if (p.type==='switch') return `<div class="n">${p.obj.userData.tip.name}</div><div class="d">${LG[p.sw.group].on?L.on:L.off} · ${L.tipSwitch}</div>`;
  if (p.type==='bk') { const d = VESSELS[p.sz]; return `<div class="f">${d.name} · ${d.cap} ${L.ml}</div><div class="n">Диаметр ${String(d.d).replace('.',',')} см × баландӣ ${String(d.h).replace('.',',')} см</div><div class="d">👉 Клик — ба миз гузоштан</div>`; }
  if (p.type==='tablet') return `<div class="n">📊 Планшет: таблои реаксия</div><div class="d">Чӣ реаксия меравад, чӣ рӯй медиҳад ва чӣ хатар дорад.<br>👉 Клик — табло дар тарафи рост кушода мешавад</div>`;
  if (p.type==='elem') { const z = zFromBoardUV(p.uv); return `<div class="n">${z ? `${ELEMENTS[z-1]} — ${ELEM_NAMES[z-1]} (${z})` : 'Тахтаи интерактивӣ: 118 элемент'}</div><div class="d">Клик — хосиятҳои элемент</div>`; }
  if (p.type==='door') return `<div class="n">Дари ҷевони шишагӣ</div><div class="d">${room.userData.cabDoors[p.i].open ? 'Кушода' : 'Пӯшида'} · клик — ${room.userData.cabDoors[p.i].open ? 'пӯшидан' : 'кушодан'}</div>`;
  if (p.type==='lamp') return `<div class="n">${L.decor.lamp}</div><div class="d">${LG.desk.on?L.on:L.off} · ${L.tipLamp}</div>`;
  return `<div class="n">${p.tip.name}</div>${p.tip.desc?`<div class="d">${p.tip.desc}</div>`:''}`;
}
function showTip(p, e, autoHide=0) {
  const html = tipHTML(p);
  if (!html) { tipEl.classList.remove('show'); return; }
  tipEl.innerHTML = html; tipEl.classList.add('show');
  const r = stageEl.getBoundingClientRect(); const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
  let x = e.clientX - r.left + 16, y = e.clientY - r.top + 16;
  if (x + w > r.width - 8) x = e.clientX - r.left - w - 16;
  if (y + h > r.height - 8) y = e.clientY - r.top - h - 16;
  tipEl.style.left = Math.max(6,x) + 'px'; tipEl.style.top = Math.max(6,y) + 'px';
  clearTimeout(tipHideT); if (autoHide) tipHideT = setTimeout(()=>tipEl.classList.remove('show'), autoHide);
}
function overBeaker(o) {
  const dx = o.position.x - beaker.position.x, dz = o.position.z - beaker.position.z;
  return Math.hypot(dx, dz) < BK.r + C(6);
}
stageEl.addEventListener('pointerdown', e => {
  audio();
  if (PT.active) { stopPT(); e.stopPropagation(); return; }
  if (e.button > 0) return;
  const p = pick(e);
  if (p && p.type==='reag' && !LAB.busy && !inCab(p.id)) {
    controls.enabled = false;
    drag = { id:p.id, obj:reagentObjs[p.id], x:e.clientX, y:e.clientY, active:false, pid:e.pointerId, p };
    try { renderer.domElement.setPointerCapture(e.pointerId); } catch(_) {}
  } else drag = { tap:true, x:e.clientX, y:e.clientY, p };
}, { capture:true });
stageEl.addEventListener('pointermove', e => {
  if (drag && drag.id) {
    if (!drag.active && Math.hypot(e.clientX-drag.x, e.clientY-drag.y) > 8) { drag.active = true; tipEl.classList.remove('show'); }
    if (drag.active) {
      setNDC(e); ray.setFromCamera(ndc, camera);
      const hit = new THREE.Vector3();
      if (ray.ray.intersectPlane(dragPlane, hit)) {
        const loc = APP.worldToLocal(hit.clone());
        loc.x = clamp(loc.x, U(-1.25), U(1.25)); loc.z = clamp(loc.z, U(-0.45), U(0.45));
        drag.obj.position.set(loc.x, U(0.06), loc.z);
        const ob = overBeaker(drag.obj);
        outline.selectedObjects = ob ? [beaker, drag.obj] : [drag.obj];
        outline.visibleEdgeColor.set(ob ? 0x3dff7a : 0xffd21a);
      }
    }
    return;
  }
  if (e.pointerType === 'mouse' && !e.buttons) {
    const now = performance.now(); if (now - hoverTimer < 50) return; hoverTimer = now;
    const p = pick(e); showTip(p, e);
    renderer.domElement.style.cursor = p && p.type!=='decor' ? 'pointer' : 'grab';
  }
});
function endDrag(e) {
  controls.enabled = true;
  if (!drag) return;
  const d = drag; drag = null;
  try { renderer.domElement.releasePointerCapture(e.pointerId); } catch(_) {}
  outline.visibleEdgeColor.set(0xffd21a);
  if (d.id) {
    renderStep();
    if (d.active) { if (overBeaker(d.obj)) transfer(d.id); else returnHome(d.id); }
    else { transfer(d.id); if (e.pointerType !== 'mouse') showTip(d.p, e, 2200); }
    return;
  }
  if (d.tap && Math.hypot(e.clientX-d.x, e.clientY-d.y) < 8) {
    const p = d.p; if (!p) { tipEl.classList.remove('show'); return; }
    if (p.type==='reag' && inCab(p.id)) fetchReagent(p.id);
    else if (p.type==='door') toggleDoor(p.i);
    else if (p.type==='elem') openElements(zFromBoardUV(p.uv));
    else if (p.type==='bk') { if (LAB.busy) toast(L.wBusy,'warn'); else { setBeakerSize(p.sz); toast(`${VESSELS[p.sz].name} (${VESSELS[p.sz].cap} ${L.ml}) ба миз гузошта шуд`, 'ok'); } }
    else if (p.type==='tablet') { window.LAB3D?.monitor?.open(true); tipEl.classList.remove('show'); return; }
    else if (p.type==='plate') openPlate();
    else if (p.type==='switch') { setLight(p.sw.group, !LG[p.sw.group].on); }
    else if (p.type==='lamp') setLight('desk', !LG.desk.on);
    if (e.pointerType !== 'mouse') showTip(p, e, 2600);
    else showTip(p, e);
  }
}
stageEl.addEventListener('pointerup', endDrag);
stageEl.addEventListener('pointercancel', e => { if (drag && drag.id) returnHome(drag.id); drag = null; controls.enabled = true; renderStep(); });
stageEl.addEventListener('pointerleave', () => tipEl.classList.remove('show'));
renderer.domElement.addEventListener('keydown', e => {
  const map = { '1':'inside', '2':'table', '3':'shelf', '4':'room', '5':'flame', '6':'titr' }; if (map[e.key]) setView(map[e.key]);
});

/* =====================================================================
   СИФАТ, РЕҶАИ ТОРИК
   ===================================================================== */
// Мавзӯи сайт (равшан/торик) ва лаборатория якҷоя: аввал калиди умумии "mmt-theme"
const siteTheme = localStorage.getItem('mmt-theme');
let isDarkInit = siteTheme ? siteTheme === 'dark' : localStorage.getItem('lab3d-dark') === '1';
function setQuality(q, save=true) {
  QUAL = q; if (save) { localStorage.setItem('lab3d-q', q); try { autoQ = false; } catch (_) {} } // интихоби дастӣ — худкор хомӯш
  for (const [k,b] of Object.entries(qualBtns)) { b.classList.toggle('on', k===q); b.setAttribute('aria-pressed', k===q); }
  const shadows = q !== 'low';
  if (renderer.shadowMap.enabled !== shadows) { renderer.shadowMap.enabled = shadows; scene.traverse(o=>{ if (o.material) (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate = true); }); }
  const ms = q==='4k' ? 4096 : 2048;
  if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  deskSpot.castShadow = q !== 'low';
  bloom.enabled = q !== 'low'; gtao.enabled = q !== 'low';
  resize();
}
function setDark(on, save=true) {
  isDark = on; if (save) { localStorage.setItem('lab3d-dark', on ? '1' : '0'); localStorage.setItem('mmt-theme', on ? 'dark' : 'light'); }
  document.body.classList.toggle('dark', on);
  const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z"/></svg>';
  const lbl = on ? L.vLight : L.vDark; btnDark.innerHTML = on ? SUN : MOON; btnDark.title = lbl; btnDark.setAttribute('aria-label', lbl);
  outdoorMat.emissiveMap = on ? outdoorNight : outdoorDay; outdoorMat.emissiveIntensity = on ? 0.9 : 1.25; outdoorMat.needsUpdate = true;
  sun.intensity = on ? 0.35 : 3.4; sun.color.set(on ? 0x8aa6ff : 0xfff0d8);
  hemi.intensity = on ? 0.05 : 0.85;
  scene.background.set(on ? 0x050608 : 0x1a1d21);
  scene.traverse(o => { if (!o.material) return; (Array.isArray(o.material)?o.material:[o.material]).forEach(m => {
    if (m.envMapIntensity === undefined) return; if (m.userData.envBase === undefined) m.userData.envBase = m.envMapIntensity;
    m.envMapIntensity = m.userData.envBase * (on ? (m.userData.isGlass ? 0.35 : 0.1) : 1); }); });
  ceilPanels.forEach(p => p.material.emissiveIntensity = on ? 0 : 2.3);
  renderer.toneMappingExposure = on ? 1.25 : 1.15;
  setLight('table', true); setLight('desk', on); setLight('red', on); setLight('led', true); setLight('tree', true); setLight('map', true);
}

/* =====================================================================
   «СУРАТИ ВОҚЕӢ» — path tracing (three-gpu-pathtracer, import-и динамикӣ)
   ===================================================================== */
const PT = { active:false, loading:false, ptr:null, quad:null, target:600, restore:[] };
async function startPT() {
  if (PT.active || PT.loading) return; PT.loading = true;
  const badge = $('#ptBadge'); badge.style.display = 'block'; badge.textContent = L.ptLoading;
  await new Promise(r => setTimeout(r, 30));
  const R = PT.restore = [];
  try {
    const { PathTracingRenderer, PathTracingSceneGenerator, PhysicalPathTracingMaterial, GradientEquirectTexture } = await import('three-gpu-pathtracer');
    // генератор «visible»-ро ба назар намегирад — объектҳои ёрирасонро муваққатан ҷудо мекунем
    const visDeep = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    const drop = [], inst = [];
    scene.traverse(o => {
      if (!o.isMesh) return;
      const m = o.material;
      if (o.isInstancedMesh) { if (visDeep(o) && o.count > 0 && ![bubbles,ppt,splash].includes(o)) inst.push(o); drop.push(o); return; }
      if (!visDeep(o) || (m && (m.visible === false || m.blending === THREE.AdditiveBlending))) drop.push(o);
    });
    for (const im of inst) {
      const g = new THREE.Group(); g.position.copy(im.position); g.quaternion.copy(im.quaternion); g.scale.copy(im.scale);
      const mats = new Map(), m4 = new THREE.Matrix4(), col = new THREE.Color();
      for (let i = 0; i < im.count; i++) {
        im.getMatrixAt(i, m4); if (im.instanceColor) im.getColorAt(i, col); else col.set(0xffffff);
        const key = col.getHex(); if (!mats.has(key)) { const m = im.material.clone(); m.color.copy(col); mats.set(key, m); }
        const mm = new THREE.Mesh(im.geometry, mats.get(key)); mm.applyMatrix4(m4); g.add(mm);
      }
      im.parent.add(g); R.push(() => { g.parent.remove(g); mats.forEach(m => m.dispose()); });
    }
    for (const o of drop) { const par = o.parent; par.remove(o); R.push(() => par.add(o)); }
    // шиша: transmission
    for (const m of GLASS_MATS) {
      const o = { t:m.transmission, op:m.opacity, tr:m.transparent, r:m.roughness };
      m.transmission = 1; m.opacity = 1; m.transparent = false; m.roughness = 0.02;
      R.push(() => { m.transmission = o.t; m.opacity = o.op; m.transparent = o.tr; m.roughness = o.r; m.needsUpdate = true; });
    }
    const sky = new GradientEquirectTexture(256);
    if (isDark) { sky.topColor.set(0x050a1a); sky.bottomColor.set(0x101418); } else { sky.topColor.set(0x8ec4f2); sky.bottomColor.set(0x6a8a5a); }
    sky.update();
    const { bvh, textures, materials, lights } = new PathTracingSceneGenerator().generate(scene);
    for (const f of R.slice().reverse()) f(); R.length = 0;   // саҳна ба ҳолати аввал; BVH аллакай сохта шуд
    const geo = bvh.geometry;
    const ptr = new PathTracingRenderer(renderer);
    const mat = new PhysicalPathTracingMaterial();
    ptr.camera = camera; ptr.material = mat; ptr.tiles.set(2, 2);
    mat.bvh.updateFrom(bvh);
    mat.attributesArray.updateFrom(geo.attributes.normal, geo.attributes.tangent, geo.attributes.uv, geo.attributes.color);
    mat.materialIndexAttribute.updateFrom(geo.attributes.materialIndex);
    mat.textures.setTextures(renderer, 1024, 1024, textures);
    mat.materials.updateFrom(materials, textures);
    mat.lights.updateFrom(lights);
    mat.envMapInfo.updateFrom(sky);
    mat.environmentIntensity = isDark ? 0.05 : 0.6;
    mat.filterGlossyFactor = 0.5; mat.bounces = 6;
    mat.physicalCamera.updateFrom(camera);
    const sz = renderer.getDrawingBufferSize(new THREE.Vector2());
    ptr.setSize(sz.x, sz.y);
    camera.updateMatrixWorld();
    PT.quad = new FullScreenQuad(new THREE.MeshBasicMaterial({ map:ptr.target.texture }));
    PT.ptr = ptr; PT.sky = sky; PT.active = true;
    PT.target = QUAL==='low' ? 250 : QUAL==='4k' ? 1500 : 600;
    controls.enabled = false; btnReal.classList.add('on'); btnReal.setAttribute('aria-pressed','true');
  } catch (e) {
    console.warn('PathTracer:', e);
    for (const f of R.slice().reverse()) f(); R.length = 0;
    toast(L.ptFail, 'warn'); badge.style.display = 'none';
  }
  PT.loading = false;
}
function renderPT() {
  const ptr = PT.ptr;
  if (ptr.samples < PT.target) ptr.update();
  renderer.setRenderTarget(null); renderer.autoClear = false;
  PT.quad.material.map = ptr.target.texture; PT.quad.render(renderer);
  renderer.autoClear = true;
  $('#ptBadge').textContent = L.ptProgress(Math.floor(ptr.samples), PT.target);
}
function stopPT() {
  if (!PT.active) return;
  PT.active = false;
  try { PT.ptr.dispose(); PT.ptr.material.dispose(); PT.quad.dispose(); PT.quad.material.dispose(); PT.sky.dispose(); } catch(e) {}
  PT.ptr = null;
  renderer.setRenderTarget(null);
  $('#ptBadge').style.display = 'none'; controls.enabled = true;
  btnReal.classList.remove('on'); btnReal.setAttribute('aria-pressed','false');
  GLASS_MATS.forEach(m => m.needsUpdate = true);
}

/* =====================================================================
   АНДОЗА, ЦИКЛ, ОҒОЗ
   ===================================================================== */
function resize() {
  const w = Math.max(1, stageEl.clientWidth), h = Math.max(1, stageEl.clientHeight);
  let pr = QUAL==='low' ? 1 : Math.min(devicePixelRatio, 1.5); // 2× бисёр вазнин буд
  if (QUAL==='4k') pr = Math.min(4, 3840 / w);
  renderer.setPixelRatio(pr); composer.setPixelRatio(pr);
  renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w/h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stageEl);

const clock = new THREE.Clock();
let TIME_SCALE = 1;
let first = true, hudT0 = 0;
// Вақте ки саҳнаи 3D дар экран нест (scroll ба дафтар) — кашидан қатъ мешавад, ҳисоб идома меёбад
let stageOnScreen = true;
new IntersectionObserver(([e]) => { stageOnScreen = e.isIntersecting; }, { threshold: 0.01 }).observe(stageEl);
// Сифати худкор: агар компютер суст бошад (FPS < 30 дар давоми ~3 с), сифат як зина паст мешавад
let slowT = 0, autoQ = !localStorage.getItem('lab3d-q');
function autoQuality(raw) {
  if (!autoQ || QUAL === 'low' || document.hidden) return;
  slowT = raw > 1/30 ? slowT + raw : Math.max(0, slowT - raw * 0.5);
  if (slowT > 3) {
    slowT = 0; const q = QUAL === '4k' ? 'high' : 'low';
    setQuality(q, false); localStorage.setItem('lab3d-q-auto', q);
    toast(`Сифати тасвир худкор ба «${q === 'low' ? L.qLow : L.qHigh}» паст шуд, то лаборатория равон кор кунад`);
  }
}
function loop() {
  requestAnimationFrame(loop);
  const raw = clock.getDelta(), dt = Math.min(0.1, raw) * TIME_SCALE;
  if (PT.active && PT.ptr) { renderPT(); return; }
  runTweens(dt);
  simulate(dt);
  checkSteps(dt);
  controls.update(); clampCamera();
  hudT0 += dt; if (hudT0 > 0.2) { hudT0 = 0; updateHud(); }
  if (!stageOnScreen && !first) return;
  if (!first) autoQuality(raw);
  composer.render(dt);
  if (first) { first = false; $('#overlay').style.display = 'none'; window.__labReady = true; }
}

// Шрифт: текстураҳоро пас аз боркунӣ аз нав кашидан
const redrawText = () => TEXT_TEX.forEach(t => t.userData.redraw());
Promise.all(['400','600','700','800'].map(w => document.fonts.load(`${w} 32px "Noto Sans"`, 'ӣӯҳҷқғ'))).then(redrawText).catch(()=>{});
document.fonts.ready.then(redrawText);

LAB.T = 22;
allToCab(); // ҳамаи реактивҳо аввал дар шкаф
buildBeaker(250);
setBeakerSize(250, true);
buildAmounts();
setQuality(localStorage.getItem('lab3d-q') || localStorage.getItem('lab3d-q-auto') || (IS_PHONE ? 'low' : 'high'), false);
setDark(isDarkInit, false);
// ?preset=… аз рӯзи курс: таҷрибаи мувофиқро интихоб мекунем
const PRESET_EXP = { zn_hcl:0, k_water:1, ca_water:2, fe_cuso4:3, na_water:4, mg_water:5 };
{ const pre = new URLSearchParams(location.search).get('preset');
  if (pre && pre in PRESET_EXP) selectExp(PRESET_EXP[pre]);
  else if (pre) { selectExp(-1); setTimeout(()=>toast(L.presetSoon,'warn'), 1500); }
  else selectExp(0); }
setView('room');
updateHud();
loop();
// ёрирасон барои санҷиш дар консол
window.LAB3D = { fetchReagent, allToCab, toggleDoor, muralJPEG:()=>{ const c=document.createElement('canvas'); c.width=c.height=1024; drawMural(c.getContext('2d'),1024,1024); return c.toDataURL('image/jpeg',0.86); }, setTimeScale:v=>TIME_SCALE=v, beaker, scene, renderer, LAB, EXP, startExp, nextStep, setView, setDark, setQuality, transfer, setTarget, startPT, stopPT, fastForward, resetLab, setBeakerSize, AMOUNT, simulate, camera, controls };
