"""Базаи маълумот (SQLite): корбарон, сессияҳо, олимпиадаҳо, кӯшишҳо.

Файл: mmt/data/omuz.db — ҳамон файле, ки сервери Node истифода мебарад (сохтор як хел аст).
Як пайваст барои ҳама, бо қулф — дархостҳои FastAPI дар потокҳои гуногун иҷро мешаванд.
"""
import os
import sqlite3
import threading
from typing import Any

from .config import DATA_DIR, now_ms

DATA_DIR.mkdir(parents=True, exist_ok=True)
DB_FILE = os.environ.get("OMUZ_DB") or str(DATA_DIR / "omuz.db")

_conn = sqlite3.connect(DB_FILE, check_same_thread=False, isolation_level=None)
_conn.row_factory = sqlite3.Row
_lock = threading.RLock()

_conn.executescript("""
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
    questions  TEXT NOT NULL,
    created_by INTEGER NOT NULL REFERENCES users(id),
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS attempts (
    id           INTEGER PRIMARY KEY,
    olympiad_id  INTEGER NOT NULL REFERENCES olympiads(id) ON DELETE CASCADE,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    q_order      TEXT NOT NULL,
    started_at   INTEGER NOT NULL,
    deadline     INTEGER NOT NULL,
    submitted_at INTEGER,
    answers      TEXT,
    score        INTEGER,
    UNIQUE (olympiad_id, user_id)
  );
  CREATE TABLE IF NOT EXISTS activity (
    id      INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day     TEXT NOT NULL,
    subject TEXT NOT NULL,
    part    INTEGER NOT NULL,
    ok      INTEGER NOT NULL,
    at      INTEGER NOT NULL
  );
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
""")

# Муҳоҷират: сутунҳои нав дар базаи мавҷуда
for table, cols in (
    ("attempts", ["grades TEXT", "pending INTEGER NOT NULL DEFAULT 0", "violations INTEGER NOT NULL DEFAULT 0",
                  "consent_at INTEGER", "verdict TEXT", "auto_ended INTEGER NOT NULL DEFAULT 0"]),
    ("olympiads", ["proctor INTEGER NOT NULL DEFAULT 1", "max_violations INTEGER NOT NULL DEFAULT 3"]),
):
    for col in cols:
        try:
            _conn.execute(f"ALTER TABLE {table} ADD COLUMN {col}")
        except sqlite3.OperationalError:
            pass  # аллакай ҳаст

_conn.executescript("""
CREATE TABLE IF NOT EXISTS violations (
  id          INTEGER PRIMARY KEY,
  attempt_id  INTEGER NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
  olympiad_id INTEGER NOT NULL REFERENCES olympiads(id) ON DELETE CASCADE,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,
  at          INTEGER NOT NULL,
  snapshot    BLOB
);
CREATE INDEX IF NOT EXISTS violations_att ON violations(attempt_id);
""")
_conn.execute("DELETE FROM sessions WHERE expires_at < ?", (now_ms(),))


def one(sql: str, *args: Any) -> dict | None:
    with _lock:
        row = _conn.execute(sql, args).fetchone()
    return dict(row) if row else None


def all_(sql: str, *args: Any) -> list[dict]:
    with _lock:
        return [dict(r) for r in _conn.execute(sql, args).fetchall()]


def run(sql: str, *args: Any) -> sqlite3.Cursor:
    """INSERT/UPDATE/DELETE. Бозгашт: курсор (lastrowid, rowcount)."""
    with _lock:
        return _conn.execute(sql, args)
