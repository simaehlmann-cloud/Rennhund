# Rennhund nach TestFlight und in den App Store bringen

Stand: Version 1.0.0, Bundle-ID `de.rennhund.app`, für iPhone und iPad.
Der Weg ist derselbe wie bei SneakPlay und MatheSnack: **kein Mac nötig**, GitHub Actions baut,
signiert und lädt hoch. Vieles hast du schon, neu sind nur die Teile, die an `de.rennhund.app` hängen.

| Schon vorhanden (SneakPlay/MatheSnack) | Neu für Rennhund |
|---|---|
| Apple-Developer-Konto, Team-ID | App-ID `de.rennhund.app` |
| Apple-Distribution-Zertifikat (.p12) samt Passwort | App in App Store Connect |
| App-Store-Connect-API-Schlüssel (.p8, Key-ID, Issuer-ID) | App-Store-Profil für diese App-ID |
| | Secrets im Repo **Rennhund** |

Schon im Repo erledigt: Icon ohne Alphakanal, Startbild, `ITSAppUsesNonExemptEncryption = NO`,
Privacy-Manifest (kein Tracking, keine Daten, UserDefaults CA92.1), iPad mit allen vier Ausrichtungen,
Datenschutz/Impressum/Lizenzen als Webseiten, Store-Texte in [store/app-store-de.md](../store/app-store-de.md).

Reihenfolge einhalten: Der Upload klappt nur, wenn die App in App Store Connect schon existiert,
und das Profil lässt sich erst anlegen, wenn es die App-ID gibt.

## Schritt 1 – App-ID anlegen

developer.apple.com → **Certificates, Identifiers & Profiles → Identifiers → +**

1. **App IDs** → **App** → Continue
2. Description `Rennhund`, Bundle ID **Explicit** `de.rennhund.app`
3. Capabilities: nichts zusätzlich anhaken
4. Continue → Register

## Schritt 2 – App in App Store Connect anlegen

appstoreconnect.apple.com → **Apps → + → Neue App**

| Feld | Wert |
|---|---|
| Plattform | iOS |
| Name | `Rennhund` (ist der Name vergeben: `Rennhund – Windhund-Manager`) |
| Primärsprache | Deutsch |
| Bundle-ID | `de.rennhund.app` |
| SKU | `rennhund-ios` |
| Benutzerzugriff | Vollzugriff |

Danach unter **App-Informationen**: Kategorie **Spiele**, Unterkategorien **Simulation** und **Strategie**.
Datenschutz-URL: `https://simaehlmann-cloud.github.io/Rennhund/datenschutz.html`
(prüfe einmal im Browser, dass sie lädt). **App-Datenschutz:** „Daten werden nicht erfasst“.
**Altersfreigabe:** siehe `store/app-store-de.md`.

Für TestFlight reicht das. Texte und Screenshots brauchst du erst beim Einreichen.

## Schritt 3 – App-Store-Profil erstellen

developer.apple.com → **Profiles → +**

1. **Distribution → App Store Connect** → Continue
2. App ID `de.rennhund.app` → Continue
3. Das Distribution-Zertifikat wählen, **zu dem deine .p12 gehört** (dasselbe wie bei SneakPlay)
4. Name `Rennhund App Store` → Generate → **Download**

In base64 umwandeln (PowerShell im Ordner Downloads):

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\Rennhund_App_Store.mobileprovision")) | Set-Clipboard
```

## Schritt 4 – Secrets im Repo anlegen

GitHub → Repo **Rennhund** → **Settings → Secrets and variables → Actions → New repository secret**.
Mit genau diesen Namen, als **Repository secret**, ohne Leerzeichen davor oder danach:

| Name | Inhalt |
|---|---|
| `IOS_PROVISIONING_PROFILE` | Profil (base64) aus Schritt 3 – **neu** |
| `IOS_CERTIFICATE_P12_BASE64` | dasselbe wie bei SneakPlay |
| `IOS_CERTIFICATE_PASSWORD` | dasselbe wie bei SneakPlay |
| `ASC_KEY_ID` | dasselbe wie bei SneakPlay |
| `ASC_ISSUER_ID` | dasselbe wie bei SneakPlay |
| `ASC_KEY_P8` | dasselbe wie bei SneakPlay (ganzer Text der .p8 inkl. BEGIN/END-Zeilen) |

GitHub zeigt gespeicherte Secrets nie wieder an, du brauchst also die Originaldateien. Suchen (PowerShell):

```powershell
Get-ChildItem $HOME -Recurse -Include *.p12,AuthKey_*.p8 -ErrorAction SilentlyContinue | Select FullName
```

Zertifikat in base64 (PowerShell im Ordner der .p12):

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\distribution.p12")) | Set-Clipboard
```

