import './stil.css';
import { startApp, testZugang } from './app.ts';
import { malIcon, malStartbild } from './zeichnen/icon.ts';
import { malPlanet } from './zeichnen/planeten.ts';
import { STUFEN, SONNE } from './spiel/stufen.ts';
import { GLAS } from './spiel/glas.ts';
import { SYSTEM } from './spiel/system.ts';
import { Capacitor } from '@capacitor/core';

declare global { interface Window { PF: unknown } }
window.PF = { app: testZugang, malIcon, malStartbild, malPlanet, STUFEN, SONNE, GLAS, SYSTEM };

startApp();

// Offline im Browser: Service Worker nur auf der Webseite, nie in der App
// (dort liegen die Dateien ohnehin im Paket).
if (!Capacitor.isNativePlatform() && 'serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}
