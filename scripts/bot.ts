// Misst, wie lange eine Partie haelt: je Modus 20 Partien zufaellig und gezielt.
// Aufruf: npm run bot
import { Glas } from '../src/spiel/glas.ts';
import { System } from '../src/spiel/system.ts';
import { spiele } from '../src/spiel/bot.ts';

for (const [name, neu] of [['Sonnensystem', (s: number) => new System(s)], ['Klassisch', (s: number) => new Glas(s)]] as const) {
  for (const schlau of [false, true]) {
    const laeufe = Array.from({ length: 20 }, (_, i) => spiele(neu(i + 1), i + 1, schlau));
    const schnitt = (f: (l: (typeof laeufe)[number]) => number) => Math.round(laeufe.reduce((a, l) => a + f(l), 0) / laeufe.length);
    console.log(`${name.padEnd(13)} ${schlau ? 'gezielt ' : 'zufällig'}: ${schnitt((l) => l.wuerfe)} Würfe, ${schnitt((l) => l.punkte)} Punkte, Sonnen ${laeufe.reduce((a, l) => a + l.sonnen, 0)}`);
  }
}
