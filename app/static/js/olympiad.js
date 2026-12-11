// Олимпиадаҳо: рӯйхат, сохтан (муаллим/админ), иштирок бо таймер, натиҷаҳо ва ҷадвали ғолибон.
"use strict";
Object.assign(I18N.tj, {
  oK: "Мусобиқа", oH: "Олимпиадаҳо", oLead: "Муаллим олимпиада эълон мекунад — ҳамаи хонандагон дар як вақт ба ҳамон саволҳо ҷавоб медиҳанд.",
  oNewK: "Барои муаллим", oNewH: "Олимпиадаи нав", oTitle: "Ном", oTitlePh: "Масалан: Олимпиадаи физика — синфи 11", oSubj: "Фан",
  oChem: "Химия", oPhys: "Физика", oMod: "Модул", oAll: "Ҳамаи модулҳо", oCount: "Шумораи саволҳо", oMin: "Вақт (дақиқа)",
  oStart: "Оғоз", oEnd: "Анҷом", oCreate: "Эълон кардан →", oCreated: "Олимпиада эълон шуд",
  oNone: "Ҳоло олимпиада нест.", oNoneT: "Ҳоло олимпиада нест. Олимпиадаи аввалро дар боло эълон кунед.",
  st_soon: "Ба зудӣ", st_live: "Ҳозир меравад", st_ended: "Тамом шуд",
  oQ: "{n} савол", oMinN: "{n} дақиқа", oPart: "Иштирокчиён: {n}", oBy: "Муаллим: {s}",
  oJoin: "Иштирок кардан →", oCont: "Идома додан →", oRes: "Натиҷаҳо", oDel: "Нест кардан", oDelQ: "Олимпиадаро нест кунед? Натиҷаҳо ҳам нест мешаванд.",
  oDone: "Шумо ҷавоб додед: {s} / {n}", oBack: "← Ҳамаи олимпиадаҳо",
  oIntroH: "Қоида", oIntro1: "{n} савол. Дар саволҳои тестӣ танҳо як ҷавоб дуруст аст.", oIntro2: "Вақт: {m} дақиқа. Таймер пас аз пахши «Оғоз» сар мешавад.",
  oIntro3: "Танҳо як кӯшиш. Ҷавобҳо худкор нигоҳ дошта мешаванд.", oIntro4: "Ҷавобҳои дуруст пас аз анҷоми олимпиада нишон дода мешаванд.",
  oGo: "Оғоз →", oLeft: "Вақт", oAnswered: "Ҷавоб: {a} / {n}", oSubmit: "Фиристодан", oSubmitQ: "Ҷавобҳоро фиристед? Баъд тағйир додан мумкин нест.",
  oSubmitQ2: "Ба {n} савол ҷавоб надодаед. Бо вуҷуди ин фиристед?", oTimeUp: "Вақт тамом шуд — ҷавобҳо фиристода шуданд.",
  oSoon: "Олимпиада {d} оғоз мешавад.", oEnded: "Олимпиада тамом шуд.",
  oScore: "Натиҷаи шумо", oTime: "Вақт", oBoard: "Ҷадвали ғолибон", oPlace: "Ҷой", oName: "Ном", oPts: "Хол", oSec: "Вақт",
  oNoBoard: "Ҷадвал пас аз анҷоми олимпиада ({d}) нишон дода мешавад.", oEmpty: "Ҳанӯз касе ҷавоб надодааст.",
  oReview: "Таҳлили ҷавобҳо", oYours: "Ҷавоби шумо", oRight: "Дуруст", oRefresh: "Навсозӣ", oQn: "Саволи {i}", oPt: "1 хол",
  oErr: "Хато: {s}",
  oSrc: "Саволҳо", oSrcBank: "Аз бонки курс (тасодуфӣ)", oSrcOwn: "Тести худам", oQPh: "Матни саволро нависед…", oOpt: "Ҷавоби",
  oMarkRight: "Ҷавоби дуруст", oRightHint: "Ҳарфро пахш кунед, то ҷавоби дуруст ишора шавад", oExplPh: "Шарҳ (ихтиёрӣ) — пас аз анҷом ба хонандагон нишон дода мешавад",
  oResumeH: "Идомаи олимпиада", oAgree: "Ман розӣ ҳастам, ки камера дар вақти олимпиада фаъол бошад",
  oRuleCam: "Камера фаъол мешавад: рӯй бояд дар кадр бошад, ба экран нигоҳ кунед, одами дигар набошад.", oRuleFs: "Олимпиада дар реҷаи пурраэкран мегузарад.",
  oRuleNo: "Гузаштан ба таби дигар, нусха/гузоштан, тугмаи рости муш ва F12 манъ аст.", oRuleMax: "Пас аз {m} огоҳӣ олимпиада худкор тамом мешавад ва ҷавобҳо фиристода мешаванд.",
  oRulePriv: "Видео ба сервер фиристода намешавад — танҳо ҳодиса ва скриншоти хурд ҳангоми қоидашиканӣ.",
  oCamDenied: "Бе иҷозати камера олимпиада оғоз намешавад. Дар браузер ба камера иҷозат диҳед ва боз кӯшиш кунед.",
  oWarnN: "Огоҳӣ {n} аз {m}", oFinish: "Олимпиадаро пурра тамом кардан", oFinishYes: "Ҳа, тамом кардан", oCancel: "Бекор",
  oNoReturn: "Шумо дигар баргашта наметавонед. Боварӣ доред?", oAutoEnded: "Олимпиада бо сабаби қоидашиканиҳо худкор тамом шуд. Ҷавобҳо фиристода шуданд.",
  oEndedBy: "Олимпиада пас аз {n} қоидашиканӣ худкор тамом шуд.", oHadWarn: "Огоҳиҳо: {n}", oRejected: "Натиҷаи шумо аз ҷониби муаллим бекор карда шуд.",
  oAccepted: "Натиҷаи шумо аз ҷониби муаллим тасдиқ шуд.", oProctorH: "Назорат", oProctorP: "Иштирокчиён ва қоидашиканиҳо. Натиҷаро қабул ё бекор кунед — бекоршудагон дар ҷадвал ва рейтинг ҳисоб намешаванд.",
  oEvents: "Ҳодисаҳо", oAccept: "Қабул", oReject: "Бекор", oInProgress: "ҳал мекунад…", oAuto: "худкор тамом шуд",
  oProctorOn: "Назорати камера ва браузер", oMaxV: "Ҳадди огоҳиҳо",
  vFs: "Аз пурраэкран баромад", vTab: "Таби/барномаи дигар", vCopy: "Нусха/гузоштан", vDev: "F12 / Ctrl+U", vLook: "Сарро гардонд", vFace: "Рӯй дида намешуд", vMulti: "Одами дигар дар кадр", vCam: "Камера хомӯш шуд",
  oIntroOpen: "{k} савол кушода аст: ҷавобро нависед — пас аз фиристодан AI онро месанҷад.",
  oKindSingle: "Тестӣ (4 ҷавоб)", oKindOpen: "Кушода", oRef: "Ҷавоби намунавӣ (барои AI)", oRefPh: "Ҷавоби дуруст ё нуқтаҳои асосии он — AI ҷавоби хонандаро бо ин муқоиса мекунад",
  oRefHint: "Хонанда ин ҷавобро намебинад. AI маъноро месанҷад, на калима ба калима.", oPoints: "Хол", oPtsN: "{n} хол", oOpenPh: "Ҷавоби худро нависед…",
  oAiH: "AI ҷавобҳои кушодаро месанҷад", oAiP: "Ҳар ҷавоб бо ҷавоби намунавии муаллим муқоиса мешавад — як-як.", oAiWait: "дар навбат", oAiChecking: "AI месанҷад…",
  oAiEmpty: "Ҷавоб нест — 0", oAiOff: "AI дастрас набуд — бо ҷавоби намунавӣ муқоиса шуд", oAiSay: "Санҷиш тамом шуд. Шумо {s} хол аз {n} гирифтед.",
  oAddQ: "Савол илова кардан", oDelQn: "Нест кардан", oQCount: "Ҳамагӣ: {n} савол", oUp: "Боло", oDown: "Поён",
});
Object.assign(I18N.ru, {
  oK: "Соревнование", oH: "Олимпиады", oLead: "Учитель объявляет олимпиаду — все ученики одновременно отвечают на одни и те же вопросы.",
  oNewK: "Для учителя", oNewH: "Новая олимпиада", oTitle: "Название", oTitlePh: "Например: Олимпиада по физике — 11 класс", oSubj: "Предмет",
  oChem: "Химия", oPhys: "Физика", oMod: "Модуль", oAll: "Все модули", oCount: "Число вопросов", oMin: "Время (минут)",
  oStart: "Начало", oEnd: "Окончание", oCreate: "Объявить →", oCreated: "Олимпиада объявлена",
  oNone: "Сейчас олимпиад нет.", oNoneT: "Олимпиад пока нет. Объявите первую выше.",
  st_soon: "Скоро", st_live: "Идёт сейчас", st_ended: "Завершена",
  oQ: "{n} вопросов", oMinN: "{n} минут", oPart: "Участников: {n}", oBy: "Учитель: {s}",
  oJoin: "Участвовать →", oCont: "Продолжить →", oRes: "Результаты", oDel: "Удалить", oDelQ: "Удалить олимпиаду? Результаты тоже удалятся.",
  oDone: "Вы ответили: {s} / {n}", oBack: "← Все олимпиады",
  oIntroH: "Правила", oIntro1: "{n} вопросов. В тестовых вопросах верный ответ только один.", oIntro2: "Время: {m} минут. Таймер начнётся после нажатия «Начать».",
  oIntro3: "Только одна попытка. Ответы сохраняются автоматически.", oIntro4: "Верные ответы покажут после окончания олимпиады.",
  oGo: "Начать →", oLeft: "Время", oAnswered: "Ответов: {a} / {n}", oSubmit: "Отправить", oSubmitQ: "Отправить ответы? Потом изменить нельзя.",
  oSubmitQ2: "Без ответа {n} вопросов. Всё равно отправить?", oTimeUp: "Время вышло — ответы отправлены.",
  oSoon: "Олимпиада начнётся {d}.", oEnded: "Олимпиада завершена.",
  oScore: "Ваш результат", oTime: "Время", oBoard: "Таблица победителей", oPlace: "Место", oName: "Имя", oPts: "Баллы", oSec: "Время",
  oNoBoard: "Таблица появится после окончания олимпиады ({d}).", oEmpty: "Пока никто не ответил.",
  oReview: "Разбор ответов", oYours: "Ваш ответ", oRight: "Верно", oRefresh: "Обновить", oQn: "Вопрос {i}", oPt: "1 балл",
  oErr: "Ошибка: {s}",
  oSrc: "Вопросы", oSrcBank: "Из банка курса (случайно)", oSrcOwn: "Свой тест", oQPh: "Напишите текст вопроса…", oOpt: "Ответ",
  oMarkRight: "Верный ответ", oRightHint: "Нажмите на букву, чтобы отметить верный ответ", oExplPh: "Пояснение (необязательно) — покажут ученикам после окончания",
  oResumeH: "Продолжение олимпиады", oAgree: "Я согласен(на), что камера будет включена во время олимпиады",
  oRuleCam: "Включится камера: лицо должно быть в кадре, смотрите на экран, посторонних быть не должно.", oRuleFs: "Олимпиада проходит в полноэкранном режиме.",
  oRuleNo: "Переход на другую вкладку, копирование/вставка, правая кнопка мыши и F12 запрещены.", oRuleMax: "После {m} предупреждений олимпиада завершится автоматически, ответы будут отправлены.",
  oRulePriv: "Видео не отправляется на сервер — только событие и маленький снимок при нарушении.",
  oCamDenied: "Без доступа к камере олимпиада не начнётся. Разрешите камеру в браузере и попробуйте снова.",
  oWarnN: "Предупреждение {n} из {m}", oFinish: "Полностью завершить олимпиаду", oFinishYes: "Да, завершить", oCancel: "Отмена",
  oNoReturn: "Вы больше не сможете вернуться. Вы уверены?", oAutoEnded: "Олимпиада завершена автоматически из-за нарушений. Ответы отправлены.",
  oEndedBy: "Олимпиада завершена автоматически после {n} нарушений.", oHadWarn: "Предупреждений: {n}", oRejected: "Ваш результат аннулирован учителем.",
  oAccepted: "Ваш результат подтверждён учителем.", oProctorH: "Контроль", oProctorP: "Участники и нарушения. Примите или аннулируйте результат — аннулированные не учитываются в таблице и рейтинге.",
  oEvents: "События", oAccept: "Принять", oReject: "Аннулировать", oInProgress: "решает…", oAuto: "завершена автоматически",
  oProctorOn: "Контроль камеры и браузера", oMaxV: "Лимит предупреждений",
  vFs: "Вышел из полноэкранного", vTab: "Другая вкладка/программа", vCopy: "Копирование/вставка", vDev: "F12 / Ctrl+U", vLook: "Отвернулся", vFace: "Лицо не видно", vMulti: "Посторонний в кадре", vCam: "Камера выключена",
  oIntroOpen: "Открытых вопросов: {k} — напишите ответ, после отправки его проверит AI.",
  oKindSingle: "Тестовый (4 ответа)", oKindOpen: "Открытый", oRef: "Эталонный ответ (для AI)", oRefPh: "Верный ответ или его ключевые пункты — AI сравнит с ним ответ ученика",
  oRefHint: "Ученик этот ответ не видит. AI проверяет смысл, а не слово в слово.", oPoints: "Баллы", oPtsN: "{n} балл.", oOpenPh: "Напишите свой ответ…",
  oAiH: "AI проверяет открытые ответы", oAiP: "Каждый ответ сравнивается с эталоном учителя — по одному.", oAiWait: "в очереди", oAiChecking: "AI проверяет…",
  oAiEmpty: "Нет ответа — 0", oAiOff: "AI был недоступен — сравнено с эталоном", oAiSay: "Проверка завершена. Вы набрали {s} из {n} баллов.",
  oAddQ: "Добавить вопрос", oDelQn: "Удалить", oQCount: "Всего: {n} вопросов", oUp: "Вверх", oDown: "Вниз",
});
applyStatic();

