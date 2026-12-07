// Store-Screenshots, Vorstellungsgrafik und Pruefungsbild fuer den Kauf, aus der
// laufenden App (echte Physik, echte Planeten). Nur das Spielfeld ist fuer das
// Bild gesetzt, damit alle Himmelskoerper zu sehen sind.
//
//   npm run build && npm run store:bilder           alle 13 Sprachen
//   SPRACHEN=de,en npm run store:bilder             nur diese
//
// Ergebnis:
//   store-assets/ios/<code>/1-system.jpg …   1320×2868 (iPhone 6,9", deckt die kleineren ab)
//   store-assets/play/<code>/1-system.jpg …  1080×2160 (Google Play, ≤ 2:1)
//   store-assets/play/feature.png            1024×500  (Vorstellungsgrafik)
//   store-assets/ios/kauf-pruefung.png       Kauf-Karte (Apple verlangt ein Bild je Kauf)
//
// ⚠ Apple 4.3(a): Das erste Bild zeigt das drehende Sonnensystem, nicht das Glas.
// ⚠ Nur iPhone-Bilder: TARGETED_DEVICE_FAMILY = 1, sonst verlangte Apple iPad-Bilder.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { browserStarten, seiteStarten } from './browser.mjs';

const ALLE = ['de', 'en', 'es', 'fr', 'it', 'pt', 'tr', 'pl', 'ru', 'ja', 'ko', 'zh', 'ar'];
const SPRACHEN = process.env.SPRACHEN ? process.env.SPRACHEN.split(',') : ALLE;

const FORMATE = {
  ios: { breite: 1320, hoehe: 2868 },
  play: { breite: 1080, hoehe: 2160 },
};

const UEBERSCHRIFT = {
  de: ['Wirf Planeten zur Sonne', 'Zwei Jupiter werden zur Sonne', 'Entdecke alle 12 Himmelskörper', 'Dazu der Klassiker im Glas'],
  en: ['Throw planets at the sun', 'Two Jupiters make a sun', 'Discover all 12 celestial bodies', 'Plus the classic jar mode'],
  es: ['Lanza planetas hacia el Sol', 'Dos Júpiter forman un Sol', 'Descubre los 12 cuerpos celestes', 'Y además, el modo clásico'],
  fr: ['Lance des planètes vers le Soleil', 'Deux Jupiter font un Soleil', 'Découvre les 12 astres', 'Et le mode classique en bocal'],
  it: ['Lancia pianeti verso il Sole', 'Due Giove diventano un Sole', 'Scopri tutti i 12 corpi celesti', 'In più, la modalità classica'],
  pt: ['Lance planetas rumo ao Sol', 'Dois Júpiteres viram um Sol', 'Descubra os 12 corpos celestes', 'E também o modo clássico'],
  tr: ['Gezegenleri Güneş’e fırlat', 'İki Jüpiter bir Güneş olur', '12 gök cismini keşfet', 'Ayrıca klasik kavanoz modu'],
  pl: ['Rzucaj planety w stronę Słońca', 'Dwa Jowisze tworzą Słońce', 'Odkryj wszystkie 12 ciał niebieskich', 'Do tego klasyczny tryb'],
  ru: ['Бросай планеты к Солнцу', 'Два Юпитера — это Солнце', 'Открой все 12 небесных тел', 'А ещё классический режим'],
  ja: ['惑星を太陽へ投げよう', '木星2つで太陽に！', '12の天体を全部集めよう', 'クラシックモードも'],
  ko: ['행성을 태양으로 던져요', '목성 두 개가 태양이 돼요', '천체 12개를 모두 찾아요', '클래식 모드도 있어요'],
  zh: ['把星球投向太阳', '两个木星变成太阳', '发现全部 12 个天体', '还有经典模式'],
  ar: ['اقذف الكواكب نحو الشمس', 'مشتريان يصنعان شمسًا', 'اكتشف الأجرام السماوية الـ12', 'وأيضًا الوضع الكلاسيكي'],
};
const NAMEN = ['1-system', '2-sonne', '3-album', '4-klassisch'];

