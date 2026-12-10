// Овози тоҷикии Муаллими AI (матн → овоз) — модели Meta MMS-TTS барои тоҷикӣ (VITS, ONNX).
//
// Модел дар компютери худи сервер кор мекунад, интернет ва калид лозим нест:
//   data/tts/model.onnx  — https://huggingface.co/Safar-2009-tj/mms-tts-tgk-onnx (ONNX-и facebook/mms-tts-tgk)
//   data/tts/vocab.json  — https://huggingface.co/facebook/mms-tts-tgk
// Иҷозатнома: CC-BY-NC 4.0 (истифодаи тиҷоратӣ манъ аст).
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./content.js";

const DIR = path.join(ROOT, "data", "tts");
const MODEL = path.join(DIR, "model.onnx");
const VOCAB = path.join(DIR, "vocab.json");
const RATE = 16000;
const SPEED = Number(process.env.TTS_SPEED) || 1.0; // >1 — тезтар (агар модел length_scale-ро қабул кунад)

let session = null, vocab = null, loading = null;

export function ttsAvailable() {
  try { return fs.statSync(MODEL).size > 100e6 && fs.statSync(VOCAB).size > 10 && fs.existsSync(path.join(ROOT, "node_modules", "onnxruntime-node", "package.json")); } catch { return false; } // модел ~114 МБ: то пурра боргирӣ нашавад — овози браузер
}

async function load() {
  if (session) return;
  loading ??= (async () => {
    const ort = await import("onnxruntime-node");
    vocab = JSON.parse(fs.readFileSync(VOCAB, "utf8"));
    session = await ort.InferenceSession.create(MODEL, { graphOptimizationLevel: "all" });
    session.ort = ort;
  })().catch((e) => { loading = null; throw e; });
  await loading;
}

// ───────── Рақам → калима (тоҷикӣ) ─────────
const ONES = ["сифр", "як", "ду", "се", "чор", "панҷ", "шаш", "ҳафт", "ҳашт", "нӯҳ", "даҳ",
  "ёздаҳ", "дувоздаҳ", "сенздаҳ", "чордаҳ", "понздаҳ", "шонздаҳ", "ҳабдаҳ", "ҳаждаҳ", "нуздаҳ"];
const TENS = ["", "", "бист", "сӣ", "чил", "панҷоҳ", "шаст", "ҳафтод", "ҳаштод", "навад"];
const BIG = [[1e9, "миллиард"], [1e6, "миллион"], [1e3, "ҳазор"]];

// «бист» + «панҷ» → «бисту панҷ», «сӣ» + «ду» → «сию ду»
const join = (parts) => parts.map((p, i) => i === parts.length - 1 ? p
  : /[ӣи]$/.test(p) ? p.replace(/ӣ$/, "и") + "ю" : /[аоуеэӯ]$/.test(p) ? p + "ю" : p + "у").join(" ");

function below1000(n) {
  const parts = [];
  const h = Math.floor(n / 100), r = n % 100;
  if (h) parts.push(h === 1 ? "сад" : ONES[h] + "сад");
  if (r >= 20) { parts.push(TENS[Math.floor(r / 10)]); if (r % 10) parts.push(ONES[r % 10]); }
  else if (r) parts.push(ONES[r]);
  return parts;
}

export function numberWords(n) {
  if (!Number.isFinite(n)) return "";
  if (n === 0) return ONES[0];
  if (n >= 1e12) return String(n).split("").map((d) => ONES[+d]).join(" ");
  // «ду ҳазор» як гурӯҳ аст; байни гурӯҳҳо «у»: «ду ҳазору бисту шаш»
  const groups = [];
  for (const [v, w] of BIG) {
    const k = Math.floor(n / v);
    if (k) { groups.push(k === 1 && v === 1e3 ? w : `${join(below1000(k))} ${w}`); n %= v; }
  }
  if (n) groups.push(...below1000(n));
  return join(groups);
}

const FRAC = ["", "даҳум", "садум", "ҳазорум"];
function readNumber(s) {
  s = s.replace(/[\s ]/g, "");
  const neg = /^[-−–]/.test(s); s = s.replace(/^[-−–]/, "");
  const [int, frac] = s.split(/[.,]/);
  let out = numberWords(parseInt(int || "0", 10));
  if (frac) {
    out = frac.length <= 3
      ? `${out} бутуну ${numberWords(parseInt(frac, 10))} ${FRAC[frac.length]}`
      : `${out} вергули ${frac.split("").map((d) => ONES[+d]).join(" ")}`;
  }
  return (neg ? "минус " : "") + out;
}

