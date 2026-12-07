// Zeichnet eine Partie (beide Modi), den Hintergrund, die Effekte und die
// Anzeigen im Spiel. Liest den Spielzustand nur, aendert ihn nie (die Kamera
// gehoert ins Zeichnen, nicht in die Physik; LoonPop, Falle 10).
import type { Partie } from '../spiel/partie.ts';
import hintergrundUrl from '../bilder/hintergrund.webp';
import { GLAS } from '../spiel/glas.ts';
import { SYSTEM, type System } from '../spiel/system.ts';
import { SONNE, STUFEN } from '../spiel/stufen.ts';
import { FARBEN, malPlanet } from './planeten.ts';

type Ctx = CanvasRenderingContext2D;

/** Wo die Welt auf dem Bildschirm liegt: Bildpunkt = o + Welt × s. */
export type Lage = { s: number; ox: number; oy: number };
export type Rechteck = { x: number; y: number; b: number; h: number };

/** Welt-Ausschnitt je Modus (mit Rand fuer Glas-Wand bzw. Startring). */
export function weltRahmen(modus: Partie['modus']) {
  if (modus === 'glas') return { x0: -8, y0: -8, x1: GLAS.B + 8, y1: GLAS.H + 8 };
  const r = SYSTEM.START_R + 30;
  return { x0: -r, y0: -r, x1: r, y1: r };
}

export function berechneLage(modus: Partie['modus'], f: Rechteck): Lage {
  const w = weltRahmen(modus), bw = w.x1 - w.x0, bh = w.y1 - w.y0;
  const s = Math.max(0.1, Math.min(f.b / bw, f.h / bh));
  return { s, ox: f.x + f.b / 2 - ((w.x0 + w.x1) / 2) * s, oy: f.y + f.h / 2 - ((w.y0 + w.y1) / 2) * s };
}

// --- Effekte (in Weltmass) ---------------------------------------------------
type Teilchen = { x: number; y: number; vx: number; vy: number; leben: number; r: number; farbe: string; schwer: number };
type Ring = { x: number; y: number; r: number; bis: number; leben: number; farbe: string; dick: number; tempo: number };
type Text = { x: number; y: number; text: string; leben: number; gross: boolean };

export class Effekte {
  teilchen: Teilchen[] = []; ringe: Ring[] = []; texte: Text[] = [];
  blitz = 0; wackeln = 0;
  private z = 0;
  // ⚠ Optik darf zufaellig sein, aber nie Math.random im Spielkern. Hier ein
  // eigener einfacher Zaehler, damit Screenshots wiederholbar bleiben.
  private zufall() { this.z = (this.z * 9301 + 49297) % 233280; return this.z / 233280; }

  funken(x: number, y: number, n: number, tempo: number, farben: readonly string[], schwer = 300) {
    for (let i = 0; i < n; i++) {
      const w = this.zufall() * 6.283, v = tempo * (0.4 + this.zufall() * 0.8);
      this.teilchen.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, leben: 0.5 + this.zufall() * 0.5, r: 1.5 + this.zufall() * 2.5, farbe: farben[i % farben.length], schwer });
    }
  }
  ring(x: number, y: number, r: number, bis: number, farbe: string, dick = 4, tempo = 3) { this.ringe.push({ x, y, r, bis, leben: 1, farbe, dick, tempo }); }
  text(x: number, y: number, text: string, gross = false) { this.texte.push({ x, y, text, leben: gross ? 1.6 : 1, gross }); }
  konfetti(x: number, y: number) {
    this.funken(x, y, 80, 420, ['#ffd65a', '#ff8fc8', '#8fd3ff', '#8ff0c8', '#ffffff'], 500);
  }

  tick(dt: number) {
    for (const p of this.teilchen) { p.leben -= dt; p.vy += p.schwer * dt; p.vx *= 0.98; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.teilchen = this.teilchen.filter((p) => p.leben > 0);
    for (const r of this.ringe) r.leben -= dt * r.tempo;
    this.ringe = this.ringe.filter((r) => r.leben > 0);
    for (const t of this.texte) { t.leben -= dt; t.y -= 40 * dt; }
    this.texte = this.texte.filter((t) => t.leben > 0);
    this.blitz = Math.max(0, this.blitz - dt * 1.5);
    this.wackeln = Math.max(0, this.wackeln - dt * 30);
  }
  leeren() { this.teilchen = []; this.ringe = []; this.texte = []; this.blitz = 0; this.wackeln = 0; }

  zeichne(c: Ctx) {
    for (const r of this.ringe) {
      c.strokeStyle = r.farbe; c.globalAlpha = Math.max(0, r.leben); c.lineWidth = r.dick;
      c.beginPath(); c.arc(r.x, r.y, r.r + (r.bis - r.r) * (1 - r.leben), 0, 7); c.stroke();
    }
    for (const p of this.teilchen) {
      c.globalAlpha = Math.min(1, p.leben * 2); c.fillStyle = p.farbe;
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
    }
    c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const t of this.texte) {
      c.globalAlpha = Math.min(1, t.leben * 2);
      c.font = `700 ${t.gross ? 30 : 20}px Fredoka, system-ui, sans-serif`;
      c.lineWidth = 5; c.strokeStyle = 'rgba(20,10,50,0.85)'; c.strokeText(t.text, t.x, t.y);
      c.fillStyle = '#fff6c8'; c.fillText(t.text, t.x, t.y);
    }
    c.globalAlpha = 1;
  }
}

