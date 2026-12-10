// Quiz: дар ҳар экран як савол. Се навъ: пӯшида (A–D), мувофиқоварӣ (A–D ↔ 1–5), кушода (адад).
// Таймер нест. Дар охир — натиҷа бо ситораҳо ва конфетти. Натиҷа дар localStorage нигоҳ дошта мешавад.
"use strict";

const QR = document.getElementById("quizRoot");
const N = Number(QR.dataset.day);
const LETTERS = ["A", "B", "C", "D"];
const PAIR_COLORS = ["#4f8cff", "#ffc53d", "#2ecc71", "#a970ff"];

let Q = [];          // саволҳо аз API
let A = [];          // ҷавобҳо: {done, ok, ...}
let idx = 0;         // рақами экран; idx === Q.length → экрани натиҷа
let dayInfo = null;

const $ = (id) => document.getElementById(id);
const fmtNum = (v) => String(v).replace(".", ",");

// ───────────────────────── Ёрирасонҳо ─────────────────────────
function kindLabel(q) {
  return { single: t("kindSingle"), matching: t("kindMatching"), open: t("kindOpen") }[q.kind];
}

function feedback(ok, extra = []) {
  return el("div", { class: "qfb " + (ok ? "ok" : "bad") },
    el("div", { class: "qfb-head" }, ok ? `✅ ${t("right")}` : `❌ ${t("wrongAns")}`),
    extra,
    el("div", { class: "qfb-expl" }, pick(Q[idx], "explanation")),
  );
}

// ───────────────────────── Саволи пӯшида ─────────────────────────
function renderSingle(q, a) {
  const opts = pick(q, "options");
  const grid = el("div", { class: "opts" });
  opts.forEach((text, i) => {
    let cls = `opt c${i}`;
    if (a.done) {
      if (i === q.correct) cls += " is-right";
      else if (i === a.choice) cls += " is-wrong";
      else cls += " is-dim";
    }
    grid.append(el("button", {
      type: "button", class: cls, disabled: a.done || null,
      onclick: () => answerSingle(i),
    },
      el("span", { class: "opt-letter" }, LETTERS[i]),
      el("span", { class: "opt-text" }, text),
      a.done && i === q.correct ? el("span", { class: "opt-mark" }, "✅") : null,
      a.done && i === a.choice && i !== q.correct ? el("span", { class: "opt-mark" }, "❌") : null,
    ));
  });
  return [grid, a.done ? feedback(a.ok) : null];
}

function answerSingle(i) {
  const a = A[idx];
  if (a.done) return;
  Object.assign(a, { done: true, choice: i, ok: i === Q[idx].correct });
  afterAnswer();
}

// ───────────────────────── Масъалаи кушода ─────────────────────────
function parseNum(s) {
  if (!s || s === "-" || s === ",") return null;
  const v = Number(s.replace(",", "."));
  return Number.isFinite(v) ? v : null;
}

function renderOpen(q, a) {
  a.input ??= "";
  const unit = (LANG === "ru" && q.correct.unit_ru) || q.correct.unit || "";
  const display = el("div", { class: "num-display" + (a.done ? (a.ok ? " ok" : " bad") : "") },
    el("span", { class: "num-value" }, (a.input || "…").replace(/^-/, "−")),
    unit ? el("span", { class: "num-unit" }, unit) : null);

  const keys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", ",", "0", "⌫", "±"];
  const pad = el("div", { class: "keypad" }, keys.map((k) => el("button", {
    type: "button", class: "key" + (k === "⌫" ? " key-back" : ""), disabled: a.done || null,
    onclick: () => typeKey(k),
  }, k)));
  pad.append(el("button", {
    type: "button", class: "key key-ok", disabled: a.done || parseNum(a.input) === null || null,
    onclick: answerOpen,
  }, `✔ ${t("check")}`));

  const out = [el("p", { class: "muted small-hint" }, t("enterNumber")),
    el("div", { class: "open-wrap" }, display, pad)];
  if (a.done) {
    out.push(feedback(a.ok, [
      el("div", { class: "qfb-line" }, `${t("yourAnswer")}: `, el("b", {}, `${a.input} ${unit}`)),
      el("div", { class: "qfb-line" }, `${t("correctAnswer")}: `, el("b", {}, `${fmtNum(q.correct.value)} ${unit}`)),
    ]));
  }
  return out;
}

