// Spielt im simulierten iPhone: Menue, beide Modi, Anleitung, Verschmelzen, Sonne,
// Spielende, „Platz schaffen“, Pause, Album, Einstellungen, Sprachen (auch Arabisch
// von rechts), Rechtstexte. Bilder landen in tests/screenshots/ (nicht im Repo).
// Aufruf: npm run build && npm run ui
import { mkdirSync } from 'node:fs';
import { devices } from 'playwright';
import { browserStarten, seiteStarten } from '../scripts/browser.mjs';

const BILDER = 'tests/screenshots';
mkdirSync(BILDER, { recursive: true });
const { url, stopp } = await seiteStarten(4180);
const browser = await browserStarten();
const ctx = await browser.newContext({ ...devices['iPhone 13'], locale: 'de-DE' });
const page = await ctx.newPage();
const fehler = [];
page.on('pageerror', (e) => fehler.push(e.message));
page.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
page.on('response', (r) => r.status() >= 400 && fehler.push(r.status() + ' ' + r.url()));
let durchgefallen = 0;
const pruefe = (ok, text) => { console.log(`${ok ? 'OK  ' : 'FAIL'} ${text}`); if (!ok) durchgefallen++; };
const warte = (ms) => page.waitForTimeout(ms);
const bild = (name) => page.screenshot({ path: `${BILDER}/${name}.png` });
const app = (f, arg) => page.evaluate(f, arg);
const zustand = () => app(() => PF.app.zustand);
const sim = () => app(() => { const p = PF.app.partie; return { n: p.koerper.length, punkte: p.punkte, fusionen: p.fusionen, wuerfe: p.wuerfe, vorbei: p.vorbei, sonnen: p.sonnen, ks: p.koerper.map((k) => ({ x: k.x, y: k.y, st: k.stufe })) }; });
const welt = (x, y) => app(([x, y]) => PF.app.weltZuBild(x, y), [x, y]);
const tippe = async (x, y) => { const p = await welt(x, y); await page.touchscreen.tap(p.x, p.y); };

await page.goto(url);
await warte(2500);
await bild('01-menue');
pruefe(await page.isVisible('.menue'), 'Menü ist sichtbar');
pruefe((await app(() => PF.app.demo.wuerfe)) > 0, 'im Hintergrund läuft das Sonnensystem');
pruefe((await page.textContent('.menue h1')) === 'Planeten-Fusion', 'Titel auf Deutsch');
pruefe((await page.locator('.modus').count()) === 2, 'zwei Spielarten zur Wahl');

// --- Sonnensystem ---
await page.tap('.modus[data-modus=system]');
await warte(300);
pruefe((await zustand()) === 'spiel' && (await app(() => PF.app.modus)) === 'system', '„Sonnensystem“ startet');
pruefe(await page.isVisible('.tipp'), 'erste Runde zeigt einen Hinweis');
await bild('02-system-start');

await tippe(0, -200);
await warte(200);
let s = await sim();
pruefe(s.wuerfe === 1, 'Antippen oberhalb der Sonne wirft einen Planeten');
await warte(900);
s = await sim();
pruefe(s.n === 1 && s.ks[0].y < 0 && Math.abs(s.ks[0].x) < 60, `er fliegt von oben zur Sonne (x ${s.ks[0]?.x.toFixed(0)}, y ${s.ks[0]?.y.toFixed(0)})`);
pruefe((await page.textContent('.tipp'))?.includes('verschmelzen'), 'nach dem ersten Wurf kommt der zweite Hinweis');

// Zwei schnelle Tipper ergeben zwei Wuerfe
await tippe(200, 0); await warte(80); await tippe(200, 0);
await warte(900);
pruefe((await sim()).wuerfe === 3, 'zwei schnelle Tipper ergeben zwei Würfe');

