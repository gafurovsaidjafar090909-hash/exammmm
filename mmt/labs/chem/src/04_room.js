
/* =====================================================================
   РАВШАНӢ
   ===================================================================== */
const hemi = new THREE.HemisphereLight(0xe6eef6, 0xb0a89c, 0.85); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 3.4);
sun.position.set(-9.5, 5.2, 2.6); sun.target.position.set(0.2, 0.6, 0.6);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left:-5, right:5, top:4, bottom:-4, near:1, far:22 });
sun.shadow.mapSize.set(2048,2048); sun.shadow.radius = 3; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);

const LG = {}; // гурӯҳҳои чароғҳо: table, desk, red, led, tree, map
function lightGroup(name, on, apply) { LG[name] = { on, apply, switches:[] }; }
function setLight(name, on) {
  const g = LG[name]; if (!g) return; g.on = on; g.apply(on);
  for (const s of g.switches) s.show(on);
}

/* Рафи китоб — «дарахт» (девори чап) бо хоҳиши корбар хориҷ карда шуд (2026-12-02).
   Гурӯҳи 'tree' холӣ мемонад, чунки 07_sim.js setLight('tree', …)-ро даъват мекунад. */
lightGroup('tree', true, () => {});

/* ---------------- Истгоҳи реактивҳо (девори қафо, чап) ---------------- */
function makeFlask(kind, s=1, liq=null, liqFill=0.4) {
  const g = new THREE.Group(); const gm = glassMat();
  let prof, liqProf = null;
  if (kind==='cone') {
    prof = [[0,0],[0.045,0],[0.05,0.006],[0.05,0.012],[0.017,0.098],[0.016,0.13],[0.02,0.134]];
  } else if (kind==='round') {
    prof = []; for (let i=0;i<=14;i++){ const a = -Math.PI/2 + i/14*Math.PI*0.86; prof.push([Math.cos(a)*0.045, 0.045+Math.sin(a)*0.045]); }
    prof.push([0.015,0.1],[0.015,0.14],[0.019,0.143]);
  } else if (kind==='beaker') {
    prof = [[0,0],[0.033,0],[0.035,0.004],[0.035,0.095],[0.038,0.098]];
  } else if (kind==='cyl') {
    prof = [[0,0],[0.012,0],[0.012,0.2],[0.015,0.203]];
  }
  const pts = prof.map(([r,y])=>new THREE.Vector2(r*s,y*s));
  const gl = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), gm); gl.renderOrder = 5; g.add(gl);
  if (kind==='cyl') { cyl(0.03*s,0.03*s,0.006*s, glassMat(0xffffff,0.3), g, 0, 0.003*s, 0); }
  if (liq !== null) {
    const top = prof[prof.length-1][1]*liqFill;
    const lp = [];
    for (const [r,y] of prof) { if (y <= top) lp.push(new THREE.Vector2(Math.max(0,r*0.94)*s, y*s)); }
    const rt = radiusAt(prof, top)*0.94; lp.push(new THREE.Vector2(rt*s, top*s), new THREE.Vector2(0, top*s));
    const lm = new THREE.Mesh(new THREE.LatheGeometry(lp, 32),
      MP({ color:liq, roughness:0.1, transparent:true, opacity:0.75, transmission:0, depthWrite:false }));
    lm.renderOrder = 4; g.add(lm); g.userData.liquidTop = top*s;
  }
  g.userData.height = prof[prof.length-1][1]*s;
  return g;
}
function radiusAt(prof, y) {
  for (let i=1;i<prof.length;i++) if (prof[i][1] >= y) { const [r0,y0]=prof[i-1],[r1,y1]=prof[i]; return lerp(r0,r1,(y-y0)/Math.max(1e-6,y1-y0)); }
  return prof[prof.length-1][0];
}
const STEAM = []; // манбаъҳои буғи ороишӣ
{
  const g = new THREE.Group();
  const white = M(0xf3f3f1, 0.45), gray = M(0x8a9097, 0.4, 0.75), dark = M(0x2a2d31, 0.5);
  // тумба
  box(2.1, 0.82, 0.58, white, g, 0, 0.45, 0.29);
  box(2.1, 0.06, 0.54, M(0x2a2d31,0.6), g, 0, 0.03, 0.27);
  for (let i=0;i<4;i++) {
    const x = -0.79 + i*0.525;
    box(0.51, 0.74, 0.012, gray, g, x, 0.47, 0.584);
    box(0.47, 0.70, 0.014, white, g, x, 0.47, 0.588);
    box(0.012, 0.16, 0.02, gray, g, x + (i%2? -0.2:0.2), 0.62, 0.6);
  }
  box(2.14, 0.035, 0.62, M(0xf7f7f5,0.3), g, 0, 0.878, 0.31);
  box(2.14, 0.035, 0.01, dark, g, 0, 0.878, 0.625);
  // панели розеткаҳо
  const sp = box(1.3, 0.16, 0.02, white, g, 0, 1.02, 0.01);
  for (let i=0;i<4;i++) {
    const so = new THREE.Group();
    rbox(0.2, 0.09, 0.018, 0.008, M(0xfafafa,0.4), so, 0, 0, 0);
    for (const dx of [-0.05,0.05]) { cyl(0.022,0.022,0.006, M(0xe9e9e9,0.5), so, dx, 0, 0.011).rotation.x = Math.PI/2;
      for (const px of [-0.008,0.008]) cyl(0.0025,0.0025,0.004, dark, so, dx+px, 0, 0.0145).rotation.x = Math.PI/2; }
    so.position.set(-0.48 + i*0.32, 1.02, 0.03); g.add(so);
  }
  tip(sp, L.decor.sockets);
  // сутунҳои сӯрохдор
  const perfTex = canvasTex(32, 256, (c,w,h)=>{ c.fillStyle='#9aa1a8'; c.fillRect(0,0,w,h); c.fillStyle='#2b2f33';
    for (let y=6;y<h;y+=12) { c.fillRect(8,y,5,7); c.fillRect(19,y,5,7); } }, { aniso:4 });
  for (const x of [-1.02, 0, 1.02]) box(0.06, 1.4, 0.04, M(0xffffff,0.45,0.6,{map:perfTex}), g, x, 1.72, 0.03);
  // рафҳо, дастакҳо, склянкаҳо
  const bottleColors = [0x1f5fbf,0xe07a1f,0xb06a12,0x2f9a4a,0x7a3fb0,0xc0262a,0xb8d02a,0xf2f2f2,0x2a7fd0,0xd9a020];
  const bodies = [], caps = [];
  seed = 31;
  for (const y of [1.36, 1.74, 2.12]) {
    box(2.08, 0.022, 0.28, gray, g, 0, y, 0.15);
    const rail = cyl(0.007,0.007,2.06, gray, g, 0, y+0.07, 0.285); rail.rotation.z = Math.PI/2;
    for (const x of [-1.0,0,1.0]) cyl(0.005,0.005,0.07, gray, g, x, y+0.035, 0.285);
    let x = -0.98;
    while (x < 0.98) {
      const r = srnd(0.025,0.045), h = srnd(0.09,0.2);
      if (Math.abs(x) < 0.04 || Math.abs(Math.abs(x)-1.02) < 0.04) { x += 0.06; continue; }
      const z = 0.12 + srnd(-0.04,0.05);
      bodies.push([x, y+0.011+h/2, z, r, h, bottleColors[Math.floor(srnd(0,bottleColors.length))]]);
      caps.push([x, y+0.011+h+0.015, z, r*0.55, 0.03, srnd()<0.6?0x111111:0xf4f4f4]);
      x += r*2 + srnd(0.008,0.03);
    }
  }
  const instCyl = (list, mat) => {
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,20), mat, list.length);
    const m4 = new THREE.Matrix4(), col = new THREE.Color();
    list.forEach(([x,y,z,r,h,cc],i)=>{ m4.makeScale(r,h,r); m4.setPosition(x,y,z); im.setMatrixAt(i,m4); im.setColorAt(i,col.set(cc)); });
    sh(im); g.add(im); return im;
  };
  instCyl(bodies, M(0xffffff, 0.12, 0, { envMapIntensity:1.4 }));
  instCyl(caps, M(0xffffff, 0.5));
  // колбаҳо дар болои мизча
  const fl = [['round',0x3a7bff,0.55],['cone',0xff8a1f,0.45],['round',0x38c05a,0.5],['cone',0xb040ff,0.4],['cone',0xff3355,0.5],['round',0xe8e040,0.45],['beaker',0x40d0d0,0.6]];
  fl.forEach(([k,c,f],i)=>{
    const f3 = makeFlask(k, 1.2, c, f); f3.position.set(-0.85 + i*0.27, 0.9, 0.3 + (i%2)*0.08); g.add(f3);
    if (i<4) STEAM.push({ parent:g, x:f3.position.x, y:0.9+f3.userData.height, z:f3.position.z });
  });
  onWall(g, 'B', -2.55, 0, 0);
  tip(g, L.decor.station);
  room.userData.station = g;
}

