// Seed-Zufall (mulberry32). ⚠ Im Spielkern nie Math.random(): Gleicher Seed und
// gleiche Wuerfe muessen genau dieselbe Partie ergeben (Tests, Fehlersuche).
export type Zufall = () => number;

export function mulberry32(seed: number): Zufall {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
