"""Овози тоҷикии Муаллими AI (матн → овоз) — модели Meta MMS-TTS барои тоҷикӣ (VITS, ONNX).

Модел дар компютери худи сервер кор мекунад, интернет ва калид лозим нест:
  data/tts/model.onnx  — https://huggingface.co/Safar-2009-tj/mms-tts-tgk-onnx (ONNX-и facebook/mms-tts-tgk)
  data/tts/vocab.json  — https://huggingface.co/facebook/mms-tts-tgk
Иҷозатнома: CC-BY-NC 4.0 (истифодаи тиҷоратӣ манъ аст).
"""
import io
import json
import os
import re
import threading
import wave
from collections import OrderedDict

from ..config import DATA_DIR

DIR = DATA_DIR / "tts"
MODEL = DIR / "model.onnx"
VOCAB = DIR / "vocab.json"
RATE = 16000
SPEED = float(os.environ.get("TTS_SPEED") or 1.0)  # >1 — тезтар (агар модел length_scale-ро қабул кунад)

# Ғафсии овози муаллим: 1.0 — овози аслии модел (~119 Гс), камтар — пасттар ва мардонатар
PITCH = min(1.2, max(0.7, float(os.environ.get("TTS_PITCH") or 0.86)))

_session = None
_vocab: dict[str, int] | None = None
_load_lock = threading.Lock()


def tts_available() -> bool:
    """Модел ~114 МБ: то пурра боргирӣ нашавад — овози браузер."""
    try:
        if MODEL.stat().st_size <= 100e6 or VOCAB.stat().st_size <= 10:
            return False
        import importlib.util
        return importlib.util.find_spec("onnxruntime") is not None
    except OSError:
        return False


SOURCES = (
    (VOCAB, "https://huggingface.co/facebook/mms-tts-tgk/resolve/main/vocab.json"),
    (MODEL, "https://huggingface.co/Safar-2009-tj/mms-tts-tgk-onnx/resolve/main/model.onnx"),
)


def ensure_model() -> None:
    """Дар хостинг: агар модел набошад, дар пасзамина боргирӣ мекунад (~114 МБ). Хомӯш: TTS_DOWNLOAD=0."""
    if tts_available() or os.environ.get("TTS_DOWNLOAD") == "0":
        return

    def job():
        import shutil
        import urllib.request
        try:
            DIR.mkdir(parents=True, exist_ok=True)
            for file, url in SOURCES:
                if file.exists() and file.stat().st_size > (100e6 if file is MODEL else 10):
                    continue
                tmp = file.with_suffix(".part")
                with urllib.request.urlopen(url, timeout=60) as r, open(tmp, "wb") as f:
                    shutil.copyfileobj(r, f)
                tmp.replace(file)
            print("✔ Овози тоҷикӣ: модел боргирӣ шуд")
        except Exception as e:  # noqa: BLE001 — сайт бе модел ҳам кор мекунад
            print("TTS: модел боргирӣ нашуд:", e)

    threading.Thread(target=job, daemon=True).start()


def _load():
    global _session, _vocab
    if _session is not None:
        return
    with _load_lock:
        if _session is None:
            import onnxruntime as ort
            _vocab = json.loads(VOCAB.read_text(encoding="utf-8"))
            opts = ort.SessionOptions()
            opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
            _session = ort.InferenceSession(str(MODEL), opts, providers=["CPUExecutionProvider"])


# ───────── Рақам → калима (тоҷикӣ) ─────────
ONES = ["сифр", "як", "ду", "се", "чор", "панҷ", "шаш", "ҳафт", "ҳашт", "нӯҳ", "даҳ",
        "ёздаҳ", "дувоздаҳ", "сенздаҳ", "чордаҳ", "понздаҳ", "шонздаҳ", "ҳабдаҳ", "ҳаждаҳ", "нуздаҳ"]
TENS = ["", "", "бист", "сӣ", "чил", "панҷоҳ", "шаст", "ҳафтод", "ҳаштод", "навад"]
BIG = [(10**9, "миллиард"), (10**6, "миллион"), (10**3, "ҳазор")]


