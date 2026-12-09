#!/usr/bin/env bash
# Local development APK. Official downloads reuse the private Nucita signing key.
set -euo pipefail
NUCITA_ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$NUCITA_ROOT"
npm run android:sync
"$NUCITA_ROOT/android/gradlew" -p "$NUCITA_ROOT/android" assembleDebug
printf 'APK local: %s\n' "$NUCITA_ROOT/android/app/build/outputs/apk/debug/app-debug.apk"
