# 5. База данных и её архитектура

[← К оглавлению](../../PROJECT_TECHNICAL_DOCUMENTATION_RU.md)

## 5.1 Общие сведения

| Параметр | Значение |
|---|---|
| СУБД | SQLite 3, встроенная в Node.js 24 (`node:sqlite`, класс `DatabaseSync`) |
| Файл | `mmt/data/omuz.db` (+ `omuz.db-wal`, `omuz.db-shm`); путь можно переопределить через `OMUZ_DB` (`server/db.js:10`) |
| ORM | Нет. SQL пишется вручную, используются prepared statements `sql.prepare(...).run/get/all` |
| Режим журнала | `WAL` (проверено: `PRAGMA journal_mode` → `wal`) |
| Внешние ключи | `PRAGMA foreign_keys = ON` (в SQLite по умолчанию выключены, включаются на каждое соединение) |
| Миграции | Нет инструмента. `CREATE TABLE IF NOT EXISTS` + `ALTER TABLE ADD COLUMN` в `try/catch` (`db.js:80-87`) |
| Транзакции | Явных транзакций (`BEGIN`/`COMMIT`) **нет**. Каждый оператор выполняется атомарно сам по себе |
| Фактические данные | users 2, sessions 7, olympiads 3, attempts 3, activity 20, test_results 1, violations 8 (на 2026-12-01) |

**Важно: в проекте два разных «хранилища».**
1. **Контент курса** (модули, части, слайды, вопросы, реакции, 3D-модели) хранится в JSON-файлах `content/` и при старте загружается в память (`loadAll()`, `server/content.js:130`). Это фактически read-only «база», её схема — валидатор в `content.js`.
2. **Пользовательские данные** хранятся в SQLite.

**Код и фактическая схема.** Схема из `db.js` сверена с `sqlite3 -readonly data/omuz.db .schema` и **полностью совпадает**. Столбцы, добавленные «миграцией», в фактической схеме идут в конце определения таблицы (`, proctor INTEGER ...`). Это признак `ALTER TABLE`.

## 5.2 ER-диаграмма

```mermaid
erDiagram
  users ||--o{ sessions : "имеет"
  users ||--o{ olympiads : "создаёт (created_by)"
  users ||--o{ attempts : "участвует"
  users ||--o{ activity : "отвечает"
  users ||--o{ test_results : "сдаёт тест"
  users ||--o{ violations : "нарушает"
  olympiads ||--o{ attempts : "содержит"
  olympiads ||--o{ violations : "фиксирует"
  attempts ||--o{ violations : "журнал"

  users {
    INTEGER id PK
    TEXT name
    TEXT login UK "COLLATE NOCASE"
    TEXT pass "scrypt$salt$key"
    TEXT role "student|teacher|admin"
    INTEGER created_at "ms epoch"
  }
  sessions {
    TEXT token_hash PK "sha256(token)"
    INTEGER user_id FK
    INTEGER expires_at
  }
  olympiads {
    INTEGER id PK
    TEXT title
    TEXT subject "chem|phys"
    INTEGER module "NULL = все"
    INTEGER minutes
    INTEGER starts_at
    INTEGER ends_at
    TEXT questions "JSON snapshot"
    INTEGER created_by FK
    INTEGER created_at
    INTEGER proctor "0/1"
    INTEGER max_violations
  }
  attempts {
    INTEGER id PK
    INTEGER olympiad_id FK
    INTEGER user_id FK
    TEXT q_order "JSON"
    INTEGER started_at
    INTEGER deadline
    INTEGER submitted_at "NULL = не сдано"
    TEXT answers "JSON"
    INTEGER score
    TEXT grades "JSON"
    INTEGER pending
    INTEGER violations
    INTEGER consent_at
    TEXT verdict "accepted|rejected|NULL"
    INTEGER auto_ended
  }
  activity {
    INTEGER id PK
    INTEGER user_id FK
    TEXT day "YYYY-MM-DD, UTC+5"
    TEXT subject
    INTEGER part
    INTEGER ok "0/1"
    INTEGER at
  }
  test_results {
    INTEGER user_id PK,FK
    TEXT subject PK
    INTEGER part PK
    INTEGER best
    INTEGER last
    INTEGER total
    INTEGER tries
    INTEGER at
  }
  violations {
    INTEGER id PK
    INTEGER attempt_id FK
    INTEGER olympiad_id FK
    INTEGER user_id FK
    TEXT type
    INTEGER at
    BLOB snapshot "JPEG ≤ 80 КБ"
  }
```

