// Prüft die Spielregeln und die Physik ohne Browser: Wiederholbarkeit, Verschmelzen, Sonne, Stabilität, Spielende, Tempo.
// Aufruf: node tests/sim.test.js
"use strict";
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const a = html.indexOf("/* SIM-START */"), b = html.indexOf("/* SIM-END */");
if (a < 0 || b < 0) { console.error("SIM-Marker fehlen"); process.exit(1); }
const code = html.slice(a, b);
for (const verboten of ["Math.random", "Date", "document", "window", "performance"])
  if (new RegExp("\\b" + verboten.replace(".", "\\.") + "\\b").test(code)) { console.error("Im SIM-Block verboten: " + verboten); process.exit(1); }
const { K, STUFEN, Spiel, mulberry32 } = new Function(code + "; return { K, STUFEN, Spiel, mulberry32 };")();
let fehler = 0; const ok = (bed, text) => { console.log((bed ? "  ✓ " : "  ✗ ") + text); if (!bed) fehler++; };

// Ein einfacher Spieler: wirft, sobald er darf, an eine zufällige Stelle (eigener Seed-Zufall)
function partie(seed, maxWuerfe = 2000, schlau = false) {
  const sp = new Spiel(seed), z = mulberry32(seed * 3 + 1);
  let schritte = 0, ungueltig = false, draussen = 0;
  while (!sp.vorbei && sp.wuerfe < maxWuerfe && schritte < 120 * 60 * 30) {
    if (sp.bereit && sp.abklingen <= -0.1) {
      let x = z() * K.B;
      if (schlau) { const gleich = sp.koerper.filter(k => k.stufe === sp.aktuell).sort((p, q) => p.y - q.y)[0]; if (gleich && z() < 0.85) x = gleich.x; }
      sp.drop(x);
    }
    sp.step(); schritte++;
    for (const k of sp.koerper) {
      if (![k.x, k.y, k.vx, k.vy, k.r].every(Number.isFinite)) ungueltig = true;
      if (k.x < k.r - 1.5 || k.x > K.B - k.r + 1.5 || k.y > K.H - k.r + 1.5) draussen++;
    }
    sp.ereignisse.length = 0;
  }
  return { sp, schritte, ungueltig, draussen };
}

console.log("Wiederholbarkeit");
const p1 = partie(42, 60), p2 = partie(42, 60), p3 = partie(43, 60);
ok(p1.sp.pruef() === p2.sp.pruef(), "gleicher Seed und gleiche Würfe ⇒ genau derselbe Ablauf");
ok(p1.sp.pruef() !== p3.sp.pruef(), "anderer Seed ⇒ anderer Ablauf");

console.log("Ziehen der Planeten");
{ const sp = new Spiel(7), zaehl = new Array(STUFEN.length).fill(0);
  for (let i = 0; i < 5000; i++) zaehl[sp.zieh()]++;
  ok(zaehl.slice(K.START_STUFEN).every(n => n === 0), "es fallen nur die 5 kleinsten Stufen");
  ok(zaehl.slice(0, K.START_STUFEN).every(n => n > 800), "alle 5 kommen ungefähr gleich oft vor (" + zaehl.slice(0, 5).join(", ") + ")"); }

