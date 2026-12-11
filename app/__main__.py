"""Оғози сервер:  python -m app   (HOST, PORT аз муҳит; пешфарз 127.0.0.1:8011)"""
import os

import uvicorn

from .main import app, banner

if __name__ == "__main__":
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT") or 8011)
    banner(host, port)
    # Пушти прокси (Coolify/Traefik, nginx): FORWARDED_ALLOW_IPS="*" — IP-и воқеии корбар ва https аз X-Forwarded-*
    uvicorn.run(app, host=host, port=port, proxy_headers=True,
                forwarded_allow_ips=os.environ.get("FORWARDED_ALLOW_IPS", "127.0.0.1"), log_level="warning")