Все отношения — **One-to-Many**. One-to-One и Many-to-Many в явном виде нет. Однако `attempts` по сути является **ассоциативной таблицей Many-to-Many** между `users` и `olympiads` с атрибутами и ограничением `UNIQUE(olympiad_id, user_id)`: один ученик может сделать одну попытку на одну олимпиаду.

Все времена хранятся как `INTEGER`: миллисекунды Unix (`Date.now()`). Единственное исключение — `activity.day`, текстовая дата в часовом поясе Душанбе (UTC+5, `profile.js:6-7`).

## 5.3 Таблицы

### users — учётные записи
| Поле | Тип | NULL | Default | Ограничения | Назначение |
|---|---|---|---|---|---|
| id | INTEGER | нет | auto (rowid) | PK | Идентификатор |
| name | TEXT | нет | — | 2–60 символов (проверка в коде) | Отображаемое имя |
| login | TEXT | нет | — | UNIQUE, `COLLATE NOCASE`, regex `^[a-zA-Z0-9_.-]{3,32}$` в коде | Логин; регистр не учитывается (`Ali` = `ali`) |
| pass | TEXT | нет | — | формат `scrypt$<salt b64>$<key b64>` | Хеш пароля |
| role | TEXT | нет | `'student'` | CHECK IN ('student','teacher','admin') | Роль (RBAC) |
| created_at | INTEGER | нет | — | — | Время регистрации |

### sessions — серверные сессии
| Поле | Тип | NULL | Ограничения | Назначение |
|---|---|---|---|---|
| token_hash | TEXT | нет | PK | SHA-256 от случайного 32-байтного токена. Сам токен хранится только в cookie |
| user_id | INTEGER | нет | FK → users.id **ON DELETE CASCADE**, индекс `sessions_user` | Владелец |
| expires_at | INTEGER | нет | — | Через 30 дней после входа |

Зачем хранить хеш, а не токен: при утечке файла БД злоумышленник не сможет войти по украденным токенам.

### olympiads — олимпиады
| Поле | Тип | NULL | Default | Ограничения | Назначение |
|---|---|---|---|---|---|
| id | INTEGER | нет | auto | PK | — |
| title | TEXT | нет | — | 3–80 символов (код) | Название |
| subject | TEXT | нет | — | CHECK IN ('chem','phys') | Предмет |
| module | INTEGER | да | NULL | — | Модуль-источник вопросов; NULL = все модули или свои вопросы |
| minutes | INTEGER | нет | — | 3–180 (код) | Время на попытку |
| starts_at / ends_at | INTEGER | нет | — | окно ≤ 30 дней (код) | Окно проведения |
| questions | TEXT | нет | — | JSON | **Снимок** вопросов, вместе с правильными ответами и эталонами |
| created_by | INTEGER | нет | — | FK → users.id (**без CASCADE**) | Автор |
| created_at | INTEGER | нет | — | — | — |
| proctor | INTEGER | нет | 1 | — | Включён ли прокторинг |
| max_violations | INTEGER | нет | 3 | 1–10 (код) | Порог автозавершения |

⚠ Из-за `created_by` без `ON DELETE` удалить пользователя, у которого есть олимпиады, при включённых FK нельзя: будет ошибка ограничения. Сейчас удаления пользователей в коде нет, поэтому проблема пока теоретическая.

