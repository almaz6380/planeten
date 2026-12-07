// Ablauf der App: Menue (mit laufendem Sonnensystem im Hintergrund), Spiel, Pause,
// Ende, Album, Einstellungen, Kauf. Das Spielfeld ist ein Canvas, alle Fenster
// sind schlichte DOM-Schichten in #ui.
import { DT, type Ereignis, type Partie } from './spiel/partie.ts';
import { Glas, GLAS } from './spiel/glas.ts';
import { System, SYSTEM } from './spiel/system.ts';
import { SONNE, STUFEN } from './spiel/stufen.ts';
import { botZiel } from './spiel/bot.ts';
import { mulberry32 } from './spiel/zufall.ts';
import { berechneLage, Effekte, malHimmel, malKette, malPartie, malVorschau, type Lage, type Rechteck } from './zeichnen/szene.ts';
import { bilderLeeren, FARBEN } from './zeichnen/planeten.ts';
import { el, ICON, meldung } from './ui/dom.ts';
import { glasBild, planetBild, systemBild } from './ui/bilder.ts';
import { beiSprachwechsel, setzeSprache, sprache, t, zahl } from './i18n/index.ts';
import { SPRACHEN, istRtl } from './lib/sprache.ts';
import { anleitungFertig, anleitungGesehen, entdecke, entdeckt, rekord, rekordMelden, rundeGespielt, runden, type Modus } from './lib/fortschritt.ts';
import { setzeTon, ton, tonAn, wecken } from './lib/ton.ts';
import * as haptik from './lib/haptik.ts';
import { aufBannerHoehe, einwilligungAendern, einwilligungAenderbar, menueSichtbar, partieGezaehlt, starteWerbung, videoMoeglich, vielleichtVollbild, zeigeBelohnungsvideo } from './lib/werbung.ts';
import { kaeufeWiederherstellen, kaufMoeglich, preisHolen, werbefreiPruefen, werbungEntfernen } from './lib/kauf.ts';
import { vielleichtUmBewertungBitten } from './lib/bewertung.ts';
import { version } from '../package.json';
import { Capacitor } from '@capacitor/core';

export type Zustand = 'menue' | 'album' | 'einst' | 'kauf' | 'spiel' | 'pause' | 'ende';
const MENUE_ZUSTAENDE: readonly Zustand[] = ['menue', 'album', 'einst', 'kauf'];

const cv = document.getElementById('cv') as HTMLCanvasElement;
const ctx = cv.getContext('2d')!;
const ui = document.getElementById('ui')!;
const sicher = document.getElementById('sicher')!;

// --- Zustand ------------------------------------------------------------------
let zustand: Zustand = 'menue';
let modus: Modus = 'system';
let partie: Partie = new System(1);
let demo: Partie = new System(7);
// (wird in startApp() vorgespult)
const demoZufall = mulberry32(99);
let demoWarte = 1;
const fx = new Effekte(), demoFx = new Effekte();
let zeit = 0, rest = 0, zuletzt = 0;
let vw = 0, vh = 0, dpr = 1, maxDpr = 2, oben = 0, unten = 0;
let lage: Lage = { s: 1, ox: 0, oy: 0 }, demoLage: Lage = { s: 1, ox: 0, oy: 0 };
let demoRahmen: Rechteck = { x: 0, y: 0, b: 1, h: 1 };
let werbefrei = false;

// Zielen
const ziel = { aktiv: false, wert: 0, hilfe: true };
let wartend: number | null = null;
let zeigerId: number | null = null;

// je Partie
let alterRekord = 0, rekordGefeiert = false, endeUhr = -1, gezaehlt = false, warnte = false, neuerRekord = false;
let anleitung = 0, anleitungUhr = 0;

const rtl = () => istRtl(sprache());