def _join(parts: list[str]) -> str:
    """«бист» + «панҷ» → «бисту панҷ», «сӣ» + «ду» → «сию ду»."""
    out = []
    for i, p in enumerate(parts):
        if i == len(parts) - 1:
            out.append(p)
        elif re.search(r"[ӣи]$", p):
            out.append(re.sub(r"ӣ$", "и", p) + "ю")
        elif re.search(r"[аоуеэӯ]$", p):
            out.append(p + "ю")
        else:
            out.append(p + "у")
    return " ".join(out)


def _below1000(n: int) -> list[str]:
    parts = []
    h, r = divmod(n, 100)
    if h:
        parts.append("сад" if h == 1 else ONES[h] + "сад")
    if r >= 20:
        parts.append(TENS[r // 10])
        if r % 10:
            parts.append(ONES[r % 10])
    elif r:
        parts.append(ONES[r])
    return parts


def number_words(n: int) -> str:
    if n == 0:
        return ONES[0]
    if n >= 10**12:
        return " ".join(ONES[int(d)] for d in str(n))
    groups = []
    for v, w in BIG:
        k = n // v
        if k:
            groups.append(w if (k == 1 and v == 1000) else f"{_join(_below1000(k))} {w}")
            n %= v
    if n:
        groups.extend(_below1000(n))
    return _join(groups)


FRAC = ["", "даҳум", "садум", "ҳазорум"]


def read_number(s: str) -> str:
    s = re.sub(r"[\s ]", "", s)
    neg = bool(re.match(r"^[-−–]", s))
    s = re.sub(r"^[-−–]", "", s)
    parts = re.split(r"[.,]", s)
    int_part, frac = parts[0], (parts[1] if len(parts) > 1 else "")
    out = number_words(int(int_part or "0"))
    if frac:
        if len(frac) <= 3:
            out = f"{out} бутуну {number_words(int(frac))} {FRAC[len(frac)]}"
        else:
            out = f"{out} вергули {' '.join(ONES[int(d)] for d in frac)}"
    return ("минус " if neg else "") + out


# ───────── Тоза кардани матн барои хондан ─────────
UNITS = {
    "м/с²": "метр дар сония дар квадрат", "м/с": "метр дар сония", "км/с": "километр дар сония", "км/соат": "километр дар соат",
    "г/мол": "грамм дар мол", "кг/м³": "килограмм дар метри мукааб", "г/см³": "грамм дар сантиметри мукааб",
    "мм": "миллиметр", "см": "сантиметр", "км": "километр", "м²": "метри квадратӣ", "м³": "метри мукааб", "м": "метр",
    "кг": "килограмм", "мг": "миллиграмм", "г": "грамм", "мс": "миллисония", "с": "сония", "мин": "дақиқа", "соат": "соат",
    "кН": "килонютон", "Н": "нютон", "кҶ": "килоҷоул", "Ҷ": "ҷоул", "кВт": "киловатт", "Вт": "ватт", "кВ": "киловолт", "В": "волт",
    "мА": "миллиампер", "А": "ампер", "кОм": "килоом", "Ом": "ом", "кПа": "килопаскал", "Па": "паскал", "Гс": "герс", "Кл": "кулон",
    "Тл": "тесла", "Ф": "фарад", "мол": "мол", "мл": "миллилитр", "л": "литр", "K": "келвин", "К": "келвин", "°C": "дараҷаи селсий",
    "°": "дараҷа", "%": "фоиз",
}
UNIT_RE = re.compile(r"([0-9])\s*(" + "|".join(re.escape(u) for u in sorted(UNITS, key=len, reverse=True)) + r")(?![^\W_])")

LATIN = {"a": "а", "b": "бе", "c": "це", "d": "де", "e": "е", "f": "эф", "g": "же", "h": "аш", "i": "и", "j": "йот", "k": "ка", "l": "эл",
         "m": "эм", "n": "эн", "o": "о", "p": "пе", "q": "ку", "r": "эр", "s": "эс", "t": "те", "u": "у", "v": "ве", "w": "дубл ве",
         "x": "икс", "y": "игрек", "z": "зет"}
GREEK = {"α": "алфа", "β": "бета", "γ": "гамма", "δ": "делта", "Δ": "делта", "ε": "эпсилон", "η": "эта", "θ": "тета", "λ": "лямбда",
         "μ": "мю", "ν": "ню", "π": "пи", "ρ": "ро", "σ": "сигма", "τ": "тау", "φ": "фи", "ω": "омега", "Ω": "ом"}
# Элементҳои дуҳарфа бо номи тоҷикӣ (H₂SO₄ → «аш ду эс о чор», NaCl → «натрий хлор»)
ELEM = {"He": "гелий", "Li": "литий", "Be": "бериллий", "Ne": "неон", "Na": "натрий", "Mg": "магний", "Al": "алюминий", "Si": "силитсий",
        "Cl": "хлор", "Ar": "аргон", "Ca": "калсий", "Cr": "хром", "Mn": "марганетс", "Fe": "феррум", "Co": "кобалт", "Ni": "никел",
        "Cu": "купрум", "Zn": "руҳ", "Br": "бром", "Ag": "аргентум", "Sn": "станнум", "Ba": "барий", "Au": "аурум", "Hg": "гидраргирум",
        "Pb": "плюмбум", "Se": "селен"}
SUP = {"⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-"}
SUB = {"₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9"}
CYR_FIX = {"щ": "ш", "ы": "и", "ц": "тс"}  # ҳарфҳои русӣ, ки модел намедонад


def _sup(m: re.Match) -> str:
    v = "".join(SUP[c] for c in m.group(0))
    return " дар квадрат" if v == "2" else " дар куб" if v == "3" else f" дар дараҷаи {v}"


def _num(m: re.Match) -> str:
    s = m.group(0)
    lead = " " if re.match(r"\s", s) else ""
    t = s.strip()
    # «2 000 000» — гурӯҳҳои ҳазор; «1 2» — ду рақами алоҳида
    if re.fullmatch(r"[-−–]?[0-9]{1,3}( [0-9]{3})+([.,][0-9]+)?", t):
        return lead + read_number(t) + " "
    return lead + " ".join(read_number(x) for x in re.split(r"\s+", t)) + " "


def _latin(m: re.Match) -> str:
    toks = re.findall(r"[A-Z][a-z]?|[a-z]", m.group(0))
    return " " + " ".join(ELEM.get(t) or " ".join(LATIN[c] for c in t.lower()) for t in toks) + " "


def normalize_tj(text: str) -> str:
    s = str(text)
    s = re.sub("[\U0001F300-\U0001FAFF☀-➿️]", " ", s)
    s = re.sub(r"\*\*|__|`|#+", " ", s)
    s = re.sub(r"[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+", _sup, s)
    s = re.sub(r"[₀-₉]+", lambda m: " " + "".join(SUB[c] for c in m.group(0)) + " ", s)
    s = UNIT_RE.sub(lambda m: f"{m.group(1)} {UNITS[m.group(2)]}", s)
    s = re.sub(r"([0-9])\s*·\s*10", r"\1 зарб ба 10", s)
    s = re.sub("[-−–]?[0-9][0-9  ]*(?:[.,][0-9]+)?", _num, s)
    s = s.replace("=", " баробар ба ").replace("≈", " тақрибан ")
    s = re.sub(r"[×·*]", " зарб ба ", s).replace("÷", " тақсим ба ")
    s = s.replace("+", " ҷамъ ").replace("√", " решаи ")
    s = re.sub(r"[→⇒]", ", ", s).replace("/", " тақсим ба ")
    s = re.sub(r"[α-ωΑ-Ω]", lambda m: f" {GREEK.get(m.group(0), '')} ", s)
    s = re.sub(r"[A-Za-z]+", _latin, s)
    s = s.lower()
    s = re.sub(r"[щыц]", lambda m: CYR_FIX[m.group(0)], s)
    return re.sub(r"[ \t]+", " ", s).strip()


def _sentences(s: str) -> list[str]:
    """Ҷумлаҳо (ҳар як ≤ ~220 аломат) — модел бо ҷумлаҳои кӯтоҳ беҳтар кор мекунад."""
    out = []
    for raw in re.split(r"(?<=[.!?…:;\n])\s+", s):
        p = raw.strip()
        while len(p) > 220:
            cut = p.rfind(",", 0, 221)
            if cut < 60:
                cut = p.rfind(" ", 0, 221)
            if cut < 60:
                cut = 220
            out.append(p[:cut + 1])
            p = p[cut + 1:].strip()
        if re.search(r"[^\W\d_]", p):
            out.append(p)
    return out


def _tokenize(s: str) -> list[int]:
    ids = [_vocab[ch] for ch in s if ch in _vocab]
    out = [0] * (len(ids) * 2 + 1)  # add_blank: байни ҳар ҳарф pad (0)
    for i, x in enumerate(ids):
        out[i * 2 + 1] = x
    return out


def _synth_one(text: str):
    import numpy as np
    ids = _tokenize(text)
    if len(ids) < 3:
        return np.zeros(0, dtype=np.float32)
    n = len(ids)
    feeds = {}
    for inp in _session.get_inputs():
        if inp.name == "input_ids":
            feeds[inp.name] = np.array([ids], dtype=np.int64)
        elif inp.name == "attention_mask":
            feeds[inp.name] = np.ones((1, n), dtype=np.int64)
        elif inp.name in ("length_scale", "speaking_rate"):
            feeds[inp.name] = np.array([1 / SPEED if inp.name == "length_scale" else SPEED], dtype=np.float32)
    out = _session.run(None, feeds)[0]
    return np.asarray(out, dtype=np.float32).reshape(-1)


def _stretch(x, rate: float):
    """WSOLA: суръатро rate баробар тез мекунад, баландии овоз тағйир намеёбад."""
    import numpy as np
    n, hop, seek = 640, 320, 160  # 40 мс, 20 мс, ±10 мс
    if x.size < n * 3:
        return x
    win = np.hanning(n + 1)[:n].astype(np.float32)
    frames = int((x.size - n - seek) / (hop * rate))
    out = np.zeros(frames * hop + n, dtype=np.float32)
    norm = np.zeros_like(out)
    pos = 0
    for k in range(frames):
        if k:
            # қисмеро меёбем, ки идомаи табиии қисми пешина аст — бе «тарқиш»
            target = x[pos + hop:pos + hop + hop]
            lo = max(0, int(k * hop * rate) - seek)
            area = x[lo:lo + 2 * seek + hop]
            if target.size < hop or area.size <= hop:
                break
            c = np.correlate(area, target, "valid")
            e = np.cumsum(np.concatenate(([0.0], area.astype(np.float64) ** 2)))
            pos = lo + int(np.argmax(c / np.sqrt(e[hop:] - e[:-hop] + 1e-6)))
        fr = x[pos:pos + n]
        if fr.size < n:
            break
        out[k * hop:k * hop + n] += fr * win
        norm[k * hop:k * hop + n] += win
    return out / np.maximum(norm, 0.1)


def _deepen(x, ratio: float):
    """Овозро ғафстар мекунад (баландӣ ва тембр × ratio), дарозии нутқ ҳамон мемонад."""
    import numpy as np
    if x.size == 0 or abs(ratio - 1) < 0.01:
        return x
    slow = np.interp(np.arange(0, x.size - 1, ratio), np.arange(x.size), x).astype(np.float32)
    return _stretch(slow, 1 / ratio)


def _wav(samples) -> bytes:
    import numpy as np
    pcm = np.floor(np.clip(samples, -1, 1) * 32767 + 0.5).astype("<i2").tobytes()
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(pcm)
    return buf.getvalue()


_cache: "OrderedDict[str, bytes]" = OrderedDict()  # матн → wav (охирин 300)
_cache_lock = threading.Lock()


def speak_tj(text: str) -> bytes | None:
    import numpy as np
    norm = normalize_tj(text)[:1500]
    if not norm:
        return None
    with _cache_lock:
        if norm in _cache:
            _cache.move_to_end(norm)
            return _cache[norm]
    _load()
    gap = np.zeros(round(RATE * 0.22), dtype=np.float32)
    chunks = []
    for sn in _sentences(norm):
        a = _deepen(_synth_one(sn), PITCH)
        if a.size:
            chunks += [a, gap]
    if not chunks:
        return None
    allv = np.concatenate(chunks)
    peak = float(np.abs(allv).max())
    if peak > 0.01:  # баландии овоз: то 0.9
        allv = allv * (0.9 / peak)
    out = _wav(allv)
    with _cache_lock:
        _cache[norm] = out
        if len(_cache) > 300:
            _cache.popitem(last=False)
    return out
