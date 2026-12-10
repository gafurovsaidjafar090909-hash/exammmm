# 11. API и Endpoints

[← К оглавлению](../../PROJECT_TECHNICAL_DOCUMENTATION_RU.md)

## 11.1 Общие принципы

| Аспект | Реализация |
|---|---|
| Стиль | REST-подобный JSON API, плюс стриминг `text/plain` для чата |
| Базовый URL | `http://127.0.0.1:8011` (порт и хост задаются через `PORT` и `HOST`) |
| Версионирование | ❌ нет (`/api/...` без `/v1`) |
| Аутентификация | cookie `omuz_sid` (сессия на сервере) |
| CSRF | middleware `sameOrigin` на `/api/auth`, `/api/admin`, `/api/olympiads`, `/api/me` |
| Формат ошибок | `{"detail": "текст", "field"?: "имя поля", "index"?: n}`; тексты в основном на таджикском |
| Сериализация | `res.json()`; для БД — ручной маппинг (например, `publicUser` скрывает хеш пароля) |
| Валидация | вручную в каждом обработчике (схем вроде Zod/Joi нет) |
| Пагинация | ❌ нет; вместо неё жёсткие лимиты: олимпиады ≤ 100, пользователи ≤ 500, рейтинг — топ-100 |
| Фильтрация | `?subject=chem|phys`, `?place=class|home`, `?q=` (поиск), `?period=all|week` |
| Сортировка | фиксированная на сервере |
| Глобальные ошибки | 404 `{"detail":"Not Found"}`, 400 `Invalid JSON`, 500 `Internal Server Error` (`index.js:44-49`) |

Обозначения в таблицах: 🌐 публичный · 🔑 требуется вход · 👩‍🏫 teacher/admin · 🛡 admin · ⛔ проверка Origin + JSON (`sameOrigin`).

## 11.2 Контент курса — `server/api.js`

| Метод | URL | Доступ | Параметры | Ответ | Коды |
|---|---|---|---|---|---|
| GET | `/api/modules` | 🌐 | `subject` | `[{id, order, title_tj, title_ru, day_numbers[]}]` | 200, 404, 422 |
| GET | `/api/days` | 🌐 | `subject` | `[{number, module_order, type, title_*, lab_preset, slide_count, class_questions, home_questions, ready}]` | 200, 422 |
| GET | `/api/days/:n` | 🔑 | path `n` 1–48; `subject` | часть без вопросов + `slides[]` + `lab_keys[]` | 200, 401, 404, 422 |
| GET | `/api/days/:n/questions` | 🔑 | `subject`, `place` | вопросы **с `correct` и пояснениями** | 200, 401, 404, 422 |
| GET | `/api/stats` | 🌐 | `subject` | `{modules, days, ready_days, slides, questions, models3d, lab_reactions}` | 200 |
| GET | `/api/models3d/:key` | 🌐 | `key` | `{key, name_tj, name_ru, type, data}` | 200, 404 |
| GET | `/api/lab/:key` | 🌐 | `key` | `{key, day_number, title_*, reagents, equation, effects, description_*}` | 200, 404 |

Пример (фактический ответ):
```http
GET /api/stats?subject=phys
200 {"modules":5,"days":48,"ready_days":48,"slides":269,"questions":967,"models3d":3,"lab_reactions":0}
```
Пример вопроса типа open:
```json
{"id":61,"order":12,"kind":"open","place":"class",
 "text_tj":"2H₂ + O₂ → 2H₂O + 572 кДж. Ҳангоми сӯхтани 11,2 л H₂ (ш.м.) чанд кДж ҷудо мешавад?",
 "options_tj":null,"options_ru":null,
 "correct":{"value":143,"tolerance":0.5,"unit":"кДж"},
 "explanation_tj":"…","explanation_ru":"…"}
```

## 11.3 Аутентификация — `server/auth.js`

