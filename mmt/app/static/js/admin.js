// Панели админ: рӯйхати корбарон ва иваз кардани нақш (хонанда → муаллим → админ)
"use strict";
Object.assign(I18N.tj, { adK: "Идоракунӣ", adH: "Панели админ", adLead: "Хонандаро муаллим кунед — муаллим метавонад олимпиада эълон кунад.",
  adSearch: "Ҷустуҷӯ аз рӯи ном ё логин…", adName: "Ном", adLogin: "Логин", adRole: "Нақш", adSince: "Сана", adN: "Ҳамагӣ: {n}", adSaved: "Нигоҳ дошта шуд" });
Object.assign(I18N.ru, { adK: "Управление", adH: "Панель админа", adLead: "Сделайте ученика учителем — учитель может объявлять олимпиады.",
  adSearch: "Поиск по имени или логину…", adName: "Имя", adLogin: "Логин", adRole: "Роль", adSince: "Дата", adN: "Всего: {n}", adSaved: "Сохранено" });
applyStatic();
(() => {
  const q = document.getElementById("admQ"), body = document.getElementById("admBody"), cnt = document.getElementById("admCount");
  const ph = () => { q.placeholder = t("adSearch"); };
  let timer = 0;
  async function load() {
    const r = await fetch("/api/admin/users?q=" + encodeURIComponent(q.value.trim()));
    if (!r.ok) { body.replaceChildren(el("tr", {}, el("td", { colspan: 4 }, String(r.status)))); return; }
    const users = await r.json();
    cnt.textContent = t("adN", { n: users.length });
    body.replaceChildren(...users.map((u) => {
      const sel = el("select", { "aria-label": t("adRole") }, ...["student", "teacher", "admin"].map((x) => el("option", { value: x, selected: u.role === x }, t("role_" + x))));
      const ok = el("span", { class: "adm-ok", hidden: true }, "✓");
      sel.addEventListener("change", async () => {
        try { await apiSend(`/api/admin/users/${u.id}/role`, { role: sel.value }); ok.hidden = false; setTimeout(() => (ok.hidden = true), 1500); }
        catch (x) { alert(x.detail || x.message); sel.value = u.role; return; }
        u.role = sel.value;
      });
      return el("tr", {}, el("td", {}, u.name), el("td", {}, "@" + u.login), el("td", { class: "adm-role " + u.role }, sel, ok),
        el("td", {}, fmtDate(u.created_at, { year: true, short: true })));
    }));
  }
  q.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(load, 250); });
  ph(); document.addEventListener("langchange", () => { ph(); load(); });
  load();
})();
