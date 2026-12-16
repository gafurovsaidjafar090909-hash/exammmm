"""Оғози сервер дар хостинг (Coolify / Railpack / Nixpacks):  python main.py

Дар контейнер: HOST=0.0.0.0, PORT аз муҳит (пешфарз 8011 — ҳамон порт, ки дар Coolify ва Dockerfile),
прокси (Traefik) боварибахш аст — IP-и воқеии корбар ва https аз X-Forwarded-*.
Дар компютери худ: python -m app (127.0.0.1:8011).
"""
import os

os.environ.setdefault("HOST", "0.0.0.0")
os.environ.setdefault("PORT", "8011")
os.environ.setdefault("FORWARDED_ALLOW_IPS", "*")
os.environ.setdefault("NODE_ENV", "production")

if __name__ == "__main__":
    import runpy

    from app.services.tts import ensure_model

    ensure_model()  # овози муаллим: модел дар git нест
    runpy.run_module("app", run_name="__main__")
