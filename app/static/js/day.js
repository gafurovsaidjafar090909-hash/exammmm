// Саҳифаи қисм (услуби «харитаи курс»): паҳлӯ бо қисмҳои модул, сарлавҳа ва пайраҳаи 3 қадам — лексия, лаборатория, тест.
"use strict";

const N = Number(document.getElementById("dayRoot").dataset.day);
LastDay.set(N);
let day = null, list = [], modules = [], labs = [], qCount = { class: 0, home: 0 };
// Рӯзҳои физика → таҷрибаи лабораторияи 3D
const PHYS_LAB = { 1: "uniform", 2: "uniform", 3: "projectile", 12: "projectile", 32: "pendulum", 40: "pendulum" };
Object.assign(I18N.tj, { stepLabPhys: "Таҷриба дар лабораторияи 3D", physExp_uniform: "Ҳаракати мунтазам ва вохӯрии ду ҷисм",
  physExp_projectile: "Партофтан бо кунҷ ба уфуқ", physExp_pendulum: "Пандули математикӣ",
  dpMap: "Харитаи модул", dpOf: "{a} аз {b} қисм", dpHome: "Асосӣ", dpCourse: { phys: "Курси физика", chem: "Курси химия" },
  dpLeadPre: "Дар ин қисм:", dpSlides: "{n} слайд", dpQs: "{n} савол", dpMod: "Модули {n}",
  dpStart: "Дарсро оғоз кунед", dpTest: "Ба тест гузаштан", dpPathK: "бо пайраҳа равед", dpPathH: "Харитаи қисм",
  dpLgDone: "иҷро шуд", dpLgCur: "аз ин ҷо сар кунед", dpLgNext: "дар пеш", dpHere: "аз ин ҷо сар кунед", dpOpen: "Кушодан",
  dpFinish: "Қисми навбатӣ", dpOther: "Модулҳои дигар", dpPart: "қисм" });
Object.assign(I18N.ru, { stepLabPhys: "Опыт в 3D-лаборатории", physExp_uniform: "Равномерное движение и встреча двух тел",
  physExp_projectile: "Бросок под углом к горизонту", physExp_pendulum: "Математический маятник",
  dpMap: "Карта модуля", dpOf: "{a} из {b} частей", dpHome: "Главная", dpCourse: { phys: "Курс физики", chem: "Курс химии" },
  dpLeadPre: "В этой части:", dpSlides: "{n} слайдов", dpQs: "{n} вопросов", dpMod: "Модуль {n}",
  dpStart: "Начать урок", dpTest: "Перейти к тесту", dpPathK: "идите по тропинке", dpPathH: "Карта части",
  dpLgDone: "выполнено", dpLgCur: "начните отсюда", dpLgNext: "впереди", dpHere: "начните отсюда", dpOpen: "Открыть",
  dpFinish: "Следующая часть", dpOther: "Другие модули", dpPart: "ч." });

applyStatic(); // калидҳои нав барои [data-i18n]-и саҳифа
const $id = (id) => document.getElementById(id);

// Қадамҳо: се корт дар як қатор — рақам, нишона, ҳолат, ном, шарҳ ва тугма
function node(i, s, isCur) {
  const st = s.done ? "done" : isCur ? "cur" : s.href ? "next" : "off";
  const pill = { done: t("dpLgDone"), cur: t("dpLgCur"), next: t("dpLgNext"), off: t("noContent") }[st];
  return el("div", { class: `dp-step ${st}` },
    el("div", { class: "dp-step-top" },
      el("span", { class: "dp-num", "aria-hidden": "true" }, s.done ? "✓" : String(i + 1)),
      el("span", { class: "dp-ico", "aria-hidden": "true" }, s.icon),
      el("span", { class: "dp-pill" }, pill)),
    el("b", {}, s.title), el("small", {}, s.sub),
    s.href ? el("a", { class: `dp-btn ${isCur ? "green" : "ghost"} sm`, href: s.href }, t("dpOpen"), " →") : null);
}