| Метод | URL | Доступ | Тело | Ответ | Коды |
|---|---|---|---|---|---|
| GET | `/api/auth/me` | 🌐 | — | `{user: {id,name,login,role} | null}` | 200 |
| POST | `/api/auth/register` | 🌐 ⛔ | `{name, login, password}` | `{user}` + Set-Cookie | 201, 409, 415, 403, 422, 429 |
| POST | `/api/auth/login` | 🌐 ⛔ | `{login, password}` | `{user}` + Set-Cookie | 200, 401, 429 |
| POST | `/api/auth/logout` | 🌐 ⛔ | — | `{ok:true}` | 200 |
| GET | `/api/admin/users` | 🛡 | `?q=` | `[{id,name,login,role,created_at}]` ≤ 500 | 200, 401, 403 |
| POST | `/api/admin/users/:id/role` | 🛡 ⛔ | `{role}` | `{id,name,login,role}` | 200, 404, 422 |

Пример ошибки валидации:
```http
POST /api/auth/register  {"name":"A","login":"ab","password":"1"}
422 {"detail":"Ном бояд 2–60 ҳарф бошад","field":"name"}
```

## 11.4 Профиль и рейтинг — `server/profile.js`

| Метод | URL | Доступ | Тело / параметры | Ответ | Коды |
|---|---|---|---|---|---|
| POST | `/api/me/answer` | 🔑 ⛔ | `{subject, part:1..48, ok:boolean}` | `{ok:true[, capped:true]}` | 200, 401, 422 |
| POST | `/api/me/test` | 🔑 ⛔ | `{subject, part, score, total:1..100}` | `{ok:true}` | 200, 401, 422 |
| GET | `/api/me/profile` | 🔑 | — | `{user, today, streak, total, correct, active_days, best_day, days[371], subjects, olympiads[≤20]}` | 200, 401 |
| GET | `/api/rating` | 🔑 | `period=all|week`, `subject=all|chem|phys` | `{period, subject, weight:5, count, top[≤100], me, role}` | 200, 401 |

⚠ `/api/me/test` и `/api/me/answer` принимают результат от клиента, не проверяя его по ответам.

## 11.5 Олимпиады — `server/olympiad.js` (весь роутер 🔑 ⛔)

| Метод | URL | Доступ | Тело | Ответ | Коды |
|---|---|---|---|---|---|
| GET | `/api/olympiads` | 🔑 | — | `[brief]` (≤ 100, сначала идущие) | 200 |
| POST | `/api/olympiads` | 👩‍🏫 | `{title, subject, module?, count?, minutes, starts_at?, ends_at?, proctor?, max_violations?, custom?[]}` | `brief` | 201, 403, 422 |
| GET | `/api/olympiads/:id` | 🔑 | — | `brief` | 200, 404 |
| POST | `/api/olympiads/:id/start` | 🔑 | `{consent:true}` | `{deadline, now, questions[], saved, proctor, violations, max_violations}` | 200, 404, 409, 422 |
| POST | `/api/olympiads/:id/save` | 🔑 | `{answers[]}` | `{ok:true}` | 200, 409 |
| POST | `/api/olympiads/:id/submit` | 🔑 | `{answers[]}` | `{score, pending, total}` | 200, 409 |
| POST | `/api/olympiads/:id/grade-next` | 🔑 | — | `{n, score, max, feedback, ai, pending, done, total_score, total_max}` или `{done:true,…}` | 200, 409 (`busy`) |
| POST | `/api/olympiads/:id/violation` | 🔑 | `{type, snapshot?: dataURL jpeg, answers?}` | `{ended, violations, max[, skipped]}` | 200, 422 |
| GET | `/api/olympiads/:id/proctor` | 👩‍🏫 | — | `{total, max_violations, rows[]}` | 200, 403 |
| GET | `/api/olympiads/:id/violations/:uid` | 👩‍🏫 | — | `[{id, type, at, snap}]` | 200 |
| GET | `/api/olympiads/:id/snap/:vid` | 👩‍🏫 | — | `image/jpeg` | 200, 404 |
| POST | `/api/olympiads/:id/verdict` | 👩‍🏫 | `{user_id, verdict: "accepted"|"rejected"|null}` | `{ok:true}` | 200, 404, 422 |
| GET | `/api/olympiads/:id/results` | 🔑 | — | `{olympiad, total, count, board|null, review|null, open[], my|null}` | 200, 403 |
| DELETE | `/api/olympiads/:id` | 👩‍🏫 (автор или admin) | — | `{ok:true}` | 200, 403, 404 |

