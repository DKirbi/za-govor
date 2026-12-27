// The painted wordmark as a picture, for the loading screen: node tools/title_wordmark.js -> art/exports/title/wordmark.webp
// It is the start screen's own lettering (.ts-logo and .ts-excl in src/title.css, the heart in src/title.js), drawn by
// Chrome at 2.5x on a transparent ground in Gelasio. Run it again when that lettering changes. The loading screen stands in
// the page's first bytes, before the font, so it needs a picture. Needs puppeteer-core and Chrome, as the tests do.
const fs = require('fs'), path = require('path'), puppeteer = require('puppeteer-core');
const { chromePath } = require('../tests/harness');
const root = path.resolve(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const font = fs.readFileSync(path.join(root, 'art/exports/title/gelasio-bold.woff2')).toString('base64');
  const css = read('src/title.css').replace('/*__TITLE_FONT__*/', 'data:font/woff2;base64,' + font);
  const heart = /heart\.innerHTML = '([^']+)'/.exec(read('src/title.js'))[1];
  const b = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--no-sandbox'] });
  try {
    const p = await b.newPage(); await p.setViewport({ width: 700, height: 240, deviceScaleFactor: 2.5 });
    await p.setContent(`<style>${css} body { margin: 0; background: none; } #w { display: inline-block; padding: 2px 4px 8px; font-family: 'ZG Gelasio'; font-weight: 700; } #w .ts-logo { font-size: 72px; text-shadow: 0 2px #a85e39, 0 4px #643a2a; }</style>
      <div id="w"><div class="ts-logo">Za govor<span class="ts-excl"><svg viewBox="0 0 20 18" class="ts-heart">${heart}</svg></span></div></div>`);
    await p.evaluate(() => document.fonts.load("700 72px 'ZG Gelasio'"));
    if (!await p.evaluate(() => document.fonts.check("700 72px 'ZG Gelasio'"))) throw new Error('Gelasio did not load');
    const out = path.join(root, 'art/exports/title/wordmark.webp'), el = await p.$('#w'), box = await el.boundingBox();
    await el.screenshot({ path: out, type: 'webp', quality: 82, omitBackground: true });
    console.log(`art/exports/title/wordmark.webp: ${box.width.toFixed(1)} x ${box.height.toFixed(1)} CSS px, ${fs.statSync(out).size >> 10} KB`);
  } finally { await b.close(); }
})();
