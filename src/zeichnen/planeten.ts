// Die Himmelskoerper, alles im Code gemalt (keine Bilddateien).
//
// Jeder Planet besteht aus drei Schichten:
//   1. Oberflaeche (Farbverlauf, Krater, Baender …): dreht sich mit dem Planeten
//   2. Licht (Schatten am Rand, Glanzpunkt oben links): dreht sich NICHT mit,
//      sonst wanderte die Lichtquelle um den Planeten
//   3. Gesicht: bleibt aufrecht, blinzelt, schaut erschrocken, wenn es eng wird
// Schicht 1 und 2 werden je Pixelgroesse einmal vorgemalt (Bild-Zwischenspeicher).
// ⚠ Keine Unschaerfe-Effekte (shadowBlur) im Spiel: Am Handy kostet das Pixelfuellen
// mehr als JavaScript (LoonPop, Falle 18).
import { mulberry32 } from '../spiel/zufall.ts';
import { SONNE } from '../spiel/stufen.ts';

export const FARBEN: readonly (readonly [string, string, string])[] = [
  ['#fff8ff', '#e2c6ff', '#9b6dff'], // Sternenstaub
  ['#f4feff', '#9fe6ff', '#2f9bd4'], // Komet
  ['#d8c8b3', '#94806b', '#5a4a3c'], // Asteroid
  ['#ffffff', '#d9dbe6', '#9aa0b4'], // Mond
  ['#f5dcc4', '#bb987b', '#7a5e4c'], // Merkur
  ['#ffb48a', '#e3623b', '#992e1c'], // Mars
  ['#fff3c4', '#f3cb70', '#c88c38'], // Venus
  ['#a6e7ff', '#2f88e0', '#164896'], // Erde
  ['#c2dcff', '#4b74ea', '#213896'], // Neptun
  ['#fff2c8', '#e9c87c', '#b2893c'], // Saturn
  ['#ffe8c6', '#e8a86b', '#a5603a'], // Jupiter
  ['#fffbe0', '#ffd84a', '#ff8a1c'], // Sonne
];

type Ctx = CanvasRenderingContext2D;
const bilder = new Map<string, HTMLCanvasElement>();
export function bilderLeeren() { bilder.clear(); }

function leinwand(R: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = c.height = R * 2 + 2;
  const g = c.getContext('2d')!;
  g.translate(R + 1, R + 1);
  return [c, g];
}

function oberflaeche(st: number, Rpx: number): HTMLCanvasElement {
  const R = Math.max(4, Math.round(Rpx)), key = st + '_' + R;
  let c = bilder.get(key);
  if (!c) { const [neu, g] = leinwand(R); malTextur(g, st, R); bilder.set(key, (c = neu)); }
  return c;
}

