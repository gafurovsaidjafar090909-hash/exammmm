# 12. Авторизация и безопасность

[← К оглавлению](../../PROJECT_TECHNICAL_DOCUMENTATION_RU.md)

## 12.1 Что используется и что нет

| Механизм | Статус | Где |
|---|---|---|
| Аутентификация по логину и паролю | ✅ | `auth.js` |
| Серверные сессии в cookie | ✅ | `sessions`, cookie `omuz_sid` |
| JWT / Access + Refresh Token | ❌ не используется (это осознанный и более простой вариант: отзыв сессии = удаление строки) |
| OAuth 2.0 / SSO | ❌ |
| Хеширование паролей | ✅ scrypt (N=16384, r=8, p=1, соль 16 байт, ключ 64 байта) |
| RBAC | ✅ 3 роли, `needRole(...)` |
| Права на уровне объекта | 🟡 удаление олимпиады — только автор или admin; вердикт — любой teacher |
| CSRF | ✅ SameSite=Lax + обязательный JSON + проверка `Origin` == `Host` |
| CORS | заголовки CORS не выставляются, поэтому чужие сайты не могут читать ответы (браузерная политика same-origin) |
| Rate limiting | 🟡 в памяти: вход и регистрация (10 за 15 мин), AI (20 в минуту на IP) |
| SQL Injection | ✅ защищено: везде prepared statements с `?` |
| XSS | ✅ в основном: Nunjucks autoescape, `textContent`, экранирование ответа AI перед `innerHTML` |
| Security headers (CSP, HSTS, X-Frame-Options, nosniff) | ❌ (проверено: `curl -I /` отдаёт только Content-Type и ETag) |
| HTTPS | ❌ (только локально; флаг `Secure` у cookie ставится, если `req.secure`) |
| Секреты | 🟡 `.env` с правами 600 и в `.gitignore`; ключ Groq ранее был показан в чате (`PROJECT_SAIDJAFAR_MMT.md`) — нужна ротация |
| Восстановление или смена пароля | ❌ |
| 2FA | ❌ |

## 12.2 Полный процесс аутентификации

```mermaid
sequenceDiagram
  autonumber
  actor U
  participant B as Браузер
  participant S as Сервер
  participant DB as SQLite
  Note over U,DB: Регистрация
  U->>B: имя, логин, пароль
  B->>S: POST /api/auth/register (JSON, Origin)
  S->>S: валидация + rate limit (IP)
  S->>S: hash = "scrypt$"+b64(salt)+"$"+b64(scrypt(pw,salt,64))
  S->>DB: INSERT users (role='student')
  S->>S: token = randomBytes(32).base64url
  S->>DB: INSERT sessions (sha256(token), uid, now+30д)
  S-->>B: 201 + Set-Cookie: omuz_sid=token; HttpOnly; SameSite=Lax; Max-Age=2592000
  Note over U,DB: Каждый запрос
  B->>S: Cookie: omuz_sid=token
  S->>DB: SELECT u.* FROM sessions s JOIN users u … WHERE token_hash=sha256(token) AND expires_at>now
  S->>S: req.user = row | null
  Note over U,DB: Выход
  B->>S: POST /api/auth/logout
  S->>DB: DELETE FROM sessions WHERE token_hash=?
  S-->>B: Set-Cookie: omuz_sid=; Max-Age=0
```

**Обновление токена:** не реализовано. Сессия живёт 30 дней с момента входа без продления (sliding expiration нет), после этого нужно войти заново. Роль читается из `users` при каждом запросе, поэтому смена роли админом действует сразу.

**Код хеширования** (`auth.js:15-26`):
```js
function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}
// проверка: crypto.timingSafeEqual(key, got) — сравнение за постоянное время
```

**Защита от CSRF** (`auth.js:65-75`): для методов, отличных от GET/HEAD/OPTIONS, тело должно быть `application/json` (HTML-форма такой запрос не отправит без CORS preflight), а заголовок `Origin`, если он есть, должен совпадать с `Host`. Вместе с `SameSite=Lax` это надёжная защита.

## 12.3 Разграничение доступа к данным

| Данные | Кто видит |
|---|---|
| Хеш пароля | никто (`publicUser` отдаёт только id, name, login, role) |
| Профиль, активность | только сам пользователь (`/api/me/*` берёт `req.user.id`) |
| Ответы и разбор олимпиады | ученик — свои и только после окончания; teacher/admin — всегда |
| Логины в таблице лидеров | только staff (`login: staff ? x.login : undefined`) |
| Снимки камеры | только teacher/admin (любые олимпиады) |
| Правильные ответы олимпиады | не отправляются ученику до окончания (`forStudent`) |
| Правильные ответы тестов частей | **отправляются клиенту** (`/api/days/:n/questions`) |

