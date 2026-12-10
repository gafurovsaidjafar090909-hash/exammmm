# 7–9. Библиотеки, кеширование, фоновые задачи

[← К оглавлению](../../PROJECT_TECHNICAL_DOCUMENTATION_RU.md)

## 7. Библиотеки, зависимости и инструменты

### 7.1 Изученные файлы зависимостей и конфигурации

| Файл | Есть? | Содержимое |
|---|---|---|
| `mmt/package.json` | ✅ | 4 зависимости, 8 скриптов, `"type": "module"`, `engines.node >= 20.12` |
| `mmt/package-lock.json` | ✅ | lockfile v3; в `node_modules` 78 пакетов |
| `mmt/.env.example`, `mmt/.env` | ✅ | `GROQ_API_KEY`, `GROQ_MODEL`, `ANTHROPIC_API_KEY`, `AI_PROVIDER` (значения не выводятся) |
| `mmt/.gitignore` | ✅ | `.env`, `node_modules/`, `data/` |
| `mmt/_python_old/requirements.txt` | ✅ | fastapi, uvicorn, sqlalchemy, pydantic, jinja2, anthropic, groq — **не используется** |
| `_archive/requirements.txt` | ✅ | архив |
| `exammm/.venv`, `mmt/.venv` | ✅ | Python-окружения от старой версии (`anthropic 2.14.0` и др.), текущим кодом не используются |
| Dockerfile, docker-compose, nginx.conf, CI | ❌ | отсутствуют |
| tsconfig, eslint, prettier | ❌ | отсутствуют |

### 7.2 Прямые зависимости (все реально используются)

| Пакет | Версия | Импорт | Используется для |
|---|---|---|---|
| `express` | 5.3.0 | `index.js`, все роутеры | HTTP-сервер |
| `nunjucks` | 3.2.4 | `pages.js:5` | Шаблоны |
| `groq-sdk` | 1.6.0 | `ai.js:13` (`Groq`, `toFile`) | Чат, оценка ответов, Whisper |
| `@anthropic-ai/sdk` | 1.14.0 | `ai.js:8` | Запасной провайдер Claude |

**Пример (Express + JSON + статика), `server/index.js:32-42`:**
```js
app.use(express.json({ limit: "1mb" }));           // тестҳои худи муаллим то 50 савол
app.use("/static", express.static(STATIC_DIR));
app.use(sessionMiddleware);
app.use("/api/auth", sameOrigin, authRouter());
...
app.use("/api/ai", aiRouter());
app.use("/api", apiRouter(() => db));
app.use(pagesRouter());
```
Порядок важен. `express.static` стоит **до** `sessionMiddleware`, поэтому статические файлы отдаются без SQL-запроса к сессиям. Это хорошая оптимизация.

**Пример (Groq stream), `server/ai.js:128-139`:**
```js
const stream = await groq.chat.completions.create({
  model, messages: [{ role: "system", content: ... }, ...msgs],
  max_completion_tokens: 4000, temperature: 0.4, stream: true,
  ...(model.includes("gpt-oss") ? { reasoning_effort: "low", reasoning_format: "hidden" } : {}),
});
for await (const chunk of stream) { const t = chunk.choices?.[0]?.delta?.content; if (t) yield t; }
```

### 7.3 Транзитивные зависимости (основные)