function licht(Rpx: number): HTMLCanvasElement {
  const R = Math.max(4, Math.round(Rpx)), key = 'licht_' + R;
  let c = bilder.get(key);
  if (c) return c;
  const [neu, g] = leinwand(R);
  let gr = g.createRadialGradient(R * 0.2, R * 0.25, R * 0.55, 0, 0, R);
  gr.addColorStop(0, 'rgba(10,10,40,0)'); gr.addColorStop(1, 'rgba(10,10,45,0.42)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
  gr = g.createRadialGradient(-R * 0.38, -R * 0.42, 0, -R * 0.38, -R * 0.42, R * 0.55);
  gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
  g.strokeStyle = 'rgba(20,15,50,0.35)'; g.lineWidth = Math.max(1, R * 0.04);
  g.beginPath(); g.arc(0, 0, R - g.lineWidth / 2, 0, 7); g.stroke();
  bilder.set(key, neu);
  return neu;
}

function malTextur(g: Ctx, st: number, R: number) {
  const P = FARBEN[st], z = mulberry32(st * 7919 + 13);
  const gr = g.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R);
  gr.addColorStop(0, P[0]); gr.addColorStop(0.55, P[1]); gr.addColorStop(1, P[2]);
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip();
  const punktIn = (f: number) => { const w = z() * Math.PI * 2, d = Math.sqrt(z()) * R * f; return [Math.cos(w) * d, Math.sin(w) * d]; };
  const krater = (n: number, farbe: string, rmin: number, rmax: number) => {
    for (let i = 0; i < n; i++) {
      const [x, y] = punktIn(0.85), r = R * (rmin + z() * (rmax - rmin));
      g.fillStyle = farbe; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = r * 0.25;
      g.beginPath(); g.arc(x, y, r, 0.9 * Math.PI, 1.9 * Math.PI); g.stroke();
    }
  };
  const band = (y: number, h: number, farbe: string) => { g.fillStyle = farbe; g.beginPath(); g.ellipse(0, y * R, R * 1.2, h * R, 0, 0, 7); g.fill(); };
  const fleck = (x: number, y: number, rx: number, ry: number, farbe: string, w = 0) => { g.fillStyle = farbe; g.beginPath(); g.ellipse(x * R, y * R, rx * R, ry * R, w, 0, 7); g.fill(); };
  const stern = (x: number, y: number, r: number) => {
    g.beginPath();
    for (let i = 0; i < 8; i++) { const w = (i * Math.PI) / 4, d = i % 2 ? r * 0.35 : r; g.lineTo(x + Math.cos(w) * d, y + Math.sin(w) * d); }
    g.fill();
  };
  switch (st) {
    case 0:
      g.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 6; i++) { const [x, y] = punktIn(0.75); stern(x, y, R * (0.12 + z() * 0.12)); }
      break;
    case 1:
      g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const [x, y] = punktIn(0.7); g.lineWidth = R * (0.06 + z() * 0.06); g.beginPath(); g.moveTo(x - R * 0.25, y + R * 0.1); g.lineTo(x + R * 0.25, y - R * 0.1); g.stroke(); }
      fleck(0.2, 0.3, 0.35, 0.18, 'rgba(40,130,200,0.35)', 0.4);
      break;
    case 2:
      fleck(-0.3, 0.3, 0.5, 0.35, 'rgba(70,55,40,0.35)', 0.6);
      krater(7, 'rgba(60,48,36,0.5)', 0.08, 0.2);
      break;
    case 3:
      fleck(0.25, -0.2, 0.45, 0.3, 'rgba(150,155,175,0.35)', -0.4);
      krater(6, 'rgba(150,155,175,0.55)', 0.08, 0.2);
      break;
    case 4:
      krater(10, 'rgba(110,80,60,0.4)', 0.05, 0.13);
      break;
    case 5:
      fleck(-0.3, 0.15, 0.45, 0.22, 'rgba(150,45,25,0.45)', 0.3);
      fleck(0.35, 0.45, 0.35, 0.15, 'rgba(150,45,25,0.4)', -0.2);
      fleck(0, -0.98, 0.55, 0.25, 'rgba(255,250,245,0.95)');
      krater(3, 'rgba(160,60,35,0.35)', 0.06, 0.12);
      break;
    case 6:
      band(-0.45, 0.16, 'rgba(255,255,235,0.45)'); band(-0.05, 0.12, 'rgba(210,150,70,0.35)');
      band(0.35, 0.18, 'rgba(255,250,220,0.4)'); band(0.75, 0.12, 'rgba(200,140,60,0.35)');
      break;
    case 7:
      g.fillStyle = '#47b863';
      for (const [x, y, s] of [[-0.35, -0.25, 0.32], [-0.15, 0.05, 0.22], [0.4, 0.25, 0.28], [0.3, -0.5, 0.18], [-0.45, 0.5, 0.16]]) {
        for (let i = 0; i < 4; i++) { g.beginPath(); g.arc((x + (z() - 0.5) * s) * R, (y + (z() - 0.5) * s) * R, s * R * (0.55 + z() * 0.3), 0, 7); g.fill(); }
      }
      g.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 4; i++) { const [x, y] = punktIn(0.8); g.beginPath(); g.ellipse(x, y, R * (0.18 + z() * 0.15), R * 0.06, 0, 0, 7); g.fill(); }
      break;
    case 8:
      band(-0.5, 0.1, 'rgba(130,170,255,0.45)'); band(0.1, 0.08, 'rgba(150,190,255,0.4)');
      band(0.55, 0.12, 'rgba(40,70,190,0.4)'); fleck(-0.25, 0.3, 0.2, 0.11, 'rgba(20,35,110,0.6)');
      break;
    case 9:
      band(-0.55, 0.12, 'rgba(255,250,225,0.5)'); band(-0.15, 0.1, 'rgba(195,150,75,0.35)');
      band(0.25, 0.14, 'rgba(255,245,210,0.45)'); band(0.65, 0.12, 'rgba(190,140,65,0.4)');
      break;
    case 10:
      band(-0.7, 0.12, 'rgba(190,120,70,0.5)'); band(-0.35, 0.1, 'rgba(255,240,215,0.6)');
      band(-0.05, 0.13, 'rgba(185,110,60,0.55)'); band(0.3, 0.1, 'rgba(255,235,205,0.55)');
      band(0.62, 0.14, 'rgba(170,100,55,0.5)');
      fleck(-0.52, -0.5, 0.2, 0.11, '#c4452e', 0.15); fleck(-0.52, -0.5, 0.1, 0.055, 'rgba(255,170,140,0.6)', 0.15);
      break;
    case SONNE:
      g.fillStyle = 'rgba(255,255,220,0.5)';
      for (let i = 0; i < 8; i++) { const [x, y] = punktIn(0.8); g.beginPath(); g.arc(x, y, R * (0.08 + z() * 0.1), 0, 7); g.fill(); }
      g.fillStyle = 'rgba(255,140,30,0.25)';
      for (let i = 0; i < 5; i++) { const [x, y] = punktIn(0.7); g.beginPath(); g.arc(x, y, R * (0.12 + z() * 0.1), 0, 7); g.fill(); }
      break;
  }
  g.restore();
}

