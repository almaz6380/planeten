# CLAUDE.md – „Planeten-Fusion“ (App für App Store und Google Play)

Der User (Josef) ist kein Programmierer, schreibt kurz auf Deutsch und arbeitet **nur am Handy**. Antworten auf
Deutsch, ohne Fachbegriffe, Ergebnisse als Bilder im Chat. Immer ehrlich sagen, was nur im simulierten Handy geprüft
ist und was auf einem echten Gerät noch nie lief.

## Worum es geht
Ein eigenes Verschmelz-Spiel mit Planeten. Anstoß war ein Video des Users mit einem bekannten Frucht-Verschmelz-Spiel.
Übernommen ist nur die **Spielidee**. Früchte, Namen, Grafiken und Töne des Originals sind tabu, auch in Store-Texten.
Seit 07.12.2026 wird daraus eine richtige App nach dem Vorbild **LoonPop** (`almaz6380/Loonpop`).

- **Hauptmodus „Sonnensystem“**: Sonne in der Mitte, Wurf vom Rand, Schwerkraft zur Mitte, das System dreht sich.
- **„Klassisch“**: das ursprüngliche Glas.
- Album mit 12 Himmelskörpern und Fakten, Anleitung in der ersten Runde je Modus, Rekord je Modus.
- Werbung (AdMob: Banner im Menü, Vollbild nach jeder 3. Runde, freiwilliges Video „Platz schaffen“) und der Kauf
  „Werbung entfernen“ (RevenueCat, `planeten_no_ads`, Entitlement `no_ads`), schon in Version 1.0.
- 13 Sprachen wie LoonPop: de, en, es, fr, it, pt, tr, pl, ru, ja, ko, zh, ar (Arabisch von rechts nach links).

## Feste Regeln
- **Branches:** gearbeitet wird auf `claude/app`. `main` ist die öffentliche Webseite: Merge nach `main` und jeder
  Store-Schritt (Upload, Einreichen, Workflows ohne Trockenlauf) **nur nach ausdrücklichem „ja“ des Users**.
- **Keine Geheimnisse ins Repo** (öffentlich!). Signier-Schlüssel, Passwörter, `.p8`, Keystore nur als GitHub-Secrets.
  RevenueCat-SDK-Schlüssel und AdMob-IDs sind öffentlich und dürfen in den Code.
- **Nie die eigenen echten Anzeigen ansehen oder antippen** (AdMob sperrt sonst das Konto).
- **Spielkern wiederholbar:** In `src/spiel/` kein DOM, kein `Math.random`, kein `Date`. Nur `mulberry32`, fester
  Schritt 1/120 s mit 4 Unterschritten. Die Tests prüfen Wiederholbarkeit.
- Alle Texte über `t()` aus `src/i18n/locales/*.json`, nie fest im Code. Neue Schlüssel in **allen 13** Dateien;
  `src/lib/sprache.test.ts` prüft das.
- Planeten, Spielfeld und Effekte werden im Code gezeichnet (`src/zeichnen/`). Hintergrund, Knopfbilder, die
  goldenen Symbole, die Geheimnis-Kugel im Album und das App-Symbol stammen von Gemini (der User erstellt sie,
  Anweisungen in `docs/bilder-anweisungen.md`). Die Originale liegen in `design/gemini/`. `python3
  scripts/design-bilder.py` schneidet den grünen Hintergrund frei und schreibt `src/bilder/*.webp`. Danach
  `npm run app:bilder` für App-Symbol und Startbilder. Schrift Fredoka (OFL) liegt offline in `src/schrift/`.
- `localStorage` nur über `src/lib/speicher.ts` (Präfix `pl_`, in try/catch).
- Capacitor-Plugins nie `await`en oder aus einer async-Funktion zurückgeben (Proxy, `.then` löst nie auf);
  nur in einer Hülle `{ AdMob }` bzw. `{ Purchases }` weiterreichen (Falle aus Anigosha).
- Commits auf Deutsch.

## Aufbau
| Ordner/Datei | Inhalt |
| --- | --- |
| `src/spiel/` | `partie.ts` (Kern: Stöße, Verschmelzen, Grenze, „Platz schaffen“), `glas.ts`, `system.ts`, `stufen.ts`, `bot.ts`, Tests |
| `src/zeichnen/` | `planeten.ts` (Planeten mit Gesicht, zwischengespeichert), `szene.ts` (Himmel, Spielfeld, Effekte, Anzeigen), `icon.ts` (App-Symbol, Startbild) |
| `src/ui/` | DOM-Helfer, Symbole (`ICON`), Bilder für Menü und Album |
| `src/bilder/` | Aufbereitete Gemini-Bilder (WebP), erzeugt aus `design/gemini/` |
| `src/app.ts` | Ablauf: Menü (mit laufendem System dahinter), Spiel, Pause, Ende, Album, Einstellungen, Kauf |
| `src/lib/` | Speicher, Fortschritt, Ton, Vibration, Werbung, Werbetakt, Kauf, Bewertung, Sprache |
| `public/` | Impressum, Datenschutz, Web-Manifest, Service Worker, Web-Symbole |
| `android/`, `ios/` | Capacitor-Projekte (nur Hochformat, nur iPhone, ATT in `SceneDelegate.swift`) |
| `scripts/` | Bilder, Store-Texte, Store-Bilder, Rechtstexte, Upload zu Apple und Google (aus LoonPop) |
| `.github/workflows/` | `pages.yml` (Webseite), `android-release.yml`, `ios-release.yml`, `app-store.yml`, `play-eintrag.yml` |
| `docs/store.md` | Was nur der User tun kann, mit allen Antworten für die Formulare |
| `window.PF` | Zugriff für Tests und Bild-Skripte (`app`, `malIcon`, `malStartbild`, …) |

## Befehle
- `npm test`: Spielkern beider Modi, Werbetakt, Bewertung, Sprachen, Store-Textlängen.
- `npm run build`, dann `npm run ui`: simuliertes iPhone (Playwright), Bilder in `tests/screenshots/`.
- `npm run app:bilder`, `npm run store:bilder` (beide nach `npm run build`), `npm run store:texte`, `npm run rechtstexte`.
- ⚠ Im Cloud-Container passt die Playwright-Version nicht zum vorinstallierten Chromium; `scripts/browser.mjs`
  nimmt dann `/opt/pw-browsers/…`. Nicht `playwright install` aufrufen.

## Stellschrauben (gemessen mit dem Bot)
- Sonnensystem: Sonne 34, Gefahrenring 236, Startring 258, Drehung 0,1 rad/s, eigene kleinere Radien für die großen
  Stufen. Zufällig geworfen ~102 Würfe, gezielt ~172 (`src/spiel/system.test.ts`).
- Glas: 360 × 540, Linie 104. Zufällig ~155 Würfe, gezielt ~220.
- Werbung: Vollbild frühestens nach jeder 3. Runde und 90 s Abstand, nie im Spiel; Banner nur im Menü.
- Anzeigen nur nach abgeschlossener Einwilligung und canRequestAds (seit 09.12.2026); Ablauf in `src/lib/einwilligung.ts` (iOS: Status → initialize → Formular). Formular auf iOS nur, wenn Tracking erlaubt ist: nach abgelehntem ATT kein zweites Einwilligungsfenster (Apple 5.1.1(iv)), dann keine Werbung bis zur Zustimmung in den Einstellungen.

## Stand und offene Punkte
Siehe `UEBERGABE.md`.
