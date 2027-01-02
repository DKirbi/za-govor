// The golden start (src/goldstart.js, Game Director, 30-31 Dec 2026): gold round the first letters of a strong word, open
// towards the next letter. Malček has it in the first region; later, and on the other two, it comes only from Praprotno seme and Zlata nit.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('Zlati okvir: the golden start');

run(async () => {
  const { page, errors, shot } = await openGame({ width: 1280, height: 900 });
  const battle = (know, items = [], party = ['krpan', 'kresnik', 'matjaz'], ri = 0) => page.evaluate((know, items, party, ri) => { const Z = window.__ZG; Z.S.tutOn = false; Z.S.know = know; Z.S.mode = 'real'; Z.newRun('krpan'); Z.setParty(party); if (items.length > 2 || items.includes('zlata-nit')) Z.S.run.pack = 1; items.forEach(id => Z.giveItem(id)); if (ri) Z.enterRegion(ri); Z.go('travel'); Z.stopBattle(Z.S.run.stops.find(s => s.enemies));
    const F = Z.framesAlive(); return { n: F.map(f => f.n), w: F.map(f => f.w), drawn: document.querySelectorAll('.meshwrap .gf').length, seme: Z.S.run.seme || [], bag: Z.S.run.bag['praprotno-seme'] || 0 }; }, know, items, party, ri);

  let r = await battle('malcek');
  check(r.n.join() === '3' && r.drawn === 1, 'Malček: one frame round three letters when a battle begins', JSON.stringify(r)); await shot('goldstart-malcek');
  r = await battle('ucenjak'); check(!r.n.length && !r.drawn, 'Učenjak: none without an item');
  for (const ri of [1, 4, 8]) { r = await battle('malcek', [], undefined, ri); const idle = await page.evaluate(() => { window.__ZG.framesTick(60); return window.__ZG.framesAlive().length; });
    check(!r.n.length && !r.drawn && !idle, `Malček, region ${ri + 1}: no frame, not even after a minute without a word`, JSON.stringify([r, idle])); }
  r = await battle('malcek', ['praprotno-seme'], undefined, 2); check(r.n.join() === '3' && r.seme.join() === '2', 'Malček after the first region: a seed brings one frame, three letters', JSON.stringify(r));
  r = await battle('malcek', ['zlata-nit'], undefined, 2); check(r.n.join() === '3,3' && r.drawn === 2, 'Malček after the first region: Zlata nit brings two', JSON.stringify(r));
  r = await battle('ucenjak', ['zlata-nit']); check(r.n.join() === '2,2' && r.drawn === 2 && !r.seme.length, 'Učenjak with Zlata nit: two frames at once, round two letters each', JSON.stringify(r));
  r = await battle('molj', ['praprotno-seme']); check(r.n.join() === '2' && r.seme.join() === '2' && r.bag === 0, 'Knjižni molj with Praprotno seme: one frame, two more battles to come', JSON.stringify(r));
  r = await battle('ucenjak', ['praprotno-seme', 'praprotno-seme', 'praprotno-seme']); check(r.n.join() === '2,2' && r.drawn === 2 && r.seme.join() === '2,2' && r.bag === 1, 'two seeds show two frames at once, a third waits in the bag', JSON.stringify(r)); await shot('goldstart-two');
  r = await battle('ucenjak', ['zlata-nit', 'praprotno-seme', 'praprotno-seme']); check(r.n.length === 2 && r.bag === 2 && !r.seme.length, 'with Zlata nit the seeds stay in the bag: two frames are the most', JSON.stringify(r));

  // three battles, then it is spent; a battle lost and tried again gives the seed back
  const life = await page.evaluate(() => { const Z = window.__ZG, out = []; Z.S.know = 'molj'; Z.newRun('krpan'); Z.giveItem('praprotno-seme'); Z.go('travel'); const stop = Z.S.run.stops.find(s => s.enemies);
    for (let i = 0; i < 4; i++) { Z.stopBattle(stop); out.push(Z.framesAlive().length); Z.B.over = true; } return out; });
  check(life.join() === '1,1,1,0', 'one seed lasts three battles', life.join());

  // what the frame points at, over many meshes
  const pool = await page.evaluate(() => { const Z = window.__ZG, o = { n: 0, two: 0, three: 0, real: 0, open: 0, len: 0, never: 0 }; Z.S.know = 'malcek'; Z.newRun('krpan'); Z.setParty(['krpan', 'kresnik', 'matjaz']); Z.go('travel'); Z.stopBattle(Z.S.run.stops.find(s => s.enemies));
    for (let i = 0; i < 150; i++) { Z.shuffleGrid(false); const F = Z.pickFrame(3); if (!F) continue; o.n++; const h = new Set(F.p.slice(0, 3).map(k => Z.B.grid[k].owner).filter(k => k >= 0)).size; if (h >= 2) o.two++; if (h >= 3) o.three++;
      if (Z.WORDS.has(F.w) && F.p.map(k => Z.B.grid[k].ch).join('') === F.w) o.real++; if (F.w.length >= 5 && F.w.length <= 7) o.len++; if (Z.FRAME_NEVER.has(Z.LEMMA.get(F.w) || F.w)) o.never++; } return o; });
  check(pool.n === 150 && pool.real === 150 && pool.len >= 147 && pool.never === 0, 'every mesh has a frame, on a real word of five to seven letters that may be pointed at', JSON.stringify(pool));
  check(pool.two >= 140, 'its first letters belong to at least two of three heroes, nearly always', JSON.stringify(pool));

  // it ends with its word or its letters, goes with a shuffle, and on Malček comes back after 12 s without a word
  await battle('malcek');
  const end = await page.evaluate(() => { const Z = window.__ZG, B = Z.B, o = {}; B.enemies.forEach(e => { e.hp = e.maxHp = 9999; e.charge = -999; });
    const F = Z.framesAlive()[0]; Z.resolveWord(F.w, F.p.slice()); o.played = Z.framesAlive().length; o.help = B.wordTimes[0].help;
    Z.framesTick(11.9); o.before = Z.framesAlive().length; Z.framesTick(0.2); o.back = Z.framesAlive().length; o.other = Z.framesAlive()[0].w !== F.w; Z.shuffleGrid(true); o.shuffled = Z.framesAlive().length; return o; });
  await sleep(1600);   // the word's blows land before the next battle takes its party
  check(end.played === 0 && end.help.startsWith('n') && end.shuffled === 0, 'the frame ends with its word and with a shuffle; the word is marked n in the statistics', JSON.stringify(end));
  check(end.before === 0 && end.back === 1 && end.other, 'Malček: it comes back after 12 s without a word, on another word', JSON.stringify(end));
  await battle('ucenjak', ['zlata-nit']);
  check(await page.evaluate(() => { const Z = window.__ZG; Z.shuffleGrid(true); Z.framesTick(60); return Z.framesAlive().length === 0; }), 'Učenjak: once a battle, it does not come back');

  // the drawing: always open towards the next letter, a dot where the word begins, clicks go through to the letters
  const draw = await page.evaluate(() => { const Z = window.__ZG, shape = (p, next) => { const g = Z.goldFrame(p, 6, 5, next); return { rails: !!g.querySelector('.gf-rail'), cut: g.querySelectorAll('mask .gfm:not(.on)').length, dot: g.querySelectorAll('circle').length > 0 && !!g.querySelector('.gf-go circle'), necks: g.querySelectorAll('mask .gfm-neck.on').length }; };
    return { row: shape([0, 1, 2], 3), slant: shape([0, 1, 8], 15), down: shape([0, 6], 12) }; });
  check(draw.row.rails && draw.row.necks === 0 && draw.down.rails && draw.slant.necks === 2 && draw.row.dot && draw.slant.dot, 'a row is one frame that runs on; a slant is joined by necks, the last one open', JSON.stringify(draw));

  // who sells it
  const shop = await page.evaluate(() => { const Z = window.__ZG, o = {}; for (const know of ['malcek', 'ucenjak', 'molj']) { Z.S.know = know; const c = { nit: 0, seme: 0, chest: 0 };
      for (let i = 0; i < 2000; i++) { if (Z.itemOffered(Z.ITEMS['zlata-nit'], true)) c.nit++; if (Z.itemOffered(Z.ITEMS['praprotno-seme'], true)) c.seme++; if (Z.itemOffered(Z.ITEMS['zlata-nit']) || Z.itemOffered(Z.ITEMS['praprotno-seme'])) c.chest++; } o[know] = c; } return o; });
const part = (n, p) => n > 2000 * p - 150 && n < 2000 * p + 150;
  check(part(shop.malcek.nit, .34) && part(shop.ucenjak.nit, .34) && shop.molj.nit === 0 && part(shop.malcek.seme, .5) && part(shop.ucenjak.seme, .5) && part(shop.molj.seme, .25) && !shop.malcek.chest && !shop.ucenjak.chest && !shop.molj.chest,
    'the pedlar: a seed at half his stops (a quarter on Knjižni molj), Zlata nit at a third (never on Knjižni molj); neither is in a chest', JSON.stringify(shop));
  const stock = await page.evaluate(() => { const Z = window.__ZG; let n = 0, seme = 0; Z.S.know = 'malcek'; for (let i = 0; i < 300; i++) { Z.newRun('krpan'); Z.enterRegion(2); const s = Z.S.run.stops.find(s => s.stock); if (s) { n++; if (s.stock.some(x => x.id === 'praprotno-seme')) seme++; } } return { n, seme }; });
  check(stock.n === 300 && stock.seme > 110 && stock.seme < 190, 'the seed really lies on his cloth at about half the stops', JSON.stringify(stock));
  check(await page.evaluate(() => { const I = window.__ZG.ITEMS; return I['zlata-nit'].price >= 2 * Math.max(...Object.values(I).filter(i => i.kind === 'relic' && i.id !== 'zlata-nit').map(i => i.price)); }), 'Zlata nit costs twice the dearest other predmet');

  // the keys moved up after Namig went
  await battle('malcek'); await page.evaluate(() => window.__ZG.giveItem('perunova-medica'));
  const g0 = await page.evaluate(() => window.__ZG.B.grid.map(t => t.ch).join('')); await page.keyboard.press('1'); await sleep(100); const g1 = await page.evaluate(() => window.__ZG.B.grid.map(t => t.ch).join(''));
  await page.keyboard.press('2'); await sleep(150); const bag = await page.evaluate(() => !!document.querySelector('.dialog.bag'));
  check(g0 !== g1 && bag, '1 shuffles the mesh, 2 opens the bag'); await page.keyboard.press('Escape');
  check(!errors.length, 'no page or console errors', errors.join(' | '));
});
