"""Сохтани лабораторияҳои 3D аз қисмҳои labs/<фан>/src → app/static/<…>/index.html

  python tools/build_labs.py          → ҳамаи се (химия, физика, шӯъла)
  python tools/build_labs.py chem     → танҳо химия  (/lab)
  python tools/build_labs.py phys     → танҳо физика (/physics/lab)
  python tools/build_labs.py flame    → санҷиши шӯъла ва pH (/lab/flame)

Ҳар лаборатория як файли HTML аст: аввал 01_head.html (услуб ва сохтор), баъд файлҳои JS пайдарпай,
дар охир </script></body></html>. Расми девор (src/mural.jpg) ба data:URI табдил ёфта, ба ҷои %%MURAL_JPEG%% гузошта мешавад.
"""
import base64
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STATIC = ROOT / "app" / "static"
TAIL = "\n</script>\n</body>\n</html>\n"

LABS = {
    "chem": {
        "name": "Лабораторияи химия",
        "src": ROOT / "labs" / "chem" / "src",
        "parts": ["01_head.html", "02_i18n.js", "03_core.js", "04_room.js", "05_lab.js", "06_chem.js", "07_sim.js", "08_station.js",
                  "09_elements.js", "10_cabinet.js", "11_monitor.js"],
        "mural": "mural.jpg",
        "out": STATIC / "lab" / "index.html",
    },
    "phys": {
        "name": "Лабораторияи физика",
        "src": ROOT / "labs" / "phys" / "src",
        "parts": ["01_head.html", "02_core.js", "03_elec.js", "04_mech.js", "05_hydro.js", "06_optics.js", "07_heat.js", "08_mag.js", "09_main.js"],
        "out": STATIC / "physlab" / "index.html",
    },
    "flame": {  # санҷиши шӯъла + кислота ва ишқор — Three.js r147
        "name": "Лабораторияи шӯъла ва pH",
        "src": ROOT / "labs" / "flame" / "src",
        "parts": ["01_head.html", "02_core.js", "03_flame.js", "04_titr.js", "05_main.js"],
        "out": STATIC / "flamelab" / "index.html",
    },
}


def build(key: str) -> None:
    lab = LABS[key]
    chunks = []
    for f in lab["parts"]:
        p = lab["src"] / f
        if not p.exists():
            raise FileNotFoundError(f"{lab['name']}: файл нест — {p.relative_to(ROOT)}")
        chunks.append(p.read_text(encoding="utf-8"))
    html = "".join(chunks) + TAIL
    if lab.get("mural"):
        m = lab["src"] / lab["mural"]
        if m.exists():
            html = html.replace("%%MURAL_JPEG%%", "data:image/jpeg;base64," + base64.b64encode(m.read_bytes()).decode())
    lab["out"].parent.mkdir(parents=True, exist_ok=True)
    lab["out"].write_text(html, encoding="utf-8", newline="")
    print(f"✔ {lab['name']} → {lab['out'].relative_to(ROOT)} ({round(len(html.encode()) / 1024)} КБ)")


if __name__ == "__main__":
    keys = sys.argv[1:] or list(LABS)
    for k in keys:
        if k not in LABS:
            sys.exit(f"✘ Номаълум: {k} (chem, phys ё flame)")
        try:
            build(k)
        except FileNotFoundError as e:
            sys.exit(f"✘ {e}")