const { url, stopp } = await seiteStarten(4181);
const browser = await browserStarten();

/** Bereitet die App fuer Bild i vor (Spielfeld gesetzt, Fortschritt gesetzt). */
async function szene(seite, i) {
  await seite.evaluate((i) => {
    const a = PF.app;
    const plaetze = [[9, 112, -60], [8, -105, -70], [7, 70, 98], [6, -88, 88], [5, 28, -108], [4, -40, -104], [3, 122, 40], [2, -126, 24], [1, 86, -116], [0, -98, -118], [3, 0, 132], [5, -150, 50]];
    if (i === 0 || i === 1) {
      a.starte('system');
      const p = a.partie; p.koerper = [];
      for (const [st, x, y] of plaetze) p.neu(st, x, y, 0, 0, -100);
      p.hoechste = 9; p.punkte = 2486; p.aktuell = 3; p.naechster = 1;
      a.ziel.wert = -Math.PI / 2 - 0.35;
      if (i === 1) { p.koerper = p.koerper.filter((k) => k.stufe < 7); p.neu(10, -62, 135, 0, 0, -100); p.neu(10, 62, 135, 0, 0, -100); p.punkte = 4180; p.hoechste = 10; }
    } else if (i === 2) {
      a.zeige('album');
    } else {
      a.starte('glas');
      const p = a.partie; p.koerper = [];
      for (const [st, x, y] of [[9, 90, 460], [8, 260, 470], [7, 250, 330], [6, 110, 330], [5, 60, 240], [4, 300, 240], [3, 190, 250], [2, 240, 180], [1, 140, 190], [0, 320, 170]]) p.neu(st, x, y, 0, 0, -100);
      p.hoechste = 9; p.punkte = 1730; p.aktuell = 2;
    }
    document.querySelector('.tipp')?.remove();
  }, i);
  await seite.waitForTimeout(i === 1 ? 420 : 1600); // Sonne: mitten im Lichtblitz
}

async function zusammensetzen(seite, roh, text, f, rtl) {
  // Bild der App in einen Rahmen mit Ueberschrift setzen (eigene leere Seite).
  const bild = await browser.newPage({ viewport: { width: f.breite, height: f.hoehe }, deviceScaleFactor: 1 });
  const b64 = roh.toString('base64'), rand = Math.round(f.breite * 0.07), kopf = Math.round(f.hoehe * 0.16);
  const appB = f.breite - 2 * rand, appH = f.hoehe - kopf - rand;
  await bild.setContent(`<html dir="${rtl ? 'rtl' : 'ltr'}"><body style="margin:0;width:${f.breite}px;height:${f.hoehe}px;overflow:hidden;
    background:linear-gradient(160deg,#2a1c6e,#070a1f 55%,#1b1446);font-family:Fredoka,system-ui,sans-serif">
    <div style="height:${kopf}px;display:flex;align-items:center;justify-content:center;padding:0 ${rand}px;box-sizing:border-box;
      color:#fff6c8;font-weight:700;font-size:${Math.round(f.breite * 0.068)}px;text-align:center;line-height:1.15">${text}</div>
    <div style="margin:0 ${rand}px;width:${appB}px;height:${appH}px;border-radius:${Math.round(f.breite * 0.06)}px;overflow:hidden;
      box-shadow:0 0 0 ${Math.round(f.breite * 0.008)}px rgba(200,210,255,.35),0 30px 80px rgba(0,0,0,.5);
      background:url(data:image/png;base64,${b64}) center/cover no-repeat"></div></body></html>`);
  await bild.evaluate(() => document.fonts.ready);
  const aus = await bild.screenshot({ type: 'jpeg', quality: 90 });
  await bild.close();
  return aus;
}