const root = document.getElementById("olyRoot");
const OID = Number(root.dataset.id) || 0;
let me = null;
const L = ["A", "B", "C", "D"];
const h = (tag, attrs, ...kids) => el(tag, attrs || {}, ...kids);
const fmtWhen = (ms) => fmtDate(ms, { short: true, time: true });
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const staff = () => me && ["teacher", "admin"].includes(me.role);
const localInput = (ms) => { const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60e3); return d.toISOString().slice(0, 16); };
const fail = (x) => root.replaceChildren(h("p", { class: "oly-err" }, t("oErr", { s: x.detail || x.message })));

// ── Рӯйхат ──
async function list() {
  document.body.classList.remove("oly-taking");
  const items = await apiGet("/api/olympiads");
  const head = h("header", { class: "oly-head" }, h("span", { class: "oly-script" }, t("oK")), h("h1", {}, t("oH")), h("p", { class: "oly-lead" }, t("oLead")));
  const parts = [head];
  if (staff()) parts.push(await createForm());
  parts.push(items.length ? h("div", { class: "oly-list" }, items.map(card)) : h("p", { class: "oly-empty" }, t(staff() ? "oNoneT" : "oNone")));
  root.replaceChildren(...parts);
}

function card(o) {
  const my = o.mine;
  let act;
  if (o.status === "live" && !my?.submitted && !staff()) act = h("a", { class: "oly-btn", href: `/olympiad/${o.id}` }, t(my ? "oCont" : "oJoin"));
  else act = h("a", { class: "oly-btn ghost", href: `/olympiad/${o.id}` }, t("oRes"));
  return h("article", { class: `oly-card ${o.status}` },
    h("div", { class: "oly-card-top" }, h("span", { class: `oly-st ${o.status}` }, t("st_" + o.status)), h("span", { class: "oly-subj" }, t(o.subject === "phys" ? "oPhys" : "oChem"))),
    h("h3", {}, o.title),
    h("p", { class: "oly-meta" }, `${t("oQ", { n: o.count })} · ${t("oMinN", { n: o.minutes })} · ${fmtWhen(o.starts_at)} — ${fmtWhen(o.ends_at)}`),
    h("p", { class: "oly-meta" }, `${t("oBy", { s: o.author })} · ${t("oPart", { n: o.participants })}`),
    my?.submitted ? h("p", { class: "oly-done" }, "✓ " + t("oDone", { s: my.score, n: o.count })) : null,
    h("div", { class: "oly-acts" }, act,
      staff() && (me.role === "admin" || o.author === me.name) ? h("button", { type: "button", class: "oly-btn danger", onclick: async () => {
        if (!confirm(t("oDelQ"))) return;
        try { await apiSend(`/api/olympiads/${o.id}`, {}, "DELETE"); list(); } catch (x) { alert(x.detail || x.message); }
      } }, t("oDel")) : null));
}

