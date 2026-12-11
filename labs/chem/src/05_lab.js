
/* =====================================================================
   МИНТАҚАИ КОРӢ — гурӯҳи APP (миқёс 0,035/0,6)
   ===================================================================== */
const S = 0.035/0.6;
const U = m => m/S, C = cm => cm*0.01/S;
const APP = new THREE.Group(); APP.scale.setScalar(S); APP.position.set(0, TABLE_H, 0); scene.add(APP);

const BEAKERS = { 100:{d:5,h:7}, 200:{d:6,h:8.5}, 250:{d:7,h:9.5}, 500:{d:8.5,h:12}, 1000:{d:10.5,h:14.5} };
const PLATE = { x:U(0.2), z:U(-0.02), top:C(8.4) };

/* ---------------- Плитаи барқӣ ---------------- */
const plate = new THREE.Group(); plate.position.set(PLATE.x, 0, PLATE.z); APP.add(plate);
let plateGlowMat, plateKnob, plateLcdTex, plateHotT = 22, plateSetT = 22;
{
  const body = M(0xe8eaec, 0.4, 0.1), dark = M(0x1b1d20, 0.35);
  rbox(C(20), C(8), C(28), C(1), body, plate, 0, C(4), 0);
  rbox(C(18.5), C(0.5), C(18.5), C(0.2), MP({ color:0x0c0c0e, roughness:0.15, clearcoat:1, clearcoatRoughness:0.05 }), plate, 0, C(8.15), C(-4));
  plateGlowMat = new THREE.MeshBasicMaterial({ color:0xff2a00, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(C(4.5), C(7.6), 48), plateGlowMat); ring.rotation.x = -Math.PI/2; ring.position.set(0, C(8.42), C(-4)); plate.add(ring);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(C(4.5), 48), plateGlowMat); disc.rotation.x = -Math.PI/2; disc.position.set(0, C(8.42), C(-4)); plate.add(disc);
  const circ = new THREE.Mesh(new THREE.RingGeometry(C(7.6), C(7.8), 64), new THREE.MeshBasicMaterial({ color:0x666666 })); circ.rotation.x = -Math.PI/2; circ.position.set(0, C(8.43), C(-4)); plate.add(circ);
  // LCD
  plateLcdTex = canvasTex(160, 64, (g,w,h)=>{ g.fillStyle='#0a1a12'; g.fillRect(0,0,w,h); g.fillStyle='#55ff9a'; g.font=FONT(800,34); g.textAlign='center'; g.textBaseline='middle';
    g.fillText(plateSetT<=22.5 ? 'OFF' : `${Math.round(plateSetT)}°C`, w/2, h/2+2); }, { text:true });
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(C(7), C(2.8)), new THREE.MeshStandardMaterial({ color:0x000000, emissive:0xffffff, emissiveMap:plateLcdTex, emissiveIntensity:1.6 }));
  lcd.rotation.x = -Math.PI/2; lcd.position.set(C(-3.5), C(8.02), C(9)); plate.add(lcd);
  box(C(7.6), C(0.1), C(3.4), dark, plate, C(-3.5), C(8.0), C(9));
  plateKnob = new THREE.Group(); plateKnob.position.set(C(5), C(8), C(9)); plate.add(plateKnob);
  cyl(C(1.8), C(2), C(1.6), dark, plateKnob, 0, C(0.8), 0, 32);
  box(C(0.35), C(0.3), C(1.6), M(0xff5533,0.4), plateKnob, 0, C(1.62), C(-0.8));
  plate.userData.plate = true; plate.userData.tip = { name:L.decor.plate, desc:L.tipPlate };
}

