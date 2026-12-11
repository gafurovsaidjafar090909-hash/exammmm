"""Олимпиадаҳо: муаллим месозад, ҳамаи хонандагон дар як вақт ҳал мекунанд.

  • саволҳо: тестӣ (4 ҷавоб) ва кушода (ҷавоби матнӣ — AI бо ҷавоби намунавӣ муқоиса мекунад)
  • саволҳо ҳангоми сохтан нусха мешаванд — ҷавобҳои дуруст ба браузер фиристода намешаванд
  • ҳар хонанда як кӯшиш; вақт ва хол дар сервер ҳисоб мешаванд
  • натиҷаҳо: муаллим/админ ҳамеша; хонандагон — пас аз анҷоми олимпиада
"""
import base64
import binascii
import json
import math
import re
import secrets
import threading

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse, Response

from .. import db
from .ai import grade_open
from .auth import need_role, need_user, same_origin
from ..config import now_ms
from ..util import ApiError, clean, dumps, is_int, js_date_ms, js_int, js_number, js_round, read_json

GRACE = 30_000  # 30 сония барои таъхири шабака
VTYPES = ("fullscreen_exit", "tab_switch", "copy_paste", "devtools", "look_away", "no_face", "multi_face", "camera_off")
SNAP_MAX = 80_000  # ҳадди скриншоти JPEG (байт)
staff_only = need_role("teacher", "admin")


def shuffle(a: list) -> list:
    a = list(a)
    for i in range(len(a) - 1, 0, -1):
        j = secrets.randbelow(i + 1)
        a[i], a[j] = a[j], a[i]
    return a


def is_open(q: dict) -> bool:
    return q.get("kind") == "open"


def pts(q: dict):
    p = q.get("points")
    return 1 if p is None else p


def max_total(qs: list) -> float:
    return sum(pts(q) for q in qs)


def status(o: dict, now: int | None = None) -> str:
    now = now_ms() if now is None else now
    return "soon" if now < o["starts_at"] else "live" if now < o["ends_at"] else "ended"


def loads(s, default=None):
    return json.loads(s) if s else default


def brief(o: dict, user: dict | None) -> dict:
    qs = json.loads(o["questions"])
    my = user and db.one("""SELECT started_at, deadline, submitted_at, score, pending, violations, auto_ended, verdict
                            FROM attempts WHERE olympiad_id = ? AND user_id = ?""", o["id"], user["id"])
    n = db.one("SELECT COUNT(*) c FROM attempts WHERE olympiad_id = ? AND submitted_at IS NOT NULL", o["id"])["c"]
    author = db.one("SELECT name FROM users WHERE id = ?", o["created_by"])
    return {
        "id": o["id"], "title": o["title"], "subject": o["subject"], "module": o["module"], "minutes": o["minutes"],
        "starts_at": o["starts_at"], "ends_at": o["ends_at"],
        "count": len(qs), "total": max_total(qs), "open": sum(1 for q in qs if is_open(q)), "status": status(o), "participants": n,
        "author": author["name"] if author else "",
        "proctor": bool(o.get("proctor")), "max_violations": o["max_violations"] if o.get("max_violations") is not None else 3,
        "mine": {
            "started_at": my["started_at"], "deadline": my["deadline"], "submitted": bool(my["submitted_at"]), "score": my["score"],
            "pending": my["pending"], "violations": my["violations"] or 0, "auto_ended": bool(my["auto_ended"]), "verdict": my["verdict"],
        } if my else None,
    }


def for_student(qs: list, order: list) -> list:
    """Саволҳо барои хонанда — бе ҷавоби дуруст, ҷавоби намунавӣ ва шарҳ."""
    return [{"i": i, "kind": "open" if is_open(qs[i]) else "single", "points": pts(qs[i]),
             "text_tj": qs[i]["text_tj"], "text_ru": qs[i]["text_ru"],
             "options_tj": qs[i].get("options_tj"), "options_ru": qs[i].get("options_ru")} for i in order]


def clean_answers(qs: list, ans) -> list:
    out = []
    for i, q in enumerate(qs):
        v = ans[i] if isinstance(ans, list) and i < len(ans) else None
        if is_open(q):
            t = v.strip()[:2000] if isinstance(v, str) else ""
            out.append(t or None)
        else:
            out.append(int(v) if is_int(v) and 0 <= v <= 3 else None)
    return out


