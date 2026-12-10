
/* =====================================================================
   МАЪЛУМОТНОМАИ 118 ЭЛЕМЕНТ: тахтаи интерактивӣ (клик ба катак) ва тугмаи «118 элемент»
   Маълумот: ном (тоҷикӣ), массаи атомӣ, электроманфият (Полинг), ҳолат дар 25 °C.
   Конфигуратсияи электронӣ аз рӯи қоидаи Клечковский ҳисоб мешавад (бо истисноҳо).
   ===================================================================== */
const ELEM_NAMES = ('Гидроген Гелий Литий Бериллий Бор Карбон Нитроген Оксиген Фтор Неон Натрий Магний Алюминий Силитсий Фосфор Сулфур Хлор Аргон Калий Калсий ' +
  'Скандий Титан Ванадий Хром Марганетс Оҳан Кобалт Никел Мис Руҳ Галлий Германий Арсен Селен Бром Криптон Рубидий Стронсий Иттрий Сирконий ' +
  'Ниобий Молибден Технетсий Рутений Родий Палладий Нуқра Кадмий Индий Қалъагӣ Сурма Теллур Йод Ксенон Сезий Барий Лантан Серий Празеодим Неодим ' +
  'Прометий Самарий Европий Гадолиний Тербий Диспрозий Голмий Эрбий Тулий Иттербий Лютетсий Гафний Тантал Волфрам Рений Осмий Иридий Платина Тилло Симоб ' +
  'Таллий Сурб Висмут Полоний Астат Радон Франсий Радий Актиний Торий Протактиний Уран Нептуний Плутоний Америтсий Кюрий Берклий Калифорний Эйнштейний Фермий ' +
  'Менделевий Нобелий Лоуренсий Резерфордий Дубний Сиборгий Борий Хассий Майтнерий Дармштадтий Рентгений Коперниций Нихоний Флеровий Московий Ливерморий Теннессин Оганесон').split(' ');
// массаи атомии нисбӣ; дар қавс — массаи изотопи аз ҳама устувор (элементҳои радиоактивӣ)
const ELEM_MASS = ('1.008 4.0026 6.94 9.0122 10.81 12.011 14.007 15.999 18.998 20.180 22.990 24.305 26.982 28.085 30.974 32.06 35.45 39.948 39.098 40.078 ' +
  '44.956 47.867 50.942 51.996 54.938 55.845 58.933 58.693 63.546 65.38 69.723 72.630 74.922 78.971 79.904 83.798 85.468 87.62 88.906 91.224 ' +
  '92.906 95.95 [98] 101.07 102.91 106.42 107.87 112.41 114.82 118.71 121.76 127.60 126.90 131.29 132.91 137.33 138.91 140.12 140.91 144.24 ' +
  '[145] 150.36 151.96 157.25 158.93 162.50 164.93 167.26 168.93 173.05 174.97 178.49 180.95 183.84 186.21 190.23 192.22 195.08 196.97 200.59 ' +
  '204.38 207.2 208.98 [209] [210] [222] [223] [226] [227] 232.04 231.04 238.03 [237] [244] [243] [247] [247] [251] [252] [257] ' +
  '[258] [259] [266] [267] [268] [269] [270] [269] [278] [281] [282] [285] [286] [289] [290] [293] [294] [294]').split(' ');
const ELEM_EN = ('2.20 - 0.98 1.57 2.04 2.55 3.04 3.44 3.98 - 0.93 1.31 1.61 1.90 2.19 2.58 3.16 - 0.82 1.00 ' +
  '1.36 1.54 1.63 1.66 1.55 1.83 1.88 1.91 1.90 1.65 1.81 2.01 2.18 2.55 2.96 3.00 0.82 0.95 1.22 1.33 ' +
  '1.6 2.16 1.9 2.2 2.28 2.20 1.93 1.69 1.78 1.96 2.05 2.1 2.66 2.6 0.79 0.89 1.10 1.12 1.13 1.14 ' +
  '- 1.17 - 1.20 - 1.22 1.23 1.24 1.25 - 1.27 1.3 1.5 2.36 1.9 2.2 2.20 2.28 2.54 2.00 ' +
  '1.62 2.33 2.02 2.0 2.2 - 0.7 0.9 1.1 1.3 1.5 1.38 1.36 1.28 1.3 1.3 1.3 1.3 1.3 1.3 ' +
  '1.3 1.3 - - - - - - - - - - - - - - - -').split(' ');
