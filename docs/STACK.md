# IlmuAmal.tj — технологияҳо

Дар ин ҳуҷҷат ҳамаи технологияҳои лоиҳа, вазифаи ҳар яке ва ҷои онҳо дар код навишта шудааст.
Ҳолат: 2026-12-19. Сайт: **https://ilmuamal.unity.tj**.

**Кӯтоҳ:** як сервери Python (FastAPI) бо пойгоҳи SQLite. Саҳифаҳо дар сервер сохта мешаванд (Jinja2), интерфейс бо JavaScript-и оддӣ ва 3D бо Three.js аст. AI тавассути Groq кор мекунад. Сайт дар Docker ва Coolify меистад. Барномаҳои Android ва macOS худи сайтро мекушоянд.

---

## 1. Он чи **истифода намешавад**

Ин технологияҳо дар лоиҳа **нестанд**. Ҳоло лозим ҳам нестанд, чунки ҳамааш дар як сервер ва як файли пойгоҳ кор мекунад.

| Технология | Барои чӣ мешавад | Дар IlmuAmal чӣ ҷои онро мегирад |
|---|---|---|
| **Redis** | Кеш, маҳдудияти дархостҳо, сессияҳо | Сессияҳо дар SQLite, маҳдудиятҳо дар хотираи худи сервер |
| **Celery** (ва RabbitMQ) | Корҳои дароз дар пасзамина | Корҳои дароз (санҷиши AI) мустақиман бо `async` иҷро мешаванд. Боргирии модели овоз бо `threading` аст |
| **nginx** | Прокси, HTTPS, файлҳои статикӣ | Проксии Coolify (пешфарз Traefik) https-ро медиҳад. Файлҳои статикиро худи FastAPI бо gzip мефиристад |
| **PostgreSQL / MySQL** | Пойгоҳи калон | **SQLite**, як файл: `data/omuz.db` |
| **React, Vue, Next.js** | Интерфейс | HTML, CSS ва JavaScript-и оддӣ (бе фреймворк) |
| **Node.js / npm** | Сервери JavaScript | Нест. Версияи хеле аввали сайт бо Node.js буд, баъд ба Python гузаронида шуд |
| **WebSocket** | Алоқаи зинда | Ҷавоби AI бо HTTP streaming меояд |
| **Kubernetes, docker-compose** | Якчанд контейнер | Як контейнер |
| **CI (GitHub Actions)** | Санҷиши худкор ҳангоми push | Нест. Coolify пас аз push худаш нав мекунад |

**Кай лозим мешаванд:** вақте ки корбарон даҳҳо ҳазор шаванд ва як сервер кифоя накунад. Он вақт: PostgreSQL ба ҷои SQLite, Redis барои маҳдудиятҳо ва қулфҳо, ва якчанд нусхаи сервер. Ҳоло ин танҳо мураккабӣ ва хароҷот илова мекунад.

---

## 2. Сервер (backend)

| Технология | Версия | Вазифа | Дар куҷо |
|---|---|---|---|
| **Python** | 3.12 (Docker) | Забони сервер | ҳамаи `app/` |
| **FastAPI** | 0.167 | Веб-фреймворк: API, саҳифаҳо, хатоҳо | `app/main.py`, `app/routers/` |
| **Uvicorn** | 0.56 (`[standard]`: uvloop, httptools) | Сервери ASGI, ки FastAPI-ро иҷро мекунад | `app/__main__.py`, `main.py` |
| **Jinja2** | 3.1 | Шаблонҳои HTML (саҳифаҳо дар сервер сохта мешаванд) | `app/templates/`, `app/routers/pages.py` |
| **SQLite** | дохилии Python (`sqlite3`) | Пойгоҳ: корбарон, сессияҳо, олимпиадаҳо, натиҷаҳо, фаъолият, вайронкуниҳо. Ҳолати WAL, як пайваст бо қулф | `app/db.py`, `data/omuz.db` |
| **groq** | 1.7 | AI-и асосӣ: чат, санҷиши ҷавобҳои олимпиада, овоз → матн | `app/routers/ai.py` |
| **anthropic** | 2.20 | AI-и захиравӣ (Claude), агар `AI_PROVIDER=claude` бошад | `app/routers/ai.py` |
| **onnxruntime** + **numpy** | 1.32 / 2.5 | Овози тоҷикии муаллим (матн → овоз) дар худи сервер | `app/services/tts.py` |

Ҳамагӣ **7 пакет** (`requirements.txt`). Чизҳои дигар аз китобхонаи стандартии Python ҳастанд: `sqlite3`, `hashlib`, `secrets`, `gzip`, `threading`, `wave`, `plistlib`.

### Чӣ тавр корҳо иҷро мешаванд