/* ---------------- Стакан ---------------- */
const beaker = new THREE.Group(); beaker.position.set(PLATE.x, PLATE.top, PLATE.z - C(4)); APP.add(beaker);
beaker.userData.beaker = true;
const beakerGlass = new THREE.Mesh(new THREE.BufferGeometry(), glassMat(0xffffff, 0.12, 0.6)); beakerGlass.renderOrder = 8; beaker.add(beakerGlass);
const marksMat = new THREE.MeshBasicMaterial({ transparent:true, depthWrite:false, side:THREE.DoubleSide });
const beakerMarks = new THREE.Mesh(new THREE.BufferGeometry(), marksMat); beakerMarks.renderOrder = 9; beaker.add(beakerMarks);
const liquidMat = MP({ color:0x597f99, roughness:0.06, metalness:0, transparent:true, opacity:0.16, depthWrite:false, clearcoat:0.3, envMapIntensity:0.6, side:THREE.DoubleSide });
const liquid = new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,48,1), liquidMat); liquid.renderOrder = 7; liquid.visible = false; beaker.add(liquid);
const beakerHit = new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,16), new THREE.MeshBasicMaterial({ visible:false })); beaker.add(beakerHit);
beakerHit.userData.beakerHit = true;
// ҳароратсанҷ
const thermo = new THREE.Group(); beaker.add(thermo);
const thermoCol = new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,10), new THREE.MeshStandardMaterial({ color:0xd01818, emissive:0x400000, roughness:0.3 }));
{
  const tgm = glassMat(0xffffff, 0.22, 0.5);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(C(0.32), C(0.32), C(22), 14, 1), tgm); tube.position.y = C(11); tube.renderOrder = 9; thermo.add(tube);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(C(0.42), 14, 10), new THREE.MeshStandardMaterial({ color:0xc81818, roughness:0.25 })); bulb.position.y = C(0.4); thermo.add(bulb);
  thermoCol.scale.set(C(0.12), 1, C(0.12)); thermo.add(thermoCol);
  const scaleTex = canvasTex(32, 512, (g,w,h)=>{ g.strokeStyle='#222'; g.fillStyle='#222'; g.font=FONT(700,11); for(let t=-20;t<=110;t+=10){ const y=h-(t+20)/130*h*0.9-h*0.05; g.fillRect(0,y,t%50===0?16:10,1.5); if(t%50===0) g.fillText(t,17,y+4);} }, { text:true });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(C(0.9), C(16)), new THREE.MeshBasicMaterial({ map:scaleTex, transparent:true, depthWrite:false }));
  sc.position.set(0, C(1.6)+C(8), C(0.33)); thermo.add(sc);
  thermo.userData.tip = { name:L.decor.thermo, desc:'' };
}
/* ---------------- Зарфҳо: стакан, колбаи конусӣ, колбаи мудаввар, силиндри ченкунак, пробирка ----------------
   prof — профили дохилӣ [y, r] бо см (y аз қаъри дохилӣ). Аз он: шакли шиша (Lathe), шакли моеъ, ҷадвали ҳаҷм↔сатҳ. */
const VESSELS = {};
for (const [k, b] of Object.entries(BEAKERS)) { const r = b.d/2; VESSELS[k] = { kind:'beaker', name:'Стакан', cap:+k, d:b.d, h:b.h, bottom:0.25, prof:[[0,r-0.2],[0.2,r],[b.h-0.25,r]] }; }
VESSELS.erlen = { kind:'erlen', name:'Колбаи конусӣ', cap:250, d:8.6, h:14, bottom:0.25, prof:[[0,3.9],[0.25,4.15],[1.0,4.15],[8.8,1.6],[9.4,1.55],[13.7,1.55]] };
VESSELS.flask = { kind:'flask', name:'Колбаи мудаввар', cap:250, d:8.9, h:15, bottom:0.25, prof:(() => { const R = 4.35, cy = 3.75, pts = [];
  for (let y = 0; y <= 7.9; y += 0.35) pts.push([+y.toFixed(2), Math.max(1.3, Math.sqrt(Math.max(0, R*R - (y-cy)**2)))]);
  pts.push([8.15, 1.3], [14.7, 1.3]); return pts; })() };
VESSELS.cyl = { kind:'cyl', name:'Силиндри ченкунак', cap:100, d:2.7, h:23, bottom:1.0, lift:0.6, prof:[[0,1.2],[0.15,1.35],[21.4,1.35]] };
VESSELS.tube = { kind:'tube', name:'Пробирка', cap:30, d:2.4, h:16, bottom:0.12, lift:0.6, prof:(() => { const R = 1.2, pts = [];
  for (let i = 0; i <= 8; i++) { const y = R - R*Math.cos(i/8*Math.PI/2); pts.push([+y.toFixed(3), R*Math.sin(i/8*Math.PI/2)]); }
  pts.push([15.7, R]); return pts; })() };
