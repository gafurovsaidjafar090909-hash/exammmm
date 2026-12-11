// Рейтинги умумии хонандагон: шоҳсупа (1–3), ҷадвал (то 100), ҷои худи корбар.
"use strict";
Object.assign(I18N.tj, {
  rtK: "Мусобиқаи доимӣ", rtH: "Рейтинг", rtLead: "Кӣ аз ҳама бештар ҳал кардааст? Хол аз натиҷаҳои беҳтарини тестҳо ва олимпиадаҳо ҷамъ мешавад.",
  rtAll: "Ҳамаи вақт", rtWeek: "Ин ҳафта", rtSubjAll: "Ҳарду фан", rtChem: "Химия", rtPhys: "Физика",
  rtPlace: "Ҷой", rtName: "Ном", rtTests: "Тестҳо", rtOly: "Олимпиада", rtPts: "Хол",
  rtMe: "Ҷои шумо: {p} аз {n}", rtMeNone: "Шумо ҳанӯз дар рейтинг нестед — тестеро ҳал кунед, то хол гиред.", rtStaff: "Муаллимон ва админҳо дар рейтинг иштирок намекунанд.",
  rtEmpty: "Ҳанӯз касе хол нагирифтааст.", rtHowH: "Хол чӣ тавр ҳисоб мешавад?",
  rtHowAll: "Холҳои беҳтарини ҳар тести қисм (такрори ҳамон тест холро зиёд намекунад) + {w} × холҳои олимпиадаҳо.",
  rtHowWeek: "Ҷавобҳои дуруст дар тестҳо дар 7 рӯзи охир + {w} × холҳои олимпиадаҳои ҳамин 7 рӯз.",
  rtPtsN: "{n} хол", rtYou: "шумо", rtMeK: "Ҷои шумо", rtOf: "аз {n}", rtPtsW: "хол",
});
Object.assign(I18N.ru, {
  rtK: "Постоянное соревнование", rtH: "Рейтинг", rtLead: "Кто решил больше всех? Баллы складываются из лучших результатов тестов и олимпиад.",
  rtAll: "За всё время", rtWeek: "Эта неделя", rtSubjAll: "Оба предмета", rtChem: "Химия", rtPhys: "Физика",
  rtPlace: "Место", rtName: "Имя", rtTests: "Тесты", rtOly: "Олимпиады", rtPts: "Баллы",
  rtMe: "Ваше место: {p} из {n}", rtMeNone: "Вас пока нет в рейтинге — решите тест, чтобы получить баллы.", rtStaff: "Учителя и админы в рейтинге не участвуют.",
  rtEmpty: "Пока никто не набрал баллов.", rtHowH: "Как считаются баллы?",
  rtHowAll: "Лучшие баллы за тест каждой части (повтор того же теста баллы не добавляет) + {w} × баллы олимпиад.",
  rtHowWeek: "Верные ответы в тестах за последние 7 дней + {w} × баллы олимпиад за эти 7 дней.",
  rtPtsN: "{n} балл.", rtYou: "вы", rtMeK: "Ваше место", rtOf: "из {n}", rtPtsW: "баллов",
});
applyStatic();

const root = document.getElementById("rtRoot");
const h = (tag, attrs, ...kids) => el(tag, attrs || {}, ...kids);
const fp = (v) => String(v ?? 0).replace(".", ",");
let state = { period: "all", subject: "all" }, data = null;

function seg(key, opts) {
  return h("div", { class: "oly-seg rt-seg", role: "radiogroup" }, ...opts.map(([v, label]) =>
    h("button", { type: "button", role: "radio", "aria-checked": String(state[key] === v), class: state[key] === v ? "on" : "",
      onclick: () => { state[key] = v; load(); } }, t(label))));
}

// ранги доимии аватар барои ҳар корбар (аз рӯи id)
const AVA = ["#4338ca", "#2f7a55", "#b4532a", "#a5731b", "#3a5fc4", "#7a3f9a", "#2f8a8a", "#b03a5b"];
const avaColor = (x) => AVA[(x.uid ?? [...x.name].reduce((s, c) => s + c.codePointAt(0), 0)) % AVA.length];
const ava = (x, cls = "") => h("span", { class: "rt-ava " + cls, style: `--ac:${avaColor(x)}`, "aria-hidden": "true" }, (x.name[0] || "?").toUpperCase());
const medal = (place) => h("span", { class: `rt-medal m${place}`, "aria-hidden": "true" }, h("i"), h("b"));

