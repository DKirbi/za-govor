// Gift or pact, and Spopad bogov (Game Director, 30 Nov 2026; docs/progression-design.md §2b).
// A god beaten after a prayer offers a choice: keep the gift, or invite the god into the party (no gift). A god who joins
// makes a pact: the next journey starts with the starter and that god, no god can start it, and at the end of a random
// region (Triglav to Barje, its shrine taken away) the god's rival comes for an epic battle with three health bars.
// Won: 250 XP, everyone healed, the god stays, the duel's card; the rival is not unlocked. Lost: the god leaves the party.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('Gift or pact, and Spopad bogov');

run(async () => {
  const ctx = await openGame();
  const { page, errors, shot } = ctx;
  await page.evaluate(() => { localStorage.removeItem('zg-zaveza'); window.__ZG.achReset(); window.__ZG.S.revealOff = true; });

  // ---- rivals: three pairs, both ways
  const rivals = await page.evaluate(() => window.__ZG.RIVAL);
  check(rivals.perun === 'veles' && rivals.veles === 'perun' && rivals.svarog === 'mokos' && rivals.mokos === 'svarog' && rivals.dazbog === 'stribog' && rivals.stribog === 'dazbog',
    'rivals: Perun–Veles (the myth), Svarog–Mokoš and Dažbog–Stribog (the game\'s own pairs)', JSON.stringify(rivals));

  // ---- a prayer's challenge won: the choice between the gift and the god
  await page.evaluate(() => { const Z = window.__ZG; Z.S.know = 'malcek'; Z.S.mode = 'real'; Z.S.testMode = false; Z.newRun('krpan'); Z.joinHero('kurent');
    const R = Z.S.run; Z.enterRegion(3); R.prayers.push({ god: 'perun', ri: 3, result: null }); R.gifts.push('perun'); Z.godArrives(); });
  await sleep(300);
  await page.evaluate(() => window.__ZG.S.godArg.go()); await sleep(800);
  await page.evaluate(() => { const Z = window.__ZG, B = Z.B; B.enemies.forEach(e => { e.evDone = e.bars; e.hp = 0; }); checkEnd(); });
  for (let i = 0; i < 40 && await page.evaluate(() => window.__ZG.S.screen) !== 'result'; i++) await sleep(150);
  await page.keyboard.press('Enter'); await sleep(500);
  const choice = await page.evaluate(() => ({ screen: window.__ZG.S.screen, box: (document.querySelector('.godchoice') || {}).textContent || '',
    btns: [...document.querySelectorAll('.godword .hm-foot .btn')].map(b => b.textContent.trim()) }));
  check(choice.screen === 'godword' && /Dar ali zaveza/.test(choice.box) && /svojega tekmeca Velesa/.test(choice.box) && /na naslednjo/.test(choice.box) &&
    choice.btns[0].startsWith('Obdrži dar') && choice.btns[1] === 'Povabi ga v družino',
    'beaten after a prayer, Perun offers a choice: keep his gift, or invite him (he will challenge his rival Veles on the next journey)', JSON.stringify(choice));
  await shot('rivals-01-choice');
  // the party has room: he joins at once, the gift goes out, the pact waits in this browser
  await page.evaluate(() => window.__ZG.S.godArg.recruit()); await sleep(400);
  const joined = await page.evaluate(() => { const Z = window.__ZG; return { party: Z.HEROES.map(x => x.id), gifts: Z.S.run.gifts.slice(), pact: Z.pactNext(), screen: Z.S.screen }; });
  check(joined.party.join() === 'krpan,kurent,perun' && !joined.gifts.includes('perun') && joined.pact && joined.pact.god === 'perun' && joined.pact.rival === 'veles' && joined.screen === 'hero',
    'invited, Perun joins the party for the rest of the journey, his gift goes out, and the pact waits for the next journey', JSON.stringify(joined));

  // ---- a full party: whom to leave, or keep the gift after all
  const full = await page.evaluate(() => { const Z = window.__ZG; localStorage.removeItem('zg-zaveza'); Z.newRun('krpan'); Z.joinHero('kurent'); Z.joinHero('jurij');
    const R = Z.S.run; R.gifts.push('mokos'); let done = 0; Z.recruitGod('mokos', () => { done++; });
    const A = Z.S.heroArg, labels = A.actions(A).map(a => a.label); A.actions(A).pop().fn();
    return { screen: Z.S.screen, labels, done, party: Z.HEROES.map(x => x.id), gifts: R.gifts.slice(), pact: Z.pactNext() }; });
  check(full.labels.length === 4 && full.labels[0] === 'Namesto: Martin Krpan' && full.labels[3] === 'Raje obdrži dar' && full.done === 1 && full.party.length === 3 &&
    !full.party.includes('mokos') && full.gifts.includes('mokos') && !full.pact,
    'with a full party the meeting screen asks whom to leave; "Raje obdrži dar" keeps the gift and makes no pact', JSON.stringify(full));
  const swap = await page.evaluate(() => { const Z = window.__ZG; Z.recruitGod('mokos', () => {}, 2); return { party: Z.HEROES.map(x => x.id), pact: Z.pactNext(), gifts: Z.S.run.gifts.slice() }; });
  check(swap.party.join() === 'krpan,kurent,mokos' && swap.pact.god === 'mokos' && swap.pact.rival === 'svarog' && !swap.gifts.includes('mokos'), 'or Mokoš takes the third place; her rival is Svarog', JSON.stringify(swap));

  // ---- the next journey: the starter and the god; no god can start; the rival waits in Triglav–Barje, its shrine gone
  await page.evaluate(() => { const Z = window.__ZG; Z.setPactNext('perun'); Z.resetRun(); Z.UNLOCKED.add('perun'); Z.UNLOCKED.add('veles'); Z.go('pick'); });
  await sleep(400);
  const pick = await page.evaluate(() => { const Z = window.__ZG; return { choices: Z.starterChoices(), note: (document.querySelector('.pactnote') || {}).textContent || '',
    off: [...document.querySelectorAll('.pickcard.off')].map(c => c.textContent) }; });
  check(!pick.choices.includes('perun') && !pick.choices.includes('veles') && pick.choices.includes('krpan') && /Zaveza: Perun gre s teboj/.test(pick.note) && /Velesa/.test(pick.note) &&
    pick.off.some(t => /Perun.*gre s teboj/.test(t)) && pick.off.some(t => /Veles.*ne tokrat/.test(t)),
    'while a pact waits, no god can start: the start screen says Perun comes along and challenges Veles', JSON.stringify(pick));
  await shot('rivals-02-pick');
  const run = await page.evaluate(() => { const Z = window.__ZG, out = [];
    for (let i = 0; i < 40; i++) { Z.setPactNext('perun'); Z.newRun('krpan'); const R = Z.S.run; out.push([R.pact.ri, R.shrines[R.pact.ri] || null]); }
    const R = Z.S.run; return { party: Z.HEROES.map(x => x.id), lv: Z.S.heroes.map(x => x.lvl), pact: R.pact, left: Z.pactNext(), places: out }; });
  check(run.party.join() === 'krpan,perun' && run.pact.god === 'perun' && run.pact.rival === 'veles' && run.pact.result === null && run.left === null &&
    run.places.every(([ri, shrine]) => ri >= 2 && ri <= 7 && shrine === null) && new Set(run.places.map(p => p[0])).size >= 3,
    'the next journey starts with Krpan and Perun; the pact is taken; Veles waits at the end of a random region from Triglav to Barje, whose shrine is gone', JSON.stringify(run));

  // ---- the rival comes at that region's end: the duel screen, then a three-bar battle
  await page.evaluate(() => { const Z = window.__ZG, R = Z.S.run; Z.enterRegion(R.pact.ri); R.stops.forEach(st => { st.passed = true; }); R.prompt = null;
    Z.S.heroes[0].hp = 1; R.x = R.endX; Z.go('travel'); });
  await page.keyboard.press('ArrowRight');
  for (let i = 0; i < 40 && await page.evaluate(() => window.__ZG.S.screen) !== 'godcome'; i++) await sleep(150);
  const come = await page.evaluate(() => { const Z = window.__ZG; return { screen: Z.S.screen, h2: (document.querySelector('.rivalcome h2') || {}).textContent, duo: document.querySelectorAll('.rival-duo .godspirit').length,
    says: [...document.querySelectorAll('.rivalcome .say')].map(s => s.textContent), lead: (document.querySelector('.rivalcome .lead') || {}).textContent, healed: Z.S.heroes.every(x => x.hp === x.maxHp) }; });
  check(come.screen === 'godcome' && come.h2 === 'Perun proti Velesu' && come.duo === 2 && come.says.length === 2 && /^Veles/.test(come.says[0]) && /^Perun/.test(come.says[1]) &&
    /Veles je prišel po Peruna/.test(come.lead) && come.healed,
    'at the region\'s end Veles comes for Perun: the two gods face each other, Veles speaks, Perun answers, everyone is healed for a fair fight', JSON.stringify(come));
  await shot('rivals-03-come');
  await page.evaluate(() => window.__ZG.S.godArg.go()); await sleep(800);
  const fight = await page.evaluate(() => { const Z = window.__ZG, e = Z.B.enemies[0], ri = Z.S.run.ri; return { screen: Z.S.screen, name: e.name, bars: e.bars, hp: e.maxHp, ri,
    want: Math.round(Math.round((170 + 60 * ri) * 1.3 * (1.1 * 0.8)) * 0.85), title: Z.B.node.title, sub: Z.B.node.sub }; });
  check(fight.screen === 'battle' && fight.name === 'Gospodar podzemlja Veles' && fight.bars === 3 && fight.hp === fight.want && fight.title === 'Spopad bogov' && fight.sub === 'Perun proti Velesu',
    'Spopad bogov: Veles with three health bars and three events; his shrine numbers ×1,1 and his own factor ×0,8 (Malček ×0,85)', JSON.stringify(fight));
  await shot('rivals-04-battle');
  const xp0 = await page.evaluate(() => { const Z = window.__ZG; Z.UNLOCKED.delete('veles'); return Z.S.heroes.map(x => x.xp); });
  await page.evaluate(() => { const Z = window.__ZG; Z.B.enemies.forEach(e => { e.evDone = e.bars; e.hp = 0; }); Z.S.heroes[0].down = true; Z.S.heroes[0].hp = 0; checkEnd(); });
  for (let i = 0; i < 40 && await page.evaluate(() => window.__ZG.S.screen) !== 'result'; i++) await sleep(150);
  await page.keyboard.press('Enter'); await sleep(500);
  const won = await page.evaluate(() => { const Z = window.__ZG; return { screen: Z.S.screen, h2: (document.querySelector('.rivalword h2') || {}).textContent, say: (document.querySelector('.rivalword .say') || {}).textContent,
    notes: [...document.querySelectorAll('.rivalword .note')].map(n => n.textContent).join(' | '), party: Z.HEROES.map(x => x.id), healed: Z.S.heroes.every(x => !x.down && x.hp === x.maxHp),
    xp: Z.S.heroes.map(x => x.xp), result: Z.S.run.pact.result, veles: Z.UNLOCKED.has('veles') }; });
  check(won.screen === 'godword' && won.h2 === 'Perun proti Velesu' && /Korenine so potrpežljive/.test(won.say) && /Perun ostane s tabo/.test(won.notes) && /\+250 XP/.test(won.notes) &&
    /tekmeci se ne odklenejo/.test(won.notes) && won.party.includes('perun') && won.healed && won.result === 'won' && won.xp.every((x, k) => x >= xp0[k] + 250) && !won.veles,
    'won: Veles yields, Perun stays, everyone is healed (the fallen too) and gets 250 XP; the rival is not unlocked by it', JSON.stringify({ ...won, xp0 }));
  await shot('rivals-05-won');
  const ach = await page.evaluate(() => { const Z = window.__ZG, P = Z.ACHP; return { fought: !!P.unlocked['spopad-bogov'], card: !!P.unlocked['spopad-perun-veles'], rival: Object.keys(P.cards.rival || {}), other: !!P.unlocked['spopad-veles-perun'] }; });
  check(ach.fought && ach.card && ach.rival.join() === 'perun-veles' && !ach.other, 'the first duel fought and "Strela v korenine" (Perun beats Veles) with its duel card', JSON.stringify(ach));
  // he does not come twice
  check(await page.evaluate(() => !window.__ZG.rivalWaits()), 'after the duel the rival does not come again');

  // ---- lost: the god of the pact leaves; the journey goes on with the health the party came with
  await page.evaluate(() => { const Z = window.__ZG; Z.setPactNext('dazbog'); Z.newRun('jurij'); const R = Z.S.run; Z.enterRegion(R.pact.ri); R.stops.forEach(st => { st.passed = true; });
    R.prompt = null; Z.S.heroes[0].hp = 5; Z.rivalArrives(); });
  await sleep(300);
  await page.evaluate(() => window.__ZG.S.godArg.go()); await sleep(700);
  await page.evaluate(() => { const Z = window.__ZG; Z.S.heroes.forEach(x => { x.hp = 0; x.down = true; }); checkEnd(); });
  for (let i = 0; i < 40 && await page.evaluate(() => window.__ZG.S.screen) !== 'result'; i++) await sleep(150);
  const said = await page.evaluate(() => (document.querySelector('.overlay .dialog .muted') || {}).textContent || '');
  await page.keyboard.press('Enter'); await sleep(500);
  const lost = await page.evaluate(() => { const Z = window.__ZG; return { screen: Z.S.screen, notes: [...document.querySelectorAll('.rivalword .note')].map(n => n.textContent).join(' | '),
    party: Z.HEROES.map(x => x.id), hp: Z.S.heroes[0].hp, run: !!Z.S.run, result: Z.S.run && Z.S.run.pact.result }; });
  check(/Pot se ne konča, a Dažbog zapusti družino/.test(said) && lost.screen === 'godword' && /Dažbog zapusti družino/.test(lost.notes) && lost.party.join() === 'jurij' && lost.hp === 5 && lost.run && lost.result === 'lost',
    'lost: Stribog wins, Dažbog leaves the party, and the journey goes on with the health Jurij came with', JSON.stringify({ said, ...lost }));
  await shot('rivals-06-lost');
  await page.evaluate(() => window.__ZG.S.godArg.next()); await sleep(400);
  check(await page.evaluate(() => window.__ZG.S.screen === 'travel' && partyGod() < 0), 'back on the road without a god: the shrines open again');

  // ---- achievements page: the duel cards, six, in their own section
  const page2 = await page.evaluate(() => { const Z = window.__ZG; Z.resetRun(); Z.go('heroes'); return { sec: [...document.querySelectorAll('.achgroup h3')].map(x => x.textContent),
    duels: document.querySelectorAll('.duelcards li').length, got: document.querySelectorAll('.duelcards li.got').length }; });
  check(page2.sec.some(t => /^Karte spopadov bogov/.test(t)) && page2.sec.some(t => /^Spopadi/.test(t)) && page2.duels === 6 && page2.got === 1,
    'Dosežki in junaki: six duel cards (one won) in their own section, and Spopad bogov under Spopadi', JSON.stringify(page2));
  await page.evaluate(() => { localStorage.removeItem('zg-zaveza'); window.__ZG.achReset(); });
  check(errors.length === 0, 'no page errors', errors.join(' | '));
  return ctx;
});
