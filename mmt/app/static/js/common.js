// Умумӣ барои ҳамаи саҳифаҳо: забон (ТҶ/РУ), матнҳои интерфейс, API, ёрирасонҳо, пешрафт.
"use strict";

const I18N = {
  tj: {
    brand: "Химия · ММТ", course: "Курс", courseFull: "Курси ММТ", lab: "Лаборатория",
    homeTitle: "Омодагӣ ба ММТ аз химия",
    homeLead: "Модулҳо ва қисмҳо: лексия, реаксия дар лаборатория, тест дар синф ва вазифаи хонагӣ.",
    courseHint: "5 модул", labHint: "15 реаксия дар 3D",
    loading: "Боркунӣ…", loadError: "Сервер ҷавоб надод. Саҳифаро аз нав кушоед.",
    module: "Модули {n}", dayN: "Қисми {n}", partN: "Қисми {n}", allDays: "Ҳамаи қисмҳо",
    prevDay: "Қисми қаблӣ", nextDay: "Қисми навбатӣ",
    review: "🔁 Такрор", mock: "🏁 Тести намунавӣ", notReady: "⏳ омода мешавад",
    lectureDone: "лексия хонда шуд",
    stepLecture: "Лексия", stepSummary: "Хулосаи модул", stepLab: "Реаксия дар лаборатория",
    stepTest: "Тест", stepClass: "Тест дар синф", stepHome: "Вазифаи хонагӣ", stepMock: "Тести пурраи ММТ",
    slidesN: "{n} слайд", questionsN: "{n} савол", soon: "Марҳилаи 3 — ба наздикӣ",
    noLab: "Дар ин қисм реаксия нест", noContent: "Мундариҷаи ин қисм ҳоло омода нашудааст.",
    prev: "Қаблӣ", next: "Навбатӣ", finish: "Тамом", toDay: "Ба қисм",
    slideOf: "{i} / {n}", view3d: "🧊 Дар 3D бинед", image: "Расм",
    viewer3dSoon: "Намоиши 3D дар марҳилаи 4 илова мешавад.",
    labSoon: "Лабораторияи 3D дар марҳилаи 5 сохта мешавад.",
    fullscreen: "Пурраи экран", presetTitle: "Реаксияи омодашуда",
    freeLabSub: "Лабораторияи озод", lastResult: "охирин натиҷа",
    qOf: "Саволи {i} / {n}", kindSingle: "Як ҷавоби дуруст", kindMatching: "Мувофиқоварӣ",
    kindOpen: "Масъала — ҷавоб адад аст", right: "Дуруст!", wrongAns: "Нодуруст",
    correctAnswer: "Ҷавоби дуруст", yourAnswer: "Ҷавоби шумо", check: "Санҷидан",
    matchHint: "Ҷуфтҳоро пайваст кунед: ба банди чап пахш кунед, баъд ба банди рост (ё бо ангушт кашед).",
    matchScore: "{k} аз 4 ҷуфт дуруст", enterNumber: "Ҷавобро бо тугмаҳои рақамӣ ворид кунед",
    results: "Натиҷа", again: "Аз нав", goHome: "Вазифаи хонагӣ", showResult: "Натиҷа",
    res3: "Аъло! Офарин!", res2: "Хуб! Хатоҳоро аз нав бинед.", res1: "Бад нест. Лексияро такрор кунед.",
    res0: "Лексияро аз нав хонед ва боз кӯшиш кунед.", noQuestions: "Саволҳои ин қисм ҳоло омода нашудаанд.",
  },
  ru: {
    brand: "Химия · НЦТ", course: "Курс", courseFull: "Курс НЦТ", lab: "Лаборатория",
    homeTitle: "Подготовка к НЦТ по химии",
    homeLead: "Модули и части: лекция, реакция в лаборатории, тест в классе и домашнее задание.",
    courseHint: "5 модулей", labHint: "15 реакций в 3D",
    loading: "Загрузка…", loadError: "Сервер не отвечает. Обновите страницу.",
    module: "Модуль {n}", dayN: "Часть {n}", partN: "Часть {n}", allDays: "Все части",
    prevDay: "Предыдущая часть", nextDay: "Следующая часть",
    review: "🔁 Повторение", mock: "🏁 Пробный тест", notReady: "⏳ готовится",
    lectureDone: "лекция пройдена",
    stepLecture: "Лекция", stepSummary: "Итоги модуля", stepLab: "Реакция в лаборатории",
    stepTest: "Тест", stepClass: "Тест в классе", stepHome: "Домашнее задание", stepMock: "Полный тест НЦТ",
    slidesN: "{n} слайдов", questionsN: "{n} вопросов", soon: "Этап 3 — скоро",
    noLab: "В этой части нет реакции", noContent: "Материалы этой части ещё не готовы.",
    prev: "Назад", next: "Далее", finish: "Готово", toDay: "К дню",
    slideOf: "{i} / {n}", view3d: "🧊 Смотреть в 3D", image: "Рисунок",
    viewer3dSoon: "3D-просмотр будет добавлен на этапе 4.",
    labSoon: "3D-лаборатория будет создана на этапе 5.",
    fullscreen: "Во весь экран", presetTitle: "Подготовленная реакция",
    freeLabSub: "Свободная лаборатория", lastResult: "последний результат",
    qOf: "Вопрос {i} / {n}", kindSingle: "Один правильный ответ", kindMatching: "Соответствие",
    kindOpen: "Задача — ответ число", right: "Верно!", wrongAns: "Неверно",
    correctAnswer: "Правильный ответ", yourAnswer: "Ваш ответ", check: "Проверить",
    matchHint: "Соедините пары: нажмите на пункт слева, затем справа (или проведите пальцем).",
    matchScore: "{k} из 4 пар верно", enterNumber: "Введите ответ цифровыми кнопками",
    results: "Результат", again: "Заново", goHome: "Домашнее задание", showResult: "Результат",
    res3: "Отлично! Молодцы!", res2: "Хорошо! Разберите ошибки.", res1: "Неплохо. Повторите лекцию.",
    res0: "Перечитайте лекцию и попробуйте ещё раз.", noQuestions: "Вопросы этой части ещё не готовы.",
  },
};