// --- Groesse und Pixeldichte --------------------------------------------------
function messen() {
  const st = getComputedStyle(sicher);
  oben = parseFloat(st.paddingTop) || 0; unten = parseFloat(st.paddingBottom) || 0;
  vw = window.innerWidth; vh = window.innerHeight;
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  lage = berechneLage(partie.modus, spielRahmen());
  demoLageMessen();
}
function spielRahmen(): Rechteck {
  const y = oben + 84, h = vh - unten - 46 - y;
  return { x: 6, y, b: vw - 12, h };
}
function demoLageMessen() {
  const kopf = ui.querySelector('.menue-kopf')?.getBoundingClientRect();
  const modi = ui.querySelector('.modi')?.getBoundingClientRect();
  const y0 = kopf ? kopf.bottom + 4 : oben + 100, y1 = modi ? modi.top - 4 : vh * 0.6;
  demoRahmen = { x: 0, y: y0, b: vw, h: Math.max(120, y1 - y0) };
  demoLage = berechneLage('system', demoRahmen);
}

// Bildrate laufend messen: Ist das Handy zu langsam, mit weniger Bildpunkten malen.
let schnitt = 16, langsam = 0;
function bildrateMessen(ms: number) {
  schnitt = schnitt * 0.95 + Math.min(100, ms) * 0.05;
  if (schnitt > 24 && dpr > 1) {
    if (++langsam > 120) { dpr = Math.max(1, dpr - 0.5); langsam = 0; schnitt = 16; bilderLeeren(); messen(); }
  } else langsam = 0;
}

// --- Partie ------------------------------------------------------------------
function neuePartie(m: Modus) {
  modus = m;
  const seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
  partie = m === 'system' ? new System(seed) : new Glas(seed);
  ziel.wert = m === 'system' ? -Math.PI / 2 : GLAS.B / 2;
  ziel.aktiv = false; wartend = null; rest = 0;
  fx.leeren();
  alterRekord = rekord(m); rekordGefeiert = false; endeUhr = -1; gezaehlt = false; warnte = false; neuerRekord = false;
  anleitung = anleitungGesehen(m) ? 0 : 1; anleitungUhr = 0;
  lage = berechneLage(partie.modus, spielRahmen());
}

function neueDemo() {
  demo = new System(Math.floor(demoZufall() * 1e9));
  demoFx.leeren(); demoWarte = 0.6;
  // Vorspulen: Das Menue soll gleich ein belebtes System zeigen, kein leeres.
  for (let i = 0; i < 120 * 22 && !demo.vorbei; i++) {
    if (demo.bereit && demo.abklingen <= -0.25) demo.drop(botZiel(demo, demoZufall, true));
    demo.step(); demo.ereignisse.length = 0;
  }
  if (demo.vorbei) neueDemo();
}

function werfen() {
  if (zustand !== 'spiel' || partie.vorbei) return;
  if (partie.bereit) partie.drop(ziel.wert);
  else wartend = ziel.wert; // zu schnell getippt: kommt nach der Wartezeit
}

function ereignisse(p: Partie, f: Effekte, echt: boolean) {
  const sys = p.modus === 'system';
  for (const e of p.ereignisse) verarbeite(e, f, echt, sys);
  p.ereignisse.length = 0;
}

function verarbeite(e: Ereignis, f: Effekte, echt: boolean, sys: boolean) {
  const schwer = sys ? 0 : 300;
  switch (e.art) {
    case 'wurf':
      if (echt) { ton.wurf(); haptik.tippen(); entdecke(e.stufe); weiterAnleitung(1); }
      break;
    case 'fusion':
      f.funken(e.x, e.y, 8 + e.stufe * 2, 110 + e.stufe * 14, FARBEN[e.stufe], schwer);
      f.ring(e.x, e.y, STUFEN[e.stufe].r * 0.6, STUFEN[e.stufe].r * 1.6, FARBEN[e.stufe][0], 3);
      if (!echt) break;
      f.text(e.x, e.y - 10, '+' + e.punkte);
      ton.fusion(e.stufe);
      if (e.stufe >= 6) { haptik.stoss(); f.wackeln = Math.max(f.wackeln, e.stufe - 3); } else haptik.tippen();
      if (entdecke(e.stufe)) entdeckung(e.stufe);
      weiterAnleitung(2);
      break;
    case 'sonne':
      f.blitz = 1; f.wackeln = 14;
      f.konfetti(e.x, e.y); f.ring(e.x, e.y, 20, 240, '#ffd65a', 8, 1.6);
      if (!echt) break;
      f.text(e.x, e.y - 20, t('effekt.sonne', { n: e.punkte }), true);
      ton.sonne(); haptik.schwer();
      if (entdecke(SONNE)) entdeckung(SONNE);
      break;
    case 'platz':
      f.funken(e.x, e.y, 14, 160, ['#ffffff', '#8fd3ff'], schwer);
      break;
    case 'ende':
      if (!echt) break;
      ton.ende(); haptik.warnung();
      f.ring(e.x, e.y, 10, 90, '#ff5070', 5, 2);
      endeUhr = 1.1;
      break;
  }
}

