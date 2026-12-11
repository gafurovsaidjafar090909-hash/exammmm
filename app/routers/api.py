"""API: модулҳо, қисмҳо, слайдҳо, саволҳо, моделҳои 3D ва реаксияҳои лаборатория."""
from fastapi import APIRouter, Request

from .auth import user_of
from ..util import ApiError, js_int

SUBJECTS = ("chem", "phys")
router = APIRouter()


def get_db(request: Request) -> dict:
    return request.app.state.content


def subject_of(request: Request):
    s = request.query_params.get("subject", "chem")
    if s not in SUBJECTS:
        raise ApiError(422, "subject бояд chem ё phys бошад")
    subj = get_db(request)["subjects"].get(s)
    if not subj:
        raise ApiError(404, f"Фанни «{s}» ёфт нашуд")
    return s, subj


def day_of(n: str, subj: dict) -> dict:
    i = js_int(n)
    day = subj["day_by_n"].get(i) if i is not None else None
    if not day:
        raise ApiError(404, f"Қисми {n} ёфт нашуд / Часть {n} не найдена")
    return day


def need_login(request: Request) -> None:
    if not user_of(request):
        raise ApiError(401, "Аввал ворид шавед")


@router.get("/modules")
def modules(request: Request):
    _, subj = subject_of(request)
    return [{**m, "day_numbers": [d["number"] for d in subj["days"] if d["module_order"] == m["order"]]} for m in subj["modules"]]


@router.get("/days")
def days(request: Request):
    _, subj = subject_of(request)
    return [{
        "number": d["number"], "module_order": d["module_order"], "type": d["type"], "title_tj": d["title_tj"], "title_ru": d["title_ru"],
        "lab_preset": d["lab_preset"], "slide_count": len(d["slides"]),
        "class_questions": sum(1 for q in d["questions"] if q["place"] == "class"),
        "home_questions": sum(1 for q in d["questions"] if q["place"] == "home"),
        "ready": len(d["questions"]) > 0 and (len(d["slides"]) > 0 or d["type"] != "lesson"),
    } for d in subj["days"]]


# Мундариҷаи қисмҳо (слайдҳо, саволҳо) — танҳо барои корбарони воридшуда
@router.get("/days/{n}")
def day(n: str, request: Request):
    need_login(request)
    s, subj = subject_of(request)
    d = day_of(n, subj)
    labs = get_db(request)["labs"]
    lab_keys = sorted(l["key"] for l in labs.values() if l.get("day_number") == d["number"]) if s == "chem" else []
    if d["lab_preset"] and d["lab_preset"] in lab_keys:
        lab_keys = [d["lab_preset"]] + [k for k in lab_keys if k != d["lab_preset"]]
    rest = {k: v for k, v in d.items() if k != "questions"}
    return {**rest, "lab_keys": lab_keys}


@router.get("/days/{n}/questions")
def questions(n: str, request: Request):
    need_login(request)
    _, subj = subject_of(request)
    place = request.query_params.get("place")
    if place is not None and place not in ("class", "home"):
        raise ApiError(422, "place бояд class ё home бошад")
    d = day_of(n, subj)
    qs = [q for q in d["questions"] if not place or q["place"] == place]
    return sorted(qs, key=lambda q: (q["place"], q["order"]))


@router.get("/stats")
def stats(request: Request):
    s, subj = subject_of(request)
    content = get_db(request)
    return {
        "modules": len(subj["modules"]),
        "days": len(subj["days"]),
        "ready_days": sum(1 for d in subj["days"] if d["questions"]),
        "slides": sum(len(d["slides"]) for d in subj["days"]),
        "questions": sum(len(d["questions"]) for d in subj["days"]),
        "models3d": len(content["models3d"]),
        "lab_reactions": len(content["labs"]) if s == "chem" else 0,
    }


@router.get("/models3d/{key}")
def model3d(key: str, request: Request):
    m = get_db(request)["models3d"].get(key)
    if not m:
        raise ApiError(404, f"Модели 3D ёфт нашуд / 3D-модель не найдена: {key}")
    return m


@router.get("/lab/{key}")
def lab(key: str, request: Request):
    l = get_db(request)["labs"].get(key)
    if not l:
        raise ApiError(404, f"Реаксия ёфт нашуд / Реакция не найдена: {key}")
    return {"day_number": None, "equation": None, **l}