const VESSEL_ORDER = ['100','200','250','500','1000','erlen','flask','cyl','tube'];
const VSTEP = 0.02; // см — қадами ҷадвали ҳаҷм
for (const v of Object.values(VESSELS)) {
  v.lift = v.lift || 0; v.hIn = v.prof[v.prof.length-1][0]; v.rTop = v.prof[v.prof.length-1][1];
  v.rAt = (y) => { const P = v.prof; if (y <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (y <= P[i][0]) { const t = (y - P[i-1][0]) / (P[i][0] - P[i-1][0] || 1); return P[i-1][1] + (P[i][1] - P[i-1][1]) * t; } return v.rTop; };
  const n = Math.ceil(v.hIn / VSTEP) + 1; v.vol = new Float32Array(n);
  for (let i = 1; i < n; i++) { const r = v.rAt((i - 0.5) * VSTEP); v.vol[i] = v.vol[i-1] + Math.PI * r * r * VSTEP; } // мл (= см³)
  v.rRef = v.rAt(Math.min(1, v.hIn * 0.2));
}
/** Сатҳи моеъ (см аз қаъри дохилӣ) барои ҳаҷми V мл */
function levelForVol(V, v = VESSELS[BK.id]) {
  if (V <= 0) return 0; const T = v.vol; if (V >= T[T.length-1]) return v.hIn;
  let lo = 0, hi = T.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T[m] < V) lo = m; else hi = m; }
  return (lo + (V - T[lo]) / (T[hi] - T[lo] || 1)) * VSTEP;
}
/** Радиуси дохилӣ (воҳиди маҳаллӣ) дар баландии y-и маҳаллии зарф */
function rIn(y) { const v = VESSELS[BK.id]; return C(v.rAt(y / C(1) - v.lift - v.bottom)); }
/** Геометрияи шишаи зарф; u — см → воҳид (C(1) барои миз, 0,01 барои ҷевон) */
function vesselGlassGeo(v, u) {
  const w = 0.14, b = v.bottom, L0 = v.lift, top = L0 + b + v.hIn, P = v.prof, pts = [[0, L0], [Math.max(0.02, P[0][1] + w - 0.3), L0]];
  for (const [y, r] of P) pts.push([r + w, L0 + Math.max(0.3, y + b)]);
  const fl = v.kind === 'beaker' || v.kind === 'cyl' ? 0.18 : 0.12;
  pts.push([v.rTop + w + fl, top], [v.rTop + w + 0.06, top + 0.08], [v.rTop, top]);
  for (let i = P.length - 1; i >= 0; i--) pts.push([P[i][1], L0 + b + P[i][0]]);
  pts.push([0, L0 + b]);
  return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x * u, y * u)), 56);
}
/** Қисмҳои иловагӣ: пояи шашкунҷаи силиндр, ҷойгоҳи пробирка */
function vesselExtras(v, u, parent) {
  if (v.kind === 'cyl') {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(3.0*u, 3.2*u, 0.6*u, 6), glassMat(0xffffff, 0.22, 0.6)); foot.position.y = 0.3*u; foot.renderOrder = 8; parent.add(foot);
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.35*u, 10, 6), glassMat(0xffffff, 0.14, 0.6)); sp.scale.set(0.8, 0.35, 1); sp.position.set((v.rTop + 0.15)*u, (v.lift + v.bottom + v.hIn)*u, 0); parent.add(sp);
  }
  if (v.kind === 'tube') {
    const wood = M(0xc8955b, 0.6), hole = M(0x5a3d22, 0.7);
    box(5.6*u, 0.6*u, 3.6*u, wood, parent, 0, 0.3*u, 0);
    box(0.5*u, 7.2*u, 2.6*u, wood, parent, -2.55*u, 3.6*u, 0); box(0.5*u, 7.2*u, 2.6*u, wood, parent, 2.55*u, 3.6*u, 0);
    box(5.6*u, 0.45*u, 3.6*u, wood, parent, 0, 7.0*u, 0);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.35*u, 1.55*u, 24), hole); ring.rotation.x = -Math.PI/2; ring.position.y = 7.23*u; parent.add(ring);
  }
}
const BK = { size:250, id:'250', kind:'beaker', r:C(3.5), rTop:C(3.5), h:C(9.5), bottom:C(0.25) };
const vesselExtra = new THREE.Group(); beaker.add(vesselExtra);
function buildBeaker(key) {
  key = String(key); const v = VESSELS[key] || VESSELS['250'];
  Object.assign(BK, { size:v.cap, id:key, kind:v.kind, r:C(v.rRef), rTop:C(v.rTop), h:C(v.lift + v.bottom + v.hIn), bottom:C(v.lift + v.bottom) });
  const H = BK.h, ro = BK.rTop + C(0.14);
  beakerGlass.geometry.dispose(); beakerGlass.geometry = vesselGlassGeo(v, C(1));
  vesselExtra.clear(); vesselExtras(v, C(1), vesselExtra);
  // тамғаҳои шкала — танҳо дар зарфҳои силиндрӣ (стакан, силиндр, пробирка)
  const flat = v.kind === 'beaker' || v.kind === 'cyl' || v.kind === 'tube';
  beakerMarks.visible = flat;
  if (flat) {
    const Hcm = v.lift + v.bottom + v.hIn, step = v.cap <= 100 ? 5 : 10;
    const majors = v.kind === 'beaker' ? [50,100,200].filter(m => levelForVol(m, v) < v.hIn - 0.6) : v.kind === 'cyl' ? [20,40,60,80,100] : [10,20,30];
    const tex = canvasTex(160, Math.round(Hcm*40), (g,w,h)=>{
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.fillStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.2; g.font = FONT(800, 16); g.textBaseline='middle';
      for (let ml = step; ml <= v.cap; ml += step) { const y = h - (levelForVol(ml, v) + v.lift + v.bottom)/Hcm*h; if (y < 6) break;
        const major = majors.includes(ml); g.beginPath(); g.moveTo(40, y); g.lineTo(major?96:(ml%(step*5)===0?80:62), y); g.stroke();
        if (major) g.fillText(ml === majors[majors.length-1] ? `${ml} ${L.ml}` : ml, 102, y); }
      g.font = FONT(800, 14); g.fillText(`${v.cap} ${L.ml}`, 40, 14);
    }, { text:true });
    if (marksMat.map) { marksMat.map.dispose(); const i = TEXT_TEX.indexOf(marksMat.map); if (i>=0) TEXT_TEX.splice(i,1); }
    marksMat.map = tex; marksMat.needsUpdate = true;
    beakerMarks.geometry.dispose(); beakerMarks.geometry = new THREE.CylinderGeometry(ro+C(0.015), ro+C(0.015), H, 24, 1, true, -0.25, 1.1);
    beakerMarks.position.y = H/2;
  }
  const rMax = C(Math.max(...v.prof.map(p => p[1])) + 0.14);
  beakerHit.scale.set(rMax*1.4, H*1.2, rMax*1.4); beakerHit.position.y = H*0.55;
  // ҳароратсанҷ ба канори даҳони зарф такя мекунад
  const B = new THREE.Vector3(-0.45*BK.r, BK.bottom + C(0.25), 0.35*BK.r), R = new THREE.Vector3(0.62*BK.rTop, H, -0.72*BK.rTop);
  const d = R.clone().sub(B).normalize();
  thermo.position.copy(B); thermo.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d);
  thermo.visible = true;
  liquidLvl = -1; updateLiquidMesh();
}
let liquidLvl = -1;

