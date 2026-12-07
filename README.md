# Planeten-Fusion

Ein Verschmelz-Spiel mit Planeten für iPhone, Android und den Browser.

- **Sonnensystem:** Wirf Planeten vom Rand zur Sonne. Zwei gleiche verschmelzen zum nächstgrößeren, zwei Jupiter
  werden zur Sonne. Das System dreht sich langsam. Bleibt ein Planet außerhalb des Rings, ist das System voll.
- **Klassisch:** Planeten fallen in ein Glas.
- Kette: Sternenstaub → Komet → Asteroid → Mond → Merkur → Mars → Venus → Erde → Neptun → Saturn → Jupiter → Sonne.
- Planeten-Album mit 12 Himmelskörpern und Fakten, 13 Sprachen, offline spielbar.
- Am Rechner: Pfeiltasten zum Zielen, Leertaste zum Werfen, Esc für Pause.

Im Browser: https://almaz6380.github.io/planeten/

## Entwickeln

```bash
npm install
npm run dev                   # lokal ausprobieren
npm test                      # Spielkern, Sprachen, Store-Texte
npm run build && npm run ui   # simuliertes iPhone, Bilder in tests/screenshots/
```

Vite + TypeScript, Capacitor 8 für die Apps. Wie die App in die Stores kommt: `docs/store.md`.
Arbeitsanweisung für Claude Code: `CLAUDE.md`, Stand: `UEBERGABE.md`.

Schrift: Fredoka (SIL Open Font License, `src/schrift/OFL.txt`). Alle Bilder werden im Code gezeichnet.