function entdeckung(stufe: number) {
  ton.entdeckt(); haptik.erfolg();
  meldung(ui, '✨ ' + t('effekt.entdeckt', { name: t('stufe.' + stufe) }), 2800);
}

// --- Anleitung (erste Partie je Modus) -----------------------------------------
const TIPPS: Record<Modus, string[]> = {
  system: ['tipp.system.1', 'tipp.2', 'tipp.system.3'],
  glas: ['tipp.glas.1', 'tipp.2', 'tipp.glas.3'],
};
function weiterAnleitung(nachSchritt: number) {
  if (anleitung !== nachSchritt) return;
  anleitung++; anleitungUhr = 0; zeigeTipp();
}
function anleitungTick(dt: number) {
  if (!anleitung) return;
  anleitungUhr += dt;
  if ((anleitung === 2 && anleitungUhr > 7) || (anleitung === 3 && anleitungUhr > 5)) {
    if (anleitung === 3) { anleitung = 0; anleitungFertig(modus); } else anleitung++;
    anleitungUhr = 0; zeigeTipp();
  }
}
function zeigeTipp() {
  ui.querySelector('.tipp')?.remove();
  const schicht = ui.querySelector('.spiel-schicht');
  if (!anleitung || !schicht) return;
  schicht.append(el('div', { class: 'tipp', role: 'status' }, t(TIPPS[modus][anleitung - 1])));
}

// --- Eingabe -----------------------------------------------------------------
function zielAus(x: number, y: number) {
  if (partie.modus === 'glas') ziel.wert = Math.max(0, Math.min(GLAS.B, (x - lage.ox) / lage.s));
  else ziel.wert = Math.atan2(y - lage.oy, x - lage.ox);
}
cv.addEventListener('pointerdown', (e) => {
  wecken();
  if (zustand !== 'spiel' || zeigerId !== null) return;
  zeigerId = e.pointerId; cv.setPointerCapture(e.pointerId);
  ziel.aktiv = true; zielAus(e.clientX, e.clientY);
});
cv.addEventListener('pointermove', (e) => {
  if (zustand !== 'spiel') return;
  if (e.pointerId === zeigerId || (zeigerId === null && e.pointerType === 'mouse')) zielAus(e.clientX, e.clientY);
});
const loslassen = (e: PointerEvent, werfe: boolean) => {
  if (e.pointerId !== zeigerId) return;
  zeigerId = null; ziel.aktiv = false;
  if (werfe) { zielAus(e.clientX, e.clientY); werfen(); }
};
cv.addEventListener('pointerup', (e) => loslassen(e, true));
cv.addEventListener('pointercancel', (e) => loslassen(e, false));

window.addEventListener('keydown', (e) => {
  if (zustand === 'spiel') {
    const schritt = partie.modus === 'glas' ? 12 : 0.08;
    if (e.key === 'ArrowLeft') ziel.wert -= schritt;
    else if (e.key === 'ArrowRight') ziel.wert += schritt;
    else if (e.key === ' ' || e.key === 'Enter') { wecken(); werfen(); }
    else if (e.key === 'Escape' || e.key === 'p') pause();
    else return;
    if (partie.modus === 'glas') ziel.wert = Math.max(0, Math.min(GLAS.B, ziel.wert));
    e.preventDefault();
  } else if (zustand === 'pause' && e.key === 'Escape') weiter();
});

document.addEventListener('visibilitychange', () => { if (document.hidden && zustand === 'spiel' && !partie.vorbei) pause(); });
window.addEventListener('resize', () => { messen(); });