/* ---------------- Реактивҳо дар миз ---------------- */
const REAG = {
  H2O:  { kind:'liquid', f:'H₂O', c:null, color:0x8fb4cc, x:-0.84 },
  HCl:  { kind:'liquid', f:'HCl', c:1.0, color:0x9fb8c8, x:-0.67 },
  CuSO4:{ kind:'liquid', f:'CuSO₄', c:0.5, color:0x1e90ff, x:-0.50 },
  PHPH: { kind:'indicator', f:'C₂₀H₁₄O₄', color:0xffffff, x:-0.34 },
  // қатори дуюми склянкаҳо (паси миз): маҳлулҳо барои реаксияҳои мубодила
  NaOH:  { kind:'liquid', f:'NaOH', c:1.0, color:0x9fb8c8, x:-0.84, z:-0.40 },
  H2SO4: { kind:'liquid', f:'H₂SO₄', c:0.5, color:0xa8bccb, x:-0.67, z:-0.40 },
  AgNO3: { kind:'liquid', f:'AgNO₃', c:0.1, color:0xb8c4cc, x:-0.50, z:-0.40, amber:true },
  BaCl2: { kind:'liquid', f:'BaCl₂', c:0.5, color:0x9fb8c8, x:-0.33, z:-0.40 },
  Na2CO3:{ kind:'liquid', f:'Na₂CO₃', c:0.5, color:0x9fb8c8, x:-0.16, z:-0.40 },
  FeCl3: { kind:'liquid', f:'FeCl₃', c:0.5, color:0xc9781a, x:0.01, z:-0.40, op:0.82 },
  NaCl:  { kind:'liquid', f:'NaCl', c:1.0, color:0x9fb8c8, x:0.18, z:-0.40 },
  // Органика (синфҳои 10–11): реаксияҳои сифатӣ
  C2H5OH:{ kind:'liquid', org:true, f:'C₂H₅OH', c:17.1, lab3:'96 %', color:0x9fb8c8, x:0.35, z:-0.40 },
  CH3COOH:{ kind:'liquid', org:true, f:'CH₃COOH', c:1.0, color:0x9fb8c8, x:0.52, z:-0.40 },
  GLY:   { kind:'liquid', org:true, f:'C₃H₅(OH)₃', c:1.0, lab3:'глитсерин', color:0xb4c4cc, x:0.69, z:-0.40 },
  GLU:   { kind:'liquid', org:true, f:'C₆H₁₂O₆', c:0.5, lab3:'глюкоза', color:0x9fb8c8, x:0.86, z:-0.40 },
  PHEN:  { kind:'liquid', org:true, f:'C₆H₅OH', c:0.2, lab3:'фенол', color:0xc0c8cc, x:1.03, z:-0.40, amber:true },
  STARCH:{ kind:'liquid', org:true, f:'Крахмал', c:0.05, lab3:'(C₆H₁₀O₅)ₙ', color:0xe8e8e0, x:1.2, z:-0.40, op:0.55, desc:'Маҳлули хираи сафедчатоб (оҳар).' },
  BR2:   { kind:'liquid', org:true, f:'Br₂ (об)', c:0.02, lab3:'оби бромдор', color:0xe0801c, x:-0.17, z:-0.26, op:0.75, amber:true, desc:'Маҳлули зарди норинҷӣ — ранги бром.' },
  I2:    { kind:'liquid', org:true, f:'I₂ (об)', c:0.01, lab3:'оби йоддор', color:0xa4561c, x:0.0, z:-0.26, op:0.75, desc:'Маҳлули зарди қаҳваранг — ранги йод.' },
  KMNO4: { kind:'liquid', org:true, f:'KMnO₄', c:0.01, color:0x7a1fa2, x:0.17, z:-0.26, op:0.9, desc:'Маҳлули бунафш — ранги ионҳои MnO₄⁻.' },
  CUOH2: { kind:'liquid', org:true, f:'Cu(OH)₂', c:0.2, lab3:'суспензияи нав', color:0x4f9be0, x:0.36, z:-0.26, op:0.85, desc:'Суспензияи кабуд — тахшини гидроксиди мис(II) дар об.' },
  TOL:   { kind:'liquid', org:true, f:'[Ag(NH₃)₂]OH', c:0.1, lab3:'реактиви Толленс', color:0xb8c4cc, x:0.53, z:-0.26, amber:true },
  OIL:   { kind:'liquid', org:true, f:'Равған', c:0.1, lab3:'растанӣ (C=C)', color:0xe8c547, x:-1.2, z:-0.26, op:0.6, desc:'Равғани зард — дар таркибаш пайвастҳои дугонаи C=C ҳаст.' },
  PROT:  { kind:'liquid', org:true, f:'Сафеда', c:0.1, lab3:'сафедаи тухм', color:0xf2eedd, x:-1.03, z:-0.26, op:0.5, desc:'Маҳлули каме хираи сафеда.' },
  K:  { kind:'metal', f:'K',  M:39.10, def:0.3, min:0.05, max:2, x:-0.83, color:0xb9bdc4, kero:true },
  Na: { kind:'metal', f:'Na', M:22.99, def:0.3, min:0.05, max:2, x:-0.715, color:0xd2d6da, kero:true },
  Ca: { kind:'metal', f:'Ca', M:40.08, def:0.5, min:0.05, max:5, x:-0.60, color:0xcfcfc6 },
  Mg: { kind:'metal', f:'Mg', M:24.31, def:0.3, min:0.05, max:5, x:-0.485, color:0xe2e6ea },
  Zn: { kind:'metal', f:'Zn', M:65.38, def:1.0, min:0.05, max:5, x:-0.37, color:0xa6aeb7 },
  Fe: { kind:'metal', f:'Fe', M:55.85, def:2.0, min:0.05, max:5, x:-0.255, color:0x80858c },
  Cu: { kind:'metal', f:'Cu', M:63.55, def:1.0, min:0.05, max:5, x:-0.14, color:0xc8743f }
};
const AMOUNT = {}; for (const [k,r] of Object.entries(REAG)) AMOUNT[k] = r.kind==='metal' ? r.def : (r.kind==='liquid' ? 100 : 0);
const METAL_GEO = {};
function metalGeometry(id) {
  if (METAL_GEO[id]) return METAL_GEO[id];
  let g;
  if (id==='K' || id==='Na') { g = new RoundedBoxGeometry(C(1.1), C(0.75), C(0.95), 2, C(0.18)); g.translate(0, C(0.375), 0); }
  else if (id==='Ca') { const parts=[]; seed=5; for (let i=0;i<3;i++){ const p = new THREE.DodecahedronGeometry(C(0.45+0.1*i),0); p.translate(C(srnd(-0.6,0.6)), C(0.45+0.1*i), C(srnd(-0.5,0.5))); parts.push(p);} g = mergeGeometries(parts); }
  else if (id==='Mg') { g = new THREE.BoxGeometry(C(4.2), C(0.45), C(0.04), 40, 1, 1); const p = g.attributes.position;
    for (let i=0;i<p.count;i++){ const x=p.getX(i), a = x/C(4.2)*Math.PI*2.4; p.setZ(i, p.getZ(i) + Math.sin(a)*C(0.5)); p.setY(i, p.getY(i)+C(0.25)); } g.computeVertexNormals(); }
  else if (id==='Zn') { const parts=[]; seed=9; for (let i=0;i<5;i++){ const p = new THREE.IcosahedronGeometry(C(0.32),1); const ps=p.attributes.position;
      for (let k=0;k<ps.count;k++) ps.setXYZ(k, ps.getX(k)*srnd(0.8,1.25), ps.getY(k)*srnd(0.7,1.1), ps.getZ(k)*srnd(0.8,1.25));
      p.translate(C(srnd(-0.6,0.6)), C(0.3), C(srnd(-0.6,0.6))); p.computeVertexNormals(); parts.push(p);} g = mergeGeometries(parts); }
  else if (id==='Fe') { const sh = new THREE.CylinderGeometry(C(0.16), C(0.16), C(4.6), 12); sh.rotateZ(Math.PI/2);
    const hd = new THREE.CylinderGeometry(C(0.38), C(0.38), C(0.12), 16); hd.rotateZ(Math.PI/2); hd.translate(C(-2.32),0,0);
    const tp = new THREE.ConeGeometry(C(0.16), C(0.5), 12); tp.rotateZ(-Math.PI/2); tp.translate(C(2.55),0,0);
    g = mergeGeometries([sh.toNonIndexed(), hd.toNonIndexed(), tp.toNonIndexed()]); g.translate(0, C(0.38), 0); }
  else if (id==='Cu') { const pts=[]; for (let i=0;i<=120;i++){ const t=i/120, a=t*Math.PI*2*5; pts.push(new THREE.Vector3(Math.cos(a)*C(0.7), Math.sin(a)*C(0.7), (t-0.5)*C(3.2))); }
    g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, C(0.08), 8); g.translate(0, C(0.78), 0); }
  METAL_GEO[id] = g; return g;
}
function metalMaterial(id) {
  const r = REAG[id];
  const m = M(r.color, id==='Ca'?0.7:(id==='Fe'?0.45:0.32), id==='Ca'?0.35:0.9);
  m.userData.base = new THREE.Color(r.color); return m;
}
const reagentObjs = {};
function makeLabel(lines, w=256, h=160, bg='#fdfcf6') {
  return canvasTex(w, h, (g,W,H)=>{
    g.fillStyle=bg; g.fillRect(0,0,W,H); g.strokeStyle='#c43'; g.lineWidth=5; g.strokeRect(6,6,W-12,H-12);
    g.fillStyle='#111'; g.textAlign='center'; g.textBaseline='middle';
    { let fs = 46; do { g.font=FONT(800, fs); fs -= 2; } while (g.measureText(lines[0]).width > W-24 && fs > 16); } g.fillText(lines[0], W/2, H*0.36);
    g.font=FONT(700, 20); g.fillText(lines[1]||'', W/2, H*0.66);
    if (lines[2]) { g.font=FONT(600, 17); g.fillStyle='#444'; g.fillText(lines[2], W/2, H*0.84); }
  }, { text:true });
}
// Склянкаҳо (қатори қафо)
for (const id of Object.keys(REAG).filter(k => REAG[k].kind !== 'metal')) {
  const r = REAG[id], g = new THREE.Group(); const small = id==='PHPH';
  const s = small ? 0.62 : 1;
  const prof = [[0,0],[3.0,0],[3.25,0.3],[3.25,9.2],[2.8,10.4],[1.3,11.2],[1.2,12.6],[1.4,13]].map(([x,y])=>new THREE.Vector2(C(x*s),C(y*s)));
  const gm = small || r.amber ? glassMat(0x9a5a10, 0.55, 0.4) : glassMat(0xffffff, 0.14, 0.6);
  const gl = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), gm); gl.renderOrder = 6; g.add(gl);
  if (r.kind==='liquid') {
    const lp = [[0,0.25],[2.95,0.25],[3.12,0.5],[3.12,7.6],[0,7.6]].map(([x,y])=>new THREE.Vector2(C(x*s),C(y*s)));
    const lm = new THREE.Mesh(new THREE.LatheGeometry(lp, 40), MP({ color:r.color, roughness:0.08, transparent:true, opacity: r.op ?? (id==='CuSO4'?0.85:0.25), depthWrite:false }));
    lm.renderOrder = 5; g.add(lm);
  }
  const cap = cyl(C(1.45*s), C(1.45*s), C(1.6*s), M(small?0x1a1a1a:0x222a36, 0.5), g, 0, C(13.6*s), 0);
  if (small) { mesh(new THREE.SphereGeometry(C(1.0), 16, 12), M(0x111111,0.6), g, 0, C(9.6), 0); cap.scale.y = 0.5; }
  const lbl = makeLabel([r.f, L.sub[id], r.lab3 ?? (r.c ? `${String(r.c).replace('.',',')} моль/л` : (id==='PHPH'?'индикатор':''))]);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(C(3.27*s), C(3.27*s), C(4.2*s), 32, 1, true, -0.85, 1.7), M(0xffffff, 0.7, 0, { map:lbl }));
  lab.position.y = C(5*s); lab.rotation.y = 0.15; g.add(lab);
  g.position.set(U(r.x), 0, U(r.z ?? -0.26)); g.userData.home = g.position.clone();
  g.userData.reag = id; g.userData.height = C(13*s); g.userData.spout = C(13*s);
  g.traverse(o=>{ if (o.isMesh) { o.castShadow = !o.material.userData?.isGlass && o.material.transparent!==true; } });
  APP.add(g); reagentObjs[id] = g;
}
// Шишаҳои соатӣ бо металлҳо (қатори пеш)
const samples = {};
for (const id of ['K','Na','Ca','Mg','Zn','Fe','Cu']) {
  const r = REAG[id], g = new THREE.Group();
  const prof = []; for (let i=0;i<=12;i++){ const t=i/12; prof.push(new THREE.Vector2(C(4*t), C(0.15 + 0.9*t*t))); }
  const wg = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), glassMat(0xffffff, 0.2, 0.6)); wg.renderOrder = 6; g.add(wg);
  if (r.kero) { // косача бо керосин
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(C(2.6), C(2.6), C(2.2), 32, 1, true), glassMat(0xffffff, 0.2, 0.6)); dish.position.y = C(1.25); dish.renderOrder=6; g.add(dish);
    const kero = new THREE.Mesh(new THREE.CylinderGeometry(C(2.5), C(2.5), C(1.4), 32), MP({ color:0xf5e8a0, transparent:true, opacity:0.35, roughness:0.05, depthWrite:false }));
    kero.position.y = C(0.95); kero.renderOrder = 7; g.add(kero);
  }
  const smp = new THREE.Mesh(metalGeometry(id), metalMaterial(id)); smp.position.y = C(0.3); sh(smp); g.add(smp); samples[id] = smp;
  const lbl = makeLabel([r.f, L.sub[id], ''], 200, 120);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(C(4.6), C(2.8)), M(0xffffff, 0.7, 0, { map:lbl, side:THREE.DoubleSide }));
  card.position.set(0, C(1.3), C(5.0)); card.rotation.x = -0.6; g.add(card);
  g.position.set(U(r.x), 0, U(0.08)); g.userData.home = g.position.clone();
  g.userData.reag = id; g.userData.height = C(1.5);
  APP.add(g); reagentObjs[id] = g;
}
function updateSampleScale(id) {
  const r = REAG[id]; if (!r || r.kind!=='metal') return;
  samples[id].scale.setScalar(Math.cbrt(AMOUNT[id]/r.def));
}

