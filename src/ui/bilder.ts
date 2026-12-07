// Kleine Leinwaende fuer Menue und Album (Planeten im selben Stil wie im Spiel).
import { malPlanet, malSchatten } from '../zeichnen/planeten.ts';
import { SONNE } from '../spiel/stufen.ts';

function leinwand(px: number): [HTMLCanvasElement, CanvasRenderingContext2D, number] {
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const c = document.createElement('canvas'); c.width = c.height = Math.round(px * dpr);
  const g = c.getContext('2d')!; g.scale(dpr, dpr);
  return [c, g, dpr];
}

export function planetBild(stufe: number, px: number, entdeckt: boolean): HTMLCanvasElement {
  const [c, g, dpr] = leinwand(px), r = px * (stufe === 9 ? 0.3 : stufe === SONNE ? 0.3 : 0.38);
  if (entdeckt) malPlanet(g, stufe, px / 2, px / 2, r, dpr, { id: stufe, zeit: 1, froh: true });
  else malSchatten(g, stufe, px / 2, px / 2, r);
  return c;
}

/** Symbol fuer den Modus „Sonnensystem“: Sonne mit Bahnen und drei Planeten. */
export function systemBild(px: number): HTMLCanvasElement {
  const [c, g, dpr] = leinwand(px), m = px / 2;
  g.strokeStyle = 'rgba(200,210,255,0.35)'; g.lineWidth = 1; g.setLineDash([2, 4]);
  for (const r of [px * 0.3, px * 0.44]) { g.beginPath(); g.arc(m, m, r, 0, 7); g.stroke(); }
  g.setLineDash([]);
  malPlanet(g, SONNE, m, m, px * 0.17, dpr, { gesicht: false });
  malPlanet(g, 7, m + px * 0.3 * Math.cos(-0.6), m + px * 0.3 * Math.sin(-0.6), px * 0.09, dpr, { gesicht: false });
  malPlanet(g, 5, m + px * 0.44 * Math.cos(2.3), m + px * 0.44 * Math.sin(2.3), px * 0.07, dpr, { gesicht: false });
  malPlanet(g, 3, m + px * 0.3 * Math.cos(1.6), m + px * 0.3 * Math.sin(1.6), px * 0.06, dpr, { gesicht: false });
  return c;
}

/** Symbol fuer „Klassisch“: Glas mit Planeten. */
export function glasBild(px: number): HTMLCanvasElement {
  const [c, g, dpr] = leinwand(px), x0 = px * 0.18, x1 = px * 0.82, y0 = px * 0.12, y1 = px * 0.9;
  malPlanet(g, 7, px * 0.36, y1 - px * 0.15, px * 0.14, dpr, { gesicht: false });
  malPlanet(g, 5, px * 0.64, y1 - px * 0.12, px * 0.11, dpr, { gesicht: false });
  malPlanet(g, 3, px * 0.58, y1 - px * 0.36, px * 0.09, dpr, { gesicht: false });
  malPlanet(g, 1, px * 0.4, y0 + px * 0.12, px * 0.07, dpr, { gesicht: false });
  g.strokeStyle = 'rgba(190,205,255,0.8)'; g.lineWidth = 2.5; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y1 - 6); g.quadraticCurveTo(x0, y1, x0 + 6, y1); g.lineTo(x1 - 6, y1); g.quadraticCurveTo(x1, y1, x1, y1 - 6); g.lineTo(x1, y0); g.stroke();
  return c;
}