// ── Матнҳои тарҳи нав (сарлавҳа, саҳифаи асосӣ, курс) ──
Object.assign(I18N.tj, {
  shTitle: "Химия барои ММТ, ки дар синф мебинед",
  shLead: "Лексия, реаксияи зинда дар лабораторияи 3D ва тест — дар ҳар қисм, дар тахтаи электронӣ, бе сабти ном.",
  shMeta: "{m} модул · {q} савол · {l} реаксия дар 3D",
  brandName: "Химия ММТ", brandSub: "Маркази миллии тестӣ",
  navHome: "Асосӣ", navCourse: "Курси ММТ", navLab: "3D-лаборатория", navCourseSub: "", themeTitle: "Равшан / Торик", brandExam: "ММТ", brandChem: "ХИМИЯ", brandPhys: "ФИЗИКА", subjChem: "Химия", subjPhys: "Физика", bigScreen: "Тахтаи синфӣ", brandTag: "ОМОДАГӢ БА ММТ", navNew: "НАВ",
  online: "Онлайн", offline: "Бе интернет",
  footHint: "Барои тахтаҳои интерактивӣ ва компютерҳои синфӣ", keyNav: "гузариш", keyFull: "экрани пурра",
  keySpace: "слайди навбатӣ", copyright: "© 2026 IlmuAmal.tj · Химия ва физика · ММТ",
  heroPill: "Омодагӣ ба Маркази миллии тестӣ (ММТ-2026)",
  heroTitleA: "Синфи интерактивии химия барои ", heroTitleB: "тахтаи электронӣ",
  heroLead: "5 модул бо қисмҳо ва лабораторияи 3D. Бе сабти ном — дарсро бо як ламс оғоз кунед.",
  statDays: "қисм", statModules: "модул", statQuestions: "саволи тест", statLab: "реаксия дар 3D",
  contNext: "Дарси навбатӣ дар синф", contResume: "Идомаи дарс",
  contBtnStart: "Оғози дарс: қисми {n}", contBtnResume: "Идома: қисми {n}",
  courseBadge: "5 модул", courseCardTitle: "Курси дарсҳои ММТ",
  courseCardDesc: "Лексияҳо бо слайдҳои калон, моделҳои 3D ва тести 20-саволӣ барои ҳар қисм.",
  courseCheck1: "Ҳамаи қисмҳо кушодаанд", courseCheck2: "Слайдҳо барои тахтаи синфӣ (32px)",
  courseCheck3: "Тест бо баҳодиҳии худкор ва шарҳ", courseBtn: "Кушодани курс", featuredDay: "Қисми тайёр",
  labBadge: "15 реаксия", labCardTitle: "Лабораторияи 3D",
  labCardDesc: "Таҷрибаҳои бехатар: металлҳо бо об, таҳшинҳо, рангҳои аланга ва индикаторҳо.",
  labDemoName: "Натрий бо об", labChip1: "Фенолфталеин: малина", labChip2: "Гази H₂", labHeat: "Экзотермикӣ",
  labCheck1: "Na ва K бо об", labCheck2: "Индикаторҳо: фенолфталеин ва лакмус", labCheck3: "3D дар браузер (Three.js)",
  labBtn: "Кушодани лаборатория",
  modKicker: "Модулҳои таълимии ММТ", modTitle: "5 модул барои супоридани имтиҳон",
  modNote: "Мавзӯъҳо аз рӯи маҷмӯаи расмии ММТ-2026",
  mod1Desc: "Мол, массаи молярӣ, дараҷаи оксидшавӣ, навъҳо ва суръати реаксияҳо.",
  mod2Desc: "Сохти атом, конфигуратсияи электронӣ, ҷадвали даврӣ ва банди химиявӣ.",
  mod3Desc: "Ҳиссаи масса, диссотсиатсия, мубодилаи ионӣ, гидролиз ва pH.",
  mod4Desc: "Металлҳо ва ғайриметаллҳо, пайвастҳо ва занҷираҳои табдилот.",
  mod5Desc: "Карбогидрогенҳо, спиртҳо, кислотаҳо, карбогидратҳо ва сафедаҳо.",
  daysN: "{n} қисм", daysRange: "Қисмҳои {a}–{b}",
  feat1Title: "Кор бе интернет", feat1Badge: "ба наздикӣ",
  feat1Desc: "Пас аз кушодани аввал лексияҳо, тестҳо ва 3D дар хотираи компютер нигоҳ дошта мешаванд.",
  feat2Title: "Барои тахтаи электронӣ", feat2Badge: "72px",
  feat2Desc: "Тугмаҳои калон ва матни хоно аз ҳар гӯшаи синф. Бо ангушт, қалам ё пульт идора мешавад.",
  feat3Title: "Ду забон (ТҶ / РУ)",
  feat3Desc: "Забон бо як пахш иваз мешавад. Истилоҳҳо мувофиқи китобҳои дарсӣ.",
  courseTitle: "Курси омодагӣ ба ММТ", courseLead: "Модул ва қисмро интихоб кунед: лексия, реаксия дар лаборатория ва тест. Ҳамаи қисмҳо кушодаанд.",
  courseTitlePhys: "Курси физикаи ММТ", courseLeadPhys: "Модул ва қисмро интихоб кунед: лексия, масъалаҳо ва тест. Ҳамаи қисмҳо кушодаанд.",
  courseTitleChem: "Курси химияи ММТ",
  progressLabel: "Пешрафти синф", progressN: "анҷом: {a} қисм", allModules: "Ҳамаи модулҳо",
  moduleShort: "Модули {n}", labTag: "Лаборатория", reviewTag: "Такрор", currentTag: "Дарси ҷорӣ",
  presKicker: "Барои муаллим", presTitle: "Ҳолати презентатсия бо як пахш",
  presText: "Сайтро ба тамоми экран кушоед ва слайдҳоро бо PageUp/PageDown, пульт ё ангушт гузаронед.",
  presBtn: "Ҳолати презентатсия",
  mockKicker: "Қисми ниҳоӣ · имтиҳони озмоишӣ", mockTitle: "Тести пурраи намунавии ММТ",
  mockText: "27 савол дар формати имтиҳон: пӯшида, мувофиқоварӣ ва масъалаҳо.",
  mockS1: "пӯшида", mockS2: "мувофиқоварӣ", mockS3: "кушода", mockBtn: "Оғози тести намунавӣ",
});
Object.assign(I18N.ru, {
  shTitle: "Химия для НЦТ, которую видно в классе",
  shLead: "Лекция, живая реакция в 3D-лаборатории и тест — в каждой части, на электронной доске, без регистрации.",
  shMeta: "{d} дн. · {m} модулей · {q} вопросов · {l} реакций в 3D",
  brandName: "Химия НЦТ", brandSub: "Национальный центр тестирования",
  navHome: "Главная", navCourse: "Курс НЦТ", navLab: "3D-лаборатория", navCourseSub: "", themeTitle: "Светлая / Тёмная тема", brandExam: "НЦТ", brandChem: "ХИМИЯ", brandPhys: "ФИЗИКА", subjChem: "Химия", subjPhys: "Физика", bigScreen: "Классная доска", brandTag: "ПОДГОТОВКА К НЦТ", navNew: "НОВОЕ",
  online: "Онлайн", offline: "Нет интернета",
  footHint: "Для интерактивных досок и школьных компьютеров", keyNav: "переход", keyFull: "весь экран",
  keySpace: "следующий слайд", copyright: "© 2026 IlmuAmal.tj · Химия и физика · НЦТ",
  heroPill: "Подготовка к Национальному центру тестирования (НЦТ-2026)",
  heroTitleA: "Интерактивный класс химии для ", heroTitleB: "электронной доски",
  heroLead: "5 модулей с частями и 3D-лаборатория. Без регистрации — начните урок одним касанием.",
  statDays: "частей", statModules: "модулей", statQuestions: "вопросов теста", statLab: "реакций в 3D",
  contNext: "Следующий урок в классе", contResume: "Продолжить урок",
  contBtnStart: "Начать урок: часть {n}", contBtnResume: "Продолжить: часть {n}",
  courseBadge: "5 модулей", courseCardTitle: "Курс уроков НЦТ",
  courseCardDesc: "Лекции с крупными слайдами, 3D-модели и тест из 20 вопросов в каждой части.",
  courseCheck1: "Все части открыты", courseCheck2: "Слайды для классной доски (32px)",
  courseCheck3: "Тест с автопроверкой и пояснениями", courseBtn: "Открыть курс", featuredDay: "Готовая часть",
  labBadge: "15 реакций", labCardTitle: "3D-лаборатория",
  labCardDesc: "Безопасные опыты: металлы с водой, осадки, окрашивание пламени и индикаторы.",
  labDemoName: "Натрий с водой", labChip1: "Фенолфталеин: малиновый", labChip2: "Газ H₂", labHeat: "Экзотермическая",
  labCheck1: "Na и K с водой", labCheck2: "Индикаторы: фенолфталеин и лакмус", labCheck3: "3D в браузере (Three.js)",
  labBtn: "Открыть лабораторию",
  modKicker: "Учебные модули НЦТ", modTitle: "5 модулей для сдачи экзамена",
  modNote: "Темы по официальному сборнику НЦТ-2026",
  mod1Desc: "Моль, молярная масса, степень окисления, типы и скорость реакций.",
  mod2Desc: "Строение атома, электронная конфигурация, периодическая система и химическая связь.",
  mod3Desc: "Массовая доля, диссоциация, ионный обмен, гидролиз и pH.",
  mod4Desc: "Металлы и неметаллы, их соединения и цепочки превращений.",
  mod5Desc: "Углеводороды, спирты, кислоты, углеводы и белки.",
  daysN: "{n} частей", daysRange: "Части {a}–{b}",
  feat1Title: "Работа без интернета", feat1Badge: "скоро",
  feat1Desc: "После первого открытия лекции, тесты и 3D сохраняются в памяти компьютера.",
  feat2Title: "Для электронной доски", feat2Badge: "72px",
  feat2Desc: "Крупные кнопки и текст, читаемый с любой парты. Управление пальцем, стилусом или пультом.",
  feat3Title: "Два языка (ТҶ / РУ)",
  feat3Desc: "Язык переключается одним нажатием. Термины соответствуют учебникам.",
  courseTitle: "Курс подготовки к НЦТ", courseLead: "Выберите модуль и часть: лекция, реакция в лаборатории и тест. Все части открыты.",
  courseTitlePhys: "Курс физики НЦТ", courseLeadPhys: "Выберите модуль и часть: лекция, задачи и тест. Все части открыты.",
  courseTitleChem: "Курс химии НЦТ",
  progressLabel: "Прогресс класса", progressN: "пройдено: {a}", allModules: "Все модули",
  moduleShort: "Модуль {n}", labTag: "Лаборатория", reviewTag: "Повторение", currentTag: "Текущий урок",
  presKicker: "Для учителя", presTitle: "Режим презентации одним нажатием",
  presText: "Откройте сайт во весь экран и листайте слайды кнопками PageUp/PageDown, пультом или пальцем.",
  presBtn: "Режим презентации",
  mockKicker: "Итоговая часть · пробный экзамен", mockTitle: "Полный пробный тест НЦТ",
  mockText: "27 вопросов в формате экзамена: закрытые, на соответствие и задачи.",
  mockS1: "закрытых", mockS2: "соответствие", mockS3: "открытых", mockBtn: "Начать пробный тест",
});

