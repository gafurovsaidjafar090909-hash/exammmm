/* =====================================================================
   ТАБЛОИ РЕАКСИЯ (мизи 1, дар дохили 3D)
   Чӣ реаксия меравад, чӣ рӯй медиҳад (бо вақт), чӣ мебинем ва чӣ хатар дорад.
   Маълумот: рӯйдодҳои lab:add (модда илова шуд), lab:entry (сабти дафтар), lab:reset
   ва ҳолати LAB, ки ҳар 0,3 сония хонда мешавад (газ, тахшин, ҳарорат, pH).
   ===================================================================== */
{
  const css = document.createElement('style');
  css.textContent = `
  #rxMonBg{position:absolute;inset:0;z-index:8;background:rgba(4,6,12,.55);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
  #rxMonBg[hidden]{display:none}
  #rxMon{position:absolute;top:12px;right:72px;z-index:6;width:300px;max-width:calc(100% - 84px);height:500px;max-height:calc(100% - 84px);display:flex;flex-direction:column;color:#eef2f5;
    background:linear-gradient(180deg,rgba(16,18,32,.95),rgba(10,12,22,.95));border:1px solid rgba(255,255,255,.12);border-radius:18px;box-shadow:0 18px 44px -14px rgba(0,0,0,.7);overflow:hidden}
  #rxMon[hidden]{display:none}
  #rxMon .mh{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.07);font-weight:700;font-size:.86rem;color:#b8c0cc}
  #rxMon .st{flex:1;display:flex;align-items:center;gap:8px;min-width:0}
  #rxMon .dot{flex:none;width:9px;height:9px;border-radius:50%;background:#6b7280}
  #rxMon .dot.run{background:#f59e0b;animation:monPulse 1.2s ease-out infinite}
  #rxMon .dot.ok{background:#34d399}
  #rxMon .dot.bad{background:#ef4444}
  @keyframes monPulse{0%{box-shadow:0 0 0 0 rgba(245,158,11,.7)}100%{box-shadow:0 0 0 8px rgba(245,158,11,0)}}
  #rxMon .tm{font-variant-numeric:tabular-nums;font-family:ui-monospace,Menlo,monospace;color:#cbd5e1}
  #rxMon .mx{flex:none;width:28px;height:28px;padding:0;border-radius:50%;border:0;background:linear-gradient(135deg,#6366f1,#7c3aed 60%,#a855f7);color:#fff;font-weight:800;cursor:pointer;position:relative}
  #rxMon .mx::before{content:'';position:absolute;inset:-8px;border-radius:50%}
  #rxMon .mb{overflow:auto;padding:12px}
  #rxMon .top{display:flex;gap:12px;align-items:center}
  #rxMon .bk{flex:none;width:62px;height:72px;border-radius:16px;background:#0b0d18;display:grid;place-items:center;transition:box-shadow .4s}
  #rxMon .nm{min-width:0}
  #rxMon .nm h3{margin:0 0 6px;font-size:1.15rem;line-height:1.2;color:#fff}
  #rxMon .tag{display:inline-block;font-size:.76rem;font-weight:800;padding:3px 10px;border-radius:999px;background:rgba(168,85,247,.18);color:#c4b5fd}
  #rxMon .tag.none{background:rgba(148,163,184,.16);color:#cbd5e1}
  #rxMon .tag.danger{background:rgba(239,68,68,.2);color:#fca5a5}
  #rxMon .eq{margin:12px 0 10px;padding:10px 12px;border-radius:12px;background:#111827;border:1px solid rgba(255,255,255,.08);font-family:ui-monospace,Menlo,monospace;font-size:.95rem;line-height:1.4;overflow-wrap:anywhere}
  #rxMon .pg{height:5px;border-radius:5px;background:rgba(255,255,255,.08);overflow:hidden}
  #rxMon .pg i{display:block;height:100%;width:0;background:linear-gradient(90deg,#22d3ee,#a855f7,#ec4899);transition:width .3s}
  #rxMon h4{margin:14px 0 8px;font-size:.72rem;letter-spacing:.1em;color:#94a3b8;text-transform:uppercase}
  #rxMon ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}
  #rxMon li{display:flex;gap:8px;align-items:flex-start;font-size:.88rem;line-height:1.35}
  #rxMon li time{flex:none;font-family:ui-monospace,Menlo,monospace;font-size:.78rem;color:#67e8f9;background:#0f2230;border-radius:7px;padding:2px 6px}
  #rxMon .see{margin:0;font-size:.88rem;line-height:1.4;color:#d6dbe3}
  #rxMon .chips{display:flex;flex-wrap:wrap;gap:6px}
  #rxMon .chip2{font-size:.82rem;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);white-space:nowrap}
  #rxMon .warn{margin-top:12px;display:flex;gap:8px;align-items:flex-start;padding:9px 11px;border-radius:12px;background:rgba(245,158,11,.08);border:1px solid rgba(245,158,11,.35);color:#fcd34d;font-size:.85rem;line-height:1.35}
  #rxMon .warn.danger{background:rgba(239,68,68,.1);border-color:rgba(239,68,68,.45);color:#fca5a5}
  #rxMon .again{margin-top:12px;min-height:42px;padding:0 16px;border-radius:12px;border:0;color:#fff;font-weight:800;cursor:pointer;background:linear-gradient(135deg,#8b5cf6,#d946ef)}
  #rxMon .empty{color:#94a3b8;font-size:.88rem;margin:0}
  #rxMon button:focus-visible{outline:3px solid #fff;outline-offset:2px}
  #stage.st-on #rxMon,#stage.st-on #hudMon{display:none}
  @media (max-width:760px){ #rxMon{top:auto;left:6px;right:6px;bottom:112px;width:auto;max-width:none;height:auto;max-height:50%} }
  #stage.st-on #rxMonBg{display:none}
  @media (prefers-reduced-motion:reduce){ #rxMon .dot.run{animation:none} #rxMon .pg i{transition:none} }`;
  document.head.append(css);

  const mon = document.createElement('section'); mon.id = 'rxMon'; mon.hidden = true; mon.setAttribute('aria-label', 'Таблои реаксия'); mon.setAttribute('role', 'dialog');
  mon.innerHTML = `<div class="mh"><span class="st"><i class="dot"></i><span class="stt" role="status">Стакан холӣ</span></span><span class="tm">00:00</span><button type="button" class="mx" aria-label="Пӯшидан" title="Пӯшидан">✕</button></div><div class="mb"></div>`;
  const bg = document.createElement('div'); bg.id = 'rxMonBg'; bg.hidden = true;
  stageEl.append(bg, mon);
  bg.addEventListener('click', () => setOpen(false));
  mon.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  const body = mon.querySelector('.mb'), dot = mon.querySelector('.dot'), stt = mon.querySelector('.stt'), tm = mon.querySelector('.tm');
  // тугмаи HUD: «📊 Табло»
  const chip = document.createElement('button'); chip.type = 'button'; chip.id = 'hudMon'; chip.className = 'chip chip-go chip-tbl'; chip.textContent = '📊 Табло'; chip.title = 'Таблои реаксия: чӣ рӯй медиҳад';
  chip.setAttribute('aria-pressed', 'false');
  $('#hud').insertBefore(chip, $('#hudFlame'));

  let lastHTML = '', t0 = 0, tEnd = 0, events = [], entry = null, seen = {}, T0 = 22, open = false, userClosed = false;
  const now = () => performance.now() / 1000;
  const mmss = (s) => { s = Math.max(0, Math.floor(s)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const nameOf = (id) => `${REAG[id].kind === 'metal' ? id : FML[id] || id} (${L.sub[id] || ''})`;
  function log(text) { if (!t0) t0 = now(); events.push({ t: now() - t0, text }); if (events.length > 14) events.shift(); tEnd = 0; render(); }
  let backFocus = null;
  function setOpen(on) {
    open = on; mon.hidden = !on; bg.hidden = true; // панели паҳлӯи рост — бе замина, экран пурра намешавад chip.setAttribute('aria-pressed', String(on));
    if (on) { backFocus = document.activeElement; lastHTML = ''; render(); mon.querySelector('.mx').focus({ preventScroll: true }); }
    else if (backFocus && document.contains(backFocus)) backFocus.focus({ preventScroll: true });
  }
  function rowOf(k) { return entry?.rows?.find((r) => r[0] === k)?.[1] || ''; }
  const strip = (h) => String(h).replace(/<[^>]+>/g, '');
  function pH() {
    const s = LAB.sol, Vl = LAB.V / 1000; if (Vl <= 0) return null;
    const ex = (s.H || 0) - (s.OH || 0);
    if (Math.abs(ex) < 1e-7) return 7;
    return clamp(ex > 0 ? -Math.log10(ex / Vl) : 14 + Math.log10(-ex / Vl), 0, 14);
  }
  function status() {
    const rx = LAB.rx;
    if (!LAB.subs.length && !LAB.ind) return ['', 'Стакан холӣ'];
    if (entry?.tagCls === 'danger') return ['bad', 'Хатар!'];
    if (rx && rx.p < 1) return LAB.frozen ? ['', 'Реаксия қатъ шуд (ях)'] : ['run', 'Реаксия меравад'];
    if (entry?.tagCls === 'rx') return ['ok', 'Реаксия анҷом ёфт'];
    if (entry?.tagCls === 'none') return ['', 'Реаксия намеравад'];
    return ['', 'Моддаҳо дар стакан'];
  }
  function beakerSVG() {
    const lv = clamp(LAB.V / BK.size, 0, 1), h = 46 * lv, y = 60 - h;
    const col = '#' + liquidMat.color.getHexString(), op = clamp(liquidMat.opacity * 1.6, 0.35, 0.95);
    return `<svg width="44" height="62" viewBox="0 0 44 62" aria-hidden="true"><rect x="5" y="${y}" width="34" height="${h}" rx="${lv > 0.9 ? 4 : 2}" fill="${col}" opacity="${op}"/>${lv > 0 ? `<ellipse cx="22" cy="${y}" rx="17" ry="2.2" fill="#fff" opacity=".35"/>` : ''}<path d="M4 3v52a5 5 0 0 0 5 5h26a5 5 0 0 0 5-5V3" fill="none" stroke="#9aa3b2" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  }
  function chips() {
    const c = [], dT = LAB.T - T0;
    c.push(`🌡 ${Math.round(LAB.T)} °C${Math.abs(dT) >= 1 ? ` (${dT > 0 ? '+' : '−'}${fmt(Math.abs(dT), 0)})` : ''}`);
    if (LAB.V > 0) c.push(`🧪 ${fmt(LAB.V, 0)} мл`);
    if (LAB.h2 > 0.5) c.push(`🫧 H₂: ${fmt(LAB.h2, 0)} мл`);
    if (LAB.co2 > 0.5) c.push(`🫧 CO₂: ${fmt(LAB.co2, 0)} мл`);
    if (seen.ppt) c.push('⬇ Тахшин');
    if (LAB.boiling) c.push('♨ Ҷӯшиш');
    if (LAB.frozen) c.push('❄ Ях');
    const p = pH(); if (p !== null && (LAB.subs.some((s) => REAG[s].kind === 'liquid'))) c.push(`⚖ pH ≈ ${fmt(p, 0)}`);
    if (LAB.ind) c.push(isBasic() ? '🎨 Индикатор: малина' : '🎨 Индикатор: беранг');
    return c.map((x) => `<span class="chip2">${x}</span>`).join('');
  }
  function render() {
    const [cls, txt] = status();
    dot.className = 'dot' + (cls ? ' ' + cls : ''); stt.textContent = txt;
    if (!open) return;
    const rx = LAB.rx, prog = rx ? rx.p : entry?.tagCls === 'rx' ? 1 : 0;
    const hot = clamp((LAB.T - 26) / 40, 0, 1);
    if (!LAB.subs.length && !LAB.ind) {
      return put(`<p class="empty">Моддаро аз ҷевон гиред ва ба стакан кашед — дар ин ҷо реаксия, ҳодисаҳо бо вақт ва огоҳиҳои бехатарӣ пайдо мешаванд.</p>`);
    }
    const title = entry ? strip(entry.title) : LAB.subs.map((s) => FML[s] || s).join(' + ');
    const type = strip(rowOf(L.rxType)) || (entry?.tag || '');
    const see = rowOf(L.rxSee), why = rowOf(L.rxWhy);
    const safe = entry?.safe || (LAB.subs.some((s) => ['HCl', 'H2SO4', 'NaOH', 'HNO3'].includes(s)) ? 'Кислота ва ишқор ба пӯст ва чашм зарар мерасонанд — айнак ва дастпӯшак пӯшед.' : 'Айнаки муҳофизатӣ ва халат пӯшед; моддаҳоро начашед ва бӯй накунед.');
    put(`
      <div class="top"><div class="bk" style="box-shadow:0 0 ${Math.round(8 + 22 * hot)}px rgba(255,150,60,${(0.15 + 0.55 * hot).toFixed(2)})">${beakerSVG()}</div>
        <div class="nm"><h3>${title}</h3>${type ? `<span class="tag ${entry?.tagCls === 'none' ? 'none' : entry?.tagCls === 'danger' ? 'danger' : ''}">${type}</span>` : ''}</div></div>
      ${entry?.eq ? `<div class="eq">${entry.eq}</div>` : ''}
      <div class="pg" role="progressbar" aria-label="Пешрафти реаксия" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(prog * 100)}"><i style="width:${Math.round(prog * 100)}%"></i></div>
      <h4>Чӣ рӯй медиҳад</h4><ol>${events.map((e) => `<li><time>${mmss(e.t)}</time><span>${e.text}</span></li>`).join('')}</ol>
      ${see ? `<h4>Чӣ мебинем</h4><p class="see">${see}</p>` : ''}
      ${why ? `<h4>Чаро</h4><p class="see">${why}</p>` : ''}
      <h4>Мушоҳида</h4><div class="chips">${chips()}</div>
      <div class="warn ${entry?.tagCls === 'danger' ? 'danger' : ''}"><span aria-hidden="true">⚠️</span><span>${safe}</span></div>
      <button type="button" class="again">↻ Аз нав гузаронидан</button>`);
  }
  /** Танҳо вақте ки матн иваз шуд — ҷойи scroll ва фокус гум намешаванд */
  function put(html) {
    if (html === lastHTML) return; lastHTML = html;
    const sc = body.scrollTop, focAgain = document.activeElement?.classList?.contains('again') && body.contains(document.activeElement);
    body.innerHTML = html; body.scrollTop = sc;
    const b = body.querySelector('.again'); if (b && focAgain) b.focus({ preventScroll: true });
  }
  body.addEventListener('click', (e) => { if (!e.target.closest('.again')) return; if (LAB.busy) return toast(L.wBusy, 'warn'); if (EXP.active && curExp >= 0) startExp(curExp); else resetLab(true); });
  function reset() { t0 = 0; tEnd = 0; events = []; entry = null; seen = {}; T0 = LAB.T; userClosed = false; render(); }

  window.addEventListener('lab:reset', reset);
  window.addEventListener('lab:add', (e) => {
    const { id, again } = e.detail, r = REAG[id];
    if (!t0) T0 = LAB.T;
    const amt = r.kind === 'metal' ? `${fmt(AMOUNT[id], 2)} г` : r.kind === 'liquid' ? `${AMOUNT[id]} мл` : 'чанд қатра';
    log(`${again ? 'Боз ' : ''}${amt} ${nameOf(id)} ба стакан илова шуд.`);
  });
  window.addEventListener('lab:entry', (e) => {
    const d = e.detail; entry = d;
    if (d.tagCls === 'rx') log(`Реаксия сар шуд: ${d.eq || strip(d.title)}`);
    else if (d.tagCls === 'none') log('Реаксия намеравад — тағйироти намоён нест.');
    else if (d.tagCls === 'danger') log('💥 Хатар! Ин омехта таркиш медиҳад.');
    else render();
  });
  // ҳолати лабораторияро пайгирӣ мекунем: ҳодисаҳо як бор сабт мешаванд
  setInterval(() => {
    if (!t0) { if (open) render(); return; }
    const once = (k, cond, text) => { if (!seen[k] && cond) { seen[k] = true; log(text); } };
    const dT = LAB.T - T0;
    once('h2', LAB.h2 > 1, 'Гази гидроген (H₂) хориҷ мешавад — пуфакҳо пайдо шуданд.');
    once('co2', LAB.co2 > 1, 'Гази карбонат (CO₂) хориҷ мешавад — кафк ва пуфакҳо.');
    once('ppt', LAB.sol.cloud > 0.05, 'Тахшин ҳосил шуд — маҳлул хира шуд.');
    once('warm', dT >= 3, `Маҳлул гарм мешавад (+${fmt(dT, 0)} °C) — реаксия гармӣ хориҷ мекунад.`);
    once('hot', dT >= 15, `Маҳлул хеле гарм шуд (${Math.round(LAB.T)} °C).`);
    once('boil', LAB.boiling, 'Маҳлул ҷӯшид.');
    once('frz', LAB.frozen, 'Маҳлул ях кард — реаксия қатъ шуд.');
    once('pink', LAB.ind && isBasic(), 'Индикатор малина шуд — муҳит ишқорӣ.');
    once('done', LAB.rx && LAB.rx.p >= 1, 'Реаксия анҷом ёфт.');
    const [cls] = status();
    if (cls === 'run') tEnd = 0; else if (!tEnd) tEnd = now();
    tm.textContent = mmss((tEnd || now()) - t0);
    render();
  }, 300);

  mon.querySelector('.mx').addEventListener('click', () => setOpen(false));
  chip.addEventListener('click', () => setOpen(!open));

  /* ---------- Планшети хобида дар мизи 1: ҳамон табло дар экранаш; клик → калон ---------- */
  const SW = 512, SH = 352;
  const wrap = (g, text, maxW) => { const out = []; let line = ''; for (const w of String(text).split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; };
  function drawScreen(g, w, h) {
    const bgG = g.createLinearGradient(0, 0, 0, h); bgG.addColorStop(0, '#12142a'); bgG.addColorStop(1, '#0a0c18'); g.fillStyle = bgG; g.fillRect(0, 0, w, h);
    const [cls, txt] = status();
    g.fillStyle = { run: '#f59e0b', ok: '#34d399', bad: '#ef4444' }[cls] || '#6b7280'; g.beginPath(); g.arc(22, 22, 6, 0, 7); g.fill();
    g.fillStyle = '#b8c0cc'; g.font = FONT(700, 16); g.textBaseline = 'middle'; g.fillText(txt, 36, 22);
    g.textAlign = 'right'; g.font = FONT(700, 16); g.fillText(tm.textContent, w - 16, 22); g.textAlign = 'left';
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 42, w, 1);
    if (!LAB.subs.length && !LAB.ind) {
      g.fillStyle = '#e9eef5'; g.font = FONT(800, 26); g.fillText('📊 Таблои реаксия', 18, 110);
      g.fillStyle = '#94a3b8'; g.font = FONT(500, 17);
      wrap(g, 'Моддаро ба стакан андозед — дар ин ҷо реаксия, ҳодисаҳо ва огоҳиҳо пайдо мешаванд.', w - 36).forEach((l, i) => g.fillText(l, 18, 155 + i * 24));
    } else {
      const title = entry ? strip(entry.title) : LAB.subs.map((x) => FML[x] || x).join(' + ');
      g.fillStyle = '#fff'; g.font = FONT(800, 24); g.fillText(wrap(g, title, w - 36)[0], 18, 70);
      let y = 96;
      if (entry?.eq) { g.fillStyle = '#1b2236'; g.beginPath(); g.roundRect?.(14, y - 16, w - 28, 34, 9); g.fill(); g.fillStyle = '#e2e8f0'; g.font = FONT(700, 17); g.fillText(wrap(g, strip(entry.eq), w - 48)[0], 24, y + 1); y += 32; }
      const prog = LAB.rx ? LAB.rx.p : entry?.tagCls === 'rx' ? 1 : 0;
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(14, y, w - 28, 6);
      const pg = g.createLinearGradient(14, 0, w - 14, 0); pg.addColorStop(0, '#22d3ee'); pg.addColorStop(.5, '#a855f7'); pg.addColorStop(1, '#ec4899'); g.fillStyle = pg; g.fillRect(14, y, (w - 28) * prog, 6);
      y += 26; g.font = FONT(600, 15);
      for (const e of events.slice(-4)) { g.fillStyle = '#67e8f9'; g.fillText(mmss(e.t), 18, y); g.fillStyle = '#d6dbe3'; g.fillText(wrap(g, strip(e.text), w - 100)[0], 76, y); y += 22; }
      const p = pH(), info = [`🌡 ${Math.round(LAB.T)} °C`, LAB.h2 > 0.5 ? `H₂ ${fmt(LAB.h2, 0)} мл` : '', LAB.co2 > 0.5 ? `CO₂ ${fmt(LAB.co2, 0)} мл` : '', p !== null && LAB.subs.some((x) => REAG[x].kind === 'liquid') ? `pH ≈ ${fmt(p, 0)}` : ''].filter(Boolean).join('   ');
      g.fillStyle = '#cbd5e1'; g.font = FONT(700, 15); g.fillText(info, 18, h - 54);
      g.fillStyle = entry?.tagCls === 'danger' ? 'rgba(239,68,68,.16)' : 'rgba(245,158,11,.12)'; g.fillRect(0, h - 38, w, 38);
      g.fillStyle = entry?.tagCls === 'danger' ? '#fca5a5' : '#fcd34d'; g.font = FONT(700, 14);
      g.fillText('⚠ ' + wrap(g, strip(entry?.safe || 'Айнак ва дастпӯшак пӯшед; моддаҳоро начашед.'), w - 40)[0], 14, h - 19);
    }
    g.fillStyle = 'rgba(167,139,250,.9)'; g.font = FONT(700, 13); g.textAlign = 'right'; g.fillText('👆 клик — кушодан', w - 14, (!LAB.subs.length && !LAB.ind) ? h - 18 : 62); g.textAlign = 'left';
  }
  const scrTex = canvasTex(SW, SH, drawScreen, { aniso: 8 });
  const tablet = new THREE.Group();
  {
    const shell = rbox(0.42, 0.012, 0.29, 0.007, M(0x2b2e35, 0.35, 0.6), tablet, 0, 0.0055, 0);
    const bez = box(0.41, 0.002, 0.28, M(0x050608, 0.25), tablet, 0, 0.0122, 0, false);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.392, 0.27), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false }));
    scr.rotation.x = -Math.PI / 2; scr.position.y = 0.0135; tablet.add(scr);
    for (const o of [shell, bez, scr]) o.userData.tablet = true;
    tablet.userData.tablet = true;
    tablet.position.set(0.98, TABLE_H + 0.001, 0.22); tablet.rotation.y = -0.18; // калон, дар канори рости миз (ҷои собиқи ҷомашӯй)
    room.add(tablet); tip(tablet, '📊 Планшет: таблои реаксия');
  }
  let lastSig = '';
  setInterval(() => {
    const sig = [status()[1], tm.textContent, entry?.title, entry?.eq, events.length, Math.round(LAB.T), Math.round(LAB.h2), Math.round(LAB.co2), LAB.rx ? Math.round(LAB.rx.p * 40) : -1, LAB.subs.join()].join('|');
    if (sig !== lastSig) { lastSig = sig; scrTex.userData.redraw(); }
  }, 400);

  window.LAB3D = Object.assign(window.LAB3D || {}, { monitor: { open: setOpen, tablet } });
}
