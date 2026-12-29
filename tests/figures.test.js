// Figures in a fight (Game Director, 28 Dec 2026): bigger, scattered on both sides, health with its number at the feet, the
// diamond, the dots and the arrow over the head; and Nastavitve → Boj, where the player leaves the choice of opponent to chance.
const { openGame, sleep, runner } = require('./harness');
const { run } = runner('Figures in a fight and who a word hits');

const fight = (page, enemies, party = ['krpan', 'kresnik', 'mokos'], mode = 'calm') => page.evaluate((enemies, party, mode) => {
  const Z = window.__ZG, reg = Z.WORLD.regions[4]; Z.S.mode = mode; Z.newRun('krpan'); Z.setParty(party); Z.S.testMode = true;
  Z.go('battle', { id: reg.id, bg: reg.bg, title: reg.name, sub: '', battle: { enemies, scale: null, tips: [] } });
  Z.B.enemies.forEach(e => { e.hp = e.maxHp = 90; e.charge = mode === 'calm' ? e.calmStep : 0; }); Z.B.target = 0; Z.setLayout(Z.S.mobile); Z.B.paused = mode === 'real';
  document.querySelectorAll('.ach-stack').forEach(e => e.remove());
}, enemies, party, mode).then(() => sleep(300));

run(async check => {
  for (const [at, opt] of [['computer', { width: 1280, height: 900 }], ['low window', { width: 1280, height: 680 }], ['phone', { phone: true }], ['small phone', { phone: true, small: true }]]) {
    const { page, browser, errors, shot } = await openGame(opt);
    if (opt.small) { await page.setViewport({ width: 360, height: 640, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await sleep(200); }
    for (const [foes, party] of [[['skrat', 'volkodlak', 'vila'], undefined], [['mora', 'skrat'], ['krpan', 'kresnik']], [['skrat'], ['krpan']], [['vila', 'povodni'], undefined]]) {
      await fight(page, foes, party);
      const r = await page.evaluate(() => {
        const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; }, sc = R(document.querySelector('.battle > .scene')), z = e => +getComputedStyle(e).zIndex;
        const W = s => [...document.querySelectorAll(s)].map(w => { const f = R(w.querySelector('.actor')), b = R(w.querySelector('.hpbar')), n = w.querySelector('.hpnum'), rg = document.createRange(); rg.selectNodeContents(n); const t = rg.getBoundingClientRect(), top = w.querySelector('.owndia, .pips');
          return { f, b, off: Math.abs((t.top + t.bottom) / 2 - (b.t + b.b) / 2), side: Math.abs((t.left + t.right) / 2 - (b.l + b.r) / 2), pad: Math.min(b.r - t.right, t.left - b.l), tall: b.h - t.height * .8, over: top ? R(top).b <= f.t + f.h * .22 && R(top).t >= sc.t - 1 : false,
            zf: z(w.querySelector('.actor')), zb: z(w.querySelector('.hpbar')), foot: w.getBoundingClientRect().bottom }; });
        const zoom = document.querySelector('.battle > .scene').getBoundingClientRect().width / document.querySelector('.battle > .scene').offsetWidth, boss = document.querySelector('.foe.boss');
        const H = W('.party > .herowrap'), F = W('.enemies > .foewrap'), all = [...H, ...F], arrow = [...document.querySelectorAll('.tg')];
        return { size: Math.min(...all.map(x => x.f.h)) / zoom, boss: !boss || R(boss).h >= Math.max(...H.map(x => x.f.h)), in: all.every(x => x.f.t >= sc.t && x.b.b <= sc.b && x.b.l >= sc.l && x.b.r <= sc.r), number: all.every(x => x.off < 1.6 && x.side < 1 && x.pad >= 2 && x.tall >= 4), over: all.every(x => x.over),
          narrow: all.every(x => x.b.w < x.f.w * (x.f.w > H[0].f.w ? 1 : .85)), apart: Math.max(...H.map(x => x.b.r)) <= Math.min(...F.map(x => x.b.l)) + 1, depth: [H, F].every(s => s.every(a => s.every(c => a.zf <= c.zf || a.zf >= c.zb))),
          stagger: [H, F].map(s => s.length < 2 || new Set(s.map(x => Math.round(x.foot))).size === s.length), arrow: arrow.length, arrowIn: arrow.every(a => R(a).t >= sc.t - 1), first: document.querySelector('.foewrap').contains(arrow[0]), frame: getComputedStyle(document.querySelector('.foe.target')).outlineStyle,
          level: /R\d/.test(document.querySelector('.party').textContent), words: /izbran/.test(document.querySelector('.enemies').textContent) };
      });
      const n = `${at}, ${r.stagger && foes.length} against ${(party || [1, 2, 3]).length}`;
      check(r.size >= (at.includes('phone') ? 66 : 112) && r.boss && r.in, `${n}: figures are bigger and stay in the scene with their bars`, `${Math.round(r.size)} px`);
      check(r.number && r.narrow, `${n}: the health number stands in the middle of its bar, with room around it`, JSON.stringify(r.number && r.narrow ? '' : r));
      check(r.over && !r.level, `${n}: diamonds and dots are over the heads, no level under a hero`);
      check(r.stagger.every(Boolean) && r.apart && r.depth, `${n}: both sides stand scattered, apart, and nobody's bar covers a figure in front`, JSON.stringify([r.stagger, r.apart, r.depth]));
      check(r.arrow === 1 && r.first && r.arrowIn && r.frame === 'none' && !r.words, `${n}: an arrow over the chosen opponent, no frame and no word`);
      await shot(`figures-${at.replace(' ', '-')}-${foes.length}-${foes[1] || foes[0]}`);
    }

    // Mirni način: every word fills a dot; Realni čas has no dots
    await fight(page, ['mora', 'volkodlak']);
    const dots = await page.evaluate(() => { const B = window.__ZG.B, on = () => [...document.querySelectorAll('.pips')].map(p => p.querySelectorAll('.on').length).join(); const a = on(); B.enemies.forEach(e => { e.charge += e.calmStep; }); window.__ZG.setLayout(window.__ZG.S.mobile); return [a, on(), document.querySelector('.pips').getAttribute('aria-label')]; });
    check(dots.join('|') === '1,1|2,2|Do napada: 2', `${at}: the dots count the words until an attack`, dots.join(' | '));
    await fight(page, ['mora', 'volkodlak'], undefined, 'real');
    check(await page.evaluate(() => !document.querySelector('.pips') && document.querySelectorAll('.tg').length === 1), `${at}: no dots in Realni čas, the arrow stays`);
    check(!errors.length, `${at}: no page errors`, errors.join(' | '));
    await browser.close();
  }

  // Nastavitve → Boj
  const { page, browser, errors, shot } = await openGame({ width: 1280, height: 900 });
  const tap = i => page.evaluate(i => { document.querySelectorAll('.enemies .foe')[i].click(); return window.__ZG.B.target; }, i);
  await fight(page, ['mora', 'volkodlak', 'vila']);
  check(await tap(2) === 2 && await page.evaluate(() => document.querySelectorAll('.foewrap')[2].querySelector('.tg') !== null), 'by default a tap chooses the opponent and the arrow moves over it');
  await page.keyboard.press('ArrowRight'); check(await page.evaluate(() => window.__ZG.B.target) === 0, 'and so do ← and →');
  await page.evaluate(() => { window.__ZG.go('settings'); });
  const set = await page.evaluate(() => { const r = [...document.querySelectorAll('.set-tarca')]; const was = r.map(x => x.checked).join(); r[1].click(); return { was, now: r.map(x => x.checked).join(), stored: localStorage.getItem('zg-tarca'), text: r.map(x => x.closest('label').querySelector('span').firstChild.textContent).join('|') }; });
  check(set.was === 'true,false' && set.now === 'false,true' && set.stored === 'nakljucno' && set.text === 'Nasprotnika izbereš ti (privzeto)|Naključni nasprotnik', 'Nastavitve → Boj: the player chooses, or chance does; the choice is kept', JSON.stringify(set));
  await shot('figures-settings');
  await fight(page, ['mora', 'volkodlak', 'vila']);
  const t0 = await page.evaluate(() => window.__ZG.B.target);
  check(await tap(1) === t0 && await tap(2) === t0 && await page.evaluate(() => !document.querySelector('.tg') && !/izberi nasprotnika/.test(document.querySelector('.side').textContent)), 'with chance there is no arrow, a tap chooses nobody and the keys are not offered');
  const seen = await page.evaluate(async () => { const Z = window.__ZG, seen = new Set(); const nap = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 0; i < 24 && seen.size < 3; i++) { const B = Z.B; B.enemies.forEach(e => { e.hp = e.maxHp = 900; e.charge = 0; }); Z.S.heroes.forEach(h => { h.hp = h.maxHp; h.down = false; });
      const w = [...Z.allWords().keys()].find(x => x.length >= 4 && x.length <= 6); B.path = Z.findPath(w); B.typed = w; document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); seen.add(B.target); await nap(260); }
    return [...seen].sort().join(); });
  check(seen === '0,1,2', 'every word picks an opponent anew, so all of them get hit', seen);
  await page.evaluate(() => { const Z = window.__ZG; Z.B.enemies[0].hp = 0; Z.B.enemies[2].hp = 0; Z.B.target = 0; const w = [...Z.allWords().keys()].find(x => x.length >= 4); Z.B.path = Z.findPath(w); Z.B.typed = w; document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
  check(await page.evaluate(() => window.__ZG.B.target) === 1, 'chance never picks a beaten opponent');
  await page.reload(); await page.waitForFunction(() => !!window.__ZG);
  check(await page.evaluate(() => window.__ZG.AIM) === 'nakljucno', 'the choice survives a reload');
  await page.evaluate(() => window.__ZG.setAim('izbira'));
  check(!errors.length, 'no page errors', errors.join(' | '));
  await browser.close();
});
