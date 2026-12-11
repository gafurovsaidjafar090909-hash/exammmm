"""Роҳҳо ва калидҳо. Калидҳо аз mmt/.env (қиматҳои аллакай дар муҳит бударо иваз намекунад)."""
import os
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content"
APP_DIR = ROOT / "app"
STATIC_DIR = APP_DIR / "static"
TEMPLATES_DIR = APP_DIR / "templates"
DATA_DIR = ROOT / "data"


def load_env(file: Path = ROOT / ".env") -> None:
    if not file.exists():
        return
    for line in file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k, v = k.strip(), v.strip()
        if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
            v = v[1:-1]
        os.environ.setdefault(k, v)


load_env()


def now_ms() -> int:
    """Вақт бо миллисония — мисли Date.now() (база ҳамин тавр нигоҳ медорад)."""
    return int(time.time() * 1000)