console.log("Verschmelzen");
{ const sp = new Spiel(1);
  sp.neu(3, 100, K.H - 26.5, 0, 0, 5); sp.neu(3, 153.2, K.H - 26.5, 0, 0, 5);
  for (let i = 0; i < 5; i++) sp.step();
  ok(sp.koerper.length === 1 && sp.koerper[0].stufe === 4, "zwei Monde werden zu einem Merkur");
  ok(sp.punkte === STUFEN[4].punkte && sp.punkte === 10, "Punkte für Merkur: " + sp.punkte);
  ok(Math.abs(sp.koerper[0].x - 126.6) < 3, "der neue Planet entsteht in der Mitte");
  for (let i = 0; i < 60; i++) sp.step();
  ok(Math.abs(sp.koerper[0].r - STUFEN[4].r) < 1e-9, "er wächst auf volle Größe"); }
{ const sp = new Spiel(1);
  sp.neu(2, 100, K.H - 21, 0, 0, 5); sp.neu(2, 142, K.H - 21, 0, 0, 5); sp.neu(2, 184, K.H - 21, 0, 0, 5);
  sp.step();
  ok(sp.koerper.length === 2 && sp.fusionen === 1, "drei gleiche nebeneinander: nur ein Paar verschmilzt pro Schritt"); }
{ const sp = new Spiel(1);
  sp.neu(5, 100, K.H - 39, 0, 0, 5); sp.neu(6, 200, K.H - 47, 0, 0, 5);
  for (let i = 0; i < 120; i++) sp.step();
  ok(sp.koerper.length === 2 && sp.fusionen === 0, "verschiedene Planeten verschmelzen nicht"); }
{ const sp = new Spiel(1);
  sp.neu(10, 90, K.H - 90, 0, 0, 5); sp.neu(10, 270, K.H - 90, 0, 0, 5);
  for (let i = 0; i < 10; i++) sp.step();
  const sonne = sp.ereignisse.find(e => e.art === "sonne");
  ok(sp.koerper.length === 0 && sp.sonnen === 1 && sp.punkte === K.SONNE_BONUS && !!sonne, "zwei Jupiter ergeben eine Sonne (+" + K.SONNE_BONUS + ") und verglühen"); }
{ let sum = 0; for (let i = 1; i < STUFEN.length; i++) sum += STUFEN[i].punkte;
  ok(STUFEN.map(s => s.punkte).join() === "0,1,3,6,10,15,21,28,36,45,55", "Punkteleiter 1, 3, 6 … 55");
  ok(STUFEN.every((s, i) => i === 0 || s.r > STUFEN[i - 1].r) && STUFEN[10].r * 2 <= K.B, "jede Stufe ist größer, Jupiter passt in den Behälter"); }

console.log("Würfe");
{ const sp = new Spiel(5), st = sp.aktuell, nx = sp.naechster;
  ok(sp.drop(-500) && sp.koerper[0].x === STUFEN[st].r, "Wurf ganz links landet an der Wand, nicht draußen");
  ok(sp.aktuell === nx, "danach kommt der angekündigte Planet");
  ok(!sp.drop(100), "während der Wartezeit geht kein zweiter Wurf");
  for (let i = 0; i < Math.ceil(K.ABKLING / K.DT) + 1; i++) sp.step();
  ok(sp.drop(9999) && sp.koerper[1].x === K.B - STUFEN[nx].r, "nach der Wartezeit geht es weiter, rechts an der Wand"); }

console.log("Stapel kommt zur Ruhe");
{ const sp = new Spiel(11), z = mulberry32(5);
  for (let i = 0; i < 14; i++) { sp.abklingen = 0; sp.drop(30 + z() * 300); for (let j = 0; j < 70; j++) sp.step(); }
  for (let j = 0; j < 120 * 4; j++) sp.step();
  const vmax = Math.max(...sp.koerper.map(k => Math.hypot(k.vx, k.vy)));
  let ueberlapp = 0;
  for (let i = 0; i < sp.koerper.length; i++) for (let j = i + 1; j < sp.koerper.length; j++) {
    const p = sp.koerper[i], q = sp.koerper[j]; ueberlapp = Math.max(ueberlapp, p.r + q.r - Math.hypot(p.x - q.x, p.y - q.y)); }
  ok(vmax < 8, `nach 4 s liegt alles fast still (schnellster: ${vmax.toFixed(2)})`);
  ok(ueberlapp < 1.5, `Planeten stecken nicht ineinander (größte Überlappung ${ueberlapp.toFixed(2)})`); }

