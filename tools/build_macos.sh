#!/bin/sh
# Барномаи macOS → сайт (app/static/download/IlmuAmal.dmg).
#   tools/build_macos.sh https://суроғаи-сайт
# Танҳо Command Line Tools лозим аст. Имзои Apple Developer нест: бори аввал корбар иҷозат медиҳад.
set -e
API="${1:?Суроғаи сайтро нависед}"
cd "$(dirname "$0")/../mobile/macos_app"
T=$(mktemp -d); A="$T/dmg/IlmuAmal.app"
mkdir -p "$A/Contents/MacOS" "$A/Contents/Resources" "$T/i.iconset" ../../app/static/download
for a in arm64 x86_64; do swiftc -O -target $a-apple-macos12.3 main.swift -o "$T/$a"; done
lipo -create "$T/arm64" "$T/x86_64" -output "$A/Contents/MacOS/IlmuAmal"
for s in 16 32 128 256 512; do
  sips -z $s $s icon.png --out "$T/i.iconset/icon_${s}x$s.png" >/dev/null
  sips -z $((s*2)) $((s*2)) icon.png --out "$T/i.iconset/icon_${s}x$s@2x.png" >/dev/null
done
iconutil -c icns "$T/i.iconset" -o "$A/Contents/Resources/AppIcon.icns"
cat > "$A/Contents/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>IlmuAmal</string>
<key>CFBundleExecutable</key><string>IlmuAmal</string>
<key>CFBundleIdentifier</key><string>tj.ilmuamal.mac</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleIconFile</key><string>AppIcon</string>
<key>CFBundleShortVersionString</key><string>1.4.0</string>
<key>CFBundleVersion</key><string>5</string>
<key>LSMinimumSystemVersion</key><string>12.3</string>
<key>NSHighResolutionCapable</key><true/>
<key>NSMicrophoneUsageDescription</key><string>Барои саволи овозӣ ба муаллими AI</string>
<key>NSCameraUsageDescription</key><string>Барои олимпиадаи бо назорат</string>
<key>NSAppTransportSecurity</key><dict><key>NSAllowsArbitraryLoads</key><true/></dict>
<key>IlmuServer</key><string>$API</string>
</dict></plist>
P
plutil -lint "$A/Contents/Info.plist" >/dev/null
codesign --force --deep -s - "$A"
ln -s /Applications "$T/dmg/Applications"
hdiutil create -quiet -ov -volname IlmuAmal -srcfolder "$T/dmg" -format UDZO ../../app/static/download/IlmuAmal.dmg
rm -rf "$T"
ls -la ../../app/static/download/IlmuAmal.dmg
