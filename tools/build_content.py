"""Сохтани day_NN.json аз матни кӯтоҳ (content_src/<фан>/NN.txt).

Формат (ҳар сатр бо нишона сар мешавад; «||» забони тоҷикӣ ва русиро ҷудо мекунад):

    S: Сарлавҳа || Заголовок          ← слайди нав
    T: сатри матни тоҷикӣ              ← (чанд сатр)
    R: строка русского текста          ← (чанд сатр)

    Q single class                      ← савол: single|matching|open, class|home
    T: матни савол
    R: текст вопроса
    O: вариант || вариант               ← 4 вариант; «*» дар аввал = ҷавоби дуруст
    L: банди чап || левый               ← matching: 4 банд
    G: банди рост || правый             ← matching: 5 банд
    C: 3 4 1 0                          ← matching: ҷавобҳо (аз 0)
    A: 2,24 0,01 л || л                 ← open: қимат, хато, воҳид (|| воҳиди русӣ)
    E: шарҳ || пояснение                ← чанд сатр мумкин аст

Истифода: python tools/build_content.py chem 2 3 4   (ё «all»)
"""
import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content_src"
OUT = {"chem": ROOT / "content", "phys": ROOT / "content" / "physics"}
PLAN_LESSON = {"class": {"single": 10, "matching": 1, "open": 2}, "home": {"single": 3, "matching": 1, "open": 3}}
PLAN_MOCK = {"class": {"single": 18, "matching": 2, "open": 7}, "home": {"single": 0, "matching": 0, "open": 0}}


class BuildError(Exception):
    pass


def check(cond, msg: str) -> None:
    if not cond:
        raise BuildError(msg)


def js(o) -> str:
    return json.dumps(o, ensure_ascii=False)


def split2(s: str, where: str):
    i = s.find("||")
    check(i >= 0, f"{where}: «||» нест: {js(s)}")
    return [s[:i].strip(), s[i + 2:].strip()]


def num(x: str):
    try:
        v = float(x.replace(",", ".", 1))
    except ValueError:
        return math.nan
    return int(v) if v.is_integer() and math.isfinite(v) else v


def parse(text: str, where: str):
    slides, qs, cur = [], [], None
    for idx, raw in enumerate(re.split(r"\r\n|\r|\n", text)):
        line = raw.rstrip()
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        w = f"{where}:{idx + 1}"
        if line.startswith("S:"):
            tj, ru = split2(line[2:], w)
            cur = {"type": "s", "title_tj": tj, "title_ru": ru, "T": [], "R": []}
            slides.append(cur)
            continue
        if line.startswith("Q "):
            parts = line[2:].split()
            check(len(parts) == 2, w)
            kind, place = parts
            check(kind in ("single", "matching", "open") and place in ("class", "home"), w)
            cur = {"type": "q", "kind": kind, "place": place, "T": [], "R": [], "O": [], "L": [], "G": [], "E": [], "C": None, "A": None}
            qs.append(cur)
            continue
        tag, val = line[:2], line[2:].strip()
        check(cur, f"{w}: сатр пеш аз S: ё Q")
        if tag == "T:":
            cur["T"].append(val)
        elif tag == "R:":
            cur["R"].append(val)
        elif tag == "O:":
            ok = val.startswith("*")
            tj, ru = split2(re.sub(r"^\*+", "", val), w)
            cur["O"].append([tj, ru, ok])
        elif tag == "L:":
            cur["L"].append(split2(val, w))
        elif tag == "G:":
            cur["G"].append(split2(val, w))
        elif tag == "C:":
            items = val.split()
            for x in items:
                check(re.fullmatch(r"-?\d+", x), f"{w}: C: нодуруст")
            cur["C"] = [int(x) for x in items]
        elif tag == "A:":
            i = val.find("||")
            main = val[:i] if i >= 0 else val
            unit_ru = val[i + 2:].strip() if i >= 0 else None
            m = re.match(r"^(\S+)\s+(\S+)(?:\s+([\s\S]*))?$", main.strip())
            check(m, f"{w}: A: нодуруст")
            v, tol = num(m.group(1)), num(m.group(2))
            check(math.isfinite(v) and math.isfinite(tol), f"{w}: A: рақам нодуруст")
            cur["A"] = [v, tol, m.group(3).strip() if m.group(3) else "", unit_ru]
        elif tag == "E:":
            cur["E"].append(split2(val, w))
        else:
            raise BuildError(f"{w}: нишонаи номаълум {js(tag)}")
    return slides, qs


