
/* =====================================================================
   АСОС: рендерер, саҳна, камера, пасэффектҳо
   ===================================================================== */
const $ = s => document.querySelector(s);
const stageEl = $('#stage');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IS_PHONE = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;
let isDark = false;
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const lerp = (a,b,t)=>a+(b-a)*t;
const rnd = (a=0,b=1)=>a+Math.random()*(b-a);
let seed = 12345; const srnd = (a=0,b=1)=>{ seed=(seed*16807)%2147483647; return a+(seed/2147483647)*(b-a); };

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias:true, powerPreference:'high-performance', preserveDrawingBuffer:false });
} catch(e) { window.__labFail(L.webglFail); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.domElement.setAttribute('tabindex','0');
renderer.domElement.setAttribute('aria-label', L.stageLabel);
stageEl.prepend(renderer.domElement);
RectAreaLightUniformsLib.init();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1d21);
const camera = new THREE.PerspectiveCamera(50, 1, 0.01, 60);
camera.position.set(0.6, 2.1, 3.3); // ҳамон намуди «Ҳуҷра» (ҳарду миз)
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = 0.05; controls.maxDistance = 6.5;
controls.maxPolarAngle = Math.PI*0.94;
controls.target.set(0.5, 1.05, -0.8);
controls.rotateSpeed = 0.7; controls.zoomSpeed = 0.9;

const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;

// Пасэффектҳо
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
const gtao = new GTAOPass(scene, camera, 800, 600);
gtao.blendIntensity = 0.8;
composer.addPass(gtao);
const outline = new OutlinePass(new THREE.Vector2(800,600), scene, camera);
outline.edgeStrength = 6; outline.edgeGlow = 0.6; outline.edgeThickness = 2.2;
outline.visibleEdgeColor.set(0xffd21a); outline.hiddenEdgeColor.set(0x806000);
outline.pulsePeriod = RM ? 0 : 1.6;
composer.addPass(outline);
const bloom = new UnrealBloomPass(new THREE.Vector2(800,600), 0.55, 0.45, 2.2);
composer.addPass(bloom);
composer.addPass(new OutputPass());

/* =====================================================================
   ЁРИРАСОНҲО: маводҳо, геометрия, текстураҳои canvas (2×)
   ===================================================================== */
const ALL_MATS = new Set();
function M(color, rough=0.6, metal=0, extra={}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness:rough, metalness:metal, ...extra });
  ALL_MATS.add(m); return m;
}
function MP(params) { const m = new THREE.MeshPhysicalMaterial(params); ALL_MATS.add(m); return m; }
function emissive(color, intensity=4) {
  const m = new THREE.MeshStandardMaterial({ color:0x000000, emissive:color, emissiveIntensity:intensity, roughness:1 });
  m.userData.baseEI = intensity; ALL_MATS.add(m); return m;
}
// Шиша: MeshPhysical шаффоф + канори френелӣ
const GLASS_MATS = [];
function glassMat(tint=0xffffff, opacity=0.14, rim=0.55) {
  // прозрачное стекло почти без диффуза: видны только блики и кромка
  const col = new THREE.Color(tint); if (opacity < 0.3) col.multiplyScalar(0.12);
  const m = new THREE.MeshPhysicalMaterial({
    color:col, metalness:0, roughness:0.04, transparent:true, opacity, depthWrite:false,
    clearcoat:0.25, clearcoatRoughness:0.03, envMapIntensity:0.45, side:THREE.DoubleSide, ior:1.5, specularIntensity:1
  });
  m.userData.isGlass = true; m.userData.rim = rim;
  m.onBeforeCompile = sh => {
    sh.uniforms.uRim = { value: rim };
    sh.fragmentShader = 'uniform float uRim;\n' + sh.fragmentShader.replace('#include <dithering_fragment>',
      `#include <dithering_fragment>
       float frs = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0);
       gl_FragColor.rgb += vec3(frs * uRim * 0.35);
       gl_FragColor.a = clamp(gl_FragColor.a + frs * uRim, 0.0, 0.95);`);
  };
  m.customProgramCacheKey = () => 'glass'+rim;
  ALL_MATS.add(m); GLASS_MATS.push(m); return m;
}
function sh(mesh, cast=true, recv=true){ mesh.castShadow=cast; mesh.receiveShadow=recv; return mesh; }
function mesh(geo, mat, parent, x=0,y=0,z=0, cast=true) {
  const o = new THREE.Mesh(geo, mat); o.position.set(x,y,z); sh(o, cast, true);
  if (parent) parent.add(o); return o;
}
function box(w,h,d, mat, parent, x=0,y=0,z=0, cast=true) { return mesh(new THREE.BoxGeometry(w,h,d), mat, parent, x,y,z, cast); }
function rbox(w,h,d,r, mat, parent, x=0,y=0,z=0) { return mesh(new RoundedBoxGeometry(w,h,d,3,r), mat, parent, x,y,z); }
function cyl(rt,rb,h, mat, parent, x=0,y=0,z=0, seg=32, open=false) { return mesh(new THREE.CylinderGeometry(rt,rb,h,seg,1,open), mat, parent, x,y,z); }
function tip(obj, name, desc='') { obj.userData.tip = { name, desc }; DECOR.push(obj); return obj; }
const DECOR = [];