// ── Ҳолати интернет дар сарлавҳа ──
function updateNet() {
  const pill = document.getElementById("netPill");
  if (!pill) return;
  pill.classList.toggle("off", !navigator.onLine);
  document.getElementById("netText").textContent = t(navigator.onLine ? "online" : "offline");
}
addEventListener("online", updateNet);
addEventListener("offline", updateNet);
document.addEventListener("langchange", updateNet);

// ── Сарлавҳа ҳангоми scroll ба «капсула» табдил меёбад ──
const onScroll = () => document.body.classList.toggle("scrolled", scrollY > 30);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ── Фан: химия (chem) ё физика (phys). Саҳифаҳои курс фанро аз сервер мегиранд (body[data-subject]),
//    саҳифаи асосӣ — аз интихоби корбар. Ҳар фан суроға, пешрафт ва рӯзи охирини худро дорад. ──
const SUBJECT_KEY = "mmt-subject";
function storedSubject() { try { return localStorage.getItem(SUBJECT_KEY) === "phys" ? "phys" : "chem"; } catch { return "chem"; } }
function SUBJECT() { return document.body.dataset.subject || storedSubject(); }
function BASE(s = SUBJECT()) { return s === "phys" ? "/physics" : ""; }
const sfx = () => (SUBJECT() === "phys" ? "-phys" : "");
if (document.body.dataset.subject) { try { localStorage.setItem(SUBJECT_KEY, document.body.dataset.subject); } catch { /* */ } }

