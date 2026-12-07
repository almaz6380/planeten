// Einfache Spieler fuer Tests und Messungen (npm run bot). Rein, mit Seed-Zufall.
import type { Partie } from './partie.ts';
import { GLAS } from './glas.ts';
import { mulberry32 } from './zufall.ts';

/** Wohin wirft der Bot? `schlau`: zielt meist auf einen gleichen Planeten. */
export function botZiel(p: Partie, z: () => number, schlau: boolean): number {
  const gleich = schlau ? p.koerper.filter((k) => k.stufe === p.aktuell) : [];
  if (p.modus === 'glas') {
    const g = gleich.sort((a, b) => a.y - b.y)[0];
    return g && z() < 0.85 ? g.x : z() * GLAS.B;
  }
  const g = gleich.sort((a, b) => Math.hypot(b.x, b.y) - Math.hypot(a.x, a.y))[0];
  return g && z() < 0.85 ? Math.atan2(g.y, g.x) : z() * Math.PI * 2;
}

export type Lauf = { wuerfe: number; punkte: number; hoechste: number; sonnen: number; vorbei: boolean; ungueltig: boolean; durch: number };

/** Spielt eine Partie bis zum Ende (oder bis `maxWuerfe`). `durch` zaehlt Ausreisser. */
export function spiele(p: Partie, seed: number, schlau: boolean, maxWuerfe = 2000, pruefe?: (p: Partie) => number): Lauf {
  const z = mulberry32(seed * 3 + 1);
  let schritte = 0, ungueltig = false, durch = 0;
  while (!p.vorbei && p.wuerfe < maxWuerfe && schritte < 120 * 60 * 40) {
    if (p.bereit && p.abklingen <= -0.1) p.drop(botZiel(p, z, schlau));
    p.step(); schritte++;
    for (const k of p.koerper) if (![k.x, k.y, k.vx, k.vy, k.r].every(Number.isFinite)) ungueltig = true;
    if (pruefe) durch += pruefe(p);
    p.ereignisse.length = 0;
  }
  return { wuerfe: p.wuerfe, punkte: p.punkte, hoechste: p.hoechste, sonnen: p.sonnen, vorbei: p.vorbei, ungueltig, durch };
}
