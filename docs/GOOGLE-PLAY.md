# Rennhund bei Google Play

Die Debug-APK aus dem Workflow reicht zum Testen und Weitergeben. Für Google Play braucht es ein
**signiertes App Bundle (.aab)**.

## 1. Signaturschlüssel erzeugen (einmalig, gut aufbewahren!)
```bash
keytool -genkeypair -v -keystore rennhund-release.jks -alias rennhund \
  -keyalg RSA -keysize 2048 -validity 10000
```
Geht der Schlüssel verloren, kannst du keine Updates mehr veröffentlichen (außer mit Play App Signing, das Google
standardmäßig aktiviert: dann ist dies nur der Upload-Schlüssel und lässt sich zurücksetzen).

## 2a. Lokal bauen
`android/keystore.properties` anlegen (ist in `.gitignore`):
```
storeFile=/pfad/zu/rennhund-release.jks
storePassword=...
keyAlias=rennhund
keyPassword=...
```
Dann `npm run android:release` → `android/app/build/outputs/bundle/release/app-release.aab`

## 2b. Oder per GitHub Actions
Unter *Settings → Secrets and variables → Actions* anlegen:
- `ANDROID_KEYSTORE_BASE64` (Inhalt von `base64 -w0 rennhund-release.jks`)
- `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`

Dann einen Tag pushen (`git tag v1.0.0 && git push --tags`). Das Release enthält APK und AAB.

## 3. Play Console
https://play.google.com/console (einmalig 25 USD). App anlegen, Texte aus `store/app-store-de.md`
übernehmen, Datensicherheit: „Keine Daten erhoben oder geteilt“. Inhaltsfragebogen: simuliertes Glücksspiel
ohne echtes Geld. Neue Privatkonten müssen vor der Veröffentlichung 14 Tage lang mit mindestens 12 Testern testen.