const TEXT_TEX = [];   // текстураҳое, ки пас аз боркунии шрифт аз нав кашида мешаванд
function canvasTex(w, h, draw, { text=false, srgb=true, repeat=null, aniso=8 } = {}) {
  const c = document.createElement('canvas'); c.width = w*2; c.height = h*2;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  if (repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repeat[0], repeat[1]); }
  tex.userData.redraw = () => { ctx.setTransform(2,0,0,2,0,0); ctx.clearRect(0,0,w,h); draw(ctx, w, h); tex.needsUpdate = true; };
  tex.userData.redraw();
  if (text) TEXT_TEX.push(tex);
  return tex;
}
const FONT = (wgt, px) => `${wgt} ${px}px "Noto Sans", system-ui, sans-serif`;
function glowTex(color='255,255,255', soft=0.5) {
  return canvasTex(64,64,(g,w,h)=>{
    const r = g.createRadialGradient(32,32,0,32,32,32);
    r.addColorStop(0,`rgba(${color},1)`); r.addColorStop(soft,`rgba(${color},0.35)`); r.addColorStop(1,`rgba(${color},0)`);
    g.fillStyle=r; g.fillRect(0,0,w,h);
  }, { aniso:1 });
}
function gradTex(color='255,40,30', vertical=true) {
  return canvasTex(16,128,(g,w,h)=>{
    const r = g.createLinearGradient(0,h,0,0);
    r.addColorStop(0,`rgba(${color},1)`); r.addColorStop(0.25,`rgba(${color},0.45)`); r.addColorStop(1,`rgba(${color},0)`);
    g.fillStyle=r; g.fillRect(0,0,w,h);
  }, { aniso:1 });
}
function additive(map, color=0xffffff, opacity=1) {
  const m = new THREE.MeshBasicMaterial({ map, color, transparent:true, opacity, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide });
  m.userData.baseOpacity = opacity; return m;
}

/* =====================================================================
   ҲУҶРА: андоза ва деворҳо
   ===================================================================== */
const RX = 4, RZ = 3.5, RH = 3.0;
const room = new THREE.Group(); scene.add(room);
const wallMat = M(0x2a2e32, 0.93, 0);
// Ҷойгиркунӣ дар девор: x — тӯли девор (ба рост), z — аз девор ба ҳуҷра
function onWall(obj, wall, a, y=0, off=0) {
  if (wall==='L') { obj.position.set(-RX+off, y, -a); obj.rotation.y = Math.PI/2; }
  else if (wall==='R') { obj.position.set(RX-off, y, a); obj.rotation.y = -Math.PI/2; }
  else { obj.position.set(a, y, -RZ+off); obj.rotation.y = 0; }
  room.add(obj); return obj;
}