function typeKey(k) {
  const a = A[idx];
  if (a.done) return;
  let s = a.input || "";
  if (k === "⌫") s = s.slice(0, -1);
  else if (k === "±") s = s.startsWith("-") ? s.slice(1) : "-" + s;
  else if (k === ",") { if (!s.includes(",")) s = (s || "0") + ","; }
  else if (s.replace(/[,-]/g, "").length < 9) s = s === "0" ? k : s === "-0" ? "-" + k : s + k;
  a.input = s;
  render();
}

function answerOpen() {
  const a = A[idx], q = Q[idx];
  const v = parseNum(a.input);
  if (a.done || v === null) return;
  const tol = q.correct.tolerance ?? 0;
  Object.assign(a, { done: true, value: v, ok: Math.abs(v - q.correct.value) <= tol + 1e-9 });
  afterAnswer();
}

// ───────────────────────── Мувофиқоварӣ ─────────────────────────
// a.pairs: { leftIndex: rightIndex }, a.sel: интихоби ҷорӣ {side, i}
function renderMatching(q, a) {
  a.pairs ??= {};
  const o = pick(q, "options");
  const wrap = el("div", { class: "match" });
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("match-lines");
  const colL = el("div", { class: "match-col left" });
  const colR = el("div", { class: "match-col right" });

  const usedRight = new Map(Object.entries(a.pairs).map(([l, r]) => [r, Number(l)]));
  o.left.forEach((text, i) => {
    const paired = a.pairs[i] !== undefined;
    let cls = "mitem";
    if (paired) cls += " paired";
    if (a.sel && a.sel.side === "L" && a.sel.i === i) cls += " sel";
    if (a.done) cls += a.pairs[i] === q.correct[i] ? " is-right" : " is-wrong";
    colL.append(el("button", {
      type: "button", class: cls, "data-side": "L", "data-i": i, disabled: a.done || null,
      style: paired && !a.done ? `--pc:${PAIR_COLORS[i]}` : null,
    }, el("span", { class: "mtag" }, LETTERS[i]), el("span", { class: "mtext" }, text),
      el("span", { class: "mdot" })));
  });
  o.right.forEach((text, j) => {
    const l = usedRight.get(j);
    let cls = "mitem";
    if (l !== undefined) cls += " paired";
    if (a.sel && a.sel.side === "R" && a.sel.i === j) cls += " sel";
    if (a.done && q.correct.includes(j)) cls += " is-target";
    colR.append(el("button", {
      type: "button", class: cls, "data-side": "R", "data-i": j, disabled: a.done || null,
      style: l !== undefined && !a.done ? `--pc:${PAIR_COLORS[l]}` : null,
    }, el("span", { class: "mdot" }), el("span", { class: "mtag num" }, j + 1), el("span", { class: "mtext" }, text)));
  });
  wrap.append(colL, colR, svg);
  attachMatchInput(wrap, a);

  const ready = Object.keys(a.pairs).length === 4;
  const out = [el("p", { class: "muted small-hint" }, t("matchHint")), wrap];
  if (!a.done) {
    out.push(el("div", { class: "match-actions" },
      el("button", { type: "button", class: "btn primary big-check", disabled: !ready || null, onclick: answerMatching },
        `✔ ${t("check")}`)));
  } else {
    const k = q.correct.filter((r, l) => a.pairs[l] === r).length;
    const key = q.correct.map((r, l) => `${LETTERS[l]}${r + 1}`).join(" ");
    out.push(feedback(a.ok, [
      el("div", { class: "qfb-line" }, t("matchScore", { k })),
      el("div", { class: "qfb-line" }, `${t("correctAnswer")}: `, el("b", {}, key)),
    ]));
  }
  requestAnimationFrame(() => drawLines(wrap, svg, q, a));
  return out;
}