### attempts — попытки участия
| Поле | Тип | NULL | Default | Назначение |
|---|---|---|---|---|
| id | INTEGER | нет | auto | PK |
| olympiad_id | INTEGER | нет | — | FK → olympiads, CASCADE |
| user_id | INTEGER | нет | — | FK → users, CASCADE |
| q_order | TEXT | нет | — | JSON-перестановка индексов вопросов (у каждого ученика своя) |
| started_at | INTEGER | нет | — | Начало |
| deadline | INTEGER | нет | — | `min(start + minutes, ends_at)` |
| submitted_at | INTEGER | да | NULL | NULL = попытка активна |
| answers | TEXT | да | NULL | JSON-массив ответов (индекс 0–3 или текст ≤ 2000) |
| score | INTEGER | да | NULL | Сумма баллов. ⚠ Может быть дробной (шаг 0.5 от AI), SQLite сохранит REAL несмотря на объявленный тип |
| grades | TEXT | да | NULL | JSON с оценками открытых вопросов `{score,max,feedback,ai}` |
| pending | INTEGER | нет | 0 | Сколько открытых ответов ещё ждут AI-проверки |
| violations | INTEGER | нет | 0 | Счётчик нарушений (денормализация) |
| consent_at | INTEGER | да | NULL | Время согласия на камеру |
| verdict | TEXT | да | NULL | `accepted` / `rejected`; CHECK в БД нет, проверка только в коде |
| auto_ended | INTEGER | нет | 0 | Завершена автоматически по нарушениям |

Ограничение: `UNIQUE (olympiad_id, user_id)` (автоиндекс `sqlite_autoindex_attempts_1`) + индекс `attempts_oly(olympiad_id)`. Последний **избыточен**: автоиндекс начинается с того же столбца.

### activity — журнал каждого ответа в тестах частей
| Поле | Тип | Назначение |
|---|---|---|
| id | INTEGER PK | — |
| user_id | INTEGER FK CASCADE | — |
| day | TEXT | Локальная дата (UTC+5) для годовой карты и streak |
| subject | TEXT | chem/phys (CHECK нет, проверка в коде) |
| part | INTEGER | 1–48 |
| ok | INTEGER | 1 = верно |
| at | INTEGER | Время |

Индекс `activity_user_day(user_id, day)`. Защита от спама: не больше 3000 записей на пользователя в день (`profile.js:10, 21-22`).

### test_results — лучший и последний результат теста части
Составной PK `(user_id, subject, part)`. Повторная сдача обновляет строку через **UPSERT** (`profile.js:32-34`):
```sql
INSERT INTO test_results (...) VALUES (...)
ON CONFLICT(user_id, subject, part) DO UPDATE SET
  best = max(best, excluded.best), last = excluded.last,
  total = excluded.total, tries = tries + 1, at = excluded.at
```
Это предотвращает дублирование и сохраняет максимум атомарно, без SELECT перед UPDATE.

### violations — журнал нарушений прокторинга
| Поле | Тип | Назначение |
|---|---|---|
| id | INTEGER PK | — |
| attempt_id, olympiad_id, user_id | INTEGER FK CASCADE | Тройная привязка (денормализация для быстрых выборок) |
| type | TEXT | Одно из `VTYPES` (`olympiad.js:14`): fullscreen_exit, tab_switch, copy_paste, devtools, look_away, no_face, multi_face, camera_off |
| at | INTEGER | Время |
| snapshot | BLOB | JPEG-снимок с камеры, ≤ 80 000 байт, проверяется сигнатура `FF D8` |

Индекс `violations_att(attempt_id)`. Однако запрос `/:id/violations/:uid` фильтрует по `(olympiad_id, user_id)`, а под него индекса нет.

## 5.4 Целостность данных

| Механизм | Где |
|---|---|
| PK, UNIQUE, NOT NULL, CHECK | схема `db.js` |
| FK + CASCADE | удаление олимпиады удаляет её попытки и нарушения; удаление пользователя — его сессии, попытки, активность, результаты |
| Валидация в коде | каждый роутер вручную проверяет типы и диапазоны (`okSubj`, `okPart`, regex логина и т. д.) |
| Snapshot | вопросы олимпиады копируются при создании, поэтому правка контента не меняет уже созданную олимпиаду |
| Upsert | `test_results` |
| Предотвращение дублей | `UNIQUE(login)`; `UNIQUE(olympiad_id,user_id)`; перед INSERT дополнительно делается SELECT (`auth.js:106`) |

**Дыра TOCTOU при регистрации:** между `SELECT 1 FROM users WHERE login=?` и `INSERT` теоретически может вклиниться другой запрос. Но `DatabaseSync` синхронный, и весь обработчик выполняется без `await`, поэтому в одном процессе Node гонка невозможна. При нескольких процессах сработает `UNIQUE` и вернётся ошибка 500 вместо 409.

## 5.5 Транзакции и блокировки

