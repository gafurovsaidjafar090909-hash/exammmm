# 13–14. Асинхронность, производительность и Frontend

[← К оглавлению](../../PROJECT_TECHNICAL_DOCUMENTATION_RU.md)

## 13. Асинхронность и производительность

### 13.1 Модель исполнения

Node.js выполняет JavaScript в **одном потоке** с циклом событий (event loop). Пока выполняется синхронный код, другие запросы ждут. Асинхронные операции (сеть, а у некоторых API и диск) уходят в libuv, а их callback'и или промисы возвращаются в цикл позже.

| Операция | Синхронная / асинхронная | Где |
|---|---|---|
| SQL-запросы | **синхронные** (`DatabaseSync`) | везде |
| Хеширование пароля | **синхронное** `scryptSync` (~десятки мс CPU) | `auth.js` |
| Загрузка контента | синхронная, один раз при старте | `content.js` |
| `fs.statSync` в `asset()` | синхронная, **на каждый ассет при каждом рендере страницы** | `pages.js:16` |
| Вызовы AI | async/await + async generators | `ai.js` |
| Стриминг ответа | `res.write` по мере получения токенов | `ai.js:217-220` |
| Сжатие gzip/brotli | ❌ нет | — |

**Почему синхронный SQLite допустим:** запросы к локальному файлу занимают микросекунды или миллисекунды. Синхронный API проще и избавляет от гонок внутри одного обработчика (см. регистрацию, [§5.4](05_database.md)). Проблемой это становится только при тяжёлых агрегатах (рейтинг) и большом количестве данных.

**Конкурентность против параллелизма:** сервер обрабатывает много запросов **конкурентно**: пока один ждёт ответ Groq, другие выполняются. Но **параллелизма** нет: используется одно ядро CPU (нет `cluster` и worker threads).

**Connection pooling:** не нужен. Одно соединение SQLite на процесс, HTTP keep-alive внутри SDK Groq/Anthropic.

### 13.2 Узкие места (теоретическая оценка, без нагрузочного тестирования)

| # | Узкое место | Где | Почему | Решение |
|---|---|---|---|---|
| 1 | `scryptSync` при входе и регистрации | `auth.js` | Блокирует event loop | `await promisify(crypto.scrypt)` |
| 2 | N+1 в `GET /api/olympiads` | `olympiad.js:83-87, 24-34` | До 301 SQL-запроса и 100 `JSON.parse` | Один JOIN-запрос |
| 3 | Рейтинг — полный пересчёт | `profile.js:81-103` | Агрегаты по всем строкам при каждом просмотре | Кеш на 60 с или материализованная таблица |
| 4 | `asset()` → `fs.statSync` | `pages.js:14-18` | ~5–8 syscalls на рендер | Кешировать mtime в Map (в production) |
| 5 | Нет gzip | `index.js` | Лаборатории 348/204 КБ, JS/CSS передаются без сжатия | `compression` или reverse proxy |
| 6 | Нет `Cache-Control` для статики | `express.static` | Браузер ревалидирует каждый файл (304) | `maxAge: "1y", immutable` (в URL уже есть `?v=`) |
| 7 | `closeExpired()` в GET-запросах | `olympiad.js` | Записи при чтении | Периодическая задача |
| 8 | Профиль: 9+ запросов, 371-дневный цикл | `profile.js:38-70` | Приемлемо | — |
| 9 | Один процесс | вся система | Одно ядро | `cluster`/PM2 (после переноса состояния из памяти) |

### 13.3 Пример: правильно сделанный стриминг
```js
res.set({ "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache", "X-Accel-Buffering": "no" });
res.flushHeaders();                       // клиент сразу начинает читать
let closed = false; res.on("close", () => { closed = true; });
for await (const chunk of genGroq(system, msgs)) { if (closed) break; res.write(chunk); }
res.end();
```
`X-Accel-Buffering: no` подготовлен для будущего Nginx: без него Nginx буферизует поток.

---

## 14. Frontend и пользовательский интерфейс

### 14.1 Архитектура

- **Тип:** многостраничное приложение (MPA). Сервер отдаёт HTML-каркас (Nunjucks), а клиентский JS загружает данные через `fetch` и строит DOM.
- **Без фреймворка и сборщика.** Скрипты подключаются тегами `<script>` в фиксированном порядке. Глобальное пространство имён общее: `I18N`, `api`, `apiSend`, `el`, `t`, `Progress`, `LANG` и др. из `common.js`.
- **Модули страниц:** каждая страница имеет свой JS и расширяет `I18N` своими строками.

