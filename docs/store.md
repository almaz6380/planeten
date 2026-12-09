# Planeten-Fusion in die Stores bringen

Stand 07.12.2026. Alles, was ohne Konto geht, liegt im Repo: die App-Projekte für
Android und iOS, Icon, Startbilder, Texte und Screenshots in 13 Sprachen,
Datenschutz und Impressum sowie die Workflows zum Bauen und Hochladen. Was hier
steht, kann nur Josef selbst tun, weil es sein Konto, seine Unterschrift oder
seinen Schlüssel braucht. Vorlage ist LoonPop (`almaz6380/Loonpop`, docs/store.md).

**App:** `at.gallab.planeten` · Name `Planeten-Fusion` · Version 1.0.0 (Android
versionCode 1, iOS Build 1) · nur Hochformat · nur iPhone (kein iPad) · **mit
Werbung und dem Kauf „Werbung entfernen“ ab der ersten Version**

## Was im Repo liegt

| Was | Wo | neu erzeugen |
|---|---|---|
| Android-Projekt | `android/` | `npx cap sync android` |
| iOS-Projekt | `ios/` | `npx cap sync ios` |
| Icon, Android-Symbole, Startbilder, Web-Symbole | `store-assets/icon/`, `android/…/res/`, `ios/…/Assets.xcassets/`, `public/icons/` | `npm run build && npm run app:bilder` |
| Store-Texte, 13 Sprachen, beide Stores | `store-assets/texte/<code>.json` | `npm run store:texte` |
| Screenshots Play (1080×2160) | `store-assets/play/<code>/` | `npm run build && npm run store:bilder` |
| Screenshots iPhone 6,9" (1320×2868) | `store-assets/ios/<code>/` | ebenso |
| Vorstellungsgrafik Play (1024×500) | `store-assets/play/feature.png` | ebenso |
| Prüfungsbild für den Kauf (Apple) | `store-assets/ios/kauf-pruefung.png` | ebenso |
| Datenschutz, Impressum | `public/datenschutz.html`, `public/impressum.html` | `npm run rechtstexte` |

Öffentliche Adressen (für beide Konsolen):

- Datenschutz: https://almaz6380.github.io/planeten/datenschutz.html
- Support / Impressum: https://almaz6380.github.io/planeten/impressum.html
- Website: https://almaz6380.github.io/planeten/

⚠ Die Seiten sind erst erreichbar, wenn dieser Stand in `main` ist **und** unter
Settings → Pages die Quelle auf **„GitHub Actions“** steht (Workflow `Webseite`).

⚠ **Kontakt-E-Mail:** In den Rechtstexten steht `anigosha@wellbooked.at`, wie in
LoonPop. Eine eigene Adresse? In `scripts/rechtstexte.py` ändern und die Seiten
neu erzeugen. Dieselbe Adresse gehört in beide Konsolen.

⚠ `app-ads.txt` liegt schon unter https://almaz6380.github.io/app-ads.txt (derselbe
AdMob-Publisher wie LoonPop). In beiden Stores als Website dieselbe Domain angeben.

## Einmal einrichten (Reihenfolge)

### 1. Apple

1. ✅ App ID `at.gallab.planeten`: legt `scripts/profil-holen.py` selbst an,
   wenn sie fehlt (Workflow `App Store` → `profil`, 08.12.2026).
2. ✅ Profil **`planeten AppStore`** (bzw. „… 2“ mit dem Zertifikat aus dem
   .p12) legt der Workflow ebenfalls selbst an.
3. ✅ 08.12.2026 von Josef: **App Store Connect → Apps → +**, Name
   `Planet Fusion: Solar System`, Primärsprache **Englisch (USA)**, SKU
   `planeten` (App-ID 6844704078). Das geht nicht über die API.
4. **Preis**: kostenlos, alle Länder (macht der Workflow `App Store` → `pflicht`).
5. ⚠ Von Hand in ASC (nicht per API): **App-Datenschutz** (✅ 08.12.2026) und
   seit Ende 2026 zwei **Compliance-Formulare** „Sicherheit“ und „KI-generierte
   Inhalte“ (`STATE_ERROR.PPM.compliance.form.…NEW_APP_SUBMISSION_BLOCK` beim
   Einreichen, 08.12.2026). KI-Inhalte: Nein.