// Verschmelzen
await app(() => { const p = PF.app.partie; p.aktuell = 3; p.naechster = 3; });
const f0 = (await sim()).fusionen;
await tippe(-200, 50); await warte(650); await tippe(-200, 50);
await warte(1800);
s = await sim();
pruefe(s.fusionen > f0, `zwei gleiche verschmelzen (${s.fusionen - f0}×, ${s.punkte} Punkte)`);

// Schaufenster: alle Planeten rund um die Sonne (nur fuer das Bild)
await app(() => {
  const p = PF.app.partie; p.koerper = [];
  const plaetze = [[10, 0, 120], [9, 115, -50], [8, -110, -60], [7, 70, 95], [6, -85, 90], [5, 30, -105], [4, -40, -100], [3, 125, 30], [2, -128, 20], [1, 90, -110], [0, -95, -115]];
  for (const [st, x, y] of plaetze) p.neu(st, x, y, 0, 0, -100);
  p.hoechste = 10; p.aktuell = 4;
});
await warte(2500);
await bild('03-system-alle');

await app(() => { const p = PF.app.partie; p.koerper = []; p.neu(10, -60, -130, 0, 0, -100); p.neu(10, 60, -130, 0, 0, -100); });
await warte(400);
await bild('04-sonne');
pruefe((await sim()).sonnen === 1, 'zwei Jupiter werden zur Sonne');
await warte(1200);

// Spielende
await app(() => {
  let i = 0;
  const iv = setInterval(() => {
    const p = PF.app.partie;
    if (p.vorbei || PF.app.zustand !== 'spiel') return clearInterval(iv);
    p.abklingen = 0; p.aktuell = 5 + (i % 5); p.drop(i * 2.39996); i++;
  }, 120);
});
await page.waitForSelector('.ende', { timeout: 40000 });
await warte(600);
await bild('05-ende');
const endPunkte = Number((await page.textContent('.end-punkte')).replace(/\D/g, ''));
pruefe(endPunkte > 0, `Endbild zeigt die Punkte (${endPunkte})`);
pruefe((await app(() => JSON.parse(localStorage.getItem('pl_rekord_system')))) === endPunkte, 'Rekord für das Sonnensystem ist gespeichert');
pruefe(!(await page.isVisible('.ende .platz')), 'im Browser gibt es kein Werbevideo');

await app(() => PF.app.platzGeschaffen());
await warte(200);
s = await sim();
pruefe((await zustand()) === 'spiel' && !s.vorbei, '„Platz schaffen“ lässt weiterspielen');
await app(() => PF.app.zeige('ende'));
await page.tap('.ende .nochmal');
await warte(300);
s = await sim();
pruefe((await zustand()) === 'spiel' && s.n === 0 && s.wuerfe === 0, '„Nochmal“ startet neu');

// Pause
await page.tap('.pause-knopf');
await warte(200);
pruefe((await zustand()) === 'pause', 'Pause-Knopf hält an');
await bild('06-pause');
const w0 = await app(() => PF.app.partie.zeit);
await warte(400);
pruefe((await app(() => PF.app.partie.zeit)) === w0, 'in der Pause steht das Spiel');
await page.tap('.pause .zum-menue');
await warte(300);
pruefe((await zustand()) === 'menue', '„Zum Menü“ führt zurück');
pruefe((await page.textContent('.modus[data-modus=system] .rekord')).includes(String(endPunkte).slice(-3)), 'Menü zeigt den Rekord');

// --- Klassisch ---
await page.tap('.modus[data-modus=glas]');
await warte(300);
await tippe(100, 300);
await warte(150);
s = await sim();
pruefe((await app(() => PF.app.modus)) === 'glas' && s.n === 1 && Math.abs(s.ks[0].x - 100) < 4, `Klassisch: Antippen wirft an die Stelle (x ${s.ks[0]?.x.toFixed(0)})`);
for (let i = 0; i < 12; i++) { await tippe(30 + ((i * 137) % 300), 300); await warte(560); }
await warte(800);
await bild('07-klassisch');
await app(() => PF.app.zumMenue());
await warte(200);