// Фарш — ламинати «булути табиӣ»
const FLOOR_TW = 2.4, FLOOR_TH = 1.52; // плитаи такрорӣ: 2 тахта × 8 қатор
const floorTex = canvasTex(1024, 648, (g,w,h)=>{
  const rows = 8, rh = h/rows, plank = w/2;
  seed = 777;
  for (let r=0; r<rows; r++) {
    const off = Math.floor(srnd(0,5))*plank/5;
    for (let k=-1; k<3; k++) {
      const x0 = k*plank + off, y0 = r*rh;
      const base = [srnd(176,206), srnd(128,152), srnd(84,104)];
      g.fillStyle = `rgb(${base[0]|0},${base[1]|0},${base[2]|0})`;
      g.fillRect(x0, y0, plank, rh);
      // нахҳо
      for (let i=0;i<26;i++){
        const yy = y0 + srnd(2, rh-2), a = srnd(0.05,0.18), dark = srnd()<0.6;
        g.strokeStyle = dark?`rgba(90,55,25,${a})`:`rgba(235,200,150,${a})`;
        g.lineWidth = srnd(0.4,1.6); g.beginPath();
        const amp = srnd(0.5,3), fr = srnd(0.004,0.02), ph = srnd(0,6);
        for (let x=x0; x<=x0+plank; x+=6) g.lineTo(x, yy + Math.sin(x*fr+ph)*amp);
        g.stroke();
      }
      // гиреҳҳо
      if (srnd()<0.45) {
        const kx = x0+srnd(30,plank-30), ky = y0+srnd(8,rh-8);
        for (let q=5;q>0;q--){ g.strokeStyle=`rgba(80,45,20,${0.12+0.08*(5-q)})`; g.lineWidth=1.2;
          g.beginPath(); g.ellipse(kx,ky,q*3.4,q*1.3,0,0,Math.PI*2); g.stroke(); }
        g.fillStyle='rgba(70,40,18,.55)'; g.beginPath(); g.ellipse(kx,ky,3,1.4,0,0,Math.PI*2); g.fill();
      }
      // фаскаҳо
      g.fillStyle='rgba(50,30,15,.55)'; g.fillRect(x0, y0, 1.3, rh); g.fillRect(x0, y0, plank, 1.3);
      g.fillStyle='rgba(255,235,200,.18)'; g.fillRect(x0+1.3, y0+1.3, plank-1.3, 1);
    }
  }
}, { repeat:[2*RX/FLOOR_TW, 2*RZ/FLOOR_TH], aniso:16 });
const floorMat = M(0xffffff, 0.48, 0, { map:floorTex, bumpMap:floorTex, bumpScale:0.6 });
const floor = mesh(new THREE.PlaneGeometry(2*RX, 2*RZ), floorMat, room, 0,0,0, false);
floor.rotation.x = -Math.PI/2; tip(floor, L.decor.floor);

// Шифт
const ceilMat = M(0xe9e8e3, 0.9);
box(2*RX+0.3, 0.12, 2*RZ+0.3, ceilMat, room, 0, RH+0.06, 0);
const ceilPanels = [];
for (const [x,z] of [[-2,-1.6],[2,-1.6],[-2,1.6],[2,1.6],[0,1.6]]) {
  const p = box(1.2, 0.02, 0.6, emissive(0xfff6e8, 2.3), room, x, RH-0.01, z, false);
  box(1.24,0.025,0.64, M(0xcfd2d4,0.4,0.6), room, x, RH-0.002, z, false);
  ceilPanels.push(p);
}