// Интихобгари фан дар сарлавҳа. Дар саҳифаи асосӣ home.js фанро бе гузариш иваз мекунад;
// дар саҳифаҳои дигар ба ҳамон саҳифаи фанни дигар мегузарем (курс → курс, рӯзи 5 → рӯзи 5, лаборатория → лаборатория).
function subjectUrl(s) {
  const path = location.pathname.replace(/^\/physics/, "") || "/";
  if (path === "/") return "/?subject=" + s;
  const day = path.match(/^\/day\/(\d+)(\/(lecture|test))?/);
  const tail = day ? `/day/${day[1]}${day[2] || ""}` : path.startsWith("/lab") ? "/lab" : "/course";
  return BASE(s) + tail;
}
function markSubject(s) {
  document.querySelectorAll(".hd-subj [data-subject-btn]").forEach((b) => {
    b.classList.toggle("on", b.dataset.subjectBtn === s);
    b.setAttribute("aria-pressed", String(b.dataset.subjectBtn === s));
  });
}
document.querySelectorAll(".hd-subj [data-subject-btn]").forEach((b) => b.addEventListener("click", () => {
  const s = b.dataset.subjectBtn;
  if (document.body.classList.contains("page-home")) return; // home.js
  if (s === SUBJECT()) return;
  try { localStorage.setItem(SUBJECT_KEY, s); } catch { /* */ }
  if (document.body.classList.contains("page-ai")) { // саҳифаи Муаллими AI: фан дар ҷояш иваз мешавад
    document.body.dataset.subject = s; markSubject(s);
    document.dispatchEvent(new CustomEvent("subjectchange", { detail: s }));
    return;
  }
  location.href = subjectUrl(s);
}));
if (document.body.classList.contains("page-ai") && !document.body.dataset.subject) document.body.dataset.subject = storedSubject();
if (document.body.dataset.subject) markSubject(document.body.dataset.subject);

