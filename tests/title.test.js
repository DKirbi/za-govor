// The painted "Za govor!" title scene on the start screen: pictures and font, full width, the menu below it, motion
// that survives a re-render, ripples on the lake, wide windows, reduced motion, desktop and phone.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('Title scene ("Za govor!")');

const measure = page => page.evaluate(() => {
  const st = document.querySelector('.title-stage'); if (!st) return null;
  const box = q => { const r = st.querySelector(q).getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; };
  const r = st.getBoundingClientRect(), a = app.getBoundingClientRect(), its = [...document.querySelectorAll('.mm-item')].map(b => b.getBoundingClientRect());
  return { left: r.left, width: r.width, height: r.height, top: r.top + scrollY, bar: !!document.querySelector('.topbar'), sides: st.classList.contains('sides'),
    paint: box('.ts-painting'), logo: box('.ts-logo'), ribbon: box('.ts-ribbon'), fire: box('.ts-fire'), menuTop: its[0].top, menuBottom: its[its.length - 1].bottom,
    clientW: document.documentElement.clientWidth, scrollW: document.documentElement.scrollWidth, appLeft: a.left, appW: a.width, vh: innerHeight,
    h1: (st.querySelector('h1') || {}).textContent, tag: st.querySelector('.ts-ribbon').textContent };
});
// a fingerprint of the canvas over the lake
const lake = page => page.evaluate(() => { const c = document.querySelector('.ts-motion'), d = c.getContext('2d').getImageData(0, Math.round(c.height * .64), c.width, Math.round(c.height * .1)).data;
  let n = 0, sum = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3]) n++; sum = (sum * 31 + d[i] + d[i + 1] * 3) % 1e9; } return { n, sum }; });
// how far each looping element is into its loop, in seconds
const phases = page => page.evaluate(() => [...document.querySelectorAll('.ts-star, .ts-ember, .ts-ribbon')].map(e => { const a = e.getAnimations()[0], t = a.effect.getComputedTiming(); return { p: t.progress * t.duration / 1000, d: t.duration / 1000 }; }));
const clickAt = (page, x, y) => page.evaluate((x, y) => { const p = document.querySelector('.ts-painting').getBoundingClientRect();
  return [p.left + p.width * x, p.top + p.height * y]; }, x, y).then(([X, Y]) => page.mouse.click(X, Y));
const ripples = page => page.evaluate(() => +document.querySelector('.ts-motion').dataset.ripples);