for (const [store, f] of Object.entries(FORMATE)) {
  // App-Bildschirm im Seitenverhaeltnis des Rahmens, 3-fach scharf
  const rand = Math.round(f.breite * 0.07), kopf = Math.round(f.hoehe * 0.16);
  const cssB = 390, cssH = Math.round((cssB * (f.hoehe - kopf - rand)) / (f.breite - 2 * rand));
  for (const code of SPRACHEN) {
    const ctx = await browser.newContext({ viewport: { width: cssB, height: cssH }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    await ctx.addInitScript(([code]) => {
      localStorage.setItem('pl_sprache', JSON.stringify(code));
      localStorage.setItem('pl_album', JSON.stringify([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
      localStorage.setItem('pl_rekord_system', JSON.stringify(5240));
      localStorage.setItem('pl_rekord_glas', JSON.stringify(2310));
      localStorage.setItem('pl_anleitung_system', 'true'); localStorage.setItem('pl_anleitung_glas', 'true');
    }, [code]);
    const seite = await ctx.newPage();
    await seite.goto(url);
    await seite.waitForFunction(() => window.PF);
    await seite.evaluate(() => document.fonts.ready);
    mkdirSync(`store-assets/${store}/${code}`, { recursive: true });
    for (let i = 0; i < 4; i++) {
      await szene(seite, i);
      const roh = await seite.screenshot();
      const fertig = await zusammensetzen(seite, roh, UEBERSCHRIFT[code][i], f, code === 'ar');
      writeFileSync(`store-assets/${store}/${code}/${NAMEN[i]}.jpg`, fertig);
    }
    await ctx.close();
    console.log(`${store}/${code}`);
  }
}

// Vorstellungsgrafik (Google Play) und Pruefungsbild fuer den Kauf (Apple)
{
  const seite = await browser.newPage({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3 });
  await seite.addInitScript(() => localStorage.setItem('pl_sprache', JSON.stringify('de')));
  await seite.goto(url + '?kaufvorschau');
  await seite.waitForFunction(() => window.PF);
  await seite.evaluate(() => document.fonts.ready);
  const alsUrl = (f) => 'data:image/jpeg;base64,' + readFileSync(f).toString('base64');
  const b64 = await seite.evaluate(async ([icon, hintergrund]) => {
    const lade = (src) => new Promise((ok, fehler) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fehler; i.src = src; });
    const c = document.createElement('canvas'); c.width = 1024; c.height = 500;
    const g = c.getContext('2d');
    PF.malStartbild(g, 1024, 500, { icon: await lade(icon), hintergrund: await lade(hintergrund) });
    g.save(); g.translate(-170, 0); g.fillStyle = 'rgba(0,0,0,0)'; g.restore();
    g.font = '700 84px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const v = g.createLinearGradient(0, 375, 0, 445);
    v.addColorStop(0, '#fff7b8'); v.addColorStop(0.48, '#ffd84d'); v.addColorStop(1, '#f5a01f');
    g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#1d2f86'; g.strokeText('Planeten-Fusion', 512, 414);
    g.fillStyle = v; g.fillText('Planeten-Fusion', 512, 410);
    return c.toDataURL('image/png').split(',')[1];
  }, [alsUrl('design/gemini/icon.jpg'), alsUrl('design/gemini/hintergrund.jpg')]);
  mkdirSync('store-assets/play', { recursive: true });
  writeFileSync('store-assets/play/feature.png', Buffer.from(b64, 'base64'));
  await seite.evaluate(() => PF.app.zeige('kauf'));
  await seite.waitForTimeout(800);
  mkdirSync('store-assets/ios', { recursive: true });
  await seite.screenshot({ path: 'store-assets/ios/kauf-pruefung.png' });
  console.log('play/feature.png, ios/kauf-pruefung.png');
}
await browser.close(); await stopp();