// ── Охирин рӯзи кушодашуда ──
const LastDay = {
  get() { try { return Number(localStorage.getItem("mmt-last-day" + sfx())) || 0; } catch { return 0; } },
  set(n) { try { localStorage.setItem("mmt-last-day" + sfx(), String(n)); } catch { /* */ } },
};

// ── Забон ──
const LANG_KEY = "mmt-lang";
let LANG = (() => {
  // ?lang=ru ё ?lang=tj дар суроға забонро муқаррар мекунад (барои пайвандҳои тайёр)
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "ru" || q === "tj") { try { localStorage.setItem(LANG_KEY, q); } catch { /* */ } return q; }
  try { return localStorage.getItem(LANG_KEY) === "ru" ? "ru" : "tj"; } catch { return "tj"; }
})();

// Шаклҳои ҷамъи русӣ: [1, 2–4, 5+]
const RU_PLURAL = { slidesN: ["{n} слайд", "{n} слайда", "{n} слайдов"],
                    questionsN: ["{n} вопрос", "{n} вопроса", "{n} вопросов"],
                    daysN: ["{n} часть", "{n} части", "{n} частей"] };
// Курс бе «рӯз»: мавзӯъҳо ба модулҳо ва қисмҳо ҷудо мешаванд.
// Рақами дохилӣ (1…48, дар суроға ва базаи маълумот) → «модул.қисм», масалан 12 → «2.3».
const MOD_STARTS = { chem: [1, 10, 16, 22, 35], phys: [1, 13, 20, 32, 41] };
function partOf(n, s) {
  const st = MOD_STARTS[s || (typeof SUBJECT === "function" ? SUBJECT() : "chem")] || MOD_STARTS.chem;
  let m = 0; while (m + 1 < st.length && n >= st[m + 1]) m++;
  return { m: m + 1, k: n - st[m] + 1 };
}
function partCode(n, s) { const p = partOf(Number(n), s); return `${p.m}.${p.k}`; }
function ruForm(n) {
  const a = n % 100, b = n % 10;
  return a >= 11 && a <= 14 ? 2 : b === 1 ? 0 : b >= 2 && b <= 4 ? 1 : 2;
}

