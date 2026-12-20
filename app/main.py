"""Нуқтаи вуруд: FastAPI — API, саҳифаҳо ва файлҳои статикӣ.

  python -m app                       → http://127.0.0.1:8011
  uvicorn app.main:app --reload       → ҳангоми навиштани код
  PORT=3000 python -m app             → порти дигар
"""
import sys

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from .routers import ai, api, auth, olympiad, pages, profile, static
from .services.content import ContentError, load_all
from .services.seed import seed_olympiads
from .util import ApiError

try:
    CONTENT = load_all()
except ContentError as e:
    print(f"✘ Хато дар мундариҷа: {e}", file=sys.stderr)
    sys.exit(1)

app = FastAPI(title="IlmuAmal.tj", docs_url="/api/docs", redoc_url=None, openapi_url="/api/openapi.json")
app.state.content = CONTENT
if (_admin := auth.ensure_admin()):
    print(_admin, file=sys.stderr, flush=True)  # дар Coolify → Runtime Logs
if (_seed := seed_olympiads(CONTENT)):
    print(_seed, file=sys.stderr, flush=True)


@app.middleware("http")
async def session_middleware(request: Request, call_next):
    """Корбари ҷориро ба request.state.user мегузорад (ё None)."""
    request.state.user = auth.load_user(request)
    return await call_next(request)


@app.exception_handler(ApiError)
async def api_error(_request: Request, e: ApiError):
    return JSONResponse({"detail": e.detail, **e.extra}, status_code=e.status)


@app.exception_handler(StarletteHTTPException)
async def http_error(_request: Request, e: StarletteHTTPException):
    if e.status_code in (404, 405):
        return JSONResponse({"detail": "Not Found"}, status_code=404)
    return JSONResponse({"detail": e.detail}, status_code=e.status_code)


@app.exception_handler(RequestValidationError)
async def validation_error(_request: Request, _e: RequestValidationError):
    return JSONResponse({"detail": "Invalid request"}, status_code=422)


@app.exception_handler(Exception)
async def server_error(_request: Request, e: Exception):
    print("✘", repr(e), file=sys.stderr)
    return JSONResponse({"detail": "Internal Server Error"}, status_code=500)


app.include_router(static.router)
app.include_router(auth.auth_router, prefix="/api/auth")
app.include_router(auth.admin_router, prefix="/api/admin")
app.include_router(olympiad.router, prefix="/api/olympiads")
app.include_router(profile.router, prefix="/api/me")
app.include_router(profile.rating_router, prefix="/api/rating")
app.include_router(ai.router, prefix="/api/ai")
app.include_router(api.router, prefix="/api")
app.include_router(pages.router)


def banner(host: str, port: int) -> None:
    for s, subj in CONTENT["subjects"].items():
        print(f"✔ [{s}] {len(subj['modules'])} модул, {len(subj['days'])} қисм, бо мундариҷа: {len(subj['with_content'])}")
    print(f"✔ AI: {ai.provider() or 'хомӯш (калид нест)'}")
    print(f"✔ Овози тоҷикӣ: {'фаъол' if ai.tts_available() else 'нест (data/tts)'}")
    print(f"→ http://{host}:{port}")
