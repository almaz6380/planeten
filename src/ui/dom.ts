// Kleine Helfer fuer die Oberflaeche (ohne Framework).
import album from '../bilder/sym-album.webp';
import haus from '../bilder/sym-haus.webp';
import nochmal from '../bilder/sym-nochmal.webp';
import pause from '../bilder/sym-pause.webp';
import stern from '../bilder/sym-stern.webp';
import video from '../bilder/sym-video.webp';
import zahnrad from '../bilder/sym-zahnrad.webp';
import zurueck from '../bilder/sym-zurueck.webp';
type Kind = Node | string | null | undefined | false;

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attr: Record<string, unknown> = {}, ...kinder: Kind[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = String(v);
    else if (k === 'html') e.innerHTML = String(v);
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v as EventListener);
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  for (const k of kinder) if (k) e.append(k);
  return e;
}

// Symbole: goldene Kacheln aus design/gemini/ (aufbereitet mit scripts/design-bilder.py).

const bild = (src: string) => `<img class="sym" src="${src}" alt="" aria-hidden="true" draggable="false">`;
export const ICON = {
  pause: bild(pause),
  zurueck: bild(zurueck),
  album: bild(album),
  zahnrad: bild(zahnrad),
  stern: bild(stern),
  video: bild(video),
  neu: bild(nochmal),
  haus: bild(haus),
};

/** Kurze Meldung unten, verschwindet von selbst. */
export function meldung(wurzel: HTMLElement, text: string, ms = 2600) {
  const m = el('div', { class: 'meldung', role: 'status' }, text);
  wurzel.append(m);
  setTimeout(() => m.remove(), ms);
}
