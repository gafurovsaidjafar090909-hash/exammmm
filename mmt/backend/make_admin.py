"""Корбарро админ мекунад:  .venv/bin/python -m backend.make_admin <логин>
(аввал дар сайт бо ин логин бақайд гиред, баъд ин фармонро иҷро кунед)"""
import sys

from .db import DB_FILE, run

if len(sys.argv) < 2:
    print("Истифода: python -m backend.make_admin <логин>", file=sys.stderr)
    sys.exit(1)
login = sys.argv[1]
if not run("UPDATE users SET role = 'admin' WHERE login = ?", login).rowcount:
    print(f"✘ Корбари «{login}» ёфт нашуд ({DB_FILE})", file=sys.stderr)
    sys.exit(1)
print(f"✔ «{login}» акнун админ аст")