function point(btn, side, wrapRect) {
  const d = btn.querySelector(".mdot").getBoundingClientRect();
  return { x: d.left + d.width / 2 - wrapRect.left, y: d.top + d.height / 2 - wrapRect.top };
}

function drawLines(wrap, svg, q, a, temp = null) {
  if (!wrap.isConnected) return;
  const r = wrap.getBoundingClientRect();
  svg.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`);
  svg.replaceChildren();
  const L = wrap.querySelectorAll('.mitem[data-side="L"]');
  const R = wrap.querySelectorAll('.mitem[data-side="R"]');
  const line = (p1, p2, color, dash) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const mx = (p1.x + p2.x) / 2;
    path.setAttribute("d", `M${p1.x},${p1.y} C${mx},${p1.y} ${mx},${p2.y} ${p2.x},${p2.y}`);
    path.setAttribute("stroke", color);
    path.setAttribute("stroke-width", "7");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke-linecap", "round");
    if (dash) path.setAttribute("stroke-dasharray", "4 14");
    svg.append(path);
  };
  for (const [l, rr] of Object.entries(a.pairs)) {
    const ok = q.correct[l] === rr;
    const color = a.done ? (ok ? "#2ecc71" : "#ff5d5d") : PAIR_COLORS[l];
    line(point(L[l], "L", r), point(R[rr], "R", r), color, false);
  }
  if (a.done) { // ҷуфтҳои дуруст, ки хонанда пайваст накард — бо хати нуқтагӣ
    q.correct.forEach((rr, l) => {
      if (a.pairs[l] !== rr) line(point(L[l], "L", r), point(R[rr], "R", r), "#2ecc71", true);
    });
  }
  if (temp) line(temp.from, temp.to, "#ffffff", true);
}

function connect(a, l, r) {
  for (const [k, v] of Object.entries(a.pairs)) if (v === r) delete a.pairs[k]; // банди рост банд буд
  a.pairs[l] = r;
}

function attachMatchInput(wrap, a) {
  let drag = null;
  const itemAt = (x, y) => document.elementFromPoint(x, y)?.closest?.(".mitem");
  wrap.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".mitem");
    if (!b || a.done) return;
    const r = wrap.getBoundingClientRect();
    drag = { side: b.dataset.side, i: Number(b.dataset.i), from: point(b, b.dataset.side, r), moved: false, id: e.pointerId };
  });
  wrap.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const r = wrap.getBoundingClientRect();
    const to = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (!drag.moved && Math.hypot(to.x - drag.from.x, to.y - drag.from.y) < 25) return;
    if (!drag.moved) { drag.moved = true; try { wrap.setPointerCapture(e.pointerId); } catch { /* */ } }
    e.preventDefault();
    drawLines(wrap, wrap.querySelector("svg"), Q[idx], a, { from: drag.from, to });
  });
  wrap.addEventListener("pointerup", (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    const target = itemAt(e.clientX, e.clientY);
    if (d.moved) {
      if (target && target.dataset.side !== d.side) {
        const l = d.side === "L" ? d.i : Number(target.dataset.i);
        const r = d.side === "L" ? Number(target.dataset.i) : d.i;
        connect(a, l, r); a.sel = null;
      }
      render();
      return;
    }
    tapItem(a, d.side, d.i);
  });
  wrap.addEventListener("pointercancel", () => { drag = null; render(); });
}

function tapItem(a, side, i) {
  if (a.sel && a.sel.side !== side) {
    const l = side === "L" ? i : a.sel.i;
    const r = side === "L" ? a.sel.i : i;
    connect(a, l, r); a.sel = null;
  } else if (a.sel && a.sel.side === side && a.sel.i === i) {
    a.sel = null;
  } else if (side === "L" && a.pairs[i] !== undefined && !a.sel) {
    delete a.pairs[i];          // пахши дубора ба банди пайвастшуда — ҷуфтро нест мекунад
    a.sel = { side, i };
  } else {
    a.sel = { side, i };
  }
  render();
}

function answerMatching() {
  const a = A[idx], q = Q[idx];
  if (a.done || Object.keys(a.pairs).length !== 4) return;
  Object.assign(a, { done: true, sel: null, ok: q.correct.every((r, l) => a.pairs[l] === r) });
  afterAnswer();
}

// ───────────────────────── Экран ва навигатсия ─────────────────────────
function afterAnswer() {
  logAnswer(N, A[idx].ok); // профил: чанд масъала дар як рӯз
  render();
  if (A.every((x) => x.done)) saveResult();
  setTimeout(() => $("qNext").focus({ preventScroll: true }), 50);
}

function score() { return A.filter((x) => x.ok).length; }

let testLogged = false;
function saveResult() {
  Progress.set(N, { test: { score: score(), total: Q.length, at: Date.now() } });
  if (!testLogged) { testLogged = true; logTest(N, score(), Q.length); }
}

function renderDots() {
  $("qdots").replaceChildren(...Q.map((q, i) => el("button", {
    type: "button",
    class: "qdot" + (i === idx ? " on" : "") + (A[i].done ? (A[i].ok ? " ok" : " bad") : ""),
    "aria-label": String(i + 1), onclick: () => { idx = i; render(); },
  }, i + 1)));
}

function render() {
  const title = t(dayInfo?.type === "mock" ? "stepMock" : "stepTest");
  $("quizTitle").textContent = `${title} · ${t("dayN", { n: partCode(N) })}`;
  if (!Q.length) {
    $("qCard").replaceChildren(el("p", { class: "muted" }, t("noQuestions")));
    $("quizNav").hidden = true;
    return;
  }
  renderDots();
  if (idx >= Q.length) return renderResult();

  const q = Q[idx], a = A[idx];
  const body = q.kind === "single" ? renderSingle(q, a) : q.kind === "open" ? renderOpen(q, a) : renderMatching(q, a);
  const card = $("qCard");
  const fresh = card.dataset.idx !== String(idx);
  card.dataset.idx = String(idx);
  card.replaceChildren(
    el("div", { class: "qmeta" },
      el("span", { class: "qnum" }, t("qOf", { i: idx + 1, n: Q.length })),
      el("span", { class: "qkind k-" + q.kind }, kindLabel(q))),
    el("h2", { class: "qtext" }, pick(q, "text")),
    ...[body].flat().filter(Boolean),
  );
  if (fresh) { card.classList.remove("enter"); void card.offsetWidth; card.classList.add("enter"); }

  $("quizNav").hidden = false;
  $("qPrev").disabled = idx === 0;
  const last = idx === Q.length - 1;
  $("qNext").replaceChildren(last ? `🏁 ${t("showResult")}` : `${t("next")} ▶`);
}

function renderResult() {
  const s = score(), n = Q.length, ratio = s / n;
  const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : ratio >= 0.3 ? 1 : 0;
  saveResult();
  const actions = [
    el("button", { type: "button", class: "btn", onclick: restart }, `↺ ${t("again")}`),
    el("a", { class: "btn", href: `${BASE()}/day/${N}` }, `◀ ${t("toDay")}`),
  ];
  if (N < 48) actions.push(el("a", { class: "btn primary", href: `${BASE()}/day/${N + 1}` }, `${t("nextDay")} ▶`));
  $("qCard").dataset.idx = "result";
  $("qCard").replaceChildren(el("div", { class: "result" },
    el("p", { class: "result-label" }, t("results")),
    el("div", { class: "result-score" }, el("span", { class: "rs" }, s), el("span", { class: "rn" }, ` / ${n}`)),
    el("div", { class: "stars", "aria-label": `${stars} / 3` },
      [0, 1, 2].map((k) => el("span", { class: "star" + (k < stars ? " on" : ""), style: `animation-delay:${0.25 + k * 0.25}s` }, "★"))),
    el("p", { class: "result-msg" }, t(`res${stars}`)),
    el("div", { class: "result-actions" }, actions),
  ));
  $("quizNav").hidden = true;
  if (stars >= 1) confetti(stars);
}

function restart() {
  testLogged = false;
  A = Q.map(() => ({ done: false }));
  idx = 0;
  $("quizNav").hidden = false;
  render();
}

$("qPrev").addEventListener("click", () => { if (idx > 0) { idx--; render(); } });
$("qNext").addEventListener("click", () => { if (idx < Q.length) { idx++; render(); } });

document.addEventListener("keydown", (e) => {
  if (!Q.length || idx >= Q.length || e.altKey || e.ctrlKey || e.metaKey) return;
  const q = Q[idx], a = A[idx];
  if (q.kind === "single" && !a.done) {
    const k = "abcd".indexOf(e.key.toLowerCase()), d = "1234".indexOf(e.key);
    if (k >= 0 || d >= 0) { answerSingle(k >= 0 ? k : d); return; }
  }
  if (q.kind === "open" && !a.done) {
    if (/^[0-9]$/.test(e.key)) return typeKey(e.key);
    if (e.key === "," || e.key === ".") return typeKey(",");
    if (e.key === "-" || e.key === "−") return typeKey("±");
    if (e.key === "Backspace") return typeKey("⌫");
    if (e.key === "Enter") return answerOpen();
  }
  if (e.key === "ArrowRight" || (e.key === "Enter" && a.done)) { e.preventDefault(); $("qNext").click(); }
  if (e.key === "ArrowLeft") { e.preventDefault(); $("qPrev").click(); }
});
window.addEventListener("resize", () => { if (Q[idx]?.kind === "matching") render(); });

// ───────────────────────── Конфетти ─────────────────────────
function confetti(level) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = $("confetti"), ctx = cv.getContext("2d");
  const W = (cv.width = innerWidth * devicePixelRatio), H = (cv.height = innerHeight * devicePixelRatio);
  cv.style.display = "block";
  const colors = ["#4f8cff", "#ffc53d", "#2ecc71", "#a970ff", "#ff6b8a", "#ffffff"];
  const parts = Array.from({ length: 90 * level }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35,
    vx: (Math.random() - 0.5) * 26 * devicePixelRatio, vy: (-Math.random() * 26 - 8) * devicePixelRatio,
    s: (6 + Math.random() * 10) * devicePixelRatio, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
    c: colors[(Math.random() * colors.length) | 0],
  }));
  const t0 = performance.now();
  (function frame(now) {
    const age = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.vy += 0.6 * devicePixelRatio; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.globalAlpha = Math.max(0, 1 - age / 4);
      ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      ctx.restore();
    }
    if (age < 4) requestAnimationFrame(frame);
    else { ctx.clearRect(0, 0, W, H); cv.style.display = "none"; }
  })(t0);
}

// ───────────────────────── Оғоз ─────────────────────────
(async () => {
  try {
    [Q, dayInfo] = await Promise.all([
      api(`/api/days/${N}/questions`),
      api(`/api/days/${N}`),
    ]);
  } catch { return showError($("qCard")); }
  // Тартиби ММТ: аввал пӯшида, баъд мувофиқоварӣ, дар охир масъалаҳои кушода
  const rank = { single: 0, matching: 1, open: 2 };
  Q = Q.map((q, i) => [q, i]).sort((a, b) => rank[a[0].kind] - rank[b[0].kind] || a[1] - b[1]).map((x) => x[0]);
  restart();
})();
document.addEventListener("langchange", () => { if (dayInfo) render(); });
