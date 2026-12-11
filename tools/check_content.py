"""Санҷиши ҳамаи content/*.json:  python tools/check_content.py
Хато бо номи файл ва рақами савол нишон дода мешавад."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.services.content import ContentError, load_all  # noqa: E402

try:
    db = load_all()
except ContentError as e:
    sys.exit(f"✘ Хато дар мундариҷа: {e}")
for s, subj in db["subjects"].items():
    print(f"✔ [{s}] {len(subj['modules'])} модул, {len(subj['days'])} қисм, мундариҷа: қисмҳои [{', '.join(map(str, subj['with_content']))}]")
print(f"✔ {len(db['models3d'])} модели 3D, {len(db['labs'])} реаксия.")
