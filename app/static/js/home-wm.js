// Саҳифаи асосӣ (тарҳи «коғазӣ»): масъалаи намунавӣ, фанҳо, модулҳо, омори пешрафт.
// Ҳама рақамҳо воқеӣ: пешрафт аз localStorage, шумораи саволҳо аз API. Коди 3D дар hero3d.js / phys3d.js.
"use strict";

Object.assign(I18N.tj, {
  noteT: "Нав: муаллими AI акнун бо овоз гап мезанад — саволро гӯед ва ҷавобро шунавед.", noteA: "Санҷидан",
  hBoard: "Барои муаллимон: лабораторияи 3D ва слайдҳо дар тахтаи синф дар режими экрани пурра кор мекунанд.", hBoardA: "Лабораторияро кушодан",
  prFile: { phys: "масъала_оптика", chem: "масъала_мол" }, prTries: "Кӯшишҳо: {n}",
  pl2tag: "Зинда · ламс кунед", pl3btn: "балл", pl3k: "Тест", pl3t: "Тест бо шарҳи ҳар ҷавоб", pl3p: "Ҳар қисм 20 савол дорад. Ҷавоб фавран санҷида мешавад ва хато шарҳ дода мешавад.",
  pl4k: "Пешрафт", pl4t: "Пешрафт дар ҳар модул", pl4p: "Лексияҳо, тестҳо ва холи миёна — ҳама дар як ҷо, бе бақайдгирӣ.",
  pl5k: "Муаллими AI", pl5t: "Савол диҳед — шарҳ гиред", pl5p: "AI қадам ба қадам шарҳ медиҳад ва бо овоз ҷавоб медиҳад. Танҳо физика ва химия.",
  pl5q: { phys: "Чаро ҷисмҳо якхела меафтанд?", chem: "Чаро метан тетраэдр аст?" },
  appK: "Барнома", appH: "IlmuAmal дар телефон ва компютер", appP: "Ройгон. Ҳамин сайт, вале ҳамчун барнома: бо як пахш кушода мешавад.",
  appAndroid: "Скачат барои Android", 
  appHintA: "Android: файлро кушоед ва «Насб»-ро пахш кунед. Агар телефон пурсад, ба насб аз ин манбаъ иҷозат диҳед.",
  appMac: "Скачат барои macOS", appHintM: "macOS: файлро кушоед ва IlmuAmal-ро ба Applications кашед. Бори аввал Mac онро манъ мекунад: «Танзимоти система» → «Махфият ва амният» → «Ба ҳар ҳол кушодан». Интернет лозим аст.",
  appIphone: "Скачат барои iPhone", appI1: "Ҳамин сайтро дар iPhone бо Safari кушоед, «Скачат барои iPhone»-ро пахш кунед ва иҷозат диҳед («Разрешить»).", appI2: "«Танзимот» («Настройки») → «Профиль загружен» → «Установить». «Не проверен» навишта мешавад: ин муқаррарӣ аст, профил танҳо нишонаро илова мекунад.", appI3: "Тайёр: нишонаи IlmuAmal дар экрани телефон аст. Роҳи дигар бе профил: «Поделиться» → «На экран „Домой“».",
  ctaEm: "Баъд ММТ осон мешавад.", ctaLab: "Дидани 3D-лаборатория",
  hsChem: "ММТ-2026 · химия", hsPhys: "ММТ-2026 · физика",
  htChem: "Реаксияро бин. Масъаларо ҳал кун. Ба ММТ тайёр шав.",
  htPhys: "Қонунро бин. Масъаларо ҳал кун. Ба ММТ тайёр шав.",
  hcChem: "Курси химияро дидан", hcPhys: "Курси физикаро дидан", hQuick: "Аз модули дилхоҳ оғоз кунед:",
  qShort: { phys: ["Механика", "Термодинамика", "Электродинамика", "Оптика", "Атом ва ядро"], chem: ["Мафҳумҳо", "Сохти атом", "Маҳлулҳо", "Элементҳо", "Органикӣ"] },
  prK: "Масъалаи намунавӣ", prPick: "Ҷавобро интихоб кунед", prOk: "Дуруст!", prNo: "Не, дубора кӯшиш кунед",
  prQphys: "Басомади мавҷ 5·10¹⁴ Гс аст. Дарозии мавҷи он дар вакуум чанд аст?", prTagPhys: "Оптика",
  prExpPhys: "λ = c/ν = 3·10⁸ / 5·10¹⁴ = 6·10⁻⁷ м = 600 нм",
  prQchem: "Массаи молярии кислотаи сулфат H₂SO₄ чанд аст?", prTagChem: "Мафҳумҳо",
  prExpChem: "M(H₂SO₄) = 2·1 + 32 + 4·16 = 98 г/мол",
  wmHs1: "қисм бо лексия ва тест", wmHs2: "саволи тестӣ бо шарҳ", wmHs3: "модули таълимӣ", wmHs4: "муаллими AI",
  wmSubjK: "Фанҳо", wmSubjH: "Химия ва физика — барои гурӯҳҳои ихтисосҳои табиатшиносӣ ва тиббии ММТ",
  wmPhys: "Физикаи ММТ", wmPhysS: "Механика, электродинамика, оптика", wmChem: "Химияи ММТ", wmChemS: "Химияи ғайриорганикӣ ва органикӣ",
  wmCur: "Фанни ҷорӣ", wmPick: "Интихоб кунед", wmReady: "Сатҳи тайёрӣ", wmTests: "Тестҳои ҳалшуда", wmLects: "Лексияҳои хондашуда",
  wmCont: "Давоми омӯзиши {s}", wmContPhys: "физика", wmContChem: "химия",
  wmModK: "Модулҳо", wmModH: "Идомаи дарс аз ҷойе, ки қатъ шуда буд", wmModAll: "Ҳамаи модулҳо →",
  wmModN: "Модули {n} · {k} қисм", wmGoOn: "Идома додан", wmStart: "Оғоз кардан", wmReview: "Такрор кардан",
  wmCat: { phys: ["Ҳаракат", "Гармӣ", "Майдон", "Нур", "Квант"], chem: ["Мол", "Атом", "Маҳлул", "Элемент", "Органика"] },
  wmC1D: "Мол, массаи молярӣ, қонунҳои газҳо ва ҳисобҳо", wmC2D: "Қабатҳои электронӣ, ҷадвали даврӣ, пайвасти кимиёвӣ",
  wmC3D: "Ғилзат, электролитҳо, pH ва гидролиз", wmC4D: "Металлҳо ва ғайриметаллҳо, пайвастагиҳои онҳо",
  wmC5D: "Карбогидрогенҳо, спиртҳо, кислотаҳо, сафедаҳо",
  wmStatK: "Пешрафт", wmStatH: "Омори пешрафти шумо", wmStatP: "Дар ҳамин браузер нигоҳ дошта мешавад. Ҳисоб аз рӯи натиҷаҳои тестҳои шумо.",
  wmAvg: "Холи миёнаи тестҳо", wmAvgNo: "Ҳанӯз тест нест", wmAvgOk: "↑ Натиҷаи хуб", wmAvgLow: "Такрор кунед — беҳтар мешавад",
  wmLect: "Лексияҳои гузашта", wmLeft: "{n} лексия боқӣ монд", wmTest: "Тестҳои ҳалшуда", wmAcc: "Ҷавобҳои дуруст: {n}",
  wmNext: "Қисми навбатӣ", wmNextGo: "Оғоз кардан →", wmAllDone: "Ҳама қисмҳо анҷом ёфтанд 🎉",
  plK: "Платформа", plHchem: "Дарс, тест, 3D ва AI — ҳамааш дар як ҷо", plHphys: "Дарс, тест, 3D ва AI — ҳамааш дар як ҷо",
  pl1k: "Дарсҳо", pl1t: "Лексия бо забони тоҷикӣ", pl1p: "Ҳар қисм — слайдҳо, мисолҳо ва тест бо шарҳ. Аз асос то сатҳи ММТ.",
  pl2k: "Лаборатория", pl2t: "Моделҳои 3D дар тахта",
  pl2pPhys: "Ламс кунед ва чарх занед. Электр, механика, оптика, гармӣ ва магнетизм — зинда.",
  pl2pChem: "Ламс кунед ва чарх занед. Таҷрибаҳои қадам ба қадам ва 15 реаксия дар лабораторияи озод.",
  ctaK: "IlmuAmal.tj", ctaHchem: "Химияро фаҳмед, на ёд кунед.", ctaHphys: "Физикаро фаҳмед, на ёд кунед.", ctaGo: "Оғози дарс →",
});
Object.assign(I18N.ru, {
  noteT: "Новое: AI-учитель теперь говорит голосом — задайте вопрос и услышьте ответ.", noteA: "Попробовать",
  hBoard: "Для учителей: 3D-лаборатория и слайды работают на классной доске в полноэкранном режиме.", hBoardA: "Открыть лабораторию",
  prFile: { phys: "задача_оптика", chem: "задача_моль" }, prTries: "Попыток: {n}",
  pl2tag: "Вживую · касайтесь", pl3btn: "балл", pl3k: "Тест", pl3t: "Тест с разбором каждого ответа", pl3p: "В каждой части 20 вопросов. Ответ проверяется сразу, ошибка объясняется.",
  pl4k: "Прогресс", pl4t: "Прогресс по каждому модулю", pl4p: "Лекции, тесты и средний балл — всё в одном месте, без регистрации.",
  pl5k: "AI-учитель", pl5t: "Спросите — получите объяснение", pl5p: "AI объясняет по шагам и отвечает голосом. Только физика и химия.",
  pl5q: { phys: "Почему тела падают одинаково?", chem: "Почему метан — тетраэдр?" },
  appK: "Приложение", appH: "IlmuAmal в телефоне и компьютере", appP: "Бесплатно. Тот же сайт, но как приложение: открывается одним нажатием.",
  appAndroid: "Скачать для Android", 
  appHintA: "Android: откройте файл и нажмите «Установить». Если телефон спросит, разрешите установку из этого источника.",
  appMac: "Скачать для macOS", appHintM: "macOS: откройте файл и перетащите IlmuAmal в Applications. В первый раз Mac его заблокирует: «Системные настройки» → «Конфиденциальность и безопасность» → «Всё равно открыть». Нужен интернет.",
  appIphone: "Скачать для iPhone", appI1: "Откройте этот сайт на iPhone в Safari, нажмите «Скачать для iPhone» и затем «Разрешить».", appI2: "«Настройки» → «Профиль загружен» → «Установить». Будет написано «Не проверен»: это нормально, профиль только добавляет значок.", appI3: "Готово: значок IlmuAmal на экране телефона. Можно и без профиля: «Поделиться» → «На экран „Домой“».",
  ctaEm: "Тогда НЦТ будет проще.", ctaLab: "Открыть 3D-лабораторию",
  hsChem: "НЦТ-2026 · химия", hsPhys: "НЦТ-2026 · физика",
  htChem: "Увидь реакцию. Реши задачу. Подготовься к НЦТ.",
  htPhys: "Увидь закон. Реши задачу. Подготовься к НЦТ.",
  hcChem: "Смотреть курс химии", hcPhys: "Смотреть курс физики", hQuick: "Начните с любого модуля:",
  qShort: { phys: ["Механика", "Термодинамика", "Электродинамика", "Оптика", "Атом и ядро"], chem: ["Понятия", "Строение атома", "Растворы", "Элементы", "Органика"] },
  prK: "Пример задачи", prPick: "Выберите ответ", prOk: "Верно!", prNo: "Нет, попробуйте ещё",
  prQphys: "Частота волны 5·10¹⁴ Гц. Какова длина этой волны в вакууме?", prTagPhys: "Оптика",
  prExpPhys: "λ = c/ν = 3·10⁸ / 5·10¹⁴ = 6·10⁻⁷ м = 600 нм",
  prQchem: "Какова молярная масса серной кислоты H₂SO₄?", prTagChem: "Понятия",
  prExpChem: "M(H₂SO₄) = 2·1 + 32 + 4·16 = 98 г/моль",
  wmHs1: "частей с лекцией и тестом", wmHs2: "тестовых вопросов с разбором", wmHs3: "учебных модулей", wmHs4: "AI-учитель",
  wmSubjK: "Предметы", wmSubjH: "Химия и физика — для естественнонаучных и медицинских групп НЦТ",
  wmPhys: "Физика НЦТ", wmPhysS: "Механика, электродинамика, оптика", wmChem: "Химия НЦТ", wmChemS: "Неорганическая и органическая химия",
  wmCur: "Текущий предмет", wmPick: "Выбрать", wmReady: "Уровень подготовки", wmTests: "Решено тестов", wmLects: "Пройдено лекций",
  wmCont: "Продолжить {s}", wmContPhys: "физику", wmContChem: "химию",
  wmModK: "Модули", wmModH: "Продолжайте с того места, где остановились", wmModAll: "Все модули →",
  wmModN: "Модуль {n} · {k} ч.", wmGoOn: "Продолжить", wmStart: "Начать", wmReview: "Повторить",
  wmCat: { phys: ["Движение", "Тепло", "Поле", "Свет", "Квант"], chem: ["Моль", "Атом", "Раствор", "Элемент", "Органика"] },
  wmC1D: "Моль, молярная масса, газовые законы и расчёты", wmC2D: "Электронные оболочки, периодическая система, химическая связь",
  wmC3D: "Концентрация, электролиты, pH и гидролиз", wmC4D: "Металлы и неметаллы, их соединения",
  wmC5D: "Углеводороды, спирты, кислоты, белки",
  wmStatK: "Прогресс", wmStatH: "Ваш прогресс", wmStatP: "Хранится в этом браузере. Считается по результатам ваших тестов.",
  wmAvg: "Средний балл тестов", wmAvgNo: "Тестов пока нет", wmAvgOk: "↑ Хороший результат", wmAvgLow: "Повторите — станет лучше",
  wmLect: "Пройдено лекций", wmLeft: "Осталось лекций: {n}", wmTest: "Решено тестов", wmAcc: "Верных ответов: {n}",
  wmNext: "Следующая часть", wmNextGo: "Начать →", wmAllDone: "Все части пройдены 🎉",
  plK: "Платформа", plHchem: "Урок, тест, 3D и AI — всё в одном месте", plHphys: "Урок, тест, 3D и AI — всё в одном месте",
  pl1k: "Уроки", pl1t: "Лекции на родном языке", pl1p: "В каждой части — слайды, примеры и тест с разбором. От основ до уровня НЦТ.",
  pl2k: "Лаборатория", pl2t: "3D-модели на доске",
  pl2pPhys: "Касайтесь и вращайте. Электричество, механика, оптика, тепло и магнетизм — вживую.",
  pl2pChem: "Касайтесь и вращайте. Пошаговые опыты и 15 реакций в свободной лаборатории.",
  ctaK: "Учись", ctaHchem: "Понимайте химию, а не зубрите.", ctaHphys: "Понимайте физику, а не зубрите.", ctaGo: "Начать урок →",
});

