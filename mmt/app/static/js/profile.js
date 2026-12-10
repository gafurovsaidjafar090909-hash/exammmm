// Профил: маълумоти корбар, омор, диаграммаи «масъалаҳо дар рӯз» (30 рӯз), фанҳо ва олимпиадаҳо.
"use strict";
Object.assign(I18N.tj, {
  pfK: "Профили ман", pfSince: "Аз {d}", pfToday: "Имрӯз", pfTodayS: "масъала ҳал шуд", pfStreak: "Силсила", pfStreakS: "рӯз пай дар пай",
  pfTotal: "Ҳамагӣ", pfTotalS: "масъала ҳал шуд", pfAcc: "Дурустӣ", pfAccS: "{ok} аз {n} дуруст",
  pfChart: "Фаъолият дар як сол", pfYear: "{n} масъала дар як соли охир", pfChartS: "Ҳар катак — як рӯз: ҳар қадар масъала зиёдтар, ҳамон қадар ториктар",
  pfWd: ["Дш", "Сш", "Чш", "Пш", "Ҷм", "Шн", "Яш"], pfLess: "Кам", pfMore: "Бисёр", pfZero: "Масъала нест", pfTable: "Ҷадвал", pfGraph: "Диаграмма",
  pfDay: "Сана", pfN: "Масъала", pfOk: "Дуруст", pfBest: "Рӯзи беҳтарин: {d} — {n} масъала", pfEmpty: "Ҳанӯз масъала ҳал нашудааст. Аз курс тестеро кушоед — ҳар ҷавоб дар ин ҷо сабт мешавад.",
  pfTip: "{n} масъала · {ok} дуруст", pfSubj: "Фанҳо", pfAnswers: "Ҷавобҳо", pfParts: "Тестҳои анҷомшуда", pfAvg: "Холи беҳтарини миёна",
  pfOly: "Олимпиадаҳои ман", pfOlyNone: "Ҳанӯз дар олимпиада иштирок накардаед.", pfPlace: "{p}-ум ҷой", pfGo: "Ба курс →",
});
Object.assign(I18N.ru, {
  pfK: "Мой профиль", pfSince: "С {d}", pfToday: "Сегодня", pfTodayS: "задач решено", pfStreak: "Серия", pfStreakS: "дней подряд",
  pfTotal: "Всего", pfTotalS: "задач решено", pfAcc: "Точность", pfAccS: "{ok} из {n} верно",
  pfChart: "Активность за год", pfYear: "{n} задач за последний год", pfChartS: "Каждая клетка — день: чем больше задач, тем темнее",
  pfWd: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"], pfLess: "Меньше", pfMore: "Больше", pfZero: "Нет задач", pfTable: "Таблица", pfGraph: "Диаграмма",
  pfDay: "Дата", pfN: "Задач", pfOk: "Верно", pfBest: "Лучший день: {d} — {n} задач", pfEmpty: "Задач пока нет. Откройте тест в курсе — каждый ответ появится здесь.",
  pfTip: "{n} задач · {ok} верно", pfSubj: "Предметы", pfAnswers: "Ответов", pfParts: "Пройдено тестов", pfAvg: "Средний лучший балл",
  pfOly: "Мои олимпиады", pfOlyNone: "Вы ещё не участвовали в олимпиадах.", pfPlace: "{p}-е место", pfGo: "К курсу →",
});
applyStatic();

const root = document.getElementById("pfRoot");
const h = (tag, attrs, ...kids) => el(tag, attrs || {}, ...kids);
const loc = () => (LANG === "ru" ? "ru-RU" : "tg-TJ");
const dShort = (d) => fmtDate(new Date(d + "T12:00:00"), { short: true });
const SVGNS = "http://www.w3.org/2000/svg";
const sv = (tag, attrs = {}) => { const n = document.createElementNS(SVGNS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };
let data = null, showTable = false;

// Харитаи фаъолият (мисли GitHub): 53 ҳафта × 7 рӯз, ранги як тобиш — ҳар қадар масъала зиёд, ҳамон қадар торик
const LEVEL = (n) => (n === 0 ? 0 : n < 5 ? 1 : n < 10 ? 2 : n < 20 ? 3 : 4);
function chart(days) {
  const C = 13, G = 3, S = C + G, LX = 30, TY = 20;
  const wd = (d) => (new Date(d + "T12:00:00").getDay() + 6) % 7; // Душанбе = 0
  const off = wd(days[0].day), cols = Math.ceil((days.length + off) / 7);
  const W = LX + cols * S, H = TY + 7 * S;
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, class: "pf-heat", role: "img", "aria-label": t("pfChart") });
  const WD = t("pfWd");
  for (const r of [0, 2, 4]) { const tx = sv("text", { x: 0, y: TY + r * S + C - 2, class: "pf-ax" }); tx.textContent = WD[r]; svg.append(tx); }
  const tip = h("div", { class: "pf-tip", role: "status", hidden: true });
  let lastMonth = -1, lastCol = -9;
  days.forEach((d, i) => {
    const k = i + off, col = Math.floor(k / 7), row = k % 7, x = LX + col * S, y = TY + row * S;
    const dt = new Date(d.day + "T12:00:00");
    if (row === 0 || i === 0) { // номи моҳ дар сутуне, ки моҳ оғоз мешавад
      const m = dt.getMonth();
      if (m !== lastMonth && dt.getDate() <= 7 && col < cols - 1 && col - lastCol >= 3) {
        lastMonth = m; lastCol = col;
        const tx = sv("text", { x, y: 12, class: "pf-ax" }); tx.textContent = fmtMonth(dt); svg.append(tx);
      }
    }
    const cell = sv("rect", { x, y, width: C, height: C, rx: 3, class: `pf-c l${LEVEL(d.n)}` + (i === days.length - 1 ? " today" : ""), tabindex: d.n ? 0 : -1 });
    const show = () => {
      tip.replaceChildren(h("b", {}, d.n ? t("pfTip", { n: d.n, ok: d.ok }) : t("pfZero")), h("small", {}, fmtDate(dt, { weekday: true })));
      tip.hidden = false; tip.style.left = `${((x + C / 2) / W) * 100}%`; tip.style.top = `${(y / H) * 100}%`;
    };
    cell.addEventListener("pointerenter", show); cell.addEventListener("focus", show);
    cell.addEventListener("pointerleave", () => (tip.hidden = true)); cell.addEventListener("blur", () => (tip.hidden = true));
    svg.append(cell);
  });
  const legend = h("div", { class: "pf-legend", "aria-hidden": "true" }, h("span", {}, t("pfLess")),
    ...[0, 1, 2, 3, 4].map((l) => h("i", { class: `pf-c l${l}`, title: ["0", "1–4", "5–9", "10–19", "20+"][l] })), h("span", {}, t("pfMore")));
  return h("div", {}, h("div", { class: "pf-plot pf-scroll" }, svg, tip), legend);
}

