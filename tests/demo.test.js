// The PC demo (python3 build.py --demo -> dist-demo/index.html, published on GitHub Pages): the same game with its own
// storage, test mode hidden and izdaja=demo in its statistics. How far its road goes is data/world.json → demo.last:
// since 8 Dec 2026 the final region (the whole road, the full game's victory at the end); before, Bled (the demo's own
// ending at Bled's signpost). These checks follow that setting, a whole-road demo or one cut at Bled, so setting `last`
// back to bled brings the Bled checks back. Also checks that the full build (dist/index.html) is no demo.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('PC demo (dist-demo/index.html)');
const WORLD = require('../data/world.json');
const IDS = WORLD.regions.map(r => r.id), LAST = IDS.indexOf(WORLD.demo.last), WHOLE = LAST === IDS.length - 1;
if (!WHOLE && WORLD.demo.last !== 'bled') throw new Error(`tests/demo.test.js knows a whole-road demo and one cut at Bled; add checks for a cut at ${WORLD.demo.last}`);

// the journey's statistics row: sent at once (to the intercepted form) or still waiting in the queue
const statRow = async (page, posts) => posts.map(b => Object.values(Object.fromEntries(new URLSearchParams(b))).join(' | '))
  .concat(await page.evaluate(() => window.__ZG.STATS.map(r => `${r.w} | ${r.meta}`))).find(r => /demo-konec|pot-rešena|pot-končana/.test(r)) || null;
// walk until the party stops (a prompt appears); win a battle quickly (as tests/journey.test.js)
async function walk(page) {
  await page.keyboard.press('ArrowRight');
  for (let i = 0; i < 60; i++) { await sleep(200); if (await page.evaluate(() => !!(window.__ZG.S.run && window.__ZG.S.run.prompt))) return; }
}
async function winBattle(page) {
  await page.evaluate(() => window.__ZG.B.enemies.forEach(e => { e.hp = 1; if (e.bars) e.evDone = e.bars; }));
  for (let i = 0; i < 8; i++) {
    const s = await page.evaluate(() => { const Z = window.__ZG, B = Z.B; if (!B || B.over || Z.S.screen !== 'battle') return 'done';
      const t = B.enemies.findIndex(e => e.hp > 0); if (t < 0) return 'done'; B.target = t;
      const w = [...Z.allWords().keys()].find(w => w.length >= 4); const p = w && Z.findPath(w); if (!p) return 'none'; B.path = p; B.typed = w; return w; });
    if (s === 'done') break;
    await page.keyboard.press('Enter'); await sleep(450);
  }
  await sleep(1900);
}