function render() {
  const s = SUBJECT(), mod = modules.find((m) => m.order === day.module_order) || { day_numbers: [N] };
  const P = Progress.all(), isDone = (n) => !!(P[n] && P[n].test);
  const p = Progress.day(N), short = list.find((d) => d.number === N) || {};
  const nQ = qCount.class + qCount.home;
  document.title = pick(day, "title") + " · IlmuAmal.tj";

  // ── Паҳлӯ: қисмҳои ҳамин модул ──
  const ns = mod.day_numbers, done = ns.filter(isDone).length;
  // Харитаи модул: дар компютер — паҳлӯи кушода; дар телефон — дар поён, печонидашуда (<details>)
  const side = $id("dpSide");
  const wide = matchMedia("(min-width: 1001px)").matches;
  side.replaceChildren(
    el("summary", {}, el("span", {}, el("span", { class: "dp-script sm" }, "🗺 " + t("dpMap")), el("h3", {}, pick(mod, "title"))),
      el("small", { class: "dp-mut" }, t("dpOf", { a: done, b: ns.length }))),
    el("div", { class: "dp-body" },
      el("span", { class: "dp-script sm dp-wide" }, "🗺 " + t("dpMap")),
      el("h3", { class: "dp-wide" }, pick(mod, "title")),
      el("div", { class: "dp-bar" }, el("i", { style: `width:${Math.round(100 * done / ns.length)}%` })),
      el("small", { class: "dp-mut dp-wide" }, t("dpOf", { a: done, b: ns.length })),
      el("ol", { class: "dp-tree" }, ns.map((n) => {
        const d = list.find((x) => x.number === n) || {};
        return el("li", { class: (n === N ? "on" : "") + (isDone(n) ? " ok" : "") },
          el("a", { href: `${BASE()}/day/${n}`, "aria-current": n === N ? "page" : null }, el("span", { class: "dp-code" }, partCode(n)), pick(d, "title")));
      })),
      el("small", { class: "dp-mut dp-other" }, t("dpOther")),
      el("div", { class: "dp-mods" }, modules.filter((m) => m.order !== day.module_order).map((m) =>
        el("a", { href: `${BASE()}/course#m${m.order}` }, el("span", {}, String(m.order).padStart(2, "0")), pick(m, "title"))))));
  if (wide) side.open = true;

  // ── Пайраҳаи болоӣ ва сарлавҳа ──
  $id("dpCrumbs").replaceChildren(el("a", { href: "/" }, t("dpHome")), el("span", {}, "/"),
    el("a", { href: `${BASE()}/course` }, t("dpCourse")[s]), el("span", {}, "/"),
    el("a", { href: `${BASE()}/course#m${day.module_order}` }, t("dpMod", { n: day.module_order })), el("span", {}, "/"),
    el("b", {}, partCode(N)));
  $id("dayKicker").textContent = `${t("dpMod", { n: day.module_order })} · ${pick(mod, "title")}`;
  $id("dayTitle").textContent = pick(day, "title");
  const tops = day.slides.slice(0, 4).map((x) => pick(x, "title")).filter(Boolean);
  $id("dpLead").textContent = tops.length ? `${t("dpLeadPre")} ${tops.join(" · ")}${day.slides.length > 4 ? " …" : ""}` : "";
  $id("dpMeta").replaceChildren(
    el("span", {}, "⚑ ", t("dpMod", { n: day.module_order })),
    day.slides.length ? el("span", {}, "▤ ", t("dpSlides", { n: day.slides.length })) : null,
    nQ ? el("span", {}, "✎ ", t("dpQs", { n: nQ })) : null);
  const lecHref = day.slides.length ? `${BASE()}/day/${N}/lecture` : null, testHref = nQ ? `${BASE()}/day/${N}/test` : null;
  $id("dpActions").replaceChildren(
    day.type !== "mock" && lecHref ? el("a", { class: "dp-btn green lg", href: lecHref }, t("dpStart"), " →") : null,
    testHref ? el("a", { class: "dp-btn ghost lg", href: testHref }, "✎ ", t(day.type === "mock" ? "stepMock" : "dpTest")) : null);
  const cover = $id("dpCover");
  cover.replaceChildren(el("div", { class: "dp-cover-card" },
    el("span", { class: "dp-cover-n" }, partCode(N)),
    chemTile(dayToken(N), { mod: day.module_order, size: 96 }),
    el("b", {}, pick(mod, "title")),
    el("span", { class: "dp-script sm" }, t("dpMod", { n: day.module_order }))),
    el("span", { class: "dp-spark a" }, "✦"), el("span", { class: "dp-spark b" }, "✦"));

  // ── Қадамҳо ──
  const steps = [];
  if (day.type !== "mock") {
    steps.push({ icon: "📖", title: t(day.type === "review" ? "stepSummary" : "stepLecture"),
      sub: day.slides.length ? t("slidesN", { n: day.slides.length }) : t("noContent"), href: lecHref, done: !!p.lectureDone });
    if (s === "phys") {
      const exp = PHYS_LAB[N];
      steps.push({ icon: "🧲", title: t("stepLabPhys"), sub: exp ? t("physExp_" + exp) : t("freeLabSub"),
        href: exp ? `/physics/lab?exp=${exp}&day=${N}` : `/physics/lab?day=${N}` });
    } else {
      steps.push({ icon: "🧪", title: t("stepLab"),
        sub: day.lab_preset ? (labs.length ? labs.map((r) => pick(r, "title")).join(" · ") : day.lab_keys.join(" · ")) : t("freeLabSub"),
        href: day.lab_preset ? `/lab?preset=${day.lab_preset}&day=${N}` : `/lab?day=${N}` });
    }
  }
  let tsub = nQ ? t("questionsN", { n: nQ }) : t("noContent");
  if (p.test) tsub += ` · ${t("lastResult")}: ${p.test.score} / ${p.test.total}`;
  steps.push({ icon: day.type === "mock" ? "🏁" : "✏️", title: t(day.type === "mock" ? "stepMock" : "stepTest"), sub: tsub, href: testHref, done: !!p.test });
  const curI = steps.findIndex((x) => !x.done && x.href);
  const nodes = steps.map((x, i) => node(i, x, i === curI));
  if (N < 48) nodes.push(el("a", { class: "dp-goal", href: `${BASE()}/day/${N + 1}` }, el("span", { class: "dp-trophy", "aria-hidden": "true" }, "🏆"),
    el("span", { class: "dp-script" }, t("dpFinish") + " →")));
  if (!short.ready) nodes.push(el("p", { class: "dp-mut" }, t("noContent")));
  $id("steps").replaceChildren(...nodes);

  const prev = $id("prevDay"), next = $id("nextDay");
  prev.href = `${BASE()}/day/${N - 1}`; prev.hidden = N <= 1;
  next.href = `${BASE()}/day/${N + 1}`; next.hidden = N >= 48;
}

(async () => {
  try {
    [day, list, modules] = await Promise.all([api(`/api/days/${N}`), api("/api/days"), api("/api/modules")]);
    const s = list.find((d) => d.number === N);
    qCount = { class: s.class_questions, home: s.home_questions };
    labs = await Promise.all(day.lab_keys.map((k) => api(`/api/lab/${k}`))).catch(() => []);
  } catch { return showError($id("steps")); }
  render();
})();
document.addEventListener("langchange", () => day && render());
