// Schreibt App-Symbol, Android-Symbole, Startbilder und die Symbole der Webseite.
// Vorlage: das Gemini-Bild design/gemini/icon.jpg, Startbild mit
// design/gemini/hintergrund.jpg (window.PF.malStartbild).
// Aufruf: npm run build && npm run app:bilder
//
// ⚠ Apple lehnt Symbole mit Alphakanal ab: Das 1024er wird danach mit Pillow
// (python3) ohne Alpha gespeichert.
import { mkdirSync, writeFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { browserStarten, seiteStarten } from './browser.mjs';

const RES = 'android/app/src/main/res';
const IOS = 'ios/App/App/Assets.xcassets';
const STORE = 'store-assets/icon';

const { url, stopp } = await seiteStarten();
const browser = await browserStarten();
const page = await browser.newPage();
await page.goto(url);
await page.waitForFunction(() => window.PF);
await page.evaluate(() => document.fonts.ready);
const alsUrl = (f) => 'data:image/jpeg;base64,' + readFileSync(f).toString('base64');
await page.evaluate(async ([icon, hintergrund]) => {
  const lade = (src) => new Promise((ok, fehler) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fehler; i.src = src; });
  window.__bilder = { icon: await lade(icon), hintergrund: await lade(hintergrund) };
}, [alsUrl('design/gemini/icon.jpg'), alsUrl('design/gemini/hintergrund.jpg')]);

/** art: 'icon' | 'vorne' | 'hinten' | 'start'; maske: 'kreis' | 'eckig' | undefined */
const malen = (art, b, h = b, maske) => page.evaluate(([art, b, h, maske]) => {
  const c = document.createElement('canvas'); c.width = b; c.height = h;
  const g = c.getContext('2d');
  if (maske) {
    g.beginPath();
    if (maske === 'kreis') g.arc(b / 2, b / 2, b / 2, 0, 7); else g.roundRect(0, 0, b, b, b * 0.18);
    g.clip();
  }
  // Android (adaptiv): Das ganze Bild liegt hinten, vorne bleibt leer. Das Handy zeigt
  // nur die Mitte (72 von 108 dp); Sonne und Planeten liegen im Bild innerhalb davon.
  if (art === 'icon' || art === 'hinten') g.drawImage(window.__bilder.icon, 0, 0, b, b);
  else if (art === 'vorne') { /* durchsichtig */ }
  else PF.malStartbild(g, b, h, window.__bilder);
  return c.toDataURL('image/png').split(',')[1];
}, [art, b, h, maske]);
const schreib = async (datei, art, b, h, maske) => {
  mkdirSync(join(datei, '..'), { recursive: true });
  writeFileSync(datei, Buffer.from(await malen(art, b, h, maske), 'base64'));
};
const ohneAlpha = (datei) => execFileSync('python3', ['-c',
  'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[1])', datei]);

// Webseite
await schreib('public/icons/icon-192.png', 'icon', 192);
await schreib('public/icons/icon-512.png', 'icon', 512);
await schreib('public/icons/icon-180.png', 'icon', 180);
await schreib('public/icons/maskable-512.png', 'icon', 512);
// Store
await schreib(`${STORE}/icon-1024.png`, 'icon', 1024); ohneAlpha(`${STORE}/icon-1024.png`);
await schreib(`${STORE}/icon-512.png`, 'icon', 512); ohneAlpha(`${STORE}/icon-512.png`);

let anzahl = 0;
if (existsSync(IOS)) {
  await schreib(`${IOS}/AppIcon.appiconset/AppIcon-512@2x.png`, 'icon', 1024); ohneAlpha(`${IOS}/AppIcon.appiconset/AppIcon-512@2x.png`);
  for (const f of readdirSync(`${IOS}/Splash.imageset`).filter((f) => f.endsWith('.png'))) {
    await schreib(`${IOS}/Splash.imageset/${f}`, 'start', 2732, 2732); anzahl++;
  }
}
if (existsSync(RES)) {
  for (const [ordner, legacy] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
    const z = `${RES}/mipmap-${ordner}`, adaptiv = Math.round((legacy * 108) / 48);
    await schreib(`${z}/ic_launcher_foreground.png`, 'vorne', adaptiv);
    await schreib(`${z}/ic_launcher_background.png`, 'hinten', adaptiv);
    await schreib(`${z}/ic_launcher.png`, 'icon', legacy, legacy, 'eckig');
    await schreib(`${z}/ic_launcher_round.png`, 'icon', legacy, legacy, 'kreis');
  }
  for (const name of ['ic_launcher.xml', 'ic_launcher_round.xml']) {
    mkdirSync(`${RES}/mipmap-anydpi-v26`, { recursive: true });
    writeFileSync(`${RES}/mipmap-anydpi-v26/${name}`, '<?xml version="1.0" encoding="utf-8"?>\n'
      + '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
      + '    <background android:drawable="@mipmap/ic_launcher_background"/>\n'
      + '    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n'
      + '</adaptive-icon>\n');
  }
  const { execSync } = await import('node:child_process');
  const starts = execSync(`find ${RES} -path '*drawable*' -name splash.png`).toString().trim().split('\n').filter(Boolean);
  for (const p of starts) {
    const [b, h] = execFileSync('python3', ['-c', 'import sys; from PIL import Image; print(*Image.open(sys.argv[1]).size)', p]).toString().trim().split(' ').map(Number);
    await schreib(p, 'start', b, h); anzahl++;
  }
}
console.log(`Symbole geschrieben, ${anzahl} Startbilder`);
await browser.close(); await stopp();