Optional: `IOS_TEAM_ID` (sonst aus dem Profil) und `IOS_SIGNING_IDENTITY` (sonst „Apple Distribution“).
Falls .p12 oder .p8 nicht mehr auffindbar sind: Anhang A und B in `TESTFLIGHT.md` im Repo SneakPlay
gelten hier genauso.

## Schritt 5 – Build starten

GitHub → Repo Rennhund → **Actions → Build Rennhund (iOS) → Run workflow** (Branch `main`).

Nur der **manuelle** Start lädt hoch. Ein normaler Push baut und prüft nur und verbraucht keine
Build-Nummer. Die Build-Nummer zählt automatisch hoch (100 + Laufnummer). Im Protokoll siehst du:

- **„Projekt bestätigen“**: Bundle-ID, Version 1.0.0, iPhone und iPad, Privacy-Manifest vorhanden
- **„Signierschlüssel einrichten“**: „Profil gilt für: <Team-ID>.de.rennhund.app“
- **„In App Store Connect hochladen“**: „Hochgeladen.“

Nach 5 bis 30 Minuten erscheint der Build unter **TestFlight**.

## Schritt 6 – Auf iPhone und iPad testen

1. App Store Connect → Rennhund → **TestFlight → Interne Tests → +** → Gruppe `Ich` → dich hinzufügen → Build zuweisen.
2. Die Frage nach der Exportverschlüsselung erscheint nicht, das ist in der App beantwortet.
3. Auf dem iPhone die App **TestFlight** öffnen → Rennhund → **Installieren**.

Was du prüfen solltest:
1. Neues Spiel mit 1 und mit 2 Spielern starten
2. Ein Rennen live ansehen (Animation, Ton)
3. Auktion: mitbieten, eigenen Hund einliefern
4. App wischend schließen, neu öffnen → Spielstand ist noch da
5. iPad drehen und Split View, iPhone quer und hoch
6. Ränder bei Notch/Dynamic Island: nichts darf verdeckt sein

## Schritt 7 – Einreichen

Texte aus [store/app-store-de.md](../store/app-store-de.md) übernehmen. Screenshots: 6,9" iPhone (1320 × 2868)
und 13" iPad (2064 × 2752). Build auswählen → **Zur Prüfung hinzufügen**. Prüfnotiz aus derselben Datei.

## Wenn etwas schiefgeht

| Meldung im Protokoll | Ursache und Lösung |
|---|---|
| „Kein Zertifikat hinterlegt – signierter Build wird übersprungen“ | `IOS_CERTIFICATE_P12_BASE64` oder `IOS_PROVISIONING_PROFILE` fehlt oder ist falsch benannt |
| „Das Profil gehört zu '…sneakplay…'“ | versehentlich das SneakPlay-Profil eingefügt, Schritt 3 wiederholen |
| `MAC verification failed` | falsches Passwort der .p12 |
| `doesn't include signing certificate` | Profil und .p12 passen nicht zusammen: Profil mit genau diesem Zertifikat neu erzeugen |
| `Authentication failed` / `401` | `ASC_KEY_ID`, `ASC_ISSUER_ID` oder `ASC_KEY_P8` falsch |
| `No suitable application records were found` | Schritt 2 fehlt oder die Bundle-ID dort ist nicht `de.rennhund.app` |
| `The bundle version must be higher …` | in `.github/workflows/ios.yml` die `100` bei `BUILD_NR` erhöhen |

## Neue Version

`src-game.html` aktualisieren, `MARKETING_VERSION` in `ios/App/App.xcodeproj/project.pbxproj`
und `versionName` in `android/app/build.gradle` anheben, pushen, Workflow manuell starten.