// Ду роҳ: саволҳо аз бонки курс (тасодуфӣ) ё тести худи муаллим (муҳаррири саволҳо)
const DRAFT = "omuz-oly-draft";
const blankQ = (kind = "single") => ({ kind, text: "", options: ["", "", "", ""], correct: null, reference: "", points: 1, explanation: "" });
async function createForm() {
  const mods = { chem: await apiGet("/api/modules?subject=chem"), phys: await apiGet("/api/modules?subject=phys") };
  const now = Date.now();
  let mode = "bank", custom;
  try { custom = JSON.parse(localStorage.getItem(DRAFT)) || []; } catch { custom = []; }
  if (custom.length) mode = "custom"; else custom = [blankQ()];
  const saveDraft = () => { try { localStorage.setItem(DRAFT, JSON.stringify(custom)); } catch { /* */ } };

  const f = h("form", { class: "oly-form", novalidate: true });
  const subj = h("select", { name: "subject" }, h("option", { value: "phys" }, t("oPhys")), h("option", { value: "chem" }, t("oChem")));
  const mod = h("select", { name: "module" });
  const fillMods = () => mod.replaceChildren(h("option", { value: "" }, t("oAll")), ...mods[subj.value].map((m) => h("option", { value: m.order }, `${m.order}. ${pick(m, "title")}`)));
  subj.addEventListener("change", fillMods); fillMods();
  const field = (label, input, cls) => h("label", { class: "oly-f" + (cls ? " " + cls : "") }, h("span", {}, label), input);
  const err = h("p", { class: "oly-err", role: "alert", hidden: true });

  // интихоби манбаъ
  const seg = h("div", { class: "oly-seg", role: "radiogroup", "aria-label": t("oSrc") });
  const modField = field(t("oMod"), mod), countField = field(t("oCount"), h("input", { name: "count", type: "number", min: 5, max: 40, value: 10 }));
  const editor = h("div", { class: "oly-editor" });
  function setMode(m) {
    mode = m;
    seg.replaceChildren(...[["bank", "oSrcBank"], ["custom", "oSrcOwn"]].map(([k, key]) =>
      h("button", { type: "button", role: "radio", "aria-checked": String(mode === k), class: mode === k ? "on" : "", onclick: () => setMode(k) }, t(key))));
    modField.hidden = countField.hidden = mode !== "bank";
    editor.hidden = mode !== "custom";
    if (mode === "custom") drawEditor();
  }

  // муҳаррири саволҳо
  function drawEditor(focusIdx) {
    const cards = custom.map((q, k) => {
      const ta = h("textarea", { rows: 2, maxlength: 1000, placeholder: t("oQPh") }); ta.value = q.text;
      ta.addEventListener("input", () => { q.text = ta.value; saveDraft(); });
      const opts = q.options.map((o, j) => {
        const inp = h("input", { maxlength: 300, placeholder: `${t("oOpt")} ${L[j]}` }); inp.value = o;
        inp.addEventListener("input", () => { q.options[j] = inp.value; saveDraft(); });
        const rb = h("button", { type: "button", class: "oly-ok" + (q.correct === j ? " on" : ""), "aria-pressed": String(q.correct === j), title: t("oMarkRight"),
          onclick: () => { q.correct = j; saveDraft(); drawEditor(); } }, q.correct === j ? "✓" : L[j]);
        return h("div", { class: "oly-eopt" + (q.correct === j ? " on" : "") }, rb, inp);
      });
      q.kind ??= "single";
      const kindSeg = h("div", { class: "oly-seg sm", role: "radiogroup" }, ...[["single", "oKindSingle"], ["open", "oKindOpen"]].map(([kk, key]) =>
        h("button", { type: "button", role: "radio", "aria-checked": String(q.kind === kk), class: q.kind === kk ? "on" : "", onclick: () => { q.kind = kk; saveDraft(); drawEditor(); } }, t(key))));
      const ref = h("textarea", { rows: 2, maxlength: 1000, placeholder: t("oRefPh") }); ref.value = q.reference || "";
      ref.addEventListener("input", () => { q.reference = ref.value; saveDraft(); });
      const ptsSel = h("select", { "aria-label": t("oPoints") }, ...[1, 2, 3, 4, 5, 10].map((v) => h("option", { value: v, selected: (q.points || 1) === v }, t("oPtsN", { n: v }))));
      ptsSel.addEventListener("change", () => { q.points = Number(ptsSel.value); saveDraft(); });
      const ex = h("textarea", { rows: 1, maxlength: 1000, placeholder: t("oExplPh") }); ex.value = q.explanation;
      ex.addEventListener("input", () => { q.explanation = ex.value; saveDraft(); });
      const tools = h("div", { class: "oly-etools" },
        k > 0 ? h("button", { type: "button", class: "oly-btn ghost sm", title: t("oUp"), onclick: () => { [custom[k - 1], custom[k]] = [custom[k], custom[k - 1]]; saveDraft(); drawEditor(); } }, "↑") : null,
        k < custom.length - 1 ? h("button", { type: "button", class: "oly-btn ghost sm", title: t("oDown"), onclick: () => { [custom[k + 1], custom[k]] = [custom[k], custom[k + 1]]; saveDraft(); drawEditor(); } }, "↓") : null,
        custom.length > 1 ? h("button", { type: "button", class: "oly-btn danger sm", onclick: () => { custom.splice(k, 1); saveDraft(); drawEditor(); } }, "✕ ", t("oDelQn")) : null);
      return h("article", { class: "oly-ecard", "data-i": k }, h("div", { class: "oly-q-top" }, h("span", { class: "oly-script sm" }, t("oQn", { i: k + 1 })), tools),
        kindSeg, ta,
        ...(q.kind === "open"
          ? [h("label", { class: "oly-f" }, h("span", {}, "🤖 ", t("oRef")), ref), h("small", { class: "oly-ehint" }, t("oRefHint")), h("label", { class: "oly-f oly-pts" }, h("span", {}, t("oPoints")), ptsSel)]
          : [h("small", { class: "oly-ehint" }, t("oRightHint")), h("div", { class: "oly-eopts" }, opts)]),
        ex);
    });
    editor.replaceChildren(...cards,
      h("div", { class: "oly-eadd" },
        h("button", { type: "button", class: "oly-btn ghost", disabled: custom.length >= 50 || null, onclick: () => { custom.push(blankQ()); saveDraft(); drawEditor(custom.length - 1); } }, "+ ", t("oAddQ")),
        h("span", { class: "oly-mut" }, t("oQCount", { n: custom.length }))));
    if (focusIdx != null) editor.querySelectorAll(".oly-ecard")[focusIdx]?.querySelector("textarea")?.focus();
  }

  f.append(
    field(t("oTitle"), h("input", { name: "title", maxlength: 80, placeholder: t("oTitlePh"), required: true })),
    h("div", { class: "oly-f" }, h("span", {}, t("oSrc")), seg),
    h("div", { class: "oly-row" }, field(t("oSubj"), subj), modField),
    editor,
    h("div", { class: "oly-row" }, countField, field(t("oMin"), h("input", { name: "minutes", type: "number", min: 3, max: 180, value: 15 }))),
    h("div", { class: "oly-row" },
      h("label", { class: "oly-check" }, h("input", { name: "proctor", type: "checkbox", checked: true }), h("span", {}, "🛡 ", t("oProctorOn"))),
      field(t("oMaxV"), h("input", { name: "max_violations", type: "number", min: 1, max: 10, value: 3 }))),
    h("div", { class: "oly-row" },
      field(t("oStart"), h("input", { name: "starts_at", type: "datetime-local", value: localInput(now) })),
      field(t("oEnd"), h("input", { name: "ends_at", type: "datetime-local", value: localInput(now + 2 * 3600e3) }))),
    err, h("button", { class: "oly-btn", type: "submit" }, t("oCreate")));
  setMode(mode);

  f.addEventListener("submit", async (e) => {
    e.preventDefault(); err.hidden = true;
    const body = { title: f.title.value, subject: f.subject.value, minutes: Number(f.minutes.value), proctor: f.proctor.checked, max_violations: Number(f.max_violations.value),
      starts_at: new Date(f.starts_at.value).toISOString(), ends_at: new Date(f.ends_at.value).toISOString() };
    if (mode === "custom") body.custom = custom.map((q) => (q.kind === "open"
      ? { kind: "open", text: q.text, reference: q.reference, points: q.points || 1, explanation: q.explanation }
      : { kind: "single", text: q.text, options: q.options, correct: q.correct, explanation: q.explanation }));
    else Object.assign(body, { module: f.module.value || null, count: Number(f.count.value) });
    try {
      await apiSend("/api/olympiads", body);
      if (mode === "custom") { try { localStorage.removeItem(DRAFT); } catch { /* */ } }
      list();
    } catch (x) {
      err.textContent = x.detail || x.message; err.hidden = false;
      if (x.field === "custom") { const c = editor.querySelectorAll(".oly-ecard")[x.index ?? 0]; c?.classList.add("bad"); c?.scrollIntoView({ block: "center", behavior: "smooth" }); }
      else if (x.field && f[x.field]) f[x.field].focus();
    }
  });
  return h("section", { class: "oly-new" }, h("span", { class: "oly-script" }, t("oNewK")), h("h2", {}, t("oNewH")), f);
}

