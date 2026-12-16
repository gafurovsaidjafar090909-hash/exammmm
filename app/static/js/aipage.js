// Саҳифаи «Муаллими AI» (/ai): панели чап (муаллим, гуфтугӯи овозӣ, фан, мавзӯъҳои охирин) + чат.
// Ҷавобҳо ба кортҳо табдил меёбанд: «### бахш», `формула`, «Ҷавоб: …». Овоз (🔊), микрофон (🎤), гуфтугӯ.
(() => {
  const root = document.getElementById("aiPage");
  if (!root) return;

  // ═════ Матнҳо ═════
  const TX = {
    tj: {
      title: "Муаллими AI", tagline: "Устоди шахсии химия ва физика",
      ready: "Омода ба ҷавоб", thinking: "Фикр мекунад…", speaking: "Гап мезанад…", offline: "Калиди AI нест",
      subj: "Фан", chem: "Химия", phys: "Физика",
      recent: "Мавзӯъҳои охирин", none: "Ҳоло савол нест — аввалин саволро диҳед.", newTopic: "+ Мавзӯи нав",
      note: "Ман танҳо ба саволҳои химия ва физика ҷавоб медиҳам.",
      newTitle: "Саволи нав", sub: { chem: "Химия · ММТ", phys: "Физика · ММТ" },
      hello: "Салом! Ҳар саволи химия ё физика дошта бошед — пурсед: мавзӯъро шарҳ медиҳам ё масъаларо қадам ба қадам ҳал мекунам.",
      ph: "Саволи худро нависед…", send: "Фиристодан", mic: "Бо овоз пурсидан", micStop: "Тамом — фиристодан",
      voiceOn: "Овоз: фаъол", voiceOff: "Овоз: хомӯш", clear: "Тоза кардани ин мавзӯъ",
      listen: "Гӯш кардан", stop: "Қатъ", more: "Мисоли дигар", simpler: "Соддатар шарҳ деҳ",
      moreQ: "Боз як мисоли дигар оред.", simplerQ: "Инро соддатар ва кӯтоҳтар шарҳ деҳ.",
      answer: "Ҷавоб", err: "Хатои пайваст. Боз кӯшиш кунед.",
      conv: "🎙 Гуфтугӯ бо овоз", convStop: "■ Қатъ кардани гуфтугӯ", cListen: "Гӯш мекунам… гап занед", cHeard: "Фаҳмидам…",
      cThink: "Фикр мекунам…", cSpeak: "Гап мезанам (пахш — бурида гап занед)", cQuiet: "Чизе нашунидам.", cIdle: "",
      listening: "Гӯш мекунам… баъд 🎤-ро пахш кунед", recog: "Овоз ба матн…",
      micErr: "Микрофон дастрас нест. Ба браузер иҷозат диҳед.", sttErr: "Овоз шинохта нашуд. Боз кӯшиш кунед.",
      chips: { chem: ["Моляр масса чист?", "Реаксияи ивазкунӣ", "pH-ро фаҳмон"], phys: ["Қонуни дуюми Нютон", "Афтиши озод аз 20 м", "Фотоэффект чист?"] },
    },
    ru: {
      title: "AI-учитель", tagline: "Личный репетитор по химии и физике",
      ready: "Готов ответить", thinking: "Думает…", speaking: "Говорит…", offline: "Нет ключа AI",
      subj: "Предмет", chem: "Химия", phys: "Физика",
      recent: "Последние темы", none: "Вопросов пока нет — задайте первый.", newTopic: "+ Новая тема",
      note: "Я отвечаю только на вопросы по химии и физике.",
      newTitle: "Новый вопрос", sub: { chem: "Химия · НЦТ", phys: "Физика · НЦТ" },
      hello: "Здравствуйте! Задавайте любой вопрос по химии или физике — объясню тему или решу задачу по шагам.",
      ph: "Напишите свой вопрос…", send: "Отправить", mic: "Спросить голосом", micStop: "Готово — отправить",
      voiceOn: "Голос: включён", voiceOff: "Голос: выключен", clear: "Очистить эту тему",
      listen: "Слушать", stop: "Стоп", more: "Другой пример", simpler: "Объясни проще",
      moreQ: "Приведи ещё один пример.", simplerQ: "Объясни это проще и короче.",
      answer: "Ответ", err: "Ошибка соединения. Попробуйте ещё раз.",
      conv: "🎙 Разговор голосом", convStop: "■ Остановить разговор", cListen: "Слушаю… говорите", cHeard: "Понял…",
      cThink: "Думаю…", cSpeak: "Говорю (нажмите — перебить)", cQuiet: "Ничего не услышал.", cIdle: "",
      listening: "Слушаю… затем нажмите 🎤", recog: "Распознаю речь…",
      micErr: "Микрофон недоступен. Разрешите доступ в браузере.", sttErr: "Речь не распознана. Попробуйте ещё раз.",
      chips: { chem: ["Что такое молярная масса?", "Реакция замещения", "Объясни pH"], phys: ["Второй закон Ньютона", "Свободное падение с 20 м", "Что такое фотоэффект?"] },
    },
  };
  const lang = () => { try { return localStorage.getItem("mmt-lang") === "ru" ? "ru" : "tj"; } catch { return "tj"; } };
  const T = () => TX[lang()];

  const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const svg = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const I = {
    vol: svg('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>'),
    mute: svg('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/>'),
    trash: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    send: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    atom: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="16" cy="16" rx="13" ry="5.2"/><ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(120 16 16)"/><circle cx="16" cy="16" r="2.8" fill="currentColor" stroke="none"/></svg>',
  };

  // ═════ Ҳолат: мавзӯъҳо (гуфтугӯҳо) дар localStorage ═════
  const CONV_KEY = "mmt-ai-topics-v1", CUR_KEY = "mmt-ai-cur", SUBJ_KEY = "mmt-ai-subj", VOICE_KEY = "mmt-ai-voice";
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } };
  let topics = load(CONV_KEY, []);
  let curId = (() => { try { return sessionStorage.getItem(CUR_KEY); } catch { return null; } })();
  let subject = (() => { try { return localStorage.getItem("mmt-subject") === "phys" ? "phys" : "chem"; } catch { return "chem"; } })();
  const cur = () => topics.find((t) => t.id === curId) || null;
  const saveTopics = () => { topics = topics.slice(0, 12); store(CONV_KEY, topics); try { sessionStorage.setItem(CUR_KEY, curId || ""); } catch { /* */ } };

  // ═════ Сохтор ═════
  const wrap = mk("div", "aip");
  // панели чап
  const side = mk("aside", "aip-card aip-side");
  const who = mk("div", "aip-who");
  const avaBox = mk("div", "aip-ava"); const atom = mk("span", "aip-atom"); atom.innerHTML = I.atom; avaBox.append(atom);
  const h1 = mk("h1"); const tag = mk("p");
  const status = mk("span", "aip-status"); status.append(mk("i"), mk("span"));
  who.append(avaBox, mk("div"), status);
  who.children[1].append(h1, tag);
  const convBtn = mk("button", "aip-conv"); convBtn.type = "button";
  const lvl = mk("div", "aip-lvl"); for (let i = 0; i < 7; i++) lvl.append(mk("i"));
  const convSt = mk("p", "aip-convst"); convSt.setAttribute("aria-live", "polite");
  const hSubj = mk("h3", "aip-h");
  const seg = mk("div", "aip-seg"); seg.setAttribute("role", "group");
  const segBtns = ["chem", "phys"].map((k) => { const b = mk("button"); b.type = "button"; b.dataset.s = k; seg.append(b); return b; });
  const topWrap = mk("div", "aip-topics-wrap");
  const hRecent = mk("h3", "aip-h"); const list = mk("ul", "aip-topics"); const newBtn = mk("button", "aip-new"); newBtn.type = "button";
  topWrap.append(hRecent, list, newBtn);
  const note = mk("p", "aip-note");
  side.append(who, convBtn, lvl, convSt, hSubj, seg, topWrap, note);

  // чат
  const main = mk("section", "aip-card aip-main");
  const top = mk("div", "aip-top"); const tdiv = mk("div"); const h2 = mk("h2"); const sub = mk("small"); tdiv.append(h2, sub);
  const vBtn = mk("button", "aip-ib"); vBtn.type = "button";
  const cBtn = mk("button", "aip-ib"); cBtn.type = "button"; cBtn.innerHTML = I.trash;
  top.append(tdiv, vBtn, cBtn);
  const log = mk("div", "aip-log"); log.setAttribute("aria-live", "polite");
  const chips = mk("div", "aip-chips");
  const form = mk("form", "aip-form");
  const mic = mk("button", "aip-mic"); mic.type = "button"; mic.innerHTML = I.mic; mic.hidden = true;
  const ta = mk("textarea"); ta.rows = 1;
  const send = mk("button", "aip-send"); send.type = "submit"; send.innerHTML = I.send;
  form.append(mic, ta, send);
  main.append(top, log, chips, form);
  wrap.append(side, main);
  root.append(wrap);

  let busy = false, enabled = true, voiceInput = false;
  const setStatus = (k) => {
    status.className = "aip-status" + (k === "ready" ? "" : k === "offline" ? " off" : " busy");
    status.lastChild.textContent = T()[k];
  };

  // ═════ Формат: матни AI → кортҳо ═════
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const unlatex = (s) => s
    .replace(/\\\[|\\\]|\\\(|\\\)|\$\$/g, "").replace(/\\(text|mathrm)\{([^}]*)\}/g, "$2")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)").replace(/\\sqrt\{([^}]*)\}/g, "√($1)")
    .replace(/\\times/g, "×").replace(/\\cdot/g, "·").replace(/\\approx/g, "≈").replace(/\\Delta/g, "Δ")
    .replace(/\\rightarrow|\\to/g, "→").replace(/\\(quad|,|;|!| )/g, " ").replace(/\^\{?2\}?/g, "²").replace(/\^\{?3\}?/g, "³");
  const inline = (s) => esc(unlatex(s)).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
  function renderAnswer(text) {
    const out = []; let para = [], listItems = [], n = 0;
    const flushP = () => { if (para.length) { out.push(`<p>${para.map(inline).join("<br>")}</p>`); para = []; } };
    const flushL = () => { if (listItems.length) { out.push(`<ul>${listItems.map((l) => `<li>${inline(l)}</li>`).join("")}</ul>`); listItems = []; } };
    const flush = () => { flushP(); flushL(); };
    for (const raw of text.split("\n")) {
      const line = raw.trim();
      if (!line) { flush(); continue; }
      let m;
      if ((m = line.match(/^#{1,6}\s*(.+?)\s*:?$/))) { flush(); out.push(`<div class="aip-lbl">${++n} · ${esc(m[1].replace(/\*\*/g, ""))}</div>`); continue; }
      if ((m = line.match(/^`([^`]+)`[.,;]?$/))) { flush(); out.push(`<div class="aip-f">${esc(unlatex(m[1]))}</div>`); continue; }
      if ((m = line.match(/^\\\[(.+)\\\]$/))) { flush(); out.push(`<div class="aip-f">${esc(unlatex(m[1]))}</div>`); continue; }
      if ((m = line.match(/^\**\s*(Ҷавоб|Ответ|Answer)\s*\**\s*[:：—-]\s*\**\s*(.+)$/i))) { flush(); out.push(`<div class="aip-ans"><b>${esc(T().answer)}</b><span>${inline(m[2].replace(/\*\*$/, ""))}</span></div>`); continue; }
      if ((m = line.match(/^(?:[•\-*]|\d+[.)])\s+(.+)/))) { flushP(); listItems.push(m[1]); continue; }
      flushL(); para.push(line);
    }
    flush();
    return out.join("");
  }

  // ═════ Овоз (матн → овоз) ═════
  const synth = window.speechSynthesis || null;
  const TJ = window.TjVoice || null;
  const talking = () => !!((synth && (synth.speaking || synth.pending)) || TJ?.speaking);
  let voiceOn = load(VOICE_KEY, true) !== false && !!synth;
  let speakingEl = null;
  synth?.getVoices();
  function pickVoice(l) {
    const vs = synth.getVoices();
    const ru = vs.filter((v) => /^ru/i.test(v.lang));
    const male = /yuri|dmitr|pavel|maxim|ivan|artem|aleksandr|alexander|sergei|\bmale\b|мужск/i;
    const best = (L) => L.find((v) => male.test(v.name) && /premium|enhanced|natural|neural/i.test(v.name)) || L.find((v) => male.test(v.name))
      || L.find((v) => /google|natural|premium|enhanced/i.test(v.name)) || L[0];
    if (l === "tj") { const tg = vs.filter((v) => /^tg/i.test(v.lang)); if (tg.length) return best(tg); }
    return best(ru) || null;
  }
  function speakable(text, l, ruForTj) {
    const W = l === "ru"
      ? { eq: " равно ", sq: " в квадрате", cu: " в кубе", root: "корень из ", appr: " приблизительно ", times: " умножить на ", ans: "Ответ: " }
      : { eq: " баробар ба ", sq: " дар квадрат", cu: " дар куб", root: "решаи ", appr: " тақрибан ", times: " зарб ба ", ans: "Ҷавоб: " };
    let s = unlatex(text)
      .replace(/^#{1,6}\s*(.+)$/gm, "$1.").replace(/\*\*|__|`/g, "").replace(/^\s*[•\-*]\s+/gm, "").replace(/^\s*\d+[.)]\s+/gm, "")
      .replace(/[⚠️✅✔❌🎉]/gu, "").replace(/\s*=\s*/g, W.eq).replace(/≈/g, W.appr).replace(/[×·]/g, W.times).replace(/√\(?/g, W.root)
      .replace(/²/g, W.sq).replace(/³/g, W.cu).replace(/→/g, ", ").replace(/[()]/g, " ").replace(/[ \t]+/g, " ").trim();
    if (ruForTj) s = s.replace(/ӣ/g, "и").replace(/Ӣ/g, "И").replace(/ӯ/g, "у").replace(/Ӯ/g, "У").replace(/ҳ/g, "х").replace(/Ҳ/g, "Х")
      .replace(/қ/g, "к").replace(/Қ/g, "К").replace(/ғ/g, "г").replace(/Ғ/g, "Г").replace(/ҷ/g, "дж").replace(/Ҷ/g, "Дж");
    return s;
  }
  const avatars = [];
  const setTalking = (on) => { avatars.forEach((a) => a.classList.toggle("talking", on)); if (on) setStatus("speaking"); else if (!busy) setStatus(enabled ? "ready" : "offline"); };
  function say(text, el) {
    if (!text.trim()) return;
    const l = lang();
    if (l === "tj" && TJ?.ok) {
      TJ.speak(speakable(text, l, false), {
        onstart: () => { setTalking(true); if (el && speakingEl !== el) { speakingEl?.classList.remove("speaking"); speakingEl = el; el.classList.add("speaking"); } },
        onend: () => { if (!talking()) { setTalking(false); speakingEl?.classList.remove("speaking"); speakingEl = null; } },
      });
      return;
    }
    if (!synth) return;
    const v = pickVoice(l);
    const clean = speakable(text, l, l === "tj" && !(v && /^tg/i.test(v.lang)));
    for (const part of clean.match(/[^.!?…\n]+[.!?…]*/g) || []) {
      const p = part.trim(); if (!p) continue;
      const u = new SpeechSynthesisUtterance(p);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = l === "ru" ? "ru-RU" : "tg-TJ";
      u.rate = 0.98;
      if (!(v && /yuri|dmitr|pavel|maxim|ivan|artem|aleks|alexander|sergei|\bmale\b|мужск/i.test(v.name))) u.pitch = 0.55; // овози занона → пасттар, мардонатар
      u.onstart = () => { setTalking(true); if (el && speakingEl !== el) { speakingEl?.classList.remove("speaking"); speakingEl = el; el.classList.add("speaking"); } };
      u.onend = u.onerror = () => { if (!talking()) { setTalking(false); speakingEl?.classList.remove("speaking"); speakingEl = null; } };
      synth.speak(u);
    }
  }
  function hush() { if (synth) synth.cancel(); TJ?.cancel(); setTalking(false); speakingEl?.classList.remove("speaking"); speakingEl = null; }

  // ═════ Акси муаллим бо даҳони ҳаракаткунанда (аз /api/ai/status) ═════
  function usePhoto(url, mouth) {
    const a = mk("span", "aic-ava lg");
    const img = new Image(); img.src = url; img.alt = ""; img.decoding = "async";
    const headWrap = mk("span", "aic-headp"); headWrap.append(img);
    const wave = mk("span", "aic-wave"); for (let i = 0; i < 4; i++) wave.append(mk("i"));
    if (mouth) {
      const { mouth: m, chin: c } = mouth;
      const shade = mk("span", "aic-hole"); shade.style.cssText = `left:${m.x - m.w / 2}%;top:${m.y - m.h / 2}%;width:${m.w}%;height:${m.h}%`;
      const jaw = mk("span", "aic-jaw");
      jaw.style.webkitMaskImage = jaw.style.maskImage = `radial-gradient(ellipse ${c.rx}% ${c.ry}% at ${c.x}% ${c.y}%, #000 45%, rgba(0,0,0,.6) 70%, transparent 100%)`;
      jaw.style.setProperty("--open", mouth.open + "%");
      const ji = new Image(); ji.src = url; ji.alt = ""; jaw.append(ji);
      headWrap.append(shade, jaw);
    }
    img.onload = () => { a.append(headWrap, wave); a.classList.add("photo"); if (mouth) a.classList.add("has-jaw"); avaBox.replaceChildren(a); avatars.push(a); };
  }
  // услубҳои аниматсияи акс (ҳамон услуби aichat.js; дар ин саҳифа aichat.js кор намекунад)
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
    .aic-ava{display:block;border-radius:50%;overflow:hidden;position:relative;background:#e7e5e4}
    .aic-ava .aic-headp{position:absolute;inset:0;transform-origin:50% 90%}
    .aic-ava .aic-headp>img,.aic-ava .aic-jaw img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 25%}
    .aic-ava .aic-hole{position:absolute;border-radius:50%;background:#1a0d08;filter:blur(1.4px);opacity:0}
    .aic-ava .aic-jaw{position:absolute;inset:0;pointer-events:none;will-change:transform}
    .aic-ava .aic-wave{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);display:none;gap:3px;align-items:center;height:20px;padding:0 9px;border-radius:999px;background:rgba(0,0,0,.5)}
    .aic-ava .aic-wave i{display:block;width:3px;border-radius:2px;background:#a78bfa;height:5px;animation:aicWave .5s ease-in-out infinite alternate}
    .aic-ava .aic-wave i:nth-child(2){animation-delay:.12s}.aic-ava .aic-wave i:nth-child(3){animation-delay:.24s}.aic-ava .aic-wave i:nth-child(4){animation-delay:.08s}
    .aic-ava.talking .aic-wave{display:flex}
    .aic-ava.has-jaw.talking .aic-jaw{animation:aicJaw .95s linear infinite}
    .aic-ava.has-jaw.talking .aic-hole{animation:aicShade .95s linear infinite}
    .aic-ava.talking .aic-headp{animation:aicNod 2.6s ease-in-out infinite}
    .aip-ava:has(.aic-ava.talking){box-shadow:0 0 0 4px color-mix(in srgb,var(--a-acc) 35%,transparent)}
    @keyframes aicWave{from{height:4px}to{height:13px}}
    @keyframes aicJaw{0%,100%{transform:translateY(0)}9%{transform:translateY(calc(var(--open)*.7))}18%{transform:translateY(calc(var(--open)*.15))}30%{transform:translateY(var(--open))}40%{transform:translateY(calc(var(--open)*.3))}52%{transform:translateY(calc(var(--open)*.55))}60%{transform:translateY(0)}72%{transform:translateY(calc(var(--open)*.85))}82%{transform:translateY(calc(var(--open)*.2))}91%{transform:translateY(calc(var(--open)*.45))}}
    @keyframes aicShade{0%,60%,100%{opacity:0}9%{opacity:.25}30%{opacity:.4}52%{opacity:.2}72%{opacity:.35}91%{opacity:.15}}
    @keyframes aicNod{0%,100%{transform:none}30%{transform:translateY(-.4%) rotate(-.6deg)}65%{transform:translateY(.2%) rotate(.5deg)}}
    @media (prefers-reduced-motion:reduce){.aic-ava .aic-wave i{animation:none}.aic-ava.talking .aic-headp{animation:none}.aic-ava.has-jaw.talking .aic-jaw,.aic-ava.has-jaw.talking .aic-hole{animation-duration:1.6s}}` }));

  // ═════ Паёмҳо ═════
  function row(role, text, opts = {}) {
    const r = mk("div", "aip-row " + (role === "user" ? "u" : "a"));
    const m = mk("div", "aip-msg");
    if (role === "user") m.textContent = text;
    else m.innerHTML = renderAnswer(text);
    if (role !== "user") r.append(mk("span", "aip-mini", "AI"));
    r.append(m);
    if (role !== "user" && !opts.noActs) addActs(m, () => text, opts.last);
    log.append(r); log.scrollTop = log.scrollHeight;
    return m;
  }
  function addActs(m, getText, withFollow) {
    const acts = mk("div", "aip-acts");
    if (synth) {
      const p = mk("button", "play", "▶ " + T().listen); p.type = "button";
      p.addEventListener("click", () => { const again = speakingEl !== m; hush(); if (again) say(getText(), m); });
      acts.append(p);
    }
    if (withFollow) {
      for (const [k, q] of [["more", "moreQ"], ["simpler", "simplerQ"]]) {
        const b = mk("button", null, T()[k]); b.type = "button";
        b.addEventListener("click", () => ask(T()[q]));
        acts.append(b);
      }
    }
    if (acts.children.length) m.append(acts);
  }
  function renderLog() {
    log.replaceChildren();
    row("assistant", T().hello, { noActs: !synth });
    const t = cur();
    const msgs = t ? t.messages : [];
    msgs.forEach((x, i) => row(x.role, x.content, { last: x.role === "assistant" && i === msgs.length - 1 }));
  }
  function renderSide() {
    const x = T(), t = cur();
    h1.textContent = x.title; tag.textContent = x.tagline;
    hSubj.textContent = x.subj; hRecent.textContent = x.recent; newBtn.textContent = x.newTopic; note.textContent = x.note;
    segBtns.forEach((b) => { b.textContent = x[b.dataset.s]; b.setAttribute("aria-pressed", String(b.dataset.s === subject)); });
    list.replaceChildren();
    if (!topics.length) list.append(mk("p", "aip-empty", x.none));
    for (const tp of topics.slice(0, 6)) {
      const li = mk("li"); const b = mk("button"); b.type = "button";
      b.append(mk("span", null, tp.title), mk("b", tp.subject === "phys" ? "phys" : "", tp.subject === "phys" ? x.phys : x.chem));
      if (tp.id === curId) b.setAttribute("aria-current", "true");
      b.addEventListener("click", () => { hush(); curId = tp.id; subject = tp.subject === "phys" ? "phys" : "chem"; saveTopics(); syncSubject(); renderAll(); });
      li.append(b); list.append(li);
    }
    h2.textContent = t ? t.title : x.newTitle;
    sub.textContent = x.sub[t && t.subject === "phys" ? "phys" : t ? "chem" : subject];
    vBtn.innerHTML = voiceOn ? I.vol : I.mute; vBtn.setAttribute("aria-pressed", String(voiceOn));
    vBtn.title = voiceOn ? x.voiceOn : x.voiceOff; vBtn.setAttribute("aria-label", vBtn.title); vBtn.hidden = !synth;
    cBtn.title = x.clear; cBtn.setAttribute("aria-label", x.clear);
    ta.placeholder = rec ? x.listening : x.ph; ta.setAttribute("aria-label", x.ph);
    send.title = x.send; send.setAttribute("aria-label", x.send);
    mic.title = rec ? x.micStop : x.mic; mic.setAttribute("aria-label", mic.title);
    convBtn.textContent = convOn ? x.convStop : x.conv;
    chips.replaceChildren(...x.chips[subject].map((q) => { const b = mk("button", null, q); b.type = "button"; b.addEventListener("click", () => ask(q)); return b; }));
    if (!busy && !talking()) setStatus(enabled ? "ready" : "offline");
    document.title = x.title + " · IlmuAmal.tj";
  }
  const renderAll = () => { renderSide(); renderLog(); };

  // ═════ Савол → ҷавоб (бо ҷараён) ═════
  async function ask(q) {
    q = (q || "").trim();
    if (!q || busy) return;
    busy = true; send.disabled = true; setStatus("thinking"); hush();
    let t = cur();
    if (!t) {
      t = { id: Date.now().toString(36), title: q.length > 48 ? q.slice(0, 46) + "…" : q, subject, messages: [], at: Date.now() };
      topics.unshift(t); curId = t.id;
    } else { topics = [t, ...topics.filter((x) => x !== t)]; }
    t.messages.push({ role: "user", content: q }); t.at = Date.now(); saveTopics(); renderSide();
    log.querySelectorAll(".aip-acts button:not(.play)").forEach((b) => b.remove());
    row("user", q);
    const r = mk("div", "aip-row a"); const m = mk("div", "aip-msg wait", T().thinking);
    r.append(mk("span", "aip-mini", "AI"), m); log.append(r); log.scrollTop = log.scrollHeight;
    let out = "", spoken = 0;
    const speakReady = (final) => {
      if (!voiceOn) return;
      const rest = out.slice(spoken);
      let cut = final ? rest.length : -1;
      if (!final) { const mm = [...rest.matchAll(/[.!?…:\n](?=\s)/g)].pop(); if (mm) cut = mm.index + 1; }
      if (cut > 0) { say(rest.slice(0, cut), m); spoken += cut; }
    };
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: t.messages.slice(-16), subject: t.subject, lang: lang(), context: "Саҳифаи Муаллими AI" }),
      });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const rd = res.body.getReader(), dec = new TextDecoder();
      for (;;) {
        const { value, done } = await rd.read();
        if (done) break;
        out += dec.decode(value, { stream: true });
        m.classList.remove("wait"); m.innerHTML = renderAnswer(out); speakReady(false);
        log.scrollTop = log.scrollHeight;
      }
      out += dec.decode();
    } catch { /* поён */ }
    m.classList.remove("wait");
    if (!out.trim()) { m.textContent = T().err; t.messages.pop(); }
    else {
      m.innerHTML = renderAnswer(out); speakReady(true);
      const full = out; addActs(m, () => full, true);
      t.messages.push({ role: "assistant", content: out });
    }
    saveTopics();
    busy = false; send.disabled = false;
    if (!(talking())) setStatus("ready");
    log.scrollTop = log.scrollHeight;
  }

  // ═════ Микрофон (як савол) ═════
  let rec = null, recStream = null, recTimer = 0;
  const canRecord = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  const pickMime = () => ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported?.(t)) || "";
  function sysMsg(text) { const r = mk("div", "aip-row a"); const m = mk("div", "aip-msg wait", text); r.append(mk("span", "aip-mini", "AI"), m); log.append(r); log.scrollTop = log.scrollHeight; }
  async function stt(blob) {
    const r = await fetch("/api/ai/voice?lang=" + (lang() === "ru" ? "ru" : "tj"), { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.detail || T().sttErr);
    return (d.text || "").trim();
  }
  async function micToggle() {
    if (rec) { rec.stop(); return; }
    if (busy || convOn) return;
    hush();
    try { recStream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { sysMsg(T().micErr); return; }
    const mime = pickMime(), chunks = [];
    rec = new MediaRecorder(recStream, mime ? { mimeType: mime } : undefined);
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      clearTimeout(recTimer); recStream.getTracks().forEach((t) => t.stop());
      const type = (rec.mimeType || mime || "audio/webm").split(";")[0];
      rec = null; mic.classList.remove("rec"); renderSide();
      const blob = new Blob(chunks, { type });
      if (blob.size < 2000) return;
      mic.disabled = true; ta.placeholder = T().recog;
      try { const text = await stt(blob); if (text) ask(text); else sysMsg(T().sttErr); } catch (e) { sysMsg(e.message || T().sttErr); }
      mic.disabled = false; ta.placeholder = T().ph;
    };
    rec.start(); mic.classList.add("rec"); renderSide();
    recTimer = setTimeout(() => rec?.stop(), 45000);
  }

  // ═════ Гуфтугӯи овозӣ: гӯш → матн → ҷавоб → овоз → боз гӯш ═════
  let convOn = false, cStream = null, cRec = null, cCtx = null, cLoop = 0, convGen = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const convStatus = (k) => { convSt.textContent = T()[k]; side.classList.toggle("listening", k === "cListen"); };
  async function waitSpeechEnd(gen) { await sleep(250); while (convOn && gen === convGen && talking()) await sleep(150); }
  function listenPhrase(gen) {
    return new Promise((resolve) => {
      const mime = pickMime(), chunks = [];
      cRec = new MediaRecorder(cStream, mime ? { mimeType: mime } : undefined);
      const src = cCtx.createMediaStreamSource(cStream), an = cCtx.createAnalyser();
      an.fftSize = 1024; src.connect(an);
      const buf = new Float32Array(an.fftSize), bars = [...lvl.children];
      let heard = false, lastLoud = 0, noise = 1, loudMs = 0, prev = performance.now(); const t0 = prev;
      const tick = () => {
        if (!cRec || cRec.state !== "recording") return;
        an.getFloatTimeDomainData(buf);
        let sum = 0; for (const v of buf) sum += v * v;
        const rms = Math.sqrt(sum / buf.length), now = performance.now();
        // Садои атроф = пасттарин сатҳ (на баландтарин: агар хонанда фавран гап занад, овозаш «садо» ҳисоб нашавад)
        if (rms > 0.0005) noise = Math.min(noise, rms);
        const dt = now - prev; prev = now;
        if (rms > Math.max(0.015, Math.min(noise, 0.02) * 3)) { lastLoud = now; loudMs += dt; if (loudMs > 180) heard = true; }
        bars.forEach((b, i) => { b.style.height = Math.min(22, 5 + rms * 800 * (0.5 + ((i * 37) % 7) / 7)) + "px"; });
        if (heard && now - lastLoud > 1300) cRec.stop();
        else if (!heard && now - t0 > 9000) cRec.stop();
        else if (now - t0 > 40000) cRec.stop();
        else cLoop = requestAnimationFrame(tick);
      };
      cRec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      cRec.onstop = () => {
        cancelAnimationFrame(cLoop); src.disconnect(); bars.forEach((b) => (b.style.height = "5px"));
        const type = (cRec.mimeType || mime || "audio/webm").split(";")[0]; cRec = null;
        resolve(gen === convGen && heard ? new Blob(chunks, { type }) : null);
      };
      cRec.start(250); cLoop = requestAnimationFrame(tick);
    });
  }
  async function convRun() {
    const gen = ++convGen;
    while (convOn && gen === convGen) {
      convStatus("cListen");
      const blob = await listenPhrase(gen);
      if (!convOn || gen !== convGen) return;
      if (!blob || blob.size < 2000) { convStop(); convStatus("cQuiet"); return; }
      convStatus("cHeard");
      let text = "";
      try { text = await stt(blob); } catch (e) { sysMsg(e.message || T().sttErr); }
      if (!convOn || gen !== convGen) return;
      if (!text) continue;
      convStatus("cThink");
      await ask(text);
      if (!convOn || gen !== convGen) return;
      convStatus("cSpeak");
      await waitSpeechEnd(gen);
    }
  }
  async function convStart() {
    if (!(voiceInput && canRecord)) { sysMsg(T().micErr); return; }
    try { cStream = cStream || await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch { sysMsg(T().micErr); return; }
    cCtx = cCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (cCtx.state === "suspended") await cCtx.resume();
    convOn = true; voiceOn = !!synth; mic.disabled = true; convBtn.classList.add("on"); renderSide();
    convRun();
  }
  function convStop() {
    convOn = false; convGen++;
    if (cRec && cRec.state === "recording") cRec.stop();
    hush(); cStream?.getTracks().forEach((t) => t.stop()); cStream = null;
    mic.disabled = false; convBtn.classList.remove("on"); side.classList.remove("listening"); convSt.textContent = "";
    renderSide();
  }

  // ═════ Рӯйдодҳо ═════
  convBtn.addEventListener("click", () => {
    if (!convOn) { convStart(); return; }
    if (talking()) { hush(); convGen++; convRun(); } else convStop();
  });
  // Фан бо интихобгари сарлавҳа ҳамоҳанг аст (mmt-subject)
  function syncSubject() {
    try { localStorage.setItem("mmt-subject", subject); } catch { /* */ }
    document.body.dataset.subject = subject;
    document.querySelectorAll(".hd-subj [data-subject-btn]").forEach((b) => { b.classList.toggle("on", b.dataset.subjectBtn === subject); b.setAttribute("aria-pressed", String(b.dataset.subjectBtn === subject)); });
  }
  segBtns.forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.s === subject) return;
    subject = b.dataset.s; syncSubject();
    // фанни нав → мавзӯи нав (агар ҷорӣ савол дошта бошад)
    if (cur()?.messages.length && cur().subject !== subject) { curId = null; saveTopics(); renderAll(); } else renderSide();
  }));
  newBtn.addEventListener("click", () => { hush(); curId = null; saveTopics(); renderAll(); ta.focus({ preventScroll: true }); });
  cBtn.addEventListener("click", () => { hush(); const t = cur(); if (t) { topics = topics.filter((x) => x !== t); curId = null; saveTopics(); } renderAll(); });
  vBtn.addEventListener("click", () => { voiceOn = !voiceOn; store(VOICE_KEY, voiceOn); if (!voiceOn) hush(); renderSide(); });
  mic.addEventListener("click", micToggle);
  form.addEventListener("submit", (e) => { e.preventDefault(); const q = ta.value; ta.value = ""; ta.style.height = ""; ask(q); });
  ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  ta.addEventListener("input", () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 140) + "px"; });
  root.addEventListener("keydown", (e) => e.stopPropagation()); // тугмаҳои слайдҳо ҳангоми навиштан кор накунанд
  document.addEventListener("langchange", renderAll);
  // Интихоби фан дар сарлавҳа → ҳамин ҷо
  document.addEventListener("subjectchange", (e) => { const s = e.detail === "phys" ? "phys" : "chem"; if (s !== subject) segBtns.find((b) => b.dataset.s === s)?.click(); });

  if (curId && !cur()) curId = null;
  renderAll();
  setTimeout(() => ta.focus({ preventScroll: true }), 60);
  fetch("/api/ai/status").then((r) => r.json()).then((d) => {
    enabled = !!d.enabled; voiceInput = !!d.voice;
    mic.hidden = !(voiceInput && canRecord);
    convBtn.hidden = !(voiceInput && canRecord && synth);
    if (d.avatar) usePhoto(d.avatar, d.mouth || null);
    renderSide();
  }).catch(() => { enabled = false; renderSide(); });
})();