// --- Hintergrund ---------------------------------------------------------------
// Weltall-Bild aus design/gemini/hintergrund.jpg, bildfuellend; bis es geladen ist,
// ein Verlauf in denselben Farben. Darueber funkeln ein paar Sterne.
type Stern = { x: number; y: number; r: number; p: number; f: number };
let himmel: HTMLCanvasElement | null = null, sterne: Stern[] = [], himmelGroesse = '';
const himmelBild = typeof Image === 'undefined' ? null : new Image();
if (himmelBild) { himmelBild.onload = () => { himmelGroesse = ''; }; himmelBild.src = hintergrundUrl; }

export function malHimmel(c: Ctx, vw: number, vh: number, dpr: number, zeit: number) {
  const key = `${vw}x${vh}@${dpr}`;
  if (key !== himmelGroesse) {
    himmelGroesse = key;
    const h = document.createElement('canvas'); h.width = Math.round(vw * dpr); h.height = Math.round(vh * dpr);
    const g = h.getContext('2d')!, W = h.width, H = h.height;
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#1a1145'); gr.addColorStop(0.5, '#140f3a'); gr.addColorStop(1, '#1d1450');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (himmelBild?.complete && himmelBild.naturalWidth) {
      const s = Math.max(W / himmelBild.naturalWidth, H / himmelBild.naturalHeight);
      const bw = himmelBild.naturalWidth * s, bh = himmelBild.naturalHeight * s;
      g.drawImage(himmelBild, (W - bw) / 2, (H - bh) / 2, bw, bh);
    }
    himmel = h;
    let z = 7; const zz = () => { z = (z * 9301 + 49297) % 233280; return z / 233280; };
    sterne = [];
    for (let i = 0, n = Math.round((vw * vh) / 7000); i < n; i++) sterne.push({ x: zz() * vw, y: zz() * vh, r: 0.4 + zz() * 1.1, p: zz() * 6.3, f: 0.6 + zz() * 2 });
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (himmel) c.drawImage(himmel, 0, 0);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = '#fff';
  for (const s of sterne) {
    c.globalAlpha = 0.15 + 0.6 * (0.5 + 0.5 * Math.sin(zeit * s.f + s.p));
    c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}

// --- Partie ---------------------------------------------------------------------
export type Zielen = { aktiv: boolean; wert: number; hilfe: boolean };

/** Wie nah der hoechste Planet der Grenze ist (0 … 1), fuer eine sanft auftauchende Linie. */
function naehe(p: Partie): number {
  let m = 0;
  for (const k of p.koerper) {
    if (k.alter < 1) continue;
    const abstand = p.modus === 'glas' ? k.y - k.r - GLAS.LINIE : SYSTEM.GRENZE_R - (Math.hypot(k.x, k.y) + k.r);
    m = Math.max(m, 1 - Math.min(1, Math.max(0, abstand) / 60));
  }
  return m;
}

export function malPartie(c: Ctx, p: Partie, lage: Lage, dpr: number, zeit: number, ziel: Zielen, fx: Effekte) {
  const px = lage.s * dpr;
  c.save();
  const wx = fx.wackeln ? Math.sin(zeit * 90) * fx.wackeln * 0.5 : 0, wy = fx.wackeln ? Math.cos(zeit * 77) * fx.wackeln * 0.5 : 0;
  c.translate(lage.ox + wx, lage.oy + wy); c.scale(lage.s, lage.s);
  const gefahr = p.gefahr, nah = naehe(p);
  const linie = gefahr > 0
    ? `rgba(255,80,110,${0.55 + 0.45 * Math.sin(zeit * (10 + gefahr * 12))})`
    : `rgba(200,210,255,${0.2 + nah * 0.45})`;

  if (p.modus === 'glas') malGlasHinten(c, linie);
  else malSystemHinten(c, p as System, linie, px, zeit);

  // schwebender Planet und Zielhilfe
  if (!p.vorbei && p.bereit) {
    const st = p.aktuell, r = p.radien[st], s = p.start(ziel.wert, st);
    c.save(); c.setLineDash([3, 9]); c.lineWidth = 2; c.strokeStyle = ziel.aktiv ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.16)';
    c.beginPath();
    if (p.modus === 'glas') { c.moveTo(s.x, s.y + r); c.lineTo(s.x, GLAS.H); }
    else { const d = Math.hypot(s.x, s.y); c.moveTo(s.x * (1 - r / d), s.y * (1 - r / d)); c.lineTo((s.x / d) * SYSTEM.SONNE_R, (s.y / d) * SYSTEM.SONNE_R); }
    c.stroke(); c.restore();
    const schweb = Math.sin(zeit * 3) * 2;
    malPlanet(c, st, s.x, s.y + (p.modus === 'glas' ? schweb : 0), r, px, { zeit });
  }

  // Im Glas: Saturns Ring darf nicht durch die Glaswand ragen (die Physik kennt nur den Kreis).
  if (p.modus === 'glas') { c.save(); c.beginPath(); c.rect(-3, -400, GLAS.B + 6, GLAS.H + 403); c.clip(); }
  for (const k of p.koerper) malPlanet(c, k.stufe, k.x, k.y, k.r, px, { dreh: k.dreh, id: k.id, angst: k.ueber > 0, zeit });
  if (p.modus === 'glas') c.restore();
  fx.zeichne(c);
  if (p.modus === 'glas') malGlasVorne(c);
  c.restore();
}

