# Техническая документация проекта IlmuAmal.tj (курс ММТ: химия и физика)

> Документ подготовлен на основе чтения исходного кода (`mmt/server`, `mmt/app`, `mmt/labs`, `mmt/tools`, `mmt/content`), фактической схемы SQLite (`mmt/data/omuz.db`, открыта только на чтение) и проверки запущенного сервера (только GET-запросы).
> Дата анализа: 2026-12-01. Исходный код, настройки и база данных **не изменялись**. Секреты (`mmt/.env`) не выводятся.

## Оглавление

| № | Раздел | Где |
|---|---|---|
| 1 | [Общая информация о проекте](#1-общая-информация-о-проекте) | этот файл |
| 2 | [Технологический стек](#2-технологический-стек-tech-stack) | этот файл |
| 3 | [Архитектура проекта](#3-архитектура-проекта) | этот файл |
| 4 | [Структура проекта](#4-структура-проекта) | этот файл |
| 5 | База данных и её архитектура | [docs/technical/05_database.md](docs/technical/05_database.md) |
| 6 | Полный анализ функциональностей | [docs/technical/06_features.md](docs/technical/06_features.md) |
| 7–9 | Библиотеки; Redis и кеширование; Celery и фоновые задачи | [docs/technical/07_dependencies_cache_jobs.md](docs/technical/07_dependencies_cache_jobs.md) |
| 10 | AI, MCP и интеллектуальные функции | [docs/technical/10_ai.md](docs/technical/10_ai.md) |
| 11 | API и Endpoints | [docs/technical/11_api.md](docs/technical/11_api.md) |
| 12 | Авторизация и безопасность | [docs/technical/12_security.md](docs/technical/12_security.md) |
| 13–14 | Асинхронность и производительность; Frontend | [docs/technical/13_performance_frontend.md](docs/technical/13_performance_frontend.md) |
| 15–16 | Сторонние интеграции; DevOps и инфраструктура | [docs/technical/15_integrations_devops.md](docs/technical/15_integrations_devops.md) |
| 17–18 | Тестирование; Анализ качества кода | [docs/technical/17_testing_quality.md](docs/technical/17_testing_quality.md) |
| 19–20 | Масштабирование; Предложения по улучшению | [docs/technical/19_scaling_improvements.md](docs/technical/19_scaling_improvements.md) |
| 21 | Технический словарь | [docs/technical/21_glossary.md](docs/technical/21_glossary.md) |
| 22 | [Итоговая техническая оценка](#22-итоговая-техническая-оценка) | этот файл |
| — | [Проверка полноты и достоверности](#проверка-полноты-и-достоверности) | этот файл |

**Условные обозначения статуса:** ✅ реализовано · 🟡 частично · 📝 запланировано (упомянуто в документах, кода нет) · ❌ отсутствует.

---

## 1. Общая информация о проекте

### 1.1 Название и назначение

- **Название проекта:** **IlmuAmal.tj** (с 2026-12-02; логотип-монограмма «ia» в `mmt/app/templates/base.html`). Прежние названия: «Омӯз · ММТ» в интерфейсе и SAIDJAFAR ММТ в маркетинге; во внутренних идентификаторах (cookie `omuz_sid`, файл `data/omuz.db`, `window.OmuzProctor`) старое имя сохранено, чтобы не сбросить сессии и данные.
- **Название в маркетинговых материалах:** промо-видео в `marketing/` всё ещё со старым названием SAIDJAFAR ММТ.
- **Имя npm-пакета:** `mmt-server` (`mmt/package.json`).
- **Назначение:** веб-платформа для подготовки школьников Таджикистана к централизованному вступительному тесту **ММТ (Маркази миллии тестӣ, НЦТ)** по **химии и физике**. Есть два языка (таджикский и русский), 3D-лаборатории и AI-репетитор.

### 1.2 Какие проблемы решает

| Проблема | Как решает проект |
|---|---|
| Подготовка по толстым учебникам скучна, нет обратной связи | Короткие слайд-лекции и тесты с мгновенной проверкой и пояснением каждого ответа |
| В школах нет лабораторий | 3D-лаборатории химии (15 реакций) и физики (6 разделов) прямо в браузере |
| Некому вовремя объяснить | AI-репетитор (Groq / Claude) с текстовым и голосовым вводом |
| Учителю нужно проводить контрольные | Олимпиады с таймером, перемешиванием вопросов, AI-проверкой открытых ответов и прокторингом с камерой |
| Нет мотивации | Профиль с годовой картой активности, серией дней (streak) и общим рейтингом |

### 1.3 Основная бизнес-логика

Курс по каждому предмету состоит из **5 модулей и 48 частей (дней)**. Часть имеет тип:
- `lesson` — лекция из 5–8 слайдов, 13 вопросов «в классе» и 7 «домашних»;
- `review` — повторение, такой же набор вопросов, 1–8 слайдов;
- `mock` — пробный экзамен (часть 48) в формате ММТ: 18 вопросов single, 2 matching, 7 open.

Правила жёстко проверяются при старте сервера (`QUESTION_PLAN`, `SLIDES_RANGE` в `mmt/server/content.js:21-26`).

Путь ученика: **лекция → 3D-лаборатория → тест → разбор ошибок → вопрос AI-репетитору**. Учитель создаёт **олимпиады**. Администратор назначает роли.

### 1.4 Целевая аудитория

- Ученики 7–11 классов и абитуриенты (основная аудитория).
- Учителя: показ на интерактивной доске (режим «большой экран», крупные шрифты в `style.css`), проведение олимпиад.
- Администратор платформы.

### 1.5 Основные модули системы

| Модуль | Файлы | Статус |
|---|---|---|
| Контент курса (лекции, вопросы) | `server/content.js`, `server/api.js`, `content/` | ✅ |
| Учётные записи и роли | `server/auth.js`, `server/db.js` | ✅ |
| Тесты частей | `app/static/js/quiz.js` | ✅ (проверка на клиенте) |
| Профиль и статистика | `server/profile.js`, `app/static/js/profile.js` | ✅ |
| Рейтинг | `server/profile.js` (`ratingRouter`), `rating.js` | ✅ (уязвим к подделке, см. §12) |
| Олимпиады | `server/olympiad.js`, `olympiad.js` | ✅ |
| Прокторинг олимпиад | `app/static/js/proctor.js`, таблица `violations` | ✅ |
| AI-репетитор (чат, голос) | `server/ai.js`, `aichat.js`, `aipage.js` | ✅ |
| AI-проверка открытых ответов | `server/ai.js` (`gradeOpen`) | ✅ |
| 3D-лаборатория химии | `labs/chem/src` → `app/static/lab/index.html` | ✅ |
| 3D-лаборатория физики | `labs/phys/src` → `app/static/physlab/index.html` | ✅ |
| Админ-панель | `server/auth.js` (`adminRouter`), `admin.js` | ✅ (только роли) |
| Инструменты (таблица Менделеева, калькулятор) | `app/static/js/tools.js` | ✅ |
| Деплой на хостинг | — | 📝 (в `PROJECT_SAIDJAFAR_MMT.md`, §6) |
| Автотесты, CI/CD, Docker | — | ❌ |

### 1.6 Роли пользователей

Роли заданы в CHECK-ограничении таблицы `users` (`server/db.js:21`) и в `ROLES` (`server/auth.js:12`).

| Роль | Возможности |
|---|---|
| **Гость** (без входа) | Главная страница, AI-репетитор (`/ai`, `/api/ai/*`), 3D-лаборатории (`/lab`, `/physics/lab`), список частей (`/api/days`, `/api/modules`, `/api/stats`) |
| **student** | Всё, что доступно гостю, плюс курс, лекции, тесты, профиль, рейтинг, участие в олимпиадах |
| **teacher** | Всё, что доступно student, плюс создание и удаление *своих* олимпиад, панель прокторинга, вердикты, просмотр результатов до окончания олимпиады |
| **admin** | Всё, что доступно teacher, плюс удаление любых олимпиад, админ-панель `/admin` (поиск пользователей, смена ролей). Первый admin назначается через CLI: `npm run make-admin <login>` |

### 1.7 Степень реализации

- Контент: 2 предмета × 48 частей, все готовы (`/api/stats`: химия — 281 слайд и 967 вопросов; физика — 269 слайдов и 967 вопросов; проверено на запущенном сервере).
- Фактическая БД — тестовые данные: 2 пользователя (1 admin, 1 student), 3 олимпиады, 3 попытки, 8 нарушений.
- Проект работает **только локально**: хостинга, домена, HTTPS, CI и тестов нет. Об этом прямо сказано в `PROJECT_SAIDJAFAR_MMT.md` («ҳоло дар компютер кор мекунад»).

---

## 2. Технологический стек (Tech Stack)

### 2.1 Сводная таблица

| Слой | Технология | Версия (факт.) | Где используется | Статус |
|---|---|---|---|---|
| Язык (сервер) | JavaScript (ES Modules) | Node.js **24.16.0**, требование `>=20.12` | `mmt/server`, `mmt/tools` | ✅ |
| Runtime | Node.js | 24.16.0 | весь backend | ✅ |
| Web-фреймворк | Express | **5.3.0** | `server/index.js`, все роутеры | ✅ |
| Шаблонизатор | Nunjucks | **3.2.4** | `server/pages.js`, `app/templates/*.html` | ✅ |
| БД | SQLite через встроенный `node:sqlite` (`DatabaseSync`) | встроен в Node 24 | `server/db.js` | ✅ |
| ORM | — (чистый SQL с prepared statements) | — | — | ❌ (осознанно) |
| Хранилище контента | JSON-файлы в памяти процесса | — | `content/`, `server/content.js` | ✅ |
| LLM-провайдер 1 | Groq SDK (`groq-sdk`) | **1.6.0** | `server/ai.js` | ✅ (активен) |
| LLM-модель (Groq) | `openai/gpt-oss-120b` (по умолч.) | — | чат, проверка ответов | ✅ |
| STT | Whisper `whisper-large-v3` через Groq | — | `/api/ai/voice` | ✅ |
| LLM-провайдер 2 | Anthropic SDK (`@anthropic-ai/sdk`) | **1.14.0** | `server/ai.js` | 🟡 запасной, не активен |
| TTS | Web Speech API (`speechSynthesis`) браузера | — | `aichat.js`, `aipage.js` | ✅ |
| Компьютерное зрение | MediaPipe Tasks Vision (Face Landmarker) | 0.10.14 (CDN-фолбэк), локальная копия в `vendor/mediapipe` | `proctor.js` | ✅ |
| 3D | Three.js | **три версии**: r128 (физ. лаборатория, vendor), r149 (главная, CDN), r160 (хим. лаборатория, CDN ES-модули) | `hero3d.js`, `phys3d.js`, `labs/*` | ✅ (технический долг) |
| 3D-доп. | three-mesh-bvh 0.7.3, three-gpu-pathtracer 0.0.20 (CDN) | — | `labs/chem/src/01_head.html` (importmap) | ✅ |
| Frontend | Vanilla JS + HTML + CSS, без фреймворка и сборщика | — | `app/static/js`, `app/static/css` | ✅ |
| Шрифты | Google Fonts (Geist, Inter, Literata, Caveat) | — | `base.html` | ✅ |
| Сборка | Свои Node-скрипты | — | `tools/build_labs.js`, `tools/build_content.js` | ✅ |
| Кеш / Redis / очереди / Celery / WebSocket | — | — | — | ❌ |
| Docker / Nginx / CI | — | — | — | ❌ |
| Тесты | — (есть только валидатор контента `npm run check`) | — | `server/check.js` | ❌ |
| MCP | — | — | — | ❌ (в коде приложения нет) |
| Legacy | Python FastAPI + SQLAlchemy | `requirements.txt`: fastapi≥0.115, sqlalchemy≥2.0 и др. | `mmt/_python_old/` | 🗄 архив, не запускается |

### 2.2 Описание каждой технологии

#### Node.js 24 (runtime)
1. **Что это:** среда выполнения JavaScript на движке V8 с однопоточным циклом событий (event loop).
2. **Зачем здесь:** на нём работает весь сервер. Проект использует встроенные модули `node:sqlite` (БД без внешних зависимостей), `node:crypto` (scrypt, случайные токены) и `process.loadEnvFile` (чтение `.env` без пакета dotenv, `server/index.js:16-17`).
3. **Как работает:** один процесс обрабатывает все HTTP-запросы асинхронно. Блокирующие операции (синхронный SQLite, `scryptSync`) выполняются в главном потоке.
4. **Модули:** все файлы `server/*`, `tools/*`.
5. **Взаимодействие:** Express, SQLite, SDK провайдеров AI.
6. **Почему оправдано:** минимум зависимостей (4 прямых пакета), один язык на клиенте и на сервере.
7. **Альтернативы:** Deno, Bun, Python (прежняя версия на FastAPI лежит в `_python_old`).

#### Express 5.3
1. **Что это:** минималистичный HTTP-фреймворк: маршрутизация, middleware, ответы.
2. **Зачем:** роутинг API (`/api/*`) и страниц, раздача статики (`express.static`), разбор JSON (`express.json({limit:"1mb"})`) и «сырого» аудио (`express.raw`, `server/ai.js:159`).
3. **Как работает:** запрос проходит цепочку middleware в порядке `app.use` (`server/index.js:32-49`). Express 5 сам ловит ошибки отклонённых промисов в async-обработчиках.
4. **Модули:** `index.js`, `api.js`, `auth.js`, `ai.js`, `olympiad.js`, `profile.js`, `pages.js`.
5. **Почему оправдано:** простой стандарт де-факто, подходит для монолита такого размера.
6. **Альтернативы:** Fastify (быстрее, есть схемы валидации), Koa, Hono, NestJS (с DI и модулями).

#### Nunjucks 3.2.4
1. **Что это:** шаблонизатор от Mozilla с синтаксисом Jinja2.
2. **Зачем:** серверный рендер «каркаса» страниц: шапка, меню, данные текущего пользователя (`me`), подключение CSS/JS с версией `?v=mtime` через глобальную функцию `asset()` (`server/pages.js:14-18`).
3. **Как работает:** `nunjucks.configure(..., {autoescape: true})`. Autoescape экранирует переменные и защищает от XSS (например, `{{ me.name }}`). В режиме не-production шаблоны не кешируются (`noCache`).
4. **Почему так:** синтаксис перенесён из Jinja2 старой версии на FastAPI. Шаблоны остались почти без изменений.
5. **Альтернативы:** EJS, Handlebars, Pug, React SSR.

#### SQLite через `node:sqlite`
1. **Что это:** встраиваемая файловая реляционная БД. `node:sqlite` — встроенный в Node модуль с синхронным API (`DatabaseSync`).
2. **Зачем:** хранит пользователей, сессии, олимпиады, попытки, активность, результаты тестов и нарушения (`mmt/data/omuz.db`). Контент курса в БД **не хранится**.
3. **Как работает:** `PRAGMA journal_mode=WAL` (параллельное чтение во время записи) и `PRAGMA foreign_keys=ON` (`server/db.js:14-15`). Схема создаётся через `CREATE TABLE IF NOT EXISTS` при импорте модуля. «Миграции» реализованы как `ALTER TABLE ADD COLUMN` в `try/catch` (`server/db.js:80-87`).
4. **Почему оправдано:** не нужен отдельный сервер БД, отлично подходит для одного процесса и небольшой нагрузки.
5. **Альтернативы:** better-sqlite3 (зрелее), PostgreSQL (для масштабирования), libSQL/Turso.
6. Подробно: [05_database.md](docs/technical/05_database.md).

#### Groq SDK 1.6 + модели `openai/gpt-oss-120b`, `whisper-large-v3`
1. **Что это:** клиент к облачному API Groq. Groq выполняет open-weight модели на собственных ускорителях (LPU) с очень низкой задержкой. API совместим по форме с OpenAI Chat Completions.
2. **Зачем:** (а) потоковый чат AI-репетитора; (б) оценка открытых ответов олимпиад (`response_format: json_object`); (в) распознавание речи (Whisper) на таджикском (`tg`) и русском.
3. Подробно: [10_ai.md](docs/technical/10_ai.md).
4. **Альтернативы:** OpenAI API, Together, Fireworks, локальный Ollama.

#### Anthropic SDK 1.14 (Claude)
- Запасной провайдер. Выбирается, если задан `ANTHROPIC_API_KEY` и (`AI_PROVIDER=claude` или нет ключа Groq) (`server/ai.js:66-73`). Модель задана жёстко: `claude-opus-5-5` (`server/ai.js:15`). Используются beta-стрим, `output_config.effort: "low"` и prompt caching (`cache_control: ephemeral`). Сейчас провайдер **неактивен**: `/api/ai/status` → `"provider":"groq"`.

#### Three.js (r128 / r149 / r160)
- WebGL-библиотека 3D-графики. Используется в анимированных сценах главной страницы (молекула CH₄ — `hero3d.js`, электромагнитная волна — `phys3d.js`), в 3D-лаборатории химии (комната, посуда, реакции, частицы; `labs/chem/src/03_core.js` и др.) и в лаборатории физики.
- **Почему три версии:** лаборатории разрабатывались отдельно. Химическая использует ES-модули r160 и importmap, физическая — глобальный `THREE` r128 с локальной копией и CDN-фолбэками, главная — r149 из CDN. Это технический долг (см. §18).

#### MediaPipe Face Landmarker
- Модель Google для определения лицевых ориентиров в браузере (WASM + GPU/CPU). Используется в прокторинге олимпиад: поворот головы (yaw > 35°), отсутствие лица, два лица и больше (`proctor.js:15, 150-165`). Видео **не отправляется** на сервер: при нарушении отправляется только JPEG-снимок 240 px (≤ 80 КБ).

#### Web Speech API / MediaRecorder / getUserMedia
- `MediaRecorder` записывает голос (webm/opus или mp4) и отправляет его на `/api/ai/voice`. `speechSynthesis` озвучивает ответы AI. `getUserMedia` даёт доступ к микрофону и камере.

#### Vanilla JS / CSS
- Без React, сборщика и TypeScript. Каждая страница подключает `common.js` (i18n, `api()`, `apiSend()`, прогресс) и свой скрипт. Тексты интерфейса на двух языках хранятся в объекте `I18N` (`common.js:4`), который страницы дополняют через `Object.assign(I18N.tj, …)`.

---

## 3. Архитектура проекта

### 3.1 Тип архитектуры

**Монолит со слоями, близкими к MVC и разделёнными по фичам:**

- **Model:** данные в двух хранилищах. (1) Неизменяемый контент из JSON загружается в память (`loadAll()` → объект `db`). (2) Изменяемые пользовательские данные хранятся в SQLite (`sql`).
- **Controller:** Express-роутеры по функциональным областям: `apiRouter`, `authRouter`, `adminRouter`, `olympiadRouter`, `profileRouter`, `ratingRouter`, `aiRouter`, `pagesRouter`.
- **View:** Nunjucks-шаблоны дают только «каркас» страницы. Основной UI собирается на клиенте JavaScript-кодом из JSON-ответов API. Получается гибрид SSR-оболочки и CSR-контента.

Чего **нет**: отдельного Service Layer и Repository Pattern (SQL-запросы пишутся прямо в обработчиках маршрутов), DI-контейнера, DDD, Clean Architecture.

**Мини-DI:** роутеры получают зависимость через замыкание `getDb` (`apiRouter(() => db)`, `olympiadRouter(() => db)`, `server/index.js:37,41`). Модуль `db.js` экспортирует синглтон `sql`.

### 3.2 Применённые паттерны

| Паттерн | Где | Зачем |
|---|---|---|
| Middleware chain | `index.js:32-49`, `sessionMiddleware`, `sameOrigin`, `needUser`, `needRole` | Сквозные проверки: сессия, CSRF, роли |
| Factory function | `needRole(...roles)` (`auth.js:78`), `apiRouter(getDb)` | Параметризованные middleware и роутеры |
| Singleton | `sql` (`db.js:12`), ленивые клиенты `groq ??= new Groq()` | Одно соединение с БД и один клиент SDK |
| Strategy | `provider()` → `genGroq` / `genClaude` (`ai.js:217`) | Смена AI-провайдера без изменения роутов |
| Async generator (streaming) | `async function* genGroq` | Единый интерфейс стриминга токенов |
| Snapshot (копия данных) | `olympiads.questions` хранит JSON-копию вопросов | Олимпиада не ломается, если контент изменится |
| Fail-fast validation | `content.js` (`ContentError`) | Сервер не стартует с битым контентом |
| Graceful degradation | `fallbackGrade` (`olympiad.js:72`), MediaPipe: GPU → CPU → CDN | Работа без AI и без GPU |
| Seeded shuffle | `shuffleSingle` (`content.js:122-128`) | Стабильно перемешанные варианты ответов (в исходниках правильным часто был «B») |

### 3.3 Общая архитектурная диаграмма

```mermaid
flowchart LR
  subgraph Browser["Браузер (ученик / учитель / админ)"]
    UI["HTML-каркас (Nunjucks)<br/>+ Vanilla JS страницы"]
    LS[("localStorage / sessionStorage<br/>прогресс, язык, тема,<br/>история AI-чата")]
    LAB["3D-лаборатории<br/>(Three.js, single-file HTML)"]
    PROC["proctor.js<br/>MediaPipe Face Landmarker"]
    SPEECH["Web Speech API (TTS)<br/>MediaRecorder (микрофон)"]
  end

  subgraph Server["Node.js 24 · Express 5 (один процесс, 127.0.0.1:8011)"]
    MW["Middleware:<br/>express.json · static ·<br/>sessionMiddleware · sameOrigin"]
    PAGES["pagesRouter<br/>(SSR каркас)"]
    API["apiRouter<br/>/api/modules, days, stats, lab, models3d"]
    AUTH["authRouter / adminRouter"]
    OLY["olympiadRouter"]
    PROF["profileRouter / ratingRouter"]
    AI["aiRouter<br/>chat (stream), voice, status"]
    MEM[("Контент в памяти<br/>loadAll() → db")]
    SQL[("SQLite WAL<br/>data/omuz.db")]
  end

  FILES[("content/*.json<br/>plan, day_NN, lab, models3d")]
  GROQ["Groq Cloud<br/>gpt-oss-120b · whisper-large-v3"]
  CLAUDE["Anthropic API<br/>(запасной)"]
  CDN["CDN: jsDelivr, unpkg,<br/>Google Fonts, Google Storage"]

  UI -- "fetch JSON / cookie omuz_sid" --> MW
  MW --> PAGES & API & AUTH & OLY & PROF & AI
  FILES -- "при старте" --> MEM
  API --> MEM
  OLY --> MEM
  AUTH & OLY & PROF --> SQL
  OLY -- "gradeOpen()" --> AI
  AI --> GROQ
  AI -.-> CLAUDE
  UI <--> LS
  LAB -- "/api/lab/:key" --> API
  PROC -- "POST /violation + JPEG" --> OLY
  SPEECH -- "POST /api/ai/voice" --> AI
  Browser -. "скрипты, шрифты, модели" .-> CDN
```

### 3.4 Разделение ответственности

| Компонент | Отвечает за | Не отвечает за |
|---|---|---|
| `content.js` | Валидацию и загрузку контента, перемешивание вариантов | HTTP, БД |
| `db.js` | Соединение, схему, «миграции», очистку старых сессий при старте | Бизнес-логику |
| `auth.js` | Пароли, сессии, CSRF, роли, лимит попыток входа, админ-API | Профиль |
| `api.js` | Чтение контента курса | Запись чего-либо |
| `olympiad.js` | Жизненный цикл олимпиады, подсчёт баллов, прокторинг, вердикты | Сам AI-вызов (делегирует `gradeOpen`) |
| `profile.js` | Журнал ответов, результаты тестов, статистику, рейтинг | Проверку правильности (её делает клиент!) |
| `ai.js` | Выбор провайдера, промпты, стриминг, STT, оценку открытых ответов | Авторизацию (ее нет) |
| `pages.js` | Страницы, редиректы на `/login`, безопасный `?next=` | Данные |

### 3.5 Жизненный цикл запроса (на примере теста части)

```mermaid
sequenceDiagram
  autonumber
  actor U as Ученик
  participant B as Браузер (quiz.js)
  participant E as Express
  participant S as sessionMiddleware
  participant P as pagesRouter
  participant A as apiRouter
  participant M as Контент в памяти
  participant PR as profileRouter
  participant DB as SQLite

  U->>B: Открывает /day/5/test
  B->>E: GET /day/5/test (cookie omuz_sid)
  E->>S: readCookie → sha256(token)
  S->>DB: SELECT u.* FROM sessions JOIN users WHERE token_hash=? AND expires_at>now
  DB-->>S: user
  S->>P: req.user установлен
  P-->>B: 200 HTML (quiz.html + common.js + quiz.js)
  B->>E: GET /api/days/5/questions и GET /api/days/5
  E->>A: needLogin ✔
  A->>M: subj.dayByN.get(5)
  M-->>A: вопросы (с полем correct)
  A-->>B: 200 JSON
  U->>B: Выбирает ответ
  B->>B: Проверка на клиенте: i === q.correct
  B->>E: POST /api/me/answer {subject, part, ok}
  E->>PR: sameOrigin ✔, needUser ✔
  PR->>DB: INSERT INTO activity
  U->>B: Завершает тест
  B->>B: localStorage Progress.set(...)
  B->>E: POST /api/me/test {score, total}
  PR->>DB: UPSERT test_results (best=max)
  PR-->>B: {ok:true}
```

Шаги жизненного цикла:
1. **Браузер** формирует запрос; cookie `omuz_sid` (HttpOnly, SameSite=Lax) прикладывается автоматически.
2. **`express.json`** разбирает тело (лимит 1 МБ); при ошибке JSON возвращается 400 `Invalid JSON` (`index.js:46`).
3. **`express.static`** отдаёт `/static/*` без обращения к БД.
4. **`sessionMiddleware`** определяет пользователя одним SQL-запросом с JOIN (`auth.js:53-62`).
5. **`sameOrigin`** для изменяющих методов на `/api/auth`, `/api/admin`, `/api/olympiads`, `/api/me` требует JSON и совпадения Origin с Host.
6. **Роутер** валидирует вход вручную и выполняет prepared-SQL синхронно.
7. **Ответ:** JSON `{detail}` для ошибок или поток `text/plain` для AI.
8. **Глобальные обработчики:** 404 → `{"detail":"Not Found"}`, 500 → логирование и `{"detail":"Internal Server Error"}`.

---

## 4. Структура проекта

Сгенерированные и вспомогательные директории (`node_modules/`, `.venv/`, `__pycache__/`) не показаны.

```text
exammm/                                  ← корень рабочей папки (не git-репозиторий)
├── PROJECT_SAIDJAFAR_MMT.md             ← продуктовое описание (тадж.), статус и TODO запуска
├── PROJECT_TECHNICAL_DOCUMENTATION_RU.md← этот документ
├── docs/technical/                      ← подробные разделы документации
├── skills-lock.json                     ← lock-файл skill'а ИИ-ассистента (design-taste-frontend), к приложению не относится
├── .agents/skills/, .claude/skills/     ← инструкции для ИИ-ассистентов разработки (symlink), не runtime
├── app/models/metal.py                  ← пустой файл (0 байт), не используется
├── _archive/                            ← старая версия (index.html, chem.db, seed.py) — архив
├── marketing/                           ← промо-видео mp4/webm, обложка reels
└── mmt/                                 ← ★ само приложение
    ├── package.json                     ← зависимости (4) и npm-скрипты
    ├── package-lock.json                ← зафиксированные версии (78 пакетов в node_modules)
    ├── .env / .env.example              ← ключи AI (GROQ_API_KEY, ANTHROPIC_API_KEY, AI_PROVIDER, GROQ_MODEL)
    ├── .gitignore                       ← .env, node_modules/, data/
    ├── README.md                        ← краткая инструкция (частично устарела: нет auth/olympiad/profile)
    ├── PROMPT_*.md                      ← промпты/ТЗ, по которым генерировался дизайн и контент
    ├── server/                          ← ★ backend
    │   ├── index.js                     ← точка входа: .env, загрузка контента, middleware, роутеры, listen
    │   ├── content.js                   ← валидация content/*.json → объект в памяти; ROOT; ContentError
    │   ├── db.js                        ← SQLite: схема, «миграции», очистка сессий
    │   ├── auth.js                      ← scrypt, сессии, sameOrigin, needUser/needRole, /api/auth, /api/admin
    │   ├── api.js                       ← /api/modules, /days, /days/:n, /days/:n/questions, /stats, /models3d, /lab
    │   ├── ai.js                        ← /api/ai/status|chat|voice, gradeOpen()
    │   ├── olympiad.js                  ← /api/olympiads/* (создание, старт, сохранение, сдача, AI-проверка, прокторинг)
    │   ├── profile.js                   ← /api/me/* (ответы, тесты, профиль), /api/rating
    │   ├── pages.js                     ← HTML-маршруты, asset(), safeNext()
    │   └── check.js                     ← CLI-валидатор контента (npm run check)
    ├── tools/
    │   ├── build_content.js             ← content_src/<subj>/NN.txt → content/…/day_NN.json (свой DSL)
    │   ├── build_labs.js                ← склейка labs/*/src → app/static/{lab,physlab}/index.html
    │   └── make_admin.js                ← назначить роль admin по логину
    ├── content/                         ← ★ «база» курса (read-only при работе)
    │   ├── plan.json, day_01..48.json   ← химия
    │   ├── physics/plan.json, day_*.json← физика
    │   ├── lab.json                     ← 15 реакций хим. лаборатории
    │   ├── models3d.json                ← 3 молекулы (o2, o3, h2o)
    │   └── README.md                    ← формат контента (упоминает устаревший seed.py)
    ├── content_src/{chem,phys}/NN.txt   ← исходники уроков в компактном DSL (S:/T:/R:/Q/O:/A:/E:)
    ├── labs/
    │   ├── chem/src/01_head.html…07_sim.js, mural.jpg ← исходники хим. лаборатории (Three r160 ESM)
    │   └── phys/src/01_head.html…09_main.js           ← исходники физ. лаборатории (Three r128)
    ├── app/
    │   ├── templates/                   ← Nunjucks: base.html + 12 страниц
    │   └── static/
    │       ├── js/                      ← 20 скриптов страниц (см. §14)
    │       ├── css/                     ← style, ds, warm, paper, home2, ai
    │       ├── img/teacher.jpg|json, CREDITS.txt ← аватар AI-учителя (Эйнштейн 1921, public domain) и разметка рта
    │       ├── lab/index.html           ← СОБРАННАЯ хим. лаборатория (348 КБ, не править вручную)
    │       ├── physlab/index.html       ← СОБРАННАЯ физ. лаборатория (204 КБ)
    │       └── vendor/                  ← three-0.128.min.js, OrbitControls, mediapipe (13 МБ: wasm + модель)
    ├── data/omuz.db (+ -wal, -shm)      ← SQLite с пользовательскими данными (в .gitignore)
    └── _python_old/                     ← прежний backend на FastAPI/SQLAlchemy (только для справки)
```

**Почему так организовано:**
- Контент отделён от кода (`content/`): учитель правит JSON или DSL-файлы, не трогая сервер. При старте весь контент жёстко валидируется.
- Исходники лабораторий (`labs/*/src`) разбиты на части, а результат — один HTML-файл без внешних ресурсов (mural встроен как data URI). Такой файл можно открыть даже по `file://`.
- `app/` повторяет структуру старого FastAPI-проекта (`templates` + `static`), поэтому шаблоны переехали без изменений.

---

## Краткий обзор разделов 5–21

Подробности — в файлах `docs/technical/`. Ниже главные выводы.

- **БД (§5):** 7 таблиц SQLite. Схема из кода и фактическая схема **совпадают** (проверено через `.schema`). Системы миграций нет: столбцы добавляются через `ALTER TABLE` в `try/catch`. JSON хранится в TEXT-столбцах (`questions`, `answers`, `grades`, `q_order`).
- **Функции (§6):** 14 функциональных областей. Сложные сценарии — олимпиада с AI-проверкой и прокторингом.
- **Зависимости (§7):** 4 прямые зависимости, все используются. Redis, Celery, очередей и WebSocket **нет**. Роль «фоновых задач» играют ленивые действия при запросах (`closeExpired()`) и клиентский цикл `grade-next`.
- **AI (§10):** Groq (`gpt-oss-120b`, Whisper), запасной Claude. RAG, embeddings, агентов, tool calling и MCP **нет**.
- **API (§11):** 34 API-маршрута и 20 HTML-маршрутов.
- **Безопасность (§12):** хорошая база (scrypt, хеш токена сессии, Origin-проверка, prepared SQL, autoescape). Критичные риски: **рейтинг можно подделать** (клиент сам присылает `score`), **AI-эндпоинты открыты без авторизации** (расход ключа Groq), ответы тестов отдаются клиенту, нет security-заголовков и HTTPS.
- **Производительность (§13):** один процесс, синхронный SQLite и `scryptSync` блокируют event loop. Есть N+1 в списке олимпиад; rate-limit хранится в памяти.
- **DevOps (§16):** только локальный запуск `npm start`. Docker, CI, бэкапов и мониторинга нет.
- **Тесты (§17):** автотестов нет. Есть только строгая валидация контента.

---

## 22. Итоговая техническая оценка

Шкала: 1–3 — критично, 4–5 — слабо, 6–7 — нормально для MVP, 8–10 — production-уровень.

| Критерий | Оценка | Обоснование |
|---|---|---|
| Архитектура | **6/10** | Понятный модульный монолит, хорошее разделение «контент в памяти / данные в SQLite», snapshot вопросов олимпиады. Минусы: SQL прямо в роутерах, нет сервисного слоя, состояние (rate-limit, блокировки проверки) в памяти процесса, что исключает горизонтальное масштабирование |
| Качество кода | **6/10** | Компактный, читаемый код с комментариями; строгая валидация контента; аккуратная обработка ошибок AI. Минусы: длинные однострочники, нет типизации (TS/JSDoc), дублирование логики между `aichat.js` и `aipage.js`, три версии Three.js, мёртвый код (`physlab.html/js`, `app/models/metal.py`) |
| База данных | **6/10** | Корректные PK/FK/UNIQUE/CHECK, каскады, WAL, upsert. Минусы: нет системы миграций, JSON в TEXT-столбцах, `score INTEGER` хранит дробные баллы, нет CHECK на `verdict`/`type`/`subject` в части таблиц, сессии чистятся только при старте |
| Безопасность | **5/10** | Сильные стороны: scrypt, хеш токена, HttpOnly/SameSite, Origin-проверка, prepared SQL, экранирование вывода AI. Критично: подделка результатов тестов и рейтинга, открытые AI-эндпоинты, отсутствие CSP/HSTS/HTTPS, ключ Groq ранее был раскрыт (из `PROJECT_SAIDJAFAR_MMT.md`) |
| Производительность | **6/10** | Контент в памяти даёт быстрые ответы; стриминг AI; версионирование статики. Минусы: блокирующие `scryptSync` и синхронный SQLite, N+1 в `GET /api/olympiads`, рейтинг считается полным сканом при каждом запросе, нет сжатия (gzip) и кеш-заголовков для статики |
| Масштабируемость | **3/10** | Один процесс, файл SQLite, in-memory состояние, нет внешнего кеша и очередей. Подходит для сотен активных пользователей, не для десятков тысяч (теоретическая оценка, нагрузочных тестов не было) |
| DevOps | **2/10** | Только `npm start`. Нет Docker, CI/CD, reverse proxy, HTTPS, логов в файл, мониторинга, health-check и бэкапов БД; проект не в git |
| Тестирование | **2/10** | Автотестов нет. Плюс за `npm run check` и fail-fast валидацию контента при старте |
| Документация | **6/10** | Хорошие комментарии в коде (на таджикском), README, описание формата контента, продуктовый документ. Минусы: README устарел (не упоминает auth, олимпиады, профиль, БД), `content/README.md` ссылается на `seed.py` |
| Готовность к Production | **3/10** | Функционально продукт готов. Перед запуском обязательны: деплой с HTTPS, закрытие уязвимостей P0, ротация ключа, бэкапы |

### Сильные стороны
- Богатый и строго валидированный двуязычный контент (96 частей, 1934 вопроса).
- Минимум зависимостей (4 npm-пакета), простой запуск, БД без сервера.
- Продуманная олимпиада: snapshot вопросов, серверный таймер с grace-периодом 30 с, индивидуальный порядок вопросов, автосохранение, AI-проверка с защитой от prompt injection и фолбэком.
- Прокторинг, который не нарушает приватность: анализ в браузере, на сервер уходят только маленькие снимки при нарушениях.
- Корректная базовая криптография сессий и паролей.
- Сильные 3D-лаборатории, работающие офлайн (vendor-копии и фолбэки).

### Слабые стороны
- Доверие клиенту при подсчёте результатов тестов (влияет на рейтинг).
- AI доступен анонимно, есть только IP-лимит в памяти.
- Нет инфраструктуры: деплоя, HTTPS, бэкапов, мониторинга, git.
- Нет автотестов.
- Масштабируется только вертикально.

---

## Проверка полноты и достоверности

| Раздел ТЗ | Покрыт | Примечание |
|---|---|---|
| 1–4, 22 | ✅ | этот файл |
| 5 | ✅ | схема из кода сверена с фактической (`sqlite3 -readonly .schema`) |
| 6 | ✅ | 14 функциональностей |
| 7 | ✅ | версии из `node_modules/*/package.json` |
| 8 (Redis) | ✅ | Redis **не используется**; описано, что его заменяет |
| 9 (Celery) | ✅ | Celery **не используется**; описаны псевдофоновые механизмы |
| 10 (AI/MCP) | ✅ | MCP в приложении **нет** |
| 11–21 | ✅ | — |

**Что невозможно подтвердить:**
- Реальную работу провайдера Claude: он не активен, и вызовы не выполнялись, чтобы не расходовать ключи. Параметры `betas: ["server-side-fallback-2026-07-01"]`, `fallbacks` и `output_config` в `ai.js:100-108` по документации Anthropic не сверялись.
- Производительность под нагрузкой: нагрузочного тестирования не было.
- Покрытие тестами: тестов нет, метрик нет.
- Параметры production-окружения (домен, сервер, ОС, прокси): их не существует.
- Корректность самого учебного контента (физика и химия): методически не проверялась.

**Как проверялось:** чтение всех файлов `mmt/server/*.js` и `mmt/tools/*.js`; выборочное чтение фронтенда по ключевым точкам (API-вызовы, хранилища, `innerHTML`, прокторинг, подсчёт баллов); `sqlite3 -readonly`; HTTP GET-запросы к запущенному серверу на `127.0.0.1:8011`.