const ELEM_GAS = new Set([1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86]), ELEM_LIQ = new Set([35, 80]);
const ELEM_RADIO = (z) => z === 43 || z === 61 || z >= 84;
// истисноҳои конфигуратсия (охири сатр, пас аз ядрои гази инертӣ)
const CONF_EX = { 24: '3d⁵ 4s¹', 29: '3d¹⁰ 4s¹', 41: '4d⁴ 5s¹', 42: '4d⁵ 5s¹', 44: '4d⁷ 5s¹', 45: '4d⁸ 5s¹', 46: '4d¹⁰', 47: '4d¹⁰ 5s¹',
  57: '5d¹ 6s²', 58: '4f¹ 5d¹ 6s²', 64: '4f⁷ 5d¹ 6s²', 78: '4f¹⁴ 5d⁹ 6s¹', 79: '4f¹⁴ 5d¹⁰ 6s¹', 89: '6d¹ 7s²', 90: '6d² 7s²',
  91: '5f² 6d¹ 7s²', 92: '5f³ 6d¹ 7s²', 93: '5f⁴ 6d¹ 7s²', 96: '5f⁷ 6d¹ 7s²', 103: '5f¹⁴ 7s² 7p¹' };
const SUP = (n) => String(n).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('');
const ORB = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
const CAP = { s: 2, p: 6, d: 10, f: 14 };
const CORES = [[2, 'He'], [10, 'Ne'], [18, 'Ar'], [36, 'Kr'], [54, 'Xe'], [86, 'Rn']];
/** Пур кардани орбиталҳо (Клечковский) → [[орбитал, электронҳо], …] */
function fillOrbitals(z) { const out = []; let left = z; for (const o of ORB) { if (left <= 0) break; const n = Math.min(CAP[o[1]], left); out.push([o, n]); left -= n; } return out; }
function elemConfig(z) {
  let core = null; for (const [cz, sym] of CORES) if (cz < z) core = [cz, sym];
  if (CONF_EX[z]) return (core ? `[${core[1]}] ` : '') + CONF_EX[z];
  const all = fillOrbitals(z), coreSet = new Set(core ? fillOrbitals(core[0]).map(([o]) => o) : []);
  const rest = all.filter(([o, n]) => !(coreSet.has(o) && n === CAP[o[1]]));
  // тартиб аз рӯи қабат (n), то навиштан мисли китоб бошад: 3d¹⁰ 4s² 4p¹
  rest.sort((a, b) => (+a[0][0] - +b[0][0]) || ('spdf'.indexOf(a[0][1]) - 'spdf'.indexOf(b[0][1])));
  return (core ? `[${core[1]}] ` : '') + rest.map(([o, n]) => o + SUP(n)).join(' ');
}
/** Электронҳо дар қабатҳо (2, 8, 18 …) — аз конфигуратсия */
function elemShells(z) {
  const map = new Map(fillOrbitals(z));
  if (CONF_EX[z]) { // истисно: орбиталҳои валентиро иваз мекунем
    let core = 0; for (const [cz] of CORES) if (cz < z) core = cz;
    for (const [o] of fillOrbitals(z)) if (!fillOrbitals(core).some(([c]) => c === o)) map.delete(o);
    for (const t of CONF_EX[z].split(' ')) { const m = /^(\d[spdf])(.+)$/.exec(t); map.set(m[1], +m[2].split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')); }
  }
  const sh = []; for (const [o, n] of map) { const k = +o[0] - 1; sh[k] = (sh[k] || 0) + n; }
  return Array.from(sh, (v) => v || 0);
}
const posKey = new Map(); for (let z = 1; z <= 118; z++) posKey.set(elemPos(z).join(','), z);
/** Клик дар тахта (uv) → рақами элемент ё 0 (координатаҳо мисли drawBoard) */
function zFromBoardUV(uv) {
  if (!uv) return 0;
  const X0 = 46, Y0 = 62, CW = 46, CH = 43, x = uv.x * 1024, y = (1 - uv.y) * 590;
  const col = Math.floor((x - X0) / CW) + 1; if (col < 1 || col > 18) return 0;
  const row = y < Y0 + 7 * CH ? Math.floor((y - Y0) / CH) + 1 : Math.floor((y - Y0 - 14) / CH) + 1;
  return posKey.get(`${col},${row}`) || 0;
}
const IN_LAB = new Set([1, 8, 11, 12, 16, 17, 19, 20, 26, 29, 30]); // дар реактивҳои ин лаборатория ҳастанд
/* ---------- фаъолнокии кимиёвӣ (гурӯҳҳо ва эзоҳҳо) ---------- */
const RG = [
  ['hot', '🔥 Хеле фаъол', 'Гидроген, металлҳои ишқорӣ ва ишқорзаминӣ, галогенҳо', [1, 3, 11, 19, 37, 55, 87, 4, 12, 20, 38, 56, 88, 9, 17, 35, 53, 85]],
  ['nm', '⚗️ Ғайриметаллҳо ва нимметаллҳо', 'Гурӯҳҳои 13–16', [5, 13, 31, 49, 81, 6, 14, 32, 50, 82, 7, 15, 33, 51, 83, 8, 16, 34, 52, 84]],
  ['tr', '🔩 Металлҳои гузаранда', 'Даврҳои 4–6', [...Array.from({ length: 10 }, (_, i) => 21 + i), ...Array.from({ length: 10 }, (_, i) => 39 + i), ...Array.from({ length: 9 }, (_, i) => 72 + i)]],
  ['ln', '🌟 Лантаноидҳо', '15 элемент', Array.from({ length: 15 }, (_, i) => 57 + i)],
  ['ac', '☢️ Актиноидҳо', '15 элемент, радиоактивӣ', Array.from({ length: 15 }, (_, i) => 89 + i)],
  ['ng', '💨 Газҳои инертӣ', 'Танҳо дар шароити махсус реаксия мекунанд', [2, 10, 18, 36, 54, 86, 118]],
  ['sh', '⏱️ Фавқулвазнин', 'Химияашон қисман маълум ё номаълум', [104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117]],
];
function reactNote(z) {
  if ([79, 78, 77].includes(z)) return 'Металли гузаранда, вале хеле суст реаксия мекунад (металли наҷиб).';
  if (z === 18) return 'Танҳо як пайвастагӣ дорад: HArF, дар ҳарорати хеле паст.';
  if ([36, 54, 86].includes(z)) return 'Танҳо дар шароити махсус реаксия мекунад, масалан XeF₂, XeF₄, KrF₂.';
  if (z === 2 || z === 10) return 'Пайвастагиҳои устувор надорад — амалан реаксия намекунад.';
  if (z === 118) return 'Химияаш қариб маълум нест: дар як сония ё камтар таҷзия мешавад.';
  if (z >= 100 && z <= 103) return 'Актиноид; химияаш танҳо бо миқдори хеле кам, баъзан бо чанд атом омӯхта шудааст.';
  if ([104, 105, 106, 107, 108, 112, 113, 114].includes(z)) return 'Бо як-чанд атом таҷриба шудааст (масалан, HsO₄ барои ҳассий).';
  if ([109, 110, 111, 115, 116, 117].includes(z)) return 'Химияаш қариб маълум нест: дар як сония ё камтар таҷзия мешавад.';
  return '';
}
const reactGroup = (z) => RG.find((g) => g[3].includes(z));

/* ---------- диалог ---------- */
{
  const css = document.createElement('style');
  css.textContent = `
  #elemDlg{max-width:min(1180px,97vw);width:100%}
  #elemDlg .eh{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line);flex-wrap:wrap}
  #elemDlg .eh h2{margin:0;font-size:1.15rem;flex:1;min-width:180px}
  #elemDlg .eh input{min-height:44px;padding:0 12px;border-radius:12px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);font:inherit;width:min(260px,100%)}
  #elemDlg .rg{display:flex;flex-wrap:wrap;gap:6px;padding:10px 16px 0}
  #elemDlg .rg button{min-height:40px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);font:inherit;font-weight:700;font-size:.88rem;cursor:pointer}
  #elemDlg .rg button[aria-pressed="true"]{background:var(--ink);color:var(--panel)}
  #elemCard .react{margin:10px 0 0;padding:8px 10px;border-radius:10px;background:var(--panel);border:1px solid var(--line);font-size:.9rem;line-height:1.4}
  #elemDlg .eb{padding:14px 16px;display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:16px;max-height:min(78vh,820px);overflow:auto}
  #elemGrid{display:grid;grid-template-columns:repeat(18,minmax(30px,1fr));gap:3px;align-content:start;overflow-x:auto}
  #elemGrid button{position:relative;aspect-ratio:1/1.05;border-radius:6px;border:1px solid transparent;padding:2px;cursor:pointer;color:#0b0d10;font:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;min-width:30px}
  #elemGrid button small{position:absolute;left:3px;top:2px;font-size:.55rem;font-weight:700;opacity:.8}
  #elemGrid button b{font-size:.92rem;font-weight:800}
  #elemGrid button.dim{opacity:.18}
  #elemGrid button[aria-pressed="true"]{outline:3px solid var(--ink);outline-offset:1px;z-index:1}
  #elemGrid button:focus-visible{outline:3px solid var(--focus);outline-offset:1px}
  #elemGrid .gap{grid-column:1/-1;height:8px}
  #elemCard{border:1px solid var(--line);border-radius:16px;padding:14px;background:var(--panel2);align-self:start;position:sticky;top:0}
  #elemCard .top{display:flex;gap:12px;align-items:center}
  #elemCard .tile{width:86px;height:92px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#0b0d10;flex:none}
  #elemCard .tile b{font-size:2.1rem;font-weight:800;line-height:1}
  #elemCard .tile span{font-size:.75rem;font-weight:700}
  #elemCard h3{margin:0;font-size:1.3rem}
  #elemCard .cat{font-size:.85rem;color:var(--muted);font-weight:700}
  #elemCard .tags{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
  #elemCard .tags span{font-size:.75rem;font-weight:800;padding:3px 8px;border-radius:999px;background:var(--panel);border:1px solid var(--line)}
  #elemCard .tags .rad{background:#fff3c4;color:#6b4b00;border-color:#e6c84a}
  #elemCard dl{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;margin:12px 0 0;font-size:.92rem}
  #elemCard dt{color:var(--muted)}#elemCard dd{margin:0;font-weight:700;text-align:right;font-variant-numeric:tabular-nums}
  #elemCard .conf{font-family:var(--mono, monospace);font-size:1rem}
  #elemCard svg{display:block;width:100%;max-width:260px;margin:10px auto 0}
  #elemCard .hint{color:var(--muted);font-size:.9rem;margin:6px 0 0}
  @media (max-width:900px){ #elemDlg .eb{grid-template-columns:1fr} #elemCard{position:static} }`;
  document.head.append(css);
  const dlg = document.createElement('dialog'); dlg.id = 'elemDlg'; dlg.setAttribute('aria-labelledby', 'elemH');
  dlg.innerHTML = `<div class="eh"><h2 id="elemH">🧪 Ҷадвали даврӣ — 118 элемент</h2>
    <input id="elemQ" type="search" placeholder="Ҷустуҷӯ: ном, аломат ё рақам" aria-label="Ҷустуҷӯи элемент" autocomplete="off">
    <button class="btn" type="button" id="elemClose">${L.bClose}</button></div>
    <div class="rg" id="elemRg" role="group" aria-label="Фаъолнокӣ"></div>
    <div class="eb"><div id="elemGrid" role="group" aria-label="Элементҳо"></div><div id="elemCard" aria-live="polite"></div></div>`;
  document.body.append(dlg);
  const grid = dlg.querySelector('#elemGrid'), card = dlg.querySelector('#elemCard'), btns = [];
  const cells = [];
  for (let z = 1; z <= 118; z++) { const [c, r] = elemPos(z); cells.push([c, r >= 9 ? r + 1 : r, z]); }
  cells.push([1, 9, 0]); // ҷойи холӣ (фосила байни ҷадвал ва лантаноидҳо)
  for (const [c, r, z] of cells) {
    if (!z) continue;
    const b = document.createElement('button'); b.type = 'button'; b.style.gridColumn = c; b.style.gridRow = r;
    b.style.background = CAT_COL[elemCat(z)]; b.title = `${z} ${ELEM_NAMES[z - 1]}`;
    b.innerHTML = `<small>${z}</small><b>${ELEMENTS[z - 1]}</b>`; b.setAttribute('aria-label', `${z}, ${ELEM_NAMES[z - 1]}`);
    b.addEventListener('click', () => showElem(z)); grid.append(b); btns[z] = b;
  }
  const gapEl = document.createElement('div'); gapEl.style.gridRow = 8; gapEl.style.gridColumn = '1/-1'; gapEl.style.height = '10px'; grid.append(gapEl);
  const stateName = (z) => (z >= 104 ? 'Номаълум (сунъӣ)' : ELEM_GAS.has(z) ? 'Газ' : ELEM_LIQ.has(z) ? 'Моеъ' : 'Сахт');
  function bohr(z) {
    const sh = elemShells(z), col = CAT_COL[elemCat(z)], R0 = 26, dR = Math.min(16, 96 / Math.max(1, sh.length));
    let s = `<svg viewBox="0 0 260 260" role="img" aria-label="Қабатҳои электронӣ: ${sh.join(', ')}"><circle cx="130" cy="130" r="20" fill="${col}"/><text x="130" y="135" text-anchor="middle" font-size="13" font-weight="800" fill="#0b0d10">+${z}</text>`;
    sh.forEach((n, i) => {
      const r = R0 + (i + 1) * dR;
      s += `<circle cx="130" cy="130" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".35"/>`;
      for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 - Math.PI / 2 + i * 0.3; s += `<circle cx="${(130 + r * Math.cos(a)).toFixed(1)}" cy="${(130 + r * Math.sin(a)).toFixed(1)}" r="${n > 18 ? 2.2 : 3}" fill="${col}" stroke="#0b0d10" stroke-width=".6"/>`; }
    });
    return s + '</svg>';
  }
  let cur = 0;
  function showElem(z) {
    if (cur && btns[cur]) btns[cur].setAttribute('aria-pressed', 'false');
    cur = z; if (!z) { card.innerHTML = '<p class="hint">Ба ягон элемент клик кунед — хосиятҳояш дар ин ҷо нишон дода мешаванд.</p>'; return; }
    btns[z].setAttribute('aria-pressed', 'true');
    const [c, r] = elemPos(z), m = ELEM_MASS[z - 1], A = Math.round(parseFloat(m.replace(/[[\]]/g, ''))), en = ELEM_EN[z - 1];
    const lanAct = r >= 9, period = lanAct ? r - 3 : r, sh = elemShells(z);
    const tags = [stateName(z)]; if (ELEM_RADIO(z)) tags.push('☢ радиоактивӣ'); if (IN_LAB.has(z)) tags.push('🧪 дар ин лаборатория');
    card.innerHTML = `<div class="top"><div class="tile" style="background:${CAT_COL[elemCat(z)]}"><span>${z}</span><b>${ELEMENTS[z - 1]}</b><span>${m.replace('.', ',')}</span></div>
      <div><h3>${ELEM_NAMES[z - 1]}</h3><div class="cat">${CAT_NAME[elemCat(z)]}</div><div class="tags">${tags.map((t) => `<span class="${t.startsWith('☢') ? 'rad' : ''}">${t}</span>`).join('')}</div></div></div>
      ${(() => { const g = reactGroup(z), n = reactNote(z); return g || n ? `<div class="react"><b>${g ? g[1] : ''}</b>${g ? ' — ' + g[2] : ''}${n ? `<br>${n}` : ''}</div>` : ''; })()}
      <dl><dt>Рақами тартибӣ (Z)</dt><dd>${z}</dd>
      <dt>Массаи атомӣ</dt><dd>${m.replace('.', ',')}${m.startsWith('[') ? ' *' : ''}</dd>
      <dt>Давр / гурӯҳ</dt><dd>${period} / ${lanAct ? '3 (' + (z < 72 ? 'лантаноид' : 'актиноид') + ')' : c}</dd>
      <dt>Протон / электрон</dt><dd>${z} / ${z}</dd>
      <dt>Нейтрон (изотопи асосӣ)</dt><dd>${A - z}</dd>
      <dt>Электроманфият</dt><dd>${en === '-' ? '—' : en.replace('.', ',')}</dd>
      <dt>Қабатҳо</dt><dd>${sh.join(', ')}</dd>
      <dt>Конфигуратсия</dt><dd class="conf">${elemConfig(z)}${z >= 109 ? ' *' : ''}</dd></dl>
      ${bohr(z)}
      ${m.startsWith('[') || z >= 109 ? '<p class="hint">* Массаи изотопи аз ҳама устувор / конфигуратсияи пешгӯишуда.</p>' : ''}`;
  }
  let rgOn = null;
  const rgBox = dlg.querySelector('#elemRg');
  for (const g of RG) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = g[1]; b.title = g[2]; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      rgOn = rgOn === g[0] ? null : g[0];
      for (const x of rgBox.children) x.setAttribute('aria-pressed', String(x === b && rgOn !== null));
      for (let z = 1; z <= 118; z++) btns[z].classList.toggle('dim', rgOn !== null && !g[3].includes(z));
      dlg.querySelector('#elemQ').value = '';
    });
    rgBox.append(b);
  }
  dlg.querySelector('#elemQ').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase(); let first = 0;
    for (let z = 1; z <= 118; z++) {
      const ok = !q || String(z) === q || ELEMENTS[z - 1].toLowerCase() === q || ELEM_NAMES[z - 1].toLowerCase().includes(q) || ELEMENTS[z - 1].toLowerCase().startsWith(q);
      btns[z].classList.toggle('dim', !ok); if (ok && !first) first = z;
    }
    if (q && first) showElem(first);
  });
  dlg.querySelector('#elemClose').addEventListener('click', () => dlg.close());
  window.openElements = function (z = 0) { showElem(z || cur || 0); if (!dlg.open) dlg.showModal(); if (z) btns[z].focus({ preventScroll: true }); };
  // тугма дар панели намудҳо
  const b = el('button', { class: 'btn', type: 'button', on: { click: () => openElements() } }, '🧪 118 элемент');
  viewBar.insertBefore(b, viewBar.querySelector('.spacer'));
}
