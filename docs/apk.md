# إدارة المتجر — the Android APK

The phone app is a thin Capacitor shell around the same web app in this repo. It is built
and signed by GitHub Actions, so nothing needs Android Studio and no key lives in the repo.

## What it is

- `capacitor.config.json` — app id `com.ahmedeliwa.store`, name «إدارة المتجر», `webDir: www`.
- `scripts/sync-web.mjs` — copies the root web files into `www/` and appends `native.js`
  to the copy only. The files GitHub Pages serves are untouched.
- `native.js` — APK-only shim: hardware back button, printing, file downloads.
- `scan.js` + `zxing.min.js` — barcode reading that works everywhere: `BarcodeDetector` when the
  browser has it, otherwise the bundled ZXing decoder (loaded on demand, works offline). This is
  what makes the camera scan and the scan-from-a-picture path work inside the WebView, where
  `BarcodeDetector` is not reliably exposed. `scan.js` is shipped to GitHub Pages too, so the
  browser gets the same fallback.
- `android/` — the generated Capacitor Android project. `MainActivity` sends the back press
  to `window.__storeBack()` (the app's own navigation stack) and only closes the app when the
  web layer says there is nothing left to close. `StoreShellPlugin` does the printing, saving
  exported files to Downloads, and reporting the installed build number.
- `.github/workflows/android.yml` — builds on every push to `main` and attaches the signed
  APK to the rolling `apk` release.

## Scan test in CI

`scripts/make-ean13.py` draws an EAN-13 picture with no dependencies, the smoke job pushes it to
the emulator's gallery, and `scripts/e2e-scan.mjs` drives the app through the WebView's DevTools
socket: it opens the scanner, hands the picture to the same file input the gallery picker fills,
waits for the app to decode it and open the item card, checks the card's contents, then repeats
with an empty inventory to check the "create the item with this code" path. It stands in for the
inventory list (the runner has no shop login) and prints a screenshot as `scan-card.png`.

## The build

`scripts/build-apk.sh` reads `APP_VER` from `index.html`, so the APK version always matches
the version shown at the bottom of the app's settings screen (3.9 -> versionName 3.9,
versionCode 30900). It then runs the Gradle release build and signs it with `apksigner`
(v1+v2+v3, minSdk 23).

Repo secrets the workflow needs:

| secret | what it is |
|---|---|
| `STORE_KEYSTORE_B64` | the signing keystore, base64 encoded |
| `STORE_KEYSTORE_PASS` | keystore password (same for the key) |
| `STORE_KEY_ALIAS` | key alias (`store`) |
| `RELEASE_TOKEN` | optional: a token with `contents: write`, used to publish the release |

The keystore itself is not in this repo. Losing it means the next APK can no longer update
over the installed one.

## Download and install

https://github.com/ahmedeliwa0/Store/releases/download/apk/store.apk

The versioned copy of the same file is `store-<version>.apk` on the same release.
