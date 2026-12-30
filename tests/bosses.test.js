// Bosses' health bars and timed letter-wheel events (src/bosses.js; docs/progression-design.md §12).
// Game Director, 24 Nov 2026, built 28 Nov 2026: mini-bosses (the gods, Povodni mož) have two health bars, the
// Lintvern three; the mesh takes a boss to the mark in the middle of a bar, a timed event on the letter wheel takes the
// rest (a typed crossword under Nastavitve → Križanke → Klasična križanka, 28 Nov 2026);
// while it lasts the boss hits every hero every 15 s (Mirni način: every 3 words), the other enemies wait.
// Game Director, 6 Dec 2026: at the mark the boss first gathers strength (30/20/15 s, Mirni način 6/4/3 words) and does
// not strike; blows run on to the end of the bar, and emptying it breaks the charge: the event is skipped.
const { openGame, runner, sleep, typeText } = require('./harness');
const { check, run } = runner('Bosses: health bars and letter-wheel events');

run(async () => {
  const ctx = await openGame({ phone: true });
  const { page, errors } = ctx;
  const ev = (fn, ...a) => page.evaluate(fn, ...a);
  const boss = async (region, key, mode = 'real') => ev((region, key, mode) => {
    const Z = window.__ZG; Z.S.tutOn = false; Z.S.mode = mode; Z.S.know = 'malcek'; Z.newRun('krpan'); Z.setParty(['krpan', 'kresnik', 'matjaz']);
    Z.enterRegion(Z.WORLD.regions.findIndex(r => r.id === region)); Z.stopBattle(Z.S.run.stops.find(s => s.kind === 'boss'));
    const e = Z.B.enemies.find(x => x.key === key); return { bars: e.bars, max: e.maxHp, others: Z.B.enemies.filter(x => x !== e).map(x => x.key) };
  }, region, key, mode);
  const solveAll = () => ev(() => { const Z = window.__ZG, C = Z.B.cw;
    C.D.entries.forEach((x, k) => { if (Z.B.cw !== C || C.solved.has(k)) return; C.sel = []; const used = [];
      [...x.answer.toLowerCase()].forEach(ch => { const i = C.D.letters.findIndex((y, j) => y === ch && !used.includes(j)); used.push(i); C.sel.push(i); }); Z.wheelSubmit(); }); });
  const solveOne = () => ev(() => { const Z = window.__ZG, C = Z.B.cw, k = C.D.entries.findIndex((x, k) => !C.solved.has(k) && !x.main), x = C.D.entries[k]; C.sel = []; const used = [];
    [...x.answer.toLowerCase()].forEach(ch => { const i = C.D.letters.findIndex((y, j) => y === ch && !used.includes(j)); used.push(i); C.sel.push(i); }); Z.wheelSubmit(); return [...x.answer].length; });

  // how many bars
  const bars = await ev(() => { const Z = window.__ZG; return { povodni: Z.ENEMIES.povodni.bars, lintvern: Z.ENEMIES.lintvern.bars, perun: Z.ENEMIES[Z.godFoe('perun')].bars, stribog: Z.ENEMIES[Z.godFoe('stribog')].bars, volkodlak: Z.ENEMIES.volkodlak.bars || 1 }; });
  check(bars.povodni === 2 && bars.lintvern === 3 && bars.perun === 2 && bars.stribog === 2 && bars.volkodlak === 1, 'Povodni mož and the gods have two health bars, the Lintvern three; the Volkodlak stays ordinary', JSON.stringify(bars));

  // Povodni mož: the mesh stops at the mark in the middle of the first bar, and there he starts to gather strength
  // (Game Director, 6 Dec 2026): a gold ring in place of his crown, the open part of the bar striped, no blow building
  const p = await boss('reka', 'povodni');
  const hit = await ev(() => { const Z = window.__ZG, e = Z.B.enemies.find(x => x.key === 'povodni'); Z.B.enemies.forEach(x => { if (x !== e) x.charge = -999; });
    let d, d2; Z.wordBlows(9, () => { d = Z.damageEnemy(e, 9999); d2 = Z.damageEnemy(e, 50); });   // one word, two of its heroes' blows
    return { d, d2, word: e.gather && e.gather.word, actWord: Z.B.actWord, hp: e.hp, mid: Z.evMid(e, 0), seg: document.querySelectorAll('.enemies .bossbar .seg').length, marks: document.querySelectorAll('.enemies .bossbar .evmark').length, fills: [...document.querySelectorAll('.enemies .bossbar .seg i')].map(i => Math.round(parseFloat(i.style.width))),
      gather: e.gather && { i: e.gather.i, left: e.gather.left }, ring: (document.querySelector('.enemies .gring b') || {}).textContent, crown: !!document.querySelector('.enemies .actor.boss .crown'),
      open: !!document.querySelector('.enemies .bossbar .seg.open'), live: !!document.querySelector('.enemies .bossbar .evmark.live'), cw: !!Z.B.cw }; });
  check(hit.hp === hit.mid && hit.d === p.max - hit.mid && hit.seg === 2 && hit.marks === 2 && hit.fills.join() === '100,50', 'one huge blow on the mesh stops at the mark in the middle of the first bar; the bar shows two segments, draining from the right, and both marks', JSON.stringify({ ...hit, max: p.max }));
  check(hit.d2 === 0 && hit.word === 9 && hit.actWord === 0, 'the rest of the word that reached the mark stops there too: the charge window opens after its last blow (7 Dec 2026)', JSON.stringify(hit));
  check(hit.gather && hit.gather.i === 0 && hit.gather.left === 30 && hit.ring === '30' && !hit.crown && hit.open && hit.live && !hit.cw,
    'at the mark he gathers strength: 30 s on Malček, a ring with the seconds in place of the crown, the mark lit, the open part striped, no crossword yet', JSON.stringify(hit));
  const g1 = await ev(() => { const Z = window.__ZG, e = Z.B.enemies.find(x => x.key === 'povodni'), at = e.atkT || 0;
    for (let i = 0; i < 100; i++) Z.battleTick(0.1);
    const mid = e.hp; Z.damageEnemy(e, 7); return { left: Math.round(e.gather.left), charge: e.charge, acted: (e.atkT || 0) !== at, mid, hp: e.hp, cw: !!Z.B.cw, ring: document.querySelector('.enemies .gring b').textContent }; });
  check(g1.left === 20 && g1.charge === 0 && !g1.acted && g1.hp === g1.mid - 7 && !g1.cw && g1.ring === '20',
    'while he gathers he does not strike and no blow builds; the player\'s blows run on past the mark', JSON.stringify(g1));
  const g2 = await ev(() => { const Z = window.__ZG, e = Z.B.enemies.find(x => x.key === 'povodni'); for (let i = 0; i < 201 && !Z.B.cw; i++) Z.battleTick(0.1);
    const C = Z.B.cw; return { gather: !!e.gather, kind: C && C.kind, share: C && C.share, rest: e.hp - Z.evEnd(e, 0) }; });
  check(!g2.gather && g2.kind === 'boss' && g2.share === g2.rest, 'when the ring is full the event opens, and its words share what the charge left of the bar', JSON.stringify(g2));
  const E = await ev(() => { const Z = window.__ZG, C = Z.B.cw; return C && { kind: C.kind, style: C.D.style, title: C.D.title, key: (C.D.entries.find(x => x.main) || {}).answer, timer: C.timerMax, left: Math.round(C.timer), strip: !!document.querySelector('.bossstrip'), x: !!document.querySelector('.whead .wx'), share: C.share }; });
  check(E && E.kind === 'boss' && E.style === 'wheel' && E.title === 'Vrtinec · 1/2' && E.key === 'POVODNI' && E.timer === 60 && E.left >= 58 && E.strip && !E.x,
    'the event: Vrtinec 1/2 on the letter wheel, POVODNI in the grid, a minute, the boss\'s and party\'s bars over it, no way to cancel it', JSON.stringify(E));
  const w1 = await ev(() => { const Z = window.__ZG, e = Z.B.cw.enemy; return e.hp; });
  const len = await solveOne();
  const w2 = await ev(() => ({ hp: window.__ZG.B.cw.enemy.hp }));
  check(w2.hp < w1, 'a word of the event takes its share of the rest of the bar', JSON.stringify({ before: w1, after: w2.hp, len }));
  const burn = await ev(() => { const Z = window.__ZG, e = Z.B.cw.enemy, hp = e.hp; Z.damageEnemy(e, 50); return { before: hp, after: e.hp }; });
  check(burn.before === burn.after, 'during the event only its own words hurt the boss (a burn or another blow does nothing)', JSON.stringify(burn));
  // fifteen seconds: a blow on every hero; the vile wait
  const blow = await ev(() => { const Z = window.__ZG, hp = Z.HEROES.map((_, k) => Z.S.heroes[k].hp), vile = Z.B.enemies.filter(x => x.key === 'vila').map(x => x.charge);
    for (let i = 0; i < 152; i++) Z.battleTick(0.1);
    return { before: hp, after: Z.HEROES.map((_, k) => Z.S.heroes[k].hp), vile0: vile, vile1: Z.B.enemies.filter(x => x.key === 'vila').map(x => x.charge), open: !!Z.B.cw }; });
  check(blow.after.every((h, k) => h < blow.before[k]) && blow.vile1.join() === blow.vile0.join() && blow.open, 'after 15 seconds Povodni mož hits every hero; the vile wait while the event lasts', JSON.stringify(blow));
  // the time runs out: the rest of the bar goes back to the mesh, the next charge starts at the mark of the second bar
  const out = await ev(() => { const Z = window.__ZG, e = Z.B.cw.enemy; for (let i = 0; i < 460 && Z.B.cw; i++) Z.battleTick(0.1);
    const hp = e.hp; Z.damageEnemy(e, 9999); return { open: !!Z.B.cw, evDone: e.evDone, before: hp, after: e.hp, mid2: Z.evMid(e, 1), end1: Z.evEnd(e, 0), gather: e.gather && e.gather.i }; });
  check(!out.open && out.evDone === 1 && out.before > out.end1 && out.after === out.mid2 && out.gather === 1, 'when the minute runs out the event closes; the mesh takes the rest of the first bar and stops at the second mark, where the next charge starts', JSON.stringify(out));
  const two = await ev(() => { const Z = window.__ZG; for (let i = 0; i < 302 && !Z.B.cw; i++) Z.battleTick(0.1); const C = Z.B.cw; return C && { title: C.D.title, key: (C.D.entries.find(x => x.main) || {}).answer }; });
  check(two && two.title === 'Vrtinec · 2/2' && two.key === 'MOŽ', 'the second event: Vrtinec 2/2 with MOŽ', JSON.stringify(two));
  await ev(() => { window.__ZG.B.enemies.forEach(x => { if (x.key === 'vila') x.hp = 0; }); });
  await solveAll(); await sleep(300);
  const won = await ev(() => { const Z = window.__ZG, e = Z.B.enemies.find(x => x.key === 'povodni'); return { hp: e.hp, open: !!Z.B.cw }; });
  check(won.hp === 0 && !won.open, 'the last word of the last event lands the last blow', JSON.stringify(won));

  // the charge broken: the bar emptied while he gathers, so the event is skipped ("this is the player's chance to skip
  // the minigame", Game Director 6 Dec 2026); the next bar is fought to its mark, where the next charge starts
  await boss('reka', 'povodni');
  const br = await ev(() => { const Z = window.__ZG, e = Z.B.enemies.find(x => x.key === 'povodni'); Z.B.enemies.forEach(x => { if (x !== e) x.charge = -999; });
    Z.damageEnemy(e, 9999); const g = !!e.gather; Z.damageEnemy(e, 9999);
    const a = { g, gather: !!e.gather, evDone: e.evDone, hp: e.hp, end1: Z.evEnd(e, 0), cw: !!Z.B.cw, log: Z.B.logLines.some(l => /napad Vrtinec je prekinjen/.test(l)) };
    for (let i = 0; i < 20; i++) Z.battleTick(0.1);
    Z.damageEnemy(e, 9999); return { ...a, cw2: !!Z.B.cw, hp2: e.hp, mid2: Z.evMid(e, 1), gather2: e.gather && e.gather.i }; });
  check(br.g && !br.gather && br.evDone === 1 && br.hp === br.end1 && !br.cw && br.log && !br.cw2 && br.hp2 === br.mid2 && br.gather2 === 1,
    'emptying the bar during the charge breaks it: no event, the first bar falls; the second bar is fought to its mark, where he gathers again', JSON.stringify(br));
  // Znanje sets the charge: Učenjak 20 s, Knjižni molj 15 s
  const secs = await ev(() => { const Z = window.__ZG, out = {};
    for (const k of ['ucenjak', 'molj']) { Z.S.tutOn = false; Z.S.mode = 'real'; Z.S.know = k; Z.newRun('krpan'); Z.setParty(['krpan', 'kresnik', 'matjaz']);
      Z.enterRegion(Z.WORLD.regions.findIndex(r => r.id === 'reka')); Z.stopBattle(Z.S.run.stops.find(s => s.kind === 'boss'));
      const e = Z.B.enemies.find(x => x.key === 'povodni'); Z.damageEnemy(e, 9999); out[k] = e.gather && e.gather.max; }
    Z.S.know = 'malcek'; return out; });
  check(secs.ucenjak === 20 && secs.molj === 15, 'the ring fills in 20 s on Učenjak and 15 s on Knjižni molj', JSON.stringify(secs));

  // Mirni način: the ring counts words (6 on Malček); then a blow after every third word sent in the event
  await boss('reka', 'povodni', 'calm');
  const cg = await ev(() => { const Z = window.__ZG, e = Z.B.enemies.find(x => x.key === 'povodni'); Z.B.enemies.forEach(x => { if (x !== e) x.hp = 0; }); Z.damageEnemy(e, 9999);
    const max = e.gather && e.gather.max, ch = []; for (let i = 0; i < 5; i++) { Z.calmAfterWord(); ch.push(e.charge); }
    const before = { left: e.gather && e.gather.left, cw: !!Z.B.cw, ring: document.querySelector('.enemies .gring b').textContent };
    Z.calmAfterWord(); return { max, ch, before, gather: !!e.gather, cw: !!Z.B.cw }; });
  check(cg.max === 6 && cg.ch.every(c => c === 0) && cg.before.left === 1 && !cg.before.cw && cg.before.ring === '1' && !cg.gather && cg.cw,
    'Mirni način: the charge lasts 6 words on Malček, he does not act meanwhile, and the sixth word opens the event', JSON.stringify(cg));
  const calm = await ev(() => { const Z = window.__ZG, C = Z.B.cw, hp = () => Z.HEROES.map((_, k) => Z.S.heroes[k].hp).join(), a = hp(), send = s => { C.sel = s; Z.wheelSubmit(); };
    send([0, 1]); const b = hp(); send([1, 0]); const c = hp(); send([0, 2]); return { a, b, c, d: hp(), timer: C.timer }; });
  check(calm.a === calm.b && calm.b === calm.c && calm.d !== calm.c && calm.timer == null, 'Mirni način: no clock; the boss strikes after every third word sent', JSON.stringify(calm));

  // the zagovor open as the ring fills: the event waits for it
  await boss('reka', 'povodni');
  const wait = await ev(() => { const Z = window.__ZG, e = Z.B.enemies.find(x => x.key === 'povodni'); Z.B.enemies.forEach(x => { if (x !== e) x.charge = -999; }); Z.damageEnemy(e, 9999); Z.B.meter = 30; Z.openCrossword('finisher', 'perun');
    for (let i = 0; i < 305; i++) Z.battleTick(0.1); return { kind: Z.B.cw.kind, due: e.eventDue, gather: !!e.gather }; });
  await sleep(900);
  const still = await ev(() => window.__ZG.B.cw.kind);
  await ev(() => window.__ZG.closeCrossword());
  await sleep(900);
  const after = await ev(() => window.__ZG.B.cw && window.__ZG.B.cw.kind);
  check(wait.kind === 'finisher' && wait.due && !wait.gather && still === 'finisher' && after === 'boss', 'when the zagovor is open as the ring fills, the event waits and opens as the zagovor closes', JSON.stringify({ wait, still, after }));

  // the Lintvern: three events, the second phase after the second event, not inside it nor during the charge
  await boss('grad', 'lintvern');
  const L = await ev(() => { const Z = window.__ZG, e = Z.B.enemies.find(x => x.key === 'lintvern'); return { mids: [0, 1, 2].map(i => Z.evMid(e, i)), max: e.maxHp, at: e.phase2.at }; });
  check(Math.abs(L.mids[0] - L.max * 5 / 6) <= 1 && Math.abs(L.mids[1] - L.max / 2) <= 1 && Math.abs(L.mids[2] - L.max / 6) <= 1, 'the Lintvern\'s three charges start at 5/6, 1/2 and 1/6 of his health', JSON.stringify(L));
  const ph = await ev(() => { const Z = window.__ZG, e = Z.B.enemies.find(x => x.key === 'lintvern'); Z.B.enemies.forEach(x => { if (x !== e) x.hp = 0; }); e.maxHp = 250; e.evDone = 1; e.hp = Z.evEnd(e, 0); Z.damageEnemy(e, 9999);   // 250: the charge starts at exactly half
    const at = { hp: e.hp, mid: Z.evMid(e, 1), gather: !!e.gather }; Z.damageEnemy(e, 4); return { ...at, below: e.hp, phase: e.phase2on }; });
  const inEv = await ev(() => { const Z = window.__ZG; for (let i = 0; i < 302 && !Z.B.cw; i++) Z.battleTick(0.1); const C = Z.B.cw; return { kind: C && C.kind, title: C && C.D.title, phase: C && C.enemy.phase2on }; });
  const solvedL = await (async () => { await solveAll(); await sleep(300); return ev(() => { const Z = window.__ZG, e = Z.B.enemies.find(x => x.key === 'lintvern'); return { hp: e.hp, end2: Z.evEnd(e, 1), phase: e.phase2on }; }); })();
  check(ph.hp === ph.mid && ph.gather && ph.below === ph.mid - 4 && !ph.phase && inEv.kind === 'boss' && inEv.title === 'Ognjeni vihar · 2/3' && !inEv.phase && solvedL.hp === solvedL.end2 && solvedL.phase,
    'the Lintvern enrages after his second event (Ognjeni vihar 2/3), not during the charge before it nor inside it', JSON.stringify({ ph, inEv, solvedL }));

  // a god: two events, named after the god's third skill, the god's special as the blow
  const g = await ev(() => { const Z = window.__ZG; Z.newRun('krpan'); Z.setParty(['krpan', 'kresnik', 'matjaz']); Z.S.mode = 'real'; Z.challengeBattle('perun', {});
    const e = Z.B.enemies[0]; Z.damageEnemy(e, 9999); const out = { bars: e.bars, hp: e.hp, mid: Z.evMid(e, 0), gather: !!e.gather };
    for (let i = 0; i < 302 && !Z.B.cw; i++) Z.battleTick(0.1); return out; });
  const gE = await ev(() => { const Z = window.__ZG, C = Z.B.cw; const hp = Z.HEROES.map((_, k) => Z.S.heroes[k].hp); for (let i = 0; i < 152; i++) Z.battleTick(0.1);
    return { title: C && C.D.title, key: (C.D.entries.find(x => x.main) || {}).answer, hurt: Z.HEROES.every((_, k) => Z.S.heroes[k].hp < hp[k]) }; });
  check(g.bars === 2 && g.hp === g.mid && g.gather && gE.title === 'Nevihta · 1/2' && gE.key === 'STRELA' && gE.hurt, 'Perun\'s challenge: two bars, he gathers at the mark, his first event is Nevihta with STRELA, and his chain of lightning strikes every 15 s', JSON.stringify({ g, gE }));
  // the duel's intro: told once, before the duel (Kako se igra: naboj)
  const intro = await ev(async () => { const Z = window.__ZG; Z.resetTuts(); Z.S.tutOn = true; Z.TUT_SEEN.add('mesh'); Z.newRun('krpan'); Z.setParty(['krpan', 'kresnik', 'matjaz']); Z.S.mode = 'real'; Z.challengeBattle('perun', {});
    await new Promise(r => setTimeout(r, 1600));   // the scene gathers (src/tutor.js)
    const d = document.querySelector('.overlay.tut'); const out = { open: !!d, title: d && d.querySelector('h2').textContent, ring: !!(d && d.querySelector('.tut-gather .gring')), text: d && d.textContent };
    Z.closeTut(); Z.S.tutOn = false; return out; });
  check(intro.open && intro.title === 'Gromovnik Perun zbira moč' && intro.ring && /30 sekund/.test(intro.text) && /napad prekineš in križanke ni/.test(intro.text),
    'before the duel the intro explains the charge once: the ring, 30 seconds, and that emptying the bar skips the crossword', JSON.stringify({ ...intro, text: (intro.text || '').slice(0, 160) }));

  // ---------------------------------------------------------------- Nastavitve → Križanke (Game Director, 28 Nov 2026)
  // "If in settings the user selects the crossword, they will get the crossword. But we are putting the circle letter as a default."
  const openEv = pref => ev(pref => { const Z = window.__ZG; Z.setWheelPref(pref); Z.S.tutOn = false; Z.S.mode = 'real'; Z.S.know = 'malcek'; Z.newRun('krpan'); Z.setParty(['krpan', 'kresnik', 'matjaz']);
    Z.enterRegion(Z.WORLD.regions.findIndex(r => r.id === 'reka')); Z.stopBattle(Z.S.run.stops.find(s => s.kind === 'boss'));
    const e = Z.B.enemies.find(x => x.key === 'povodni'); Z.B.enemies.forEach(x => { x.charge = -99; }); Z.openBossEvent(e); const C = Z.B.cw;
    return { kind: C && C.kind, style: C && C.D.style, title: C && C.D.title, strip: !!document.querySelector('.bossstrip'), bar: !!document.querySelector('.puzzle .timer'),
      out: !!document.querySelector('.cwhead .btn, .whead .wx, .whead .wout'), head: (document.querySelector('.cwhead h3') || {}).textContent || '', kb: !!document.querySelector('.side .vkbd') }; }, pref);
  const dflt = await openEv(null);
  check(dflt.kind === 'boss' && dflt.style === 'wheel', 'by default a boss\'s event is on the letter wheel', JSON.stringify(dflt));
  const typed = await openEv('klasika');
  check(typed.kind === 'boss' && typed.style === 'cross' && typed.title === 'Vrtinec · 1/2' && typed.strip && !typed.bar && !typed.out && /vrstice zdravja/.test(typed.head) && typed.kb,
    'Klasična križanka: the event is a typed crossword with clues, its title, the boss strip (no second timer bar), no way out, the phone keyboard', JSON.stringify(typed));
  // typed on a computer: every word fills in and hits; the last one takes the rest of the bar
  const desk = await openGame({});
  const dev = (fn, ...a) => desk.page.evaluate(fn, ...a);
  const deskEv = (mode, evDone) => dev((mode, evDone) => { const Z = window.__ZG; Z.setWheelPref('klasika'); Z.S.tutOn = false; Z.S.mode = mode; Z.S.know = 'malcek'; Z.newRun('krpan'); Z.setParty(['krpan', 'kresnik', 'matjaz']);
    Z.enterRegion(Z.WORLD.regions.findIndex(r => r.id === 'reka')); Z.stopBattle(Z.S.run.stops.find(s => s.kind === 'boss'));
    const e = Z.B.enemies.find(x => x.key === 'povodni'); Z.B.enemies.forEach(x => { x.charge = -99; }); e.evDone = evDone; e.hp = Z.evMid(e, evDone); Z.openBossEvent(e);
    return { style: Z.B.cw.D.style, n: Z.B.cw.D.entries.length, end: Z.evEnd(e, evDone) }; }, mode, evDone);
  const typeCur = () => dev(() => { const C = window.__ZG.B.cw; return C ? C.D.entries[C.cur.e].answer.toLowerCase() : null; });
  const d1 = await deskEv('real', 0);
  for (let i = 0; i < 12; i++) { const w = await typeCur(); if (!w) break; await typeText(desk.page, w); await sleep(150); }
  const d1b = await dev(() => { const Z = window.__ZG, e = Z.B.enemies.find(x => x.key === 'povodni'); return { open: !!Z.B.cw, hp: e.hp, evDone: e.evDone }; });
  check(d1.style === 'cross' && !d1b.open && d1b.hp === d1.end && d1b.evDone === 1, 'typed on the keyboard, the event is solved and its bar falls', JSON.stringify({ d1, d1b }));
  // Mirni način typed: a blow on the party after every third word solved
  await deskEv('calm', 1);
  for (let i = 0; i < 3; i++) { const w = await typeCur(); if (w) await typeText(desk.page, w); await sleep(150); }
  const d2 = await dev(() => { const Z = window.__ZG, C = Z.B.cw; return { open: !!C, sent: C && C.sent, hit: Z.B.logLines.some(l => /Povodni mož: Vrtinec( \(−\d+ vsem\)| — ščit)/.test(l)) }; });
  check(d2.open && d2.sent === 3 && d2.hit, 'Mirni način typed: after the third word solved the boss strikes the party', JSON.stringify(d2));
  // Oboje: the events take turns with the other crosswords, the wheel first
  const turns = await dev(() => { const Z = window.__ZG; Z.setWheelPref('oboje'); const e = Z.B.enemies.find(x => x.key === 'povodni'), s = [];
    Z.closeCrossword(); Z.openBossEvent(e); s.push(Z.B.cw.D.style); Z.closeCrossword(); Z.openBossEvent(e); s.push(Z.B.cw.D.style); Z.closeCrossword();
    Z.B.meter = 30; Z.openCrossword('finisher', 'perun'); s.push(Z.B.cw.D.style); Z.closeCrossword(); return s; });
  check(turns[0] === 'wheel' && turns[1] === 'cross' && turns[2] === 'wheel', 'Oboje: a boss\'s event takes its turn like any crossword (wheel, typed, wheel)', JSON.stringify(turns));

  check(errors.length === 0 && desk.errors.length === 0, 'no page or console errors', errors.concat(desk.errors).join(' | '));
});