run(async () => {
  // desktop
  let ctx = await openGame({ width: 1280, height: 800 });
  let { page, errors, shot } = ctx;
  let m = await measure(page);
  check(m && m.h1 === 'Za govor!', 'the start screen has the "Za govor!" heading', m && m.h1);
  check(m.tag === 'Besedna igra slovenskih pripovedk', 'the ribbon reads Besedna igra slovenskih pripovedk', m.tag);
  check(await page.evaluate(() => document.title.startsWith('Za govor!')), 'the browser tab says Za govor!');
  const art = await page.evaluate(async () => { const f = document.querySelector('.ts-flame img'), im = new Image(); im.src = getComputedStyle(document.querySelector('.ts-painting')).backgroundImage.slice(5, -2); await im.decode();
    const font = await document.fonts.load("700 40px 'ZG Gelasio'", 'Za govor čšž'); return { fire: f.complete && f.naturalWidth, land: im.naturalWidth, font: font.length }; });
  check(art.fire > 0 && art.land === 2170 && art.font === 1, 'the painting, the flame and the fallback font load', JSON.stringify(art));
  check(m.left === 0 && m.width === m.clientW && m.scrollW <= m.clientW, 'the scene spans the window without a sideways scrollbar', JSON.stringify([m.left, m.width, m.clientW, m.scrollW]));
  check(Math.abs(m.top) < 1 && !m.bar, 'there is no top bar: the scene starts at the very top of the page', `${m.top}`);
  check(m.paint.left <= 0 && m.paint.right >= m.width, 'the painting covers the width');
  check(m.height <= m.vh * .56 + 1 && m.menuTop > m.fire.bottom && m.menuBottom <= m.vh, 'the menu starts under the fire and fits the window', JSON.stringify([m.height, m.fire.bottom, m.menuTop, m.menuBottom, m.vh]));
  const logo = () => page.evaluate(() => JSON.stringify(document.querySelector('.ts-logo').getBoundingClientRect()));
  const l1 = await logo(), w1 = await lake(page); await sleep(900); const l2 = await logo(), w2 = await lake(page);
  check(l1 === l2, 'the wordmark stands still');
  check(w1.n > 1000 && w1.sum !== w2.sum, 'the lake moves', JSON.stringify([w1, w2]));
  // ripples: on the lake, not on the bank
  await clickAt(page, .5, .9); await sleep(120);
  check(await ripples(page) === 0, 'a click on the grass makes no ripple');
  await clickAt(page, .35, .69); await sleep(120);
  check(await ripples(page) === 1, 'a click on the lake makes a ripple');
  await sleep(2100);
  check(await ripples(page) === 0, 'the ripple fades');
  // a re-render keeps the loop where it was, and the old drawing loop ends
  const p1 = await phases(page), t1 = await page.evaluate(() => performance.now());
  await page.evaluate(() => { for (let i = 0; i < 5; i++) window.__ZG.go('title'); }); await sleep(60);
  const p2 = await phases(page), dt = (await page.evaluate(() => performance.now()) - t1) / 1000;
  const off = p1.map((a, i) => { const x = Math.abs(((p2[i].p - a.p - dt) % a.d + a.d) % a.d); return Math.min(x, a.d - x); });
  check(p1.length === p2.length && Math.max(...off) < .25, 'rebuilding the start screen does not restart the animation', Math.max(...off).toFixed(3) + ' s');
  const draws = await page.evaluate(async () => { const P = CanvasRenderingContext2D.prototype, o = P.clearRect; let n = 0; P.clearRect = function (...a) { n++; return o.apply(this, a); };
    await new Promise(r => setTimeout(r, 1000)); const title = n; window.__ZG.go('settings'); await new Promise(r => setTimeout(r, 100)); n = 0; await new Promise(r => setTimeout(r, 500)); P.clearRect = o; window.__ZG.go('title'); return { title, away: n }; });
  check(draws.title > 0 && draws.title <= 34 && draws.away === 0, 'one drawing loop at about 30 frames a second, none on another page', JSON.stringify(draws));
  await sleep(200); await shot('title-01-desktop');
  await page.setViewport({ width: 1920, height: 1080 }); await sleep(250); m = await measure(page);
  check(m.width === 1920 && !m.sides && m.paint.width >= 1920, 'a 1920 px window is filled by the painting', JSON.stringify(m.paint));
  await page.setViewport({ width: 2560, height: 1080 }); await sleep(250); m = await measure(page);
  check(m.sides && m.paint.width / m.paint.height <= 3.61 && Math.abs(m.paint.left + m.paint.right - 2560) < 2, 'a very wide window keeps the shape of the painting, centred', JSON.stringify(m.paint));
  check(errors.length === 0, 'no page or console errors on desktop', errors.join(' | '));
  await ctx.browser.close();

  // reduced motion: a still picture
  ctx = await openGame({ width: 1100, height: 800 });
  ({ page, errors } = ctx);
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await sleep(150);
  const still = await page.evaluate(() => ({ moving: [...document.querySelectorAll('.title-stage *')].filter(e => getComputedStyle(e).animationName !== 'none').length,
    lights: getComputedStyle(document.querySelector('.ts-ember')).display, canvas: getComputedStyle(document.querySelector('.ts-motion')).display, flame: document.querySelector('.ts-flame img').getBoundingClientRect().height > 0 }));
  check(!still.moving && still.lights === 'none' && still.canvas === 'none' && still.flame, 'with reduced motion nothing moves', JSON.stringify(still));
  await ctx.browser.close();

  // phone
  ctx = await openGame({ phone: true });
  ({ page, errors, shot } = ctx);
  check(await page.evaluate(() => window.__ZG.S.mobile), 'a phone gets the phone layout by itself');
  m = await measure(page);
  check(Math.abs(m.top) < 1 && Math.abs(m.left - m.appLeft) < 1 && Math.abs(m.width - m.appW) < 1, 'on a phone the scene fills the column from the very top', JSON.stringify([m.top, m.left, m.width, m.appW]));
  const top0 = m.logo.top;
  // the Android app draws under the status bar: the sky continues there and the wordmark moves below it
  await page.evaluate(() => { document.documentElement.style.setProperty('--safe-area-inset-top', '32px'); window.__ZG.go('title'); }); await sleep(300);
  const u = await measure(page);
  check(Math.abs(u.paint.top) < 1 && u.logo.top >= top0 + 24, 'under a 32 px status bar the sky starts at 0 and the wordmark sits below the bar', JSON.stringify([u.paint.top, top0, u.logo.top]));
  await page.evaluate(() => { document.documentElement.style.removeProperty('--safe-area-inset-top'); window.__ZG.go('title'); }); await sleep(300);
  m = await measure(page);
  check(m.ribbon.left >= m.left + 4 && m.ribbon.right <= m.left + m.width - 4 && m.logo.bottom < m.fire.top, 'on a phone the wordmark and ribbon fit the screen, above the fire', JSON.stringify([m.ribbon, m.fire.top]));
  check(m.scrollW <= m.clientW, 'no sideways scrolling on a phone', `${m.scrollW} vs ${m.clientW}`);
  const [tx, ty] = await page.evaluate(() => { const p = document.querySelector('.ts-painting').getBoundingClientRect(); return [p.left + p.width * .4, p.top + p.height * .69]; });
  await page.touchscreen.tap(tx, ty); await sleep(150);
  check(await ripples(page) === 1, 'a tap on the lake makes a ripple');
  await shot('title-02-phone');
  check(errors.length === 0, 'no page or console errors on a phone', errors.join(' | '));
  return ctx;
});
