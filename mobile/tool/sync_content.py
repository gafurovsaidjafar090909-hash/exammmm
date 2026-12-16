"""Мундариҷаи сайт (content/) → assets/content/ барои барнома.

Аз решаи лоиҳа: python3 mobile/tool/sync_content.py
Пас аз ҳар тағйири content/ аз нав иҷро кунед.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "mobile" / "assets" / "content"
OUT.mkdir(parents=True, exist_ok=True)


def load(p):
    return json.loads(p.read_text(encoding="utf-8"))


for subj, folder in (("chem", ROOT / "content"), ("phys", ROOT / "content" / "physics")):
    plan = load(folder / "plan.json")
    for d in plan["days"]:
        day = load(folder / f"day_{d['number']:02d}.json")
        d["slides"] = [{k: s[k] for k in ("title_tj", "title_ru", "body_tj", "body_ru", "model3d_key")} for s in day["slides"]]
        d["questions"] = day["questions"]
    (OUT / f"{subj}.json").write_text(json.dumps(plan, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(subj, len(plan["days"]), "қисм,", sum(len(d["questions"]) for d in plan["days"]), "савол")
(OUT / "lab.json").write_text(json.dumps(load(ROOT / "content" / "lab.json"), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
