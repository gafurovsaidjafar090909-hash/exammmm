
/* =====================================================================
   ҶЕВОНИ РЕАКТИВҲО: вақте ки дар кушода мешавад — панели «сандуқ» (мисли бозиҳо):
   ду тугма — «Маҳлулҳо» ва «Металлҳо»; ҳар реактивро як-як интихоб карда ба миз мегиред
   ё аз миз ба ҷевон бармегардонед.
   ===================================================================== */
{
  const css = document.createElement('style');
  css.textContent = `
  #cabLoot{position:absolute;left:12px;top:66px;width:min(330px,calc(100% - 24px));max-height:calc(100% - 140px);display:flex;flex-direction:column;z-index:6;color:#eef2f5;
    background:linear-gradient(180deg,rgba(20,26,32,.94),rgba(12,16,20,.94));border:1px solid rgba(255,255,255,.14);border-radius:16px;box-shadow:0 14px 40px rgba(0,0,0,.5);overflow:hidden;
    transform:translateX(-12px);opacity:0;transition:transform .2s,opacity .2s;pointer-events:none}
  #cabLoot.show{transform:none;opacity:1;pointer-events:auto}
  #cabLoot .lh{display:flex;align-items:center;gap:8px;padding:12px 12px 8px}
  #cabLoot .lh b{flex:1;font-size:1.02rem}
  #cabLoot .lx{min-width:40px;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;font-size:1.1rem;cursor:pointer}
  #cabLoot .lt{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:0 12px 10px}
  #cabLoot .sw.glass{background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(140,200,255,.25));color:#dff1ff;font-size:.68rem}
  #cabLoot .bkimg{display:block}
  #cabLoot .lt button{min-height:46px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#eef2f5;font-weight:800;cursor:pointer;font-size:.84rem;padding:2px 4px}
  #cabLoot .lt button[aria-pressed="true"]{background:#f2b33d;color:#1b1406;border-color:#f2b33d}
  #cabLoot .ll{overflow:auto;padding:0 10px 10px;display:flex;flex-direction:column;gap:6px}
  #cabLoot .it{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}
  #cabLoot .it{flex-wrap:wrap}
  #cabLoot .pk{flex-basis:100%;display:grid;grid-template-columns:40px 1fr 40px;gap:6px;align-items:center;padding-left:48px}
  #cabLoot .pk button{min-height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font-size:1.2rem;font-weight:800;cursor:pointer;line-height:1}
  #cabLoot .pk button[disabled]{opacity:.4;cursor:default}
  #cabLoot .pk output{text-align:center;font-weight:800;font-variant-numeric:tabular-nums;color:#f2b33d}
  #cabLoot .it.on{background:rgba(61,220,132,.08);border-color:rgba(61,220,132,.35)}
  #cabLoot .sw{flex:none;width:38px;height:38px;border-radius:10px;display:grid;place-items:center;font-weight:800;font-size:.8rem;color:#0b0d10;box-shadow:inset 0 0 0 2px rgba(255,255,255,.25)}
  #cabLoot .nm{flex:1;min-width:0;line-height:1.2}
  #cabLoot .nm b{display:block;font-size:1rem}
  #cabLoot .nm small{color:#a9b4be;font-size:.8rem}
  #cabLoot .ac{min-height:40px;min-width:44px;padding:0 10px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:#f2b33d;color:#1b1406;font-weight:800;cursor:pointer;white-space:nowrap}
  #cabLoot .ac.back{background:rgba(255,255,255,.08);color:#eef2f5}
  #cabLoot .ac[disabled]{opacity:.5;cursor:default}
  #cabLoot .lf{display:flex;gap:6px;padding:10px 12px;border-top:1px solid rgba(255,255,255,.1)}
  #cabLoot .lf button{flex:1;min-height:42px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#eef2f5;font-weight:700;cursor:pointer}
  #cabLoot button:focus-visible{outline:3px solid #fff;outline-offset:2px}`;
  document.head.append(css);
  const panel = document.createElement('div'); panel.id = 'cabLoot'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ҷевони реактивҳо');
  panel.innerHTML = `<div class="lh"><b>🗄 Ҷевони реактивҳо</b><button class="lx" type="button" aria-label="Пӯшидан">✕</button></div>
    <div class="lt"><button type="button" data-t="sol" aria-pressed="true">🧪 Маҳлулҳо</button><button type="button" data-t="org" aria-pressed="false">🧬 Органика</button><button type="button" data-t="met" aria-pressed="false">⚙ Металлҳо</button><button type="button" data-t="bk" aria-pressed="false">🧪 Зарфҳо</button></div>
    <div class="ll" role="list"></div>
    <div class="lf"><button type="button" data-a="all">⤵ Ҳамаро гирифтан</button><button type="button" data-a="ret">↩ Ҳамаро баргардондан</button></div>`;
  stageEl.append(panel);
  const list = panel.querySelector('.ll');
  let tab = 'sol';
  const ids = (t) => CAB_IDS.filter((id) => t === 'met' ? REAG[id].kind === 'metal' : t === 'org' ? !!REAG[id].org : REAG[id].kind !== 'metal' && !REAG[id].org);
  const TAB_NAME = { sol: '🧪 Маҳлулҳо', org: '🧬 Органика', met: '⚙ Металлҳо', bk: '🧪 Зарфҳо' };
  const buzz = (ms) => { try { navigator.vibrate?.(ms); } catch (_) {} };
  /** Интихоби миқдор пеш аз гирифтан: [−] 100 мл [+]  (маҳлул — 10 мл, металл — 0,1 г) */
  function picker(id) {
    const rr = REAG[id], isM = rr.kind === 'metal';
    const min = isM ? 0.1 : 10, max = isM ? rr.max : BK.size, step = isM ? 0.1 : 10;
    const pk = document.createElement('div'); pk.className = 'pk';
    const out = document.createElement('output'); out.setAttribute('aria-live', 'polite');
    const mk = (t, d) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', `${L.sub[id]}: ${d > 0 ? '+' : '−'}${isM ? '0,1 ' + L.g : '10 ' + L.ml}`);
      b.addEventListener('click', () => { const v = clamp(AMOUNT[id] + d * step, min, max); AMOUNT[id] = isM ? Math.round(v * 100) / 100 : Math.round(v); buzz(8); updateSampleScale(id); refreshAmounts(); upd(); render(); }); return b; };
    const minus = mk('−', -1), plus = mk('+', 1);
    const upd = () => { out.textContent = isM ? `${fmt(AMOUNT[id], 2)} ${L.g}` : `${AMOUNT[id]} ${L.ml}`; minus.disabled = AMOUNT[id] <= min + 1e-9; plus.disabled = AMOUNT[id] >= max - 1e-9; };
    upd(); pk.append(minus, out, plus); return pk;
  }
  const amountTxt = (id) => { const r = REAG[id]; return r.kind === 'metal' ? `${fmt(AMOUNT[id], 2)} ${L.g}` : r.kind === 'liquid' ? `${AMOUNT[id]} ${L.ml}${r.lab3 ? ` · ${r.lab3}` : r.c ? ` · ${String(r.c).replace('.', ',')} мол/л` : ''}` : 'индикатор'; };
  function render() {
    for (const b of panel.querySelectorAll('.lt button')) {
      const t = b.dataset.t;
      b.setAttribute('aria-pressed', String(t === tab));
      if (t === 'bk') { b.textContent = `${TAB_NAME.bk} (${VESSEL_ORDER.length})`; continue; }
      const n = ids(t).filter(inCab).length; b.textContent = `${TAB_NAME[t]} (${n}/${ids(t).length})`;
    }
    list.replaceChildren();
    panel.querySelector('.lf').hidden = tab === 'bk';
    if (tab === 'bk') { renderBeakers(); return; }
    for (const id of ids(tab)) {
      const r = REAG[id], here = inCab(id);
      const it = document.createElement('div'); it.className = 'it' + (here ? '' : ' on'); it.setAttribute('role', 'listitem');
      const sw = document.createElement('span'); sw.className = 'sw'; sw.style.background = '#' + new THREE.Color(r.color).getHexString(THREE.SRGBColorSpace); sw.textContent = r.kind === 'metal' ? id : '';
      const nm = document.createElement('span'); nm.className = 'nm';
      nm.innerHTML = `<b>${r.kind === 'metal' ? id : FML[id]}</b><small>${L.sub[id]} · ${amountTxt(id)}${here ? '' : ' · ✓ дар миз'}</small>`;
      const ac = document.createElement('button'); ac.type = 'button'; ac.className = 'ac' + (here ? '' : ' back');
      ac.textContent = here ? 'Гирифтан' : '↩'; ac.title = here ? 'Ба миз гирифтан' : 'Ба ҷевон баргардондан';
      ac.setAttribute('aria-label', `${ac.title}: ${L.sub[id]}`);
      ac.disabled = fetching || LAB.busy;
      ac.addEventListener('click', async () => { ac.disabled = true; buzz(here ? 25 : 12); if (here) await fetchReagent(id); else await putBack(id); render(); });
      it.append(sw, nm, ac); if (r.kind !== 'indicator') it.append(picker(id)); list.append(it);
    }
  }
  /** Ҷадвали «Зарфҳо»: 5 стакан + колбаи конусӣ, колбаи мудаввар, силиндри ченкунак, пробирка */
  const vIcon = (v) => { // профили зарф ҳамчун нишонаи SVG (34×34)
    const P = v.prof, H = v.lift + v.bottom + v.hIn, rM = Math.max(...P.map((p) => p[1])), k = Math.min(30 / H, 13 / rM);
    const pt = (r, y) => `${(17 + r * k).toFixed(1)},${(32 - (v.lift + v.bottom + y) * k).toFixed(1)}`, ptL = (r, y) => `${(17 - r * k).toFixed(1)},${(32 - (v.lift + v.bottom + y) * k).toFixed(1)}`;
    const right = P.map(([y, r]) => pt(r + 0.14, y)), left = P.slice().reverse().map(([y, r]) => ptL(r + 0.14, y));
    const fill = Math.min(v.hIn * 0.45, v.hIn), wr = P.filter(([y]) => y <= fill).map(([y, r]) => pt(r, y)).concat([pt(v.rAt(fill), fill), ptL(v.rAt(fill), fill)]).concat(P.filter(([y]) => y <= fill).reverse().map(([y, r]) => ptL(r, y)));
    return `<svg class="bkimg" width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><polygon points="${wr.join(' ')}" fill="rgba(110,190,255,.45)"/><polyline points="${left.concat(right).join(' ')}" fill="none" stroke="#e6f4ff" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
  };
  function renderBeakers() {
    for (const key of VESSEL_ORDER) {
      const v = VESSELS[key], cur = BK.id === key;
      const it = document.createElement('div'); it.className = 'it' + (cur ? ' on' : ''); it.setAttribute('role', 'listitem');
      const sw = document.createElement('span'); sw.className = 'sw glass'; sw.innerHTML = vIcon(v);
      const nm = document.createElement('span'); nm.className = 'nm';
      nm.innerHTML = `<b>${v.name} · ${v.cap} мл</b><small>Диаметр ${String(v.d).replace('.', ',')} см × баландӣ ${String(v.h).replace('.', ',')} см${cur ? ' · ✓ дар миз' : ''}</small>`;
      const ac = document.createElement('button'); ac.type = 'button'; ac.className = 'ac' + (cur ? ' back cur' : '');
      ac.textContent = cur ? '✓' : 'Гирифтан'; ac.title = cur ? 'Ин зарф дар миз аст' : `${v.name} (${v.cap} мл)-ро ба миз гузоштан`;
      ac.setAttribute('aria-label', cur ? `${v.name} ${v.cap} мл дар миз аст` : `Гирифтан: ${v.name} ${v.cap} мл`);
      ac.disabled = cur || fetching || LAB.busy;
      ac.addEventListener('click', () => { if (LAB.busy) return toast(L.wBusy, 'warn'); buzz(25); setBeakerSize(key); toast(`${v.name} (${v.cap} мл) ба миз гузошта шуд`, 'ok'); render(); });
      it.append(sw, nm, ac); list.append(it);
    }
  }
  /** Реактивро аз миз ба ҷевон бармегардонад (агар дар стакан истифода шуда бошад ҳам — склянкаи худаш). */
  async function putBack(id) {
    if (inCab(id) || fetching || LAB.busy) return;
    fetching = true;
    const o = reagentObjs[id], p0 = o.position.clone(), pOut = cabToApp(cabLocal(id, 0.42)), p1 = cabPos(id), lift = U(0.45);
    const wasOpen = room.userData.cabDoors[doorOf(id)].open;
    if (!wasOpen) cabDoor(id, true, 0.4);
    await tween(1.4, (k) => { o.position.lerpVectors(p0, pOut, k); o.position.y += Math.sin(k * Math.PI) * lift; o.rotation.z *= (1 - k); });
    await tween(0.5, (k) => { o.position.lerpVectors(pOut, p1, k); });
    o.userData.inCab = true; fetching = false;
    if (!wasOpen) cabDoor(id, false, 0.6);
    toast(`${r(id)} ба ҷевон баргардонда шуд`); renderStep();
  }
  const r = (id) => (REAG[id].kind === 'metal' ? id : FML[id]);
  async function takeAll() { for (const id of ids(tab)) if (inCab(id)) { await fetchReagent(id); render(); } }
  async function returnAll() { for (const id of ids(tab)) if (!inCab(id)) { await putBack(id); render(); } }
  function show(on) {
    panel.classList.toggle('show', on);
    if (on) { render(); if (curView !== 'shelf') setView('shelf'); }
  }
  panel.querySelectorAll('.lt button').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.t; render(); }));
  panel.querySelector('[data-a="all"]').addEventListener('click', takeAll);
  panel.querySelector('[data-a="ret"]').addEventListener('click', returnAll);
  panel.querySelector('.lx').addEventListener('click', () => { room.userData.cabDoors.forEach((d, i) => { if (d.open) setDoor(i, false); }); show(false); });
  window.addEventListener('lab:door', (e) => {
    const anyOpen = room.userData.cabDoors.some((d, i) => (i === e.detail.i ? e.detail.open : d.open));
    // дари чап (0–1) → маҳлулҳо, дари рост (2–3) → металлҳо — ҳамон тараф, ки реактивҳо меистанд
    show(anyOpen);
  });
  // ба ҷои дигар рафтед (Миз, Дарун, Ҳуҷра, Мизи 2…) — панели ҷевон пӯшида мешавад, дарҳо низ
  window.addEventListener('lab:view', () => {
    if (curView === 'shelf' || !panel.classList.contains('show')) return;
    room.userData.cabDoors.forEach((d, i) => { if (d.open) setDoor(i, false); });
    show(false);
  });
  // ҳангоми аниматсия тугмаҳо ғайрифаъол; баъд — навсозӣ
  setInterval(() => { if (panel.classList.contains('show')) for (const b of list.querySelectorAll('.ac')) b.disabled = fetching || LAB.busy || b.classList.contains('cur'); }, 300);
  /* ---------- Зарфҳои воқеӣ дар ҷевон: 5 стакан дар рафи миёна, 4 зарфи дигар дар рафи боло (тарафи чап) ---------- */
  const shelfBk = {};
  {
    const cab = room.userData.cabinet, u = 0.01, gl = glassMat(0xffffff, 0.16, 0.6);
    const SPOT = { 100:[-0.34,1.244], 200:[-0.17,1.244], 250:[0,1.244], 500:[0.17,1.244], 1000:[0.34,1.244], erlen:[-0.91,1.604], flask:[-0.805,1.604], cyl:[-0.71,1.604], tube:[-0.625,1.604] };
    for (const key of VESSEL_ORDER) {
      const v = VESSELS[key], g = new THREE.Group();
      const glass = new THREE.Mesh(vesselGlassGeo(v, u), gl); glass.renderOrder = 6; g.add(glass);
      vesselExtras(v, u, g);
      const lbl = canvasTex(128, 64, (c, W, H) => { c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f3b57'; c.font = FONT(800, 30); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(`${v.cap} мл`, W / 2, H / 2); }, { text: true });
      const rT = v.kind === 'erlen' || v.kind === 'flask' ? v.rAt(v.hIn * 0.25) : v.rTop, tw = Math.min(7, Math.max(2.2, rT * 1.5)) * u;
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(tw, tw / 2), M(0xffffff, 0.6, 0, { map: lbl }));
      tag.position.set(0, (v.lift + v.bottom + v.hIn * (v.kind === 'cyl' ? 0.5 : v.kind === 'erlen' ? 0.18 : 0.4)) * u, (rT + 0.16) * u); g.add(tag);
      g.traverse((o) => { o.userData.bkSize = key; });
      g.position.set(SPOT[key][0], SPOT[key][1], 0.2); cab.add(g); shelfBk[key] = g;
    }
    const sync = () => { for (const [key, g] of Object.entries(shelfBk)) { const vis = key !== BK.id; g.traverse((o) => { o.visible = vis; }); } }; // зарфи дар миз буда дар раф нест
    sync(); window.addEventListener('lab:beaker', () => { sync(); if (panel.classList.contains('show')) render(); });
  }

  window.LAB3D = Object.assign(window.LAB3D || {}, { cabLoot: { show, render, putBack } });
}
