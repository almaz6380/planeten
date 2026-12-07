// App-Symbol, gemalt mit denselben Funktionen wie das Spiel (scripts/app-bilder.mjs
// ruft es ueber window.PF.malIcon im Browser auf). Motiv: froehliche Sonne mit Bahnen,
// Erde und Saturn, auf Nachthimmel.
import { SONNE } from '../spiel/stufen.ts';
import { malPlanet } from './planeten.ts';

/** `rand`: Anteil Luft fuer runde/adaptive Masken (Android-Vordergrund ~0.18). */
export function malIcon(c: CanvasRenderingContext2D, px: number, o: { hintergrund?: boolean; motiv?: boolean; rand?: number } = {}) {
  const m = px / 2, k = 1 - 2 * (o.rand ?? 0);
  if (o.hintergrund ?? true) {
    const g = c.createLinearGradient(0, 0, px, px);
    g.addColorStop(0, '#1c1a5c'); g.addColorStop(1, '#070a1f');
    c.fillStyle = g; c.fillRect(0, 0, px, px);
    const n = c.createRadialGradient(px * 0.25, px * 0.2, 0, px * 0.25, px * 0.2, px * 0.7);
    n.addColorStop(0, 'rgba(150,80,220,0.35)'); n.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = n; c.fillRect(0, 0, px, px);
    let z = 3; const zz = () => { z = (z * 9301 + 49297) % 233280; return z / 233280; };
    c.fillStyle = '#fff';
    for (let i = 0; i < 40; i++) { c.globalAlpha = 0.3 + zz() * 0.7; c.beginPath(); c.arc(zz() * px, zz() * px, px * (0.002 + zz() * 0.004), 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }
  if (o.motiv === false) return;
  c.save(); c.translate(m, m); c.scale(k, k);
  c.strokeStyle = 'rgba(200,210,255,0.4)'; c.lineWidth = px * 0.008; c.setLineDash([px * 0.012, px * 0.024]);
  for (const r of [0.3, 0.43]) { c.beginPath(); c.arc(0, 0, px * r, 0, 7); c.stroke(); }
  c.setLineDash([]);
  const gl = c.createRadialGradient(0, 0, px * 0.12, 0, 0, px * 0.3);
  gl.addColorStop(0, 'rgba(255,210,80,0.6)'); gl.addColorStop(1, 'rgba(255,140,30,0)');
  c.fillStyle = gl; c.beginPath(); c.arc(0, 0, px * 0.3, 0, 7); c.fill();
  malPlanet(c, SONNE, 0, 0, px * 0.17, 1, { id: 3, zeit: 0, froh: true });
  malPlanet(c, 7, px * 0.3 * Math.cos(-0.75), px * 0.3 * Math.sin(-0.75), px * 0.085, 1, { id: 5, zeit: 0, froh: true });
  malPlanet(c, 9, px * 0.43 * Math.cos(2.35), px * 0.43 * Math.sin(2.35), px * 0.075, 1, { gesicht: false });
  malPlanet(c, 5, px * 0.3 * Math.cos(1.25), px * 0.3 * Math.sin(1.25), px * 0.055, 1, { gesicht: false });
  c.restore();
}

/** Startbild: Weltall-Hintergrund und App-Symbol in der Mitte. Ohne Bilder (Tests)
 * wird alles im Code gemalt. */
export function malStartbild(c: CanvasRenderingContext2D, b: number, h: number, bilder?: { hintergrund: CanvasImageSource & { width: number; height: number }; icon: CanvasImageSource }) {
  if (bilder) {
    const hg = bilder.hintergrund, s = Math.max(b / hg.width, h / hg.height);
    c.drawImage(hg, (b - hg.width * s) / 2, (h - hg.height * s) / 2, hg.width * s, hg.height * s);
    const px = Math.min(b, h) * 0.42, x = (b - px) / 2, y = (h - px) / 2;
    c.save(); c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = px * 0.08; c.shadowOffsetY = px * 0.03;
    c.beginPath(); c.roundRect(x, y, px, px, px * 0.22); c.fillStyle = '#140f3a'; c.fill(); c.restore();
    c.save(); c.beginPath(); c.roundRect(x, y, px, px, px * 0.22); c.clip(); c.drawImage(bilder.icon, x, y, px, px); c.restore();
    return;
  }
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#070a1f'); g.addColorStop(0.6, '#11163d'); g.addColorStop(1, '#1b1446');
  c.fillStyle = g; c.fillRect(0, 0, b, h);
  let z = 11; const zz = () => { z = (z * 9301 + 49297) % 233280; return z / 233280; };
  c.fillStyle = '#fff';
  const n = Math.round((b * h) / 9000), s = Math.max(b, h) / 1000;
  for (let i = 0; i < n; i++) { c.globalAlpha = 0.25 + zz() * 0.6; c.beginPath(); c.arc(zz() * b, zz() * h, s * (0.6 + zz() * 1.6), 0, 7); c.fill(); }
  c.globalAlpha = 1;
  const px = Math.min(b, h) * 0.42;
  c.save(); c.translate((b - px) / 2, (h - px) / 2);
  malIcon(c, px, { hintergrund: false });
  c.restore();
}