/* ---------------- Анбӯр ---------------- */
const tongs = new THREE.Group(); tongs.visible = false; APP.add(tongs);
const tongArms = [];
{
  const st = M(0xc9ced3, 0.25, 0.95);
  for (const s of [-1,1]) { const arm = new THREE.Group(); const b = box(C(0.35), C(0.12), C(16), st, arm, 0, 0, C(-8)); arm.position.x = s*C(0.25); tongs.add(arm); tongArms.push(arm); }
  box(C(1), C(0.3), C(1.2), st, tongs, 0, 0, C(-16));
}
function tongsOpen(a) { tongArms[0].rotation.y = a; tongArms[1].rotation.y = -a; }

/* ---------------- Ҷараёни маҳлул ва қатраҳо ---------------- */
const streamMat = MP({ color:0xdcefff, roughness:0.05, transparent:true, opacity:0.6, depthWrite:false });
const stream = new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,10,1,true), streamMat); stream.visible = false; stream.renderOrder = 7; APP.add(stream);
function setStream(a, b, r) {
  const d = b.clone().sub(a); stream.position.copy(a).add(b).multiplyScalar(0.5);
  stream.scale.set(r, d.length(), r); stream.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d.normalize());
}

/* ---------------- Системаҳои зарраҳо (дар стакан) ---------------- */
let QUAL = 'high';
const PMAX = { bubbles:520, ppt:320, splash:90, flame:26, smoke:60, steam:40 };
const sphereGeo = new THREE.SphereGeometry(1, 10, 8);
const bubbleMat = new THREE.MeshStandardMaterial({ color:0xffffff, transparent:true, opacity:0.5, roughness:0.02, metalness:0.2, envMapIntensity:2.2, depthWrite:false });
const bubbles = new THREE.InstancedMesh(sphereGeo, bubbleMat, PMAX.bubbles); bubbles.count = 0; bubbles.frustumCulled = false; bubbles.renderOrder = 8; beaker.add(bubbles);
const bubbleData = [];
const pptMat = new THREE.MeshStandardMaterial({ color:0x4f9be0, roughness:0.9 });
const ppt = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0), pptMat, PMAX.ppt); ppt.count = 0; ppt.frustumCulled = false; beaker.add(ppt);
const pptData = [];
const splashMat = new THREE.MeshStandardMaterial({ color:0xdcefff, transparent:true, opacity:0.7, roughness:0.05 });
const splash = new THREE.InstancedMesh(sphereGeo, splashMat, PMAX.splash); splash.count = 0; splash.frustumCulled = false; beaker.add(splash);
const splashData = [];
const flameTexV = glowTex('255,255,255', 0.35);
const smokeTex = canvasTex(64,64,(g,w,h)=>{ const r=g.createRadialGradient(32,32,0,32,32,32); r.addColorStop(0,'rgba(255,255,255,.8)'); r.addColorStop(0.6,'rgba(255,255,255,.25)'); r.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=r; g.fillRect(0,0,w,h); }, { aniso:1 });
function spritePool(n, mat) { const arr = []; for (let i=0;i<n;i++){ const s = new THREE.Sprite(mat.clone()); s.visible = false; s.userData.life = 0; s.renderOrder = 10; arr.push(s); } return arr; }
const flames = spritePool(PMAX.flame, new THREE.SpriteMaterial({ map:flameTexV, color:0xb070ff, blending:THREE.AdditiveBlending, depthWrite:false, transparent:true }));
flames.forEach(s=>beaker.add(s));
const smokes = spritePool(PMAX.smoke, new THREE.SpriteMaterial({ map:smokeTex, color:0xe8e8e8, depthWrite:false, transparent:true, opacity:0 }));
smokes.forEach(s=>beaker.add(s));
const steams = spritePool(PMAX.steam, new THREE.SpriteMaterial({ map:smokeTex, color:0xffffff, depthWrite:false, transparent:true, opacity:0 }));
steams.forEach(s=>beaker.add(s));
// distance дар воҳидҳои ҷаҳонӣ (м) аст, на дар миқёси APP
const flameLight = new THREE.PointLight(0xb070ff, 0, 0.3, 2); beaker.add(flameLight);
const flashLight = new THREE.PointLight(0xfff0c0, 0, 1.2, 2); beaker.add(flashLight);
const decoSteam = spritePool(36, new THREE.SpriteMaterial({ map:smokeTex, color:0xffffff, depthWrite:false, transparent:true, opacity:0 }));
decoSteam.forEach((s,i)=>{ const src = STEAM[i%STEAM.length]; s.userData.src = src; src.parent.add(s); s.userData.life = -Math.random()*3; });

