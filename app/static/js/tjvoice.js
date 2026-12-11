// Овози тоҷикии Муаллими AI: матнро ба сервер (/api/ai/tts) мефиристад ва WAV-ро пай дар пай мехонад.
// window.TjVoice = { ok, speak(text, {onstart, onend}), cancel(), speaking }
(() => {
  const audio = new Audio();
  audio.preload = "auto";
  let queue = [], playing = false, gen = 0, cur = null;
  const V = {
    ok: false,
    get speaking() { return playing || queue.length > 0; },
    speak(text, cb = {}) {
      if (!V.ok || !String(text).trim()) return;
      // Ҷумлаҳоро ҷудо мефиристем: аввалин зудтар садо медиҳад, боқӣ дар ҳамин вақт тайёр мешаванд
      const parts = String(text).match(/[^.!?…\n]+[.!?…]*/g) || [];
      for (const p of parts) {
        if (!/[\p{L}\d]/u.test(p)) continue;
        queue.push({ url: fetchWav(p.trim(), gen), cb });
      }
      if (!playing) next(gen);
    },
    cancel() {
      gen++; const q = queue; queue = [];
      q.forEach((it) => it.url.then((u) => u && URL.revokeObjectURL(u)));
      audio.pause(); audio.removeAttribute("src");
      const was = playing; playing = false;
      if (was && cur) cur.cb.onend?.();
      cur = null;
    },
  };

  function fetchWav(text, g) {
    return fetch("/api/ai/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) })
      .then((r) => (r.ok && r.status !== 204 ? r.blob() : null))
      .then((b) => (b && g === gen ? URL.createObjectURL(b) : null))
      .catch(() => null);
  }

  async function next(g) {
    if (g !== gen) return;
    const it = queue.shift();
    if (!it) { playing = false; const c = cur; cur = null; c?.cb.onend?.(); return; }
    playing = true;
    if (cur && cur.cb !== it.cb) cur.cb.onend?.();
    const url = await it.url;
    if (g !== gen) { if (url) URL.revokeObjectURL(url); return; }
    if (!url) { next(g); return; }
    cur = it; it.cb.onstart?.();
    audio.src = url;
    const done = () => { URL.revokeObjectURL(url); audio.onended = audio.onerror = null; next(g); };
    audio.onended = audio.onerror = done;
    audio.play().catch(done);
  }

  // Safari/iOS: аудиоро бо аввалин ламси корбар «мекушоем», то баъдтар бе ламс садо диҳад
  const unlock = () => {
    if (!playing) { audio.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="; audio.play().catch(() => {}); }
    removeEventListener("pointerdown", unlock, true); removeEventListener("keydown", unlock, true);
  };
  addEventListener("pointerdown", unlock, true); addEventListener("keydown", unlock, true);

  V.ready = fetch("/api/ai/status").then((r) => r.json()).then((d) => { V.ok = !!d.tts; return V.ok; }).catch(() => false);
  window.TjVoice = V;
})();