| Пакет | Чей | Зачем |
|---|---|---|
| body-parser, raw-body, iconv-lite, type-is, content-type | express | Разбор `express.json` / `express.raw` |
| router, path-to-regexp | express 5 | Маршрутизация (`/:id`, `/days/:n`) |
| serve-static, send, etag, fresh, range-parser, mime-types | express | Статика, ETag, условные запросы 304 |
| qs | express | Разбор query-строк |
| finalhandler, http-errors, statuses, debug | express | Обработка ошибок, отладка |
| a-sync-waterfall, asap, commander | nunjucks | Асинхронный рендер, CLI nunjucks (не используется) |
| json-schema-to-ts, ts-algebra | @anthropic-ai/sdk | Типизация tool-схем (в рантайме не нужна) |
| standardwebhooks, @stablelib/*, fast-sha256 | @anthropic-ai/sdk | Проверка вебхуков (в проекте не используется) |
| @opentelemetry/* | SDK | Трассировка (не настроена) |
| @babel/* (runtime) | SDK | — |

**Установлены, но не задействованы проектом:** CLI `commander` (nunjucks) и модули вебхуков и OpenTelemetry из SDK. Это нормальные транзитивные зависимости. **Лишних прямых зависимостей нет.**

### 7.4 Браузерные библиотеки (не через npm)

| Библиотека | Источник | Где |
|---|---|---|
| Three.js r128 + OrbitControls | `app/static/vendor/` (+ CDN-фолбэк) | физ. лаборатория |
| Three.js r149 | jsDelivr CDN | главная (`home.html:99`), фолбэк `physlab.html` |
| Three.js r160 + addons, three-mesh-bvh 0.7.3, three-gpu-pathtracer 0.0.20 | jsDelivr (importmap) | хим. лаборатория |
| MediaPipe tasks-vision 0.10.14 + face_landmarker.task | `vendor/mediapipe` (13 МБ) + CDN/Google Storage | прокторинг |
| Google Fonts | fonts.googleapis.com | все страницы |

Скрипты с CDN подключаются **без SRI** (`integrity`). Это риск цепочки поставок.

### 7.5 Технологии из списка ТЗ, которых в проекте НЕТ

FastAPI, Django, Flask, SQLAlchemy, Alembic, Pydantic, Uvicorn, Gunicorn (FastAPI, SQLAlchemy, Pydantic, Uvicorn были только в `_python_old`), Redis, Celery, RabbitMQ, Kafka, Docker, Nginx, WebSocket, APScheduler, OpenAI SDK (модель `openai/gpt-oss-120b` вызывается через Groq SDK), LangChain, LangGraph, RAG, Embeddings, векторная БД, AI Agents, Tool Calling, MCP, React, Next.js, TypeScript, Axios, TanStack Query, Redux, Zustand, Tailwind CSS.

### 7.6 Собственные инструменты

| Скрипт | Команда | Что делает |
|---|---|---|
| `server/check.js` | `npm run check` | Валидирует весь контент, печатает статистику |
| `tools/build_content.js` | `npm run build:content -- chem 5` или `node tools/build_content.js phys all` | Компилирует DSL в JSON, проверяет смешение алфавитов и план вопросов |
| `tools/build_labs.js` | `npm run build:labs` / `build:chem` / `build:phys` | Склеивает части лаборатории в один HTML, встраивает `mural.jpg` как data URI |
| `tools/make_admin.js` | `npm run make-admin -- <login>` | `UPDATE users SET role='admin'` |

---

## 8. Redis, кеширование и управление состоянием

**Redis в проекте не используется.** Ниже описано, что выполняет его типичные роли и что произойдёт при росте нагрузки.

| Типичная роль Redis | Как решено сейчас | Где | Последствия |
|---|---|---|---|
| Кеш данных | Весь контент курса загружается в память процесса при старте | `content.js` → `db` | Очень быстро. Изменения контента требуют рестарта |
| Сессии | Таблица `sessions` в SQLite | `auth.js` | Сессии переживают рестарт. Каждый запрос делает 1 SELECT |
| Rate limiting | `Map` в памяти: `tries` (вход/регистрация, 10 за 15 мин), `hits` (AI, 20 в минуту на IP) | `auth.js:83-90`, `ai.js:43, 75-81` | Сбрасывается при рестарте. Не работает при нескольких процессах. `hits` не очищается и растёт по числу уникальных IP |
| Распределённая блокировка | `grading: Set` | `olympiad.js:77` | Только в одном процессе |
| Дедупликация событий | `lastV: Map` (нарушения, 3 с) | `olympiad.js:221` | Никогда не очищается |
| Брокер сообщений | — | — | — |
| HTTP-кеш статики | ETag от `serve-static` + `?v=mtime` в URL (`asset()`) | `pages.js:14-18` | Нет `Cache-Control: immutable`, браузер перепроверяет файлы |
| Клиентское состояние | localStorage / sessionStorage | `common.js` и др. | См. [§14](13_performance_frontend.md) |

**Инвалидация кеша контента:** только рестартом процесса (`npm run dev` перезапускается при изменении `.js`, но не `.json`).

**Если внедрять Redis**, разумно перенести в него: rate-limit (`INCR` + `EXPIRE`), блокировки `grading` (`SET key NX PX`), кеш рейтинга (TTL 60 с) и, при необходимости, сессии. Без Redis горизонтальное масштабирование невозможно (см. [§19](19_scaling_improvements.md)).

---

## 9. Celery и фоновые задачи

**Celery, воркеров, брокера и планировщика нет.** «Фоновую» работу выполняют три механизма.

| Механизм | Где | Когда срабатывает | Что делает |
|---|---|---|---|
| Очистка сессий | `db.js:100` | при импорте `db.js`, то есть при старте | `DELETE FROM sessions WHERE expires_at < now` |
| Ленивое закрытие попыток | `closeExpired()` (`olympiad.js:63-68`) | при `GET /api/olympiads`, `/:id`, `/:id/proctor`, `/:id/results` | Сдаёт просроченные попытки с сохранёнными ответами |
| Клиентский «воркер» AI-проверки | `olympiad.js` (браузер, ≤ 60 итераций) → `POST /:id/grade-next` | после сдачи, на странице результатов | По одному открытому ответу за запрос |

### Жизненный цикл «псевдо-фоновой» задачи AI-проверки

```mermaid
stateDiagram-v2
  [*] --> Submitted: POST /submit<br/>pending = число непустых open
  Submitted --> Grading: браузер вызывает /grade-next
  Grading --> Busy: grading.has(attempt) → 409 busy
  Busy --> Grading: клиент ждёт 1.5 с и повторяет
  Grading --> AICall: gradeOpen()
  AICall --> Fallback: AI недоступен / ошибка → null
  AICall --> Saved: JSON {score, feedback}
  Fallback --> Saved: fallbackGrade (сравнение строк)
  Saved --> Grading: pending > 0
  Saved --> Done: pending == 0
  Submitted --> Stuck: ученик закрыл страницу
  Stuck --> Grading: ученик вернулся к результатам
  Done --> [*]
```

**Свойства:**
- **Идемпотентность:** ответ выбирается как «первый open, у которого есть ответ, но нет оценки» (`olympiad.js:206`), поэтому повторный вызов не оценит один ответ дважды.
- **Retry:** нет на сервере. На клиенте повторяется только при 409. При ошибке AI срабатывает фолбэк.
- **Мониторинг:** только `console.error("gradeOpen:", ...)`.
- **Слабое место:** оценка зависит от браузера ученика. Учитель может видеть ⏳ в таблице, пока ученик не вернётся.

**Рекомендация:** серверная очередь, например простой `setInterval` в процессе, который проверяет `attempts WHERE pending > 0`, или полноценная очередь (BullMQ + Redis) при масштабировании.