applyStatic();

// Масъалаҳои намунавӣ (ҳисоб дуруст санҷида шудааст)
const H2_PROB = {
  phys: { opts: ["600 нм", "1,7 м", "60 нм"], ok: 0, f: "λ = c / ν ,  c = 3·10⁸ м/с",
    svg: `<svg viewBox="0 0 360 140"><path d="M0 60H360" stroke="currentColor" stroke-opacity=".2"/><path d="M0 60C22.5 10 67.5 10 90 60S157.5 110 180 60 247.5 10 270 60 337.5 110 360 60" fill="none" stroke="#4338ca" stroke-width="3.5"/><path d="M45 124H225" stroke="#c2255c" stroke-width="2"/><path d="M45 118v12M225 118v12" stroke="#c2255c" stroke-width="2"/><text x="245" y="132" text-anchor="start" fill="#c2255c" font-family="Caveat, cursive" font-size="24" font-weight="700">λ = ?</text></svg>` },
  chem: { opts: ["98 г/мол", "49 г/мол", "96 г/мол"], ok: 0, f: "M = 2·Ar(H) + Ar(S) + 4·Ar(O)",
    svg: `<svg viewBox="0 0 360 120" font-family="Geist, Inter, sans-serif" font-weight="800"><g stroke="currentColor" stroke-opacity=".45" stroke-width="3"><path d="M180 60H130M180 60H230M180 60V18M180 60V102"/><path d="M188 18V0M172 102v18" stroke-opacity="0"/><path d="M130 60H90M230 60H270"/></g><circle cx="180" cy="60" r="20" fill="#efd99b"/><text x="180" y="67" text-anchor="middle" font-size="19" fill="#7a5a00">S</text>${[[130,60],[230,60],[180,16],[180,104]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="15" fill="#f2c9c0"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="16" fill="#9b2c1c">O</text>`).join("")}${[[78,60],[282,60]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="12" fill="#dbe4ee"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="14" fill="#1f3b5c">H</text>`).join("")}</svg>` },
};

