// Modus „Sonnensystem“ (Hauptmodus, 07.12.2026): Die Sonne steht in der Mitte,
// alle Planeten werden zu ihr gezogen. Geworfen wird vom aeusseren Ring aus, der
// Spieler waehlt nur den Winkel. Das ganze System dreht sich langsam.
//
// Warum: Verschmelz-Spiele mit Glas gibt es zu Tausenden, und Apple lehnte LoonPop
// schon einmal nach 4.3 ab („aehnliches Konzept“). Das runde System sieht und
// spielt sich anders: Man stapelt rundherum, und die Drehung bringt Planeten
// zueinander, die man nicht direkt erreicht.
//
// Ursprung (0, 0) ist die Sonnenmitte.
import { Partie, type Koerper } from './partie.ts';

export const SYSTEM = {
  SONNE_R: 34,
  GRENZE_R: 236,   // Gefahrenring: aussen davon darf kein Planet bleiben
  START_R: 258,    // hier erscheint der geworfene Planet
  START_V: 220,    // Anfangstempo nach innen
  G: 1400,         // Zug zur Mitte (gleich stark ueberall, sonst kleben aussen alle fest)
  DREHUNG: 0.1,    // rad/s, gegen den Uhrzeigersinn
  WELLE: 260,      // Druckwelle einer Sonne (Tempo)
  WELLE_R: 170,
} as const;

/**
 * ⚠ Die grossen Stufen sind hier kleiner als im Glas (07.12.2026): Ein Jupiter
 * mit 90 fuellte den Ring um die Sonne (184 breit) fast ganz aus, und eine Partie
 * hielt nur halb so lange wie im Glas. Die kleinen bleiben gleich, sonst sind sie
 * am Handy kaum zu sehen.
 */
export const SYSTEM_RADIEN = [12, 16, 20, 25, 30, 36, 43, 50, 58, 67, 77] as const;

export class System extends Partie {
  readonly modus = 'system' as const;
  constructor(seed: number) { super(seed, SYSTEM_RADIEN); }
  drehung = 0; // aufsummierter Drehwinkel, nur fuer die Optik

  protected schwere(k: Koerper, h: number) {
    const d = Math.hypot(k.x, k.y);
    if (d < 1e-6) return;
    k.vx -= (k.x / d) * SYSTEM.G * h;
    k.vy -= (k.y / d) * SYSTEM.G * h;
  }

  protected raender() {
    const s = SYSTEM.SONNE_R;
    for (const k of this.koerper) {
      let d = Math.hypot(k.x, k.y), nx = 0, ny = -1;
      if (d > 1e-6) { nx = k.x / d; ny = k.y / d; } else d = 0;
      if (d < s + k.r) {
        // auf die Sonnenoberflaeche schieben, Aufprall daempfen, Reibung tangential
        k.x = nx * (s + k.r); k.y = ny * (s + k.r);
        const vn = k.vx * nx + k.vy * ny;
        const tx = -ny, ty = nx, vt = (k.vx * tx + k.vy * ty) * 0.995;
        const vn2 = vn < 0 ? -vn * 0.15 : vn;
        k.vx = nx * vn2 + tx * vt; k.vy = ny * vn2 + ty * vt;
      }
    }
  }

  protected nachSchritt(dt: number) {
    // Starres Drehen um die Sonne: Lage und Tempo werden mitgedreht.
    const w = SYSTEM.DREHUNG * dt, c = Math.cos(w), s = Math.sin(w);
    for (const k of this.koerper) {
      const x = k.x, y = k.y, vx = k.vx, vy = k.vy;
      k.x = x * c - y * s; k.y = x * s + y * c;
      k.vx = vx * c - vy * s; k.vy = vx * s + vy * c;
      k.dreh += w;
    }
    this.drehung += w;
  }

  protected beiSonne(x: number, y: number) {
    for (const k of this.koerper) {
      if (k.weg) continue;
      const dx = k.x - x, dy = k.y - y, d = Math.hypot(dx, dy);
      if (d < 1e-6 || d > SYSTEM.WELLE_R + k.r) continue;
      const f = SYSTEM.WELLE * (1 - d / (SYSTEM.WELLE_R + k.r));
      k.vx += (dx / d) * f; k.vy += (dy / d) * f;
    }
  }

  draussen(k: Koerper) { return Math.hypot(k.x, k.y) + k.r > SYSTEM.GRENZE_R; }
  protected aussen(k: Koerper) { return Math.hypot(k.x, k.y) + k.r; }

  /** `winkel` in rad, 0 = rechts, gegen den Uhrzeigersinn (Bildschirm: y nach unten). */
  start(winkel: number) {
    const c = Math.cos(winkel), s = Math.sin(winkel);
    return { x: c * SYSTEM.START_R, y: s * SYSTEM.START_R, vx: -c * SYSTEM.START_V, vy: -s * SYSTEM.START_V };
  }
}
