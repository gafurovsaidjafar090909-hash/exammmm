// Мундариҷаро аз content/*.json месанҷад ва ба хотира (in-memory) бор мекунад.
//
// Файлҳо:
//   content/plan.json      — химия: 5 модул ва 48 қисм (ном, навъ, lab_preset)
//   content/day_NN.json    — химия: слайдҳо ва саволҳои қисми NN
//   content/physics/…      — физика: ҳамон сохтор
//   content/models3d.json  — моделҳои 3D (умумӣ)
//   content/lab.json       — реаксияҳои лабораторияи химия
//
// Агар дар файл хато бошад, ContentError бо паёми фаҳмо (ба тоҷикӣ) партофта мешавад.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const CONTENT_DIR = path.join(ROOT, "content");
// Фанҳо ва папкаҳои онҳо. Барои фанни нав як сатр илова кунед.
const SUBJECT_DIRS = { chem: CONTENT_DIR, phys: path.join(CONTENT_DIR, "physics") };

// Шумораи саволҳо: {навъи қисм: {ҷой: {навъи савол: шумора}}}
const QUESTION_PLAN = {
  lesson: { class: { single: 10, matching: 1, open: 2 }, home: { single: 3, matching: 1, open: 3 } },
  review: { class: { single: 10, matching: 1, open: 2 }, home: { single: 3, matching: 1, open: 3 } },
  mock: { class: { single: 18, matching: 2, open: 7 } },
};
const SLIDES_RANGE = { lesson: [5, 8], review: [1, 8], mock: [0, 2] };

export class ContentError extends Error {}

function readJson(file) {
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch { throw new ContentError(`${path.basename(file)}: файл ёфт нашуд`); }
  try { return JSON.parse(text); } catch (e) { throw new ContentError(`${path.basename(file)}: JSON нодуруст — ${e.message}`); }
}

const isInt = (x) => Number.isInteger(x);
const isNum = (x) => typeof x === "number" && Number.isFinite(x);

function need(obj, keys, where) {
  for (const k of keys) {
    const v = obj[k];
    const optional = /^(image|model3d|lab_)/.test(k);
    if (!(k in obj) || ((v === "" || v == null) && !optional)) throw new ContentError(`${where}: майдони «${k}» нест ё холӣ аст`);
  }
}

// ───────── санҷиши саволҳо ─────────
function checkQuestion(q, where) {
  need(q, ["kind", "place", "text_tj", "text_ru", "correct", "explanation_tj", "explanation_ru"], where);
  const { kind, options_tj: ot, options_ru: orr, correct: c } = q;

  if (kind === "single") {
    if (!(Array.isArray(ot) && Array.isArray(orr) && ot.length === 4 && orr.length === 4))
      throw new ContentError(`${where}: саволи пӯшида бояд 4 ҷавоб ба ҳар ду забон дошта бошад`);
    if (!(isInt(c) && c >= 0 && c <= 3)) throw new ContentError(`${where}: correct бояд 0..3 бошад (0 = A)`);
    if (new Set(ot).size !== 4 || new Set(orr).size !== 4) throw new ContentError(`${where}: ҷавобҳо такрор мешаванд`);
  } else if (kind === "matching") {
    for (const [lang, o] of [["tj", ot], ["ru", orr]]) {
      if (!(o && typeof o === "object" && (o.left || []).length === 4 && (o.right || []).length === 5))
        throw new ContentError(`${where}: мувофиқоварӣ (${lang}) бояд left: 4 ва right: 5 банд дошта бошад`);
    }
    if (!(Array.isArray(c) && c.length === 4 && c.every((i) => isInt(i) && i >= 0 && i <= 4)))
      throw new ContentError(`${where}: correct бояд 4 рақам аз 0..4 бошад (масалан [3, 4, 1, 0])`);
    if (new Set(c).size !== 4) throw new ContentError(`${where}: дар мувофиқоварӣ як банди рост ду бор истифода шудааст`);
  } else if (kind === "open") {
    if (ot != null || orr != null) throw new ContentError(`${where}: масъалаи кушода options надорад (null гузоред)`);
    if (!(c && typeof c === "object" && isNum(c.value))) throw new ContentError(`${where}: correct бояд {"value": адад, "tolerance": адад} бошад`);
    const tol = c.tolerance ?? 0;
    if (!isNum(tol) || tol < 0) throw new ContentError(`${where}: tolerance бояд адади мусбат бошад`);
  } else {
    throw new ContentError(`${where}: kind бояд single | matching | open бошад`);
  }
  if (!["class", "home"].includes(q.place)) throw new ContentError(`${where}: place бояд class ё home бошад`);
}

function checkDay(day, planDay, modelKeys, fname) {
  const dtype = planDay.type;
  const slides = day.slides || [];
  const [lo, hi] = SLIDES_RANGE[dtype];
  if (slides.length < lo || slides.length > hi) throw new ContentError(`${fname}: барои қисми «${dtype}» ${lo}–${hi} слайд лозим, ҳозир ${slides.length}`);
  slides.forEach((s, i) => {
    need(s, ["title_tj", "title_ru", "body_tj", "body_ru"], `${fname}, слайди ${i + 1}`);
    if (s.model3d_key && !modelKeys.has(s.model3d_key)) throw new ContentError(`${fname}, слайди ${i + 1}: модели 3D «${s.model3d_key}» дар models3d.json нест`);
  });
  const qs = day.questions || [];
  qs.forEach((q, i) => checkQuestion(q, `${fname}, саволи ${i + 1}`));

  const expected = QUESTION_PLAN[dtype];
  for (const place of ["class", "home"]) {
    const want = expected[place] || {};
    const got = {};
    for (const k of ["single", "matching", "open"]) got[k] = qs.filter((q) => q.place === place && q.kind === k).length;
    if (Object.keys(got).some((k) => got[k] !== (want[k] || 0)))
      throw new ContentError(`${fname}: шумораи саволҳои «${place}» нодуруст: лозим ${JSON.stringify(want)}, ҳаст ${JSON.stringify(got)}`);
  }
}

