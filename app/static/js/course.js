// Саҳифаи «Курси ММТ»: мавзӯъҳо аз рӯи модулҳо ва қисмҳо, филтри модулҳо, пешрафти синф,
// банери ҳолати презентатсия ва банери тести намунавӣ (қисми ниҳоӣ). Ягон қисм қулф намешавад.
"use strict";

let modules = [], days = [], filter = 0; // 0 = ҳамаи модулҳо
const MOCK_DAY = 48;

function isDone(n) {
  const p = Progress.day(n);
  return !!(p.lectureDone || p.test);
}

function dayCard(d, last) {
  const p = Progress.day(d.number);
  const tag = d.type === "review" ? el("span", { class: "dtag review" }, `🔁 ${t("reviewTag")}`)
    : d.lab_preset ? el("span", { class: "dtag lab" }, `🧪 ${t("labTag")}`) : null;
  const current = d.number === last;
  // Тамға (дарси ҷорӣ / такрор / лаборатория) ҳамеша дар поён — рақами қисм ҳамеша дар кунҷи рост-боло
  const badge = current ? el("span", { class: "dtag cur" }, t("currentTag")) : tag;
  const foot = d.ready
    ? [d.slide_count ? el("span", {}, `📖 ${d.slide_count}`) : null,
       el("span", {}, p.test ? `✏️ ${p.test.score}/${p.test.total}` : `✏️ ${d.class_questions + d.home_questions}`)]
    : [el("span", { class: "wait" }, t("notReady"))];
  return el("a", { class: "dcard" + (d.ready ? "" : " not-ready") + (current ? " current" : ""), href: `${BASE()}/day/${d.number}` },
    el("span", { class: "dcard-top" },
      chemTile(dayToken(d.number), { mod: d.module_order, size: 52 }),
      el("span", { class: "mono dnum" }, partCode(d.number))),
    el("strong", { class: "serif dtitle" }, pick(d, "title")),
    el("span", { class: "dbadge" }, badge),
    el("span", { class: "dfoot" }, foot,
      el("span", { class: "darrow" + (isDone(d.number) ? " done" : "") }, isDone(d.number) ? "✓" : "→")),
  );
}

function mockBanner(d) {
  return el("section", { class: "banner mock" },
    el("div", { class: "banner-body" },
      el("small", { class: "kicker light" }, t("mockKicker")),
      el("strong", { class: "serif big" }, t("mockTitle")),
      el("span", {}, t("mockText")),
      el("span", { class: "mock-stats" },
        el("span", {}, el("b", {}, "18"), t("mockS1")),
        el("span", {}, el("b", {}, "2"), t("mockS2")),
        el("span", {}, el("b", {}, "7"), t("mockS3")))),
    el("div", { class: "mock-cta" },
      el("a", { class: "btn cyan", href: `${BASE()}/day/${MOCK_DAY}` }, `${t("mockBtn")} →`),
      d && !d.ready ? el("small", {}, t("notReady")) : null));
}

function renderTabs() {
  const tab = (val, label) => el("button", {
    type: "button", role: "tab", class: "tab" + (filter === val ? " on" : ""), "aria-selected": String(filter === val),
    onclick: () => { filter = val; render(); },
  }, label);
  document.getElementById("tabs").replaceChildren(
    tab(0, t("allModules")),
    ...modules.map((m) => {
      return tab(m.order, t("moduleShort", { n: m.order }));
    }));
}

function renderProgress() {
  const done = days.filter((d) => isDone(d.number)).length;
  const pct = Math.round((done / days.length) * 100);
  document.getElementById("ring").style.setProperty("--p", pct);
  document.getElementById("ringPct").textContent = `${pct}%`;
  document.getElementById("ringN").textContent = t("progressN", { a: done, b: days.length });
}

function renderHead() {
  const phys = SUBJECT() === "phys";
  document.querySelector(".course-head h1").textContent = t(phys ? "courseTitlePhys" : "courseTitleChem");
  document.querySelector(".course-head p").textContent = t(phys ? "courseLeadPhys" : "courseLead");
}

function render() {
  renderHead();
  renderTabs();
  renderProgress();
  const byNum = Object.fromEntries(days.map((d) => [d.number, d]));
  const last = LastDay.get();
  const out = [];
  modules.forEach((m, i) => {
    if (filter && filter !== m.order) return;
    const ns = m.day_numbers.filter((n) => n !== MOCK_DAY);
    out.push(el("section", { class: "module", id: `m${m.order}`, style: `--mc:${MODULE_COLORS[i % MODULE_COLORS.length]}` },
      el("div", { class: "mhead" },
        el("span", { class: "mbadge" }, String(m.order).padStart(2, "0")),
        el("div", { class: "mhead-t" },
          el("small", { class: "kicker" }, t("module", { n: m.order })),
          el("h2", { class: "serif" }, pick(m, "title"))),
        (() => { // пешрафти модул: «3 / 12» + навор
          const done = ns.filter(isDone).length, pct = ns.length ? Math.round(100 * done / ns.length) : 0;
          return el("div", { class: "mprog", title: t("progressN", { a: done, b: ns.length }) },
            el("span", { class: "mprog-n" }, el("b", {}, String(done)), ` / ${ns.length}`),
            el("span", { class: "mprog-bar", role: "progressbar", "aria-valuenow": pct, "aria-valuemin": 0, "aria-valuemax": 100, "aria-label": t("daysN", { n: ns.length }) },
              el("i", { style: `width:${pct}%` })));
        })()),
      el("div", { class: "dgrid" }, ns.map((n) => dayCard(byNum[n], last)))));
  });
  if (!filter || filter === modules.length) out.push(mockBanner(byNum[MOCK_DAY]));
  document.getElementById("modules").replaceChildren(...out);
}

(async () => {
  try { [modules, days] = await Promise.all([api("/api/modules"), api("/api/days")]); }
  catch { return showError(document.getElementById("modules")); }
  const h = Number((location.hash.match(/^#m(\d)$/) || [])[1]);
  if (h >= 1 && h <= modules.length) filter = h;
  render();
})();
document.addEventListener("langchange", () => modules.length && render());
