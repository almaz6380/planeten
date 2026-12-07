// Malt die Symbole für den Startbildschirm mit derselben Zeichenfunktion wie das Spiel.
// Aufruf (im Ordner planeten/): node werkzeug/baue-icons.js   (braucht Playwright)
"use strict";
const path = require("path"), fs = require("fs");
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("file://" + path.join(__dirname, "..", "index.html"));
  await page.waitForFunction(() => window.PF);
  for (const px of [180, 192, 512]) {
    const url = await page.evaluate(n => PF.malIcon(n), px);
    fs.writeFileSync(path.join(__dirname, "..", "icons", `icon-${px}.png`), Buffer.from(url.split(",")[1], "base64"));
    console.log(`icons/icon-${px}.png`);
  }
  await browser.close();
})();
