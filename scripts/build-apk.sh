#!/usr/bin/env bash
# Builds the signed APK: Capacitor sync, Gradle release build (minify off), zipalign,
# then apksigner with v1+v2+v3 so it installs on any Android from 6 up.
#
# The signing key is a repo secret (never committed). It comes from the environment:
#   STORE_KEYSTORE       path to the .jks
#   STORE_KEYSTORE_PASS  store password (also used for the key)
#   STORE_KEY_ALIAS      key alias
set -euo pipefail
cd "$(dirname "$0")/.."

: "${ANDROID_HOME:?ANDROID_HOME is not set}"
: "${STORE_KEYSTORE:?STORE_KEYSTORE is not set (decode STORE_KEYSTORE_B64 to a file and pass its path)}"
: "${STORE_KEYSTORE_PASS:?STORE_KEYSTORE_PASS is not set}"
: "${STORE_KEY_ALIAS:?STORE_KEY_ALIAS is not set}"
[ -f "$STORE_KEYSTORE" ] || { echo "keystore not found at $STORE_KEYSTORE" >&2; exit 1; }

# The version comes from the web app itself, so the APK number always matches the
# number shown at the bottom of the app's settings screen. The code lives in
# src/parts and is built into app.js, so the built file is what we read here.
VER="$(sed -n 's/.*APP_VER *= *"\([0-9][0-9.]*\)".*/\1/p' app.js | head -1)"
[ -n "$VER" ] || { echo "could not read APP_VER from app.js (run npm run build)" >&2; exit 1; }
MAJ="${VER%%.*}"; REST="${VER#*.}"
MIN="${REST%%.*}"; PAT="0"
case "$REST" in *.*) PAT="${REST#*.}";; esac
VCODE=$(( MAJ * 10000 + MIN * 100 + PAT ))
echo "web version $VER -> versionName=$VER versionCode=$VCODE"

BT="$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)"
OUT="dist"
mkdir -p "$OUT"

node scripts/sync-web.mjs
npx cap sync android
rm -f android/app/src/main/assets/public/cordova.js android/app/src/main/assets/public/cordova_plugins.js

# The APK version follows the web app's own APP_VER, so the number in Android's app info
# always matches the number shown at the bottom of the app's settings screen.
sed -i "s/versionName \"[^\"]*\"/versionName \"$VER\"/" android/app/build.gradle
sed -i "s/versionCode [0-9]\+/versionCode $VCODE/" android/app/build.gradle
grep -n 'versionName\|versionCode' android/app/build.gradle | head -4

(cd android && ./gradlew assembleRelease --no-daemon)

UNSIGNED=android/app/build/outputs/apk/release/app-release-unsigned.apk
"$BT/zipalign" -p -f 4 "$UNSIGNED" "$OUT/app-aligned.apk"
"$BT/apksigner" sign \
  --ks "$STORE_KEYSTORE" \
  --ks-pass "pass:$STORE_KEYSTORE_PASS" \
  --key-pass "pass:$STORE_KEYSTORE_PASS" \
  --ks-key-alias "$STORE_KEY_ALIAS" \
  --min-sdk-version 23 \
  --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true \
  --out "$OUT/store.apk" "$OUT/app-aligned.apk"
rm -f "$OUT/app-aligned.apk"

"$BT/apksigner" verify --verbose --print-certs "$OUT/store.apk"
cp "$OUT/store.apk" "$OUT/store-$VER.apk"

SIZE="$(stat -c%s "$OUT/store.apk")"
SHA="$(sha256sum "$OUT/store.apk" | cut -d' ' -f1)"
echo "APK: $OUT/store.apk ($SIZE bytes) sha256 $SHA"

if [ -n "${GITHUB_OUTPUT:-}" ]; then
  {
    echo "version=$VER"
    echo "version_code=$VCODE"
    echo "sha256=$SHA"
    echo "size=$SIZE"
    echo "apk=dist/store.apk"
  } >> "$GITHUB_OUTPUT"
fi
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  {
    echo "## إدارة المتجر — APK"
    echo ""
    echo "| | |"
    echo "|---|---|"
    echo "| versionName | $VER |"
    echo "| versionCode | $VCODE |"
    echo "| sha256 | \`$SHA\` |"
    echo "| size | $SIZE bytes |"
  } >> "$GITHUB_STEP_SUMMARY"
fi