def finish(att: dict, qs: list, answers, now: int) -> dict:
    """Фиристодан: саволҳои тестӣ фавран; кушодаҳо — «дар навбат» барои AI (холӣ — 0 хол)."""
    a = clean_answers(qs, answers)
    sc, pending, grades = 0, 0, []
    for i, q in enumerate(qs):
        if not is_open(q):
            if a[i] == q.get("correct"):
                sc += pts(q)
            grades.append(None)
        elif a[i] is None:
            grades.append({"score": 0, "max": pts(q), "feedback": "", "ai": False, "empty": True})
        else:
            pending += 1
            grades.append(None)
    db.run("UPDATE attempts SET submitted_at = ?, answers = ?, score = ?, grades = ?, pending = ? WHERE id = ?",
           now, dumps(a), sc, dumps(grades), pending, att["id"])
    return {"score": sc, "pending": pending}


def close_expired(oid: int | None = None) -> None:
    """Кӯшишҳое, ки вақташон гузашт, вале фиристода нашуданд — бо ҷавобҳои нигоҳдошташуда баста мешаванд."""
    now = now_ms()
    sql = ("SELECT a.*, o.questions FROM attempts a JOIN olympiads o ON o.id = a.olympiad_id "
           "WHERE a.submitted_at IS NULL AND a.deadline + ? < ?" + (" AND a.olympiad_id = ?" if oid else ""))
    for r in db.all_(sql, *((GRACE, now, oid) if oid else (GRACE, now))):
        finish(r, json.loads(r["questions"]), loads(r["answers"]), r["deadline"])


def _norm(s) -> str:
    return re.sub(r"[\s.,;:!?«»\"'()·×*]", "", str(s).lower()).replace("ё", "е")


def fallback_grade(q: dict, answer: str) -> dict:
    """Агар AI дастрас набошад: муқоисаи оддӣ бо ҷавоби намунавӣ."""
    a, ref = _norm(answer), _norm(q.get("reference"))
    ok = bool(a) and (a == ref or ref in a)
    return {"score": pts(q) if ok else 0, "max": pts(q), "feedback": "", "ai": False}


_grading: set[int] = set()  # қулф: як кӯшиш — як санҷиш дар як вақт
_grading_lock = threading.Lock()
_last_v: dict[str, int] = {}  # ҳимоя аз такрор: як навъ — на зудтар аз 3 сония

router = APIRouter(dependencies=[Depends(same_origin), Depends(need_user)])


def get_o(oid: str) -> dict:
    o = db.one("SELECT * FROM olympiads WHERE id = ?", js_int(oid))
    if not o:
        raise ApiError(404, "Олимпиада ёфт нашуд")
    return o


def my_attempt(o: dict, user: dict) -> dict | None:
    return db.one("SELECT * FROM attempts WHERE olympiad_id = ? AND user_id = ?", o["id"], user["id"])


async def body_of(request: Request) -> dict:
    b = await read_json(request)
    return b if isinstance(b, dict) else {}


@router.get("/")
@router.get("")
def list_(user: dict = Depends(need_user)):
    close_expired()
    rows = db.all_("SELECT * FROM olympiads ORDER BY (ends_at < ?) , starts_at DESC LIMIT 100", now_ms())
    return [brief(o, user) for o in rows]


