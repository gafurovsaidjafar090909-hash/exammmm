"""Оғози сервер:  .venv/bin/python -m backend   (HOST, PORT аз муҳит; пешфарз 127.0.0.1:8011)"""
import os

import uvicorn

from .main import app, banner

if __name__ == "__main__":
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT") or 8011)
    banner(host, port)
    uvicorn.run(app, host=host, port=port, proxy_headers=True, forwarded_allow_ips="127.0.0.1", log_level="warning")
