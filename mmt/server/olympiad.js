// Олимпиадаҳо: муаллим месозад, ҳамаи хонандагон дар як вақт ҳал мекунанд.
//  • саволҳо: тестӣ (4 ҷавоб) ва кушода (ҷавоби матнӣ — AI бо ҷавоби намунавӣ муқоиса мекунад)
//  • саволҳо ҳангоми сохтан нусха мешаванд — ҷавобҳои дуруст ба браузер фиристода намешаванд
//  • ҳар хонанда як кӯшиш; вақт ва хол дар сервер ҳисоб мешаванд
//  • натиҷаҳо: муаллим/админ ҳамеша; хонандагон — пас аз анҷоми олимпиада
import crypto from "node:crypto";
import { Router } from "express";
import { sql } from "./db.js";
import { needUser, needRole } from "./auth.js";
import { gradeOpen } from "./ai.js";

const GRACE = 30e3; // 30 сония барои таъхири шабака
// Навъҳои қоидашиканӣ (назорати браузер ва камера)
const VTYPES = ["fullscreen_exit", "tab_switch", "copy_paste", "devtools", "look_away", "no_face", "multi_face", "camera_off"];
const SNAP_MAX = 80_000; // ҳадди скриншоти JPEG (байт)
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const isOpen = (q) => q.kind === "open";
const pts = (q) => q.points ?? 1;
const maxTotal = (qs) => qs.reduce((s, q) => s + pts(q), 0);

function status(o, now = Date.now()) { return now < o.starts_at ? "soon" : now < o.ends_at ? "live" : "ended"; }

function brief(o, user) {
  const qs = JSON.parse(o.questions);
  const my = user && sql.prepare("SELECT started_at, deadline, submitted_at, score, pending, violations, auto_ended, verdict FROM attempts WHERE olympiad_id = ? AND user_id = ?").get(o.id, user.id);
  const n = sql.prepare("SELECT COUNT(*) c FROM attempts WHERE olympiad_id = ? AND submitted_at IS NOT NULL").get(o.id).c;
  const author = sql.prepare("SELECT name FROM users WHERE id = ?").get(o.created_by);
  return { id: o.id, title: o.title, subject: o.subject, module: o.module, minutes: o.minutes, starts_at: o.starts_at, ends_at: o.ends_at,
    count: qs.length, total: maxTotal(qs), open: qs.filter(isOpen).length, status: status(o), participants: n, author: author?.name ?? "",
    proctor: !!o.proctor, max_violations: o.max_violations ?? 3,
    mine: my ? { started_at: my.started_at, deadline: my.deadline, submitted: !!my.submitted_at, score: my.score, pending: my.pending,
      violations: my.violations ?? 0, auto_ended: !!my.auto_ended, verdict: my.verdict ?? null } : null };
}

// Саволҳо барои хонанда — бе ҷавоби дуруст, ҷавоби намунавӣ ва шарҳ
const forStudent = (qs, order) => order.map((i) => ({ i, kind: isOpen(qs[i]) ? "open" : "single", points: pts(qs[i]),
  text_tj: qs[i].text_tj, text_ru: qs[i].text_ru, options_tj: qs[i].options_tj ?? null, options_ru: qs[i].options_ru ?? null }));

function cleanAnswers(qs, ans) {
  return qs.map((q, i) => {
    const v = Array.isArray(ans) ? ans[i] : null;
    if (isOpen(q)) { const t = typeof v === "string" ? v.trim().slice(0, 2000) : ""; return t || null; }
    return Number.isInteger(v) && v >= 0 && v <= 3 ? v : null;
  });
}

// Фиристодан: саволҳои тестӣ фавран; кушодаҳо — «дар навбат» барои AI (холӣ — 0 хол)
function finish(att, qs, answers, now) {
  const a = cleanAnswers(qs, answers);
  let sc = 0, pending = 0;
  const grades = qs.map((q, i) => {
    if (!isOpen(q)) { if (a[i] === q.correct) sc += pts(q); return null; }
    if (a[i] == null) return { score: 0, max: pts(q), feedback: "", ai: false, empty: true };
    pending++; return null;
  });
  sql.prepare("UPDATE attempts SET submitted_at = ?, answers = ?, score = ?, grades = ?, pending = ? WHERE id = ?")
    .run(now, JSON.stringify(a), sc, JSON.stringify(grades), pending, att.id);
  return { score: sc, pending };
}

