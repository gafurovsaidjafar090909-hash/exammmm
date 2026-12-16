#!/bin/sh
# Барномаи мобилӣ → сайт: APK (Android).
#   tools/build_mobile.sh https://суроғаи-сайт
# Суроға — сервере, ки барнома ба он пайваст мешавад.
set -e
API="${1:?Суроғаи сайтро нависед, масалан: tools/build_mobile.sh https://ilmuamal.tj}"
cd "$(dirname "$0")/../mobile"
python3 tool/sync_content.py
flutter build apk --release --target-platform android-arm,android-arm64 --dart-define=API_URL="$API"
S=../app/static
mkdir -p "$S/download"
cp build/app/outputs/flutter-apk/app-release.apk "$S/download/IlmuAmal.apk"
ls -la "$S/download"
