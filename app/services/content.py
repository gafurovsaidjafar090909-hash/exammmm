"""Мундариҷаро аз content/*.json месанҷад ва ба хотира бор мекунад.

Файлҳо:
  content/plan.json      — химия: 5 модул ва 48 қисм
  content/day_NN.json    — химия: слайдҳо ва саволҳои қисми NN
  content/physics/…      — физика: ҳамон сохтор
  content/models3d.json  — моделҳои 3D
  content/lab.json       — реаксияҳои лабораторияи химия

Агар дар файл хато бошад, ContentError бо паёми фаҳмо (ба тоҷикӣ) партофта мешавад.
"""
import json
import math
import re
from pathlib import Path

from ..config import CONTENT_DIR, STATIC_DIR

IMG_DIR = STATIC_DIR / "img"
SUBJECT_DIRS = {"chem": CONTENT_DIR, "phys": CONTENT_DIR / "physics"}

QUESTION_PLAN = {
    "lesson": {"class": {"single": 10, "matching": 1, "open": 2}, "home": {"single": 3, "matching": 1, "open": 3}},
    "review": {"class": {"single": 10, "matching": 1, "open": 2}, "home": {"single": 3, "matching": 1, "open": 3}},
    "mock": {"class": {"single": 18, "matching": 2, "open": 7}},
}
SLIDES_RANGE = {"lesson": (5, 8), "review": (1, 8), "mock": (0, 2)}


class ContentError(Exception):
    pass


def _js(o) -> str:
    return json.dumps(o, ensure_ascii=False, separators=(",", ":"))


def read_json(file: Path):
    try:
        text = file.read_text(encoding="utf-8")
    except OSError:
        raise ContentError(f"{file.name}: файл ёфт нашуд")
    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        raise ContentError(f"{file.name}: JSON нодуруст — {e}")


def is_int(x) -> bool:
    if isinstance(x, bool):
        return False
    return isinstance(x, int) or (isinstance(x, float) and x.is_integer())


def is_num(x) -> bool:
    return not isinstance(x, bool) and isinstance(x, (int, float)) and math.isfinite(x)


def need(obj: dict, keys, where: str) -> None:
    for k in keys:
        optional = re.match(r"^(image|model3d|lab_)", k) is not None
        v = obj.get(k)
        if k not in obj or ((v == "" or v is None) and not optional):
            raise ContentError(f"{where}: майдони «{k}» нест ё холӣ аст")


def check_question(q: dict, where: str) -> None:
    need(q, ["kind", "place", "text_tj", "text_ru", "correct", "explanation_tj", "explanation_ru"], where)
    kind, ot, orr, c = q.get("kind"), q.get("options_tj"), q.get("options_ru"), q.get("correct")

    if kind == "single":
        if not (isinstance(ot, list) and isinstance(orr, list) and len(ot) == 4 and len(orr) == 4):
            raise ContentError(f"{where}: саволи пӯшида бояд 4 ҷавоб ба ҳар ду забон дошта бошад")
        if not (is_int(c) and 0 <= c <= 3):
            raise ContentError(f"{where}: correct бояд 0..3 бошад (0 = A)")
        if len(set(map(_js, ot))) != 4 or len(set(map(_js, orr))) != 4:
            raise ContentError(f"{where}: ҷавобҳо такрор мешаванд")
    elif kind == "matching":
        for lang, o in (("tj", ot), ("ru", orr)):
            if not (isinstance(o, dict) and len(o.get("left") or []) == 4 and len(o.get("right") or []) == 5):
                raise ContentError(f"{where}: мувофиқоварӣ ({lang}) бояд left: 4 ва right: 5 банд дошта бошад")
        if not (isinstance(c, list) and len(c) == 4 and all(is_int(i) and 0 <= i <= 4 for i in c)):
            raise ContentError(f"{where}: correct бояд 4 рақам аз 0..4 бошад (масалан [3, 4, 1, 0])")
        if len(set(c)) != 4:
            raise ContentError(f"{where}: дар мувофиқоварӣ як банди рост ду бор истифода шудааст")
    elif kind == "open":
        if ot is not None or orr is not None:
            raise ContentError(f"{where}: масъалаи кушода options надорад (null гузоред)")
        if not (isinstance(c, dict) and is_num(c.get("value"))):
            raise ContentError(f'{where}: correct бояд {{"value": адад, "tolerance": адад}} бошад')
        tol = c.get("tolerance", 0)
        tol = 0 if tol is None else tol
        if not is_num(tol) or tol < 0:
            raise ContentError(f"{where}: tolerance бояд адади мусбат бошад")
    else:
        raise ContentError(f"{where}: kind бояд single | matching | open бошад")
    if q.get("place") not in ("class", "home"):
        raise ContentError(f"{where}: place бояд class ё home бошад")