(() => {
  const root = document.getElementById("wmHome");
  if (!root) return;
  const TOTAL = 48;
  const BIG = { phys: ["F = ma", "pV = νRT", "I = U/R", "λ = v/ν", "E = mc²"], chem: ["n = m/M", "1s²2s²2p⁶", "pH = −lg[H⁺]", "Fe + Cu²⁺", "C₆H₆"] };
  const FORM = {
    chem: ["V = n·Vₘ · N = n·Nₐ", "sp³ · ∠HCH = 109,5°", "ω = m(в)/m(р)", "Fe + CuSO₄ → FeSO₄ + Cu", "CₙH₂ₙ₊₂ · R–COOH"],
    phys: ["F = ma · v = s/t", "pV = νRT · Q = cmΔt", "I = U/R · F = qvB", "λ = v/ν · n = c/v", "E = hν · E = mc²"],
  };
  let qsTotal = {}, picked = { phys: null, chem: null }, tries = { phys: 0, chem: 0 }, day1 = {};

  const cur = () => document.body.dataset.subject === "phys" ? "phys" : "chem";
  const prog = (s) => { try { return JSON.parse(localStorage.getItem("mmt-progress-v1" + (s === "phys" ? "-phys" : ""))) || {}; } catch { return {}; } };
  const base = (s) => (s === "phys" ? "/physics" : "");
  const dayUrl = (s, n) => base(s) + "/day/" + n;
  const courseUrl = (s, m) => base(s) + "/course" + (m ? "#m" + m : "");

  function stats(s) {
    const P = prog(s), st = MOD_STARTS[s];
    let lec = 0, tests = 0, sum = 0, right = 0, next = null;
    for (let n = 1; n <= TOTAL; n++) {
      const p = P[n] || {};
      if (p.lectureDone) lec++;
      if (p.test && p.test.total) { tests++; sum += p.test.score / p.test.total; right += p.test.score; }
      else if (next == null) next = n;
    }
    const mods = st.map((a, i) => {
      const b = (st[i + 1] || TOTAL + 1) - 1;
      let done = 0, first = null;
      for (let n = a; n <= b; n++) { if (P[n] && P[n].test) done++; else if (first == null) first = n; }
      return { m: i + 1, a, b, count: b - a + 1, done, first };
    });
    return { lec, tests, right, next, mods, avg: tests ? Math.round(100 * sum / tests) : null,
             ready: Math.round(100 * (lec + tests) / (2 * TOTAL)) };
  }

  const h = (tag, attrs, ...kids) => el(tag, attrs || {}, ...kids);
  const bar = (pct) => h("div", { class: "h2-bar", role: "progressbar", "aria-valuenow": pct, "aria-valuemin": 0, "aria-valuemax": 100 }, h("i", { style: `width:${pct}%` }));
  const kicker = (k) => h("span", { class: "h2-script" }, k);

  // ── Hero: тугмаҳои модулҳо ва масъалаи намунавӣ ──
  function renderHero(s) {
    const q = document.getElementById("h2Quick");
    if (q) q.replaceChildren(...t("qShort")[s].map((name, i) => h("a", { class: "h2-qchip", href: dayUrl(s, MOD_STARTS[s][i]) }, name)));
    const box = document.getElementById("h2Prob");
    if (!box) return;
    const P = H2_PROB[s], cap = s === "phys" ? "Phys" : "Chem", pick = picked[s];
    const opts = h("div", { class: "h2-opts", role: "group", "aria-label": t("prPick") }, P.opts.map((o, i) => h("button", {
      type: "button", class: "h2-opt" + (pick === i ? (i === P.ok ? " ok" : " no") : ""), "aria-pressed": String(pick === i),
      onclick: () => { picked[s] = i; tries[s]++; renderHero(s); },
    }, o)));
    const solved = pick === P.ok;
    const vis = h("div", { class: "h2-prob-vis", "aria-hidden": "true" });
    vis.innerHTML = P.svg;
    box.replaceChildren(
      h("div", { class: "h2-win" }, h("i"), h("i"), h("i"), h("span", null, t("prFile")[s] + ".txt"), h("span", { class: "h2-tag" }, t("prTries", { n: tries[s] }))),
      h("div", { class: "h2-prob-top" }, h("span", { class: "h2-script sm" }, t("prK")), h("span", { class: "h2-tag soft" }, t("prTag" + cap))),
      h("div", { class: "h2-prob-q" }, h("span", { class: "h2-ava", "aria-hidden": "true" }, "?"), h("p", null, t("prQ" + s))),
      vis, h("code", { class: "h2-prob-f" }, P.f), opts,
      h("div", { class: "h2-prob-foot" + (pick == null ? "" : solved ? " ok" : " no"), "aria-live": "polite" },
        pick == null ? t("prPick") : solved ? `✓ ${t("prOk")}  ${t("prExp" + cap)}` : t("prNo")));
  }

  function subjCard(s) {
    const S = stats(s), isCur = s === cur();
    return h("article", { class: "h2-card h2-subj" + (isCur ? " cur" : "") },
      h("div", { class: "h2-subj-top" },
        h("div", null, h("span", { class: "h2-script sm" }, t(s === "phys" ? "subjPhys" : "subjChem")), h("b", null, t(s === "phys" ? "wmPhys" : "wmChem")), h("small", null, t(s === "phys" ? "wmPhysS" : "wmChemS"))),
        isCur ? h("span", { class: "h2-tag" }, t("wmCur"))
              : h("button", { type: "button", class: "h2-tag pick", onclick: () => document.querySelector(`[data-subject-btn="${s}"]`)?.click() }, t("wmPick"))),
      h("div", null, h("div", { class: "h2-row" }, h("span", null, t("wmReady")), h("b", null, S.ready + "%")), bar(S.ready)),
      h("div", { class: "h2-kv" },
        h("div", null, h("small", null, t("wmTests")), h("b", null, `${S.tests} / ${TOTAL}`)),
        h("div", null, h("small", null, t("wmLects")), h("b", null, `${S.lec} / ${TOTAL}`))),
      h("a", { class: "h2-btn green sm", href: S.next ? dayUrl(s, S.next) : courseUrl(s) }, t("wmCont", { s: t(s === "phys" ? "wmContPhys" : "wmContChem") })));
  }

  const tile = (cls, label, big, small) => h("div", { class: "h2-tile " + cls }, h("small", null, label), big, small);

  function render() {
    const s = cur(), S = stats(s);
    const qTot = qsTotal[s];
    document.querySelectorAll('[data-wm="qs"]').forEach((n) => { if (qTot) n.textContent = qTot >= 100 ? Math.floor(qTot / 10) * 10 + "+" : qTot; });
    for (const [id, href] of [["h2Start", dayUrl(s, 1)], ["h2Cta", dayUrl(s, 1)], ["h2Course", courseUrl(s)], ["plLessons", courseUrl(s)], ["plLab", base(s) + "/lab"], ["h2Lab0", base(s) + "/lab"], ["h2Cta2", base(s) + "/lab"], ["plTests", dayUrl(s, 1)]]) {
      const n = document.getElementById(id); if (n) n.href = href;
    }
    const d1 = document.getElementById("plDay1"); if (d1) d1.textContent = day1[s] ? pick(day1[s], "title") : "";
    renderHero(s);
    const O = H2_PROB[s].opts; // мини-тест дар корти «Тест»: ҳамон масъала, ҷавоби дуруст дар B
    [["plOptA", O[1]], ["plOptB", O[0]], ["plOptC", O[2]]].forEach(([id, v]) => { const n = document.getElementById(id); if (n) n.textContent = v; });
    const q5 = document.getElementById("pl5q"); if (q5) q5.textContent = t("pl5q")[s];

    const sec1 = h("section", { class: "h2-sec" }, kicker(t("wmSubjK")), h("h2", { class: "h2-h" }, t("wmSubjH")),
      h("div", { class: "h2-subjects" }, subjCard("phys"), subjCard("chem")));

    const pre = s === "phys" ? "pm" : "m";
    const sec2 = h("section", { class: "h2-sec" },
      h("div", { class: "h2-head" }, h("div", null, kicker(t("wmModK")), h("h2", { class: "h2-h" }, t("wmModH"))), h("a", { class: "h2-more", href: courseUrl(s) }, t("wmModAll"))),
      h("div", { class: "h2-mods" }, S.mods.map((M) => {
        const pct = Math.round(100 * M.done / M.count);
        const href = M.first ? dayUrl(s, M.first) : courseUrl(s, M.m);
        const label = M.done === 0 ? t("wmStart") : M.done === M.count ? t("wmReview") : t("wmGoOn");
        return h("article", { class: "h2-card h2-mod c" + M.m },
          h("div", { class: "h2-band" }, h("span", { class: "h2-band-n" }, t("wmModN", { n: String(M.m).padStart(2, "0"), k: M.count })), h("code", null, BIG[s][M.m - 1])),
          h("div", { class: "h2-mod-body" },
            h("span", { class: "h2-script sm" }, t("wmCat")[s][M.m - 1]),
            h("h3", null, t(pre + M.m + "T")),
            h("p", null, t(s === "phys" ? "pm" + M.m + "D" : "wmC" + M.m + "D")),
            h("code", { class: "h2-f" }, FORM[s][M.m - 1]),
            h("div", null, h("div", { class: "h2-row" }, h("span", null, ""), h("b", null, pct + "%")), bar(pct)),
            h("a", { class: "h2-btn outline sm", href }, label)));
      })));

    const nextP = S.next ? partCode(S.next, s) : null;
    const sec3 = h("section", { class: "h2-sec" }, h("div", { class: "h2-card h2-prog" },
      h("div", { class: "h2-prog-copy" }, kicker(t("wmStatK")), h("h2", { class: "h2-h" }, t("wmStatH")), h("p", null, t("wmStatP"))),
      h("div", { class: "h2-tiles" },
        tile("green", t("wmAvg"), h("strong", null, S.avg == null ? "—" : S.avg + "%"), h("small", null, S.avg == null ? t("wmAvgNo") : S.avg >= 70 ? t("wmAvgOk") : t("wmAvgLow"))),
        tile("yellow", t("wmLect"), h("strong", null, `${S.lec}`, h("span", null, ` / ${TOTAL}`)), h("small", null, t("wmLeft", { n: TOTAL - S.lec }))),
        tile("blue", t("wmTest"), h("strong", null, `${S.tests}`, h("span", null, ` / ${TOTAL}`)), h("small", null, t("wmAcc", { n: S.right }))),
        tile("beige", t("wmNext"), h("strong", null, nextP || "✓"), S.next ? h("a", { href: dayUrl(s, S.next) }, t("wmNextGo")) : h("small", null, t("wmAllDone"))))));

    root.replaceChildren(sec1, sec2, sec3);
  }

  for (const s of ["chem", "phys"]) {
    fetch("/api/days?subject=" + s).then((r) => r.json()).then((days) => {
      qsTotal[s] = days.reduce((a, d) => a + (d.class_questions || 0) + (d.home_questions || 0), 0);
      day1[s] = days.find((d) => d.number === 1);
      render();
    }).catch(() => {});
  }
  document.addEventListener("subjectchange", render);
  document.addEventListener("langchange", render);
  addEventListener("pageshow", render);
  render();
})();

// «Скачат барои iPhone»: дар iPhone/iPad профил скачат мешавад ва қадамҳо кушода мешаванд; дар дигар дастгоҳҳо танҳо қадамҳо
document.getElementById("appIosBtn")?.addEventListener("click", (e) => {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const steps = document.getElementById("appIos");
  if (ios) steps.hidden = false;
  else { e.preventDefault(); steps.hidden = !steps.hidden; }
});