// --- Album ---
await page.tap('.album-knopf');
await warte(300);
pruefe((await page.locator('.sammel').count()) === 12, 'Album zeigt 12 Himmelskörper');
const offen = await page.locator('.sammel:not(.zu)').count();
pruefe(offen >= 8, `entdeckte Planeten sind freigeschaltet (${offen})`);
await bild('08-album');
await page.tap('.kopfzeile .rund');
await warte(200);

// --- Einstellungen und Sprachen ---
await page.tap('.einst-knopf');
await warte(300);
await bild('09-einstellungen');
pruefe(!(await page.isVisible('.werbe-einst')), 'Werbe-Einstellungen nur, wo es sie gibt (nicht im Browser)');
await page.locator('.schalter').first().tap();
pruefe((await app(() => JSON.parse(localStorage.getItem('pl_ton')))) === false, 'Ton lässt sich ausschalten und bleibt gespeichert');
await page.locator('.schalter').first().tap();
await page.tap('.sprachen button[lang=en]');
await warte(200);
pruefe((await page.textContent('.kopfzeile h2')) === 'Settings', 'Sprache wechselt sofort auf Englisch');
await page.tap('.sprachen button[lang=ar]');
await warte(200);
pruefe((await app(() => document.documentElement.dir)) === 'rtl', 'Arabisch läuft von rechts nach links');
await bild('10-einstellungen-ar');
await page.tap('.kopfzeile .rund');
await warte(500);
await bild('11-menue-ar');
for (const code of ['es', 'fr', 'it', 'pt', 'tr', 'pl', 'ru', 'ja', 'ko', 'zh']) {
  await app((c) => PF.app.zeige('einst'), code);
  await page.tap(`.sprachen button[lang=${code}]`);
  await app(() => PF.app.zeige('menue'));
  const titel = await page.textContent('.menue h1');
  pruefe(titel && !titel.includes('app.titel'), `${code}: Menü übersetzt („${titel}“)`);
  if (code === 'ja') await bild('12-menue-ja');
}
await app(() => PF.app.zeige('einst'));
await page.tap('.sprachen button[lang=de]');
await app(() => PF.app.zeige('menue'));

// --- Rechtstexte ---
await app(() => PF.app.zeige('einst'));
await page.tap('a[href="./impressum.html"]');
await page.waitForLoadState();
pruefe((await page.textContent('body')).includes('GISA'), 'Impressum ist erreichbar');
await bild('13-impressum');
await page.goto(url + 'datenschutz.html');
const ds = await page.textContent('body');
pruefe(ds.includes('Planeten-Fusion') && ds.includes('AdMob') && ds.includes('GitHub'), 'Datenschutz passt zu Planeten-Fusion');
await page.tap('nav a[href="./"]');
await page.waitForSelector('.menue');
pruefe(true, 'Zurück-Link führt ins Spiel');

// --- Rechner (Querformat) ---
const desk = await browser.newPage({ viewport: { width: 1280, height: 720 } });
desk.on('pageerror', (e) => fehler.push(e.message));
await desk.goto(url); await desk.waitForTimeout(1200);
await desk.click('.modus[data-modus=system]');
await desk.waitForTimeout(400);
const lage = await desk.evaluate(() => { const l = PF.app.lage, R = PF.SYSTEM.START_R; return { oben: l.oy - R * l.s, unten: l.oy + R * l.s }; });
pruefe(lage.oben > 60 && lage.unten < 700, 'am Rechner passt das System ins Fenster');
await desk.screenshot({ path: `${BILDER}/14-rechner.png` });

pruefe(fehler.length === 0, 'keine Fehler in der Konsole' + (fehler.length ? ': ' + fehler.join(' | ') : ''));
await browser.close(); await stopp();
console.log(durchgefallen ? `\n${durchgefallen} Prüfung(en) fehlgeschlagen` : '\nAlles grün');
process.exit(durchgefallen ? 1 : 0);