def check_day(day: dict, plan_day: dict, model_keys: set, fname: str) -> None:
    dtype = plan_day["type"]
    slides = day.get("slides") or []
    lo, hi = SLIDES_RANGE[dtype]
    if not (lo <= len(slides) <= hi):
        raise ContentError(f"{fname}: барои қисми «{dtype}» {lo}–{hi} слайд лозим, ҳозир {len(slides)}")
    for i, s in enumerate(slides):
        need(s, ["title_tj", "title_ru", "body_tj", "body_ru"], f"{fname}, слайди {i + 1}")
        if s.get("model3d_key") and s["model3d_key"] not in model_keys:
            raise ContentError(f"{fname}, слайди {i + 1}: модели 3D «{s['model3d_key']}» дар models3d.json нест")
    qs = day.get("questions") or []
    for i, q in enumerate(qs):
        check_question(q, f"{fname}, саволи {i + 1}")
    expected = QUESTION_PLAN[dtype]
    for place in ("class", "home"):
        want = expected.get(place, {})
        got = {k: sum(1 for q in qs if q.get("place") == place and q.get("kind") == k) for k in ("single", "matching", "open")}
        if any(got[k] != want.get(k, 0) for k in got):
            raise ContentError(f"{fname}: шумораи саволҳои «{place}» нодуруст: лозим {_js(want)}, ҳаст {_js(got)}")


def read_subject(subject: str, folder: Path, model_keys: set, lab_keys: set):
    tag = "" if subject == "chem" else f"{folder.name}/"
    plan = read_json(folder / "plan.json")
    numbers = sorted(d["number"] for d in plan["days"])
    if numbers != list(range(1, 49)):
        raise ContentError(f"{tag}plan.json: қисмҳо бояд аз 1 то 48 бе такрор бошанд")
    orders = {m["order"] for m in plan["modules"]}
    for d in plan["days"]:
        if d["module"] not in orders:
            raise ContentError(f"{tag}plan.json, қисми {d['number']}: модули {d['module']} нест")
        if d.get("lab_preset") and d["lab_preset"] not in lab_keys:
            raise ContentError(f"{tag}plan.json, қисми {d['number']}: lab_preset «{d['lab_preset']}» дар lab.json нест")
    plan_by_n = {d["number"]: d for d in plan["days"]}
    day_files: dict[int, dict] = {}
    for f in sorted(p.name for p in folder.iterdir() if re.match(r"^day_.*\.json$", p.name)):
        data = read_json(folder / f)
        if data.get("number") not in plan_by_n:
            raise ContentError(f"{tag}{f}: рақами қисм ({data.get('number')}) дар plan.json нест")
        check_day(data, plan_by_n[data["number"]], model_keys, f"{tag}{f}")
        day_files[data["number"]] = data
    return plan, day_files


# ── Омехтани ҷавобҳо бо тухми собит — айнан мисли server/content.js (ҳамон тартиб дар ҳар ду сервер) ──
def _i32(x: int) -> int:
    x &= 0xFFFFFFFF
    return x - 0x100000000 if x >= 0x80000000 else x