const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function spawnBubble(x, y, z, size, vy=1) {
  const cap = QUAL==='low' ? 160 : PMAX.bubbles;
  if (bubbleData.length >= cap) return;
  bubbleData.push({ x, y, z, s:size, vy:vy*rnd(0.8,1.3), ph:rnd(0,6.28), life:0 });
}
function spawnPpt(n) {
  const cap = QUAL==='low' ? 120 : PMAX.ppt;
  for (let i=0;i<n && pptData.length<cap;i++) {
    const a = rnd(0,6.28), py = BK.bottom + liqH()*rnd(0.4,0.95), rr = Math.sqrt(Math.random())*Math.min(BK.r, rIn(py))*0.8;
    pptData.push({ x:Math.cos(a)*rr, y:py, z:Math.sin(a)*rr, s:C(rnd(0.03,0.08)), rest:false, rx:rnd(0,6), ry:rnd(0,6) });
  }
}
function spawnSplash(n, x, y, z) {
  for (let i=0;i<n && splashData.length<PMAX.splash;i++)
    splashData.push({ x, y, z, vx:C(rnd(-6,6)), vy:C(rnd(6,14)), vz:C(rnd(-6,6)), s:C(rnd(0.06,0.14)), life:0 });
}
function spawnSprite(pool, x, y, z, s, life, extra={}) {
  const sp = pool.find(p=>!p.visible); if (!sp) return null;
  sp.visible = true; sp.position.set(x,y,z); sp.scale.setScalar(s); sp.userData = { life:0, max:life, s0:s, ...extra, src:sp.userData.src };
  return sp;
}
function clearParticles() {
  bubbleData.length = 0; pptData.length = 0; splashData.length = 0;
  bubbles.count = ppt.count = splash.count = 0;
  for (const s of [...flames, ...smokes, ...steams]) s.visible = false;
  flameLight.intensity = 0; flashLight.intensity = 0;
}
