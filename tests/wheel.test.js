// Kolo črk (src/wheel.js; Game Director, 27 Nov 2026): the zagovor's crossword on a letter wheel, Wordscapes style.
// The grid shows progress (since 6 Dec 2026 with numbered hints), words are dragged over the wheel's letters. Fewer words on the wheel
// make it harder: Malček gets the richest of several wheels, Knjižni molj the poorest that still fills the grid.
// 28 Nov 2026: every crossword (the zagovor, Zaseda, Vrtinec, Zmajeva uganka) opens on the wheel on every device;
// Nastavitve → Križanke offers Kolo črk, Klasična križanka or Oboje, an accessibility choice, not a difficulty.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('Kolo črk: the zagovor on a letter wheel');

run(async () => {
  // ---------------------------------------------------------------- the generator
  const desk = await openGame({});
  const gen = await desk.page.evaluate(() => {
    const Z = window.__ZG, out = { bad: [], avail: {}, keys: 0, n: 0 };
    const fits = (w, letters) => { const left = [...letters]; return [...w].every(ch => { const i = left.indexOf(ch); if (i < 0) return false; left.splice(i, 1); return true; }); };
    for (const know of ['malcek', 'ucenjak', 'molj']) {
      Z.S.know = know; out.avail[know] = [];
      for (const id of ['perun', 'kres', 'mokos', 'triglav']) for (let t = 0; t < 4; t++) {
        const D = Z.makeWheel(id), L = Z.WHEEL_LV[know]; out.n++;
        if (!D) { out.bad.push(`${know} ${id}: none`); continue; }
        out.avail[know].push(D.words);
        if (D.letters.length !== L.letters) out.bad.push(`${know} ${id}: ${D.letters.length} letters`);
        if (D.entries.length < L.count) out.bad.push(`${know} ${id}: ${D.entries.length} words`);
        D.entries.forEach(e => { const w = e.answer.toLowerCase(); if (!fits(w, D.letters)) out.bad.push(`${know} ${id}: ${w} not from ${D.letters.join('')}`);
          if (!e.main && Z.LEMMA.get(w) !== w) out.bad.push(`${know} ${id}: ${w} is not a base form`); });
        if (D.key && D.entries.some(e => e.main && e.answer.toLowerCase() === D.key)) out.keys++;
        if (D.rows > 8 || D.cols > 8) out.bad.push(`${know} ${id}: ${D.rows}x${D.cols}`);
      }
    }
    const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
    out.mean = Object.fromEntries(Object.entries(out.avail).map(([k, a]) => [k, +mean(a).toFixed(1)]));
    return out;
  });
  check(!gen.bad.length, 'every zagovor makes a wheel on every Znanje: 7 letters, every grid word spelled from them (base forms), at most 8 × 8', gen.bad.slice(0, 6).join('; ') || `${gen.n} wheels`);
  check(gen.keys >= gen.n * 0.9, 'the zagovor\'s key word (PERUN, KRESNIK, MOKOŠ …) is in its grid', `${gen.keys} of ${gen.n}`);
  check(gen.mean.malcek > gen.mean.ucenjak && gen.mean.ucenjak > gen.mean.molj, 'fewer words on the wheel make it harder: Malček\'s wheels allow the most words, Učenjak\'s fewer, Knjižni molj\'s the fewest', JSON.stringify(gen.mean));
  // Zaseda and the locks: four words of a 7-letter wheel; Vrtinec and Zmajeva uganka keep their key word (URŠKA, ZMAJ)
  const easy = await desk.page.evaluate(() => {
    const Z = window.__ZG, out = { bad: [], keys: 0, locks: 0, n: 0 };
    const fits = (w, letters) => { const left = [...letters]; return [...w].every(ch => { const i = left.indexOf(ch); if (i < 0) return false; left.splice(i, 1); return true; }); };
    for (const know of ['malcek', 'ucenjak', 'molj']) {
      Z.S.know = know;
      for (const [kind, id] of [['ambush', 'zaseda'], ['lock', 'vrtinec'], ['lock', 'zmaj']]) for (let t = 0; t < 4; t++) {
        const D = Z.makeWheel(id, kind); out.n++;
        if (!D) { out.bad.push(`${know} ${kind}/${id}: none`); continue; }
        if (D.entries.length !== 4) out.bad.push(`${know} ${id}: ${D.entries.length} words`);
        D.entries.forEach(e => { if (!fits(e.answer.toLowerCase(), D.letters)) out.bad.push(`${know} ${id}: ${e.answer} not from ${D.letters.join('')}`); });
        if (D.rows > 8 || D.cols > 8) out.bad.push(`${know} ${id}: ${D.rows}x${D.cols}`);
        if (kind === 'lock') { out.locks++; if (D.entries.some(e => e.main && ['URŠKA', 'ZMAJ'].includes(e.answer))) out.keys++; }
      }
    }
    return out;
  });
  check(!easy.bad.length, 'Zaseda, Vrtinec and Zmajeva uganka make a wheel on every Znanje: 4 words from its 7 letters, at most 8 × 8', easy.bad.slice(0, 6).join('; ') || `${easy.n} wheels`);
  check(easy.keys === easy.locks, 'the locks keep their key word on the wheel and in the grid (URŠKA, ZMAJ)', `${easy.keys} of ${easy.locks}`);
  const dflt = await desk.page.evaluate(() => { const Z = window.__ZG; Z.S.tutOn = false; Z.S.mode = 'calm'; Z.S.know = 'malcek'; Z.go('battle', Z.NODES[2]); return null; });
  await sleep(500);
  const deskStyle = await desk.page.evaluate(() => { const Z = window.__ZG, out = []; Z.B.meter = 30;
    for (const [k, id] of [['finisher', 'perun'], ['ambush', 'zaseda'], ['lock', 'vrtinec'], ['lock', 'zmaj']]) { Z.openCrossword(k, id, { enemy: Z.B.enemies[0] }); out.push(Z.B.cw.D.style); Z.B.cw = null; }
    return out.join(); });
  check(deskStyle === 'wheel,wheel,wheel,wheel', 'on a computer too, every crossword opens on the wheel by default: the zagovor, Zaseda, Vrtinec and Zmajeva uganka', deskStyle);
  // Klasična križanka: all typed again; Oboje: they take turns, the wheel first
  const pref = await desk.page.evaluate(() => { const Z = window.__ZG, run = () => { const out = [];
      for (const [k, id] of [['finisher', 'perun'], ['ambush', 'zaseda'], ['lock', 'vrtinec'], ['lock', 'zmaj']]) { Z.B.meter = 30; Z.openCrossword(k, id, { enemy: Z.B.enemies[0] }); out.push(Z.B.cw.D.style === 'wheel' ? 'kolo' : 'tip'); Z.B.cw = null; }
      return out.join(); };
    Z.setWheelPref('klasika'); const klasika = run(); Z.setWheelPref('oboje'); const oboje = run(); Z.setWheelPref('kolo');
    return { klasika, oboje, stored: localStorage.getItem('zg-kolo') }; });
  check(pref.klasika === 'tip,tip,tip,tip' && pref.oboje === 'kolo,tip,kolo,tip' && pref.stored === 'kolo', 'Klasična križanka types every crossword; Oboje takes turns, the wheel first; the choice is kept (zg-kolo)', JSON.stringify(pref));
  if (desk.errors.length) check(false, 'no page errors (computer)', desk.errors.join(' | '));

  // ---------------------------------------------------------------- on a phone
  const ctx = await openGame({ phone: true });
  const { page, errors } = ctx;
  const ev = (fn, ...a) => page.evaluate(fn, ...a);
  const open = async (know = 'malcek') => {
    await ev(know => { const Z = window.__ZG; Z.S.tutOn = false; Z.S.mode = 'calm'; Z.S.know = know; Z.newRun('krpan'); Z.joinHero('kurent'); Z.joinHero('matjaz');
      Z.stopBattle(Z.S.run.stops.find(s => s.kind === 'battle' && !s.done)); Z.B.enemies.forEach(e => { e.charge = -99; e.hp = e.maxHp = 900; }); Z.B.meter = 30;
      Z.B.def = { ...Z.B.def, finishers: ['perun'] }; }, know);   // Perun's zagovor strikes (Mokoš's heals instead)
    await sleep(300);
    await page.keyboard.press(' '); await sleep(400);
  };
  await open();
  const st = await ev(() => { const C = window.__ZG.B.cw;
    return C && { style: C.D.style, wheel: !!document.querySelector('.wheel'), letters: document.querySelectorAll('.wheel .wl').length, kb: !!document.querySelector('.side .vkbd'),
      clues: document.querySelectorAll('.cluelist .clue').length, tabs: document.querySelectorAll('.wgrid .cwtab').length, words: C.D.entries.map(e => e.answer.toLowerCase()), letterSet: C.D.letters,
      given: C.D.entries.map(e => [...e.answer].filter((_, p) => !C.given.has(window.__ZG.B && (e.row + (e.dir === 'D' ? p : 0)) + ',' + (e.col + (e.dir === 'A' ? p : 0)))).length) }; });
  // hints on every wheel (Game Director, 6 Dec 2026; supersedes "no clues" of 24 Nov): one numbered hint per grid word
  check(st && st.style === 'wheel' && st.wheel && st.letters === 7 && !st.kb && st.clues === st.words.length && st.tabs === st.words.length,
    'on a phone the zagovor opens on a wheel of letters: a numbered hint and a number tab for every grid word, no keyboard', JSON.stringify(st && { style: st.style, letters: st.letters, kb: st.kb, clues: st.clues, tabs: st.tabs }));
  check(st && st.given.every(n => n >= 2), 'Malček shows some letters in the grid, but every word keeps at least two to find', JSON.stringify(st && st.given));
  // compact (27 Nov 2026): no word bar under the scene, no rules in the header; ? opens the rules and stops the clock
  const cmp = await ev(() => { const bar = document.querySelector('.wordbar'), head = document.querySelector('.whead');
    return { bar: bar ? getComputedStyle(bar).display : null, tut: !!document.querySelector('.overlay.tut'), headH: Math.round(head.getBoundingClientRect().height), text: head.textContent }; });
  check(cmp.bar === 'none' && !cmp.tut && cmp.headH <= 40 && !/povleci/.test(cmp.text), 'the wheel saves space: no word bar, one short header row, the rules not shown by themselves', JSON.stringify(cmp));
  await ev(() => document.querySelector('.whead .wq').click()); await sleep(200);
  const tq = await ev(() => ({ tut: !!document.querySelector('.overlay.tut'), title: (document.querySelector('.overlay.tut h2') || {}).textContent, held: window.__ZG.G.tut && window.__ZG.G.tut.kind }));
  check(tq.tut && tq.title === 'Zagovor: kolo črk' && tq.held === 'kolo', 'the ? button opens Kako se igra for the wheel over the puzzle (the clock stops)', JSON.stringify(tq));
  await ev(() => window.__ZG.closeTut()); await sleep(150);
  const wheelBox = await ev(() => { const r = document.querySelector('.wheel').getBoundingClientRect(); return { w: Math.round(r.width), inView: r.left >= 0 && r.right <= innerWidth }; });
  check(wheelBox.w >= 220 && wheelBox.inView, 'the wheel is big enough for a thumb and fits the screen', JSON.stringify(wheelBox));

  // drag a grid word (not the key word, which could end it) over the wheel with a finger
  const drag = async word => {
    const pts = await ev(word => { const C = window.__ZG.B.cw, r = C.wheel.getBoundingClientRect(), used = [];
      return [...word].map(ch => { const i = C.D.letters.findIndex((x, j) => x === ch && !used.includes(j)); used.push(i); const p = C.pos[i]; return [r.left + r.width * p[0] / 100, r.top + r.height * p[1] / 100]; }); }, word);
    await page.touchscreen.touchStart(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) { await page.touchscreen.touchMove((p[0] + pts[0][0]) / 2 + 3, (p[1] + pts[0][1]) / 2 + 3); await page.touchscreen.touchMove(p[0], p[1]); await sleep(30); }
    await page.touchscreen.touchEnd(); await sleep(250);
  };
  const target = await ev(() => { const C = window.__ZG.B.cw; return C.D.entries.find(e => !e.main).answer.toLowerCase(); });
  const hp0 = await ev(() => window.__ZG.B.enemies.reduce((s, e) => s + e.hp, 0));
  await drag(target);
  const s1 = await ev(() => { const Z = window.__ZG, C = Z.B.cw; return { solved: C.solved.size, hp: Z.B.enemies.reduce((s, e) => s + e.hp, 0), green: document.querySelectorAll('.wgrid .cell.ok').length }; });
  check(s1.solved === 1 && s1.hp < hp0 && s1.green === [...target].length, 'dragging a word of the grid fills it in green and fires an attack', JSON.stringify({ target, ...s1, hp0 }));
  await drag(target);
  const s2 = await ev(() => ({ solved: window.__ZG.B.cw.solved.size, said: window.__ZG.B.cw.wordEl.textContent }));
  check(s2.solved === 1 && /že najdena/.test(s2.said), 'the same word again does nothing', JSON.stringify(s2));
  // an extra word: a real word from the wheel that is not in the grid hits once, weakly
  const extra = await ev(() => { const Z = window.__ZG, C = Z.B.cw, grid = new Set(C.D.entries.map(e => e.answer.toLowerCase()));
    return [...C.D.avail].find(w => !grid.has(w) && [...w].length >= 3) || null; });
  if (extra) {
    const e0 = await ev(() => window.__ZG.B.enemies.reduce((s, e) => s + e.hp, 0));
    await drag(extra);
    const e1 = await ev(() => ({ hp: window.__ZG.B.enemies.reduce((s, e) => s + e.hp, 0), extra: window.__ZG.B.cw.extra.size, solved: window.__ZG.B.cw.solved.size }));
    check(e1.extra === 1 && e1.hp < e0 && e0 - e1.hp <= 12 && e1.solved === 1, 'a real word from the wheel that is not in the grid is an extra word: a weak hit', JSON.stringify({ extra, e0, ...e1 }));
  }
  // a string that is no word does nothing
  const junk = await ev(() => { const L = window.__ZG.B.cw.D.letters; for (let a = 0; a < L.length; a++) for (let b = 0; b < L.length; b++) for (let c = 0; c < L.length; c++) {
    if (a === b || b === c || a === c) continue; const w = L[a] + L[b] + L[c]; if (!window.__ZG.WORDS.has(w)) return w; } return null; });
  const j0 = await ev(() => window.__ZG.B.enemies.reduce((s, e) => s + e.hp, 0));
  await drag(junk);
  const j1 = await ev(() => ({ hp: window.__ZG.B.enemies.reduce((s, e) => s + e.hp, 0), said: window.__ZG.B.cw.wordEl.textContent }));
  check(j1.hp === j0 && /ni v križanki/.test(j1.said), 'letters that make no word do nothing', JSON.stringify({ junk, ...j1 }));
  // a drag never shows ⌫ and Pošlji: they are for tapped letters
  { const dp = await ev(() => { const C = window.__ZG.B.cw, r = C.wheel.getBoundingClientRect(); return [0, 1].map(i => [r.left + r.width * C.pos[i][0] / 100, r.top + r.height * C.pos[i][1] / 100]); });
    await page.touchscreen.touchStart(...dp[0]); await sleep(30); await page.touchscreen.touchMove(...dp[1]); await sleep(60);
    const mid = await ev(() => ({ n: window.__ZG.B.cw.sel.length, tap: !window.__ZG.B.cw.tapEl.hidden }));
    await page.touchscreen.touchEnd(); await sleep(250);
    check(mid.n === 2 && !mid.tap, 'while dragging, the row keeps its count (no ⌫ or Pošlji)', JSON.stringify(mid)); }
  // tapped letters (progression-design §11.5): ⌫ and Pošlji take the count's place; ⌫ takes the last letter off, the first
  // letter again clears; the last letter again sends (Game Director, 6 Dec 2026, back from 30 Nov), and so does Pošlji
  const tapWordOf = () => ev(() => { const C = window.__ZG.B.cw; const e = C.D.entries.find((e, k) => !C.solved.has(k) && !e.main); return e ? e.answer.toLowerCase() : null; });
  const tapsOf = word => ev(word => { const C = window.__ZG.B.cw, r = C.wheel.getBoundingClientRect(), used = [];
    return [...word].map(ch => { const i = C.D.letters.findIndex((x, j) => x === ch && !used.includes(j)); used.push(i); const p = C.pos[i]; return [r.left + r.width * p[0] / 100, r.top + r.height * p[1] / 100]; }); }, word);
  const solvedWord = word => ev(word => window.__ZG.B.cw.D.entries.some((e, k) => window.__ZG.B.cw.solved.has(k) && e.answer.toLowerCase() === word), word);
  const tapWord = await tapWordOf(), taps = await tapsOf(tapWord);
  const tapAt = async p => { await page.touchscreen.tap(p[0], p[1]); await sleep(60); };
  const wsel = () => ev(() => { const C = window.__ZG.B.cw, row = document.querySelector('.wrow').getBoundingClientRect();
    return { n: C.sel.length, tap: !C.tapEl.hidden, count: !C.extraEl.hidden, back: C.backBtn.textContent, rowH: Math.round(row.height),
      solved: C.solved.size }; });
  const solved0 = (await wsel()).solved;
  for (const p of taps) await tapAt(p);
  const w0 = await wsel();
  check(w0.n === taps.length && w0.tap && !w0.count && w0.back === '⌫' && w0.rowH <= 44 && w0.solved === solved0, 'tapped letters wait: ⌫ and Pošlji take the count\'s place in the one row over the wheel', JSON.stringify(w0));
  await ev(() => document.querySelector('.wrow .wtap .btn.clr').click()); await sleep(60); const w1 = await wsel();
  check(w1.n === taps.length - 1 && w1.solved === solved0, '⌫ takes the last letter off (nothing is sent)', JSON.stringify(w1));
  await tapAt(taps[0]); const w2 = await wsel();
  check(w2.n === 0 && !w2.tap && w2.count && w2.solved === solved0, 'the first letter again clears the word and the count comes back', JSON.stringify(w2));
  // a finger that lands on the last letter and slides back a letter takes it off: it was no tap, so nothing is sent
  for (const p of taps) await tapAt(p);
  { const a = taps[taps.length - 1], b = taps[taps.length - 2];
    await page.touchscreen.touchStart(a[0], a[1]); await sleep(30); await page.touchscreen.touchMove((a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2 + 3); await page.touchscreen.touchMove(b[0], b[1]); await sleep(30);
    await page.touchscreen.touchEnd(); await sleep(120); }
  const w3 = await wsel();
  check(w3.n === taps.length - 1 && w3.tap && w3.solved === solved0, 'sliding back from the last letter takes it off and sends nothing', JSON.stringify(w3));
  await tapAt(taps[taps.length - 1]); const w4 = await wsel();
  await tapAt(taps[taps.length - 1]); await sleep(200); const w5 = await wsel();
  check(w4.n === taps.length && w4.solved === solved0 && w5.n === 0 && !w5.tap && await solvedWord(tapWord), 'the last letter tapped again sends the word: it fills the grid', JSON.stringify({ tapWord, w4, w5 }));
  const sendWord = await tapWordOf();
  if (sendWord) {
    for (const p of await tapsOf(sendWord)) await tapAt(p);
    await ev(() => document.querySelector('.wrow .wtap .send').click()); await sleep(200);
    check(await solvedWord(sendWord), 'Pošlji sends the tapped word', sendWord);
  } else check(false, 'the wheel has a third grid word to send with Pošlji');
  // shuffle keeps the letters
  const sh = await ev(() => { const C = window.__ZG.B.cw, a = [...C.D.letters].sort().join(''); document.querySelector('.wheel .wshuffle').click(); return a === [...C.D.letters].sort().join(''); });
  check(sh, '⟳ shuffles the wheel and keeps its letters');
  // every word found: the zagovor itself
  const done = await ev(() => { const Z = window.__ZG, C = Z.B.cw;
    C.D.entries.forEach((e, k) => { if (Z.B.cw !== C || C.solved.has(k)) return; C.sel = []; const used = [];
      [...e.answer.toLowerCase()].forEach(ch => { const i = C.D.letters.findIndex((x, j) => x === ch && !used.includes(j)); used.push(i); C.sel.push(i); }); Z.wheelSubmit(); });
    return { open: !!Z.B.cw, meter: Z.B.meter }; });
  await sleep(300);
  check(!done.open && done.meter === 0, 'the last word speaks the zagovor: the wheel closes and the meter is spent', JSON.stringify(done));

  // ---------------------------------------------------------------- Zaseda and the locks on a phone (28 Nov 2026)
  await ev(() => { const Z = window.__ZG; Z.S.tutOn = true; Z.TUT_SEEN.add('mesh'); Z.S.mode = 'real'; Z.B.enemies.forEach(e => { e.charge = -99; e.hp = e.maxHp = 900; }); });
  const lk = await ev(() => { const Z = window.__ZG; Z.TUT_SEEN.delete('kolo-lock'); Z.openCrossword('lock', 'vrtinec', { enemy: Z.B.enemies[0] }); const C = Z.B.cw;
    return { style: C.D.style, timer: C.timerMax, bar: !!document.querySelector('.whead + .timer'), chip: document.querySelector('.whead .k').textContent, kb: !!document.querySelector('.side .vkbd'),
      tut: Z.G.tut && Z.G.tut.kind, title: (document.querySelector('.overlay.tut h2') || {}).textContent, geslo: !!document.querySelector('.overlay.tut') && /geslo/.test(document.querySelector('.overlay.tut').textContent) }; });
  check(lk.style === 'wheel' && lk.timer === 34 && lk.bar && lk.chip === 'Zaklepanje' && !lk.kb, 'Vrtinec locks the mesh with a wheel: its clock (34 s) runs over the grid, no keyboard', JSON.stringify(lk));
  check(lk.tut === 'kolo-lock' && lk.title === 'Zaklepanje: kolo črk' && lk.geslo, 'a timed wheel explains itself the first time, the clock stopped, and tells that the gold word is the geslo', JSON.stringify(lk));
  await ev(() => window.__ZG.closeTut()); await sleep(150);
  const unlock = await ev(() => { const Z = window.__ZG, C = Z.B.cw, e0 = C.enemy.hp, say = w => { C.sel = []; const used = [];
      [...w].forEach(ch => { const i = C.D.letters.findIndex((x, j) => x === ch && !used.includes(j)); used.push(i); C.sel.push(i); }); Z.wheelSubmit(); };
    say(C.D.entries.find(e => !e.main).answer.toLowerCase()); const mid = { open: Z.B.cw === C, hit: C.enemy.hp < e0 };
    say(C.D.entries.find(e => e.main).answer.toLowerCase());
    return { mid, open: !!Z.B.cw, hp: C.enemy.hp, e0, bonus: C.gesloBonus, log: Z.B.logLines[0] }; });
  check(unlock.mid.open && unlock.mid.hit && !unlock.open && unlock.hp < unlock.e0 && unlock.bonus > 1 && /Vrtinec premagan/.test(unlock.log),
    'a word of the grid hits back and the lock stays; the key word frees the party at once, stronger for its hidden letters', JSON.stringify(unlock));
  // Zaseda: every word hits every enemy; the clock running out lets the battle go on in the mesh
  const am = await ev(() => { const Z = window.__ZG; Z.TUT_SEEN.add('kolo-ambush'); Z.openCrossword('ambush', 'zaseda'); const C = Z.B.cw, e0 = Z.B.enemies.map(e => e.hp);
    C.sel = []; const used = []; [...C.D.entries[0].answer.toLowerCase()].forEach(ch => { const i = C.D.letters.findIndex((x, j) => x === ch && !used.includes(j)); used.push(i); C.sel.push(i); }); Z.wheelSubmit();
    return { style: C.D.style, timer: C.timerMax, out: (document.querySelector('.whead .wout') || {}).textContent, ph: (document.querySelector('.wword .ph') || {}).textContent,
      all: Z.B.enemies.every((e, i) => e.hp < e0[i]) }; });
  await ev(() => { window.__ZG.B.cw.timer = 0.05; }); await sleep(400);
  const am2 = await ev(() => ({ open: !!window.__ZG.B.cw, log: window.__ZG.B.logLines[0] }));
  check(am.style === 'wheel' && am.timer === 30 && am.out === 'Preskoči' && am.all && !am2.open && /Opazili so te/.test(am2.log), 'Zaseda on the wheel: a word hits every enemy; Preskoči is there; when the clock runs out the battle goes on', JSON.stringify({ ...am, ...am2 }));
  // Zmajeva uganka in calm mode: no clock, Predaj se takes the blow
  const zm = await ev(() => { const Z = window.__ZG; Z.S.mode = 'calm'; Z.TUT_SEEN.add('kolo-lock'); Z.openCrossword('lock', 'zmaj', { enemy: Z.B.enemies[0] }); const C = Z.B.cw;
    const out = { style: C.D.style, bar: !!document.querySelector('.whead + .timer'), key: C.D.entries.some(e => e.main && e.answer === 'ZMAJ'), hp0: Z.S.hp };
    document.querySelector('.whead .wout').click(); return { ...out, open: !!Z.B.cw, hp: Z.S.hp }; });
  check(zm.style === 'wheel' && zm.key && !zm.bar && !zm.open, 'Zmajeva uganka in calm mode: a wheel with ZMAJ in it, no clock, and Predaj se ends it with a blow', JSON.stringify(zm));
  await ev(() => { window.__ZG.S.tutOn = false; window.__ZG.S.mode = 'calm'; });

  // keys on a computer (the wheel is the default there too)
  const kd = await desk.page.evaluate(() => { const Z = window.__ZG; Z.B.cw = null; Z.B.meter = 30; Z.openCrossword('finisher', 'kres'); Z.closeTut();
    const C = Z.B.cw; return { style: C.D.style, word: C.D.entries.find(e => !e.main).answer.toLowerCase() }; });
  for (const ch of kd.word) await desk.page.keyboard.type(ch);
  await desk.page.keyboard.press('Enter'); await sleep(200);
  const k1 = await desk.page.evaluate(() => window.__ZG.B.cw && window.__ZG.B.cw.solved.size);
  check(kd.style === 'wheel' && k1 === 1, 'Kolo črk on a computer: letters typed on the keyboard and Enter send a word', JSON.stringify({ ...kd, k1 }));

  // ---------------------------------------------------------------- Kolo črk on a computer (Game Director, 6 Dec 2026)
  // The keyboard comes first and the wheel is there for the mouse: the crossword large on the left, the word being typed,
  // a smaller wheel and the help on the right; typed letters, Backspace, Delete and Enter; a mouse clicks or drags too.
  const pc = await openGame({ width: 1440, height: 800 });
  const pev = (fn, ...a) => pc.page.evaluate(fn, ...a);
  await pev(() => { const Z = window.__ZG; Z.S.tutOn = false; Z.S.mode = 'calm'; Z.S.know = 'malcek'; Z.newRun('krpan'); Z.joinHero('kurent'); Z.joinHero('matjaz');
    Z.stopBattle(Z.S.run.stops.find(s => s.kind === 'battle' && !s.done)); Z.B.enemies.forEach(e => { e.charge = -99; e.hp = e.maxHp = 900; }); Z.B.meter = 30;
    Z.B.def = { ...Z.B.def, finishers: ['perun'] }; });
  await sleep(300); await pc.page.keyboard.press(' '); await sleep(500);
  const pbox = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; };
  const play = await pev(pbox => { pbox = new Function('return ' + pbox)(); const C = window.__ZG.B.cw, cell = document.querySelector('.wgrid .cell:not(.void)');
    return { style: C.D.style, cols: C.D.cols, hints: pbox('.wbody.wide > .clues'), nHints: document.querySelectorAll('.wbody.wide .cluelist .clue').length, tabs: document.querySelectorAll('.wgrid .cwtab').length, n: C.D.entries.length, grid: pbox('.wgrid'), wheel: pbox('.wheel'), field: pbox('.wfield'), foot: pbox('.wfoot'), puzzle: pbox('.puzzle'), scene: pbox('.battle > .scene'),
      zoom: window.__ZG.ZOOM, cell: cell.offsetWidth, rows: C.D.rows, wheelCss: document.querySelector('.wheel').offsetWidth,
      pph: getComputedStyle(C.wordEl, '::before').content, keys: (document.querySelector('.side .box.keys') || {}).textContent || '' }; }, pbox.toString());
  check(play.style === 'wheel' && play.hints && play.hints.r <= play.grid.l && play.grid.r < play.wheel.l && play.grid.t < play.wheel.b && play.wheel.t < play.grid.b && play.nHints === play.n && play.tabs === play.n,
    'on a computer three columns (Game Director, 7 Dec 2026): the numbered hints, the crossword with its number tabs, the wheel on the right', JSON.stringify({ hints: play.hints, grid: play.grid, wheel: play.wheel, nHints: play.nHints, tabs: play.tabs, n: play.n }));
  check(play.wheelCss <= 200 && play.cell >= (play.cols <= 5 ? 40 : play.cols >= 8 ? 24 : 30) && play.field.b <= play.wheel.t && play.foot.t >= play.wheel.b,
    'the wheel is smaller (196 px, the phone\'s is 240) and the crossword sized to the room between the hints and the wheel (40 px cells or more on five columns, 24 on eight); the word field over the wheel, Razkrij and the count under it',
    JSON.stringify({ wheel: play.wheelCss, cell: play.cell, cols: play.cols, rows: play.rows }));
  check(/Tipkaj besedo in pritisni Enter/.test(play.pph) && /sestavi besedo/.test(play.keys) && /pošlji/.test(play.keys) && /premešaj/.test(play.keys),
    'the empty field asks for the keyboard, and the key legend lists the wheel\'s keys while it is open', JSON.stringify({ ph: play.pph, keys: play.keys }));
  check(play.zoom >= 0.84 && play.scene.h >= 235 && play.puzzle.h <= 520 * play.zoom,
    'side by side the wheel fits where the mesh stood: at 1440 × 800 the scene stays as tall as it was (23 Dec 2026: no layout shifts)', JSON.stringify({ zoom: play.zoom, scene: Math.round(play.scene.h), puzzle: Math.round(play.puzzle.h) }));
  // the keyboard: letters show in the field with ⌫ and Pošlji, the count stays; Backspace and Delete take letters off; Enter sends
  const pword = () => pev(() => { const C = window.__ZG.B.cw, e = C.D.entries.find((e, k) => !C.solved.has(k) && !e.main); return e ? e.answer.toLowerCase() : null; });
  const pstate = () => pev(() => { const C = window.__ZG.B.cw; return { sel: C.sel.length, word: C.wordEl.textContent, tap: !C.tapEl.hidden, count: !C.extraEl.hidden, solved: C.solved.size }; });
  const pw1 = await pword();
  for (const ch of pw1) await pc.page.keyboard.type(ch);
  const pt1 = await pstate();
  await pc.page.keyboard.press('Backspace'); const pt2 = await pstate();
  await pc.page.keyboard.press('Delete'); const pt3 = await pstate();
  check(pt1.sel === pw1.length && pt1.word === pw1.toUpperCase() && pt1.tap && pt1.count && pt2.sel === pw1.length - 1 && pt3.sel === 0 && !pt3.tap,
    'typed letters stand in the field with ⌫ and Pošlji, the count stays; Backspace takes the last letter off, Delete the whole word', JSON.stringify({ pw1, pt1, pt2, pt3 }));
  for (const ch of pw1) await pc.page.keyboard.type(ch);
  await pc.page.keyboard.press('Enter'); await sleep(200);
  check((await pstate()).solved === pt1.solved + 1, 'Enter sends the typed word into the crossword', pw1);
  // the mouse: click the letters one by one and Pošlji; or drag across them
  const pcentres = word => pev(word => { const C = window.__ZG.B.cw, r = C.wheel.getBoundingClientRect(), used = [];
    return [...word].map(ch => { const i = C.D.letters.findIndex((x, j) => x === ch && !used.includes(j)); used.push(i); const p = C.pos[i]; return [r.left + r.width * p[0] / 100, r.top + r.height * p[1] / 100]; }); }, word);
  const pw2 = await pword(), pm0 = await pstate();
  for (const [x, y] of await pcentres(pw2)) { await pc.page.mouse.click(x, y); await sleep(40); }
  const pm1 = await pstate();
  await pev(() => document.querySelector('.wfield .wtap .send').click()); await sleep(200);
  const pm2 = await pstate();
  check(pm1.sel === pw2.length && pm1.tap && pm1.word === pw2.toUpperCase() && pm2.solved === pm0.solved + 1,
    'a mouse clicks the letters and Pošlji: the word goes into the crossword (the letters show at once, the last word\'s message gives way)', JSON.stringify({ pw2, pm1, pm2 }));
  const pw3 = await pword();
  if (pw3) {
    const ppts = await pcentres(pw3);
    await pc.page.mouse.move(...ppts[0]); await pc.page.mouse.down();
    for (const p of ppts.slice(1)) { await pc.page.mouse.move((p[0] + ppts[0][0]) / 2 + 2, (p[1] + ppts[0][1]) / 2 + 2, { steps: 3 }); await pc.page.mouse.move(...p, { steps: 3 }); }
    await pc.page.mouse.up(); await sleep(200);
    check((await pstate()).solved === pm2.solved + 1, 'or the mouse drags across the letters and lets go', pw3);
  }
  // a phone keeps the grid over the wheel
  await pev(() => window.__ZG.setLayout(true)); await sleep(300);
  const pph = await pev(() => { const g = document.querySelector('.wgrid').getBoundingClientRect(), w = document.querySelector('.wheel').getBoundingClientRect();
    return { below: w.top >= g.bottom, row: !!document.querySelector('.wrow'), field: !!document.querySelector('.wfield') }; });
  check(pph.below && pph.row && !pph.field, 'the phone layout is unchanged: the grid over the row and the wheel', JSON.stringify(pph));
  check(pc.errors.length === 0, 'no page errors on the computer layout', pc.errors.join(' | '));
  await pc.browser.close();

  // Nastavitve lists the choice
  await ev(() => { window.__ZG.go('settings'); }); await sleep(300);
  const set = await ev(() => ({ radios: [...document.querySelectorAll('.set-kolo')].map(i => `${i.value}:${i.checked}`).join(), h: document.getElementById('set-kolo').textContent,
    lead: document.getElementById('set-kolo-lead').textContent }));
  check(set.radios === 'kolo:true,klasika:false,oboje:false' && set.h === 'Križanke' && /Težavnosti to ne spremeni/.test(set.lead),
    'Nastavitve → Križanke: Kolo črk (the default), Klasična križanka or Oboje, said to leave the difficulty alone', JSON.stringify(set));
  await ev(() => document.querySelector('.set-kolo[value="oboje"]').click());
  check(await ev(() => localStorage.getItem('zg-kolo') === 'oboje'), 'choosing Oboje in Nastavitve keeps it');

  check(errors.length === 0 && desk.errors.length === 0, 'no page or console errors', errors.concat(desk.errors).join(' | '));
});
