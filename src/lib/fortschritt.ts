// Was sich das Spiel merkt: Rekorde je Modus, entdeckte Planeten (Album),
// Anzahl Runden, gesehene Anleitungen. Alles nur auf dem Geraet.
import { lies, schreib } from './speicher.ts';

export type Modus = 'system' | 'glas';

/** ⚠ Die erste Web-Fassung (07.12.2026) speicherte den Glas-Rekord als „rekord“. */
function altRekord(): number { return lies<number>('rekord', 0); }

export function rekord(m: Modus): number {
  return lies<number>('rekord_' + m, m === 'glas' ? altRekord() : 0);
}
/** Traegt die Punkte ein; true, wenn es ein neuer Rekord ist. */
export function rekordMelden(m: Modus, punkte: number): boolean {
  if (punkte <= rekord(m)) return false;
  schreib('rekord_' + m, punkte);
  return true;
}

export function entdeckt(): number[] { return lies<number[]>('album', []); }
/** Merkt sich eine Stufe; true, wenn sie neu ist. */
export function entdecke(stufe: number): boolean {
  const e = entdeckt();
  if (e.includes(stufe)) return false;
  schreib('album', [...e, stufe].sort((a, b) => a - b));
  return true;
}

export function runden(): number { return lies<number>('runden', 0); }
export function rundeGespielt(): number { const n = runden() + 1; schreib('runden', n); return n; }

export function anleitungGesehen(m: Modus): boolean { return lies<boolean>('anleitung_' + m, false); }
export function anleitungFertig(m: Modus): void { schreib('anleitung_' + m, true); }