// ── Як олимпиада ──
async function one() {
  const o = await apiGet(`/api/olympiads/${OID}`);
  const back = h("a", { class: "oly-back", href: "/olympiad" }, t("oBack"));
  const head = h("header", { class: "oly-head" }, back, h("span", { class: "oly-script" }, `${t(o.subject === "phys" ? "oPhys" : "oChem")} · ${t("st_" + o.status)}`), h("h1", {}, o.title),
    h("p", { class: "oly-meta" }, `${t("oQ", { n: o.count })} · ${t("oMinN", { n: o.minutes })} · ${fmtWhen(o.starts_at)} — ${fmtWhen(o.ends_at)}`));
  if (o.mine?.submitted || staff() || o.status === "ended") return results(o, head);
  if (o.status === "soon") return root.replaceChildren(head, h("p", { class: "oly-note" }, t("oSoon", { d: fmtWhen(o.starts_at) })));
  intro(o, head);
}

// Саҳифаи қоидаҳо: розигӣ → иҷозати камера → пурраэкран → оғоз (ё идома пас аз refresh)
function intro(o, head) {
  const resume = !!o.mine;
  if (o.proctor) window.OmuzProctor?.preload?.().catch(() => {}); // модели рӯй — ҳангоми хондани қоидаҳо
  const err = h("p", { class: "oly-err", role: "alert", hidden: true });
  const agree = h("input", { type: "checkbox", id: "olyAgree" });
  const go = h("button", { type: "button", class: "oly-btn lg", disabled: (o.proctor && !resume) || null }, t(resume ? "oCont" : "oGo"));
  agree.addEventListener("change", () => { go.disabled = !agree.checked; });
  go.addEventListener("click", async () => {
    err.hidden = true;
    if (!o.proctor) return take(o, head, null);
    // пурраэкран — ҳамон лаҳзаи пахш (браузер танҳо бо амали корбар иҷозат медиҳад)
    document.documentElement.requestFullscreen?.().catch(() => {});
    let stream;
    try { stream = await OmuzProctor.requestCamera(); }
    catch {
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      err.textContent = t("oCamDenied"); err.hidden = false; return;
    }
    take(o, head, stream);
  });
  const rules = [t("oIntro1", { n: o.count }), o.open ? "🤖 " + t("oIntroOpen", { k: o.open }) : null, t("oIntro2", { m: o.minutes }), t("oIntro3"), t("oIntro4")];
  if (o.proctor) rules.push("📷 " + t("oRuleCam"), "⛶ " + t("oRuleFs"), "🚫 " + t("oRuleNo"), "⚠ " + t("oRuleMax", { m: o.max_violations }), "🔒 " + t("oRulePriv"));
  root.replaceChildren(head, h("section", { class: "oly-intro" }, h("span", { class: "oly-script" }, t(resume ? "oResumeH" : "oIntroH")),
    h("ol", {}, rules.filter(Boolean).map((x) => h("li", {}, x))),
    o.proctor && !resume ? h("label", { class: "oly-agree", for: "olyAgree" }, agree, h("span", {}, t("oAgree"))) : null,
    err, go));
}

