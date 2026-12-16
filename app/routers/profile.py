"""Профили корбар: сабти ҷавобҳо ва натиҷаҳои тест, омор, олимпиадаҳо. Рейтинги умумӣ."""
import json
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Request

from .. import db
from .auth import need_user, public_user, same_origin
from ..config import now_ms
from ..util import ApiError, is_int, js_round, read_json

TZ = 5 * 3600_000  # Душанбе, UTC+5 (бе соати тобистона)
DAY = 86_400_000
DAILY_CAP = 3000   # ҳимоя аз сабти беохир
OLY_WEIGHT = 5


def day_of(ms: int) -> str:
    return datetime.fromtimestamp((ms + TZ) / 1000, tz=timezone.utc).strftime("%Y-%m-%d")


def ok_subj(s) -> bool:
    return s in ("chem", "phys")


def ok_part(n) -> bool:
    return is_int(n) and 1 <= n <= 48


router = APIRouter(dependencies=[Depends(same_origin)])


@router.post("/answer")
async def answer(request: Request, user: dict = Depends(need_user)):
    b = await read_json(request)
    b = b if isinstance(b, dict) else {}
    subject, part, ok = b.get("subject"), b.get("part"), b.get("ok")
    if not ok_subj(subject) or not ok_part(part) or not isinstance(ok, bool):
        raise ApiError(422, "Маълумот нодуруст")
    now = now_ms()
    day = day_of(now)
    n = db.one("SELECT COUNT(*) c FROM activity WHERE user_id = ? AND day = ?", user["id"], day)["c"]
    if n >= DAILY_CAP:
        return {"ok": True, "capped": True}
    db.run("INSERT INTO activity (user_id, day, subject, part, ok, at) VALUES (?, ?, ?, ?, ?, ?)",
           user["id"], day, subject, int(part), 1 if ok else 0, now)
    return {"ok": True}


@router.post("/test")
async def test(request: Request, user: dict = Depends(need_user)):
    b = await read_json(request)
    b = b if isinstance(b, dict) else {}
    subject, part, score, total = b.get("subject"), b.get("part"), b.get("score"), b.get("total")
    if (not ok_subj(subject) or not ok_part(part) or not is_int(total) or total < 1 or total > 100
            or not is_int(score) or score < 0 or score > total):
        raise ApiError(422, "Маълумот нодуруст")
    db.run("""INSERT INTO test_results (user_id, subject, part, best, last, total, tries, at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)
      ON CONFLICT(user_id, subject, part) DO UPDATE SET best = max(best, excluded.best), last = excluded.last,
        total = excluded.total, tries = tries + 1, at = excluded.at""",
           user["id"], subject, int(part), int(score), int(score), int(total), now_ms())
    return {"ok": True}


SYNC_MAX = 500            # ҷавоб дар як дархост
SYNC_AGE = 30 * DAY       # ҷавобҳои аз ин кӯҳнатар бо санаи ҳудудӣ сабт мешаванд


