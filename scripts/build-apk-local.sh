#!/usr/bin/env bash
# Compilación de prueba sin descargar dependencias Gradle (Linux/macOS).
# Necesita JDK 17+, SDK Android 35 y build-tools 35.0.0 ya instalados.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
SDK_DIR=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}
: "${SDK_DIR:?Define ANDROID_HOME con la ruta del SDK Android}"
BUILD="$ROOT/android/app/build/manual"
TOOLS="$SDK_DIR/build-tools/35.0.0"
ANDROID_JAR="$SDK_DIR/platforms/android-35/android.jar"
mkdir -p "$BUILD" "$BUILD/generated/com/nucita/game" "$BUILD/classes" "$BUILD/dex"
cd "$ROOT"
npm run android:sync
python3 - "$ROOT" "$BUILD" <<'PY'
import json, pathlib, sys, xml.etree.ElementTree as ET
root, out = map(pathlib.Path, sys.argv[1:])
ET.register_namespace('android', 'http://schemas.android.com/apk/res/android')
tree = ET.parse(root/'android/app/src/main/AndroidManifest.xml')
tree.getroot().set('package', 'com.nucita.game')
tree.write(out/'AndroidManifest.xml', encoding='utf-8', xml_declaration=True)
(out/'generated/com/nucita/game/BuildConfig.java').write_text('package com.nucita.game; public final class BuildConfig { public static final boolean DEBUG = true; }')
PY
VERSION=$(node -p "JSON.parse(require('fs').readFileSync('package.json','utf8')).version")
VERSION_CODE=$(node -p "JSON.parse(require('fs').readFileSync('package.json','utf8')).version.split('.').reduce((a,n)=>a*100+Number(n),0)")
"$TOOLS/aapt2" compile --dir "$ROOT/android/app/src/main/res" -o "$BUILD/resources.zip"
"$TOOLS/aapt2" link -o "$BUILD/unsigned.apk" --manifest "$BUILD/AndroidManifest.xml" -I "$ANDROID_JAR" --java "$BUILD/generated" --min-sdk-version 26 --target-sdk-version 35 --version-code "$VERSION_CODE" --version-name "$VERSION" "$BUILD/resources.zip"
javac -source 17 -target 17 -classpath "$ANDROID_JAR" -d "$BUILD/classes" "$ROOT/android/app/src/main/java/com/nucita/game/MainActivity.java" "$BUILD/generated/com/nucita/game/BuildConfig.java"
jar --create --file "$BUILD/classes.jar" -C "$BUILD/classes" .
"$TOOLS/d8" --lib "$ANDROID_JAR" --min-api 26 --output "$BUILD/dex" "$BUILD/classes.jar"
python3 - "$ROOT" "$BUILD" <<'PY'
import pathlib,sys,zipfile
root,out=map(pathlib.Path,sys.argv[1:])
with zipfile.ZipFile(out/'unsigned.apk','a',zipfile.ZIP_DEFLATED) as apk:
    apk.write(out/'dex/classes.dex','classes.dex')
    assets=root/'android/app/src/main/assets'
    for file in assets.rglob('*'):
        if file.is_file(): apk.write(file,'assets/'+str(file.relative_to(assets)))
PY
SIGNING_FILE="$BUILD/nucita-debug.keystore"
if [ ! -f "$SIGNING_FILE" ]; then
  keytool -genkeypair -keystore "$SIGNING_FILE" -storepass android -keypass android -alias androiddebugkey -dname 'CN=Android Debug,O=Android,C=US' -keyalg RSA -keysize 2048 -validity 10000
fi
"$TOOLS/zipalign" -f -p 4 "$BUILD/unsigned.apk" "$BUILD/aligned.apk"
mkdir -p "$ROOT/android/app/build/outputs/apk/debug"
APK="$ROOT/android/app/build/outputs/apk/debug/app-debug.apk"
"$TOOLS/apksigner" sign --ks "$SIGNING_FILE" --ks-key-alias androiddebugkey --ks-pass pass:android --key-pass pass:android --out "$APK" "$BUILD/aligned.apk"
"$TOOLS/apksigner" verify --verbose "$APK"
echo "APK de prueba generado: $APK"