function table(days) {
  return h("table", { class: "oly-table pf-table" }, h("thead", {}, h("tr", {}, h("th", {}, t("pfDay")), h("th", {}, t("pfN")), h("th", {}, t("pfOk")))),
    h("tbody", {}, [...days].reverse().filter((d) => d.n).map((d) => h("tr", {}, h("td", {}, dShort(d.day)), h("td", {}, String(d.n)), h("td", {}, String(d.ok))))));
}

function render() {
  const p = data, u = p.user;
  const pct = p.total ? Math.round(100 * p.correct / p.total) : null;
  const tile = (k, v, s, cls) => h("div", { class: "pf-tile " + (cls || "") }, h("small", {}, k), h("b", {}, v), h("span", {}, s));
  const head = h("header", { class: "pf-head" },
    h("span", { class: "pf-ava", "aria-hidden": "true" }, (u.name[0] || "?").toUpperCase()),
    h("div", {}, h("span", { class: "oly-script" }, t("pfK")), h("h1", {}, u.name),
      h("p", { class: "oly-meta" }, `@${u.login} · ${t("role_" + u.role)} · ${t("pfSince", { d: fmtDate(u.created_at, { year: true }) })}`)));
  const tiles = h("div", { class: "pf-tiles" },
    tile(t("pfToday"), String(p.today), t("pfTodayS"), "c1"), tile(t("pfStreak"), `${p.streak} 🔥`, t("pfStreakS"), "c2"),
    tile(t("pfTotal"), String(p.total), t("pfTotalS"), "c3"), tile(t("pfAcc"), pct == null ? "—" : pct + "%", t("pfAccS", { ok: p.correct, n: p.total }), "c4"));
  const toggle = h("button", { type: "button", class: "oly-btn ghost sm", onclick: () => { showTable = !showTable; render(); } }, t(showTable ? "pfGraph" : "pfTable"));
  const chartCard = h("section", { class: "pf-card" },
    h("div", { class: "oly-row-h" }, h("div", {}, h("h2", {}, t("pfYear", { n: p.days.reduce((a, d) => a + d.n, 0) })), h("p", { class: "oly-meta" }, t("pfChartS"))), p.total ? toggle : null),
    p.total ? (showTable ? table(p.days) : chart(p.days)) : h("p", { class: "oly-empty" }, t("pfEmpty"), " ", h("a", { href: "/course" }, t("pfGo"))),
    p.best_day ? h("p", { class: "oly-meta pf-best" }, "🏅 ", t("pfBest", { d: dShort(p.best_day.day), n: p.best_day.n })) : null);
  const subj = h("section", { class: "pf-subjs" }, ...["phys", "chem"].map((s) => {
    const x = p.subjects[s], acc = x.answers ? Math.round(100 * x.correct / x.answers) : 0;
    return h("article", { class: "pf-card pf-subj" }, h("span", { class: "oly-script sm" }, t(s === "phys" ? "subjPhys" : "subjChem")),
      h("dl", {}, h("dt", {}, t("pfAnswers")), h("dd", {}, `${x.answers} · ${acc}%`),
        h("dt", {}, t("pfParts")), h("dd", {}, `${x.parts} / 48`), h("dt", {}, t("pfAvg")), h("dd", {}, x.best_pct == null ? "—" : x.best_pct + "%")),
      h("div", { class: "h2-bar pf-pbar" }, h("i", { style: `width:${Math.round(100 * x.parts / 48)}%` })));
  }));
  const olys = h("section", { class: "pf-card" }, h("h2", {}, t("pfOly")),
    p.olympiads.length ? h("ul", { class: "pf-olys" }, p.olympiads.map((o) => h("li", {},
      h("a", { href: `/olympiad/${o.id}` }, o.title), h("span", {}, `${o.score} / ${o.total}`), o.place ? h("span", { class: "pf-place" }, o.place <= 3 ? ["🥇", "🥈", "🥉"][o.place - 1] + " " : "", t("pfPlace", { p: o.place })) : h("span", {}))))
      : h("p", { class: "oly-empty" }, t("pfOlyNone")));
  root.replaceChildren(head, tiles, chartCard, h("h2", { class: "oly-h2" }, t("pfSubj")), subj, olys);
}

(async () => {
  try {
    const r = await fetch("/api/me/profile");
    if (r.status === 401) return (location.href = "/login?next=/profile");
    data = await r.json(); render();
  } catch (x) { root.replaceChildren(h("p", { class: "oly-err" }, String(x.message || x))); }
})();
document.addEventListener("langchange", () => data && render());
