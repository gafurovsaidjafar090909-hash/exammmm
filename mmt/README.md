# IlmuAmal.tj — курси ММТ: химия ва физика (FastAPI)

## Оғоз (FastAPI — сервери асосӣ)

```bash
cd mmt
python3 -m venv .venv                       # як бор
.venv/bin/pip install -r requirements.txt   # як бор
.venv/bin/python -m backend                 # → http://127.0.0.1:8011
```

**Овози тоҷикии муаллими AI** (модели Meta MMS, 114 МБ — дар git нест, як бор боргирӣ кунед):

```bash
mkdir -p data/tts
curl -L -o data/tts/model.onnx https://huggingface.co/Safar-2009-tj/mms-tts-tgk-onnx/resolve/main/model.onnx
curl -L -o data/tts/vocab.json https://huggingface.co/facebook/mms-tts-tgk/resolve/main/vocab.json
```
Бе модел сайт кор мекунад, танҳо овози браузер истифода мешавад. Иҷозатномаи модел: CC-BY-NC 4.0 (ғайритиҷоратӣ).

Порти дигар: `PORT=3000 .venv/bin/python -m backend`. Барои шабака: `HOST=0.0.0.0 .venv/bin/python -m backend`.
Ҳуҷҷати API (Swagger): http://127.0.0.1:8011/api/docs

| Кор | Фармон |
|---|---|
| Санҷиши ҳамаи `content/*.json` | `.venv/bin/python -m backend.check` |
| Корбарро админ кардан | `.venv/bin/python -m backend.make_admin <логин>` |

Коди сервер дар `backend/` аст: `main.py` (нуқтаи вуруд), `api.py`, `auth.py`, `olympiad.py`, `profile.py`,
`ai.py` (чат, овоз → матн), `tts.py` (овози тоҷикӣ), `pages.py` (шаблонҳои Jinja2), `static.py` (gzip), `db.py`, `content.py`.
Ҳамон база (`data/omuz.db`), ҳамон шаблонҳо ва ҳамон API — браузер фарқро намебинад.

Сервери кӯҳнаи Node (`server/`) ҳоло ҳам кор мекунад (`npm start`), вале ҳардуро дар як порт ҳамзамон сар накунед.
Сохтани мундариҷа ва лабораторияҳо (`tools/`, `npm run build:*`) ҳамоно бо Node аст.

## Муаллими AI

Калидро дар файли `.env` гузоред (нусха аз `.env.example`):

```
GROQ_API_KEY=gsk_...          # ройгон: https://console.groq.com/keys
# ANTHROPIC_API_KEY=sk-ant-... # ё Claude
```

## Мундариҷа

| Кор | Фармон |
|---|---|
| Сохтани қисм аз `content_src/phys/32.txt` | `node tools/build_content.js phys 32` |
| Ҳамаи қисмҳои фан | `node tools/build_content.js chem all` |
| Санҷиши ҳамаи `content/*.json` | `npm run check` |
| Сохтани лабораторияҳои 3D (химия ва физика) | `npm run build:labs` |
| Танҳо химия / танҳо физика | `npm run build:chem` / `npm run build:phys` |

Сервер мундариҷаро ҳангоми оғоз месанҷад ва ба хотира бор мекунад (база лозим нест).
Пас аз тағйири мундариҷа серверро аз нав оғоз кунед.

## Сохтор

```
server/index.js     нуқтаи вуруд (Express)
server/content.js   санҷиш ва боркунии content/*.json
server/api.js       /api/modules, /api/days, /api/stats, /api/models3d, /api/lab
server/ai.js        /api/ai/status, /api/ai/chat (Groq ё Claude)
server/pages.js     саҳифаҳо (шаблонҳои Nunjucks дар app/templates)
labs/chem/src/      коди лабораторияи 3D-и химия (01_head.html + файлҳои JS, mural.jpg)
labs/phys/src/      коди лабораторияи 3D-и физика
app/static/         CSS, JS ва лабораторияҳои сохташуда (lab/, physlab/ — дастӣ тағйир надиҳед)
tools/build_content.js   content_src/*.txt → content/*.json
tools/build_labs.js      labs/*/src → app/static/lab, app/static/physlab
```
