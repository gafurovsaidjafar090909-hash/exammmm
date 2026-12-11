// Услуби ягонаи моддаҳо: плиткаи 3D-и ялақнок (формула) ва тӯбчаи атом.
// Ҳамон як ҷузъ дар саҳифаи асосӣ, курс ва саҳифаи рӯз истифода мешавад, то ҳама якхела бошад.
"use strict";

// Ранги модулҳо (ҳамон MODULE_COLORS) — асоси градиенти плитка
const CHEM_COLORS = MODULE_COLORS;

// Моддаи асосии ҳар рӯз (барои плиткаи корт). Рӯзҳои такрор — «↺», тести намунавӣ — «ММТ».
const DAY_TOKEN = {
  1: "O₃", 2: "H₂O", 3: "N₂", 4: "KMnO₄", 5: "Zn", 6: "Cu", 7: "H₂O₂", 8: "NH₃", 9: "↺",
  10: "¹²C", 11: "Fe", 12: "Cl", 13: "CH₄", 14: "NaCl", 15: "↺",
  16: "H₂SO₄", 17: "Na⁺", 18: "AgCl", 19: "pH", 20: "Ca²⁺", 21: "↺",
  22: "CuSO₄", 23: "H₂", 24: "Na", 25: "Al", 26: "Fe", 27: "Cu²⁺", 28: "Cl₂", 29: "S", 30: "N",
  31: "C", 32: "CaCO₃", 33: "X→Y", 34: "↺",
  35: "C₄H₁₀", 36: "CH₄", 37: "C₂H₄", 38: "C₂H₂", 39: "C₆H₆", 40: "C₂H₅OH", 41: "HCHO",
  42: "CH₃COOH", 43: "RCOOR′", 44: "C₆H₁₂O₆", 45: "Gly", 46: "CₓHᵧ", 47: "↺", 48: "ММТ",
};

// Бузургии асосии ҳар рӯзи физика
const PHYS_TOKEN = {
  1: "v", 2: "a", 3: "g", 4: "ω", 5: "F", 6: "μ", 7: "G", 8: "p", 9: "E", 10: "M", 11: "ρ", 12: "↺",
  13: "Nₐ", 14: "pV", 15: "T", 16: "Q", 17: "ΔU", 18: "η", 19: "↺",
  20: "q", 21: "φ", 22: "C", 23: "I", 24: "R", 25: "P", 26: "ℰ", 27: "e⁻", 28: "B", 29: "Φ", 30: "L", 31: "↺",
  32: "T", 33: "λ", 34: "LC", 35: "U~", 36: "c", 37: "n", 38: "D", 39: "Δd", 40: "↺",
  41: "c", 42: "hν", 43: "Eₙ", 44: "Δm", 45: "T½", 46: "²³⁵U", 47: "↺", 48: "ММТ",
};
/** Аломати рӯз (формула ё бузургӣ) барои фанни ҷорӣ */
function dayToken(n) { return ((SUBJECT() === "phys" ? PHYS_TOKEN : DAY_TOKEN)[n]) || String(n); }

// Ранги CPK барои тӯбчаҳои атом
const ATOM_COLOR = { H: "#f8fafc", C: "#334155", N: "#3b82f6", O: "#ef4444", Na: "#a855f7", Cl: "#22c55e",
  S: "#eab308", Fe: "#c2410c", Cu: "#d97706", Ca: "#64748b", Al: "#94a3b8", K: "#8b5cf6", Ag: "#cbd5e1" };

/** Плиткаи модда. size: px; mod: 1..5 (ранг); num: рақами хурд дар гӯша (ихтиёрӣ) */
function chemTile(text, { mod = 1, size = 64, num = null, tilt = 0, cls = "" } = {}) {
  const c = CHEM_COLORS[(mod - 1) % CHEM_COLORS.length];
  const len = [...text].length;
  const fs = size * (len <= 2 ? 0.42 : len <= 4 ? 0.32 : len <= 6 ? 0.24 : 0.19);
  const n = el("span", {
    class: "ctile " + cls, "aria-hidden": "true",
    style: `--c:${c};--s:${size}px;font-size:${fs}px;${tilt ? `--tilt:${tilt}deg;` : ""}`,
  }, el("span", { class: "ctile-f" }, text));
  if (num != null) n.append(el("span", { class: "ctile-n" }, num));
  return n;
}

/** Тӯбчаи атом бо ранги CPK */
function atomBall(sym, size = 40) {
  return el("span", { class: "cball", "aria-hidden": "true", style: `--c:${ATOM_COLOR[sym] || "#94a3b8"};--s:${size}px` },
    size >= 34 ? el("span", {}, sym) : null);
}

/** Саҳнаи модул: якчанд плитка ва тӯбча дар ҷойҳои муқарраршуда (барои кортҳои галерея) */
const MODULE_SCENES = {
  1: { tiles: ["O₃", "H₂O", "Zn", "N₂"], balls: ["O", "H", "O"] },
  2: { tiles: ["Na", "¹²C", "Cl", "Fe"], balls: ["C", "H", "N"] },
  3: { tiles: ["Na⁺", "Cl⁻", "pH", "AgCl"], balls: ["Na", "Cl", "O"] },
  4: { tiles: ["Na", "Fe", "Cu", "Al"], balls: ["Fe", "Cu", "S"] },
  5: { tiles: ["C₆H₆", "CH₄", "C₂H₄", "C₂H₅OH"], balls: ["C", "H", "O"] },
};
const SCENE_SLOTS = [ // маркази плитка: x%, y%; андоза; каҷӣ
  { x: 22, y: 34, s: 118, t: -10 }, { x: 52, y: 58, s: 150, t: 6 }, { x: 80, y: 28, s: 96, t: 12 }, { x: 82, y: 74, s: 104, t: -6 },
];
const BALL_SLOTS = [{ x: 30, y: 78, s: 54 }, { x: 60, y: 18, s: 38 }, { x: 10, y: 66, s: 30 }];

function chemScene(mod, extra = {}) {
  const sc = extra.tiles ? extra : MODULE_SCENES[mod];
  const box = el("div", { class: "cscene", style: `--c:${CHEM_COLORS[(mod - 1) % CHEM_COLORS.length]}` });
  sc.tiles.forEach((tx, i) => {
    const s = SCENE_SLOTS[i];
    const tile = chemTile(tx, { mod, size: s.s, tilt: s.t, cls: "float" });
    tile.style.left = s.x + "%"; tile.style.top = s.y + "%"; tile.style.animationDelay = `${-i * 1.3}s`;
    box.append(tile);
  });
  (sc.balls || []).forEach((sym, i) => {
    const s = BALL_SLOTS[i];
    const b = atomBall(sym, s.s);
    b.classList.add("float");
    b.style.left = s.x + "%"; b.style.top = s.y + "%"; b.style.animationDelay = `${-i * 2.1 - 0.7}s`;
    box.append(b);
  });
  return box;
}