function readSubject(subject, folder, modelKeys, labKeys) {
  const tag = subject === "chem" ? "" : `${path.basename(folder)}/`;
  const plan = readJson(path.join(folder, "plan.json"));
  const numbers = plan.days.map((d) => d.number).sort((a, b) => a - b);
  if (numbers.length !== 48 || numbers.some((n, i) => n !== i + 1)) throw new ContentError(`${tag}plan.json: қисмҳо бояд аз 1 то 48 бе такрор бошанд`);
  const orders = new Set(plan.modules.map((m) => m.order));
  for (const d of plan.days) {
    if (!orders.has(d.module)) throw new ContentError(`${tag}plan.json, қисми ${d.number}: модули ${d.module} нест`);
    if (d.lab_preset && !labKeys.has(d.lab_preset)) throw new ContentError(`${tag}plan.json, қисми ${d.number}: lab_preset «${d.lab_preset}» дар lab.json нест`);
  }
  const planByN = new Map(plan.days.map((d) => [d.number, d]));
  const dayFiles = new Map();
  for (const f of fs.readdirSync(folder).filter((f) => /^day_.*\.json$/.test(f)).sort()) {
    const data = readJson(path.join(folder, f));
    if (!planByN.has(data.number)) throw new ContentError(`${tag}${f}: рақами қисм (${data.number}) дар plan.json нест`);
    checkDay(data, planByN.get(data.number), modelKeys, `${tag}${f}`);
    dayFiles.set(data.number, data);
  }
  return { plan, dayFiles };
}

/** Ҳама мундариҷаро месанҷад ва сохтори тайёр барои API бармегардонад. */
// Ҷавобҳои дуруст дар манбаъ асосан дар «B» буданд — хонанда метавонист тахмин кунад.
// Барои ҳар савол тартиби ҷавобҳо бо тухми собит омехта мешавад (пас аз ҳар оғоз ҳамон тартиб).
function seeded(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }
function shuffleSingle(q, key) {
  if (q.kind !== "single") return q;
  const rnd = seeded(key), perm = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  return { ...q, options_tj: perm.map((k) => q.options_tj[k]), options_ru: perm.map((k) => q.options_ru[k]), correct: perm.indexOf(q.correct) };
}

export function loadAll() {
  const models = readJson(path.join(CONTENT_DIR, "models3d.json"));
  const labs = readJson(path.join(CONTENT_DIR, "lab.json"));
  const modelKeys = new Set(models.map((m) => m.key));
  const labKeys = new Set(labs.map((r) => r.key));

  const db = {
    models3d: new Map(models.map((m) => [m.key, m])),
    labs: new Map(labs.map((r) => [r.key, r])),
    subjects: {},
  };
  let qid = 0;
  for (const [subject, folder] of Object.entries(SUBJECT_DIRS)) {
    if (!fs.existsSync(path.join(folder, "plan.json"))) continue;
    const { plan, dayFiles } = readSubject(subject, folder, modelKeys, labKeys);
    const modules = [...plan.modules].sort((a, b) => a.order - b.order).map((m, i) => ({
      id: i + 1 + (subject === "phys" ? 100 : 0), order: m.order, title_tj: m.title_tj, title_ru: m.title_ru,
    }));
    const days = [...plan.days].sort((a, b) => a.number - b.number).map((d) => {
      const content = dayFiles.get(d.number);
      const slides = (content?.slides || []).map((s, i) => ({
        order: i + 1, title_tj: s.title_tj, title_ru: s.title_ru, body_tj: s.body_tj, body_ru: s.body_ru,
        image: s.image ?? null, model3d_key: s.model3d_key ?? null,
      }));
      const counters = { class: 0, home: 0 };
      const questions = (content?.questions || []).map((q0, qi) => shuffleSingle(q0, `${subject}:${d.number}:${qi}:${q0.text_tj}`)).map((q) => ({
        id: ++qid, order: ++counters[q.place], kind: q.kind, place: q.place,
        text_tj: q.text_tj, text_ru: q.text_ru, options_tj: q.options_tj ?? null, options_ru: q.options_ru ?? null,
        correct: q.correct, explanation_tj: q.explanation_tj, explanation_ru: q.explanation_ru,
      }));
      return {
        number: d.number, module_order: d.module, type: d.type, title_tj: d.title_tj, title_ru: d.title_ru,
        lab_preset: d.lab_preset ?? null, slides, questions,
      };
    });
    db.subjects[subject] = { modules, days, dayByN: new Map(days.map((d) => [d.number, d])), withContent: [...dayFiles.keys()].sort((a, b) => a - b) };
  }
  if (!db.subjects.chem) throw new ContentError("plan.json-и химия ёфт нашуд");
  return db;
}