/* ---------------- Калидҳои деворӣ ---------------- */
const SWITCHES = [];
function makeSwitch(wall, a, y, group, tipName) {
  const g = new THREE.Group();
  rbox(0.085, 0.085, 0.012, 0.006, M(0xf6f6f4,0.35), g, 0, 0, 0.006);
  const key = new THREE.Group(); key.position.set(0,0,0.014); g.add(key);
  rbox(0.055, 0.055, 0.012, 0.005, M(0xffffff,0.3), key, 0, 0, 0.006);
  const indMat = new THREE.MeshStandardMaterial({ color:0x111111, emissive:0x22ff66, emissiveIntensity:3 });
  cyl(0.004,0.004,0.004, indMat, key, 0, 0.018, 0.013).rotation.x = Math.PI/2;
  onWall(g, wall, a, y, 0.0);
  const sw = { g, key, group, show(on){ key.rotation.x = on ? -0.14 : 0.14; indMat.emissive.set(on?0x22ff66:0xff3020); indMat.emissiveIntensity = on?3.2:1.2; } };
  g.userData.switch = sw; g.userData.tip = { name: tipName, desc: L.tipSwitch };
  SWITCHES.push(sw); LG[group].switches.push(sw); sw.show(LG[group].on);
  return sw;
}

/* ---------------- Тахтаи интерактивӣ 86" ---------------- */
const ELEMENTS = ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' ');
function elemCat(z) {
  if ([3,11,19,37,55,87].includes(z)) return 'alk';
  if ([4,12,20,38,56,88].includes(z)) return 'ae';
  if ((z>=57&&z<=71)||(z>=89&&z<=103)) return 'ln';
  if ([1,6,7,8,15,16,34].includes(z)) return 'nm';
  if ([9,17,35,53,85,117].includes(z)) return 'hal';
  if ([2,10,18,36,54,86,118].includes(z)) return 'nob';
  if ([5,14,32,33,51,52].includes(z)) return 'met';
  if ([13,31,49,50,81,82,83,84,113,114,115,116].includes(z)) return 'pt';
  return 'tr';
}
const CAT_COL = { alk:'#ff4b4b', ae:'#ff9a2e', tr:'#ffd83a', nm:'#3ee07a', hal:'#ff6fc0', nob:'#a77bff', met:'#2fe0d0', ln:'#e8306a', pt:'#8fb3d9' };
const CAT_NAME = { alk:'Ишқорӣ', ae:'Ишқорзаминӣ', tr:'Гузариш', nm:'Ғайриметаллҳо', hal:'Галогенҳо', nob:'Инертӣ', met:'Нимметаллҳо', ln:'Лантаноид/актиноид', pt:'Металлҳои дигар' };
function elemPos(z) {
  if (z===1) return [1,1]; if (z===2) return [18,1];
  if (z<=10) return [z<=4? z-2 : z+8, 2];
  if (z<=18) return [z<=12? z-10 : z, 3];
  if (z<=36) return [z-18, 4]; if (z<=54) return [z-36, 5];
  if (z>=57&&z<=71) return [z-54, 9]; if (z>=89&&z<=103) return [z-86, 10];
  if (z<=56) return [z-54, 6]; if (z<=86) return [z-68, 6];
  if (z<=88) return [z-86, 7]; return [z-100, 7];
}
let boardTex;
function drawBoard(g, w, h) {
  const bg = g.createLinearGradient(0,0,w,h); bg.addColorStop(0,'#0c1a17'); bg.addColorStop(1,'#10221e');
  g.fillStyle = bg; g.fillRect(0,0,w,h);
  g.fillStyle = 'rgba(255,255,255,.03)'; for (let i=0;i<40;i++) g.fillRect(srnd(0,w),srnd(0,h),srnd(20,120),1);
  const X0 = 46, Y0 = 62, CW = 46, CH = 43;
  g.fillStyle = '#e8f0ec'; g.font = FONT(800, 22); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillText('Ҷадвали даврии элементҳои кимиёвӣ', X0, 30);
  g.font = FONT(700, 12); g.fillStyle = '#9fc4b6';
  g.fillText('Гурӯҳҳо', X0 + CW*8.2, 46);
  g.save(); g.translate(18, Y0 + CH*3.5); g.rotate(-Math.PI/2); g.textAlign='center'; g.fillText('Давр', 0, 0); g.restore();
  g.textAlign = 'center'; g.font = FONT(700, 10);
  for (let c=1;c<=18;c++) g.fillText(c, X0 + (c-0.5)*CW, 58);
  for (let p=1;p<=7;p++) g.fillText(p, X0-10, Y0 + (p-0.5)*CH + 4);
  for (let z=1; z<=118; z++) {
    const [col,row] = elemPos(z), cat = elemCat(z), cc = CAT_COL[cat];
    const x = X0 + (col-1)*CW, y = Y0 + (row-1)*CH + (row>=9 ? 14 : 0);
    g.save(); g.shadowColor = cc; g.shadowBlur = 9;
    g.strokeStyle = cc; g.lineWidth = 1.6; g.fillStyle = cc + '26';
    g.beginPath(); g.roundRect(x+2, y+2, CW-4, CH-4, 4); g.fill(); g.stroke(); g.restore();
    g.fillStyle = '#d8e6e0'; g.font = FONT(600, 8.5); g.textAlign = 'left'; g.fillText(z, x+5, y+12);
    g.fillStyle = '#ffffff'; g.font = FONT(800, 16); g.textAlign = 'center'; g.fillText(ELEMENTS[z-1], x+CW/2, y+CH-11);
  }
  g.fillStyle = '#ff8fb0'; g.font = FONT(700, 10.5); g.textAlign = 'right';
  g.fillText('Лантаноидҳо (57–71)', X0 + 2.9*CW, Y0 + 8*CH + 14 + CH/2 + 4);
  g.fillText('Актиноидҳо (89–103)', X0 + 2.9*CW, Y0 + 9*CH + 14 + CH/2 + 4);
  // шарҳи рангҳо
  let lx = X0 + 2.2*CW, ly = Y0 + 0.25*CH; g.textAlign='left'; g.font = FONT(600, 10);
  Object.entries(CAT_NAME).forEach(([k,n],i)=>{ const cx = lx + (i%3)*118, cy = ly + Math.floor(i/3)*16;
    g.fillStyle = CAT_COL[k]; g.fillRect(cx, cy, 10, 10); g.fillStyle='#cfe0d8'; g.fillText(n, cx+14, cy+9); });
  // панели асбобҳо ва соат
  const px = w - 92; g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.roundRect(px, 14, 80, h-28, 10); g.fill();
  const now = new Date(); const hh = String(now.getHours()).padStart(2,'0'), mm = String(now.getMinutes()).padStart(2,'0');
  g.fillStyle = '#ffffff'; g.font = FONT(800, 22); g.textAlign = 'center'; g.fillText(`${hh}:${mm}`, px+40, 48);
  g.font = FONT(600, 9.5); g.fillStyle = '#9fc4b6'; g.fillText(now.toLocaleDateString('ru-RU'), px+40, 64);
  const tools = ['✎','◯','▭','⌫','↶','⤢','⚙'];
  tools.forEach((t,i)=>{ g.fillStyle = i===0?'#2fbf8f':'rgba(255,255,255,.1)'; g.beginPath(); g.roundRect(px+16, 84+i*58, 48, 48, 10); g.fill();
    g.fillStyle = '#fff'; g.font = FONT(700, 22); g.fillText(t, px+40, 116+i*58); });
}
{
  const g = new THREE.Group();
  rbox(2.04, 1.21, 0.05, 0.015, M(0x121417,0.35,0.3), g, 0, 0, 0);
  boardTex = canvasTex(1024, 590, drawBoard, { text:true, aniso:8 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.96,1.13), new THREE.MeshStandardMaterial({ color:0x000000, emissive:0xffffff, emissiveMap:boardTex, emissiveIntensity:1.05, roughness:0.25, metalness:0 }));
  scr.position.z = 0.0255; scr.userData.elemBoard = true; g.add(scr); // клик → маълумотномаи элемент (09_elements.js)
  box(0.9, 0.025, 0.07, M(0x1a1c1f,0.4,0.4), g, 0, -0.63, 0.03);
  const pen = cyl(0.006,0.006,0.16, M(0xeeeeee,0.3), g, 0.2, -0.61, 0.04); pen.rotation.z = Math.PI/2;
  onWall(g, 'B', 0, 1.55, 0.03);
  tip(g, L.decor.board, '118 элемент');
  setInterval(()=>boardTex.userData.redraw(), 30000);
}

