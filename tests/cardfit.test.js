// The hero's card always fits (Game Director, 27 Dec 2026): the whole card and the button that turns it are on screen
// without scrolling when a hero is met, after a battle, on the road and at Veščine; the card takes the height that is left.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('The hero\'s card fits the screen');
const PC = [[1366, 700], [1440, 800], [1440, 900], [1000, 860], [1920, 1080]], PHONE = [[375, 635], [390, 664], [411, 752], [390, 844], [412, 915]];
const open = (page, k) => page.evaluate(k => { const Z = window.__ZG; Z.newRun('krpan'); document.querySelectorAll('.ach-stack').forEach(e => e.remove());
  if (k === 'after') { Z.joinHero('dazbog'); Z.joinHero('kurent'); Z.giveItem('krpanova-sol'); Z.go('hero', { kind: 'after', ids: Z.HEROES.map(x => x.id), sel: 0, next: () => {} }); }
  else if (k === 'train') Z.go('train', { back: () => {} });
  else Z.go('hero', { kind: k, ids: ['kurent'], sel: 0, next: () => {}, ...(k === 'meet' ? { info: () => 'Če Kurent gre s teboj, ga odkleneš: na naslednji poti lahko začneš tudi z njim. V družini je še prostor (1 od 3).',
    actions: () => [{ label: 'Sprejmi v družino ', fn: () => {}, primary: true }, { label: 'Pojdi naprej brez njega', fn: () => {} }] } : {}) }); }, k);
const fit = page => page.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), m = document.querySelector('.hm-mid'), b = r('.hm-mid'), c = r('.dk-slot.cur'), t = r('.dk-flip');
  return { w: Math.round(c.width), h: Math.round(c.height), in: c.top >= b.top - 1 && c.bottom <= b.bottom + 1 && t.bottom <= b.bottom + 1 && c.left >= 0 && c.right <= innerWidth, scroll: m.scrollHeight - m.clientHeight, ratio: Math.abs(c.height / c.width - 1.5) < .02 }; });
run(async () => {
  for (const [phone, sizes] of [[false, PC], [true, PHONE]]) {
    const { page, errors } = await openGame({ phone });
    for (const [width, height] of sizes) {
      await page.setViewport(phone ? { width, height, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { width, height }); await sleep(200);
      const out = {}; for (const k of ['meet', 'after', 'look', 'train']) { await open(page, k); await sleep(200); out[k] = await fit(page); }
      check(Object.values(out).every(o => o.in && o.scroll <= 1 && o.h >= 410 && o.ratio), `${phone ? 'phone ' : ''}${width}×${height}: the whole card, met, after a battle, on the road and at Veščine`, Object.entries(out).map(([k, o]) => `${k} ${o.w}×${o.h}${o.scroll > 1 ? ' scrolls ' + o.scroll : ''}`).join(', '));
    }
    // the smallest card still holds its words, on every hero
    await page.setViewport(phone ? { width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { width: 1280, height: 600 }); await sleep(200);
    const bad = await page.evaluate(() => { const Z = window.__ZG, bad = [], wide = e => e.scrollWidth > e.clientWidth + 1; Z.CHARS.forEach(c => { Z.newRun(c.id); Z.S.heroes[0].sk = [2, 2, 2];
      Z.go('hero', { kind: 'after', ids: [c.id], sel: 0, next: () => {} }); const f = document.querySelector('.dk-hero'), s = f.querySelector('.dk-skills');
      if ([...f.querySelectorAll('.dk-row, .dk-name, .dk-stats > div, .dk-title')].some(wide) || s.offsetTop + s.offsetHeight > f.clientHeight) bad.push(c.id + ' front');
      if ([...document.querySelectorAll('.dk-text')].some(t => t.scrollHeight > t.clientHeight)) bad.push(c.id + ' back'); }); return bad; });
    check(!bad.length, `${phone ? 'phone 360×640' : '1280×600'}: on the smallest card every hero's words fit, front and back`, bad.join());
    check(!errors.length, 'no page errors', errors.join(' | '));
  }
});
