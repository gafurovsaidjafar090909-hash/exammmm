# 15–16. Сторонние интеграции, DevOps и инфраструктура

[← К оглавлению](../../PROJECT_TECHNICAL_DOCUMENTATION_RU.md)

## 15. Сторонние интеграции

| Интеграция | Тип | Где | Статус |
|---|---|---|---|
| Groq Cloud (LLM + Whisper) | AI API, серверная | `server/ai.js` | ✅ активна |
| Anthropic Claude | AI API, серверная | `server/ai.js` | 🟡 настроена как запасная, неактивна |
| jsDelivr / unpkg CDN | браузерная загрузка библиотек | `home.html`, `labs/*/01_head.html`, `proctor.js` | ✅ |
| Google Storage (модель MediaPipe) | фолбэк загрузки модели | `proctor.js:11` | ✅ фолбэк |
| Google Fonts | шрифты | `base.html` | ✅ |
| Платежи, Email, SMS, Telegram, Push, облачное хранилище, вебхуки | — | — | ❌ отсутствуют |

### Groq
- **Подключение:** `new Groq()` читает `GROQ_API_KEY` из окружения. Клиент создаётся лениво при первом вызове (`groq ??= new Groq()`).
- **Бизнес-логика:** чат, оценка ответов, распознавание речи (см. [§10](10_ai.md)).
- **Ошибки:** по классам SDK (`Groq.AuthenticationError`, `RateLimitError`, `APIConnectionError`, `APIError`). Пользователь получает понятное сообщение, сервер не падает. В `gradeOpen` любая ошибка даёт `null`, после чего срабатывает фолбэк.
- **Безопасность:** ключ хранится только на сервере, браузер его не видит. Однако прокси-эндпоинты открыты анонимно (см. [§12](12_security.md), S2).
- **Тайм-ауты и ретраи:** по умолчанию SDK (явно не настроены).

### Anthropic
- Тот же паттерн. Переключение через `AI_PROVIDER=claude`. Модель задана в коде (`MODEL = "claude-opus-5-5"`), через `.env` её поменять нельзя, в отличие от `GROQ_MODEL`.

### CDN
- **Фолбэки:** физическая лаборатория: `vendor` → jsDelivr → unpkg. Прокторинг: `vendor` → CDN. Химическая лаборатория и главная страница **зависят только от CDN**: без интернета 3D на них не загрузится.
- **Риски:** нет SRI; утечка IP пользователей третьим лицам (Google Fonts); недоступность CDN в отдельных регионах.

---

## 16. DevOps и инфраструктура

### 16.1 Текущее состояние

| Элемент | Статус |
|---|---|
| Docker / Compose / контейнеры / volumes / networks | ❌ нет файлов |
| Nginx / reverse proxy | ❌ (но код готов к нему: `trust proxy loopback`, `X-Accel-Buffering`) |
| Uvicorn / Gunicorn | ❌ (Python-версия в архиве); вместо них — `node server/index.js` |
| Домен, DNS, SSL/TLS | ❌ (📝 в планах `PROJECT_SAIDJAFAR_MMT.md` §6) |
| CI/CD (GitHub Actions / GitLab CI) | ❌; проект **не в git** (`git status`: not a git repository) |
| Environment | `.env` (dev); `NODE_ENV=production` включает только кеш шаблонов |
| Логирование | `console.log/error` в stdout |
| Мониторинг, health check | ❌ (можно использовать `GET /api/stats` как простой health-check) |
| Бэкап и восстановление | ❌ |
| Менеджер процессов | ❌ (в dev используется `node --watch`) |

### 16.2 Значимые конфигурационные файлы

| Файл | Зачем |
|---|---|
| `mmt/package.json` | скрипты запуска и сборки, ESM (`"type": "module"`), версия Node |
| `mmt/.env` | `GROQ_API_KEY`, `GROQ_MODEL`, `ANTHROPIC_API_KEY`, `AI_PROVIDER` |
| `mmt/.gitignore` | не коммитить `.env`, `node_modules/`, `data/` |
| Переменные без файла | `PORT` (8011), `HOST` (127.0.0.1), `OMUZ_DB`, `NODE_ENV`, `GROQ_STT_MODEL`, `ANTHROPIC_AUTH_TOKEN` |

### 16.3 Текущая инфраструктура