Структура `brief`:
```json
{"id":3,"title":"…","subject":"chem","module":null,"minutes":15,"starts_at":1764…,"ends_at":1764…,
 "count":10,"total":12,"open":2,"status":"live","participants":4,"author":"…",
 "proctor":true,"max_violations":3,
 "mine":{"started_at":…,"deadline":…,"submitted":false,"score":null,"pending":0,"violations":1,"auto_ended":false,"verdict":null}}
```

Пример создания со своими вопросами:
```http
POST /api/olympiads
Content-Type: application/json
{"title":"Олимпиадаи физика","subject":"phys","minutes":20,
 "custom":[{"kind":"single","text":"…","options":["a","b","c","d"],"correct":2},
           {"kind":"open","text":"…","reference":"20 м/с","points":3}]}
→ 201 {brief}
```

## 11.6 AI — `server/ai.js` (🌐, без `sameOrigin`)

| Метод | URL | Тело / параметры | Ответ | Коды |
|---|---|---|---|---|
| GET | `/api/ai/status` | — | `{enabled, provider, voice, avatar, mouth}` | 200 |
| POST | `/api/ai/chat` | `{messages:[{role,content}], subject:"chem"|"phys"|"both", lang:"tj"|"ru", context?:≤300}` | поток `text/plain; charset=utf-8` | 200, 400, 422, 429 |
| POST | `/api/ai/voice?lang=tj|ru` | сырое аудио (`audio/*`), ≤ 8 МБ | `{text}` | 200, 400, 429, 502, 503 |

## 11.7 HTML-страницы — `server/pages.js`

| URL | Доступ | Шаблон |
|---|---|---|
| `/` | 🌐 | home.html |
| `/ai` | 🌐 | ai.html |
| `/login`, `/register` | 🌐 (вошедшего редиректит на `next`) | login.html |
| `/olympiad`, `/olympiad/:id` | 🔑 (иначе 302 на /login) | olympiad.html |
| `/rating`, `/profile` | 🔑 | rating.html, profile.html |
| `/admin` | 🔑, не admin → 302 / | admin.html |
| `/course`, `/physics/course` | 🔑 | course.html |
| `/day/:n`, `/physics/day/:n` | 🔑, n ∈ 1..48, иначе 404 JSON | day.html |
| `/day/:n/lecture`, `/physics/day/:n/lecture` | 🔑 | lecture.html |
| `/day/:n/test`, `/physics/day/:n/test` | 🔑 | quiz.html |
| `/lab` | 🌐 | static/lab/index.html |
| `/physics/lab` | 🌐 | static/physlab/index.html (фолбэк physlab.html) |
| `/physics` | 🌐 | 307 → `/?subject=phys` |
| `/static/*` | 🌐 | файлы |

**Итого: 34 API-маршрута и 20 HTML-маршрутов.**

## 11.8 Маршрутизация и обработка исключений

- Порядок монтирования важен: специфичные префиксы (`/api/auth`, `/api/admin`, …) идут перед общим `/api`, затем страницы, затем 404.
- Express 5 автоматически передаёт отклонённые промисы из async-обработчиков (например, `grade-next`) в error handler.
- Неизвестный путь `/api/...` получает JSON 404. Несуществующая HTML-страница тоже получает **JSON** 404, а не HTML-страницу ошибки. Это мелкий UX-недочёт.