// Модали тасдиқ (на confirm(): он дар баъзе браузерҳо «blur» медиҳад)
function ask(text, okLabel) {
  return new Promise((done) => {
    window.OmuzProctor?.setIgnoreBlur?.(true);
    const close = (v) => { wrap.remove(); window.OmuzProctor?.setIgnoreBlur?.(false); done(v); };
    const wrap = h("div", { class: "oly-modal", role: "dialog", "aria-modal": "true" },
      h("div", { class: "oly-modal-box" }, h("p", {}, text),
        h("div", { class: "oly-acts" }, h("button", { type: "button", class: "oly-btn ghost", onclick: () => close(false) }, t("oCancel")),
          h("button", { type: "button", class: "oly-btn danger-solid", onclick: () => close(true) }, okLabel))));
    document.body.append(wrap);
    wrap.querySelector(".danger-solid").focus();
  });
}

async function take(o, head, stream) {
  document.body.classList.add("oly-taking"); // калкулятор ва ҷадвал — танҳо ҳангоми ҳал
  let data;
  try { data = await apiSend(`/api/olympiads/${o.id}/start`, { consent: !!stream }); }
  catch (x) { stream?.getTracks().forEach((tr) => tr.stop()); if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); return root.replaceChildren(head, h("p", { class: "oly-err" }, x.detail || x.message)); }
  const qs = data.questions, n = qs.length;
  const ans = qs.map((q) => (data.saved ? data.saved[q.i] : null) ?? null);
  const skew = Date.now() - data.now; // фарқи соати браузер ва сервер
  let sent = false, saveT = 0;
  const timer = h("b", { class: "oly-timer" }), count = h("span", {});
  const warnC = h("span", { class: "oly-warnc", hidden: !data.proctor || null });
  const setWarn = (c, m) => { warnC.textContent = "⚠ " + t("oWarnN", { n: c, m }); warnC.classList.toggle("hot", c > 0); };
  setWarn(data.violations || 0, data.max_violations || 3);
  const bar = h("div", { class: "oly-bar" }, h("span", {}, "⏱ ", t("oLeft"), " ", timer), count, warnC,
    h("button", { type: "button", class: "oly-btn danger-solid", onclick: () => submit(false) }, t("oFinish")));
  const payload = () => { const a = []; qs.forEach((q, k) => { a[q.i] = ans[k]; }); return a; };
  const upd = () => { count.textContent = t("oAnswered", { a: ans.filter((x) => x != null && x !== "").length, n }); };
  const saveNow = () => apiSend(`/api/olympiads/${o.id}/save`, { answers: payload() }).catch(() => {});
  const save = () => { clearTimeout(saveT); saveT = setTimeout(saveNow, 600); };
  const autosave = setInterval(saveNow, 12000); // ҳар 12 сония — агар интернет қатъ шавад, ҷавобҳо гум намешаванд
  const cards = qs.map((q, k) => {
    const top = h("div", { class: "oly-q-top" }, h("span", { class: "oly-script sm" }, t("oQn", { i: k + 1 })), h("small", {}, t("oPtsN", { n: q.points ?? 1 })),
      q.kind === "open" ? h("span", { class: "oly-kind" }, "🤖 ", t("oKindOpen")) : null);
    if (q.kind === "open") {
      const ta = h("textarea", { class: "oly-open", rows: 4, maxlength: 2000, placeholder: t("oOpenPh") }); ta.value = ans[k] || "";
      ta.addEventListener("input", () => { ans[k] = ta.value; upd(); save(); });
      return h("article", { class: "oly-q" }, top, h("p", { class: "oly-q-text" }, pick(q, "text")), ta);
    }
    const opts = pick(q, "options");
    const box = h("div", { class: "oly-opts", role: "radiogroup" });
    const draw = () => box.replaceChildren(...opts.map((txt, j) => h("button", { type: "button", role: "radio", "aria-checked": String(ans[k] === j),
      class: "oly-opt" + (ans[k] === j ? " on" : ""), onclick: () => { ans[k] = j; draw(); upd(); save(); } }, h("b", {}, L[j]), h("span", {}, txt))));
    draw();
    return h("article", { class: "oly-q" }, top, h("p", { class: "oly-q-text" }, pick(q, "text")), box);
  });
  root.replaceChildren(head, bar, ...cards, h("div", { class: "oly-end" }, h("button", { type: "button", class: "oly-btn lg danger-solid", onclick: () => submit(false) }, t("oFinish"))));
  upd();
  // пас аз refresh — ба ҳамон савол бармегардем
  const POS = `oly-pos-${o.id}`;
  try { const k = Number(sessionStorage.getItem(POS)); if (k > 0) cards[k]?.scrollIntoView({ block: "center" }); } catch { /* */ }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) try { sessionStorage.setItem(POS, String(cards.indexOf(e.target))); } catch { /* */ } }), { threshold: 0.6 });
  cards.forEach((c) => io.observe(c));
  if (data.proctor && stream) OmuzProctor.start({ oid: o.id, stream, count: data.violations || 0, max: data.max_violations || 3, getAnswers: payload,
    onUpdate: setWarn, onEnded: () => { sent = true; clearInterval(tick); clearInterval(autosave); io.disconnect(); alert(t("oAutoEnded")); one(); } });
  else if (data.proctor && !stream) { // ҳолати ғайриоддӣ: камера нест — ба саҳифаи қоидаҳо
    clearInterval(autosave); return intro(o, head);
  }
  async function submit(auto) {
    if (sent) return;
    if (!auto) {
      const miss = ans.filter((x) => x == null || x === "").length;
      if (!(await ask((miss ? t("oSubmitQ2", { n: miss }) + " " : "") + t("oNoReturn"), t("oFinishYes")))) return;
    }
    sent = true; clearInterval(tick); clearInterval(autosave); io.disconnect();
    window.OmuzProctor?.finish?.();
    try { sessionStorage.removeItem(POS); } catch { /* */ }
    try { await apiSend(`/api/olympiads/${o.id}/submit`, { answers: payload() }); } catch { /* сервер вақтро худаш месанҷад */ }
    if (auto) alert(t("oTimeUp"));
    one();
  }
  const tick = setInterval(() => {
    const left = Math.max(0, Math.round((data.deadline - (Date.now() - skew)) / 1000));
    timer.textContent = mmss(left); timer.classList.toggle("low", left <= 60);
    if (left <= 0) submit(true);
  }, 250);
}

