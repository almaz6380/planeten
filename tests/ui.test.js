// Spielt im simulierten iPhone: Startbild, Zielen und Werfen per Finger, Verschmelzen, Spielende, Nochmal.
// Aufruf: node tests/ui.test.js   (braucht Playwright; Spiel muss laufen: python3 -m http.server 8767 im Ordner planeten/)
"use strict";
const path = require("path"), fs = require("fs");
const { chromium, devices } = require("playwright");
const URL = process.env.PL_URL || "http://localhost:8767/";
const shots = path.join(__dirname, "screenshots");
fs.mkdirSync(shots, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => m.type() === "error" && errors.push(m.text()));
  let failed = 0;
  const check = (ok, msg) => { console.log(`${ok ? "OK  " : "FAIL"} ${msg}`); if (!ok) failed++; };
  const sim = () => page.evaluate(() => { const s = PF.app.sim; return { n: s.koerper.length, punkte: s.punkte, fusionen: s.fusionen, wuerfe: s.wuerfe, vorbei: s.vorbei, xs: s.koerper.map(k => k.x), aktuell: s.aktuell }; });
  const bild = (x, y) => page.evaluate(([x, y]) => PF.weltZuBild(x, y), [x, y]);

  await page.goto(URL);
  await page.waitForTimeout(4000);                      // Vorschau-Spiel läuft im Hintergrund
  await page.screenshot({ path: path.join(shots, "1-start.png") });
  check(await page.isVisible("#start"), "Startbild ist sichtbar");
  check((await sim()).wuerfe > 0, "im Hintergrund läuft ein Vorschau-Spiel");

  await page.tap("#losBtn");
  await page.waitForTimeout(200);
  check(await page.evaluate(() => PF.app.modus === "spiel") && !(await page.isVisible("#start")), "„Spielen“ startet ein neues Spiel");
  check((await sim()).n === 0, "der Behälter ist leer");

  // Antippen in der Mitte ⇒ Planet fällt dort
  let p = await bild(180, 300);
  await page.touchscreen.tap(p.x, p.y);
  await page.waitForTimeout(150);
  let s = await sim();
  check(s.n === 1 && Math.abs(s.xs[0] - 180) < 3, `Antippen wirft einen Planeten an die Stelle (x = ${s.xs[0] && s.xs[0].toFixed(1)})`);

  // Ziehen von links nach rechts und loslassen ⇒ Planet fällt rechts (Maus-Zeiger wie ein Finger)
  await page.waitForTimeout(600);
  const a = await bild(60, 200), b = await bild(290, 200);
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 8 });
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(shots, "2-zielen.png") });
  await page.mouse.up();
  await page.waitForTimeout(150);
  s = await sim();
  check(s.n === 2 && Math.abs(s.xs[1] - 290) < 40, `Ziehen und Loslassen wirft dort, wo der Finger ist (x = ${s.xs[1] && s.xs[1].toFixed(1)})`);

  // Zu schnelles zweites Tippen geht nicht verloren, sondern kommt nach der Wartezeit
  p = await bild(100, 300);
  await page.waitForTimeout(600);
  await page.touchscreen.tap(p.x, p.y); await page.waitForTimeout(80); await page.touchscreen.tap(p.x, p.y);
  await page.waitForTimeout(800);
  check((await sim()).wuerfe === 4, "zwei schnelle Tipper ergeben zwei Würfe");

  // Verschmelzen: zweimal derselbe Planet an dieselbe Stelle
  await page.evaluate(() => { const s = PF.app.sim; s.aktuell = 2; s.naechster = 2; });
  const f0 = (await sim()).fusionen;
  p = await bild(300, 300);
  await page.waitForTimeout(500); await page.touchscreen.tap(p.x, p.y);
  await page.waitForTimeout(600); await page.touchscreen.tap(p.x, p.y);
  await page.waitForTimeout(1500);
  s = await sim();
  check(s.fusionen > f0 && s.punkte > 0, `zwei gleiche verschmelzen (${s.fusionen - f0} Fusion, ${s.punkte} Punkte)`);

  // Etwa 25 weitere Würfe an wechselnde Stellen
  for (let i = 0; i < 25; i++) {
    p = await bild(30 + ((i * 137) % 300), 300);
    await page.touchscreen.tap(p.x, p.y);
    await page.waitForTimeout(560);
  }
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(shots, "3-spiel.png") });
  s = await sim();
  check(s.wuerfe >= 25 && !s.vorbei || s.vorbei, `Spiel läuft (${s.wuerfe} Würfe, ${s.n} Planeten, ${s.punkte} Punkte)`);

  // Schaufenster: alle Planeten einmal im Behälter (nur für das Bild)
  await page.evaluate(() => {
    const s = PF.app.sim; s.koerper = []; const R = PF.STUFEN;
    const plaetze = [[10, 90, 450], [9, 270, 460], [8, 250, 300], [7, 110, 310], [6, 60, 210], [5, 310, 200], [4, 190, 210], [3, 250, 140], [2, 140, 150], [1, 30, 130], [0, 330, 130]];
    for (const [st, x, y] of plaetze) s.neu(st, x, y, 0, 0, -100);
    s.hoechste = 10; s.aktuell = 4;
  });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(shots, "4-alle-planeten.png") });

  // Sonne: zwei Jupiter
  await page.evaluate(() => { const s = PF.app.sim; s.koerper = []; s.neu(10, 90, 440, 0, 0, -100); s.neu(10, 270, 440, 0, 0, -100); });
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(shots, "5-sonne.png") });
  check(await page.evaluate(() => PF.app.sim.sonnen === 1), "zwei Jupiter werden zur Sonne");

  // Spielende: Behälter bis über die Linie füllen
  await page.evaluate(() => { // schnell große, verschiedene Planeten werfen, bis nichts mehr passt
    let i = 0;
    const iv = setInterval(() => {
      const s = PF.app.sim;
      if (s.vorbei || PF.app.modus !== "spiel") return clearInterval(iv);
      s.abklingen = 0; s.aktuell = 5 + (i % 5); s.drop(40 + (i * 97) % 280); i++;
    }, 150);
  });
  await page.waitForSelector("#ende:not(.versteckt)", { timeout: 30000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(shots, "6-ende.png") });
  const endPunkte = Number(await page.textContent("#endPunkte"));
  check(endPunkte > 0, `Endbild zeigt die Punkte (${endPunkte})`);
  check(await page.evaluate(() => JSON.parse(localStorage.getItem("pl_rekord"))) === endPunkte, "Rekord ist gespeichert");

  await page.tap("#nochBtn");
  await page.waitForTimeout(300);
  s = await sim();
  check(s.n === 0 && !s.vorbei && !(await page.isVisible("#ende")), "„Nochmal“ startet ein neues Spiel");

  // Ton-Knopf
  await page.tap("#tonBtn");
  check(await page.evaluate(() => PF.app.ton === false && JSON.parse(localStorage.getItem("pl_ton")) === false), "Ton lässt sich ausschalten und bleibt gespeichert");

  // Neu laden: Rekord steht im Startbild
  await page.reload(); await page.waitForTimeout(800);
  check((await page.textContent("#startRekord")).includes(String(endPunkte)), "nach dem Neuladen steht der Rekord im Startbild");

  // Querformat / Rechner: alles passt auf den Schirm
  const desk = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await desk.goto(URL); await desk.waitForTimeout(1500);
  const lage = await desk.evaluate(() => ({ unten: PF.app.oy + PF.K.H * PF.app.s, links: PF.app.ox, rechts: PF.app.ox + PF.K.B * PF.app.s }));
  check(lage.unten < 720 && lage.links > 0 && lage.rechts < 1280, "am Rechner passt der Behälter ins Fenster");
  await desk.screenshot({ path: path.join(shots, "7-rechner.png") });

  check(errors.length === 0, "keine Fehler in der Konsole" + (errors.length ? ": " + errors.join(" | ") : ""));
  await browser.close();
  console.log(failed ? `\n${failed} Prüfung(en) fehlgeschlagen` : "\nAlles grün");
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
