// Муаллими AI — панели чат: матн, овози муаллим (🔊), саволи овозӣ (🎤), экрани пурра (⛶). Бе вобастагӣ аз common.js
(() => {
  if (window.__aiChat) return;
  window.__aiChat = true;

  const HIST_KEY = "mmt-ai-chat-v1";
  const lang = () => { try { return localStorage.getItem("mmt-lang") === "ru" ? "ru" : "tj"; } catch { return "tj"; } };
  const subject = () => document.body.dataset.subject
    || (location.pathname.startsWith("/physics") ? "phys" : null)
    || ((() => { try { return localStorage.getItem("mmt-subject"); } catch { return null; } })() === "phys" ? "phys" : "chem");

  const TX = {
    tj: { fab: "Муаллими AI", title: "Муаллими AI", sub: "Химия ва физика", ph: "Саволи худро нависед…",
          send: "Фиристодан", clear: "Тоза кардан", close: "Пӯшидан", think: "Фикр мекунад…",
          hello: "Салом! Ман муаллими AI ҳастам. Ҳар саволи химия ё физика доред — пурсед: мавзӯъро шарҳ медиҳам ё масъаларо қадам ба қадам ҳал мекунам.",
          off: "Муаллими AI ҳоло фаъол нест (калиди API танзим нашудааст).",
          err: "Хатои пайваст. Боз кӯшиш кунед.",
          vOn: "Овози муаллим: фаъол (пахш — хомӯш)", vOff: "Овози муаллим: хомӯш (пахш — фаъол)",
          max: "Саҳифаи пурра", unmax: "Хурд кардан", play: "Бо овоз хондан", stop: "Қатъ кардан",
          mic: "Бо овоз пурсидан", micStop: "Тамом — фиристодан", listen: "Гӯш мекунам… гап занед, баъд 🎤-ро пахш кунед",
          conv: "🎙 Гуфтугӯ бо овоз", convStop: "■ Қатъ кардан", cListen: "Гӯш мекунам… гап занед",
          cHeard: "Фаҳмидам, фикр мекунам…", cThink: "Фикр мекунам…", cSpeak: "Гап мезанам… (пахш кунед — бурида гап занед)",
          cIdle: "Тугмаро пахш кунед ва савол диҳед — ман бо овоз ҷавоб медиҳам", cQuiet: "Чизе нашунидам. Барои идома тугмаро пахш кунед.",
          recog: "Овоз ба матн табдил меёбад…", micErr: "Микрофон дастрас нест. Ба браузер иҷозат диҳед.", sttErr: "Овоз шинохта нашуд. Боз кӯшиш кунед.",
          sug: { chem: ["Моляр масса чист?", "Реаксияи ивазкунӣ мисол", "pH-ро фаҳмон"],
                 phys: ["Қонуни дуюми Нютон", "Масъала: афтиши озод аз 20 м", "Фотоэффект чист?"] } },
    ru: { fab: "AI-учитель", title: "AI-учитель", sub: "Химия и физика", ph: "Напишите свой вопрос…",
          send: "Отправить", clear: "Очистить", close: "Закрыть", think: "Думает…",
          hello: "Здравствуйте! Я AI-учитель. Задавайте любой вопрос по химии или физике — объясню тему или решу задачу по шагам.",
          off: "AI-учитель сейчас не активен (не настроен ключ API).",
          err: "Ошибка соединения. Попробуйте ещё раз.",
          vOn: "Голос учителя: включён (нажмите — выключить)", vOff: "Голос учителя: выключен (нажмите — включить)",
          max: "Открыть на всю страницу", unmax: "Свернуть", play: "Прочитать вслух", stop: "Остановить",
          mic: "Спросить голосом", micStop: "Готово — отправить", listen: "Слушаю… говорите, затем нажмите 🎤",
          conv: "🎙 Разговор голосом", convStop: "■ Остановить", cListen: "Слушаю… говорите",
          cHeard: "Понял, думаю…", cThink: "Думаю…", cSpeak: "Говорю… (нажмите — перебить)",
          cIdle: "Нажмите кнопку и задайте вопрос — я отвечу голосом", cQuiet: "Ничего не услышал. Нажмите кнопку, чтобы продолжить.",
          recog: "Распознаю речь…", micErr: "Микрофон недоступен. Разрешите доступ в браузере.", sttErr: "Речь не распознана. Попробуйте ещё раз.",
          sug: { chem: ["Что такое молярная масса?", "Пример реакции замещения", "Объясни pH"],
                 phys: ["Второй закон Ньютона", "Задача: свободное падение с 20 м", "Что такое фотоэффект?"] } },
  };
  const T = () => TX[lang()];

  // ── Услуб ──
  const css = `
  .aic-fab{position:fixed;right:22px;bottom:22px;z-index:9000;display:grid;place-items:center;width:64px;height:64px;padding:0;border:0;border-radius:50%;cursor:pointer;
    font:800 22px/1 Inter,var(--hx-font,system-ui,sans-serif);letter-spacing:-.02em;color:#fff;background:#4338ca;box-shadow:0 14px 30px -10px rgba(67,56,202,.75),0 0 0 6px rgba(67,56,202,.12);transition:transform .15s}
  .aic-fab .aic-spark{position:absolute;top:-3px;right:-3px;width:18px!important;height:18px!important;color:#67e8f9}
  .aic-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
  .aic-fab:hover{transform:translateY(-2px)} .aic-fab:focus-visible{outline:3px solid #60a5fa;outline-offset:3px}
  .aic-fab svg{width:22px;height:22px}
  .aic-panel{position:fixed;right:20px;bottom:20px;z-index:9001;width:min(420px,calc(100vw - 24px));height:min(640px,calc(100dvh - 40px));display:none;flex-direction:column;overflow:hidden;
    background:var(--hx-card,#fff);color:var(--hx-ink,#111);border:1px solid var(--hx-line,#e4e4e7);border-radius:20px;box-shadow:0 24px 60px -12px rgba(0,0,0,.35);font:15px/1.5 var(--hx-font,system-ui,sans-serif)}
  .aic-panel.open{display:flex} .aic-fab.hide{display:none}
  .aic-head{display:flex;align-items:center;gap:10px;padding:14px 14px 12px 16px;background:#4338ca;color:#fff}
  .aic-head b{font-size:16px;display:block} .aic-head small{opacity:.85;font-size:12px}
  .aic-head .sp{flex:1}
  .aic-ib{min-width:40px;min-height:40px;border:0;border-radius:12px;background:rgba(255,255,255,.16);color:#fff;cursor:pointer;font-size:16px}
  .aic-ib:hover{background:rgba(255,255,255,.28)}
  .aic-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:var(--hx-bg,#f8f9fa)}
  .aic-m{max-width:88%;padding:10px 14px;border-radius:16px;white-space:pre-wrap;word-wrap:break-word}
  .aic-m.u{align-self:flex-end;background:#2563eb;color:#fff;border-bottom-right-radius:4px}
  .aic-m.a{align-self:flex-start;background:var(--hx-card,#fff);border:1px solid var(--hx-line,#e4e4e7);border-bottom-left-radius:4px}
  .aic-m.a.wait{color:var(--hx-mute,#71717a);font-style:italic}
  .aic-m.sys{align-self:center;font-size:13px;color:var(--hx-mute,#71717a);background:transparent;text-align:center}
  .aic-sug{display:flex;flex-wrap:wrap;gap:6px}
  .aic-sug button{min-height:36px;padding:6px 12px;border-radius:999px;border:1px solid var(--hx-line2,#d4d4d8);background:var(--hx-card,#fff);color:var(--hx-ink,#111);cursor:pointer;font:inherit;font-size:13px}
  .aic-sug button:hover{border-color:#2563eb;color:#2563eb}
  .aic-form{display:flex;gap:8px;padding:12px;border-top:1px solid var(--hx-line,#e4e4e7);background:var(--hx-card,#fff)}
  .aic-form textarea{flex:1;resize:none;max-height:120px;min-height:44px;padding:11px 12px;border-radius:12px;border:1px solid var(--hx-line2,#d4d4d8);background:var(--hx-bg,#fff);color:inherit;font:inherit}
  .aic-form textarea:focus{outline:2px solid #2563eb;border-color:transparent}
  .aic-send{min-width:48px;min-height:44px;border:0;border-radius:12px;background:#2563eb;color:#fff;cursor:pointer;font-size:18px}
  .aic-send:disabled{opacity:.5;cursor:default}
  .aic-panel.aic-top{top:96px;bottom:auto;height:min(640px,calc(100dvh - 116px))}
  .aic-panel.max:not(.aic-page),.aic-panel.aic-top.max{top:12px!important;right:12px;bottom:12px;left:12px;width:auto;height:auto!important;font-size:18px}
  .aic-panel.max .aic-m{max-width:80%}
  .aic-ib svg{width:20px;height:20px;display:block;margin:auto}
  .aic-ib.on{background:rgba(255,255,255,.34)}
  .aic-m.a{position:relative}
  .aic-play{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;margin:6px 0 -4px;border-radius:50%;border:1px solid var(--hx-line,#e4e4e7);background:var(--hx-bg,#f4f4f5);color:inherit;cursor:pointer;font-size:13px;vertical-align:middle}
  .aic-play:hover{border-color:#6366f1}
  .aic-mic{min-width:48px;min-height:44px;border:1px solid var(--hx-line2,#d4d4d8);border-radius:12px;background:var(--hx-bg,#fff);color:inherit;cursor:pointer;font-size:19px}
  .aic-mic.rec{background:#ef4444;border-color:#ef4444;color:#fff;animation:aicPulse 1.1s ease-in-out infinite}
  .aic-mic:disabled{opacity:.5;cursor:default}
  @keyframes aicPulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.55)}50%{box-shadow:0 0 0 8px rgba(239,68,68,0)}}
  .aic-m.speaking{box-shadow:0 0 0 2px #6366f1}
  .aic-ava{display:block;flex:none;border-radius:50%;overflow:hidden;background:#eef2ff}
  .aic-ava svg{display:block;width:100%;height:100%}
  .aic-ava.sm{width:46px;height:46px;box-shadow:0 0 0 2px rgba(255,255,255,.75)}
  .aic-ava.lg{width:min(240px,80%);aspect-ratio:1;box-shadow:0 0 0 6px #fff,0 18px 40px -14px rgba(0,0,0,.35)}
  .aic-ava .aic-mouth{opacity:0;transform-box:fill-box;transform-origin:center}
  .aic-ava.talking .aic-smile{opacity:0}
  .aic-ava.talking .aic-mouth{opacity:1;animation:aicTalk .18s ease-in-out infinite alternate}
  .aic-ava .aic-eyes{transform-box:fill-box;transform-origin:center;animation:aicBlink 4.5s infinite}
  .aic-ava.talking{box-shadow:0 0 0 3px #a78bfa}
  .aic-ava.lg.talking{box-shadow:0 0 0 6px #a78bfa,0 0 0 14px rgba(167,139,250,.25),0 18px 40px -14px rgba(0,0,0,.35)}
  @keyframes aicTalk{from{transform:scaleY(.25)}to{transform:scaleY(1.15)}}
  @keyframes aicBlink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
  .aic-stage{display:none}
  .aic-conv{margin-top:6px;min-height:56px;padding:0 28px;border:0;border-radius:999px;cursor:pointer;color:#fff;font:700 17px/1 var(--hx-font,system-ui,sans-serif);
    background:linear-gradient(135deg,#6366f1,#6d28d9);box-shadow:0 12px 26px -10px rgba(99,102,241,.8);transition:transform .15s}
  .aic-conv:hover{transform:translateY(-1px)} .aic-conv:focus-visible{outline:3px solid #2563eb;outline-offset:3px}
  .aic-conv.on{background:linear-gradient(135deg,#ef4444,#b91c1c);box-shadow:0 12px 26px -10px rgba(185,28,28,.8)}
  .aic-convst{margin:0;min-height:2.6em;max-width:300px;font-size:14px;color:#475569}
  .aic-lvl{display:flex;gap:5px;align-items:center;height:26px;opacity:0;transition:opacity .2s}
  .aic-lvl i{display:block;width:6px;height:6px;border-radius:3px;background:#ef4444;transition:height .08s}
  .aic-stage.listening .aic-lvl{opacity:1}
  .aic-panel.aic-page{position:relative;inset:auto;z-index:1;width:100%!important;max-width:100%;height:calc(100dvh - 150px)!important;min-height:540px;border-radius:24px!important;font-size:17px}
  @media (max-width:820px){.aic-panel.aic-page{height:calc(100dvh - 190px)!important;min-height:480px;font-size:16px}.aic-panel.max .aic-stage small{display:none}.aic-panel.max .aic-log,.aic-panel.max .aic-form{padding-left:12px;padding-right:12px}}
  /* Акси воқеӣ (агар app/static/img/teacher.* бошад) */
  .aic-ava.photo{position:relative;background:#e7e5e4}
  .aic-ava.photo img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 25%}
  .aic-ava .aic-wave{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);display:none;gap:4px;align-items:center;height:30px;padding:0 12px;border-radius:999px;background:rgba(0,0,0,.5);backdrop-filter:blur(4px)}
  .aic-ava .aic-wave i{display:block;width:4px;border-radius:2px;background:#a78bfa;height:30%;max-height:18px;animation:aicWave .5s ease-in-out infinite alternate}
  .aic-ava .aic-wave i:nth-child(2){animation-delay:.12s}.aic-ava .aic-wave i:nth-child(3){animation-delay:.24s}.aic-ava .aic-wave i:nth-child(4){animation-delay:.08s}
  .aic-ava.photo.talking .aic-wave{display:flex}
  .aic-ava .aic-headp{position:absolute;inset:0;transform-origin:50% 90%}
  .aic-ava .aic-headp>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 25%}
  .aic-ava .aic-hole{position:absolute;border-radius:50%;background:#1a0d08;filter:blur(1.4px);opacity:0}
  .aic-ava .aic-jaw{position:absolute;inset:0;pointer-events:none;will-change:transform}
  .aic-ava .aic-jaw img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 25%}
  .aic-ava.has-jaw.talking .aic-jaw{animation:aicJaw .95s linear infinite}
  .aic-ava.has-jaw.talking .aic-hole{animation:aicShade .95s linear infinite}
  .aic-ava.photo.talking .aic-headp{animation:aicNod 2.6s ease-in-out infinite}
  /* ҳиҷоҳо: кушодашавии гуногун, на як хел */
  @keyframes aicJaw{0%,100%{transform:translateY(0)}9%{transform:translateY(calc(var(--open)*.7))}18%{transform:translateY(calc(var(--open)*.15))}30%{transform:translateY(var(--open))}40%{transform:translateY(calc(var(--open)*.3))}52%{transform:translateY(calc(var(--open)*.55))}60%{transform:translateY(0)}72%{transform:translateY(calc(var(--open)*.85))}82%{transform:translateY(calc(var(--open)*.2))}91%{transform:translateY(calc(var(--open)*.45))}}
  @keyframes aicShade{0%,60%,100%{opacity:0}9%{opacity:.25}30%{opacity:.4}52%{opacity:.2}72%{opacity:.35}91%{opacity:.15}}
  @keyframes aicNod{0%,100%{transform:none}30%{transform:translateY(-.4%) rotate(-.6deg)}65%{transform:translateY(.2%) rotate(.5deg)}}
  .aic-ava.sm .aic-wave{display:none!important}
  @keyframes aicWave{from{height:5px}to{height:18px}}
  .aic-panel.aic-page .aic-head{padding:16px 20px}
  .aic-panel.max{display:none}
  .aic-panel.open.max{display:grid;grid-template-columns:minmax(240px,32%) 1fr;grid-template-rows:auto 1fr auto}
  .aic-panel.max .aic-head{grid-column:1/-1}
  .aic-panel.max .aic-head .aic-ava.sm{display:none}
  .aic-panel.max .aic-stage{display:flex;grid-row:2/4;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;
    background:radial-gradient(120% 80% at 50% 20%,#f5f3ff,#e0e7ff);border-right:1px solid var(--hx-line,#e4e4e7);color:#0f172a}
  .aic-panel.max .aic-stage b{font-size:22px;margin-top:10px} .aic-panel.max .aic-stage small{opacity:.7;font-size:15px}
  .aic-panel.max .aic-log{padding:24px 32px} .aic-panel.max .aic-form{padding:14px 32px}
  @media (max-width:820px){.aic-panel.max .aic-stage{flex-wrap:wrap;justify-content:center}.aic-conv{min-height:48px;padding:0 20px;font-size:15px}.aic-convst{width:100%;max-width:none;min-height:0}.aic-panel.open.max{grid-template-columns:1fr;grid-template-rows:auto auto 1fr auto}.aic-panel.max .aic-stage{grid-row:auto;flex-direction:row;padding:12px;border-right:0;border-bottom:1px solid var(--hx-line,#e4e4e7)}.aic-ava.lg{width:96px}.aic-panel.max .aic-stage b{margin:0}}
  @media (max-width:520px){.aic-panel.aic-top{top:0;height:100dvh}}
  @media (max-width:520px){.aic-panel{right:0;bottom:0;width:100vw;height:100dvh;border-radius:0}.aic-fab{width:58px;height:58px}}
  @media (prefers-reduced-motion:reduce){.aic-conv{transition:none}.aic-fab{transition:none}.aic-mic.rec,.aic-ava .aic-eyes,.aic-ava .aic-wave i{animation:none}.aic-ava.has-jaw.talking .aic-jaw,.aic-ava.has-jaw.talking .aic-hole{animation-duration:1.6s}.aic-ava.photo.talking .aic-headp{animation:none}.aic-ava.talking .aic-mouth{animation-duration:.6s}}
  @media print{.aic-fab,.aic-panel{display:none!important}}`;
  document.head.append(Object.assign(document.createElement("style"), { textContent: css }));

  const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  // ═════ Расми муаллима (SVG): лабҳо ҳангоми гап задан ҳаракат мекунанд, чашмҳо гоҳ-гоҳ мепӯшанд ═════
  const AVATAR = `<svg viewBox="0 0 120 120" aria-hidden="true">
    <defs><clipPath id="aicClip"><circle cx="60" cy="60" r="60"/></clipPath>
      <linearGradient id="aicBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef2ff"/><stop offset="1" stop-color="#c7d2fe"/></linearGradient></defs>
    <g clip-path="url(#aicClip)">
      <rect width="120" height="120" fill="url(#aicBg)"/>
      <path d="M22 120c2-22 18-33 38-33s36 11 38 33z" fill="#2563eb"/>
      <path d="M48 88l12 14 12-14-5-2-7 8-7-8z" fill="#fff"/>
      <rect x="53" y="74" width="14" height="16" rx="6" fill="#e8b48f"/>
      <circle cx="60" cy="22" r="11" fill="#3b2a20"/>
      <path d="M31 58c0-22 12-34 29-34s29 12 29 34c0 10-2 20-5 26-3-12-5-20-5-26H41c0 6-2 14-5 26-3-6-5-16-5-26z" fill="#3b2a20"/>
      <ellipse cx="60" cy="56" rx="22" ry="25" fill="#f2c4a0"/>
      <ellipse cx="38" cy="58" rx="3.5" ry="5" fill="#e8b48f"/><ellipse cx="82" cy="58" rx="3.5" ry="5" fill="#e8b48f"/>
      <path d="M38 48c4-14 13-20 22-20s19 6 22 20c-6-6-14-9-22-9s-16 3-22 9z" fill="#3b2a20"/>
      <path d="M45 46q5-3 10 0M65 46q5-3 10 0" stroke="#3b2a20" stroke-width="2" fill="none" stroke-linecap="round"/>
      <g class="aic-eyes"><ellipse cx="50" cy="55" rx="2.6" ry="3.2" fill="#1f2937"/><ellipse cx="70" cy="55" rx="2.6" ry="3.2" fill="#1f2937"/></g>
      <g fill="none" stroke="#7c2d12" stroke-width="1.8"><rect x="42.5" y="49" width="15" height="12" rx="5"/><rect x="62.5" y="49" width="15" height="12" rx="5"/><path d="M57.5 54h5"/></g>
      <ellipse cx="45" cy="66" rx="4" ry="2.4" fill="#f59e9e" opacity=".55"/><ellipse cx="75" cy="66" rx="4" ry="2.4" fill="#f59e9e" opacity=".55"/>
      <path d="M60 58v6" stroke="#d99a77" stroke-width="1.8" stroke-linecap="round"/>
      <path class="aic-smile" d="M52 70q8 6 16 0" stroke="#9f1239" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse class="aic-mouth" cx="60" cy="71" rx="5.5" ry="3.6" fill="#7f1d1d"/>
    </g></svg>`;
  const mkAva = (cls) => { const a = mk("span", "aic-ava " + cls); a.innerHTML = AVATAR; return a; };
  const avatars = [];
  const setTalking = (on) => avatars.forEach((a) => a.classList.toggle("talking", on));
  // Агар сервер акси муаллимро дошта бошад — ба ҷои расми кашидашуда акси воқеӣ
  // mouth: { mouth: {x,y,w,h}, chin: {x,y,rx,ry}, open } — бо фоиз.
  // Манаҳ (бо канорҳои нарм) номунтазам поён-боло меравад, сар каме меҷунбад, сояи даҳон хира пайдо мешавад.
  function usePhoto(url, mouth) {
    for (const a of avatars) {
      const img = new Image(); img.src = url; img.alt = ""; img.decoding = "async";
      const wave = mk("span", "aic-wave"); for (let i = 0; i < 4; i++) wave.append(document.createElement("i"));
      const headWrap = mk("span", "aic-headp");
      headWrap.append(img);
      if (mouth) {
        const { mouth: m, chin: c } = mouth;
        const shade = mk("span", "aic-hole");
        shade.style.cssText = `left:${m.x - m.w / 2}%;top:${m.y - m.h / 2}%;width:${m.w}%;height:${m.h}%`;
        const jaw = mk("span", "aic-jaw");
        const mask = `radial-gradient(ellipse ${c.rx}% ${c.ry}% at ${c.x}% ${c.y}%, #000 45%, rgba(0,0,0,.6) 70%, transparent 100%)`;
        jaw.style.webkitMaskImage = jaw.style.maskImage = mask;
        jaw.style.setProperty("--open", mouth.open + "%");
        const jimg = new Image(); jimg.src = url; jimg.alt = "";
        jaw.append(jimg);
        headWrap.append(shade, jaw);
      }
      img.onload = () => { a.replaceChildren(headWrap, wave); a.classList.add("photo"); if (mouth) a.classList.add("has-jaw"); };
    }
  }

  const fab = mk("button", "aic-fab");
  fab.type = "button";
  fab.innerHTML = '<b aria-hidden="true">AI</b><svg class="aic-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10.5 14.2 12.7 12 19l-2.2-6.3L3.5 10.5 9.8 8.3z" fill="currentColor"/></svg><span class="aic-sr"></span>';

  const panel = mk("section", "aic-panel");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  const head = mk("div", "aic-head");
  const ttl = mk("div"); const tb = mk("b"); const ts = mk("small"); ttl.append(tb, ts);
  const btnVoice = mk("button", "aic-ib", "🔊"); btnVoice.type = "button";
  const btnMax = mk("button", "aic-ib"); btnMax.type = "button";
  const ICON_MAX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>';
  const ICON_MIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg>';
  btnMax.innerHTML = ICON_MAX;
  const btnClear = mk("button", "aic-ib", "🗑"); btnClear.type = "button";
  const btnClose = mk("button", "aic-ib", "✕"); btnClose.type = "button";
  const avaSmall = mkAva("sm"); avatars.push(avaSmall);
  head.append(avaSmall, ttl, mk("div", "sp"), btnVoice, btnMax, btnClear, btnClose);
  // Саҳнаи калон (танҳо дар экрани пурра): муаллима дар назди тахта
  const stage = mk("div", "aic-stage");
  const avaBig = mkAva("lg"); avatars.push(avaBig);
  const stName = mk("b"); const stSub = mk("small");
  const convBtn = mk("button", "aic-conv"); convBtn.type = "button";
  const convSt = mk("p", "aic-convst"); convSt.setAttribute("aria-live", "polite");
  const convLvl = mk("span", "aic-lvl"); for (let i = 0; i < 5; i++) convLvl.append(document.createElement("i"));
  stage.append(avaBig, stName, stSub, convLvl, convBtn, convSt);
  const log = mk("div", "aic-log"); log.setAttribute("aria-live", "polite");
  const form = mk("form", "aic-form");
  const ta = mk("textarea"); ta.rows = 1;
  const send = mk("button", "aic-send", "➤"); send.type = "submit";
  const mic = mk("button", "aic-mic", "🎤"); mic.type = "button"; mic.hidden = true;
  form.append(mic, ta, send);
  panel.append(head, stage, log, form);
  // Се ҳолат:
  //  1) саҳифаи /ai (#aiPage) — чат дар худи саҳифа, ҳамеша кушода, бо расми калони муаллима;
  //  2) сарлавҳа пайванди «AI» дорад (a#aiBtn → /ai) — дар ин саҳифа чат лозим нест;
  //  3) дигар саҳифаҳо (масалан, лабораторияи 3D) — тугмаи шинокунанда ва панел.
  const pageHost = document.getElementById("aiPage");
  const headLink = document.querySelector("a#aiBtn");
  if (pageHost || headLink) return; // саҳифаи /ai — aipage.js; дигар саҳифаҳо — пайванди «AI» дар сарлавҳа
  const headBtn = pageHost ? null : document.getElementById("aiBtn");
  const trigger = headBtn || fab;
  if (pageHost) { panel.classList.add("aic-page", "max"); pageHost.append(panel); btnMax.hidden = btnClose.hidden = true; }
  else if (headBtn) { panel.classList.add("aic-top"); document.body.append(panel); }
  else document.body.append(fab, panel);
  trigger.setAttribute("aria-expanded", "false");

  let history = [];
  try { history = JSON.parse(sessionStorage.getItem(HIST_KEY) || "[]"); } catch { history = []; }
  const save = () => { try { sessionStorage.setItem(HIST_KEY, JSON.stringify(history.slice(-30))); } catch { /* */ } };
  let busy = false, enabled = true;

  function labels() {
    const x = T();
    fab.querySelector("span").textContent = x.fab;
    trigger.setAttribute("aria-label", x.fab);
    if (headBtn) headBtn.title = x.fab;
    panel.setAttribute("aria-label", x.title);
    tb.textContent = x.title; ts.textContent = x.sub;
    stName.textContent = x.title; stSub.textContent = x.sub;
    convBtn.textContent = convOn ? x.convStop : x.conv;
    if (!convOn) convSt.textContent = x.cIdle;
    ta.placeholder = x.ph; ta.setAttribute("aria-label", x.ph);
    send.setAttribute("aria-label", x.send); send.title = x.send;
    btnClear.setAttribute("aria-label", x.clear); btnClear.title = x.clear;
    btnClose.setAttribute("aria-label", x.close); btnClose.title = x.close;
    btnVoice.textContent = voiceOn ? "🔊" : "🔇"; btnVoice.classList.toggle("on", voiceOn);
    btnVoice.setAttribute("aria-pressed", String(voiceOn));
    btnVoice.title = voiceOn ? x.vOn : x.vOff; btnVoice.setAttribute("aria-label", btnVoice.title);
    const isMax = panel.classList.contains("max");
    btnMax.innerHTML = isMax ? ICON_MIN : ICON_MAX; btnMax.title = isMax ? x.unmax : x.max; btnMax.setAttribute("aria-label", btnMax.title);
    mic.title = rec ? x.micStop : x.mic; mic.setAttribute("aria-label", mic.title);
  }

  // ═════ Овози муаллим (матн → овоз, дар худи браузер) ═════
  const VOICE_KEY = "mmt-ai-voice";
  const synth = window.speechSynthesis || null;
  const TJ = window.TjVoice || null;
  const talking = () => !!((synth && (synth.speaking || synth.pending)) || TJ?.speaking);
  let voiceOn = (() => { try { return localStorage.getItem(VOICE_KEY) !== "0"; } catch { return true; } })() && !!synth;
  let speakingEl = null;
  if (!synth) btnVoice.hidden = true;
  synth?.getVoices(); // Chrome овозҳоро баъдтар бор мекунад
  function pickVoice(l) {
    const vs = synth.getVoices();
    const ru = vs.filter((v) => /^ru/i.test(v.lang));
    // Муаллим мард аст: аввал овозҳои мардона (Yuri, Dmitry, Pavel …), баъд овозҳои баландсифат
    const male = /yuri|dmitr|pavel|maxim|ivan|artem|aleksandr|alexander|sergei|\bmale\b|мужск/i;
    const best = (list) => list.find((v) => male.test(v.name) && /premium|enhanced|natural|neural/i.test(v.name))
      || list.find((v) => male.test(v.name))
      || list.find((v) => /google|natural|premium|enhanced/i.test(v.name)) || list[0];
    if (l === "tj") { const tg = vs.filter((v) => /^tg/i.test(v.lang)); if (tg.length) return best(tg); }
    return best(ru) || null;
  }
  // Матнро барои хондан тоза мекунем: Markdown/LaTeX ва аломатҳо → калимаҳо
  function speakable(text, l, ruVoiceForTj) {
    const W = l === "ru"
      ? { eq: " равно ", sq: " в квадрате", cu: " в кубе", root: "корень из ", appr: " приблизительно ", times: " умножить на " }
      : { eq: " баробар ба ", sq: " дар квадрат", cu: " дар куб", root: "решаи ", appr: " тақрибан ", times: " зарб ба " };
    let s = text
      .replace(/\\\[|\\\]|\\\(|\\\)|\$\$/g, " ").replace(/\\(text|mathrm)\{([^}]*)\}/g, "$2")
      .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1 / $2").replace(/\\sqrt\{([^}]*)\}/g, W.root + "$1")
      .replace(/\\(times|cdot)/g, W.times).replace(/\\[a-zA-Z]+/g, " ")
      .replace(/\*\*|__|`|^#{1,6}\s*/gm, "").replace(/^\s*[•\-*]\s+/gm, "").replace(/^\s*\d+[.)]\s+/gm, "")
      .replace(/[⚠️✅✔❌🎉]/gu, "")
      .replace(/\s*=\s*/g, W.eq).replace(/≈/g, W.appr).replace(/[×·]/g, W.times).replace(/√\(?/g, W.root)
      .replace(/²/g, W.sq).replace(/³/g, W.cu).replace(/→/g, ", ").replace(/[()]/g, " ")
      .replace(/[ \t]+/g, " ").trim();
    // Агар овози тоҷикӣ набошад — бо овози русӣ: ҳарфҳои хоси тоҷикиро наздик менависем
    if (ruVoiceForTj) s = s.replace(/ӣ/g, "и").replace(/Ӣ/g, "И").replace(/ӯ/g, "у").replace(/Ӯ/g, "У").replace(/ҳ/g, "х").replace(/Ҳ/g, "Х")
      .replace(/қ/g, "к").replace(/Қ/g, "К").replace(/ғ/g, "г").replace(/Ғ/g, "Г").replace(/ҷ/g, "дж").replace(/Ҷ/g, "Дж");
    return s;
  }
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
    // Ҷумла ба ҷумла (Chrome утверҷҳои дарозро мебурад)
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
  function playBtn(b, getText) {
    if (!synth) return;
    const pb = mk("button", "aic-play", "▶"); pb.type = "button";
    pb.title = T().play; pb.setAttribute("aria-label", T().play);
    pb.addEventListener("click", () => { const again = speakingEl !== b; hush(); if (again) say(getText(), b); });
    b.append(document.createElement("br"), pb);
  }

  // ═════ Саволи овозӣ (микрофон → Whisper → матн) ═════
  let rec = null, recStream = null, recTimer = 0, voiceInput = false;
  const canRecord = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  function sysMsg(text) { const m = mk("div", "aic-m sys", text); log.append(m); log.scrollTop = log.scrollHeight; }
  async function micToggle() {
    if (rec) { rec.stop(); return; }
    if (busy) return;
    hush();
    try { recStream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { sysMsg(T().micErr); return; }
    const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported?.(t)) || "";
    const chunks = [];
    rec = new MediaRecorder(recStream, mime ? { mimeType: mime } : undefined);
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      clearTimeout(recTimer);
      recStream.getTracks().forEach((t) => t.stop());
      const type = (rec.mimeType || mime || "audio/webm").split(";")[0];
      rec = null; mic.classList.remove("rec"); ta.placeholder = T().ph; labels();
      const blob = new Blob(chunks, { type });
      if (blob.size < 2000) return;
      mic.disabled = true; ta.placeholder = T().recog;
      try {
        const r = await fetch("/api/ai/voice?lang=" + (lang() === "ru" ? "ru" : "tj"), { method: "POST", headers: { "Content-Type": type }, body: blob });
        const d = await r.json().catch(() => ({}));
        if (r.ok && d.text) ask(d.text); else sysMsg(d.detail || T().sttErr);
      } catch { sysMsg(T().sttErr); }
      mic.disabled = false; ta.placeholder = T().ph;
    };
    rec.start();
    mic.classList.add("rec"); ta.placeholder = T().listen; labels();
    recTimer = setTimeout(() => rec?.stop(), 45000); // ҳадди аксар 45 сония
  }
  mic.addEventListener("click", micToggle);

  // ═════ Гуфтугӯи овозӣ: гӯш → матн → ҷавоб → овоз → боз гӯш (бе пахши тугма) ═════
  let convOn = false, cStream = null, cRec = null, cCtx = null, cLoop = 0, convGen = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const convStatus = (k) => { convSt.textContent = T()[k]; stage.classList.toggle("listening", k === "cListen"); };
  async function waitSpeechEnd(gen) {
    await sleep(250);
    while (convOn && gen === convGen && talking()) await sleep(150);
  }
  // Як ибора сабт мекунад: вақте ки хонанда хомӯш шуд (≈1.3 с), худаш қатъ мешавад
  function listenPhrase(gen) {
    return new Promise((resolve) => {
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported?.(t)) || "";
      const chunks = [];
      cRec = new MediaRecorder(cStream, mime ? { mimeType: mime } : undefined);
      const src = cCtx.createMediaStreamSource(cStream), an = cCtx.createAnalyser();
      an.fftSize = 1024; src.connect(an);
      const buf = new Float32Array(an.fftSize), bars = [...convLvl.children];
      let heard = false, lastLoud = 0, noise = 0.004, t0 = performance.now();
      const tick = () => {
        if (!cRec || cRec.state !== "recording") return;
        an.getFloatTimeDomainData(buf);
        let sum = 0; for (const v of buf) sum += v * v;
        const rms = Math.sqrt(sum / buf.length), now = performance.now();
        if (!heard && now - t0 < 600) noise = Math.max(noise, rms * 1.3); // садои замина
        const loud = rms > Math.max(0.012, noise * 2.2);
        if (loud) { lastLoud = now; if (!heard && now - t0 > 250) { heard = true; } }
        bars.forEach((b, i) => { b.style.height = Math.min(26, 6 + rms * 900 * (0.6 + ((i * 37) % 5) / 5)) + "px"; });
        if (heard && now - lastLoud > 1300) cRec.stop();               // хомӯшӣ пас аз гап → тамом
        else if (!heard && now - t0 > 9000) cRec.stop();               // 9 с ҳеҷ чиз — қатъ
        else if (now - t0 > 40000) cRec.stop();                         // ҳадди аксар 40 с
        else cLoop = requestAnimationFrame(tick);
      };
      cRec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      cRec.onstop = () => {
        cancelAnimationFrame(cLoop); src.disconnect();
        bars.forEach((b) => (b.style.height = "6px"));
        const type = (cRec.mimeType || mime || "audio/webm").split(";")[0];
        cRec = null;
        resolve(gen === convGen && heard ? new Blob(chunks, { type }) : null);
      };
      cRec.start(250);
      cLoop = requestAnimationFrame(tick);
    });
  }
  async function convRun() {
    const gen = ++convGen;
    while (convOn && gen === convGen) {
      convStatus("cListen");
      const blob = await listenPhrase(gen);
      if (!convOn || gen !== convGen) return;
      if (!blob || blob.size < 2000) { convStatus("cQuiet"); convStop(true); return; }
      convStatus("cHeard");
      let text = "";
      try {
        const r = await fetch("/api/ai/voice?lang=" + (lang() === "ru" ? "ru" : "tj"), { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
        const d = await r.json().catch(() => ({}));
        text = r.ok ? (d.text || "").trim() : "";
        if (!r.ok) { sysMsg(d.detail || T().sttErr); }
      } catch { sysMsg(T().sttErr); }
      if (!convOn || gen !== convGen) return;
      if (!text) continue;                     // нафаҳмид — боз гӯш мекунем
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
    convOn = true; mic.disabled = true;
    if (!voiceOn) { voiceOn = true; }   // дар гуфтугӯ муаллим ҳатман бо овоз ҷавоб медиҳад
    convBtn.classList.add("on"); labels();
    convRun();
  }
  function convStop(keepStatus) {
    convOn = false; convGen++;
    if (cRec && cRec.state === "recording") cRec.stop();
    hush();
    cStream?.getTracks().forEach((t) => t.stop()); cStream = null;
    mic.disabled = false; convBtn.classList.remove("on"); stage.classList.remove("listening");
    labels();
    if (keepStatus === true) convStatus("cQuiet");
  }
  convBtn.addEventListener("click", () => {
    if (!convOn) { convStart(); return; }
    // Агар муаллим гап мезанад — бурида, фавран гӯш мекунем; вагарна гуфтугӯ қатъ мешавад
    if (talking()) { hush(); convGen++; convRun(); }
    else convStop();
  });

  // LaTeX/Markdown-и боқимондаро ба матни хоно табдил медиҳем (бехатар: аввал escape)
  function fmt(text) {
    let s = text
      .replace(/\\\[|\\\]|\\\(|\\\)|\$\$/g, "")
      .replace(/\\text\{([^}]*)\}/g, "$1").replace(/\\mathrm\{([^}]*)\}/g, "$1")
      .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)")
      .replace(/\\sqrt\{([^}]*)\}/g, "√($1)")
      .replace(/\\times/g, "×").replace(/\\cdot/g, "·").replace(/\\approx/g, "≈").replace(/\\Delta/g, "Δ")
      .replace(/\\rho/g, "ρ").replace(/\\lambda/g, "λ").replace(/\\nu/g, "ν").replace(/\\pi/g, "π")
      .replace(/\\(quad|,|;|!| )/g, " ").replace(/\\to|\\rightarrow/g, "→")
      .replace(/\^\{?2\}?/g, "²").replace(/\^\{?3\}?/g, "³")
      .replace(/^#{1,6}\s*/gm, "");
    s = s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
    return s.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  }
  function show(b, text) { if (b.classList.contains("u")) b.textContent = text; else b.innerHTML = fmt(text); }

  function bubble(role, text) {
    const b = mk("div", "aic-m " + (role === "user" ? "u" : "a"));
    show(b, text);
    if (role !== "user" && text) playBtn(b, () => text);
    log.append(b); log.scrollTop = log.scrollHeight;
    return b;
  }

  function render() {
    log.replaceChildren();
    const x = T();
    const hello = mk("div", "aic-m a", x.hello); playBtn(hello, () => x.hello);
    log.append(hello);
    if (!enabled) log.append(mk("div", "aic-m sys", x.off));
    for (const m of history) bubble(m.role, m.content);
    if (!history.length) {
      const s = mk("div", "aic-sug");
      for (const q of x.sug[subject()]) {
        const b = mk("button", null, q); b.type = "button";
        b.addEventListener("click", () => ask(q));
        s.append(b);
      }
      log.append(s);
    }
    log.scrollTop = log.scrollHeight;
  }

  function context() {
    const h = document.querySelector("h1, .day-title, .lec-title");
    const parts = [document.title, h && h.textContent.trim()].filter(Boolean);
    return parts.join(" — ").slice(0, 280) || null;
  }

  async function ask(q) {
    q = (q || "").trim();
    if (!q || busy) return;
    busy = true; send.disabled = true;
    log.querySelector(".aic-sug")?.remove();
    history.push({ role: "user", content: q }); save();
    bubble("user", q);
    hush();
    const b = mk("div", "aic-m a wait", T().think); log.append(b); log.scrollTop = log.scrollHeight;
    let out = "", spoken = 0;
    // Ҳангоми омадани ҷавоб ҷумлаҳои тайёрро бо овоз мехонем
    const speakReady = (final) => {
      if (!voiceOn) return;
      const rest = out.slice(spoken);
      let cut = final ? rest.length : -1;
      if (!final) { const m = [...rest.matchAll(/[.!?…:\n](?=\s)/g)].pop(); if (m) cut = m.index + 1; }
      if (cut > 0) { say(rest.slice(0, cut), b); spoken += cut; }
    };
    try {
      const r = await fetch("/api/ai/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-16), subject: subject(), lang: lang(), context: context() }),
      });
      if (!r.ok || !r.body) throw new Error(String(r.status));
      const rd = r.body.getReader(), dec = new TextDecoder();
      for (;;) {
        const { value, done } = await rd.read();
        if (done) break;
        out += dec.decode(value, { stream: true });
        b.classList.remove("wait"); show(b, out); speakReady(false);
        log.scrollTop = log.scrollHeight;
      }
      out += dec.decode();
    } catch { /* поён */ }
    if (!out.trim()) { b.classList.remove("wait"); b.textContent = T().err; history.pop(); }
    else { show(b, out); speakReady(true); const full = out; playBtn(b, () => full); history.push({ role: "assistant", content: out }); }
    save();
    busy = false; send.disabled = false; ta.focus({ preventScroll: true });
  }

  // Панел дар зери сарлавҳа (баландии сарлавҳа дар экранҳои гуногун фарқ мекунад)
  const place = () => {
    if (!headBtn || innerWidth <= 520) { panel.style.top = panel.style.height = ""; return; }
    const hb = headBtn.closest("header")?.getBoundingClientRect();
    const top = Math.max(12, Math.round((hb ? hb.bottom : 84) + 10));
    panel.style.top = top + "px"; panel.style.height = `min(640px, calc(100dvh - ${top + 20}px))`;
  };
  addEventListener("resize", () => { if (panel.classList.contains("open")) place(); });
  const open = () => { labels(); render(); place(); panel.classList.add("open"); fab.classList.add("hide"); trigger.setAttribute("aria-expanded", "true"); setTimeout(() => ta.focus({ preventScroll: true }), 30); };
  const close = () => { if (convOn) convStop(); hush(); rec?.stop(); panel.classList.remove("open", "max"); fab.classList.remove("hide"); trigger.setAttribute("aria-expanded", "false"); trigger.focus(); };
  btnMax.addEventListener("click", () => { location.href = "/ai"; }); // чати хурд → саҳифаи пурраи муаллими AI
  btnVoice.addEventListener("click", () => {
    voiceOn = !voiceOn; try { localStorage.setItem(VOICE_KEY, voiceOn ? "1" : "0"); } catch { /* */ }
    if (!voiceOn) hush();
    labels();
  });
  trigger.addEventListener("click", () => (panel.classList.contains("open") ? close() : open()));
  btnClose.addEventListener("click", close);
  btnClear.addEventListener("click", () => { hush(); history = []; save(); render(); });
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pageHost) { e.stopPropagation(); close(); } });
  // Тугмаҳои клавиатура (PageUp/Space ва ғ.)-и слайдҳо ҳангоми навиштан кор накунанд
  panel.addEventListener("keydown", (e) => e.stopPropagation());
  form.addEventListener("submit", (e) => { e.preventDefault(); const q = ta.value; ta.value = ""; ta.style.height = ""; ask(q); });
  ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  ta.addEventListener("input", () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 120) + "px"; });
  document.addEventListener("langchange", () => { labels(); if (panel.classList.contains("open")) render(); });

  labels();
  if (pageHost) {
    document.title = T().title + " · IlmuAmal.tj";
    render(); panel.classList.add("open");
    document.addEventListener("subjectchange", () => { if (!history.length) render(); });
    setTimeout(() => ta.focus({ preventScroll: true }), 50);
  }
  fetch("/api/ai/status").then((r) => r.json()).then((d) => {
    enabled = !!d.enabled; voiceInput = !!d.voice;
    if (d.avatar) usePhoto(d.avatar, d.mouth || null);
    mic.hidden = !(voiceInput && canRecord);
    convBtn.hidden = !(voiceInput && canRecord && synth);
  }).catch(() => {});
})();