// --- Fenster -----------------------------------------------------------------
function knopf(text: string | Node, klasse: string, bei: () => void, attr: Record<string, unknown> = {}) {
  return el('button', { class: 'knopf ' + klasse, onclick: () => { ton.klick(); haptik.tippen(); bei(); }, ...attr }, text);
}
function rundKnopf(icon: string, label: string, bei: () => void, klasse = '') {
  return el('button', { class: 'rund ' + klasse, 'aria-label': label, html: icon, onclick: () => { ton.klick(); bei(); } });
}
/** Knopfinhalt: goldene Kachel und Text (Text als Textknoten, nie als HTML). */
function mitIcon(icon: string, text: string) {
  const s = el('span', { class: 'mit-icon', html: icon });
  s.append(el('span', {}, text));
  return s;
}
function kopfzeile(titel: string, zurueck: () => void) {
  return el('div', { class: 'kopfzeile' }, rundKnopf(ICON.zurueck, t('allg.zurueck'), zurueck, 'spiegeln'), el('h2', { class: 'titel' }, titel), el('div', { class: 'platz' }));
}

function zeige(z: Zustand) {
  zustand = z;
  ui.replaceChildren();
  menueSichtbar(MENUE_ZUSTAENDE.includes(z));
  switch (z) {
    case 'menue': ui.append(menue()); requestAnimationFrame(demoLageMessen); break;
    case 'album': ui.append(album()); break;
    case 'einst': ui.append(einstellungen()); break;
    case 'kauf': ui.append(menue(), kaufKarte()); break;
    case 'spiel': ui.append(spielSchicht()); zeigeTipp(); break;
    case 'pause': ui.append(spielSchicht(), pauseKarte()); break;
    case 'ende': ui.append(endeKarte()); break;
  }
}

function menue() {
  const modusKnopf = (m: Modus, haupt: boolean) => {
    const r = rekord(m);
    return el('button', { class: 'modus' + (haupt ? ' haupt' : ''), 'data-modus': m, onclick: () => { ton.klick(); haptik.tippen(); starte(m); } },
      m === 'system' ? systemBild() : glasBild(),
      el('div', {}, el('b', {}, t('modus.' + m)), el('span', {}, t('modus.' + m + '.info'))),
      el('i', { class: 'rekord' }, r > 0 ? t('menue.rekord', { n: zahl(r) }) : t('menue.neu')));
  };
  const leiste = el('div', { class: 'leiste' },
    knopf(mitIcon(ICON.album, t('menue.album')), 'album-knopf hell', () => zeige('album')),
    knopf(mitIcon(ICON.zahnrad, t('menue.einstellungen')), 'einst-knopf', () => zeige('einst')));
  // „Werbefrei“ als goldene Kachel oben in der Ecke (nur in der App, solange nicht gekauft)
  const kauf = kaufMoeglich() && !werbefrei
    ? el('button', { class: 'eck-knopf kauf-knopf', 'aria-label': t('menue.werbefrei'), html: ICON.stern,
      onclick: () => { ton.klick(); haptik.tippen(); zeige('kauf'); } }, el('small', {}, t('menue.werbefrei')))
    : null;
  return el('div', { class: 'schicht durch menue' }, kauf,
    el('div', { class: 'menue-kopf' }, el('h1', { class: 'titel logo' }, t('app.titel')), el('p', {}, t('menue.untertitel'))),
    el('div', { class: 'luecke' }),
    el('div', { class: 'modi' }, modusKnopf('system', true), modusKnopf('glas', false)),
    leiste);
}

function album() {
  const e = new Set(entdeckt());
  const karten = Array.from({ length: SONNE + 1 }, (_, st) => {
    const ok = e.has(st);
    return el('div', { class: 'sammel' + (ok ? '' : ' zu') }, planetBild(st, 96, ok),
      el('b', {}, ok ? t('stufe.' + st) : '?'), el('small', {}, ok ? t('fakt.' + st) : t('album.gesperrt')));
  });
  return el('div', { class: 'schicht dunkel album' },
    kopfzeile(t('album.titel'), () => zeige('menue')),
    el('p', { class: 'leise' }, t('album.fortschritt', { n: e.size, m: SONNE + 1 })),
    el('div', { class: 'liste' }, el('div', { class: 'raster' }, ...karten)));
}

