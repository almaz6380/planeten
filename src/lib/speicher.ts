// Lokaler Speicher mit Praefix „pl_“. ⚠ Immer in try/catch: Im privaten Modus
// mancher Browser wirft schon der Zugriff, und das Spiel muss trotzdem laufen.
export function lies<T>(k: string, d: T): T {
  try { const v = localStorage.getItem('pl_' + k); return v === null ? d : (JSON.parse(v) as T); } catch { return d; }
}
export function schreib(k: string, v: unknown): void {
  try { localStorage.setItem('pl_' + k, JSON.stringify(v)); } catch { /* ohne Speicher weiter */ }
}
