#!/usr/bin/env python3
"""Bereitet die Gemini-Bilder aus design/gemini/ fuer die App auf.

Schneidet den knallgruenen Hintergrund frei, beschneidet, verkleinert und schreibt
WebP-Dateien nach src/bilder/. Aufruf: python3 scripts/design-bilder.py

Freistellen: Als Hintergrund gilt nur Gruen, das mit dem Bildrand verbunden ist.
So bleiben die gruenen Kontinente der Erde stehen. Durchscheinendes Glas
(hellgruen) wird halb durchsichtig, und der Gruenstich wird entfernt.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

QUELLE = Path('design/gemini')
ZIEL = Path('src/bilder')

# Gruen-Ueberschuss d = G - max(R, B): Hintergrund ~200, Glas ~60-120, Motiv < 30
UNTEN, OBEN = 35, 150


def freistellen(im: Image.Image, entfaerben_ueberall: bool) -> Image.Image:
    a = np.asarray(im.convert('RGB')).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = g - np.maximum(r, b)
    # Mit dem Rand verbundene Gruenflaeche per Flutfuellung finden
    maske = Image.fromarray(((d > UNTEN) * 255).astype(np.uint8), 'L')
    # Teilflaechen auf einem verkleinerten Bild suchen (schnell, und JPEG-Flecken
    # verschwinden dabei). Hintergrund: mit dem Rand verbunden, oder grosse
    # eingeschlossene Gruenflaeche (z. B. hinter dem Glas). Kleine Gruenflaechen
    # (Kontinente der Erde) bleiben stehen.
    k = 4
    klein = maske.resize((maske.width // k, maske.height // k), Image.BOX).point(lambda v: 255 if v > 127 else 0)
    gross = Image.new('L', (klein.width + 2, klein.height + 2), 255)
    gross.paste(klein, (1, 1))
    ImageDraw.floodfill(gross, (0, 0), 128)
    arr = np.asarray(gross).copy()
    flaeche = klein.width * klein.height
    for y, x in np.argwhere(arr == 255):
        if arr[y, x] != 255:
            continue
        tmp = Image.fromarray(arr).copy()  # copy: sonst fuellt floodfill nichts (nur lesbar)
        ImageDraw.floodfill(tmp, (int(x), int(y)), 200)
        arr = np.asarray(tmp).copy()
        teil = arr == 200
        arr[teil] = 128 if teil.sum() > flaeche * 0.004 else 1
    grob = Image.fromarray(((arr[1:-1, 1:-1] == 128) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))
    grob = np.asarray(grob.resize(maske.size, Image.NEAREST)) > 0
    rand = grob & (np.asarray(maske) > 0)
    # Etwas weiter, damit die weichen Kanten mitkommen
    rand_weit = np.asarray(Image.fromarray((rand * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    alpha = np.ones(d.shape, dtype=np.float32)
    weich = np.clip((OBEN - d) / (OBEN - UNTEN), 0, 1)
    alpha = np.where(rand_weit, weich, alpha)
    alpha = np.where(alpha < 0.12, 0, alpha)
    # Gruenstich entfernen: G hoechstens so hoch wie max(R, B)
    grenze = np.maximum(r, b)
    gg = np.where(rand_weit | entfaerben_ueberall, np.minimum(g, grenze + 6), g)
    # Halbdurchsichtiges Glas: etwas aufhellen statt grau
    hell = rand_weit & (alpha < 0.98)
    rr = np.where(hell, np.minimum(255, r + 40), r)
    gg = np.where(hell, np.minimum(255, gg + 40), gg)
    bb = np.where(hell, np.minimum(255, b + 55), b)
    rgba = np.dstack([rr, gg, bb, (alpha * 255).round()]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')


def zuschneiden(im: Image.Image, rand=0.02) -> Image.Image:
    box = im.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()
    x0, y0, x1, y1 = box
    s = max(x1 - x0, y1 - y0)
    p = int(s * rand)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    h = s // 2 + p
    neu = Image.new('RGBA', (2 * h, 2 * h), (0, 0, 0, 0))
    neu.paste(im.crop((cx - h, cy - h, cx + h, cy + h)), (0, 0))
    return neu


def kreis(im: Image.Image, cx: int, cy: int, r: int) -> Image.Image:
    """Schneidet eine Kugel rund aus (mit weicher Kante)."""
    s = 4
    m = Image.new('L', (im.width * s, im.height * s), 0)
    ImageDraw.Draw(m).ellipse(((cx - r) * s, (cy - r) * s, (cx + r) * s, (cy + r) * s), fill=255)
    m = m.resize(im.size, Image.LANCZOS)
    out = im.convert('RGBA')
    out.putalpha(m)
    return out.crop((cx - r - 2, cy - r - 2, cx + r + 2, cy + r + 2))


def speichern(im: Image.Image, name: str, px: int):
    if im.width != px:
        im = im.resize((px, round(im.height * px / im.width)), Image.LANCZOS)
    ZIEL.mkdir(parents=True, exist_ok=True)
    im.save(ZIEL / f'{name}.webp', 'WEBP', quality=88, method=6)
    print(f'{name}.webp', im.size)


def main():
    lade = lambda n: Image.open(QUELLE / f'{n}.jpg')
    # Hintergrund: so wie er ist
    speichern(lade('hintergrund').convert('RGB'), 'hintergrund', 768)
    # Knopfbilder der Modi
    for n in ('modus-system', 'modus-glas'):
        speichern(zuschneiden(freistellen(lade(n), False)), n, 256)
    # Symbole (goldene Kacheln)
    for n in ('album', 'zahnrad', 'stern', 'pause', 'video', 'zurueck', 'nochmal', 'haus'):
        speichern(zuschneiden(freistellen(lade(f'sym-{n}'), True), 0.0), f'sym-{n}', 160)
    # Geheimnis: nur die Kugel aus der Kachel, damit sie zu den Planeten passt
    g = lade('geheimnis').convert('RGB')
    speichern(kreis(g, 512, 512, 268), 'geheimnis', 256)


if __name__ == '__main__':
    main()
