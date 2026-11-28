# Rennhund

Windhund-Manager im Stil der 80er: Du führst ab 1986 einen kleinen Zwinger, trainierst Hunde, meldest sie zu Rennen,
wettest in D-Mark, ersteigerst Hunde im Auktionshaus, züchtest und steigst durch drei Ligen auf.
Allein oder mit bis zu vier Spielern abwechselnd an einem Gerät.
Das Spiel ist eine einzelne HTML-Datei und läuft ohne Server, komplett offline.

Dieses Repo macht daraus drei Varianten aus **einer** Quelle:

| Variante | Wie | Ergebnis |
|---|---|---|
| Browser | `npm run serve` oder GitHub Pages | `http://localhost:8080` bzw. `https://<user>.github.io/<repo>/` |
| Android | Capacitor, Workflow `Android-APK` | `rennhund-debug.apk` (Debug), signiertes `.aab` für Google Play |
| iOS | Capacitor, Xcode | App für TestFlight / App Store (Signatur mit deinem Apple-Konto) |

## Aufbau

```
src-game.html          Das Spiel (Quelle, identisch mit dem Claude-Artifact)
scripts/build-web.mjs  Baut www/: ersetzt Google Fonts durch lokale Schriften, PWA-Manifest, Zurück-Taste
scripts/make-art.mjs   Erzeugt Pixel-Icon und Splash (assets/)
web/                   Manifest, Service Worker, Web-Icons
assets/                Quellbilder für App-Icons und Splash (@capacitor/assets)
android/               Android-Projekt (Android Studio / Gradle)
ios/                   iOS-Projekt (Xcode, Swift Package Manager)
store/                 Texte für App Store und Google Play
docs/                  Schritt-für-Schritt: iOS App Store, Google Play
```

## Schnellstart

Voraussetzung: Node.js 22 oder neuer.

```bash
npm install
npm run serve          # Browser-Version auf http://localhost:8080
```

### Android-APK

**Ohne eigene Installation:** Jeder Push auf `main` baut im GitHub-Workflow **Android-APK** eine Debug-APK.
Unter *Actions → letzter Lauf → Artifacts → rennhund-debug-apk* herunterladen, entpacken, aufs Handy kopieren
und installieren (einmalig „Installation aus unbekannten Quellen“ erlauben).
Ein Tag wie `v1.0.0` legt zusätzlich ein GitHub-Release mit der APK an.

**Lokal** (Android Studio bzw. Android SDK + JDK 21 nötig):

```bash
npm run android:debug  # → android/app/build/outputs/apk/debug/app-debug.apk
npx cap open android   # in Android Studio öffnen
```

### iOS

Braucht einen Mac mit Xcode 16 oder neuer.

```bash
npm install
npm run ios:open       # baut, synchronisiert und öffnet Xcode
```

Alles Weitere (Signatur, TestFlight, App Store) steht in [docs/IOS-APP-STORE.md](docs/IOS-APP-STORE.md).

## Spiel aktualisieren

Neue Spielversion als `src-game.html` ablegen, dann `npm run sync`. Das baut `www/` neu und kopiert es
in beide App-Projekte. Für den Store die Versionsnummer erhöhen (siehe Doku).

## Icons neu erzeugen

```bash
node scripts/make-art.mjs   # braucht Playwright
npm run icons
```

## Technik

- Capacitor 8, Android minSdk 24 (Android 7) / targetSdk 36, iOS 15+
- App-ID: `de.rennhund.app` (vor dem ersten Store-Upload noch änderbar, danach nicht mehr)
- Spielstand: `localStorage` im WebView (Schlüssel `bahnfieber-v2`), bleibt bei App-Updates erhalten
- Keine Netzwerkzugriffe, keine Tracker, keine Werbung. Einzige Android-Berechtigung ist die Standard-Internetberechtigung von Capacitor (wird vom Spiel nicht genutzt)
