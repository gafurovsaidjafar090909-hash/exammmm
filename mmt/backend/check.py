"""Санҷиши мундариҷа:  .venv/bin/python -m backend.check"""
import sys

from .content import ContentError, load_all

try:
    db = load_all()
except ContentError as e:
    print(f"✘ Хато дар мундариҷа: {e}", file=sys.stderr)
    sys.exit(1)
for s, subj in db["subjects"].items():
    print(f"✔ [{s}] {len(subj['modules'])} модул, {len(subj['days'])} қисм, мундариҷа: қисмҳои [{', '.join(map(str, subj['with_content']))}]")
print(f"✔ {len(db['models3d'])} модели 3D, {len(db['labs'])} реаксия.")