```mermaid
flowchart TD
  base["base.html<br/>шапка, меню, тема, footer"] --> common["common.js<br/>I18N, api(), apiSend(), el(), Progress, LastDay, тема, язык, logAnswer/logTest"]
  base --> chem["chem.js — плитки веществ"]
  base --> aichat["aichat.js — плавающий AI-чат (defer)"]
  common --> pages
  subgraph pages["Скрипты страниц"]
    home["home.js + home-wm.js + hero3d.js + phys3d.js"]
    course["course.js"]
    day["day.js"]
    lecture["lecture.js"]
    quiz["quiz.js + tools.js"]
    oly["olympiad.js + proctor.js + tools.js"]
    profile["profile.js"]
    rating["rating.js"]
    admin["admin.js"]
    account["account.js"]
    aipage["aipage.js"]
  end
```

### 14.2 Страницы и роутинг

Роутинг серверный (см. [§11.7](11_api.md)). Химия использует пути без префикса, физика — с префиксом `/physics`. Текущий предмет передаётся через `data-subject` в `<body>` и хранится в `localStorage["mmt-subject"]`. Функция `api()` автоматически добавляет `?subject=phys` к `/api/modules|days|stats` (`common.js:344-352`).

### 14.3 Управление состоянием

| Ключ | Хранилище | Содержимое |
|---|---|---|
| `mmt-lang` | localStorage | `tj` / `ru` |
| `mmt-theme`, `lab3d-dark` | localStorage | тема |
| `mmt-subject` | localStorage | `chem` / `phys` |
| `mmt-progress-v1[-phys]` | localStorage | прогресс по частям (`Progress`) |
| `mmt-last-day[-phys]` | localStorage | последняя открытая часть |
| `mmt-ai-chat-v1` | sessionStorage | история виджета (≤ 30) |
| темы бесед `/ai` (≤ 12) | localStorage | беседы со страницы AI |
| черновик олимпиады | localStorage | вопросы учителя |
| позиция прокрутки олимпиады | sessionStorage | — |

Глобального store (Redux и т. п.) нет: у каждой страницы своё локальное состояние в переменных модуля.

### 14.4 API-клиент и обработка ошибок

```js
// common.js:421-425
async function apiSend(path, body, method = "POST") {
  const r = await fetch(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
  let data = null; try { data = await r.json(); } catch {}
  if (!r.ok) { const e = new Error(data?.detail || `${r.status}`); e.detail = data?.detail; e.field = data?.field; e.status = r.status; throw e; }
  return data;
}
```
Поле `field` из ответа сервера используется, чтобы подсветить нужное поле формы (`account.js`, форма олимпиады). При ошибке загрузки страницы показывается `showError()`. Токены в JS не хранятся: cookie HttpOnly недоступна скриптам, и это правильно.

### 14.5 Формы и валидация

Проверка на клиенте минимальная (`maxlength`, `novalidate`). Правила задаёт сервер, а клиент показывает `detail` и `field`. Это единый источник правды.

### 14.6 UI, адаптивность, доступность

- CSS-файлы: `style.css` (база, режим доски), `ds.css` (дизайн-система), `warm.css` (палитра индиго–фиолет), `paper.css` («бумажный» стиль внутренних страниц), `home2.css`, `ai.css`. Используются CSS-переменные и светлая/тёмная тема через `html[data-theme]`.
- Шапка ужимается в 4 шага при нехватке места.
- ARIA: `aria-current`, `aria-expanded`, `role="menu"`, `aria-live` в тестах, `prefers-reduced-motion` в 3D.
- ⚠ Шесть CSS-файлов с пересекающимися токенами (`--hx-*`, `--wm-*`, `--p-*`, `--h2-*`) — следы нескольких редизайнов, это технический долг.

### 14.7 Производительность фронтенда

- Three.js загружается только на страницах с 3D. Лаборатории — отдельные файлы.
- MediaPipe (13 МБ) загружается только в олимпиаде с прокторингом.
- ⚠ Google Fonts блокируют рендер (5 семейств). Три разные версии Three.js нельзя закешировать как одну.

### 14.8 Полный цикл взаимодействия

1. Пользователь открывает `/`. Сервер рендерит `home.html`; скрипт в `<head>` ставит тему до отрисовки.
2. `common.js` применяет язык (`data-i18n`). `home.js` запрашивает `/api/stats` и `/api/days`, `hero3d.js` рисует CH₄.
3. Клик «Начать» ведёт на `/day/1`. Если пользователь не вошёл: 302 → `/login?next=/day/1` → `account.js` → `POST /api/auth/login` → редирект на `next`.
4. `day.js` загружает часть, модули и реакции и строит путь «лекция → лаборатория → тест».
5. Тест: ответы → `/api/me/answer`, итог → `/api/me/test`, прогресс → localStorage.
6. Профиль и рейтинг строятся из серверной статистики.
