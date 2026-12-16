"""Саҳифаҳои HTML (Jinja2 — шаблонҳои app/templates бетағйир). Матнҳо ба ду забон дар static/js/common.js."""
import os
import re
from urllib.parse import quote

from fastapi import APIRouter, Request
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse
from jinja2 import Environment, FileSystemLoader, select_autoescape

from .auth import user_of
from ..config import STATIC_DIR, TEMPLATES_DIR
from .static import send_file
from ..util import js_int

LAB_HTML = STATIC_DIR / "lab" / "index.html"          # npm run build:labs
PHYSLAB_HTML = STATIC_DIR / "physlab" / "index.html"  # npm run build:labs
APK = STATIC_DIR / "download" / "IlmuAmal.apk"          # tools/build_mobile.sh
IOS = STATIC_DIR / "download" / "IlmuAmal.mobileconfig"  # tools/build_ios.py
DMG = STATIC_DIR / "download" / "IlmuAmal.dmg"          # tools/build_macos.sh
FLAMELAB_HTML = STATIC_DIR / "flamelab" / "index.html"  # npm run build:flame


def asset(p: str) -> str:
    """Суроғаи файли статикӣ бо версия (?v=вақти тағйир), то браузер нусхаи кӯҳнаро нигоҳ надорад."""
    try:
        v = int((STATIC_DIR / p).stat().st_mtime)
    except OSError:
        v = 0
    return f"/static/{p}?v={v}"


env = Environment(
    loader=FileSystemLoader(str(TEMPLATES_DIR)),
    autoescape=select_autoescape(default=True, default_for_string=True),
    auto_reload=os.environ.get("NODE_ENV") != "production",
    keep_trailing_newline=True,
)
env.globals["asset"] = asset


def safe_next(n) -> str:
    """Танҳо суроғаҳои дохилӣ (на «//evil.com») — барои ?next= пас аз воридшавӣ."""
    return n if isinstance(n, str) and re.fullmatch(r"/(?!/)\S*", n) else "/"


def render(request: Request, name: str, **ctx) -> HTMLResponse:
    u = user_of(request)
    html = env.get_template(name).render(**ctx, me={"name": u["name"], "role": u["role"]} if u else None)
    return HTMLResponse(html)


def login_redirect(request: Request) -> RedirectResponse:
    url = request.url.path + (f"?{request.url.query}" if request.url.query else "")
    return RedirectResponse("/login?next=" + quote(url, safe="-_.!~*'()"), status_code=302)


def not_found(msg: str) -> JSONResponse:
    return JSONResponse({"detail": msg}, status_code=404)


router = APIRouter()


@router.get("/")
def home(request: Request):
    apk_mb = round(APK.stat().st_size / 1e6) if APK.exists() else None
    return render(request, "home.html", page="home", subject=None, apk_mb=apk_mb, dmg=DMG.exists(), ios=IOS.exists(),
                  in_app="IlmuAmalApp" in request.headers.get("user-agent", ""))


@router.get("/ai")
def ai_page(request: Request):
    return render(request, "ai.html", page="ai", subject=None)


@router.get("/login")
def login_page(request: Request):
    if user_of(request):
        return RedirectResponse(safe_next(request.query_params.get("next")), status_code=302)
    return render(request, "login.html", page="login", subject=None, mode="login")


@router.get("/register")
def register_page(request: Request):
    if user_of(request):
        return RedirectResponse(safe_next(request.query_params.get("next")), status_code=302)
    return render(request, "login.html", page="login", subject=None, mode="register")


@router.get("/olympiad")
def olympiad_list(request: Request):
    if not user_of(request):
        return login_redirect(request)
    return render(request, "olympiad.html", page="olympiad", subject=None)


@router.get("/olympiad/{oid}")
def olympiad_page(oid: str, request: Request):
    if not user_of(request):
        return login_redirect(request)
    return render(request, "olympiad.html", page="olympiad", subject=None, oid=js_int(oid) or 0)


@router.get("/rating")
def rating_page(request: Request):
    if not user_of(request):
        return login_redirect(request)
    return render(request, "rating.html", page="rating", subject=None)


@router.get("/profile")
def profile_page(request: Request):
    if not user_of(request):
        return login_redirect(request)
    return render(request, "profile.html", page="profile", subject=None)


@router.get("/admin")
def admin_page(request: Request):
    u = user_of(request)
    if not u:
        return login_redirect(request)
    if u["role"] != "admin":
        return RedirectResponse("/", status_code=302)
    return render(request, "admin.html", page="admin", subject=None)


# Саҳифаҳои курс барои ҳар фан: химия — бе пешванд (/course), физика — /physics/course
def _course_routes(subject: str, prefix: str) -> None:
    ctx = {"subject": subject, "base": prefix}

    def part(n: str):
        i = js_int(n)
        return i if i is not None and 1 <= i <= 48 else None

    @router.get(f"{prefix}/course", name=f"course_{subject}")
    def course(request: Request):
        if not user_of(request):
            return login_redirect(request)
        return render(request, "course.html", page="course", **ctx)

    def day_view(template: str, page: str):
        def view(n: str, request: Request):
            if not user_of(request):
                return login_redirect(request)
            i = part(n)
            if i is None:
                return not_found("Қисм ёфт нашуд / Часть не найдена")
            return render(request, template, page=page, day=i, **ctx)
        return view

    router.add_api_route(f"{prefix}/day/{{n}}", day_view("day.html", "day"), methods=["GET"], name=f"day_{subject}")
    router.add_api_route(f"{prefix}/day/{{n}}/lecture", day_view("lecture.html", "lecture"), methods=["GET"], name=f"lecture_{subject}")
    # Тести қисм: ҳамаи саволҳо (дар синф + хонагӣ) дар як тест
    router.add_api_route(f"{prefix}/day/{{n}}/test", day_view("quiz.html", "quiz"), methods=["GET"], name=f"quiz_{subject}")


_course_routes("chem", "")
_course_routes("phys", "/physics")


# Лабораторияи физикаи 3D (?sec=…, ?exp=…, ?day=… дар худи саҳифа хонда мешаванд)
@router.get("/physics/lab")
def physlab(request: Request):
    if PHYSLAB_HTML.exists():
        return send_file(request, PHYSLAB_HTML)
    return render(request, "physlab.html", page="lab", subject="phys", base="/physics")


@router.get("/physics")
def physics(request: Request):
    return RedirectResponse("/?subject=phys", status_code=307)


# Лабораторияи 3D: санҷиши шӯъла ва кислота/ишқор (?tab=2 — титронӣ)
@router.get("/lab/flame")
def flamelab(request: Request):
    if not FLAMELAB_HTML.exists():
        return not_found("Лаборатория сохта нашудааст: аввал npm run build:flame-ро иҷро кунед")
    return send_file(request, FLAMELAB_HTML)


# Лабораторияи 3D-и химия (?preset=na_water&day=24)
@router.get("/lab")
def lab(request: Request):
    if not LAB_HTML.exists():
        return not_found("Лаборатория сохта нашудааст: аввал npm run build:labs-ро иҷро кунед")
    return send_file(request, LAB_HTML)