const fp = (v) => String(v ?? 0).replace(".", ",");
async function results(o, head) {
  document.body.classList.remove("oly-taking");
  let r;
  try { r = await apiGet(`/api/olympiads/${o.id}/results`); } catch (x) { return root.replaceChildren(head, h("p", { class: "oly-note" }, x.status === 403 ? t("oNoBoard", { d: fmtWhen(o.ends_at) }) : x.message)); }
  const parts = [head];
  const scoreB = h("b", {}, `${fp(r.my?.score)} / ${r.total}`);
  if (r.my) parts.push(h("section", { class: "oly-score" }, h("span", { class: "oly-script" }, t("oScore")), scoreB, h("small", {}, `${t("oTime")}: ${mmss(r.my.seconds)}`),
    r.my.auto_ended ? h("p", { class: "oly-flag bad" }, "⛔ ", t("oEndedBy", { n: r.my.violations })) : r.my.violations ? h("p", { class: "oly-flag" }, "⚠ ", t("oHadWarn", { n: r.my.violations })) : null,
    r.my.verdict === "rejected" ? h("p", { class: "oly-flag bad" }, "✗ ", t("oRejected")) : r.my.verdict === "accepted" ? h("p", { class: "oly-flag ok" }, "✓ ", t("oAccepted")) : null));
  if (staff()) parts.push(await proctorPanel(o));

  // AI ҷавобҳои кушодаро як-як месанҷад
  let aiBox = null;
  if (r.my && r.open?.length) {
    const rows = r.open.map((x) => {
      const st = h("span", { class: "oly-ai-st" }), fb = h("p", { class: "oly-ai-fb" });
      const row = h("li", { class: "oly-ai-row" }, h("span", { class: "oly-script sm" }, t("oQn", { i: x.n })), st, fb);
      const show = (g) => {
        if (!g) { st.textContent = "⏳ " + t("oAiWait"); row.className = "oly-ai-row wait"; return; }
        row.className = "oly-ai-row " + (g.score >= g.max ? "ok" : g.score > 0 ? "half" : "no");
        st.textContent = g.empty ? t("oAiEmpty") : `${g.score >= g.max ? "✓" : g.score > 0 ? "◐" : "✗"} ${fp(g.score)} / ${g.max}`;
        fb.textContent = g.feedback || (g.ai === false && !g.empty ? t("oAiOff") : "");
      };
      show(x.grade);
      return { n: x.n, row, show, st };
    });
    const summary = h("div", { class: "oly-ai-sum", hidden: true });
    aiBox = h("section", { class: "oly-ai" }, h("div", { class: "oly-ai-head" }, h("span", { class: "oly-ai-ava", "aria-hidden": "true" }, "AI"),
      h("div", {}, h("h2", {}, t("oAiH")), h("p", { class: "oly-meta" }, t("oAiP")))), h("ol", { class: "oly-ai-list" }, rows.map((x) => x.row)), summary);
    parts.push(aiBox);
    const finishSay = (score) => {
      const txt = t("oAiSay", { s: fp(score), n: r.total });
      summary.replaceChildren(h("b", {}, "🎉 ", txt));
      summary.hidden = false; scoreB.textContent = `${fp(score)} / ${r.total}`;
      return txt;
    };
    if (r.my.pending > 0) {
      (async () => {
        for (let guard = 0; guard < 60; guard++) {
          const next = rows.find((x) => x.row.classList.contains("wait"));
          if (next) { next.st.textContent = "🤖 " + t("oAiChecking"); next.row.classList.add("now"); }
          let g;
          try { g = await apiSend(`/api/olympiads/${o.id}/grade-next`, {}); }
          catch (x) { if (x.status === 409) { await new Promise((ok) => setTimeout(ok, 1500)); continue; } if (next) next.st.textContent = "⚠ " + (x.detail || x.message); return; }
          if (g.n) { rows.find((x) => x.n === g.n)?.show(g); scoreB.textContent = `${fp(g.total_score)} / ${g.total_max}`; }
          if (g.done) { finishSay(g.total_score); return; }
        }
      })();
    } else finishSay(r.my.score);
  }

  if (r.board) {
    const tbl = h("table", { class: "oly-table" }, h("thead", {}, h("tr", {}, h("th", {}, t("oPlace")), h("th", {}, t("oName")), h("th", {}, t("oPts")), h("th", {}, t("oSec")))),
      h("tbody", {}, r.board.map((x) => h("tr", { class: x.me ? "me" : "" },
        h("td", {}, x.place <= 3 ? ["🥇", "🥈", "🥉"][x.place - 1] : String(x.place)),
        h("td", {}, x.name, x.login ? h("small", {}, " @" + x.login) : null),
        h("td", {}, `${fp(x.score)} / ${r.total}`, x.pending ? h("small", { title: t("oAiWait") }, " ⏳") : null), h("td", {}, mmss(x.seconds))))));
    parts.push(h("section", { class: "oly-boardwrap" }, h("div", { class: "oly-row-h" }, h("h2", {}, t("oBoard")),
      staff() ? h("button", { type: "button", class: "oly-btn ghost sm", onclick: one }, "↻ ", t("oRefresh")) : null),
      r.board.length ? tbl : h("p", { class: "oly-empty" }, t("oEmpty"))));
  } else parts.push(h("p", { class: "oly-note" }, t("oNoBoard", { d: fmtWhen(o.ends_at) })));
  if (r.review) parts.push(h("section", {}, h("h2", { class: "oly-h2" }, t("oReview")), ...r.review.map((q, k) => {
    const top = (mark) => h("div", { class: "oly-q-top" }, h("span", { class: "oly-script sm" }, t("oQn", { i: k + 1 })), h("small", {}, mark));
    if (q.kind === "open") {
      const g = q.grade;
      return h("article", { class: "oly-q" }, top(g ? `${fp(g.score)} / ${g.max}` : "⏳"), h("p", { class: "oly-q-text" }, pick(q, "text")),
        h("div", { class: "oly-cmp" }, h("div", {}, h("small", {}, t("oYours")), h("p", {}, q.mine || "—")), h("div", { class: "ref" }, h("small", {}, t("oRef")), h("p", {}, q.reference))),
        g?.feedback ? h("p", { class: "oly-expl" }, "🤖 ", g.feedback) : null, pick(q, "explanation") ? h("p", { class: "oly-expl" }, pick(q, "explanation")) : null);
    }
    const opts = pick(q, "options");
    return h("article", { class: "oly-q" }, top(q.mine === q.correct ? "✓ " + t("oRight") : "✗"),
      h("p", { class: "oly-q-text" }, pick(q, "text")),
      h("div", { class: "oly-opts" }, opts.map((txt, j) => h("div", { class: "oly-opt" + (j === q.correct ? " ok" : j === q.mine ? " no" : "") }, h("b", {}, L[j]), h("span", {}, txt)))),
      h("p", { class: "oly-expl" }, pick(q, "explanation")));
  })));
  root.replaceChildren(...parts);
}