## 12.4 Обнаруженные риски

| # | Риск | Где | Критичность | Последствия | Решение |
|---|---|---|---|---|---|
| S1 | **Подделка результатов тестов и рейтинга.** Сервер принимает `score/total` и `ok` от клиента | `profile.js:17-36`, `common.js:447-454` | **P0 / Critical** | Любой ученик поднимается на 1-е место в рейтинге одним `fetch` (`score=100,total=100` для 96 частей) | Проверять ответы на сервере: `POST /api/me/test {subject, part, answers[]}` → сервер сам считает балл по `db.subjects[s].dayByN` |
| S2 | **AI-эндпоинты без авторизации и Origin-проверки** | `index.js:40`, `ai.js:153-222` | **P0 / High** | Сторонние лица расходуют квоту и деньги Groq/Anthropic, возможен DoS сервиса | `needUser` (или отдельный лимит для гостей), `sameOrigin`, лимит на пользователя, дневной бюджет токенов |
| S3 | **Раскрытый ранее API-ключ Groq** | `PROJECT_SAIDJAFAR_MMT.md` §6 | **P0** | Злоупотребление ключом | Отозвать и выпустить новый ключ в консоли Groq |
| S4 | Ответы тестов частей отдаются клиенту | `api.js:58-66` | P1 | Ответы видны в DevTools (усиливает S1) | Отдавать вопросы без `correct`; проверять через `POST /api/days/:n/check` |
| S5 | Нет HTTPS и security-заголовков (CSP, HSTS, X-Frame-Options, Referrer-Policy) | `index.js` | P1 (при деплое) | Перехват cookie в открытых Wi-Fi, clickjacking | Reverse proxy с TLS (Caddy/Nginx), `helmet` или ручные заголовки |
| S6 | Блокирующий `scryptSync` | `auth.js:17,24` | P1 | ~50–100 мс CPU на вход; поток запросов на `/login` блокирует весь сервер (rate-limit учитывает связку IP+логин, перебор логинов не ограничен) | `crypto.scrypt` (асинхронный) + rate-limit на IP без учёта логина |
| S7 | Rate-limit и блокировки в памяти; `hits`/`lastV` не очищаются | `ai.js:43`, `olympiad.js:221` | P2 | Рост памяти; сброс при рестарте | Периодическая очистка или Redis |
| S8 | Перечисление пользователей по времени ответа (нет scrypt для несуществующего логина) | `auth.js:116-117` | P3 | Можно узнать, существует ли логин | Выполнять фиктивный scrypt |
| S9 | Любой teacher ставит вердикт и смотрит снимки любой олимпиады | `olympiad.js:249-273` | P2 | Нарушение принципа наименьших привилегий | Проверять `o.created_by === req.user.id || admin` |
| S10 | Скрипты с CDN без SRI | `home.html:99`, `labs/*/01_head.html`, `proctor.js:10` | P2 | Компрометация CDN = XSS на сайте | Перенести в `vendor/` или добавить `integrity` |
| S11 | Снимки камеры несовершеннолетних хранятся бессрочно, нет политики конфиденциальности | `violations.snapshot` | P1 (юридически) | Риски регулирования ПДн | Срок хранения (например, 30 дней), согласие, текст политики |
| S12 | Прокторинг полностью на клиенте | `proctor.js` | P3 (by design) | Обходится | Явно позиционировать как сдерживающую меру |
| S13 | Сессии не ротируются; нет «выйти на всех устройствах» | `auth.js` | P3 | Долгий доступ украденной cookie | Удалять старые сессии при смене роли, добавить список сессий |
| S14 | `/api/ai/voice` принимает до 8 МБ от анонима | `ai.js:159` | P2 | Нагрузка, расход квоты Whisper | Авторизация, лимит 2–3 МБ |

## 12.5 Что сделано хорошо

- В БД хранится хеш токена сессии, а не сам токен.
- `timingSafeEqual` при проверке пароля.
- Безопасный редирект `safeNext` (`pages.js:29`): регулярное выражение `^\/(?!\/)` защищает от open redirect.
- Проверка JPEG при загрузке снимков: размер, сигнатура, строгий regex data-URL.
- Защита промпта оценки от инъекций (см. [§10.4](10_ai.md)).
- `app.disable("x-powered-by")`, `trust proxy` только для loopback (`index.js:28-29`).
- Секреты только в `.env` (права 600), не в коде.