// ───────── Тоза кардани матн барои хондан ─────────
const UNITS = {
  "м/с²": "метр дар сония дар квадрат", "м/с": "метр дар сония", "км/с": "километр дар сония", "км/соат": "километр дар соат",
  "г/мол": "грамм дар мол", "кг/м³": "килограмм дар метри мукааб", "г/см³": "грамм дар сантиметри мукааб",
  "мм": "миллиметр", "см": "сантиметр", "км": "километр", "м²": "метри квадратӣ", "м³": "метри мукааб", "м": "метр",
  "кг": "килограмм", "мг": "миллиграмм", "г": "грамм", "мс": "миллисония", "с": "сония", "мин": "дақиқа", "соат": "соат",
  "кН": "килонютон", "Н": "нютон", "кҶ": "килоҷоул", "Ҷ": "ҷоул", "кВт": "киловатт", "Вт": "ватт", "кВ": "киловолт", "В": "волт",
  "мА": "миллиампер", "А": "ампер", "кОм": "килоом", "Ом": "ом", "кПа": "килопаскал", "Па": "паскал", "Гс": "герс", "Кл": "кулон",
  "Тл": "тесла", "Ф": "фарад", "мол": "мол", "мл": "миллилитр", "л": "литр", "K": "келвин", "К": "келвин", "°C": "дараҷаи селсий", "°": "дараҷа", "%": "фоиз",
};
const UNIT_RE = new RegExp(`(\\d)\\s*(${Object.keys(UNITS).sort((a, b) => b.length - a.length).map((u) => u.replace(/[/^$.*+?()[\]{}|\\]/g, "\\$&")).join("|")})(?![\\p{L}\\d])`, "gu");

const LATIN = { a: "а", b: "бе", c: "це", d: "де", e: "е", f: "эф", g: "же", h: "аш", i: "и", j: "йот", k: "ка", l: "эл", m: "эм",
  n: "эн", o: "о", p: "пе", q: "ку", r: "эр", s: "эс", t: "те", u: "у", v: "ве", w: "дубл ве", x: "икс", y: "игрек", z: "зет" };
const GREEK = { α: "алфа", β: "бета", γ: "гамма", δ: "делта", Δ: "делта", ε: "эпсилон", η: "эта", θ: "тета", λ: "лямбда", μ: "мю",
  ν: "ню", π: "пи", ρ: "ро", σ: "сигма", τ: "тау", φ: "фи", ω: "омега", Ω: "ом" };
// Элементҳои дуҳарфа бо номи тоҷикӣ (H₂SO₄ → «аш ду эс о чор», NaCl → «натрий хлор»)
const ELEM = { He: "гелий", Li: "литий", Be: "бериллий", Ne: "неон", Na: "натрий", Mg: "магний", Al: "алюминий", Si: "силитсий",
  Cl: "хлор", Ar: "аргон", Ca: "калсий", Cr: "хром", Mn: "марганетс", Fe: "феррум", Co: "кобалт", Ni: "никел", Cu: "купрум",
  Zn: "руҳ", Br: "бром", Ag: "аргентум", Sn: "станнум", Ba: "барий", Au: "аурум", Hg: "гидраргирум", Pb: "плюмбум", Se: "селен" };
const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
const SUB = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9" };

// Ҳарфҳои русӣ, ки дар алифбои тоҷикӣ нестанд ё модел намедонад
const CYR_FIX = { щ: "ш", ы: "и", ц: "тс" };

