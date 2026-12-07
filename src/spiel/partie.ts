// Gemeinsamer Kern beider Modi: Koerper, Stoesse, Verschmelzen, Wuerfe, Spielende.
// Die Modi (glas.ts, system.ts) liefern nur Schwerkraft, Raender und die Frage,
// wann ein Planet „draussen“ ist.
//
// ⚠ Reines TypeScript: kein DOM, kein Math.random, kein Datum. Fester Zeitschritt
// 1/120 s mit 4 Unterschritten, sonst laeuft dasselbe Spiel auf 60- und 120-Hz-
// Geraeten verschieden (wie LoonPop, Falle 2).
import { mulberry32, type Zufall } from './zufall.ts';
import { START_STUFEN, STUFEN, SONNE_BONUS } from './stufen.ts';

export const DT = 1 / 120;
export const SUB = 4;
const ITER = 2;
export const ABKLING = 0.5;     // Wartezeit zwischen zwei Wuerfen (s)
export const SCHONZEIT = 1.0;   // so lange zaehlt ein frischer Planet nicht fuer die Grenze
export const GRENZE = 2.0;      // so lange darf ein Planet draussen bleiben
const WACHSEN = 0.12;           // so schnell waechst ein verschmolzener Planet
const STOSS = 0.15, REIBUNG = 0.25, MAX_V = 2600;
/** So viele Planeten nimmt „Platz schaffen“ weg. */
export const PLATZ_ANZAHL = 3;

export type Koerper = {
  id: number; stufe: number;
  x: number; y: number; vx: number; vy: number;
  r: number; r0: number; ziel: number;
  alter: number; ueber: number; dreh: number; weg?: boolean;
};

export type Ereignis =
  | { art: 'wurf'; x: number; y: number; stufe: number }
  | { art: 'fusion'; x: number; y: number; stufe: number; punkte: number }
  | { art: 'sonne'; x: number; y: number; punkte: number }
  | { art: 'ende'; x: number; y: number }
  | { art: 'platz'; x: number; y: number; stufe: number };

export abstract class Partie {
  abstract readonly modus: 'glas' | 'system';
  readonly rng: Zufall;
  koerper: Koerper[] = [];
  ereignisse: Ereignis[] = [];
  punkte = 0; zeit = 0; vorbei = false; abklingen = 0;
  hoechste = 0; fusionen = 0; sonnen = 0; wuerfe = 0;
  platzGenutzt = false;
  aktuell: number; naechster: number;
  private naechsteId = 1;
  /** Radius je Stufe in diesem Modus. */
  readonly radien: readonly number[];

  constructor(seed: number, radien: readonly number[] = STUFEN.map((s) => s.r)) {
    this.radien = radien;
    this.rng = mulberry32(seed);
    this.aktuell = this.zieh();
    this.naechster = this.zieh();
  }

  /** Schwerkraft fuer einen Unterschritt der Laenge h. */
  protected abstract schwere(k: Koerper, h: number): void;
  /** Waende, Boden bzw. Sonne. */
  protected abstract raender(): void;
  /** Liegt der Planet ausserhalb der Grenze (Linie bzw. Ring)? */
  abstract draussen(k: Koerper): boolean;
  /** Startpunkt und -tempo fuer einen Wurf; `ziel` ist x (Glas) bzw. Winkel (System). */
  abstract start(ziel: number, stufe: number): { x: number; y: number; vx: number; vy: number };
  /** Nach jedem Schritt (z. B. Drehen des Systems). */
  protected nachSchritt(_dt: number): void {}
  /** Bei einer Sonne (zwei Jupiter): optional Druckwelle. */
  protected beiSonne(_x: number, _y: number): void {}

  zieh(): number { return Math.floor(this.rng() * START_STUFEN); }
  get bereit(): boolean { return !this.vorbei && this.abklingen <= 0; }
  /** 0 … 1: wie nah das Spielende ist. */
  get gefahr(): number { let m = 0; for (const k of this.koerper) if (k.ueber > m) m = k.ueber; return m / GRENZE; }

  neu(stufe: number, x: number, y: number, vx = 0, vy = 0, alter = 0, r0 = 0): Koerper {
    const ziel = this.radien[stufe];
    const k: Koerper = { id: this.naechsteId++, stufe, x, y, vx, vy, r: r0 || ziel, r0: r0 || ziel, ziel, alter, ueber: 0, dreh: 0 };
    this.koerper.push(k);
    if (stufe > this.hoechste) this.hoechste = stufe;
    return k;
  }

  drop(ziel: number): boolean {
    if (!this.bereit || !Number.isFinite(ziel)) return false;
    const st = this.aktuell, s = this.start(ziel, st);
    this.neu(st, s.x, s.y, s.vx, s.vy, 0);
    this.aktuell = this.naechster; this.naechster = this.zieh();
    this.abklingen = ABKLING; this.wuerfe++;
    this.ereignisse.push({ art: 'wurf', x: s.x, y: s.y, stufe: st });
    return true;
  }

  step(): void {
    if (this.vorbei) return;
    const h = DT / SUB, ks = this.koerper;
    this.zeit += DT; this.abklingen -= DT;
    for (const k of ks) {
      k.alter += DT;
      if (k.r < k.ziel) k.r = Math.min(k.ziel, k.r + ((k.ziel - k.r0) * DT) / WACHSEN);
    }
    for (let s = 0; s < SUB; s++) {
      for (const k of ks) {
        this.schwere(k, h);
        k.vx *= 0.9995; k.vy *= 0.9995;
        const v = Math.hypot(k.vx, k.vy);
        if (v > MAX_V) { k.vx *= MAX_V / v; k.vy *= MAX_V / v; }
        k.x += k.vx * h; k.y += k.vy * h;
      }
      for (let it = 0; it < ITER; it++) { this.stoesse(); this.raender(); }
    }
    this.nachSchritt(DT);
    this.fusion();
    this.pruefeGrenze();
  }

