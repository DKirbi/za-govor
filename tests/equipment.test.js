// Equipment by hero (Game Director, 2 Jan 2027; src/inventory.js, data/world.json → slot): one attack, one health and one
// hint item each, working only for whoever wears it; the rest of the gear works for the whole party.
const { openGame, runner } = require('./harness');
const { check, run } = runner('Oprema po junakih');

run(async () => {
  const ctx = await openGame({ width: 1120, height: 820 });
  const { page, errors } = ctx, ev = (fn, ...a) => page.evaluate(fn, ...a);
  await ev(() => {
    window.start = (items = {}, party = ['krpan', 'kurent', 'ajda']) => { const Z = window.__ZG; Z.S.know = 'ucenjak'; Z.S.mode = 'real'; Z.newRun(party[0]); Z.setParty(party); Z.S.run.pack = 3; Z.S.run.ri = 1;
      for (const [id, who] of Object.entries(items)) { Z.giveItem(id, false); if (who != null) wearGear(id, who); } return Z; };
    window.fight = () => { const Z = window.__ZG; Z.stopBattle({ kind: 'battle', enemies: ['volkodlak'], strong: -1 }); LATER.length = 0; B.evade = 0; B.enemies[0].hp = B.enemies[0].maxHp = 9999; B.enemies[0].charge = -999; return B.enemies[0]; };
    // the damage of one word whose letters all belong to hero k, with its blows landed; twice: as a repeated word
    window.blow = (word, k, twice = false) => { const e = fight(), play = () => { const p = [...word].map((c, i) => { B.grid[i] = { ch: c, owner: k, lockUntil: 0, lockWords: 0, flood: false }; return i; }); const h = e.hp; resolveWord(word, p); for (let i = 0; i < 30; i++) runLater(.2); return h - e.hp; };
      const a = play(); return twice ? play() : a; };
  });
  const near = (a, b, t = .06) => Math.abs(a / b - 1) < t;

  const data = await ev(() => { const o = {}; ITEMS && Object.values(ITEMS).filter(i => i.kind === 'relic').forEach(i => (o[i.slot || 'party'] ||= []).push(i.id)); return o; });
  check(data.attack.length === 4 && data.health.length === 4 && data.hint.join() === 'zlata-nit' && data.party.length === 4, 'four attack items, four health items, the hint and four for the whole party', JSON.stringify(data));

  const one = await ev(() => { start(); const R = S.run, out = {}; for (const id of ['perunova-sekira', 'krpanova-sol', 'alatir', 'velesov-rog']) giveItem(id); out.auto = { ...R.wearers };
    wearGear('krpanova-sol', 0); out.swap = { ...R.wearers }; wearGear('krpanova-sol', -1); out.off = { ...R.wearers }; out.kept = R.relics.length; return out; });
  check(one.auto['perunova-sekira'] === 'krpan' && one.auto['krpanova-sol'] === 'kurent' && one.auto.alatir === 'krpan' && !one.auto['velesov-rog'], 'a find goes to the first hero with room for its kind; the horn needs nobody', JSON.stringify(one.auto));
  check(one.swap['krpanova-sol'] === 'krpan' && !one.swap['perunova-sekira'] && !one.off['krpanova-sol'] && one.kept === 4, 'one of a kind: the other attack item comes off and both stay in the bag', JSON.stringify(one));

  for (const [who, k] of [['Krpan', 0], ['Kurent', 1]]) {
    const r = await ev(k => { const o = k ? 0 : 1, d = (items, w, twice) => { start(items); return blow(w, k, twice); };
      return { axe: [d({ 'perunova-sekira': k }, 'megla'), d({ 'perunova-sekira': o }, 'megla'), d({}, 'megla')], disc: [d({ 'dazbogov-kolut': k }, 'jezero'), d({ 'dazbogov-kolut': o }, 'jezero'), d({ 'dazbogov-kolut': k }, 'megla'), d({}, 'megla')],
        lace: [d({ 'idrijska-cipka': k }, 'čebela'), d({ 'idrijska-cipka': o }, 'čebela'), d({ 'idrijska-cipka': k }, 'megla')], salt: [d({ 'krpanova-sol': k }, 'megla', true), d({ 'krpanova-sol': o }, 'megla', true)] }; }, k);
    check(near(r.axe[0] / r.axe[1], 1.15) && r.axe[1] === r.axe[2], `${who}: Perunova sekira +15 % on the wearer's blows, nothing on another's`, JSON.stringify(r.axe));
    check(near(r.disc[0] / r.disc[1], 1.25) && r.disc[2] === r.disc[3], `${who}: Dažbogov kolut +25 % from six letters on`, JSON.stringify(r.disc));
    check(near(r.lace[0] / r.lace[1], 1.25) && r.lace[2] === r.axe[2], `${who}: Idrijska čipka +25 % with Č, Š or Ž`, JSON.stringify(r.lace));
    check(r.salt[0] > r.salt[1] * 1.05, `${who}: Krpanova sol softens the wearer's repeat only`, JSON.stringify(r.salt));
  }

  const hp = await ev(() => { const out = {}, hits = (k, n) => { const e = fight(), h = S.heroes.map(x => x.hp); landHits([[0, n], [1, n]], e); const a = S.heroes.map((x, i) => h[i] - x.hp); landHits([[0, n], [1, n]], e); return [a.slice(0, 2), S.heroes.map((x, i) => h[i] - x.hp).slice(0, 2)]; };
    start({ 'kurentov-zvonec': 1 }); out.bell = hits(1, 5); start({ 'svarogovo-kladivo': 1 }); out.plate = hits(1, 5); out.party = B.shield;
    start({ 'zlatorogova-roza': 1 }); const e = fight(); landHits([[0, 999], [1, 999]], e); out.rose = S.heroes.map(x => [x.hp, x.down]).slice(0, 2); S.heroes[1].hp = 3; burnHero(1, 5); out.spent = S.heroes[1].down; return out; });
  check(JSON.stringify(hp.bell) === '[[5,0],[10,5]]', 'Kurentov zvonec: the wearer dodges the first blow of a battle, also one that hits everyone', JSON.stringify(hp.bell));
  check(JSON.stringify(hp.plate) === '[[5,0],[10,2]]' && !hp.party, 'Svarogovo kladivo: a shield of 8 on the wearer alone', JSON.stringify(hp));
  check(hp.rose[0][1] && hp.rose[1].join() === '1,false' && hp.spent, 'Zlatorogova roža: saves only the wearer, once a journey', JSON.stringify([hp.rose, hp.spent]));

  const stone = await ev(() => { start(); const H = S.heroes, base = H.map(h => h.maxHp), seen = []; H[0].hp = base[0] - 5; giveItem('alatir'); seen.push([H[0].hp, H[0].maxHp]); for (let i = 0; i < 6; i++) wearGear('alatir', i % 2); wearGear('alatir', 0); seen.push([H[0].hp, H[0].maxHp]); wearGear('alatir', 2); return { base, seen, end: H.map(h => [h.hp, h.maxHp]) }; });
  check(stone.seen[0][1] === Math.round(stone.base[0] * 1.2) && stone.seen.every(s => s[0] === stone.base[0] - 5) && stone.end[0][1] === stone.base[0] && stone.end[2][1] > stone.base[2], 'Alatir: +20 % on the wearer, and passing it around never heals', JSON.stringify(stone));

  const thread = await ev(() => { start({ 'zlata-nit': null }); fight(); const o = { lies: framesDue() }; wearGear('zlata-nit', 1); o.worn = framesDue(); S.heroes[1].down = true; o.fallen = framesDue(); return o; });
  check(thread.lies === 0 && thread.worn === 2 && thread.fallen === 0, 'Zlata nit: two frames while its wearer stands, none when it lies in the bag', JSON.stringify(thread));

  const moves = await ev(() => { const o = {}; start({ 'perunova-sekira': 0, 'krpanova-sol': 1, alatir: 2 }); HEROES.splice(0, 1); S.heroes.splice(0, 1); settleGear(); o.left = { ...S.run.wearers };
    start({ 'perunova-sekira': null, 'krpanova-sol': null, 'velesov-rog': null }); S.run.wearers = { 'perunova-sekira': 'krpan', 'krpanova-sol': 'krpan', 'velesov-rog': 'krpan' }; settleGear(); o.old = { ...S.run.wearers };
    delete S.run.wearers; settleGear(); o.none = { ...S.run.wearers }; wearGear('krpanova-sol', -1); settleGear(); o.lying = { ...S.run.wearers }; return o; });
  check(moves.left['perunova-sekira'] === 'ajda' && moves.left['krpanova-sol'] === 'kurent', 'a hero leaves: their axe goes to the first one with room', JSON.stringify(moves.left));
  check(moves.old['perunova-sekira'] === 'krpan' && moves.old['krpanova-sol'] === 'kurent' && !moves.old['velesov-rog'] && JSON.stringify(moves.none) === JSON.stringify(moves.old) && !moves.lying['krpanova-sol'], 'older saves are shared out; what the player took off stays off', JSON.stringify(moves));

  const fightBag = await ev(() => { start({ 'perunova-sekira': 1 }); S.run.bag = {}; fight(); openBag(null, 'perunova-sekira'); const t = document.querySelector('.pack-actions').textContent, n = document.querySelectorAll('.pack-hero, .pack-put').length; closeInventory(); return [t, n]; });
  check(fightBag[0] === 'Nosi: Kurent' && !fightBag[1], 'in a battle the bag only tells who wears it', fightBag.join());
  const road = await ev(() => { start({ 'perunova-sekira': null }); S.run.bag = {}; go('travel'); openBag(null, 'perunova-sekira'); const q = s => document.querySelector(s); q('.pack-hero:nth-of-type(3)').click(); const b = q('.pack-put').textContent; q('.pack-put').click(); const a = [S.run.wearers['perunova-sekira'], q('.gearSlots .pack-slot b').textContent, q('.pack-put').textContent, !!q('.pack-trade')]; q('.pack-put').click(); return [b, ...a, S.run.wearers['perunova-sekira'] || '', S.run.relics.length]; });
  check(road.join() === 'Opremi,ajda,' + (await ev(() => ROSTER.ajda.ini)) + ',Snemi,false,,1', 'on the road: pick, Opremi, the mark, Snemi; the axe never leaves the bag', road.join());
  check(!errors.length, 'no browser errors', errors.join(' | '));
  return ctx;
});
