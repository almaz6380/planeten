# Planeten-Fusion

Ein Verschmelz-Spiel fürs Handy: Planeten fallen in einen Behälter, zwei gleiche verschmelzen zum nächstgrößeren.
Alles steckt in **einer einzigen `index.html`**, ohne Bibliotheken, Server, Schlüssel oder Kosten.

## Spielen
- **Ziehen** zum Zielen, **loslassen** zum Fallenlassen (oder einfach dorthin tippen).
- Zwei gleiche Planeten, die sich berühren, verschmelzen zum nächstgrößeren und bringen Punkte.
- Kette: Sternenstaub → Komet → Asteroid → Mond → Merkur → Mars → Venus → Erde → Neptun → Saturn → Jupiter.
  **Zwei Jupiter ergeben eine Sonne:** +100 Punkte, danach verglüht sie und macht Platz.
- Von oben fallen nur die fünf kleinsten. Oben rechts steht, welcher danach kommt.
- Bleibt ein Planet länger als 2 Sekunden über der gestrichelten Linie, ist das All voll und das Spiel vorbei.
- Punkte je Verschmelzung: 1, 3, 6, 10, 15, 21, 28, 36, 45, 55 (Sonne 100). Der Rekord wird gespeichert.
- Am Rechner: Pfeiltasten links/rechts und Leertaste.

## Starten
- Lokal: im Ordner `python3 -m http.server 8767`, dann `http://localhost:8767/` öffnen.
- Online: `https://almaz6380.github.io/planeten/` (Repo `almaz6380/planeten`, GitHub *Settings → Pages* → Branch
  `main`, Ordner `/ (root)`). Auf dem Handy über *Teilen → Zum Home-Bildschirm* wie eine App ablegen. Danach läuft es
  auch ohne Internet.

## Tests
- `node tests/sim.test.js`: Regeln und Physik ohne Browser (Wiederholbarkeit, Verschmelzen, Sonne, Stabilität,
  Spielende, Tempo).
- `node tests/ui.test.js`: spielt im simulierten iPhone (braucht Playwright und den laufenden Server).
- `node werkzeug/baue-icons.js`: malt die App-Symbole neu.

Arbeitsanweisung für Claude Code: siehe `CLAUDE.md`.