Stand 08.12.2026: Build 1 (1.0.0) an Version 1.0, Texte 16 Sprachen, 64
Screenshots, Kauf `planeten_no_ads` READY_TO_SUBMIT (2,99 €), `pflicht` gelaufen.
`einreichen` schickt den ersten Kauf mit (`inAppPurchaseSubmissions`) und sendet
sonst gar nicht ab.

### 2. Google Play Console

1. **App erstellen**: Name `Planet Fusion`, Standardsprache **Englisch (en-US)**
   (so gewünscht am 07.12.2026), **Spiel**, **kostenlos**. Den vollen Titel
   „Planet Fusion: Solar System“ setzt später der Workflow. ⚠ Beim ersten Release
   braucht der Was-ist-neu-Text dann auch eine en-US-Fassung
   (`scripts/play-upload.py`, `releaseNotes` steht bisher nur auf de-DE).
2. ~~Dienstkonto freischalten~~: nicht nötig. `play-upload@wellbooked-501311.iam.gserviceaccount.com`
   ist Kontoadministrator und darf damit jede App im Konto bearbeiten (geprüft 07.12.2026).
3. ~~Übersetzungen von Hand anlegen~~: nicht nötig. `Play-Eintrag` → `texte` mit
   Sprache `alle` legt fehlende Sprachen selbst an (PUT in `scripts/play-upload.py`).
4. **App-Inhalte**: Antworten unten unter „Formulare“. Wichtig: **Werbung: Ja**
   und **Werbe-ID: Ja** schon für die erste Version (anders als bei LoonPop 1.0).

### 3. AdMob (admob.google.com, dasselbe Konto wie LoonPop)

1. ✅ (07.12.2026) Apps → App hinzufügen → **iOS** → „Ist die App in einem Store?“ Nein → Name
   `Planet Fusion` → App-ID kopieren (`ca-app-pub-…~…`).
2. In dieser App **drei** Anzeigenblöcke: **Banner**, **Interstitial** und
   **Belohnt** („Platz schaffen“), je die ID kopieren (`ca-app-pub-…/…`).
3. Dasselbe für **Android**.
4. ✅ 07.12.2026 erledigt: alle acht IDs (2 App-IDs + 6 Blöcke) eingetragen.
   Früher: Die acht IDs an Claude schicken. Sie gehören nach
   `LIVE` in `src/lib/werbung.ts`, in `ios/App/App/Info.plist`
   (`GADApplicationIdentifier`) und `android/app/src/main/AndroidManifest.xml`.
   Dann `MIT_TESTANZEIGEN = false`. Bis dahin laufen Googles Testanzeigen, und
   `scripts/werbung-bereit.mjs` lässt keinen Upload in die Produktion bzw. zu
   Apple durch.
5. Datenschutz & Mitteilungen → DSGVO-Nachricht für Planeten-Fusion (beide Apps)
   anlegen und **veröffentlichen**. ⚠ Ohne sie erscheint kein Einwilligungsdialog.
6. ⚠ Nie die eigenen echten Anzeigen ansehen oder antippen (Sperre des Kontos).
   Zum Ausprobieren am eigenen Handy: in AdMob als **Testgerät** eintragen.

### 4. RevenueCat (app.revenuecat.com)

1. ✅ 07.12.2026 Projekt `Planet Fusion` (Dienstkonto-JSON von
   `play-upload@wellbooked-501311` am 08.12.2026 hochgeladen; Produktkatalog lesbar,
   Prüfung „subscription purchases: package not found“ bis zur Freigabe normal →
   danach „Check again“), Apps: App Store (`at.gallab.planeten`) und Play
   Store (`at.gallab.planeten`, mit dem Dienstkonto wie bei LoonPop).
2. ✅ Entitlement **`no_ads`**, Produkt **`planeten_no_ads`** (beide Stores) daran.
3. ✅ iOS (08.12.2026): Offering `default` (aktuell), Paket **Lifetime** mit
   `planeten_no_ads` (App Store); ✅ 08.12.2026 Android: `planeten_no_ads` aus Play
   importiert (Non-consumable), an `no_ads` und ins Paket Lifetime gehängt. Das Test-Store-Produkt „Lifetime“ und die
   Berechtigung `planet_fusion_pro` hat RevenueCat selbst angelegt; sie stören nicht.
   ⚠ Fehlt das Android-Produkt im Offering, meldet die App `CONFIGURATION_ERROR`.