/* ---------------- Ҷевони зарфҳо (девори қафо, рост) ---------------- */
{
  const g = new THREE.Group();
  const white = M(0xf4f4f2,0.45), inner = M(0x3b4048,0.75), dark = M(0x333333,0.5); // даруни торик — шишаи шаффоф аз берун намоён
  box(2.0, 0.85, 0.46, white, g, 0, 0.425, 0.23);
  for (let i=0;i<4;i++) { const x = -0.75 + i*0.5;
    box(0.48, 0.76, 0.015, M(0xfbfbfa,0.4), g, x, 0.44, 0.465);
    box(0.012, 0.12, 0.02, M(0xb8bcc0,0.3,0.8), g, x + (i%2? -0.2 : 0.2), 0.62, 0.48); }
  box(2.04, 0.03, 0.48, white, g, 0, 0.865, 0.24);
  // қисми болоӣ
  box(2.0, 1.08, 0.02, inner, g, 0, 1.42, 0.01);
  box(0.03, 1.08, 0.38, white, g, -0.985, 1.42, 0.19); box(0.03, 1.08, 0.38, white, g, 0.985, 1.42, 0.19);
  box(2.0, 0.04, 0.38, white, g, 0, 1.95, 0.19);
  const shelfGlass = glassMat(0xd8f0ea, 0.12, 0.08);
  for (const y of [1.24, 1.6]) { const s = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.008, 0.34), shelfGlass); s.position.set(0,y,0.19); g.add(s); }
  // шишаи дарҳо қариб пурра шаффоф — зарфҳо ва реактивҳо аз берун намоёнанд (2026-12-05)
  const doorGlass = glassMat(0xeaf4f6, 0.02, 0.03);
  doorGlass.envMapIntensity = 0.08; doorGlass.clearcoat = 0; doorGlass.specularIntensity = 0.25;
  // дарҳои шишагӣ дар ошиқ (hinge) — ҳангоми гирифтани реактив кушода мешаванд
  const doors = [];
  for (let i=0;i<4;i++) { const x = -0.75 + i*0.5, hs = i%2 ? 0.24 : -0.24;
    const d = new THREE.Group(); d.position.set(x+hs, 1.42, 0.39); g.add(d);
    for (const [w,h,dx,dy] of [[0.48,0.03,0,0.52],[0.48,0.03,0,-0.52],[0.03,1.06,-0.225,0],[0.03,1.06,0.225,0]]) box(w,h,0.02, white, d, dx-hs, dy, 0);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.43,1.02), doorGlass); p.position.set(-hs,0,0); p.renderOrder = 6; d.add(p);
    box(0.01,0.1,0.015, M(0xb8bcc0,0.3,0.8), d, (i%2?-0.19:0.19)-hs, -0.12, 0.015);
    d.userData.cabDoor = i; doors.push({ g:d, sign: hs < 0 ? -1 : 1, open:false }); }
  // мундариҷа
  const items = [['beaker',-0.85,0.88,null],['beaker',-0.72,0.88,0x55aaff],['cyl',-0.58,0.88,null],['cyl',-0.5,0.88,0x88ff88],['cone',-0.32,0.88,null],['round',-0.12,0.88,0xffaa33],
                 ['cone',-0.85,1.25,0xff4466],['round',-0.6,1.25,null],['beaker',-0.4,1.25,null],['cyl',0.55,1.25,null],['cone',0.75,1.25,0x66ddff],['round',0.9,1.25,null],
                 ['beaker',-0.85,1.61,null],['beaker',-0.7,1.61,null],['cone',-0.5,1.61,null],['round',0.1,1.61,0xc070ff],['cone',0.35,1.61,null],['cyl',0.6,1.61,null],['cyl',0.68,1.61,null]];
  // рафҳои шишагӣ (1,24 ва 1,6) барои реактивҳои таҷриба холӣ мемонанд — танҳо зарфҳои поёнӣ
  // ҳамаи сатҳҳои ҷевон барои реактивҳо холӣ мемонанд (органика — дар сатҳи поён)
  void items;
  // микроскоп
  const mic = new THREE.Group(); const mw = M(0xf6f6f6,0.35), mk = M(0x222222,0.4,0.3);
  rbox(0.12,0.025,0.16,0.01,mw,mic,0,0.012,0); rbox(0.03,0.2,0.04,0.01,mw,mic,0,0.12,-0.05);
  box(0.09,0.008,0.08,mk,mic,0,0.1,0.01); const tube = cyl(0.016,0.016,0.12,mw,mic,0,0.2,-0.005); tube.rotation.x = 0.35;
  cyl(0.011,0.011,0.04,mk,mic,0,0.27,-0.035).rotation.x = 0.35; cyl(0.012,0.012,0.03,mk,mic,0,0.14,0.02);
  mic.position.set(0.25, 0.88, 0.18); // микроскоп дигар дар ҷевон нест — ҷой барои реактивҳо
  // қуттиҳо
  const mkBox = (label, x, y, w, col) => {
    const t = canvasTex(256, 128, (c,W,H)=>{ c.fillStyle=col; c.fillRect(0,0,W,H); c.fillStyle='#fff'; c.font=FONT(800,30); c.textAlign='center'; c.textBaseline='middle'; c.fillText(label, W/2, H/2); }, { text:true });
    const mats = [M(col,0.7),M(col,0.7),M(col,0.7),M(col,0.7),M(0xffffff,0.6,0,{map:t}),M(col,0.7)];
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, w*0.5, 0.12), mats); sh(b); b.position.set(x, y+w*0.25, 0.2); g.add(b); return b;
  };
  onWall(g, 'B', 2.45, 0, 0);
  room.userData.cabinet = g; room.userData.cabDoors = doors;
  tip(g, L.decor.cabinet);
}

