// Профили корбар: сабти ҷавобҳо ва натиҷаҳои тест, омор (имрӯз, силсилаи рӯзҳо, 30 рӯзи охир), олимпиадаҳо.
import { Router } from "express";
import { sql } from "./db.js";
import { needUser, publicUser } from "./auth.js";

const TZ = 5 * 3600e3; // Душанбе, UTC+5 (бе соати тобистона)
export const dayOf = (ms) => new Date(ms + TZ).toISOString().slice(0, 10);
const okSubj = (s) => s === "chem" || s === "phys";
const okPart = (n) => Number.isInteger(n) && n >= 1 && n <= 48;
const DAILY_CAP = 3000; // ҳимоя аз сабти беохир

export function profileRouter() {
  const r = Router();
  r.use(needUser);

  // Як ҷавоб: { subject, part, ok }
  r.post("/answer", (req, res) => {
    const { subject, part, ok } = req.body || {};
    if (!okSubj(subject) || !okPart(part) || typeof ok !== "boolean") return res.status(422).json({ detail: "Маълумот нодуруст" });
    const now = Date.now(), day = dayOf(now);
    const n = sql.prepare("SELECT COUNT(*) c FROM activity WHERE user_id = ? AND day = ?").get(req.user.id, day).c;
    if (n >= DAILY_CAP) return res.json({ ok: true, capped: true });
    sql.prepare("INSERT INTO activity (user_id, day, subject, part, ok, at) VALUES (?, ?, ?, ?, ?, ?)").run(req.user.id, day, subject, part, ok ? 1 : 0, now);
    res.json({ ok: true });
  });

  // Анҷоми тести қисм: { subject, part, score, total }
  r.post("/test", (req, res) => {
    const { subject, part, score, total } = req.body || {};
    if (!okSubj(subject) || !okPart(part) || !Number.isInteger(total) || total < 1 || total > 100 || !Number.isInteger(score) || score < 0 || score > total)
      return res.status(422).json({ detail: "Маълумот нодуруст" });
    sql.prepare(`INSERT INTO test_results (user_id, subject, part, best, last, total, tries, at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)
      ON CONFLICT(user_id, subject, part) DO UPDATE SET best = max(best, excluded.best), last = excluded.last, total = excluded.total, tries = tries + 1, at = excluded.at`)
      .run(req.user.id, subject, part, score, score, total, Date.now());
    res.json({ ok: true });
  });

  r.get("/profile", (req, res) => {
    const uid = req.user.id, now = Date.now(), today = dayOf(now);
    // 371 рӯзи охир (53 ҳафта — барои харитаи солона; бо рӯзҳои холӣ)
    const SPAN = 371, since = dayOf(now - (SPAN - 1) * 864e5);
    const rows = sql.prepare("SELECT day, COUNT(*) n, SUM(ok) ok FROM activity WHERE user_id = ? AND day >= ? GROUP BY day").all(uid, since);
    const byDay = new Map(rows.map((x) => [x.day, x]));
    const days = [];
    for (let i = SPAN - 1; i >= 0; i--) { const d = dayOf(now - i * 864e5); const x = byDay.get(d); days.push({ day: d, n: x?.n ?? 0, ok: x?.ok ?? 0 }); }
    // силсила: рӯзҳои пай дар пай бо фаъолият (то имрӯз ё дирӯз)
    const active = new Set(sql.prepare("SELECT DISTINCT day FROM activity WHERE user_id = ? AND day >= ?").all(uid, dayOf(now - 400 * 864e5)).map((x) => x.day));
    let streak = 0, k = active.has(today) ? 0 : 1;
    while (active.has(dayOf(now - k * 864e5))) { streak++; k++; }
    const tot = sql.prepare("SELECT COUNT(*) n, COALESCE(SUM(ok), 0) ok, COUNT(DISTINCT day) d FROM activity WHERE user_id = ?").get(uid);
    const best = sql.prepare("SELECT day, COUNT(*) n FROM activity WHERE user_id = ? GROUP BY day ORDER BY n DESC LIMIT 1").get(uid);
    const subj = {};
    for (const s of ["chem", "phys"]) {
      const a = sql.prepare("SELECT COUNT(*) n, COALESCE(SUM(ok), 0) ok FROM activity WHERE user_id = ? AND subject = ?").get(uid, s);
      const t = sql.prepare("SELECT COUNT(*) parts, COALESCE(SUM(best), 0) b, COALESCE(SUM(total), 0) t FROM test_results WHERE user_id = ? AND subject = ?").get(uid, s);
      subj[s] = { answers: a.n, correct: a.ok, parts: t.parts, best_pct: t.t ? Math.round(100 * t.b / t.t) : null };
    }
    const olys = sql.prepare(`SELECT o.id, o.title, o.subject, o.ends_at, a.score, a.submitted_at - a.started_at ms,
        o.questions qjson,
        (SELECT COUNT(*) + 1 FROM attempts b WHERE b.olympiad_id = a.olympiad_id AND b.submitted_at IS NOT NULL
           AND (b.score > a.score OR (b.score = a.score AND b.submitted_at - b.started_at < a.submitted_at - a.started_at))) place
      FROM attempts a JOIN olympiads o ON o.id = a.olympiad_id WHERE a.user_id = ? AND a.submitted_at IS NOT NULL ORDER BY a.submitted_at DESC LIMIT 20`).all(uid)
      .map((x) => ({ id: x.id, title: x.title, subject: x.subject, score: x.score, total: JSON.parse(x.qjson).reduce((s, q) => s + (q.points ?? 1), 0), seconds: Math.round(x.ms / 1000),
        place: x.ends_at < now ? x.place : null }));
    res.json({
      user: { ...publicUser(req.user), created_at: req.user.created_at },
      today: byDay.get(today)?.n ?? 0, streak, total: tot.n, correct: tot.ok, active_days: tot.d,
      best_day: best ? { day: best.day, n: best.n } : null, days, subjects: subj, olympiads: olys,
    });
  });
  return r;
}