# Сохтан (муаллим ё админ)
@router.post("/", status_code=201)
@router.post("", status_code=201, include_in_schema=False)
async def create(request: Request, user: dict = Depends(staff_only)):
    b = await body_of(request)
    custom = b.get("custom")
    is_custom = isinstance(custom, list) and len(custom) > 0
    title, subject = clean(b.get("title")), b.get("subject")
    module = None if (b.get("module") is None or b.get("module") == "" or is_custom) else js_number(b.get("module"))
    count = js_number(b["count"] if b.get("count") is not None else 10)
    minutes = js_number(b["minutes"] if b.get("minutes") is not None else 15)
    starts = js_date_ms(b["starts_at"]) if b.get("starts_at") else float(now_ms())
    ends = js_date_ms(b["ends_at"]) if b.get("ends_at") else starts + 2 * 3600_000
    if len(title) < 3 or len(title) > 80:
        raise ApiError(422, "Ном бояд 3–80 ҳарф бошад", field="title")
    if subject not in ("chem", "phys"):
        raise ApiError(422, "Фанро интихоб кунед", field="subject")
    if not is_custom and (not is_int(count) or count < 5 or count > 40):
        raise ApiError(422, "Шумораи саволҳо: 5–40", field="count")
    if not is_int(minutes) or minutes < 3 or minutes > 180:
        raise ApiError(422, "Вақт: 3–180 дақиқа", field="minutes")
    if not math.isfinite(starts) or not math.isfinite(ends) or ends <= starts or ends - starts > 30 * 86_400_000:
        raise ApiError(422, "Санаи оғоз ва анҷом нодуруст аст", field="ends_at")
    proctor = 0 if b.get("proctor") is False else 1
    max_v = js_number(b["max_violations"] if b.get("max_violations") is not None else 3)
    if not is_int(max_v) or max_v < 1 or max_v > 10:
        raise ApiError(422, "Ҳадди огоҳиҳо: 1–10", field="max_violations")

    if is_custom:
        if len(custom) > 50:
            raise ApiError(422, "Ҳадди аксар 50 савол", field="custom")
        qs = []
        for k, q in enumerate(custom):
            q = q if isinstance(q, dict) else {}
            where = f"Саволи {k + 1}: "

            def bad(d):
                return ApiError(422, where + d, field="custom", index=k)

            text, expl = clean(q.get("text")), clean(q.get("explanation"))
            if len(text) < 3 or len(text) > 1000:
                raise bad("матни савол бояд 3–1000 ҳарф бошад")
            if len(expl) > 1000:
                raise bad("шарҳ хеле дароз аст")
            if q.get("kind") == "open":
                # Саволи кушода: ҷавоби намунавӣ барои AI ва хол (1–10)
                ref = clean(q.get("reference"))
                points = js_number(q["points"] if q.get("points") is not None else 1)
                if len(ref) < 1 or len(ref) > 1000:
                    raise bad("ҷавоби намунавиро нависед (барои санҷиши AI)")
                if not is_int(points) or points < 1 or points > 10:
                    raise bad("хол бояд 1–10 бошад")
                qs.append({"kind": "open", "custom": True, "points": int(points), "text_tj": text, "text_ru": text, "reference": ref,
                           "explanation_tj": expl, "explanation_ru": expl})
            else:
                opts = [clean(o) for o in q["options"]] if isinstance(q.get("options"), list) else []
                if len(opts) != 4 or any(not o or len(o) > 300 for o in opts):
                    raise bad("ҳамаи 4 ҷавобро пур кунед")
                if len({o.lower() for o in opts}) != 4:
                    raise bad("ҷавобҳо такрор мешаванд")
                c = q.get("correct")
                if not is_int(c) or c < 0 or c > 3:
                    raise bad("ҷавоби дурустро интихоб кунед")
                qs.append({"kind": "single", "custom": True, "text_tj": text, "text_ru": text, "options_tj": opts, "options_ru": opts,
                           "correct": int(c), "explanation_tj": expl, "explanation_ru": expl})
    else:
        subj = request.app.state.content["subjects"][subject]
        if module is not None and not any(m["order"] == module for m in subj["modules"]):
            raise ApiError(422, "Модул ёфт нашуд", field="module")
        pool = [{**q, "day": d["number"]} for d in subj["days"] if module is None or d["module_order"] == module
                for q in d["questions"] if q["kind"] == "single"]
        if len(pool) < count:
            raise ApiError(422, f"Дар бонк ҳамагӣ {len(pool)} савол ҳаст", field="count")
        qs = [{"kind": "single", "day": q["day"], "text_tj": q["text_tj"], "text_ru": q["text_ru"], "options_tj": q["options_tj"],
               "options_ru": q["options_ru"], "correct": q["correct"], "explanation_tj": q["explanation_tj"], "explanation_ru": q["explanation_ru"]}
              for q in shuffle(pool)[:int(count)]]
    if module is not None and is_int(module):
        module = int(module)
    cur = db.run("""INSERT INTO olympiads (title, subject, module, minutes, starts_at, ends_at, questions, created_by, created_at, proctor, max_violations)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""", title, subject, module, int(minutes), int(starts), int(ends), dumps(qs), user["id"], now_ms(),
                 proctor, int(max_v))
    return brief(db.one("SELECT * FROM olympiads WHERE id = ?", cur.lastrowid), user)


@router.get("/{oid}")
def get_one(oid: str, user: dict = Depends(need_user)):
    o = get_o(oid)
    close_expired(o["id"])
    return brief(o, user)