4. ✅ 07.12.2026 von Josef eingetragen: Die beiden öffentlichen SDK-Schlüssel (`appl_…`, `goog_…`) als Repo-Secrets
   `REVENUECAT_IOS_KEY` und `REVENUECAT_ANDROID_KEY` anlegen (sie dürfen auch an
   Claude, sie landen ohnehin im App-Paket).

**Produkt „Werbung entfernen“:**
- Apple: In RevenueCat ist `planeten_no_ads` angelegt und an `no_ads` gehängt
  (07.12.2026, Status „Could not check“, weil es in ASC noch fehlt). In ASC legt
  es der Workflow `App Store` → `kauf` selbst an, samt Preis, Texten, Ländern und
  Prüfungsbild. Nicht
  verbrauchbar, 2,99 €. ⚠ Der Vertrag für kostenpflichtige Apps muss aktiv sein.
- Google: ⚠ Google legt den Kauf erst an, wenn ein Build mit Kauf-Berechtigung
  hochgeladen ist. Also zuerst `Android Release` in den internen Test, dann
  `Play-Eintrag` → `kauf` (2,49 € netto = 2,99 € brutto).

### 5. Schlüssel ins Repo (vom Handy, wie bei LoonPop)

✅ 08.12.2026: alle 12 Secrets in `planeten` (Lauf „Schluessel nach planeten“ #1 in anigosha).

Die Signier-Schlüssel liegen schon in `anigosha`. Dessen Workflow „Schluessel
nach planeten“ trägt sie hier ein (in anigosha angelegt am 08.12.2026,
`.github/workflows/schluessel-nach-planeten.yml`).
1. https://github.com/settings/personal-access-tokens/new: Name
   `planeten-schluessel`, Ablauf 7 Tage, *Only select repositories* → `planeten`,
   *Repository permissions* → **Secrets: Read and write** → *Generate token* →
   kopieren.
2. https://github.com/almaz6380/anigosha/settings/secrets/actions/new: Name
   `PLANETEN_TOKEN`, Wert einfügen → *Add secret*.
3. Den Workflow „Schluessel nach planeten“ in anigosha starten.

Am Mac geht es auch mit `bash scripts/setup-release-secrets.sh`.

### 6. Webseite

Repo → Settings → Pages → Source: **GitHub Actions** (ein Klick). Danach baut der
Workflow `Webseite` bei jedem Stand auf `main` die Browser-Version.

## Ein Release

Alles läuft unter GitHub → **Actions** → Workflow wählen → **Run workflow**. Das
geht auch vom Handy. Jeder Workflow startet zuerst als Trockenlauf.

**Android**
1. `Android Release`, upload **an**, Track `internal` → das AAB landet im
   internen Test (Testanzeigen sind dort erlaubt). In der Play Console einmal die
   Testversion für dich freigeben und am Handy spielen.
2. `Play-Eintrag`: `kauf`, dann `texte`, `screenshots`, `grafiken`, jeweils mit
   Sprache `alle`, erst Trockenlauf, dann ohne.
3. `Play-Eintrag` mit `produktion` (versionCode 1). Solange die App nie
   veröffentlicht war, nimmt Google nur einen **Entwurf** an: einmal in der Play
   Console abschicken (Produktion → Release überprüfen → Roll-out starten).

✅ 08.12.2026 so gelaufen: Kauf, Texte, Screenshots, Grafiken (alle Sprachen)
hochgeladen; versionCode 2 (echte Werbung) direkt mit `Android Release`, Track
`production` → automatisch Entwurf → von Josef **zur Prüfung eingereicht**.
versionCode 1 (Testanzeigen) liegt als Entwurf im internen Test und bleibt dort.
RevenueCat Android ✅ 08.12.2026 (siehe Abschnitt 4).

⚠ Google verlangt bei **neuen privaten Entwicklerkonten** vor der Produktion einen
geschlossenen Test mit 12 Testern über 14 Tage. Josefs Konto hat schon Apps im
Store; gilt die Regel trotzdem, meldet die Konsole es beim Hochstufen.

**iOS**
1. `iOS Release`, upload **an** → der Build erscheint nach ~15 min in App Store
   Connect (TestFlight).
2. `App Store`: `texte` → `screenshots` → `build` (Nummer 1) → `pflicht` → `kauf`
   → `status`, jeweils erst als Trockenlauf.
3. ⚠ **App-Datenschutz** geht nicht über die API: einmal in ASC ausfüllen (unten)
   und **veröffentlichen**.
4. `App Store`: `einreichen`.

**Vor jedem weiteren Release**: `versionCode` in `android/app/build.gradle` und
`CURRENT_PROJECT_VERSION` (2 Stellen) in `ios/App/App.xcodeproj/project.pbxproj`
um eins erhöhen, dazu `versionName` bzw. `MARKETING_VERSION` und `package.json`.

## Apple 4.3(a) „Spam“ vermeiden

LoonPop wurde am 30.10.2026 nach 4.3(a) abgelehnt („ähnliches Konzept“). Darum:
- Hauptmodus ist das **drehende Sonnensystem** (Wurf vom Rand, Schwerkraft zur
  Mitte). Das Glas heißt nur „Klassisch“ und steht an zweiter Stelle.
- Eigene Inhalte: **Planeten-Album** mit 12 Fakten in 13 Sprachen, Anleitung in
  der ersten Runde, Sonne als Ziel mit Druckwelle.
- Store-Texte und das erste Bild zeigen zuerst das Sonnensystem.
- Prüfnotiz: `PRUEF_NOTIZ` in `scripts/asc.py` (wird mit `pflicht` gesetzt).
Wird trotzdem abgelehnt: Antwort im Resolution Center mit genau diesen Punkten.

## Formulare (Version 1.0, mit Werbung und Kauf)

Planeten-Fusion hat kein Konto und keine Analyse. Spielstand, Rekorde und Album
bleiben auf dem Gerät. Daten fließen nur über AdMob (Werbung) und RevenueCat
(Kauf).

**Apple → App-Datenschutz**
- Tracking: **ja** (AdMob mit IDFA, nur nach ATT-Zustimmung).
- Erfasst: Kennungen → Geräte-ID (Werbung von Drittanbietern, Tracking);
  Nutzungsdaten → Werbedaten und Produktinteraktion (Werbung von
  Drittanbietern); Standort → Ungefährer Standort (Werbung von Drittanbietern);
  Käufe → Kaufverlauf (App-Funktionalität, nicht verknüpft).
- ⚠ Drei Dinge müssen zusammen stimmen: diese Angabe, die ATT-Abfrage in
  `SceneDelegate.swift` und `NSUserTrackingUsageDescription` in der `Info.plist`.

**Apple → Alterseinstufung**
- Workflow `App Store` → `pflicht`: alles „keine“ bzw. „nein“, nur **Werbung: ja**.
  Was er nicht kennt, nennt er; das bitte von Hand.

**Apple → Exportbestimmungen**
- Keine eigene Verschlüsselung (`ITSAppUsesNonExemptEncryption = false` in der
  `Info.plist`).

**Play → App-Inhalte**
- Werbung: **ja**. Werbe-ID: **ja** (Werbung oder Marketing).
- Datensicherheit: erhebt Daten → Geräte- oder andere IDs, App-Interaktionen,
  ungefährer Standort (Zweck Werbung, geteilt mit Google); Kaufverlauf
  (App-Funktionalität). Verschlüsselt übertragen: ja. Löschung anfordern: nein
  (keine Konten).
- Inhaltsbewertung (IARC): Spiel (Puzzle), Gewalt/Angst/Sex/Drogen/Glücksspiel/
  Schimpfwörter alles **nein**, Nutzer interagieren nicht, **Digitale Käufe: ja**.
  Erwartet: PEGI 3 / USK 0.
- Zielgruppe: **13 und älter** (sonst Googles Familienprogramm mit strengeren
  Werbe-Regeln).
- Zugriff für Prüfer: alles ohne Anmeldung.

## Was noch nicht drin ist (bewusst)

- **iPad**: nur iPhone. Für iPad bräuchte es eigene Screenshots (2048×2732).
- **Konten, Bestenliste, Tages-Herausforderung**: Ideen für später. Kommt etwas
  davon, müssen Datenschutzerklärung, beide Formulare und Store-Texte mit.