function t(key, vars = {}) {
  let s = (I18N[LANG] && I18N[LANG][key]) ?? I18N.tj[key] ?? key;
  if (LANG === "ru" && RU_PLURAL[key] && "n" in vars) s = RU_PLURAL[key][ruForm(Number(vars.n))];
  for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
  return s;
}
/** Майдони дузабонаро мегирад: pick(day, "title") → day.title_tj ё day.title_ru */
function pick(obj, field) {
  return obj[`${field}_${LANG}`] ?? obj[`${field}_tj`] ?? "";
}

function applyStatic() {
  document.documentElement.lang = LANG === "ru" ? "ru" : "tg";
  document.querySelectorAll("[data-i18n]").forEach((n) => {
    const key = n.dataset.i18n;
    const val = t(key, n.dataset.n ? { n: key === "dayN" ? partCode(n.dataset.n) : n.dataset.n } : {});
    // Агар матн барои калид набошад — матни пешфарзи HTML мемонад (калид ҳеҷ гоҳ дар экран намебарояд)
    if (typeof val === "string" && val !== key) n.textContent = val;
  });
  document.querySelectorAll("[data-i18n-title]").forEach((n) => (n.title = t(n.dataset.i18nTitle)));
  document.querySelectorAll("#langBtn [data-l]").forEach((n) => n.classList.toggle("on", n.dataset.l === LANG));
  const cur = document.getElementById("langCur");
  if (cur) cur.textContent = LANG === "ru" ? "РУ" : "ТҶ";
  document.querySelectorAll("[data-set-lang]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.setLang === LANG)));
}

function setLang(lang) {
  LANG = lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* */ }
  applyStatic();
updateNet();
applyTheme();
  document.dispatchEvent(new CustomEvent("langchange"));
}

