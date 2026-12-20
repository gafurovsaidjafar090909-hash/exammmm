"""Олимпиадаҳои омода: ҳангоми оғози сервер як бор ба база илова мешаванд.

10 олимпиада — барои ҳар модули химия ва физика яктоӣ: 15 саволи тестӣ аз бонки курс, 20 дақиқа,
30 рӯз кушода, бе назорати камера (дар телефон ва барнома ҳам кор мекунанд).
Муаллиф — корбари системавии «IlmuAmal» (бо он ворид шудан мумкин нест). Админ онҳоро нест карда метавонад:
онҳо дубора сохта намешаванд, чунки сабти seed дар ҷадвали meta мемонад.
"""
import json
import random
import secrets

from .. import db
from ..config import now_ms

KEY = "olympiads_v1"
COUNT, MINUTES, DAYS = 15, 20, 30
SUBJ = {"chem": "химия", "phys": "физика"}


def _system_user() -> int:
    u = db.one("SELECT id FROM users WHERE login = 'ilmuamal'")
    if u:
        return u["id"]
    # пароли тасодуфӣ, ки ҳеҷ кас намедонад: ҳисоб танҳо муаллифи олимпиадаҳост
    cur = db.run("INSERT INTO users (name, login, pass, role, created_at) VALUES ('IlmuAmal', 'ilmuamal', ?, 'teacher', ?)",
                 "disabled$" + secrets.token_hex(16), now_ms())
    return cur.lastrowid


def seed_olympiads(content: dict) -> str | None:
    db.run("CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
    if db.one("SELECT 1 FROM meta WHERE key = ?", KEY):
        return None
    author, now = _system_user(), now_ms()
    rng = random.Random(2026)  # ҳамон саволҳо дар ҳар сервер
    made = 0
    for subject in ("chem", "phys"):
        subj = content["subjects"][subject]
        for m in subj["modules"]:
            pool = [{**q, "day": d["number"]} for d in subj["days"] if d["module_order"] == m["order"]
                    for q in d["questions"] if q["kind"] == "single"]
            if len(pool) < COUNT:
                continue
            qs = [{"kind": "single", "day": q["day"], "text_tj": q["text_tj"], "text_ru": q["text_ru"],
                   "options_tj": q["options_tj"], "options_ru": q["options_ru"], "correct": q["correct"],
                   "explanation_tj": q["explanation_tj"], "explanation_ru": q["explanation_ru"]} for q in rng.sample(pool, COUNT)]
            title = f"Олимпиадаи {SUBJ[subject]} — {m['title_tj']}"[:80]
            db.run("""INSERT INTO olympiads (title, subject, module, minutes, starts_at, ends_at, questions, created_by, created_at, proctor, max_violations)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 3)""", title, subject, m["order"], MINUTES, now, now + DAYS * 86_400_000,
                   json.dumps(qs, ensure_ascii=False, separators=(",", ":")), author, now)
            made += 1
    db.run("INSERT INTO meta (key, value) VALUES (?, ?)", KEY, str(now))
    return f"✔ Олимпиадаҳо: {made} олимпиада илова шуд (30 рӯз кушода)"
