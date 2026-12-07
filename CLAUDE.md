# CLAUDE.md – „Planeten-Fusion“

Der User ist kein Programmierer, schreibt kurz auf Deutsch und arbeitet **nur am Handy**. Antworten auf Deutsch, ohne
Fachbegriffe, Ergebnisse als Bilder im Chat. Immer ehrlich sagen, was nur im simulierten Handy geprüft ist.

## Worum es geht
Ein eigenes Verschmelz-Spiel mit Planeten. Anstoß war ein Video des Users mit der Vorschau eines bekannten
Frucht-Verschmelz-Spiels. Übernommen ist nur die **Spielidee**. Früchte, Namen, Grafiken und Töne des Originals sind
tabu. Der User hat sich am 07.12.2026 für **Planeten** als Thema entschieden.

**Zuhause:** Repo `almaz6380/planeten` (öffentlich, Branch `main`, GitHub Pages unter
`https://almaz6380.github.io/planeten/`). Entstanden im Repo `almaz6380/brainstorm`, Ordner `planeten/`.

## Feste Regeln
- **Eine Datei:** Das Spiel bleibt in `index.html`. Keine Bibliotheken, kein Build-Tool, keine Server, keine Schlüssel,
  keine Kosten, keine Werbung, kein echtes Geld.
- **Wiederholbar:** Zwischen `/* SIM-START */` und `/* SIM-END */` steht kein `Math.random`, kein `Date`, kein DOM,
  nur `mulberry32`. `tests/sim.test.js` liest genau diesen Block und bricht bei Verstößen ab. Marker stehen lassen.
- Deutsch für Texte, Kommentare und Commits. Handy zuerst, Hochformat. `localStorage` (Präfix `pl_`) in try/catch.
- Alle Grafiken werden im Code gezeichnet (`malTextur`, `malGesicht`, `malRing`). Fremde Bilder brauchen einen
  Herkunftsnachweis.
- Nach Änderungen an `index.html`, `manifest.webmanifest` oder den Symbolen die `VERSION` in `sw.js` erhöhen,
  sonst sehen Handys mit installierter App die alte Fassung.

## Aufbau von `index.html`
| Teil | Inhalt |
| --- | --- |
| `K` | Maße und Stellschrauben: Behälter 360 × 540, Linie bei 104, Schwerkraft, Wartezeit 0,5 s, Grenze 2 s |
| `STUFEN` | 11 Himmelskörper mit Radius (12 bis 90) und Punkten (Dreieckszahlen) |
| `Spiel` | Physik und Regeln: `drop(x)`, `step()` (1/120 s, 4 Unterschritte, 2 Durchgänge), `fusion()`, `pruefeLinie()` |
| Darstellung | Planetenbilder werden je Größe einmal gemalt und zwischengespeichert, Licht und Gesicht drehen nicht mit |
| `app` | Ablauf: `demo` (Vorschau-Spiel hinter dem Startbild), `spiel`, `ende` |
| `window.PF` | Zugriff für Tests: `K`, `STUFEN`, `Spiel`, `app`, `weltZuBild`, `malIcon` |

## Dateien
| Datei | Inhalt |
| --- | --- |
| `index.html` | Das ganze Spiel |
| `manifest.webmanifest`, `icons/`, `sw.js` | Ablegen auf dem Startbildschirm, offline spielbar |
| `werkzeug/baue-icons.js` | Malt die Symbole mit der Zeichenfunktion des Spiels |
| `tests/sim.test.js` | Regeln und Physik ohne Browser |
| `tests/ui.test.js` | Simuliertes iPhone, Bilder in `tests/screenshots/` (nicht im Repo) |

## Stand
- Fertig: Spiel, Vorschau-Spiel hinter dem Startbild, Effekte, Töne, Vibration, Rekord, Ton-Schalter, Offline.
- Gemessen (`sim.test.js`): Wer zufällig wirft, schafft im Schnitt etwa 155 Würfe, ein einfacher Bot etwa 220.
- **Auf einem echten Handy lief das Spiel noch nie.** Offen: Wie fühlt es sich dort an (Tempo, Größe, Schwierigkeit)?
- Ideen für später (nicht gebaut): Spieleseite mit Vorschau-Kacheln für alle Spiele, Tages-Herausforderung, Joker
  (z. B. ein schwarzes Loch, das einen Planeten schluckt), Rangliste.
