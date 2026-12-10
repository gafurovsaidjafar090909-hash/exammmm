# 17–18. Тестирование и анализ качества кода

[← К оглавлению](../../PROJECT_TECHNICAL_DOCUMENTATION_RU.md)

## 17. Тестирование

### 17.1 Текущее состояние

| Вид | Статус |
|---|---|
| Unit-тесты | ❌ нет (нет `test/`, `*.test.js`, тестового фреймворка и скрипта `npm test`) |
| Интеграционные / API-тесты | ❌ |
| E2E (Playwright/Cypress) | ❌ |
| Fixtures / mocking | ❌ |
| Покрытие | **не измерялось** (тестов нет) |
| Валидация данных | ✅ `npm run check` и fail-fast при старте: проверка всех 1934 вопросов и 550 слайдов |
| Проверка DSL-контента | ✅ `tools/build_content.js`: смешение алфавитов, количество вариантов, единственный `*` |

**Как запускать существующие проверки:**
```bash
cd mmt && npm run check
# ✔ [chem] 5 модул, 48 қисм, мундариҷа: қисмҳои [1, …, 48]
# ✔ [phys] …
# ✔ 3 модели 3D, 15 реаксия.
```

### 17.2 Критичные функции без тестов

1. Подсчёт баллов олимпиады: `finish`, `cleanAnswers`, `closeExpired`, GRACE.
2. `grade-next`: идемпотентность, параллельные вызовы, фолбэк.
3. Аутентификация: хеширование, сессии, истечение, `sameOrigin`, rate limit.
4. Права: `needRole`, удаление и вердикт олимпиад.
5. Рейтинг и streak (часовой пояс, границы дней).
6. `parseGrade`, `mixedLang` (чистые функции, тестируются легко).
7. `cleanMessages` (AI).
8. `safeNext` (open redirect).
9. Клиентская проверка ответов в `quiz.js` (tolerance, matching).

### 17.3 Рекомендуемый набор (встроенный `node:test`, без новых зависимостей)

```js
// mmt/test/auth.test.js  (пример)
import { test } from "node:test";
import assert from "node:assert/strict";
process.env.OMUZ_DB = ":memory:";             // db.js уже поддерживает переопределение пути
const { safeNext } = await import("../server/pages.js");

test("safeNext отклоняет внешние адреса", () => {
  assert.equal(safeNext("//evil.com"), "/");
  assert.equal(safeNext("https://evil.com"), "/");
  assert.equal(safeNext("/day/3?x=1"), "/day/3?x=1");
});
```
Для API-тестов: вынести создание `app` из `index.js` в `server/app.js` (без `listen`), затем поднимать сервер на случайном порту в тесте и обращаться к нему через `fetch`. AI мокать через переменные окружения (без ключа `provider()` вернёт `null`, и сработает `fallbackGrade`).

Скрипт: `"test": "node --test"`. Запуск: `npm test`.

---

## 18. Анализ качества кода

### 18.1 Оценка по принципам

| Принцип | Оценка | Комментарий |
|---|---|---|
| SRP (SOLID) | 🟡 | Модули разделены по функциональным областям, но роутеры одновременно валидируют, ходят в SQL и считают бизнес-логику |
| Open/Closed | 🟡 | Новый предмет добавляется одной строкой в `SUBJECT_DIRS` (хорошо), но `["chem","phys"]` захардкожено ещё в 6+ местах |
| DIP | 🟡 | `getDb` передаётся извне; `sql` импортируется напрямую |
| DRY | 🟡 | Дублируются: `clean()` (auth/olympiad), `needLogin` (api/pages) и `needUser`, rate-limit (auth/ai), форматирование AI-ответа (`aichat.js`/`aipage.js`), запись голоса (там же), `lang()` в 4 файлах, план вопросов (`content.js` и `build_content.js`) |
| KISS | ✅ | Минимум абстракций и зависимостей |
| YAGNI | ✅/🟡 | В основном только нужное; есть мёртвый код |
| Читаемость | 🟡 | Хорошие комментарии, но очень длинные строки (150–250 символов) и плотные однострочники |
| Типизация | ❌ | Нет TS и JSDoc-типов (кроме нескольких `/** */`) |
| Обработка исключений | ✅/🟡 | Аккуратно в AI и контенте; молчаливые `catch {}` в миграциях и при работе с localStorage (оправданно) |
| Циклические импорты | ✅ нет | Граф: index → {content, api, ai, pages, auth, olympiad, profile}; olympiad → {db, auth, ai}; db → content |
| Неиспользуемые зависимости | ✅ нет | 4 прямые, все используются |
| Separation of Concerns | 🟡 | Контент отделён от пользовательских данных (хорошо); бизнес-правила частично на клиенте (`quiz.js` считает баллы) |

### 18.2 Обнаруженные проблемы