/* ---------------- Чароғҳои сурхи овезон ---------------- */
const redLights = [], redMats = [];
function makePendant(x, z) {
  const g = new THREE.Group();
  const shadeMat = M(0xc0201c, 0.32, 0.65, { side:THREE.DoubleSide });
  const prof = [new THREE.Vector2(0.03,0.2), new THREE.Vector2(0.045,0.19), new THREE.Vector2(0.06,0.13), new THREE.Vector2(0.16,0.02), new THREE.Vector2(0.17,0)];
  const sh1 = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), shadeMat); sh(sh1); g.add(sh1);
  const bm = emissive(0xffd0a0, 6); redMats.push(bm);
  mesh(new THREE.SphereGeometry(0.04, 16, 12), bm, g, 0, 0.06, 0, false);
  const cordLen = RH - 2.05 - 0.2;
  cyl(0.004,0.004,cordLen, M(0x111111,0.6), g, 0, 0.2 + cordLen/2, 0);
  const pl = new THREE.PointLight(0xff7a5a, 5, 6, 2); pl.position.set(0, 0.0, 0); g.add(pl); redLights.push(pl);
  g.position.set(x, 2.05, z); room.add(g); tip(g, L.decor.pendant);
}
// Чароғҳои овезон хориҷ карда шуданд (гурӯҳи 'red' барои мутобиқат холӣ мемонад)
lightGroup('red', false, on => { redLights.forEach(l=>l.intensity = on?5:0); redMats.forEach(m=>m.emissiveIntensity = on?m.userData.baseEI:0.05); });