// ── Забон: як тугма → рӯйхат (Тоҷикӣ / Русский) ──
(() => {
  const btn = document.getElementById("langBtn");
  const menu = document.getElementById("langMenu");
  if (!btn) return;
  if (!menu) { btn.addEventListener("click", () => setLang(LANG === "tj" ? "ru" : "tj")); return; } // саҳифаҳои кӯҳна
  const items = () => [...menu.querySelectorAll("[data-set-lang]")];
  const open = (focus) => {
    menu.hidden = false; btn.setAttribute("aria-expanded", "true");
    if (focus) (items().find((b) => b.dataset.setLang === LANG) || items()[0]).focus();
  };
  const close = (back) => { if (menu.hidden) return; menu.hidden = true; btn.setAttribute("aria-expanded", "false"); if (back) btn.focus(); };
  btn.addEventListener("click", () => (menu.hidden ? open(false) : close(false)));
  btn.addEventListener("keydown", (e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); open(true); } });
  menu.addEventListener("click", (e) => {
    const b = e.target.closest("[data-set-lang]");
    if (!b) return;
    if (b.dataset.setLang !== LANG) setLang(b.dataset.setLang);
    close(true);
  });
  menu.addEventListener("keydown", (e) => {
    const list = items(), i = list.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); list[(i + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length].focus(); }
    else if (e.key === "Escape") { e.stopPropagation(); close(true); }
    else if (e.key === "Tab") close(false);
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".hd2-langdd")) close(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(true); });
})();
// ── Мавзӯъ: равшан / торик (бо лаборатория якҷоя: калиди "mmt-theme") ──
function getTheme() { return document.documentElement.dataset.theme === "dark" ? "dark" : "light"; }
function applyTheme() {
  const th = getTheme();
  document.querySelectorAll("#themeBtn [data-t]").forEach((n) => n.classList.toggle("on", n.dataset.t === th));
  const btn = document.getElementById("themeBtn");
  if (btn) { btn.setAttribute("aria-pressed", String(th === "dark")); btn.setAttribute("aria-label", t("themeTitle")); }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", th === "dark" ? "#0a0b0d" : "#f8f9fa");
}
function setTheme(th) {
  document.documentElement.dataset.theme = th;
  try { localStorage.setItem("mmt-theme", th); localStorage.setItem("lab3d-dark", th === "dark" ? "1" : "0"); } catch { /* */ }
  applyTheme();
  document.dispatchEvent(new CustomEvent("themechange", { detail: th }));
}
document.getElementById("themeBtn")?.addEventListener("click", () => setTheme(getTheme() === "dark" ? "light" : "dark"));
document.addEventListener("langchange", applyTheme);

document.getElementById("fsBtn")?.addEventListener("click", () => {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(() => {});
});

// ── API ва DOM ──
async function api(path) {
  // Суроғаҳои курс фанро мегиранд (?subject=phys); лаборатория ва моделҳо умумӣ
  if (SUBJECT() !== "chem" && /^\/api\/(modules|days|stats)/.test(path)) {
    path += (path.includes("?") ? "&" : "?") + "subject=" + SUBJECT();
  }
  const r = await fetch(path);
  if (!r.ok) throw new Error(`${r.status} ${path}`);
  return r.json();
}

function el(tag, attrs = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") n.className = v;
    else if (k === "style") n.style.cssText = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) n.append(c);
  return n;
}

function showError(container) {
  container.replaceChildren(el("p", { class: "error" }, t("loadError")));
}

// ── Пешрафт (бе аккаунт → localStorage) ──
const PROG_KEY = "mmt-progress-v1";
const Progress = {
  all() { try { return JSON.parse(localStorage.getItem(PROG_KEY + sfx())) || {}; } catch { return {}; } },
  day(n) { return this.all()[n] || {}; },
  set(n, patch) {
    const a = this.all();
    a[n] = { ...(a[n] || {}), ...patch };
    try { localStorage.setItem(PROG_KEY + sfx(), JSON.stringify(a)); } catch { /* */ }
  },
};

// Ранги 5 модул (якхела дар ҳамаи саҳифаҳо): зумуррадӣ, кабуди атомӣ, янтарӣ, бунафш, гулобӣ
const MODULE_COLORS = ["#059669", "#2563eb", "#d97706", "#7c3aed", "#db2777"];

applyStatic();
updateNet();
applyTheme();

// ── Сарлавҳа: аввал як сатр; агар ҷой нашавад — зичтар; танҳо баъд ба ду сатр мегузарад (бе пӯшидани логотип ва тугмаҳо) ──
(() => {
  const hd = document.querySelector("header.hd2");
  const nav = hd && hd.querySelector(".hd2-nav");
  if (!nav) return;
  let raf = 0;
  const fit = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const over = () => nav.scrollWidth > nav.clientWidth + 1;
      hd.classList.remove("hd2-wrap", "hd2-tight", "hd2-compact", "hd2-icons");
      if (over()) hd.classList.add("hd2-tight");             // 1) зичтар, вале дар як сатр
      if (over()) hd.classList.add("hd2-compact");           // 2) меню бе иконка, матни хурдтар
      if (over()) hd.classList.add("hd2-icons");             // 3) меню танҳо бо иконкаҳо (ном — дар tooltip)
      if (over()) hd.classList.add("hd2-wrap");              // 4) танҳо агар боз ҷой нашавад — ду сатр
      nav.querySelectorAll("a").forEach((a) => { a.title = hd.classList.contains("hd2-icons") ? a.textContent.trim() : ""; });
    });
  };
  addEventListener("resize", fit);
  document.addEventListener("langchange", fit);
  document.fonts?.ready.then(fit);
  fit();
})();