# Оғоз ё идома (ҳамон кӯшиш)
@router.post("/{oid}/start")
async def start(oid: str, request: Request, user: dict = Depends(need_user)):
    o = get_o(oid)
    b = await body_of(request)
    now, qs = now_ms(), json.loads(o["questions"])
    a = my_attempt(o, user)
    if a and a["submitted_at"]:
        raise ApiError(409, "Шумо аллакай ҷавоб додед")
    if not a:
        st = status(o, now)
        if st != "live":
            raise ApiError(409, "Олимпиада ҳанӯз оғоз нашудааст" if st == "soon" else "Олимпиада тамом шуд")
        # Олимпиадаи назоратшаванда: бе розигӣ ба камера оғоз намешавад
        if o.get("proctor") and b.get("consent") is not True:
            raise ApiError(422, "Барои оғоз розигӣ ба фаъол будани камера лозим аст", field="consent")
        order = shuffle(list(range(len(qs))))
        deadline = min(now + o["minutes"] * 60_000, o["ends_at"])
        db.run("INSERT INTO attempts (olympiad_id, user_id, q_order, started_at, deadline, consent_at) VALUES (?, ?, ?, ?, ?, ?)",
               o["id"], user["id"], dumps(order), now, deadline, now if o.get("proctor") else None)
        a = my_attempt(o, user)
    if now > a["deadline"] + GRACE:
        finish(a, qs, loads(a["answers"]), a["deadline"])
        raise ApiError(409, "Вақт тамом шуд")
    return {"deadline": a["deadline"], "now": now, "questions": for_student(qs, json.loads(a["q_order"])), "saved": loads(a["answers"]),
            "proctor": bool(o.get("proctor")), "violations": a["violations"] or 0,
            "max_violations": o["max_violations"] if o.get("max_violations") is not None else 3}


# Нигоҳ доштани ҷавобҳо дар роҳ (агар саҳифа пӯшида шавад, гум намешаванд)
@router.post("/{oid}/save")
async def save(oid: str, request: Request, user: dict = Depends(need_user)):
    o = get_o(oid)
    b = await body_of(request)
    a = my_attempt(o, user)
    if not a or a["submitted_at"] or now_ms() > a["deadline"] + GRACE:
        raise ApiError(409, "Кӯшиш фаъол нест")
    db.run("UPDATE attempts SET answers = ? WHERE id = ?", dumps(clean_answers(json.loads(o["questions"]), b.get("answers"))), a["id"])
    return {"ok": True}


@router.post("/{oid}/submit")
async def submit(oid: str, request: Request, user: dict = Depends(need_user)):
    o = get_o(oid)
    b = await body_of(request)
    a = my_attempt(o, user)
    if not a:
        raise ApiError(409, "Олимпиада оғоз нашудааст")
    if a["submitted_at"]:
        raise ApiError(409, "Шумо аллакай ҷавоб додед")
    qs, now = json.loads(o["questions"]), now_ms()
    # пас аз вақт: танҳо ҷавобҳои то мӯҳлат нигоҳдошташуда ҳисоб мешаванд
    answers = loads(a["answers"]) if now > a["deadline"] + GRACE else b.get("answers")
    x = finish(a, qs, answers, min(now, a["deadline"]))
    return {"score": x["score"], "pending": x["pending"], "total": max_total(qs)}


# AI ҷавобҳои кушодаро як-як месанҷад: ҳар дархост — як ҷавоб
@router.post("/{oid}/grade-next")
async def grade_next(oid: str, user: dict = Depends(need_user)):
    o = get_o(oid)
    a = my_attempt(o, user)
    if not a or not a["submitted_at"]:
        raise ApiError(409, "Аввал ҷавобҳоро фиристед")
    qs = json.loads(o["questions"])
    total = max_total(qs)
    if not a["pending"]:
        return {"done": True, "total_score": a["score"], "total_max": total}
    with _grading_lock:
        if a["id"] in _grading:
            raise ApiError(409, "Санҷиш идома дорад", busy=True)
        _grading.add(a["id"])
    try:
        order, answers, grades = json.loads(a["q_order"]), loads(a["answers"], []), loads(a["grades"], [])
        while len(grades) < len(qs):
            grades.append(None)
        pos = next((p for p, i in enumerate(order) if is_open(qs[i]) and i < len(answers) and answers[i] and not grades[i]), -1)
        if pos < 0:
            db.run("UPDATE attempts SET pending = 0 WHERE id = ?", a["id"])
            return {"done": True, "total_score": a["score"], "total_max": total}
        i = order[pos]
        q = qs[i]
        g = await grade_open(question=q["text_tj"], reference=q.get("reference"), answer=answers[i], max=pts(q)) or fallback_grade(q, answers[i])
        grade = {"score": g["score"], "max": pts(q), "feedback": g["feedback"], "ai": bool(g.get("ai"))}
        grades[i] = grade
        # такрори хондан: дар байни интизории AI сатр метавонист тағйир ёбад
        cur = db.one("SELECT score, pending FROM attempts WHERE id = ?", a["id"])
        score, pending = (cur["score"] or 0) + grade["score"], max(0, cur["pending"] - 1)
        db.run("UPDATE attempts SET grades = ?, score = ?, pending = ? WHERE id = ?", dumps(grades), score, pending, a["id"])
        return {"n": pos + 1, **grade, "pending": pending, "done": pending == 0, "total_score": score, "total_max": total}
    finally:
        with _grading_lock:
            _grading.discard(a["id"])