/* ---------------- Расми илмӣ (девори рост) ---------------- */
function drawMural(g, w, h) {
  const bg = g.createLinearGradient(0,0,0,h); bg.addColorStop(0,'#1f3b4d'); bg.addColorStop(1,'#16303f');
  g.fillStyle = bg; g.fillRect(0,0,w,h);
  g.strokeStyle='rgba(255,255,255,.05)'; for(let i=0;i<w;i+=32){ g.beginPath(); g.moveTo(i,0); g.lineTo(i,h); g.stroke(); g.beginPath(); g.moveTo(0,i); g.lineTo(w,i); g.stroke(); }
  const shelfY = [300, 560, 820];
  for (const y of shelfY) { g.fillStyle='#b9895a'; g.fillRect(60,y,w-120,18); g.fillStyle='#8a5f3a'; g.fillRect(60,y+18,w-120,8); }
  // атом
  g.save(); g.translate(200,180); g.strokeStyle='#7fd8ff'; g.lineWidth=5;
  for (let i=0;i<3;i++){ g.save(); g.rotate(i*Math.PI/3); g.beginPath(); g.ellipse(0,0,95,34,0,0,Math.PI*2); g.stroke(); g.restore(); }
  g.fillStyle='#ff5a5a'; g.beginPath(); g.arc(0,0,18,0,Math.PI*2); g.fill(); g.fillStyle='#fff'; for (const a of [0.3,2.4,4.4]) { g.beginPath(); g.arc(Math.cos(a)*90*0.9, Math.sin(a)*60*0.6,8,0,Math.PI*2); g.fill(); } g.restore();
  // шапарак
  g.save(); g.translate(510,210); g.fillStyle='#ffb02e'; for (const s of [-1,1]) { g.beginPath(); g.ellipse(s*45,-25,48,36,s*0.5,0,Math.PI*2); g.fill(); g.beginPath(); g.ellipse(s*35,30,30,26,-s*0.4,0,Math.PI*2); g.fill(); }
  g.fillStyle='#2a1a10'; g.fillRect(-5,-50,10,100); g.strokeStyle='#2a1a10'; g.lineWidth=3; g.beginPath(); g.moveTo(0,-48); g.lineTo(-20,-80); g.moveTo(0,-48); g.lineTo(20,-80); g.stroke();
  g.fillStyle='#fff3'; for (const s of [-1,1]) { g.beginPath(); g.arc(s*50,-28,10,0,Math.PI*2); g.fill(); } g.restore();
  // глобус
  g.save(); g.translate(800,200); g.fillStyle='#3a8fd8'; g.beginPath(); g.arc(0,0,82,0,Math.PI*2); g.fill(); g.fillStyle='#4fbf5a';
  g.beginPath(); g.ellipse(-25,-20,32,42,0.4,0,Math.PI*2); g.fill(); g.beginPath(); g.ellipse(35,25,26,30,-0.3,0,Math.PI*2); g.fill();
  g.strokeStyle='#d9b060'; g.lineWidth=7; g.beginPath(); g.arc(0,0,96,-2.2,1.2); g.stroke(); g.fillStyle='#d9b060'; g.fillRect(-40,92,80,8); g.restore();
  // микроскоп
  g.save(); g.translate(200,470); g.fillStyle='#e8eef2'; g.fillRect(-60,70,120,18); g.fillRect(10,-30,22,105); g.save(); g.rotate(-0.4); g.fillRect(-30,-90,30,110); g.restore();
  g.fillStyle='#3b4a55'; g.fillRect(-40,20,80,8); g.fillRect(-50,-110,22,30); g.restore();
  // колбаҳо
  const flask = (x,y,c,s=1)=>{ g.save(); g.translate(x,y); g.scale(s,s); g.fillStyle='rgba(220,240,255,.35)'; g.strokeStyle='#e8f6ff'; g.lineWidth=4;
    g.beginPath(); g.moveTo(-12,-90); g.lineTo(-12,-40); g.lineTo(-55,0); g.lineTo(55,0); g.lineTo(12,-40); g.lineTo(12,-90); g.closePath(); g.fill(); g.stroke();
    g.fillStyle=c; g.beginPath(); g.moveTo(-34,-20); g.lineTo(-52,-2); g.lineTo(52,-2); g.lineTo(34,-20); g.closePath(); g.fill(); g.restore(); };
  flask(470,558,'#ff4f8b'); flask(600,558,'#4fd2ff',0.8);
  // ДНК
  g.save(); g.translate(820,440); for (let i=0;i<14;i++){ const y=-100+i*15, x=Math.sin(i*0.6)*45;
    g.strokeStyle='#ffffff55'; g.lineWidth=3; g.beginPath(); g.moveTo(x,y); g.lineTo(-x,y); g.stroke();
    g.fillStyle='#ff6fa8'; g.beginPath(); g.arc(x,y,7,0,Math.PI*2); g.fill(); g.fillStyle='#6fc8ff'; g.beginPath(); g.arc(-x,y,7,0,Math.PI*2); g.fill(); } g.restore();
  // пробиркаҳо бо майсаҳо
  for (let i=0;i<4;i++){ const x=170+i*55, y=815;
    g.fillStyle='rgba(220,240,255,.35)'; g.strokeStyle='#e8f6ff'; g.lineWidth=3; g.beginPath(); g.roundRect(x-12,y-130,24,130,[0,0,12,12]); g.fill(); g.stroke();
    g.fillStyle='#7a5230'; g.fillRect(x-10,y-40,20,38);
    g.strokeStyle='#5fd25a'; g.lineWidth=4; g.beginPath(); g.moveTo(x,y-40); g.quadraticCurveTo(x+4,y-120,x-2,y-170); g.stroke();
    g.fillStyle='#6fe06a'; g.beginPath(); g.ellipse(x-14,y-150,14,6,-0.5,0,Math.PI*2); g.fill(); g.beginPath(); g.ellipse(x+12,y-165,14,6,0.5,0,Math.PI*2); g.fill(); }
  g.fillStyle='#8a5f3a'; g.fillRect(140,812,240,10);
  // чароғи спиртӣ
  g.save(); g.translate(560,815); g.fillStyle='rgba(220,240,255,.45)'; g.beginPath(); g.ellipse(0,-40,60,40,0,0,Math.PI*2); g.fill();
  g.fillStyle='#e8e2d0'; g.fillRect(-12,-100,24,30); g.fillStyle='#fff2'; g.fillRect(-40,-50,80,20);
  const fl = g.createRadialGradient(0,-140,2,0,-130,40); fl.addColorStop(0,'#fff6c0'); fl.addColorStop(0.5,'#ffa53a'); fl.addColorStop(1,'rgba(255,90,30,0)');
  g.fillStyle = fl; g.beginPath(); g.moveTo(0,-190); g.quadraticCurveTo(30,-120,0,-100); g.quadraticCurveTo(-30,-120,0,-190); g.fill(); g.restore();
  // китобҳо
  for (let i=0;i<6;i++){ g.fillStyle=['#c0392b','#2e86c1','#27ae60','#f1c40f','#8e44ad','#e67e22'][i]; g.fillRect(720+i*26, 690-i%2*10, 22, 130+i%2*10); }
  g.fillStyle='#e8f0f4'; g.font=FONT(800,44); g.textAlign='center'; g.fillText('ИЛМ', w/2, 950); g.font=FONT(600,22); g.fillStyle='#9fc4d6'; g.fillText('химия · биология · физика', w/2, 985);
}
// Расми илмӣ (мурал) дар девори рост бо хоҳиши корбар хориҷ карда шуд (2026-12-02); drawMural барои LAB3D.muralJPEG мемонад.