// ═════════ Рейтинги умумӣ ═════════
// Хол = холҳои беҳтарини тестҳо (ҳар қисм як бор) + 5 × холҳои олимпиадаҳо.
// «Ин ҳафта»: ҷавобҳои дуруст дар 7 рӯз + 5 × холҳои олимпиадаҳои 7 рӯз. Танҳо хонандагон.
export const OLY_WEIGHT = 5;
export function ratingRouter() {
  const r = Router();
  r.use(needUser);
  r.get("/", (req, res) => {
    const period = req.query.period === "week" ? "week" : "all";
    const subject = ["chem", "phys"].includes(req.query.subject) ? req.query.subject : "all";
    const now = Date.now(), since = now - 7 * 864e5;
    const tests = period === "all"
      ? sql.prepare("SELECT user_id, SUM(best) s FROM test_results WHERE (? = 'all' OR subject = ?) GROUP BY user_id").all(subject, subject)
      : sql.prepare("SELECT user_id, SUM(ok) s FROM activity WHERE day >= ? AND (? = 'all' OR subject = ?) GROUP BY user_id").all(dayOf(since), subject, subject);
    const oly = sql.prepare(`SELECT a.user_id, SUM(a.score) s, COUNT(*) n FROM attempts a JOIN olympiads o ON o.id = a.olympiad_id
      WHERE a.submitted_at IS NOT NULL AND (a.verdict IS NULL OR a.verdict != 'rejected') AND (? = 'all' OR a.submitted_at >= ?) AND (? = 'all' OR o.subject = ?) GROUP BY a.user_id`)
      .all(period, since, subject, subject);
    const users = sql.prepare("SELECT id, name, created_at FROM users WHERE role = 'student'").all();
    const T = new Map(tests.map((x) => [x.user_id, x.s || 0])), O = new Map(oly.map((x) => [x.user_id, x]));
    const all = users.map((u) => {
      const t = T.get(u.id) || 0, o = O.get(u.id)?.s || 0;
      return { id: u.id, name: u.name, tests: t, oly: o, olys: O.get(u.id)?.n || 0, points: t + OLY_WEIGHT * o, since: u.created_at };
    }).filter((x) => x.points > 0)
      // холи баробар: аввал холи олимпиада бештар, баъд касе ки пештар бақайд гирифт
      .sort((a, b) => b.points - a.points || b.oly - a.oly || a.since - b.since);
    all.forEach((x, i) => { x.place = i + 1; });
    const mine = all.find((x) => x.id === req.user.id);
    const out = (x) => ({ place: x.place, uid: x.id, name: x.name, points: Math.round(x.points * 10) / 10, tests: x.tests, oly: x.oly, olys: x.olys, me: x.id === req.user.id });
    res.json({ period, subject, weight: OLY_WEIGHT, count: all.length, top: all.slice(0, 100).map(out), me: mine ? out(mine) : null, role: req.user.role });
  });
  return r;
}
