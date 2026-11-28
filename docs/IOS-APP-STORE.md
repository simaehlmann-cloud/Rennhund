# Rennhund in den iOS App Store bringen

Alles, was ohne dein Apple-Konto geht, ist im Repo schon erledigt. Die Schritte unten brauchen
deinen Mac und dein Apple-Developer-Konto.

## Schon vorbereitet

- Xcode-Projekt `ios/App/App.xcodeproj` (Capacitor 8, Swift Package Manager, kein CocoaPods nötig)
- Bundle-ID `de.rennhund.app`, Anzeigename „Rennhund“, Version 1.0 (Build 1), iOS 15+
- App-Icon (1024 px, ohne Transparenz) und Splash in `Assets.xcassets`
- `ITSAppUsesNonExemptEncryption = NO` in `Info.plist` (keine Verschlüsselungs-Exportfrage beim Upload)
- `PrivacyInfo.xcprivacy`: kein Tracking, keine erhobenen Daten
- Store-Texte auf Deutsch: [store/app-store-de.md](../store/app-store-de.md)
- GitHub-Workflow `iOS-Build` prüft bei jedem Push, dass das Projekt kompiliert (ohne Signatur)

## Was du brauchst

1. **Apple Developer Program** (99 USD/Jahr): https://developer.apple.com/programs/
2. Einen **Mac mit Xcode 16 oder neuer** (aus dem Mac App Store) und Node.js 22
3. Optional ein iPhone zum Testen

## Schritt für Schritt

### 1. Bundle-ID festlegen
`de.rennhund.app` ist ein Vorschlag. Wenn du eine eigene Domain hast, nimm lieber z. B. `de.deinname.rennhund`.
Ändern in `capacitor.config.json` (`appId`), dann in Xcode unter *Target App → General → Bundle Identifier*
und in `android/app/build.gradle` (`applicationId`, `namespace`). Nach dem ersten Upload ist sie fest.

### 2. Projekt öffnen
```bash
git clone <repo-url> && cd rennhund
npm install
npm run ios:open
```

### 3. Signatur einrichten
In Xcode: links *App* → Target *App* → Reiter **Signing & Capabilities**
- „Automatically manage signing“ anhaken
- **Team**: dein Developer-Team wählen (vorher in *Xcode → Settings → Accounts* mit deiner Apple-ID anmelden)

Xcode legt Zertifikat und Provisioning-Profil selbst an.

### 4. Auf dem eigenen iPhone testen
iPhone per Kabel anschließen, oben als Ziel wählen, ▶ drücken. Beim ersten Mal auf dem iPhone unter
*Einstellungen → Allgemein → VPN & Geräteverwaltung* dem Entwickler vertrauen.

### 5. App in App Store Connect anlegen
https://appstoreconnect.apple.com → **Apps → + → Neue App**
- Plattform: iOS · Name: **Rennhund** (falls vergeben: „Rennhund – Windhund-Manager“)
- Primäre Sprache: Deutsch · Bundle-ID: die aus Schritt 1 · SKU: z. B. `rennhund-001`

### 6. Hochladen
In Xcode als Ziel **Any iOS Device (arm64)** wählen → *Product → Archive* → im Organizer
**Distribute App → App Store Connect → Upload**. Nach 10 bis 30 Minuten erscheint der Build in App Store Connect.

### 7. TestFlight (empfohlen vor dem Release)
In App Store Connect → **TestFlight** → dich selbst als internen Tester eintragen → App „TestFlight“ auf dem iPhone.

### 8. Store-Eintrag ausfüllen
Texte aus [store/app-store-de.md](../store/app-store-de.md) übernehmen. Zusätzlich:
- **Screenshots**: mindestens 6,9" (1320 × 2868) oder 6,5" (1284 × 2778) iPhone; und, weil die App auch fürs iPad freigegeben ist, 13" iPad (2064 × 2752). Wer kein iPad anbieten will, stellt in Xcode unter *General → Supported Destinations* nur iPhone ein.
  Am einfachsten im Simulator (*iPhone 16 Pro Max*) mit ⌘S aufnehmen.
- **App-Datenschutz**: „Es werden keine Daten erfasst“ wählen (der Spielstand bleibt nur auf dem Gerät).
- **Datenschutzrichtlinie-URL**: Pflicht, auch ohne Datenerhebung. Vorlage: [store/datenschutz.md](../store/datenschutz.md)
  (z. B. per GitHub Pages veröffentlichen).
- **Altersfreigabe**: Im Fragebogen „Simuliertes Glücksspiel: selten/gelegentlich“ angeben, weil man auf Rennen wetten kann.
  Das ergibt voraussichtlich **12+** (kein echtes Geld, keine Käufe).
- **Preis**: Gratis oder Preisstufe nach Wunsch.

### 9. Zur Prüfung einreichen
Build auswählen → **Zur Prüfung hinzufügen**. Die Prüfung dauert meist 1 bis 3 Tage.

## Hinweis zur Prüfung (Guideline 4.2)
Apple lehnt Apps ab, die nur eine Webseite einpacken. Rennhund läuft komplett offline aus dem App-Paket,
lädt nichts nach und ist ein vollständiges Spiel. Das sollte passen. Falls trotzdem nachgefragt wird,
hilft ein Satz in den Prüfnotizen (Vorlage in `store/app-store-de.md`).

## Neue Version veröffentlichen
1. `src-game.html` aktualisieren, `npm run sync`
2. In Xcode *General → Version* (z. B. 1.1) und *Build* (+1) erhöhen
3. Archive → Upload → in App Store Connect neue Version anlegen