/* ---------------- Харитаи ҷаҳон бо равшанӣ ---------------- */
const CONTINENTS = [
 [[-168,66],[-162,70],[-156,71],[-140,70],[-128,70],[-115,68],[-95,72],[-82,73],[-80,63],[-94,59],[-90,57],[-82,55],[-79,52],[-77,60],[-70,59],[-65,60],[-60,55],[-56,52],[-60,47],[-66,45],[-70,42],[-74,40],[-76,35],[-81,31],[-80,26],[-82,25],[-83,29],[-90,30],[-97,27],[-97,22],[-92,18],[-88,21],[-87,16],[-83,15],[-83,10],[-79,9],[-77,8],[-80,7],[-85,10],[-88,13],[-92,15],[-97,16],[-105,20],[-110,24],[-112,30],[-117,32],[-121,35],[-124,40],[-124,46],[-123,49],[-128,51],[-133,55],[-138,59],[-146,61],[-152,59],[-158,57],[-164,55],[-160,58],[-165,62],[-168,66]],
 [[-77,8],[-72,12],[-63,11],[-60,8],[-52,5],[-50,0],[-44,-2],[-35,-5],[-35,-9],[-39,-13],[-39,-18],[-41,-22],[-45,-23],[-48,-26],[-49,-29],[-53,-34],[-58,-35],[-57,-38],[-62,-39],[-65,-42],[-64,-46],[-68,-50],[-69,-53],[-67,-55],[-72,-54],[-75,-50],[-74,-44],[-73,-38],[-71,-30],[-70,-22],[-70,-18],[-75,-15],[-77,-12],[-80,-6],[-81,-3],[-80,0],[-78,2],[-77,5],[-77,8]],
 [[-73,78],[-60,82],[-40,83],[-22,82],[-18,77],[-21,71],[-25,68],[-32,66],[-40,64],[-43,60],[-48,61],[-51,64],[-53,67],[-54,71],[-58,75],[-66,76],[-73,78]],
 [[-9,43],[-9,37],[-6,36],[-2,37],[0,39],[3,42],[3,43],[7,43],[10,44],[12,42],[16,38],[18,40],[13,44],[14,45],[19,42],[20,40],[23,37],[24,40],[26,41],[29,41],[33,42],[36,41],[41,41],[40,37],[36,36],[35,33],[35,28],[39,22],[43,13],[45,13],[52,16],[57,19],[59,22],[56,26],[52,24],[50,26],[48,29],[50,30],[56,27],[58,25],[62,25],[67,24],[70,21],[73,16],[77,8],[80,13],[80,16],[87,21],[90,22],[92,21],[94,17],[98,16],[98,8],[100,4],[103,1],[104,2],[101,6],[100,13],[102,12],[105,9],[107,11],[109,12],[108,16],[106,19],[108,22],[111,21],[117,23],[120,26],[122,30],[121,32],[119,35],[122,37],[118,38],[118,40],[121,40],[122,39],[125,40],[127,38],[126,35],[129,35],[129,38],[130,43],[135,44],[140,48],[141,53],[137,54],[139,57],[143,59],[150,59],[155,59],[156,62],[163,61],[160,57],[163,55],[163,60],[170,60],[178,63],[180,66],[180,69],[170,70],[160,70],[150,72],[140,72],[130,71],[120,73],[113,74],[105,77],[95,76],[85,74],[80,73],[73,69],[68,68],[60,69],[55,68],[45,68],[41,66],[35,66],[33,69],[28,71],[20,70],[15,68],[12,65],[10,63],[5,62],[5,59],[8,58],[11,59],[12,56],[10,54],[9,57],[8,55],[8,54],[4,52],[2,51],[-2,48],[-5,48],[-1,46],[-2,43],[-9,43]],
 [[-17,21],[-16,14],[-17,13],[-15,11],[-13,8],[-8,4],[-4,5],[2,6],[5,4],[9,4],[10,2],[9,-1],[12,-5],[13,-12],[12,-17],[15,-27],[17,-30],[19,-34],[23,-34],[27,-34],[31,-29],[33,-26],[35,-24],[35,-20],[40,-16],[41,-11],[39,-6],[40,-2],[43,2],[48,6],[51,11],[44,11],[43,12],[39,16],[37,21],[35,25],[33,28],[32,31],[30,31],[25,32],[20,31],[19,30],[15,32],[11,33],[10,37],[3,37],[-2,35],[-6,36],[-10,30],[-13,27],[-17,21]],
 [[114,-22],[113,-26],[115,-34],[118,-35],[123,-34],[129,-31],[134,-32],[138,-35],[140,-38],[145,-38],[150,-37],[153,-31],[153,-25],[150,-22],[146,-19],[145,-15],[142,-11],[141,-14],[140,-17],[136,-15],[137,-12],[132,-11],[129,-15],[126,-14],[122,-18],[114,-22]],
 [[-5,50],[1,51],[2,53],[0,54],[-2,56],[-2,58],[-5,59],[-6,57],[-5,55],[-3,54],[-4,53],[-5,52],[-3,51],[-5,50]],
 [[-10,52],[-6,52],[-6,54],[-7,55],[-10,54],[-10,52]],
 [[-24,65],[-22,66],[-16,66.5],[-13,65],[-15,64],[-19,63.5],[-23,64],[-24,65]],
 [[130,31],[132,34],[135,34],[137,35],[140,35],[141,38],[142,41],[141,43],[143,44],[145,44],[142,46],[140,42],[140,40],[139,37],[136,36],[133,35],[130,33],[130,31]],
 [[95,5],[98,4],[104,-2],[106,-6],[104,-6],[100,-2],[97,2],[95,5]], [[105,-6],[110,-7],[114,-7],[114,-8],[108,-8],[105,-7]],
 [[109,1],[110,-3],[114,-4],[117,-2],[118,1],[119,5],[117,7],[115,5],[111,2],[109,1]], [[119,-5],[120,1],[124,1],[121,-1],[123,-5],[121,-3],[119,-5]],
 [[131,-1],[135,-3],[138,-2],[141,-3],[146,-6],[150,-10],[146,-9],[142,-9],[138,-8],[137,-5],[133,-4],[131,-1]],
 [[120,18],[122,18],[122,14],[124,13],[121,13],[120,15],[120,18]], [[122,8],[126,9],[126,6],[124,6],[122,7],[122,8]], [[123,12],[125,11],[124,10],[122,10],[123,12]],
 [[44,-25],[47,-25],[50,-15],[49,-12],[47,-14],[44,-17],[44,-25]],
 [[173,-35],[175,-37],[178,-38],[176,-41],[175,-41],[174,-39],[173,-35]], [[172,-41],[174,-42],[171,-45],[167,-46],[168,-44],[172,-41]],
 [[-85,22],[-81,23],[-77,22],[-74,20],[-78,20],[-82,22],[-85,22]], [[80,6],[80,9],[82,8],[81,6],[80,6]]
];
const SEAS = [[[28,41],[28,46],[33,46],[38,47],[41,42],[36,41.5]], [[47,45],[50,47],[53,45],[53,41],[54,37],[50,37],[49,40]], [[14,54],[21,55],[21,57],[24,59],[30,60],[23,60],[21,62],[22,65],[19,63],[17,60],[16,57]]];
function drawContinents(g, w, h, glow) {
  const P = ([lo,la]) => [(lo+180)/360*w, (85-la)/145*h];
  const path = poly => { g.beginPath(); poly.forEach((p,i)=>{ const [x,y]=P(p); i?g.lineTo(x,y):g.moveTo(x,y); }); g.closePath(); };
  if (glow) { g.shadowColor = 'rgba(255,170,70,1)'; g.shadowBlur = 26; g.fillStyle = 'rgba(255,170,70,1)'; }
  else g.fillStyle = '#ffffff';
  for (const c of CONTINENTS) { path(c); g.fill(); if (glow) g.fill(); }
  g.shadowBlur = 0; g.globalCompositeOperation = 'destination-out';
  for (const s of SEAS) { path(s); g.fill(); }
  g.globalCompositeOperation = 'source-over';
}
let mapGlowMat;
{
  const g = new THREE.Group(); const W = 3.1, H = 1.25;
  const alpha = canvasTex(1240, 500, (c,w,h)=>drawContinents(c,w,h,false), { srgb:false, aniso:8 });
  const glowT = canvasTex(1240, 500, (c,w,h)=>drawContinents(c,w,h,true), { aniso:4 });
  mapGlowMat = additive(glowT, 0xffb070, 0.8);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(W*1.02,H*1.02), mapGlowMat); gl.position.z = 0.004; g.add(gl);
  const cont = new THREE.Mesh(new THREE.PlaneGeometry(W,H), MP({ color:0x060606, roughness:0.18, metalness:0.1, clearcoat:1, clearcoatRoughness:0.05, alphaMap:alpha, alphaTest:0.5 }));
  cont.position.z = 0.035; sh(cont, false, true); g.add(cont);
  // ҷой барои мизи 2 (дар назди девори рост): харита хурдтар ва ба кунҷ наздиктар
  g.scale.setScalar(0.85); onWall(g, 'R', 2.12, 1.8, 0); tip(g, L.decor.map);
  g.visible = false; DECOR.splice(DECOR.indexOf(g), 1); // харитаи дурахшони ҷаҳон бо хоҳиши корбар хориҷ шуд (2026-12-05)
  lightGroup('map', true, on => { mapGlowMat.opacity = on ? (isDark?1.4:0.6) : 0; });
}

