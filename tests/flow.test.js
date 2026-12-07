// Flow on the road and hero screens (playtest round 3): the way on is always on screen, a stop says
// which puzzle waits, the signpost walks on by itself, an ambush is announced, Kako igrati ends in the menu.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('Flow (hero screens, stops, signpost, ambush, Kako igrati)');

run(async () => {
  const ctx = await openGame({ phone: true });
  const { page, errors, shot } = ctx;

  // a hero met on the road: the way on is a full-width button that is on screen without scrolling
  await page.evaluate(() => { const Z = window.__ZG; Z.S.testMode = true; Z.newRun('krpan');
    Z.go('hero', { kind: 'meet', ids: ['klepec'], sel: 0, actions: A => [{ label: 'Peter Klepec gre s teboj', primary: true, fn: () => {} }, { label: 'Pojdi naprej brez novega junaka', fn: () => {} }] }); });
  await sleep(300);
  const foot = await page.evaluate(() => { const b = document.querySelector('.hm-foot .btn.primary'), r = b.getBoundingClientRect(), w = document.querySelector('.hm').getBoundingClientRect();
    return { bottom: Math.round(r.bottom), vh: innerHeight, wide: Math.round(r.width) >= Math.round(w.width) - 2 }; });
  check(foot.bottom <= foot.vh && foot.wide, 'on a phone the hero screen\'s main button is full width and on screen without scrolling', JSON.stringify(foot));
  // even on a short phone
  await page.setViewport({ width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await sleep(300);
  const short = await page.evaluate(() => { const r = document.querySelector('.hm-foot .btn.primary').getBoundingClientRect(); return { bottom: Math.round(r.bottom), vh: innerHeight }; });
  check(short.bottom <= short.vh, 'on a short phone (360×640) the main button still stays on screen', JSON.stringify(short));
  await shot('flow-01-hero-short');
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await sleep(200);

  // a stop says which puzzle waits there
  await page.evaluate(() => { const Z = window.__ZG; Z.go('travel'); Z.travelAct('go'); });
  for (let i = 0; i < 40; i++) { if (await page.evaluate(() => !!window.__ZG.S.run.prompt)) break; await sleep(150); }
  const tag = await page.evaluate(() => (document.querySelector('.tv-prompt .ptag') || {}).textContent || '');
  check(tag === 'Uganka: mreža črk', 'a battle stop says the puzzle: mreža črk', tag);

  // the signpost: after "Naprej: <region>" the party walks on by itself
  const walk = await page.evaluate(() => { const Z = window.__ZG, R = Z.S.run;
    for (let i = 0; i < 20 && R.stops.some(s => !s.passed); i++) Z.travelAct('skip');
    R.x = R.endX; R.prompt = null; Z.go('travel');
    const a = R.prompt && R.prompt.actions.find(x => x.primary); const label = a && a.label; if (a) a.fn();
    return { label, ri: Z.S.run.ri, walking: Z.S.run.walking }; });
  check(/^Naprej: /.test(walk.label || '') && walk.ri === 1 && walk.walking, 'after the signpost the party walks on by itself (no second Naprej)', JSON.stringify(walk));

  // an ambush is announced before its crossword opens
  await page.evaluate(() => { const Z = window.__ZG; Z.S.tutOn = false; Z.go('battle', { ...Z.NODES[4], battle: { ...Z.NODES[4].battle, ambush: 'zaseda' } }); });
  await sleep(300);
  const amb = await page.evaluate(() => ({ fb: (document.querySelector('.wordbar .fb') || {}).textContent || '', cw: !!window.__ZG.B.cw }));
  await sleep(1700);
  const amb2 = await page.evaluate(() => !!window.__ZG.B.cw);
  check(/^Zaseda!/.test(amb.fb) && !amb.cw && amb2, 'an ambush says Zaseda! first; the crossword opens a moment later', JSON.stringify({ ...amb, later: amb2 }));
  await page.evaluate(() => { window.__ZG.B.over = true; window.__ZG.go('title'); });

  // Kako igrati: the last slide leads back to the menu
  await page.evaluate(() => window.__ZG.go('howto')); await sleep(300);
  await page.evaluate(() => { for (let i = 0; i < 6; i++) window.__ZG.car.step(1); }); await sleep(700);
  const last = await page.evaluate(() => { const b = [...document.querySelectorAll('.car-btn')].pop(); return { text: b.textContent, on: !b.disabled, primary: b.classList.contains('primary') }; });
  check(/Na glavni meni/.test(last.text) && last.on && last.primary, 'on the last slide of Kako igrati the button on the right leads to the menu', JSON.stringify(last));
  await page.evaluate(() => [...document.querySelectorAll('.car-btn')].pop().click()); await sleep(300);
  check(await page.evaluate(() => window.__ZG.S.screen === 'title'), 'and it goes to the menu');

  // ---- belts (Game Director, 6 Dec 2026): the heading and the buttons stay, only the middle scrolls
  const belt = () => page.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), mid = document.querySelector('.hm-mid');
    return { page: document.documentElement.scrollHeight - innerHeight, mid: mid.scrollHeight - mid.clientHeight, top: Math.round(r('.hm-top').top), foot: Math.round(r('.hm-foot').bottom), vh: innerHeight,
      btn: Math.round(r('.hm-foot .btn.primary').bottom), cls: document.querySelector('.hm').className }; });
  await page.setViewport({ width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await sleep(200);
  await page.evaluate(() => { const Z = window.__ZG; localStorage.removeItem('zg-zaveza'); Z.S.revealOff = true; Z.newRun('krpan'); Z.joinHero('dazbog'); Z.joinHero('kurent');
    document.querySelectorAll('.ach-stack').forEach(e => e.remove());
    Z.go('hero', { kind: 'after', ids: Z.HEROES.map(x => x.id), sel: 1, next: () => {}, nextLabel: 'Na pot ' }); });
  await sleep(300);
  await page.evaluate(() => [...document.querySelectorAll('.hm-actions .btn')].find(b => b.textContent === 'Karte veščin').click()); await sleep(300);
  const b1 = await belt();
  await page.evaluate(() => { document.querySelector('.hm-mid').scrollTop = 400; }); await sleep(300);
  const b2 = await belt();
  const tabs = await page.evaluate(() => { const t = [...document.querySelectorAll('.hm-top .hm-tabs .btn')].map(b => Math.round(b.getBoundingClientRect().top)); return { n: t.length, rows: new Set(t).size }; });
  check(b1.page === 0 && b1.mid > 0 && b2.top === b1.top && b2.foot === b1.foot && b1.foot <= b1.vh && /under-top/.test(b2.cls) && tabs.n === 3 && tabs.rows === 1,
    'belts (360×640): the hero screen never scrolls as a page; the heading and Na pot stay in place while the middle scrolls, and the party\'s three tabs are one row', JSON.stringify({ b1, b2, tabs }));
  // the safe areas (Capacitor's --safe-area-inset-*) pad the belts, so nothing sits under the status or navigation bar
  await page.evaluate(() => { const d = document.documentElement.style; d.setProperty('--safe-area-inset-top', '28px'); d.setProperty('--safe-area-inset-bottom', '48px'); }); await sleep(100);
  const ins = await page.evaluate(() => { const t = document.querySelector('.hm-top .kind').getBoundingClientRect(), f = document.querySelector('.hm-foot .btn.primary').getBoundingClientRect();
    return { kindTop: Math.round(t.top), btnGap: Math.round(innerHeight - f.bottom) }; });
  check(ins.kindTop >= 28 && ins.btnGap >= 48, 'the top belt clears the status bar and the buttons clear the navigation bar', JSON.stringify(ins));
  await page.evaluate(() => { const d = document.documentElement.style; d.removeProperty('--safe-area-inset-top'); d.removeProperty('--safe-area-inset-bottom'); });
  // the hero's line hovers over the lower part of the picture
  const over = await page.evaluate(() => { const s = document.querySelector('.stage .say.over').getBoundingClientRect(), p = document.querySelector('.stage .spirit').getBoundingClientRect();
    return { inside: s.top > p.top + p.height / 2 && s.bottom <= p.bottom + 1 }; });
  check(over.inside, 'the hero\'s line hovers over the lower half of the picture', JSON.stringify(over));
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await sleep(200);

  // the god's word after a prayer: the line over the god, the choice under the picture, the notes as toasts, no scrolling
  await page.evaluate(() => { const Z = window.__ZG; Z.newRun('krpan'); Z.joinHero('kurent'); document.querySelectorAll('.ach-stack').forEach(e => e.remove());
    Z.go('godword', { god: 'dazbog', won: true, prayer: true, fresh: true, raised: [], recruit: () => {}, next: () => {}, nextLabel: 'Naprej ' }); });
  await sleep(200);
  const gw = await page.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), mid = document.querySelector('.hm-mid');
    return { mid: mid.scrollHeight - mid.clientHeight, choiceUnderPic: Math.round(r('.godchoice').top - r('.stage').bottom), sayOnPic: r('.stage .say.over').bottom <= r('.stage .godspirit').bottom + 1,
      notes: [...document.querySelectorAll('.belt-toasts .bt')].map(n => n.textContent), inMid: !!document.querySelector('.hm-mid .note'),
      btns: [...document.querySelectorAll('.hm-foot .btn')].map(b => b.textContent.replace('Enter', '').trim()) }; });
  check(gw.mid <= 0 && gw.choiceUnderPic >= 0 && gw.choiceUnderPic <= 20 && gw.sayOnPic && gw.notes.length === 3 && !gw.inMid && gw.btns.join() === 'Obdrži dar,Povabi ga v družino',
    'the god\'s word fits a 390×844 phone: the god\'s line on the picture, Dar ali zaveza right under it, three toasts, the two buttons at the bottom', JSON.stringify(gw));
  const tst = () => page.evaluate(() => ({ on: [...document.querySelectorAll('.belt-toasts .bt')].findIndex(b => b.classList.contains('on')), done: document.querySelector('.belt-toasts').classList.contains('done') }));
  await sleep(400); const t0 = await tst();
  await sleep(3000); const t1 = await tst();
  await page.evaluate(() => document.querySelector('.belt-toasts').click()); await sleep(100); const t2 = await tst();
  await page.evaluate(() => document.querySelector('.belt-toasts').click()); await sleep(100); const t3 = await tst();
  check(t0.on === 0 && t1.on === 1 && t2.on === 2 && t3.done && t3.on === -1, 'the toasts come one at a time, three seconds each; a tap moves on, and after the last they are gone', JSON.stringify({ t0, t1, t2, t3 }));
  await shot('flow-02-godword-belts');

  check(!errors.length, 'no page or console errors', errors.join(' | '));
});
