// Сохтани day_NN.json аз матни кӯтоҳ (content_src/<фан>/NN.txt).
//
// Формат (ҳар сатр бо нишона сар мешавад; «||» забони тоҷикӣ ва русиро ҷудо мекунад):
//
//     S: Сарлавҳа || Заголовок          ← слайди нав
//     T: сатри матни тоҷикӣ              ← (чанд сатр)
//     R: строка русского текста          ← (чанд сатр)
//
//     Q single class                      ← савол: single|matching|open, class|home
//     T: матни савол
//     R: текст вопроса
//     O: вариант || вариант               ← 4 вариант; «*» дар аввал = ҷавоби дуруст
//     L: банди чап || левый               ← matching: 4 банд
//     G: банди рост || правый             ← matching: 5 банд
//     C: 3 4 1 0                          ← matching: ҷавобҳо (аз 0)
//     A: 2,24 0,01 л || л                 ← open: қимат, хато, воҳид (|| воҳиди русӣ)
//     E: шарҳ || пояснение                ← чанд сатр мумкин аст
//
// Истифода: node tools/build_content.js chem 2 3 4   (ё «all»)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "content_src");
const OUT = { chem: path.join(ROOT, "content"), phys: path.join(ROOT, "content", "physics") };
const PLAN_LESSON = { class: { single: 10, matching: 1, open: 2 }, home: { single: 3, matching: 1, open: 3 } };
const PLAN_MOCK = { class: { single: 18, matching: 2, open: 7 }, home: { single: 0, matching: 0, open: 0 } };

class BuildError extends Error {}
const check = (cond, msg) => { if (!cond) throw new BuildError(msg); };
const pad2 = (n) => String(n).padStart(2, "0");

function split2(s, where) {
  const i = s.indexOf("||");
  check(i >= 0, `${where}: «||» нест: ${JSON.stringify(s)}`);
  return [s.slice(0, i).trim(), s.slice(i + 2).trim()];
}
const num = (x) => Number(x.replace(",", "."));

function parse(text, where) {
  const slides = [], qs = [];
  let cur = null;
  text.split(/\r\n|\r|\n/).forEach((raw, idx) => {
    const line = raw.trimEnd();
    if (!line.trim() || line.trimStart().startsWith("#")) return;
    const w = `${where}:${idx + 1}`;
    if (line.startsWith("S:")) {
      const [tj, ru] = split2(line.slice(2), w);
      cur = { type: "s", title_tj: tj, title_ru: ru, T: [], R: [] };
      slides.push(cur);
      return;
    }
    if (line.startsWith("Q ")) {
      const parts = line.slice(2).trim().split(/\s+/);
      check(parts.length === 2, w);
      const [kind, place] = parts;
      check(["single", "matching", "open"].includes(kind) && ["class", "home"].includes(place), w);
      cur = { type: "q", kind, place, T: [], R: [], O: [], L: [], G: [], E: [], C: null, A: null };
      qs.push(cur);
      return;
    }
    const tag = line.slice(0, 2), val = line.slice(2).trim();
    check(cur, `${w}: сатр пеш аз S: ё Q`);
    switch (tag) {
      case "T:": cur.T.push(val); break;
      case "R:": cur.R.push(val); break;
      case "O:": {
        const ok = val.startsWith("*");
        const [tj, ru] = split2(val.replace(/^\*+/, ""), w);
        cur.O.push([tj, ru, ok]);
        break;
      }
      case "L:": cur.L.push(split2(val, w)); break;
      case "G:": cur.G.push(split2(val, w)); break;
      case "C:": cur.C = val.split(/\s+/).filter(Boolean).map((x) => { check(/^-?\d+$/.test(x), `${w}: C: нодуруст`); return Number(x); }); break;
      case "A:": {
        const i = val.indexOf("||");
        const main = i >= 0 ? val.slice(0, i) : val;
        const unitRu = i >= 0 ? val.slice(i + 2).trim() : null;
        const m = main.trim().match(/^(\S+)\s+(\S+)(?:\s+([\s\S]*))?$/);
        check(m, `${w}: A: нодуруст`);
        const v = num(m[1]), tol = num(m[2]);
        check(Number.isFinite(v) && Number.isFinite(tol), `${w}: A: рақам нодуруст`);
        cur.A = [v, tol, m[3] ? m[3].trim() : "", unitRu];
        break;
      }
      case "E:": cur.E.push(split2(val, w)); break;
      default: throw new BuildError(`${w}: нишонаи номаълум ${JSON.stringify(tag)}`);
    }
  });
  return { slides, qs };
}

