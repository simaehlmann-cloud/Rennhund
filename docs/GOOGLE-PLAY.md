# Rennhund bei Google Play

Die Debug-APK aus dem Workflow **Build Rennhund (Android)** reicht zum Testen und Weitergeben.
Für Google Play braucht es ein **signiertes App Bundle (.aab)**. Das baut derselbe Workflow, sobald
die vier Keystore-Secrets hinterlegt sind (Aufbau wie bei SneakPlay).

## 1. Eigenen Keystore für Rennhund erzeugen (einmalig, gut aufbewahren!)

Nicht den von SneakPlay oder MatheSnack wiederverwenden: Schlüssel und App-Kennung sind dauerhaft verknüpft.
In der Git Bash oder PowerShell (keytool kommt mit jedem JDK bzw. Android Studio):

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore rennhund.keystore -alias rennhund \
  -keyalg RSA -keysize 2048 -validity 10000
```

Datei und Passwort in den Passwort-Manager. Mit Play App Signing (Standard) ist das nur der Upload-Schlüssel
und ließe sich bei Verlust über den Support zurücksetzen.

## 2. Secrets anlegen

GitHub → Repo **Rennhund** → *Settings → Secrets and variables → Actions*:

| Name | Inhalt |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | `[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\rennhund.keystore")) \| Set-Clipboard` |
| `ANDROID_KEYSTORE_PASSWORD` | Passwort des Keystores |
| `ANDROID_KEY_ALIAS` | `rennhund` |
| `ANDROID_KEY_PASSWORD` | Passwort des Schlüssels (bei PKCS12 dasselbe) |

Beim nächsten Push liegen unter *Actions → Lauf → Artifacts* zusätzlich `Rennhund-release-apk` und `Rennhund-release-aab`.
Ein Tag (`git tag v1.0.0 && git push --tags`) legt außerdem ein GitHub-Release mit den APKs an.

## 3. Play Console

https://play.google.com/console → App erstellen → Name `Rennhund`, Spiel, kostenlos.
Texte, Datenschutz-URL und Fragebogen-Antworten stehen in [store/app-store-de.md](../store/app-store-de.md).
Bei neuen privaten Entwicklerkonten muss vor der Veröffentlichung 14 Tage lang mit mindestens 12 Testern
geschlossen getestet werden.