MIXED_OK = re.compile(r"(?<![A-Za-z])(F|a|E|v|R|r|k|P|Q|W|T|t|m|p|U|I|C|N|A|ρ)(тр|упр|ц|к|п|ср|ум|об|у|т|в|А|эл|пр|ч|ф|ш|мр|h)(?![а-яёӣӯҳқғҷ])")
MIXED = re.compile(r"[А-Яа-яЁёӢӣӮӯҲҳҚқҒғҶҷ][A-Za-z]|[A-Za-z][а-яёӣӯҳқғҷ]")


def build(subject: str, n: int):
    src = SRC / subject / f"{n:02d}.txt"
    where = f"{subject}/{n:02d}.txt"
    text = src.read_text(encoding="utf-8")
    slides, qs = parse(text, where)

    # Нишонаҳои физикӣ (Fтр, aц, Eк …) иҷозатанд; дигар омехтаи лотинӣ ва кириллӣ — хато
    mixed = MIXED.findall(MIXED_OK.sub("", text))
    check(not mixed, f"{where}: ҳарфҳои лотинӣ ва кириллӣ омехта: {js(mixed[:5])}")

    out_slides = []
    for s in slides:
        check(s["T"] and s["R"], f"{where}: слайди «{s['title_tj']}» матн надорад")
        out_slides.append({"title_tj": s["title_tj"], "title_ru": s["title_ru"], "body_tj": "\n".join(s["T"]), "body_ru": "\n".join(s["R"]),
                           "image": None, "model3d_key": None})

    out_q = []
    for i, q in enumerate(qs):
        w = f"{where} савол {i + 1}"
        check(q["T"] and q["R"] and q["E"], f"{w}: матн ё шарҳ нест")
        item = {"kind": q["kind"], "place": q["place"], "text_tj": "\n".join(q["T"]), "text_ru": "\n".join(q["R"])}
        if q["kind"] == "single":
            check(len(q["O"]) == 4, f"{w}: бояд 4 вариант бошад")
            ok = [k for k, o in enumerate(q["O"]) if o[2]]
            check(len(ok) == 1, f"{w}: бояд як ҷавоби дуруст (*) бошад")
            check(len({o[0] for o in q["O"]}) == 4 and len({o[1] for o in q["O"]}) == 4, f"{w}: вариантҳо такрор мешаванд")
            item["options_tj"] = [o[0] for o in q["O"]]
            item["options_ru"] = [o[1] for o in q["O"]]
            item["correct"] = ok[0]
        elif q["kind"] == "matching":
            check(len(q["L"]) == 4 and len(q["G"]) == 5, f"{w}: 4 банди чап ва 5 банди рост лозим")
            check(q["C"] and len(q["C"]) == 4 and all(0 <= c < 5 for c in q["C"]), f"{w}: C: нодуруст")
            check(len(set(q["C"])) == 4, f"{w}: ҷавобҳои мувофиқоварӣ такрор мешаванд")
            item["options_tj"] = {"left": [x[0] for x in q["L"]], "right": [x[0] for x in q["G"]]}
            item["options_ru"] = {"left": [x[1] for x in q["L"]], "right": [x[1] for x in q["G"]]}
            item["correct"] = q["C"]
        else:
            check(q["A"], f"{w}: A: нест")
            v, tol, unit, unit_ru = q["A"]
            item["options_tj"] = None
            item["options_ru"] = None
            c = {"value": v, "tolerance": tol, "unit": unit}
            if unit_ru is not None and unit_ru != unit:
                c["unit_ru"] = unit_ru
            item["correct"] = c
        item["explanation_tj"] = "\n".join(e[0] for e in q["E"])
        item["explanation_ru"] = "\n".join(e[1] for e in q["E"])
        out_q.append(item)

    plan = PLAN_MOCK if n == 48 else PLAN_LESSON
    for place, kinds in plan.items():
        for kind, cnt in kinds.items():
            got = sum(1 for q in out_q if q["place"] == place and q["kind"] == kind)
            check(got == cnt, f"{where}: {place}/{kind}: {got} ҳаст, {cnt} лозим")

    dst = OUT[subject] / f"day_{n:02d}.json"
    dst.write_text(json.dumps({"number": n, "slides": out_slides, "questions": out_q}, ensure_ascii=False, indent=1), encoding="utf-8")
    return dst, len(out_slides), len(out_q)


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in OUT:
        sys.exit("Истифода: python tools/build_content.py chem|phys 2 3 4   (ё «all»)")
    subject, args = sys.argv[1], sys.argv[2:]
    if args == ["all"]:
        args = sorted((p.stem for p in (SRC / subject).glob("*.txt") if re.fullmatch(r"\d+", p.stem)), key=int)
    try:
        for n in map(int, args):
            dst, s, q = build(subject, n)
            print(f"✔ {dst.relative_to(ROOT)}: {s} слайд, {q} савол")
    except BuildError as e:
        sys.exit(f"✘ {e}")