  private stoesse(): void {
    const ks = this.koerper, n = ks.length;
    for (let i = 0; i < n; i++) {
      const a = ks[i];
      for (let j = i + 1; j < n; j++) {
        const b = ks[j], rr = a.r + b.r, dx = b.x - a.x, dy = b.y - a.y;
        if (dx > rr || dx < -rr || dy > rr || dy < -rr) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr) continue;
        let d = Math.sqrt(d2), nx = 0, ny = 1;
        if (d > 1e-6) { nx = dx / d; ny = dy / d; } else d = 0;
        const ia = 1 / (a.r * a.r), ib = 1 / (b.r * b.r), sum = ia + ib;
        // Ueberlappung aufloesen: der Schwerere bewegt sich weniger
        const p = ((rr - d) / sum) * 0.8;
        a.x -= nx * p * ia; a.y -= ny * p * ia; b.x += nx * p * ib; b.y += ny * p * ib;
        const rvx = b.vx - a.vx, rvy = b.vy - a.vy, vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          const jn = (-(1 + STOSS) * vn) / sum;
          a.vx -= nx * jn * ia; a.vy -= ny * jn * ia; b.vx += nx * jn * ib; b.vy += ny * jn * ib;
          const tx = -ny, ty = nx, vt = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty, m = REIBUNG * jn;
          let jt = -vt / sum; if (jt > m) jt = m; else if (jt < -m) jt = -m;
          a.vx -= tx * jt * ia; a.vy -= ty * jt * ia; b.vx += tx * jt * ib; b.vy += ty * jt * ib;
        }
      }
    }
  }

  private fusion(): void {
    const ks = this.koerper, n = ks.length, neue: Array<[number, number, number, number, number, number]> = [];
    let weg = false;
    for (let i = 0; i < n; i++) {
      const a = ks[i]; if (a.weg) continue;
      for (let j = i + 1; j < n; j++) {
        const b = ks[j]; if (b.weg || b.stufe !== a.stufe) continue;
        const rr = a.r + b.r + 0.6, dx = b.x - a.x, dy = b.y - a.y;
        if (dx * dx + dy * dy > rr * rr) continue;
        a.weg = b.weg = weg = true;
        const st = a.stufe + 1, r0 = Math.min(a.r, b.r);
        const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
        this.fusionen++;
        if (st >= STUFEN.length) {
          this.punkte += SONNE_BONUS; this.sonnen++;
          this.ereignisse.push({ art: 'sonne', x, y, punkte: SONNE_BONUS });
          this.beiSonne(x, y);
        } else {
          this.punkte += STUFEN[st].punkte;
          neue.push([st, x, y, (a.vx + b.vx) / 2, (a.vy + b.vy) / 2, r0]);
          this.ereignisse.push({ art: 'fusion', x, y, stufe: st, punkte: STUFEN[st].punkte });
        }
        break;
      }
    }
    if (!weg) return;
    this.koerper = ks.filter((k) => !k.weg);
    for (const [st, x, y, vx, vy, r0] of neue) this.neu(st, x, y, vx, vy, SCHONZEIT * 0.5, r0);
    this.raender(); // der neue Planet darf nicht ueber den Rand ragen
  }

  private pruefeGrenze(): void {
    for (const k of this.koerper) {
      if (k.alter > SCHONZEIT && this.draussen(k)) {
        k.ueber += DT;
        if (k.ueber >= GRENZE && !this.vorbei) { this.vorbei = true; this.ereignisse.push({ art: 'ende', x: k.x, y: k.y }); }
      } else k.ueber = 0;
    }
  }

  /** Gibt es noch „Platz schaffen“ (einmal je Partie, nach dem Ende)? */
  get platzMoeglich(): boolean { return this.vorbei && !this.platzGenutzt && this.koerper.length > PLATZ_ANZAHL; }

  /**
   * Belohnung fuer das freiwillige Video: Die drei kleinsten Planeten verschwinden
   * (bei Gleichstand die, die am weitesten draussen liegen), und es geht weiter.
   */
  platzSchaffen(): boolean {
    if (!this.platzMoeglich) return false;
    const reihe = [...this.koerper].sort((a, b) => a.stufe - b.stufe || this.aussen(b) - this.aussen(a) || a.id - b.id);
    const weg = new Set(reihe.slice(0, PLATZ_ANZAHL));
    for (const k of weg) this.ereignisse.push({ art: 'platz', x: k.x, y: k.y, stufe: k.stufe });
    this.koerper = this.koerper.filter((k) => !weg.has(k));
    for (const k of this.koerper) { k.ueber = 0; k.alter = Math.min(k.alter, 0); }
    this.vorbei = false; this.platzGenutzt = true; this.abklingen = ABKLING;
    return true;
  }
  /** Wie weit draussen ein Planet liegt (groesser = naeher an der Grenze). */
  protected abstract aussen(k: Koerper): number;

  pruef(): string { return this.koerper.map((k) => [k.stufe, k.x.toFixed(4), k.y.toFixed(4)].join()).join('|') + '#' + this.punkte; }
}
