// Desktop walk-through with the keyboard: battle, chest, finisher crossword,
// the Lintvern's breath and his second health-bar event on the letter wheel (typed), ambush crossword, rock slide.
const { openGame, runner, sleep, typeText } = require('./harness');
const { check, run } = runner('Desktop playthrough (keyboard)');

const state = page => page.evaluate(() => {
  const Z = window.__ZG, B = Z.B;
  return B ? { screen: Z.S.screen, over: B.over, words: B.words, enemyHp: B.enemies.map(e => e.hp), cw: B.cw && B.cw.kind, log: B.logLines.slice(0, 2) }
           : { screen: Z.S.screen };
});

// Type a random valid word from the current mesh (č/š/ž included) and send it. If a word
// is still selected after Enter, Delete clears it (Escape pauses the game).
async function playWord(page) {
  const w = await page.evaluate(() => {
    const ws = [...window.__ZG.allWords().keys()].filter(w => w.length >= 4 && w.length <= 6);
    return ws[Math.floor(Math.random() * ws.length)] || null;
  });
  if (!w) return null;
  await typeText(page, w);
  await page.keyboard.press('Enter');
  await sleep(50);
  if (await page.evaluate(() => { const B = window.__ZG.B; return !!(B && !B.cw && (B.typed || B.path.length)); })) await page.keyboard.press('Delete');
  return w;
}

// Type the current entry's answer until the crossword closes. Every crossword opens on Kolo črk by default
// (28 Nov 2026): there a word's letters are typed and Enter sends it.
async function solveCrossword(page) {
  for (let i = 0; i < 10; i++) {
    const cur = await page.evaluate(() => { const C = window.__ZG.B && window.__ZG.B.cw; if (!C) return null;
      if (C.D.style !== 'wheel') return { word: C.D.entries[C.cur.e].answer };
      const e = C.D.entries.find((e, k) => !C.solved.has(k) && !e.main) || C.D.entries.find((e, k) => !C.solved.has(k)); return { word: e.answer, wheel: true }; });
    if (!cur) return true;
    await typeText(page, cur.word);
    if (cur.wheel) await page.keyboard.press('Enter');
    await sleep(150);
  }
  return page.evaluate(() => !window.__ZG.B.cw);
}
// a boss's event on the letter wheel (src/bosses.js): letters typed on the keyboard, Enter sends the word
async function solveWheel(page) {
  for (let i = 0; i < 14; i++) {
    const w = await page.evaluate(() => { const C = window.__ZG.B && window.__ZG.B.cw; if (!C) return null; const x = C.D.entries.find((_, k) => !C.solved.has(k)); return x ? x.answer : null; });
    if (!w) break;
    await typeText(page, w); await page.keyboard.press('Enter'); await sleep(200);
  }
  return page.evaluate(() => !window.__ZG.B.cw);
}