@router.post("/sync")
async def sync(request: Request, user: dict = Depends(need_user)):
    """Барномаи мобилӣ: ҷавобҳо ва тестҳои бе интернет ҳалшуда → база; ҷавоб — пешрафти пурраи корбар.

    { answers: [{subject, part, ok, at}], tests: [{subject, part, score, total}] }
    Такрори ҳамон дархост (агар ҷавоб ба телефон нарасида бошад) сабти дубора намекунад.
    """
    b = await read_json(request)
    b = b if isinstance(b, dict) else {}
    answers, tests = b.get("answers") or [], b.get("tests") or []
    if not isinstance(answers, list) or not isinstance(tests, list) or len(answers) > SYNC_MAX or len(tests) > 96:
        raise ApiError(422, "Маълумот нодуруст")
    uid, now = user["id"], now_ms()
    for x in answers:
        if (not isinstance(x, dict) or not ok_subj(x.get("subject")) or not ok_part(x.get("part"))
                or not isinstance(x.get("ok"), bool) or not is_int(x.get("at"))):
            raise ApiError(422, "Маълумот нодуруст")
    for x in tests:
        if (not isinstance(x, dict) or not ok_subj(x.get("subject")) or not ok_part(x.get("part")) or not is_int(x.get("total"))
                or not 1 <= x["total"] <= 100 or not is_int(x.get("score")) or not 0 <= x["score"] <= x["total"]):
            raise ApiError(422, "Маълумот нодуруст")
    counts: dict[str, int] = {}
    for x in answers:
        at = int(min(max(x["at"], now - SYNC_AGE), now))
        day = day_of(at)
        if day not in counts:
            counts[day] = db.one("SELECT COUNT(*) c FROM activity WHERE user_id = ? AND day = ?", uid, day)["c"]
        if counts[day] >= DAILY_CAP:
            continue
        if db.one("SELECT 1 FROM activity WHERE user_id = ? AND day = ? AND at = ? AND subject = ? AND part = ?", uid, day, at, x["subject"], int(x["part"])):
            continue
        db.run("INSERT INTO activity (user_id, day, subject, part, ok, at) VALUES (?, ?, ?, ?, ?, ?)",
               uid, day, x["subject"], int(x["part"]), 1 if x["ok"] else 0, at)
        counts[day] += 1
    for x in tests:
        db.run("""INSERT INTO test_results (user_id, subject, part, best, last, total, tries, at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)
          ON CONFLICT(user_id, subject, part) DO UPDATE SET best = max(best, excluded.best), last = excluded.last,
            total = excluded.total, tries = tries + 1, at = excluded.at""",
               uid, x["subject"], int(x["part"]), int(x["score"]), int(x["score"]), int(x["total"]), now)
    return {
        "user": public_user(user),
        "tests": db.all_("SELECT subject, part, best, total FROM test_results WHERE user_id = ?", uid),
        "days": {x["day"]: [x["n"], x["ok"] or 0] for x in
                 db.all_("SELECT day, COUNT(*) n, SUM(ok) ok FROM activity WHERE user_id = ? GROUP BY day", uid)},
    }


@router.get("/profile")
def profile(user: dict = Depends(need_user)):
    uid, now = user["id"], now_ms()
    today = day_of(now)
    span = 371  # 53 ҳафта — барои харитаи солона
    since = day_of(now - (span - 1) * DAY)
    rows = db.all_("SELECT day, COUNT(*) n, SUM(ok) ok FROM activity WHERE user_id = ? AND day >= ? GROUP BY day", uid, since)
    by_day = {x["day"]: x for x in rows}
    days = []
    for i in range(span - 1, -1, -1):
        d = day_of(now - i * DAY)
        x = by_day.get(d)
        days.append({"day": d, "n": x["n"] if x else 0, "ok": (x["ok"] or 0) if x else 0})
    # силсила: рӯзҳои пай дар пай бо фаъолият (то имрӯз ё дирӯз)
    active = {x["day"] for x in db.all_("SELECT DISTINCT day FROM activity WHERE user_id = ? AND day >= ?", uid, day_of(now - 400 * DAY))}
    streak, k = 0, 0 if today in active else 1
    while day_of(now - k * DAY) in active:
        streak += 1
        k += 1
    tot = db.one("SELECT COUNT(*) n, COALESCE(SUM(ok), 0) ok, COUNT(DISTINCT day) d FROM activity WHERE user_id = ?", uid)
    best = db.one("SELECT day, COUNT(*) n FROM activity WHERE user_id = ? GROUP BY day ORDER BY n DESC LIMIT 1", uid)
    subj = {}
    for s in ("chem", "phys"):
        a = db.one("SELECT COUNT(*) n, COALESCE(SUM(ok), 0) ok FROM activity WHERE user_id = ? AND subject = ?", uid, s)
        t = db.one("SELECT COUNT(*) parts, COALESCE(SUM(best), 0) b, COALESCE(SUM(total), 0) t FROM test_results WHERE user_id = ? AND subject = ?", uid, s)
        subj[s] = {"answers": a["n"], "correct": a["ok"], "parts": t["parts"], "best_pct": js_round(100 * t["b"] / t["t"]) if t["t"] else None}
    olys = []
    for x in db.all_("""SELECT o.id, o.title, o.subject, o.ends_at, a.score, a.submitted_at - a.started_at ms, o.questions qjson,
        (SELECT COUNT(*) + 1 FROM attempts b WHERE b.olympiad_id = a.olympiad_id AND b.submitted_at IS NOT NULL
           AND (b.score > a.score OR (b.score = a.score AND b.submitted_at - b.started_at < a.submitted_at - a.started_at))) place
      FROM attempts a JOIN olympiads o ON o.id = a.olympiad_id WHERE a.user_id = ? AND a.submitted_at IS NOT NULL
      ORDER BY a.submitted_at DESC LIMIT 20""", uid):
        olys.append({"id": x["id"], "title": x["title"], "subject": x["subject"], "score": x["score"],
                     "total": sum(q.get("points", 1) if q.get("points") is not None else 1 for q in json.loads(x["qjson"])),
                     "seconds": js_round(x["ms"] / 1000), "place": x["place"] if x["ends_at"] < now else None})
    return {
        "user": {**public_user(user), "created_at": user["created_at"]},
        "today": by_day[today]["n"] if today in by_day else 0, "streak": streak, "total": tot["n"], "correct": tot["ok"], "active_days": tot["d"],
        "best_day": {"day": best["day"], "n": best["n"]} if best else None, "days": days, "subjects": subj, "olympiads": olys,
    }


