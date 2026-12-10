// Саҳифаи воридшавӣ / бақайдгирӣ
"use strict";
Object.assign(I18N.tj, {
  auK: "Хуш омадед", auTitleLogin: "Ворид шудан", auTitleReg: "Бақайдгирӣ",
  auLeadLogin: "Барои дидани курси ММТ, тестҳо ва олимпиадаҳо ворид шавед.", auLeadReg: "Ҳисоби нав созед — ройгон. Пешрафти шумо нигоҳ дошта мешавад.",
  auTabLogin: "Ворид шудан", auTabReg: "Бақайдгирӣ", auName: "Ном ва насаб", auLogin: "Логин", auPass: "Парол",
  auLoginHint: "3–32 ҳарфи лотинӣ, рақам ё _ . -", auPassHint: "Ақаллан 6 аломат",
  auBtnLogin: "Ворид шудан →", auBtnReg: "Сохтани ҳисоб →", auWait: "Интизор шавед…",
  auNote: "Лабораторияҳои 3D бе ворид шудан ҳам кушодаанд.",
  auSideK: "Пас аз ворид шудан", auS1: "48 қисми химия ва 48 қисми физика", auS2: "Тестҳо бо шарҳи ҳар ҷавоб",
  auS3: "Олимпиадаҳо байни ҳамаи хонандагон", auS4: "Муаллими AI бо овоз", auNet: "Хатои пайваст. Боз кӯшиш кунед.",
});
Object.assign(I18N.ru, {
  auK: "Добро пожаловать", auTitleLogin: "Вход", auTitleReg: "Регистрация",
  auLeadLogin: "Войдите, чтобы открыть курс НЦТ, тесты и олимпиады.", auLeadReg: "Создайте аккаунт — бесплатно. Ваш прогресс будет сохраняться.",
  auTabLogin: "Вход", auTabReg: "Регистрация", auName: "Имя и фамилия", auLogin: "Логин", auPass: "Пароль",
  auLoginHint: "3–32 латинских буквы, цифры или _ . -", auPassHint: "Не меньше 6 символов",
  auBtnLogin: "Войти →", auBtnReg: "Создать аккаунт →", auWait: "Подождите…",
  auNote: "3D-лаборатории открыты и без входа.",
  auSideK: "После входа", auS1: "48 частей по химии и 48 по физике", auS2: "Тесты с разбором каждого ответа",
  auS3: "Олимпиады среди всех учеников", auS4: "AI-учитель с голосом", auNet: "Ошибка соединения. Попробуйте ещё раз.",
});
applyStatic();

(() => {
  const root = document.getElementById("auRoot"), reg = root.dataset.mode === "register";
  const form = document.getElementById("auForm"), err = document.getElementById("auErr"), btn = document.getElementById("auSubmit");
  const next = new URLSearchParams(location.search).get("next") || "/";
  const safe = /^\/(?!\/)/.test(next) ? next : "/";
  for (const id of ["tabLogin", "tabReg"]) { const a = document.getElementById(id); a.href += location.search; }
  document.getElementById(reg ? "tabReg" : "tabLogin").classList.add("on");
  document.getElementById("fName").hidden = !reg;
  document.getElementById("hLogin").hidden = document.getElementById("hPass").hidden = !reg;
  form.password.autocomplete = reg ? "new-password" : "current-password";
  const label = () => {
    document.getElementById("auTitle").textContent = t(reg ? "auTitleReg" : "auTitleLogin");
    document.getElementById("auLead").textContent = t(reg ? "auLeadReg" : "auLeadLogin");
    btn.textContent = t(reg ? "auBtnReg" : "auBtnLogin");
  };
  label(); document.addEventListener("langchange", label);
  (reg ? form.name : form.login).focus();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    err.hidden = true; form.querySelectorAll(".bad").forEach((n) => n.classList.remove("bad"));
    btn.disabled = true; btn.textContent = t("auWait");
    const body = { login: form.login.value.trim(), password: form.password.value };
    if (reg) body.name = form.name.value.trim();
    try {
      await apiSend(reg ? "/api/auth/register" : "/api/auth/login", body);
      location.href = safe;
    } catch (x) {
      err.textContent = x.detail || t("auNet"); err.hidden = false;
      if (x.field && form[x.field]) { form[x.field].classList.add("bad"); form[x.field].focus(); }
      btn.disabled = false; label();
    }
  });
})();
