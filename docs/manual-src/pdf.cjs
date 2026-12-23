// manual.html を A4 1枚の PDF にして docs/manual.pdf に書き出す
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('./playwright.cjs');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.join(__dirname, 'manual.html')).href);
  await page.waitForTimeout(800);
  const { sh, ch } = await page.evaluate(() => ({ sh: document.body.scrollHeight, ch: document.body.clientHeight }));
  if (sh > ch) console.warn(`注意: 1枚に収まっていません (${sh}px > ${ch}px)。文章を短くしてください`);
  const out = path.join(__dirname, '..', 'manual.pdf');
  await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log('書き出しました: ' + out);
})();