// Девори чап бо сӯрохи тиреза (Extrude — сояро нигоҳ медорад)
const WIN = { a:-1.6, w:2.9, y0:0.9, h:1.75 };
{
  const s = new THREE.Shape();
  s.moveTo(-RZ, 0); s.lineTo(RZ, 0); s.lineTo(RZ, RH); s.lineTo(-RZ, RH); s.lineTo(-RZ,0);
  const hole = new THREE.Path();
  const a0 = WIN.a - WIN.w/2, a1 = WIN.a + WIN.w/2;
  hole.moveTo(a0, WIN.y0); hole.lineTo(a0, WIN.y0+WIN.h); hole.lineTo(a1, WIN.y0+WIN.h); hole.lineTo(a1, WIN.y0); hole.lineTo(a0, WIN.y0);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth:0.14, bevelEnabled:false });
  const w = new THREE.Mesh(g, wallMat); sh(w);
  w.rotation.y = Math.PI/2; w.position.set(-RX-0.14, 0, 0); room.add(w);
}
box(0.14, RH, 2*RZ, wallMat, room, RX+0.07, RH/2, 0);
box(2*RX+0.28, RH, 0.14, wallMat, room, 0, RH/2, -RZ-0.07);
box(2*RX+0.28, RH, 0.14, wallMat, room, 0, RH/2, RZ+0.07);

// Плинтус ва лентаи LED-и сурх
const ledStripMat = emissive(0xff1a12, 5);
const ledGlowFloor = additive(gradTex('255,30,20'), 0xffffff, 0.55);
const ledGlowWall = additive(gradTex('255,30,20'), 0xffffff, 0.5);
const ledGroup = new THREE.Group(); room.add(ledGroup);
{
  const bbMat = M(0x16181a, 0.6);
  const runs = [['L', 2*RZ], ['B', 2*RX], ['R', 2*RZ]];
  for (const [wl, len] of runs) {
    const g = new THREE.Group();
    box(len, 0.08, 0.016, bbMat, g, 0, 0.04, 0.008);
    const strip = box(len, 0.008, 0.006, ledStripMat, g, 0, 0.083, 0.012, false); ledGroup.userData.strips = (ledGroup.userData.strips||[]).concat(strip);
    const gw = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.5), ledGlowWall); gw.position.set(0, 0.09+0.25, 0.003); g.add(gw);
    const gf = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.5), ledGlowFloor); gf.rotation.x = -Math.PI/2; gf.position.set(0, 0.002, 0.25+0.016);
    g.add(gf);
    strip.visible = gw.visible = gf.visible = false; // лентаи сурхи LED ва дурахши он бо хоҳиши корбар хориҷ шуд (2026-12-05); плинтус мемонад
    // градиенти фарш: аз девор ба ҳуҷра хира шавад
    const uv = gf.geometry.attributes.uv; for (let i=0;i<uv.count;i++) uv.setY(i, 1-uv.getY(i));
    gw.renderOrder = gf.renderOrder = 3;
    onWall(g, wl, 0, 0, 0);
    ledGroup.add(g);
  }
}