/* ---------------- Мизи ҷазира (бе ҷомашӯй) ---------------- */
const TABLE_H = 0.9, SINK = { x:0.95, z:0, w:0.42, d:0.36, depth:0.19 };
{
  const g = new THREE.Group();
  const s = new THREE.Shape(); s.moveTo(-1.3,-0.5); s.lineTo(1.3,-0.5); s.lineTo(1.3,0.5); s.lineTo(-1.3,0.5); s.lineTo(-1.3,-0.5);
  const tg = new THREE.ExtrudeGeometry(s, { depth:0.04, bevelEnabled:true, bevelThickness:0.004, bevelSize:0.004, bevelSegments:2 });
  tg.rotateX(Math.PI/2); // Shape(x,y)->(x,z)
  const top = new THREE.Mesh(tg, MP({ color:0x0a0a0b, roughness:0.25, metalness:0, clearcoat:0.8, clearcoatRoughness:0.14 }));
  top.position.y = TABLE_H; sh(top); g.add(top);
  // ҷевонҳои кремӣ 
  const cream = M(0xeadfc6, 0.55), plinth = M(0x2a2622,0.7), handle = M(0xb8bcc0,0.3,0.85);
  const ch = TABLE_H-0.04-0.08, cy = 0.08 + ch/2;
  box(2.5, ch, 0.02, cream, g, 0, cy, 0.45); box(2.5, ch, 0.02, cream, g, 0, cy, -0.45);
  box(0.02, ch, 0.9, cream, g, -1.25, cy, 0); box(0.02, ch, 0.9, cream, g, 1.25, cy, 0);
  box(2.5, 0.02, 0.9, cream, g, 0, 0.09, 0);
  box(2.44, 0.08, 0.86, plinth, g, 0, 0.04, 0);
  for (const zf of [1,-1]) for (let i=0;i<5;i++) {
    const x = -1.0 + i*0.5;
    box(0.004, ch-0.02, 0.004, M(0xb7ab92,0.8), g, x+0.25, cy, zf*0.462);
    box(0.14, 0.012, 0.02, handle, g, x, TABLE_H-0.12, zf*0.47);
  }
  room.add(g);
  const tableHit = top; tip(tableHit, L.decor.table);
}