```mermaid
flowchart LR
  U["Браузер на том же компьютере"] -->|http://127.0.0.1:8011| N["node server/index.js<br/>(один процесс)"]
  N --> F[("mmt/data/omuz.db<br/>SQLite WAL")]
  N --> C[("mmt/content/*.json")]
  N -->|HTTPS| G["Groq API"]
  U -->|HTTPS| CDN["jsDelivr / Google Fonts"]
```

### 16.4 Рекомендуемая production-инфраструктура (предложение)

```mermaid
flowchart LR
  U["Пользователи"] -->|HTTPS 443| P["Caddy / Nginx<br/>TLS (Let's Encrypt), gzip,<br/>кеш /static, rate limit"]
  P -->|http://127.0.0.1:8011| N["Node.js под systemd / PM2<br/>NODE_ENV=production"]
  N --> F[("data/omuz.db")]
  F -->|"sqlite3 .backup / Litestream"| B[("Бэкапы: S3 / другой сервер")]
  N --> G["Groq API"]
  M["Uptime-мониторинг"] -->|GET /api/stats| P
```

### 16.5 Локальный запуск (на основе существующей конфигурации)

```bash
# 1. Node.js ≥ 20.12 (рекомендуется 22+ или 24; node:sqlite стабилен в новых версиях)
node -v

# 2. Зависимости
cd mmt
npm install

# 3. Ключи
cp .env.example .env
# вписать GROQ_API_KEY=... (без ключа сайт работает, AI отключён)

# 4. Проверка контента (необязательно)
npm run check

# 5. Сборка 3D-лабораторий (готовые файлы уже лежат в app/static; нужно после правок labs/*/src)
npm run build:labs

# 6. Запуск
npm start              # или npm run dev (перезапуск при изменении .js)
# → http://127.0.0.1:8011   (PORT=3000 / HOST=0.0.0.0 для другого порта или доступа из сети)

# 7. Первый администратор: зарегистрироваться на сайте, затем
npm run make-admin -- <ваш_логин>
```
База `data/omuz.db` и все таблицы создаются автоматически при первом старте.

### 16.6 Развёртывание на production-сервере (пошагово, предлагаемый вариант)

> Конфигурации production в проекте нет. Ниже приведён минимальный корректный вариант на основе текущего кода. **Недостающие параметры:** домен, провайдер VPS, ОС сервера, политика бэкапов, e-mail для Let's Encrypt.

1. **Сервер:** VPS с Ubuntu 24.04, 1–2 vCPU, 1–2 ГБ RAM.
2. **Node.js 24 LTS** (например, через NodeSource), пользователь `omuz` без sudo.
3. **Код:** сначала завести git-репозиторий и скопировать проект (`rsync`/`git clone`) в `/srv/omuz/mmt` **без** `.env` и `data/`.
4. `npm ci --omit=dev`; создать `/srv/omuz/mmt/.env` с **новым** ключом Groq, права `chmod 600`.
5. **systemd** (`/etc/systemd/system/omuz.service`):
   ```ini
   [Service]
   User=omuz
   WorkingDirectory=/srv/omuz/mmt
   Environment=NODE_ENV=production PORT=8011 HOST=127.0.0.1
   ExecStart=/usr/bin/node server/index.js
   Restart=always
   ```
6. **Caddy** (TLS автоматически):
   ```
   example.tj {
     encode gzip zstd
     reverse_proxy 127.0.0.1:8011 { flush_interval -1 }   # для стриминга AI
     header { Strict-Transport-Security "max-age=31536000"; X-Frame-Options DENY; X-Content-Type-Options nosniff }
   }
   ```
   `trust proxy loopback` уже настроен, поэтому `req.secure` станет `true`, и cookie получит флаг `Secure`.
7. **DNS:** A-запись домена → IP сервера.
8. **Бэкап:** cron `sqlite3 data/omuz.db ".backup /backups/omuz-$(date +%F).db"` ежедневно, хранить копии на другом сервере. Альтернатива — Litestream.
9. **Перед публичным запуском** закрыть P0 из [§20](19_scaling_improvements.md): S1 (подделка рейтинга), S2 (AI без авторизации), S3 (ротация ключа).
10. **Обновление:** `git pull && npm ci && npm run check && sudo systemctl restart omuz`.
