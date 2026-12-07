# Anweisungen für Gemini: neues Design (ohne Planeten)

Alles in **einem** Gemini-Chat, der Reihe nach. Bild 1 legt den Stil fest.
Gefällt ein Bild nicht: „Bitte nochmal“ oder sagen, was anders sein soll.
Die fertigen Bilder mit Nummer in den Claude-Chat schicken.

**Grün-Satz** (steht bei den Bildern 3 bis 13 schon dabei): Gemini kann keinen
durchsichtigen Hintergrund. Den grünen Hintergrund schneidet Claude danach weg.

## 1 – Gesamtentwurf Startbildschirm
> Entwirf den Startbildschirm eines Handyspiels im Hochformat 9:16. Das Spiel heißt „Planeten-Fusion“: Man wirft kleine Himmelskörper in ein Sonnensystem, und gleiche verschmelzen zu größeren. Stil: weicher, glänzender 3D-Cartoon-Look wie ein hochwertiges Handyspiel, runde, freundliche Formen, sanftes Licht. Farben: tiefes Nachtblau und Violett als Grundton, Akzente in Gold, Pfirsich-Orange, Pink und Flieder. Aufbau von oben nach unten: oben der Schriftzug „Planeten-Fusion“. In der Mitte ein kleines Sonnensystem mit einer lächelnden Sonne und süßen Planeten mit Gesichtern auf Umlaufbahnen. Darunter zwei große, abgerundete Knöpfe untereinander: oben „Sonnensystem“ mit goldenem Rand und einem kleinen Bild links, darunter „Klassisch“ mit einem Glas voller Planeten. Ganz unten zwei kleinere Knöpfe nebeneinander, „Album“ und „Einstellungen“, mit Symbolen. Kein Handy-Rahmen, nur der Bildschirm selbst.

## 2 – Hintergrund
> Gleicher Stil und gleiche Farben. Jetzt nur der Hintergrund für dieses Spiel, Hochformat 9:16: weites Weltall mit zarten Nebelschleiern in Violett, Blau und etwas Pink, dazu viele kleine Sterne. Die Mitte bleibt ruhig und eher dunkel, weil dort später das Spielfeld liegt. Keine Planeten, keine Sonne, kein Text, keine Knöpfe.

## 3 – Bild für den Knopf „Sonnensystem“
> Gleicher Stil. Quadratisch 1:1. Ein kleines Sonnensystem als Spielsymbol: eine lächelnde Sonne in der Mitte, drei kleine, süße Planeten auf gestrichelten Umlaufbahnen. Das Motiv steht in der Mitte und füllt das Bild fast ganz aus. Hintergrund: eine einzige, flache, knallgrüne Farbe (#00FF00), ohne Verlauf, ohne Schatten, ohne Boden. Im Motiv selbst kommt kein Grün vor. Kein Text.

## 4 – Bild für den Knopf „Klassisch“
> Gleicher Stil. Quadratisch 1:1. Ein rundes Glasgefäß wie ein Bonbonglas ohne Deckel, darin übereinander gestapelt vier süße, kleine Planeten mit Gesichtern. Das Motiv steht in der Mitte und füllt das Bild fast ganz aus. Hintergrund: eine einzige, flache, knallgrüne Farbe (#00FF00), ohne Verlauf, ohne Schatten, ohne Boden. Im Motiv selbst kommt kein Grün vor. Kein Text.

## 5 – Symbol Album
> Gleicher Stil. Jetzt ein Symbol für einen Knopf, quadratisch 1:1. Einfach und kräftig, dicke, runde Formen, auch ganz klein noch gut erkennbar, leicht glänzend, in warmem Gold mit hellem Glanz. Motiv: ein aufgeschlagenes Buch mit einem kleinen Planeten darauf. Hintergrund: eine einzige, flache, knallgrüne Farbe (#00FF00), ohne Verlauf, ohne Schatten. Im Motiv selbst kommt kein Grün vor. Kein Text.

## 6 bis 12 – weitere Symbole (jeweils eine eigene Anweisung)
> 6: Genau so ein Symbol, gleicher Stil und gleicher knallgrüner Hintergrund. Motiv: ein Zahnrad.

> 7: Genau so ein Symbol, gleicher Stil und gleicher knallgrüner Hintergrund. Motiv: ein Stern mit einer kleinen Krone.

> 8: Genau so ein Symbol, gleicher Stil und gleicher knallgrüner Hintergrund. Motiv: ein Pause-Zeichen aus zwei abgerundeten, senkrechten Balken.

> 9: Genau so ein Symbol, gleicher Stil und gleicher knallgrüner Hintergrund. Motiv: ein Abspiel-Dreieck auf einem kleinen, abgerundeten Bildschirm (steht für „Video ansehen“).

> 10: Genau so ein Symbol, gleicher Stil und gleicher knallgrüner Hintergrund. Motiv: ein runder Pfeil im Kreis (steht für „Nochmal“).

> 11: Genau so ein Symbol, gleicher Stil und gleicher knallgrüner Hintergrund. Motiv: ein kleines Haus.

> 12: Genau so ein Symbol, gleicher Stil und gleicher knallgrüner Hintergrund. Motiv: ein dicker Pfeil nach links.

## 13 – Geheimnis-Karte für das Album
> Gleicher Stil. Quadratisch 1:1. Eine dunkle, geheimnisvolle Kugel in Violett und Nachtblau mit einem großen, leuchtenden Fragezeichen darauf und einem schwach glimmenden Rand. Sie steht für einen Planeten, der noch nicht entdeckt ist. Hintergrund: eine einzige, flache, knallgrüne Farbe (#00FF00), ohne Verlauf, ohne Schatten. Im Motiv selbst kommt kein Grün vor.

## 14 – App-Symbol
> Gleicher Stil. Quadratisch 1:1. Das App-Symbol für dieses Spiel: eine lächelnde, leuchtende Sonne, um die zwei oder drei süße Planeten mit Gesichtern kreisen, auf tiefem, nachtblau-violettem Weltall. Das Bild ist bis an alle Ränder ausgefüllt: keine abgerundeten Ecken, kein Rahmen, kein Text. Das Wichtigste liegt in der Mitte, weil manche Handys die Ränder abschneiden.

## Stand 07.12.2026
Alle Bilder außer Nr. 11 (Haus) sind eingebaut. Für „Menü“ gibt es bisher kein Symbol.
Neues Bild: als JPG mit passendem Namen nach `design/gemini/` legen, dann
`python3 scripts/design-bilder.py` (und bei App-Symbol oder Hintergrund
`npm run build && npm run app:bilder`).