export function normalizeTj(text) {
  let s = String(text)
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}️]/gu, " ")
    .replace(/\*\*|__|`|#+/g, " ")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => {
      const v = m.split("").map((c) => SUP[c]).join("");
      return v === "2" ? " дар квадрат" : v === "3" ? " дар куб" : ` дар дараҷаи ${v}`;
    })
    .replace(/[₀-₉]+/g, (m) => " " + m.split("").map((c) => SUB[c]).join("") + " ")
    .replace(UNIT_RE, (_, d, u) => `${d} ${UNITS[u]}`)
    .replace(/(\d)\s*·\s*10/g, "$1 зарб ба 10")
    .replace(/[-−–]?\d[\d  ]*(?:[.,]\d+)?/g, (m) => {
      const lead = /^\s/.test(m) ? " " : "";
      // «2 000 000» — гурӯҳҳои ҳазор; «1 2» — ду рақами алоҳида
      const t = m.trim();
      if (/^[-−–]?\d{1,3}( \d{3})+([.,]\d+)?$/.test(t)) return lead + readNumber(t) + " ";
      return lead + t.split(/\s+/).map(readNumber).join(" ") + " ";
    })
    .replace(/[=]/g, " баробар ба ").replace(/≈/g, " тақрибан ").replace(/[×·*]/g, " зарб ба ").replace(/÷/g, " тақсим ба ")
    .replace(/\+/g, " ҷамъ ").replace(/√/g, " решаи ").replace(/[→⇒]/g, ", ").replace(/\//g, " тақсим ба ")
    .replace(/[α-ωΑ-Ω]/g, (c) => ` ${GREEK[c] ?? ""} `)
    .replace(/[A-Za-z]+/g, (w) => " " + (w.match(/[A-Z][a-z]?|[a-z]/g) || []).map((t) => ELEM[t] ?? t.toLowerCase().split("").map((c) => LATIN[c]).join(" ")).join(" ") + " ")
    .toLowerCase()
    .replace(/[щыц]/g, (c) => CYR_FIX[c]);
  return s.replace(/[ \t]+/g, " ").trim();
}

// Ҷумлаҳо (ҳар як ≤ ~220 аломат) — модел бо ҷумлаҳои кӯтоҳ беҳтар кор мекунад
function sentences(s) {
  const out = [];
  for (const raw of s.split(/(?<=[.!?…:;\n])\s+/)) {
    let p = raw.trim();
    while (p.length > 220) {
      let cut = p.lastIndexOf(",", 220); if (cut < 60) cut = p.lastIndexOf(" ", 220); if (cut < 60) cut = 220;
      out.push(p.slice(0, cut + 1)); p = p.slice(cut + 1).trim();
    }
    if (/[\p{L}]/u.test(p)) out.push(p);
  }
  return out;
}

function tokenize(s) {
  const ids = [];
  for (const ch of s) { const id = vocab[ch]; if (id !== undefined) ids.push(id); }
  // add_blank: байни ҳар ҳарф pad (0) гузошта мешавад
  const out = new Array(ids.length * 2 + 1).fill(0);
  ids.forEach((id, i) => { out[i * 2 + 1] = id; });
  return out;
}

async function synthOne(text) {
  const { ort } = session;
  const ids = tokenize(text);
  if (ids.length < 3) return new Float32Array(0);
  const feeds = {};
  const n = ids.length;
  for (const name of session.inputNames) {
    if (name === "input_ids") feeds[name] = new ort.Tensor("int64", BigInt64Array.from(ids, BigInt), [1, n]);
    else if (name === "attention_mask") feeds[name] = new ort.Tensor("int64", new BigInt64Array(n).fill(1n), [1, n]);
    else if (name === "length_scale" || name === "speaking_rate") feeds[name] = new ort.Tensor("float32", Float32Array.of(name === "length_scale" ? 1 / SPEED : SPEED), [1]);
  }
  const res = await session.run(feeds);
  return res[session.outputNames[0]].data;
}

function wav(samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + samples.length * 2, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + i * 2);
  return buf;
}

const cache = new Map(); // матн → wav (охирин 300)
export async function speakTj(text) {
  const norm = normalizeTj(text).slice(0, 1500);
  if (!norm) return null;
  const hit = cache.get(norm);
  if (hit) { cache.delete(norm); cache.set(norm, hit); return hit; }
  await load();
  const gap = new Float32Array(Math.round(RATE * 0.22));
  const chunks = [];
  for (const sn of sentences(norm)) { const a = await synthOne(sn); if (a.length) chunks.push(a, gap); }
  if (!chunks.length) return null;
  const all = new Float32Array(chunks.reduce((k, c) => k + c.length, 0));
  let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
  // баландии овоз: то 0.9 мерасонем
  let peak = 0; for (const v of all) peak = Math.max(peak, Math.abs(v));
  if (peak > 0.01) { const g = 0.9 / peak; for (let i = 0; i < all.length; i++) all[i] *= g; }
  const out = wav(all);
  cache.set(norm, out); if (cache.size > 300) cache.delete(cache.keys().next().value);
  return out;
}
