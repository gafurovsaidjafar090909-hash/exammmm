"""Бақайдгирӣ, воридшавӣ, сессияҳо ва нақшҳо (student / teacher / admin).

  • парол: scrypt + намаки тасодуфӣ (ҳамон формат, ки сервери Node: scrypt$намак$калид)
  • сессия: токени тасодуфӣ дар cookie-и httpOnly; дар база танҳо ҳеши он
  • ҳимоя аз CSRF: SameSite=Lax + танҳо JSON + санҷиши Origin
  • маҳдудияти кӯшишҳои воридшавӣ (дар хотира)
"""
import base64
import hashlib
import hmac
import os
import re
import secrets
import threading
from urllib.parse import unquote, urlparse

from fastapi import APIRouter, Depends, Request, Response

from .. import db
from ..config import now_ms
from ..util import ApiError, clean, client_ip, is_secure, read_json

COOKIE = "omuz_sid"
SESSION_DAYS = 30
ROLES = ("student", "teacher", "admin")


# ── парол ──
def _scrypt(pw: str, salt: bytes, n: int = 64) -> bytes:
    return hashlib.scrypt(pw.encode("utf-8"), salt=salt, n=16384, r=8, p=1, dklen=n, maxmem=64 * 1024 * 1024)


def hash_password(pw: str) -> str:
    salt = secrets.token_bytes(16)
    return f"scrypt${base64.b64encode(salt).decode()}${base64.b64encode(_scrypt(pw, salt)).decode()}"


def check_password(pw: str, stored: str) -> bool:
    parts = str(stored).split("$")
    if len(parts) < 3 or parts[0] != "scrypt" or not parts[1] or not parts[2]:
        return False
    try:
        key = base64.b64decode(parts[2])
        got = _scrypt(pw, base64.b64decode(parts[1]), len(key))
    except (ValueError, TypeError):
        return False
    return hmac.compare_digest(key, got)


def sha(t: str) -> str:
    return hashlib.sha256(t.encode()).hexdigest()


# ── cookie ──
def read_cookie(request: Request, name: str) -> str | None:
    for part in request.headers.get("cookie", "").split(";"):
        i = part.find("=")
        if i > 0 and part[:i].strip() == name:
            try:
                return unquote(part[i + 1:].strip())
            except Exception:
                return None
    return None


def set_session(request: Request, response: Response, user_id: int) -> None:
    token = secrets.token_urlsafe(32)
    exp = now_ms() + SESSION_DAYS * 86_400_000
    db.run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)", sha(token), user_id, exp)
    secure = "; Secure" if is_secure(request) else ""
    response.headers.append("Set-Cookie", f"{COOKIE}={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={SESSION_DAYS * 86400}{secure}")


def clear_session(request: Request, response: Response) -> None:
    t = read_cookie(request, COOKIE)
    if t:
        db.run("DELETE FROM sessions WHERE token_hash = ?", sha(t))
    response.headers.append("Set-Cookie", f"{COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0")


def public_user(u: dict | None) -> dict | None:
    return u and {"id": u["id"], "name": u["name"], "login": u["login"], "role": u["role"]}


def load_user(request: Request) -> dict | None:
    """Корбари ҷорӣ аз cookie (ё None). Дар middleware ба request.state.user гузошта мешавад."""
    t = read_cookie(request, COOKIE)
    if not t:
        return None
    return db.one("""SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
                     WHERE s.token_hash = ? AND s.expires_at > ?""", sha(t), now_ms())


def user_of(request: Request) -> dict | None:
    return getattr(request.state, "user", None)


# ── вобастагиҳо (dependencies) ──
async def same_origin(request: Request) -> None:
    """Барои дархостҳои тағйирдиҳанда: танҳо JSON ва аз ҳамин сайт (ҳимоя аз CSRF)."""
    if request.method in ("GET", "HEAD", "OPTIONS"):
        return
    has_body = int(request.headers.get("content-length") or 0) > 0 or bool(request.headers.get("transfer-encoding"))
    ctype = request.headers.get("content-type", "").split(";")[0].strip().lower()
    if has_body and not (ctype == "application/json" or ctype.endswith("+json")):
        raise ApiError(415, "JSON лозим аст")
    origin = request.headers.get("origin")
    if origin:
        try:
            host = urlparse(origin).netloc
        except ValueError:
            host = ""
        if host != request.headers.get("host"):
            raise ApiError(403, "Манбаи дархост нодуруст")


def need_user(request: Request) -> dict:
    u = user_of(request)
    if not u:
        raise ApiError(401, "Аввал ворид шавед")
    return u


def need_role(*roles: str):
    def dep(request: Request) -> dict:
        u = user_of(request)
        if not u:
            raise ApiError(401, "Аввал ворид шавед")
        if u["role"] not in roles:
            raise ApiError(403, "Иҷозат нест")
        return u
    return dep


# ── маҳдудияти кӯшишҳо: 10 кӯшиш дар 15 дақиқа барои ҳар IP+логин ──
_tries: dict[str, list[int]] = {}
_tries_lock = threading.Lock()


def limited(key: str) -> bool:
    now, win = now_ms(), 15 * 60_000
    with _tries_lock:
        lst = [t for t in _tries.get(key, []) if now - t < win]
        lst.append(now)
        _tries[key] = lst
        if len(_tries) > 5000:
            for k in [k for k, v in _tries.items() if not any(now - t < win for t in v)]:
                del _tries[k]
        return len(lst) > 10