function build(subject, n) {
  const src = path.join(SRC, subject, `${pad2(n)}.txt`);
  const where = `${subject}/${pad2(n)}.txt`;
  const text = fs.readFileSync(src, "utf8");
  const { slides, qs } = parse(text, where);

  // Нишонаҳои физикӣ (Fтр, aц, Eк …) иҷозатанд; дигар омехтаи лотинӣ ва кириллӣ — хато
  const body = text.replace(/(?<![A-Za-z])(F|a|E|v|R|r|k|P|Q|W|T|t|m|p|U|I|C|N|A|ρ)(тр|упр|ц|к|п|ср|ум|об|у|т|в|А|эл|пр|ч|ф|ш|мр|h)(?![а-яёӣӯҳқғҷ])/g, "");
  const mixed = body.match(/[А-Яа-яЁёӢӣӮӯҲҳҚқҒғҶҷ][A-Za-z]|[A-Za-z][а-яёӣӯҳқғҷ]/g) || [];
  check(!mixed.length, `${where}: ҳарфҳои лотинӣ ва кириллӣ омехта: ${JSON.stringify(mixed.slice(0, 5))}`);

  const outSlides = slides.map((s) => {
    check(s.T.length && s.R.length, `${where}: слайди «${s.title_tj}» матн надорад`);
    return { title_tj: s.title_tj, title_ru: s.title_ru, body_tj: s.T.join("\n"), body_ru: s.R.join("\n"), image: null, model3d_key: null };
  });

  const outQ = qs.map((q, i) => {
    const w = `${where} савол ${i + 1}`;
    check(q.T.length && q.R.length && q.E.length, `${w}: матн ё шарҳ нест`);
    const item = { kind: q.kind, place: q.place, text_tj: q.T.join("\n"), text_ru: q.R.join("\n") };
    if (q.kind === "single") {
      check(q.O.length === 4, `${w}: бояд 4 вариант бошад`);
      const ok = q.O.map((o, k) => (o[2] ? k : -1)).filter((k) => k >= 0);
      check(ok.length === 1, `${w}: бояд як ҷавоби дуруст (*) бошад`);
      check(new Set(q.O.map((o) => o[0])).size === 4 && new Set(q.O.map((o) => o[1])).size === 4, `${w}: вариантҳо такрор мешаванд`);
      item.options_tj = q.O.map((o) => o[0]);
      item.options_ru = q.O.map((o) => o[1]);
      item.correct = ok[0];
    } else if (q.kind === "matching") {
      check(q.L.length === 4 && q.G.length === 5, `${w}: 4 банди чап ва 5 банди рост лозим`);
      check(q.C && q.C.length === 4 && q.C.every((c) => c >= 0 && c < 5), `${w}: C: нодуруст`);
      check(new Set(q.C).size === 4, `${w}: ҷавобҳои мувофиқоварӣ такрор мешаванд`);
      item.options_tj = { left: q.L.map((x) => x[0]), right: q.G.map((x) => x[0]) };
      item.options_ru = { left: q.L.map((x) => x[1]), right: q.G.map((x) => x[1]) };
      item.correct = q.C;
    } else {
      check(q.A, `${w}: A: нест`);
      const [v, tol, unit, unitRu] = q.A;
      item.options_tj = null;
      item.options_ru = null;
      const c = { value: v, tolerance: tol, unit };
      if (unitRu != null && unitRu !== unit) c.unit_ru = unitRu;
      item.correct = c;
    }
    item.explanation_tj = q.E.map((e) => e[0]).join("\n");
    item.explanation_ru = q.E.map((e) => e[1]).join("\n");
    return item;
  });

  const plan = n === 48 ? PLAN_MOCK : PLAN_LESSON;
  for (const [place, kinds] of Object.entries(plan))
    for (const [kind, cnt] of Object.entries(kinds)) {
      const got = outQ.filter((q) => q.place === place && q.kind === kind).length;
      check(got === cnt, `${where}: ${place}/${kind}: ${got} ҳаст, ${cnt} лозим`);
    }

  const dst = path.join(OUT[subject], `day_${pad2(n)}.json`);
  fs.writeFileSync(dst, JSON.stringify({ number: n, slides: outSlides, questions: outQ }, null, 1), "utf8");
  return { dst, s: outSlides.length, q: outQ.length };
}

const [subject, ...args] = process.argv.slice(2);
if (!OUT[subject] || !args.length) {
  console.error("Истифода: node tools/build_content.js chem|phys 2 3 4   (ё «all»)");
  process.exit(2);
}
let ns = args;
if (args.length === 1 && args[0] === "all")
  ns = fs.readdirSync(path.join(SRC, subject)).filter((f) => /^\d+\.txt$/.test(f)).map((f) => parseInt(f, 10)).sort((a, b) => a - b);
try {
  for (const n of ns.map(Number)) {
    const { dst, s, q } = build(subject, n);
    console.log(`✔ ${path.relative(ROOT, dst)}: ${s} слайд, ${q} савол`);
  }
} catch (e) {
  if (e instanceof BuildError) { console.error(`✘ ${e.message}`); process.exit(1); }
  throw e;
}
