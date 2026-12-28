// The loading screen (#zgload, src/loader.css): served slowly from a local server, the page shows the party walking on
// the dusk road while the rest downloads, and the game takes it away once its first screen is drawn. From a fast source
// (a file, the browser's cache) it never shows; an error while the game starts takes it away; on a phone it fits.
const fs = require('fs');
const http = require('http');
const path = require('path');
const puppeteer = require('puppeteer-core');
const { runner, sleep, chromePath } = require('./harness');
const { check, run } = runner('Loading screen (#zgload)');

const FILE = path.resolve(__dirname, '../dist-demo/index.html');
const OUT = path.resolve(__dirname, '../test-output');
// serve the page at `rate` bytes a second, in small chunks, as a slow connection does; `patch` changes the page first
function serve(rate, patch = s => s) {
  const body = Buffer.from(patch(fs.readFileSync(FILE, 'utf8')), 'utf8');
  const srv = http.createServer((req, res) => {
    if (req.url !== '/') { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    let i = 0; const step = Math.max(1, Math.round(rate / 20));
    const t = setInterval(() => { if (res.destroyed) return clearInterval(t); res.write(body.subarray(i, i += step)); if (i >= body.length) { clearInterval(t); res.end(); } }, 50);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r({ srv, url: `http://127.0.0.1:${srv.address().port}/` })));
}
// the loading screen's state as the page sees it
const look = page => page.evaluate(() => {
  const el = document.getElementById('zgload'); if (!el) return { there: false, game: !!window.__ZG };
  const r = el.getBoundingClientRect(), road = el.querySelector('.zgl-road'), sign = el.querySelector('.zgl-pass'), view = el.querySelector('.zgl-view').getBoundingClientRect();
  return { there: true, game: !!window.__ZG, op: +getComputedStyle(el).opacity, cover: r.width >= innerWidth - 1 && r.height >= innerHeight - 1,
    road: getComputedStyle(road).transform, sign: getComputedStyle(sign).transform, heroes: [...el.querySelectorAll('.zgl-h i')].map(i => getComputedStyle(i).backgroundImage.slice(0, 22)),
    logo: getComputedStyle(el.querySelector('.zgl-logo')).backgroundImage.slice(0, 22), cap: el.querySelector('.zgl-cap').textContent,
    view: { w: Math.round(view.width), l: Math.round(view.left), r: Math.round(view.right) }, vw: innerWidth };
});

run(async () => {
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--no-sandbox'] });
  fs.mkdirSync(OUT, { recursive: true });
  try {
    // ---------------------------------------------------------------- a slow connection: about 2 MB a second
    let { srv, url } = await serve(2e6);
    let page = await browser.newPage(); await page.setViewport({ width: 1280, height: 800 });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    page.goto(url).catch(() => {});
    await sleep(1500);
    const a = await look(page);
    check(a.there && !a.game && a.op > .95 && a.cover, 'while the page downloads, the loading screen covers it (the game has not started)', JSON.stringify({ op: a.op, game: a.game }));
    check(a.heroes.length === 3 && a.heroes.every(b => b.startsWith('url("data:image/png')) && a.logo.startsWith('url("data:image/png'), 'three heroes and the wordmark are drawn from the inlined art', a.heroes.join(' '));
    check(a.cap === 'Junaki se odpravljajo na pot …', 'the line under the road', a.cap);
    await page.screenshot({ path: path.join(OUT, 'loader-desktop.png') });
    await sleep(700);
    const b = await look(page);
    check(b.there && b.road !== a.road && b.sign !== a.sign, 'the road and the kažipot move while the page downloads', `${a.road} → ${b.road}`);
    await page.waitForFunction(() => !!window.__ZG, { timeout: 60000 });
    await sleep(600);
    const c = await look(page);
    check(!c.there && await page.evaluate(() => window.__ZG.S.screen === 'title' && !!document.querySelector('.title-stage')), 'once the game has drawn its menu, the loading screen is gone');
    check(!errors.length, 'no page errors', errors.join(' | '));
    await page.close();

    // ---------------------------------------------------------------- from a fast source it never shows
    page = await browser.newPage(); await page.setViewport({ width: 1280, height: 800 });
    await page.evaluateOnNewDocument(() => { window.__zglMax = 0; const f = () => { const el = document.getElementById('zgload'); if (el) window.__zglMax = Math.max(window.__zglMax, +getComputedStyle(el).opacity); if (!window.__ZG || el) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await page.goto('file://' + FILE); await page.waitForFunction(() => !!window.__ZG); await sleep(300);
    const fast = await page.evaluate(() => ({ max: window.__zglMax, there: !!document.getElementById('zgload') }));
    check(!fast.there && fast.max < .05, 'a page that loads at once never flashes the loading screen', JSON.stringify(fast));
    await page.close();

    // ---------------------------------------------------------------- a phone: the middle of the road, nothing wider than the screen
    page = await browser.newPage();
    await page.emulate({ viewport: { width: 360, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, userAgent: 'Mozilla/5.0 (Linux; Android 14) Mobile' });
    page.goto(url).catch(() => {});
    await sleep(1500);
    const ph = await look(page);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(ph.there && ph.op > .95 && ph.view.l >= 0 && ph.view.r <= ph.vw && over <= 0, 'on a 360 px phone the road fits the screen, with no sideways scrolling', JSON.stringify(ph.view));
    await page.screenshot({ path: path.join(OUT, 'loader-phone.png') });
    await page.close(); srv.close();

    // ---------------------------------------------------------------- an error while the game starts: the screen goes
    ({ srv, url } = await serve(4e6, s => s.replace(/^go\('title'\);\r?$/m, "throw new Error('a test: the game fails to start');")));
    page = await browser.newPage(); await page.setViewport({ width: 1280, height: 800 });
    let injected = false;
    page.on('pageerror', e => { if (e.message.includes('a test: the game fails to start')) injected = true; });
    await page.goto(url, { timeout: 60000 });
    check(injected && !(await look(page)).there, 'an error while the game starts takes the loading screen away (the page is not left covered)');
    await page.close(); srv.close();
  } finally { await browser.close(); }
  return {};
});