console.log("Ganze Partien (je 30, zufällig und mit einfachem Spieler)");
let ende = 0, kaputt = 0, raus = 0, wuerfe = 0, schlauW = 0, hoechsteS = 0, sonnen = 0;
for (let i = 0; i < 30; i++) {
  const r = partie(1000 + i * 7);
  if (r.sp.vorbei) ende++; if (r.ungueltig) kaputt++; raus += r.draussen; wuerfe += r.sp.wuerfe;
  const s = partie(5000 + i * 7, 2000, true);
  if (s.sp.vorbei) ende++; if (s.ungueltig) kaputt++; raus += s.draussen; schlauW += s.sp.wuerfe;
  hoechsteS = Math.max(hoechsteS, s.sp.hoechste); sonnen += s.sp.sonnen;
}
console.log(`  Zufall: im Schnitt ${(wuerfe / 30).toFixed(0)} Würfe bis „All voll“; einfacher Spieler: ${(schlauW / 30).toFixed(0)} Würfe, größter Planet ${STUFEN[hoechsteS].name}, Sonnen ${sonnen}`);
ok(ende === 60, "jede Partie endet irgendwann mit „All voll“");
ok(kaputt === 0, "keine ungültigen Zahlenwerte");
ok(raus === 0, "kein Planet rutscht durch Wand oder Boden");
ok(wuerfe / 30 > 25 && wuerfe / 30 < 400, "zufälliges Werfen hält eine Weile durch, aber nicht ewig");
ok(schlauW > wuerfe, "wer gezielt wirft, hält länger durch");

console.log("Spielende");
{ const sp = new Spiel(3);
  sp.neu(9, 80, K.LINIE - 20, 0, 0, 5); sp.neu(9, 280, K.LINIE - 20, 0, 0, 5); // zwei Saturne quer, hoch oben
  sp.neu(8, 180, K.H - 66, 0, 0, 5); sp.neu(10, 90, K.H - 90, 0, 0, 5); sp.neu(10, 270, K.H - 90 - 200, 0, 0, 5);
  let t = 0; while (!sp.vorbei && t < 120 * 10) { sp.step(); t++; }
  ok(!sp.vorbei || t / 120 >= K.GRENZE, `kein Ende, bevor ${K.GRENZE} s über der Linie vergangen sind`); }
{ const sp = new Spiel(3);
  // Turm aus großen Planeten, der über die Linie ragt
  sp.neu(10, 90, K.H - 90, 0, 0, 5); sp.neu(9, 270, K.H - 77, 0, 0, 5); sp.neu(8, 90, K.H - 250, 0, 0, 5); sp.neu(7, 270, K.H - 220, 0, 0, 5);
  sp.neu(6, 90, K.H - 380, 0, 0, 5); sp.neu(5, 270, K.H - 340, 0, 0, 5); sp.neu(4, 90, 40, 0, 0, 5); sp.neu(3, 270, 60, 0, 0, 5);
  let t = 0; while (!sp.vorbei && t < 120 * 10) { sp.step(); t++; }
  ok(sp.vorbei && t / 120 >= K.GRENZE - 0.01 && t / 120 < 6, `voller Behälter ⇒ „All voll“ nach ${(t / 120).toFixed(2)} s`);
  const n = sp.koerper.length; sp.step(); ok(sp.koerper.length === n && !sp.drop(100), "danach bewegt sich nichts mehr und es gibt keine Würfe"); }
{ const sp = new Spiel(3);
  for (let i = 0; i < 3; i++) { sp.abklingen = 0; sp.drop(180); }
  let maxUeber = 0; for (let t = 0; t < 120 * 0.9; t++) { sp.step(); for (const k of sp.koerper) maxUeber = Math.max(maxUeber, k.ueber); }
  ok(maxUeber === 0, "frisch geworfene Planeten zählen in der ersten Sekunde nicht für die Linie"); }

console.log("Tempo");
{ const sp = new Spiel(77), z = mulberry32(9);
  while (sp.koerper.length < 45) { sp.abklingen = 0; sp.drop(z() * K.B); for (let j = 0; j < 10; j++) sp.step(); if (sp.vorbei) break; }
  sp.vorbei = false; for (const k of sp.koerper) k.alter = -1e9; // Linie aus, nur rechnen
  const n = sp.koerper.length, t0 = process.hrtime.bigint();
  for (let i = 0; i < 120 * 60; i++) sp.step();
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  ok(ms < 1000, `60 s Spielzeit mit ${n} Planeten in ${ms.toFixed(0)} ms gerechnet`); }

console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : "\nAlles grün");
process.exit(fehler ? 1 : 0);