run(async () => {
  let { browser, page, errors, shot } = await openGame({ demo: true, width: 1280, height: 800 });
  const ev = (f, a) => page.evaluate(f, a);
  // the statistics go to the live Google Form: answered here, never sent
  const posts = [];
  await page.setRequestInterception(true);
  page.on('request', r => { if (r.url().includes('docs.google.com/forms/')) { posts.push(r.postData() || ''); r.respond({ status: 200, body: '' }); } else r.continue(); });

  // ---------------------------------------------------------------- the menu says it is the demo
  const menu = await ev(() => ({ demo: (document.querySelector('.mm-demo') || {}).textContent, ver: (document.querySelector('.mm-version') || {}).textContent }));
  check(menu.demo === `Demo · ${WORLD.demo.span}`, `the menu says Demo · ${WORLD.demo.span}`, menu.demo);
  check(/^demo · /.test(menu.ver || ''), 'the version line starts with demo', menu.ver);
  await shot('demo-menu');

  if (!WHOLE) {
    // ================================================================ a demo cut at Bled (6–8 Dec 2026)
    // ---------------------------------------------------------------- only the packs a demo player sees
    const packs = await ev(() => { const Z = window.__ZG; return { ids: Object.keys(Z.BGX.packs).sort(), bled: Z.bgVariant('bled'), gozd: Z.bgVariant('gozd') }; });
    check(packs.ids.join() === 'bled-ljudska,peca-ljudska,ptuj-ljudska,triglav-ljudska', 'the demo carries the folk packs of Ptuj, Peca, Triglav and Bled only', packs.ids.join());
    check(packs.bled === 'B' && packs.gozd === 'A', 'Bled shows its folk pack; a region after the demo would fall back to A', `${packs.bled} ${packs.gozd}`);

    // ---------------------------------------------------------------- a journey is planned within the demo's regions
    const plan = await ev(() => {
      const Z = window.__ZG, heroes = new Set(), shrines = new Set(), bad = [];
      for (let i = 0; i < 300; i++) {
        heroes.add(Z.planHeroes().join(','));
        const s = Z.planShrines('krpan'), at = Object.keys(s).map(Number), gods = Object.values(s);
        shrines.add(at.join(','));
        if (at.length !== 2 || at.some(i => i < 1 || i > 3) || new Set(gods).size !== gods.length) bad.push(JSON.stringify(s));
      }
      return { heroes: [...heroes], shrines: [...shrines].sort(), bad };
    });
    check(plan.heroes.length === 1 && plan.heroes[0] === '0,1,2', 'three heroes wait on every demo journey: Ptuj, Peca and Triglav', plan.heroes.join(' | '));
    check(!plan.bad.length && plan.shrines.join(' ') === '1,2 1,3 2,3', 'two shrines of different gods, among Peca, Triglav and Bled (Bled keeps its shrine)', plan.shrines.join(' ') + ' ' + plan.bad.slice(0, 2).join(' '));
    const rival = await ev(() => { const Z = window.__ZG, seen = new Set(); for (let i = 0; i < 40; i++) { Z.setPactNext('perun'); Z.S.testMode = false; Z.newRun('krpan'); seen.add(Z.S.run.pact.ri); Z.resetRun(); } return [...seen].sort(); });
    check(rival.join() === '2,3', "a pact's rival comes at Triglav or Bled", rival.join());
    // wells by their real chances (the harness sets every chance to 1, so they are put back for this)
    const wells = await ev(() => { const Z = window.__ZG, C = Z.WORLD.chance.well, bad = [], seen = new Set(); const keep = { ...C }; C.molj = 0.4;
      for (let i = 0; i < 300; i++) { const w = Z.planWells('molj'); w.forEach(x => seen.add(x)); if (!w.some(x => x < 2) || !w.some(x => x >= 2) || w.some(x => x > 3)) bad.push(w.join(',')); }
      Object.assign(C, keep); return { bad, seen: [...seen].sort() }; });
    check(!wells.bad.length && wells.seen.join() === '0,1,2,3', 'wells stand only on the demo road, always one in each half of it (Ptuj–Peca, Triglav–Bled)', wells.bad.slice(0, 3).join(' | '));

    // ---------------------------------------------------------------- the road: the whole road shown, the rest greyed out
    await ev(() => { const Z = window.__ZG; Z.S.mode = 'calm'; Z.S.testMode = false; Z.newRun('krpan'); Z.go('travel'); });
    await sleep(300);
    const dots = await ev(() => [...document.querySelectorAll('.regdots i')].map(i => ({ c: i.className, t: i.title })));
    check(dots.length === 10 && dots.slice(4).every(d => d.c === 'locked' && /\(v polni igri\)$/.test(d.t)) && dots.slice(1, 4).every(d => d.c === ''),
      'ten region dots; the six after Bled greyed out "v polni igri"', dots.map(d => d.c || '·').join(' '));
    const header = await ev(() => document.querySelector('.bhead .t small').textContent);
    check(header === 'pokrajina 1 od 10', 'the header counts the whole road', header);

    // ---------------------------------------------------------------- the demo keeps its own storage
    // (nothing is saved to the profile as a journey begins since 0.51.2, so the party finds an item first)
    await ev(() => window.__ZG.giveItem(Object.keys(window.__ZG.ITEMS)[0]));
    const store = await ev(() => { const keys = Object.keys(localStorage); return { keys, plain: keys.filter(k => k.startsWith('zg-') && !k.startsWith('zg-demo-')), ach: localStorage.getItem('zg-dosezki') === window.localStorage.getItem('zg-dosezki') }; });
    check(store.keys.some(k => k === 'zg-demo-dosezki') && !store.plain.length, 'every key the demo writes is zg-demo-…, none is the full game’s zg-…', store.keys.join(' '));

    // ---------------------------------------------------------------- saves: no checkpoint promised after Bled
    const lines = await ev(() => { const Z = window.__ZG, out = {}; ['malcek', 'ucenjak', 'molj'].forEach(k => { Z.S.know = k; out[k] = Z.saveLine(); }); Z.S.know = 'malcek'; return out; });
    check(/Peca/.test(lines.malcek) && /Triglav/.test(lines.ucenjak) && lines.molj === 'Napredek še ni shranjen.', 'Izhod names only checkpoints on the demo road (Knjižni molj: none before Bled)', JSON.stringify(lines));

    // ---------------------------------------------------------------- test mode is not offered in the public demo
    await ev(() => window.__ZG.go('newrun')); await sleep(200);
    check(!(await ev(() => !!document.querySelector('.devbox'))), 'Nova pot has no Preizkusni način in the demo');

    // ---------------------------------------------------------------- a god prayed to at Bled comes before the demo ends
    await ev(() => { const Z = window.__ZG; Z.S.testMode = false; Z.newRun('krpan'); Z.enterRegion(3); const R = Z.S.run;
      R.stops.forEach(s => { s.passed = true; s.done = true; }); R.prayers = [{ god: 'mokos', ri: 3, result: null }]; R.x = R.endX - 5; R.prompt = null; R.walking = true; Z.go('travel'); });
    await sleep(900);
    check(await ev(() => window.__ZG.S.screen) === 'godcome', 'Mokoš, prayed to at Bled, comes for her challenge before the demo’s signpost');

    // ---------------------------------------------------------------- the end of the demo at Bled's signpost
    await ev(() => { const Z = window.__ZG; Z.S.testMode = false; Z.newRun('krpan'); Z.enterRegion(3); const R = Z.S.run;
      R.stops.forEach(s => { s.passed = true; s.done = true; }); R.prayers = []; R.x = R.endX; R.prompt = null; Z.writeSave(); Z.go('travel'); });
    await sleep(400);
    const sign = await ev(() => ({ text: document.querySelector('.tv-prompt .ptext').textContent, btn: document.querySelector('.tv-prompt .btn.primary').textContent, next: !![...document.querySelectorAll('.tv-prompt .btn')].find(b => /Naslednja pokrajina/.test(b.textContent)) }));
    check(sign.text === 'Kažipot kaže naprej: Trnovski gozd. Tu se demo različica igre konča.' && /^Konec demo različice/.test(sign.btn), 'Bled’s signpost points to Trnovski gozd and ends the demo', `${sign.text} / ${sign.btn}`);
    await ev(() => window.__ZG.travelAct('skip')); await sleep(150);
    check(await ev(() => window.__ZG.S.run.ri) === 3, 'skipping at the demo’s last signpost does not enter Trnovski gozd');
    await ev(() => window.__ZG.setStats(true));
    await page.keyboard.press('Enter'); await sleep(1500);
    const end = await ev(() => { const Z = window.__ZG, e = document.querySelector('.ending');
      return { screen: Z.S.screen, demo: !!(e && e.classList.contains('demoend')), logo: e && e.querySelector('.logo').textContent, tag: e && e.querySelector('.tagline').textContent,
        more: (e && e.querySelector('.demomore') || {}).textContent || '', thanks: e && e.querySelector('.thanks').textContent, over: Z.S.run.over, save: Z.readSaveRaw(),
        link: !!(e && e.querySelector('.demolink')), won: (Z.ACHP.sets || {}).knowsWon || null }; });
    // the journey's row is sent at once (to the intercepted form) or still waits in the queue
    const rows = posts.map(b => Object.values(Object.fromEntries(new URLSearchParams(b))).join(' | ')).concat(await ev(() => window.__ZG.STATS.map(r => `${r.w} | ${r.meta}`)));
    end.stat = rows.find(r => /demo-konec|pot-rešena|pot-končana/.test(r)) || null;
    check(end.screen === 'ending' && end.demo && end.logo === 'To je konec trenutne poti, pot do Ljubljane je še dolga!' && end.tag === 'Prehodil si pot od Ptuja do Bleda.',
      'Enter opens the demo’s ending: To je konec trenutne poti, pot do Ljubljane je še dolga!', `${end.logo} / ${end.tag}`);
    check(!end.link, 'no link to the full game while data/world.json → demo.link is empty');
    const fits = await ev(() => { const l = document.querySelector('.ending .logo'), r = l.getBoundingClientRect(), p = l.parentElement.getBoundingClientRect(); return r.left >= p.left - 1 && r.right <= p.right + 1 && l.scrollWidth <= l.clientWidth + 1; });
    check(fits, 'the heading wraps inside the ending’s column');
    check(/Trnovski gozd/.test(end.more) && /Lintvern/.test(end.more) && end.thanks === 'Hvala, ker si preizkusil demo različico.', 'the ending tells where the full game goes on and thanks for trying the demo', end.more);
    check(end.over && end.save === null, 'the demo journey is over and its save removed');
    check(end.stat && /^demo-konec \|/.test(end.stat) && /izdaja=demo/.test(end.stat), 'the statistics mark the end of a demo, not a won or lost journey', (end.stat || 'no row').slice(0, 120));
    check(!end.won, 'the end of the demo does not count as a won journey (no journeyWon achievements)', JSON.stringify(end.won));
    await shot('demo-ending');
    // a store link, once it is set in the data, is a button on the ending
    const link = await ev(() => { const Z = window.__ZG; Z.WORLD.demo.link = { url: 'https://example.com/za-govor', label: 'Za govor! na Steamu' }; Z.go('ending');
      const a = document.querySelector('.ending .demolink'); const out = a ? { href: a.href, text: a.textContent, tab: a.target } : null; Z.WORLD.demo.link = null; Z.go('ending'); return out; });
    check(link && link.href === 'https://example.com/za-govor' && link.text === 'Za govor! na Steamu' && link.tab === '_blank', 'with demo.link set, the ending shows it as a button that opens in a new tab', JSON.stringify(link));
    await page.keyboard.press('Escape'); await sleep(300);
    check(!(await ev(() => window.__ZG.menuItems().some(i => i.id === 'continue'))), 'Esc goes to the menu, which no longer offers Nadaljuj pot');

    // ---------------------------------------------------------------- O igri says what the demo is
    await ev(() => window.__ZG.go('about')); await sleep(200);
    const about = await ev(() => (document.querySelector('.about .demonote') || {}).textContent || '');
    check(/^Demo različica za računalnik\. Pot vodi od Ptuja čez Peco in Triglav do Bleda\./.test(about), 'O igri explains the demo', about.slice(0, 90));

    // ---------------------------------------------------------------- a save from beyond the demo is dropped
    await ev(() => { const Z = window.__ZG; Z.S.testMode = false; Z.newRun('krpan'); Z.enterRegion(4); Z.writeSave(); });
    await page.reload(); await page.waitForFunction(() => !!window.__ZG); await sleep(300);
    check(await ev(() => window.__ZG.SAVED === null && window.__ZG.readSaveRaw() === null), 'a save that lies after Bled (Trnovski gozd) is not offered in the demo');
    check(!errors.length, 'no console errors in the demo', errors.slice(0, 3).join(' | '));
    await browser.close();
  } else {
    // ================================================================ the whole road (Game Director, 8 Dec 2026)
    // ---------------------------------------------------------------- every region's folk pack
    const packs = await ev(() => { const Z = window.__ZG; return { ids: Object.keys(Z.BGX.packs).sort(), v: Z.WORLD.regions.map(r => Z.bgVariant(r.bg)) }; });
    const folk = WORLD.regions.map(r => r.bg + '-ljudska').sort();
    check(packs.ids.join() === folk.join(), 'the demo carries the folk pack of every region, Ptuj to Ljubljanski grad, and no other', packs.ids.join());
    check(packs.v.every(v => v === 'B'), 'every region shows its folk pack', packs.v.join(''));

    // ---------------------------------------------------------------- a journey is planned on the whole road
    const plan = await ev(() => { const Z = window.__ZG, heroes = new Set(), shrines = new Set(), wells = new Set();
      for (let i = 0; i < 300; i++) { Z.planHeroes().forEach(x => heroes.add(x)); Object.keys(Z.planShrines('krpan')).forEach(x => shrines.add(+x)); Z.planWells('molj').forEach(x => wells.add(x)); }
      const n = (a, b) => a - b; return { heroes: [...heroes].sort(n), shrines: [...shrines].sort(n), wells: [...wells].sort(n) }; });
    check(plan.heroes.some(i => i > 3), 'heroes also wait after Bled', plan.heroes.join());
    check(plan.shrines.some(i => i > 3) && !plan.shrines.includes(IDS.length - 1), 'shrines also stand after Bled, never at the castle', plan.shrines.join());
    check(plan.wells.some(i => i > 3), 'wells also stand after Bled', plan.wells.join());
    const rival = await ev(() => { const Z = window.__ZG, seen = new Set(); for (let i = 0; i < 60; i++) { Z.setPactNext('perun'); Z.S.testMode = false; Z.newRun('krpan'); seen.add(Z.S.run.pact.ri); Z.resetRun(); } return [...seen].sort((a, b) => a - b); });
    check(rival.some(i => i > 3), "a pact's rival can also wait after Bled", rival.join());

    // ---------------------------------------------------------------- the road: ten regions, none greyed out
    await ev(() => { const Z = window.__ZG; Z.S.mode = 'calm'; Z.S.testMode = false; Z.newRun('krpan'); Z.go('travel'); });
    await sleep(300);
    const dots = await ev(() => [...document.querySelectorAll('.regdots i')].map(i => ({ c: i.className, t: i.title })));
    check(dots.length === 10 && dots.every(d => d.c !== 'locked' && !/v polni igri/.test(d.t)), 'ten region dots, none greyed out "v polni igri"', dots.map(d => d.c || '·').join(' '));
    const header = await ev(() => document.querySelector('.bhead .t small').textContent);
    check(header === 'pokrajina 1 od 10', 'the header counts the whole road', header);

    // ---------------------------------------------------------------- the demo keeps its own storage
    // (nothing is saved to the profile as a journey begins since 0.51.2, so the party finds an item first)
    await ev(() => window.__ZG.giveItem(Object.keys(window.__ZG.ITEMS)[0]));
    const store = await ev(() => { const keys = Object.keys(localStorage); return { keys, plain: keys.filter(k => k.startsWith('zg-') && !k.startsWith('zg-demo-')) }; });
    check(store.keys.some(k => k === 'zg-demo-dosezki') && !store.plain.length, 'every key the demo writes is zg-demo-…, none is the full game’s zg-…', store.keys.join(' '));

    // ---------------------------------------------------------------- saves: the checkpoints of the whole road
    const lines = await ev(() => { const Z = window.__ZG, out = {}; ['malcek', 'ucenjak', 'molj'].forEach(k => { Z.S.know = k; out[k] = Z.saveLine(); }); Z.S.know = 'malcek'; return out; });
    check(/Peca/.test(lines.malcek) && /Triglav/.test(lines.ucenjak) && /Trnovski gozd/.test(lines.molj), 'Izhod names the first checkpoint of each Znanje (Knjižni molj: Trnovski gozd)', JSON.stringify(lines));
    await ev(() => { const Z = window.__ZG; Z.S.testMode = false; Z.newRun('krpan'); Z.enterRegion(4); Z.writeSave(); });
    await page.reload(); await page.waitForFunction(() => !!window.__ZG); await sleep(300);
    const kept = await ev(() => { const Z = window.__ZG; return { region: Z.SAVED && Z.SAVED.region, raw: !!Z.readSaveRaw(), cont: Z.menuItems().some(i => i.id === 'continue') }; });
    check(kept.region === 'gozd' && kept.raw && kept.cont, 'a save from after Bled (Trnovski gozd) is kept and offered as Nadaljuj pot', JSON.stringify(kept));

    // ---------------------------------------------------------------- test mode is not offered in the public demo
    await ev(() => window.__ZG.go('newrun')); await sleep(200);
    check(!(await ev(() => !!document.querySelector('.devbox'))), 'Nova pot has no Preizkusni način in the demo');

    // ---------------------------------------------------------------- Bled's signpost leads on to Trnovski gozd
    await ev(() => { const Z = window.__ZG; Z.S.testMode = false; Z.newRun('krpan'); Z.enterRegion(3); const R = Z.S.run; R.pact = null;
      R.stops.forEach(s => { s.passed = true; s.done = true; }); R.prayers = []; R.x = R.endX; R.prompt = null; Z.go('travel'); });
    await sleep(400);
    const sign = await ev(() => ({ text: document.querySelector('.tv-prompt .ptext').textContent, btn: document.querySelector('.tv-prompt .btn.primary').textContent }));
    check(/^Kažipot kaže naprej: Trnovski gozd\. /.test(sign.text) && /^Naprej: Trnovski gozd/.test(sign.btn) && !/demo/.test(sign.text + sign.btn), 'Bled’s signpost points on to Trnovski gozd, with no end of the demo', `${sign.text} / ${sign.btn}`);
    await ev(() => document.querySelector('.tv-prompt .btn.primary').click()); await sleep(300);
    check(await ev(() => window.__ZG.S.run.ri === 4 && window.__ZG.S.screen === 'travel'), 'Naprej enters Trnovski gozd');

    // ---------------------------------------------------------------- the Lintvern beaten: the full game's victory
    await ev(() => { const Z = window.__ZG; Z.setStats(true); Z.S.testMode = true; Z.S.mode = 'real'; Z.newRun('krpan'); Z.go('travel');
      for (let i = 0; i < 80 && Z.S.run.ri < Z.WORLD.regions.length - 1; i++) Z.travelAct('skip');
      for (let i = 0; i < 10 && (Z.S.run.stops.find(s => !s.passed) || {}).kind !== 'boss'; i++) Z.travelAct('skip'); });
    await sleep(200); await walk(page);
    const boss = await ev(() => { const R = window.__ZG.S.run; return { ri: R.ri, prompt: R.prompt && R.prompt.text }; });
    check(boss.ri === IDS.length - 1 && /Lintvern/.test(boss.prompt || ''), 'the demo’s road reaches the Lintvern at Ljubljanski grad', JSON.stringify(boss));
    await ev(() => { window.__ZG.S.testMode = false; });   // a player's journey from here: achievements and statistics count
    await page.keyboard.press('Enter'); await sleep(800);
    await winBattle(page);
    for (let i = 0; i < 6 && await ev(() => window.__ZG.S.screen) !== 'ending'; i++) { await page.keyboard.press('Enter'); await sleep(500); }
    const end = await ev(() => { const Z = window.__ZG, e = document.querySelector('.ending');
      return { screen: Z.S.screen, demo: !!(e && e.classList.contains('demoend')), logo: e && e.querySelector('.logo').textContent, more: !!(e && e.querySelector('.demomore')),
        thanks: e && e.querySelector('.thanks').textContent, over: Z.S.run.over, save: Z.readSaveRaw(), won: (Z.ACHP.sets || {}).knowsWon || null }; });
    end.stat = await statRow(page, posts);
    check(end.screen === 'ending' && !end.demo && !end.more && end.logo === 'Ljubljana je rešena!' && end.thanks === 'Hvala, ker si prehodil pot do konca.',
      'beating the Lintvern opens the full game’s ending: Ljubljana je rešena!', `${end.screen} ${end.logo} / ${end.thanks}`);
    check(end.over && end.save === null, 'the journey is over and its save removed');
    check(end.stat && /^pot-rešena \|/.test(end.stat) && /izdaja=demo/.test(end.stat), 'the statistics mark a won journey, from the demo (izdaja=demo)', (end.stat || 'no row').slice(0, 120));
    check(Array.isArray(end.won) && end.won.length > 0, 'the won journey counts for the achievements (knowsWon)', JSON.stringify(end.won));
    await shot('demo-ending');

    // ---------------------------------------------------------------- O igri says what the demo is
    await ev(() => window.__ZG.go('about')); await sleep(200);
    const about = await ev(() => (document.querySelector('.about .demonote') || {}).textContent || '');
    check(about === `Demo različica za računalnik. ${WORLD.demo.about}` && /Ljubljanskega gradu/.test(about), 'O igri explains the demo', about.slice(0, 90));
    check(!errors.length, 'no console errors in the demo', errors.slice(0, 3).join(' | '));
    await browser.close();
  }

  // ---------------------------------------------------------------- ?razvoj brings the developer switches back
  ({ browser, page, errors } = await openGame({ demo: true, query: '?razvoj' }));
  await page.evaluate(() => window.__ZG.go('newrun')); await sleep(200);
  check(await page.evaluate(() => !!document.querySelector('.devbox')), '?razvoj shows Preizkusni način in the demo');
  await page.evaluate(() => { const Z = window.__ZG; Z.S.testMode = true; Z.newRun('krpan'); Z.enterRegion(3); Z.go('travel'); }); await sleep(200);
  const nextAtBled = await page.evaluate(() => [...document.querySelectorAll('.tv-prompt .btn, .btn')].some(b => /Naslednja pokrajina/.test(b.textContent)));
  check(nextAtBled === WHOLE, WHOLE ? 'test mode offers Naslednja pokrajina at Bled (the road goes on)' : 'test mode offers no Naslednja pokrajina at Bled');
  await browser.close();

  // ---------------------------------------------------------------- on a phone the demo keeps the phone layout
  ({ browser, page, errors, shot } = await openGame({ demo: true, phone: true }));
  const ph = await page.evaluate(() => ({ mobile: document.body.classList.contains('mobile'), demo: !!document.querySelector('.mm-demo'), over: document.documentElement.scrollWidth - innerWidth }));
  check(ph.mobile && ph.demo && ph.over <= 0, 'a phone gets the phone layout, the demo line and no sideways scrolling', JSON.stringify(ph));
  await page.evaluate(last => { const Z = window.__ZG; Z.S.testMode = false; Z.newRun('krpan'); Z.enterRegion(last); const R = Z.S.run; R.stops.forEach(s => { s.passed = s.done = true; }); R.prayers = []; Z.go('ending'); }, LAST);
  await sleep(1200); await shot('demo-ending-phone');
  check(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'the demo’s ending fits a 390 px phone');
  check(!errors.length, 'no console errors on the phone', errors.slice(0, 3).join(' | '));
  await browser.close();

  // ---------------------------------------------------------------- the full build is not a demo
  ({ browser, page, errors } = await openGame());
  const full = await page.evaluate(() => { const Z = window.__ZG, far = new Set(); for (let i = 0; i < 200; i++) Object.keys(Z.planShrines('krpan')).forEach(k => { if (+k > 3) far.add(+k); });
    return { demoLine: !!document.querySelector('.mm-demo'), ver: document.querySelector('.mm-version').textContent, far: far.size, packs: Object.keys(Z.BGX.packs).length, keys: Object.keys(localStorage).filter(k => k.startsWith('zg-demo-')) }; });
  check(!full.demoLine && !/demo/.test(full.ver), 'the full game shows no demo line or demo in its version', full.ver);
  check(full.far > 0 && full.packs > 4 && !full.keys.length, 'the full game plans shrines on the whole road, keeps every pack and its own storage keys', JSON.stringify(full));
  return { browser };
});