# ═════════ Рейтинги умумӣ ═════════
# Хол = холҳои беҳтарини тестҳо (ҳар қисм як бор) + 5 × холҳои олимпиадаҳо.
# «Ин ҳафта»: ҷавобҳои дуруст дар 7 рӯз + 5 × холҳои олимпиадаҳои 7 рӯз. Танҳо хонандагон.
rating_router = APIRouter()


@rating_router.get("/")
@rating_router.get("")
def rating(request: Request, user: dict = Depends(need_user)):
    period = "week" if request.query_params.get("period") == "week" else "all"
    subject = request.query_params.get("subject")
    subject = subject if subject in ("chem", "phys") else "all"
    now = now_ms()
    since = now - 7 * DAY
    if period == "all":
        tests = db.all_("SELECT user_id, SUM(best) s FROM test_results WHERE (? = 'all' OR subject = ?) GROUP BY user_id", subject, subject)
    else:
        tests = db.all_("SELECT user_id, SUM(ok) s FROM activity WHERE day >= ? AND (? = 'all' OR subject = ?) GROUP BY user_id",
                        day_of(since), subject, subject)
    oly = db.all_("""SELECT a.user_id, SUM(a.score) s, COUNT(*) n FROM attempts a JOIN olympiads o ON o.id = a.olympiad_id
      WHERE a.submitted_at IS NOT NULL AND (a.verdict IS NULL OR a.verdict != 'rejected') AND (? = 'all' OR a.submitted_at >= ?)
        AND (? = 'all' OR o.subject = ?) GROUP BY a.user_id""", period, since, subject, subject)
    users = db.all_("SELECT id, name, created_at FROM users WHERE role = 'student'")
    T = {x["user_id"]: x["s"] or 0 for x in tests}
    O = {x["user_id"]: x for x in oly}
    rows = []
    for u in users:
        t = T.get(u["id"], 0) or 0
        o = (O[u["id"]]["s"] or 0) if u["id"] in O else 0
        x = {"id": u["id"], "name": u["name"], "tests": t, "oly": o, "olys": O[u["id"]]["n"] if u["id"] in O else 0,
             "points": t + OLY_WEIGHT * o, "since": u["created_at"]}
        if x["points"] > 0:
            rows.append(x)
    # холи баробар: аввал холи олимпиада бештар, баъд касе ки пештар бақайд гирифт
    rows.sort(key=lambda x: (-x["points"], -x["oly"], x["since"]))
    for i, x in enumerate(rows):
        x["place"] = i + 1
    mine = next((x for x in rows if x["id"] == user["id"]), None)

    def out(x):
        pts = js_round(x["points"] * 10) / 10
        return {"place": x["place"], "uid": x["id"], "name": x["name"], "points": int(pts) if float(pts).is_integer() else pts,
                "tests": x["tests"], "oly": x["oly"], "olys": x["olys"], "me": x["id"] == user["id"]}

    return {"period": period, "subject": subject, "weight": OLY_WEIGHT, "count": len(rows), "top": [out(x) for x in rows[:100]],
            "me": out(mine) if mine else None, "role": user["role"]}
