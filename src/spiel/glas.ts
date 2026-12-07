// Modus „Klassisch“: Planeten fallen in ein Glas. Behaelter 360 × 540, y nach unten.
import { Partie, type Koerper } from './partie.ts';

export const GLAS = { B: 360, H: 540, LINIE: 104, FALL_Y: 52, G: 1600 } as const;

export class Glas extends Partie {
  readonly modus = 'glas' as const;
  protected schwere(k: Koerper, h: number) { k.vy += GLAS.G * h; }
  protected raender() {
    for (const k of this.koerper) {
      if (k.x < k.r) { k.x = k.r; if (k.vx < 0) k.vx = -k.vx * 0.2; }
      else if (k.x > GLAS.B - k.r) { k.x = GLAS.B - k.r; if (k.vx > 0) k.vx = -k.vx * 0.2; }
      // Bodenreibung, sonst rollen Planeten wie auf Eis weiter
      if (k.y > GLAS.H - k.r) { k.y = GLAS.H - k.r; if (k.vy > 0) k.vy = -k.vy * 0.15; k.vx *= 0.995; }
    }
  }
  draussen(k: Koerper) { return k.y - k.r < GLAS.LINIE; }
  protected aussen(k: Koerper) { return -k.y; }
  start(x: number, stufe: number) {
    const r = this.radien[stufe];
    return { x: Math.min(GLAS.B - r, Math.max(r, x)), y: GLAS.FALL_Y, vx: 0, vy: 0 };
  }
}