| # | Проблема | Файл:строка | Причина | Последствия | Критичность | Решение |
|---|---|---|---|---|---|---|
| Q1 | Сервер доверяет баллам от клиента | `server/profile.js:28-36` | Проверка была только на клиенте | Подделка рейтинга | Critical | Серверная проверка (пример ниже) |
| Q2 | AI-роутер без auth и `sameOrigin` | `server/index.js:40` | Хотели дать доступ гостям | Расход ключа | High | См. ниже |
| Q3 | N+1 в списке олимпиад | `server/olympiad.js:24-34, 83-87` | `brief()` для каждой строки | Медленный список | Medium | JOIN |
| Q4 | `scryptSync` блокирует цикл | `server/auth.js:17, 24` | Синхронный API проще | Задержки у всех пользователей | Medium | `crypto.scrypt` + `await` |
| Q5 | Три версии Three.js | `home.html:99` (r149), `labs/phys/src/01_head.html:272` (r128), `labs/chem/src/01_head.html:15` (r160) | Разработка в разное время | Лишний трафик, разное поведение API | Medium | Перевести всё на r160 ESM в `vendor/` |
| Q6 | Мёртвый код | `app/templates/physlab.html`, `app/static/js/physlab.js` (586 строк), `exammm/app/models/metal.py` (0 байт), `_python_old/`, `_archive/` | Остатки миграции | Путаница | Low | Удалить или переместить в архив вне проекта |
| Q7 | Устаревшая документация | `mmt/README.md` (нет auth/olympiad/profile/db), `content/README.md` (`python seed.py`) | Не обновлялась | Неверные инструкции | Low | Обновить |
| Q8 | Нет системы миграций | `server/db.js:80-87` | Простота | Ошибки схемы проглатываются | Medium | `PRAGMA user_version` |
| Q9 | Утечка памяти в `Map` | `server/ai.js:43`, `server/olympiad.js:221` | Нет очистки | Рост памяти при долгой работе | Low | Периодическая очистка |
| Q10 | Права на вердикт | `server/olympiad.js:266-273` | Нет проверки автора | Teacher меняет чужие олимпиады | Medium | Проверка `created_by` |
| Q11 | Дробный `score` в INTEGER | `server/db.js:50`, `olympiad.js:214` | AI даёт шаг 0.5 | Путаница типов | Low | `REAL` (через новую таблицу или миграцию) |
| Q12 | Константы `["chem","phys"]` и `48` повторяются | `api.js:4`, `olympiad.js:98`, `profile.js:8-9`, `pages.js:41`, `ai.js:192`, `db.js:32` | Нет общего модуля | Сложно добавить предмет | Low | `server/config.js` с `SUBJECTS`, `PARTS` |
| Q13 | Дублирование кода AI-чата | `aichat.js` и `aipage.js` (`fmt`/`renderAnswer`, запись голоса, `lang`) | Два UI написаны отдельно | Исправлять баги нужно дважды | Low | Общий `ai-core.js` |
| Q14 | `GET` с побочными эффектами | `closeExpired()` в GET (`olympiad.js:84, 151, 251, 278`) | Нет планировщика | Неочевидно, нарушение семантики HTTP | Low | Периодическая задача |
| Q15 | Модель Claude задана жёстко | `server/ai.js:15` | — | Чтобы сменить модель, нужно менять код | Low | `process.env.CLAUDE_MODEL || …` |
| Q16 | HTML 404 возвращает JSON | `server/index.js:44` | Общий обработчик | Пользователь видит JSON | Low | Отдавать HTML-страницу для не-`/api` путей |

### 18.3 Примеры улучшенного кода

**Q1 — серверная проверка теста:**
```js
// profile.js — вместо POST /api/me/test {score,total}
// (потребуется передать getDb: app.use("/api/me", sameOrigin, profileRouter(() => db)))
r.post("/test", (req, res) => {
  const { subject, part, answers } = req.body || {};
  const day = getDb().subjects[subject]?.dayByN.get(part);
  if (!day || !Array.isArray(answers)) return res.status(422).json({ detail: "Маълумот нодуруст" });
  const qs = day.questions;
  const ok = (q, a) => q.kind === "single" ? a === q.correct
    : q.kind === "matching" ? Array.isArray(a) && q.correct.every((r, i) => a[i] === r)
    : Number.isFinite(+a) && Math.abs(+a - q.correct.value) <= (q.correct.tolerance ?? 0) + 1e-9;
  const score = qs.reduce((s, q, i) => s + (ok(q, answers[i]) ? 1 : 0), 0);
  // ... UPSERT test_results с вычисленным score, total = qs.length
  res.json({ ok: true, score, total: qs.length });
});
```

**Q2 — защита AI:**
```js
// index.js
app.use("/api/ai", sameOrigin, aiRouter());
// ai.js: в /chat и /voice
if (!req.user) return res.status(401).json({ detail: "Аввал ворид шавед" });
if (!rateOk(`u:${req.user.id}`)) return res.status(429).json({ detail: "Too many requests" });
```

**Q3 — список олимпиад одним запросом:**
```sql
SELECT o.*, u.name AS author,
       (SELECT COUNT(*) FROM attempts x WHERE x.olympiad_id = o.id AND x.submitted_at IS NOT NULL) AS participants,
       a.started_at, a.deadline, a.submitted_at, a.score, a.pending, a.violations, a.auto_ended, a.verdict
FROM olympiads o
JOIN users u ON u.id = o.created_by
LEFT JOIN attempts a ON a.olympiad_id = o.id AND a.user_id = ?
ORDER BY (o.ends_at < ?), o.starts_at DESC LIMIT 100;
```

**Q4 — асинхронный scrypt:**
```js
import { promisify } from "node:util";
const scrypt = promisify(crypto.scrypt);
async function checkPassword(pw, stored) {
  const [alg, s, k] = String(stored).split("$");
  if (alg !== "scrypt" || !s || !k) return false;
  const key = Buffer.from(k, "base64");
  const got = await scrypt(pw, Buffer.from(s, "base64"), key.length, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(key, got);
}
```

### 18.4 Технический долг — сводка
Высокий: Q1, Q2. Средний: Q3, Q4, Q5, Q8, Q10. Низкий: остальные. Плюс отсутствие тестов, git и CI (см. [§16–17](15_integrations_devops.md)).