LOGIN_RE = re.compile(r"^[a-zA-Z0-9_.-]{3,32}$")


def ensure_admin() -> str | None:
    """Админ аз танзимоти сервер: ADMIN_LOGIN ва ADMIN_PASSWORD (дар Coolify → Environment Variables, на дар код).

    Агар корбар набошад — сохта мешавад. Агар бошад — нақшаш admin ва пароли ӯ ҳамон пароли танзимот мешавад
    (паролро ҳамин тавр иваз мекунанд). Бозгашт: матн барои логи сервер ё None.
    """
    login, pw = clean(os.environ.get("ADMIN_LOGIN")), _s(os.environ.get("ADMIN_PASSWORD"))
    if not login and not pw:
        return None
    if not LOGIN_RE.match(login) or len(pw) < 8:
        return "✘ Админ: ADMIN_LOGIN — 3–32 ҳарфи лотинӣ, ADMIN_PASSWORD — ақаллан 8 аломат"
    u = db.one("SELECT id, role, pass FROM users WHERE login = ?", login)
    if not u:
        db.run("INSERT INTO users (name, login, pass, role, created_at) VALUES (?, ?, ?, 'admin', ?)",
               "Админ", login, hash_password(pw), now_ms())
        return f"✔ Админ «{login}» сохта шуд"
    if u["role"] != "admin" or not check_password(pw, u["pass"]):
        db.run("UPDATE users SET role = 'admin', pass = ? WHERE id = ?", hash_password(pw), u["id"])
        db.run("DELETE FROM sessions WHERE user_id = ?", u["id"])  # сессияҳои кӯҳна бо пароли пешина
        return f"✔ Админ «{login}»: нақш ва парол аз танзимот гузошта шуд"
    return f"✔ Админ «{login}» тайёр аст"


def _s(v) -> str:
    return "" if v is None else (v if isinstance(v, str) else str(v))


auth_router = APIRouter(dependencies=[Depends(same_origin)])


@auth_router.get("/me")
def me(request: Request):
    return {"user": public_user(user_of(request))}


@auth_router.post("/register", status_code=201)
async def register(request: Request, response: Response):
    b = await read_json(request)
    b = b if isinstance(b, dict) else {}
    name, login, pw = clean(b.get("name")), clean(b.get("login")), _s(b.get("password"))
    if len(name) < 2 or len(name) > 60:
        raise ApiError(422, "Ном бояд 2–60 ҳарф бошад", field="name")
    if not LOGIN_RE.match(login):
        raise ApiError(422, "Логин: 3–32 ҳарфи лотинӣ, рақам ё _ . -", field="login")
    if len(pw) < 6 or len(pw) > 128:
        raise ApiError(422, "Парол бояд ақаллан 6 аломат бошад", field="password")
    if limited("reg:" + client_ip(request)):
        raise ApiError(429, "Кӯшишҳо зиёд шуданд. Баъдтар кӯшиш кунед.")
    if db.one("SELECT 1 FROM users WHERE login = ?", login):
        raise ApiError(409, "Ин логин банд аст", field="login")
    cur = db.run("INSERT INTO users (name, login, pass, role, created_at) VALUES (?, ?, ?, 'student', ?)",
                 name, login, hash_password(pw), now_ms())
    set_session(request, response, cur.lastrowid)
    return {"user": public_user(db.one("SELECT * FROM users WHERE id = ?", cur.lastrowid))}


@auth_router.post("/login")
async def login(request: Request, response: Response):
    b = await read_json(request)
    b = b if isinstance(b, dict) else {}
    login_, pw = clean(b.get("login")), _s(b.get("password"))
    if limited(f"login:{client_ip(request)}:{login_.lower()}"):
        raise ApiError(429, "Кӯшишҳо зиёд шуданд. 15 дақиқа сабр кунед.")
    u = db.one("SELECT * FROM users WHERE login = ?", login_)
    if not u or not check_password(pw, u["pass"]):
        raise ApiError(401, "Логин ё парол нодуруст аст")
    set_session(request, response, u["id"])
    return {"user": public_user(u)}


@auth_router.post("/logout")
def logout(request: Request, response: Response):
    clear_session(request, response)
    return {"ok": True}


# ── Админ: рӯйхати корбарон ва иваз кардани нақш ──
admin_router = APIRouter(dependencies=[Depends(same_origin), Depends(need_role("admin"))])


@admin_router.get("/users")
def users(request: Request):
    q = clean(request.query_params.get("q")).lower()
    return db.all_("""SELECT id, name, login, role, created_at FROM users
      WHERE (? = '' OR lower(name) LIKE ? OR lower(login) LIKE ?) ORDER BY role = 'student', created_at DESC LIMIT 500""",
                   q, f"%{q}%", f"%{q}%")


@admin_router.post("/users/{uid}/role")
async def set_role(uid: str, request: Request):
    from ..util import js_int
    b = await read_json(request)
    role = b.get("role") if isinstance(b, dict) else None
    me_ = user_of(request)
    if role not in ROLES:
        raise ApiError(422, "Нақш нодуруст")
    id_ = js_int(uid)
    if id_ == me_["id"] and role != "admin":
        raise ApiError(422, "Нақши худро гирифта наметавонед")
    cur = db.run("UPDATE users SET role = ? WHERE id = ?", role, id_)
    if not cur.rowcount:
        raise ApiError(404, "Корбар ёфт нашуд")
    return public_user(db.one("SELECT * FROM users WHERE id = ?", id_))