def _imul(a: int, b: int) -> int:
    return _i32((a & 0xFFFFFFFF) * (b & 0xFFFFFFFF))


def seeded(s: str):
    h = 2166136261
    for ch in s:
        h = _imul(_i32(h) ^ ord(ch), 16777619)
    state = [h]

    def rnd() -> float:
        h0 = _i32(state[0])
        a = _imul(_i32(h0 ^ ((h0 & 0xFFFFFFFF) >> 15)), 2246822507)
        b = _imul(_i32(h0 ^ ((h0 & 0xFFFFFFFF) >> 13)), 3266489909)
        state[0] = _i32(a ^ b)
        return (state[0] & 0xFFFFFFFF) / 4294967296

    return rnd


def shuffle_single(q: dict, key: str) -> dict:
    if q.get("kind") != "single":
        return q
    rnd, perm = seeded(key), [0, 1, 2, 3]
    for i in range(3, 0, -1):
        j = math.floor(rnd() * (i + 1))
        perm[i], perm[j] = perm[j], perm[i]
    return {**q, "options_tj": [q["options_tj"][k] for k in perm], "options_ru": [q["options_ru"][k] for k in perm],
            "correct": perm.index(q["correct"])}


def load_all() -> dict:
    """Ҳама мундариҷаро месанҷад ва сохтори тайёр барои API бармегардонад."""
    models = read_json(CONTENT_DIR / "models3d.json")
    labs = read_json(CONTENT_DIR / "lab.json")
    model_keys = {m["key"] for m in models}
    lab_keys = {r["key"] for r in labs}
    db = {"models3d": {m["key"]: m for m in models}, "labs": {r["key"]: r for r in labs}, "subjects": {}}
    qid = 0
    for subject, folder in SUBJECT_DIRS.items():
        if not (folder / "plan.json").exists():
            continue
        plan, day_files = read_subject(subject, folder, model_keys, lab_keys)
        modules = [{"id": i + 1 + (100 if subject == "phys" else 0), "order": m["order"], "title_tj": m["title_tj"], "title_ru": m["title_ru"]}
                   for i, m in enumerate(sorted(plan["modules"], key=lambda m: m["order"]))]
        days = []
        for d in sorted(plan["days"], key=lambda d: d["number"]):
            content = day_files.get(d["number"]) or {}
            # Расм танҳо агар файлаш дар app/static/img бошад (вагарна браузер 404 мегирифт)
            slides = [{"order": i + 1, "title_tj": s["title_tj"], "title_ru": s["title_ru"], "body_tj": s["body_tj"], "body_ru": s["body_ru"],
                       "image": s.get("image") if s.get("image") and (IMG_DIR / s["image"]).is_file() else None,
                       "model3d_key": s.get("model3d_key")} for i, s in enumerate(content.get("slides") or [])]
            counters = {"class": 0, "home": 0}
            questions = []
            for qi, q0 in enumerate(content.get("questions") or []):
                q = shuffle_single(q0, f"{subject}:{d['number']}:{qi}:{q0['text_tj']}")
                qid += 1
                counters[q["place"]] += 1
                questions.append({"id": qid, "order": counters[q["place"]], "kind": q["kind"], "place": q["place"],
                                  "text_tj": q["text_tj"], "text_ru": q["text_ru"], "options_tj": q.get("options_tj"), "options_ru": q.get("options_ru"),
                                  "correct": q["correct"], "explanation_tj": q["explanation_tj"], "explanation_ru": q["explanation_ru"]})
            days.append({"number": d["number"], "module_order": d["module"], "type": d["type"], "title_tj": d["title_tj"], "title_ru": d["title_ru"],
                         "lab_preset": d.get("lab_preset"), "slides": slides, "questions": questions})
        db["subjects"][subject] = {"modules": modules, "days": days, "day_by_n": {d["number"]: d for d in days},
                                   "with_content": sorted(day_files)}
    if "chem" not in db["subjects"]:
        raise ContentError("plan.json-и химия ёфт нашуд")
    return db
