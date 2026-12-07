// Kleine Bilder fuer Menue und Album.
import { malPlanet } from '../zeichnen/planeten.ts';
import { SONNE } from '../spiel/stufen.ts';
import systemUrl from '../bilder/modus-system.webp';
import glasUrl from '../bilder/modus-glas.webp';
import geheimnisUrl from '../bilder/geheimnis.webp';

function leinwand(px: number): [HTMLCanvasElement, CanvasRenderingContext2D, number] {
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const c = document.createElement('canvas'); c.width = c.height = Math.round(px * dpr);
  const g = c.getContext('2d')!; g.scale(dpr, dpr);
  return [c, g, dpr];
}

const bild = (src: string, klasse: string) => {
  const i = document.createElement('img');
  i.src = src; i.alt = ''; i.className = klasse; i.draggable = false; i.setAttribute('aria-hidden', 'true');
  return i;
};

/** Planet im Spielstil; noch nicht entdeckt: die Geheimnis-Kugel mit Fragezeichen. */
export function planetBild(stufe: number, px: number, entdeckt: boolean): HTMLCanvasElement | HTMLImageElement {
  if (!entdeckt) return bild(geheimnisUrl, 'geheimnis');
  const [c, g, dpr] = leinwand(px), r = px * (stufe === 9 ? 0.3 : stufe === SONNE ? 0.3 : 0.38);
  malPlanet(g, stufe, px / 2, px / 2, r, dpr, { id: stufe, zeit: 1, froh: true });
  return c;
}

/** Bild fuer den Modus „Sonnensystem“. */
export const systemBild = () => bild(systemUrl, 'modus-bild');
/** Bild fuer „Klassisch“: Glas mit Planeten. */
export const glasBild = () => bild(glasUrl, 'modus-bild');
