// Асбобҳо барои тест ва олимпиада: ҷадвали Менделеев ва калкулятори илмӣ.
// Тугмаҳо дар кунҷи чапи поён (AI — дар рост). Калкулятор бе eval: таҳлилгари худӣ.
"use strict";
(() => {
  if (window.__omuzTools) return;
  window.__omuzTools = true;
  const lang = () => { try { return localStorage.getItem("mmt-lang") === "ru" ? "ru" : "tj"; } catch { return "tj"; } };
  const TX = {
    tj: { pt: "Ҷадвали Менделеев", calc: "Калкулятор", close: "Пӯшидан", ar: "Массаи нисбии атомӣ (Ar)", z: "Рақами тартибӣ",
          err: "Хато", deg: "Кунҷҳо бо дараҷа", hint: "Элементро пахш кунед — маълумот дар поён",
          cat: { alk: "Металлҳои ишқорӣ", ae: "Ишқорзаминӣ", tr: "Металлҳои гузаранда", pt: "Металлҳои дигар", ml: "Нимметаллҳо",
                 nm: "Ғайриметаллҳо", ha: "Галогенҳо", ng: "Газҳои инертӣ", la: "Лантаноидҳо", ac: "Актиноидҳо" } },
    ru: { pt: "Таблица Менделеева", calc: "Калькулятор", close: "Закрыть", ar: "Относительная атомная масса (Ar)", z: "Порядковый номер",
          err: "Ошибка", deg: "Углы в градусах", hint: "Нажмите на элемент — данные внизу",
          cat: { alk: "Щелочные металлы", ae: "Щёлочноземельные", tr: "Переходные металлы", pt: "Другие металлы", ml: "Полуметаллы",
                 nm: "Неметаллы", ha: "Галогены", ng: "Инертные газы", la: "Лантаноиды", ac: "Актиноиды" } },
  };
  const T = () => TX[lang()];

  // ── Элементҳо: рамз, Ar (мактабӣ, яклухткардашуда; [ ] — изотопи устувортарин) ──
  const S = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og".split(" ");
  const AR = [1,4,7,9,11,12,14,16,19,20,23,24,27,28,31,32,35.5,40,39,40,45,48,51,52,55,56,59,59,64,65,70,73,75,79,80,84,85.5,88,89,91,93,96,"[98]",101,103,106,108,112,115,119,122,128,127,131,133,137,139,140,141,144,"[145]",150,152,157,159,162.5,165,167,169,173,175,178.5,181,184,186,190,192,195,197,201,204,207,209,"[209]","[210]","[222]","[223]","[226]","[227]",232,231,238,"[237]","[244]","[243]","[247]","[247]","[251]","[252]","[257]","[258]","[259]","[266]","[267]","[268]","[269]","[270]","[277]","[278]","[281]","[282]","[285]","[286]","[289]","[290]","[293]","[294]","[294]"];
  const NAME = {
    tj: "Гидроген Гелий Литий Бериллий Бор Карбон Нитроген Оксиген Фтор Неон Натрий Магний Алюминий Силитсий Фосфор Сулфур Хлор Аргон Калий Калсий Скандий Титан Ванадий Хром Марганец Оҳан Кобалт Никел Мис Руҳ Галлий Германий Арсен Селен Бром Криптон".split(" "),
    ru: "Водород Гелий Литий Бериллий Бор Углерод Азот Кислород Фтор Неон Натрий Магний Алюминий Кремний Фосфор Сера Хлор Аргон Калий Кальций Скандий Титан Ванадий Хром Марганец Железо Кобальт Никель Медь Цинк Галлий Германий Мышьяк Селен Бром Криптон".split(" "),
  };
  const CAT = (z) => [1, 6, 7, 8, 15, 16, 34].includes(z) ? "nm" : [9, 17, 35, 53, 85, 117].includes(z) ? "ha" : [2, 10, 18, 36, 54, 86, 118].includes(z) ? "ng"
    : [3, 11, 19, 37, 55, 87].includes(z) ? "alk" : [4, 12, 20, 38, 56, 88].includes(z) ? "ae" : [5, 14, 32, 33, 51, 52].includes(z) ? "ml"
    : z >= 57 && z <= 71 ? "la" : z >= 89 && z <= 103 ? "ac" : [13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116].includes(z) ? "pt" : "tr";
  // ҷой дар ҷадвал: [сатр, сутун]
  function pos(z) {
    if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
    if (z <= 10) return [2, z <= 4 ? z - 2 : z + 8]; if (z <= 18) return [3, z <= 12 ? z - 10 : z];
    if (z <= 36) return [4, z - 18]; if (z <= 54) return [5, z - 36];
    if (z >= 57 && z <= 71) return [9, z - 54]; if (z >= 89 && z <= 103) return [10, z - 86];
    if (z <= 56) return [6, z - 54]; if (z <= 86) return [6, z - 68];
    if (z <= 88) return [7, z - 86]; return [7, z - 100];
  }

  // ── Калкулятор: таҳлилгари рекурсивӣ (+ − × ÷ ^ ( ) √ sin cos tan log ln π e, E — ×10ⁿ) ──
  function evaluate(src, deg) {
    const s = src.replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "p").replace(/√/g, "r");
    let i = 0;
    const peek = () => s[i], eat = (c) => (s[i] === c ? (i++, true) : false);
    const toRad = (x) => (deg ? x * Math.PI / 180 : x);
    function num() {
      const m = /^(\d+(?:[.,]\d*)?|[.,]\d+)(?:E([+-]?\d+))?/.exec(s.slice(i));
      if (!m) throw 0; i += m[0].length;
      return parseFloat(m[1].replace(",", ".")) * (m[2] ? 10 ** Number(m[2]) : 1);
    }
    function atom() {
      if (eat("(")) { const v = expr(); if (!eat(")")) throw 0; return v; }
      if (eat("p")) return Math.PI;
      if (s.startsWith("e", i) && !/^e[a-z]/.test(s.slice(i))) { i++; return Math.E; }
      if (eat("r")) return Math.sqrt(unary());
      for (const [k, f] of [["sin", (x) => Math.sin(toRad(x))], ["cos", (x) => Math.cos(toRad(x))], ["tan", (x) => Math.tan(toRad(x))], ["log", Math.log10], ["ln", Math.log]]) {
        if (s.startsWith(k, i)) { i += k.length; return f(unary()); }
      }
      return num();
    }
    function power() { const b = atom(); return eat("^") ? b ** unary() : b; }
    function unary() { if (eat("-")) return -unary(); if (eat("+")) return unary(); return power(); }
    function term() {
      let v = unary();
      for (;;) {
        if (eat("*")) v *= unary(); else if (eat("/")) v /= unary();
        else if (peek() && /[(\dpre]|[sclt]/.test(peek())) v *= unary(); // зарби пинҳонӣ: 2π, 3(4)
        else return v;
      }
    }
    function expr() { let v = term(); for (;;) { if (eat("+")) v += term(); else if (eat("-")) v -= term(); else return v; } }
    const v = expr();
    if (i !== s.length || !Number.isFinite(v)) throw 0;
    return v;
  }
  const fmt = (v) => {
    if (v === 0) return "0";
    const a = Math.abs(v);
    if (a >= 1e9 || a < 1e-6) { const [m, e] = v.toExponential(6).split("e"); return `${parseFloat(m)}·10^${Number(e)}`; }
    return String(parseFloat(v.toPrecision(10))).replace(".", ",");
  };

  // ── DOM ──
  const css = `
  .ot-dock{position:fixed;left:20px;bottom:22px;z-index:8990;display:flex;gap:10px}
  .ot-fab{display:inline-flex;align-items:center;gap:8px;height:52px;padding:0 18px 0 14px;border-radius:999px;border:1px solid var(--p-line,#e6dfcf);cursor:pointer;
    background:var(--p-card,#fffdf9);color:var(--p-ink,#211f1b);font:700 14px/1 Inter,system-ui,sans-serif;box-shadow:0 12px 26px -14px rgba(60,45,20,.55)}
  .ot-fab b{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#4338ca;color:#fff;font-size:13px}
  .ot-fab[aria-expanded="true"]{border-color:#4338ca;box-shadow:0 0 0 4px rgba(67,56,202,.15)}
  .ot-panel{position:fixed;z-index:8995;background:var(--p-card,#fffdf9);color:var(--p-ink,#211f1b);border:1px solid var(--p-line,#e6dfcf);border-radius:22px;
    box-shadow:0 30px 70px -20px rgba(30,20,10,.45);font:14px/1.4 Inter,system-ui,sans-serif;display:none}
  .ot-panel.open{display:block}
  .ot-head{display:flex;align-items:center;gap:10px;padding:12px 12px 8px 18px}
  .ot-head h3{margin:0;flex:1;font:600 1.15rem/1.2 Literata,Georgia,serif}
  .ot-x{width:36px;height:36px;border-radius:10px;border:1px solid var(--p-line,#e6dfcf);background:none;color:inherit;cursor:pointer;font-size:16px}
  /* ҷадвал */
  .ot-pt{left:50%;top:50%;transform:translate(-50%,-50%);width:min(1100px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto}
  .ot-grid{display:grid;grid-template-columns:repeat(18,minmax(0,1fr));gap:3px;padding:6px 14px 4px;min-width:760px}
  .ot-el{position:relative;aspect-ratio:1/1.08;border:0;border-radius:7px;padding:3px 4px;text-align:left;cursor:pointer;color:#211f1b;font-family:inherit;display:flex;flex-direction:column;justify-content:space-between;min-width:0}
  .ot-el i{font-style:normal;font-size:9px;opacity:.75}
  .ot-el b{font-size:15px;line-height:1;text-align:center}
  .ot-el small{font-size:8.5px;text-align:center;opacity:.85;white-space:nowrap;overflow:hidden}
  .ot-el:hover,.ot-el.on{outline:2px solid #4338ca;outline-offset:1px;z-index:1}
  .ot-gap{grid-column:1/-1;height:8px}
  .ot-ref{display:grid;place-items:center;border-radius:7px;font-size:9px;color:#6f6a5f;border:1px dashed #cfc6b2}
  .c-alk{background:#f6c9b8}.c-ae{background:#f8dcae}.c-tr{background:#e4e0f5}.c-pt{background:#d7e4ef}.c-ml{background:#d9eccd}
  .c-nm{background:#c9ecd9}.c-ha{background:#c6e6f0}.c-ng{background:#ecd5ee}.c-la{background:#f3e6c4}.c-ac{background:#efd3cf}
  .ot-info{display:flex;flex-wrap:wrap;gap:16px;align-items:center;padding:10px 18px 4px;min-height:58px}
  .ot-big{display:grid;place-items:center;width:58px;height:58px;border-radius:12px;font:800 24px/1 Inter,sans-serif;color:#211f1b}
  .ot-info dl{display:grid;grid-template-columns:auto auto;gap:2px 12px;margin:0}
  .ot-info dt{color:var(--p-mut,#6f6a5f)} .ot-info dd{margin:0;font-weight:700}
  .ot-leg{display:flex;flex-wrap:wrap;gap:6px 12px;padding:6px 18px 16px;font-size:11.5px;color:var(--p-mut,#6f6a5f)}
  .ot-leg span{display:inline-flex;align-items:center;gap:5px} .ot-leg i{width:12px;height:12px;border-radius:3px}
  /* калкулятор */
  .ot-calc{left:20px;bottom:86px;width:min(330px,calc(100vw - 24px))}
  .ot-scr{margin:0 14px;padding:10px 12px;border-radius:14px;background:var(--p-bg,#f3eee3);border:1px solid var(--p-line,#e6dfcf);text-align:right}
  .ot-scr input{width:100%;border:0;background:none;color:inherit;text-align:right;font:500 1.05rem "Geist Mono",ui-monospace,monospace;outline:none}
  .ot-scr output{display:block;min-height:1.6em;font:700 1.5rem "Geist Mono",ui-monospace,monospace;overflow-x:auto;white-space:nowrap}
  .ot-scr output.err{color:#c2412b;font-size:1rem}
  .ot-keys{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:10px 14px 8px}
  .ot-keys button{height:42px;border-radius:11px;border:1px solid var(--p-line,#e6dfcf);background:var(--p-card,#fffdf9);color:inherit;font:600 15px Inter,sans-serif;cursor:pointer}
  .ot-keys button:hover{border-color:#4338ca}
  .ot-keys .fn{background:var(--p-soft,#eae3d3);font-size:13px}
  .ot-keys .op{color:#4338ca;font-size:18px}
  .ot-keys .eq{background:#4338ca;color:#fff;border-color:#4338ca}
  .ot-deg{display:flex;align-items:center;gap:6px;padding:0 16px 14px;font-size:12px;color:var(--p-mut,#6f6a5f)}
  html[data-theme="dark"] .ot-el,html[data-theme="dark"] .ot-big{filter:saturate(.85) brightness(.92)}
  @media (max-width:640px){.ot-fab span{display:none}.ot-fab{padding:0 11px}.ot-dock{left:12px;bottom:16px}.ot-calc{left:12px;bottom:78px}}
  @media print{.ot-dock,.ot-panel{display:none!important}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.append(st);
  const mk = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };

  const dock = mk("div", "ot-dock");
  const bPt = mk("button", "ot-fab", '<b aria-hidden="true">H</b><span></span>'); bPt.type = "button";
  const bCalc = mk("button", "ot-fab", '<b aria-hidden="true">±</b><span></span>'); bCalc.type = "button";
  dock.append(bPt, bCalc);

  // ҷадвал
  const pt = mk("section", "ot-panel ot-pt"); pt.setAttribute("role", "dialog");
  const ptHead = mk("div", "ot-head"); const ptT = mk("h3"); const ptX = mk("button", "ot-x", "✕"); ptX.type = "button"; ptHead.append(ptT, ptX);
  const grid = mk("div", "ot-grid"); const info = mk("div", "ot-info"); const leg = mk("div", "ot-leg");
  const cells = [];
  for (let z = 1; z <= 118; z++) {
    const [r, c] = pos(z);
    const b = mk("button", `ot-el c-${CAT(z)}`, `<i>${z}</i><b>${S[z - 1]}</b><small>${AR[z - 1]}</small>`); b.type = "button";
    b.style.gridRow = String(r); b.style.gridColumn = String(c);
    b.addEventListener("click", () => show(z)); cells.push(b); grid.append(b);
  }
  for (const [r, txt] of [[6, "57–71"], [7, "89–103"]]) { const d = mk("div", "ot-ref", txt); d.style.gridRow = String(r); d.style.gridColumn = "3"; grid.append(d); }
  const gap = mk("div", "ot-gap"); gap.style.gridRow = "8"; grid.append(gap);
  pt.append(ptHead, grid, info, leg);
  function show(z) {
    cells.forEach((c, k) => c.classList.toggle("on", k === z - 1));
    const nm = NAME[lang()][z - 1];
    info.innerHTML = `<span class="ot-big c-${CAT(z)}">${S[z - 1]}</span><dl><dt>${T().z}</dt><dd>${z}</dd><dt>${T().ar}</dt><dd>${AR[z - 1]}</dd></dl>`
      + `<div><b style="font:600 1.1rem Literata,Georgia,serif">${nm || S[z - 1]}</b><br><span style="color:var(--p-mut,#6f6a5f)">${T().cat[CAT(z)]}</span></div>`;
  }

  // калкулятор
  const calc = mk("section", "ot-panel ot-calc"); calc.setAttribute("role", "dialog");
  const cHead = mk("div", "ot-head"); const cT = mk("h3"); const cX = mk("button", "ot-x", "✕"); cX.type = "button"; cHead.append(cT, cX);
  const scr = mk("div", "ot-scr"); const inp = mk("input"); inp.inputMode = "decimal"; inp.spellcheck = false; inp.setAttribute("autocomplete", "off");
  const out = mk("output"); scr.append(inp, out);
  const keys = mk("div", "ot-keys");
  const K = [["sin", "fn", "sin("], ["cos", "fn", "cos("], ["tan", "fn", "tan("], ["log", "fn", "log("], ["ln", "fn", "ln("],
    ["√", "fn", "√("], ["x²", "fn", "^2"], ["xʸ", "fn", "^"], ["π", "fn", "π"], ["×10ⁿ", "fn", "E"],
    ["7"], ["8"], ["9"], ["(", "fn"], [")", "fn"],
    ["4"], ["5"], ["6"], ["×", "op"], ["÷", "op"],
    ["1"], ["2"], ["3"], ["+", "op"], ["−", "op"],
    ["0"], [",", "", ","], ["⌫", "fn", "back"], ["C", "fn", "clear"], ["=", "eq", "="]];
  for (const [label, cls, val] of K) {
    const b = mk("button", cls || "", label); b.type = "button";
    b.addEventListener("click", () => press(val ?? label)); keys.append(b);
  }
  const degL = mk("label", "ot-deg"); const deg = mk("input"); deg.type = "checkbox"; deg.checked = true; const degT = mk("span"); degL.append(deg, degT);
  calc.append(cHead, scr, keys, degL);
  let last = null;
  function run(final) {
    const src = inp.value.trim();
    if (!src) { out.textContent = ""; out.classList.remove("err"); return; }
    try { last = evaluate(src, deg.checked); out.textContent = "= " + fmt(last); out.classList.remove("err"); }
    catch { out.textContent = final ? T().err : ""; out.classList.toggle("err", final); last = null; }
  }
  function press(v) {
    if (v === "clear") inp.value = "";
    else if (v === "back") inp.value = inp.value.slice(0, -1);
    else if (v === "=") { run(true); if (last != null) inp.value = fmt(last).replace("·10^", "E"); }
    else inp.value += v;
    if (v !== "=") run(false);
    inp.focus({ preventScroll: true });
  }
  inp.addEventListener("input", () => run(false));
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); press("="); } if (e.key === "Escape") toggle(calc, bCalc, false); });
  deg.addEventListener("change", () => run(false));

  function toggle(panel, btn, on = !panel.classList.contains("open")) {
    panel.classList.toggle("open", on); btn.setAttribute("aria-expanded", String(on));
    if (on && panel === calc) inp.focus({ preventScroll: true });
  }
  bPt.addEventListener("click", () => toggle(pt, bPt)); ptX.addEventListener("click", () => toggle(pt, bPt, false));
  bCalc.addEventListener("click", () => toggle(calc, bCalc)); cX.addEventListener("click", () => toggle(calc, bCalc, false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && pt.classList.contains("open")) toggle(pt, bPt, false); });

  function labels() {
    const x = T();
    bPt.querySelector("span").textContent = x.pt; bCalc.querySelector("span").textContent = x.calc;
    bPt.setAttribute("aria-label", x.pt); bCalc.setAttribute("aria-label", x.calc);
    ptT.textContent = x.pt; cT.textContent = x.calc; ptX.setAttribute("aria-label", x.close); cX.setAttribute("aria-label", x.close);
    degT.textContent = x.deg;
    leg.innerHTML = Object.entries(x.cat).map(([k, v]) => `<span><i class="c-${k}"></i>${v}</span>`).join("");
    info.innerHTML = `<span style="color:var(--p-mut,#6f6a5f)">${x.hint}</span>`;
  }
  labels();
  document.addEventListener("langchange", labels);
  bPt.setAttribute("aria-expanded", "false"); bCalc.setAttribute("aria-expanded", "false");
  document.body.append(dock, pt, calc);
})();
