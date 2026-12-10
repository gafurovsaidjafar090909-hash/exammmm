// Базаи маълумот (SQLite, дар худи Node.js — насб лозим нест): корбарон, сессияҳо, олимпиадаҳо, кӯшишҳо.
// Файл: mmt/data/omuz.db (дар .gitignore). Мундариҷаи курс ҳамоно дар content/*.json мемонад.
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { ROOT } from "./content.js";

const DATA_DIR = path.join(ROOT, "data");
fs.mkdirSync(DATA_DIR, { recursive: true });
export const DB_FILE = process.env.OMUZ_DB || path.join(DATA_DIR, "omuz.db");

export const sql = new DatabaseSync(DB_FILE);
sql.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL,
    login      TEXT NOT NULL UNIQUE COLLATE NOCASE,
    pass       TEXT NOT NULL,
    role       TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'admin')),
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS olympiads (
    id         INTEGER PRIMARY KEY,
    title      TEXT NOT NULL,
    subject    TEXT NOT NULL CHECK (subject IN ('chem', 'phys')),
    module     INTEGER,
    minutes    INTEGER NOT NULL,
    starts_at  INTEGER NOT NULL,
    ends_at    INTEGER NOT NULL,
    questions  TEXT NOT NULL,           -- нусхаи саволҳо (JSON), то тағйири мундариҷа олимпиадаро вайрон накунад
    created_by INTEGER NOT NULL REFERENCES users(id),
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS attempts (
    id           INTEGER PRIMARY KEY,
    olympiad_id  INTEGER NOT NULL REFERENCES olympiads(id) ON DELETE CASCADE,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    q_order      TEXT NOT NULL,         -- тартиби саволҳо барои ҳамин хонанда (JSON)
    started_at   INTEGER NOT NULL,
    deadline     INTEGER NOT NULL,
    submitted_at INTEGER,
    answers      TEXT,
    score        INTEGER,
    UNIQUE (olympiad_id, user_id)
  );
  -- ҳар ҷавоби тест (барои профил: чанд масъала дар як рӯз)
  CREATE TABLE IF NOT EXISTS activity (
    id      INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day     TEXT NOT NULL,              -- 'YYYY-MM-DD' бо вақти Душанбе (UTC+5)
    subject TEXT NOT NULL,
    part    INTEGER NOT NULL,
    ok      INTEGER NOT NULL,
    at      INTEGER NOT NULL
  );
  -- натиҷаи беҳтарин ва охирини тести ҳар қисм
  CREATE TABLE IF NOT EXISTS test_results (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    part    INTEGER NOT NULL,
    best    INTEGER NOT NULL,
    last    INTEGER NOT NULL,
    total   INTEGER NOT NULL,
    tries   INTEGER NOT NULL DEFAULT 1,
    at      INTEGER NOT NULL,
    PRIMARY KEY (user_id, subject, part)
  );
  CREATE INDEX IF NOT EXISTS activity_user_day ON activity(user_id, day);
  CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
  CREATE INDEX IF NOT EXISTS attempts_oly ON attempts(olympiad_id);
`);
// Муҳоҷират: баҳоҳои AI барои саволҳои кушода (сутунҳои нав дар базаи мавҷуда)
for (const col of ["grades TEXT", "pending INTEGER NOT NULL DEFAULT 0",
  // назорат (proctoring): шумораи қоидашиканиҳо, вақти розигӣ, қарори админ, худкор тамомшуда
  "violations INTEGER NOT NULL DEFAULT 0", "consent_at INTEGER", "verdict TEXT", "auto_ended INTEGER NOT NULL DEFAULT 0"]) {
  try { sql.exec(`ALTER TABLE attempts ADD COLUMN ${col}`); } catch { /* аллакай ҳаст */ }
}
for (const col of ["proctor INTEGER NOT NULL DEFAULT 1", "max_violations INTEGER NOT NULL DEFAULT 3"]) {
  try { sql.exec(`ALTER TABLE olympiads ADD COLUMN ${col}`); } catch { /* аллакай ҳаст */ }
}
// Журнали қоидашиканиҳо (ViolationLog): навъ, вақт ва скриншоти хурди JPEG (ихтиёрӣ). Видео нигоҳ дошта намешавад.
sql.exec(`CREATE TABLE IF NOT EXISTS violations (
  id          INTEGER PRIMARY KEY,
  attempt_id  INTEGER NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
  olympiad_id INTEGER NOT NULL REFERENCES olympiads(id) ON DELETE CASCADE,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,
  at          INTEGER NOT NULL,
  snapshot    BLOB
);
CREATE INDEX IF NOT EXISTS violations_att ON violations(attempt_id);`);
// Сессияҳои кӯҳна
sql.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
