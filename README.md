# IlmuAmal.tj — курси ММТ: химия ва физика (FastAPI)

Сайти тайёрӣ ба имтиҳони ММТ: лексияҳо, тестҳо, олимпиадаҳо, рейтинг, лабораторияҳои 3D ва Муаллими AI бо овози тоҷикӣ.
Сервер — **FastAPI** (Python), саҳифаҳо — шаблонҳои Jinja2, база — SQLite.

## Оғоз

```bash
python3 -m venv .venv                       # як бор
.venv/bin/pip install -r requirements.txt   # як бор
cp .env.example .env                        # калиди AI-ро гузоред
.venv/bin/python -m app                     # → http://127.0.0.1:8011
```

- Ҳангоми навиштани код (худаш аз нав оғоз мешавад): `.venv/bin/uvicorn app.main:app --reload --port 8011`
- Порти дигар: `PORT=3000 .venv/bin/python -m app` · барои шабака: `HOST=0.0.0.0 .venv/bin/python -m app`
- Ҳуҷҷати API (Swagger): http://127.0.0.1:8011/api/docs

### Муаллими AI

Калид дар `.env`:

```
GROQ_API_KEY=gsk_...           # ройгон: https://console.groq.com/keys
# ANTHROPIC_API_KEY=sk-ant-... # ё Claude (тоҷикиро беҳтар медонад)
```

### Овози тоҷикӣ

Модели Meta MMS (114 МБ) дар git нест — як бор боргирӣ кунед. Бе модел сайт кор мекунад, танҳо овози браузер истифода мешавад.

```bash
mkdir -p data/tts
curl -L -o data/tts/model.onnx https://huggingface.co/Safar-2009-tj/mms-tts-tgk-onnx/resolve/main/model.onnx
curl -L -o data/tts/vocab.json https://huggingface.co/facebook/mms-tts-tgk/resolve/main/vocab.json
```
Иҷозатномаи модел: CC-BY-NC 4.0 (истифодаи ғайритиҷоратӣ).

Овози муаллим мардона аст. Ғафсиаш: `TTS_PITCH` (пешфарз 0.86, 1.0 — овози аслии модел, камтар — ғафстар).
Дар хостинг `main.py` моделро ҳангоми оғоз худаш боргирӣ мекунад (хомӯш: `TTS_DOWNLOAD=0`).

### Барномаи мобилӣ

Коди Flutter дар `mobile/`. Барномаҳо (Android, macOS, iPhone) худи сайтро мекушоянд; дар охири саҳифаи асосӣ скачат мешаванд. Технологияҳо: [docs/STACK.md](docs/STACK.md).

```bash
tools/build_mobile.sh https://суроғаи-сайт   # → app/static/download/IlmuAmal.apk
tools/build_macos.sh https://суроғаи-сайт    # → app/static/download/IlmuAmal.dmg
python3 tools/build_ios.py https://суроғаи-сайт   # iPhone → IlmuAmal.mobileconfig
```

Суроға ба дохили APK навишта мешавад: ҳангоми иваз шудани домен аз нав созед. Калиди имзоро (`mobile/android/key.properties`) гум накунед.

## Фармонҳо

| Кор | Фармон |
|---|---|
| Санҷиши ҳамаи `content/*.json` | `.venv/bin/python tools/check_content.py` |
| Сохтани қисм аз `content_src/phys/32.txt` | `.venv/bin/python tools/build_content.py phys 32` |
| Ҳамаи қисмҳои фан | `.venv/bin/python tools/build_content.py chem all` |
| Сохтани лабораторияҳои 3D (ҳама / як) | `.venv/bin/python tools/build_labs.py` · `… build_labs.py chem` |
| Корбарро админ кардан | `.venv/bin/python tools/make_admin.py <логин>` ё `ADMIN_LOGIN` + `ADMIN_PASSWORD` дар `.env` / Coolify |

Сервер мундариҷаро ҳангоми оғоз месанҷад ва ба хотира бор мекунад. Пас аз тағйири мундариҷа серверро аз нав оғоз кунед.

## Сохтор

```
app/                      FastAPI
├── main.py               нуқтаи вуруд: барнома, middleware, хатоҳо, пайвасти роутерҳо
├── __main__.py           python -m app (uvicorn)
├── config.py             роҳҳо ва .env
├── db.py                 SQLite (data/omuz.db)
├── util.py               ёрирасонҳо (хатои API, JSON, IP)
├── routers/
│   ├── api.py            /api/modules, /api/days, /api/stats, /api/models3d, /api/lab
│   ├── auth.py           /api/auth (воридшавӣ, бақайдгирӣ), /api/admin
│   ├── ai.py             /api/ai (чат, овоз → матн, матн → овоз)
│   ├── olympiad.py       /api/olympiads (олимпиадаҳо, назорат, баҳои AI)
│   ├── profile.py        /api/me, /api/rating
│   ├── pages.py          саҳифаҳои HTML
│   └── static.py         /static (gzip ва кэш)
├── services/
│   ├── content.py        санҷиш ва боркунии content/*.json
│   └── tts.py            овози тоҷикӣ (ONNX)
├── templates/            шаблонҳои Jinja2
└── static/               CSS, JS, расмҳо, лабораторияҳои сохташуда (lab/, physlab/, flamelab/ — дастӣ тағйир надиҳед)
content/                  мундариҷаи курс (химия; physics/ — физика)
content_src/              матни кӯтоҳи қисмҳо → tools/build_content.py → content/
labs/                     коди лабораторияҳои 3D → tools/build_labs.py → app/static/
tools/                    асбобҳо (Python)
docs/                     ҳуҷҷатҳои лоиҳа
data/                     база ва модели овоз (дар git нест)
```