function malRing(c: Ctx, r: number, vorne: boolean) {
  c.save(); c.rotate(-0.32); c.lineCap = 'round';
  for (const [breite, farbe, rx] of [[r * 0.14, 'rgba(225,190,120,0.9)', 1.36], [r * 0.06, 'rgba(255,240,200,0.95)', 1.46]] as const) {
    c.strokeStyle = farbe; c.lineWidth = breite;
    c.beginPath(); c.ellipse(0, 0, r * rx, r * rx * 0.24, 0, vorne ? 0 : Math.PI, vorne ? Math.PI : Math.PI * 2); c.stroke();
  }
  c.restore();
}

export function malGesicht(c: Ctx, r: number, id: number, angst: boolean, zeit: number, froh = false) {
  const ex = r * 0.3, ey = -r * 0.02, ew = r * 0.12;
  const blinzeln = !angst && (zeit * 1000 + id * 977) % 3900 < 140;
  c.fillStyle = '#2a1830'; c.strokeStyle = '#2a1830'; c.lineCap = 'round';
  for (const sx of [-1, 1]) {
    if (blinzeln || froh) {
      c.lineWidth = r * 0.055; c.beginPath();
      if (froh) c.arc(sx * ex, ey + ew * 0.4, ew * 0.8, 1.15 * Math.PI, 1.85 * Math.PI);
      else { c.moveTo(sx * ex - ew * 0.8, ey); c.lineTo(sx * ex + ew * 0.8, ey); }
      c.stroke();
    } else {
      c.fillStyle = '#2a1830'; c.beginPath(); c.ellipse(sx * ex, ey, ew * (angst ? 1.05 : 0.85), ew * (angst ? 1.35 : 1.1), 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(sx * ex - ew * 0.28, ey - ew * 0.42, ew * 0.36, 0, 7); c.fill();
    }
  }
  c.fillStyle = 'rgba(255,110,150,0.45)';
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * r * 0.52, r * 0.2, r * 0.12, r * 0.07, 0, 0, 7); c.fill(); }
  c.lineWidth = r * 0.055; c.strokeStyle = '#2a1830'; c.fillStyle = '#2a1830';
  if (angst) { c.beginPath(); c.ellipse(0, r * 0.25, r * 0.07, r * 0.09, 0, 0, 7); c.fill(); }
  else { c.beginPath(); c.arc(0, r * 0.12, r * 0.13, 0.18 * Math.PI, 0.82 * Math.PI); c.stroke(); }
}

export type PlanetOpt = { dreh?: number; id?: number; angst?: boolean; zeit?: number; gesicht?: boolean; froh?: boolean };

/**
 * Malt einen Himmelskoerper. `c` ist schon so skaliert, dass 1 Einheit
 * `pxJeEinheit` Geraetepixel sind (Weltmassstab × Pixeldichte).
 */
export function malPlanet(c: Ctx, st: number, x: number, y: number, r: number, pxJeEinheit: number, o: PlanetOpt = {}) {
  const Rpx = r * pxJeEinheit, rand = 1 / pxJeEinheit;
  c.save(); c.translate(x, y);
  if (st === 9) malRing(c, r, false);
  if (st === SONNE) {
    const gl = c.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 1.7);
    gl.addColorStop(0, 'rgba(255,200,60,0.55)'); gl.addColorStop(1, 'rgba(255,150,30,0)');
    c.fillStyle = gl; c.beginPath(); c.arc(0, 0, r * 1.7, 0, 7); c.fill();
  }
  c.save(); c.rotate(o.dreh ?? 0);
  c.drawImage(oberflaeche(st, Rpx), -r - rand, -r - rand, 2 * r + 2 * rand, 2 * r + 2 * rand);
  c.restore();
  c.drawImage(licht(Rpx), -r - rand, -r - rand, 2 * r + 2 * rand, 2 * r + 2 * rand);
  if ((o.gesicht ?? true) && Rpx >= 9) malGesicht(c, r, o.id ?? 0, o.angst ?? false, o.zeit ?? 0, o.froh);
  if (st === 9) malRing(c, r, true);
  c.restore();
}

/** Dunkle Silhouette fuer noch nicht entdeckte Planeten im Album. */
export function malSchatten(c: Ctx, st: number, x: number, y: number, r: number) {
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(120,130,200,0.18)'; c.strokeStyle = 'rgba(160,170,240,0.35)'; c.lineWidth = Math.max(1, r * 0.05);
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke();
  if (st === 9) { c.rotate(-0.32); c.beginPath(); c.ellipse(0, 0, r * 1.4, r * 0.34, 0, 0, 7); c.stroke(); }
  c.restore();
}