function schalter(text: string, an: () => boolean, setze: (v: boolean) => void) {
  const b = el('button', { class: 'schalter', role: 'switch' }, el('span', {}, text), el('i', {}));
  const zeichne = () => { b.classList.toggle('an', an()); b.setAttribute('aria-checked', String(an())); b.querySelector('i')!.textContent = t(an() ? 'einst.an' : 'einst.aus'); };
  b.addEventListener('click', () => { setze(!an()); ton.klick(); zeichne(); });
  zeichne();
  return b;
}

function einstellungen() {
  const sprachen = el('div', { class: 'sprachen' }, ...SPRACHEN.map((s) =>
    el('button', { class: s.code === sprache() ? 'aktiv' : '', lang: s.code, onclick: () => { ton.klick(); setzeSprache(s.code); } }, s.name)));
  const einst = el('div', { class: 'einst' },
    schalter(t('einst.ton'), tonAn, setzeTon),
    schalter(t('einst.vibration'), haptik.vibrationAn, haptik.setzeVibration),
    el('h3', { class: 'titel unterkopf' }, t('einst.sprache')), sprachen);
  const werbeKnopf = knopf(t('einst.werbung'), 'werbe-einst', () => void einwilligungAendern());
  werbeKnopf.hidden = true;
  void einwilligungAenderbar().then((ja) => { werbeKnopf.hidden = !ja; });
  einst.append(werbeKnopf);
  if (kaufMoeglich()) einst.append(knopf(t('einst.wiederherstellen'), 'wiederherstellen', async () => {
    const r = await kaeufeWiederherstellen();
    if (r.ok && r.werbefrei) { werbefrei = true; meldung(ui, t('kauf.wiederhergestellt')); }
    else meldung(ui, t(r.ok ? 'kauf.nichtsGefunden' : 'kauf.fehler'));
  }));
  einst.append(
    el('div', { class: 'links' },
      el('a', { href: './impressum.html' }, t('einst.impressum')),
      el('a', { href: './datenschutz.html' }, t('einst.datenschutz'))),
    el('p', { class: 'leise mitte-text' }, t('einst.version', { v: version })));
  return el('div', { class: 'schicht dunkel einstellungen' }, kopfzeile(t('einst.titel'), () => zeige('menue')), el('div', { class: 'liste' }, einst));
}

function kaufKarte() {
  const kaufen = knopf(t('kauf.knopfOhnePreis'), 'haupt kaufen', async () => {
    kaufen.disabled = true;
    const r = await werbungEntfernen();
    kaufen.disabled = false;
    if (r.ok && r.werbefrei) { werbefrei = true; meldung(ui, t('kauf.danke')); zeige('menue'); }
    else if (!r.ok) meldung(ui, t(r.grund === 'abgebrochen' ? 'kauf.abgebrochen' : 'kauf.fehler'));
  });
  void preisHolen().then((p) => { if (p) kaufen.textContent = t('kauf.knopf', { preis: p }); });
  return el('div', { class: 'schicht dunkel mitte kauf' },
    el('div', { class: 'karte' },
      el('div', { class: 'kauf-stern', html: ICON.stern }),
      el('h2', { class: 'titel' }, t('kauf.titel')), el('p', {}, t('kauf.text')),
      kaufen, knopf(t('allg.zurueck'), '', () => zeige('menue'))));
}

function spielSchicht() {
  return el('div', { class: 'schicht durch spiel-schicht' }, rundKnopf(ICON.pause, t('pause.titel'), pause, 'rechts pause-knopf'));
}

function pauseKarte() {
  return el('div', { class: 'schicht dunkel mitte pause' },
    el('div', { class: 'karte' },
      el('h2', { class: 'titel' }, t('pause.titel')),
      knopf(t('pause.weiter'), 'haupt weiter', weiter),
      knopf(mitIcon(ICON.neu, t('pause.neu')), 'neu', () => starte(modus)),
      knopf(mitIcon(ICON.haus, t('pause.menue')), 'zum-menue', zumMenue),
      el('div', { class: 'zeile' },
        schalter(t('einst.ton'), tonAn, setzeTon),
        schalter(t('einst.vibration'), haptik.vibrationAn, haptik.setzeVibration))));
}

