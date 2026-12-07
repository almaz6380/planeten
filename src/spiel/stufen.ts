// Die Kette der Himmelskoerper. Zwei gleiche verschmelzen zur naechsten Stufe,
// zwei Jupiter zur Sonne (Stufe 11, gibt es nur als Effekt und im Album).
// Die Namen stehen in den Sprachdateien (stufe.0 … stufe.11), hier nur als Rueckfall.
export type Stufe = { schluessel: string; r: number; punkte: number };

const RADIEN = [12, 16, 21, 26.5, 32.5, 39, 47, 56, 66, 77, 90];
const SCHLUESSEL = ['staub', 'komet', 'asteroid', 'mond', 'merkur', 'mars', 'venus', 'erde', 'neptun', 'saturn', 'jupiter'];

/** Punkte je Verschmelzung zur Stufe i: Dreieckszahlen 1, 3, 6 … 55. */
export const STUFEN: readonly Stufe[] = RADIEN.map((r, i) => ({ schluessel: SCHLUESSEL[i], r, punkte: (i * (i + 1)) / 2 }));
export const SONNE = STUFEN.length; // 11
export const SONNE_BONUS = 100;
/** Von oben bzw. von aussen kommen nur die fuenf kleinsten. */
export const START_STUFEN = 5;
