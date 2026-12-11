"""Корбарро админ мекунад:  python tools/make_admin.py <логин>
(аввал дар сайт бо ин логин бақайд гиред, баъд ин фармонро иҷро кунед)"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.db import DB_FILE, run  # noqa: E402

if len(sys.argv) < 2:
    sys.exit("Истифода: python tools/make_admin.py <логин>")
login = sys.argv[1]
if not run("UPDATE users SET role = 'admin' WHERE login = ?", login).rowcount:
    sys.exit(f"✘ Корбари «{login}» ёфт нашуд ({DB_FILE})")
print(f"✔ «{login}» акнун админ аст")