function endeKarte() {
  const p = partie;
  const kinder: Node[] = [
    el('h2', { class: 'titel' }, t('ende.titel.' + modus)),
    el('div', { class: 'gross verlauf end-punkte' }, zahl(p.punkte)),
    el('p', { class: neuerRekord ? 'neuer-rekord' : 'leise' }, neuerRekord ? '🏆 ' + t('ende.neuerRekord') : t('ende.rekord', { n: zahl(rekord(modus)) })),
    el('div', { class: 'groesster' }, planetBild(p.hoechste, 44, true), el('span', {}, t('ende.groesster', { name: t('stufe.' + p.hoechste) }))),
  ];
  if (p.platzMoeglich && videoMoeglich()) {
    const b = knopf(mitIcon(ICON.video, t('ende.platz')), 'video platz', async () => {
      b.disabled = true;
      const r = await zeigeBelohnungsvideo();
      if (r === 'earned') platzGeschaffen();
      else { b.disabled = false; if (r === 'unavailable') meldung(ui, t('ende.platzFehler')); }
    });
    kinder.push(b, el('p', { class: 'leise' }, t('ende.platzInfo')));
  }
  kinder.push(el('div', { class: 'zeile' },
    knopf(mitIcon(ICON.haus, t('ende.menue')), 'zum-menue', () => endeVerlassen(false)),
    knopf(mitIcon(ICON.neu, t('ende.nochmal')), 'haupt nochmal', () => endeVerlassen(true))));
  return el('div', { class: 'schicht dunkel mitte ende' }, el('div', { class: 'karte' }, ...kinder));
}

// --- Uebergaenge ---------------------------------------------------------------
function starte(m: Modus) { neuePartie(m); zeige('spiel'); }
function pause() { if (zustand === 'spiel') zeige('pause'); }
function weiter() { if (zustand === 'pause') { zuletzt = performance.now(); zeige('spiel'); } }
function zumMenue() { neueDemo(); zeige('menue'); }

function spielVorbei() {
  endeUhr = -1;
  if (!gezaehlt) { gezaehlt = true; rundeGespielt(); partieGezaehlt(); }
  if (rekordMelden(modus, partie.punkte) && partie.punkte > 0) {
    neuerRekord = true; ton.rekord(); haptik.erfolg();
    fx.konfetti(partie.modus === 'glas' ? GLAS.B / 2 : 0, partie.modus === 'glas' ? GLAS.H / 3 : -100);
  }
  zeige('ende');
}

function platzGeschaffen() {
  if (!partie.platzSchaffen()) return;
  ton.platz(); haptik.erfolg();
  zeige('spiel');
}

function endeVerlassen(nochmal: boolean) {
  const vollbild = vielleichtVollbild();
  // Bewertungsbitte nur nach einer guten Partie, nie zusammen mit Werbung.
  if (neuerRekord || partie.hoechste >= 8) void vielleichtUmBewertungBitten(runden(), vollbild);
  if (nochmal) starte(modus); else zumMenue();
}

// --- Schleife ------------------------------------------------------------------
function rechne(dt: number) {
  if (zustand === 'spiel') {
    rest += dt; let n = 0;
    while (rest >= DT && n < 10) {
      if (wartend !== null && partie.bereit) { partie.drop(wartend); wartend = null; }
      partie.step(); ereignisse(partie, fx, true); rest -= DT; n++;
    }
    if (n === 10) rest = 0;
    if (!rekordGefeiert && alterRekord > 0 && partie.punkte > alterRekord) {
      rekordGefeiert = true; ton.rekord();
      fx.text(partie.modus === 'glas' ? GLAS.B / 2 : 0, partie.modus === 'glas' ? GLAS.LINIE + 40 : -SYSTEM.GRENZE_R + 40, t('hud.neuerRekord'), true);
    }
    const g = partie.gefahr > 0;
    if (g && !warnte) haptik.warnung();
    warnte = g;
    anleitungTick(dt);
    if (endeUhr > 0) { endeUhr -= dt; if (endeUhr <= 0) spielVorbei(); }
    fx.tick(dt);
  } else if (zustand === 'ende') {
    fx.tick(dt);
  } else if (MENUE_ZUSTAENDE.includes(zustand)) {
    rest += dt; let n = 0;
    while (rest >= DT && n < 10) {
      demoWarte -= DT;
      if (demoWarte <= 0 && demo.bereit) { demo.drop(botZiel(demo, demoZufall, true)); demoWarte = 0.8 + demoZufall() * 0.6; }
      demo.step(); ereignisse(demo, demoFx, false); rest -= DT; n++;
    }
    if (n === 10) rest = 0;
    if (demo.vorbei || demo.wuerfe > 140) neueDemo();
    demoFx.tick(dt);
  }
}

