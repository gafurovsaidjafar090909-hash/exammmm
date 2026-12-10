# IlmuAmal.tj — курси ММТ: химия ва физика (Node.js)

## Оғоз

```bash
cd mmt
npm install        # як бор
npm start          # → http://127.0.0.1:8011
```

`npm run dev` — сервер ҳангоми тағйири код худаш аз нав оғоз мешавад.
Порти дигар: `PORT=3000 npm start`. Барои шабака: `HOST=0.0.0.0 npm start`.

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