# ── Назорат: қоидашиканӣ (аз браузер). Пас аз ҳадди огоҳиҳо олимпиада худкор тамом мешавад ──
@router.post("/{oid}/violation")
async def violation(oid: str, request: Request, user: dict = Depends(need_user)):
    o = get_o(oid)
    b = await body_of(request)
    a = my_attempt(o, user)
    if not a or a["submitted_at"]:
        return {"ended": True, "violations": (a["violations"] if a else 0) or 0, "max": o["max_violations"]}
    vtype = b.get("type")
    if vtype not in VTYPES:
        raise ApiError(422, "Навъи нодуруст")
    now, key = now_ms(), f"{a['id']}:{vtype}"
    if now - _last_v.get(key, 0) < 3000:
        return {"ended": False, "violations": a["violations"], "max": o["max_violations"], "skipped": True}
    _last_v[key] = now
    snap = None
    m = re.fullmatch(r"data:image/jpeg;base64,([A-Za-z0-9+/=]+)", str(b.get("snapshot") or ""))
    if m:
        try:
            buf = base64.b64decode(m.group(1))
            if len(buf) <= SNAP_MAX and buf[:2] == b"\xff\xd8":
                snap = buf
        except (binascii.Error, ValueError):
            pass
    db.run("INSERT INTO violations (attempt_id, olympiad_id, user_id, type, at, snapshot) VALUES (?, ?, ?, ?, ?, ?)",
           a["id"], o["id"], user["id"], vtype, now, snap)
    count = (a["violations"] or 0) + 1
    db.run("UPDATE attempts SET violations = ? WHERE id = ?", count, a["id"])
    mx = o["max_violations"] if o.get("max_violations") is not None else 3
    if count >= mx:
        # ҷавобҳои охирин (агар фиристода шаванд) ё нигоҳдошташуда
        qs = json.loads(o["questions"])
        answers = b["answers"] if isinstance(b.get("answers"), list) else loads(a["answers"])
        finish(a, qs, answers, min(now, a["deadline"]))
        db.run("UPDATE attempts SET auto_ended = 1 WHERE id = ?", a["id"])
        return {"ended": True, "violations": count, "max": mx}
    return {"ended": False, "violations": count, "max": mx}


# Панели муаллим/админ: иштирокчиён бо шумораи қоидашиканиҳо
@router.get("/{oid}/proctor")
def proctor(oid: str, user: dict = Depends(staff_only)):
    o = get_o(oid)
    close_expired(o["id"])
    rows = db.all_("""SELECT a.user_id, u.name, u.login, a.score, a.violations, a.verdict, a.auto_ended, a.submitted_at, a.started_at
      FROM attempts a JOIN users u ON u.id = a.user_id WHERE a.olympiad_id = ? ORDER BY a.violations DESC, u.name""", o["id"])
    return {"total": max_total(json.loads(o["questions"])), "max_violations": o["max_violations"], "rows": rows}


@router.get("/{oid}/violations/{uid}")
def violations(oid: str, uid: str, user: dict = Depends(staff_only)):
    o = get_o(oid)
    return db.all_("SELECT id, type, at, snapshot IS NOT NULL AS snap FROM violations WHERE olympiad_id = ? AND user_id = ? ORDER BY at",
                   o["id"], js_int(uid))


