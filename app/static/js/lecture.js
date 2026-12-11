// Саҳифаи лексия: слайдҳо, навори пешрафт, тугмаҳо, клавиатура, ҳаракати ангушт, тугмаи 3D.
"use strict";

const root = document.getElementById("lectureRoot");
const N = Number(root.dataset.day);
let day = null, idx = 0;
const modelCache = {};

const $ = (id) => document.getElementById(id);

// Сатри муодила: дорои «→» ва (бе матни қавс) ҳарфи кириллӣ надорад.
const CYR = /[А-Яа-яЁёҚқҒғӮӯҲҳҶҷӢӣ]/;
function isEquation(line) {
  if (!line.includes("→")) return false;
  const bare = line.replace(/\([^)]*\)/g, "");
  return !CYR.test(bare);
}

/** Матни слайдро ба блокҳо табдил медиҳад: рӯйхат (•), муодила, сарсатр. */
function renderBody(text) {
  const out = [];
  let ul = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("• ")) {
      ul ||= el("ul", { class: "bullets" });
      ul.append(el("li", {}, formatInline(line.slice(2))));
      continue;
    }
    if (ul) { out.push(ul); ul = null; }
    out.push(isEquation(line) ? el("div", { class: "eq" }, line) : el("p", {}, formatInline(line)));
  }
  if (ul) out.push(ul);
  return out;
}

/** Муодилаҳои дохили ҷумла (масалан «… → …;») ҳамчун матни оддӣ мемонанд,
 *  вале калимаҳои бо ҲАРФҲОИ КАЛОН таъкидшуда ғафс мешаванд. */
function formatInline(s) {
  const parts = s.split(/(?<!\p{L})([А-ЯЁҚҒӮҲҶӢ]{2,}(?:\s+[А-ЯЁҚҒӮҲҶӢ]{2,})*)(?!\p{L})/u);
  return parts.map((p, i) => (i % 2 ? el("strong", { class: "hl" }, p) : p));
}

function renderMedia(s) {
  const box = $("slideMedia");
  const items = [];
  if (s.image) {
    // Агар расм набошад — ҷои холӣ нишон дода намешавад: матн тамоми паҳноиро мегирад
    const img = el("img", { src: `/static/img/${s.image}`, alt: pick(s, "title"), loading: "lazy" });
    img.addEventListener("error", () => { img.remove(); if (!box.children.length) { box.hidden = true; $("slide").classList.add("no-media"); } }, { once: true });
    items.push(img);
  }
  if (s.model3d_key) {
    items.push(el("button", { class: "btn btn-3d", type: "button", onclick: () => open3D(s.model3d_key) },
      t("view3d")));
  }
  box.replaceChildren(...items);
  box.hidden = items.length === 0;
  $("slide").classList.toggle("no-media", items.length === 0);
}

function render() {
  const slides = day.slides;
  const s = slides[idx];
  $("slideTitle").textContent = pick(s, "title");
  $("slideBody").replaceChildren(...renderBody(pick(s, "body")));
  renderMedia(s);

  const pct = Math.round(((idx + 1) / slides.length) * 100);
  $("progressFill").style.width = pct + "%";
  $("progress").setAttribute("aria-valuenow", pct);
  $("slideCount").textContent = t("slideOf", { i: idx + 1, n: slides.length });

  $("dots").replaceChildren(...slides.map((_, i) => el("button", {
    type: "button", class: "dot" + (i === idx ? " on" : ""), "aria-label": String(i + 1),
    onclick: () => go(i),
  })));
  $("prevBtn").disabled = idx === 0;
  const last = idx === slides.length - 1;
  $("nextBtn").replaceChildren(last ? `${t("finish")} ✓` : `${t("next")} →`);

  if (last) Progress.set(N, { lectureDone: true });
  history.replaceState(null, "", `${BASE()}/day/${N}/lecture?s=${idx + 1}`);
  const sl = $("slide");
  sl.classList.remove("enter"); void sl.offsetWidth; sl.classList.add("enter");
}

function go(i) {
  if (!day) return;
  if (i >= day.slides.length) { location.href = `${BASE()}/day/${N}`; return; }
  idx = Math.max(0, i);
  render();
}

$("prevBtn").addEventListener("click", () => go(idx - 1));
$("nextBtn").addEventListener("click", () => go(idx + 1));
document.addEventListener("keydown", (e) => {
  if (!$("modal3d").hidden) { if (e.key === "Escape") close3D(); return; }
  if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); go(idx + 1); }
  if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(idx - 1); }
});

// Ҳаракати ангушт (swipe) дар тахта ва телефон
let sx = null, sy = 0;
$("slide").addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") { sx = e.clientX; sy = e.clientY; } });
$("slide").addEventListener("pointerup", (e) => {
  if (sx == null) return;
  const dx = e.clientX - sx, dy = e.clientY - sy;
  sx = null;
  if (Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy) * 1.5) go(idx + (dx < 0 ? 1 : -1));
});

// ── Равзанаи 3D (намоиш дар марҳилаи 4) ──
async function open3D(key) {
  $("modal3d").hidden = false;
  $("modalTitle").textContent = t("loading");
  $("modalNote").textContent = "";
  $("viewer").replaceChildren(el("div", { class: "placeholder tall" },
    el("span", { class: "ph-icon" }, "🧊"), el("span", {}, t("viewer3dSoon"))));
  $("modalClose").focus();
  try {
    const m = modelCache[key] ||= await api(`/api/models3d/${key}`);
    $("modalTitle").textContent = pick(m, "name");
    $("modalNote").textContent = m.data[`note_${LANG}`] || "";
  } catch { $("modalTitle").textContent = t("loadError"); }
}
function close3D() { $("modal3d").hidden = true; }
$("modalClose").addEventListener("click", close3D);
$("modal3d").addEventListener("click", (e) => { if (e.target.id === "modal3d") close3D(); });

(async () => {
  try { day = await api(`/api/days/${N}`); }
  catch { return showError($("slideBody")); }
  if (!day.slides.length) {
    $("slideTitle").textContent = pick(day, "title");
    $("slideBody").replaceChildren(el("p", { class: "muted" }, t("noContent")));
    $("slideMedia").hidden = true;
    return;
  }
  const s = Number(new URLSearchParams(location.search).get("s")) - 1;
  idx = s > 0 && s < day.slides.length ? s : 0;
  render();
})();
document.addEventListener("langchange", () => {
  if (day && day.slides.length) render();
  if (!$("modal3d").hidden) close3D();
});
