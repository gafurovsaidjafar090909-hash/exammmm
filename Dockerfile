# IlmuAmal.tj — FastAPI. Барои Coolify ва ҳар сервери Docker.
#   docker build -t ilmuamal .
#   docker run -p 8011:8011 --env-file .env -v ilmuamal-data:/app/data ilmuamal
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1 \
    HOST=0.0.0.0 PORT=8011 FORWARDED_ALLOW_IPS=* NODE_ENV=production

WORKDIR /app

COPY requirements.txt .
RUN pip install --retries 10 --timeout 120 -r requirements.txt

COPY app ./app
COPY content ./content
COPY tools ./tools

# Овози тоҷикӣ (модели Meta MMS, ~114 МБ) — дар git нест, ҳангоми сохтан боргирӣ мешавад.
# Агар интернет набошад, сайт бе он кор мекунад (овози браузер). Хомӯш: --build-arg TTS=0
ARG TTS=1
RUN mkdir -p /app/data/tts && if [ "$TTS" = "1" ]; then \
      python -c "import urllib.request as u; \
u.urlretrieve('https://huggingface.co/facebook/mms-tts-tgk/resolve/main/vocab.json', '/app/data/tts/vocab.json'); \
u.urlretrieve('https://huggingface.co/Safar-2009-tj/mms-tts-tgk-onnx/resolve/main/model.onnx', '/app/data/tts/model.onnx')" \
      || (echo 'TTS: модел боргирӣ нашуд — овози браузер истифода мешавад' && rm -f /app/data/tts/*); fi

# База (корбарон, натиҷаҳо) дар /app/data/omuz.db — дар Coolify ин папкаро ҳамчун Persistent Storage пайваст кунед
VOLUME ["/app/data"]
EXPOSE 8011

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD python -c "import urllib.request,os; urllib.request.urlopen('http://127.0.0.1:%s/api/stats' % os.environ.get('PORT','8011'), timeout=4)"

CMD ["python", "-m", "app"]