// Панели назорат (муаллим/админ): иштирокчиён, қоидашиканиҳо, скриншотҳо, қарор
const VT = { fullscreen_exit: "vFs", tab_switch: "vTab", copy_paste: "vCopy", devtools: "vDev", look_away: "vLook", no_face: "vFace", multi_face: "vMulti", camera_off: "vCam" };
async function proctorPanel(o) {
  let d; try { d = await apiGet(`/api/olympiads/${o.id}/proctor`); } catch { return null; }
  const rows = d.rows.map((x) => {
    const events = h("div", { class: "pp-events", hidden: true });
    const verdict = h("div", { class: "pp-verdict" });
    const drawVerdict = () => verdict.replaceChildren(
      ...[["accepted", "oAccept", "ok"], ["rejected", "oReject", "no"]].map(([v, k, c]) => h("button", { type: "button", class: `pp-vb ${c}` + (x.verdict === v ? " on" : ""),
        onclick: async () => { const nv = x.verdict === v ? null : v; try { await apiSend(`/api/olympiads/${o.id}/verdict`, { user_id: x.user_id, verdict: nv }); x.verdict = nv; drawVerdict(); } catch (e) { alert(e.detail || e.message); } } }, t(k))));
    drawVerdict();
    const toggle = h("button", { type: "button", class: "oly-btn ghost sm", disabled: !x.violations || null, onclick: async () => {
      if (!events.hidden) { events.hidden = true; return; }
      const list = await apiGet(`/api/olympiads/${o.id}/violations/${x.user_id}`);
      events.replaceChildren(...list.map((v) => h("figure", { class: "pp-ev" },
        v.snap ? h("img", { src: `/api/olympiads/${o.id}/snap/${v.id}`, alt: "", loading: "lazy" }) : h("span", { class: "pp-nosnap" }, "—"),
        h("figcaption", {}, h("b", {}, t(VT[v.type] || v.type)), h("small", {}, fmtDate(v.at, { time: true, short: true }))))));
      events.hidden = false;
    } }, t("oEvents"));
    return h("div", { class: "pp-row" + (x.violations ? " warn" : "") + (x.verdict === "rejected" ? " rej" : "") },
      h("div", { class: "pp-main" }, h("b", {}, x.name, h("small", {}, " @" + x.login)),
        h("span", { class: "pp-score" }, x.submitted_at ? `${String(x.score ?? 0).replace(".", ",")} / ${d.total}` : t("oInProgress")),
        h("span", { class: "pp-v" + (x.violations ? " hot" : "") }, `⚠ ${x.violations} / ${d.max_violations}`, x.auto_ended ? h("small", {}, " · " + t("oAuto")) : null),
        toggle, verdict),
      events);
  });
  return h("section", { class: "oly-boardwrap pp" }, h("div", { class: "oly-row-h" }, h("h2", {}, "🛡 ", t("oProctorH"))),
    h("p", { class: "oly-meta" }, t("oProctorP")), rows.length ? h("div", { class: "pp-list" }, rows) : h("p", { class: "oly-empty" }, t("oEmpty")));
}

async function apiGet(path) {
  const r = await fetch(path);
  let d = null; try { d = await r.json(); } catch { /* */ }
  if (!r.ok) { const e = new Error(d?.detail || `${r.status}`); e.detail = d?.detail; e.status = r.status; throw e; }
  return d;
}

(async () => {
  try {
    me = (await apiGet("/api/auth/me")).user;
    if (!me) return (location.href = "/login?next=" + encodeURIComponent(location.pathname));
    await (OID ? one() : list());
  } catch (x) { fail(x); }
})();
document.addEventListener("langchange", () => { (OID ? one() : list()).catch(fail); });