/* ---------------- Чароғи LED-и овезон болои миз ---------------- */
let tableLedMat, tableRect;
{
  const g = new THREE.Group(); const y = 2.15;
  const alu = M(0xb9bec4, 0.3, 0.85);
  rbox(1.3, 0.035, 0.07, 0.008, alu, g, 0, y, 0);
  tableLedMat = emissive(0xffe3b8, 5);
  box(1.26, 0.004, 0.05, tableLedMat, g, 0, y-0.019, 0, false);
  for (const x of [-0.55,0.55]) cyl(0.0012,0.0012,RH-y, M(0x888888,0.4,0.8), g, x, y+(RH-y)/2, 0);
  tableRect = new THREE.RectAreaLight(0xffe0b0, 9, 1.26, 0.12);
  tableRect.position.set(0, y-0.025, 0); tableRect.lookAt(0, 0, 0); g.add(tableRect);
  room.add(g); tip(g, L.decor.led);
  lightGroup('table', true, on => { tableRect.intensity = on ? (isDark?12:9) : 0; tableLedMat.emissiveIntensity = on ? 5 : 0; });
}

/* Чароғи мизии «архитектор» бо хоҳиши корбар хориҷ карда шуд (2026-12-02).
   deskSpot — объекти холӣ (ба саҳна илова намешавад), чунки setQuality онро истифода мебарад; гурӯҳи 'desk' холӣ. */
const deskSpot = new THREE.SpotLight(), deskLedMat = null, lampBase = null;
lightGroup('desk', false, () => {});
lightGroup('led', true, on => { ledStripMat.emissiveIntensity = on ? 5 : 0; ledGlowFloor.opacity = on ? (isDark?0.85:0.45) : 0; ledGlowWall.opacity = on ? (isDark?0.75:0.4) : 0; });

// калидҳо
makeSwitch('B', -1.32, 1.12, 'table', L.decor.sw1);   // поён — LED болои миз
// калиди лентаи LED хориҷ шуд — худи лента нест (2026-12-05)
// калиди харита хориҷ шуд — худи харита нест (2026-12-05)