run(async () => {
  const ctx = await openGame();
  const { page, errors, shot } = ctx;

  // menu → Nova pot → choose the first hero → the road (the journey itself is covered by journey.test.js)
  await page.keyboard.press('Enter'); await sleep(200);
  check((await state(page)).screen === 'newrun', 'Enter on the start screen opens Nova pot (the first menu item on a fresh game)');
  await page.keyboard.press('Enter'); await sleep(200);
  check((await state(page)).screen === 'pick', 'Enter on Nova pot opens the choice of the first hero');
  await page.keyboard.press('Enter'); await sleep(300);
  check((await state(page)).screen === 'travel', 'Enter again starts the journey');

  // Battle 1: the practice battle at Barje with the classic four; play random valid words until the škrati fall
  await page.evaluate(() => { const Z = window.__ZG; Z.resetRun(); Z.go('battle', Z.NODES[0]); }); await sleep(700);
  check((await state(page)).screen === 'battle', 'a practice battle starts with the classic four heroes');

  // Č, Š, Ž are deliberate: typing c/s/z for them finds no path; the real letter works
  const sumnik = await page.evaluate(() => {
    const Z = window.__ZG, plain = w => w.replace(/č/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z');
    for (let i = 0; i < 40; i++) {
      const w = [...Z.allWords().keys()].find(w => /[čšž]/.test(w) && !(Z.findPath(plain(w)) || []).length);
      if (w) return { word: w, plain: plain(w) };
      Z.go('battle', Z.NODES[0]);
    }
    return null;
  });
  if (check(sumnik, 'the mesh has a word with č, š or ž to try')) {
    const words0 = await page.evaluate(() => window.__ZG.B.words);
    for (const ch of sumnik.plain) await page.keyboard.type(ch);
    await page.keyboard.press('Enter'); await sleep(200);
    const words1 = await page.evaluate(() => window.__ZG.B.words);
    check(words1 === words0, 'typing c/s/z instead of č/š/ž is not accepted', `${sumnik.plain} for ${sumnik.word}`);
    await page.keyboard.press('Delete'); await sleep(100);
    await typeText(page, sumnik.word);
    await page.keyboard.press('Enter'); await sleep(700);
    check(await page.evaluate(() => window.__ZG.B.words) === words0 + 1, 'typing the real letters plays the word', sumnik.word);
  }
  let n = 0;
  while (n < 30) {
    const s = await state(page);
    if (s.over || s.screen !== 'battle') break;
    await playWord(page); n++; await sleep(700);
  }
  const b1 = await state(page);
  check(b1.over || b1.screen !== 'battle', 'first battle is won by playing words', `${n} words, enemy HP ${JSON.stringify(b1.enemyHp)}`);
  await shot('desktop-01-battle-won');
  await sleep(1200);

  // result → after-battle hero screen → out of the practice battle
  for (let i = 0; i < 4 && (await state(page)).screen !== 'title'; i++) { await page.keyboard.press('Enter'); await sleep(500); }
  check((await state(page)).screen === 'title', 'Enter goes through the result and hero screens');

  // Chest: type the hidden word and send it
  await page.evaluate(() => window.__ZG.go('chest', window.__ZG.NODES[1])); await sleep(300);
  const answer = await page.evaluate(() => window.__ZG.S.ev.item.w);
  await typeText(page, answer);
  await page.keyboard.press('Enter'); await sleep(300);
  const chest = await page.evaluate(() => ({ win: window.__ZG.S.ev.win, bonus: window.__ZG.S.meterBonus }));
  check(chest.win && chest.bonus > 0, 'chest opens with the hidden word and fills the next zagovor meter', answer);
  await shot('desktop-02-chest');

  // Battle 2 (Temni gozd): full meter → Space opens a finisher crossword → solve it
  await page.evaluate(() => window.__ZG.go('battle', window.__ZG.NODES[2])); await sleep(700);
  await playWord(page); await sleep(500);
  await page.evaluate(() => { window.__ZG.B.meter = 30; });
  await page.keyboard.press(' '); await sleep(300);
  check((await state(page)).cw === 'finisher' && await page.evaluate(() => window.__ZG.B.cw.D.style === 'wheel'), 'Space with a full meter opens the finisher crossword, on Kolo črk by default');
  await shot('desktop-03-finisher');
  check(await solveCrossword(page), 'finisher crossword can be solved by typing on the wheel');

  // Battle 4 (Ljubljanski grad): the Lintvern of balance D — Topot knocks a hero out of the mesh; at 66 % he draws
  // breath (a stun does not stop him) and Ognjeni dih burns the heroes and scorches letters; at half his health his second
  // event (Ognjeni vihar 2/3) opens on the letter wheel, and after it he enrages (three health bars, 28 Nov)
  await page.evaluate(() => window.__ZG.go('battle', window.__ZG.NODES[5])); await sleep(600);
  await page.evaluate(() => { const e = window.__ZG.B.enemies[0]; e.step = 2; e.charge = 0.99; }); await sleep(500);
  check(await page.evaluate(() => Object.values(window.__ZG.B.sleep).some(s => s.why === 'topot')), 'Lintvern\'s Topot knocks a hero out of the letter mesh');
  await page.evaluate(() => { const B = window.__ZG.B, e = B.enemies[0]; B.sleep = {}; e.evDone = 2; e.hp = Math.round(e.maxHp * 0.67); e.charge = -5; e.breathDone = [0.33]; });   // his events put aside: any word may land here; a strong word must not also cross 33 % and queue a second breath
  await playWord(page); await sleep(500);
  const charging = await page.evaluate(() => { const B = window.__ZG.B, e = B.enemies[0]; const out = { charging: !!e.charging, speed: e.speed, status: (e.el && e.el.textContent) || '' };
    e.stunUntil = B.time + 30; e.charge = 0.99; return out; });
  check(charging.charging && charging.speed > 5 && /zajema sapo/.test(charging.status), 'below 66 % the Lintvern draws breath, slowly and visibly', JSON.stringify(charging));
  await sleep(600);
  const breath = await page.evaluate(() => { const B = window.__ZG.B, e = B.enemies[0]; return { charging: !!e.charging, scorched: B.grid.filter(t => t.scorch).length, burning: Object.values(B.heroBurn).some(n => n > 0), tiles: document.querySelectorAll('.mesh .tile.scorch').length }; });
  check(!breath.charging && breath.scorched >= 8 && breath.tiles === breath.scorched && breath.burning, 'Ognjeni dih comes even through a stun: the heroes burn and letters are scorched', JSON.stringify(breath));
  await shot('desktop-04b-scorch');
  await page.evaluate(() => { const e = window.__ZG.B.enemies[0]; e.stunUntil = 0; e.evDone = 1; e.hp = Math.floor(e.maxHp * 0.5) + 1; e.phase2on = false; e.charge = -5; e.breathDone = [0.66, 0.33]; });   // any word takes him under half; a strong word must not start the 33 % breath instead (it made this check flaky)
  await playWord(page); await sleep(900);
  // at the mark he first gathers strength (Game Director, 6 Dec 2026): 30 s on Malček, then the event opens. His burns
  // and poison are put aside here: running on, they may empty the bar and break the charge (that path: bosses.test.js)
  const gathering = await page.evaluate(() => { const Z = window.__ZG, e = Z.B.enemies[0]; e.burn = null; e.bane = null; return { gather: !!e.gather, hp: e.hp, mid: Z.evMid(e, 1), ring: !!document.querySelector('.enemies .gring') }; });
  await page.evaluate(() => { const Z = window.__ZG; for (let i = 0; i < 302 && !Z.B.cw; i++) Z.battleTick(0.1); }); await sleep(300);
  const vihar = await page.evaluate(() => { const B = window.__ZG.B, C = B.cw, e = B.enemies[0]; return { cw: C && C.kind, title: C && C.D.title, hp: e.hp, mid: window.__ZG.evMid(e, 1), p2: e.phase2on }; });
  check(gathering.gather && gathering.ring && gathering.hp <= gathering.mid && vihar.cw === 'boss' && vihar.title === 'Ognjeni vihar · 2/3' && vihar.hp <= vihar.mid && !vihar.p2,
    'at half his health the mesh stops at the mark, he gathers strength under the gold ring, then his second event opens on the letter wheel', JSON.stringify({ gathering, vihar }));
  await shot('desktop-04-boss-event');
  check(await solveWheel(page), 'the event can be played on the keyboard: letters, then Enter');
  const after = await page.evaluate(() => { const e = window.__ZG.B.enemies[0]; return { p2: e.phase2on, hp: e.hp, end: window.__ZG.evEnd(e, 1) }; });
  check(after.p2 && after.hp === after.end, 'his second bar falls with the event, and only then he enrages', JSON.stringify(after));

  // Battle 3 (Ljubljanica) starts with an ambush crossword
  await page.evaluate(() => window.__ZG.go('battle', window.__ZG.NODES[4])); await sleep(2100);   // Zaseda! is said first, then the crossword opens
  check((await state(page)).cw === 'ambush', 'Ljubljanica starts with an ambush crossword');
  check(await solveCrossword(page), 'ambush crossword can be solved');

  // Rock slide: type a word containing a falling rock's letter
  await page.evaluate(() => window.__ZG.go('trap', window.__ZG.NODES[3])); await sleep(4200);
  const rocks = await page.evaluate(() => window.__ZG.S.ev.rocks.filter(r => r.state === 'fall').map(r => r.ch));
  const word = await page.evaluate(ch => window.__ZG.LEX.suggestedWords(5, 5).find(w => w.includes(ch)), rocks[0]);
  for (const ch of word) await page.keyboard.type(ch);
  await page.keyboard.press('Enter'); await sleep(300);
  const slide = await page.evaluate(() => { const E = window.__ZG.S.ev; return { broken: E.broken, missed: E.rocks.filter(r => r.state === 'hit').length, dmg: E.dmg, done: E.done, n: E.rocks.length }; });
  check(slide.broken >= 1, 'a word with the rock\'s letter breaks it', `${rocks[0]} → ${word}`);
  check(slide.done && slide.broken + slide.missed === slide.n && slide.dmg === slide.missed * 4, 'one word ends the rock slide; the rocks it does not name graze the party for half damage', JSON.stringify(slide));
  await shot('desktop-05-rock-slide');

  check(errors.length === 0, 'no page or console errors', errors.join(' | '));
  return ctx;
});
