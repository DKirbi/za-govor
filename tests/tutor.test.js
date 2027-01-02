// Kako se igra as short animations (src/tutor.js, Game Director, 30 Dec 2026): one scene for each way to play, a finger on
// a phone, a cursor and the keyboard on a computer, one short line under it, nothing to scroll.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('Kako se igra: animated scenes');
const KINDS = ['mesh', 'kolo', 'kolo-lock', 'finisher', 'naboj', 'chest', 'darts', 'trap'];

run(async () => {
  for (const phone of [false, true]) {
    const name = phone ? 'phone' : 'computer';
    const { page, errors, shot } = await openGame(phone ? { phone: true, intros: true } : { width: 1280, height: 900, intros: true });
    const battle = () => page.evaluate(() => { const Z = window.__ZG; Z.S.tutOn = false; Z.newRun('krpan'); Z.go('travel'); Z.stopBattle(Z.S.run.stops.find(s => s.enemies)); });
    await battle();
    const open = kind => page.evaluate(kind => { const Z = window.__ZG; if (Z.G.tut) Z.closeTut(); Z.showTut(kind, true);
      const T = document.querySelector('.overlay.tut'), sc = T.querySelector('.tut-scroll');
      return { tabs: [...T.querySelectorAll('.show-dot')].map(b => b.getAttribute('aria-label').split(',')[0]), words: T.querySelectorAll('.show button').length - T.querySelectorAll('.show-dot, .show-arrow, .show-pause').length + [...T.querySelectorAll('.show-dot, .show-arrow')].filter(b => b.textContent.trim()).length, line: T.querySelector('.show-line').textContent, said: [...T.querySelectorAll('.show-said li')].map(x => x.textContent), over: sc.scrollHeight - sc.clientHeight, rules: !!T.querySelector('.tut-rules') }; }, kind);
    const all = {}; for (const k of KINDS) all[k] = await open(k);
    check(KINDS.every(k => all[k].said.length && all[k].said.every(t => t.length > 10 && t.length <= 95) && all[k].line === all[k].said[0] && !all[k].rules),
      `${name}: every puzzle is shown with one short line for each scene, and no list of rules`, JSON.stringify(Object.fromEntries(KINDS.map(k => [k, Math.max(...all[k].said.map(t => t.length))]))));
    check(KINDS.every(k => all[k].over <= 1), `${name}: nothing to scroll`, JSON.stringify(KINDS.map(k => all[k].over)));
    const want = phone ? 'Pritiskaj,Vleci,Zagovor' : 'Klikaj,Vleci,Zagovor,Tipkaj';
    check(all.mesh.tabs.join() === want && all.kolo.tabs.includes('Tipkaj') === !phone, `${name}: ${phone ? 'dragging and pressing' : 'dragging, clicking and the keyboard'} each have a scene`, all.mesh.tabs.join());

    check(KINDS.every(k => all[k].words === 0), `${name}: under the film there are only dots and two arrows, no named buttons`);

    // the first scene: the golden frame, the pointer spells JUNAKI, the opponent loses health; then the film moves on by itself, to the dragging and to the zagovor
    await open('mesh');
    const seen = await page.evaluate(async () => { const T = document.querySelector('.overlay.tut'), out = { words: [], frame: [], hp: 100, ptr: null, grid: 0, order: [] }, t0 = performance.now();
      while (performance.now() - t0 < 36000) { await new Promise(r => setTimeout(r, 40));
        const cur = T.querySelector('.show-dot[aria-current="true"]').getAttribute('aria-label').split(',')[0]; if (out.order[out.order.length - 1] !== cur) { if (out.order.length === 3) break; out.order.push(cur); }
        const k = out.order.length - 1, w = T.querySelector('.word.valid'), hp = T.querySelector('.sh-foe .hpbar i'), p = T.querySelector('.ptr:not([hidden])'); if (w && !out.words.includes(w.textContent)) out.words.push(w.textContent);
        if (T.querySelector('.show-stage .gf')) out.frame[k] = 1; if (hp) out.hp = Math.min(out.hp, parseFloat(hp.style.width)); if (p) out.ptr = p.className; out.grid = Math.max(out.grid, T.querySelectorAll('.show-stage .cell.ok').length); }
      return out; });
    check(seen.words.join() === 'junaki,voda,zvezda,lev,vesel' && seen.hp < 30 && seen.ptr.includes(phone ? 'finger' : 'mouse') && seen.order.join() === want.split(',').slice(0, 3).join(),
      `${name}: by itself, JUNAKI is pressed, VODA and ZVEZDA are dragged, and the zagovor's crossword is solved`, JSON.stringify(seen));
    check(seen.frame[0] === 1 && !seen.frame[1] && !seen.frame[2] && seen.grid === 7, `${name}: only the first example has the golden frame, and the whole crossword fills`, JSON.stringify(seen.frame) + ' ' + seen.grid);
    await shot(`tutor-${name}`);
    // an arrow or a dot scrolls the film: the new scene comes in as the old one leaves, and the film goes on from there
    await open('mesh'); await sleep(300);
    const at2 = () => page.evaluate(() => [...document.querySelectorAll('.show-dot')].findIndex(b => b.getAttribute('aria-current') === 'true'));
    const slide = sel => page.evaluate(async sel => { document.querySelector(sel).click(); await new Promise(r => setTimeout(r, 160)); const x = s => { const e = document.querySelector(s); return e && Math.round(e.getBoundingClientRect().left - document.querySelector('.show-box').getBoundingClientRect().left); };
      const out = { in: x('.show-stage.in'), out: x('.show-stage.out'), drawn: document.querySelectorAll('.show-stage > .sc').length }; await new Promise(r => setTimeout(r, 500)); out.left = document.querySelectorAll('.show-stage').length; out.rest = x('.show-stage'); return out; }, sel);
    const fwd = await slide('.show-arrow:last-child'), i1 = await at2(), back = await slide('.show-arrow:first-child'), i2 = await at2(), round = await slide('.show-arrow:first-child'), i3 = await at2(), n = all.mesh.tabs.length;
    check(fwd.in > 0 && fwd.out < 0 && back.in < 0 && back.out > 0 && [fwd, back, round].every(s => s.drawn === 2 && s.left === 1 && Math.abs(s.rest) <= 1), `${name}: the arrows scroll the animation itself, to the left and to the right`, JSON.stringify([fwd, back]));
    check(i1 === 1 && i2 === 0 && i3 === n - 1, `${name}: before the first scene comes the last`, [i1, i2, i3].join());
    await page.evaluate(() => document.querySelectorAll('.show-dot')[1].click()); await sleep(200); const on1 = await at2();
    await page.waitForFunction(() => document.querySelectorAll('.show-dot')[2].getAttribute('aria-current') === 'true', { timeout: 25000 }).catch(() => {});
    check(on1 === 1 && await at2() === 2, `${name}: after a dot the film goes on by itself`, `${on1} ${await at2()}`);
    await open('mesh'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await sleep(600);
    check(await at2() === 2 && await page.evaluate(() => document.querySelectorAll('.show-stage').length) === 1, `${name}: → twice, quickly, shows the third scene`);
    // the pause button stops the pointer and the play
    await page.evaluate(() => document.querySelector('.show-pause').click()); await sleep(600);
    const at = () => page.evaluate(() => document.querySelector('.show-stage').innerHTML);
    const h1 = await at(); await sleep(900); const h2 = await at();
    check(h1 === h2, `${name}: the pause button holds the scene`);
    await page.keyboard.press('Enter'); await sleep(100);
    check(await page.evaluate(() => !document.querySelector('.overlay.tut') && !window.__ZG.G.tut), `${name}: Začni closes it at any moment`);

    // the words shown are real words, and the letters they are drawn over lie next to each other
    const words = await page.evaluate(() => ['voda', 'junaki', 'zvezda', 'vesel', 'lev', 'muha', 'kruh', 'oblak', 'bok', 'kras', 'ura'].filter(w => !window.__ZG.WORDS.has(w)));
    check(!words.length, `${name}: every word shown is in the game's word list`, words.join());
    const path = await page.evaluate(() => { const M = window.__ZG.SHOW_MESH, near = p => p.every((i, k) => !k || (Math.abs(i % 5 - p[k - 1] % 5) <= 1 && Math.abs(Math.floor(i / 5) - Math.floor(p[k - 1] / 5)) <= 1)), L = [...M.rows.join('')], a = M.one.map(i => L[i]).join(''); M.one.forEach((i, k) => { L[i] = M.fall[k]; }); return { a, b: M.two.map(i => L[i]).join(''), h: M.hint.path.map(i => M.hint.rows.join('')[i]).join(''), near: near(M.one) && near(M.two) && near(M.hint.path) }; });
    check(path.a === 'voda' && path.b === 'zvezda' && path.h === 'junaki' && path.near, `${name}: the shown paths spell their words over neighbouring letters`, JSON.stringify(path));

    // from Premor the full rules are one press away; Kako igrati plays only the slide in view
    await page.evaluate(() => { window.__ZG.setPause(true); [...document.querySelectorAll('.overlay.pause .btn')].find(x => /Kako se igra/.test(x.textContent)).click(); }); await sleep(200);
    check(await page.evaluate(() => { const d = document.querySelector('.overlay.tut .tut-rules'); return !!d && !d.open && d.querySelectorAll('li').length >= 4; }), `${name}: opened from Premor, the full rules wait behind Podrobna pravila`);
    await page.evaluate(() => { window.__ZG.closeTut(); window.__ZG.setPause(false); window.__ZG.go('howto'); }); await sleep(900);
    const how = await page.evaluate(() => [...document.querySelectorAll('.car-slide .show-stage')].map(s => s.childElementCount > 0));
    check(how.length === 7 && how.join() === 'true,false,false,false,false,false,false', `${name}: Kako igrati plays only the slide in view`, how.join());
    check(!errors.length, `${name}: no page or console errors`, errors.join(' | '));
  }
  // reduced motion: one still picture that tells it, the letters numbered
  const { page, errors } = await openGame({ width: 1280, height: 900, intros: true });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.evaluate(() => { const Z = window.__ZG; Z.S.tutOn = false; Z.newRun('krpan'); Z.go('travel'); Z.stopBattle(Z.S.run.stops.find(s => s.enemies)); Z.showTut('mesh', true); }); await sleep(500);
  const still = () => page.evaluate(() => ({ html: document.querySelector('.show-stage').innerHTML, n: [...document.querySelectorAll('.show-stage .tile.sel')].map(t => t.dataset.n).sort().join(''), pause: !!document.querySelector('.show-pause') }));
  const a = await still(); await sleep(1200); const b = await still();
  check(a.html === b.html && a.n === '123456' && !a.pause, 'with reduced motion the scene stands still at its telling moment, its letters numbered', a.n);
  for (const k of KINDS) for (let i = 0; i < 6; i++) await page.evaluate((k, i) => { const Z = window.__ZG; if (Z.G.tut) Z.closeTut(); Z.showTut(k, true); const t = document.querySelectorAll('.show-dot')[i]; if (t) t.click(); }, k, i);
  await sleep(300);
  check(!errors.length, 'reduced motion: every scene opens without errors', errors.join(' | '));
});
