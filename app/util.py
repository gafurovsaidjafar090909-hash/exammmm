"""Ёрирасонҳои умумӣ: хатои API бо майдонҳои иловагӣ, хондани JSON, IP, рақамҳо мисли JavaScript."""
import json
import math
import re
from datetime import datetime, timezone
from typing import Any

from fastapi import Request
from fastapi.responses import JSONResponse

MAX_BODY = 1024 * 1024  # 1 МБ — тестҳои худи муаллим то 50 савол


class ApiError(Exception):
    """Ҷавоби хато: {"detail": ..., ...extra} бо статуси додашуда."""

    def __init__(self, status: int, detail: str, **extra: Any):
        self.status, self.detail, self.extra = status, detail, extra


def err(status: int, detail: str, **extra: Any) -> JSONResponse:
    return JSONResponse({"detail": detail, **extra}, status_code=status)


async def read_json(request: Request) -> Any:
    """Мисли express.json(): агар Content-Type JSON набошад — {}; JSON-и нодуруст — 400."""
    ctype = request.headers.get("content-type", "")
    if "json" not in ctype.lower():
        return {}
    raw = await request.body()
    if len(raw) > MAX_BODY:
        raise ApiError(413, "Payload Too Large")
    if not raw.strip():
        return {}
    try:
        return json.loads(raw)
    except (ValueError, UnicodeDecodeError):
        raise ApiError(400, "Invalid JSON")


def client_ip(request: Request) -> str:
    """IP-и муштарӣ (trust proxy: loopback — X-Forwarded-For танҳо аз 127.0.0.1 / ::1 қабул мешавад)."""
    ip = request.client.host if request.client else "?"
    fwd = request.headers.get("x-forwarded-for")
    if fwd and ip in ("127.0.0.1", "::1"):
        parts = [p.strip() for p in fwd.split(",") if p.strip()]
        for p in reversed(parts):
            if p not in ("127.0.0.1", "::1"):
                return p
    return ip


def is_secure(request: Request) -> bool:
    if request.url.scheme == "https":
        return True
    ip = request.client.host if request.client else ""
    return ip in ("127.0.0.1", "::1") and request.headers.get("x-forwarded-proto", "").split(",")[0].strip() == "https"


def is_int(x: Any) -> bool:
    """Number.isInteger: true барои 3 ва 3.0, false барои "3", true/false."""
    if isinstance(x, bool):
        return False
    return isinstance(x, int) or (isinstance(x, float) and math.isfinite(x) and x.is_integer())


def js_number(v: Any) -> float:
    """Number(v) мисли JavaScript (NaN барои қимати нодуруст)."""
    if v is None:
        return 0
    if isinstance(v, bool):
        return 1 if v else 0
    if isinstance(v, (int, float)):
        return v
    if isinstance(v, str):
        s = v.strip()
        if not s:
            return 0
        try:
            if re.fullmatch(r"[+-]?0[xX][0-9a-fA-F]+", s):
                return int(s, 16)
            n = float(s)
            return int(n) if n.is_integer() and "e" not in s.lower() and "." not in s else n
        except ValueError:
            return math.nan
    return math.nan


def js_int(v: Any) -> int | None:
    """Number(v), агар бутун бошад — int, вагарна None."""
    n = js_number(v)
    return int(n) if is_int(n) else None


def js_round(x: float) -> int:
    """Math.round: 0.5 ҳамеша ба боло."""
    return math.floor(x + 0.5)


def js_date_ms(v: Any) -> float:
    """Number(new Date(v)) — сана ба миллисония (NaN агар нодуруст)."""
    if isinstance(v, bool) or v is None:
        return math.nan
    if isinstance(v, (int, float)):
        return float(v)
    if not isinstance(v, str):
        return math.nan
    s = v.strip()
    try:
        if re.fullmatch(r"\d{4}-\d{2}-\d{2}", s):  # танҳо сана — UTC (мисли JS)
            return datetime.fromisoformat(s).replace(tzinfo=timezone.utc).timestamp() * 1000
        d = datetime.fromisoformat(s.replace("Z", "+00:00"))
        if d.tzinfo is None:  # сана бо вақт бе минтақа — вақти маҳаллӣ (мисли JS)
            d = d.astimezone()
        return d.timestamp() * 1000
    except ValueError:
        return math.nan


def clean(s: Any) -> str:
    """Фосилаҳои зиёдатиро тоза мекунад."""
    if s is None:
        return ""
    return re.sub(r"\s+", " ", s if isinstance(s, str) else _js_str(s)).strip()


def _js_str(v: Any) -> str:
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v)


def dumps(o: Any) -> str:
    """JSON.stringify — бе фосила, ҳарфҳо бе \\u."""
    return json.dumps(o, ensure_ascii=False, separators=(",", ":"))
