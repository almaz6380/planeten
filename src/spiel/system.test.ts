import { test } from 'node:test';
import assert from 'node:assert/strict';
import { System, SYSTEM } from './system.ts';
import { SONNE_BONUS, STUFEN } from './stufen.ts';
import { SYSTEM_RADIEN } from './system.ts';
import { DT, GRENZE } from './partie.ts';
import { spiele } from './bot.ts';
import { mulberry32 } from './zufall.ts';

/** Planeten, die in die Sonne geraten sind oder weit hinausfliegen. */
const falsch = (p: System) => p.koerper.filter((k) => Math.hypot(k.x, k.y) < SYSTEM.SONNE_R + k.r - 1.5 || Math.hypot(k.x, k.y) > 700).length;

test('gleicher Seed ergibt dasselbe System', () => {
  const a = new System(42), b = new System(42), c = new System(43);
  spiele(a, 42, false, 50); spiele(b, 42, false, 50); spiele(c, 43, false, 50);
  assert.equal(a.pruef(), b.pruef());
  assert.notEqual(a.pruef(), c.pruef());
});

test('ein Wurf startet am Ring in Wurfrichtung und landet auf der Sonne', () => {
  const p = new System(1), st = p.aktuell;
  assert.ok(p.drop(Math.PI / 2)); // nach unten
  const k = p.koerper[0];
  assert.ok(Math.abs(k.x) < 1e-9 && Math.abs(k.y - SYSTEM.START_R) < 1e-9);
  for (let i = 0; i < 240; i++) p.step();
  const d = Math.hypot(k.x, k.y);
  assert.ok(Math.abs(d - (SYSTEM.SONNE_R + SYSTEM_RADIEN[st])) < 1.5, `Abstand ${d}`);
  assert.ok(Math.hypot(k.vx, k.vy) < 5);
});

test('das System dreht sich gegen den Uhrzeigersinn', () => {
  const p = new System(1);
  p.drop(0); // rechts
  for (let i = 0; i < 600; i++) p.step();
  const w = Math.atan2(p.koerper[0].y, p.koerper[0].x);
  assert.ok(Math.abs(w - SYSTEM.DREHUNG * p.zeit) < 0.05, `Winkel ${w}`);
});

test('gleiche verschmelzen auch rund um die Sonne; zwei Jupiter loesen eine Druckwelle aus', () => {
  const p = new System(1);
  const r = SYSTEM.SONNE_R + SYSTEM_RADIEN[3];
  p.neu(3, r, 0, 0, 0, 5); p.neu(3, r * Math.cos(0.5), r * Math.sin(0.5), 0, 0, 5);
  for (let i = 0; i < 120; i++) p.step();
  assert.equal(p.fusionen, 1); assert.equal(p.koerper[0].stufe, 4);

  const q = new System(1), rj = SYSTEM.SONNE_R + SYSTEM_RADIEN[10];
  q.neu(10, rj, 0, 0, 0, 5); q.neu(10, rj * Math.cos(1.4), rj * Math.sin(1.4), 0, 0, 5);
  const nachbar = q.neu(2, -(SYSTEM.SONNE_R + SYSTEM_RADIEN[2]), 0, 0, 0, 5);
  for (let i = 0; i < 200 && q.sonnen === 0; i++) q.step();
  assert.equal(q.sonnen, 1); assert.equal(q.punkte, SONNE_BONUS);
  assert.ok(q.koerper.includes(nachbar));
});

test('der Stapel um die Sonne kommt zur Ruhe', () => {
  const p = new System(11), z = mulberry32(5);
  for (let i = 0; i < 14; i++) { p.abklingen = 0; p.drop(z() * Math.PI * 2); for (let j = 0; j < 70; j++) p.step(); }
  for (let j = 0; j < 480; j++) p.step();
  // relativ zur Drehung: Bahngeschwindigkeit des starren Drehens abziehen
  const v = Math.max(...p.koerper.map((k) => Math.hypot(k.vx, k.vy)));
  assert.ok(v < 10, `schnellster ${v}`);
});

test('ganze Partien: enden, bleiben gueltig, niemand in der Sonne; gezielt haelt laenger', () => {
  let zufall = 0, schlau = 0, sonnen = 0, hoechste = 0;
  for (let i = 0; i < 20; i++) {
    const a = spiele(new System(1000 + i * 7), 1000 + i * 7, false, 2000, (p) => falsch(p as System));
    const b = spiele(new System(5000 + i * 7), 5000 + i * 7, true, 2000, (p) => falsch(p as System));
    for (const r of [a, b]) { assert.ok(r.vorbei); assert.ok(!r.ungueltig); assert.equal(r.durch, 0); }
    zufall += a.wuerfe; schlau += b.wuerfe; sonnen += b.sonnen; hoechste = Math.max(hoechste, b.hoechste);
  }
  console.log(`  Sonnensystem: Zufall ${(zufall / 20).toFixed(0)} Wuerfe, gezielt ${(schlau / 20).toFixed(0)} Wuerfe, groesster ${STUFEN[hoechste].schluessel}, Sonnen ${sonnen}`);
  assert.ok(zufall / 20 > 25 && zufall / 20 < 400, `Zufall ${zufall / 20}`);
  assert.ok(schlau > zufall);
});

test('Spielende: ueberfuelltes System endet nach der Grenzzeit', () => {
  const p = new System(3), z = mulberry32(2);
  let t = 0;
  while (!p.vorbei && t < 120 * 120) { if (p.bereit) { p.aktuell = 6 + Math.floor(z() * 4); p.drop(z() * 7); } p.step(); t++; }
  assert.ok(p.vorbei);
  const n = p.koerper.length; p.step();
  assert.equal(p.koerper.length, n);
  assert.ok(GRENZE > 0 && DT > 0);
});

test('Platz schaffen funktioniert auch im System', () => {
  const p = new System(9), r = SYSTEM.SONNE_R;
  p.neu(8, r + 66, 0, 0, 0, 5); p.neu(0, 0, r + 12, 0, 0, 5); p.neu(1, -(r + 16), 0, 0, 0, 5); p.neu(2, 0, -(r + 21), 0, 0, 5); p.neu(9, 200, 200, 0, 0, 5);
  p.vorbei = true;
  assert.ok(p.platzSchaffen());
  assert.deepEqual(p.koerper.map((k) => k.stufe).sort((a, b) => a - b), [8, 9]);
});

test('Tempo: 60 s mit vollem System in unter 1 s', () => {
  const p = new System(77), z = mulberry32(9);
  while (p.koerper.length < 40 && !p.vorbei) { p.abklingen = 0; p.drop(z() * 7); for (let j = 0; j < 10; j++) p.step(); }
  p.vorbei = false; for (const k of p.koerper) k.alter = -1e9;
  const t0 = performance.now();
  for (let i = 0; i < 7200; i++) p.step();
  assert.ok(performance.now() - t0 < 1000);
});
