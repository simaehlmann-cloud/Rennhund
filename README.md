# Rennhund

Windhund-Manager im Stil der 80er: Du führst ab 1986 einen kleinen Zwinger, trainierst Hunde, meldest sie zu Rennen,
wettest in D-Mark, ersteigerst Hunde im Auktionshaus, züchtest und steigst durch 14 Staffeln von D5 bis A1 auf.
Allein oder mit bis zu vier Spielern abwechselnd an einem Gerät.
Das Spiel ist eine einzelne HTML-Datei und läuft ohne Server, komplett offline.

Dieses Repo macht daraus drei Varianten aus **einer** Quelle:

| Variante | Wie | Ergebnis |
|---|---|---|
| Browser | `npm run serve` oder GitHub Pages | `http://localhost:8080` bzw. https://simaehlmann-cloud.github.io/Rennhund/ |
| Android | Capacitor, Workflow *Build Rennhund (Android)* | `rennhund-debug.apk` (Debug), signiertes `.aab` für Google Play |
| iOS | Capacitor, Workflow *Build Rennhund (iOS)* | IPA und Upload nach TestFlight, ohne eigenen Mac |

## Aufbau

```
src-game.html          Das Spiel (Quelle, identisch mit dem Claude-Artifact)
scripts/build-web.mjs  Baut www/: ersetzt Google Fonts durch lokale Schriften, PWA-Manifest, Zurück-Taste
scripts/make-art.mjs   Erzeugt Pixel-Icon und Splash (assets/)
scripts/ios-manual-signing.py  Signatur-Einstellungen für den iOS-Store-Build in CI
web/                   Manifest, Service Worker, Web-Icons, Datenschutz/Impressum/Lizenzen
assets/                Quellbilder für App-Icons und Splash (@capacitor/assets)
android/               Android-Projekt (Android Studio / Gradle)
ios/                   iOS-Projekt (Xcode, Swift Package Manager)
store/                 Texte für App Store und Google Play, store/screenshots/ fertige Store-Bilder
i18n/en.json           Englische Texte (Deutsch → Englisch), daraus wird www/en.html gebaut
tools/i18n-lib.mjs     Findet alle Spieltexte im Code und setzt die Übersetzungen ein
tests/smoketest.mjs    Automatischer Spieltest: spielt 3 Saisons in 3 Schwierigkeiten durch
tools/store-screenshots.mjs  Erzeugt die Store-Bilder (iPhone 6,9", iPad 13", Android, Feature-Grafik)
docs/                  Schritt-für-Schritt: iOS App Store, Google Play
```

## Schnellstart

Voraussetzung: Node.js 22 oder neuer.

```bash
npm install
npm run serve          # Browser-Version auf http://localhost:8080
```

### Android-APK

**Ohne eigene Installation:** Jeder Push auf `main` baut im Workflow **Build Rennhund (Android)** eine Debug-APK.
Unter *Actions → letzter Lauf → Artifacts → Rennhund-debug-apk* herunterladen, entpacken, aufs Handy kopieren
und installieren (einmalig „Installation aus unbekannten Quellen“ erlauben).
Direkter Download der neuesten Testversion: https://github.com/simaehlmann-cloud/Rennhund/releases/download/aktuell/Rennhund-debug.apk
Ein Tag wie `v1.0.0` legt zusätzlich ein eigenes GitHub-Release an.

**Lokal** (Android Studio bzw. Android SDK + JDK 21 nötig):

```bash
npm run android:debug  # → android/app/build/outputs/apk/debug/app-debug.apk
npx cap open android   # in Android Studio öffnen
```

### iOS

Kein Mac nötig: Der Workflow **Build Rennhund (iOS)** baut auf einem macOS-Runner, signiert mit den
Repository-Secrets (dieselben wie bei SneakPlay, plus ein neues Profil) und lädt bei manuellem Start nach
TestFlight hoch. Schritt für Schritt: [docs/IOS-APP-STORE.md](docs/IOS-APP-STORE.md).
Google Play: [docs/GOOGLE-PLAY.md](docs/GOOGLE-PLAY.md).

Mit Mac geht es auch lokal: `npm run ios:open` öffnet das Projekt in Xcode.

Xcode: Der Workflow nimmt automatisch Xcode 27, sobald es auf dem Läufer installiert ist, sonst das
neueste Xcode 26. Bietet GitHub einen `macos-27`-Läufer an, genügt die Repository-Variable
`IOS_RUNNER=macos-27` (*Settings → Secrets and variables → Actions → Variables*).

### Browser-Version (GitHub Pages)

Der Workflow **Browser-Version (GitHub Pages)** veröffentlicht `www/` samt Datenschutz, Impressum und Lizenzen.
Einmalig nötig: *Settings → Pages → Source: GitHub Actions*.

## Spiel aktualisieren

Neue Spielversion als `src-game.html` ablegen, dann `npm run sync`. Das baut `www/` neu und kopiert es
in beide App-Projekte. Für den Store die Versionsnummer erhöhen (siehe Doku).

**Englische Fassung:** Das Spiel wird auf Deutsch geschrieben. Beim Bauen entsteht daraus zusätzlich `www/en.html`
mit den Texten aus `i18n/en.json`. Kommt ein neuer deutscher Text dazu, bricht `npm run build` ab und nennt ihn;
dann in `i18n/en.json` unter `text` die Übersetzung ergänzen (`null` heißt: bleibt so, etwa bei Namen).
Die Sprache richtet sich nach dem Gerät (Deutsch, sonst Englisch) und lässt sich im Büro umschalten.

## Testen und Store-Bilder

```bash
npm test               # Spieltest, läuft auch vor jedem Android-Build in CI
npm run screenshots    # Store-Bilder neu erzeugen (store/screenshots/)
```

## Icons neu erzeugen

```bash
node scripts/make-art.mjs   # braucht Playwright
npm run icons
```

## Technik

- Capacitor 8, Android minSdk 24 (Android 7) / targetSdk 36, iOS 15+
- App-ID: `de.rennhund.app` (vor dem ersten Store-Upload noch änderbar, danach nicht mehr)
- Spielstand: `localStorage` im WebView (Schlüssel `bahnfieber-v2`), in der App zusätzlich als Datei
  gesichert (`rennhund-spielstaende.json`), dazu 3 Speicherplätze im Büro
- Einführung in der ersten Woche (abschaltbar), Bildschirm bleibt beim Rennen an, Vibration im Ziel (abschaltbar)
- Keine Netzwerkzugriffe, keine Tracker, keine Werbung. Android-Berechtigungen: Internet (Capacitor-Standard, vom Spiel ungenutzt) und Kamera (nur für den QR-Austausch, optional)
