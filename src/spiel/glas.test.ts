import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Glas, GLAS } from './glas.ts';
import { STUFEN, START_STUFEN, SONNE_BONUS } from './stufen.ts';
import { ABKLING, DT, GRENZE } from './partie.ts';
import { spiele } from './bot.ts';
import { mulberry32 } from './zufall.ts';

const draussen = (p: Glas) => p.koerper.filter((k) => k.x < k.r - 1.5 || k.x > GLAS.B - k.r + 1.5 || k.y > GLAS.H - k.r + 1.5).length;

test('gleicher Seed und gleiche Wuerfe ergeben dieselbe Partie', () => {
  const a = new Glas(42), b = new Glas(42), c = new Glas(43);
  spiele(a, 42, false, 60); spiele(b, 42, false, 60); spiele(c, 43, false, 60);
  assert.equal(a.pruef(), b.pruef());
  assert.notEqual(a.pruef(), c.pruef());
});

test('es fallen nur die fuenf kleinsten Stufen, ungefaehr gleich oft', () => {
  const p = new Glas(7), n = new Array(STUFEN.length).fill(0);
  for (let i = 0; i < 5000; i++) n[p.zieh()]++;
  assert.ok(n.slice(START_STUFEN).every((x) => x === 0));
  assert.ok(n.slice(0, START_STUFEN).every((x) => x > 800), n.join());
});

test('zwei Monde werden ein Merkur, mittig, mit Punkten, und wachsen auf volle Groesse', () => {
  const p = new Glas(1);
  p.neu(3, 100, GLAS.H - 26.5, 0, 0, 5); p.neu(3, 153.2, GLAS.H - 26.5, 0, 0, 5);
  for (let i = 0; i < 5; i++) p.step();
  assert.equal(p.koerper.length, 1); assert.equal(p.koerper[0].stufe, 4);
  assert.equal(p.punkte, 10);
  assert.ok(Math.abs(p.koerper[0].x - 126.6) < 3);
  for (let i = 0; i < 60; i++) p.step();
  assert.equal(p.koerper[0].r, STUFEN[4].r);
});

test('drei gleiche: nur ein Paar je Schritt; verschiedene verschmelzen nicht', () => {
  const p = new Glas(1);
  for (const x of [100, 142, 184]) p.neu(2, x, GLAS.H - 21, 0, 0, 5);
  p.step();
  assert.equal(p.fusionen, 1);
  const q = new Glas(1); q.neu(5, 100, GLAS.H - 39, 0, 0, 5); q.neu(6, 200, GLAS.H - 47, 0, 0, 5);
  for (let i = 0; i < 120; i++) q.step();
  assert.equal(q.fusionen, 0);
});

test('zwei Jupiter ergeben eine Sonne mit Bonus', () => {
  const p = new Glas(1);
  p.neu(10, 90, GLAS.H - 90, 0, 0, 5); p.neu(10, 270, GLAS.H - 90, 0, 0, 5);
  for (let i = 0; i < 10; i++) p.step();
  assert.equal(p.koerper.length, 0); assert.equal(p.sonnen, 1); assert.equal(p.punkte, SONNE_BONUS);
  assert.ok(p.ereignisse.some((e) => e.art === 'sonne'));
});

test('Wuerfe: am Rand geklemmt, Wartezeit, naechster wie angekuendigt', () => {
  const p = new Glas(5), st = p.aktuell, nx = p.naechster;
  assert.ok(p.drop(-500)); assert.equal(p.koerper[0].x, STUFEN[st].r);
  assert.equal(p.aktuell, nx);
  assert.ok(!p.drop(100));
  for (let i = 0; i < Math.ceil(ABKLING / DT) + 1; i++) p.step();
  assert.ok(p.drop(9999)); assert.equal(p.koerper[1].x, GLAS.B - STUFEN[nx].r);
  assert.ok(!new Glas(1).drop(NaN));
});