- Явных транзакций нет. Наиболее чувствительное место — `grade-next` (`olympiad.js:196-218`): между чтением попытки и записью есть `await` к AI. Защита сделана так:
  1. блокировка в памяти `grading: Set` (одна проверка на попытку одновременно);
  2. повторное чтение `score, pending` после ответа AI (`olympiad.js:213`).
  Пункт 1 работает только в одном процессе.
- В `/violation` выполняются три оператора подряд (INSERT, UPDATE счётчика, возможно `finish` + UPDATE). Без транзакции сбой процесса между ними может оставить счётчик и журнал несогласованными. Риск низкий.
- WAL: читатели не блокируют писателя, но писатель в каждый момент один (ограничение SQLite).

## 5.6 Сложные запросы

**Место ученика в олимпиаде** (коррелированный подзапрос, `profile.js:58-62`):
```sql
(SELECT COUNT(*) + 1 FROM attempts b
  WHERE b.olympiad_id = a.olympiad_id AND b.submitted_at IS NOT NULL
    AND (b.score > a.score OR (b.score = a.score AND
         b.submitted_at - b.started_at < a.submitted_at - a.started_at))) AS place
```
Место считается как «сколько участников строго лучше + 1». Тай-брейк — время решения.

**Рейтинг** (`profile.js:85-98`): три агрегирующих запроса (тесты, олимпиады, все студенты). Объединение и сортировка выполняются в JS. Олимпиадные баллы умножаются на `OLY_WEIGHT = 5`.

**Безопасный поиск** (`auth.js:134-136`): `LIKE ?` с параметрами. Символы `%` и `_` в запросе не экранируются, поэтому работают как подстановочные знаки. Это не уязвимость, а лишь неточность поиска.

## 5.7 N+1 и оптимизация

| Проблема | Где | Последствие | Решение |
|---|---|---|---|
| **N+1** | `GET /api/olympiads` → `brief()` для каждой из ≤ 100 олимпиад делает 3 SELECT + `JSON.parse(questions)` | До 301 запроса и 100 разборов JSON на один запрос списка | Один запрос с `LEFT JOIN attempts`, подзапросом COUNT и JOIN users; хранить `count/total/open` в отдельных столбцах |
| Полный скан | `ratingRouter`: агрегаты по всем `test_results`, `activity`, `attempts` при каждом запросе | O(всех строк) на каждый просмотр рейтинга | Материализованная таблица или кеш на 30–60 с |
| Индекс не используется | `activity WHERE day >= ?` (недельный рейтинг): индекс начинается с `user_id` | Полный скан activity | Индекс `activity(day)` |
| Отсутствующий индекс | `violations(olympiad_id, user_id)` | Скан по attempt-индексу | Составной индекс |
| Избыточный индекс | `attempts_oly` | Лишняя стоимость записи | Удалить |
| Сессии | удаляются только при старте (`db.js:100`) | Таблица растёт при долгой работе процесса | Периодическая очистка (setInterval) или удаление при чтении |

## 5.8 Миграции

```js
for (const col of ["grades TEXT", "pending INTEGER NOT NULL DEFAULT 0", ...]) {
  try { sql.exec(`ALTER TABLE attempts ADD COLUMN ${col}`); } catch { /* аллакай ҳаст */ }
}
```
Плюс: просто и идемпотентно. Минусы: нет версии схемы, нельзя изменить или удалить столбец, ошибка проглатывается молча (любая ошибка, а не только «столбец уже есть»). Рекомендация: таблица `schema_version` или `PRAGMA user_version` с пронумерованными шагами.

## 5.9 Потенциальные проблемы структуры

1. JSON в TEXT (`questions`, `answers`, `grades`, `q_order`): невозможно делать SQL-запросы по ответам, и нужен парсинг при каждом обращении.
2. Тип `score INTEGER` при дробных значениях.
3. Нет CHECK для `verdict`, `violations.type`, `activity.subject`, `test_results.subject`.
4. `olympiads.created_by` без политики удаления.
5. Бэкапов нет: файл `omuz.db` и WAL лежат в `data/` и исключены из git (которого тоже нет).

## 5.10 Устаревшие схемы

`mmt/_python_old` (SQLAlchemy, `mmt.db`) и `_archive/chem.db` — прежние версии, в которых контент хранился в таблицах БД (`models/course.py`, `media.py`). Текущим кодом они **не используются**.