// Кӯшишҳое, ки вақташон гузашт, вале фиристода нашуданд — бо ҷавобҳои нигоҳдошташуда баста мешаванд
function closeExpired(oid) {
  const now = Date.now();
  const rows = sql.prepare("SELECT a.*, o.questions FROM attempts a JOIN olympiads o ON o.id = a.olympiad_id WHERE a.submitted_at IS NULL AND a.deadline + ? < ?" + (oid ? " AND a.olympiad_id = ?" : ""))
    .all(...(oid ? [GRACE, now, oid] : [GRACE, now]));
  for (const r of rows) finish(r, JSON.parse(r.questions), JSON.parse(r.answers || "null"), r.deadline);
}

// Агар AI дастрас набошад: муқоисаи оддӣ бо ҷавоби намунавӣ
const norm = (s) => String(s).toLowerCase().replace(/[\s.,;:!?«»"'()·×*]/g, "").replace(/ё/g, "е");
function fallbackGrade(q, answer) {
  const ok = norm(answer) && (norm(answer) === norm(q.reference) || norm(answer).includes(norm(q.reference)));
  return { score: ok ? pts(q) : 0, max: pts(q), feedback: "", ai: false };
}

const grading = new Set(); // қулф: як кӯшиш — як санҷиш дар як вақт

export function olympiadRouter(getDb) {
  const r = Router();
  r.use(needUser);

  r.get("/", (req, res) => {
    closeExpired();
    const rows = sql.prepare("SELECT * FROM olympiads ORDER BY (ends_at < ?) , starts_at DESC LIMIT 100").all(Date.now());
    res.json(rows.map((o) => brief(o, req.user)));
  });

  // Сохтан (муаллим ё админ)
  r.post("/", needRole("teacher", "admin"), (req, res) => {
    const b = req.body || {};
    const isCustom = Array.isArray(b.custom) && b.custom.length > 0;
    const title = clean(b.title), subject = b.subject, module = b.module == null || b.module === "" || isCustom ? null : Number(b.module);
    const count = Number(b.count ?? 10), minutes = Number(b.minutes ?? 15);
    const starts = b.starts_at ? Number(new Date(b.starts_at)) : Date.now();
    const ends = b.ends_at ? Number(new Date(b.ends_at)) : starts + 2 * 3600e3;
    if (title.length < 3 || title.length > 80) return res.status(422).json({ detail: "Ном бояд 3–80 ҳарф бошад", field: "title" });
    if (!["chem", "phys"].includes(subject)) return res.status(422).json({ detail: "Фанро интихоб кунед", field: "subject" });
    if (!isCustom && (!Number.isInteger(count) || count < 5 || count > 40)) return res.status(422).json({ detail: "Шумораи саволҳо: 5–40", field: "count" });
    if (!Number.isInteger(minutes) || minutes < 3 || minutes > 180) return res.status(422).json({ detail: "Вақт: 3–180 дақиқа", field: "minutes" });
    if (!Number.isFinite(starts) || !Number.isFinite(ends) || ends <= starts || ends - starts > 30 * 864e5)
      return res.status(422).json({ detail: "Санаи оғоз ва анҷом нодуруст аст", field: "ends_at" });
    const proctor = b.proctor === false ? 0 : 1, maxV = Number(b.max_violations ?? 3);
    if (!Number.isInteger(maxV) || maxV < 1 || maxV > 10) return res.status(422).json({ detail: "Ҳадди огоҳиҳо: 1–10", field: "max_violations" });

    let qs;
    if (isCustom) {
      if (b.custom.length > 50) return res.status(422).json({ detail: "Ҳадди аксар 50 савол", field: "custom" });
      qs = [];
      for (const [k, q] of b.custom.entries()) {
        const where = `Саволи ${k + 1}: `, bad = (d) => res.status(422).json({ detail: where + d, field: "custom", index: k });
        const text = clean(q?.text), expl = clean(q?.explanation);
        if (text.length < 3 || text.length > 1000) return bad("матни савол бояд 3–1000 ҳарф бошад");
        if (expl.length > 1000) return bad("шарҳ хеле дароз аст");
        if (q?.kind === "open") {
          // Саволи кушода: ҷавоби намунавӣ барои AI ва хол (1–10)
          const ref = clean(q.reference), points = Number(q.points ?? 1);
          if (ref.length < 1 || ref.length > 1000) return bad("ҷавоби намунавиро нависед (барои санҷиши AI)");
          if (!Number.isInteger(points) || points < 1 || points > 10) return bad("хол бояд 1–10 бошад");
          qs.push({ kind: "open", custom: true, points, text_tj: text, text_ru: text, reference: ref, explanation_tj: expl, explanation_ru: expl });
        } else {
          const opts = Array.isArray(q?.options) ? q.options.map(clean) : [];
          if (opts.length !== 4 || opts.some((o) => !o || o.length > 300)) return bad("ҳамаи 4 ҷавобро пур кунед");
          if (new Set(opts.map((o) => o.toLowerCase())).size !== 4) return bad("ҷавобҳо такрор мешаванд");
          if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) return bad("ҷавоби дурустро интихоб кунед");
          qs.push({ kind: "single", custom: true, text_tj: text, text_ru: text, options_tj: opts, options_ru: opts, correct: q.correct, explanation_tj: expl, explanation_ru: expl });
        }
      }
    } else {
      const subj = getDb().subjects[subject];
      if (module != null && !subj.modules.some((m) => m.order === module)) return res.status(422).json({ detail: "Модул ёфт нашуд", field: "module" });
      const pool = subj.days.filter((d) => module == null || d.module_order === module)
        .flatMap((d) => d.questions.filter((q) => q.kind === "single").map((q) => ({ ...q, day: d.number })));
      if (pool.length < count) return res.status(422).json({ detail: `Дар бонк ҳамагӣ ${pool.length} савол ҳаст`, field: "count" });
      qs = shuffle(pool).slice(0, count).map((q) => ({ kind: "single", day: q.day,
        text_tj: q.text_tj, text_ru: q.text_ru, options_tj: q.options_tj, options_ru: q.options_ru,
        correct: q.correct, explanation_tj: q.explanation_tj, explanation_ru: q.explanation_ru }));
    }
    const info = sql.prepare(`INSERT INTO olympiads (title, subject, module, minutes, starts_at, ends_at, questions, created_by, created_at, proctor, max_violations)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(title, subject, module, minutes, starts, ends, JSON.stringify(qs), req.user.id, Date.now(), proctor, maxV);
    res.status(201).json(brief(sql.prepare("SELECT * FROM olympiads WHERE id = ?").get(info.lastInsertRowid), req.user));
  });

  function getO(req, res) {
    const o = sql.prepare("SELECT * FROM olympiads WHERE id = ?").get(Number(req.params.id));
    if (!o) { res.status(404).json({ detail: "Олимпиада ёфт нашуд" }); return null; }
    return o;
  }
  const myAttempt = (o, user) => sql.prepare("SELECT * FROM attempts WHERE olympiad_id = ? AND user_id = ?").get(o.id, user.id);

  r.get("/:id", (req, res) => { const o = getO(req, res); if (o) { closeExpired(o.id); res.json(brief(o, req.user)); } });

  // Оғоз ё идома (ҳамон кӯшиш)
  r.post("/:id/start", (req, res) => {
    const o = getO(req, res); if (!o) return;
    const now = Date.now(), qs = JSON.parse(o.questions);
    let a = myAttempt(o, req.user);
    if (a?.submitted_at) return res.status(409).json({ detail: "Шумо аллакай ҷавоб додед" });
    if (!a) {
      if (status(o, now) !== "live") return res.status(409).json({ detail: status(o, now) === "soon" ? "Олимпиада ҳанӯз оғоз нашудааст" : "Олимпиада тамом шуд" });
      // Олимпиадаи назоратшаванда: бе розигӣ ба камера оғоз намешавад
      if (o.proctor && req.body?.consent !== true) return res.status(422).json({ detail: "Барои оғоз розигӣ ба фаъол будани камера лозим аст", field: "consent" });
      const order = shuffle(qs.map((_, i) => i));
      const deadline = Math.min(now + o.minutes * 60e3, o.ends_at);
      sql.prepare("INSERT INTO attempts (olympiad_id, user_id, q_order, started_at, deadline, consent_at) VALUES (?, ?, ?, ?, ?, ?)")
        .run(o.id, req.user.id, JSON.stringify(order), now, deadline, o.proctor ? now : null);
      a = myAttempt(o, req.user);
    }
    if (now > a.deadline + GRACE) { finish(a, qs, JSON.parse(a.answers || "null"), a.deadline); return res.status(409).json({ detail: "Вақт тамом шуд" }); }
    res.json({ deadline: a.deadline, now, questions: forStudent(qs, JSON.parse(a.q_order)), saved: JSON.parse(a.answers || "null"),
      proctor: !!o.proctor, violations: a.violations ?? 0, max_violations: o.max_violations ?? 3 });
  });

  // Нигоҳ доштани ҷавобҳо дар роҳ (агар саҳифа пӯшида шавад, гум намешаванд)
  r.post("/:id/save", (req, res) => {
    const o = getO(req, res); if (!o) return;
    const a = myAttempt(o, req.user);
    if (!a || a.submitted_at || Date.now() > a.deadline + GRACE) return res.status(409).json({ detail: "Кӯшиш фаъол нест" });
    sql.prepare("UPDATE attempts SET answers = ? WHERE id = ?").run(JSON.stringify(cleanAnswers(JSON.parse(o.questions), req.body?.answers)), a.id);
    res.json({ ok: true });
  });

  r.post("/:id/submit", (req, res) => {
    const o = getO(req, res); if (!o) return;
    const a = myAttempt(o, req.user);
    if (!a) return res.status(409).json({ detail: "Олимпиада оғоз нашудааст" });
    if (a.submitted_at) return res.status(409).json({ detail: "Шумо аллакай ҷавоб додед" });
    const qs = JSON.parse(o.questions), now = Date.now();
    // пас аз вақт: танҳо ҷавобҳои то мӯҳлат нигоҳдошташуда ҳисоб мешаванд
    const answers = now > a.deadline + GRACE ? JSON.parse(a.answers || "null") : req.body?.answers;
    const x = finish(a, qs, answers, Math.min(now, a.deadline));
    res.json({ score: x.score, pending: x.pending, total: maxTotal(qs) });
  });

  // AI ҷавобҳои кушодаро як-як месанҷад: ҳар дархост — як ҷавоб
  r.post("/:id/grade-next", async (req, res) => {
    const o = getO(req, res); if (!o) return;
    const a = myAttempt(o, req.user);
    if (!a?.submitted_at) return res.status(409).json({ detail: "Аввал ҷавобҳоро фиристед" });
    const qs = JSON.parse(o.questions), total = maxTotal(qs);
    if (!a.pending) return res.json({ done: true, total_score: a.score, total_max: total });
    if (grading.has(a.id)) return res.status(409).json({ detail: "Санҷиш идома дорад", busy: true });
    grading.add(a.id);
    try {
      const order = JSON.parse(a.q_order), answers = JSON.parse(a.answers || "[]"), grades = JSON.parse(a.grades || "[]");
      const pos = order.findIndex((i) => isOpen(qs[i]) && answers[i] && !grades[i]);
      if (pos < 0) { sql.prepare("UPDATE attempts SET pending = 0 WHERE id = ?").run(a.id); return res.json({ done: true, total_score: a.score, total_max: total }); }
      const i = order[pos], q = qs[i];
      const g = (await gradeOpen({ question: q.text_tj, reference: q.reference, answer: answers[i], max: pts(q) })) ?? fallbackGrade(q, answers[i]);
      const grade = { score: g.score, max: pts(q), feedback: g.feedback, ai: !!g.ai };
      grades[i] = grade;
      // такрори хондан: дар байни интизории AI сатр метавонист тағйир ёбад
      const cur = sql.prepare("SELECT score, pending FROM attempts WHERE id = ?").get(a.id);
      const score = cur.score + grade.score, pending = Math.max(0, cur.pending - 1);
      sql.prepare("UPDATE attempts SET grades = ?, score = ?, pending = ? WHERE id = ?").run(JSON.stringify(grades), score, pending, a.id);
      res.json({ n: pos + 1, ...grade, pending, done: pending === 0, total_score: score, total_max: total });
    } finally { grading.delete(a.id); }
  });

  // ── Назорат: қоидашиканӣ (аз браузер). Пас аз ҳадди огоҳиҳо олимпиада худкор тамом мешавад ──
  const lastV = new Map(); // ҳимоя аз такрор: як навъ — на зудтар аз 3 сония
  r.post("/:id/violation", (req, res) => {
    const o = getO(req, res); if (!o) return;
    const a = myAttempt(o, req.user);
    if (!a || a.submitted_at) return res.json({ ended: true, violations: a?.violations ?? 0, max: o.max_violations });
    const type = req.body?.type;
    if (!VTYPES.includes(type)) return res.status(422).json({ detail: "Навъи нодуруст" });
    const now = Date.now(), key = `${a.id}:${type}`;
    if (now - (lastV.get(key) || 0) < 3000) return res.json({ ended: false, violations: a.violations, max: o.max_violations, skipped: true });
    lastV.set(key, now);
    let snap = null;
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(req.body?.snapshot || ""));
    if (m) { const buf = Buffer.from(m[1], "base64"); if (buf.length <= SNAP_MAX && buf[0] === 0xff && buf[1] === 0xd8) snap = buf; }
    sql.prepare("INSERT INTO violations (attempt_id, olympiad_id, user_id, type, at, snapshot) VALUES (?, ?, ?, ?, ?, ?)").run(a.id, o.id, req.user.id, type, now, snap);
    const count = (a.violations ?? 0) + 1;
    sql.prepare("UPDATE attempts SET violations = ? WHERE id = ?").run(count, a.id);
    const max = o.max_violations ?? 3;
    if (count >= max) {
      // ҷавобҳои охирин (агар фиристода шаванд) ё нигоҳдошташуда
      const qs = JSON.parse(o.questions), body = Array.isArray(req.body?.answers) ? req.body.answers : JSON.parse(a.answers || "null");
      finish(a, qs, body, Math.min(now, a.deadline));
      sql.prepare("UPDATE attempts SET auto_ended = 1 WHERE id = ?").run(a.id);
      return res.json({ ended: true, violations: count, max });
    }
    res.json({ ended: false, violations: count, max });
  });

  // Панели муаллим/админ: иштирокчиён бо шумораи қоидашиканиҳо
  r.get("/:id/proctor", needRole("teacher", "admin"), (req, res) => {
    const o = getO(req, res); if (!o) return;
    closeExpired(o.id);
    const rows = sql.prepare(`SELECT a.user_id, u.name, u.login, a.score, a.violations, a.verdict, a.auto_ended, a.submitted_at, a.started_at
      FROM attempts a JOIN users u ON u.id = a.user_id WHERE a.olympiad_id = ? ORDER BY a.violations DESC, u.name`).all(o.id);
    res.json({ total: maxTotal(JSON.parse(o.questions)), max_violations: o.max_violations, rows });
  });
  r.get("/:id/violations/:uid", needRole("teacher", "admin"), (req, res) => {
    const o = getO(req, res); if (!o) return;
    res.json(sql.prepare("SELECT id, type, at, snapshot IS NOT NULL AS snap FROM violations WHERE olympiad_id = ? AND user_id = ? ORDER BY at").all(o.id, Number(req.params.uid)));
  });
  r.get("/:id/snap/:vid", needRole("teacher", "admin"), (req, res) => {
    const v = sql.prepare("SELECT snapshot FROM violations WHERE id = ? AND olympiad_id = ?").get(Number(req.params.vid), Number(req.params.id));
    if (!v?.snapshot) return res.status(404).end();
    res.set({ "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=3600" }).send(Buffer.from(v.snapshot));
  });
  // Қарори админ/муаллим: натиҷаро қабул ё бекор кардан
  r.post("/:id/verdict", needRole("teacher", "admin"), (req, res) => {
    const o = getO(req, res); if (!o) return;
    const v = req.body?.verdict;
    if (!["accepted", "rejected", null].includes(v)) return res.status(422).json({ detail: "Қарор нодуруст" });
    const info = sql.prepare("UPDATE attempts SET verdict = ? WHERE olympiad_id = ? AND user_id = ?").run(v, o.id, Number(req.body?.user_id));
    if (!info.changes) return res.status(404).json({ detail: "Иштирокчӣ ёфт нашуд" });
    res.json({ ok: true });
  });

  // Натиҷаҳо ва ҷадвали ғолибон
  r.get("/:id/results", (req, res) => {
    const o = getO(req, res); if (!o) return;
    closeExpired(o.id);
    const staff = ["teacher", "admin"].includes(req.user.role), ended = status(o) === "ended";
    const mine = myAttempt(o, req.user);
    if (!staff && !ended && !mine?.submitted_at) return res.status(403).json({ detail: "Натиҷаҳо пас аз анҷом" });
    const qs = JSON.parse(o.questions), total = maxTotal(qs);
    const board = (staff || ended) ? sql.prepare(`SELECT u.name, u.login, a.score, a.pending, a.violations, a.submitted_at - a.started_at AS ms, a.user_id
        FROM attempts a JOIN users u ON u.id = a.user_id WHERE a.olympiad_id = ? AND a.submitted_at IS NOT NULL AND (a.verdict IS NULL OR a.verdict != 'rejected')
        ORDER BY a.score DESC, ms ASC`).all(o.id)
      .map((x, i) => ({ place: i + 1, name: x.name, login: staff ? x.login : undefined, score: x.score, pending: x.pending, violations: staff ? x.violations : undefined,
        seconds: Math.round(x.ms / 1000), me: x.user_id === req.user.id }))
      : null;
    // Ҷавобҳои дуруст ва шарҳ — танҳо пас аз анҷоми олимпиада (ё барои муаллим)
    const answers = mine ? JSON.parse(mine.answers || "[]") : [], grades = mine ? JSON.parse(mine.grades || "[]") : [];
    const review = mine?.submitted_at && (ended || staff) ? JSON.parse(mine.q_order).map((i) => ({
      kind: isOpen(qs[i]) ? "open" : "single", points: pts(qs[i]),
      text_tj: qs[i].text_tj, text_ru: qs[i].text_ru, options_tj: qs[i].options_tj ?? null, options_ru: qs[i].options_ru ?? null,
      correct: qs[i].correct ?? null, reference: qs[i].reference ?? null, mine: answers[i] ?? null, grade: grades[i] ?? null,
      explanation_tj: qs[i].explanation_tj, explanation_ru: qs[i].explanation_ru })) : null;
    // Баҳоҳои AI барои худи хонанда (бе ҷавоби намунавӣ, то олимпиада тамом нашавад)
    const myOpen = mine?.submitted_at ? JSON.parse(mine.q_order).map((i, p) => (isOpen(qs[i]) ? { n: p + 1, grade: grades[i] ?? null } : null)).filter(Boolean) : [];
    res.json({ olympiad: brief(o, req.user), total, count: qs.length, board, review, open: myOpen,
      my: mine?.submitted_at ? { score: mine.score, pending: mine.pending, seconds: Math.round((mine.submitted_at - mine.started_at) / 1000),
        violations: mine.violations ?? 0, auto_ended: !!mine.auto_ended, verdict: mine.verdict ?? null } : null });
  });

  r.delete("/:id", needRole("teacher", "admin"), (req, res) => {
    const o = getO(req, res); if (!o) return;
    if (req.user.role !== "admin" && o.created_by !== req.user.id) return res.status(403).json({ detail: "Иҷозат нест" });
    sql.prepare("DELETE FROM olympiads WHERE id = ?").run(o.id);
    res.json({ ok: true });
  });
  return r;
}