function render() {
  const d = data, staffRole = ["teacher", "admin"].includes(d.role);
  const meCard = staffRole ? h("div", { class: "rt-mecard note" }, t("rtStaff"))
    : d.me ? h("div", { class: "rt-mecard" }, ava(d.me), h("div", {}, h("small", {}, t("rtMeK")), h("b", {}, String(d.me.place), h("span", {}, " " + t("rtOf", { n: d.count })))),
        h("div", { class: "rt-mepts" }, h("b", {}, fp(d.me.points)), h("small", {}, t("rtPtsW"))))
    : h("div", { class: "rt-mecard note" }, t("rtMeNone"));
  const head = h("header", { class: "rt-head" },
    h("div", {}, h("span", { class: "oly-script" }, t("rtK")), h("h1", {}, t("rtH")), h("p", { class: "oly-lead" }, t("rtLead"))), meCard);
  const filters = h("div", { class: "rt-filters" },
    seg("period", [["all", "rtAll"], ["week", "rtWeek"]]), seg("subject", [["all", "rtSubjAll"], ["phys", "rtPhys"], ["chem", "rtChem"]]));
  const parts = [head, filters];
  if (!d.top.length) parts.push(h("p", { class: "oly-empty" }, t("rtEmpty")));
  else {
    const top3 = d.top.slice(0, 3);
    const pod = h("section", { class: "rt-stage" }, h("div", { class: "rt-podium" }, ...[1, 0, 2].filter((i) => top3[i]).map((i) => {
      const x = top3[i];
      return h("div", { class: `rt-pod p${x.place}` + (x.me ? " me" : "") },
        medal(x.place), ava(x, "rt-ring"),
        h("b", {}, x.name, x.me ? h("small", {}, ` (${t("rtYou")})`) : null), h("span", { class: "rt-pts" }, t("rtPtsN", { n: fp(x.points) })),
        h("div", { class: "rt-step" }, String(x.place)));
    })));
    const rows = h("div", { class: "rt-rows", role: "table", "aria-label": t("rtH") },
      h("div", { class: "rt-row rt-th", role: "row" }, ...["rtPlace", "rtName", "rtTests", "rtOly", "rtPts"].map((k, i) => h("span", { role: "columnheader", class: i > 1 ? "num" : "" }, t(k)))),
      ...d.top.map((x) => h("div", { class: "rt-row" + (x.me ? " me" : ""), role: "row" },
        h("span", { role: "cell" }, h("i", { class: `rt-place p${Math.min(x.place, 4)}` }, String(x.place))),
        h("span", { role: "cell", class: "rt-who" }, ava(x, "sm"), h("b", {}, x.name), x.me ? h("em", {}, t("rtYou")) : null),
        h("span", { role: "cell", class: "num" }, fp(x.tests)),
        h("span", { role: "cell", class: "num" }, x.olys ? `${fp(x.oly)} × ${d.weight}` : "—"),
        h("span", { role: "cell", class: "num rt-ptsv" }, fp(x.points)))));
    parts.push(pod, h("section", { class: "rt-tablecard" }, rows));
  }
  parts.push(h("details", { class: "rt-how" }, h("summary", {}, h("span", {}, t("rtHowH")), h("i", { "aria-hidden": "true" }, "+")),
    h("p", {}, t(d.period === "week" ? "rtHowWeek" : "rtHowAll", { w: d.weight }))));
  root.replaceChildren(...parts);
}

async function load() {
  try {
    const r = await fetch(`/api/rating?period=${state.period}&subject=${state.subject}`);
    if (r.status === 401) return (location.href = "/login?next=/rating");
    data = await r.json(); render();
  } catch (x) { root.replaceChildren(h("p", { class: "oly-err" }, String(x.message || x))); }
}
load();
document.addEventListener("langchange", () => data && render());
