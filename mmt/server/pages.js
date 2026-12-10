// Саҳифаҳои HTML (Nunjucks — ҳамон синтаксиси Jinja2). Матнҳо ба ду забон дар static/js/common.js.
import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import nunjucks from "nunjucks";
import { ROOT } from "./content.js";
import { sendGz } from "./gzip.js";

const APP_DIR = path.join(ROOT, "app");
const STATIC_DIR = path.join(APP_DIR, "static");
const LAB_HTML = path.join(STATIC_DIR, "lab", "index.html");         // сохта мешавад: npm run build:labs (аз labs/chem/src)
const PHYSLAB_HTML = path.join(STATIC_DIR, "physlab", "index.html"); // сохта мешавад: npm run build:labs (аз labs/phys/src)
const FLAMELAB_HTML = path.join(STATIC_DIR, "flamelab", "index.html"); // сохта мешавад: npm run build:flame (аз labs/flame/src)

/** Суроғаи файли статикӣ бо версия (?v=вақти тағйир), то браузер нусхаи кӯҳнаро нигоҳ надорад. */
function asset(p) {
  let v = 0;
  try { v = Math.floor(fs.statSync(path.join(STATIC_DIR, p)).mtimeMs / 1000); } catch { /* */ }
  return `/static/${p}?v=${v}`;
}

export function setupTemplates(app) {
  const env = nunjucks.configure(path.join(APP_DIR, "templates"), {
    autoescape: true, express: app, noCache: process.env.NODE_ENV !== "production",
  });
  env.addGlobal("asset", asset);
  app.set("view engine", "html");
}

/** Танҳо суроғаҳои дохилӣ (на «//evil.com») — барои ?next= пас аз воридшавӣ. */
export function safeNext(n) { return typeof n === "string" && /^\/(?!\/)[^\s]*$/.test(n) ? n : "/"; }

export function pagesRouter() {
  const r = Router();
  // Корбари ҷорӣ ба ҳамаи шаблонҳо (барои сарлавҳа: «Ворид шудан» ё номи корбар)
  const render = (res, name, ctx) => res.render(name, { ...ctx, me: res.req.user ? { name: res.req.user.name, role: res.req.user.role } : null });
  // Курси ММТ танҳо барои корбарони воридшуда; лабораторияҳои 3D барои ҳама кушодаанд
  const needLogin = (req, res, next) => req.user ? next() : res.redirect(302, "/login?next=" + encodeURIComponent(req.originalUrl));
  const notFound = (res, msg) => res.status(404).json({ detail: msg });

  function partNumber(req, res) {
    const n = Number(req.params.n);
    if (!Number.isInteger(n) || n < 1 || n > 48) { notFound(res, "Қисм ёфт нашуд / Часть не найдена"); return null; }
    return n;
  }

  r.get("/", (_req, res) => render(res, "home.html", { page: "home", subject: null }));
  // Муаллими AI — саҳифаи алоҳида (чат, овоз, расми муаллима)
  r.get("/ai", (_req, res) => render(res, "ai.html", { page: "ai", subject: null }));
  // Воридшавӣ / бақайдгирӣ, олимпиадаҳо, панели админ
  r.get("/login", (req, res) => req.user ? res.redirect(302, safeNext(req.query.next)) : render(res, "login.html", { page: "login", subject: null, mode: "login" }));
  r.get("/register", (req, res) => req.user ? res.redirect(302, safeNext(req.query.next)) : render(res, "login.html", { page: "login", subject: null, mode: "register" }));
  r.get("/olympiad", needLogin, (_req, res) => render(res, "olympiad.html", { page: "olympiad", subject: null }));
  r.get("/olympiad/:id", needLogin, (req, res) => render(res, "olympiad.html", { page: "olympiad", subject: null, oid: Number(req.params.id) || 0 }));
  r.get("/rating", needLogin, (_req, res) => render(res, "rating.html", { page: "rating", subject: null }));
  r.get("/profile", needLogin, (_req, res) => render(res, "profile.html", { page: "profile", subject: null }));
  r.get("/admin", needLogin, (req, res) => req.user.role === "admin" ? render(res, "admin.html", { page: "admin", subject: null }) : res.redirect(302, "/"));

  // Саҳифаҳои курс барои ҳар фан: химия — бе пешванд (/course), физика — /physics/course
  for (const [subject, prefix] of [["chem", ""], ["phys", "/physics"]]) {
    const ctx = { subject, base: prefix };
    r.use([`${prefix}/course`, `${prefix}/day`], needLogin);
    r.get(`${prefix}/course`, (_req, res) => render(res, "course.html", { page: "course", ...ctx }));
    r.get(`${prefix}/day/:n`, (req, res) => {
      const n = partNumber(req, res); if (n == null) return;
      render(res, "day.html", { page: "day", day: n, ...ctx });
    });
    r.get(`${prefix}/day/:n/lecture`, (req, res) => {
      const n = partNumber(req, res); if (n == null) return;
      render(res, "lecture.html", { page: "lecture", day: n, ...ctx });
    });
    // Тести қисм: ҳамаи саволҳо (дар синф + хонагӣ) дар як тест
    r.get(`${prefix}/day/:n/test`, (req, res) => {
      const n = partNumber(req, res); if (n == null) return;
      render(res, "quiz.html", { page: "quiz", day: n, ...ctx });
    });
  }

  // Лабораторияи физикаи 3D (?sec=…, ?exp=…, ?day=… дар худи саҳифа хонда мешаванд)
  r.get("/physics/lab", (_req, res) => {
    if (fs.existsSync(PHYSLAB_HTML)) return (sendGz(_req, res, PHYSLAB_HTML) || res.sendFile(PHYSLAB_HTML));
    render(res, "physlab.html", { page: "lab", subject: "phys", base: "/physics" });
  });
  r.get("/physics", (_req, res) => res.redirect(307, "/?subject=phys"));

  // Лабораторияи 3D: санҷиши шӯъла ва кислота/ишқор (?tab=2 — титронӣ)
  r.get("/lab/flame", (_req, res) => {
    if (!fs.existsSync(FLAMELAB_HTML)) return notFound(res, "Лаборатория сохта нашудааст: аввал npm run build:flame-ро иҷро кунед");
    (sendGz(_req, res, FLAMELAB_HTML) || res.sendFile(FLAMELAB_HTML));
  });

  // Лабораторияи 3D-и химия (?preset=na_water&day=24)
  r.get("/lab", (_req, res) => {
    if (!fs.existsSync(LAB_HTML)) return notFound(res, "Лаборатория сохта нашудааст: аввал npm run build:labs-ро иҷро кунед");
    (sendGz(_req, res, LAB_HTML) || res.sendFile(LAB_HTML));
  });

  return r;
}

export { STATIC_DIR };