| Кор | Чӣ тавр |
|---|---|
| **Парол** | `scrypt` + намаки тасодуфӣ (`hashlib.scrypt`). Парол худаш ҳеҷ ҷо нигоҳ дошта намешавад |
| **Сессия** | Токени тасодуфӣ дар cookie `omuz_sid` (HttpOnly, SameSite=Lax, Secure дар https), 30 рӯз. Дар пойгоҳ танҳо ҳеши SHA-256-и он |
| **Ҳимоя аз CSRF** | Танҳо JSON + санҷиши сарлавҳаи `Origin` |
| **Маҳдудиятҳо** | Воридшавӣ: 10 кӯшиш дар 15 дақиқа. AI: 20 паём дар як дақиқа аз як IP. Дар хотираи сервер (бе Redis) |
| **Нақшҳо** | `student`, `teacher`, `admin`. Админи аввал: `ADMIN_LOGIN` + `ADMIN_PASSWORD` дар Coolify (ҳангоми оғоз сохта мешавад; пароли ҳамин корбар низ аз ин ҷо иваз мешавад) ё `python tools/make_admin.py <логин>` |
| **Мундариҷаи курс** | Файлҳои JSON дар `content/`. Ҳангоми оғоз санҷида ва ба хотира бор мешаванд: агар хато бошад, сервер сар намешавад |
| **Файлҳои статикӣ** | `app/routers/static.py`: gzip, ETag, кеши як сола барои файлҳои версиядор (`?v=…`) |
| **Ҷавоби AI** | Streaming (матн қисм ба қисм меояд). Санҷиш, ки ҷавоб ба ӯзбекӣ наравад |
| **Овози муаллим** | Модели Meta MMS-TTS барои тоҷикӣ (VITS, ONNX, 114 МБ, CC-BY-NC 4.0). Овоз мардона ва ғафс аст (`TTS_PITCH=0.86`). Кеш: 300 ҷумлаи охирин |
| **Овоз → матн** | Whisper (`whisper-large-v3`) дар Groq, тоҷикӣ ва русӣ |

### Моделҳои AI

| Вазифа | Модел | Танзим |
|---|---|---|
| Чат ва санҷиши олимпиада | `openai/gpt-oss-120b` дар Groq | `GROQ_MODEL` |
| Овоз → матн | `whisper-large-v3` дар Groq | `GROQ_STT_MODEL` |
| Захира | `claude-opus-5-5` (Anthropic) | `ANTHROPIC_API_KEY`, `AI_PROVIDER=claude` |
| Матн → овоз | Meta MMS-TTS (тоҷикӣ), дар худи сервер | `TTS_PITCH`, `TTS_SPEED` |

Калидҳо дар файли `.env` ҳастанд (намуна: `.env.example`) ва дар Coolify дар Environment Variables. Ба git намераванд.

---

## 3. Интерфейс (frontend)

| Технология | Вазифа | Дар куҷо |
|---|---|---|
| **HTML + CSS + JavaScript** (бе фреймворк) | Ҳамаи саҳифаҳо | `app/templates/`, `app/static/css/`, `app/static/js/` |
| **Three.js** | 3D: лабораторияҳо ва модели саҳифаи асосӣ | r160 (химия), r147 (шӯъла ва pH), r128 (физика), r149 (саҳифаи асосӣ) |
| **MediaPipe Face Landmarker** (`tasks-vision` 0.10.14) | Назорати олимпиада бо камера. Таҳлил дар браузери хонанда, видео ба сервер намеравад | `app/static/js/proctor.js`, `app/static/vendor/mediapipe/` |
| **Шрифтҳо** (Google Fonts) | Geist, Inter, Literata, Caveat | `app/templates/base.html` |
| **Web Speech API** | Овози браузер, агар модели тоҷикӣ набошад | `app/static/js/aichat.js` |
| **MediaRecorder** | Сабти саволи овозӣ | `app/static/js/aipage.js` |

Забонҳо: тоҷикӣ ва русӣ (`app/static/js/common.js`). Мавзӯъ: равшан ва торик. Режими тахтаи синф: ҳарфҳои калон ва экрани пурра.

### Лабораторияҳои 3D
Ҳар лаборатория як файли HTML аст, ки аз қисмҳо сохта мешавад:

| Лаборатория | Манбаъ | Натиҷа | Суроға |
|---|---|---|---|
| Химия | `labs/chem/src/` | `app/static/lab/index.html` | `/lab` |
| Физика | `labs/phys/src/` | `app/static/physlab/index.html` | `/physics/lab` |
| Шӯъла ва pH | `labs/flame/src/` | `app/static/flamelab/index.html` | `/lab/flame` |

Сохтан: `python tools/build_labs.py`. Файлҳои `app/static/lab/…`-ро дастӣ иваз накунед.

---

## 4. Хостинг ва навсозӣ