@router.get("/{oid}/snap/{vid}")
def snap(oid: str, vid: str, user: dict = Depends(staff_only)):
    v = db.one("SELECT snapshot FROM violations WHERE id = ? AND olympiad_id = ?", js_int(vid), js_int(oid))
    if not v or not v["snapshot"]:
        return Response(status_code=404)
    return Response(bytes(v["snapshot"]), media_type="image/jpeg", headers={"Cache-Control": "private, max-age=3600"})


# Қарори админ/муаллим: натиҷаро қабул ё бекор кардан
@router.post("/{oid}/verdict")
async def verdict(oid: str, request: Request, user: dict = Depends(staff_only)):
    o = get_o(oid)
    b = await body_of(request)
    v = b.get("verdict")
    if v not in ("accepted", "rejected", None):
        raise ApiError(422, "Қарор нодуруст")
    cur = db.run("UPDATE attempts SET verdict = ? WHERE olympiad_id = ? AND user_id = ?", v, o["id"], js_int(b.get("user_id")))
    if not cur.rowcount:
        raise ApiError(404, "Иштирокчӣ ёфт нашуд")
    return {"ok": True}


# Натиҷаҳо ва ҷадвали ғолибон
@router.get("/{oid}/results")
def results(oid: str, user: dict = Depends(need_user)):
    o = get_o(oid)
    close_expired(o["id"])
    staff, ended = user["role"] in ("teacher", "admin"), status(o) == "ended"
    mine = my_attempt(o, user)
    if not staff and not ended and not (mine and mine["submitted_at"]):
        raise ApiError(403, "Натиҷаҳо пас аз анҷом")
    qs = json.loads(o["questions"])
    total = max_total(qs)
    board = None
    if staff or ended:
        rows = db.all_("""SELECT u.name, u.login, a.score, a.pending, a.violations, a.submitted_at - a.started_at AS ms, a.user_id
            FROM attempts a JOIN users u ON u.id = a.user_id WHERE a.olympiad_id = ? AND a.submitted_at IS NOT NULL
              AND (a.verdict IS NULL OR a.verdict != 'rejected') ORDER BY a.score DESC, ms ASC""", o["id"])
        board = []
        for i, x in enumerate(rows):
            row = {"place": i + 1, "name": x["name"]}
            if staff:
                row["login"] = x["login"]
            row.update({"score": x["score"], "pending": x["pending"]})
            if staff:
                row["violations"] = x["violations"]
            row.update({"seconds": js_round(x["ms"] / 1000), "me": x["user_id"] == user["id"]})
            board.append(row)
    submitted = bool(mine and mine["submitted_at"])
    answers = loads(mine["answers"], []) if mine else []
    grades = loads(mine["grades"], []) if mine else []

    def at(lst, i):
        return lst[i] if i < len(lst) else None

    # Ҷавобҳои дуруст ва шарҳ — танҳо пас аз анҷоми олимпиада (ё барои муаллим)
    review = [{
        "kind": "open" if is_open(qs[i]) else "single", "points": pts(qs[i]),
        "text_tj": qs[i]["text_tj"], "text_ru": qs[i]["text_ru"], "options_tj": qs[i].get("options_tj"), "options_ru": qs[i].get("options_ru"),
        "correct": qs[i].get("correct"), "reference": qs[i].get("reference"), "mine": at(answers, i), "grade": at(grades, i),
        "explanation_tj": qs[i].get("explanation_tj"), "explanation_ru": qs[i].get("explanation_ru"),
    } for i in json.loads(mine["q_order"])] if submitted and (ended or staff) else None
    # Баҳоҳои AI барои худи хонанда (бе ҷавоби намунавӣ, то олимпиада тамом нашавад)
    my_open = [{"n": p + 1, "grade": at(grades, i)} for p, i in enumerate(json.loads(mine["q_order"])) if is_open(qs[i])] if submitted else []
    return {
        "olympiad": brief(o, user), "total": total, "count": len(qs), "board": board, "review": review, "open": my_open,
        "my": {"score": mine["score"], "pending": mine["pending"], "seconds": js_round((mine["submitted_at"] - mine["started_at"]) / 1000),
               "violations": mine["violations"] or 0, "auto_ended": bool(mine["auto_ended"]), "verdict": mine["verdict"]} if submitted else None,
    }


@router.delete("/{oid}")
def delete(oid: str, user: dict = Depends(staff_only)):
    o = get_o(oid)
    if user["role"] != "admin" and o["created_by"] != user["id"]:
        raise ApiError(403, "Иҷозат нест")
    db.run("DELETE FROM olympiads WHERE id = ?", o["id"])
    return {"ok": True}
