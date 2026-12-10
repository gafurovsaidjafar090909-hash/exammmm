// Нуқтаи вуруд: Express — API, саҳифаҳо ва файлҳои статикӣ.
//   npm start            → http://127.0.0.1:8011
//   PORT=3000 npm start  → порти дигар
import fs from "node:fs";
import path from "node:path";
import express from "express";
import { ROOT, loadAll, ContentError } from "./content.js";
import { apiRouter } from "./api.js";
import { aiRouter, provider } from "./ai.js";
import { pagesRouter, setupTemplates, STATIC_DIR } from "./pages.js";
import { sessionMiddleware, sameOrigin, authRouter, adminRouter } from "./auth.js";
import { olympiadRouter } from "./olympiad.js";
import { profileRouter, ratingRouter } from "./profile.js";
import { gzipStatic } from "./gzip.js";

// Калидҳо аз mmt/.env (қиматҳои аллакай дар муҳит бударо иваз намекунад)
const envFile = path.join(ROOT, ".env");
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

let db;
try {
  db = loadAll();
} catch (e) {
  if (e instanceof ContentError) { console.error(`✘ Хато дар мундариҷа: ${e.message}`); process.exit(1); }
  throw e;
}

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", "loopback");
setupTemplates(app);

app.use(express.json({ limit: "1mb" })); // тестҳои худи муаллим то 50 савол
app.use("/static", gzipStatic(STATIC_DIR)); // js/css/html/svg — gzip ва кэш (server/gzip.js)
app.use("/static", express.static(STATIC_DIR));
app.use(sessionMiddleware);
app.use("/api/auth", sameOrigin, authRouter());
app.use("/api/admin", sameOrigin, adminRouter());
app.use("/api/olympiads", sameOrigin, olympiadRouter(() => db));
app.use("/api/me", sameOrigin, profileRouter());
app.use("/api/rating", ratingRouter());
app.use("/api/ai", aiRouter());
app.use("/api", apiRouter(() => db));
app.use(pagesRouter());

app.use((_req, res) => res.status(404).json({ detail: "Not Found" }));
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ detail: "Invalid JSON" });
  console.error(err);
  res.status(500).json({ detail: "Internal Server Error" });
});

const PORT = Number(process.env.PORT) || 8011;
const HOST = process.env.HOST || "127.0.0.1";
app.listen(PORT, HOST, () => {
  for (const [s, subj] of Object.entries(db.subjects))
    console.log(`✔ [${s}] ${subj.modules.length} модул, ${subj.days.length} қисм, бо мундариҷа: ${subj.withContent.length}`);
  console.log(`✔ AI: ${provider() ?? "хомӯш (калид нест)"}`);
  console.log(`→ http://${HOST}:${PORT}`);
});