// Тиреза: чорчӯбаи сафед, 4 қисм + 4 фрамуга, токча, радиатор
const outdoorDay = canvasTex(1536, 768, drawDay, { aniso:4 });
const outdoorNight = canvasTex(1536, 768, drawNight, { aniso:4 });
const outdoorMat = new THREE.MeshStandardMaterial({ color:0x000000, emissive:0xffffff, emissiveMap:outdoorDay, emissiveIntensity:1.25, roughness:1 });
ALL_MATS.add(outdoorMat);
{
  const g = new THREE.Group();
  const white = M(0xf4f4f2, 0.45);
  const { w, h, y0 } = WIN, fy = y0 + h/2, t = 0.06, dz = 0.07;
  box(w+0.1, t, 0.1, white, g, 0, y0 - t/2 + 0.03, dz*0);
  box(w+0.1, t, 0.1, white, g, 0, y0 + h - 0.03, 0);
  box(t, h, 0.1, white, g, -w/2+0.03, fy, 0);
  box(t, h, 0.1, white, g, w/2-0.03, fy, 0);
  const tY = y0 + h - 0.42; box(w, 0.05, 0.08, white, g, 0, tY, 0);
  for (let i=1;i<4;i++) box(0.05, h-0.06, 0.08, white, g, -w/2 + i*w/4, fy, 0);
  const glass = glassMat(0xdfeef5, 0.06, 0.25);
  for (let i=0;i<4;i++) {
    const cx = -w/2 + (i+0.5)*w/4;
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(w/4-0.05, tY - y0 - 0.05), glass); p1.position.set(cx, (y0+tY)/2, 0); g.add(p1);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(w/4-0.05, y0+h-tY-0.06), glass); p2.position.set(cx, (tY+y0+h)/2, 0); g.add(p2);
    // дастаки тиреза
    box(0.015, 0.09, 0.02, M(0xdddddd,0.3,0.7), g, cx + w/8 - 0.07, (y0+tY)/2, 0.05);
  }
  // токча
  box(w+0.2, 0.03, 0.26, white, g, 0, y0-0.015, 0.1);
  // радиатор
  const rad = new THREE.Group();
  for (let i=0;i<22;i++) rbox(0.07, 0.5, 0.08, 0.012, M(0xf2f2f0,0.35,0.1), rad, -0.85 + i*0.081, 0, 0);
  rad.position.set(0, 0.45, 0.12); g.add(rad); tip(rad, L.decor.radiator);
  onWall(g, 'L', WIN.a, 0, 0.0);
  tip(g, L.decor.window);
  // манзараи беруна
  const out = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), outdoorMat);
  out.position.set(-RX-4.0, 2.0, -WIN.a); out.rotation.y = Math.PI/2; room.add(out);
  out.userData.outdoor = true;
}

