# IlmuAmal — барнома барои Android ва macOS

Барнома **худи сайтро** мекушояд (https://ilmuamal.unity.tj), ҳамон тавр, ки дар браузер. Экранҳои алоҳида надорад.

- `lib/main.dart`, `lib/site.dart` — Android (Flutter + WebView)
- `macos_app/main.swift` — macOS (Swift + WKWebView)
- iPhone: аз сайт профили нишона (`tools/build_ios.py`) ё «Поделиться» → «На экран „Домой“»

```bash
../tools/build_mobile.sh https://ilmuamal.unity.tj   # → app/static/download/IlmuAmal.apk
../tools/build_macos.sh  https://ilmuamal.unity.tj   # → app/static/download/IlmuAmal.dmg
```

Ҳангоми версияи нав `version` дар `pubspec.yaml`-ро зиёд кунед. **Калиди имзо** (`android/key.properties` → `~/development/keys`) ба git намеравад:
агар гум шавад, версияи навро аз болои версияи кӯҳна насб кардан намешавад.