function malGlasHinten(c: Ctx, linie: string) {
  c.fillStyle = 'rgba(110,130,255,0.07)';
  glasForm(c); c.fill();
  c.save(); c.setLineDash([10, 8]); c.lineWidth = 2.5; c.strokeStyle = linie;
  c.beginPath(); c.moveTo(4, GLAS.LINIE); c.lineTo(GLAS.B - 4, GLAS.LINIE); c.stroke(); c.restore();
}
function glasForm(c: Ctx) {
  const x = -5, y = -6, w = GLAS.B + 10, h = GLAS.H + 11, r = 22;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h - r); c.quadraticCurveTo(x, y + h, x + r, y + h);
  c.lineTo(x + w - r, y + h); c.quadraticCurveTo(x + w, y + h, x + w, y + h - r); c.lineTo(x + w, y);
}
function malGlasVorne(c: Ctx) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [breite, farbe] of [[12, 'rgba(120,140,255,0.15)'], [5, 'rgba(170,190,255,0.55)'], [1.5, 'rgba(255,255,255,0.7)']] as const) {
    c.strokeStyle = farbe; c.lineWidth = breite; glasForm(c); c.stroke();
  }
}

function malSystemHinten(c: Ctx, p: System, linie: string, px: number, zeit: number) {
  // Bahnen als Zierde, drehen sich mit
  c.save(); c.rotate(p.drehung);
  c.strokeStyle = 'rgba(160,175,255,0.08)'; c.lineWidth = 1.5;
  for (const r of [90, 140, 190]) { c.setLineDash([2, 10]); c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
  c.restore(); c.setLineDash([]);
  // Startring
  c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 18;
  c.beginPath(); c.arc(0, 0, SYSTEM.START_R, 0, 7); c.stroke();
  // Gefahrenring
  c.save(); c.setLineDash([10, 9]); c.lineWidth = 3; c.strokeStyle = linie;
  c.beginPath(); c.arc(0, 0, SYSTEM.GRENZE_R, 0, 7); c.stroke(); c.restore();
  // Sonne: leuchtet mit jeder geschaffenen Sonne ein wenig staerker
  const R = SYSTEM.SONNE_R, puls = 1 + 0.04 * Math.sin(zeit * 2), staerke = Math.min(1, 0.45 + p.sonnen * 0.15);
  const gl = c.createRadialGradient(0, 0, R * 0.6, 0, 0, R * 2.6 * puls);
  gl.addColorStop(0, `rgba(255,210,80,${staerke})`); gl.addColorStop(0.45, `rgba(255,150,40,${staerke * 0.35})`); gl.addColorStop(1, 'rgba(255,120,30,0)');
  c.fillStyle = gl; c.beginPath(); c.arc(0, 0, R * 2.6 * puls, 0, 7); c.fill();
  malPlanet(c, SONNE, 0, 0, R, px, { dreh: p.drehung * 0.5, id: 99, zeit, froh: p.gefahr === 0 });
}

// --- Anzeigen im Spiel (Bildschirmmass) ----------------------------------------
export function malKette(c: Ctx, vw: number, y: number, hoechste: number, sonnen: number, dpr: number) {
  const n = SONNE + 1, abst = Math.min(30, (vw - 24) / n), r = Math.min(11, abst * 0.4), x0 = vw / 2 - (abst * (n - 1)) / 2;
  for (let i = 0; i < n; i++) {
    c.globalAlpha = i <= hoechste || (i === SONNE && sonnen > 0) ? 1 : 0.25;
    malPlanet(c, i, x0 + i * abst, y, r, dpr, { gesicht: false });
  }
  c.globalAlpha = 1;
}

export function malVorschau(c: Ctx, x: number, y: number, stufe: number, dpr: number, beschriftung: string) {
  const br = 24;
  c.fillStyle = 'rgba(22,30,80,0.75)'; c.strokeStyle = 'rgba(160,180,255,0.3)'; c.lineWidth = 1;
  c.beginPath(); c.arc(x, y, br, 0, 7); c.fill(); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = 'rgba(200,210,255,0.75)';
  c.font = '600 11px Fredoka, system-ui, sans-serif'; c.fillText(beschriftung, x, y + br + 3);
  malPlanet(c, stufe, x, y, Math.min(br - 5, 8 + stufe * 3), dpr, { gesicht: true });
}

export { FARBEN, STUFEN };
