// Toene, alle mit WebAudio erzeugt (keine Tondateien). ⚠ iOS spielt erst nach
// einer Beruehrung Ton: wecken() haengt am ersten pointerdown.
import { lies, schreib } from './speicher.ts';

let ac: AudioContext | null = null;
let an = lies<boolean>('ton', true);

export function tonAn(): boolean { return an; }
export function setzeTon(v: boolean) { an = v; schreib('ton', v); if (v) wecken(); }

export function wecken(): void {
  try {
    if (!ac) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (C) ac = new C();
    }
    if (ac && ac.state === 'suspended') void ac.resume().catch(() => {});
  } catch { /* ohne Ton weiter */ }
}

function klang(freq: number, dauer: number, art: OscillatorType = 'sine', laut = 0.15, gleit = 0, spaeter = 0) {
  if (!an || !ac) return;
  try {
    const t = ac.currentTime + spaeter, o = ac.createOscillator(), g = ac.createGain();
    o.type = art; o.frequency.setValueAtTime(freq, t);
    if (gleit) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * gleit), t + dauer);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dauer + 0.03);
  } catch { /* Ton ist Beiwerk */ }
}

export const ton = {
  wurf: () => klang(320, 0.07, 'triangle', 0.07, 0.6),
  /** Groessere Planeten klingen tiefer. */
  fusion: (stufe: number) => { klang(820 * Math.pow(0.9, stufe), 0.2, 'sine', 0.2, 1.6); klang(1640 * Math.pow(0.9, stufe), 0.09, 'triangle', 0.05); },
  sonne: () => [523, 659, 784, 1047, 1319].forEach((f, i) => klang(f, 0.35, 'triangle', 0.12, 0, i * 0.09)),
  ende: () => [392, 330, 262, 196].forEach((f, i) => klang(f, 0.3, 'sine', 0.14, 0.9, i * 0.15)),
  rekord: () => [659, 784, 988, 1319].forEach((f, i) => klang(f, 0.25, 'triangle', 0.1, 0, i * 0.08)),
  platz: () => klang(600, 0.3, 'sine', 0.12, 0.3),
  klick: () => klang(700, 0.04, 'triangle', 0.05),
  entdeckt: () => [880, 1175].forEach((f, i) => klang(f, 0.2, 'sine', 0.1, 0, i * 0.1)),
};