| Технология | Вазифа |
|---|---|
| **GitHub** | Код (`main`) |
| **Coolify** v4.7 | Сайтро аз GitHub мегирад, месозад ва сар медиҳад |
| **Docker** (`python:3.12-slim`) | Контейнери сайт: `Dockerfile`. Ҳангоми сохтан модели овозро ҳам боргирӣ мекунад |
| **Проксии Coolify** (пешфарз Traefik) | Домен, HTTPS (Let's Encrypt), HTTP/3 |
| **Persistent Storage** | Папкаи `/app/data` (пойгоҳ ва модели овоз). Бе он ҳангоми навсозӣ маълумот нест мешавад |
| `railpack.json`, `Procfile` | Роҳи дигари сохтан, агар Coolify на бо Dockerfile созад (`python main.py`) |

**Навсозӣ:** push ба `main` → Coolify худаш нав мекунад (ё дар Coolify **Redeploy**).
**Санҷиши саломатӣ:** Docker ҳар 30 сония `/api/stats`-ро мепурсад.

---

## 5. Барномаҳо

Ҳамаи барномаҳо **худи сайтро** мекушоянд. Экранҳои алоҳида надоранд, пас ҳар тағйири сайт фавран дар барнома ҳам ҳаст.

| Платформа | Технология | Файл дар сайт | Сохтан |
|---|---|---|---|
| **Android** 7+ | Flutter 3.50 (Dart) + `webview_flutter`, `permission_handler`, `url_launcher`. Android SDK 36, JDK 17, Gradle | `IlmuAmal.apk` | `tools/build_mobile.sh https://ilmuamal.unity.tj` |
| **macOS** 12.3+ | Swift + WKWebView (бе Xcode, танҳо Command Line Tools). Барои Apple Silicon ва Intel | `IlmuAmal.dmg` | `tools/build_macos.sh https://ilmuamal.unity.tj` |
| **iPhone / iPad** | Профили Web Clip (`.mobileconfig`) ё «Поделиться» → «На экран „Домой“». Сайт `manifest.json` дорад | `IlmuAmal.mobileconfig` | `python3 tools/build_ios.py https://ilmuamal.unity.tj` |

- **Имзо:** APK бо калиди худи лоиҳа имзо мешавад (`mobile/android/key.properties`, ба git намеравад). DMG ва профил имзои Apple надоранд: бори аввал macOS ва iPhone огоҳӣ медиҳанд.
- **Дар дохили барнома** сайт бахши «скачат кардани барнома»-ро пинҳон мекунад (бо нишонаи `IlmuAmalApp` дар User-Agent).
- Барои App Store ва Play Market: ҳисоби Apple Developer (99 доллар дар як сол) ва Google Play (25 доллар як бор). Ҳоло лозим нест, чунки барномаҳо аз худи сайт дода мешаванд.

---

## 6. Асбобҳо

| Фармон | Вазифа |
|---|---|
| `.venv/bin/python -m app` | Сервер дар компютер → http://127.0.0.1:8011 |
| `python tools/check_content.py` | Санҷиши ҳамаи `content/*.json` |
| `python tools/build_content.py phys 32` | Сохтани қисм аз матни `content_src/` |
| `python tools/build_labs.py` | Сохтани лабораторияҳои 3D |
| `python tools/make_admin.py <логин>` | Корбарро админ кардан |
| `tools/build_mobile.sh`, `tools/build_macos.sh`, `tools/build_ios.py` | Барномаҳо → `app/static/download/` |

---

## 7. Сохтори папкаҳо

```
exammm/
├── app/                 сервер (FastAPI)
│   ├── main.py          барнома, хатоҳо, пайвасти роутерҳо
│   ├── db.py            SQLite
│   ├── routers/         auth, api, ai, olympiad, profile, pages, static
│   ├── services/        мундариҷа, овози тоҷикӣ
│   ├── templates/       саҳифаҳо (Jinja2)
│   └── static/          CSS, JS, расмҳо, лабораторияҳои сохташуда, download/ (барномаҳо)
├── content/             курс: химия, physics/, lab.json, models3d.json
├── content_src/         матни аслии дарсҳо
├── labs/                манбаи лабораторияҳои 3D
├── mobile/              барномаи Android (Flutter) ва macOS (Swift)
├── tools/               асбобҳои сохтан ва санҷиш
├── docs/                ҳуҷҷатҳо
├── data/                пойгоҳ ва модели овоз (дар git нест)
├── Dockerfile           контейнер барои Coolify
└── main.py              оғоз дар хостинг
```

---

## 8. Маҳдудиятҳои маълум

| Чӣ | Чаро муҳим | Кай бояд ислоҳ кард |
|---|---|---|
| Як сервер ва як файли SQLite | Барои садҳо ва ҳазорҳо корбар кифоя, барои даҳҳо ҳазор не | Ҳангоми афзоиш: PostgreSQL ва Redis |
| Маҳдудиятҳо дар хотираи сервер | Пас аз аз нав оғоз сифр мешаванд, бо якчанд сервер кор намекунанд | Ҳамроҳи Redis |
| Нусхаи эҳтиётии `omuz.db` нест | Агар диск вайрон шавад, корбарон нест мешаванд | Ҳозир: нусхаи ҳаррӯза дар Coolify (Backups) ё ба ҷои дигар |
| Санҷишҳои худкор кам | Хатоҳо пас аз тағйир пайдо мешаванд | Тестҳо барои олимпиада ва натиҷаҳо |
| Се версияи Three.js | Нигоҳдорӣ душвортар | Тадриҷан ба як версия |
| Модели овоз CC-BY-NC | Истифодаи тиҷоратӣ манъ аст | Агар сайт пулакӣ шавад, модели дигар |
