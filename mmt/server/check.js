// Санҷиши мундариҷа (иваз барои seed.py):  npm run check
// Ҳамаи файлҳои content/ санҷида мешаванд; хато бо номи файл ва рақами савол нишон дода мешавад.
import { loadAll, ContentError } from "./content.js";

try {
  const db = loadAll();
  for (const [s, subj] of Object.entries(db.subjects))
    console.log(`✔ [${s}] ${subj.modules.length} модул, ${subj.days.length} қисм, мундариҷа: қисмҳои [${subj.withContent.join(", ")}]`);
  console.log(`✔ ${db.models3d.size} модели 3D, ${db.labs.size} реаксия.`);
} catch (e) {
  if (e instanceof ContentError) { console.error(`✘ Хато дар мундариҷа: ${e.message}`); process.exit(1); }
  throw e;
}
