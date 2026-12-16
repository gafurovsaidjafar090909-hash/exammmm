"""Файлҳои статикӣ бо фишурдани gzip ва кэши браузер — сайт дар интернети суст зудтар бор мешавад.

Файлҳои версиядор (?v=…, ки asset() месозад) як сол кэш мешаванд; дигарон ҳар бор бо ETag санҷида мешаванд.
"""
import gzip
import mimetypes
import re
import threading
from email.utils import formatdate
from pathlib import Path

from fastapi import APIRouter, Request
from fastapi.responses import FileResponse, RedirectResponse, Response

from ..config import STATIC_DIR

TEXT = re.compile(r"\.(js|mjs|css|html|svg|json|txt|map)$", re.I)
MAX = 8 * 1024 * 1024
_cache: dict[str, tuple[float, int, bytes]] = {}
_lock = threading.Lock()

mimetypes.add_type("text/javascript", ".js")
mimetypes.add_type("text/javascript", ".mjs")
mimetypes.add_type("application/wasm", ".wasm")
mimetypes.add_type("application/vnd.android.package-archive", ".apk")
mimetypes.add_type("application/x-apple-diskimage", ".dmg")
mimetypes.add_type("application/x-apple-aspen-config", ".mobileconfig")  # Safari танҳо бо ҳамин навъ профилро насб мекунад


def _packed(file: Path, mtime: float, size: int) -> bytes:
    key = str(file)
    with _lock:
        hit = _cache.get(key)
        if hit and hit[0] == mtime and hit[1] == size:
            return hit[2]
    gz = gzip.compress(file.read_bytes(), compresslevel=6, mtime=0)
    with _lock:
        _cache[key] = (mtime, size, gz)
    return gz


def _ctype(file: Path) -> str:
    t = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
    return t + "; charset=utf-8" if t.startswith("text/") or t in ("application/json", "image/svg+xml") else t


def send_gz(request: Request, file: Path, immutable: bool = False) -> Response | None:
    """Файли матниро фишурда мефиристад, агар браузер gzip қабул кунад. Вагарна None."""
    try:
        st = file.stat()
    except OSError:
        return None
    if not file.is_file() or st.st_size > MAX or not TEXT.search(file.name):
        return None
    if not re.search(r"\bgzip\b", request.headers.get("accept-encoding", "")):
        return None
    etag = f'W/"gz-{st.st_size:x}-{int(st.st_mtime * 1000):x}"'
    headers = {
        "Vary": "Accept-Encoding", "ETag": etag, "Last-Modified": formatdate(st.st_mtime, usegmt=True),
        "Cache-Control": "public, max-age=31536000, immutable" if immutable else "public, max-age=0",
    }
    if request.headers.get("if-none-match") == etag:
        return Response(status_code=304, headers=headers)
    gz = _packed(file, st.st_mtime, st.st_size)
    headers["Content-Encoding"] = "gzip"
    body = b"" if request.method == "HEAD" else gz
    resp = Response(body, headers=headers, media_type=_ctype(file))
    resp.headers["Content-Length"] = str(len(gz))
    return resp


def send_file(request: Request, file: Path, immutable: bool = False) -> Response:
    """Аввал gzip; агар нашуд — файли оддӣ (бо ETag ва Last-Modified)."""
    r = send_gz(request, file, immutable)
    if r:
        return r
    return FileResponse(file, media_type=_ctype(file), headers={
        "Cache-Control": "public, max-age=31536000, immutable" if immutable else "public, max-age=0"})


router = APIRouter()
_BASE = STATIC_DIR.resolve()


@router.api_route("/static/{rel:path}", methods=["GET", "HEAD"])
def static(rel: str, request: Request):
    file = (_BASE / rel).resolve()
    if file != _BASE and _BASE not in file.parents:
        return Response('{"detail":"Not Found"}', status_code=404, media_type="application/json")
    if file.is_dir():
        if not request.url.path.endswith("/"):
            q = f"?{request.url.query}" if request.url.query else ""
            return RedirectResponse(request.url.path + "/" + q, status_code=301)
        file = file / "index.html"
    if not file.is_file():
        return Response('{"detail":"Not Found"}', status_code=404, media_type="application/json")
    return send_file(request, file, immutable="v" in request.query_params)
