"""Оғози сервер дар хостинг (Coolify / Railpack / Nixpacks):  python main.py

Дар контейнер: HOST=0.0.0.0, PORT аз муҳит (пешфарз 3000 — порти пешфарзи Coolify),
прокси (Traefik) боварибахш аст — IP-и воқеии корбар ва https аз X-Forwarded-*.
Дар компютери худ: python -m app (127.0.0.1:8011).
"""
import os

os.environ.setdefault("HOST", "0.0.0.0")
os.environ.setdefault("PORT", "3000")
os.environ.setdefault("FORWARDED_ALLOW_IPS", "*")
os.environ.setdefault("NODE_ENV", "production")

if __name__ == "__main__":
    import runpy
    runpy.run_module("app", run_name="__main__")
