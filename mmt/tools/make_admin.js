// Корбарро админ мекунад:  node tools/make_admin.js <логин>
// (аввал дар сайт бо ин логин бақайд гиред, баъд ин фармонро иҷро кунед)
import { sql, DB_FILE } from "../server/db.js";
const login = process.argv[2];
if (!login) { console.error("Истифода: node tools/make_admin.js <логин>"); process.exit(1); }
const info = sql.prepare("UPDATE users SET role = 'admin' WHERE login = ?").run(login);
if (!info.changes) { console.error(`✘ Корбари «${login}» ёфт нашуд (${DB_FILE})`); process.exit(1); }
console.log(`✔ «${login}» акнун админ аст`);