// ── Ҳисоб: воридшавӣ, менюи корбар, баромадан ──
Object.assign(I18N.tj, { navRate: "Рейтинг", navProfile: "Профил", navOly: "Олимпиада", navAdmin: "Панели админ", navLogout: "Баромадан", navLogin: "Ворид шудан",
  role_student: "Хонанда", role_teacher: "Муаллим", role_admin: "Админ" });
Object.assign(I18N.ru, { navRate: "Рейтинг", navProfile: "Профиль", navOly: "Олимпиада", navAdmin: "Панель админа", navLogout: "Выйти", navLogin: "Войти",
  role_student: "Ученик", role_teacher: "Учитель", role_admin: "Админ" });

/** POST/DELETE бо JSON; хатои сервер → Error бо .detail ва .field */
async function apiSend(path, body, method = "POST") {
  const r = await fetch(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
  let data = null; try { data = await r.json(); } catch { /* */ }
  if (!r.ok) { const e = new Error(data?.detail || `${r.status}`); e.detail = data?.detail; e.field = data?.field; e.index = data?.index; e.status = r.status; throw e; }
  return data;
}

(() => {
  const btn = document.getElementById("acctBtn"), menu = document.getElementById("acctMenu");
  const role = document.querySelector(".hd2-role");
  const label = () => { if (role) role.textContent = t("role_" + role.dataset.role); };
  label(); document.addEventListener("langchange", label);
  if (btn && menu) {
    const set = (on) => { menu.hidden = !on; btn.setAttribute("aria-expanded", String(on)); };
    btn.addEventListener("click", (e) => { e.stopPropagation(); set(menu.hidden); });
    document.addEventListener("click", (e) => { if (!menu.contains(e.target)) set(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  }
  document.getElementById("logoutBtn")?.addEventListener("click", async () => {
    try { await apiSend("/api/auth/logout"); } catch { /* */ }
    location.href = "/";
  });
})();

// ── Сабти фаъолият дар сервер (танҳо барои корбари воридшуда) ──
const LOGGED = document.body.dataset.user === "1";
function logAnswer(part, ok) {
  if (!LOGGED) return;
  apiSend("/api/me/answer", { subject: SUBJECT(), part: Number(part), ok: !!ok }).catch(() => {});
}
function logTest(part, score, total) {
  if (!LOGGED) return;
  apiSend("/api/me/test", { subject: SUBJECT(), part: Number(part), score, total }).catch(() => {});
}

// ── Сана бо тоҷикӣ (браузерҳо локали tg-ро намедонанд ва русӣ менависанд) ──
const TJ_MON = ["январ", "феврал", "март", "апрел", "май", "июн", "июл", "август", "сентябр", "октябр", "ноябр", "декабр"];
const TJ_WD = ["Якшанбе", "Душанбе", "Сешанбе", "Чоршанбе", "Панҷшанбе", "Ҷумъа", "Шанбе"];
/** fmtDate(дата, { year, time, weekday, short }) */
function fmtDate(d, o = {}) {
  d = d instanceof Date ? d : new Date(d);
  if (LANG === "ru") return d.toLocaleDateString("ru-RU", { day: "numeric", month: o.short ? "short" : "long", ...(o.year ? { year: "numeric" } : {}),
    ...(o.weekday ? { weekday: "short" } : {}), ...(o.time ? { hour: "2-digit", minute: "2-digit" } : {}) });
  const m = TJ_MON[d.getMonth()];
  let s = `${d.getDate()} ${o.short ? m.slice(0, 3) : m}`;
  if (o.year) s += ` ${d.getFullYear()}`;
  if (o.weekday) s = `${TJ_WD[d.getDay()]}, ${s}`;
  if (o.time) s += `, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  return s;
}
function fmtMonth(d) { return LANG === "ru" ? d.toLocaleDateString("ru-RU", { month: "short" }).replace(".", "") : TJ_MON[d.getMonth()].slice(0, 3); }