function drawDay(g, w, h) {
  seed = 99;
  const sky = g.createLinearGradient(0,0,0,h*0.7);
  sky.addColorStop(0,'#3d8ee0'); sky.addColorStop(0.6,'#86c0f0'); sky.addColorStop(1,'#cfe7fa');
  g.fillStyle = sky; g.fillRect(0,0,w,h);
  // абрҳо
  for (let i=0;i<14;i++){
    const cx = srnd(0,w), cy = srnd(20,h*0.32), s = srnd(30,80);
    for (let k=0;k<7;k++){ const r = s*srnd(0.4,0.9);
      const gr = g.createRadialGradient(cx+k*s*0.35-s, cy+srnd(-10,10), 0, cx+k*s*0.35-s, cy, r);
      gr.addColorStop(0,'rgba(255,255,255,.95)'); gr.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=gr; g.beginPath(); g.arc(cx+k*s*0.35-s, cy, r, 0, Math.PI*2); g.fill(); }
  }
  // биноҳо
  const ground = h*0.72;
  for (let i=0;i<16;i++){
    const bw = srnd(70,160), bh = srnd(120,360), bx = i*w/15 - 40 + srnd(-20,20), by = ground - bh;
    const glassy = srnd()<0.55;
    if (glassy) {
      const gr = g.createLinearGradient(bx,by,bx+bw,by+bh);
      gr.addColorStop(0,'#6fa6cf'); gr.addColorStop(0.5,'#3f6f97'); gr.addColorStop(1,'#8cbcdd');
      g.fillStyle = gr; g.fillRect(bx,by,bw,bh);
      g.strokeStyle='rgba(220,235,245,.55)'; g.lineWidth=1;
      for (let y=by+8;y<ground;y+=12){ g.beginPath(); g.moveTo(bx,y); g.lineTo(bx+bw,y); g.stroke(); }
      for (let x=bx+10;x<bx+bw;x+=18){ g.beginPath(); g.moveTo(x,by); g.lineTo(x,ground); g.stroke(); }
    } else {
      g.fillStyle = '#eef0ee'; g.fillRect(bx,by,bw,bh);
      g.fillStyle = '#5d7c93';
      for (let y=by+12;y<ground-10;y+=20) g.fillRect(bx+6, y, bw-12, 8);
      g.fillStyle='rgba(0,0,0,.08)'; g.fillRect(bx+bw*0.8,by,bw*0.2,bh);
    }
  }
  // газон
  const gr = g.createLinearGradient(0,ground,0,h);
  gr.addColorStop(0,'#6fae4a'); gr.addColorStop(1,'#3f7f2c'); g.fillStyle=gr; g.fillRect(0,ground,w,h-ground);
  // дарахтони сабз
  for (let i=0;i<34;i++){
    const tx = srnd(-30,w+30), ty = ground + srnd(-10,60), s = srnd(40,95);
    g.fillStyle='#4a3420'; g.fillRect(tx-4, ty, 8, s*0.7);
    for (let k=0;k<9;k++){
      const c = ['#2f6b22','#3d8a2a','#4f9d33','#2a5c1d'][k%4];
      g.fillStyle=c; g.beginPath(); g.arc(tx+srnd(-s*0.5,s*0.5), ty-srnd(0,s*0.8), s*srnd(0.3,0.55), 0, Math.PI*2); g.fill();
    }
  }
}
function drawNight(g, w, h) {
  seed = 99;
  const sky = g.createLinearGradient(0,0,0,h*0.72);
  sky.addColorStop(0,'#050a1a'); sky.addColorStop(1,'#1a2440');
  g.fillStyle=sky; g.fillRect(0,0,w,h);
  for (let i=0;i<260;i++){ g.fillStyle=`rgba(255,255,240,${srnd(0.3,1)})`; g.fillRect(srnd(0,w), srnd(0,h*0.55), srnd(0.6,1.8), srnd(0.6,1.8)); }
  const mg = g.createRadialGradient(w*0.72,h*0.16,0,w*0.72,h*0.16,90); mg.addColorStop(0,'rgba(255,250,220,.5)'); mg.addColorStop(1,'rgba(255,250,220,0)');
  g.fillStyle=mg; g.fillRect(0,0,w,h);
  g.fillStyle='#fffbe6'; g.beginPath(); g.arc(w*0.72,h*0.16,30,0,Math.PI*2); g.fill();
  g.fillStyle='#e8e2c4'; g.beginPath(); g.arc(w*0.715,h*0.15,5,0,Math.PI*2); g.arc(w*0.73,h*0.175,4,0,Math.PI*2); g.fill();
  const ground = h*0.72;
  for (let i=0;i<16;i++){
    const bw = srnd(70,160), bh = srnd(120,360), bx = i*w/15 - 40 + srnd(-20,20), by = ground - bh;
    srnd();
    g.fillStyle = '#121826'; g.fillRect(bx,by,bw,bh);
    for (let y=by+10;y<ground-8;y+=16) for (let x=bx+6;x<bx+bw-8;x+=14)
      if (srnd()<0.38){ g.fillStyle = srnd()<0.8?'#ffd36b':'#fff2c0'; g.fillRect(x,y,8,9); }
  }
  g.fillStyle='#0f1e12'; g.fillRect(0,ground,w,h-ground);
  for (let i=0;i<34;i++){ const tx=srnd(-30,w+30), ty=ground+srnd(-10,60), s=srnd(40,95);
    g.fillStyle='#0a140b'; for(let k=0;k<9;k++){ g.beginPath(); g.arc(tx+srnd(-s*0.5,s*0.5), ty-srnd(0,s*0.8), s*srnd(0.3,0.55),0,Math.PI*2); g.fill(); } }
  for (let i=0;i<7;i++){ const lx = 100+i*210, ly = ground+30;
    g.fillStyle='#333'; g.fillRect(lx-2, ly-110, 4, 110);
    const lg = g.createRadialGradient(lx,ly-112,0,lx,ly-112,60); lg.addColorStop(0,'rgba(255,220,140,.95)'); lg.addColorStop(1,'rgba(255,200,120,0)');
    g.fillStyle=lg; g.fillRect(lx-60,ly-172,120,120); }
}
