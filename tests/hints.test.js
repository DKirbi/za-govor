// Numbered hints (Game Director, 6 Dec 2026): "we do not need the noise for vodoravno and navpično, just having the
// numbered hints is enough. The crossword already shows where the words flow." One list of hints on the left, numbered
// in reading order with one number per word; the grid on the far right; a tab with the number beside each word (left of
// an across word, above a down word); the hint over the grid shows the number alone. A grid too wide to keep readable
// cells goes above the list.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('Numbered hints: one list, the grid on the right, number tabs');

run(async () => {
  const ctx = await openGame({ phone: true });
  const { page, errors } = ctx;
  const ev = (fn, ...a) => page.evaluate(fn, ...a);

  // the generator: one number per word, in reading order, across first where two words share a start
  const nums = await ev(() => { const Z = window.__ZG, bad = [];
    for (let t = 0; t < 60; t++) { const D = Z.makeCrossword(t % 2 ? 'finisher' : 'ambush', ['perun', 'kurent', 'kresnik'][t % 3]);
      const es = D.entries.filter(e => !e.geslo), n = es.map(e => e.num);
      if (D.style === 'geslo') continue;
      const sorted = es.slice().sort((a, b) => a.row - b.row || a.col - b.col || (a.dir === 'A' ? -1 : 1));
      if (new Set(n).size !== n.length || sorted.some((e, i) => e.num !== i + 1)) bad.push(es.map(e => `${e.num}${e.dir}@${e.row},${e.col}`).join(' ')); }
    return bad; });
  check(nums.length === 0, 'every generated crossword numbers each word once, in reading order (across first at a shared start)', nums.slice(0, 2).join(' | '));
  // every number tab has its own empty cell: no across and down word start diagonally next to each other
  const clash = await ev(() => { const Z = window.__ZG, bad = [], tab = e => e.dir === 'A' ? e.row + ',' + (e.col - 1) : (e.row - 1) + ',' + e.col;
    for (let t = 0; t < 120; t++) { const D = t % 2 ? Z.makeCrossword('finisher', ['perun', 'kurent', 'kresnik'][t % 3]) : Z.makeWheel(['perun', 'kurent', 'kresnik'][t % 3], 'finisher');
      if (!D) continue; const ts = D.entries.map(tab); if (new Set(ts).size !== ts.length) bad.push(D.entries.map(e => `${e.answer}${e.dir}@${e.row},${e.col}`).join(' ')); }
    return bad; });
  check(clash.length === 0, 'no two number tabs share a cell, on the typed crosswords and the wheels', clash.slice(0, 2).join(' | '));

  // a boss's event typed, on a phone: the list on the left, the grid on the right, tabs, the number alone over the grid
  const typed = await ev(() => { const Z = window.__ZG; Z.setWheelPref('klasika'); Z.S.tutOn = false; Z.S.mode = 'real'; Z.S.know = 'malcek'; Z.newRun('krpan'); Z.setParty(['krpan', 'kresnik', 'matjaz']);
    Z.enterRegion(Z.WORLD.regions.findIndex(r => r.id === 'reka')); Z.stopBattle(Z.S.run.stops.find(s => s.kind === 'boss'));
    const e = Z.B.enemies.find(x => x.key === 'povodni'); Z.B.enemies.forEach(x => { x.charge = -999; }); Z.openBossEvent(e); const C = Z.B.cw;
    const list = document.querySelector('.cwbody .cluelist'), grid = document.querySelector('.cwbody .cwgrid'), body = document.querySelector('.cwbody');
    const lr = list.getBoundingClientRect(), gr = grid.getBoundingClientRect();
    return { n: C.D.entries.length, items: [...list.querySelectorAll('.clue > b')].map(b => b.textContent), heads: document.querySelectorAll('.cwbody h4').length,
      words: /Vodoravno|Navpično|vodoravno|navpično/.test(document.querySelector('.puzzle').textContent), tabs: grid.querySelectorAll('.cwtab').length, cellNums: grid.querySelectorAll('.cell > i').length,
      side: body.classList.contains('hintside'), listLeft: lr.right <= gr.left + 1, banner: document.querySelector('.curclue b').textContent, on: (grid.querySelector('.cwtab.on') || {}).textContent }; });
  check(typed.items.join() === Array.from({ length: typed.n }, (_, i) => i + 1).join() && typed.heads === 0 && !typed.words,
    'the hints are one numbered list, 1 to n, without Vodoravno and Navpično', JSON.stringify(typed));
  check(typed.side && typed.listLeft && typed.tabs === typed.n && typed.cellNums === 0 && /^\d+$/.test(typed.banner) && (typed.on === typed.banner + '▸' || typed.on === typed.banner + '▾'),
    'on a phone the grid sits right of the list; each word has a number tab beside it, none in the cells; the hint over the grid shows the number alone, and its tab is lit', JSON.stringify(typed));
  // a solved word: its hint and its tab turn green
  const solved = await ev(() => { const Z = window.__ZG, C = Z.B.cw, k = C.cur.e; C.input.focus(); return C.D.entries[k].answer.toLowerCase(); });
  for (const ch of solved) { if ('čšž'.includes(ch)) await page.keyboard.sendCharacter(ch); else await page.keyboard.type(ch); }
  await sleep(300);
  const ok = await ev(() => ({ tabs: document.querySelectorAll('.cwgrid .cwtab.ok').length, hints: document.querySelectorAll('.cluelist .clue.ok').length }));
  check(ok.tabs === 1 && ok.hints === 1, 'a solved word turns its hint and its tab green', JSON.stringify(ok));

  // the widest of many zagovor grids on a phone: beside the list only while its cells stay at least 22 px, else above
  const wide = await ev(() => { const Z = window.__ZG; Z.closeCrossword(); Z.B.meter = 30; let D = null;
    for (let t = 0; t < 80; t++) { const d = Z.makeCrossword('finisher', ['perun', 'kurent', 'kresnik'][t % 3]); if (!D || d.cols > D.cols) D = d; }
    Z.openCrossword('finisher', 'perun', { D }); const body = document.querySelector('.cwbody'), W = document.querySelector('.puzzle').clientWidth;
    const cell = Math.min(27, Math.floor((W * 0.62 - 26 - 3 * (D.cols - 1)) / D.cols));
    return { cols: D.cols, W, cell, side: body.classList.contains('hintside'), tabs: document.querySelectorAll('.cwgrid .cwtab').length, n: D.entries.length }; });
  check(wide.side === (wide.cell >= 22) && wide.tabs === wide.n, 'the widest grid sits beside the list only while its cells stay readable (22 px on a phone), else above it, with its tabs', JSON.stringify(wide));

  // a computer: the same layout, the keys under it
  const desk = await openGame({});
  const d = await desk.page.evaluate(() => { const Z = window.__ZG; Z.setWheelPref('klasika'); Z.S.tutOn = false; Z.newRun('krpan'); Z.setParty(['krpan', 'kresnik', 'matjaz']); Z.S.mode = 'real'; Z.challengeBattle('perun', {});
    Z.B.meter = 30; Z.openCrossword('finisher', 'perun'); const body = document.querySelector('.cwbody'), list = body.querySelector('.cluelist').getBoundingClientRect(), grid = body.querySelector('.cwgrid').getBoundingClientRect();
    return { side: body.classList.contains('hintside'), listLeft: list.right <= grid.left + 1, keys: !!document.querySelector('.puzzle .cwkeys'), nulls: /\bnull\b/.test(document.querySelector('.puzzle').textContent) }; });
  check(d.side && d.listLeft && d.keys && !d.nulls, 'on a computer the hints sit left of the grid, the keys under them', JSON.stringify(d));

  check(errors.length === 0 && desk.errors.length === 0, 'no page or console errors', errors.concat(desk.errors).join(' | '));
});