test('der Stapel kommt zur Ruhe und nichts steckt ineinander', () => {
  const p = new Glas(11), z = mulberry32(5);
  for (let i = 0; i < 14; i++) { p.abklingen = 0; p.drop(30 + z() * 300); for (let j = 0; j < 70; j++) p.step(); }
  for (let j = 0; j < 480; j++) p.step();
  const v = Math.max(...p.koerper.map((k) => Math.hypot(k.vx, k.vy)));
  assert.ok(v < 8, `schnellster ${v}`);
  let ueber = 0;
  for (const a of p.koerper) for (const b of p.koerper) if (a !== b) ueber = Math.max(ueber, a.r + b.r - Math.hypot(a.x - b.x, a.y - b.y));
  assert.ok(ueber < 1.5, `Ueberlappung ${ueber}`);
});

test('ganze Partien: enden, bleiben gueltig, nichts rutscht durch; gezielt haelt laenger', () => {
  let zufall = 0, schlau = 0;
  for (let i = 0; i < 20; i++) {
    const a = spiele(new Glas(1000 + i * 7), 1000 + i * 7, false, 2000, (p) => draussen(p as Glas));
    const b = spiele(new Glas(5000 + i * 7), 5000 + i * 7, true, 2000, (p) => draussen(p as Glas));
    for (const r of [a, b]) { assert.ok(r.vorbei); assert.ok(!r.ungueltig); assert.equal(r.durch, 0); }
    zufall += a.wuerfe; schlau += b.wuerfe;
  }
  assert.ok(zufall / 20 > 25 && zufall / 20 < 400, `Zufall ${zufall / 20}`);
  assert.ok(schlau > zufall, `gezielt ${schlau / 20} gegen ${zufall / 20}`);
});

test('Spielende erst nach der Grenzzeit, danach steht alles', () => {
  const p = new Glas(3);
  [[10, 90, GLAS.H - 90], [9, 270, GLAS.H - 77], [8, 90, GLAS.H - 250], [7, 270, GLAS.H - 220], [6, 90, GLAS.H - 380], [5, 270, GLAS.H - 340], [4, 90, 40], [3, 270, 60]]
    .forEach(([s, x, y]) => p.neu(s, x, y, 0, 0, 5));
  let t = 0; while (!p.vorbei && t < 1200) { p.step(); t++; }
  assert.ok(p.vorbei && t * DT >= GRENZE - 0.01 && t * DT < 6, `nach ${t * DT}s`);
  const n = p.koerper.length; p.step();
  assert.equal(p.koerper.length, n); assert.ok(!p.drop(100));
});

test('frisch geworfene Planeten zaehlen in der Schonzeit nicht', () => {
  const p = new Glas(3);
  for (let i = 0; i < 3; i++) { p.abklingen = 0; p.drop(180); }
  let m = 0; for (let t = 0; t < 108; t++) { p.step(); for (const k of p.koerper) m = Math.max(m, k.ueber); }
  assert.equal(m, 0);
});

test('Platz schaffen: nimmt die drei kleinsten weg, einmal je Partie, und es geht weiter', () => {
  const p = new Glas(9);
  [[10, 90, GLAS.H - 90], [9, 270, GLAS.H - 77], [0, 50, 60], [1, 150, 60], [0, 300, 70], [6, 200, 300]].forEach(([s, x, y]) => p.neu(s, x, y, 0, 0, 5));
  assert.ok(!p.platzMoeglich);
  p.vorbei = true;
  assert.ok(p.platzSchaffen());
  assert.deepEqual(p.koerper.map((k) => k.stufe).sort((a, b) => a - b), [6, 9, 10]);
  assert.ok(!p.vorbei && p.bereit === false && p.platzGenutzt);
  p.vorbei = true;
  assert.ok(!p.platzSchaffen());
});

test('Tempo: 60 s mit vollem Glas in unter 1 s gerechnet', () => {
  const p = new Glas(77), z = mulberry32(9);
  while (p.koerper.length < 45 && !p.vorbei) { p.abklingen = 0; p.drop(z() * GLAS.B); for (let j = 0; j < 10; j++) p.step(); }
  p.vorbei = false; for (const k of p.koerper) k.alter = -1e9;
  const t0 = performance.now();
  for (let i = 0; i < 7200; i++) p.step();
  assert.ok(performance.now() - t0 < 1000);
});
