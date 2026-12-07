# Übergabe – Stand 07.12.2026

## Fertig (Branch `claude/app`, noch NICHT in `main`)
- App-Gerüst nach LoonPop: Vite + TypeScript + Capacitor 8, Projekte für iPhone und Android.
- Zwei Spielarten: **Sonnensystem** (neu, Hauptmodus) und **Klassisch** (Glas).
- Menü mit laufendem Sonnensystem, Album (12 Himmelskörper mit Fakten), Einstellungen (Ton, Vibration, Sprache,
  Werbe-Einstellungen, Käufe wiederherstellen, Impressum, Datenschutz), Pause, Endbild mit Rekord und Konfetti,
  Anleitung in der ersten Runde je Modus.
- 13 Sprachen (Arabisch von rechts nach links), Store-Texte in 13 Sprachen, Store-Bilder für beide Stores,
  Vorstellungsgrafik, Prüfungsbild für den Kauf, App-Symbol und Startbilder.
- Werbung, Kauf und Bewertungsbitte aus LoonPop übernommen; noch mit **Googles Testanzeigen** und ohne
  RevenueCat-Schlüssel (`kaufMoeglich()` ist dann aus, der Knopf „Werbefrei“ fehlt).
- Impressum und Datenschutz aus LoonPop übernommen und angepasst (GitHub Pages statt Cloudflare).
- Workflows für Webseite, Android, iOS, App Store Connect und Play-Eintrag (alle starten als Trockenlauf).

## Geprüft
- `npm test`: alle grün (Spielkern beider Modi, Werbetakt, Bewertung, 13 Sprachen, Store-Textlängen).
- `npm run ui`: simuliertes iPhone 13 in Chromium, alle Prüfungen grün.
- ⚠ **Auf einem echten Handy lief die App noch nie.** Werbung, Kauf, Vibration, Tracking-Abfrage und die nativen
  Builds sind ungeprüft, bis der erste Build über die Workflows läuft.

## Offen (braucht den User, Details in `docs/store.md`)
1. Apple: App ID `at.gallab.planeten`, App in App Store Connect anlegen (Name frei?).
2. Google Play: App anlegen, Dienstkonto freischalten, Übersetzungen anlegen.
3. AdMob: zwei Apps mit je drei Anzeigenblöcken → IDs an Claude; DSGVO-Nachricht veröffentlichen.
4. RevenueCat: Projekt, Produkt `planeten_no_ads`, Entitlement `no_ads` → zwei Schlüssel.
5. Schlüssel ins Repo (Workflow in anigosha braucht einen neuen Eintrag, nur mit „ja“).
6. GitHub Pages auf „GitHub Actions“ umstellen, dann Merge nach `main` (nur mit „ja“).

## Ideen für später
Tages-Herausforderung (gleicher Seed für alle), Joker (schwarzes Loch schluckt einen Planeten), Bestenliste,
weitere Systeme (z. B. Doppelsonne), iPad.
