// API: модулҳо, қисмҳо, слайдҳо, саволҳо, моделҳои 3D ва реаксияҳои лаборатория.
import { Router } from "express";

const SUBJECTS = ["chem", "phys"];

export function apiRouter(getDb) {
  const r = Router();

  // ?subject=chem (пешфарз) ё phys
  function subjectOf(req, res) {
    const s = req.query.subject ?? "chem";
    if (!SUBJECTS.includes(s)) { res.status(422).json({ detail: "subject бояд chem ё phys бошад" }); return null; }
    const subj = getDb().subjects[s];
    if (!subj) { res.status(404).json({ detail: `Фанни «${s}» ёфт нашуд` }); return null; }
    return { s, subj };
  }

  function dayOf(req, res, subj) {
    const n = Number(req.params.n);
    const day = Number.isInteger(n) ? subj.dayByN.get(n) : null;
    if (!day) { res.status(404).json({ detail: `Қисми ${req.params.n} ёфт нашуд / Часть ${req.params.n} не найдена` }); return null; }
    return day;
  }

  r.get("/modules", (req, res) => {
    const x = subjectOf(req, res); if (!x) return;
    res.json(x.subj.modules.map((m) => ({
      ...m, day_numbers: x.subj.days.filter((d) => d.module_order === m.order).map((d) => d.number),
    })));
  });

  r.get("/days", (req, res) => {
    const x = subjectOf(req, res); if (!x) return;
    res.json(x.subj.days.map((d) => ({
      number: d.number, module_order: d.module_order, type: d.type, title_tj: d.title_tj, title_ru: d.title_ru,
      lab_preset: d.lab_preset, slide_count: d.slides.length,
      class_questions: d.questions.filter((q) => q.place === "class").length,
      home_questions: d.questions.filter((q) => q.place === "home").length,
      ready: d.questions.length > 0 && (d.slides.length > 0 || d.type !== "lesson"),
    })));
  });

  // Мундариҷаи қисмҳо (слайдҳо, саволҳо) — танҳо барои корбарони воридшуда
  const needLogin = (req, res, next) => req.user ? next() : res.status(401).json({ detail: "Аввал ворид шавед" });
  r.use("/days/:n", needLogin);
  r.get("/days/:n", (req, res) => {
    const x = subjectOf(req, res); if (!x) return;
    const day = dayOf(req, res, x.subj); if (!day) return;
    // Реаксияҳои лаборатория танҳо барои химия; реаксияи асосӣ аввал
    let labKeys = x.s === "chem"
      ? [...getDb().labs.values()].filter((l) => l.day_number === day.number).map((l) => l.key).sort()
      : [];
    if (day.lab_preset && labKeys.includes(day.lab_preset)) labKeys = [day.lab_preset, ...labKeys.filter((k) => k !== day.lab_preset)];
    const { questions, ...rest } = day;
    res.json({ ...rest, lab_keys: labKeys });
  });

  r.get("/days/:n/questions", (req, res) => {
    const x = subjectOf(req, res); if (!x) return;
    const place = req.query.place;
    if (place != null && !["class", "home"].includes(place)) return res.status(422).json({ detail: "place бояд class ё home бошад" });
    const day = dayOf(req, res, x.subj); if (!day) return;
    const qs = day.questions.filter((q) => !place || q.place === place)
      .sort((a, b) => a.place.localeCompare(b.place) || a.order - b.order);
    res.json(qs);
  });

  r.get("/stats", (req, res) => {
    const x = subjectOf(req, res); if (!x) return;
    const { days, modules } = x.subj;
    res.json({
      modules: modules.length,
      days: days.length,
      ready_days: days.filter((d) => d.questions.length).length,
      slides: days.reduce((a, d) => a + d.slides.length, 0),
      questions: days.reduce((a, d) => a + d.questions.length, 0),
      models3d: getDb().models3d.size,
      lab_reactions: x.s === "chem" ? getDb().labs.size : 0,
    });
  });

  r.get("/models3d/:key", (req, res) => {
    const m = getDb().models3d.get(req.params.key);
    if (!m) return res.status(404).json({ detail: `Модели 3D ёфт нашуд / 3D-модель не найдена: ${req.params.key}` });
    res.json(m);
  });

  r.get("/lab/:key", (req, res) => {
    const l = getDb().labs.get(req.params.key);
    if (!l) return res.status(404).json({ detail: `Реаксия ёфт нашуд / Реакция не найдена: ${req.params.key}` });
    res.json({ day_number: null, equation: null, ...l });
  });

  return r;
}
