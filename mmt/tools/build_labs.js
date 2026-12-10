// Сохтани лабораторияҳои 3D аз қисмҳои labs/<фан>/src → app/static/<…>/index.html
//
//   node tools/build_labs.js          → ҳарду (химия ва физика)
//   node tools/build_labs.js chem     → танҳо химия  (/lab)
//   node tools/build_labs.js phys     → танҳо физика (/physics/lab)
//   node tools/build_labs.js flame    → санҷиши шӯъла ва pH (/lab/flame)
//
// Ҳар лаборатория як файли HTML аст: аввал 01_head.html (услуб ва сохтор), баъд файлҳои JS пайдарпай,
// дар охир </script></body></html>. Расми девор (src/mural.jpg) ба data:URI табдил ёфта, ба ҷои %%MURAL_JPEG%% гузошта мешавад.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STATIC = path.join(ROOT, "app", "static");

const LABS = {
  chem: {
    name: "Лабораторияи химия",
    src: path.join(ROOT, "labs", "chem", "src"),
    parts: ["01_head.html", "02_i18n.js", "03_core.js", "04_room.js", "05_lab.js", "06_chem.js", "07_sim.js", "08_station.js", "09_elements.js", "10_cabinet.js", "11_monitor.js"],
    tail: "\n</script>\n</body>\n</html>\n",
    mural: "mural.jpg",
    out: path.join(STATIC, "lab", "index.html"),
  },
  phys: {
    name: "Лабораторияи физика",
    src: path.join(ROOT, "labs", "phys", "src"),
    parts: ["01_head.html", "02_core.js", "03_elec.js", "04_mech.js", "05_hydro.js", "06_optics.js", "07_heat.js", "08_mag.js", "09_main.js"],
    // «Муаллими AI» — тугмаи мудаввари «AI» дар сарлавҳа (саҳифаи /ai)
    tail: "\n</script>\n</body>\n</html>\n",
    out: path.join(STATIC, "physlab", "index.html"),
  },
  // Санҷиши шӯъла + кислота ва ишқор (/lab/flame) — Three.js r147
  flame: {
    name: "Лабораторияи шӯъла ва pH",
    src: path.join(ROOT, "labs", "flame", "src"),
    parts: ["01_head.html", "02_core.js", "03_flame.js", "04_titr.js", "05_main.js"],
    tail: "\n</script>\n</body>\n</html>\n",
    out: path.join(STATIC, "flamelab", "index.html"),
  },
};

function build(key) {
  const lab = LABS[key];
  let html = lab.parts.map((f) => {
    const p = path.join(lab.src, f);
    if (!fs.existsSync(p)) throw new Error(`${lab.name}: файл нест — ${path.relative(ROOT, p)}`);
    return fs.readFileSync(p, "utf8");
  }).join("") + lab.tail;
  if (lab.mural) {
    const m = path.join(lab.src, lab.mural);
    if (fs.existsSync(m)) html = html.replaceAll("%%MURAL_JPEG%%", "data:image/jpeg;base64," + fs.readFileSync(m).toString("base64"));
  }
  fs.mkdirSync(path.dirname(lab.out), { recursive: true });
  fs.writeFileSync(lab.out, html, "utf8");
  console.log(`✔ ${lab.name} → ${path.relative(ROOT, lab.out)} (${Math.round(Buffer.byteLength(html) / 1024)} КБ)`);
}

const want = process.argv.slice(2);
const keys = want.length ? want : Object.keys(LABS);
for (const k of keys) {
  if (!LABS[k]) { console.error(`✘ Номаълум: ${k} (chem ё phys)`); process.exit(2); }
  try { build(k); } catch (e) { console.error(`✘ ${e.message}`); process.exit(1); }
}