function male() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  malHimmel(ctx, vw, vh, dpr, zeit);
  const imMenue = MENUE_ZUSTAENDE.includes(zustand);
  if (imMenue) {
    ctx.globalAlpha = zustand === 'menue' ? 0.95 : 0.6;
    malPartie(ctx, demo, demoLage, dpr, zeit, { aktiv: false, wert: 0, hilfe: false }, demoFx);
    ctx.globalAlpha = 1;
    return;
  }
  malPartie(ctx, partie, lage, dpr, zeit, ziel, fx);
  if (fx.blitz > 0) { ctx.fillStyle = `rgba(255,240,200,${fx.blitz * 0.45})`; ctx.fillRect(0, 0, vw, vh); }
  // Anzeigen oben: Punkte in der Mitte, „Danach“ auf der Seite gegenueber der Pause
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 36px Fredoka, system-ui, sans-serif';
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(10,8,40,0.7)'; ctx.fillStyle = '#fff';
  ctx.strokeText(zahl(partie.punkte), vw / 2, oben + 32); ctx.fillText(zahl(partie.punkte), vw / 2, oben + 32);
  const r = Math.max(rekord(modus), partie.punkte);
  if (r > 0) {
    ctx.font = '600 13px Fredoka, system-ui, sans-serif'; ctx.fillStyle = rekordGefeiert ? '#ffd65a' : 'rgba(200,210,255,0.75)';
    ctx.fillText(t('hud.rekord', { n: zahl(r) }), vw / 2, oben + 60);
  }
  malVorschau(ctx, rtl() ? vw - 38 : 38, oben + 36, partie.naechster, dpr, t('hud.danach'));
  malKette(ctx, vw, vh - unten - 22, partie.hoechste, partie.sonnen, dpr);
}

function bild(jetzt: number) {
  const ms = zuletzt ? jetzt - zuletzt : 16;
  zuletzt = jetzt;
  const dt = Math.min(0.1, ms / 1000);
  zeit += dt;
  rechne(dt);
  male();
  bildrateMessen(ms);
  requestAnimationFrame(bild);
}

// --- Start ---------------------------------------------------------------------
export function startApp() {
  maxDpr = Math.min(2, window.devicePixelRatio || 1); dpr = maxDpr;
  neueDemo();
  messen();
  zeige('menue');
  aufBannerHoehe((px) => document.documentElement.style.setProperty('--banner', px + 'px'));
  beiSprachwechsel(() => { zeige(zustand); });
  void starteWerbung().then(() => { if (zustand === 'menue') menueSichtbar(true); });
  void werbefreiPruefen().then((frei) => { if (frei) { werbefrei = true; if (zustand === 'menue') zeige('menue'); } });
  requestAnimationFrame(bild);
  void zurueckTaste();
}

/**
 * Android-Zuruecktaste: Ohne eigenen Hoerer schliesst sie die App, auch mitten
 * im Spiel. So fuehrt sie Schritt fuer Schritt zurueck und schliesst erst im Menue.
 */
async function zurueckTaste() {
  if (!Capacitor.isNativePlatform()) return;
  const { App } = await import('@capacitor/app');
  await App.addListener('backButton', () => {
    if (zustand === 'spiel') pause();
    else if (zustand === 'pause') weiter();
    else if (zustand === 'ende') endeVerlassen(false);
    else if (zustand === 'menue') void App.exitApp();
    else zeige('menue');
  });
}

// Zugriff fuer Tests und Bild-Skripte (scripts/*.mjs, tests/ui.test.mjs)
export const testZugang = {
  get zustand() { return zustand; },
  get modus() { return modus; },
  get partie() { return partie; },
  get demo() { return demo; },
  get lage() { return lage; },
  get ziel() { return ziel; },
  get anleitung() { return anleitung; },
  starte, zeige, pause, weiter, zumMenue, platzGeschaffen,
  weltZuBild: (x: number, y: number) => ({ x: lage.ox + x * lage.s, y: lage.oy + y * lage.s }),
};
