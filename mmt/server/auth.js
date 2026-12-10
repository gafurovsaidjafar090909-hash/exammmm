// Бақайдгирӣ, воридшавӣ, сессияҳо ва нақшҳо (student / teacher / admin).
//  • парол: scrypt + намаки тасодуфӣ (node:crypto), ҳеҷ гоҳ дар шакли кушода нигоҳ дошта намешавад
//  • сессия: токени тасодуфӣ дар cookie-и httpOnly; дар база танҳо ҳеши он
//  • ҳимоя аз CSRF: SameSite=Lax + танҳо JSON + санҷиши Origin
//  • маҳдудияти кӯшишҳои воридшавӣ (дар хотира)
import crypto from "node:crypto";
import { Router } from "express";
import { sql } from "./db.js";

const COOKIE = "omuz_sid";
const SESSION_DAYS = 30;
const ROLES = ["student", "teacher", "admin"];

// ── парол ──
function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}
function checkPassword(pw, stored) {
  const [alg, s, k] = String(stored).split("$");
  if (alg !== "scrypt" || !s || !k) return false;
  const key = Buffer.from(k, "base64");
  const got = crypto.scryptSync(pw, Buffer.from(s, "base64"), key.length, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(key, got);
}
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");

// ── cookie ──
function readCookie(req, name) {
  for (const part of (req.headers.cookie || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}
function setSession(req, res, userId) {
  const token = crypto.randomBytes(32).toString("base64url");
  const exp = Date.now() + SESSION_DAYS * 864e5;
  sql.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(sha(token), userId, exp);
  const secure = req.secure ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secure}`);
}
function clearSession(req, res) {
  const t = readCookie(req, COOKIE);
  if (t) sql.prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha(t));
  res.setHeader("Set-Cookie", `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

export const publicUser = (u) => u && { id: u.id, name: u.name, login: u.login, role: u.role };

/** Корбари ҷориро ба req.user мегузорад (ё null). */
export function sessionMiddleware(req, _res, next) {
  req.user = null;
  const t = readCookie(req, COOKIE);
  if (t) {
    const row = sql.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
                             WHERE s.token_hash = ? AND s.expires_at > ?`).get(sha(t), Date.now());
    if (row) req.user = row;
  }
  next();
}

/** Барои дархостҳои тағйирдиҳанда: танҳо JSON ва аз ҳамин сайт (ҳимоя аз CSRF). */
export function sameOrigin(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const hasBody = Number(req.headers["content-length"] || 0) > 0 || !!req.headers["transfer-encoding"];
  if (hasBody && !req.is("application/json")) return res.status(415).json({ detail: "JSON лозим аст" });
  const origin = req.headers.origin;
  if (origin) {
    let host; try { host = new URL(origin).host; } catch { host = ""; }
    if (host !== req.headers.host) return res.status(403).json({ detail: "Манбаи дархост нодуруст" });
  }
  next();
}

export const needUser = (req, res, next) => req.user ? next() : res.status(401).json({ detail: "Аввал ворид шавед" });
export const needRole = (...roles) => (req, res, next) =>
  !req.user ? res.status(401).json({ detail: "Аввал ворид шавед" })
  : roles.includes(req.user.role) ? next() : res.status(403).json({ detail: "Иҷозат нест" });

// ── маҳдудияти кӯшишҳо: 10 кӯшиш дар 15 дақиқа барои ҳар IP+логин ──
const tries = new Map();
function limited(key) {
  const now = Date.now(), win = 15 * 60e3;
  const list = (tries.get(key) || []).filter((t) => now - t < win);
  list.push(now); tries.set(key, list);
  if (tries.size > 5000) for (const [k, v] of tries) if (!v.some((t) => now - t < win)) tries.delete(k);
  return list.length > 10;
}

const LOGIN_RE = /^[a-zA-Z0-9_.-]{3,32}$/;
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

export function authRouter() {
  const r = Router();

  r.get("/me", (req, res) => res.json({ user: publicUser(req.user) }));

  r.post("/register", (req, res) => {
    const name = clean(req.body?.name), login = clean(req.body?.login), pw = String(req.body?.password ?? "");
    if (name.length < 2 || name.length > 60) return res.status(422).json({ detail: "Ном бояд 2–60 ҳарф бошад", field: "name" });
    if (!LOGIN_RE.test(login)) return res.status(422).json({ detail: "Логин: 3–32 ҳарфи лотинӣ, рақам ё _ . -", field: "login" });
    if (pw.length < 6 || pw.length > 128) return res.status(422).json({ detail: "Парол бояд ақаллан 6 аломат бошад", field: "password" });
    if (limited("reg:" + req.ip)) return res.status(429).json({ detail: "Кӯшишҳо зиёд шуданд. Баъдтар кӯшиш кунед." });
    if (sql.prepare("SELECT 1 FROM users WHERE login = ?").get(login)) return res.status(409).json({ detail: "Ин логин банд аст", field: "login" });
    const info = sql.prepare("INSERT INTO users (name, login, pass, role, created_at) VALUES (?, ?, ?, 'student', ?)")
      .run(name, login, hashPassword(pw), Date.now());
    setSession(req, res, Number(info.lastInsertRowid));
    res.status(201).json({ user: publicUser(sql.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid)) });
  });

  r.post("/login", (req, res) => {
    const login = clean(req.body?.login), pw = String(req.body?.password ?? "");
    if (limited("login:" + req.ip + ":" + login.toLowerCase())) return res.status(429).json({ detail: "Кӯшишҳо зиёд шуданд. 15 дақиқа сабр кунед." });
    const u = sql.prepare("SELECT * FROM users WHERE login = ?").get(login);
    if (!u || !checkPassword(pw, u.pass)) return res.status(401).json({ detail: "Логин ё парол нодуруст аст" });
    setSession(req, res, u.id);
    res.json({ user: publicUser(u) });
  });

  r.post("/logout", (req, res) => { clearSession(req, res); res.json({ ok: true }); });

  return r;
}

// ── Админ: рӯйхати корбарон ва иваз кардани нақш ──
export function adminRouter() {
  const r = Router();
  r.use(needRole("admin"));

  r.get("/users", (req, res) => {
    const q = clean(req.query.q).toLowerCase();
    const rows = sql.prepare(`SELECT id, name, login, role, created_at FROM users
      WHERE (? = '' OR lower(name) LIKE ? OR lower(login) LIKE ?) ORDER BY role = 'student', created_at DESC LIMIT 500`)
      .all(q, `%${q}%`, `%${q}%`);
    res.json(rows);
  });

  r.post("/users/:id/role", (req, res) => {
    const id = Number(req.params.id), role = req.body?.role;
    if (!ROLES.includes(role)) return res.status(422).json({ detail: "Нақш нодуруст" });
    if (id === req.user.id && role !== "admin") return res.status(422).json({ detail: "Нақши худро гирифта наметавонед" });
    const info = sql.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, id);
    if (!info.changes) return res.status(404).json({ detail: "Корбар ёфт нашуд" });
    res.json(publicUser(sql.prepare("SELECT * FROM users WHERE id = ?").get(id)));
  });
  return r;
}
